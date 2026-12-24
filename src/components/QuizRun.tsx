import { useEffect, useState } from 'react'
import { go } from '../App'
import type { Activity } from '../db/db'
import { logSession } from '../lib/log'
import { recordQuizMistake, recordWordsMistake, type QuizPayload, type QuizSet } from '../lib/quiz'
import { useStudyTimer } from '../lib/useStudyTimer'
import { QuizPanel, type QuizResult } from './QuizPanel'

/** 지문 몇 개를 이어서 풀고 기록·오답 노트까지 남긴다 (리딩, 긴 듣기 공용) */
export function QuizRun({
  title,
  activity,
  items,
  onAgain,
  onExit,
}: {
  title: string
  activity: Extract<Activity, 'reading' | 'talk'>
  items: QuizSet[]
  onAgain: () => void
  onExit: () => void
}) {
  const [idx, setIdx] = useState(0)
  const [sum, setSum] = useState({ correct: 0, total: 0 })
  const [startedAt] = useState(Date.now())
  const done = idx >= items.length
  const timer = useStudyTimer(!done)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [idx])

  async function next(r: QuizResult) {
    const it = items[idx]
    if (it.set.kind === 'words') {
      if (!r.ok) await recordWordsMistake(it, r.typed)
    } else {
      const qs = it.set.kind === 'response' ? [{ answer: it.set.answer }] : it.set.questions
      for (const [i, q] of qs.entries()) if (r.picked[i] !== q.answer) await recordQuizMistake(it, i, r.picked[i])
    }
    const s = { correct: sum.correct + r.correct, total: sum.total + r.total }
    setSum(s)
    // 중간에 그만둬도 푼 지문은 남도록 지문마다 기록한다
    await logSession({
      activity,
      startedAt: idx === 0 ? startedAt : Date.now() - timer.current * 1000,
      durationSec: timer.current,
      correct: r.correct,
      total: r.total,
      summary: it.name,
      payload: { sets: [it.id] } satisfies QuizPayload,
    })
    timer.current = 0
    setIdx(idx + 1)
  }

  if (done)
    return (
      <div className="page">
        <h1>{title} 완료! 🎉</h1>
        <div className="card window green">
          <div className="score">
            {sum.correct} / {sum.total}
          </div>
          <p className="muted">
            {sum.correct < sum.total ? '틀린 문제는 오답 노트에 들어갔고 내일 복습에 지문과 함께 다시 나와요.' : '전부 맞혔어요! 👏'}
            {items.some((x) => x.set.kind === 'words') && ' 단어 완성은 한 문단에서 8개 이상 맞히면 오답 노트에 담지 않아요.'}
          </p>
          <div className="row">
            <button className="btn big" onClick={onAgain}>
              새 문제 더 풀기 →
            </button>
            <button className="btn ghost" onClick={onExit}>
              처음으로
            </button>
            <button className="btn ghost" onClick={() => go('home')}>
              오늘의 루틴
            </button>
          </div>
        </div>
      </div>
    )

  return (
    <div className="page">
      <header className="page-head">
        <h1>{title}</h1>
        <button className="btn ghost" onClick={onExit}>
          그만하기
        </button>
      </header>
      <div className="bar thin">
        <div style={{ width: `${(idx / items.length) * 100}%` }} />
      </div>
      <QuizPanel key={items[idx].id} item={items[idx]} head={`${idx + 1} / ${items.length}`} onDone={next} />
    </div>
  )
}
