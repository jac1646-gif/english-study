import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type TestType, type Word } from '../db/db'
import { go } from '../App'
import { generateExamples } from '../ai/tasks'
import { QuestionCard } from '../components/QuestionCard'
import { logSession } from '../lib/log'
import { canAsk, makeQuestion, shuffle, TEST_LABEL, type Question } from '../lib/questions'
import { getSettings } from '../lib/settings'
import { useStudyTimer } from '../lib/useStudyTimer'
import { applyWordResult, wordsIntroducedToday } from '../lib/words'

type SetKey = 'today' | 'learned' | 'weak' | 'selected'
type TypeKey = TestType | 'mix'

const SET_LABEL: Record<SetKey, string> = {
  today: '오늘 배운 단어',
  learned: '지금까지 배운 단어 (무작위)',
  weak: '자주 틀린 단어',
  selected: '단어장에서 고른 단어',
}

async function loadSet(set: SetKey, count: number, ids: number[]): Promise<Word[]> {
  if (set === 'today') return shuffle(await wordsIntroducedToday())
  if (set === 'selected')
    return shuffle((await db.words.bulkGet(ids)).filter(Boolean) as Word[])
  const learned = await db.words.where('status').anyOf('learning', 'known').toArray()
  if (set === 'weak') {
    return learned
      .filter((w) => w.wrong > 0)
      .sort((a, b) => b.wrong / (b.correct + b.wrong) - a.wrong / (a.correct + a.wrong))
      .slice(0, count)
  }
  return shuffle(learned).slice(0, count)
}

export function TestPage({ preset, ids = [] }: { preset?: string; ids?: number[] }) {
  const [set, setSet] = useState<SetKey>((preset as SetKey) || 'today')
  const [type, setType] = useState<TypeKey>('mix')
  const [count, setCount] = useState(20)
  const [qs, setQs] = useState<Question[] | null>(null)
  const [idx, setIdx] = useState(0)
  const [results, setResults] = useState<{ q: Question; correct: boolean; user: string }[]>([])
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [startedAt, setStartedAt] = useState(0)
  const done = qs != null && idx >= qs.length
  const timer = useStudyTimer(qs != null && !done)

  const counts = useLiveQuery(async () => ({
    today: (await wordsIntroducedToday()).length,
    learned: await db.words.where('status').anyOf('learning', 'known').count(),
    weak: (await db.words.where('status').anyOf('learning', 'known').toArray()).filter(
      (w) => w.wrong > 0,
    ).length,
    selected: ids.length,
  }))

  async function start() {
    setMsg(null)
    setBusy(true)
    try {
      let words = await loadSet(set, count, ids)
      if (words.length === 0) {
        setMsg('이 범위에는 아직 단어가 없어요. 먼저 새 단어를 배워 주세요.')
        return
      }
      const s = await getSettings()
      const wantsBlank = type === 'blank' || type === 'mix'
      const missing = words.filter((w) => !canAsk(w, 'blank'))
      if (wantsBlank && missing.length && s.geminiKey) {
        setMsg('빈칸 문제용 예문을 AI가 만드는 중…')
        try {
          await generateExamples(missing.slice(0, 25))
          words = (await db.words.bulkGet(words.map((w) => w.id!))).filter(Boolean) as Word[]
          setMsg(null)
        } catch (e) {
          setMsg(`${(e as Error).message} 빈칸 문제 없이 진행할게요.`)
        }
      }
      const pool = await db.words.toArray()
      const order: TestType[] = ['en2ko', 'synonym', 'ko2en', 'listen', 'blank']
      const built = words.map((w, i) => {
        let t: TestType = type === 'mix' ? order[i % order.length] : type
        if (!canAsk(w, t)) t = type === 'mix' ? (['en2ko', 'ko2en', 'listen'] as TestType[])[i % 3] : 'ko2en'
        return makeQuestion(w, t, pool)
      })
      if (type === 'synonym' && !words.some((w) => canAsk(w, 'synonym')))
        setMsg('동의어가 있는 단어가 없어서 한국어 → 영어 문제로 바꿨어요.')
      if (type === 'blank' && !words.some((w) => canAsk(w, 'blank')))
        setMsg('예문이 있는 단어가 없어서 한국어 → 영어 문제로 바꿨어요. (설정에서 API 키를 넣으면 빈칸 문제가 생겨요)')
      setQs(shuffle(built))
      setIdx(0)
      setResults([])
      setStartedAt(Date.now())
    } finally {
      setBusy(false)
    }
  }

  async function answer(correct: boolean, user: string) {
    const q = qs![idx]
    await applyWordResult(q.word, q.type, correct, user)
    const next = [...results, { q, correct, user }]
    setResults(next)
    if (idx + 1 >= qs!.length) await finish(next)
    setIdx(idx + 1)
  }

  /** 듣기 문제를 채점 없이 빼고 다음 문제로 */
  async function skip() {
    const rest = qs!.filter((_, i) => i !== idx)
    setQs(rest)
    if (idx >= rest.length && results.length) await finish(results)
  }

  async function finish(next: typeof results) {
    await logSession({
      activity: 'test',
      startedAt,
      durationSec: timer.current,
      correct: next.filter((r) => r.correct).length,
      total: next.length,
      summary: `${SET_LABEL[set]} · ${type === 'mix' ? '섞어서' : TEST_LABEL[type]}`,
    })
  }

  if (qs && !done)
    return (
      <div className="page">
        <header className="page-head">
          <h1>단어 테스트</h1>
          <button className="btn ghost" onClick={() => setQs(null)}>
            그만하기
          </button>
        </header>
        {msg && <div className="notice">{msg}</div>}
        <div className="bar thin">
          <div style={{ width: `${(idx / qs.length) * 100}%` }} />
        </div>
        <QuestionCard q={qs[idx]} onDone={answer} onSkip={skip} index={idx} total={qs.length} />
      </div>
    )

  if (qs && done) {
    const c = results.filter((r) => r.correct).length
    const wrong = results.filter((r) => !r.correct)
    return (
      <div className="page">
        <h1>테스트 결과</h1>
        <div className="card">
          <div className="score">
            {c} / {results.length} <span className="muted">({Math.round((c / results.length) * 100)}%)</span>
          </div>
          {wrong.length > 0 ? (
            <>
              <p>틀린 단어는 오답 노트에 넣었어요. 내일부터 1일, 3일, 7일, 14일 간격으로 다시 나와요.</p>
              <table className="table">
                <thead>
                  <tr>
                    <th>단어</th>
                    <th>뜻</th>
                    <th>유형</th>
                    <th>내 답</th>
                  </tr>
                </thead>
                <tbody>
                  {wrong.map((r, i) => (
                    <tr key={i}>
                      <td><b>{r.q.word.word}</b></td>
                      <td>{r.q.word.meaning}</td>
                      <td className="muted">{TEST_LABEL[r.q.type]}</td>
                      <td className="bad-text">{r.user || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          ) : (
            <p>전부 맞혔어요! 🎉</p>
          )}
          <div className="row">
            <button className="btn" onClick={() => go('home')}>
              루틴으로
            </button>
            <button className="btn ghost" onClick={() => setQs(null)}>
              다른 테스트
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <h1>단어 테스트</h1>
      {msg && <div className="notice">{msg}</div>}
      <div className="card form window blue">
        <label>범위</label>
        <div className="seg">
          {(Object.keys(SET_LABEL) as SetKey[]).filter((k) => k !== 'selected' || ids.length > 0).map((k) => (
            <button key={k} className={set === k ? 'on' : ''} onClick={() => setSet(k)}>
              {SET_LABEL[k]} <span className="muted">({counts?.[k] ?? 0})</span>
            </button>
          ))}
        </div>
        <label>문제 유형</label>
        <div className="seg">
          {(['mix', 'en2ko', 'synonym', 'ko2en', 'listen', 'blank'] as TypeKey[]).map((k) => (
            <button key={k} className={type === k ? 'on' : ''} onClick={() => setType(k)}>
              {k === 'mix' ? '섞어서 (추천)' : TEST_LABEL[k]}
            </button>
          ))}
        </div>
        {set !== 'today' && set !== 'selected' && (
          <>
            <label>문제 수</label>
            <div className="seg">
              {[10, 20, 30].map((n) => (
                <button key={n} className={count === n ? 'on' : ''} onClick={() => setCount(n)}>
                  {n}개
                </button>
              ))}
            </div>
          </>
        )}
        <button className="btn big" onClick={start} disabled={busy}>
          {busy ? '준비 중…' : '테스트 시작'}
        </button>
      </div>
    </div>
  )
}
