/** 글과 함께 보내는 소리나 그림 */
export interface Media {
  mime: string
  base64: string
}

/**
 * AI 제공자 인터페이스.
 * 지금은 Gemini를 쓰고, 나중에 Claude로 바꾸려면 이 인터페이스를 구현한
 * 클래스를 하나 더 만들고 getProvider()에서 고르면 된다.
 */
export interface AIProvider {
  readonly name: string
  /** 프롬프트를 보내고 텍스트 답을 받는다. json=true면 JSON 문자열을 요청한다. */
  generate(prompt: string, opts?: { json?: boolean; system?: string; audio?: Media; images?: Media[]; fast?: boolean }): Promise<string>
}

export class AIError extends Error {}

/* ───── AI 작업 진행 상황 (화면 아래 공통 로딩창용) ───── */

export interface AiJob {
  id: number
  label: string
  at: number
}
let jobs: AiJob[] = []
let nextId = 1
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((f) => f())

export function currentAiJobs(): AiJob[] {
  return jobs
}
export function onAiJobs(f: () => void): () => void {
  listeners.add(f)
  return () => listeners.delete(f)
}
/** 기다리는 동안 로딩창에 보여 줄 작업으로 등록한다 */
export async function trackAi<T>(label: string, work: Promise<T>): Promise<T> {
  const job = { id: nextId++, label, at: Date.now() }
  jobs = [...jobs, job]
  emit()
  try {
    return await work
  } finally {
    jobs = jobs.filter((j) => j.id !== job.id)
    emit()
  }
}

export interface JsonOpts {
  audio?: Media
  images?: Media[]
  /** 빨리 답해야 하는 요청 (가벼운 모델, 생각 끄기) */
  fast?: boolean
  /** 로딩창에 보여 줄 설명 */
  label?: string
  /** 화면에 따로 진행 표시가 있어서 공통 로딩창을 띄우지 않음 */
  quiet?: boolean
}

export async function generateJson<T>(p: AIProvider, prompt: string, system?: string, opts: JsonOpts = {}): Promise<T> {
  const req = p.generate(prompt, { json: true, system, audio: opts.audio, images: opts.images, fast: opts.fast })
  const text = opts.quiet ? await req : await trackAi(opts.label ?? 'AI가 작업하는 중', req)
  try {
    return JSON.parse(text) as T
  } catch {
    // 코드블록으로 감싸서 오는 경우
    const m = text.match(/```(?:json)?\s*([\s\S]*?)```/)
    if (m) return JSON.parse(m[1]) as T
    throw new AIError('AI 응답을 읽지 못했어요. 다시 시도해 주세요.')
  }
}
