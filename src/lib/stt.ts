/**
 * 브라우저 음성 인식 (말한 영어를 글자로).
 * 크롬·엣지는 webkitSpeechRecognition으로 지원한다. 지원하지 않으면 sttSupported() = false.
 */

interface RecResult {
  isFinal: boolean
  length: number
  [i: number]: { transcript: string }
}
interface RecEvent {
  resultIndex: number
  results: ArrayLike<RecResult>
}
interface Rec {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  onresult: ((e: RecEvent) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}
type RecCtor = new () => Rec

let shared: Rec | null = null
let running = false
let sessionId = 0
let pendingStart: (() => void) | null = null

function ctor(): RecCtor | null {
  const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export function sttSupported(): boolean {
  return typeof window !== 'undefined' && ctor() != null
}

const ERR_KO: Record<string, string> = {
  'not-allowed': '마이크 사용이 막혀 있어요. 주소창 왼쪽의 자물쇠/아이콘에서 마이크를 허용해 주세요.',
  'service-not-allowed': '마이크 사용이 막혀 있어요. 브라우저 설정에서 마이크를 허용해 주세요.',
  'audio-capture': '마이크를 찾지 못했어요. 마이크가 연결되어 있는지 확인해 주세요.',
  network: '음성 인식은 인터넷 연결이 필요해요.',
  'no-speech': '목소리가 들리지 않았어요. 조금 더 크게 말해 보세요.',
}

/**
 * 듣기 시작. onText(지금까지 확정된 글, 아직 듣는 중인 글).
 * stop()을 부르거나 말이 끝나면 onEnd(최종 글).
 */
export function listen(opts: {
  continuous?: boolean
  /** true면 잠깐 멈춰도 끝나지 않고, stop()을 부를 때까지(최대 60초) 계속 듣는다 */
  untilStop?: boolean
  /** 말해야 할 문장. 주면 음성 인식 후보 여러 개 중 이 문장에 가장 가까운 것을 고른다 */
  expected?: string
  onText: (finalText: string, interim: string) => void
  onEnd: (finalText: string) => void
  onError?: (msg: string) => void
}): { stop: () => void } {
  const C = ctor()
  if (!C) {
    opts.onError?.('이 브라우저는 음성 인식을 지원하지 않아요. 크롬이나 엣지에서 열어 주세요.')
    opts.onEnd('')
    return { stop: () => {} }
  }
  // 매번 새로 만들면 브라우저가 마이크 허가를 다시 묻는 경우가 있어서 하나를 계속 다시 쓴다
  if (!shared) shared = new C()
  const r = shared
  const myId = ++sessionId
  let finalText = ''
  let stopped = false
  let userStopped = false
  let fatal = false
  let restarting = false
  const startedAt = Date.now()
  const isMine = () => sessionId === myId
  // 후보 중 말해야 할 문장의 단어를 가장 많이 담은 것
  const want = new Set((opts.expected ?? '').toLowerCase().match(/[a-z0-9']+/g) ?? [])
  const pick = (res: RecResult): string => {
    if (!want.size || res.length < 2) return res[0].transcript
    let best = res[0].transcript
    let bestScore = -1
    for (let k = 0; k < res.length; k++) {
      const words = res[k].transcript.toLowerCase().match(/[a-z0-9']+/g) ?? []
      const score = words.filter((w) => want.has(w)).length - words.filter((w) => !want.has(w)).length * 0.5
      if (score > bestScore) {
        bestScore = score
        best = res[k].transcript
      }
    }
    return best
  }
  r.onresult = (e) => {
    if (!isMine()) return
    let interim = ''
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const res = e.results[i]
      if (res.isFinal) finalText = (finalText + ' ' + pick(res)).trim()
      else interim += res[0].transcript
    }
    opts.onText(finalText, interim.trim())
  }
  r.onerror = (e) => {
    if (!isMine() || e.error === 'aborted') return
    if (opts.untilStop) {
      if (e.error === 'no-speech') return
      fatal = true
    }
    opts.onError?.(ERR_KO[e.error] ?? `음성 인식 오류 (${e.error})`)
  }
  r.onend = () => {
    running = false
    if (pendingStart) {
      const f = pendingStart
      pendingStart = null
      f()
      return
    }
    if (stopped || !isMine()) return
    // 말을 잠깐 멈춰서 브라우저가 끝낸 경우: 사용자가 '다 말했어요'를 누를 때까지 다시 듣는다
    if (opts.untilStop && !userStopped && !fatal && Date.now() - startedAt < 60000) {
      restarting = true
      setTimeout(() => {
        if (!restarting || !isMine()) return
        restarting = false
        if (!begin()) finish()
      }, 60)
      return
    }
    finish()
  }
  function finish() {
    if (stopped) return
    stopped = true
    opts.onEnd(finalText)
  }
  const begin = () => {
    r.lang = 'en-US'
    r.continuous = opts.continuous ?? opts.untilStop ?? false
    r.interimResults = true
    r.maxAlternatives = opts.expected ? 5 : 1
    try {
      r.start()
      running = true
      return true
    } catch {
      /* 이미 듣는 중 */
      return false
    }
  }
  if (running) {
    // 이전 듣기가 끝나면 이어서 시작
    pendingStart = begin
    try {
      r.stop()
    } catch {
      /* ignore */
    }
  } else begin()
  return {
    stop: () => {
      if (!isMine()) return
      userStopped = true
      // 다시 듣기 사이 잠깐 비어 있을 때 누르면 바로 끝낸다
      if (restarting) {
        restarting = false
        finish()
        return
      }
      try {
        r.stop()
      } catch {
        /* ignore */
      }
    },
  }
}
