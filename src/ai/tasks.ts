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

/** AI로 새 리스닝 문제 만들기 (토플 기초반 수준). 만든 개수를 돌려준다 */
export async function generateListening(type: 'dictation' | 'response', n = 10): Promise<number> {
  const p = await getProvider()
  const have = await db.listening.where('type').equals(type).toArray()
  const avoid = have
    .slice(-30)
    .map((x) => `- ${x.text}`)
    .join('\n')
  const now = Date.now()
  if (type === 'dictation') {
    const out = await generateJson<{ items: { text: string; ko: string; topic: string }[] }>(
      p,
      `토플 기초반 학생을 위한 영어 받아쓰기 문장 ${n}개를 만들어 줘.
규칙:
- 8~14단어, 캠퍼스 생활·일상·쉬운 학술 내용(생물, 역사, 지구과학 등)을 섞어서.
- 자연스러운 미국 대학 생활 표현, 숫자는 단어로 (예: fifteen).
- 너무 쉬운 문장(I like apples)은 피하고 토플 리스닝에 나올 만한 문장으로.
- topic은 "캠퍼스", "일상", "학술" 중 하나. ko는 자연스러운 한국어 해석.
아래 문장과 겹치지 않게:
${avoid}

JSON 형식: {"items":[{"text":"...","ko":"...","topic":"..."}]}`,
      SYSTEM,
    )
    const rows = (out.items ?? [])
      .filter((x) => x.text && x.ko)
      .map((x, i) => ({
        type: 'dictation' as const,
        text: x.text.trim(),
        ko: x.ko.trim(),
        topic: x.topic,
        source: 'ai' as const,
        seen: 0,
        correct: 0,
        createdAt: now + i,
      }))
    await db.listening.bulkAdd(rows)
    return rows.length
  }
  const out = await generateJson<{
    items: { prompt: string; ko: string; answer: string; wrong: string[]; why: string }[]
  }>(
    p,
    `새 토플 "Listen and Choose a Response" 유형 문제 ${n}개를 만들어 줘. 토플 기초반 수준.
규칙:
- prompt: 캠퍼스·일상에서 누군가 하는 짧은 말이나 질문 (6~14단어).
- answer: 가장 자연스러운 응답 한 문장.
- wrong: 오답 3개. 같은 단어를 반복하거나 비슷한 발음으로 헷갈리게 하거나, 질문의 종류(언제/어디/누구)를 잘못 알아들은 응답처럼 토플 함정 스타일로.
- ko: prompt의 한국어 해석. why: 왜 정답인지와 오답 함정을 한국어 1~2문장으로.
아래 질문과 겹치지 않게:
${avoid}

JSON 형식: {"items":[{"prompt":"...","ko":"...","answer":"...","wrong":["...","...","..."],"why":"..."}]}`,
    SYSTEM,
  )
  const rows = (out.items ?? [])
    .filter((x) => x.prompt && x.answer && Array.isArray(x.wrong) && x.wrong.length >= 3)
    .map((x, i) => ({
      type: 'response' as const,
      text: x.prompt.trim(),
      ko: x.ko,
      answer: x.answer.trim(),
      distractors: x.wrong.slice(0, 3).map((w) => w.trim()),
      why: x.why,
      source: 'ai' as const,
      seen: 0,
      correct: 0,
      createdAt: now + i,
    }))
  await db.listening.bulkAdd(rows)
  return rows.length
}
