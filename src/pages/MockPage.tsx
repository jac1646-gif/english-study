import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import {
  MOCK_TESTS,
  MOCK_TIME,
  listeningCount,
  parseWords,
  readingCount,
  type BuildItem,
  type ListeningSet,
  type MC,
  type MockTest,
  type ReadingSet,
} from '../data/mockTests'
import { sameWords, swappedOk } from '../lib/writing'
import { correctWriting, gradeInterview, judgeSentence, type InterviewFeedback, type WritingFeedback } from '../ai/tasks'
import { gradeDictation } from '../lib/dictation'
import { logSession } from '../lib/log'
import { getSettings } from '../lib/settings'
import { getVolume, speakSeq } from '../lib/speech'
import { recordMistake } from '../lib/srs'
import { listen, sttSupported } from '../lib/stt'
import { shuffle } from '../lib/questions'
import { useStudyTimer } from '../lib/useStudyTimer'
import { FeedbackView } from './WritingPage'
import { AnswerRecorder, InterviewFeedbackBody } from './SpeakingPage'

type Section = 'reading' | 'listening' | 'writing' | 'speaking'

const SECTION_KO: Record<Section, string> = {
  reading: '📖 읽기',
  listening: '🎧 듣기',
  writing: '✍️ 쓰기',
  speaking: '🗣️ 말하기',
}
const SECTION_MIN: Record<Section, number> = { reading: 30, listening: 28, writing: 23, speaking: 10 }

interface SectionResult {
  section: Section
  /** 한 줄 요약 (예: 읽기 31/40) */
  score: string
  review: ReactNode
}

interface MockPayload {
  testId: string
  section: Section
  score: string
}

const LETTERS = ['A', 'B', 'C', 'D']

/* ───────────────────────── 시작 화면 ───────────────────────── */

export function MockPage() {
  const [run, setRun] = useState<{ test: MockTest; sections: Section[] } | null>(null)
  const history = useLiveQuery(() => db.sessions.where('activity').equals('mock').reverse().sortBy('startedAt'))

  if (run) return <Runner test={run.test} sections={run.sections} onExit={() => setRun(null)} />

  return (
    <div className="page mock">
      <h1>실전 모의고사</h1>
      <p className="muted">
        2026년 새 토플과 같은 순서·문제 수·시간 제한으로 풀어요. ETS 공식 모의고사의 형식과 난이도를 그대로
        따라 새로 만든 문제예요. 끝나면 점수와 한국어 해설이 나와요.
      </p>
      {getVolume().muted && <div className="notice">🔇 소리가 꺼져 있어요. 듣기·말하기는 소리를 켜고 풀어 주세요.</div>}
      {!sttSupported() && (
        <div className="notice">말하기 섹션은 음성 인식이 되는 크롬이나 엣지에서 풀 수 있어요.</div>
      )}
      <div className="mock-tests">
        {MOCK_TESTS.map((t) => {
          const mine = (history ?? []).filter((s) => (s.payload as MockPayload | undefined)?.testId === t.id)
          const last = (sec: Section) => mine.find((s) => (s.payload as MockPayload).section === sec)
          return (
            <section key={t.id} className="card window blue mock-card">
              <h2>{t.title}</h2>
              <p className="muted small">
                읽기 {t.reading.modules.map(readingCount).join('+')}문제 · 듣기{' '}
                {t.listening.modules.map(listeningCount).join('+')}문제 · 쓰기 12 · 말하기 11
              </p>
              <button
                className="btn big"
                onClick={() => setRun({ test: t, sections: ['reading', 'listening', 'writing', 'speaking'] })}
              >
                전체 응시 (약 1시간 30분)
              </button>
              <div className="mock-sections">
                {(Object.keys(SECTION_KO) as Section[]).map((sec) => {
                  const l = last(sec)
                  return (
                    <button key={sec} className="mock-sec" onClick={() => setRun({ test: t, sections: [sec] })}>
                      <b>{SECTION_KO[sec]}</b>
                      <span className="muted small">약 {SECTION_MIN[sec]}분</span>
                      <span className="small">{l ? `최근 ${(l.payload as MockPayload).score}` : '아직 안 풂'}</span>
                    </button>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}

/* ───────────────────────── 진행 ───────────────────────── */

function Runner({ test, sections, onExit }: { test: MockTest; sections: Section[]; onExit: () => void }) {
  const [i, setI] = useState(0)
  const [results, setResults] = useState<SectionResult[]>([])
  const [between, setBetween] = useState(false)
  const started = useRef(Date.now())
  const timer = useStudyTimer()

  async function finish(r: SectionResult, correct?: number, total?: number) {
    setResults((x) => [...x, r])
    await logSession({
      activity: 'mock',
      startedAt: started.current,
      durationSec: timer.current,
      correct,
      total,
      summary: `${test.title} ${SECTION_KO[r.section]} ${r.score}`,
      payload: { testId: test.id, section: r.section, score: r.score } satisfies MockPayload,
    })
    timer.current = 0
    started.current = Date.now()
    setBetween(true)
  }

  function quit() {
    if (confirm('모의고사를 그만둘까요? 지금 풀던 섹션은 저장되지 않아요.')) {
      if ('speechSynthesis' in window) speechSynthesis.cancel()
      onExit()
    }
  }

  const done = results.length === sections.length
  const sec = sections[i]
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [between, i])

  if (between || done) {
    const last = results[results.length - 1]
    return (
      <div className="page mock">
        <div className="row spread">
          <h1>{test.title}</h1>
          <button className="btn ghost" onClick={onExit}>
            목록으로
          </button>
        </div>
        {done && results.length > 1 && (
          <section className="card window yellow">
            <h2>전체 결과</h2>
            <ul className="mock-summary">
              {results.map((r) => (
                <li key={r.section}>
                  <b>{SECTION_KO[r.section]}</b> {r.score}
                </li>
              ))}
            </ul>
          </section>
        )}
        <section className="card window">
          <div className="row spread">
            <h2>
              {SECTION_KO[last.section]} 결과 · {last.score}
            </h2>
            {!done && (
              <button
                className="btn big"
                onClick={() => {
                  setBetween(false)
                  setI(i + 1)
                }}
              >
                다음: {SECTION_KO[sections[i + 1]]} →
              </button>
            )}
          </div>
          {last.review}
        </section>
        {done && results.length > 1 &&
          results.slice(0, -1).map((r) => (
            <details key={r.section} className="card window mock-past">
              <summary>
                {SECTION_KO[r.section]} 해설 다시 보기 · {r.score}
              </summary>
              {r.review}
            </details>
          ))}
      </div>
    )
  }

  return (
    <div className="page mock running">
      <div className="mock-top">
        <b>
          {test.title} · {SECTION_KO[sec]}
        </b>
        <span className="muted small">
          {sections.length > 1 ? `섹션 ${i + 1} / ${sections.length}` : ''}
        </span>
        <button className="btn ghost small-btn" onClick={quit}>
          그만두기
        </button>
      </div>
      {sec === 'reading' && <ReadingSection test={test} onDone={finish} />}
      {sec === 'listening' && <ListeningSection test={test} onDone={finish} />}
      {sec === 'writing' && <WritingSection test={test} onDone={finish} />}
      {sec === 'speaking' && <SpeakingSection test={test} onDone={finish} />}
    </div>
  )
}

/* ───────────────────────── 공통 ───────────────────────── */

/** 남은 시간. key가 바뀌면 다시 시작, 0이 되면 onEnd 한 번 */
function useCountdown(sec: number, key: string, active: boolean, onEnd: () => void): number {
  const [left, setLeft] = useState(sec)
  const end = useRef(Date.now() + sec * 1000)
  const endRef = useRef(onEnd)
  endRef.current = onEnd
  useEffect(() => {
    end.current = Date.now() + sec * 1000
    setLeft(sec)
  }, [key, sec])
  useEffect(() => {
    if (!active) return
    let fired = false
    const t = setInterval(() => {
      const l = Math.max(0, Math.ceil((end.current - Date.now()) / 1000))
      setLeft(l)
      if (l <= 0 && !fired) {
        fired = true
        endRef.current()
      }
    }, 250)
    return () => clearInterval(t)
  }, [key, active])
  return left
}

function Clock({ left, label }: { left: number; label?: string }) {
  const m = Math.floor(left / 60)
  const s = left % 60
  return (
    <span className={`mock-clock ${left <= 60 ? 'low' : ''}`}>
      ⏱ {label ? `${label} ` : ''}
      {m}:{String(s).padStart(2, '0')}
    </span>
  )
}

function Choices({ q, value, onPick, num }: { q: MC; value: number | undefined; onPick: (i: number) => void; num?: number }) {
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

function ReviewQ({ q, picked, num }: { q: MC; picked: number | undefined; num: number }) {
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

function ModuleIntro({ title, lines, onStart }: { title: string; lines: string[]; onStart: () => void }) {
  return (
    <section className="card window green">
      <h2>{title}</h2>
      <ul>
        {lines.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
      <button className="btn big" onClick={onStart}>
        시작
      </button>
    </section>
  )
}

/* ───────────────────────── 읽기 ───────────────────────── */

function DailyText({ set }: { set: Extract<ReadingSet, { kind: 'daily' }> }) {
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

function WordsBlock({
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

function ReadingSection({ test, onDone }: { test: MockTest; onDone: (r: SectionResult, c: number, t: number) => void }) {
  const mods = test.reading.modules
  const [mod, setMod] = useState(0)
  const [phase, setPhase] = useState<'intro' | 'run'>('intro')
  const [idx, setIdx] = useState(0)
  const [ans, setAns] = useState<Record<string, string | number>>({})
  const set = (k: string, v: string | number) => setAns((a) => ({ ...a, [k]: v }))
  const left = useCountdown(MOCK_TIME.readingModule, `r${mod}`, phase === 'run', () => submitModule(true))
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [mod, idx, phase])

  function submitModule(timeUp = false) {
    if (!timeUp && !confirm(`모듈 ${mod + 1}을 제출할까요? 제출하면 이 모듈로 돌아올 수 없어요.`)) return
    if (mod + 1 < mods.length) {
      setMod(mod + 1)
      setIdx(0)
      setPhase('intro')
    } else finish()
  }

  function finish() {
    let c = 0
    let t = 0
    const review: ReactNode[] = []
    mods.forEach((m, mi) => {
      let num = 0
      review.push(<h3 key={`h${mi}`}>모듈 {mi + 1}</h3>)
      m.forEach((s, si) => {
        const prefix = `r${mi}-${si}-`
        if (s.kind === 'words') {
          const blanks = parseWords(s.text).filter((p) => p.kind === 'blank')
          const got = blanks.filter(
            (p) => p.kind === 'blank' && String(ans[`${prefix}b${p.n}`] ?? '').trim().toLowerCase() === p.missing.toLowerCase(),
          ).length
          c += got
          t += blanks.length
          num += blanks.length
          review.push(
            <div key={prefix} className="mock-rset">
              <div className="tag">빈칸 단어 완성 · {got} / {blanks.length}</div>
              <WordsBlock text={s.text} prefix={prefix} ans={ans} review />
              <p className="muted small">밑줄 친 빨간 글자가 틀리거나 비운 곳이에요. 글자에 마우스를 올리면 내 답이 보여요.</p>
            </div>,
          )
        } else {
          const qs = s.questions.map((q, qi) => {
            const picked = ans[`${prefix}q${qi}`] as number | undefined
            if (picked === q.answer) c++
            t++
            num++
            return <ReviewQ key={qi} q={q} picked={picked} num={num} />
          })
          review.push(
            <div key={prefix} className="mock-rset">
              <details>
                <summary>{s.kind === 'daily' ? s.label : `학술 지문: ${s.title}`} (지문 보기)</summary>
                {s.kind === 'daily' ? <DailyText set={s} /> : <div className="mock-passage">{s.body}</div>}
              </details>
              <ol className="mock-review">{qs}</ol>
            </div>,
          )
        }
      })
    })
    onDone({ section: 'reading', score: `${c} / ${t}`, review: <div>{review}</div> }, c, t)
  }

  const m = mods[mod]
  if (phase === 'intro')
    return (
      <ModuleIntro
        title={`읽기 모듈 ${mod + 1} / ${mods.length}`}
        lines={[
          `${readingCount(m)}문제, 제한 시간 ${MOCK_TIME.readingModule / 60}분`,
          '빈칸 단어 완성 → 일상 글 → 학술 지문 순서예요.',
          '모듈 안에서는 이전·다음으로 오갈 수 있지만, 제출하면 돌아올 수 없어요.',
        ]}
        onStart={() => setPhase('run')}
      />
    )

  const s = m[idx]
  const prefix = `r${mod}-${idx}-`
  // 문제 번호 (모듈 안에서 이어지게)
  let start = 1
  for (let k = 0; k < idx; k++) start += readingCount([m[k]])

  return (
    <>
      <div className="mock-bar">
        <span>
          읽기 모듈 {mod + 1} · 세트 {idx + 1} / {m.length}
        </span>
        <Clock left={left} />
      </div>
      <section className="card window mock-set">
        {s.kind === 'words' ? (
          <>
            <h3>
              빈칸에 알맞은 글자를 채워 단어를 완성하세요. (문제 {start}–{start + readingCount([s]) - 1})
            </h3>
            <WordsBlock text={s.text} prefix={prefix} ans={ans} set={set} />
          </>
        ) : (
          <div className="mock-split">
            <div className="mock-left">
              {s.kind === 'daily' ? (
                <>
                  <h3>{s.label}</h3>
                  <DailyText set={s} />
                </>
              ) : (
                <>
                  <h3 className="center">{s.title}</h3>
                  <div className="mock-passage">{s.body}</div>
                </>
              )}
            </div>
            <div className="mock-right">
              {s.questions.map((q, qi) => (
                <Choices
                  key={qi}
                  q={q}
                  num={start + qi}
                  value={ans[`${prefix}q${qi}`] as number | undefined}
                  onPick={(v) => set(`${prefix}q${qi}`, v)}
                />
              ))}
            </div>
          </div>
        )}
      </section>
      <div className="row spread">
        <button className="btn ghost" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>
          ← 이전
        </button>
        {idx + 1 < m.length ? (
          <button className="btn" onClick={() => setIdx(idx + 1)}>
            다음 →
          </button>
        ) : (
          <button className="btn" onClick={() => submitModule()}>
            모듈 {mod + 1} 제출
          </button>
        )}
      </div>
    </>
  )
}

/* ───────────────────────── 듣기 ───────────────────────── */

function setLines(s: ListeningSet) {
  return s.kind === 'response' ? [{ s: s.speaker, t: s.line }] : s.lines
}

function ListeningSection({ test, onDone }: { test: MockTest; onDone: (r: SectionResult, c: number, t: number) => void }) {
  const mods = test.listening.modules
  const [mod, setMod] = useState(0)
  const [phase, setPhase] = useState<'intro' | 'run'>('intro')
  const [idx, setIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [plays, setPlays] = useState(0)
  const [practice, setPractice] = useState(false)
  const [ans, setAns] = useState<Record<string, number>>({})
  const cancel = useRef<() => void>(() => {})
  const left = useCountdown(MOCK_TIME.listeningModule, `l${mod}`, phase === 'run', () => endModule())
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [mod, idx, phase])

  const m = mods[mod]
  const s = m[idx]
  const prefix = `l${mod}-${idx}-`

  function play() {
    cancel.current()
    setPlaying(true)
    const intro = s.kind === 'response' ? [] : [{ speaker: 'Narrator', text: s.intro }]
    const seq = speakSeq([...intro, ...setLines(s).map((l) => ({ speaker: l.s, text: l.t }))], 0.95)
    cancel.current = seq.cancel
    seq.done.then(() => {
      setPlaying(false)
      setPlays((p) => p + 1)
    })
  }

  useEffect(() => {
    if (phase !== 'run') return
    setPlays(0)
    const t = setTimeout(play, 500)
    return () => {
      clearTimeout(t)
      cancel.current()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, mod, idx])

  function endModule() {
    cancel.current()
    if (mod + 1 < mods.length) {
      setMod(mod + 1)
      setIdx(0)
      setPhase('intro')
    } else finish()
  }

  function next() {
    if (idx + 1 < m.length) setIdx(idx + 1)
    else endModule()
  }

  function finish() {
    let c = 0
    let t = 0
    const review: ReactNode[] = []
    mods.forEach((mm, mi) => {
      let num = 0
      review.push(<h3 key={`h${mi}`}>모듈 {mi + 1}</h3>)
      mm.forEach((ss, si) => {
        const p = `l${mi}-${si}-`
        const qs: MC[] = ss.kind === 'response' ? [{ q: 'Choose the best response.', options: ss.options, answer: ss.answer, why: ss.why }] : ss.questions
        const items = qs.map((q, qi) => {
          const picked = ans[`${p}q${qi}`]
          if (picked === q.answer) c++
          t++
          num++
          return <ReviewQ key={qi} q={q} picked={picked} num={num} />
        })
        review.push(
          <div key={p} className="mock-rset">
            <details>
              <summary>{ss.kind === 'response' ? `응답 고르기: “${ss.line}”` : `${ss.intro} (대본 보기)`}</summary>
              <div className="mock-script">
                {setLines(ss).map((l, k) => (
                  <p key={k}>
                    <b>{l.s}:</b> {l.t}
                  </p>
                ))}
              </div>
            </details>
            <ol className="mock-review">{items}</ol>
          </div>,
        )
      })
    })
    onDone({ section: 'listening', score: `${c} / ${t}`, review: <div>{review}</div> }, c, t)
  }

  if (phase === 'intro')
    return (
      <ModuleIntro
        title={`듣기 모듈 ${mod + 1} / ${mods.length}`}
        lines={[
          `${listeningCount(m)}문제, 제한 시간 ${MOCK_TIME.listeningModule / 60}분`,
          '응답 고르기 → 대화 → 공지 → 강의 순서예요. 대본은 보이지 않아요.',
          '실제 시험처럼 한 번만 들을 수 있고, 지난 문제로 돌아갈 수 없어요.',
        ]}
        onStart={() => setPhase('run')}
      />
    )

  const qs: MC[] = s.kind === 'response' ? [{ q: 'Choose the best response.', options: s.options, answer: s.answer, why: s.why }] : s.questions
  let start = 1
  for (let k = 0; k < idx; k++) start += listeningCount([m[k]])

  return (
    <>
      <div className="mock-bar">
        <span>
          듣기 모듈 {mod + 1} · {idx + 1} / {m.length}
        </span>
        <label className="small mock-practice">
          <input type="checkbox" checked={practice} onChange={(e) => setPractice(e.target.checked)} /> 연습 모드(다시 듣기)
        </label>
        <Clock left={left} />
      </div>
      <section className="card window orange mock-set">
        <h3>{s.kind === 'response' ? 'Choose the best response.' : s.intro}</h3>
        <div className="listen-controls">
          {playing ? (
            <span className="mock-playing">🔊 듣는 중…</span>
          ) : (
            <button className="btn ghost" onClick={play} disabled={!practice && plays > 0}>
              {plays === 0 ? '▶ 듣기' : '▶ 다시 듣기'}
            </button>
          )}
        </div>
        {plays > 0 ? (
          qs.map((q, qi) => (
            <Choices
              key={qi}
              q={s.kind === 'response' ? { ...q, q: '' } : q}
              num={start + qi}
              value={ans[`${prefix}q${qi}`]}
              onPick={(v) => setAns((a) => ({ ...a, [`${prefix}q${qi}`]: v }))}
            />
          ))
        ) : (
          <p className="muted">다 들으면 문제가 나와요.</p>
        )}
      </section>
      <div className="row spread">
        <span className="muted small">한 번 넘어가면 돌아올 수 없어요.</span>
        <button className="btn" disabled={playing || plays === 0} onClick={next}>
          {idx + 1 < m.length ? '다음 →' : `모듈 ${mod + 1} 끝내기`}
        </button>
      </div>
    </>
  )
}

/* ───────────────────────── 쓰기 ───────────────────────── */

function buildAnswer(b: BuildItem) {
  const mid = b.chunks.join(' ')
  const after = /^[.?!]/.test(b.after) ? b.after : ' ' + b.after
  return `${b.before ? b.before + ' ' : ''}${mid}${after}`
}

function BuildCard({ item, value, onChange, num }: { item: BuildItem; value: number[]; onChange: (v: number[]) => void; num: number }) {
  const chips = useMemo(
    () => shuffle([...item.chunks, ...(item.extra ? [item.extra] : [])].map((w, i) => ({ w, i }))),
    [item],
  )
  const word = (i: number) => chips.find((c) => c.i === i)?.w ?? ''
  return (
    <div className="mock-build">
      <div className="mock-bubble">
        <b>{num}.</b> {item.context}
      </div>
      <div className="mock-slots">
        {item.before && <span className="fixed">{item.before}</span>}
        {Array.from({ length: item.chunks.length }).map((_, k) =>
          value[k] != null ? (
            <button key={k} className="slot filled" onClick={() => onChange(value.filter((_, j) => j !== k))}>
              {word(value[k])}
            </button>
          ) : (
            <span key={k} className="slot" />
          ),
        )}
        <span className="fixed">{item.after}</span>
      </div>
      <div className="mock-chips">
        {chips.map((c) =>
          value.includes(c.i) ? null : (
            <button
              key={c.i}
              className="chip-btn"
              onClick={() => value.length < item.chunks.length && onChange([...value, c.i])}
            >
              {c.w}
            </button>
          ),
        )}
      </div>
    </div>
  )
}

function countWords(s: string) {
  return s.trim() ? s.trim().split(/\s+/).length : 0
}

function WritingSection({ test, onDone }: { test: MockTest; onDone: (r: SectionResult, c: number, t: number) => void }) {
  const w = test.writing
  const [phase, setPhase] = useState<'build' | 'email' | 'discussion' | 'grading'>('build')
  const [bi, setBi] = useState(0)
  const [build, setBuild] = useState<number[][]>(() => w.build.map(() => []))
  const [email, setEmail] = useState('')
  const [disc, setDisc] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const limit = phase === 'build' ? MOCK_TIME.build : phase === 'email' ? MOCK_TIME.email : MOCK_TIME.discussion
  const left = useCountdown(limit, phase, phase !== 'grading', () => advance(true))
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [phase])

  function advance(timeUp = false) {
    if (!timeUp && phase !== 'build' && !confirm('이 문제를 제출하고 넘어갈까요?')) return
    if (phase === 'build') setPhase('email')
    else if (phase === 'email') setPhase('discussion')
    else if (phase === 'discussion') grade()
  }

  async function grade() {
    setPhase('grading')
    // 문장 만들기 채점 (고른 순서대로 덩어리를 이어 정답과 비교)
    const buildRes = w.build.map((b, k) => {
      const pool = [...b.chunks, ...(b.extra ? [b.extra] : [])]
      const user = build[k].map((i) => pool[i]).join(' ')
      const ok = user === b.chunks.join(' ') || swappedOk(user, b.chunks.join(' '))
      return { b, ok, user }
    })
    // 같은 덩어리를 다 썼는데 순서만 다른 답은 AI에게 맞는 문장인지 물어본다
    if ((await getSettings()).geminiKey)
      await Promise.all(
        buildRes.map(async (r) => {
          if (r.ok || !sameWords(r.user, r.b.chunks.join(' '))) return
          try {
            const j = await judgeSentence(r.b.context, buildAnswer(r.b), `${r.b.before ? r.b.before + ' ' : ''}${r.user}${/^[.?!]/.test(r.b.after) ? r.b.after : ' ' + r.b.after}`)
            r.ok = j.ok
          } catch {
            /* AI 확인 실패 시 원래 채점 유지 */
          }
        }),
      )
    const bc = buildRes.filter((x) => x.ok).length

    let fe: WritingFeedback | null = null
    let fd: WritingFeedback | null = null
    const hasKey = !!(await getSettings()).geminiKey
    if (hasKey) {
      try {
        ;[fe, fd] = await Promise.all([
          email.trim() ? correctWriting(email, { kind: 'email', situation: w.email.situation, points: w.email.points }) : null,
          disc.trim()
            ? correctWriting(disc, { kind: 'discussion', question: w.discussion.professor, posts: w.discussion.posts.map((p) => p.text) })
            : null,
        ])
        for (const f of [fe, fd])
          for (const c of f?.corrections ?? [])
            await recordMistake({ kind: 'writing', prompt: c.original, answer: c.fixed, note: c.why, category: c.category || '기타' })
      } catch (e) {
        setErr((e as Error).message)
      }
    }

    const review = (
      <div>
        <h3>문장 만들기 · {bc} / {w.build.length}</h3>
        <ol className="mock-review">
          {buildRes.map(({ b, ok, user }, k) => (
            <li key={k} className={`mock-rq ${ok ? 'ok' : 'no'}`}>
              <div className="muted small">{b.context}</div>
              <div>
                {ok ? '⭕' : '❌'} <b>{buildAnswer(b)}</b>
              </div>
              {!ok && <div className="small bad-text">내 답: {user ? `${b.before ?? ''} ${user} ${b.after}` : '(비움)'}</div>}
              <div className="muted small">{b.ko}</div>
            </li>
          ))}
        </ol>
        <h3>이메일 ({countWords(email)}단어)</h3>
        <div className="mock-mytext">{email || '(쓰지 않음)'}</div>
        {fe ? <FeedbackView fb={fe} /> : <NoAi has={hasKey} wrote={!!email.trim()} />}
        <h3>학술 토론 ({countWords(disc)}단어)</h3>
        <div className="mock-mytext">{disc || '(쓰지 않음)'}</div>
        {fd ? <FeedbackView fb={fd} /> : <NoAi has={hasKey} wrote={!!disc.trim()} />}
        {err && <div className="notice">AI 첨삭 실패: {err}</div>}
      </div>
    )
    const extra = [fe, fd].filter(Boolean).map((f) => `${f!.score}/5`)
    onDone({ section: 'writing', score: `문장 ${bc}/${w.build.length}${extra.length ? ` · 첨삭 ${extra.join(', ')}` : ''}`, review }, bc, w.build.length)
  }

  if (phase === 'grading') return <section className="card window">채점하는 중… AI 첨삭은 30초쯤 걸릴 수 있어요.</section>

  return (
    <>
      <div className="mock-bar">
        <span>
          {phase === 'build' ? `문장 만들기 ${bi + 1} / ${w.build.length}` : phase === 'email' ? '이메일 쓰기' : '학술 토론 글쓰기'}
        </span>
        <Clock left={left} />
      </div>
      {phase === 'build' && (
        <section className="card window green mock-set">
          <h3>단어 덩어리를 눌러 알맞은 순서로 문장을 만드세요. (한 개는 안 써요)</h3>
          <BuildCard
            key={bi}
            item={w.build[bi]}
            num={bi + 1}
            value={build[bi]}
            onChange={(v) => setBuild((x) => x.map((y, k) => (k === bi ? v : y)))}
          />
          <div className="row spread">
            <button className="btn ghost" disabled={bi === 0} onClick={() => setBi(bi - 1)}>
              ← 이전
            </button>
            {bi + 1 < w.build.length ? (
              <button className="btn" onClick={() => setBi(bi + 1)}>
                다음 →
              </button>
            ) : (
              <button className="btn" onClick={() => confirm('문장 만들기를 제출할까요?') && advance(true)}>
                제출하고 이메일로 →
              </button>
            )}
          </div>
        </section>
      )}
      {phase === 'email' && (
        <section className="card window pink mock-set">
          <h3>Write an Email (7분)</h3>
          <p>{w.email.situation}</p>
          <p>In your email, do the following:</p>
          <ul>
            {w.email.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <div className="mock-mail-head">
            <div>
              <b>To:</b> {w.email.to}
            </div>
            <div>
              <b>Subject:</b> {w.email.subject}
            </div>
          </div>
          <textarea className="mock-textarea" value={email} onChange={(e) => setEmail(e.target.value)} spellCheck={false} />
          <div className="row spread">
            <span className="muted small">{countWords(email)}단어</span>
            <button className="btn" onClick={() => advance()}>
              제출하고 토론으로 →
            </button>
          </div>
        </section>
      )}
      {phase === 'discussion' && (
        <section className="card window blue mock-set">
          <h3>Write for an Academic Discussion (10분, 100단어 이상)</h3>
          <p className="muted small">Your professor is teaching a class on {w.discussion.course}. Write a post responding to the professor&apos;s question.</p>
          <div className="mock-prof">
            <b>Professor</b>
            <p>{w.discussion.professor}</p>
          </div>
          {w.discussion.posts.map((p) => (
            <div key={p.name} className="mock-post">
              <b>{p.name}</b>
              <p>{p.text}</p>
            </div>
          ))}
          <textarea className="mock-textarea" value={disc} onChange={(e) => setDisc(e.target.value)} spellCheck={false} />
          <div className="row spread">
            <span className="muted small">{countWords(disc)}단어</span>
            <button className="btn" onClick={() => advance()}>
              제출하고 채점 →
            </button>
          </div>
        </section>
      )}
    </>
  )
}

function NoAi({ has, wrote }: { has: boolean; wrote: boolean }) {
  if (!wrote) return null
  return (
    <p className="muted small">
      {has ? 'AI 첨삭을 받지 못했어요.' : '설정에 Gemini 키를 넣으면 AI가 점수와 첨삭을 해 줘요.'}
    </p>
  )
}

/* ───────────────────────── 말하기 ───────────────────────── */

function SpeakingSection({ test, onDone }: { test: MockTest; onDone: (r: SectionResult, c: number, t: number) => void }) {
  const sp = test.speaking
  const [phase, setPhase] = useState<'intro' | 'repeat' | 'interview-intro' | 'interview' | 'grading'>('intro')
  const [ri, setRi] = useState(0)
  const [ii, setIi] = useState(0)
  const [rep, setRep] = useState<{ said: string; acc: number }[]>([])
  const [answers, setAnswers] = useState<string[]>([])
  const stt = sttSupported()

  async function grade(all: string[]) {
    setPhase('grading')
    const avg = rep.length ? rep.reduce((a, r) => a + r.acc, 0) / rep.length : 0
    let fb: InterviewFeedback | null = null
    let err: string | null = null
    const hasKey = !!(await getSettings()).geminiKey
    if (hasKey && all.some((a) => a.trim())) {
      try {
        fb = await gradeInterview(sp.interview.setting, sp.interview.questions.map((q, k) => ({ question: q, said: all[k] ?? '' })))
        for (const a of fb.answers)
          for (const c of a.corrections)
            await recordMistake({
              kind: 'conversation',
              prompt: c.original,
              answer: c.fixed,
              userAnswer: c.original,
              note: [`질문: ${a.question}`, c.why].join('\n'),
              category: c.category || '기타',
            })
      } catch (e) {
        err = (e as Error).message
      }
    }
    const review = (
      <div>
        <h3>듣고 따라 말하기 · 평균 정확도 {Math.round(avg * 100)}%</h3>
        <ol className="mock-review">
          {sp.repeat.lines.map((l, k) => {
            const r = rep[k]
            return (
              <li key={k} className={`mock-rq ${r && r.acc >= 0.8 ? 'ok' : 'no'}`}>
                <div>
                  <b>{l}</b> <span className="muted small">{r ? `${Math.round(r.acc * 100)}%` : '-'}</span>
                </div>
                <div className="small muted">내가 말한 것: {r?.said || '(인식 안 됨)'}</div>
              </li>
            )
          })}
        </ol>
        <h3>인터뷰</h3>
        {fb ? (
          <InterviewFeedbackBody fb={fb} />
        ) : (
          <>
            <ol className="mock-review">
              {sp.interview.questions.map((q, k) => (
                <li key={k} className="mock-rq">
                  <b>{q}</b>
                  <div className="small">{all[k] || '(대답 없음)'}</div>
                </li>
              ))}
            </ol>
            <p className="muted small">
              {err ? `AI 평가 실패: ${err}` : hasKey ? '' : '설정에 Gemini 키를 넣으면 AI가 인터뷰를 평가해 줘요.'}
            </p>
          </>
        )}
      </div>
    )
    onDone(
      { section: 'speaking', score: `따라 말하기 ${Math.round(avg * 100)}%${fb ? ` · 인터뷰 ${fb.score}/5` : ''}`, review },
      Math.round(avg * 100),
      100,
    )
  }

  if (!stt)
    return (
      <section className="card window">
        <p>이 브라우저는 음성 인식을 지원하지 않아요. 말하기 섹션은 크롬이나 엣지에서 열어 주세요.</p>
        <button className="btn" onClick={() => onDone({ section: 'speaking', score: '건너뜀', review: <p>음성 인식이 안 돼서 건너뛰었어요.</p> }, 0, 0)}>
          건너뛰기
        </button>
      </section>
    )

  if (phase === 'intro')
    return (
      <ModuleIntro
        title="말하기 1부: 듣고 따라 말하기"
        lines={[sp.repeat.setting, `${sp.repeat.lines.length}문장. 들은 직후 자동으로 녹음이 시작돼요 (최대 ${MOCK_TIME.repeatSec}초).`, '준비 시간은 없어요.']}
        onStart={() => setPhase('repeat')}
      />
    )
  if (phase === 'repeat')
    return (
      <RepeatItem
        key={ri}
        speaker={sp.repeat.speaker}
        line={sp.repeat.lines[ri]}
        num={ri + 1}
        total={sp.repeat.lines.length}
        onDone={(said) => {
          setRep((r) => [...r, { said, acc: gradeDictation(sp.repeat.lines[ri], said).accuracy }])
          if (ri + 1 < sp.repeat.lines.length) setRi(ri + 1)
          else setPhase('interview-intro')
        }}
      />
    )
  if (phase === 'interview-intro')
    return (
      <ModuleIntro
        title="말하기 2부: 인터뷰"
        lines={[sp.interview.setting, `질문 ${sp.interview.questions.length}개, 질문마다 ${MOCK_TIME.interviewSec}초 동안 대답해요.`, '질문을 듣고 “대답 시작”을 누르세요.']}
        onStart={() => setPhase('interview')}
      />
    )
  if (phase === 'interview')
    return (
      <InterviewItem
        key={ii}
        q={sp.interview.questions[ii]}
        num={ii + 1}
        total={sp.interview.questions.length}
        onDone={(said) => {
          const all = [...answers, said]
          setAnswers(all)
          if (ii + 1 < sp.interview.questions.length) setIi(ii + 1)
          else grade(all)
        }}
      />
    )
  return <section className="card window">채점하는 중… AI 평가는 30초쯤 걸릴 수 있어요.</section>
}

function RepeatItem({ speaker, line, num, total, onDone }: { speaker: string; line: string; num: number; total: number; onDone: (said: string) => void }) {
  const [phase, setPhase] = useState<'listen' | 'rec' | 'done'>('listen')
  const [live, setLive] = useState('')
  const [left, setLeft] = useState(MOCK_TIME.repeatSec)
  const said = useRef('')
  const rec = useRef<{ stop: () => void } | null>(null)
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  useEffect(() => {
    let alive = true
    const seq = speakSeq([{ speaker, text: line }], 0.95)
    seq.done.then(() => {
      if (!alive) return
      setPhase('rec')
      const end = Date.now() + MOCK_TIME.repeatSec * 1000
      const t = setInterval(() => {
        const l = Math.max(0, Math.ceil((end - Date.now()) / 1000))
        setLeft(l)
        if (l <= 0) rec.current?.stop()
      }, 250)
      rec.current = listen({
        untilStop: true,
        onText: (f, i) => {
          said.current = f
          setLive((f + ' ' + i).trim())
        },
        onEnd: (f) => {
          clearInterval(t)
          if (!alive) return
          said.current = f || said.current
          setPhase('done')
          setTimeout(() => alive && doneRef.current(said.current), 900)
        },
      })
    })
    return () => {
      alive = false
      seq.cancel()
      rec.current?.stop()
    }
  }, [speaker, line])

  return (
    <section className="card window green mock-set">
      <div className="mock-bar">
        <span>
          듣고 따라 말하기 {num} / {total}
        </span>
        {phase === 'rec' && <Clock left={left} label="녹음" />}
      </div>
      <div className="mock-speak-state">
        {phase === 'listen' && '🔊 잘 들으세요…'}
        {phase === 'rec' && '🎤 지금 따라 말하세요'}
        {phase === 'done' && '✓ 다음 문장으로 넘어가요'}
      </div>
      {phase !== 'listen' && <div className="mock-live">{live || '…'}</div>}
      {phase === 'rec' && (
        <button className="btn ghost" onClick={() => rec.current?.stop()}>
          다 말했어요
        </button>
      )}
    </section>
  )
}

function InterviewItem({ q, num, total, onDone }: { q: string; num: number; total: number; onDone: (said: string) => void }) {
  const [heard, setHeard] = useState(false)
  useEffect(() => {
    const seq = speakSeq([{ speaker: 'Interviewer', text: q }], 0.95)
    seq.done.then(() => setHeard(true))
    return () => seq.cancel()
  }, [q])
  return (
    <section className="card window pink mock-set">
      <div className="mock-bar">
        <span>
          인터뷰 질문 {num} / {total}
        </span>
      </div>
      <div className="mock-speak-state">{heard ? '질문이 끝났어요. 대답을 시작하세요.' : '🔊 질문을 잘 들으세요…'}</div>
      {heard && <AnswerRecorder sec={MOCK_TIME.interviewSec} onFinish={onDone} />}
    </section>
  )
}
