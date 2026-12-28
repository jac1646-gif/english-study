import { translateMany } from '../ai/tasks'
import { db, type ListenItem, type Mistake } from '../db/db'
import { getSettings } from './settings'

export type Step = { en: string; ko: string }

/** 복습 카드 하나의 영어·한국어. 진행 중인 번역은 함께 기다린다 */
const pending = new Map<number, Promise<Step[] | null>>()

/** 정답을 고치면 전에 만든 해석은 버린다 */
export const forgetSteps = (id: number) => pending.delete(id)

/** AI 없이 바로 알 수 있는 해석 (따라 말하기 기본 문장 등) */
export function knownSteps(m: Mistake, li?: ListenItem): Step[] | null {
  if (m.steps?.length) return m.steps
  if (li && li.type !== 'model' && li.ko && !li.ko.startsWith('질문:')) return [{ en: li.text, ko: li.ko }]
  return null
}

/**
 * 복습을 시작할 때 해석이 필요한 카드들을 한꺼번에 번역해 둔다.
 * 처음 카드만 잠깐 기다리고 나머지는 바로 나오게 하려고, 앞의 3개를 먼저 보내고 나머지는 이어서 보낸다.
 */
export async function prefetchSteps(list: { m: Mistake; li?: ListenItem }[]): Promise<void> {
  if (!(await getSettings()).geminiKey) return
  const need = list.filter((x) => x.m.id != null && !knownSteps(x.m, x.li) && !pending.has(x.m.id))
  const chunks = need.length > 3 ? [need.slice(0, 3), ...chunk(need.slice(3), 8)] : [need]
  for (const c of chunks) {
    if (!c.length) continue
    const job = translateMany(c.map((x) => ({ text: x.m.answer, whole: x.m.whole })))
    c.forEach((x, k) => {
      pending.set(
        x.m.id!,
        job.then(
          async (r) => {
            const s = r[k]
            if (s) await db.mistakes.update(x.m.id!, { steps: s })
            return s
          },
          () => null,
        ),
      )
    })
  }
}

/** 카드에서 쓸 영어와 해석: 저장된 것 → 미리 받는 중인 것. 해석이 없으면 ko가 비어 있다. 늘 한 문제로 합쳐서 준다 */
export async function stepFor(m: Mistake, li?: ListenItem): Promise<Step> {
  let s = knownSteps(m, li)
  if (!s && m.id != null) {
    if (!pending.has(m.id)) await prefetchSteps([{ m, li }])
    s = (await pending.get(m.id)) ?? null
  }
  return { en: m.answer, ko: (s ?? []).map((x) => x.ko).join(' ') }
}

function chunk<T>(a: T[], n: number): T[][] {
  const out: T[][] = []
  for (let i = 0; i < a.length; i += n) out.push(a.slice(i, i + n))
  return out
}
