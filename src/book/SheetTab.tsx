import { useEffect, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { correctWriting, type WritingFeedback } from '../ai/tasks'
import { gradeSheet, reviewSpeaking, type SpeakReview } from '../ai/bookTasks'
import type { BookUnit, SheetForm } from '../data/bookIndex'
import { db } from '../db/db'
import { startRecording, toWavBase64, warmMic, type Recording } from '../lib/recorder'
import { useSettings } from '../lib/settings'
import { FeedbackView } from '../pages/WritingPage'
import { bookDb, type Sheet } from './bookDb'
import { isChoice, sameBookAnswer, saveBookMistake, splitKey } from './grade'
import { pageImages, pageRange } from './pdf'

export interface SheetProps {
  doc: PDFDocumentProxy
  page: number
  unit: BookUnit | null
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

const qList = (s: Sheet) => pageRange(s.q[0], s.q[1])

/** 답안지: 책 문제 번호에 맞춰 답을 적고 채점한다 */
export function SheetTab(props: SheetProps) {
  const { page, unit } = props
  const own = useLiveQuery(
    async () => (await bookDb.sheets.get(unit ? unit.id : `p${page}`)) ?? null,
    [unit?.id, unit ? 0 : page],
  )
  if (own === undefined) return null
  if (!unit && !own) return <NewSheet page={page} />
  const sheet: Sheet = own ?? {
    key: unit!.id, from: unit!.from, to: unit!.to, q: unit!.q, form: unit!.form, answers: {}, results: {},
  }
  const label = unit?.label ?? `책 ${page}쪽 문제`
  return (
    <div className="bk-tab" key={sheet.key}>
      <div className="bk-mini-row spread">
        <b>
          {label} {sheet.q[0] === sheet.q[1] ? `${sheet.q[0]}번` : `${sheet.q[0]}~${sheet.q[1]}번`}
        </b>
        {!unit && (
          <button className="link small" onClick={() => bookDb.sheets.delete(sheet.key)}>
            답안지 지우기
          </button>
        )}
      </div>
      {sheet.form === 'essay' ? (
        <Essay {...props} sheet={sheet} label={label} />
      ) : sheet.form === 'speak' ? (
        <Speak {...props} sheet={sheet} />
      ) : (
        <Answers {...props} sheet={sheet} label={label} />
      )}
    </div>
  )
}

/** 책 안내표에 없는 쪽: 번호를 직접 정한다 */
function NewSheet({ page }: { page: number }) {
  const [a, setA] = useState('1')
  const [b, setB] = useState('5')
  const [form, setForm] = useState<SheetForm>('choice')
  const from = Math.max(1, Math.floor(+a) || 1)
  const to = Math.min(from + 59, Math.max(from, Math.floor(+b) || from))
  return (
    <div className="bk-tab">
      <p className="muted small">이 쪽 문제를 풀려면 번호와 답 적는 방식을 정해 주세요.</p>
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
      <button className="btn" onClick={() => bookDb.sheets.put({ key: `p${page}`, from: page, to: page, q: [from, to], form, answers: {}, results: {} })}>
        답안지 만들기
      </button>
    </div>
  )
}

function Answers({ doc, unit, sheet, label, goPage, onGraded }: SheetProps & { sheet: Sheet; label: string }) {
  const geminiKey = useSettings()?.geminiKey
  const [mode, setMode] = useState<'solve' | 'manual'>('solve')
  const [key, setKey] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  // 빨리 이어서 적어도 앞의 답이 사라지지 않게 최신 값을 들고 있는다
  const ref = useRef(sheet)
  const [, redraw] = useState(0)
  const qs = qList(sheet)
  const cur = ref.current
  const filled = qs.filter((q) => cur.answers[q]?.trim())
  const done = qs.filter((q) => cur.results[q])
  const right = done.filter((q) => cur.results[q].ok).length
  const choices = qs.filter((q) => isChoice(sheet.form, q, unit))
  const texts = qs.filter((q) => !isChoice(sheet.form, q, unit))

  function save(patch: Partial<Sheet>) {
    ref.current = { ...ref.current, ...patch }
    redraw((n) => n + 1)
    void bookDb.sheets.put(ref.current)
  }
  function answer(q: number, v: string) {
    if (cur.results[q]) return
    save({ answers: { ...cur.answers, [q]: v } })
  }
  async function finish(results: Sheet['results']) {
    save({ results: { ...ref.current.results, ...results } })
    const list = Object.keys(results).map(Number)
    const bad = list.filter((q) => !results[q].ok)
    for (const q of bad) await saveBookMistake(ref.current, q, label, isChoice(sheet.form, q, unit))
    onGraded(list.length - bad.length, list.length)
    setMsg(
      `${list.length}문제 중 ${list.length - bad.length}개 맞았어요.${bad.length ? ` 틀린 ${bad.length}개는 오답 노트에 담았고 내일 복습에 나와요.` : ' 👏'}`,
    )
  }

  async function gradeAi() {
    setBusy(true)
    setErr(null)
    setMsg(null)
    try {
      const todo = Object.fromEntries(filled.filter((q) => !cur.results[q]).map((q) => [q, cur.answers[q]]))
      const pages = pageRange(sheet.from, sheet.to)
      const ans = unit ? pageRange(...unit.ans) : []
      const items = await gradeSheet(await pageImages(doc, [...pages, ...ans]), ans.length, todo)
      const results: Sheet['results'] = {}
      for (const x of items) {
        const choice = isChoice(sheet.form, x.q, unit)
        // 객관식은 글자를 직접 비교해서 AI가 채점을 헷갈릴 일을 없앤다
        const letter = x.answer.toUpperCase().match(/[A-D]/)?.[0]
        if (choice && !letter) continue
        const ok = choice ? letter === cur.answers[x.q] : x.ok || sameBookAnswer(cur.answers[x.q], x.answer)
        results[x.q] = { ok, answer: choice ? letter! : x.answer, why: x.why }
      }
      if (!Object.keys(results).length) throw new Error('채점 결과를 읽지 못했어요. 다시 눌러 주세요.')
      await finish(results)
      const missed = Object.keys(todo).length - Object.keys(results).length
      if (missed > 0) setErr(`${missed}문제는 채점하지 못했어요. 한 번 더 누르면 그 문제만 다시 채점해요.`)
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  async function gradeByKey(target: number[], choice: boolean) {
    setErr(null)
    const keys = splitKey(key, choice)
    if (keys.length !== target.length) return setErr(`정답을 ${target.length}개 적어 주세요. 지금은 ${keys.length}개예요.`)
    const results: Sheet['results'] = {}
    target.forEach((q, i) => {
      const mine = cur.answers[q]?.trim()
      if (mine && !cur.results[q]) results[q] = { ok: sameBookAnswer(mine, keys[i]), answer: keys[i] }
    })
    if (!Object.keys(results).length) return setErr('채점할 답이 없어요. 답을 먼저 적어 주세요.')
    await finish(results)
    setKey('')
  }

  /** 글자 답은 띄어쓰기 하나로 틀릴 수 있어서 결과를 직접 바꿀 수 있다 */
  async function flip(q: number) {
    const r = cur.results[q]
    const next = { ...r, ok: !r.ok }
    save({ results: { ...cur.results, [q]: next } })
    if (!next.ok) await saveBookMistake(ref.current, q, label, isChoice(sheet.form, q, unit))
    else {
      const m = await db.mistakes.where('[kind+refId]').equals(['book', sheet.from * 1000 + q]).first()
      if (m?.id != null) await db.mistakes.delete(m.id)
    }
  }

  return (
    <>
      <div className="bk-sheet">
        {qs.map((q) => {
          const r = cur.results[q]
          const choice = isChoice(sheet.form, q, unit)
          return (
            <div key={q} className={`bk-q ${r ? (r.ok ? 'ok' : 'no') : ''}`}>
              <span className="bk-qn">{q}</span>
              {choice ? (
                <div className="bk-abcd">
                  {['A', 'B', 'C', 'D'].map((c) => (
                    <button
                      key={c}
                      className={`${cur.answers[q] === c ? 'on' : ''} ${r && r.answer === c ? 'right' : ''}`}
                      disabled={!!r}
                      onClick={() => answer(q, cur.answers[q] === c ? '' : c)}
                      aria-label={`${q}번 ${c}`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              ) : (
                <input
                  value={cur.answers[q] ?? ''}
                  readOnly={!!r}
                  onChange={(e) => answer(q, e.target.value)}
                  aria-label={`${q}번 답`}
                  placeholder={unit?.textQ || unit?.id.startsWith('r1') ? '빠진 글자' : '답'}
                  autoCapitalize="off"
                  spellCheck={false}
                />
              )}
              {r && (
                <button className="bk-ox" title="채점 결과 바꾸기" onClick={() => flip(q)}>
                  {r.ok ? '⭕' : '❌'}
                </button>
              )}
              {r && (!r.ok || r.why) && (
                <div className="bk-why small">
                  {!r.ok && <b>정답 {r.answer}. </b>}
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
          <button className="btn ghost small-btn" onClick={() => (save({ answers: {}, results: {} }), setMsg(null))}>
            처음부터 다시 풀기
          </button>
        </div>
      )}
      {done.length < qs.length && (
        <>
          <div className="bk-mini-row">
            <button className="btn" onClick={gradeAi} disabled={busy || !geminiKey || filled.length <= done.length}>
              {busy ? '채점하는 중…' : `AI로 채점·해설 (${filled.length - done.length}문제)`}
            </button>
            <button className="btn ghost" onClick={() => setMode(mode === 'manual' ? 'solve' : 'manual')}>
              직접 채점
            </button>
          </div>
          {!geminiKey && <p className="muted small">AI 채점은 설정에 Gemini 키를 넣으면 쓸 수 있어요. 직접 채점은 키 없이도 돼요.</p>}
          {mode === 'manual' && (
            <div className="bk-note-box">
              {unit && (
                <button className="btn ghost small-btn" onClick={() => goPage(unit.ans[0])}>
                  정답 쪽 펴기
                </button>
              )}
              <p className="small">정답 쪽을 보고 정답을 차례대로 적어 주세요. 객관식은 BCAD처럼 붙여 써도 되고, 글자 답은 쉼표로 나눠요.</p>
              <textarea rows={2} value={key} onChange={(e) => setKey(e.target.value)} placeholder={choices.length ? `예: ${'BCADBACD'.slice(0, Math.min(8, choices.length))}` : '예: cting, th, ence'} />
              <div className="bk-mini-row">
                {choices.length > 0 && (
                  <button className="btn small-btn" onClick={() => gradeByKey(choices, true)}>
                    객관식 {choices[0]}~{choices[choices.length - 1]}번 채점
                  </button>
                )}
                {texts.length > 0 && (
                  <button className="btn small-btn" onClick={() => gradeByKey(texts, false)}>
                    글자 답 {texts[0]}~{texts[texts.length - 1]}번 채점
                  </button>
                )}
              </div>
            </div>
          )}
        </>
      )}
      {unit && done.length > 0 && (
        <button className="btn ghost small-btn" onClick={() => goPage(unit.ans[0])}>
          해설 쪽 보기
        </button>
      )}
    </>
  )
}

function Essay({ doc, unit, sheet, goPage, onGraded }: SheetProps & { sheet: Sheet; label: string }) {
  const q = sheet.q[0]
  const [text, setText] = useState(sheet.answers[q] ?? '')
  const [fb, setFb] = useState<WritingFeedback | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const email = !!unit?.label.includes('이메일')
  const words = text.trim() ? text.trim().split(/\s+/).length : 0

  function type(v: string) {
    setText(v)
    void bookDb.sheets.put({ ...sheet, answers: { [q]: v } })
  }
  async function check() {
    setBusy(true)
    setErr(null)
    try {
      const images = await pageImages(doc, pageRange(sheet.from, sheet.to))
      const seen = '함께 보낸 책 쪽 그림에 적혀 있음'
      const r = await correctWriting(
        text,
        email ? { kind: 'email', situation: seen, points: [seen] } : { kind: 'discussion', question: seen, posts: [seen] },
        images,
      )
      setFb(r)
      onGraded(0, 0)
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <textarea className="bk-essay" rows={12} value={text} onChange={(e) => type(e.target.value)} placeholder="왼쪽 책의 과제를 보고 여기에 영어로 써 보세요." spellCheck={false} />
      <div className="bk-mini-row">
        <span className="muted small">{words}단어</span>
        <button className="btn" onClick={check} disabled={busy || words < 5}>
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
  const qs = qList(sheet)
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
    if (r) setRecs((x) => ({ ...x, [q]: r }))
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
