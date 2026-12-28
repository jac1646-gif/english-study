import { useMemo, useState, type ReactNode } from 'react'
import { parseWords, type ListeningSet, type MC, type ReadingSet } from '../data/mockTests'
import { quizTarget } from '../lib/problemFix'
import { questionsOf } from '../lib/quiz'
import { ProblemCheck } from './ProblemCheck'

/** 모의고사와 리딩·긴 듣기 연습이 함께 쓰는 문제 조각들 */

const LETTERS = ['A', 'B', 'C', 'D']

export function Choices({ q, value, onPick, num }: { q: MC; value: number | undefined; onPick: (i: number) => void; num?: number }) {
  return (
    <div className="mock-q">
      <div className="mock-q-text">
        {num != null && <span className="mock-num">{num}.</span>} {q.q}
      </div>
      <div className="choices one-col">
        {q.options.map((o, i) => (
          <button key={i} className={`choice ${value === i ? 'picked' : ''}`} onClick={() => onPick(i)}>
            <span className="num">{LETTERS[i]}</span>
            {o}
          </button>
        ))}
      </div>
    </div>
  )
}

/** 채점된 질문 하나 + 문제 오류 확인 버튼. 고치면 고친 내용으로 바로 다시 보여 준다 */
export function CheckedQ({
  set,
  qi,
  picked,
  num,
  onCredit,
  onChange,
}: {
  set: Exclude<ReadingSet, { kind: 'words' }> | ListeningSet
  qi: number
  picked: number | undefined
  num: number
  onCredit?: () => void
  /** 지문까지 고쳤을 때 지문도 새로 그리도록 */
  onChange?: () => void
}) {
  const q = questionsOf(set)[qi]
  // 채점은 풀었을 때의 정답 기준. 나중에 정답을 고쳐도 맞힌 문제가 틀린 문제로 바뀌지 않는다
  const [ok, setOk] = useState(picked === q.answer)
  const [mine] = useState(picked == null ? undefined : q.options[picked])
  const [, redraw] = useState(0)
  return (
    <ReviewQ q={q} ok={ok} mine={mine} picked={picked} num={num}>
      <ProblemCheck
        target={() => quizTarget(set, qi)}
        user={mine}
        correct={ok}
        onCredit={() => {
          setOk(true)
          onCredit?.()
        }}
        onChange={() => {
          redraw((n) => n + 1)
          onChange?.()
        }}
      />
    </ReviewQ>
  )
}

function ReviewQ({ q, ok, picked, mine, num, children }: { q: MC; ok: boolean; picked: number | undefined; mine?: string; num: number; children?: ReactNode }) {
  return (
    <li className={`mock-rq ${ok ? 'ok' : 'no'}`}>
      <div>
        <b>
          {ok ? '⭕' : '❌'} {num}. {q.q}
        </b>
      </div>
      <div className="small">
        정답 <b>({LETTERS[q.answer]}) {q.options[q.answer]}</b>
        {!ok && (
          <>
            {' '}
            · 내 답{' '}
            <span className="bad-text">{picked == null ? '안 고름' : `(${LETTERS[picked]}) ${mine}`}</span>
          </>
        )}
      </div>
      <div className="muted small">{q.why}</div>
      {children}
    </li>
  )
}

export function DailyText({ set }: { set: Extract<ReadingSet, { kind: 'daily' }> }) {
  return (
    <div className={`mock-doc ${set.format}`}>
      {set.title && <div className="mock-doc-title">{set.title}</div>}
      {set.meta && (
        <table className="mock-meta">
          <tbody>
            {set.meta.map((m) => (
              <tr key={m.k}>
                <th>{m.k}:</th>
                <td>{m.v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div className="mock-doc-body">{set.body}</div>
    </div>
  )
}

export function WordsBlock({
  text,
  prefix,
  ans,
  set,
  review,
  only,
}: {
  text: string
  prefix: string
  ans: Record<string, string | number>
  set?: (k: string, v: string) => void
  review?: boolean
  /** 이 빈칸만 문제로 내고 나머지는 채워서 보여 준다 */
  only?: number
}) {
  const pieces = useMemo(() => parseWords(text), [text])
  return (
    <p className="mock-words">
      {pieces.map((p, i) => {
        if (p.kind === 'text') return <span key={i}>{p.text}</span>
        if (only != null && p.n !== only) return <span key={i}>{p.shown + p.missing}</span>
        const k = `${prefix}b${p.n}`
        const v = String(ans[k] ?? '')
        const ok = v.trim().toLowerCase() === p.missing.toLowerCase()
        return (
          <span key={i} className="mock-blank">
            {p.shown}
            {review ? (
              <span className={ok ? 'good-text' : 'bad-text'} title={ok ? '' : `내 답: ${v || '(빈칸)'}`}>
                {ok ? p.missing : <u>{p.missing}</u>}
              </span>
            ) : (
              <input
                value={v}
                maxLength={p.missing.length}
                style={{ width: `${p.missing.length * 0.72 + 0.9}em` }}
                placeholder={'_'.repeat(p.missing.length)}
                onChange={(e) => set?.(k, e.target.value.replace(/\s/g, ''))}
                aria-label={`빈칸 ${p.n + 1}`}
                autoComplete="off"
                spellCheck={false}
              />
            )}
          </span>
        )
      })}
    </p>
  )
}

export function setLines(s: ListeningSet) {
  return s.kind === 'response' ? [{ s: s.speaker, t: s.line }] : s.lines
}
