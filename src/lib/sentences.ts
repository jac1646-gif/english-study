/** 마침표가 있어도 문장이 끝난 게 아닌 말 */
const ABBR = /^["'“‘(]*(?:Mr|Mrs|Ms|Dr|Prof|St|vs|e\.g|i\.e|U\.S|U\.K|[A-HJ-Z])\.$/i
/** 이보다 짧은 토막("Yes.", "Sure thing!")은 따로 문제가 되지 않아 옆 문장에 붙인다 */
const MIN_WORDS = 3

function endsHere(word: string, next: string): boolean {
  if (!/[.!?…]["'”’)]*$/.test(word) || !/^["'“‘(]*[A-Z0-9]/.test(next)) return false
  return !ABBR.test(word) && !(/^No\.$/.test(word) && /^\d/.test(next))
}

/** 영어 글을 복습 문제 하나가 될 문장들로 나눈다. 같은 글은 언제나 똑같이 나뉜다 */
export function splitSentences(text: string): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean)
  const out: string[][] = []
  let cur: string[] = []
  words.forEach((w, i) => {
    cur.push(w)
    const last = i === words.length - 1
    if (last || (cur.length >= MIN_WORDS && endsHere(w, words[i + 1]))) {
      if (last && cur.length < MIN_WORDS && out.length) out[out.length - 1].push(...cur)
      else out.push(cur)
      cur = []
    }
  })
  return out.map((s) => s.join(' '))
}
