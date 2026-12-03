import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type ListenItem, type Mistake, type MistakeKind, type SentenceItem } from '../db/db'
import { BuildSentenceCard } from '../components/BuildSentenceCard'
import { RepeatCard } from '../components/RepeatCard'
import { DictationCard, ResponseCard } from '../components/ListeningCards'
import { go } from '../App'
import { QuestionCard } from '../components/QuestionCard'
import { formatKoDate, today } from '../lib/date'
import { logSession, markReviewDone } from '../lib/log'
import { canAsk, makeQuestion, TEST_LABEL, type Question } from '../lib/questions'
import { sameAnswer } from '../lib/speech'
import { dueMistakes, GRADUATE_STREAK, reviewResult } from '../lib/srs'
import { useStudyTimer } from '../lib/useStudyTimer'

const KIND_LABEL: Record<MistakeKind, string> = {
  word: '단어',
  dictation: '받아쓰기',
  response: '응답 고르기',
  sentence: '문장 만들기',
  repeat: '따라 말하기',
  conversation: '회화',
  writing: '작문',
}

type Item = { m: Mistake; q?: Question; li?: ListenItem; si?: SentenceItem }

export function ReviewPage({ mode }: { mode: 'review' | 'notebook' }) {
  return mode === 'review' ? <ReviewSession /> : <Notebook />
}

function ReviewSession() {
  const [items, setItems] = useState<Item[] | null>(null)
  const [idx, setIdx] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [graduated, setGraduated] = useState(0)
  const [startedAt] = useState(Date.now())
  const done = items != null && idx >= items.length
  const timer = useStudyTimer(items != null && items.length > 0 && !done)

  useEffect(() => {
    ;(async () => {
      const due = await dueMistakes()
      const pool = await db.words.toArray()
      const out: Item[] = []
      for (const m of due) {
        if (m.kind === 'word') {
          const w = pool.find((x) => x.id === m.refId)
          if (!w) continue
          const t = m.testType && canAsk(w, m.testType) ? m.testType : 'ko2en'
          out.push({ m, q: makeQuestion(w, t, pool) })
        } else if ((m.kind === 'dictation' || m.kind === 'response' || m.kind === 'repeat') && m.refId != null) {
          const li = await db.listening.get(m.refId)
          out.push(li ? { m, li } : { m })
        } else if (m.kind === 'sentence' && m.refId != null) {
          const si = await db.sentences.get(m.refId)
          out.push(si ? { m, si } : { m })
        } else {
          out.push({ m })
        }
      }
      setItems(out)
    })()
  }, [])

  async function onAnswer(ok: boolean, user: string) {
    const it = items![idx]
    const r = await reviewResult(it.m, ok, user)
    if (it.q) {
      // 단어 통계만 갱신 (오답 노트는 reviewResult가 이미 처리)
      const w = await db.words.get(it.q.word.id!)
      if (w?.id != null)
        await db.words.update(w.id, {
          correct: w.correct + (ok ? 1 : 0),
          wrong: w.wrong + (ok ? 0 : 1),
        })
    }
    const c = correct + (ok ? 1 : 0)
    setCorrect(c)
    if (r.graduated) setGraduated(graduated + 1)
    if (idx + 1 >= items!.length) {
      await markReviewDone()
      await logSession({
        activity: 'review',
        startedAt,
        durationSec: timer.current,
        correct: c,
        total: items!.length,
        summary: `오답 복습 ${items!.length}개`,
      })
    }
    setIdx(idx + 1)
  }

  if (!items) return null
  if (items.length === 0)
    return (
      <div className="page">
        <h1>오늘의 복습</h1>
        <div className="card">
          <p>오늘 복습할 오답이 없어요. 👍</p>
          <p className="muted">
            테스트에서 틀린 단어는 다음 날부터 여기에 나와요. 새 단어 학습으로 넘어가요.
          </p>
          <button className="btn" onClick={() => go('learn')}>
            새 단어 학습 →
          </button>
        </div>
      </div>
    )

  if (done)
    return (
      <div className="page">
        <h1>오늘의 복습 완료! ✅</h1>
        <div className="card">
          <div className="score">
            {correct} / {items.length}
          </div>
          <p>
            오늘 출석이 인정됐어요.
            {graduated > 0 && ` ${graduated}개는 ${GRADUATE_STREAK}번 연속으로 맞혀서 졸업했어요! 🎓`}
          </p>
          <p className="muted">틀린 것은 내일 다시 나와요.</p>
          <button className="btn big" onClick={() => go('home')}>
            다음 루틴으로 →
          </button>
        </div>
      </div>
    )

  const it = items[idx]
  return (
    <div className="page">
      <header className="page-head">
        <h1>오늘의 복습</h1>
        <span className="muted">
          연속 정답 {it.m.streak}/{GRADUATE_STREAK} · 틀린 횟수 {it.m.wrongCount}
        </span>
      </header>
      <div className="bar thin">
        <div style={{ width: `${(idx / items.length) * 100}%` }} />
      </div>
      {it.q ? (
        <QuestionCard q={it.q} onDone={onAnswer} index={idx} total={items.length} />
      ) : it.li && it.m.kind === 'dictation' ? (
        <DictationCard key={it.m.id} item={it.li} accent="US" index={idx} total={items.length} onDone={(ok, u) => onAnswer(ok, u)} />
      ) : it.li && it.m.kind === 'repeat' ? (
        <RepeatCard key={it.m.id} item={it.li} index={idx} total={items.length} onDone={(ok, u) => onAnswer(ok, u)} />
      ) : it.si ? (
        <BuildSentenceCard key={it.m.id} item={it.si} index={idx} total={items.length} onDone={onAnswer} />
      ) : it.li && it.m.kind === 'response' ? (
        <ResponseCard key={it.m.id} item={it.li} accent="US" index={idx} total={items.length} onDone={onAnswer} />
      ) : (
        <RewriteCard key={it.m.id} m={it.m} onDone={onAnswer} />
      )}
    </div>
  )
}

/** 회화·작문·받아쓰기 오답: 내가 쓴 틀린 문장을 보고 고쳐 쓰기 */
function RewriteCard({ m, onDone }: { m: Mistake; onDone: (ok: boolean, u: string) => void }) {
  const [input, setInput] = useState('')
  const [shown, setShown] = useState(false)
  const auto = shown && sameAnswer(input, m.answer)
  return (
    <div className="card question window pink">
      <span className="tag">{KIND_LABEL[m.kind]} · 고쳐 쓰기</span>
      <div className="sentence bad-text">{m.prompt}</div>
      <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={3} placeholder="바르게 고쳐 써 보세요" />
      {!shown ? (
        <button className="btn" onClick={() => setShown(true)}>
          정답 보기
        </button>
      ) : (
        <div className="feedback">
          <div>
            고친 문장: <b>{m.answer}</b>
          </div>
          {m.note && <div className="muted note-text">{m.note}</div>}
          <div className="row">
            <button className="btn" onClick={() => onDone(true, input)}>
              {auto ? '정확히 맞았어요' : '맞았어요'}
            </button>
            <button className="btn ghost" onClick={() => onDone(false, input)}>
              틀렸어요
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function Notebook() {
  const [filter, setFilter] = useState<'active' | 'graduated'>('active')
  const all = useLiveQuery(() => db.mistakes.orderBy('createdAt').reverse().toArray())
  if (!all) return null
  const list = all.filter((m) => (filter === 'active' ? !m.graduated : m.graduated))
  const t = today()

  const byCat = new Map<string, number>()
  for (const m of all) {
    const k = `${KIND_LABEL[m.kind]} · ${m.category ?? '기타'}`
    byCat.set(k, (byCat.get(k) ?? 0) + m.wrongCount)
  }
  const cats = [...byCat.entries()].sort((a, b) => b[1] - a[1])

  return (
    <div className="page">
      <header className="page-head">
        <h1>오답 노트</h1>
        <button className="btn" onClick={() => go('review')}>
          오늘의 복습 하기
        </button>
      </header>
      <p className="muted">
        단어·리스닝·문장 만들기·작문·회화에서 틀린 것이 모두 여기 모여요. 1일 → 3일 → 7일 → 14일
        간격으로 다시 나오고, {GRADUATE_STREAK}번 연속으로 맞히면 졸업해요.
      </p>

      {cats.length > 0 && (
        <div className="card">
          <h2>자주 틀리는 유형</h2>
          <div className="chips">
            {cats.map(([k, n]) => (
              <span key={k} className="chip">
                {k} <b>{n}회</b>
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="seg">
        <button className={filter === 'active' ? 'on' : ''} onClick={() => setFilter('active')}>
          복습 중 ({all.filter((m) => !m.graduated).length})
        </button>
        <button className={filter === 'graduated' ? 'on' : ''} onClick={() => setFilter('graduated')}>
          졸업 ({all.filter((m) => m.graduated).length})
        </button>
      </div>

      <div className="card">
        {list.length === 0 ? (
          <p className="muted">아직 없어요.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>종류</th>
                <th>문제</th>
                <th>정답</th>
                <th>마지막 내 답</th>
                <th>틀린 횟수</th>
                <th>다음 복습</th>
              </tr>
            </thead>
            <tbody>
              {list.map((m) => (
                <tr key={m.id}>
                  <td className="muted">
                    {KIND_LABEL[m.kind]}
                    {m.testType && <div className="small">{TEST_LABEL[m.testType]}</div>}
                  </td>
                  <td><b>{m.prompt}</b></td>
                  <td>
                    {m.answer}
                    {m.note && m.kind !== 'word' && <div className="muted small note-text">{m.note}</div>}
                  </td>
                  <td className="bad-text">{m.userAnswer || '-'}</td>
                  <td>{m.wrongCount}</td>
                  <td className="muted">
                    {m.graduated ? '🎓 졸업' : m.dueDate <= t ? '오늘' : formatKoDate(m.dueDate)}
                    {!m.graduated && <div className="small">연속 {m.streak}/{GRADUATE_STREAK}</div>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
