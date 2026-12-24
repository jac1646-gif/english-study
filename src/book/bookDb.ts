/**
 * '내 책' 파일과 필기를 이 브라우저에만 저장한다.
 * 학습 기록 DB와 나눠 두어서 구글 드라이브 백업에 책 파일이 들어가지 않는다.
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

export interface PageNote {
  page: number
  marked?: 0 | 1
  note?: string
  strokes?: Stroke[]
  /** 이 쪽에 직접 연결한 음성 id */
  tracks?: number[]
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
  }
}

export const bookDb = new BookDB()

export async function patchPage(page: number, patch: Partial<PageNote>): Promise<void> {
  await bookDb.transaction('rw', bookDb.pages, async () => {
    const cur = (await bookDb.pages.get(page)) ?? { page }
    await bookDb.pages.put({ ...cur, ...patch, page })
  })
}
