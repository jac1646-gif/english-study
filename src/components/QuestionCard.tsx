import { useEffect, useRef, useState } from 'react'
import { sameAnswer, speak } from '../lib/speech'
import { wordTarget } from '../lib/problemFix'
import { ProblemCheck } from './ProblemCheck'
import { synonymsOf, TEST_LABEL, type Question } from '../lib/questions'

interface Props {
  q: Question
  onDone: (correct: boolean, userAnswer: string) => void
  /** 소리를 들을 수 없을 때 채점 없이 넘어가기 (듣기 문제) */
  onSkip?: () => void
  index?: number
  total?: number
}

/** 단어 문제 한 개. 답을 확인한 뒤 "다음"을 누르면 onDone */
export function QuestionCard({ q, onDone, onSkip, index, total }: Props) {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<null | { correct: boolean; user: string }>(null)
  /** 빈칸 문제에서 동의어를 적었을 때 알려 줄 단어 */
  const [synHint, setSynHint] = useState<string | null>(null)
  /** 듣고 쓰기: 먼저 적은 철자 (그다음 뜻을 고른다) */
  const [spelled, setSpelled] = useState<string | null>(null)
  const [spellOk, setSpellOk] = useState(true)
  const [meaningPick, setMeaningPick] = useState<string | null>(null)
  /** 문제 확인에서 내 답도 맞다고 나옴 */
  const [credit, setCredit] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setInput('')
    setResult(null)
    setSynHint(null)
    setSpelled(null)
    setSpellOk(true)
    setMeaningPick(null)
    setCredit(false)
    if (q.type === 'listen') setTimeout(() => speak(q.word.word, 0.8), 250)
    setTimeout(() => inputRef.current?.focus(), 50)
  }, [q])

  useEffect(() => {
    if (result) nextRef.current?.focus()
  }, [result])

  function check(user: string) {
    if (result) return
    if (q.meaningChoices && spelled == null) {
      // 듣고 쓰기 1단계: 철자만 받아 두고 뜻 고르기로 넘어간다 (정답은 아직 안 보여 줌)
      setSpelled(user.trim())
      return
    }
    const correct =
      q.choices ? user === q.answer : sameAnswer(user, q.answer)
    if (!correct && (q.type === 'blank' || q.type === 'ko2en')) {
      const syn = synonymsOf(q.word).find((s) => sameAnswer(user, s))
      if (syn) {
        // 동의어는 틀린 답으로 치지 않고, 다른 단어를 다시 적게 한다
        setSynHint(user.trim())
        setInput('')
        setTimeout(() => inputRef.current?.focus(), 30)
        return
      }
    }
    setResult({ correct, user })
  }

  /** 듣고 쓰기 2단계: 뜻을 고르면 철자와 뜻을 함께 채점 */
  function pickMeaning(m: string) {
    if (result || spelled == null) return
    const okSpell = sameAnswer(spelled, q.word.word)
    const okMeaning = m === q.word.meaning
    setSpellOk(okSpell)
    setMeaningPick(m)
    setResult({ correct: okSpell && okMeaning, user: `${spelled} / ${m}` })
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
          {onSkip && !result && (
            <button className="btn ghost" onClick={onSkip} title="채점하지 않고 넘어가요">
              🔇 소리를 못 들어요 · 넘어가기
            </button>
          )}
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
            disabled={!!result || spelled != null}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />
          {!result && spelled == null && (
            <button className="btn" type="submit">
              확인
            </button>
          )}
        </form>
      )}

      {q.meaningChoices && spelled != null && (
        <>
          <div className="muted small">{result ? '뜻' : '이제 이 단어의 뜻을 고르세요.'}</div>
          <div className="choices">
            {q.meaningChoices.map((c, i) => {
              let cls = 'choice'
              if (result) {
                if (c === q.word.meaning) cls += ' right'
                else if (c === meaningPick) cls += ' wrong'
              }
              return (
                <button key={c} className={cls} onClick={() => pickMeaning(c)} disabled={!!result}>
                  <span className="num">{i + 1}</span> {c}
                </button>
              )
            })}
          </div>
          {!result && <ChoiceKeys n={q.meaningChoices.length} onPick={(i) => pickMeaning(q.meaningChoices![i])} />}
        </>
      )}

      {synHint && !result && (
        <div className="feedback syn-hint">
          <div className="fb-title">&quot;{synHint}&quot;는 뜻이 비슷한 동의어예요! 🙂</div>
          <div>{q.type === 'blank' ? '이 문장에 들어갈 ' : ''}<b>다른 동의어</b>를 적어 보세요. (틀린 걸로 치지 않아요)</div>
        </div>
      )}

      {q.choices && !result && (
        <ChoiceKeys n={q.choices!.length} onPick={(i) => check(q.choices![i])} />
      )}

      {result && (
        <div className={`feedback ${result.correct ? 'ok' : 'no'}`}>
          <div className="fb-title">{result.correct ? '정답이에요! 👍' : '아쉬워요. 오답 노트에 넣어둘게요.'}</div>
          {!result.correct && q.meaningChoices && (
            <div>
              철자 {spellOk ? '✅' : '❌'} · 뜻 {meaningPick === q.word.meaning ? '✅' : '❌'}
              {!spellOk && (
                <span className="muted">
                  {' '}
                  · 내가 쓴 철자: {spelled}
                </span>
              )}
            </div>
          )}
          {!result.correct && !q.meaningChoices && (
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
            onClick={() => onDone(result.correct || credit, result.user)}
          >
            다음 →
          </button>
          <ProblemCheck
            key={`${q.word.id}-${q.type}`}
            target={() => wordTarget(q)}
            user={result.user}
            correct={result.correct}
            onCredit={() => setCredit(true)}
          />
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
