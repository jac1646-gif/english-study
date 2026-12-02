/** 브라우저 내장 음성으로 영어 읽기 */
let voice: SpeechSynthesisVoice | null = null

function pickVoice(): SpeechSynthesisVoice | null {
  if (!('speechSynthesis' in window)) return null
  const voices = speechSynthesis.getVoices()
  const en = voices.filter((v) => v.lang.startsWith('en'))
  return (
    en.find((v) => v.lang === 'en-US' && /Google|Natural|Samantha|Aria|Jenny/i.test(v.name)) ??
    en.find((v) => v.lang === 'en-US') ??
    en[0] ??
    null
  )
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  speechSynthesis.onvoiceschanged = () => {
    voice = pickVoice()
  }
}

export function speak(text: string, rate = 0.9): void {
  if (!('speechSynthesis' in window)) return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  voice = voice ?? pickVoice()
  if (voice) u.voice = voice
  u.lang = 'en-US'
  u.rate = rate
  speechSynthesis.speak(u)
}

/** 영어 답 비교: 대소문자, 앞뒤 공백, 끝 구두점 무시 */
export function sameAnswer(a: string, b: string): boolean {
  const n = (s: string) =>
    s.trim().toLowerCase().replace(/[.!?,]+$/g, '').replace(/\s+/g, ' ')
  return n(a) === n(b)
}
