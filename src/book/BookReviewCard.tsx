import { useEffect, useState } from 'react'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import type { Mistake } from '../db/db'
import { go } from '../App'
import { bookPage, isKnownBook } from './bookMap'
import { pageArea, pageOfQuestion } from '../data/bookSpots'
import { useLiveQuery } from 'dexie-react-hooks'
import { Player, ScriptPlayer, tracksFor, useTracks } from './BookAudio'
import { bookDb } from './bookDb'
import { answerLetter, answerName, answerText, checkAnswer, isFilled, isPicked, optionNames, parseBookKey, sameBookAnswer } from './grade'
import { PageCanvas } from './PageCanvas'
import { savedPdf } from './pdf'
import { hasSpots, SpotLayer } from './SpotLayer'

/** 책에서 틀린 문제 복습: 그 쪽을 다시 펴서 같은 방식으로 푼다 */
export function BookReviewCard({ m, head, onDone, onSkip }: { m: Mistake; head: string; onDone: (ok: boolean, user: string) => void; onSkip: () => void }) {
  const ref = parseBookKey(m.quizKey)
  const [doc, setDoc] = useState<PDFDocumentProxy | null | undefined>(undefined)
  const [page, setPage] = useState(1)
  const [mine, setMine] = useState('')
  const [shown, setShown] = useState(false)
  const [box, setBox] = useState<HTMLDivElement | null>(null)
  const [width, setWidth] = useState(0)
  const tracks = useTracks()
  // 단어 카드를 눌러 만든 문장은 저장해 둔 정답표로 견준다
  const key = useLiveQuery(async () => (ref ? ((await bookDb.keys.get(ref.key))?.items[ref.q] ?? null) : null), [m.quizKey])
  const linked = useLiveQuery(() => bookDb.pages.get(page).then((p) => p?.tracks ?? []), [page])

  useEffect(() => {
    let live = true
    savedPdf().then(
      (d) => {
        if (!live) return
        // 쪽 번호는 책을 열어 쪽을 맞춘 다음에야 알 수 있다
        const r = parseBookKey(m.quizKey)
        if (r) setPage((r.unit && pageOfQuestion(r.from, r.to, r.q)) || r.from)
        setDoc(d)
      },
      () => live && setDoc(null),
    )
    return () => {
      live = false
    }
  }, [m.quizKey])
  useEffect(() => {
    if (!box) return
    const ro = new ResizeObserver(() => setWidth(Math.min(820, box.clientWidth)))
    ro.observe(box)
    return () => ro.disconnect()
  }, [box])

  if (doc === undefined) return <div className="card">책을 여는 중…</div>
  if (!doc || !ref)
    return (
      <div className="card question window blue">
        <span className="tag">내 책 · {head}</span>
        <p>{m.prompt} 문제예요. 이 브라우저에는 책 PDF가 없어서 쪽을 펼 수 없어요.</p>
        <div className="row">
          <button className="btn" onClick={() => go('book')}>책 넣으러 가기</button>
          <button className="btn ghost" onClick={onSkip}>이번엔 넘어가기</button>
        </div>
      </div>
    )
  const known = isKnownBook()
  const free = !!ref.unit?.free
  // 답이 문장인데 정답표가 없으면(다른 컴퓨터) 글자로 쓰게 한다
  const onPage = known && !!ref.unit && hasSpots(page) && (ref.choice || free || !!key?.order || !/ /.test(m.answer.trim()))
  // 정답 없이 맞음·틀림만 눌러 둔 문제는 해설 쪽을 펴고 직접 고르게 한다
  const self = !m.answer || free
  const right = ref.choice ? answerLetter(m.answer, ref.unit) : m.answer
  const names = optionNames(ref.unit)
  const area = known ? pageArea(bookPage(page)) : undefined
  const ok = isPicked(mine) ? !!key && checkAnswer(mine, key) : sameBookAnswer(mine, right) || (!!key?.word && sameBookAnswer(mine, key.word))
  const shownMine = answerName(answerText(mine, key ?? undefined), ref.choice, ref.unit)
  const here = tracksFor(page, known, tracks ?? [], linked)
  return (
    <div className="card question window blue">
      <span className="tag">내 책 · {head}</span>
      <h2>{m.prompt}</h2>
      {here.map((t) => <Player key={t.id} track={t} />)}
      {ref.unit?.audio && here.length === 0 && <ScriptPlayer unit={ref.unit} only={ref.q} />}
      <div ref={setBox} className="bk-review-page">
        {width > 0 && (
          <PageCanvas doc={doc} page={page} width={width / (area?.[2] ?? 1)} area={area}>
            {onPage
              ? (canvas) => (
                  <SpotLayer
                    page={page}
                    width={width / (area?.[2] ?? 1)}
                    canvas={canvas}
                    only={ref.q}
                    answers={{ [ref.q]: mine }}
                    results={shown && !self ? { [ref.q]: { ok, answer: right } } : {}}
                    onAnswer={(_, v) => !shown && setMine(v)}
                  />
                )
              : undefined}
          </PageCanvas>
        )}
      </div>
      {ref.to > ref.from && !(shown && self) && (
        <div className="bk-mini-row">
          <button className="btn ghost small-btn" disabled={page <= ref.from} onClick={() => setPage(page - 1)}>← 앞쪽</button>
          <button className="btn ghost small-btn" disabled={page >= ref.to} onClick={() => setPage(page + 1)}>뒤쪽 →</button>
          <span className="muted small">{ref.unit && known ? '지문이 다른 쪽에 있으면 넘겨 보세요' : `${ref.q}번 문제가 있는 쪽을 펴 주세요`} ({page - ref.from + 1}/{ref.to - ref.from + 1})</span>
        </div>
      )}
      <div className="bk-q">
        <span className="bk-qn">{ref.q}</span>
        {ref.choice ? (
          <div className="bk-abcd">
            {names.map((_, i) => String.fromCharCode(65 + i)).map((c, i) => (
              <button key={c} className={`${mine === c ? 'on' : ''} ${shown && right === c ? 'right' : ''}`} disabled={shown} onClick={() => setMine(c)}>
                {names[i]}
              </button>
            ))}
          </div>
        ) : isPicked(mine) ? (
          <span className="small">책 위에서 단어를 눌러 문장을 만들고 있어요.</span>
        ) : (
          <input value={mine} readOnly={shown} onChange={(e) => setMine(e.target.value)} placeholder="답" autoCapitalize="off" spellCheck={false} aria-label="답" />
        )}
      </div>
      {!shown ? (
        <button className="btn" disabled={!isFilled(mine)} onClick={() => {
          setShown(true)
          if (self && !m.answer && ref.unit) setPage(ref.unit.ans[0])
        }}>{self ? '해설 보고 맞춰 보기' : '채점하기'}</button>
      ) : self ? (
        <div className="feedback">
          {m.answer ? <div>책의 답은 <b>{m.answer}</b>예요. 내 답과 견줘 보세요.</div> : <div>책의 해설과 견줘 보고 골라 주세요.</div>}
          {m.note && <div className="muted note-text">{m.note}</div>}
          <div className="row">
            <button className="btn" onClick={() => onDone(true, shownMine)}>맞았어요</button>
            <button className="btn ghost" onClick={() => onDone(false, shownMine)}>틀렸어요</button>
          </div>
        </div>
      ) : (
        <div className="feedback">
          <div>{ok ? '맞았어요! ⭕' : <>정답은 <b>{m.answer}</b>예요.</>}</div>
          {m.note && <div className="muted note-text">{m.note}</div>}
          <div className="row">
            <button className="btn" onClick={() => onDone(ok, shownMine)}>다음 →</button>
            {!ok && !ref.choice && <button className="btn ghost" onClick={() => onDone(true, shownMine)}>맞은 걸로 할게요</button>}
          </div>
        </div>
      )}
    </div>
  )
}
