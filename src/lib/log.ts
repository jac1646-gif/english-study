import { db, type Activity, type Day } from '../db/db'
import { addDays, parseYmd, today, ymd } from './date'
import { freezeRoutine, REVIEW_SET } from './routine'

/** 출석 인정: 오늘의 복습 완료 또는 30분 이상 공부 */
export const ATTEND_MIN_SEC = 30 * 60
/** 한 달 쉬는 날 사용권 */
export const REST_PASSES_PER_MONTH = 2

async function getDay(date: string): Promise<Day> {
  return (
    (await db.days.get(date)) ?? { date, studySec: 0, reviewDone: 0, restPass: 0 }
  )
}

/** 공부 시간 누적 (타이머가 주기적으로 호출) */
export async function addStudyTime(sec: number, date = today()): Promise<void> {
  await db.transaction('rw', db.days, async () => {
    const d = await getDay(date)
    d.studySec += sec
    await db.days.put(d)
  })
}

/** 복습 한 문제를 풀 때마다 호출. 20문제가 되면 오늘 복습 완료로 표시. 오늘 푼 수를 돌려준다 */
export async function countReview(date = today()): Promise<number> {
  return db.transaction('rw', db.days, async () => {
    const d = await getDay(date)
    d.reviewCount = (d.reviewCount ?? 0) + 1
    if (d.reviewCount >= REVIEW_SET) d.reviewDone = 1
    await db.days.put(d)
    return d.reviewCount
  })
}

export async function markReviewDone(date = today()): Promise<void> {
  await db.transaction('rw', db.days, async () => {
    const d = await getDay(date)
    d.reviewDone = 1
    await db.days.put(d)
  })
}

/** 학습 기록 한 건 저장 */
export async function logSession(s: {
  activity: Activity
  startedAt: number
  durationSec: number
  correct?: number
  total?: number
  summary?: string
  payload?: unknown
}): Promise<void> {
  const date = ymd(new Date(s.startedAt))
  await db.sessions.add({ ...s, date })
  await freezeRoutine(date)
}

export function isAttended(d?: Day): boolean {
  if (!d) return false
  return d.reviewDone === 1 || d.studySec >= ATTEND_MIN_SEC
}

/** 출석했거나 쉬는 날을 쓴 날 → 연속 기록 유지 */
export function keepsStreak(d?: Day): boolean {
  return isAttended(d) || d?.restPass === 1
}

export function computeStreak(days: Map<string, Day>, t = today()): number {
  // 오늘 아직 출석 전이면 어제부터 센다
  let cur = keepsStreak(days.get(t)) ? t : addDays(t, -1)
  let n = 0
  while (keepsStreak(days.get(cur))) {
    if (isAttended(days.get(cur))) n++
    cur = addDays(cur, -1)
  }
  return n
}

export function restPassesUsed(days: Day[], monthPrefix: string): number {
  return days.filter((d) => d.restPass === 1 && d.date.startsWith(monthPrefix))
    .length
}

/** 지난 날짜에 쉬는 날 사용권 쓰기 (출석하지 않은 날만) */
export async function applyRestPass(date: string): Promise<string | null> {
  if (date >= today()) return '오늘이나 미래 날짜에는 쓸 수 없어요.'
  const all = await db.days.toArray()
  const prefix = date.slice(0, 7)
  if (restPassesUsed(all, prefix) >= REST_PASSES_PER_MONTH)
    return `이번 달 쉬는 날 사용권(${REST_PASSES_PER_MONTH}번)을 다 썼어요.`
  const d = await getDay(date)
  if (isAttended(d)) return '이미 출석한 날이에요.'
  d.restPass = 1
  await db.days.put(d)
  return null
}

export function monthGrid(year: number, month: number): (string | null)[] {
  const first = new Date(year, month, 1)
  const cells: (string | null)[] = []
  for (let i = 0; i < first.getDay(); i++) cells.push(null)
  const d = new Date(first)
  while (d.getMonth() === month) {
    cells.push(ymd(d))
    d.setDate(d.getDate() + 1)
  }
  return cells
}

export { parseYmd, REVIEW_SET }
