/**
 * AI 제공자 인터페이스.
 * 지금은 Gemini를 쓰고, 나중에 Claude로 바꾸려면 이 인터페이스를 구현한
 * 클래스를 하나 더 만들고 getProvider()에서 고르면 된다.
 */
export interface AIProvider {
  readonly name: string
  /** 프롬프트를 보내고 텍스트 답을 받는다. json=true면 JSON 문자열을 요청한다. */
  generate(prompt: string, opts?: { json?: boolean; system?: string; audio?: { mime: string; base64: string }; fast?: boolean }): Promise<string>
}

export class AIError extends Error {}

export async function generateJson<T>(
  p: AIProvider,
  prompt: string,
  system?: string,
  audio?: { mime: string; base64: string },
  fast?: boolean,
): Promise<T> {
  const text = await p.generate(prompt, { json: true, system, audio, fast })
  try {
    return JSON.parse(text) as T
  } catch {
    // 코드블록으로 감싸서 오는 경우
    const m = text.match(/```(?:json)?\s*([\s\S]*?)```/)
    if (m) return JSON.parse(m[1]) as T
    throw new AIError('AI 응답을 읽지 못했어요. 다시 시도해 주세요.')
  }
}
