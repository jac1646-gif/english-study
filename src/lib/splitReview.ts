import { db, type Mistake } from '../db/db'
import { normText } from './dedupe'
import { splitWordsMistake } from './quiz'
import { forgetSteps } from './recallSteps'
import { splitSentences } from './sentences'
import { MODEL_CATEGORY } from './srs'

type Step = { en: string; ko: string }

/** 전에 문장별로 만든 해석을 새로 나눈 문장에 나눠 준다. 문장이 서로 안 맞으면 null (다음 복습 때 새로 만든다) */
function alignSteps(parts: string[], steps: Step[]): Step[][] | null {
  const out: Step[][] = []
  let i = 0
  for (const p of parts) {
    const group: Step[] = []
    while (i < steps.length && normText(group.map((s) => s.en).join(' ')) !== normText(p)) group.push(steps[i++])
    if (normText(group.map((s) => s.en).join(' ')) !== normText(p)) return null
    out.push(group)
  }
  return i === steps.length ? out : null
}

/** 여러 문장을 한꺼번에 말하거나 쓰던 오답 하나를 문장마다 하나로. 나눌 것이 없으면 null */
export function splitMistake(m: Mistake): Mistake[] | null {
  const recall = m.kind === 'conversation' || ((m.kind === 'repeat' || m.kind === 'writing') && m.category === MODEL_CATEGORY)
  if (!recall) return null
  const parts = splitSentences(m.answer)
  if (parts.length < 2) return null
  const steps = m.steps?.length ? alignSteps(parts, m.steps) : null
  const said = m.userAnswer?.split(' / ')
  const saidEach = steps && said?.length === m.steps!.length ? said : null
  let k = 0
  return parts.map((answer, i) => {
    const mine = steps && saidEach ? saidEach.slice(k, (k += steps[i].length)).join(' ') : m.userAnswer
    return {
      ...m,
      id: i === 0 ? m.id : undefined,
      answer,
      whole: m.whole ?? m.answer,
      userAnswer: mine,
      steps: steps ? [{ en: answer, ko: steps[i].map((s) => s.ko).join(' ') }] : undefined,
    }
  })
}

/**
 * 이미 오답 노트에 있는 묶음 문제(여러 문장, 단어 완성 문단)를 하나씩 나눈다.
 * 복습 날짜와 연속 정답은 그대로 물려받는다. 나눌 것이 없으면 아무 일도 하지 않으므로 여러 번 불러도 된다.
 */
export async function splitBundledMistakes(): Promise<void> {
  await db.transaction('rw', db.mistakes, db.listening, async () => {
    for (const m of await db.mistakes.filter((x) => !x.graduated).toArray()) {
      const words = splitWordsMistake(m)
      const rows = words ?? splitMistake(m)
      if (!rows) continue
      forgetSteps(m.id!)
      const li = !words && m.refId != null ? await db.listening.get(m.refId) : undefined
      if (words) await db.mistakes.delete(m.id!)
      for (const { id, ...row } of rows) {
        // 같은 빈칸이 이미 따로 담겨 있으면 그것을 쓴다
        if (words && (await db.mistakes.where('[kind+refId]').equals([row.kind, row.refId!]).count())) continue
        if (li?.type === 'model') {
          // 스피킹으로 담은 답변은 문장마다 자기 리스닝 행을 가진다
          if (id != null) await db.listening.update(li.id!, { text: row.answer })
          else {
            const { id: _, ...copy } = li
            row.refId = (await db.listening.add({ ...copy, text: row.answer })) as number
          }
        }
        if (id != null) await db.mistakes.put({ ...row, id })
        else await db.mistakes.add(row)
      }
    }
  })
}
