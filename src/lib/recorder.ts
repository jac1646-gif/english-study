/**
 * 말하는 동안 목소리를 녹음한다 (AI 발음 확인·내 목소리 다시 듣기용).
 * 음성 인식과 함께 마이크를 쓴다. 녹음이 안 되면 null을 돌려주고 조용히 넘어간다.
 */
export interface Recording {
  blob: Blob
  url: string
}

export function startRecording(): { stop: () => Promise<Recording | null> } {
  let rec: MediaRecorder | null = null
  let stream: MediaStream | null = null
  const chunks: Blob[] = []
  let cancelled = false
  const ready = (async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (cancelled) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      rec = new MediaRecorder(stream)
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
      rec.start()
    } catch {
      rec = null
    }
  })()
  return {
    stop: async () => {
      cancelled = true
      await ready
      const r = rec
      if (!r) return null
      const done = new Promise<void>((res) => (r.onstop = () => res()))
      try {
        r.stop()
      } catch {
        /* ignore */
      }
      await done
      stream?.getTracks().forEach((t) => t.stop())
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
  const raw = (await off.startRendering()).getChannelData(0)
  // 앞뒤 조용한 부분을 잘라 보내는 양을 줄인다 (앞뒤 0.2초 여유)
  let a = 0
  let b = raw.length - 1
  while (a < b && Math.abs(raw[a]) < 0.02) a++
  while (b > a && Math.abs(raw[b]) < 0.02) b--
  const pcm = b > a ? raw.subarray(Math.max(0, a - rate / 5), Math.min(raw.length, b + rate / 5)) : raw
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
