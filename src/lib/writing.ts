import { atLevel, getSettings } from './settings'
import { db, type SentenceItem } from '../db/db'
import { shuffle } from './questions'
import { generateSentences } from '../ai/tasks'
import type { BuildItem } from '../data/mockTests'

export async function pickSentences(n: number): Promise<SentenceItem[]> {
  const s = await getSettings()
  const load = async () => (await db.sentences.toArray()).filter((x) => atLevel(x, s.stage))
  let all = await load()
  // 안 풀어 본 문제가 모자라면 AI로 새 문제를 채운다
  if (s.geminiKey && all.filter((x) => x.seen === 0).length < n) {
    try {
      await generateSentences(Math.max(10, n))
      all = await load()
    } catch {
      /* 있던 문제로 진행 */
    }
  }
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

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[.!?,]/g, '')
    .split(/\s+/)
    .filter(Boolean)

/** 정답과 같은 단어를 모두 썼는지 (순서만 다름) */
export function sameWords(user: string, answer: string): boolean {
  const a = norm(user).sort().join(' ')
  return a === norm(answer).sort().join(' ')
}

/**
 * and/or 앞뒤를 바꾼 것처럼 순서만 달라도 뜻이 같은 문장이면 맞게 친다.
 * 예: "cereal and a banana" ↔ "a banana and cereal"
 */
export function swappedOk(user: string, answer: string): boolean {
  const u = norm(user).join(' ')
  const w = norm(answer)
  if (!sameWords(user, answer)) return false
  for (let k = 0; k < w.length; k++) {
    if (w[k] !== 'and' && w[k] !== 'or') continue
    for (let a = 0; a < k; a++)
      for (let b = k + 1; b < w.length; b++) {
        const t = [...w.slice(0, a), ...w.slice(k + 1, b + 1), w[k], ...w.slice(a, k), ...w.slice(b + 1)]
        if (t.join(' ') === u) return true
      }
  }
  return false
}

/** 모의고사 문장 만들기의 정답 문장 전체 */
export function buildAnswer(b: BuildItem): string {
  const mid = b.chunks.join(' ')
  const after = /^[.?!]/.test(b.after) ? b.after : ' ' + b.after
  return `${b.before ? b.before + ' ' : ''}${mid}${after}`
}
