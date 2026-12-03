import { atLevel, getSettings } from './settings'
import { db, type SentenceItem } from '../db/db'
import { shuffle } from './questions'

export async function pickSentences(n: number): Promise<SentenceItem[]> {
  const stage = (await getSettings()).stage
  const all = (await db.sentences.toArray()).filter((x) => atLevel(x, stage))
  const groups = new Map<number, SentenceItem[]>()
  for (const it of all) {
    if (!groups.has(it.seen)) groups.set(it.seen, [])
    groups.get(it.seen)!.push(it)
  }
  const out: SentenceItem[] = []
  for (const k of [...groups.keys()].sort((a, b) => a - b)) {
    out.push(...shuffle(groups.get(k)!))
    if (out.length >= n) break
  }
  return out.slice(0, n)
}

export async function markSentence(item: SentenceItem, ok: boolean): Promise<void> {
  if (item.id == null) return
  const cur = await db.sentences.get(item.id)
  if (!cur) return
  await db.sentences.update(item.id, {
    seen: cur.seen + 1,
    correct: cur.correct + (ok ? 1 : 0),
    lastSeenAt: Date.now(),
  })
}

/** 문장을 단어 카드로 나눈다. 끝 문장부호는 카드에서 빼서 따로 보여 준다 */
export function sentenceParts(answer: string): { words: string[]; end: string } {
  const m = answer.trim().match(/^(.*?)([.?!]*)$/)!
  return { words: m[1].split(/\s+/).filter(Boolean), end: m[2] || '.' }
}

/** 최근 14일 문장 만들기 정답률 (20문제 이상 풀어야 계산) */
export function sentenceRateFrom(sessions: { activity: string; correct?: number; total?: number }[]) {
  let c = 0
  let t = 0
  for (const s of sessions) {
    if (s.activity === 'sentence' && s.total) {
      c += s.correct ?? 0
      t += s.total
    }
  }
  return { rate: t >= 20 ? c / t : null, total: t }
}
