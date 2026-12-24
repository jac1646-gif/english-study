import { useMemo } from 'react'
import { parseWords, type ListeningSet, type MC, type ReadingSet } from '../data/mockTests'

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

export function ReviewQ({ q, picked, num }: { q: MC; picked: number | undefined; num: number }) {
  const ok = picked === q.answer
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
            <span className="bad-text">{picked == null ? '안 고름' : `(${LETTERS[picked]}) ${q.options[picked]}`}</span>
          </>
        )}
      </div>
      <div className="muted small">{q.why}</div>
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
}: {
  text: string
  prefix: string
  ans: Record<string, string | number>
  set?: (k: string, v: string) => void
  review?: boolean
}) {
  const pieces = useMemo(() => parseWords(text), [text])
  return (
    <p className="mock-words">
      {pieces.map((p, i) => {
        if (p.kind === 'text') return <span key={i}>{p.text}</span>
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
