/**
 * '내 책' 파일과 필기를 이 브라우저에 저장한다. 사이트 서버나 저장소에는 올라가지 않는다.
 * 드라이브에 연결하면 필기는 공부 기록과 함께(lib/backup.ts), 파일은 따로(lib/bookDrive.ts) 내 드라이브에 백업된다.
 */
import Dexie, { type Table } from 'dexie'
import type { SheetForm } from '../data/bookIndex'

export interface BookFile {
  key: 'pdf'
  name: string
  size: number
  pages: number
  blob: Blob
}

export interface Track {
  id?: number
  /** 확장자를 뺀 파일 이름 */
  name: string
  folder: string
  size: number
  blob: Blob
}

/** 쪽 위에 그은 선. 좌표는 쪽 크기를 1로 본 비율 */
export interface Stroke {
  tool: 'pen' | 'mark'
  color: string
  pts: number[]
}

export const trackKey = (t: { folder: string; name: string }) => `${t.folder}/${t.name}`

export interface PageNote {
  page: number
  marked?: 0 | 1
  note?: string
  strokes?: Stroke[]
  /** 이 쪽에 직접 연결한 음성 (trackKey). 다른 컴퓨터로 옮겨도 이어지게 번호 대신 이름을 쓴다 */
  tracks?: string[]
}

export interface SheetResult {
  ok: boolean
  answer: string
  why?: string
}

export interface Sheet {
  /** 답안지 이름표: 책 단원 id 또는 p쪽번호 */
  key: string
  from: number
  to: number
  q: [number, number]
  form: SheetForm
  answers: Record<number, string>
  results: Record<number, SheetResult>
}

export interface ScriptPart {
  /** 문제 번호 (예: "1-2") */
  q: string
  lines: { speaker: string; text: string }[]
}

class BookDB extends Dexie {
  files!: Table<BookFile, string>
  tracks!: Table<Track, number>
  pages!: Table<PageNote, number>
  sheets!: Table<Sheet, string>
  scripts!: Table<{ key: string; parts: ScriptPart[] }, string>
  constructor() {
    super('english-study-book')
    this.version(1).stores({ files: 'key', tracks: '++id, name', pages: 'page, marked', sheets: 'key', scripts: 'key' })
    this.version(2).upgrade(async (tx) => {
      const names = new Map<number, string>()
      await tx.table<Track, number>('tracks').each((t) => void names.set(t.id!, trackKey(t)))
      await tx.table('pages').toCollection().modify((p: { tracks?: (number | string)[] }) => {
        if (p.tracks) p.tracks = p.tracks.map((x) => (typeof x === 'number' ? names.get(x) : x)).filter((x) => x != null)
      })
    })
  }
}

export const bookDb = new BookDB()

export async function patchPage(page: number, patch: Partial<PageNote>): Promise<void> {
  await bookDb.transaction('rw', bookDb.pages, async () => {
    const cur = (await bookDb.pages.get(page)) ?? { page }
    await bookDb.pages.put({ ...cur, ...patch, page })
  })
}
