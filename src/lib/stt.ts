/**
 * 브라우저 음성 인식 (말한 영어를 글자로).
 * 크롬·엣지는 webkitSpeechRecognition으로 지원한다. 지원하지 않으면 sttSupported() = false.
 */

interface RecResult {
  isFinal: boolean
  0: { transcript: string }
}
interface RecEvent {
  resultIndex: number
  results: ArrayLike<RecResult>
}
interface Rec {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((e: RecEvent) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}
type RecCtor = new () => Rec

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
  const r = new C()
  r.lang = 'en-US'
  r.continuous = opts.continuous ?? false
  r.interimResults = true
  let finalText = ''
  let stopped = false
  r.onresult = (e) => {
    let interim = ''
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const res = e.results[i]
      if (res.isFinal) finalText = (finalText + ' ' + res[0].transcript).trim()
      else interim += res[0].transcript
    }
    opts.onText(finalText, interim.trim())
  }
  r.onerror = (e) => {
    if (e.error === 'aborted') return
    opts.onError?.(ERR_KO[e.error] ?? `음성 인식 오류 (${e.error})`)
  }
  r.onend = () => {
    if (stopped) return
    stopped = true
    opts.onEnd(finalText)
  }
  try {
    r.start()
  } catch {
    /* 이미 듣는 중 */
  }
  return {
    stop: () => {
      try {
        r.stop()
      } catch {
        /* ignore */
      }
    },
  }
}
