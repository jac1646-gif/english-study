import type { DictationSeed, ResponseSeed } from './listening'
import type { SentenceSeed } from './writing'

const rows = (s: string) =>
  s
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.split('|').map((x) => x.trim()))

export function parseDictation(s: string): DictationSeed[] {
  return rows(s).map(([topic, text, ko]) => ({ topic: topic as DictationSeed['topic'], text, ko }))
}

export function parseResponses(s: string): ResponseSeed[] {
  return rows(s).map(([prompt, ko, answer, w1, w2, w3, why]) => ({ prompt, ko, answer, wrong: [w1, w2, w3], why }))
}

export function parseSentences(s: string): SentenceSeed[] {
  return rows(s).map(([context, answer, ko, extra]) => ({ context, answer, ko, extra }))
}
