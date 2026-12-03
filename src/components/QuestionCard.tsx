import { useEffect, useRef, useState } from 'react'
import { sameAnswer, speak } from '../lib/speech'
import { TEST_LABEL, type Question } from '../lib/questions'

interface Props {
  q: Question
  onDone: (correct: boolean, userAnswer: string) => void
  index?: number
  total?: number
}

/** 단어 문제 한 개. 답을 확인한 뒤 "다음"을 누르면 onDone */
export function QuestionCard({ q, onDone, index, total }: Props) {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<null | { correct: boolean; user: string }>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setInput('')
    setResult(null)
    if (q.type === 'listen') setTimeout(() => speak(q.word.word, 0.8), 250)
    setTimeout(() => inputRef.current?.focus(), 50)
  }, [q])

  useEffect(() => {
    if (result) nextRef.current?.focus()
  }, [result])

  function check(user: string) {
    if (result) return
    const correct =
      q.choices ? user === q.answer : sameAnswer(user, q.answer)
    setResult({ correct, user })
  }

  return (
    <div className="card question window pink">
      <div className="q-head">
        <span className="tag">{TEST_LABEL[q.type]}</span>
        {index != null && total != null && (
          <span className="muted">
            {index + 1} / {total}
          </span>
        )}
      </div>

      {q.type === 'en2ko' && (
        <div className="q-prompt">
          <span className="big-word">{q.word.word}</span>
          <button className="icon-btn" onClick={() => speak(q.word.word)} title="발음 듣기">
            🔊
          </button>
        </div>
      )}
      {q.type === 'synonym' && (
        <div className="q-prompt column">
          <span className="muted small">이 단어와 뜻이 가장 비슷한 단어는? (토플 바꿔 말하기 연습)</span>
          <span className="big-word">
            {q.word.word}{' '}
            <button className="icon-btn" onClick={() => speak(q.word.word)} title="발음 듣기">
              🔊
            </button>
          </span>
        </div>
      )}
      {q.type === 'ko2en' && (
        <div className="q-prompt">
          <span className="big-ko">{q.word.meaning}</span>
          {q.word.pos && <span className="muted"> ({q.word.pos})</span>}
        </div>
      )}
      {q.type === 'listen' && (
        <div className="q-prompt">
          <button className="btn big" onClick={() => speak(q.word.word, 0.8)}>
            🔊 다시 듣기
          </button>
          <button className="btn ghost" onClick={() => speak(q.word.word, 0.55)}>
            🐢 천천히
          </button>
        </div>
      )}
      {q.type === 'blank' && (
        <div className="q-prompt column">
          <span className="sentence">{q.blankSentence}</span>
          {q.word.exampleKo && <span className="muted">{q.word.exampleKo}</span>}
          <span className="muted small">힌트: {q.word.meaning}</span>
        </div>
      )}

      {q.choices ? (
        <div className="choices">
          {q.choices!.map((c, i) => {
            let cls = 'choice'
            if (result) {
              if (c === q.answer) cls += ' right'
              else if (c === result.user) cls += ' wrong'
            }
            return (
              <button key={c} className={cls} onClick={() => check(c)} disabled={!!result}>
                <span className="num">{i + 1}</span> {c}
              </button>
            )
          })}
        </div>
      ) : (
        <form
          className="answer-row"
          onSubmit={(e) => {
            e.preventDefault()
            if (input.trim()) check(input)
          }}
        >
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="영어로 입력하고 Enter"
            disabled={!!result}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />
          {!result && (
            <button className="btn" type="submit">
              확인
            </button>
          )}
        </form>
      )}

      {q.choices && !result && (
        <ChoiceKeys n={q.choices!.length} onPick={(i) => check(q.choices![i])} />
      )}

      {result && (
        <div className={`feedback ${result.correct ? 'ok' : 'no'}`}>
          <div className="fb-title">{result.correct ? '정답이에요! 👍' : '아쉬워요. 오답 노트에 넣어둘게요.'}</div>
          {!result.correct && (
            <div>
              정답: <b>{q.choices ? q.answer : q.word.word}</b>
              {!q.choices && result.user && (
                <span className="muted"> · 내 답: {result.user}</span>
              )}
            </div>
          )}
          <div className="muted">
            {q.word.word} = {q.word.meaning}{' '}
            <button className="link" onClick={() => speak(q.word.word)}>
              🔊
            </button>
          </div>
          {q.word.synonyms && <div className="muted small">동의어: {q.word.synonyms}</div>}
          <button
            ref={nextRef}
            className="btn"
            onClick={() => onDone(result.correct, result.user)}
          >
            다음 →
          </button>
        </div>
      )}
    </div>
  )
}

/** 객관식은 숫자키 1~4로도 고를 수 있게 */
function ChoiceKeys({ n, onPick }: { n: number; onPick: (i: number) => void }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const k = Number(e.key)
      if (k >= 1 && k <= n) onPick(k - 1)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [n, onPick])
  return <div className="muted small">숫자키 1~{n}로도 고를 수 있어요.</div>
}
