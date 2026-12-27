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
  /** 문장 만들기를 책 위에서 풀면 '#3,1,2'처럼 누른 카드 번호를 적는다 (0은 빈자리) */
  answers: Record<number, string>
  results: Record<number, SheetResult>
}

export interface ScriptPart {
  /** 문제 번호 (예: "1-2") */
  q: string
  lines: { speaker: string; text: string }[]
}

/** 정답·해설 쪽에서 AI가 읽어 온 정답 하나. 한 번 읽어 두면 다음 채점은 바로 된다 */
export interface KeyItem {
  /** 객관식은 A~D, 빈칸은 빠진 글자, 문장 만들기는 완성된 문장 */
  answer: string
  /** 빈칸을 채운 단어 전체 */
  word?: string
  /** 문장 만들기: 책에 인쇄된 순서대로 단어 카드 */
  chips?: string[]
  /** 문장 만들기: 밑줄에 들어갈 카드 번호 (1부터) */
  order?: number[]
  why?: string
}

/** 책에서 끝낸 것 하나. 다시 풀기로 답을 지워도 진도는 남는다 */
export interface StepDone {
  /** 설명 쪽은 'p12', 문제는 '단원id#번호' (쪽은 562쪽 스캔본 기준). '_start'는 기록을 시작했다는 표시 */
  key: string
  /** 끝낸 날. 진도 기록이 생기기 전에 했거나 직접 표시한 것은 빈 글자 */
  date: string
  /** '이미 했어요'로 직접 표시한 것 */
  manual?: 1
}

/** 날마다 책을 공부한 시간과 그날의 분량 */
export interface BookDay {
  date: string
  sec: number
  /** 그날 분량 (분) */
  goal?: number
  /** 그날 하기로 한 것 (StepDone.key) */
  plan?: string[]
  pace?: number
}

class BookDB extends Dexie {
  files!: Table<BookFile, string>
  tracks!: Table<Track, number>
  pages!: Table<PageNote, number>
  sheets!: Table<Sheet, string>
  scripts!: Table<{ key: string; parts: ScriptPart[] }, string>
  keys!: Table<{ key: string; items: Record<number, KeyItem> }, string>
  steps!: Table<StepDone, string>
  days!: Table<BookDay, string>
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
    this.version(3).stores({ keys: 'key' })
    this.version(4).stores({ steps: 'key, date', days: 'date' })
  }
}

export const bookDb = new BookDB()

export async function patchPage(page: number, patch: Partial<PageNote>): Promise<void> {
  await bookDb.transaction('rw', bookDb.pages, async () => {
    const cur = (await bookDb.pages.get(page)) ?? { page }
    await bookDb.pages.put({ ...cur, ...patch, page })
  })
}
