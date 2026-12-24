import { BOOK_UNITS, type BookUnit, type SheetForm } from '../data/bookIndex'
import { recordMistake } from '../lib/srs'
import type { Sheet } from './bookDb'

/** 이 번호가 A~D로 답하는 문제인지 */
export function isChoice(form: SheetForm, q: number, unit?: BookUnit | null): boolean {
  if (form !== 'choice') return false
  return !(unit?.textQ && q >= unit.textQ[0] && q <= unit.textQ[1])
}

const norm = (s: string) => s.trim().toLowerCase().replace(/[’‘]/g, "'").replace(/[.!?,]+$/g, '').replace(/\s+/g, ' ')
export const sameBookAnswer = (mine: string, right: string) => norm(mine) !== '' && norm(mine) === norm(right)

/** 한 줄로 적은 정답을 문제별로 나눈다. 객관식은 붙여 써도 되고(BCAD), 글자 답은 쉼표로 나눈다 */
export function splitKey(line: string, choice: boolean): string[] {
  if (choice) return (line.toUpperCase().match(/[A-D]/g) ?? [])
  return line.split(/[,\n]/).map((s) => s.trim()).filter(Boolean)
}

/** 오답 노트가 책 문제를 다시 찾는 이름표: book:답안지:번호:시작쪽:끝쪽:방식 */
export const bookQuizKey = (s: Sheet, q: number, choice: boolean) => `book:${s.key}:${q}:${s.from}:${s.to}:${choice ? 'c' : 't'}`

export interface BookRef {
  key: string
  q: number
  from: number
  to: number
  choice: boolean
  unit: BookUnit | null
}

export function parseBookKey(k?: string): BookRef | null {
  const m = k?.match(/^book:([^:]+):(\d+):(\d+):(\d+):([ct])$/)
  if (!m) return null
  return { key: m[1], q: +m[2], from: +m[3], to: +m[4], choice: m[5] === 'c', unit: BOOK_UNITS.find((u) => u.id === m[1]) ?? null }
}

/** 틀린 문제를 오답 노트에 담는다. 책 내용은 넣지 않고 쪽과 번호만 남긴다 */
export async function saveBookMistake(s: Sheet, q: number, label: string, choice: boolean): Promise<void> {
  const r = s.results[q]
  await recordMistake({
    kind: 'book',
    refId: s.from * 1000 + q,
    quizKey: bookQuizKey(s, q, choice),
    prompt: `${label} ${q}번`,
    answer: r.answer,
    userAnswer: s.answers[q],
    note: r.why || undefined,
    category: label.replace(/^모의 \d회 /, '').replace(/ (연습|모듈 \d)$/, ''),
  })
}
