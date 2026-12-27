import { useLiveQuery } from 'dexie-react-hooks'
import { db, type RoutineKey, type Stage } from '../db/db'
import { DEFAULT_GEMINI_MODEL, GeminiProvider } from '../ai/gemini'
import { AIError, type AIProvider } from '../ai/provider'

export interface AppSettings {
  geminiKey: string
  geminiModel: string
  stage: Stage
  dailyNewWords: number
  /** 매일 쓰기로 직접 고른 루틴. 없으면 맞춤 추천 */
  routineFixed?: RoutineKey[]
}

export const DEFAULT_SETTINGS: AppSettings = {
  geminiKey: '',
  geminiModel: DEFAULT_GEMINI_MODEL,
  stage: 1,
  dailyNewWords: 20,
}

export async function getSettings(): Promise<AppSettings> {
  const rows = await db.settings.toArray()
  const s: Record<string, unknown> = { ...DEFAULT_SETTINGS }
  for (const r of rows) s[r.key] = r.value
  return s as unknown as AppSettings
}

export async function setSetting<K extends keyof AppSettings>(
  key: K,
  value: AppSettings[K],
): Promise<void> {
  await db.settings.put({ key, value })
}

export function useSettings(): AppSettings | undefined {
  return useLiveQuery(getSettings)
}

export async function getProvider(): Promise<AIProvider> {
  const s = await getSettings()
  if (!s.geminiKey)
    throw new AIError('AI 기능을 쓰려면 설정에서 Gemini API 키를 먼저 넣어 주세요.')
  return new GeminiProvider(s.geminiKey, s.geminiModel || DEFAULT_GEMINI_MODEL)
}

/** 문제 난이도: 기초(1) 또는 중급(2). 실전·고득점 단계도 지금은 중급 문제를 쓴다 */
export function levelFor(stage: Stage): 1 | 2 {
  return stage >= 2 ? 2 : 1
}

/** 문제가 지금 단계에 맞는지 */
export function atLevel(item: { level?: 1 | 2 }, stage: Stage): boolean {
  return (item.level ?? 1) === levelFor(stage)
}
