import { AIError, type AIProvider } from './provider'

export const DEFAULT_GEMINI_MODEL = 'gemini-flash-latest'

/** Gemini REST API를 브라우저에서 직접 호출 */
export class GeminiProvider implements AIProvider {
  readonly name = 'Gemini'
  private apiKey: string
  private model: string
  constructor(apiKey: string, model: string = DEFAULT_GEMINI_MODEL) {
    this.apiKey = apiKey
    this.model = model
  }

  async generate(
    prompt: string,
    opts: { json?: boolean; system?: string } = {},
  ): Promise<string> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      this.model,
    )}:generateContent`
    const body: Record<string, unknown> = {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: opts.json ? { responseMimeType: 'application/json' } : {},
    }
    if (opts.system) body.systemInstruction = { parts: [{ text: opts.system }] }

    let res: Response
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': this.apiKey,
        },
        body: JSON.stringify(body),
      })
    } catch {
      throw new AIError('인터넷 연결을 확인해 주세요.')
    }
    if (!res.ok) {
      let msg = ''
      try {
        msg = (await res.json())?.error?.message ?? ''
      } catch {
        /* ignore */
      }
      if (res.status === 400 && /API key/i.test(msg))
        throw new AIError('API 키가 올바르지 않아요. 설정에서 다시 확인해 주세요.')
      if (res.status === 403)
        throw new AIError('API 키 권한이 없어요. 설정에서 키를 확인해 주세요.')
      if (res.status === 404)
        throw new AIError(`모델 "${this.model}"을 찾을 수 없어요. 설정에서 모델 이름을 확인해 주세요.`)
      if (res.status === 429)
        throw new AIError('무료 사용량을 잠시 초과했어요. 1분 뒤 다시 시도해 주세요.')
      throw new AIError(`AI 요청 실패 (${res.status}) ${msg}`)
    }
    const data = await res.json()
    const text: string | undefined = data?.candidates?.[0]?.content?.parts
      ?.map((p: { text?: string }) => p.text ?? '')
      .join('')
    if (!text) throw new AIError('AI가 빈 답을 보냈어요. 다시 시도해 주세요.')
    return text
  }
}
