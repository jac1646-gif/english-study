import { bookUnits, type BookUnit, type SheetForm } from '../data/bookIndex'
import { bookPage } from './bookMap'
import { ORDER_SPOTS, type OrderSpot } from '../data/bookSpots'
import { recordMistake } from '../lib/srs'
import type { KeyItem, Sheet } from './bookDb'

/** 이 번호가 A~D로 답하는 문제인지 */
export function isChoice(form: SheetForm, q: number, unit?: BookUnit | null): boolean {
  if (form !== 'choice') return false
  return !(unit?.textQ && q >= unit.textQ[0] && q <= unit.textQ[1])
}

const LETTERS = ['A', 'B', 'C', 'D']
/** 고를 수 있는 답의 화면 이름. 답은 언제나 A, B, C…로 저장한다 */
export const optionNames = (unit?: BookUnit | null): string[] => unit?.opts ?? LETTERS
/** 저장한 글자(B)를 화면 이름(뒤)으로 */
export const answerName = (v: string, choice: boolean, unit?: BookUnit | null): string =>
  (choice && unit?.opts?.[v.charCodeAt(0) - 65]) || v
/** 화면 이름(뒤)을 저장한 글자(B)로 */
export function answerLetter(v: string, unit?: BookUnit | null): string {
  const i = unit?.opts?.indexOf(v) ?? -1
  return i < 0 ? v : String.fromCharCode(65 + i)
}

const norm = (s: string) => s.trim().toLowerCase().replace(/[’‘]/g, "'").replace(/[.!?,]+$/g, '').replace(/\s+/g, ' ')
export const sameBookAnswer = (mine: string, right: string) => norm(mine) !== '' && norm(mine) === norm(right)

/* ───── 문장 만들기: 책의 단어 카드를 눌러 만든 답 ('#3,1,2') ───── */

export const isPicked = (v?: string) => !!v?.startsWith('#')
/** 밑줄마다 놓인 카드 번호 (1부터, 0은 빈자리) */
export function pickedChips(v: string | undefined, slots: number): number[] {
  const n = isPicked(v) ? v!.slice(1).split(',').map(Number) : []
  return Array.from({ length: slots }, (_, i) => n[i] || 0)
}
export const packChips = (n: number[]) => (n.some(Boolean) ? `#${n.join(',')}` : '')

/** 카드를 누르면 첫 빈자리에 놓고, 놓인 카드를 누르면 뺀다 */
export function toggleChip(v: string | undefined, slots: number, chip: number): string {
  const n = pickedChips(v, slots)
  const at = n.includes(chip) ? n.indexOf(chip) : n.indexOf(0)
  if (at < 0) return packChips(n)
  n[at] = n[at] === chip ? 0 : chip
  return packChips(n)
}

export function orderSpot(from: number, to: number, q: number): OrderSpot | null {
  for (let p = from; p <= to; p++) {
    const s = ORDER_SPOTS[bookPage(p)]?.find((x) => x[0] === q)
    if (s) return s
  }
  return null
}

/** 답을 다 적었는지 (문장 만들기는 밑줄이 모두 차야 한다) */
export const isFilled = (v?: string) => !!v?.trim() && !(isPicked(v) && /[#,]0/.test(v!))

const plain = (s: string) => ` ${norm(s).replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim()} `

/** AI가 읽은 카드 순서가 정답 문장과 맞는지 확인한다. 어긋나면 채점에 쓰지 않는다 */
export function usableOrder(k: KeyItem, spot: OrderSpot): boolean {
  if (k.chips?.length !== spot[2].length || k.order?.length !== spot[1].length || new Set(k.order).size !== k.order.length) return false
  const s = plain(k.answer)
  let at = 0
  for (const n of k.order) {
    const c = plain(k.chips[n - 1] ?? '')
    const i = c.trim() ? s.indexOf(c, at) : -1
    if (i < 0) return false
    at = i + c.length - 1
  }
  return true
}

/** 정답표로 채점 */
export function checkAnswer(mine: string, k: KeyItem): boolean {
  if (isPicked(mine)) {
    const text = (n: number) => plain(k.chips?.[n - 1] ?? `?${n}`)
    const n = mine.slice(1).split(',').map(Number)
    return n.length === k.order?.length && n.every((x, i) => text(x) === text(k.order![i]))
  }
  return sameBookAnswer(mine, k.answer) || (!!k.word && sameBookAnswer(mine, k.word)) || (!!k.chips && plain(mine) === plain(k.answer))
}

/** 오답 노트에 보여 줄 내 답 */
export function answerText(v: string | undefined, k?: KeyItem): string {
  if (!isPicked(v)) return v ?? ''
  return v!.slice(1).split(',').map((n) => k?.chips?.[+n - 1] ?? '□').join(' / ')
}

/** 한 줄로 적은 정답을 문제별로 나눈다. 객관식은 붙여 써도 되고(BCAD), 글자 답은 쉼표로 나눈다 */
export function splitKey(line: string, choice: boolean, unit?: BookUnit | null): string[] {
  if (choice && unit?.opts) {
    // 앞뒤뒤, ①③②, 132, ABB 모두 읽는다
    const names = unit.opts
    return [...line.toUpperCase()].flatMap((c) => {
      const i = names.includes(c) ? names.indexOf(c) : /[1-9]/.test(c) ? +c - 1 : c.charCodeAt(0) - 65
      return names[i] ? [String.fromCharCode(65 + i)] : []
    })
  }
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
  const unit = bookUnits().find((u) => u.id === m[1]) ?? null
  // 쪽 수가 다른 파일로 바꿔 넣었어도 지금 파일의 쪽을 편다
  return { key: m[1], q: +m[2], from: unit?.from ?? +m[3], to: unit?.to ?? +m[4], choice: m[5] === 'c', unit }
}

/** 틀린 문제를 오답 노트에 담는다. 책 내용은 넣지 않고 쪽과 번호만 남긴다 */
export async function saveBookMistake(s: Sheet, q: number, label: string, choice: boolean, key?: KeyItem): Promise<void> {
  const r = s.results[q]
  const unit = bookUnits().find((u) => u.id === s.key)
  if (unit?.open) return
  await recordMistake({
    kind: 'book',
    refId: s.from * 1000 + q,
    quizKey: bookQuizKey(s, q, choice),
    prompt: `${label} ${q}번`,
    answer: answerName(r.answer, choice, unit),
    userAnswer: answerName(answerText(s.answers[q], key), choice, unit),
    note: r.why || undefined,
    category: label.replace(/^모의 \d회 /, '').replace(/ (연습|예제|QUIZ \d|모듈 \d)$/, ''),
  })
}
