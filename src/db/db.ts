import Dexie, { type EntityTable } from 'dexie'

/**
 * 데이터 모델
 * - words: 단어장 (기본 단어 + 직접 추가)
 * - mistakes: 통합 오답 노트. 단어/받아쓰기/회화/작문 오답이 모두 여기 모인다.
 * - sessions: 학습 기록 한 건 (어떤 활동을 몇 초 했고 정답률이 얼마였는지)
 * - days: 날짜별 요약 (공부 시간, 복습 완료, 쉬는 날 사용) → 출석 계산에 사용
 * - settings: 키-값 설정 (API 키, 현재 단계 등)
 */

export type Stage = 1 | 2 | 3 | 4

export type WordStatus = 'new' | 'learning' | 'known'

export interface Word {
  id?: number
  word: string
  meaning: string // 한국어 뜻
  pos?: string // 품사
  topic?: string
  stage: Stage
  source: 'core' | 'custom' | 'ai'
  /** 동의어 (쉼표로 구분). 토플은 바꿔 말하기(패러프레이즈)가 핵심 */
  synonyms?: string
  example?: string
  exampleKo?: string
  status: WordStatus
  introducedAt?: number // 처음 학습한 시각
  correct: number
  wrong: number
  createdAt: number
}

/** 오답 종류. 이후 단계 기능도 같은 테이블을 사용한다. */
export type MistakeKind = 'word' | 'dictation' | 'response' | 'sentence' | 'repeat' | 'conversation' | 'writing' | 'reading' | 'talk' | 'book'

/** 단어 오답의 테스트 유형 */
export type TestType = 'en2ko' | 'ko2en' | 'listen' | 'blank' | 'synonym'

export interface Mistake {
  id?: number
  kind: MistakeKind
  /** 단어 오답이면 word id. 다른 종류는 해당 기록 id */
  refId?: number
  testType?: TestType
  /** 리딩·긴 듣기 오답이 가리키는 문제 (lib/quiz.ts의 quizKey, 단어 완성은 빈칸마다 하나). 내 책은 book:단원:번호 */
  quizKey?: string
  /** 문제 (단어, 문장, 내가 쓴 틀린 문장 등) */
  prompt: string
  /** 정답 / 고친 문장 */
  answer: string
  /** 여러 문장짜리 답변을 문장마다 나눠 담았으면 나누기 전 전체 답변 */
  whole?: string
  /** 내가 쓴 답 */
  userAnswer?: string
  /** 한국어 설명 */
  note?: string
  /** 오류 유형 통계용 (예: 관사, 시제, 철자) */
  category?: string
  createdAt: number
  /** 다음 복습 날짜 (YYYY-MM-DD) */
  dueDate: string
  /** 간격 단계 인덱스 (INTERVALS 참조) */
  step: number
  /** 연속 정답 수. 3이면 졸업 */
  streak: number
  wrongCount: number
  graduated: 0 | 1
  lastReviewedAt?: number
  /** 복습 문제용: 정답 영어와 한국어 해석 (처음 복습할 때 AI로 만들어 저장) */
  steps?: { en: string; ko: string }[]
}

export type Activity =
  | 'review'
  | 'learn'
  | 'test'
  | 'dictation'
  | 'listening'
  | 'sentence'
  | 'repeat'
  | 'conversation'
  | 'writing'
  | 'mock'
  | 'reading'
  | 'talk'
  | 'book'

export interface Session {
  id?: number
  date: string // YYYY-MM-DD
  activity: Activity
  startedAt: number
  durationSec: number
  correct?: number
  total?: number
  /** 자유 형식 요약 (예: "새 단어 10개") */
  summary?: string
  /** 회화 전문, 작문 원본 등. 이후 단계용 */
  payload?: unknown
}

/** 오늘의 루틴에 넣을 수 있는 항목 (lib/routine.ts) */
export type RoutineKey =
  | 'review'
  | 'words'
  | 'readWords'
  | 'readDaily'
  | 'readAcademic'
  | 'dictation'
  | 'response'
  | 'talk'
  | 'repeat'
  | 'interview'
  | 'sentence'
  | 'compose'
  | 'discussion'
  | 'mini'

export interface Day {
  date: string // YYYY-MM-DD (PK)
  studySec: number
  reviewDone: 0 | 1
  restPass: 0 | 1
  /** 오늘 복습에서 푼 문제 수 (20문제 = 루틴 1세트) */
  reviewCount?: number
  /** 이날의 루틴 구성 (공부를 시작하거나 직접 고르면 저장) */
  routine?: RoutineKey[]
}

/** 리스닝 문제 (받아쓰기 문장 / 응답 고르기) */
export interface ListenItem {
  id?: number
  /** model = 인터뷰 모범 답변 (따라 말하기 복습용), repeat = 스피킹 따라 말하기 전용 */
  type: 'dictation' | 'response' | 'model' | 'repeat'
  /** 들려줄 영어 */
  text: string
  /** 한국어 해석 */
  ko: string
  topic?: string
  /** 응답 고르기: 정답과 오답 보기, 해설 */
  answer?: string
  distractors?: string[]
  why?: string
  /** 문제 오류 확인으로 고쳤으면 원래 영어 (기본 문제와 같은 문제인지 찾을 때) */
  orig?: string
  source: 'core' | 'ai'
  /** 난이도 단계 (없으면 기초=1, 중급=2) */
  level?: 1 | 2
  /** 푼 횟수 / 맞힌 횟수 */
  seen: number
  correct: number
  lastSeenAt?: number
  createdAt: number
}

/** 문장 만들기 문제 (Build a Sentence) */
export interface SentenceItem {
  id?: number
  /** 상대방이 한 말 */
  context: string
  /** 완성할 대답 문장 */
  answer: string
  ko: string
  /** 헷갈리게 섞는 필요 없는 단어 */
  extra?: string
  /** 문제 오류 확인으로 고쳤으면 원래 정답 문장 */
  orig?: string
  source: 'core' | 'ai'
  /** 난이도 단계 (없으면 기초=1, 중급=2) */
  level?: 1 | 2
  seen: number
  correct: number
  lastSeenAt?: number
  createdAt: number
}

export interface Setting {
  key: string
  value: unknown
}

export const db = new Dexie('english-study') as Dexie & {
  words: EntityTable<Word, 'id'>
  mistakes: EntityTable<Mistake, 'id'>
  sessions: EntityTable<Session, 'id'>
  days: EntityTable<Day, 'date'>
  settings: EntityTable<Setting, 'key'>
  listening: EntityTable<ListenItem, 'id'>
  sentences: EntityTable<SentenceItem, 'id'>
}

db.version(1).stores({
  words: '++id, &word, stage, status, source, introducedAt, createdAt',
  mistakes: '++id, kind, refId, dueDate, graduated, createdAt, [kind+refId]',
  sessions: '++id, date, activity, startedAt',
  days: 'date',
  settings: 'key',
})

// v2: 리스닝 문제 테이블 추가 (기존 데이터는 그대로)
db.version(2).stores({
  listening: '++id, type, seen, createdAt',
})

// v3: 문장 만들기 문제 테이블 추가
db.version(3).stores({
  sentences: '++id, seen, createdAt',
})
