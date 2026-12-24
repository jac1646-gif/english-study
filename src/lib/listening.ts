import { atLevel, getSettings } from './settings'
import { db, type ListenItem } from '../db/db'
import { shuffle } from './questions'
import { generateListening } from '../ai/tasks'

/** 상황별 따라 말하기 문장은 topic이 이렇게 시작한다. 일반 따라 말하기에는 섞지 않는다 (같은 문장이 두 번 나오지 않게) */
export const SCENARIO_TOPIC = '상황: '

/** 아직 안 들은 문제·덜 들은 문제부터 고른다 (같은 횟수 안에서는 섞기) */
export async function pickListenItems(type: ListenItem['type'], n: number): Promise<ListenItem[]> {
  const s = await getSettings()
  const stage = s.stage
  const load = async () => (await db.listening.where('type').equals(type).toArray()).filter((x) => type === 'model' || (atLevel(x, stage) && !x.topic?.startsWith(SCENARIO_TOPIC)))
  let all = await load()
  // 안 풀어 본 문제가 모자라면 AI로 새 문제를 채운다 (키가 있을 때만, 실패하면 있던 문제로)
  if (type !== 'model' && s.geminiKey && all.filter((x) => x.seen === 0).length < n) {
    try {
      await generateListening(type, Math.max(10, n))
      all = await load()
    } catch {
      /* 있던 문제로 진행 */
    }
  }
  const groups = new Map<number, ListenItem[]>()
  for (const it of all) {
    const k = it.seen
    if (!groups.has(k)) groups.set(k, [])
    groups.get(k)!.push(it)
  }
  const out: ListenItem[] = []
  for (const k of [...groups.keys()].sort((a, b) => a - b)) {
    out.push(...shuffle(groups.get(k)!))
    if (out.length >= n) break
  }
  return out.slice(0, n)
}

export async function markListened(item: ListenItem, ok: boolean): Promise<void> {
  if (item.id == null) return
  const cur = await db.listening.get(item.id)
  if (!cur) return
  await db.listening.update(item.id, {
    seen: cur.seen + 1,
    correct: cur.correct + (ok ? 1 : 0),
    lastSeenAt: Date.now(),
  })
}

/** 최근 14일 받아쓰기 정확도 (단어 기준, 300단어 이상 들어야 계산) */
export function dictationRateFrom(sessions: { activity: string; correct?: number; total?: number }[]) {
  let c = 0
  let t = 0
  for (const s of sessions) {
    if (s.activity === 'dictation' && s.total) {
      c += s.correct ?? 0
      t += s.total
    }
  }
  return { rate: t >= 300 ? c / t : null, total: t }
}
