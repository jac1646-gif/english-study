import { db, type Word } from '../db/db'
import { getProvider } from '../lib/settings'
import { generateJson } from './provider'

const SYSTEM =
  '너는 한국인 영어 초보 학습자를 돕는 친절한 영어 선생님이야. 설명은 항상 한국어로 해.'

interface ExampleOut {
  word: string
  example: string
  exampleKo: string
}

/**
 * 단어들에 대한 쉬운 예문을 한 번에 만들어 저장한다.
 * 예문에는 단어가 원형 그대로 정확히 들어가야 빈칸 문제를 만들 수 있다.
 */
export async function generateExamples(words: Word[]): Promise<number> {
  if (words.length === 0) return 0
  const p = await getProvider()
  const list = words.map((w) => `- ${w.word} (${w.meaning})`).join('\n')
  const out = await generateJson<{ items: ExampleOut[] }>(
    p,
    `다음 영어 단어마다 초보자용 쉬운 영어 예문을 하나씩 만들어 줘.
규칙:
- 예문은 6~12단어, 쉬운 단어만 사용, 일상생활이나 학교생활 상황.
- 예문 안에 해당 단어를 반드시 **그대로의 철자**로 한 번 넣어 (변형 금지: 복수형, 과거형, -ing 금지).
- 한국어 해석을 함께 줘.
단어 목록:
${list}

JSON 형식: {"items":[{"word":"...","example":"...","exampleKo":"..."}]}`,
    SYSTEM,
  )
  let n = 0
  for (const item of out.items ?? []) {
    const w = words.find((x) => x.word.toLowerCase() === item.word?.toLowerCase())
    if (!w?.id || !item.example) continue
    await db.words.update(w.id, { example: item.example, exampleKo: item.exampleKo })
    n++
  }
  return n
}

/** 직접 추가할 단어의 뜻을 AI로 채우기 */
export async function suggestMeaning(
  word: string,
): Promise<{ meaning: string; pos: string }> {
  const p = await getProvider()
  return generateJson(
    p,
    `영어 단어 "${word}"의 가장 흔한 한국어 뜻을 짧게(쉼표로 2~3개까지) 알려 주고, 품사를 한국어 한 글자로 알려 줘 (명, 동, 형, 부, 전, 접, 대 중 하나).
JSON 형식: {"meaning":"...","pos":"..."}`,
    SYSTEM,
  )
}
