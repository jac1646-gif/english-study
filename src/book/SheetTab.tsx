import { useEffect, useRef, useState } from 'react'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { reviewSpeaking, type SpeakReview } from '../ai/bookTasks'
import { answersApart, type BookUnit, type SheetForm } from '../data/bookIndex'
import { startRecording, toWavBase64, warmMic, type Recording } from '../lib/recorder'
import { useSettings } from '../lib/settings'
import { FeedbackView } from '../pages/WritingPage'
import type { Sheet } from './bookDb'
import { answerName, isPicked, optionNames, orderSpot, pickedChips } from './grade'
import { pageImages, pageRange } from './pdf'
import { addStep, stepKey } from './plan'
import { countWords } from './SolveBar'
import type { SheetApi } from './useSheet'

export interface SheetProps {
  doc: PDFDocumentProxy
  page: number
  unit: BookUnit | null
  api: SheetApi
  /** 정답 쪽으로 가기 */
  goPage: (p: number) => void
  onGraded: (correct: number, total: number) => void
}

const FORMS: { form: SheetForm; label: string }[] = [
  { form: 'choice', label: 'A~D 고르기' },
  { form: 'text', label: '빈칸·문장' },
  { form: 'essay', label: '글쓰기' },
  { form: 'speak', label: '말하기' },
]

/** 답안지: 책 문제 번호에 맞춰 답을 적고 채점한다. 책 위에서 누른 답과 같은 것을 보여 준다 */
export function SheetTab(props: SheetProps) {
  const { page, unit, api } = props
  const { sheet, label } = api
  if (!sheet) return <NewSheet page={page} create={api.create} />
  return (
    <div className="bk-tab" key={sheet.key}>
      <div className="bk-mini-row spread">
        <b>
          {label} · {sheet.q[0] === sheet.q[1] ? `${sheet.q[0]}번` : `${sheet.q[0]}~${sheet.q[1]}번`}
        </b>
        {!unit && (
          <button className="link small" onClick={api.remove}>
            답안지 지우기
          </button>
        )}
      </div>
      {sheet.form === 'essay' ? (
        <Essay {...props} sheet={sheet} />
      ) : sheet.form === 'speak' ? (
        <Speak {...props} sheet={sheet} />
      ) : (
        <Answers {...props} sheet={sheet} />
      )}
    </div>
  )
}

/** 책 안내표에 없는 쪽: 번호를 직접 정한다 */
function NewSheet({ page, create }: { page: number; create: SheetApi['create'] }) {
  const [a, setA] = useState('1')
  const [b, setB] = useState('5')
  const [form, setForm] = useState<SheetForm>('choice')
  const from = Math.max(1, Math.floor(+a) || 1)
  const to = Math.min(from + 59, Math.max(from, Math.floor(+b) || from))
  return (
    <div className="bk-tab">
      <p className="muted small">{page}쪽 문제를 풀려면 번호와 답 적는 방식을 정해 주세요.</p>
      <div className="bk-mini-row">
        <input className="bk-num" inputMode="numeric" value={a} onChange={(e) => setA(e.target.value)} aria-label="시작 번호" />번부터
        <input className="bk-num" inputMode="numeric" value={b} onChange={(e) => setB(e.target.value)} aria-label="끝 번호" />번까지
      </div>
      <div className="seg small-seg">
        {FORMS.map((f) => (
          <button key={f.form} className={form === f.form ? 'on' : ''} onClick={() => setForm(f.form)}>
            {f.label}
          </button>
        ))}
      </div>
      <button className="btn" onClick={() => create({ q: [from, to], form })}>
        답안지 만들기
      </button>
    </div>
  )
}

function Answers({ unit, api, sheet, goPage }: SheetProps & { sheet: Sheet }) {
  const geminiKey = useSettings()?.geminiKey
  const [manual, setManual] = useState(false)
  const [key, setKey] = useState('')
  const { qs, filled, done, right, busy, msg, err, answer } = api
  const spotOf = (q: number) => (unit ? orderSpot(unit.from, unit.to, q) : null)
  const choices = qs.filter((q) => api.choice(q) && !unit?.free)
  // 단어 카드를 눌러 푼 문장은 정답을 글자로 견줄 수 없어서 맞음·틀림을 직접 누른다
  const picked = qs.filter((q) => isPicked(sheet.answers[q]))
  const byHand = (q: number) => !!unit?.free || picked.includes(q)
  const texts = qs.filter((q) => !api.choice(q) && !byHand(q))
  const names = optionNames(unit)
  const byKey = async (target: number[], choice: boolean) => {
    if (await api.gradeByKey(key, target, choice)) setKey('')
  }

  return (
    <>
      <div className="bk-sheet">
        {qs.map((q) => {
          const r = sheet.results[q]
          const choice = api.choice(q)
          const spot = isPicked(sheet.answers[q]) ? spotOf(q) : null
          return (
            <div key={q} className={`bk-q ${r ? (r.ok ? 'ok' : 'no') : ''}`}>
              <span className="bk-qn">{q}</span>
              {choice ? (
                <div className="bk-abcd">
                  {names.map((_, i) => String.fromCharCode(65 + i)).map((c, i) => (
                    <button
                      key={c}
                      className={`${sheet.answers[q] === c ? 'on' : ''} ${r && r.answer === c ? 'right' : ''}`}
                      disabled={!!r}
                      onClick={() => answer(q, sheet.answers[q] === c ? '' : c)}
                      aria-label={`${q}번 ${names[i]}`}
                    >
                      {names[i]}
                    </button>
                  ))}
                </div>
              ) : spot ? (
                <span className="small">
                  단어 {pickedChips(sheet.answers[q], spot[1].length).filter(Boolean).length}/{spot[1].length}개 놓음{' '}
                  {!r && (
                    <button className="link small" onClick={() => answer(q, '')}>
                      지우기
                    </button>
                  )}
                </span>
              ) : (
                <input
                  value={sheet.answers[q] ?? ''}
                  readOnly={!!r}
                  onChange={(e) => answer(q, e.target.value)}
                  aria-label={`${q}번 답`}
                  placeholder={(unit?.textQ && !unit.free) || unit?.id.startsWith('r1') ? '빠진 글자' : '답'}
                  autoCapitalize="off"
                  spellCheck={false}
                />
              )}
              {r && (
                <button className="bk-ox" title="채점 결과 바꾸기" onClick={() => api.mark(q, !r.ok)}>
                  {r.ok ? '⭕' : '❌'}
                </button>
              )}
              {!r && manual && byHand(q) && !!sheet.answers[q]?.trim() && (
                <span className="bk-mini-row">
                  <button className="btn ghost small-btn" onClick={() => api.mark(q, true)}>맞음</button>
                  <button className="btn ghost small-btn" onClick={() => api.mark(q, false)}>틀림</button>
                </span>
              )}
              {r && (!r.ok || r.why) && (
                <div className="bk-why small">
                  {!r.ok && r.answer && <b>{unit?.open ? '예시' : '정답'} {answerName(r.answer, choice, unit)} · </b>}
                  {r.why}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {msg && <p className="good-text small">{msg}</p>}
      {err && <p className="bad-text small">{err}</p>}
      {done.length > 0 && (
        <div className="bk-mini-row">
          <b>
            {right} / {done.length}
          </b>
          <button className="btn ghost small-btn" onClick={api.reset}>
            처음부터 다시 풀기
          </button>
        </div>
      )}
      {done.length < qs.length && (
        <>
          <div className="bk-mini-row">
            <button className="btn" onClick={api.gradeAi} disabled={busy || !geminiKey || filled.length <= done.length}>
              {busy ? '채점하는 중…' : `AI로 채점·해설 (${filled.length - done.length}문제)`}
            </button>
            <button className="btn ghost" onClick={() => setManual(!manual)}>
              직접 채점
            </button>
          </div>
          {!geminiKey && <p className="muted small">AI 채점은 설정에 Gemini 키를 넣으면 쓸 수 있어요. 직접 채점은 키 없이도 돼요.</p>}
          {manual && (
            <div className="bk-note-box">
              {unit && answersApart(unit) && (
                <button className="btn ghost small-btn" onClick={() => goPage(unit.ans[0])}>
                  정답 쪽 펴기
                </button>
              )}
              <p className="small">정답 쪽을 보고 정답을 차례대로 적어 주세요. 객관식은 BCAD처럼 붙여 써도 되고, 글자 답은 쉼표로 나눠요.{(picked.length > 0 || unit?.free) && ' 글이나 눌러서 만든 문장은 위에서 맞음·틀림을 눌러 주세요.'}</p>
              <textarea rows={2} value={key} onChange={(e) => setKey(e.target.value)} placeholder={choices.length ? `예: ${unit?.opts ? choices.map((_, i) => names[(i * 2 + 1) % names.length]).join('') : 'BCADBACD'.slice(0, Math.min(8, choices.length))}` : '예: cting, th, ence'} />
              <div className="bk-mini-row">
                {choices.length > 0 && (
                  <button className="btn small-btn" onClick={() => byKey(choices, true)}>
                    객관식 {choices[0]}~{choices[choices.length - 1]}번 채점
                  </button>
                )}
                {texts.length > 0 && (
                  <button className="btn small-btn" onClick={() => byKey(texts, false)}>
                    글자 답 {texts[0]}~{texts[texts.length - 1]}번 채점
                  </button>
                )}
              </div>
            </div>
          )}
        </>
      )}
      {unit && answersApart(unit) && done.length > 0 && (
        <button className="btn ghost small-btn" onClick={() => goPage(unit.ans[0])}>
          해설 쪽 보기
        </button>
      )}
    </>
  )
}

function Essay({ unit, api, sheet, goPage }: SheetProps & { sheet: Sheet }) {
  const q = sheet.q[0]
  const text = sheet.answers[q] ?? ''
  const { fb, err, busy } = api
  const words = countWords(text)
  return (
    <>
      <textarea className="bk-essay" rows={12} value={text} onChange={(e) => api.answer(q, e.target.value)} placeholder="책의 글 상자나 여기에 영어로 써 보세요. 두 곳은 이어져 있어요." spellCheck={false} />
      <div className="bk-mini-row">
        <span className="muted small">{words}단어</span>
        <button className="btn" onClick={api.checkEssay} disabled={busy || words < 5}>
          {busy ? '첨삭하는 중…' : 'AI 첨삭 받기'}
        </button>
        {unit && (
          <button className="btn ghost small-btn" onClick={() => goPage(unit.ans[0])}>
            모범 답안 쪽
          </button>
        )}
      </div>
      {err && <p className="bad-text small">{err}</p>}
      {fb && <FeedbackView fb={fb} />}
    </>
  )
}

function Speak({ doc, unit, sheet, goPage }: SheetProps & { sheet: Sheet }) {
  const qs = pageRange(sheet.q[0], sheet.q[1])
  const [q, setQ] = useState(qs[0])
  const [phase, setPhase] = useState<'idle' | 'wait' | 'rec'>('idle')
  const [took, setTook] = useState(0)
  const [recs, setRecs] = useState<Record<number, Recording>>({})
  const [revs, setRevs] = useState<Record<number, SpeakReview>>({})
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const job = useRef<ReturnType<typeof startRecording> | null>(null)
  const all = useRef(recs)
  all.current = recs

  useEffect(() => {
    const release = warmMic()
    return () => {
      void job.current?.stop()
      release()
      Object.values(all.current).forEach((r) => URL.revokeObjectURL(r.url))
    }
  }, [])
  useEffect(() => {
    if (phase !== 'rec') return
    const at = Date.now()
    const t = setInterval(() => setTook(Math.floor((Date.now() - at) / 1000)), 250)
    return () => clearInterval(t)
  }, [phase])

  async function start() {
    setErr(null)
    setTook(0)
    setPhase('wait')
    const r = startRecording()
    job.current = r
    if (await r.ready) setPhase('rec')
    else {
      job.current = null
      setPhase('idle')
      setErr('마이크를 열지 못했어요. 브라우저 주소창에서 마이크를 허용해 주세요.')
    }
  }
  async function stop() {
    const r = await job.current?.stop()
    job.current = null
    setPhase('idle')
    if (!r) return
    setRecs((x) => ({ ...x, [q]: r }))
    if (unit) void addStep(stepKey(unit.id, q))
  }
  async function review() {
    setBusy(true)
    setErr(null)
    try {
      const pages = unit ? pageRange(...unit.ans) : pageRange(sheet.from, sheet.to)
      const images = await pageImages(doc, pages)
      const out = await reviewSpeaking(images, { mime: 'audio/wav', base64: await toWavBase64(recs[q].blob) }, q)
      setRevs((x) => ({ ...x, [q]: out }))
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const rec = recs[q]
  const rev = revs[q]
  return (
    <>
      <div className="bk-mini-row">
        {qs.map((n) => (
          <button key={n} className={`btn small-btn ${n === q ? '' : 'ghost'}`} disabled={phase !== 'idle' || busy} onClick={() => setQ(n)}>
            {n}번{recs[n] ? ' ✓' : ''}
          </button>
        ))}
      </div>
      <p className="muted small">위 음성 칸에서 문제를 듣고, 바로 녹음해 보세요. 시험에서는 따라 말하기 8~12초, 인터뷰 45초예요.</p>
      <div className="bk-mini-row">
        {phase === 'rec' ? (
          <button className="btn pink" onClick={stop}>
            ■ 다 말했어요 ({took}초)
          </button>
        ) : (
          <button className="btn" onClick={start} disabled={phase === 'wait' || busy}>
            {phase === 'wait' ? '마이크 여는 중…' : rec ? '🎤 다시 녹음' : '🎤 녹음 시작'}
          </button>
        )}
        {rec && phase === 'idle' && (
          <button className="btn ghost" onClick={review} disabled={busy}>
            {busy ? '듣는 중…' : 'AI에게 봐 달라기'}
          </button>
        )}
      </div>
      {rec && <audio controls src={rec.url} className="bk-myrec" aria-label="내 녹음" />}
      {err && <p className="bad-text small">{err}</p>}
      {rev && (
        <div className="bk-note-box small">
          <p><b>들린 말</b> {rev.heard || '(말소리가 들리지 않았어요)'}</p>
          <p><b>잘한 점</b> {rev.good}</p>
          <p><b>고칠 점</b> {rev.fix}</p>
          <p><b>이렇게 말해 보세요</b> {rev.better}</p>
        </div>
      )}
      {unit && (
        <button className="btn ghost small-btn" onClick={() => goPage(unit.ans[0])}>
          대본·모범 답안 쪽
        </button>
      )}
    </>
  )
}
