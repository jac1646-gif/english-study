import { useEffect, useMemo, useRef, useState } from 'react'
import type { ListenItem } from '../db/db'
import { gradeDictation, type DictationResult } from '../lib/dictation'
import { shuffle } from '../lib/questions'
import { speak, type Accent } from '../lib/speech'
import { listenTarget } from '../lib/problemFix'
import { ProblemCheck } from './ProblemCheck'

const ACCENT_LABEL: Record<Accent, string> = { US: '🇺🇸 미국 발음', UK: '🇬🇧 영국 발음' }

function Head({ tag, accent, index, total }: { tag: string; accent: Accent; index?: number; total?: number }) {
  return (
    <div className="q-head">
      <span className="tag">{tag}</span>
      <span className="muted">
        {ACCENT_LABEL[accent]}
        {index != null && total != null && ` · ${index + 1} / ${total}`}
      </span>
    </div>
  )
}

/** 문장 받아쓰기 한 문제 */
export function DictationCard({
  item,
  accent,
  onDone,
  index,
  total,
}: {
  item: ListenItem
  accent: Accent
  onDone: (ok: boolean, user: string, r: DictationResult) => void
  index?: number
  total?: number
}) {
  const [input, setInput] = useState('')
  const [hint, setHint] = useState(false)
  const [plays, setPlays] = useState(0)
  const [result, setResult] = useState<DictationResult | null>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)

  function play(rate = 0.9) {
    speak(item.text, rate, accent)
    setPlays((p) => p + 1)
  }

  useEffect(() => {
    setInput('')
    setHint(false)
    setPlays(0)
    setResult(null)
    const t = setTimeout(() => {
      speak(item.text, 0.9, accent)
      setPlays(1)
      inputRef.current?.focus()
    }, 300)
    return () => clearTimeout(t)
  }, [item, accent])

  useEffect(() => {
    if (result) nextRef.current?.focus()
  }, [result])

  function check() {
    if (result || !input.trim()) return
    setResult(gradeDictation(item.text, input))
  }

  const ok = result != null && result.matched === result.total && result.extra.length === 0

  return (
    <div className="card question window blue">
      <Head tag="문장 받아쓰기" accent={accent} index={index} total={total} />
      <p className="muted small">들리는 문장을 그대로 쓰세요. 대소문자와 문장부호는 채점하지 않아요.</p>
      <div className="listen-controls">
        <button className="btn big" onClick={() => play(0.9)}>
          🔊 다시 듣기
        </button>
        <button className="btn ghost" onClick={() => play(0.6)}>
          🐢 천천히
        </button>
        <button className="btn ghost" onClick={() => setHint(!hint)} disabled={!!result}>
          {hint ? '힌트 숨기기' : '한국어 힌트'}
        </button>
        <span className="muted small">들은 횟수 {plays}</span>
      </div>
      {hint && !result && <div className="hint-box">{item.ko}</div>}
      <textarea
        ref={inputRef}
        value={input}
        rows={3}
        disabled={!!result}
        placeholder="여기에 들은 문장을 쓰세요 (Enter = 채점, Shift+Enter = 줄바꿈)"
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault()
            check()
          }
        }}
      />
      {!result ? (
        <button className="btn" onClick={check} disabled={!input.trim()}>
          채점하기
        </button>
      ) : (
        <div className={`feedback ${ok ? 'ok' : 'no'}`}>
          <div className="dict-score">
            {ok ? '완벽해요! 🎉' : `${result.matched} / ${result.total} 단어`}
            <span className="muted"> · 정확도 {Math.round(result.accuracy * 100)}%</span>
          </div>
          <div className="dict-tokens">
            {result.tokens.map((t, i) => (
              <span key={i} className={t.status === 'ok' ? 'tok-ok' : 'tok-miss'}>
                {t.word}
              </span>
            ))}
          </div>
          {!ok && (
            <div className="muted small">
              <span className="tok-miss inline">빨간 단어</span>는 못 쓰거나 틀린 단어예요.
            </div>
          )}
          {result.extra.length > 0 && (
            <div className="small">
              정답에 없는 단어: <span className="bad-text">{result.extra.join(' ')}</span>
            </div>
          )}
          <div className="muted">{item.ko}</div>
          <div className="row">
            <button className="btn ghost" onClick={() => speak(item.text, 0.75, accent)}>
              🔊 문장 보며 다시 듣기
            </button>
            <button ref={nextRef} className="btn" onClick={() => onDone(ok, input, result)}>
              다음 →
            </button>
          </div>
          <ProblemCheck key={item.id} target={() => listenTarget(item)} user={input} correct={ok} />
        </div>
      )}
    </div>
  )
}

/** 응답 고르기 한 문제 (Listen and Choose a Response) */
export function ResponseCard({
  item,
  accent,
  onDone,
  index,
  total,
}: {
  item: ListenItem
  accent: Accent
  onDone: (ok: boolean, user: string) => void
  index?: number
  total?: number
}) {
  const choices = useMemo(() => shuffle([item.answer!, ...(item.distractors ?? [])]), [item])
  const [picked, setPicked] = useState<string | null>(null)
  /** 문제 확인에서 내 답도 맞다고 나옴 */
  const [credit, setCredit] = useState(false)
  const nextRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setPicked(null)
    setCredit(false)
    const t = setTimeout(() => speak(item.text, 0.9, accent), 300)
    return () => clearTimeout(t)
  }, [item, accent])

  useEffect(() => {
    if (picked) nextRef.current?.focus()
  }, [picked])

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (picked) return
      const n = Number(e.key)
      if (n >= 1 && n <= choices.length) setPicked(choices[n - 1])
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [picked, choices])

  const ok = picked === item.answer

  return (
    <div className="card question window orange">
      <Head tag="응답 고르기" accent={accent} index={index} total={total} />
      <p className="muted small">상대방의 말을 듣고 가장 자연스러운 대답을 고르세요. 말은 글로 보이지 않아요.</p>
      <div className="listen-controls">
        <button className="btn big" onClick={() => speak(item.text, 0.9, accent)}>
          🔊 다시 듣기
        </button>
        <button className="btn ghost" onClick={() => speak(item.text, 0.6, accent)}>
          🐢 천천히
        </button>
      </div>
      <div className="choices one-col">
        {choices.map((c, i) => (
          <button
            key={c}
            className={`choice ${picked ? (c === item.answer ? 'right' : c === picked ? 'wrong' : '') : ''}`}
            disabled={!!picked}
            onClick={() => setPicked(c)}
          >
            <span className="num">{i + 1}</span>
            {c}
          </button>
        ))}
      </div>
      {picked && (
        <div className={`feedback ${ok ? 'ok' : 'no'}`}>
          <b>{ok ? '정답이에요! 🎉' : '아쉬워요 😢'}</b>
          <div>
            들은 말: <b>{item.text}</b>
            <button className="icon-btn" onClick={() => speak(item.text, 0.8, accent)} title="다시 듣기">
              🔊
            </button>
          </div>
          <div className="muted">{item.ko}</div>
          {item.why && <div>💡 {item.why}</div>}
          <button ref={nextRef} className="btn" onClick={() => onDone(ok || credit, picked)}>
            다음 →
          </button>
          <ProblemCheck key={item.id} target={() => listenTarget(item)} user={picked} correct={ok} onCredit={() => setCredit(true)} />
        </div>
      )}
    </div>
  )
}
