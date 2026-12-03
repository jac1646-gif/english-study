/** 최근 14일 따라 말하기 정확도 (200단어 이상 말해야 계산) */
export function repeatRateFrom(sessions: { activity: string; correct?: number; total?: number }[]) {
  let c = 0
  let t = 0
  for (const s of sessions)
    if (s.activity === 'repeat' && s.total) {
      c += s.correct ?? 0
      t += s.total
    }
  return { rate: t >= 200 ? c / t : null, total: t }
}
