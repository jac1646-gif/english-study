import { parseCoreWords } from '../data/coreWords'
import { INTERMEDIATE_WORDS } from '../data/intermediateWords'
import { DICTATION_2, RESPONSES_2, SENTENCES_2 } from '../data/intermediateContent'
import { DICTATION_1_MORE, REPEAT_1, REPEAT_2, RESPONSES_1_MORE, SENTENCES_1_MORE } from '../data/extraContent'
import { DICTATION, RESPONSES } from '../data/listening'
import { SENTENCES } from '../data/writing'
import { DICTATION_1_B, REPEAT_1_B, RESPONSES_1_B, SENTENCES_1_B } from '../data/bank1'
import { DICTATION_2_B, REPEAT_2_B, RESPONSES_2_B, SENTENCES_2_B } from '../data/bank2'
import { SCENARIO_TOPIC } from '../lib/listening'
import { PHRASES_1, PHRASES_2, REPEAT_SCENARIOS, RESPONSES_1_C, RESPONSES_2_C, SENTENCES_1_C, SENTENCES_2_C } from '../data/toefl2026'
import type { DictationSeed, ResponseSeed } from '../data/listening'
import type { SentenceSeed } from '../data/writing'
import { addNewListening, addNewSentences, mergeDuplicateItems } from '../lib/dedupe'
import { GRADUATE_STREAK } from '../lib/srs'
import { db, type ListenItem, type SentenceItem } from './db'

/**
 * 1: 초보용 생활 단어 340개
 * 2: 토플 기초반 수준 (학술 어휘 + 동의어, 캠퍼스·생활 표현)으로 교체
 */
const SEED_VERSION = 2

export async function seedIfNeeded(): Promise<void> {
  const v = ((await db.settings.get('seedVersion'))?.value as number | undefined) ?? 0
  if (v >= SEED_VERSION) return

  const core = parseCoreWords()
  const coreMap = new Map(core.map((w) => [w.word.toLowerCase(), w]))
  const now = Date.now()

  await db.transaction('rw', [db.words, db.mistakes, db.settings], async () => {
    const existing = await db.words.toArray()
    const existingSet = new Set(existing.map((w) => w.word.toLowerCase()))

    // 하루 새 단어가 한 주제에 몰리지 않도록 주제를 번갈아 섞는다
    const topics = [...new Set(core.map((w) => w.topic))]
    const idxInTopic = new Map<string, number>()
    const rank = new Map<string, number>()
    for (const w of core) {
      const k = idxInTopic.get(w.topic) ?? 0
      idxInTopic.set(w.topic, k + 1)
      rank.set(w.word, k * 100 + topics.indexOf(w.topic))
    }
    for (const w of existing) {
      if (w.id == null) continue
      const fresh = coreMap.get(w.word.toLowerCase())
      if (fresh) {
        // 새 목록에도 있는 단어: 뜻·동의어·주제만 새 것으로, 학습 기록은 유지
        await db.words.update(w.id, {
          meaning: fresh.meaning,
          pos: fresh.pos,
          topic: fresh.topic,
          synonyms: fresh.synonyms,
          source: 'core',
          // 아직 안 배운 단어는 새 순서를 따른다
          ...(w.status === 'new' ? { createdAt: now + (rank.get(fresh.word) ?? 0) } : {}),
        })
      } else if (w.source === 'core' && v < 2) {
        if (w.status === 'new') {
          // 이전 초보 단어 중 아직 배우지 않은 것은 정리
          await db.words.delete(w.id)
          await db.mistakes.where('[kind+refId]').equals(['word', w.id]).delete()
        } else {
          // 이미 공부한 단어는 기록과 함께 남겨 둔다 (새 단어 학습에는 안 나옴)
          await db.words.update(w.id, { topic: '이전 기초 단어' })
        }
      }
    }

    const rows = core
      .filter((w) => !existingSet.has(w.word.toLowerCase()))
      .map((w) => ({
        word: w.word,
        meaning: w.meaning,
        pos: w.pos,
        topic: w.topic,
        synonyms: w.synonyms,
        stage: 1 as const,
        source: 'core' as const,
        status: 'new' as const,
        correct: 0,
        wrong: 0,
        createdAt: now + (rank.get(w.word) ?? 0),
      }))
    await db.words.bulkAdd(rows)
    await db.settings.put({ key: 'seedVersion', value: SEED_VERSION })
  })
}

const LISTENING_SEED_VERSION = 1

/** 리스닝 기본 문제를 한 번만 넣는다 */
export async function seedListeningIfNeeded(): Promise<void> {
  const v = ((await db.settings.get('listeningSeed'))?.value as number | undefined) ?? 0
  if (v >= LISTENING_SEED_VERSION) return
  const now = Date.now()
  await db.transaction('rw', db.listening, db.settings, async () => {
    await db.listening.bulkAdd([
      ...DICTATION.map((d, i) => ({
        type: 'dictation' as const,
        text: d.text,
        ko: d.ko,
        topic: d.topic,
        source: 'core' as const,
        seen: 0,
        correct: 0,
        createdAt: now + i,
      })),
      ...RESPONSES.map((r, i) => ({
        type: 'response' as const,
        text: r.prompt,
        ko: r.ko,
        answer: r.answer,
        distractors: [...r.wrong],
        why: r.why,
        source: 'core' as const,
        seen: 0,
        correct: 0,
        createdAt: now + i,
      })),
    ])
    await db.settings.put({ key: 'listeningSeed', value: LISTENING_SEED_VERSION })
  })
}

const WRITING_SEED_VERSION = 1

/** 문장 만들기 기본 문제를 한 번만 넣는다 */
export async function seedWritingIfNeeded(): Promise<void> {
  const v = ((await db.settings.get('writingSeed'))?.value as number | undefined) ?? 0
  if (v >= WRITING_SEED_VERSION) return
  const now = Date.now()
  await db.transaction('rw', db.sentences, db.settings, async () => {
    await db.sentences.bulkAdd(
      SENTENCES.map((x, i) => ({ ...x, source: 'core' as const, seen: 0, correct: 0, createdAt: now + i })),
    )
    await db.settings.put({ key: 'writingSeed', value: WRITING_SEED_VERSION })
  })
}

/** 1: 중급 단어 106개, 2: 108개 더 */
const INTERMEDIATE_SEED_VERSION = 2

/** 중급 단계 단어를 한 번만 넣는다 (중급이 되기 전엔 새 단어 학습에 안 나온다) */
export async function seedIntermediateIfNeeded(): Promise<void> {
  const v = ((await db.settings.get('intermediateSeed'))?.value as number | undefined) ?? 0
  if (v >= INTERMEDIATE_SEED_VERSION) return
  const list = INTERMEDIATE_WORDS
  const topics = [...new Set(list.map((w) => w.topic))]
  const idxInTopic = new Map<string, number>()
  const now = Date.now()
  await db.transaction('rw', db.words, db.settings, async () => {
    const have = new Set((await db.words.toArray()).map((w) => w.word.toLowerCase()))
    const rows = list
      .filter((w) => !have.has(w.word.toLowerCase()))
      .map((w) => {
        const k = idxInTopic.get(w.topic) ?? 0
        idxInTopic.set(w.topic, k + 1)
        return {
          word: w.word,
          meaning: w.meaning,
          pos: w.pos,
          topic: w.topic,
          synonyms: w.synonyms,
          stage: 2 as const,
          source: 'core' as const,
          status: 'new' as const,
          correct: 0,
          wrong: 0,
          createdAt: now + k * 100 + topics.indexOf(w.topic),
        }
      })
    await db.words.bulkAdd(rows)
    await db.settings.put({ key: 'intermediateSeed', value: INTERMEDIATE_SEED_VERSION })
  })
}

const INTERMEDIATE_CONTENT_VERSION = 1

/** 중급 리스닝·문장 만들기 문제를 한 번만 넣는다 (중급 단계에서만 나온다) */
export async function seedIntermediateContentIfNeeded(): Promise<void> {
  const v = ((await db.settings.get('intermediateContentSeed'))?.value as number | undefined) ?? 0
  if (v >= INTERMEDIATE_CONTENT_VERSION) return
  const now = Date.now()
  await db.transaction('rw', db.listening, db.sentences, db.settings, async () => {
    await db.listening.bulkAdd([
      ...DICTATION_2.map((d, i) => ({
        type: 'dictation' as const,
        text: d.text,
        ko: d.ko,
        topic: d.topic,
        level: 2 as const,
        source: 'core' as const,
        seen: 0,
        correct: 0,
        createdAt: now + i,
      })),
      ...RESPONSES_2.map((r, i) => ({
        type: 'response' as const,
        text: r.prompt,
        ko: r.ko,
        answer: r.answer,
        distractors: [...r.wrong],
        why: r.why,
        level: 2 as const,
        source: 'core' as const,
        seen: 0,
        correct: 0,
        createdAt: now + i,
      })),
    ])
    await db.sentences.bulkAdd(
      SENTENCES_2.map((x, i) => ({ ...x, level: 2 as const, source: 'core' as const, seen: 0, correct: 0, createdAt: now + i })),
    )
    await db.settings.put({ key: 'intermediateContentSeed', value: INTERMEDIATE_CONTENT_VERSION })
  })
}

const EXTRA_CONTENT_VERSION = 1

/** 추가 문제: 따라 말하기 전용 문장, 기초 받아쓰기·응답 고르기·문장 만들기 추가분 */
export async function seedExtraContentIfNeeded(): Promise<void> {
  const v = ((await db.settings.get('extraContentSeed'))?.value as number | undefined) ?? 0
  if (v >= EXTRA_CONTENT_VERSION) return
  const now = Date.now()
  const base = { source: 'core' as const, seen: 0, correct: 0 }
  await db.transaction('rw', db.listening, db.sentences, db.settings, async () => {
    await db.listening.bulkAdd([
      ...REPEAT_1.map((d, i) => ({ ...base, type: 'repeat' as const, text: d.text, ko: d.ko, topic: d.topic, level: 1 as const, createdAt: now + i })),
      ...REPEAT_2.map((d, i) => ({ ...base, type: 'repeat' as const, text: d.text, ko: d.ko, topic: d.topic, level: 2 as const, createdAt: now + i })),
      ...DICTATION_1_MORE.map((d, i) => ({ ...base, type: 'dictation' as const, text: d.text, ko: d.ko, topic: d.topic, level: 1 as const, createdAt: now + i })),
      ...RESPONSES_1_MORE.map((r, i) => ({
        ...base,
        type: 'response' as const,
        text: r.prompt,
        ko: r.ko,
        answer: r.answer,
        distractors: [...r.wrong],
        why: r.why,
        level: 1 as const,
        createdAt: now + i,
      })),
    ])
    await db.sentences.bulkAdd(SENTENCES_1_MORE.map((x, i) => ({ ...x, ...base, level: 1 as const, createdAt: now + i })))
    await db.settings.put({ key: 'extraContentSeed', value: EXTRA_CONTENT_VERSION })
  })
}

const newRow = { source: 'core' as const, seen: 0, correct: 0 }
const lineRows = (type: 'dictation' | 'repeat', list: DictationSeed[], level: 1 | 2, now: number): ListenItem[] =>
  list.map((d, i) => ({ ...newRow, type, text: d.text, ko: d.ko, topic: d.topic, level, createdAt: now + i }))
const responseRows = (list: ResponseSeed[], level: 1 | 2, now: number): ListenItem[] =>
  list.map((r, i) => ({
    ...newRow,
    type: 'response' as const,
    text: r.prompt,
    ko: r.ko,
    answer: r.answer,
    distractors: [...r.wrong],
    why: r.why,
    level,
    createdAt: now + i,
  }))
const sentenceRows = (list: SentenceSeed[], level: 1 | 2, now: number): SentenceItem[] =>
  list.map((x, i) => ({ ...x, ...newRow, level, createdAt: now + i }))

const BANK_VERSION = 1

/**
 * 영역마다 100문제 이상이 되도록 추가 문제를 넣는다 (이미 있는 문장은 건너뜀).
 * 같은 문장이 두 번 들어 있던 기록도 하나로 합친다.
 */
export async function seedBankIfNeeded(): Promise<void> {
  const v = ((await db.settings.get('bankSeed'))?.value as number | undefined) ?? 0
  if (v >= BANK_VERSION) return
  const now = Date.now()
  await mergeDuplicateItems()
  await addNewListening([
    ...lineRows('dictation', DICTATION_1_B, 1, now),
    ...lineRows('repeat', REPEAT_1_B, 1, now),
    ...responseRows(RESPONSES_1_B, 1, now),
    ...lineRows('dictation', DICTATION_2_B, 2, now),
    ...lineRows('repeat', REPEAT_2_B, 2, now),
    ...responseRows(RESPONSES_2_B, 2, now),
  ])
  await addNewSentences([...sentenceRows(SENTENCES_1_B, 1, now), ...sentenceRows(SENTENCES_2_B, 2, now)])
  await db.settings.put({ key: 'bankSeed', value: BANK_VERSION })
}

const TOEFL2026_VERSION = 1

/**
 * 2026년 개정 토플 대비 추가분: 돌려 말하는 응답, 간접 의문문·관계사절 문장 만들기,
 * 상황별 따라 말하기, 시험 표현(연어·관용 표현).
 */
export async function seedToefl2026IfNeeded(): Promise<void> {
  const v = ((await db.settings.get('toefl2026Seed'))?.value as number | undefined) ?? 0
  if (v >= TOEFL2026_VERSION) return
  const now = Date.now()
  await addNewListening([
    ...responseRows(RESPONSES_1_C, 1, now),
    ...responseRows(RESPONSES_2_C, 2, now),
    ...REPEAT_SCENARIOS.flatMap((s, i) =>
      s.lines.map(
        (l, k): ListenItem => ({ ...newRow, type: 'repeat', text: l.en, ko: l.ko, topic: SCENARIO_TOPIC + s.title, level: k < 4 ? 1 : 2, createdAt: now + i * 10 + k }),
      ),
    ),
  ])
  await addNewSentences([...sentenceRows(SENTENCES_1_C, 1, now), ...sentenceRows(SENTENCES_2_C, 2, now)])
  await addPhrases(1, PHRASES_1)
  await addPhrases(2, PHRASES_2)
  await db.settings.put({ key: 'toefl2026Seed', value: TOEFL2026_VERSION })
}

/** 시험 표현을 아직 안 배운 단어 사이에 4개 중 1개꼴로 끼워 넣어, 맨 뒤로 밀리지 않게 한다 */
async function addPhrases(stage: 1 | 2, list: typeof PHRASES_1): Promise<void> {
  await db.transaction('rw', db.words, async () => {
    const all = await db.words.toArray()
    const have = new Set(all.map((w) => w.word.toLowerCase()))
    const waiting = all.filter((w) => w.status === 'new' && w.stage === stage).sort((a, b) => a.createdAt - b.createdAt)
    const now = Date.now()
    const rows = list
      .filter((p) => !have.has(p.word.toLowerCase()))
      .map((p, i) => ({
        ...p,
        stage,
        source: 'core' as const,
        status: 'new' as const,
        correct: 0,
        wrong: 0,
        createdAt: waiting[i * 3 + 2] ? waiting[i * 3 + 2].createdAt + 0.5 : now + i,
      }))
    await db.words.bulkAdd(rows)
  })
}

/** 졸업 기준이 3연속 → 2연속으로 바뀜: 이미 2번 연속 맞힌 오답은 바로 졸업 처리 (한 번만) */
export async function applyGraduateRuleIfNeeded(): Promise<void> {
  const v = ((await db.settings.get('graduateRule'))?.value as number | undefined) ?? 3
  if (v <= GRADUATE_STREAK) return
  await db.transaction('rw', db.mistakes, db.settings, async () => {
    await db.mistakes
      .filter((m) => !m.graduated && m.streak >= GRADUATE_STREAK)
      .modify({ graduated: 1 })
    await db.settings.put({ key: 'graduateRule', value: GRADUATE_STREAK })
  })
}
