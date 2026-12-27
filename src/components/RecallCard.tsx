import { useEffect, useMemo, useRef, useState } from 'react'
import { type ListenItem, type Mistake } from '../db/db'
import { stepsFor } from '../lib/recallSteps'
import { gradeDictation, type DictationResult } from '../lib/dictation'
import { gradeWriting, type WritingGrade } from '../lib/gradeWriting'
import { shuffle } from '../lib/questions'
import { sameAnswer, speak } from '../lib/speech'
import { MODEL_CATEGORY } from '../lib/srs'
import { sttSupported } from '../lib/stt'
import { AttemptView, CheckingNote, useSpeakCheck, type Attempt } from './SpeakCheck'
import { sentenceParts, swappedOk } from '../lib/writing'
import { WritingGradeNote } from './WritingGradeNote'
import { REPEAT_PASS } from './RepeatCard'
import { mistakeTarget } from '../lib/problemFix'
import { ProblemCheck } from './ProblemCheck'

type Step = { en: string; ko: string }
type Mode = 'order' | 'speak' | 'type'

const MODE_LABEL: Record<Mode, string> = {
  order: '🧩 카드 순서 맞추기',
  speak: '🎤 영어로 말하기',
  type: '⌨️ 영어로 쓰기',
}
const MAX_TRIES = 3

/** 문장 나누기 (AI 번역이 없을 때) */
function splitSentences(text: string): string[] {
  return (text.match(/[^.!?]+[.!?]*/g) ?? [text]).map((s) => s.trim()).filter(Boolean)
}

/** 첫 글자 힌트: I w___ t_ s_____. */
function firstLetters(en: string): string {
  return en
    .split(/\s+/)
    .map((w) => w.replace(/^([^A-Za-z0-9]*[A-Za-z0-9])([A-Za-z0-9'’]*)/, (_, a: string, b: string) => a + '_'.repeat(b.length)))
    .join(' ')
}

/**
 * 스피킹(따라 말하기·회화·모범 답변) 오답 복습.
 * 한국어 해석을 보고 영어 문장을 다시 만들어 본다: 카드 순서 맞추기 → 말하기 → 쓰기를 번갈아 낸다.
 */
export function RecallCard({
  m,
  li,
  index,
  total,
  onDone,
}: {
  m: Mistake
  li?: ListenItem
  index?: number
  total?: number
  onDone: (ok: boolean, user: string) => void
}) {
  const [steps, setSteps] = useState<Step[] | null>(null)
  const [si, setSi] = useState(0)
  const [results, setResults] = useState<{ ok: boolean; user: string }[]>([])
  /** 문제 확인에서 내 답도 맞다고 나옴 */
  const [credit, setCredit] = useState(false)
  const [modeOverride, setModeOverride] = useState<Mode | null>(null)
  const model = m.category === MODEL_CATEGORY
  const writing = m.kind === 'writing'
  const stt = sttSupported()

  useEffect(() => {
    let alive = true
    ;(async () => {
      let s: Step[] | null = await stepsFor(m, li)
      if (!s) {
        s = splitSentences(m.answer).map((en) => ({ en, ko: '' }))
      }
      if (alive) setSteps(s)
    })()
    return () => {
      alive = false
    }
  }, [m, li])

  if (!steps)
    return (
      <div className="card question window pink">
        <p className="muted">문제를 준비하는 중… (한국어 해석을 만들고 있어요)</p>
      </div>
    )

  const step = steps[si]
  // 담은 방식 그대로: 라이팅으로 담은 건 쓰기, 스피킹(회화·모범 답변 말하기)은 말하기
  let mode: Mode = writing || !stt ? 'type' : 'speak'
  if (modeOverride) mode = modeOverride
  const answered = results.length > si
  const last = si + 1 >= steps.length
  const wrong = results.filter((r) => !r.ok).length
  const allowWrong = Math.floor(steps.length / 3)
  const finalOk = wrong <= allowWrong

  function report(ok: boolean, user: string) {
    if (answered) return
    setResults([...results, { ok, user }])
    if (ok) speak(step.en, 0.9)
  }
  function next() {
    if (last) {
      onDone(finalOk || credit, results.map((r) => r.user).join(' / '))
      return
    }
    setModeOverride(null)
    setSi(si + 1)
  }

  const kindTag = m.kind === 'repeat' ? (model ? '모범 답변' : '따라 말하기') : m.kind === 'conversation' ? '회화' : '모범 답변'

  return (
    <div className="card question window pink">
      <div className="q-head">
        <span className="tag">
          {kindTag} · {MODE_LABEL[mode]}
        </span>
        <span className="muted">
          {steps.length > 1 && `문장 ${si + 1}/${steps.length}`}
          {index != null && total != null && ` · ${index + 1} / ${total}`}
        </span>
      </div>

      {model && (
        <div className="bubble">
          <span className="bubble-who">🗣️</span>
          <span>{m.prompt}</span>
          <button className="icon-btn" onClick={() => speak(m.prompt)} title="듣기">
            🔊
          </button>
        </div>
      )}

      {step.ko ? (
        <div className="recall-ko">
          <span className="muted small">이 뜻을 영어로</span>
          <div>{step.ko}</div>
        </div>
      ) : (
        <p className="muted small">
          설정에 Gemini 키를 넣으면 한국어 해석이 나와요. 지금은 첫 글자 힌트를 보고 풀어요.
        </p>
      )}

      <Hints key={`h${si}`} m={m} en={step.en} model={model} open={!step.ko} />

      {mode === 'order' && <OrderStep key={`o${si}`} en={step.en} locked={answered} onResult={report} />}
      {mode === 'type' && <TypeStep key={`t${si}`} en={step.en} ko={step.ko} locked={answered} onResult={report} />}
      {mode === 'speak' && (
        <SpeakStep key={`s${si}`} en={step.en} locked={answered} onResult={report} onSwitch={() => setModeOverride('type')} />
      )}

      {answered && (
        <div className={`feedback ${results[si].ok ? 'ok' : 'no'}`}>
          <b>{results[si].ok ? '정답이에요! 🎉' : '아쉬워요 😢'}</b>
          <div>
            정답: <b>{step.en}</b>
            <button className="icon-btn" onClick={() => speak(step.en)} title="듣기">
              🔊
            </button>
          </div>
          {step.ko && <div className="muted">{step.ko}</div>}
          {last && m.note && m.kind !== 'repeat' && <div className="muted small note-text">{m.note}</div>}
          {last && steps.length > 1 && (
            <div className="small">
              {steps.length}문장 중 {steps.length - wrong}개 맞음 →{' '}
              <b>{finalOk ? '이번 복습 통과!' : '내일 다시 나와요'}</b>
            </div>
          )}
          <button className="btn" onClick={next} autoFocus>
            {last ? '다음 →' : '다음 문장 →'}
          </button>
          {last && (
            <ProblemCheck
              target={() => mistakeTarget(m)}
              user={results.map((r) => r.user).join(' ')}
              correct={finalOk}
              onCredit={() => setCredit(true)}
            />
          )}
        </div>
      )}
    </div>
  )
}

/** 힌트: 첫 글자, (회화) 처음에 내가 한 말 */
function Hints({ m, en, model, open }: { m: Mistake; en: string; model: boolean; open?: boolean }) {
  const [first, setFirst] = useState(!!open)
  const [mine, setMine] = useState(false)
  const said = m.kind === 'conversation' && !model ? m.prompt : null
  return (
    <>
      <div className="row hint-row">
        <button className="btn ghost small-btn" onClick={() => setFirst(!first)}>
          💡 첫 글자 힌트
        </button>
        {said && (
          <button className="btn ghost small-btn" onClick={() => setMine(!mine)}>
            🙊 그때 내가 한 말
          </button>
        )}
      </div>
      {first && <div className="hint-box mono">{firstLetters(en)}</div>}
      {mine && said && (
        <div className="hint-box">
          <span className="bad-text">{said}</span>
          <div className="muted small">틀린 부분이 있는 문장이에요. 바르게 고쳐서 답해 보세요.</div>
        </div>
      )}
    </>
  )
}

function OrderStep({ en, locked, onResult }: { en: string; locked: boolean; onResult: (ok: boolean, user: string) => void }) {
  const { words, end } = useMemo(() => sentenceParts(en), [en])
  const chips = useMemo(() => shuffle(words.map((w, i) => ({ w, i }))), [words])
  const [placed, setPlaced] = useState<number[]>([])
  const word = (i: number) => chips.find((c) => c.i === i)?.w ?? ''
  const user = placed.map(word).join(' ') + end
  const full = placed.length === words.length

  function check() {
    onResult(sameAnswer(user, en) || swappedOk(user, en), user)
  }

  return (
    <>
      <p className="muted small">카드를 눌러 순서대로 놓으세요. 놓은 카드를 누르면 다시 빠져요.</p>
      <div className="build-line">
        <span className="bubble-who">🙋</span>
        {placed.length === 0 && <span className="muted small">아래 카드를 눌러 문장을 만드세요</span>}
        {placed.map((i) => (
          <button key={i} className="word-chip placed" onClick={() => setPlaced(placed.filter((x) => x !== i))} disabled={locked}>
            {word(i)}
          </button>
        ))}
        {placed.length > 0 && <span className="build-end">{end}</span>}
      </div>
      <div className="chip-pool">
        {chips.map((c) => (
          <button
            key={c.i}
            className={`word-chip ${placed.includes(c.i) ? 'used' : ''}`}
            onClick={() => setPlaced([...placed, c.i])}
            disabled={locked || placed.includes(c.i)}
          >
            {c.w}
          </button>
        ))}
      </div>
      {!locked && (
        <div className="row">
          <button className="btn" onClick={check} disabled={!full}>
            확인하기
          </button>
          <button className="btn ghost" onClick={() => setPlaced([])} disabled={placed.length === 0}>
            다시 놓기
          </button>
        </div>
      )}
    </>
  )
}

function Diff({ r }: { r: DictationResult }) {
  return (
    <div className="dict-tokens">
      {r.tokens.map((t, i) => (
        <span key={i} className={t.status === 'ok' ? 'tok-ok' : 'tok-miss'}>
          {t.word}
        </span>
      ))}
    </div>
  )
}

function TypeStep({ en, ko, locked, onResult }: { en: string; ko: string; locked: boolean; onResult: (ok: boolean, user: string) => void }) {
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  /** 정답과 다르게 썼을 때의 채점 결과 */
  const [grade, setGrade] = useState<WritingGrade | null>(null)
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => ref.current?.focus(), [])

  async function check() {
    if (!input.trim() || busy) return
    const r = gradeDictation(en, input)
    if (sameAnswer(input, en) || (r.accuracy >= 0.85 && r.extra.length <= 1)) return onResult(true, input)
    // 표현이 다르면 뜻이 같은 맞는 문장인지 AI가 채점한다
    setBusy(true)
    const g = await gradeWriting({ answer: en, ko, user: input })
    setBusy(false)
    setGrade(g)
    if (!g.textOnly) onResult(g.ok, input)
  }

  return (
    <>
      <p className="muted small">영어 문장을 써 보세요. 대소문자·마침표는 신경 쓰지 않아도 돼요.</p>
      <input
        ref={ref}
        value={input}
        disabled={locked || busy || !!grade}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && !grade && check()}
        placeholder="영어로 써 보세요"
      />
      {!locked && !grade && (
        <div className="row">
          <button className="btn" onClick={check} disabled={busy || !input.trim()}>
            {busy ? '채점하는 중…' : '확인하기'}
          </button>
        </div>
      )}
      {grade && (
        <div className={`feedback ${grade.ok ? 'ok' : 'no'}`}>
          {!grade.ok && (
            <>
              <div className="small">
                정답과 비교했어요. <span className="tok-miss inline">빨간 단어</span>가 빠졌거나 달라요.
              </div>
              <Diff r={gradeDictation(en, input)} />
            </>
          )}
          {!(locked && grade.textOnly) && <WritingGradeNote g={grade} onRetry={check} onCredit={() => onResult(true, input)} />}
          {!locked && (
            <button className="btn" onClick={() => onResult(false, input)} disabled={busy}>
              정답 보기 →
            </button>
          )}
        </div>
      )}
    </>
  )
}

function SpeakStep({
  en,
  locked,
  onResult,
  onSwitch,
}: {
  en: string
  locked: boolean
  onResult: (ok: boolean, user: string) => void
  onSwitch: () => void
}) {
  const [tries, setTries] = useState(0)
  const best = useRef<Attempt | null>(null)
  const sc = useSpeakCheck(en, REPEAT_PASS, (a) => {
    if (!best.current || (a.ok && !best.current.ok) || a.r.accuracy > best.current.r.accuracy) best.current = a
    const n = tries + 1
    setTries(n)
    if (a.ok) onResult(true, a.said)
    else if (n >= MAX_TRIES) onResult(false, best.current.said)
  })

  return (
    <>
      <p className="muted small">
        영어로 소리 내어 말하고, 다 말하면 버튼을 누르세요. 단어 {Math.round(REPEAT_PASS * 100)}% 이상 맞으면 통과, 기회는 {MAX_TRIES}번이에요.
      </p>
      {!locked && !sc.checking && (
        <div className="mic-row">
          {sc.recording ? (
            <button className="mic-btn on" onClick={sc.stop}>
              <span className="mic-dot" /> 다 말했어요
            </button>
          ) : (
            <button className="mic-btn" onClick={sc.start} disabled={sc.preparing}>
              🎤 {sc.preparing ? '마이크 준비 중…' : tries === 0 ? '말하기' : '다시 말하기'}
            </button>
          )}
          <span className="muted small">남은 기회 {MAX_TRIES - tries}번</span>
          {!sc.recording && (
            <button className="btn ghost small-btn" onClick={onSwitch}>
              마이크가 안 돼요 → 쓰기로 풀기
            </button>
          )}
        </div>
      )}
      {sc.recording && <div className="live-text">{sc.live || '듣는 중… 다 말하면 버튼을 누르세요'}</div>}
      {sc.progress && <CheckingNote progress={sc.progress} onSkip={sc.skip} />}
      {sc.err && <div className="bad-text small">{sc.err}</div>}
      {sc.last && !sc.recording && !sc.checking && <AttemptView a={sc.last} pass={REPEAT_PASS} showDiff={locked} />}
    </>
  )
}
