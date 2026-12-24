import { AIError, type AIProvider, type Media } from './provider'

export const DEFAULT_GEMINI_MODEL = 'gemini-flash-latest'

/**
 * 기본 모델이 붐비거나(503) 없을 때(404) 차례로 시도할 다른 모델.
 * 모델 이름은 자주 바뀌므로, 없는 모델은 건너뛴다.
 */
export const FALLBACK_MODELS = [
  'gemini-flash-lite-latest',
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
]

/** 같은 모델에서 다시 시도할 때 기다리는 시간(ms) */
const RETRY_DELAYS = [1000, 3000]

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

class HttpError extends Error {
  status: number
  detail: string
  constructor(status: number, detail: string) {
    super(`HTTP ${status}`)
    this.status = status
    this.detail = detail
  }
}

/** 잠깐 기다리면 나아질 수 있는 오류 */
function isTemporary(status: number) {
  return status === 429 || status === 500 || status === 502 || status === 503 || status === 504
}

/** 모든 시도가 실패했을 때 보여줄 한국어 안내 */
function friendlyError(e: HttpError, model: string): AIError {
  const { status, detail } = e
  if (status === 400 && /API key/i.test(detail))
    return new AIError('API 키가 올바르지 않아요. 설정에서 키를 다시 복사해 붙여넣어 주세요.')
  if (status === 402)
    return new AIError(
      '이 키의 결제 크레딧이 없어요(402). Google AI Studio에서 새 프로젝트로 무료 키를 만들거나, 결제 설정을 확인해 주세요.',
    )
  if (status === 403)
    return new AIError('이 키로는 Gemini를 쓸 권한이 없어요(403). AI Studio에서 키를 새로 만들어 주세요.')
  if (status === 404)
    return new AIError(`모델 "${model}"을 찾을 수 없어요. 설정의 모델 이름을 비우고 다시 해 보세요.`)
  if (status === 429)
    return new AIError('무료 사용량을 잠시 넘었어요(429). 1~2분 뒤에 다시 해 보세요.')
  if (status >= 500)
    return new AIError(
      `지금 Gemini 서버가 붐벼요(${status}). 다른 모델로도 시도했지만 모두 바빴어요. 몇 분 뒤에 다시 해 보세요.`,
    )
  return new AIError(`AI 요청 실패 (${status}) ${detail}`)
}

/** Gemini REST API를 브라우저에서 직접 호출 */
export class GeminiProvider implements AIProvider {
  readonly name = 'Gemini'
  private apiKey: string
  private model: string
  /** 마지막으로 성공한 모델 (연결 확인 화면에서 보여줌) */
  lastModel = ''

  constructor(apiKey: string, model: string = DEFAULT_GEMINI_MODEL) {
    this.apiKey = apiKey
    this.model = model
  }

  private async call(model: string, body: unknown): Promise<string> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model,
    )}:generateContent`
    let res: Response
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': this.apiKey },
        body: JSON.stringify(body),
      })
    } catch {
      throw new AIError('인터넷 연결을 확인해 주세요.')
    }
    if (!res.ok) {
      let detail = ''
      try {
        detail = (await res.json())?.error?.message ?? ''
      } catch {
        /* ignore */
      }
      throw new HttpError(res.status, detail)
    }
    const data = await res.json()
    const text: string | undefined = data?.candidates?.[0]?.content?.parts
      ?.map((p: { text?: string }) => p.text ?? '')
      .join('')
    if (!text) throw new HttpError(503, 'empty response')
    return text
  }

  async generate(
    prompt: string,
    opts: { json?: boolean; system?: string; audio?: Media; images?: Media[]; fast?: boolean } = {},
  ): Promise<string> {
    const parts: unknown[] = [{ text: prompt }]
    if (opts.images?.length) parts.unshift(...opts.images.map((m) => ({ inlineData: { mimeType: m.mime, data: m.base64 } })))
    if (opts.audio) parts.unshift({ inlineData: { mimeType: opts.audio.mime, data: opts.audio.base64 } })
    const body: Record<string, unknown> = {
      contents: [{ role: 'user', parts }],
      generationConfig: {
        ...(opts.json ? { responseMimeType: 'application/json' } : {}),
        // 빨리 답해야 하는 요청: 생각(추론) 단계를 거의 건너뛴다
        ...(opts.fast ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
      },
    }
    if (opts.system) body.systemInstruction = { parts: [{ text: opts.system }] }

    // 빨리 답해야 하면 가벼운 모델부터
    const first = opts.fast ? [FALLBACK_MODELS[0], this.model] : [this.model]
    const models = [...new Set([...first, ...FALLBACK_MODELS])]
    let lastErr: HttpError | null = null
    let lastErrModel = this.model

    for (const model of models) {
      for (let attempt = 0; attempt <= RETRY_DELAYS.length; attempt++) {
        try {
          const text = await this.call(model, body)
          this.lastModel = model
          return text
        } catch (e) {
          if (!(e instanceof HttpError)) throw e
          // 이 모델이 생각 끄기를 지원하지 않으면 설정을 빼고 다시
          const gc = body.generationConfig as Record<string, unknown>
          if (e.status === 400 && gc.thinkingConfig && !/API key/i.test(e.detail)) {
            delete gc.thinkingConfig
            attempt--
            continue
          }
          // 키·결제·권한 문제는 다른 모델로 바꿔도 소용없으니 바로 알린다
          if ([400, 401, 402, 403].includes(e.status)) throw friendlyError(e, model)
          // 404(모델 없음)는 다음 모델로. 단, 다른 오류를 덮어쓰지 않는다
          if (e.status === 404) {
            if (!lastErr) {
              lastErr = e
              lastErrModel = model
            }
            break
          }
          lastErr = e
          lastErrModel = model
          if (!isTemporary(e.status)) throw friendlyError(e, model)
          if (attempt < RETRY_DELAYS.length) await sleep(RETRY_DELAYS[attempt])
        }
      }
    }
    throw friendlyError(lastErr ?? new HttpError(503, ''), lastErrModel)
  }
}
