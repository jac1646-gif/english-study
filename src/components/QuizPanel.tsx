import { useEffect, useRef, useState } from 'react'
import { CheckedQ, Choices, DailyText, WordsBlock, setLines } from './QuizParts'
import { ProblemCheck } from './ProblemCheck'
import { quizTarget } from '../lib/problemFix'
import { blanksOf, isListening, questionsOf, sameLetters, WORDS_PASS, type QuizPart, type QuizSet } from '../lib/quiz'
import { speak, speakSeq } from '../lib/speech'

export interface QuizResult {
  /** 질문마다 고른 답 (단어 완성이면 비어 있음) */
  picked: (number | undefined)[]
  /** 단어 완성: 빈칸마다 적은 글자 */
  typed: string[]
  correct: number
  total: number
  /** 채점할 때 맞은 질문 번호 */
  right: number[]
  /** 복습 통과 여부 (질문은 모두 정답, 단어 완성은 10개 중 8개 이상) */
  ok: boolean
}

/** 지문(또는 대본) 하나 풀기: 답 고르기 → 채점 → 한국어 해설·요지·어휘 */
export function QuizPanel({
  item,
  only,
  head,
  onDone,
}: {
  item: QuizSet
  /** 복습: 이 질문이나 빈칸만 */
  only?: QuizPart
  head?: string
  onDone: (r: QuizResult) => void
}) {
  const set = item.set
  const all = questionsOf(set)
  const shown = all.map((_, i) => i).filter((i) => typeof only !== 'number' || i === only)
  const allBlanks = set.kind === 'words' ? blanksOf(set.text) : []
  const oneBlank = typeof only === 'string' && only !== 'w' ? Number(only.slice(1)) : undefined
  const blanks = allBlanks.filter((b) => oneBlank == null || b.n === oneBlank)
  const typedOf = (b: { n: number }) => String(ans[`b${b.n}`] ?? '')
  const [ans, setAns] = useState<Record<string, string | number>>({})
  const [result, setResult] = useState<QuizResult | null>(null)
  /** 문제 확인에서 내 답도 맞다고 나온 질문 (단어 완성 문단은 -1) */
  const [credit, setCredit] = useState<Set<number>>(new Set())
  const [, redraw] = useState(0)
  const [heard, setHeard] = useState(!isListening(set))
  const top = useRef<HTMLDivElement>(null)

  const answered = set.kind === 'words' ? blanks.some((b) => ans[`b${b.n}`]) : shown.every((i) => ans[`q${i}`] != null)

  function check() {
    const picked = all.map((_, i) => ans[`q${i}`] as number | undefined)
    const typed = allBlanks.map(typedOf)
    const right = shown.filter((i) => picked[i] === all[i].answer)
    const correct = set.kind === 'words' ? blanks.filter((b) => sameLetters(typed[b.n], b.missing)).length : right.length
    const total = set.kind === 'words' ? blanks.length : shown.length
    setResult({ picked, typed, right, correct, total, ok: set.kind === 'words' ? correct >= total * WORDS_PASS : correct === total })
    top.current?.scrollIntoView({ block: 'start' })
  }

  /** 문제를 고치면서 정답이 바뀌어도, 맞힌 문제와 인정된 답은 그대로 맞은 것으로 넘긴다 */
  function finish(r: QuizResult) {
    if (set.kind === 'words') return onDone(credit.has(-1) ? { ...r, ok: true } : r)
    const now = questionsOf(set)
    const right = (i: number) => r.right.includes(i) || credit.has(i)
    // 틀린 문제의 정답이 고친 뒤 내가 고른 번호로 바뀌었으면 그것도 맞은 것
    const picked = r.picked.map((p, i) => (right(i) ? now[i].answer : p))
    const correct = shown.filter((i) => picked[i] === now[i].answer).length
    onDone({ ...r, picked, correct, ok: correct === r.total })
  }

  const wrongBlanks = result ? blanks.filter((b) => !sameLetters(result.typed[b.n], b.missing)) : []

  return (
    <div ref={top} className={`card window ${isListening(set) ? 'orange' : 'blue'} mock-set quiz-panel`}>
      <div className="q-head">
        <span className="tag">{item.name}</span>
        {head && <span className="muted">{head}</span>}
      </div>

      {result && (
        <div className={`feedback quiz-score ${result.ok ? 'ok' : 'no'}`}>
          <b>
            {result.correct} / {result.total} {result.correct === result.total ? '전부 맞혔어요! 🎉' : result.ok ? '잘했어요! 👍' : '아쉬워요. 해설을 보고 가요.'}
          </b>
          {item.ko && <div>📌 {item.ko}</div>}
        </div>
      )}

      {set.kind === 'words' && (
        <>
          {!result && (
            <p className="muted small">
              {oneBlank != null
                ? '전에 틀린 단어예요. 빈칸에 나머지 글자를 채워 단어를 완성하세요.'
                : '빈칸에 나머지 글자를 채워 단어를 완성하세요. 첫 문장과 마지막 문장은 온전하니 먼저 읽고 주제를 잡아요.'}
            </p>
          )}
          <WordsBlock text={set.text} prefix="" ans={ans} set={(k, v) => setAns((a) => ({ ...a, [k]: v }))} review={!!result} only={oneBlank} />
          {wrongBlanks.length > 0 && (
            <div className="chips">
              {wrongBlanks.map((b) => (
                <span key={b.n} className="chip">
                  {oneBlank == null && `${b.n + 1}번 `}<span className="bad-text">{b.shown}{typedOf(b) || '___'}</span> → <b>{b.shown + b.missing}</b>
                </span>
              ))}
            </div>
          )}
          {result && (
            <ProblemCheck
              target={() => quizTarget(set, 0)}
              user={blanks.map((b) => b.shown + (typedOf(b) || '___')).join(', ')}
              correct={result.ok}
              onCredit={() => setCredit((c) => new Set(c).add(-1))}
              onChange={() => redraw((n) => n + 1)}
            />
          )}
        </>
      )}

      {(set.kind === 'daily' || set.kind === 'academic') && (
        <div className="mock-split">
          <div className="mock-left">
            {set.kind === 'daily' ? (
              <DailyText set={set} />
            ) : (
              <>
                <h3 className="center">{set.title}</h3>
                <div className="mock-passage">{set.body}</div>
              </>
            )}
          </div>
          <div className="mock-right">
            <Questions item={item} shown={shown} ans={ans} setAns={setAns} result={result} onCredit={(i) => setCredit((c) => new Set(c).add(i))} onChange={() => redraw((n) => n + 1)} />
          </div>
        </div>
      )}

      {isListening(set) && (
        <>
          <Player set={set} onHeard={() => setHeard(true)} />
          {result ? (
            <details className="quiz-script" open>
              <summary>대본 보기</summary>
              <div className="mock-script">
                {setLines(set).map((l, i) => (
                  <p key={i}>
                    <b>{l.s}:</b> {l.t}
                  </p>
                ))}
              </div>
            </details>
          ) : null}
          {heard ? (
            <Questions item={item} shown={shown} ans={ans} setAns={setAns} result={result} onCredit={(i) => setCredit((c) => new Set(c).add(i))} onChange={() => redraw((n) => n + 1)} />
          ) : (
            <p className="muted">다 들으면 문제가 나와요. 들으면서 누가, 무엇을, 왜를 짧게 메모해 보세요.</p>
          )}
        </>
      )}

      {result && item.vocab && item.vocab.length > 0 && (
        <div className="quiz-vocab">
          <b className="small">이 글의 표현</b>
          <div className="chips">
            {item.vocab.map((v) => (
              <button key={v.en} className="chip pick" onClick={() => speak(v.en, 0.9)} title="듣기">
                🔊 <b>{v.en}</b> {v.ko}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="row">
        {result ? (
          <button className="btn big" onClick={() => finish(result)}>
            다음 →
          </button>
        ) : (
          <button className="btn big" onClick={check} disabled={!answered}>
            채점하기
          </button>
        )}
      </div>
    </div>
  )
}

function Questions({
  item,
  shown,
  ans,
  setAns,
  result,
  onCredit,
  onChange,
}: {
  item: QuizSet
  shown: number[]
  ans: Record<string, string | number>
  setAns: (f: (a: Record<string, string | number>) => Record<string, string | number>) => void
  result: QuizResult | null
  onCredit: (qi: number) => void
  onChange: () => void
}) {
  const qs = questionsOf(item.set)
  if (result && item.set.kind !== 'words') {
    const set = item.set
    return (
      <ol className="mock-review">
        {shown.map((i, k) => (
          <CheckedQ key={i} set={set} qi={i} picked={result.picked[i]} num={k + 1} onCredit={() => onCredit(i)} onChange={onChange} />
        ))}
      </ol>
    )
  }
  return (
    <>
      {shown.map((i, k) => (
        <Choices
          key={i}
          q={qs[i]}
          num={shown.length > 1 ? k + 1 : undefined}
          value={ans[`q${i}`] as number | undefined}
          onPick={(v) => setAns((a) => ({ ...a, [`q${i}`]: v }))}
        />
      ))}
    </>
  )
}

function Player({ set, onHeard }: { set: Extract<QuizSet['set'], { kind: 'response' | 'conversation' | 'announcement' | 'talk' }>; onHeard: () => void }) {
  const [playing, setPlaying] = useState(false)
  const cancel = useRef<() => void>(() => {})
  const heardRef = useRef(onHeard)
  heardRef.current = onHeard

  function play(rate: number) {
    cancel.current()
    setPlaying(true)
    let on = true
    const seq = speakSeq(setLines(set).map((l) => ({ speaker: l.s, text: l.t })), rate)
    cancel.current = () => {
      on = false
      seq.cancel()
    }
    seq.done.then(() => {
      if (!on) return
      setPlaying(false)
      heardRef.current()
    })
  }

  function stop() {
    cancel.current()
    setPlaying(false)
    heardRef.current()
  }

  useEffect(() => {
    const t = setTimeout(() => play(0.95), 400)
    return () => {
      clearTimeout(t)
      cancel.current()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [set])

  return (
    <>
      <h3>{set.kind === 'response' ? 'Choose the best response.' : set.intro}</h3>
      <div className="listen-controls">
        {playing ? (
          <>
            <span className="mock-playing">🔊 듣는 중…</span>
            <button className="btn ghost" onClick={stop}>
              그만 듣고 문제 보기
            </button>
          </>
        ) : (
          <>
            <button className="btn" onClick={() => play(0.95)}>
              🔊 다시 듣기
            </button>
            <button className="btn ghost" onClick={() => play(0.7)}>
              🐢 천천히
            </button>
          </>
        )}
      </div>
    </>
  )
}
