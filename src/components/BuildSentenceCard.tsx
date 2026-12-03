import { useEffect, useMemo, useRef, useState } from 'react'
import type { SentenceItem } from '../db/db'
import { shuffle } from '../lib/questions'
import { sameAnswer, speak } from '../lib/speech'
import { sentenceParts } from '../lib/writing'

/** 문장 만들기 한 문제: 단어 카드를 눌러 순서대로 놓는다 */
export function BuildSentenceCard({
  item,
  onDone,
  index,
  total,
}: {
  item: SentenceItem
  onDone: (ok: boolean, user: string) => void
  index?: number
  total?: number
}) {
  const { words, end } = useMemo(() => sentenceParts(item.answer), [item])
  const chips = useMemo(
    () => shuffle([...words, ...(item.extra ? [item.extra] : [])].map((w, i) => ({ w, i }))),
    [item, words],
  )
  const [placed, setPlaced] = useState<number[]>([])
  const [result, setResult] = useState<null | boolean>(null)
  const nextRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setPlaced([])
    setResult(null)
  }, [item])

  useEffect(() => {
    if (result != null) nextRef.current?.focus()
  }, [result])

  const chipWord = (i: number) => chips.find((c) => c.i === i)?.w ?? ''
  const user = placed.map(chipWord).join(' ') + end

  function put(i: number) {
    if (result != null || placed.includes(i)) return
    setPlaced([...placed, i])
  }
  function take(i: number) {
    if (result != null) return
    setPlaced(placed.filter((x) => x !== i))
  }
  function check() {
    if (placed.length === 0) return
    const ok = sameAnswer(user, item.answer)
    setResult(ok)
    if (ok) speak(item.answer, 0.9)
  }

  return (
    <div className="card question window green">
      <div className="q-head">
        <span className="tag">문장 만들기</span>
        {index != null && total != null && (
          <span className="muted">
            {index + 1} / {total}
          </span>
        )}
      </div>
      <p className="muted small">
        상대방의 말에 알맞은 대답이 되도록 단어 카드를 순서대로 누르세요. 필요 없는 단어가 하나 섞여 있어요.
      </p>
      <div className="bubble">
        <span className="bubble-who">🗣️</span>
        <span>{item.context}</span>
        <button className="icon-btn" onClick={() => speak(item.context)} title="듣기">
          🔊
        </button>
      </div>
      <div className={`build-line ${result == null ? '' : result ? 'ok' : 'no'}`}>
        <span className="bubble-who">🙋</span>
        {placed.length === 0 && <span className="muted small">아래 카드를 눌러 문장을 만드세요</span>}
        {placed.map((i) => (
          <button key={i} className="word-chip placed" onClick={() => take(i)} disabled={result != null}>
            {chipWord(i)}
          </button>
        ))}
        {placed.length > 0 && <span className="build-end">{end}</span>}
      </div>
      <div className="chip-pool">
        {chips.map((c) => (
          <button
            key={c.i}
            className={`word-chip ${placed.includes(c.i) ? 'used' : ''}`}
            onClick={() => put(c.i)}
            disabled={result != null || placed.includes(c.i)}
          >
            {c.w}
          </button>
        ))}
      </div>
      {result == null ? (
        <div className="row">
          <button className="btn" onClick={check} disabled={placed.length === 0}>
            확인하기
          </button>
          <button className="btn ghost" onClick={() => setPlaced([])} disabled={placed.length === 0}>
            다시 놓기
          </button>
        </div>
      ) : (
        <div className={`feedback ${result ? 'ok' : 'no'}`}>
          <b>{result ? '정답이에요! 🎉' : '아쉬워요 😢'}</b>
          {!result && (
            <div>
              내 문장: <span className="bad-text">{user}</span>
            </div>
          )}
          <div>
            정답: <b>{item.answer}</b>
            <button className="icon-btn" onClick={() => speak(item.answer)} title="듣기">
              🔊
            </button>
          </div>
          <div className="muted">{item.ko}</div>
          {item.extra && <div className="muted small">필요 없는 단어: {item.extra}</div>}
          <button ref={nextRef} className="btn" onClick={() => onDone(result, user)}>
            다음 →
          </button>
        </div>
      )}
    </div>
  )
}
