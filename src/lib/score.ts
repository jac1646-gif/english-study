import { db, type Day, type Session } from '../db/db'
import { addDays, today, ymd } from './date'
import { isAttended, keepsStreak } from './log'
import { hasNewWords, progressOf, todayRoutine } from './routine'
import { getSettings } from './settings'

/**
 * 성실도 점수: 날마다 아래 규칙으로 점수를 주고 모두 더한다.
 * 기록(출석·공부 시간·학습 기록)에서 매번 다시 계산하므로 따로 저장하지 않는다.
 */
export const SCORE_RULES = {
  attend: 10, // 출석한 날
  per5min: 1, // 공부 시간 5분마다
  timeCap: 24, // 하루 공부 시간 점수 최대 (2시간)
  step: 5, // 루틴 한 칸 끝낼 때마다 (하루 최대 5칸)
  allClear: 20, // 루틴 다 끝낸 날 보너스
  streakPer: 2, // 연속 출석 하루마다
  streakCap: 20, // 연속 출석 보너스 최대
}

export interface DayScore {
  date: string
  attend: number
  time: number
  routine: number
  steps: number
  /** 그날 루틴의 칸 수 */
  stepTotal: number
  streak: number
  streakDays: number
  total: number
}

export interface ScoreSummary {
  total: number
  today: DayScore
  /** 최근 7일 점수 */
  week: number
  days: DayScore[]
  /** 항목별 누적 */
  sums: { attend: number; time: number; routine: number; streak: number }
}

/** 점수를 주는 루틴 칸 수 (하루 최대) */
export const SCORED_STEPS = 5
/** 전부 끝낸 보너스를 받으려면 루틴이 이만큼은 돼야 한다 */
export const ALL_CLEAR_MIN = 4

/** 루틴을 맞춤으로 바꾸기 전 날짜의 규칙 (다섯 칸 고정) */
function legacySteps(day: Day | undefined, ss: Session[], newWords: number, dailyNewWords: number, hasKey: boolean): number {
  const has = (a: Session['activity']) => ss.some((s) => s.activity === a)
  let n = 0
  if (day?.reviewDone === 1) n++
  if (newWords >= dailyNewWords && has('test')) n++
  if (has('dictation') && has('listening')) n++
  if (has('repeat') && has('conversation')) n++
  if (has('sentence') && (has('writing') || !hasKey)) n++
  return n
}

const routinePoints = (steps: number, of: number) =>
  Math.min(SCORED_STEPS, steps) * SCORE_RULES.step + (steps >= of && of >= ALL_CLEAR_MIN ? SCORE_RULES.allClear : 0)

export async function computeScores(): Promise<ScoreSummary> {
  const [days, sessions, words, settings] = await Promise.all([
    db.days.toArray(),
    db.sessions.toArray(),
    db.words.where('introducedAt').above(0).toArray(),
    getSettings(),
  ])
  const [plan, fresh] = await Promise.all([todayRoutine(), hasNewWords(settings.stage)])
  const mocks = sessions.filter((s) => s.activity === 'mock')
  const dayMap = new Map(days.map((d) => [d.date, d]))
  const byDate = new Map<string, Session[]>()
  for (const s of sessions) byDate.set(s.date, [...(byDate.get(s.date) ?? []), s])
  const wordsByDate = new Map<string, number>()
  for (const w of words) {
    const k = ymd(new Date(w.introducedAt!))
    wordsByDate.set(k, (wordsByDate.get(k) ?? 0) + 1)
  }

  const t = today()
  const dates = [...new Set([...dayMap.keys(), ...byDate.keys(), t])].filter((d) => d <= t).sort()
  // 연속 출석 일수 (그날까지)
  const streakAt = new Map<string, number>()
  let run = 0
  let prev: string | null = null
  for (const d of dates) {
    const day = dayMap.get(d)
    if (prev && addDays(prev, 1) !== d) run = 0
    if (isAttended(day)) run++
    else if (!keepsStreak(day)) run = 0
    streakAt.set(d, run)
    prev = d
  }

  const R = SCORE_RULES
  const out: DayScore[] = dates.map((date) => {
    const day = dayMap.get(date)
    const ss = byDate.get(date) ?? []
    const newWords = wordsByDate.get(date) ?? 0
    const old = legacySteps(day, ss, newWords, settings.dailyNewWords, !!settings.geminiKey)
    const keys = date === t ? plan.keys : day?.routine
    const input = { day, sessions: ss, mocks: mocks.filter((s) => s.date <= date), newWords, dailyNewWords: settings.dailyNewWords, hasNewWords: fresh }
    const steps = keys ? keys.filter((k) => progressOf(k, input).done).length : old
    const stepTotal = keys ? keys.length : SCORED_STEPS
    const attended = isAttended(day)
    const attend = attended ? R.attend : 0
    const time = Math.min(R.timeCap, Math.floor((day?.studySec ?? 0) / 300) * R.per5min)
    // 바꾸기 전 규칙으로 이미 받은 점수가 줄지 않게 큰 쪽을 준다
    const routine = Math.max(routinePoints(steps, stepTotal), routinePoints(old, SCORED_STEPS))
    const streakDays = attended ? streakAt.get(date) ?? 0 : 0
    const streak = attended ? Math.min(R.streakCap, streakDays * R.streakPer) : 0
    return { date, attend, time, routine, steps, stepTotal, streak, streakDays, total: attend + time + routine + streak }
  })

  const weekFrom = addDays(t, -6)
  const sum = (f: (d: DayScore) => number) => out.reduce((a, d) => a + f(d), 0)
  return {
    total: sum((d) => d.total),
    today: out.find((d) => d.date === t)!,
    week: out.filter((d) => d.date >= weekFrom).reduce((a, d) => a + d.total, 0),
    days: out,
    sums: { attend: sum((d) => d.attend), time: sum((d) => d.time), routine: sum((d) => d.routine), streak: sum((d) => d.streak) },
  }
}
