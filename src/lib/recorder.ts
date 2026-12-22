/**
 * 말하는 동안 목소리를 녹음한다 (AI 발음 확인·내 목소리 다시 듣기용).
 * 음성 인식과 함께 마이크를 쓴다. 녹음이 안 되면 null을 돌려주고 조용히 넘어간다.
 */
export interface Recording {
  blob: Blob
  url: string
}

/**
 * 마이크를 미리 열어 둔다. 버튼을 누른 뒤에 마이크를 열면 여는 동안(수백 ms) 말한 앞부분이 녹음에서 빠지기 때문.
 * 잡음 제거는 끄고 연다 (말 첫소리를 잡음으로 보고 깎아 먹는 일이 있어서).
 */
let micStream: Promise<MediaStream | null> | null = null
let micUsers = 0

function openMic(): Promise<MediaStream | null> {
  const alive = (s: MediaStream | null) => !!s && s.getAudioTracks().some((t) => t.readyState === 'live')
  if (micStream) {
    const prev = micStream
    micStream = prev.then((s) => (alive(s) ? s : getMic()))
  } else micStream = getMic()
  return micStream
}

async function getMic(): Promise<MediaStream | null> {
  try {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return null
    return await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true },
    })
  } catch {
    return null
  }
}

/** 말하기 화면이 열릴 때 부른다. 돌려주는 함수를 화면이 닫힐 때 부르면 마이크를 닫는다 */
export function warmMic(): () => void {
  micUsers++
  void openMic()
  return () => {
    micUsers--
    setTimeout(() => {
      if (micUsers > 0 || !micStream) return
      const p = micStream
      micStream = null
      p.then((s) => s?.getTracks().forEach((t) => t.stop()))
    }, 1500)
  }
}

/** 녹음 끝을 늦추는 시간: '다 말했어요'를 누르는 순간 끝소리가 잘리지 않게 */
const TAIL_MS = 400

export function startRecording(): { ready: Promise<boolean>; stop: () => Promise<Recording | null> } {
  let rec: MediaRecorder | null = null
  const chunks: Blob[] = []
  const ready = (async () => {
    const stream = await openMic()
    if (!stream) return false
    try {
      rec = new MediaRecorder(stream)
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
      rec.start()
      return true
    } catch {
      rec = null
      return false
    }
  })()
  return {
    ready,
    stop: async () => {
      await ready
      const r = rec
      if (!r) return null
      await new Promise((res) => setTimeout(res, TAIL_MS))
      const done = new Promise<void>((res) => (r.onstop = () => res()))
      try {
        r.stop()
      } catch {
        /* ignore */
      }
      await done
      // 마이크는 닫지 않는다 (다음 녹음 때 바로 쓰려고). 화면을 떠나면 warmMic 정리 함수가 닫는다
      if (micUsers <= 0) {
        const p = micStream
        micStream = null
        p?.then((s) => s?.getTracks().forEach((t) => t.stop()))
      }
      if (!chunks.length) return null
      const blob = new Blob(chunks, { type: r.mimeType || 'audio/webm' })
      return { blob, url: URL.createObjectURL(blob) }
    },
  }
}

/** 녹음을 16kHz 모노 WAV(base64)로 바꾼다. Gemini가 확실히 읽는 형식 */
export async function toWavBase64(blob: Blob): Promise<string> {
  const buf = await blob.arrayBuffer()
  const ctx = new AudioContext()
  let audio: AudioBuffer
  try {
    audio = await ctx.decodeAudioData(buf)
  } finally {
    ctx.close()
  }
  const rate = 16000
  const off = new OfflineAudioContext(1, Math.max(1, Math.ceil(audio.duration * rate)), rate)
  const src = off.createBufferSource()
  src.buffer = audio
  src.connect(off.destination)
  src.start()
  const pcm = (await off.startRendering()).getChannelData(0)
  const out = new DataView(new ArrayBuffer(44 + pcm.length * 2))
  const str = (o: number, s: string) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)))
  str(0, 'RIFF')
  out.setUint32(4, 36 + pcm.length * 2, true)
  str(8, 'WAVE')
  str(12, 'fmt ')
  out.setUint32(16, 16, true)
  out.setUint16(20, 1, true)
  out.setUint16(22, 1, true)
  out.setUint32(24, rate, true)
  out.setUint32(28, rate * 2, true)
  out.setUint16(32, 2, true)
  out.setUint16(34, 16, true)
  str(36, 'data')
  out.setUint32(40, pcm.length * 2, true)
  for (let i = 0; i < pcm.length; i++) {
    const v = Math.max(-1, Math.min(1, pcm[i]))
    out.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true)
  }
  const bytes = new Uint8Array(out.buffer)
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(bin)
}
