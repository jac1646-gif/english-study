import type { TestType, Word } from '../db/db'

export interface Question {
  type: TestType
  word: Word
  answer: string
  choices?: string[]
  /** 빈칸 문제의 문장 */
  blankSentence?: string
}

export const TEST_LABEL: Record<TestType, string> = {
  en2ko: '영어 → 한국어',
  ko2en: '한국어 → 영어',
  listen: '듣고 쓰기',
  blank: '빈칸 채우기',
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

export function canAsk(word: Word, type: TestType): boolean {
  if (type !== 'blank') return true
  return !!word.example && makeBlank(word.example, word.word) != null
}

export function makeQuestion(word: Word, type: TestType, pool: Word[]): Question {
  if (type === 'en2ko') {
    const others = shuffle(
      pool.filter((w) => w.id !== word.id && w.meaning !== word.meaning),
    )
      .slice(0, 3)
      .map((w) => w.meaning)
    return { type, word, answer: word.meaning, choices: shuffle([word.meaning, ...others]) }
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
