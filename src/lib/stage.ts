import { db, type Stage } from '../db/db'
import { addDays, today } from './date'
import { dictationRateFrom } from './listening'
import { sentenceRateFrom } from './writing'
import { repeatRateFrom } from './speakingRate'

export const STAGE_NAME: Record<Stage, string> = {
  1: '토플 기초',
  2: '토플 중급',
  3: '토플 실전',
  4: '고득점·유학 준비',
}

export interface GradCondition {
  label: string
  current: number | null // 0~1, null = 아직 측정 불가
  target: number
  note?: string
}

/** 최근 14일 단어 테스트·복습 정답률 */
export async function recentWordAccuracy(): Promise<{ rate: number | null; total: number }> {
  const from = addDays(today(), -13)
  const ss = await db.sessions.where('date').aboveOrEqual(from).toArray()
  let c = 0
  let t = 0
  for (const s of ss) {
    if ((s.activity === 'test' || s.activity === 'review') && s.total) {
      c += s.correct ?? 0
      t += s.total
    }
  }
  return { rate: t >= 30 ? c / t : null, total: t }
}

export async function graduationStatus(stage: Stage): Promise<GradCondition[]> {
  if (stage !== 1 && stage !== 2) return []
  // 중급은 같은 항목을 조금 더 높은 목표로
  const T = stage === 1 ? [0.8, 0.85, 0.8, 0.75, 0.8] : [0.8, 0.88, 0.85, 0.8, 0.85]
  const acc = await recentWordAccuracy()
  const recent = await db.sessions.where('date').aboveOrEqual(addDays(today(), -13)).toArray()
  const dict = dictationRateFrom(recent)
  const sent = sentenceRateFrom(recent)
  const rep = repeatRateFrom(recent)
  const stageWords = await db.words.where('stage').equals(stage).count()
  const known = (await db.words.where('status').equals('known').toArray()).filter(
    (w) => w.stage === stage,
  ).length
  return [
    {
      label: `${STAGE_NAME[stage]} 어휘 익히기`,
      current: stageWords ? known / stageWords : 0,
      target: T[0],
      note: `${known} / ${stageWords}개`,
    },
    {
      label: '단어 정답률 (최근 14일)',
      current: acc.rate,
      target: T[1],
      note: acc.rate == null ? `문제 ${acc.total}/30개 풀면 계산돼요` : undefined,
    },
    {
      label: '리스닝 받아쓰기 정확도 (최근 14일)',
      current: dict.rate,
      target: T[2],
      note: dict.rate == null ? `${dict.total}/300단어 들으면 계산돼요` : undefined,
    },
    {
      label: '따라 말하기 정확도 (최근 14일)',
      current: rep.rate,
      target: T[3],
      note: rep.rate == null ? `${rep.total}/200단어 말하면 계산돼요` : undefined,
    },
    {
      label: '문장 만들기 정답률 (최근 14일)',
      current: sent.rate,
      target: T[4],
      note: sent.rate == null ? `${sent.total}/20문제 풀면 계산돼요` : undefined,
    },
  ]
}
