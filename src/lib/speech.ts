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

/* ───── 여러 사람 대화 읽기 (실전 모의고사 듣기) ───── */

const FEMALE = /Samantha|Aria|Jenny|Zira|Libby|Sonia|Female|Victoria|Karen|Moira|Tessa|Ava|Allison|Susan|Google US English$/i
const MALE = /Daniel|Guy|Ryan|David|Mark|Male|Alex|Fred|Tom|Aaron|Arthur|Oliver|Thomas/i

function enVoices(): SpeechSynthesisVoice[] {
  if (!('speechSynthesis' in window)) return []
  return speechSynthesis.getVoices().filter((v) => v.lang.replace('_', '-').startsWith('en'))
}

/** 말하는 사람에 맞는 목소리 (여자/남자 이름으로 대충 고르고, 없으면 영국·미국 발음으로 구분) */
export function voiceFor(speaker: string): { voice: SpeechSynthesisVoice | null; accent: Accent } {
  const all = enVoices()
  const us = all.filter((v) => v.lang.replace('_', '-') === 'en-US')
  const s = speaker.toLowerCase()
  const female = /woman|supervisor|trainer|host/.test(s)
  const male = /^man$|manager|interviewer/.test(s)
  if (female) return { voice: us.find((v) => FEMALE.test(v.name)) ?? all.find((v) => FEMALE.test(v.name)) ?? us[0] ?? null, accent: 'US' }
  if (male) {
    const m = all.find((v) => MALE.test(v.name))
    return m ? { voice: m, accent: m.lang.includes('GB') ? 'UK' : 'US' } : { voice: pickVoice('UK'), accent: 'UK' }
  }
  // 교수 등: 미국 발음 기본 목소리
  return { voice: pickVoice('US'), accent: 'US' }
}

/**
 * 여러 줄을 차례로 읽는다. 끝나면 done이 풀린다.
 * 크롬은 긴 문장을 중간에 끊는 일이 있어서 문장 단위로 나눠 읽는다.
 */
export function speakSeq(parts: { speaker: string; text: string }[], rate = 0.95): { done: Promise<void>; cancel: () => void } {
  let cancelled = false
  const cancel = () => {
    cancelled = true
    if ('speechSynthesis' in window) speechSynthesis.cancel()
  }
  if (!('speechSynthesis' in window) || muted || volume === 0) return { done: Promise.resolve(), cancel }
  speechSynthesis.cancel()
  const queue: { text: string; speaker: string }[] = []
  for (const p of parts)
    for (const sent of p.text.match(/[^.!?]+[.!?]+["”’]?|[^.!?]+$/g) ?? [p.text]) {
      const t = sent.trim()
      if (t) queue.push({ text: t, speaker: p.speaker })
    }
  const done = new Promise<void>((resolve) => {
    let i = 0
    const next = () => {
      if (cancelled || i >= queue.length) return resolve()
      const { text, speaker } = queue[i++]
      const u = new SpeechSynthesisUtterance(text)
      const v = voiceFor(speaker)
      if (v.voice) u.voice = v.voice
      u.lang = v.accent === 'UK' ? 'en-GB' : 'en-US'
      u.rate = rate
      u.volume = volume
      // 말 바뀔 때 잠깐 쉬기
      const gap = i < queue.length && queue[i].speaker !== speaker ? 450 : 120
      u.onend = () => setTimeout(next, gap)
      u.onerror = () => setTimeout(next, gap)
      speechSynthesis.speak(u)
    }
    next()
  })
  return { done, cancel }
}
