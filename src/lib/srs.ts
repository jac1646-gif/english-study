import { db, type Mistake, type MistakeKind, type TestType } from '../db/db'
import { addDays, today } from './date'
import { splitSentences } from './sentences'

/** 인터뷰 모범 답변을 오답 노트에 담은 것 */
export const MODEL_CATEGORY = '모범 답변'

/** 간격 반복: 1일, 3일, 7일, 14일 뒤 */
export const INTERVALS = [1, 3, 7, 14]
/** 연속 정답 몇 번이면 졸업 */
export const GRADUATE_STREAK = 2

export interface NewMistake {
  kind: MistakeKind
  refId?: number
  testType?: TestType
  quizKey?: string
  prompt: string
  answer: string
  whole?: string
  userAnswer?: string
  note?: string
  category?: string
}

/**
 * 오답 노트에 추가. 같은 단어(같은 종류+refId)가 이미 있으면
 * 새로 만들지 않고 처음 단계로 되돌린다.
 */
export async function recordMistake(m: NewMistake): Promise<void> {
  const due = addDays(today(), INTERVALS[0])
  if (m.refId != null) {
    const existing = await db.mistakes
      .where('[kind+refId]')
      .equals([m.kind, m.refId])
      .first()
    if (existing?.id != null) {
      await db.mistakes.update(existing.id, {
        step: 0,
        streak: 0,
        graduated: 0,
        dueDate: due,
        wrongCount: existing.wrongCount + 1,
        userAnswer: m.userAnswer,
        testType: m.testType,
      })
      return
    }
  }
  await db.mistakes.add({
    ...m,
    createdAt: Date.now(),
    dueDate: due,
    step: 0,
    streak: 0,
    wrongCount: 1,
    graduated: 0,
  })
}

/** 복습 결과 반영 */
export async function reviewResult(
  mistake: Mistake,
  correct: boolean,
  userAnswer?: string,
): Promise<{ graduated: boolean; nextDue?: string }> {
  if (mistake.id == null) return { graduated: false }
  if (correct) {
    const streak = mistake.streak + 1
    if (streak >= GRADUATE_STREAK) {
      await db.mistakes.update(mistake.id, {
        streak,
        graduated: 1,
        lastReviewedAt: Date.now(),
      })
      return { graduated: true }
    }
    const step = Math.min(mistake.step + 1, INTERVALS.length - 1)
    const nextDue = addDays(today(), INTERVALS[step])
    await db.mistakes.update(mistake.id, {
      streak,
      step,
      dueDate: nextDue,
      lastReviewedAt: Date.now(),
    })
    return { graduated: false, nextDue }
  }
  const nextDue = addDays(today(), INTERVALS[0])
  await db.mistakes.update(mistake.id, {
    streak: 0,
    step: 0,
    dueDate: nextDue,
    wrongCount: mistake.wrongCount + 1,
    userAnswer,
    lastReviewedAt: Date.now(),
  })
  return { graduated: false, nextDue }
}

/** 인터뷰 모범 답변을 라이팅(써 보기) 또는 스피킹(따라 말하기) 복습으로 담는다. 문장마다 따로 한 문제가 된다 */
export async function saveModelAnswer(
  mode: 'writing' | 'speaking',
  question: string,
  answer: string,
  said?: string,
): Promise<void> {
  const kind = mode === 'writing' ? 'writing' : 'repeat'
  const dup = await db.mistakes
    .where('kind')
    .equals(kind)
    .filter((m) => m.category === MODEL_CATEGORY && (m.whole ?? m.answer) === answer)
    .first()
  if (dup) return
  const note = said ? `질문: ${question}\n내 대답: ${said}` : `질문: ${question}`
  const parts = splitSentences(answer)
  await db.transaction('rw', db.mistakes, db.listening, async () => {
    for (const text of parts) {
      const row = { prompt: question, answer: text, whole: parts.length > 1 ? answer : undefined, note, category: MODEL_CATEGORY }
      if (mode === 'writing') {
        await recordMistake({ kind: 'writing', ...row })
        continue
      }
      const refId = await db.listening.add({
        type: 'model',
        text,
        ko: `질문: ${question}`,
        source: 'ai',
        seen: 0,
        correct: 0,
        createdAt: Date.now(),
      })
      await recordMistake({ kind: 'repeat', refId: refId as number, ...row })
    }
  })
}

/** 오늘 복습할 오답 (오늘 이전 마감 포함) */
export async function dueMistakes(): Promise<Mistake[]> {
  const t = today()
  const list = await db.mistakes.where('dueDate').belowOrEqual(t).toArray()
  return list.filter((m) => !m.graduated)
}

/** 회화 첨삭: 고친 말이 여러 문장이면 문장마다 따로 담는다 */
export async function recordSpokenFix(m: Omit<NewMistake, 'kind' | 'whole'>): Promise<void> {
  const parts = splitSentences(m.answer)
  for (const answer of parts) await recordMistake({ ...m, kind: 'conversation', answer, whole: parts.length > 1 ? m.answer : undefined })
}
