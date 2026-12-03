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

export function speak(text: string, rate = 0.9, accent: Accent = 'US'): void {
  if (!('speechSynthesis' in window)) return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  const v = pickVoice(accent)
  if (v) u.voice = v
  u.lang = accent === 'UK' ? 'en-GB' : 'en-US'
  u.rate = rate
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
