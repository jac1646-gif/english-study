import { judgeWriting, type WritingTask } from '../ai/tasks'
import { getSettings } from './settings'
import { sameAnswer } from './speech'

export interface WritingGrade {
  ok: boolean
  /** 왜 맞았는지·틀렸는지 (AI가 채점했을 때) */
  why?: string
  /** 틀린 내 문장을 최소한만 고친 문장 */
  fixed?: string
  /** AI 없이 글자만 견줘 채점한 이유. 같은 뜻의 다른 문장을 알아보지 못한다 */
  textOnly?: 'nokey' | 'error'
  err?: string
}

const tidy = (s: string) => s.trim().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ')

/** 직접 쓴 문장을 채점한다. 정답과 같으면 바로, 다르면 AI가 뜻과 문법을 보고 판단한다 */
export async function gradeWriting(t: WritingTask): Promise<WritingGrade> {
  const mine = tidy(t.user)
  if (!mine) return { ok: false }
  if (mine === tidy(t.answer)) return { ok: true }
  if (t.wrong && mine === tidy(t.wrong)) return { ok: false, why: '처음에 쓴 틀린 문장과 똑같아요.' }
  // 대소문자·문장부호를 고치는 문제에서는 그 차이를 무시하면 안 된다
  const markOnly = !!t.wrong && sameAnswer(t.wrong, t.answer)
  if (!markOnly && sameAnswer(mine, t.answer)) return { ok: true }
  if (!(await getSettings()).geminiKey) return { ok: false, textOnly: 'nokey' }
  try {
    return await judgeWriting(t)
  } catch (e) {
    return { ok: false, textOnly: 'error', err: e instanceof Error ? e.message : String(e) }
  }
}
