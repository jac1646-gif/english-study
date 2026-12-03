/** 브라우저 내장 음성으로 영어 읽기 */
export type Accent = 'US' | 'UK'

/** 새 토플은 미국·영국 등 여러 발음으로 나오므로 두 발음을 모두 들을 수 있게 한다 */
function pickVoice(accent: Accent): SpeechSynthesisVoice | null {
  if (!('speechSynthesis' in window)) return null
  const lang = accent === 'UK' ? 'en-GB' : 'en-US'
  const en = speechSynthesis.getVoices().filter((v) => v.lang.replace('_', '-').startsWith('en'))
  const same = en.filter((v) => v.lang.replace('_', '-') === lang)
  return (
    same.find((v) => /Google|Natural|Samantha|Aria|Jenny|Daniel|Sonia|Libby/i.test(v.name)) ??
    same[0] ??
    (accent === 'US' ? en[0] : null) ??
    null
  )
}

export function hasUkVoice(): boolean {
  return pickVoice('UK') != null
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  speechSynthesis.getVoices()
}

/* ───── 볼륨 (이 브라우저에 기억) ───── */
function readNum(key: string, def: number): number {
  try {
    const v = localStorage.getItem(key)
    return v == null ? def : Number(v)
  } catch {
    return def
  }
}
let volume = Math.min(1, Math.max(0, readNum('ttsVolume', 1)))
let muted = readNum('ttsMuted', 0) === 1
const listeners = new Set<() => void>()

export function getVolume(): { volume: number; muted: boolean } {
  return { volume, muted }
}
export function setVolume(v: { volume?: number; muted?: boolean }): void {
  if (v.volume != null) volume = Math.min(1, Math.max(0, v.volume))
  if (v.muted != null) muted = v.muted
  try {
    localStorage.setItem('ttsVolume', String(volume))
    localStorage.setItem('ttsMuted', muted ? '1' : '0')
  } catch {
    /* ignore */
  }
  if (muted && 'speechSynthesis' in window) speechSynthesis.cancel()
  listeners.forEach((f) => f())
}
export function onVolumeChange(f: () => void): () => void {
  listeners.add(f)
  return () => listeners.delete(f)
}

export function speak(text: string, rate = 0.9, accent: Accent = 'US'): void {
  if (!('speechSynthesis' in window)) return
  speechSynthesis.cancel()
  if (muted || volume === 0) return
  const u = new SpeechSynthesisUtterance(text)
  const v = pickVoice(accent)
  if (v) u.voice = v
  u.lang = accent === 'UK' ? 'en-GB' : 'en-US'
  u.rate = rate
  u.volume = volume
  speechSynthesis.speak(u)
}

/** 영어 답 비교: 대소문자, 앞뒤 공백, 끝 구두점 무시 */
export function sameAnswer(a: string, b: string): boolean {
  const n = (s: string) =>
    s
      .trim()
      .toLowerCase()
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[.!?,]+$/g, '')
      .replace(/\s+/g, ' ')
  return n(a) === n(b)
}
