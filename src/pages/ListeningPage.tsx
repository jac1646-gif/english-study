import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type ListenItem } from '../db/db'
import { go } from '../App'
import { generateListening } from '../ai/tasks'
import { DictationCard, ResponseCard } from '../components/ListeningCards'
import { addDays, today } from '../lib/date'
import { pickListenItems, markListened, dictationRateFrom } from '../lib/listening'
import { logSession } from '../lib/log'
import { atLevel, useSettings } from '../lib/settings'
import { hasUkVoice, type Accent } from '../lib/speech'
import { recordMistake } from '../lib/srs'
import { useStudyTimer } from '../lib/useStudyTimer'

type Tab = 'dictation' | 'response'
type AccentMode = 'mix' | Accent

const COUNT: Record<Tab, number> = { dictation: 10, response: 8 }
const TAB_LABEL: Record<Tab, string> = { dictation: '문장 받아쓰기', response: '응답 고르기' }

export function ListeningPage({ initialTab }: { initialTab?: string }) {
  const [tab, setTab] = useState<Tab>(initialTab === 'response' ? 'response' : 'dictation')
  const [accentMode, setAccentMode] = useState<AccentMode>('mix')
  const [run, setRun] = useState<{ tab: Tab; items: ListenItem[]; accents: Accent[] } | null>(null)

  async function start(t: Tab) {
    const items = await pickListenItems(t, COUNT[t])
    const uk = hasUkVoice()
    const accents = items.map((): Accent => {
      if (accentMode === 'mix') return uk && Math.random() < 0.4 ? 'UK' : 'US'
      return accentMode === 'UK' && !uk ? 'US' : accentMode
    })
    setRun({ tab: t, items, accents })
  }

  if (run)
    return (
      <Session
        key={run.items.map((i) => i.id).join(',')}
        {...run}
        onExit={() => setRun(null)}
        onAgain={() => start(run.tab)}
      />
    )

  return <StartScreen tab={tab} setTab={setTab} accentMode={accentMode} setAccentMode={setAccentMode} onStart={start} />
}

function StartScreen({
  tab,
  setTab,
  accentMode,
  setAccentMode,
  onStart,
}: {
  tab: Tab
  setTab: (t: Tab) => void
  accentMode: AccentMode
  setAccentMode: (a: AccentMode) => void
  onStart: (t: Tab) => void
}) {
  const settings = useSettings()
  const items = useLiveQuery(() => db.listening.toArray())
  const t = today()
  const recent = useLiveQuery(() => db.sessions.where('date').aboveOrEqual(addDays(t, -13)).toArray(), [t])
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  if (!items || !recent || !settings) return null

  const mine = items.filter((i) => i.type === tab && atLevel(i, settings.stage))
  const fresh = mine.filter((i) => i.seen === 0).length
  const seen = mine.reduce((a, i) => a + i.seen, 0)
  const right = mine.reduce((a, i) => a + i.correct, 0)
  const dict = dictationRateFrom(recent)
  const todayDone = recent.filter(
    (s) => s.date === t && s.activity === (tab === 'dictation' ? 'dictation' : 'listening'),
  ).length

  async function makeMore() {
    setBusy(true)
    setMsg(null)
    try {
      const n = await generateListening(tab, 10)
      setMsg(`새 문제 ${n}개를 만들었어요.`)
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page">
      <header className="page-head">
        <h1>리스닝</h1>
        <span className="muted">새 토플 유형 연습</span>
      </header>

      <div className="seg">
        {(['dictation', 'response'] as Tab[]).map((k) => (
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
            {k === 'dictation' ? '✍️ ' : '💬 '}
            {TAB_LABEL[k]}
          </button>
        ))}
      </div>

      <section className={`card window ${tab === 'dictation' ? 'blue' : 'orange'}`}>
        <h2>{TAB_LABEL[tab]}</h2>
        {tab === 'dictation' ? (
          <p>
            짧은 문장을 듣고 그대로 받아 써요. 단어별로 채점해서 <b>놓친 단어</b>를 빨간색으로 보여
            줘요. 소리와 철자를 연결하는 훈련이라 토플 리스닝의 기초 체력이 돼요.
          </p>
        ) : (
          <p>
            새 토플의 <b>Listen and Choose a Response</b> 유형이에요. 상대방의 말을 듣고 가장
            자연스러운 대답을 골라요. 같은 단어를 반복하는 보기, 비슷한 소리 보기 같은 함정에 주의!
          </p>
        )}
        <div className="chips">
          <span className="chip">
            한 번에 <b>{COUNT[tab]}문제</b>
          </span>
          <span className="chip">
            전체 <b>{mine.length}개</b> · 안 들은 문제 <b>{fresh}개</b>
          </span>
          {seen > 0 && (
            <span className="chip">
              지금까지 정답률 <b>{Math.round((right / seen) * 100)}%</b>
            </span>
          )}
          {tab === 'dictation' && (
            <span className="chip">
              최근 14일 단어 정확도{' '}
              <b>{dict.rate == null ? `${dict.total}/300단어 듣는 중` : `${Math.round(dict.rate * 100)}%`}</b>
            </span>
          )}
          {todayDone > 0 && <span className="chip">오늘 {todayDone}회 완료 ✅</span>}
        </div>

        <div className="field">
          <div className="muted small">발음</div>
          <div className="seg small-seg">
            {(
              [
                ['mix', '🌍 섞어서'],
                ['US', '🇺🇸 미국'],
                ['UK', '🇬🇧 영국'],
              ] as [AccentMode, string][]
            ).map(([k, l]) => (
              <button key={k} className={accentMode === k ? 'on' : ''} onClick={() => setAccentMode(k)}>
                {l}
              </button>
            ))}
          </div>
          {accentMode !== 'US' && !hasUkVoice() && (
            <div className="muted small">이 브라우저에는 영국 발음 목소리가 없어서 미국 발음으로 나와요.</div>
          )}
        </div>

        <div className="row">
          <button className="btn big" onClick={() => onStart(tab)} disabled={mine.length === 0}>
            {TAB_LABEL[tab]} 시작 →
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

      <p className="muted small">
        틀린 문제는 오답 노트에 모여서 1일 → 3일 → 7일 → 14일 뒤 &quot;오늘의 복습&quot;에 다시 나와요.
        소리는 브라우저에 내장된 목소리를 써요.
      </p>
    </div>
  )
}

function Session({
  tab,
  items,
  accents,
  onExit,
  onAgain,
}: {
  tab: Tab
  items: ListenItem[]
  accents: Accent[]
  onExit: () => void
  onAgain: () => void
}) {
  const [idx, setIdx] = useState(0)
  const [right, setRight] = useState(0)
  const [words, setWords] = useState({ matched: 0, total: 0 })
  const [startedAt] = useState(Date.now())
  const done = idx >= items.length
  const timer = useStudyTimer(!done)

  async function finish(r: number, w: { matched: number; total: number }) {
    if (tab === 'dictation')
      await logSession({
        activity: 'dictation',
        startedAt,
        durationSec: timer.current,
        correct: w.matched,
        total: w.total,
        summary: `받아쓰기 ${items.length}문장 (완벽 ${r}개)`,
      })
    else
      await logSession({
        activity: 'listening',
        startedAt,
        durationSec: timer.current,
        correct: r,
        total: items.length,
        summary: `응답 고르기 ${items.length}문제`,
      })
  }

  async function next(ok: boolean, user: string, w?: { matched: number; total: number }) {
    const it = items[idx]
    await markListened(it, ok)
    if (!ok)
      await recordMistake(
        tab === 'dictation'
          ? {
              kind: 'dictation',
              refId: it.id,
              prompt: it.text,
              answer: it.text,
              userAnswer: user,
              note: it.ko,
              category: '받아쓰기',
            }
          : {
              kind: 'response',
              refId: it.id,
              prompt: it.text,
              answer: it.answer!,
              userAnswer: user,
              note: it.why,
              category: '응답 고르기',
            },
      )
    const r = right + (ok ? 1 : 0)
    const nw = w ? { matched: words.matched + w.matched, total: words.total + w.total } : words
    setRight(r)
    setWords(nw)
    if (idx + 1 >= items.length) await finish(r, nw)
    setIdx(idx + 1)
  }

  if (done)
    return (
      <div className="page">
        <h1>{TAB_LABEL[tab]} 완료! 🎧</h1>
        <div className="card window green">
          {tab === 'dictation' ? (
            <>
              <div className="score">
                {Math.round((words.matched / Math.max(1, words.total)) * 100)}%
                <span className="muted"> 단어 정확도</span>
              </div>
              <p>
                {items.length}문장 중 <b>{right}문장</b>을 완벽하게 받아 썼어요. ({words.matched} /{' '}
                {words.total} 단어)
              </p>
            </>
          ) : (
            <div className="score">
              {right} / {items.length}
            </div>
          )}
          <p className="muted">
            {right < items.length ? '틀린 문제는 오답 노트에 들어갔고 내일 복습에 나와요.' : '전부 맞혔어요! 👏'}
          </p>
          <div className="row">
            <button className="btn big" onClick={() => go('home')}>
              다음 루틴으로 →
            </button>
            <button className="btn ghost" onClick={onAgain}>
              한 번 더
            </button>
            <button className="btn ghost" onClick={onExit}>
              리스닝 처음으로
            </button>
          </div>
        </div>
      </div>
    )

  const it = items[idx]
  return (
    <div className="page">
      <header className="page-head">
        <h1>리스닝 · {TAB_LABEL[tab]}</h1>
        <button className="btn ghost" onClick={onExit}>
          그만하기
        </button>
      </header>
      <div className="bar thin">
        <div style={{ width: `${(idx / items.length) * 100}%` }} />
      </div>
      {tab === 'dictation' ? (
        <DictationCard
          key={it.id}
          item={it}
          accent={accents[idx]}
          index={idx}
          total={items.length}
          onDone={(ok, u, r) => next(ok, u, r)}
        />
      ) : (
        <ResponseCard key={it.id} item={it} accent={accents[idx]} index={idx} total={items.length} onDone={next} />
      )}
    </div>
  )
}
