import { useEffect, useState } from 'react'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import type { Mistake } from '../db/db'
import { go } from '../App'
import { KNOWN_PAGES } from '../data/bookIndex'
import { useLiveQuery } from 'dexie-react-hooks'
import { Player, ScriptPlayer, tracksFor, useTracks } from './BookAudio'
import { bookDb } from './bookDb'
import { parseBookKey, sameBookAnswer } from './grade'
import { PageCanvas } from './PageCanvas'
import { savedPdf } from './pdf'

/** 책에서 틀린 문제 복습: 그 쪽을 다시 펴서 같은 방식으로 푼다 */
export function BookReviewCard({ m, head, onDone, onSkip }: { m: Mistake; head: string; onDone: (ok: boolean, user: string) => void; onSkip: () => void }) {
  const ref = parseBookKey(m.quizKey)
  const [doc, setDoc] = useState<PDFDocumentProxy | null | undefined>(undefined)
  const [page, setPage] = useState(ref?.from ?? 1)
  const [mine, setMine] = useState('')
  const [shown, setShown] = useState(false)
  const [box, setBox] = useState<HTMLDivElement | null>(null)
  const [width, setWidth] = useState(0)
  const tracks = useTracks()
  const linked = useLiveQuery(() => bookDb.pages.get(page).then((p) => p?.tracks ?? []), [page])

  useEffect(() => {
    savedPdf().then(setDoc, () => setDoc(null))
  }, [])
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
  const ok = sameBookAnswer(mine, m.answer)
  const here = tracksFor(page, doc.numPages === KNOWN_PAGES, tracks ?? [], linked)
  return (
    <div className="card question window blue">
      <span className="tag">내 책 · {head}</span>
      <h2>{m.prompt}</h2>
      {here.map((t) => <Player key={t.id} track={t} />)}
      {ref.unit?.audio && here.length === 0 && <ScriptPlayer unit={ref.unit} only={ref.q} />}
      <div ref={setBox} className="bk-review-page">{width > 0 && <PageCanvas doc={doc} page={page} width={width} />}</div>
      {ref.to > ref.from && (
        <div className="bk-mini-row">
          <button className="btn ghost small-btn" disabled={page <= ref.from} onClick={() => setPage(page - 1)}>← 앞쪽</button>
          <button className="btn ghost small-btn" disabled={page >= ref.to} onClick={() => setPage(page + 1)}>뒤쪽 →</button>
          <span className="muted small">{ref.q}번 문제가 있는 쪽을 펴 주세요 ({page - ref.from + 1}/{ref.to - ref.from + 1})</span>
        </div>
      )}
      <div className="bk-q">
        <span className="bk-qn">{ref.q}</span>
        {ref.choice ? (
          <div className="bk-abcd">
            {['A', 'B', 'C', 'D'].map((c) => (
              <button key={c} className={`${mine === c ? 'on' : ''} ${shown && m.answer === c ? 'right' : ''}`} disabled={shown} onClick={() => setMine(c)}>
                {c}
              </button>
            ))}
          </div>
        ) : (
          <input value={mine} readOnly={shown} onChange={(e) => setMine(e.target.value)} placeholder="답" autoCapitalize="off" spellCheck={false} aria-label="답" />
        )}
      </div>
      {!shown ? (
        <button className="btn" disabled={!mine.trim()} onClick={() => setShown(true)}>채점하기</button>
      ) : (
        <div className="feedback">
          <div>{ok ? '맞았어요! ⭕' : <>정답은 <b>{m.answer}</b>예요.</>}</div>
          {m.note && <div className="muted note-text">{m.note}</div>}
          <div className="row">
            <button className="btn" onClick={() => onDone(ok, mine)}>다음 →</button>
            {!ok && !ref.choice && <button className="btn ghost" onClick={() => onDone(true, mine)}>맞은 걸로 할게요</button>}
          </div>
        </div>
      )}
    </div>
  )
}
