/**
 * 오늘의 루틴: 복습과 단어는 늘 넣고, 남은 시간은 어제까지의 오답·정답률·쉰 날을 보고 연습 유형을 골라 채운다.
 * 그날 첫 학습 기록이 남을 때 구성을 days.routine에 굳혀서, 공부하는 동안 루틴이 바뀌지 않는다.
 * 내 책 진도는 루틴에 넣지 않는다 (따로 관리).
 */
import type { Route } from '../App'
import { db, type Day, type Mistake, type RoutineKey, type Session, type Stage } from '../db/db'
import { addDays, parseYmd, today } from './date'
import { getSettings, levelFor } from './settings'
import { MODEL_CATEGORY } from './srs'

/** 하루 목표 시간 (분) */
export const DAILY_MINUTES = 90
/** 복습 1세트. 이만큼 풀면 루틴의 복습 칸이 채워진다 */
export const REVIEW_SET = 20

export type Skill = 'base' | 'reading' | 'listening' | 'speaking' | 'writing' | 'exam'

export const SKILL_NAME: Record<Skill, string> = {
  base: '기본',
  reading: '리딩',
  listening: '리스닝',
  speaking: '스피킹',
  writing: '라이팅',
  exam: '시험 연습',
}

export interface RoutineItem {
  key: RoutineKey
  skill: Skill
  title: string
  desc: string
  minutes: number
  needsAi?: boolean
  link: [Route, Record<string, string>?]
  /** 유형별 공략 화면의 유형 id */
  guide?: string
}

export const ROUTINE_ITEMS: RoutineItem[] = [
  { key: 'review', skill: 'base', title: '오늘의 복습', desc: '틀렸던 문제 20개', minutes: 15, link: ['review'] },
  { key: 'words', skill: 'base', title: '새 단어 + 테스트', desc: '새 단어를 배우고 바로 테스트', minutes: 20, link: ['learn'] },
  { key: 'readWords', skill: 'reading', title: '리딩: 단어 완성', desc: '2문단', minutes: 8, link: ['reading', { tab: 'words' }], guide: 'words' },
  { key: 'readDaily', skill: 'reading', title: '리딩: 실용문', desc: '3개 글', minutes: 10, link: ['reading', { tab: 'daily' }], guide: 'daily' },
  { key: 'readAcademic', skill: 'reading', title: '리딩: 학술 지문', desc: '1지문 5문제', minutes: 10, link: ['reading', { tab: 'academic' }], guide: 'academic' },
  { key: 'dictation', skill: 'listening', title: '리스닝: 받아쓰기', desc: '10문장', minutes: 10, link: ['listening', { tab: 'dictation' }] },
  { key: 'response', skill: 'listening', title: '리스닝: 응답 고르기', desc: '8문제', minutes: 7, link: ['listening', { tab: 'response' }], guide: 'response' },
  { key: 'talk', skill: 'listening', title: '리스닝: 대화·공지·강연', desc: '긴 듣기 3개', minutes: 12, link: ['listening', { tab: 'talk' }], guide: 'conversation' },
  { key: 'repeat', skill: 'speaking', title: '스피킹: 듣고 따라 말하기', desc: '7문장', minutes: 8, link: ['speaking', { tab: 'repeat' }], guide: 'repeat' },
  { key: 'interview', skill: 'speaking', title: '스피킹: AI 인터뷰', desc: '질문 4개', minutes: 12, needsAi: true, link: ['speaking', { tab: 'interview' }], guide: 'interview' },
  { key: 'sentence', skill: 'writing', title: '라이팅: 문장 만들기', desc: '10문제', minutes: 8, link: ['writing', { tab: 'build' }], guide: 'build' },
  { key: 'compose', skill: 'writing', title: '라이팅: 이메일·일기', desc: '한 편 쓰고 AI 첨삭', minutes: 12, needsAi: true, link: ['writing', { tab: 'compose' }], guide: 'email' },
  { key: 'discussion', skill: 'writing', title: '라이팅: 학술 토론', desc: '의견 글 한 편 쓰고 AI 첨삭', minutes: 12, needsAi: true, link: ['writing', { tab: 'discussion' }], guide: 'discussion' },
  { key: 'mini', skill: 'exam', title: '미니 모의고사', desc: '네 영역 3문제씩', minutes: 30, needsAi: true, link: ['mini'] },
]

const BY_KEY = new Map(ROUTINE_ITEMS.map((x) => [x.key, x]))
export const routineItem = (k: RoutineKey): RoutineItem => BY_KEY.get(k)!

/* ───────── 기록 읽기 ───────── */

const setsOf = (s: Session) => (s.payload as { sets?: string[] } | undefined)?.sets ?? []
const composeKind = (s: Session) => (s.payload as { kind?: string } | undefined)?.kind
const mockOf = (s: Session) => (s.payload as { testId?: string; section?: string } | undefined) ?? {}
const isMini = (s: Session) => s.activity === 'mock' && !!mockOf(s).testId?.startsWith('mini')

const READ_ID: Partial<Record<RoutineKey, string>> = { readWords: 'rw', readDaily: 'rd', readAcademic: 'ra' }

/** 이 학습 기록이 루틴의 그 항목을 연습한 것인지 */
function matches(key: RoutineKey, s: Session): boolean {
  switch (key) {
    case 'review':
      return s.activity === 'review'
    case 'words':
      return s.activity === 'test'
    case 'readWords':
    case 'readDaily':
    case 'readAcademic':
      return s.activity === 'reading' && setsOf(s).some((id) => id.startsWith(READ_ID[key]!))
    case 'dictation':
      return s.activity === 'dictation'
    case 'response':
      return s.activity === 'listening'
    case 'talk':
      return s.activity === 'talk'
    case 'repeat':
      return s.activity === 'repeat'
    case 'interview':
      return s.activity === 'conversation'
    case 'sentence':
      return s.activity === 'sentence'
    case 'compose':
      return s.activity === 'writing' && composeKind(s) !== 'discussion'
    case 'discussion':
      return s.activity === 'writing' && composeKind(s) === 'discussion'
    case 'mini':
      return isMini(s)
  }
}

/** 오답이 어느 연습에서 다뤄야 할 것인지 */
function mistakeKeys(m: Mistake): RoutineKey[] {
  if (m.category === MODEL_CATEGORY) return [] // 틀린 게 아니라 외우려고 담은 답변
  const c = m.category ?? ''
  if (m.kind === 'reading' || m.kind === 'talk' || m.kind === 'book') {
    if (c.includes('단어 완성')) return ['readWords']
    if (c.includes('실용문')) return ['readDaily']
    if (c.includes('학술 지문')) return ['readAcademic']
    if (c.includes('응답')) return ['response']
    if (/대화|공지|강연/.test(c)) return ['talk']
    if (c.includes('문장 만들기')) return ['sentence']
    return []
  }
  if (m.kind === 'dictation' || m.kind === 'response' || m.kind === 'repeat' || m.kind === 'sentence') return [m.kind]
  if (m.kind === 'conversation') return ['interview']
  if (m.kind === 'writing') return ['compose', 'discussion']
  return []
}

/** 한 답변이나 문단에서 여러 문제로 나눠 담은 오답은 하나로 센다 */
const sourceOf = (m: Mistake) => (m.whole ? `${m.kind}:${m.whole}` : m.quizKey?.includes('#w') ? m.quizKey.split('#')[0] : m.id)

/* ───────── 추천 ───────── */

export interface Advice {
  priority: number
  /** 왜 골랐는지 한 줄 */
  reason: string
  weak: boolean
}

export interface Recommendation {
  keys: RoutineKey[]
  advice: Map<RoutineKey, Advice>
}

export interface RecommendInput {
  date: string
  stage: Stage
  hasKey: boolean
  /** 최근 학습 기록 (date 전날까지만 쓴다) */
  sessions: Session[]
  mistakes: Mistake[]
  /** 아직 안 배운 단어가 남았는지 */
  hasNewWords: boolean
}

const daysBetween = (a: string, b: string) => Math.round((parseYmd(b).getTime() - parseYmd(a).getTime()) / 86400000)

/** 기초 단계에서는 긴 유형을 조금 덜 고른다 */
const HARD: RoutineKey[] = ['readAcademic', 'talk', 'discussion']

function advise(key: RoutineKey, i: RecommendInput, past: Session[], active: Mistake[]): Advice {
  const mine = past.filter((s) => matches(key, s))
  const from = addDays(i.date, -14)
  const scored = mine.filter((s) => s.date >= from && s.total)
  const total = scored.reduce((a, s) => a + s.total!, 0)
  const acc = total >= 5 ? scored.reduce((a, s) => a + (s.correct ?? 0), 0) / total : null
  const wrong = new Set(active.filter((m) => mistakeKeys(m).includes(key)).map(sourceOf)).size
  const last = mine.reduce((a, s) => (s.date > a ? s.date : a), '')
  const gap = last ? daysBetween(last, i.date) : null

  const priority =
    Math.min(gap ?? 7, 7) * 0.2 +
    (acc == null ? 0.3 : Math.min(0.6, 1 - acc) * 2) +
    Math.min(1, wrong / 8) -
    (levelFor(i.stage) === 1 && HARD.includes(key) ? 0.4 : 0)

  const lowAcc = acc != null && acc < 0.75
  const weak = lowAcc || wrong >= 4
  const reason = lowAcc
    ? `최근 정답률 ${Math.round(acc * 100)}%라 더 연습해요`
    : wrong >= 4
      ? `아직 못 고친 오답이 ${wrong}개 있어요`
      : gap == null
        ? '아직 안 해 본 유형이에요'
        : gap >= 3
          ? `${gap}일 만에 다시 해요`
          : '감을 잃지 않게 이어서 해요'
  return { priority, reason, weak }
}

/** 같은 날에는 몇 번을 불러도 같은 루틴이 나온다 (오늘 공부한 내용은 보지 않는다) */
export function recommend(i: RecommendInput): Recommendation {
  const dayStart = parseYmd(i.date).getTime()
  const past = i.sessions.filter((s) => s.date < i.date)
  const old = i.mistakes.filter((m) => m.createdAt < dayStart)
  const touchedToday = (m: Mistake) => (m.lastReviewedAt ?? 0) >= dayStart
  const active = old.filter((m) => !m.graduated || touchedToday(m))
  const due = active.filter((m) => m.dueDate <= i.date || touchedToday(m)).length

  const advice = new Map<RoutineKey, Advice>()
  for (const it of ROUTINE_ITEMS) if (it.skill !== 'base') advice.set(it.key, advise(it.key, i, past, active))
  advice.set('review', { priority: 9, reason: `오늘 다시 볼 오답 ${due}개`, weak: false })
  advice.set('words', { priority: 8, reason: '어휘는 매일 조금씩이 가장 잘 남아요', weak: false })

  const keys: RoutineKey[] = []
  let left = DAILY_MINUTES
  const add = (k: RoutineKey) => {
    keys.push(k)
    left -= routineItem(k).minutes
  }
  if (due > 0) add('review')
  if (i.hasNewWords || past.some((s) => s.activity === 'test')) add('words')

  // 일주일에 한 번은 미니 모의고사 (최근 7일에 4일 이상 공부했을 때)
  const weekAgo = addDays(i.date, -7)
  const week = past.filter((s) => s.date >= weekAgo)
  const miniDay = i.hasKey && new Set(week.map((s) => s.date)).size >= 4 && !week.some(isMini)
  advice.set('mini', { priority: 0, reason: miniDay ? '일주일에 한 번, 실력 점검하는 날이에요' : '일주일에 한 번이면 충분해요', weak: false })
  if (miniDay) add('mini')

  const rank = ROUTINE_ITEMS.filter((x) => x.skill !== 'base' && x.skill !== 'exam' && (i.hasKey || !x.needsAi)).sort(
    (a, b) => advice.get(b.key)!.priority - advice.get(a.key)!.priority,
  )
  const picked: RoutineItem[] = []
  const take = (x: RoutineItem) => {
    picked.push(x)
    left -= x.minutes
  }
  // 네 영역을 하나씩 먼저 고르고, 남는 시간은 약한 것부터 채운다. 모의고사 날은 네 영역이 이미 들어 있다
  if (!miniDay) for (const skill of ['reading', 'listening', 'speaking', 'writing'] as Skill[]) take(rank.find((x) => x.skill === skill)!)
  for (const x of rank)
    if (!picked.includes(x) && x.minutes <= left && picked.filter((p) => p.skill === x.skill).length < 2) take(x)

  // 집중이 잘 되는 앞쪽에 약한 것을 둔다
  picked.sort((a, b) => rank.indexOf(a) - rank.indexOf(b))
  const rest = picked.map((x) => x.key)
  return { keys: miniDay ? [...keys.filter((k) => k !== 'mini'), ...rest, 'mini'] : [...keys, ...rest], advice }
}

/* ───────── 오늘 구성 ───────── */

export interface TodayRoutine extends Recommendation {
  /** 추천 구성 */
  auto: RoutineKey[]
  /** 매일 쓰기로 정해 둔 구성 */
  fixed: RoutineKey[] | null
}

export async function hasNewWords(stage: Stage): Promise<boolean> {
  return !!(await db.words.where('status').equals('new').filter((w) => w.stage <= stage).first())
}

export async function todayRoutine(): Promise<TodayRoutine> {
  const date = today()
  const s = await getSettings()
  const [day, sessions, mistakes, fresh] = await Promise.all([
    db.days.get(date),
    db.sessions.toArray(),
    db.mistakes.toArray(),
    hasNewWords(s.stage),
  ])
  const r = recommend({ date, stage: s.stage, hasKey: !!s.geminiKey, sessions, mistakes, hasNewWords: fresh })
  const fixed = s.routineFixed?.length ? s.routineFixed : null
  const keys = (day?.routine ?? fixed ?? r.keys).filter((k) => BY_KEY.has(k))
  return { keys, advice: r.advice, auto: r.keys, fixed }
}

/** 오늘 공부를 시작했으면 구성을 굳힌다 */
export async function freezeRoutine(date: string): Promise<void> {
  if (date !== today() || (await db.days.get(date))?.routine) return
  const { keys } = await todayRoutine()
  await saveToday(keys)
}

async function saveToday(keys: RoutineKey[]): Promise<void> {
  await db.transaction('rw', db.days, async () => {
    const d: Day = (await db.days.get(today())) ?? { date: today(), studySec: 0, reviewDone: 0, restPass: 0 }
    await db.days.put({ ...d, routine: keys })
  })
}

/** 직접 고른 구성 저장. daily면 내일부터도 이 구성을 쓴다 */
export async function chooseRoutine(keys: RoutineKey[], daily: boolean): Promise<void> {
  await saveToday(keys)
  if (daily) await db.settings.put({ key: 'routineFixed', value: keys })
}

/** 맞춤 추천으로 되돌리기 */
export async function resetRoutine(auto: RoutineKey[]): Promise<void> {
  await db.settings.delete('routineFixed')
  await saveToday(auto)
}

/* ───────── 진행 상황 ───────── */

export interface ProgressInput {
  day?: Day
  /** 그날의 학습 기록 */
  sessions: Session[]
  /** 그날까지의 미니 모의고사 기록 (이어서 푼 세트 확인용) */
  mocks: Session[]
  newWords: number
  dailyNewWords: number
  hasNewWords: boolean
  /** 지금 남은 오답 수 (지난날 계산이면 비움) */
  due?: number
}

export function progressOf(key: RoutineKey, p: ProgressInput): { done: boolean; text: string } {
  const it = routineItem(key)
  const mine = p.sessions.filter((s) => matches(key, s))
  const state = (done: boolean, text = it.desc) => ({ done, text: done ? '완료' : text })

  if (key === 'review') {
    const due = p.due ?? 0
    if (p.day?.reviewDone === 1) return { done: true, text: due ? `완료 · 더 풀 수 있는 오답 ${due}개` : '완료' }
    if (p.due === 0) return { done: true, text: '오늘 복습할 오답이 없어요' }
    const n = p.day?.reviewCount ?? 0
    return { done: false, text: `오늘 ${n} / ${Math.min(REVIEW_SET, n + due)}문제 · 남은 오답 ${due}개` }
  }
  if (key === 'words') {
    const learned = p.newWords >= p.dailyNewWords || !p.hasNewWords
    return state(learned && mine.length > 0, learned ? '단어 테스트만 남았어요' : `새 단어 ${p.newWords} / ${p.dailyNewWords}`)
  }
  const need = { readWords: 2, readDaily: 3, talk: 3 }[key as string]
  if (need) return state(mine.length >= need, mine.length ? `${mine.length} / ${need}개 풀었어요` : it.desc)
  if (key === 'mini') {
    let best = 0
    for (const id of new Set(mine.map((s) => mockOf(s).testId)))
      best = Math.max(best, new Set(p.mocks.filter((s) => mockOf(s).testId === id).map((s) => mockOf(s).section)).size)
    return state(best >= 4, best ? `${best} / 4영역 풀었어요` : it.desc)
  }
  return state(mine.length > 0)
}

/** 시작 또는 더 하기를 눌렀을 때 갈 곳 */
export function linkFor(key: RoutineKey, p: ProgressInput): [Route, Record<string, string>?] {
  if (key === 'words') {
    if (!p.hasNewWords) return ['test', { set: 'learned' }]
    if (p.newWords >= p.dailyNewWords) return ['test', { set: 'today' }]
  }
  return routineItem(key).link
}
