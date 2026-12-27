import { useEffect, useMemo, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type ListenItem } from '../db/db'
import { go } from '../App'
import { gradeInterview, type InterviewFeedback } from '../ai/tasks'
import { RepeatCard } from '../components/RepeatCard'
import { ANSWER_SEC, INTERVIEW_TOPICS, type InterviewTopic } from '../data/speaking'
import { INTERVIEW_TOPICS_2 } from '../data/intermediateContent'
import { INTERVIEW_TOPICS_1_C, INTERVIEW_TOPICS_2_C, REPEAT_SCENARIOS, type RepeatScenario } from '../data/toefl2026'
import { normText } from '../lib/dedupe'
import { addDays, formatKoDate, today } from '../lib/date'
import { logSession } from '../lib/log'
import { useSettings } from '../lib/settings'
import { hasUkVoice, speak, type Accent } from '../lib/speech'
import { markListened, pickListenItems } from '../lib/listening'
import { MODEL_CATEGORY, recordMistake, saveModelAnswer } from '../lib/srs'
import { listen, sttSupported } from '../lib/stt'
import { useStudyTimer } from '../lib/useStudyTimer'
import { repeatRateFrom } from '../lib/speakingRate'

type Tab = 'repeat' | 'interview'
const REPEAT_COUNT = 7
const TOPICS_BY_LEVEL = { 1: [...INTERVIEW_TOPICS, ...INTERVIEW_TOPICS_1_C], 2: [...INTERVIEW_TOPICS_2, ...INTERVIEW_TOPICS_2_C] }

/** 따라 말하기 발음: 기본은 미국 발음만 */
type SpeakAccent = 'US' | 'UK' | 'mix'
const ACCENT_KEY = 'speakAccent'
function savedAccent(): SpeakAccent {
  const v = localStorage.getItem(ACCENT_KEY)
  return v === 'UK' || v === 'mix' ? v : 'US'
}

export function SpeakingPage({ initialTab }: { initialTab?: string }) {
  const [tab, setTab] = useState<Tab>(initialTab === 'interview' ? 'interview' : 'repeat')
  const [repeatRun, setRepeatRun] = useState<{ items: ListenItem[]; accents: Accent[]; scenario?: RepeatScenario } | null>(null)
  const [topic, setTopic] = useState<InterviewTopic | null>(null)

  async function startRepeat(scenario?: RepeatScenario) {
    // 상황별: 그 장소의 7문장을 순서대로. 아니면 전용 문장에서 안 해 본 것부터 (모자라면 AI가 새로 만든다)
    const items = scenario ? await scenarioItems(scenario) : await pickListenItems('repeat', REPEAT_COUNT)
    const uk = hasUkVoice()
    const mode = savedAccent()
    setRepeatRun({
      items,
      scenario,
      accents: items.map((): Accent => (!uk || mode === 'US' ? 'US' : mode === 'UK' ? 'UK' : Math.random() < 0.3 ? 'UK' : 'US')),
    })
  }

  if (repeatRun)
    return (
      <RepeatSession
        key={repeatRun.items.map((i) => i.id).join(',')}
        items={repeatRun.items}
        accents={repeatRun.accents}
        scenario={repeatRun.scenario}
        onExit={() => setRepeatRun(null)}
        onAgain={async () => startRepeat(repeatRun.scenario && (await nextScenario()))}
      />
    )
  if (topic) return <Interview topic={topic} onExit={() => setTopic(null)} />

  return (
    <div className="page">
      <header className="page-head">
        <h1>스피킹</h1>
        <span className="muted">새 토플 유형 연습 · 음성으로</span>
      </header>
      <div className="seg">
        <button className={tab === 'repeat' ? 'on' : ''} onClick={() => setTab('repeat')}>
          🔁 듣고 따라 말하기
        </button>
        <button className={tab === 'interview' ? 'on' : ''} onClick={() => setTab('interview')}>
          🎙️ AI 인터뷰
        </button>
      </div>
      {!sttSupported() && (
        <div className="card warn-card">
          이 브라우저는 음성 인식을 지원하지 않아요. <b>크롬</b>이나 <b>엣지</b>에서 열면 말한 영어를 자동으로 알아듣고 채점해 줘요.
          지금은 직접 확인하거나 타이핑으로 대신할 수 있어요.
        </div>
      )}
      {tab === 'repeat' ? <RepeatStart onStart={startRepeat} /> : <InterviewStart onStart={setTopic} />}
      <p className="muted small">
        처음 🎤 버튼을 누르면 브라우저가 마이크 사용을 물어봐요. &quot;허용&quot;을 눌러 주세요. 음성 인식은 인터넷 연결이 필요해요.
      </p>
    </div>
  )
}

/* ───────── 듣고 따라 말하기 ───────── */

/** 상황 문장에 해당하는 문제 행 (seed에서 넣어 둔 것을 문장으로 찾는다) */
async function scenarioItems(s: RepeatScenario): Promise<ListenItem[]> {
  const rows = await db.listening.where('type').equals('repeat').toArray()
  const byText = new Map(rows.map((x) => [normText(x.orig ?? x.text), x]))
  return s.lines.flatMap((l) => byText.get(normText(l.en)) ?? [])
}

/** 상황마다 끝까지 해 본 횟수 */
async function scenarioRuns(): Promise<Map<string, number>> {
  const rows = await db.listening.where('type').equals('repeat').toArray()
  const seen = new Map(rows.map((x) => [normText(x.orig ?? x.text), x.seen]))
  return new Map(REPEAT_SCENARIOS.map((s) => [s.title, Math.min(...s.lines.map((l) => seen.get(normText(l.en)) ?? 0))]))
}

/** 가장 적게 해 본 상황 */
async function nextScenario(): Promise<RepeatScenario> {
  const runs = await scenarioRuns()
  return [...REPEAT_SCENARIOS].sort((a, b) => (runs.get(a.title) ?? 0) - (runs.get(b.title) ?? 0))[0]
}

function RepeatStart({ onStart }: { onStart: (s?: RepeatScenario) => void }) {
  const runs = useLiveQuery(scenarioRuns)
  const [accent, setAccent] = useState<SpeakAccent>(savedAccent)
  const t = today()
  const recent = useLiveQuery(() => db.sessions.where('date').aboveOrEqual(addDays(t, -13)).toArray(), [t])
  if (!recent) return null
  const rate = repeatRateFrom(recent)
  const todayDone = recent.filter((s) => s.date === t && s.activity === 'repeat').length
  return (
    <section className="card window pink">
      <h2>듣고 따라 말하기 (Listen and Repeat)</h2>
      <p>
        새 토플 스피킹 첫 유형이에요. 문장을 한 번 듣고 <b>똑같이 따라 말해요</b>. 컴퓨터가 알아들은 단어를 초록색, 못 알아들은
        단어를 빨간색으로 보여 줘서 어떤 발음이 약한지 알 수 있어요.
      </p>
      <div className="chips">
        <span className="chip">
          한 번에 <b>{REPEAT_COUNT}문장</b>
        </span>
        <span className="chip">
          최근 14일 정확도{' '}
          <b>{rate.rate == null ? `${rate.total}/200단어 말하는 중` : `${Math.round(rate.rate * 100)}%`}</b>
        </span>
        {todayDone > 0 && <span className="chip">오늘 {todayDone}회 완료 ✅</span>}
      </div>
      <div className="field">
        <div className="muted small">발음</div>
        <div className="seg small-seg">
          {(
            [
              ['US', '🇺🇸 미국'],
              ['UK', '🇬🇧 영국'],
              ['mix', '🌍 섞어서'],
            ] as [SpeakAccent, string][]
          ).map(([k, l]) => (
            <button
              key={k}
              className={accent === k ? 'on' : ''}
              onClick={() => {
                setAccent(k)
                localStorage.setItem(ACCENT_KEY, k)
              }}
            >
              {l}
            </button>
          ))}
        </div>
        {accent !== 'US' && !hasUkVoice() && (
          <div className="muted small">이 브라우저에는 영국 발음 목소리가 없어서 미국 발음으로 나와요.</div>
        )}
      </div>
      <div className="row">
        <button className="btn big" onClick={() => onStart()}>
          따라 말하기 시작 →
        </button>
      </div>
      <h3>상황별로 연습하기</h3>
      <p className="muted small">
        실제 시험처럼 한 장소를 안내하는 7문장이 짧은 것부터 긴 것까지 이어져요. 긴 문장은 의미 덩어리로 끊어 기억해 보세요.
      </p>
      <div className="scene-grid">
        {REPEAT_SCENARIOS.map((s) => (
          <button key={s.title} className="scene" onClick={() => onStart(s)}>
            <span className="scene-emoji">{s.emoji}</span>
            <b>{s.title}</b>
            <span className="muted small">{runs?.get(s.title) ? '완료 ✅' : '7문장'}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

function RepeatSession({
  items,
  accents,
  scenario,
  onExit,
  onAgain,
}: {
  items: ListenItem[]
  accents: Accent[]
  scenario?: RepeatScenario
  onExit: () => void
  onAgain: () => void
}) {
  const [idx, setIdx] = useState(0)
  const [right, setRight] = useState(0)
  const [words, setWords] = useState({ matched: 0, total: 0 })
  const [startedAt] = useState(Date.now())
  const done = idx >= items.length
  const timer = useStudyTimer(!done)

  async function next(ok: boolean, said: string, r: { matched: number; total: number } | null) {
    // 문제 오류 확인으로 방금 고쳤을 수 있으니 저장된 내용을 다시 읽는다
    const it = (await db.listening.get(items[idx].id!)) ?? items[idx]
    await markListened(it, ok)
    if (!ok)
      await recordMistake({
        kind: 'repeat',
        refId: it.id,
        prompt: it.text,
        answer: it.text,
        userAnswer: said,
        note: it.ko,
        category: '발음',
      })
    const nr = right + (ok ? 1 : 0)
    const nw = r ? { matched: words.matched + r.matched, total: words.total + r.total } : words
    setRight(nr)
    setWords(nw)
    if (idx + 1 >= items.length)
      await logSession({
        activity: 'repeat',
        startedAt,
        durationSec: timer.current,
        correct: nw.total ? nw.matched : nr,
        total: nw.total || items.length,
        summary: `따라 말하기 ${scenario ? scenario.title + ' ' : ''}${items.length}문장 (통과 ${nr}개)`,
      })
    setIdx(idx + 1)
  }

  if (done)
    return (
      <div className="page">
        <h1>따라 말하기 완료! 🔁</h1>
        <div className="card window green">
          <div className="score">
            {right} / {items.length}
            <span className="muted"> 통과</span>
          </div>
          {words.total > 0 && (
            <p>
              알아들은 단어 {words.matched} / {words.total} ({Math.round((words.matched / words.total) * 100)}%)
            </p>
          )}
          <p className="muted">
            {right < items.length ? '통과 못 한 문장은 오답 노트에 들어갔고 내일 복습에 나와요.' : '전부 통과했어요! 👏'}
          </p>
          <div className="row">
            <button className="btn big" onClick={() => go('speaking', { tab: 'interview' })}>
              AI 인터뷰로 →
            </button>
            <button className="btn ghost" onClick={onAgain}>
              {scenario ? '다음 상황 연습' : '한 번 더'}
            </button>
            <button className="btn ghost" onClick={() => go('home')}>
              오늘의 루틴
            </button>
          </div>
        </div>
      </div>
    )

  const it = items[idx]
  return (
    <div className="page">
      <header className="page-head">
        <h1>스피킹 · {scenario ? `${scenario.emoji} ${scenario.title}` : '따라 말하기'}</h1>
        <button className="btn ghost" onClick={onExit}>
          그만하기
        </button>
      </header>
      <div className="bar thin">
        <div style={{ width: `${(idx / items.length) * 100}%` }} />
      </div>
      {scenario && idx === 0 && <p className="muted">{scenario.intro}</p>}
      <RepeatCard key={it.id} item={it} accent={accents[idx]} index={idx} total={items.length} onDone={next} />
    </div>
  )
}

/* ───────── AI 인터뷰 ───────── */

interface InterviewPayload {
  topic: string
  qa: { question: string; said: string }[]
  feedback?: InterviewFeedback
}

const topicName = (t: InterviewTopic) => `${t.ko} (${t.title})`

function InterviewStart({ onStart }: { onStart: (t: InterviewTopic) => void }) {
  const settings = useSettings()
  const [picked, setPick] = useState<number | null>(null)
  const past = useLiveQuery(() => db.sessions.where('activity').equals('conversation').reverse().sortBy('startedAt'))
  const TOPICS = TOPICS_BY_LEVEL[(settings?.stage ?? 1) >= 2 ? 2 : 1]
  // 처음엔 아직 안 해 본 주제를 골라 둔다
  const fresh = useMemo(() => {
    const done = new Set((past ?? []).map((s) => (s.payload as InterviewPayload | undefined)?.topic))
    const left = TOPICS.map((_, i) => i).filter((i) => !done.has(topicName(TOPICS[i])))
    return left.length ? left[Math.floor(Math.random() * left.length)] : 0
  }, [past, TOPICS])
  if (!settings) return null
  const pick = picked ?? fresh
  const cur = TOPICS[pick % TOPICS.length]
  return (
    <>
      <section className="card window orange">
        <h2>AI 인터뷰 (Take an Interview)</h2>
        <p>
          새 토플 스피킹 두 번째 유형이에요. 면접관이 한 주제로 <b>질문 4개</b>(습관 → 묘사 → 경험·가정 → 의견)를 차례로 해요. 질문마다 {ANSWER_SEC}초 동안
          <b> 소리 내어</b> 대답하면, 끝난 뒤 AI가 대답마다 고칠 점과 모범 대답을 한국어로 알려 줘요.
        </p>
        <div className="muted small">주제 고르기</div>
        <div className="chips topic-chips">
          {TOPICS.map((t, i) => (
            <button key={t.title} className={`chip ${pick % TOPICS.length === i ? 'on' : ''}`} onClick={() => setPick(i)}>
              {t.ko} <span className="muted">{t.title}</span>
            </button>
          ))}
        </div>
        <div className="row">
          <button className="btn big" onClick={() => onStart(cur)}>
            &quot;{cur.ko}&quot; 인터뷰 시작 →
          </button>
          {!settings.geminiKey && (
            <span className="muted small">
              Gemini 키가 없으면 대답 연습만 하고 AI 평가는 받을 수 없어요. <a href="#/settings">설정</a>
            </span>
          )}
        </div>
      </section>

      {past && past.some((s) => (s.payload as InterviewPayload | undefined)?.feedback) && (
        <section className="card">
          <h2>지난 인터뷰</h2>
          <div className="past-list">
            {past.slice(0, 10).map((s) => {
              const p = s.payload as InterviewPayload | undefined
              if (!p?.feedback) return null
              return (
                <details key={s.id} className="past-item">
                  <summary>
                    <span className="muted small">{formatKoDate(s.date)}</span> <b>{p.topic}</b>{' '}
                    <span className="chip">{p.feedback.score}/5</span>
                  </summary>
                  <div className="past-body">
                    <InterviewFeedbackBody fb={p.feedback} />
                  </div>
                </details>
              )
            })}
          </div>
        </section>
      )}
    </>
  )
}

function joinText(...parts: string[]) {
  return parts
    .map((p) => p.trim())
    .filter(Boolean)
    .join(' ')
}

/** 질문 하나에 대한 대답 녹음: 제한 시간 동안 계속 듣고, 끊기면 다시 이어서 듣는다 */
export function AnswerRecorder({ onFinish, sec = ANSWER_SEC }: { onFinish: (text: string) => void; sec?: number }) {
  const [phase, setPhase] = useState<'idle' | 'rec'>('idle')
  const [live, setLive] = useState('')
  const [left, setLeft] = useState(sec)
  const [err, setErr] = useState<string | null>(null)
  const committed = useRef('')
  const active = useRef(false)
  const deadline = useRef(0)
  const rec = useRef<{ stop: () => void } | null>(null)
  const finishRef = useRef(onFinish)
  finishRef.current = onFinish

  useEffect(
    () => () => {
      active.current = false
      rec.current?.stop()
    },
    [],
  )

  useEffect(() => {
    if (phase !== 'rec') return
    const t = setInterval(() => {
      const l = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000))
      setLeft(l)
      if (l <= 0) stop()
    }, 250)
    return () => clearInterval(t)
  }, [phase])

  function loop() {
    rec.current = listen({
      continuous: true,
      onText: (f, i) => setLive(joinText(committed.current, f, i)),
      onError: (m) => {
        // 조용해서 끊긴 경우는 다시 듣기, 그 밖의 오류는 멈춘다
        if (!m.includes('목소리가 들리지')) {
          setErr(m)
          active.current = false
        }
      },
      onEnd: (f) => {
        committed.current = joinText(committed.current, f)
        setLive(committed.current)
        if (active.current && Date.now() < deadline.current) loop()
        else finish()
      },
    })
  }

  function begin() {
    if ('speechSynthesis' in window) speechSynthesis.cancel()
    committed.current = ''
    setLive('')
    setErr(null)
    setLeft(sec)
    deadline.current = Date.now() + sec * 1000
    active.current = true
    setPhase('rec')
    loop()
  }

  function stop() {
    if (!active.current) return
    active.current = false
    rec.current?.stop()
  }

  function finish() {
    active.current = false
    setPhase('idle')
    finishRef.current(committed.current)
  }

  return (
    <div className="recorder">
      {phase === 'idle' ? (
        <button className="mic-btn" onClick={begin}>
          🎤 대답 시작 ({sec}초)
        </button>
      ) : (
        <>
          <div className="mic-row">
            <button className="mic-btn on" onClick={stop}>
              <span className="mic-dot" /> 다 말했어요
            </button>
            <span className={`countdown ${left <= 10 ? 'hurry' : ''}`}>{left}초</span>
          </div>
          <div className="bar thin">
            <div style={{ width: `${(left / sec) * 100}%` }} />
          </div>
          <div className="live-text">{live || '듣는 중… 영어로 대답해 보세요'}</div>
        </>
      )}
      {err && <div className="bad-text small">{err}</div>}
    </div>
  )
}

function Interview({ topic, onExit }: { topic: InterviewTopic; onExit: () => void }) {
  const settings = useSettings()
  const stt = sttSupported()
  const [qi, setQi] = useState(0)
  const [answers, setAnswers] = useState<string[]>([])
  const [said, setSaid] = useState<string | null>(null)
  const [typed, setTyped] = useState('')
  const [showQ, setShowQ] = useState(false)
  const [fb, setFb] = useState<InterviewFeedback | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [startedAt] = useState(Date.now())
  const allDone = answers.length >= topic.questions.length
  const timer = useStudyTimer(!fb)
  const q = topic.questions[qi]

  useEffect(() => {
    if (allDone) return
    setSaid(null)
    setTyped('')
    setShowQ(false)
    const t = setTimeout(() => speak(q, 0.9, 'US'), 400)
    return () => clearTimeout(t)
  }, [qi, q, allDone])

  function accept(text: string) {
    const next = [...answers, text]
    setAnswers(next)
    if (qi + 1 < topic.questions.length) setQi(qi + 1)
    else void evaluate(next)
  }

  async function evaluate(list: string[]) {
    const qa = topic.questions.map((question, i) => ({ question, said: list[i] ?? '' }))
    const payload: InterviewPayload = { topic: topicName(topic), qa }
    if (!settings?.geminiKey) {
      await logSession({
        activity: 'conversation',
        startedAt,
        durationSec: timer.current,
        summary: `AI 인터뷰 · ${topic.ko} (평가 없이 연습)`,
        payload,
      })
      return
    }
    setBusy(true)
    setErr(null)
    try {
      const f = await gradeInterview(payload.topic, qa)
      setFb(f)
      for (const a of f.answers)
        for (const c of a.corrections)
          await recordMistake({
            kind: 'conversation',
            prompt: c.original,
            answer: c.fixed,
            userAnswer: c.original,
            note: [
              `질문: ${a.question}`,
              c.why,
              ...(c.parts ?? []).map((p) => `• ${p.from} → ${p.to} (${p.category}): ${p.why}`),
            ]
              .filter(Boolean)
              .join('\n'),
            category: c.category || '기타',
          })
      await logSession({
        activity: 'conversation',
        startedAt,
        durationSec: timer.current,
        correct: f.score,
        total: 5,
        summary: `AI 인터뷰 · ${topic.ko} · 고칠 곳 ${f.answers.reduce((n, a) => n + a.corrections.length, 0)}개`,
        payload: { ...payload, feedback: f },
      })
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  if (allDone)
    return (
      <div className="page">
        <header className="page-head">
          <h1>AI 인터뷰 · {topic.ko}</h1>
          <button className="btn ghost" onClick={onExit}>
            스피킹 처음으로
          </button>
        </header>
        {busy && <div className="card">AI가 대답을 평가하는 중이에요… 🤖</div>}
        {err && (
          <div className="card">
            <p className="bad-text">{err}</p>
            <button className="btn" onClick={() => evaluate(answers)}>
              다시 평가받기
            </button>
          </div>
        )}
        {fb ? (
          <section className="card window pink">
            <InterviewFeedbackBody fb={fb} />
          </section>
        ) : (
          !busy &&
          !err && (
            <section className="card window orange">
              <h2>인터뷰 끝! 🎙️</h2>
              <p className="muted">Gemini 키를 넣으면 대답마다 AI 평가와 모범 대답을 받을 수 있어요.</p>
              {topic.questions.map((qq, i) => (
                <div key={i} className="qa-block">
                  <b>Q{i + 1}. {qq}</b>
                  <div className="said">{answers[i] || '(대답 없음)'}</div>
                </div>
              ))}
            </section>
          )
        )}
        {(fb || (!busy && !settings?.geminiKey)) && (
          <div className="row">
            <button className="btn big" onClick={() => go('home')}>
              오늘의 루틴으로 →
            </button>
            <button className="btn ghost" onClick={onExit}>
              다른 주제로 한 번 더
            </button>
          </div>
        )}
      </div>
    )

  return (
    <div className="page">
      <header className="page-head">
        <h1>AI 인터뷰 · {topic.ko}</h1>
        <button className="btn ghost" onClick={onExit}>
          그만하기
        </button>
      </header>
      <div className="bar thin">
        <div style={{ width: `${(qi / topic.questions.length) * 100}%` }} />
      </div>
      <div className="card question window orange">
        <div className="q-head">
          <span className="tag">질문 {qi + 1} / {topic.questions.length}</span>
          <span className="muted">{topic.title}</span>
        </div>
        <div className="interviewer">
          <span className="interviewer-face">🧑‍🏫</span>
          <div className="bubble">
            {showQ ? q : <span className="muted">🔊 질문을 듣고 대답하세요</span>}
          </div>
        </div>
        <div className="listen-controls">
          <button className="btn ghost" onClick={() => speak(q, 0.9, 'US')}>
            🔊 질문 다시 듣기
          </button>
          <button className="btn ghost" onClick={() => speak(q, 0.65, 'US')}>
            🐢 천천히
          </button>
          <button className="btn ghost" onClick={() => setShowQ(!showQ)}>
            {showQ ? '질문 숨기기' : '질문 글로 보기'}
          </button>
        </div>

        {said == null ? (
          stt ? (
            <AnswerRecorder key={qi} onFinish={(t) => setSaid(t)} />
          ) : (
            <div className="recorder">
              <textarea rows={4} value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="음성 인식이 안 되는 브라우저예요. 소리 내어 말하면서 타이핑해 주세요." />
              <button className="btn" onClick={() => setSaid(typed)} disabled={!typed.trim()}>
                대답 완료
              </button>
            </div>
          )
        ) : (
          <div className="feedback">
            <div className="muted small">내 대답 (컴퓨터가 알아들은 것)</div>
            <div className="said">{said || '(알아들은 말이 없어요. 다시 대답해 보세요)'}</div>
            <div className="row">
              <button className="btn" onClick={() => accept(said)} disabled={!said.trim()}>
                {qi + 1 < topic.questions.length ? '다음 질문 →' : '끝내고 평가받기 →'}
              </button>
              <button className="btn ghost" onClick={() => setSaid(null)}>
                다시 대답하기
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/** 모범 답변을 라이팅/스피킹 복습으로 오답 노트에 담는 버튼 */
function SaveModelButtons({ question, answer, said }: { question: string; answer: string; said?: string }) {
  const saved = useLiveQuery(
    () =>
      db.mistakes
        .where('kind')
        .anyOf('writing', 'repeat')
        .filter((m) => m.category === MODEL_CATEGORY && m.answer === answer)
        .toArray(),
    [answer],
  )
  if (!saved) return null
  const has = (k: string) => saved.some((m) => m.kind === k)
  return (
    <div className="row save-model">
      <span className="muted small">오답 노트에 담기</span>
      <button
        className="btn ghost small-btn"
        disabled={has('writing')}
        onClick={() => saveModelAnswer('writing', question, answer, said)}
      >
        {has('writing') ? '✓ 라이팅에 담음' : '✍️ 라이팅으로 담기'}
      </button>
      <button
        className="btn ghost small-btn"
        disabled={has('repeat')}
        onClick={() => saveModelAnswer('speaking', question, answer, said)}
      >
        {has('repeat') ? '✓ 스피킹에 담음' : '🗣️ 스피킹으로 담기'}
      </button>
    </div>
  )
}

export function InterviewFeedbackBody({ fb }: { fb: InterviewFeedback }) {
  return (
    <>
      <div className="row spread">
        <h2>인터뷰 평가</h2>
        <span className="stars" title={`${fb.score} / 5`}>
          {'★'.repeat(fb.score)}
          <span className="off">{'★'.repeat(5 - fb.score)}</span>
          <span className="muted small"> {fb.score} / 5</span>
        </span>
      </div>
      <p>{fb.summary}</p>
      {fb.answers.map((a, i) => (
        <div key={i} className="qa-block">
          <b>
            Q{i + 1}. {a.question}
          </b>
          <div className="said">{a.said || '(대답 없음)'}</div>
          {a.feedback && <div>{a.feedback}</div>}
          {a.corrections.length > 0 && (
            <ul className="corrections plain">
              {a.corrections.map((c, j) => (
                <li key={j} className="sent-fix">
                  <div>
                    <span className="chip">{c.category}</span> <span className="bad-text strike">{c.original}</span>
                  </div>
                  <div className="good-text">→ {c.fixed}</div>
                  <div className="muted small">{c.why}</div>
                  {c.parts && c.parts.length > 0 && (
                    <ul className="fix-parts">
                      {c.parts.map((p, k) => (
                        <li key={k}>
                          <span className="bad-text">{p.from}</span> → <span className="good-text">{p.to}</span>{' '}
                          <span className="muted small">
                            ({p.category}) {p.why}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          )}
          {a.additions && a.additions.length > 0 && (
            <div className="add-lines">
              <span className="muted small">💬 이런 말을 덧붙였으면 더 좋았어요</span>
              {a.additions.map((x, j) => (
                <div key={j} className="add-line">
                  <div>
                    <b>+ {x.en}</b>
                    <button className="icon-btn" onClick={() => speak(x.en, 0.9)} title="듣기">
                      🔊
                    </button>
                  </div>
                  <div className="muted small">{x.ko}</div>
                  {x.why && <div className="small">👉 {x.why}</div>}
                </div>
              ))}
            </div>
          )}
          {a.upgraded && (
            <div className="model-answer upgraded">
              <span className="muted small">✨ 내 대답을 살린 추천 답변</span>
              <button className="icon-btn" onClick={() => speak(a.upgraded!, 0.9)} title="듣기">
                🔊
              </button>
              <div>{a.upgraded}</div>
              <SaveModelButtons question={a.question} answer={a.upgraded} said={a.said} />
            </div>
          )}
          {a.better && (
            <div className="model-answer">
              <span className="muted small">모범 대답</span>
              <button className="icon-btn" onClick={() => speak(a.better, 0.9)} title="듣기">
                🔊
              </button>
              <div>{a.better}</div>
              <SaveModelButtons question={a.question} answer={a.better} said={a.said} />
            </div>
          )}
        </div>
      ))}
      {fb.tips.length > 0 && (
        <>
          <h3>다음에 써 볼 대답 패턴</h3>
          <ul className="better">
            {fb.tips.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </>
      )}
      <p className="muted small">고칠 곳은 오답 노트에 들어가서 복습 때 다시 고쳐 말하게(쓰게) 돼요.</p>
    </>
  )
}
