import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type SentenceItem } from '../db/db'
import { go } from '../App'
import { correctWriting, generateSentences, type WritingFeedback } from '../ai/tasks'
import { BuildSentenceCard } from '../components/BuildSentenceCard'
import { DIARY_PROMPTS as DIARY_1, EMAIL_PROMPTS as EMAIL_1 } from '../data/writing'
import { DIARY_PROMPTS_2, EMAIL_PROMPTS_2 } from '../data/intermediateContent'
import { DISCUSSIONS, EMAIL_PROMPTS_1_C, EMAIL_PROMPTS_2_C } from '../data/toefl2026'
import { addDays, formatKoDate, today } from '../lib/date'
import { logSession } from '../lib/log'
import { speak } from '../lib/speech'
import { atLevel, useSettings } from '../lib/settings'
import { recordMistake } from '../lib/srs'
import { useStudyTimer } from '../lib/useStudyTimer'
import { markSentence, pickSentences, sentenceRateFrom } from '../lib/writing'

type Tab = 'build' | 'compose'
const BUILD_COUNT = 10
const EMAILS = { 1: [...EMAIL_1, ...EMAIL_PROMPTS_1_C], 2: [...EMAIL_PROMPTS_2, ...EMAIL_PROMPTS_2_C] }

export function WritingPage({ initialTab }: { initialTab?: string }) {
  const [tab, setTab] = useState<Tab>(initialTab === 'compose' || initialTab === 'discussion' ? 'compose' : 'build')
  const [run, setRun] = useState<SentenceItem[] | null>(null)

  if (run)
    return (
      <BuildSession
        key={run.map((r) => r.id).join(',')}
        items={run}
        onExit={() => setRun(null)}
        onAgain={async () => setRun(await pickSentences(BUILD_COUNT))}
      />
    )

  return (
    <div className="page">
      <header className="page-head">
        <h1>라이팅</h1>
        <span className="muted">새 토플 유형 연습</span>
      </header>
      <div className="seg">
        <button className={tab === 'build' ? 'on' : ''} onClick={() => setTab('build')}>
          🧩 문장 만들기
        </button>
        <button className={tab === 'compose' ? 'on' : ''} onClick={() => setTab('compose')}>
          ✉️ 이메일·토론·일기 첨삭
        </button>
      </div>
      {tab === 'build' ? (
        <BuildStart onStart={async () => setRun(await pickSentences(BUILD_COUNT))} />
      ) : (
        <Compose initialKind={initialTab === 'discussion' ? 'discussion' : 'email'} />
      )}
    </div>
  )
}

/* ───────── 문장 만들기 ───────── */

function BuildStart({ onStart }: { onStart: () => void }) {
  const settings = useSettings()
  const all = useLiveQuery(() => db.sentences.toArray())
  const t = today()
  const recent = useLiveQuery(() => db.sessions.where('date').aboveOrEqual(addDays(t, -13)).toArray(), [t])
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  if (!all || !recent || !settings) return null
  const items = all.filter((x) => atLevel(x, settings.stage))
  const fresh = items.filter((i) => i.seen === 0).length
  const rate = sentenceRateFrom(recent)
  const todayDone = recent.filter((s) => s.date === t && s.activity === 'sentence').length

  async function makeMore() {
    setBusy(true)
    setMsg(null)
    try {
      setMsg(`새 문제 ${await generateSentences(10)}개를 만들었어요.`)
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="card window green">
      <h2>문장 만들기 (Build a Sentence)</h2>
      <p>
        새 토플 라이팅 첫 유형이에요. 상대방의 말을 보고, 섞여 있는 단어 카드를 순서대로 눌러 알맞은 대답
        문장을 만들어요. <b>영어 어순</b>(주어 → 동사 → 나머지)과 조동사·시제·전치사 감각을 기르는 연습이에요.
      </p>
      <div className="chips">
        <span className="chip">
          한 번에 <b>{BUILD_COUNT}문제</b>
        </span>
        <span className="chip">
          전체 <b>{items.length}개</b> · 안 푼 문제 <b>{fresh}개</b>
        </span>
        <span className="chip">
          최근 14일 정답률{' '}
          <b>{rate.rate == null ? `${rate.total}/20문제 푸는 중` : `${Math.round(rate.rate * 100)}%`}</b>
        </span>
        {todayDone > 0 && <span className="chip">오늘 {todayDone}회 완료 ✅</span>}
      </div>
      <div className="row">
        <button className="btn big" onClick={onStart} disabled={items.length === 0}>
          문장 만들기 시작 →
        </button>
        {settings.geminiKey ? (
          <button className="btn ghost" onClick={makeMore} disabled={busy}>
            {busy ? 'AI가 만드는 중…' : '🤖 AI로 새 문제 10개 만들기'}
          </button>
        ) : (
          <span className="muted small">설정에서 Gemini 키를 넣으면 AI로 새 문제를 계속 만들 수 있어요.</span>
        )}
      </div>
      {msg && <p className="small">{msg}</p>}
    </section>
  )
}

function BuildSession({
  items,
  onExit,
  onAgain,
}: {
  items: SentenceItem[]
  onExit: () => void
  onAgain: () => void
}) {
  const [idx, setIdx] = useState(0)
  const [right, setRight] = useState(0)
  const [startedAt] = useState(Date.now())
  const done = idx >= items.length
  const timer = useStudyTimer(!done)

  async function next(ok: boolean, user: string) {
    // 문제 오류 확인으로 방금 고쳤을 수 있으니 저장된 내용을 다시 읽는다
    const it = (await db.sentences.get(items[idx].id!)) ?? items[idx]
    await markSentence(it, ok)
    if (!ok)
      await recordMistake({
        kind: 'sentence',
        refId: it.id,
        prompt: it.context,
        answer: it.answer,
        userAnswer: user,
        note: it.ko,
        category: '어순',
      })
    const r = right + (ok ? 1 : 0)
    setRight(r)
    if (idx + 1 >= items.length)
      await logSession({
        activity: 'sentence',
        startedAt,
        durationSec: timer.current,
        correct: r,
        total: items.length,
        summary: `문장 만들기 ${items.length}문제`,
      })
    setIdx(idx + 1)
  }

  if (done)
    return (
      <div className="page">
        <h1>문장 만들기 완료! 🧩</h1>
        <div className="card window green">
          <div className="score">
            {right} / {items.length}
          </div>
          <p className="muted">
            {right < items.length ? '틀린 문장은 오답 노트에 들어갔고 내일 복습에 나와요.' : '전부 맞혔어요! 👏'}
          </p>
          <div className="row">
            <button className="btn big" onClick={() => go('writing', { tab: 'compose' })}>
              이메일·토론 쓰기로 →
            </button>
            <button className="btn ghost" onClick={onAgain}>
              한 번 더
            </button>
            <button className="btn ghost" onClick={() => go('home')}>
              오늘의 루틴
            </button>
          </div>
        </div>
      </div>
    )

  return (
    <div className="page">
      <header className="page-head">
        <h1>라이팅 · 문장 만들기</h1>
        <button className="btn ghost" onClick={onExit}>
          그만하기
        </button>
      </header>
      <div className="bar thin">
        <div style={{ width: `${(idx / items.length) * 100}%` }} />
      </div>
      <BuildSentenceCard key={items[idx].id} item={items[idx]} index={idx} total={items.length} onDone={next} />
    </div>
  )
}

/* ───────── 이메일·토론·일기 첨삭 ───────── */

type ComposeKind = 'email' | 'discussion' | 'diary'
const KIND_KO: Record<ComposeKind, string> = { email: '이메일', discussion: '학술 토론', diary: '일기' }

interface WritingPayload {
  kind: ComposeKind
  title: string
  text: string
  feedback: WritingFeedback
}

function countWords(s: string) {
  return s.trim() ? s.trim().split(/\s+/).length : 0
}

/** 아직 안 써 본 주제의 번호 (다 써 봤으면 아무거나) */
function freshIndex(titles: string[], done: Set<string>): number {
  const left = titles.map((_, i) => i).filter((i) => !done.has(titles[i]))
  const from = left.length ? left : titles.map((_, i) => i)
  return from[Math.floor(Math.random() * from.length)]
}

function Compose({ initialKind }: { initialKind: ComposeKind }) {
  const settings = useSettings()
  const [kind, setKind] = useState<ComposeKind>(initialKind)
  const hi = (settings?.stage ?? 1) >= 2
  const EMAIL_PROMPTS = EMAILS[hi ? 2 : 1]
  const DIARY_PROMPTS = hi ? DIARY_PROMPTS_2 : DIARY_1
  const [ei, setEi] = useState(0)
  const [di, setDi] = useState(() => Math.floor(Math.random() * 100))
  const [ti, setTi] = useState(0)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [fb, setFb] = useState<WritingFeedback | null>(null)
  const [startedAt, setStartedAt] = useState(Date.now())
  const timer = useStudyTimer(!fb)
  const past = useLiveQuery(() =>
    db.sessions.where('activity').equals('writing').reverse().sortBy('startedAt'),
  )

  // 처음 열 때와 새 글을 쓸 때, 안 써 본 주제부터 보여 준다
  function pickFresh() {
    const done = new Set((past ?? []).map((s) => (s.payload as WritingPayload | undefined)?.title ?? ''))
    setEi(freshIndex(EMAIL_PROMPTS.map((x) => x.title), done))
    setTi(freshIndex(DISCUSSIONS.map((x) => x.title), done))
  }
  const loaded = !!past && !!settings
  useEffect(() => {
    if (loaded) pickFresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded])

  const disc = DISCUSSIONS[ti % DISCUSSIONS.length]
  const email = EMAIL_PROMPTS[ei % EMAIL_PROMPTS.length]
  const diary = DIARY_PROMPTS[di % DIARY_PROMPTS.length]
  const words = countWords(text)
  // 시험 목표는 이메일·토론 모두 100단어. 기초 단계는 조금 낮춰 시작한다
  const minWords = kind === 'diary' ? 25 : kind === 'email' ? (hi ? 100 : 60) : hi ? 100 : 70
  const title = kind === 'email' ? email.title : kind === 'discussion' ? disc.title : diary

  function reset() {
    setText('')
    setFb(null)
    setErr(null)
    setStartedAt(Date.now())
    pickFresh()
  }

  async function submit() {
    setBusy(true)
    setErr(null)
    try {
      const f = await correctWriting(
        text,
        kind === 'email'
          ? { kind: 'email', situation: email.situation, points: email.points }
          : kind === 'discussion'
            ? { kind: 'discussion', question: disc.professor, posts: disc.posts.map((p) => p.text) }
            : { kind: 'diary', topic: diary },
      )
      setFb(f)
      for (const c of f.corrections)
        await recordMistake({
          kind: 'writing',
          prompt: c.original,
          answer: c.fixed,
          note: c.why,
          category: c.category || '기타',
        })
      const payload: WritingPayload = { kind, title, text, feedback: f }
      await logSession({
        activity: 'writing',
        startedAt,
        durationSec: timer.current,
        correct: f.score,
        total: 5,
        summary: `${KIND_KO[kind]} ${words}단어 · 고칠 곳 ${f.corrections.length}개`,
        payload,
      })
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  if (!settings) return null

  return (
    <>
      <section className="card window orange">
        <h2>{kind === 'email' ? '이메일 쓰기 (Write an Email)' : kind === 'discussion' ? '학술 토론 글쓰기 (Academic Discussion)' : '영어 일기'}</h2>
        <div className="seg small-seg">
          <button className={kind === 'email' ? 'on' : ''} onClick={() => !fb && setKind('email')} disabled={!!fb}>
            ✉️ 이메일
          </button>
          <button className={kind === 'discussion' ? 'on' : ''} onClick={() => !fb && setKind('discussion')} disabled={!!fb}>
            💬 학술 토론
          </button>
          <button className={kind === 'diary' ? 'on' : ''} onClick={() => !fb && setKind('diary')} disabled={!!fb}>
            📔 일기
          </button>
        </div>

        {kind === 'email' ? (
          <div className="prompt-box">
            <div className="row spread">
              <b>{email.title}</b>
              {!fb && (
                <button className="btn ghost small-btn" onClick={() => setEi(((ei % EMAIL_PROMPTS.length) + 1) % EMAIL_PROMPTS.length)}>
                  다른 상황 ↻
                </button>
              )}
            </div>
            <div className="prompt-en">{email.situation}</div>
            <div className="muted small">꼭 넣을 내용</div>
            <ul className="points">
              {email.points.map((p, i) => {
                const st = fb?.points?.[i]
                return (
                  <li key={p}>
                    {st ? (st.done ? '✅ ' : '❌ ') : '• '}
                    {p}
                  </li>
                )
              })}
            </ul>
          </div>
        ) : kind === 'discussion' ? (
          <div className="prompt-box">
            <div className="row spread">
              <b>{disc.title}</b>
              {!fb && (
                <button className="btn ghost small-btn" onClick={() => setTi((ti + 1) % DISCUSSIONS.length)}>
                  다른 주제 ↻
                </button>
              )}
            </div>
            <div className="muted small">
              Your professor is teaching a class on {disc.course}. Write a post responding to the professor&apos;s question.
            </div>
            <div className="mock-prof">
              <b>Professor</b>
              <p>{disc.professor}</p>
            </div>
            {disc.posts.map((p) => (
              <div key={p.name} className="mock-post">
                <b>{p.name}</b>
                <p>{p.text}</p>
              </div>
            ))}
            <details className="frame-help">
              <summary>💭 아이디어가 안 떠오를 때</summary>
              <ul>
                <li>
                  {disc.posts[0].name} 쪽 근거: {disc.hint[0]}
                </li>
                <li>
                  {disc.posts[1].name} 쪽 근거: {disc.hint[1]}
                </li>
              </ul>
            </details>
          </div>
        ) : (
          <div className="prompt-box">
            <div className="row spread">
              <b>{diary}</b>
              {!fb && (
                <button className="btn ghost small-btn" onClick={() => setDi(((di % DIARY_PROMPTS.length) + 1) % DIARY_PROMPTS.length)}>
                  다른 주제 ↻
                </button>
              )}
            </div>
          </div>
        )}

        {kind !== 'diary' && <FrameHelp kind={kind} />}

        <textarea
          rows={9}
          value={text}
          disabled={!!fb || busy}
          onChange={(e) => setText(e.target.value)}
          placeholder={
            kind === 'email'
              ? 'Dear Professor Kim,\n\nI am writing to ...\n\nBest regards,\n(이름)'
              : kind === 'discussion'
                ? 'I agree with ... that ... However, I think ...'
                : 'Today I ...'
          }
        />
        <div className="row spread">
          <span className={`small ${words >= minWords ? 'good-text' : 'muted'}`}>
            {words}단어 {words < minWords && `· ${minWords}단어 이상 써 보세요`}
          </span>
          {!fb &&
            (settings.geminiKey ? (
              <button className="btn big" onClick={submit} disabled={busy || words < 5}>
                {busy ? 'AI가 첨삭하는 중…' : 'AI 첨삭 받기 →'}
              </button>
            ) : (
              <span className="muted small">
                첨삭은 AI가 해요. <a href="#/settings">설정</a>에서 Gemini 키를 넣어 주세요.
              </span>
            ))}
        </div>
        {err && <p className="bad-text small">{err}</p>}
      </section>

      {fb && <FeedbackView fb={fb} onNew={reset} />}

      {past && past.length > 0 && (
        <section className="card">
          <h2>지난 첨삭</h2>
          <div className="past-list">
            {past.slice(0, 10).map((s) => {
              const p = s.payload as WritingPayload | undefined
              if (!p?.feedback) return null
              return (
                <details key={s.id} className="past-item">
                  <summary>
                    <span className="muted small">{formatKoDate(s.date)}</span> <b>{p.title}</b>{' '}
                    <span className="chip">
                      {p.feedback.score}/5 · 고칠 곳 {p.feedback.corrections.length}개
                    </span>
                  </summary>
                  <div className="past-body">
                    <div className="muted small">내가 쓴 글</div>
                    <pre className="essay">{p.text}</pre>
                    <div className="muted small">고친 글</div>
                    <pre className="essay good">{p.feedback.corrected}</pre>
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

/** 글의 뼈대: 막힐 때 펼쳐 보는 문장 틀 */
const FRAMES: Record<'email' | 'discussion', { step: string; en: string }[]> = {
  email: [
    { step: '인사', en: 'Dear Professor Kim, / Hi Jenny,' },
    { step: '쓰는 이유 한 문장', en: "I'm writing to let you know that ... / I have a quick question about ..." },
    { step: '첫째 내용 + 자세히', en: 'Last Friday, I ... Because of this, ...' },
    { step: '둘째 내용 + 자세히', en: 'On top of that, ... / What I liked most was ...' },
    { step: '셋째 내용 (부탁·제안)', en: 'Would it be possible to ...? / How about ...?' },
    { step: '마무리', en: 'Thank you for your time. / I look forward to hearing from you.' },
  ],
  discussion: [
    { step: '다른 학생 의견 받기', en: "I see Elena's point that ... / Victor makes a good point, but ..." },
    { step: '내 의견 분명히', en: 'In my view, ... / I strongly believe that ...' },
    { step: '새로운 이유', en: 'The main reason is that ... / What nobody has mentioned yet is ...' },
    { step: '구체적인 예', en: 'For example, when I was in high school, ...' },
    { step: '그 결과', en: 'As a result, ... / That experience taught me that ...' },
    { step: '한 줄 마무리', en: "That's why I think ... / For these reasons, ..." },
  ],
}

function FrameHelp({ kind }: { kind: 'email' | 'discussion' }) {
  return (
    <details className="frame-help">
      <summary>🧱 글 뼈대 보기 ({kind === 'email' ? '시험에서는 7분' : '시험에서는 10분'}, 100단어 이상)</summary>
      <ol>
        {FRAMES[kind].map((f) => (
          <li key={f.step}>
            <b>{f.step}</b> <span className="muted">{f.en}</span>
          </li>
        ))}
      </ol>
      <p className="muted small">그대로 외우기보다 내 이야기로 바꿔 써 보세요. 마지막 1분은 주어·동사와 철자를 다시 봐요.</p>
    </details>
  )
}

export function FeedbackView({ fb, onNew }: { fb: WritingFeedback; onNew?: () => void }) {
  return (
    <section className="card window pink">
      <div className="row spread">
        <h2>첨삭 결과</h2>
        <span className="stars" title={`${fb.score} / 5`}>
          {'★'.repeat(fb.score)}
          <span className="off">{'★'.repeat(5 - fb.score)}</span>
          <span className="muted small"> {fb.score} / 5</span>
        </span>
      </div>
      <p>{fb.summary}</p>

      {fb.corrections.length > 0 ? (
        <>
          <h3>고칠 곳 {fb.corrections.length}개</h3>
          <ol className="corrections">
            {fb.corrections.map((c, i) => (
              <li key={i}>
                <span className="chip">{c.category}</span>
                <div className="bad-text strike">{c.original}</div>
                <div className="good-text">→ {c.fixed}</div>
                <div className="muted small">{c.why}</div>
              </li>
            ))}
          </ol>
          <p className="muted small">고칠 곳은 오답 노트에 들어가서 복습 때 다시 고쳐 쓰게 돼요.</p>
        </>
      ) : (
        <p className="good-text">틀린 문장이 없어요! 👏</p>
      )}

      <h3>고친 글</h3>
      <pre className="essay good">{fb.corrected}</pre>

      {fb.natural && fb.natural.length > 0 && (
        <>
          <h3>🗣️ 더 자연스러운 표현</h3>
          <p className="muted small">틀린 건 아니지만 원어민이라면 이렇게 쓸 거예요.</p>
          <ol className="corrections natural-list">
            {fb.natural.map((x, i) => (
              <li key={i}>
                <div className="muted">{x.original}</div>
                <div className="good-text">
                  → <b>{x.natural}</b>
                  <button className="icon-btn" onClick={() => speak(x.natural, 0.9)} title="듣기">
                    🔊
                  </button>
                </div>
                <div className="small">{x.why}</div>
              </li>
            ))}
          </ol>
        </>
      )}
      {fb.naturalText && fb.naturalText.trim() !== fb.corrected.trim() && (
        <details className="natural-text">
          <summary>✨ 원어민이 쓴 것처럼 다듬은 전체 글 보기</summary>
          <pre className="essay">{fb.naturalText}</pre>
        </details>
      )}

      {fb.better.length > 0 && (
        <>
          <h3>써 보면 좋은 표현</h3>
          <ul className="better">
            {fb.better.map((b, i) => (
              <li key={i}>
                <b>{b.expression}</b> <span className="muted">— {b.ko}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      {onNew && (
        <div className="row">
          <button className="btn big" onClick={() => go('home')}>
            오늘의 루틴으로 →
          </button>
          <button className="btn ghost" onClick={onNew}>
            새 글 쓰기
          </button>
        </div>
      )}
    </section>
  )
}
