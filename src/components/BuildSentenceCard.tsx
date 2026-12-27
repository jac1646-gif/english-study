import { useEffect, useMemo, useRef, useState } from 'react'
import type { SentenceItem } from '../db/db'
import { shuffle } from '../lib/questions'
import { sameAnswer, speak } from '../lib/speech'
import { sameWords, sentenceParts, swappedOk } from '../lib/writing'
import { judgeSentence } from '../ai/tasks'
import { getSettings } from '../lib/settings'
import { sentenceTarget } from '../lib/problemFix'
import { ProblemCheck } from './ProblemCheck'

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
  /** 정답과 순서는 다르지만 맞게 친 경우의 설명 */
  const [alt, setAlt] = useState<string | null>(null)
  /** 틀렸을 때 AI가 알려 준 이유 */
  const [why, setWhy] = useState<string | null>(null)
  const [judging, setJudging] = useState(false)
  /** 문제 확인에서 내 답도 맞다고 나옴 */
  const [credit, setCredit] = useState(false)
  const nextRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setPlaced([])
    setResult(null)
    setAlt(null)
    setWhy(null)
    setCredit(false)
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
  async function check() {
    if (placed.length === 0 || judging) return
    let ok = sameAnswer(user, item.answer)
    if (!ok && swappedOk(user, item.answer)) {
      ok = true
      setAlt('정답과 순서만 다르고 뜻이 같은 문장이에요.')
    }
    // 같은 단어를 다 썼는데 순서만 다르면 AI에게 맞는 문장인지 물어본다
    if (!ok && sameWords(user, item.answer) && (await getSettings()).geminiKey) {
      setJudging(true)
      try {
        const j = await judgeSentence(item.context, item.answer, user)
        if (j.ok) {
          ok = true
          setAlt(j.why || '정답과 순서는 다르지만 맞는 문장이에요.')
        } else setWhy(j.why)
      } catch {
        // AI 확인이 안 되면 원래대로 채점
      } finally {
        setJudging(false)
      }
    }
    setResult(ok)
    if (ok) speak(user, 0.9)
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
          <button className="btn" onClick={check} disabled={placed.length === 0 || judging}>
            {judging ? 'AI가 확인하는 중…' : '확인하기'}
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
          {!result && why && <div className="small">🤖 {why}</div>}
          {result && alt && (
            <div>
              내 문장: <b>{user}</b>
              <div className="small">👍 {alt}</div>
            </div>
          )}
          <div>
            {result && alt ? '모범 정답' : '정답'}: <b>{item.answer}</b>
            <button className="icon-btn" onClick={() => speak(item.answer)} title="듣기">
              🔊
            </button>
          </div>
          <div className="muted">{item.ko}</div>
          {item.extra && <div className="muted small">필요 없는 단어: {item.extra}</div>}
          <button ref={nextRef} className="btn" onClick={() => onDone(result || credit, user)}>
            다음 →
          </button>
          <ProblemCheck key={item.id} target={() => sentenceTarget(item)} user={user} correct={result} onCredit={() => setCredit(true)} />
        </div>
      )}
    </div>
  )
}
