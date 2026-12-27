import { db, type TestType, type Word } from '../db/db'
import { parseYmd, today } from './date'
import { recordMistake } from './srs'
import { getSettings } from './settings'

function startOfToday(): number {
  return parseYmd(today()).getTime()
}

/** 오늘 새로 배운 단어 */
export async function wordsIntroducedToday(): Promise<Word[]> {
  return db.words.where('introducedAt').aboveOrEqual(startOfToday()).toArray()
}

/**
 * 오늘의 새 단어 묶음. 이미 오늘 시작한 단어 + 부족하면 다음 새 단어로 채움.
 * (아직 introducedAt을 기록하지 않음. 카드를 볼 때 기록)
 */
export async function todaysNewWordBatch(more = 0): Promise<Word[]> {
  const s = await getSettings()
  // more: 오늘 분량을 끝낸 뒤 새 단어만 그만큼 더
  const started = more ? [] : await wordsIntroducedToday()
  const need = more || Math.max(0, s.dailyNewWords - started.length)
  if (need === 0) return started
  const fresh = (await db.words.where('status').equals('new').sortBy('createdAt'))
    .filter((w) => w.stage <= s.stage)
    // 지금 단계 단어를 먼저 (중급으로 바로 넘어오면 남은 기초 단어보다 중급 단어가 먼저 나온다)
    .sort((a, b) => (b.stage === s.stage ? 1 : 0) - (a.stage === s.stage ? 1 : 0))
    .slice(0, need)
  return [...started, ...fresh]
}

export async function markIntroduced(w: Word): Promise<void> {
  if (w.id == null || w.introducedAt) return
  await db.words.update(w.id, { introducedAt: Date.now(), status: 'learning' })
}

/** 테스트/복습 결과를 단어 통계와 오답 노트에 반영 */
export async function applyWordResult(
  w: Word,
  type: TestType,
  correct: boolean,
  userAnswer: string,
): Promise<void> {
  if (w.id == null) return
  const fresh = await db.words.get(w.id)
  if (!fresh) return
  const c = fresh.correct + (correct ? 1 : 0)
  const x = fresh.wrong + (correct ? 0 : 1)
  // 3번 이상 맞히고 정답률 80% 이상이면 "아는 단어"
  const known = c >= 3 && c / (c + x) >= 0.8
  await db.words.update(w.id, {
    correct: c,
    wrong: x,
    status: known ? 'known' : 'learning',
    introducedAt: fresh.introducedAt ?? Date.now(),
  })
  if (!correct) {
    await recordMistake({
      kind: 'word',
      refId: w.id,
      testType: type,
      prompt: fresh.word,
      answer: fresh.meaning,
      userAnswer,
      category:
        type === 'en2ko' ? '뜻' : type === 'synonym' ? '동의어' : type === 'blank' ? '문맥' : '철자',
    })
  }
}
