/**
 * 새 토플 문제(리딩·긴 듣기·미니 모의고사)를 짧게 적기 위한 도우미.
 * 문제 원고에는 항상 정답을 첫 번째 보기로 적고, spread()가 정해진 자리로 옮긴다.
 */
import { spread, type MC } from './mockTests'

/** q(질문, 정답, 오답1, 오답2, 오답3, 한국어 해설) */
export const q = (text: string, right: string, w1: string, w2: string, w3: string, why: string): MC =>
  spread({ q: text, options: [right, w1, w2, w3], answer: 0, why }, text + right)

/**
 * 빈칸 단어 완성: 원고에서 *표시한 단어를 실제 시험처럼 앞쪽 절반만 남긴다.
 * 예) "*their" → "{th|eir}", "*to" → "{t|o}"
 */
export function blanks(text: string): string {
  return text.replace(/\*([A-Za-z]+)/g, (_, w: string) => {
    const k = Math.max(1, Math.floor(w.length / 2))
    return `{${w.slice(0, k)}|${w.slice(k)}}`
  })
}

/** 핵심 어휘: "영어=뜻; 영어=뜻" */
export function vocab(s: string): { en: string; ko: string }[] {
  return s
    .split(';')
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => {
      const [en, ko] = x.split('=')
      return { en: en.trim(), ko: (ko ?? '').trim() }
    })
}
