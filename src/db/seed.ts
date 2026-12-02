import { parseCoreWords } from '../data/coreWords'
import { db } from './db'

const SEED_VERSION = 1

/** 기본 단어를 한 번만 넣는다. 이후 버전이 올라가면 빠진 단어만 추가. */
export async function seedIfNeeded(): Promise<void> {
  const v = (await db.settings.get('seedVersion'))?.value as number | undefined
  if (v && v >= SEED_VERSION) return
  const existing = new Set((await db.words.toArray()).map((w) => w.word.toLowerCase()))
  const now = Date.now()
  const rows = parseCoreWords()
    .filter((w) => !existing.has(w.word.toLowerCase()))
    .map((w, i) => ({
      word: w.word,
      meaning: w.meaning,
      pos: w.pos,
      topic: w.topic,
      stage: 1 as const,
      source: 'core' as const,
      status: 'new' as const,
      correct: 0,
      wrong: 0,
      createdAt: now + i, // 순서 유지
    }))
  await db.words.bulkAdd(rows)
  await db.settings.put({ key: 'seedVersion', value: SEED_VERSION })
}
