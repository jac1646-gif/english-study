import { db } from '../db/db'
import { MINI_TESTS } from '../data/miniTests'
import { parseWords, type ListeningSet, type MC, type ReadingSet } from '../data/mockTests'
import { READING_ALL } from '../data/reading'
import { TALK_ALL } from '../data/longListening'
import { normText } from './dedupe'
import { shuffle } from './questions'
import { getSettings, levelFor } from './settings'
import { recordMistake } from './srs'

/** 리딩·긴 듣기·미니 모의고사의 지문(또는 대본) 하나와 딸린 문제들 */
export interface QuizSet {
  id: string
  level?: 1 | 2
  name: string
  set: ReadingSet | ListeningSet
  /** 한국어 요지 */
  ko?: string
  vocab?: { en: string; ko: string }[]
}

/** 단어 완성 문단은 빈칸 10개 중 8개 이상이면 통과 */
export const WORDS_PASS = 0.8

const SECTION_NAME = { words: '단어 완성', daily: '실용문', academic: '학술 지문', response: '응답 고르기', conversation: '대화', announcement: '공지', talk: '강연' }

const miniSetId = (testId: string, sec: 'r' | 'l', i: number) => `${testId}:${sec}${i}`

const ALL: Map<string, QuizSet> = new Map(
  [
    ...READING_ALL,
    ...TALK_ALL,
    ...MINI_TESTS.flatMap((t) => [
      ...t.reading.modules[0].map((set, i): QuizSet => ({ id: miniSetId(t.id, 'r', i), name: `미니 ${t.id.slice(4)} · ${SECTION_NAME[set.kind]}`, set })),
      ...t.listening.modules[0].map((set, i): QuizSet => ({ id: miniSetId(t.id, 'l', i), name: `미니 ${t.id.slice(4)} · ${SECTION_NAME[set.kind]}`, set })),
    ]),
  ].map((x) => [x.id, x]),
)

export const isListening = (s: QuizSet['set']): s is ListeningSet =>
  s.kind === 'response' || s.kind === 'conversation' || s.kind === 'announcement' || s.kind === 'talk'

export function questionsOf(s: QuizSet['set']): MC[] {
  if (s.kind === 'words') return []
  if (s.kind === 'response') return [{ q: 'Choose the best response.', options: s.options, answer: s.answer, why: s.why }]
  return s.questions
}

export function blanksOf(text: string) {
  return parseWords(text).flatMap((p) => (p.kind === 'blank' ? [p] : []))
}

export const sameLetters = (a: string, b: string) => a.trim().toLowerCase() === b.toLowerCase()

/** 문제 하나를 가리키는 열쇠: "ra03#2" (질문 번호) 또는 "rw01#w" (단어 완성 문단) */
type QuizPart = number | 'w'
const quizKey = (setId: string, part: QuizPart) => `${setId}#${part}`

export function findQuiz(key: string | undefined): { item: QuizSet; part: QuizPart } | null {
  if (!key) return null
  const [id, p] = key.split('#')
  const item = ALL.get(id)
  if (!item) return null
  if (p === 'w') return item.set.kind === 'words' ? { item, part: 'w' } : null
  return questionsOf(item.set)[Number(p)] ? { item, part: Number(p) } : null
}

/** 오답 노트의 [종류+refId] 중복 확인에 쓸 숫자 (열쇠 글자로 정해진다) */
function keyId(key: string): number {
  let h = 5381
  for (const ch of key) h = (h * 33 + ch.charCodeAt(0)) % 9007199254
  return h
}

/** 틀린 질문을 오답 노트에 담는다 (같은 문제는 한 줄로 합쳐진다) */
export async function recordQuizMistake(item: QuizSet, qi: number, picked: number | undefined): Promise<void> {
  const q = questionsOf(item.set)[qi]
  const key = quizKey(item.id, qi)
  await recordMistake({
    kind: isListening(item.set) ? 'talk' : 'reading',
    refId: keyId(key),
    quizKey: key,
    prompt: item.set.kind === 'response' ? item.set.line : `[${item.name}] ${q.q}`,
    answer: q.options[q.answer],
    userAnswer: picked == null ? '(안 고름)' : q.options[picked],
    note: q.why,
    category: SECTION_NAME[item.set.kind],
  })
}

/** 단어 완성 문단: 통과하지 못했으면 틀린 단어와 함께 문단째 담는다 */
export async function recordWordsMistake(item: QuizSet, typed: string[]): Promise<void> {
  if (item.set.kind !== 'words') return
  const missed = blanksOf(item.set.text).filter((b, i) => !sameLetters(typed[i] ?? '', b.missing))
  const key = quizKey(item.id, 'w')
  await recordMistake({
    kind: 'reading',
    refId: keyId(key),
    quizKey: key,
    prompt: `[${item.name}] 단어 완성`,
    answer: missed.map((b) => b.shown + b.missing).join(', '),
    userAnswer: `${typed.length - missed.length} / ${typed.length}`,
    category: SECTION_NAME.words,
  })
}

/* ───────── 미니 모의고사 채점 결과 → 오답 노트 ───────── */

export async function recordMiniQuiz(testId: string, sec: 'r' | 'l', setIdx: number, part: QuizPart, answer: number | string[] | undefined): Promise<void> {
  const item = ALL.get(miniSetId(testId, sec, setIdx))
  if (!item) return
  if (part === 'w') {
    if (item.set.kind !== 'words' || !Array.isArray(answer)) return
    const bs = blanksOf(item.set.text)
    const got = bs.filter((b, i) => sameLetters(answer[i] ?? '', b.missing)).length
    if (got < bs.length * WORDS_PASS) await recordWordsMistake(item, answer)
    return
  }
  const picked = Array.isArray(answer) ? undefined : answer
  if (picked !== questionsOf(item.set)[part].answer) await recordQuizMistake(item, part, picked)
}

/** 문장 만들기 오답은 연습과 같은 카드로 복습하도록 문제 행을 만들어 가리킨다 (푼 문제로 표시해 연습엔 다시 안 나옴) */
export async function recordMiniSentence(s: { context: string; answer: string; ko: string; extra?: string }, ok: boolean, user: string): Promise<void> {
  if (ok) return
  const same = await db.sentences.filter((x) => [x.answer, x.orig ?? ''].some((a) => normText(a) === normText(s.answer))).first()
  const refId = same?.id ?? (await db.sentences.add({ ...s, level: levelFor((await getSettings()).stage), source: 'core', seen: 1, correct: 0, lastSeenAt: Date.now(), createdAt: Date.now() }))
  await recordMistake({ kind: 'sentence', refId: refId as number, prompt: s.context, answer: s.answer, userAnswer: user, note: s.ko, category: '어순' })
}

export async function recordMiniRepeat(text: string, ko: string, ok: boolean, said: string): Promise<void> {
  if (ok) return
  const same = await db.listening.filter((x) => x.type === 'repeat' && [x.text, x.orig ?? ''].some((a) => normText(a) === normText(text))).first()
  const refId = same?.id ?? (await db.listening.add({ type: 'repeat', text, ko, level: levelFor((await getSettings()).stage), source: 'core', seen: 1, correct: 0, lastSeenAt: Date.now(), createdAt: Date.now() }))
  await recordMistake({ kind: 'repeat', refId: refId as number, prompt: text, answer: text, userAnswer: said, note: ko, category: '발음' })
}

/* ───────── 연습할 지문 고르기 ───────── */

export interface QuizPayload {
  sets: string[]
}

/** 지문마다 지금까지 푼 횟수 (학습 기록에서 센다) */
export async function quizSeen(): Promise<Map<string, number>> {
  const ss = await db.sessions.where('activity').anyOf('reading', 'talk').toArray()
  const seen = new Map<string, number>()
  for (const s of ss) for (const id of (s.payload as QuizPayload | undefined)?.sets ?? []) seen.set(id, (seen.get(id) ?? 0) + 1)
  return seen
}

/** 안 푼 것부터, 그 안에서는 지금 단계에 맞는 것부터 고른다 */
export async function pickQuiz(pool: QuizSet[], n: number): Promise<QuizSet[]> {
  const seen = await quizSeen()
  const lv = levelFor((await getSettings()).stage)
  const rank = (x: QuizSet) => (seen.get(x.id) ?? 0) * 10 + (x.level === lv ? 0 : 1)
  return shuffle(pool)
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, n)
}
