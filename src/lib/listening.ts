import { atLevel, getSettings } from './settings'
import { db, type ListenItem } from '../db/db'
import { shuffle } from './questions'

/** 아직 안 들은 문제·덜 들은 문제부터 고른다 (같은 횟수 안에서는 섞기) */
export async function pickListenItems(type: ListenItem['type'], n: number): Promise<ListenItem[]> {
  const stage = (await getSettings()).stage
  const all = (await db.listening.where('type').equals(type).toArray()).filter((x) => type === 'model' || atLevel(x, stage))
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
