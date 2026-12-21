import type { TestType, Word } from '../db/db'

export interface Question {
  type: TestType
  word: Word
  answer: string
  choices?: string[]
  /** 빈칸 문제의 문장 */
  blankSentence?: string
  /** 듣고 쓰기: 철자를 쓴 뒤 고르는 뜻 보기 */
  meaningChoices?: string[]
}

export const TEST_LABEL: Record<TestType, string> = {
  en2ko: '영어 → 한국어',
  ko2en: '한국어 → 영어',
  listen: '듣고 쓰기 + 뜻',
  blank: '빈칸 채우기',
  synonym: '동의어 고르기',
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** 예문에서 단어를 빈칸으로. 못 찾으면 null */
export function makeBlank(example: string, word: string): string | null {
  const re = new RegExp(`\\b${escapeRe(word)}\\b`, 'i')
  if (!re.test(example)) return null
  return example.replace(re, '_____')
}

export function synonymsOf(word: Word): string[] {
  return (word.synonyms ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}

export function canAsk(word: Word, type: TestType): boolean {
  if (type === 'synonym') return synonymsOf(word).length > 0
  if (type !== 'blank') return true
  return !!word.example && makeBlank(word.example, word.word) != null
}

/** 뜻 보기 4개: 같은 품사에서 오답 보기를 골라 헷갈리게 만든다 */
function meaningOptions(word: Word, pool: Word[]): string[] {
  const cand = shuffle(pool.filter((w) => w.id !== word.id && w.meaning !== word.meaning))
  const same = cand.filter((w) => w.pos === word.pos)
  const picked = [...same, ...cand].filter(
    (w, i, a) => a.findIndex((x) => x.meaning === w.meaning) === i,
  )
  const others = picked.slice(0, 3).map((w) => w.meaning)
  return shuffle([word.meaning, ...others])
}

export function makeQuestion(word: Word, type: TestType, pool: Word[]): Question {
  if (type === 'en2ko') {
    return { type, word, answer: word.meaning, choices: meaningOptions(word, pool) }
  }
  if (type === 'listen') {
    return { type, word, answer: word.word, meaningChoices: meaningOptions(word, pool) }
  }
  if (type === 'synonym') {
    const mine = synonymsOf(word)
    const answer = shuffle(mine)[0]
    const banned = new Set([...mine, word.word].map((s) => s.toLowerCase()))
    const others: string[] = []
    for (const w of shuffle(pool.filter((w) => w.id !== word.id && w.pos === word.pos))) {
      const s = synonymsOf(w)[0]
      if (!s || banned.has(s.toLowerCase()) || others.includes(s)) continue
      // 오답 보기가 사실상 정답의 동의어가 되지 않도록, 정답 단어의 동의어 목록과 겹치는 단어는 제외
      if (synonymsOf(w).some((x) => banned.has(x.toLowerCase())) || banned.has(w.word.toLowerCase())) continue
      others.push(s)
      if (others.length === 3) break
    }
    return { type, word, answer, choices: shuffle([answer, ...others]) }
  }
  if (type === 'blank') {
    return {
      type,
      word,
      answer: word.word,
      blankSentence: makeBlank(word.example ?? '', word.word) ?? '',
    }
  }
  return { type, word, answer: word.word }
}
