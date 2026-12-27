/**
 * 책 진도·하루 분량·출석 계산.
 * 책을 '끝낼 것'(설명 한 쪽, 문제 한 개)으로 나누고 걸리는 시간을 어림해서, 하루 분량은 시간이 고르게 되도록 앞에서부터 정한다.
 */
import { CHAPTERS, SKIP_PAGES, UNITS, type BookUnit } from '../data/bookIndex'
import { db } from '../db/db'
import { addDays, parseYmd, today } from '../lib/date'
import { bookDb, type BookDay, type Sheet, type StepDone } from './bookDb'
import { isKnownBook } from './bookMap'

/** 책의 5주 계획표대로면 30일. 매일 루틴도 함께 하므로 그 절반 속도를 기본으로 한다 */
export const PACES = [
  { days: 30, label: '빠르게', note: '책에 있는 5주 계획표 속도' },
  { days: 60, label: '보통', note: '책 계획표의 절반 속도' },
  { days: 90, label: '천천히', note: '책 계획표의 3분의 1 속도' },
]
const DEFAULT_PACE = 60
const PACE_KEY = 'bookPace'
/** 책 계획표처럼 일주일에 6일 */
export const WEEK_DAYS = 6
/** 이만큼 책을 공부하면 책 출석 */
export const BOOK_ATTEND_SEC = 10 * 60
/** 설명 쪽을 이만큼 보고 있으면 읽은 것으로 친다 */
export const READ_SEC = 20
/** 글쓰기는 이만큼 쓰면 한 것으로 친다 */
const ESSAY_WORDS = 20
const START = '_start'

export interface StudyItem {
  id: string
  label: string
  /** 562쪽 스캔본 기준 쪽 */
  from: number
  to: number
  /** 걸리는 시간 어림 (분) */
  min: number
  steps: { key: string; min: number }[]
  read: boolean
  chapter: number
}
export interface StudyChapter {
  group: string
  label: string
  items: StudyItem[]
}

export const stepKey = (unit: string, q: number) => `${unit}#${q}`

/** 문제 하나를 풀고 해설까지 보는 데 걸리는 시간 (분) */
function minutesFor(u: BookUnit, q: number): number {
  if (u.form === 'essay') return 20
  if (u.free || u.form === 'speak') return 2
  const blank = u.textQ ? q >= u.textQ[0] && q <= u.textQ[1] : u.form === 'text' && u.label.startsWith('단어 완성')
  return blank ? 0.6 : 2
}
const READ_MIN = 4

function build(known: boolean, total: number): StudyChapter[] {
  const read = (p: number, label: string, chapter: number): StudyItem => ({
    id: `p${p}`, label, from: p, to: p, min: READ_MIN, steps: [{ key: `p${p}`, min: READ_MIN }], read: true, chapter,
  })
  if (!known)
    return [{ group: '📘 내 책', label: '전체', items: Array.from({ length: total }, (_, i) => read(i + 1, '읽기', 0)) }]

  const marks = CHAPTERS.slice(1, -1).flatMap((g) => g.items.map((i) => ({ group: g.group, ...i })))
  const out: StudyChapter[] = marks.map((m) => ({ group: m.group, label: m.label, items: [] }))
  const end = Math.max(...UNITS.map((u) => u.to))
  const starts = new Map(UNITS.map((u) => [u.from, u]))
  for (let p = marks[0].page; p <= end; p++) {
    const chapter = marks.findLastIndex((m) => m.page <= p)
    const u = starts.get(p)
    if (u) {
      const steps = Array.from({ length: u.q[1] - u.q[0] + 1 }, (_, i) => ({ key: stepKey(u.id, u.q[0] + i), min: minutesFor(u, u.q[0] + i) }))
      out[chapter].items.push({ id: u.id, label: u.label, from: u.from, to: u.to, min: sumMin(steps), steps, read: false, chapter })
      p = u.to
    } else if (!SKIP_PAGES.has(p)) out[chapter].items.push(read(p, '설명 읽기', chapter))
  }
  return out
}
const sumMin = (l: { min: number }[]) => l.reduce((a, s) => a + s.min, 0)

const built = new Map<string, StudyChapter[]>()
export function studyChapters(total: number): StudyChapter[] {
  const known = isKnownBook()
  const id = known ? 'known' : `${total}`
  if (!built.has(id)) built.set(id, build(known, total))
  return built.get(id)!
}
const itemsOf = (total: number) => studyChapters(total).flatMap((c) => c.items)

export async function bookPace(): Promise<number> {
  const v = (await db.settings.get(PACE_KEY))?.value
  return PACES.some((p) => p.days === v) ? (v as number) : DEFAULT_PACE
}
export const paceMinutes = (total: number, pace: number) => sumMin(itemsOf(total)) / pace

export async function addStep(key: string): Promise<void> {
  await bookDb.transaction('rw', bookDb.steps, async () => {
    const old = await bookDb.steps.get(key)
    if (!old) await bookDb.steps.put({ key, date: today() })
  })
}

/** 답안지에서 끝낸 문제 */
function doneOnSheet(s: Sheet): string[] {
  if (s.form === 'essay')
    return Object.keys(s.answers).filter((q) => (s.answers[+q] ?? '').trim().split(/\s+/).length >= ESSAY_WORDS).map((q) => stepKey(s.key, +q))
  return Object.keys(s.results).map((q) => stepKey(s.key, +q))
}

/** 새로 채점한 문제를 진도에 적는다. 맨 처음에는 예전에 풀어 둔 것을 날짜 없이 옮겨 적는다 */
export async function syncSteps(): Promise<void> {
  await bookDb.transaction('rw', bookDb.sheets, bookDb.steps, async () => {
    const units = new Set(UNITS.map((u) => u.id))
    const have = new Set(await bookDb.steps.toCollection().primaryKeys())
    const date = have.has(START) ? today() : ''
    const add: StepDone[] = []
    await bookDb.sheets.each((s) => {
      if (units.has(s.key)) for (const key of doneOnSheet(s)) if (!have.has(key)) add.push({ key, date })
    })
    if (!have.has(START)) add.push({ key: START, date: '' })
    if (add.length) await bookDb.steps.bulkPut(add)
  })
}

/** 오늘 분량을 정해 둔다. 한 번 정하면 하루 동안 그대로이고, 속도를 바꾸거나 다시 정하라고 할 때만 바뀐다 */
export async function planToday(total: number, again = false): Promise<void> {
  const pace = await bookPace()
  const items = itemsOf(total)
  const target = paceMinutes(total, pace)
  await bookDb.transaction('rw', bookDb.steps, bookDb.days, async () => {
    const date = today()
    const row: BookDay = (await bookDb.days.get(date)) ?? { date, sec: 0 }
    if (row.plan && row.pace === pace && !again) return
    const before = new Set<string>()
    await bookDb.steps.each((s) => {
      if (s.date !== date) before.add(s.key)
    })
    const plan: string[] = []
    let goal = 0
    for (const it of items) {
      const left = it.steps.filter((s) => !before.has(s.key))
      if (!left.length) continue
      const min = sumMin(left)
      // 한 묶음은 나누지 않는다. 반 넘게 넘치면 내일로 미룬다
      if (goal && goal + min / 2 > target) break
      plan.push(...left.map((s) => s.key))
      goal += min
      if (goal >= target) break
    }
    await bookDb.days.put({ ...row, plan, goal, pace })
  })
}

export async function setPace(total: number, pace: number): Promise<void> {
  await db.settings.put({ key: PACE_KEY, value: pace })
  await planToday(total)
}

export async function addBookTime(sec: number): Promise<void> {
  await bookDb.transaction('rw', bookDb.days, async () => {
    const date = today()
    const row = (await bookDb.days.get(date)) ?? { date, sec: 0 }
    await bookDb.days.put({ ...row, sec: row.sec + sec })
  })
}

/** 기록이 없던 때 공부한 부분을 했다고 표시하거나, 그 표시를 지운다 */
export async function markChapter(total: number, c: StudyChapter, on: boolean): Promise<void> {
  const keys = c.items.flatMap((i) => i.steps.map((s) => s.key))
  await bookDb.transaction('rw', bookDb.steps, async () => {
    const old = await bookDb.steps.bulkGet(keys)
    if (on) await bookDb.steps.bulkPut(keys.filter((_, i) => !old[i]).map((key) => ({ key, date: '', manual: 1 as const })))
    else await bookDb.steps.bulkDelete(old.filter((s) => s?.manual).map((s) => s!.key))
  })
  await planToday(total, true)
}

/** full: 분량을 다 함, att: 출석, some: 조금 봄 */
export type DayState = 'full' | 'att' | 'some' | null
export interface DayStat {
  date: string
  sec: number
  /** 그날 끝낸 분량 (0~100) */
  pct: number
  state: DayState
}
export interface PlanRow {
  item: StudyItem
  /** 이어진 설명 쪽은 한 줄로 묶는다 */
  to: number
  done: boolean
  /** 문제 묶음에서 오늘 할 개수 */
  count: number
}
export interface ChapterStat {
  chapter: StudyChapter
  pct: number
  manual: boolean
}
export interface BookStats {
  /** 전체 진도 (0~100) */
  pct: number
  today: DayStat
  days: Map<string, DayStat>
  /** 이번 주(월요일부터) 출석한 날 */
  week: number
  plan: PlanRow[]
  goal: number
  pace: number
  chapters: ChapterStat[]
  /** 아직 안 한 첫 쪽 (562쪽 기준) */
  next: number | null
  /** 지금 속도로 끝나는 날 */
  finish: string | null
}

export const isBookAttended = (d?: DayStat) => d?.state === 'full' || d?.state === 'att'
/** 다 끝내기 전에는 100%로 보이지 않게 */
const percent = (a: number, b: number) => (b <= 0 ? 0 : a >= b - 0.001 ? 100 : Math.min(99, Math.floor((a / b) * 100)))

export async function bookStats(total: number): Promise<BookStats> {
  const [steps, rows, logs, pace] = await Promise.all([
    bookDb.steps.toArray(),
    bookDb.days.toArray(),
    db.sessions.where('activity').equals('book').toArray(),
    bookPace(),
  ])
  const chapters = studyChapters(total)
  const items = chapters.flatMap((c) => c.items)
  const mins = new Map(items.flatMap((i) => i.steps.map((s) => [s.key, s.min] as const)))
  const done = new Map(steps.map((s) => [s.key, s]))
  const t = today()

  const byDate = new Map<string, number>()
  for (const s of steps) if (s.date && !s.manual) byDate.set(s.date, (byDate.get(s.date) ?? 0) + (mins.get(s.key) ?? 0))
  // 진도 기록이 생기기 전의 공부 시간은 학습 기록에서 가져온다
  const logged = new Map<string, number>()
  for (const s of logs) logged.set(s.date, (logged.get(s.date) ?? 0) + s.durationSec)
  const rowOf = new Map(rows.map((r) => [r.date, r]))
  const target = paceMinutes(total, pace)
  const days = new Map<string, DayStat>()
  for (const date of new Set([t, ...byDate.keys(), ...logged.keys(), ...rowOf.keys()])) {
    const row = rowOf.get(date)
    const sec = Math.max(row?.sec ?? 0, logged.get(date) ?? 0)
    const pct = percent(byDate.get(date) ?? 0, row?.goal ?? target)
    days.set(date, { date, sec, pct, state: pct >= 100 ? 'full' : sec >= BOOK_ATTEND_SEC ? 'att' : sec > 0 || pct > 0 ? 'some' : null })
  }

  const isDone = (i: StudyItem) => i.steps.every((s) => done.has(s.key))
  const row = rowOf.get(t)
  const inPlan = new Set(row?.plan)
  const plan: PlanRow[] = []
  for (const item of items) {
    const mine = item.steps.filter((s) => inPlan.has(s.key))
    if (!mine.length) continue
    const ok = mine.every((s) => done.has(s.key))
    const last = plan[plan.length - 1]
    if (item.read && last?.item.read && last.to === item.from - 1 && last.done === ok) last.to = item.to
    else plan.push({ item, to: item.to, done: ok, count: mine.length })
  }

  const doneMin = (l: StudyItem[]) => l.reduce((a, i) => a + sumMin(i.steps.filter((s) => done.has(s.key))), 0)
  const all = sumMin(items)
  const left = all - doneMin(items)
  const monday = addDays(t, -((parseYmd(t).getDay() + 6) % 7))
  return {
    pct: percent(all - left, all),
    today: days.get(t)!,
    days,
    week: Array.from({ length: 7 }, (_, i) => days.get(addDays(monday, i))).filter(isBookAttended).length,
    plan,
    goal: row?.goal ?? target,
    pace,
    chapters: chapters.map((chapter) => ({
      chapter,
      pct: percent(doneMin(chapter.items), sumMin(chapter.items)),
      manual: chapter.items.some((i) => i.steps.some((s) => done.get(s.key)?.manual)),
    })),
    next: items.find((i) => !isDone(i))?.from ?? null,
    finish: left > 0.001 ? addDays(t, Math.ceil((left / target) * (7 / WEEK_DAYS))) : null,
  }
}
