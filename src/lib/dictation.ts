/** 받아쓰기 채점: 단어 단위로 맞춰 보고 빠진 단어·틀린 단어를 표시한다 */

export interface DiffToken {
  /** 정답 단어 (원래 모양) */
  word: string
  status: 'ok' | 'missing'
}

export interface DictationResult {
  tokens: DiffToken[]
  /** 내가 쓴 것 중 정답에 없는 단어 */
  extra: string[]
  matched: number
  total: number
  /** 0~1 */
  accuracy: number
}

const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty']
/** 음성 인식이 숫자·다른 철자로 적는 경우를 같게 본다 */
const SAME: Record<string, string> = { okay: 'ok', mr: 'mister', mrs: 'missus', '&': 'and' }

function norm(w: string): string {
  const n = w
    .toLowerCase()
    .replace(/[‘’`]/g, "'")
    .replace(/^[^a-z0-9'&]+|[^a-z0-9'&]+$/g, '')
  if (/^\d+$/.test(n) && +n <= 20) return NUM[+n]
  return SAME[n] ?? n
}

export function splitWords(s: string): string[] {
  return s
    .replace(/[‘’`]/g, "'")
    .split(/\s+/)
    .filter((w) => norm(w).length > 0)
}

/** 최장 공통 부분열(LCS)로 단어를 맞춘다 */
export function gradeDictation(answer: string, user: string): DictationResult {
  const a = splitWords(answer)
  const b = splitWords(user)
  const an = a.map(norm)
  const bn = b.map(norm)
  const n = an.length
  const m = bn.length
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0))
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      dp[i][j] = an[i] === bn[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])

  const tokens: DiffToken[] = []
  const extra: string[] = []
  let i = 0
  let j = 0
  while (i < n && j < m) {
    if (an[i] === bn[j]) {
      tokens.push({ word: a[i], status: 'ok' })
      i++
      j++
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      tokens.push({ word: a[i], status: 'missing' })
      i++
    } else {
      extra.push(b[j])
      j++
    }
  }
  while (i < n) tokens.push({ word: a[i++], status: 'missing' })
  while (j < m) extra.push(b[j++])
  const matched = tokens.filter((t) => t.status === 'ok').length
  return { tokens, extra, matched, total: n, accuracy: n ? matched / n : 0 }
}
