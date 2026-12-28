/**
 * 기록 전체를 하나의 묶음(JSON)으로 만들고 되돌리기.
 * 백업 파일 내려받기와 구글 드라이브 자동 백업이 같이 쓴다.
 */
import { db } from '../db/db'
import { bookDb } from '../book/bookDb'
import { loadProblemFixes, matchSplitPairs } from './problemFix'
import { splitBundledMistakes } from './splitReview'

/** 기기마다 따로 두는 설정 (백업에 넣지 않고, 복원해도 그대로 둔다) */
const LOCAL_ONLY = new Set(['geminiKey'])

const TABLES = ['words', 'mistakes', 'sessions', 'days', 'listening', 'sentences'] as const

export interface BackupData {
  app: 'english-study'
  version: number
  exportedAt: string
  words: unknown[]
  mistakes: unknown[]
  sessions: unknown[]
  days: unknown[]
  listening?: unknown[]
  sentences?: unknown[]
  settings: { key: string; value: unknown }[]
  /** 내 책에 남긴 공부 흔적 (책 PDF와 음성 파일은 lib/bookDrive.ts가 따로 백업한다) */
  book?: { pages: unknown[]; sheets: unknown[]; scripts: unknown[]; steps?: unknown[]; days?: unknown[]; lastPage?: number }
}

const BOOK_TABLES = ['pages', 'sheets', 'scripts', 'steps', 'days'] as const
const LAST_PAGE = 'bookLastPage'
/** 드라이브 기록으로 바뀌면 열려 있는 책 화면을 새로 그린다 */
export const BOOK_RESTORED = 'book-restored'

export async function hasBookNotes(): Promise<boolean> {
  const n = await Promise.all(BOOK_TABLES.map((t) => bookDb.table(t).count()))
  return n.some((x) => x > 0)
}

function lastPage(): number | undefined {
  try {
    return Number(localStorage.getItem(LAST_PAGE)) || undefined
  } catch {
    return undefined
  }
}

export async function makeBackup(): Promise<BackupData> {
  return {
    app: 'english-study',
    version: 2,
    exportedAt: new Date().toISOString(),
    words: await db.words.toArray(),
    mistakes: await db.mistakes.toArray(),
    sessions: await db.sessions.toArray(),
    days: await db.days.toArray(),
    listening: await db.listening.toArray(),
    sentences: await db.sentences.toArray(),
    settings: (await db.settings.toArray()).filter((r) => !LOCAL_ONLY.has(r.key)),
    book: {
      pages: await bookDb.pages.toArray(),
      sheets: await bookDb.sheets.toArray(),
      scripts: await bookDb.scripts.toArray(),
      steps: await bookDb.steps.toArray(),
      days: await bookDb.days.toArray(),
      lastPage: lastPage(),
    },
  }
}

/** 복원하는 동안은 자동 백업이 "바뀌었다"고 착각하지 않게 */
export let restoring = false

export async function restoreBackup(data: BackupData): Promise<void> {
  if (!data || data.app !== 'english-study') throw new Error('이 사이트의 백업이 아니에요.')
  const keep = (await db.settings.toArray()).filter((r) => LOCAL_ONLY.has(r.key))
  restoring = true
  try {
    await db.transaction('rw', [...TABLES.map((t) => db[t]), db.settings], async () => {
      for (const t of TABLES) {
        const rows = (data as unknown as Record<string, unknown[] | undefined>)[t]
        // 예전 백업에는 리스닝·문장 표가 없을 수 있다 → 그때는 지금 것을 그대로 둔다
        if (!rows) continue
        await db[t].clear()
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (db[t] as any).bulkAdd(rows)
      }
      await db.settings.clear()
      await db.settings.bulkPut(data.settings.filter((r) => !LOCAL_ONLY.has(r.key)))
      if (keep.length) await db.settings.bulkPut(keep)
    })
    await loadProblemFixes()
    // 묶음 문제를 나누기 전 백업이면 여기서 나눈다
    await matchSplitPairs()
    await splitBundledMistakes()
    // 책 필기가 없던 예전 백업이면 지금 필기를 그대로 둔다
    const book = data.book
    if (book) {
      await bookDb.transaction('rw', BOOK_TABLES.map((t) => bookDb.table(t)), async () => {
        for (const t of BOOK_TABLES) {
          const rows = book[t]
          // 진도 기록이 없던 예전 백업이면 지금 것을 그대로 둔다
          if (!rows) continue
          await bookDb.table(t).clear()
          await bookDb.table(t).bulkPut(rows)
        }
      })
      try {
        if (book.lastPage) localStorage.setItem(LAST_PAGE, String(book.lastPage))
      } catch {
        /* ignore */
      }
      window.dispatchEvent(new Event(BOOK_RESTORED))
    }
  } finally {
    restoring = false
  }
}

/** 공부한 흔적이 거의 없는 새 브라우저인지 */
export async function isFreshLocal(): Promise<boolean> {
  const [sessions, mistakes, days] = await Promise.all([db.sessions.count(), db.mistakes.count(), db.days.count()])
  return sessions === 0 && mistakes === 0 && days === 0 && !(await hasBookNotes())
}

/** 기록이 바뀔 때마다 알려 준다 (자동 백업용) */
export function onDataChange(fn: () => void): void {
  for (const table of [...TABLES.map((t) => db.table(t)), db.settings, ...BOOK_TABLES.map((t) => bookDb.table(t))]) {
    const notify = () => {
      if (!restoring) setTimeout(fn, 0)
    }
    table.hook('creating', notify)
    table.hook('updating', notify)
    table.hook('deleting', notify)
  }
}
