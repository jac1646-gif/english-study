import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { bookDb, patchPage, type Stroke } from '../book/bookDb'
import { AudioTab } from '../book/BookAudio'
import { BookDriveBox, BookDriveLine } from '../book/BookDriveBox'
import { bookPage, isKnownBook } from '../book/bookMap'
import { importFiles } from '../book/importer'
import { PageCanvas, type Tool } from '../book/PageCanvas'
import { closePdf, savedPdf } from '../book/pdf'
import { SheetTab } from '../book/SheetTab'
import { SolveBar } from '../book/SolveBar'
import { hasSpots, SpotLayer } from '../book/SpotLayer'
import { AskTab, NoteTab, WordTab } from '../book/SideTabs'
import { useBookTracker } from '../book/useBookTracker'
import { useSheet } from '../book/useSheet'
import { bookChapters, printedPage, unitAt } from '../data/bookIndex'
import { pageArea, type Box } from '../data/bookSpots'
import { BOOK_RESTORED } from '../lib/backup'
import { syncBook } from '../lib/bookDrive'
import { logSession } from '../lib/log'
import { useStudyTimer } from '../lib/useStudyTimer'

const LAST = 'bookLastPage'
const VIEW = 'bookView'
const SIDE = 'bookSide'
/** 여백을 빼고 키울 때 쪽 전체의 최대 너비 */
const MAX_WIDTH = 1150
const GAP = 10
function load(key: string, def: number): number {
  try {
    return Number(localStorage.getItem(key)) || def
  } catch {
    return def
  }
}
function keep(key: string, v: number) {
  try {
    localStorage.setItem(key, String(v))
  } catch {
    /* ignore */
  }
}

/** 내 책: 내가 가진 교재 PDF와 음성을 이 브라우저에서만 열어 공부한다 */
export function BookPage({ initialPage }: { initialPage?: number }) {
  const [doc, setDoc] = useState<PDFDocumentProxy | null | undefined>(undefined)
  const [err, setErr] = useState<string | null>(null)
  const open = useCallback(() => {
    setErr(null)
    savedPdf().then(setDoc, () => {
      setDoc(null)
      setErr('저장해 둔 책을 열지 못했어요. PDF를 다시 넣어 주세요.')
    })
  }, [])
  useEffect(open, [open])
  // 드라이브에서 필기를 불러오면 열려 있던 답안지가 옛 내용으로 덮어쓰지 않게 새로 그린다
  const [turn, setTurn] = useState(0)
  useEffect(() => {
    const f = () => setTurn((n) => n + 1)
    window.addEventListener(BOOK_RESTORED, f)
    return () => window.removeEventListener(BOOK_RESTORED, f)
  }, [])

  if (doc === undefined) return <div className="page"><h1>내 책</h1><p className="muted">책을 여는 중… 새로 넣은 책은 처음 한 번 쪽을 맞추느라 조금 걸려요.</p></div>
  if (!doc)
    return (
      <div className="page">
        <h1>내 책</h1>
        <section className="card window blue">
          <h2>내 교재를 넣고 시작해요</h2>
          <p>
            가지고 있는 교재 PDF와 음성(mp3 또는 음성 zip)을 넣으면, 책을 넘기며 듣고, 답을 적어 채점하고, 틀린 문제와 단어를 이 사이트의
            오답 노트와 단어장으로 보낼 수 있어요.
          </p>
          {err && <p className="bad-text">{err}</p>}
          <Importer onDone={open} big />
          <BookDriveLine />
          <BookDriveBox empty onFetched={open} />
          <p className="muted small">
            🔒 파일은 이 브라우저에 저장되고, 구글로 연결했으면 나만 볼 수 있는 내 구글 드라이브에도 백업돼요. 사이트나 다른 사람에게는 올라가지 않아요.
          </p>
        </section>
      </div>
    )
  return <Reader key={`${doc.fingerprints[0] ?? 'book'}:${turn}`} doc={doc} initialPage={initialPage} reopen={() => { setDoc(undefined); open() }} />
}

/** 파일 넣기: 누르거나 끌어다 놓기 */
function Importer({ onDone, big }: { onDone: () => void; big?: boolean }) {
  const [busy, setBusy] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [over, setOver] = useState(false)

  async function take(list: FileList | null) {
    const files = [...(list ?? [])]
    if (!files.length || busy) return
    setErr(null)
    setMsg(null)
    setBusy('파일을 읽는 중…')
    try {
      const pdf = (await bookDb.files.get('pdf'))?.name
      setMsg(await importFiles(files, setBusy))
      void syncBook()
      const now = await bookDb.files.get('pdf')
      if (now && (big || now.name !== pdf || files.some((f) => /\.pdf$/i.test(f.name)))) onDone()
    } catch (e) {
      setErr((e as Error).message || '파일을 넣지 못했어요.')
    } finally {
      setBusy(null)
    }
  }
  return (
    <div
      className={`bk-drop ${over ? 'over' : ''}`}
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        void take(e.dataTransfer.files)
      }}
    >
      <label className={`btn file ${big ? 'big' : ''}`}>
        {busy ?? 'PDF·음성 파일 고르기'}
        <input
          type="file"
          multiple
          accept=".pdf,.zip,.mp3,.m4a,.wav,.ogg,.aac"
          disabled={!!busy}
          onChange={(e) => {
            void take(e.target.files)
            e.target.value = ''
          }}
        />
      </label>
      <span className="muted small">여기로 끌어다 놓아도 돼요. 여러 개를 한 번에 넣을 수 있어요.</span>
      {msg && <p className="good-text small">{msg}</p>}
      {err && <p className="bad-text small">{err}</p>}
    </div>
  )
}

type Tab = 'sheet' | 'audio' | 'word' | 'note' | 'ask'
const TABS: { id: Tab; label: string }[] = [
  { id: 'sheet', label: '답안지' },
  { id: 'audio', label: '음성' },
  { id: 'word', label: '단어' },
  { id: 'note', label: '메모' },
  { id: 'ask', label: 'AI 질문' },
]
const INKS: { tool: Tool; color: string; label: string }[] = [
  { tool: 'mark', color: '#ffd23f', label: '노란 형광펜' },
  { tool: 'mark', color: '#ff7eb6', label: '분홍 형광펜' },
  { tool: 'pen', color: '#e23b3b', label: '빨간 펜' },
  { tool: 'pen', color: '#2a2aa8', label: '파란 펜' },
]

/** 한눈에: 한 쪽이 화면에 다 들어오게 / 두 쪽: 펼친 책처럼 / 크게: 너비에 맞추고 스크롤 */
type ViewMode = 1 | 2 | 3
const VIEWS: { id: ViewMode; label: string }[] = [
  { id: 1, label: '한눈에' },
  { id: 2, label: '두 쪽' },
  { id: 3, label: '크게' },
]

/** 보여 줄 부분: 여백은 빼되, 여백에 적은 필기는 가리지 않는다 */
function areaWith([x, y, w, h]: Box, strokes: Stroke[] = []): Box {
  let [x2, y2] = [x + w, y + h]
  for (const s of strokes)
    s.pts.forEach((v, i) => {
      if (i % 2) [y, y2] = [Math.min(y, v - 0.015), Math.max(y2, v + 0.015)]
      else [x, x2] = [Math.min(x, v - 0.01), Math.max(x2, v + 0.01)]
    })
  ;[x, y] = [Math.max(0, x), Math.max(0, y)]
  return [x, y, Math.min(1, x2) - x, Math.min(1, y2) - y]
}

function Reader({ doc, initialPage, reopen }: { doc: PDFDocumentProxy; initialPage?: number; reopen: () => void }) {
  const total = doc.numPages
  const known = isKnownBook()
  const clamp = (p: number) => Math.max(1, Math.min(total, Math.round(p)))
  const [page, setPage] = useState(() => clamp(initialPage || load(LAST, 1)))
  const [typed, setTyped] = useState<string | null>(null)
  const [mode, setMode] = useState(() => load(VIEW, 1) as ViewMode)
  const [zoom, setZoom] = useState(1)
  /** 넓은 화면에서 오른쪽 칸을 펴 두었는지 */
  const [side, setSide] = useState(() => load(SIDE, 1) === 1)
  /** 책 위에서 해설을 펴 둔 문제 */
  const [focus, setFocus] = useState<{ key: string; q: number } | null>(null)
  const [tab, setTab] = useState<Tab>('sheet')
  /** 휴대폰에서 아래 창을 열었는지 */
  const [sheetOpen, setSheetOpen] = useState(false)
  const [panel, setPanel] = useState<'none' | 'index' | 'files'>('none')
  const [ink, setInk] = useState<{ tool: Tool; color: string }>({ tool: 'none', color: '#ffd23f' })
  /** 정답 쪽을 보러 갔을 때 돌아올 쪽 */
  const [back, setBack] = useState<number | null>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })
  const [ratio, setRatio] = useState(1.414)
  const [inkOpen, setInkOpen] = useState(false)
  const view = useRef<HTMLDivElement>(null)

  // 펼친 책은 짝수 쪽이 왼쪽
  const two = mode === 2 && box.w >= 640
  const left = two ? page - (page % 2) : page
  const shown = two ? [left, left + 1].filter((p) => p >= 1 && p <= total) : [page]
  const info = useLiveQuery(async () => {
    const list = await bookDb.pages.bulkGet([left, left + 1])
    return { left, list }
  }, [left])
  const noteOf = (p: number) => (info?.left === left ? info.list[p - left] : undefined)
  const cur = noteOf(page)
  const notes = useLiveQuery(() => bookDb.pages.filter((p) => !!p.marked || !!p.note?.trim()).toArray()) ?? []

  // 답안지는 정답 쪽에 있는 동안에도 풀던 문제 것을 그대로 보여 준다
  const sheetPage = back ?? page
  const unit = known ? unitAt(sheetPage) : null
  const pageUnit = known ? unitAt(page) : null

  const log = useRef({ at: Date.now(), correct: 0, total: 0, first: page, last: page })
  const onGraded = useCallback((c: number, n: number) => {
    log.current.correct += c
    log.current.total += n
  }, [])
  const unitOf = (p: number) => (known ? unitAt(p) : null)
  const keyOf = (p: number) => unitOf(p)?.id ?? `p${p}`
  // 두 쪽을 펴면 쪽마다 다른 답안지일 수 있다
  const leftSheet = back ?? Math.max(1, left)
  const rightSheet = two ? Math.min(total, left + 1) : leftSheet
  const sheets = [useSheet(doc, leftSheet, unitOf(leftSheet), onGraded), useSheet(doc, rightSheet, unitOf(rightSheet), onGraded)]
  const apiOf = (p: number) => sheets.find((a) => a?.key === keyOf(p)) ?? null
  const api = apiOf(sheetPage)

  const timer = useStudyTimer()
  const today = useBookTracker(shown, total, timer)
  useEffect(() => {
    keep(LAST, page)
    log.current.first = Math.min(log.current.first, page)
    log.current.last = Math.max(log.current.last, page)
    view.current?.scrollTo({ top: 0 })
  }, [page])
  useEffect(() => {
    const s = log.current
    return () => {
      if (timer.current < 30 && !s.total) return
      void logSession({
        activity: 'book',
        startedAt: s.at,
        durationSec: timer.current,
        ...(s.total ? { correct: s.correct, total: s.total } : {}),
        summary: s.first === s.last ? `${s.first}쪽` : `${s.first}~${s.last}쪽 사이`,
      })
    }
  }, [timer])

  useEffect(() => {
    const el = view.current
    if (!el) return
    const ro = new ResizeObserver(() => setBox({ w: el.offsetWidth - 4, h: el.offsetHeight - 4 }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const turn = useCallback(
    (p: number) => {
      setPage(Math.max(1, Math.min(total, p)))
      setBack(null)
    },
    [total],
  )
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.ctrlKey || e.metaKey || e.altKey || t.closest('input, textarea, select, audio')) return
      if (e.key === 'ArrowRight' || e.key === 'PageDown') turn(two ? left + 2 : page + 1)
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') turn(two ? left - 2 : page - 1)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [page, turn, two, left])

  /** 정답 쪽 펴기: 돌아올 곳을 기억한다 */
  function peek(p: number) {
    setBack(back ?? page)
    setPage(clamp(p))
  }
  function pickMode(m: ViewMode) {
    setMode(m)
    keep(VIEW, m)
    setZoom(1)
    // 두 쪽은 넓게 보려고 고르는 것이라 옆 칸을 접는다
    if (m === 2) setSide(false)
    else if (mode === 2) setSide(load(SIDE, 1) === 1)
  }
  function openSide(v: boolean) {
    setSide(v)
    if (mode !== 2) keep(SIDE, v ? 1 : 2)
  }

  const drawing = ink.tool !== 'none'
  const areaOf = (p: number): Box => (!known || drawing ? [0, 0, 1, 1] : areaWith(pageArea(bookPage(p)), noteOf(p)?.strokes))
  /** 지금 화면에서 그 쪽 전체의 너비 */
  function widthOf(p: number): number {
    const [, , w, h] = areaOf(p)
    const room = two ? (box.w - GAP) / 2 : box.w
    const wide = room / w
    return Math.min(MAX_WIDTH, mode === 3 ? wide : Math.min(wide, box.h / (h * ratio)))
  }
  const pageWidth = Math.floor(Math.min(...shown.map(widthOf)) * zoom)
  const nextPage = two ? left + 2 : page + 1

  const printed = known ? printedPage(page) : null
  const chapter = useMemo(() => {
    if (!known) return null
    let best: { group: string; label: string; page: number } | null = null
    for (const g of bookChapters()) for (const i of g.items) if (i.page <= page && (!best || i.page >= best.page)) best = { group: g.group, ...i }
    return best
  }, [known, page])

  function pickTab(t: Tab) {
    setSheetOpen(!(sheetOpen && tab === t))
    setTab(t)
  }
  async function removeAll() {
    await Promise.all([bookDb.files.clear(), bookDb.tracks.clear()])
    closePdf()
    reopen()
  }

  return (
    <div className="page bk">
      <BookDriveLine />

      {panel === 'index' && (
        <section className="card bk-pop bk-index">
          {known ? (
            bookChapters().map((g) => (
              <div key={g.group}>
                <b>{g.group}</b>
                <div className="bk-mini-row">
                  {g.items.map((i) => (
                    <button
                      key={i.page}
                      className="btn ghost small-btn"
                      onClick={() => {
                        turn(i.page)
                        setPanel('none')
                      }}
                    >
                      {i.label}
                    </button>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <p className="muted">이 책은 쪽 안내가 없어요. 책갈피를 만들어 두면 메모 칸에서 바로 갈 수 있어요.</p>
          )}
        </section>
      )}
      {panel === 'files' && (
        <div className="bk-pop">
          <Files reopen={reopen} removeAll={removeAll} />
        </div>
      )}

      <div className="bk-bar">
        <button className="btn small-btn" onClick={() => turn(two ? left - 2 : page - 1)} disabled={left <= 1} aria-label="앞쪽">←</button>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (typed && +typed) turn(clamp(+typed))
            setTyped(null)
            ;(document.activeElement as HTMLElement)?.blur()
          }}
        >
          <input
            className="bk-num"
            inputMode="numeric"
            value={typed ?? page}
            onFocus={(e) => e.target.select()}
            onChange={(e) => setTyped(e.target.value.replace(/\D/g, ''))}
            onBlur={() => setTyped(null)}
            aria-label="쪽 번호"
          />
          <span className="muted small"> / {total}</span>
        </form>
        <button className="btn small-btn" onClick={() => turn(nextPage)} disabled={nextPage > total} aria-label="뒤쪽">→</button>
        <button className="bk-star" onClick={() => patchPage(page, { marked: cur?.marked ? 0 : 1 })} aria-label={cur?.marked ? '책갈피 빼기' : '책갈피 넣기'} title="책갈피">
          {cur?.marked ? '★' : '☆'}
        </button>
        <span className="bk-where muted small">
          {[chapter && `${chapter.group} ${chapter.label}`, printed && `책 ${printed}`].filter(Boolean).join(' · ')}
        </span>
        {today && (
          <a className={`bk-today ${today.full ? 'full' : ''}`} href="#/bookplan" title="책 진도·출석 보기">
            {today.full ? '오늘 분량 끝 ✓' : `오늘 분량 ${today.pct}%`}
          </a>
        )}
        <span className="bk-tools">
          <button className={`btn small-btn ${panel === 'index' ? '' : 'ghost'}`} onClick={() => setPanel(panel === 'index' ? 'none' : 'index')}>
            바로가기
          </button>
          <button
            className={`btn small-btn ${inkOpen ? '' : 'ghost'}`}
            aria-expanded={inkOpen}
            onClick={() => {
              setInkOpen(!inkOpen)
              setInk({ ...ink, tool: 'none' })
            }}
          >
            필기
          </button>
          {inkOpen && (
            <span className="bk-inks">
              {INKS.map((x) => (
                <button
                  key={x.label}
                  className={`bk-ink-btn ${x.tool} ${ink.tool === x.tool && ink.color === x.color ? 'on' : ''}`}
                  style={{ '--c': x.color } as React.CSSProperties}
                  title={x.label}
                  aria-label={x.label}
                  onClick={() => setInk(ink.tool === x.tool && ink.color === x.color ? { ...ink, tool: 'none' } : { tool: x.tool, color: x.color })}
                />
              ))}
              <button
                className={`btn small-btn ${ink.tool === 'erase' ? '' : 'ghost'}`}
                onClick={() => setInk({ ...ink, tool: ink.tool === 'erase' ? 'none' : 'erase' })}
              >
                지우개
              </button>
            </span>
          )}
          <span className="seg small-seg bk-views">
            {VIEWS.map((v) => (
              <button key={v.id} className={mode === v.id ? 'on' : ''} aria-pressed={mode === v.id} data-view={v.id} onClick={() => pickMode(v.id)}>
                {v.label}
              </button>
            ))}
          </span>
          <button className="btn ghost small-btn" onClick={() => setZoom(Math.max(0.6, +(zoom - 0.2).toFixed(1)))} aria-label="작게">−</button>
          <button className="btn ghost small-btn" onClick={() => setZoom(Math.min(2.6, +(zoom + 0.2).toFixed(1)))} aria-label="크게">＋</button>
          <button className={`btn small-btn ${panel === 'files' ? '' : 'ghost'}`} onClick={() => setPanel(panel === 'files' ? 'none' : 'files')}>
            파일
          </button>
          <button className="btn ghost small-btn bk-side-btn" aria-expanded={side} onClick={() => openSide(!side)}>
            {side ? '옆 칸 접기' : '옆 칸 펴기'}
          </button>
        </span>
      </div>

      <div className={`bk-split ${side ? '' : 'alone'}`}>
        <section className="bk-left">
          {back != null && (
            <button className="btn green bk-back" onClick={() => turn(back)}>
              ← 풀던 {back}쪽으로 돌아가기
            </button>
          )}
          <div ref={view} className={`bk-view ${mode === 3 || zoom > 1 ? 'scroll' : ''}`}>
            <div className={`bk-sheets ${two ? 'two' : ''}`}>
              {box.w > 0 &&
                shown.map((p) => {
                  const a = apiOf(p)
                  return (
                    <PageCanvas
                      key={two ? p : 'one'}
                      doc={doc}
                      page={p}
                      width={pageWidth}
                      area={areaOf(p)}
                      tool={ink.tool}
                      color={ink.color}
                      strokes={noteOf(p)?.strokes}
                      onStrokes={(s) => patchPage(p, { strokes: s })}
                      onRatio={setRatio}
                      prefetch={p === shown[shown.length - 1] ? { page: nextPage, width: widthOf(nextPage) * zoom } : undefined}
                    >
                      {known && a?.sheet && hasSpots(p) && !drawing
                        ? (canvas) => (
                            <SpotLayer
                              page={p}
                              width={pageWidth}
                              canvas={canvas}
                              essayQ={a.sheet!.q[0]}
                              goPage={turn}
                              note={noteOf(p)?.note}
                              onNote={(v) => patchPage(p, { note: v })}
                              answers={a.sheet!.answers}
                              results={a.sheet!.results}
                              onAnswer={(q, v) => {
                                a.answer(q, v)
                                setFocus(null)
                                if (p !== page) setPage(p)
                              }}
                              focus={focus?.key === a.key ? focus.q : null}
                              onFocus={(q) => {
                                setFocus({ key: a.key, q })
                                if (p !== page) setPage(p)
                              }}
                            />
                          )
                        : undefined}
                    </PageCanvas>
                  )
                })}
            </div>
          </div>
          {known && drawing && shown.some(hasSpots) && back == null ? (
            <div className="bk-solve">
              <span className="bk-solve-now muted small">필기 중에는 답이 눌리지 않아요</span>
              <button className="btn small-btn" onClick={() => setInk({ ...ink, tool: 'none' })}>
                문제 풀기
              </button>
            </div>
          ) : (
            api?.sheet && unit && back == null && (
              <SolveBar
                key={api.key}
                api={api}
                page={page}
                focus={focus?.key === api.key ? focus.q : null}
                onFocus={(q) => setFocus(q == null ? null : { key: api.key, q })}
                goPage={peek}
                manual={() => {
                  openSide(true)
                  setTab('sheet')
                  setSheetOpen(true)
                }}
              />
            )
          )}
          {!known && (
            <div className="bk-solve">
              <span className="bk-solve-now muted small">자리를 맞춰 둔 책과 다른 파일이라 책 위에서는 풀 수 없어요. 옆 칸 답안지에 적어 주세요.</span>
            </div>
          )}
        </section>

        <aside className={`bk-side ${sheetOpen ? 'open' : ''}`}>
          <div className="bk-tabs" role="tablist">
            {TABS.map((t) => (
              <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'on' : ''} onClick={() => pickTab(t.id)}>
                {t.label}
              </button>
            ))}
          </div>
          <div className="bk-body">
            {/* 음성은 다른 칸을 봐도 끊기지 않게 항상 띄워 둔다 */}
            <div hidden={tab !== 'audio' && !(tab === 'sheet' && (unit?.audio || (cur?.tracks?.length ?? 0) > 0))}>
              <AudioTab
                page={sheetPage}
                known={known}
                unit={unit}
                linked={(sheetPage === page ? cur?.tracks : undefined) ?? []}
                onAdd={() => {
                  setPanel('files')
                }}
                compact={tab === 'sheet'}
              />
            </div>
            {tab === 'sheet' && api && <SheetTab key={api.key} doc={doc} page={sheetPage} unit={unit} api={api} goPage={peek} onGraded={onGraded} />}
            {tab === 'word' && <WordTab doc={doc} page={page} />}
            {tab === 'note' && <NoteTab page={page} note={cur?.note ?? ''} notes={notes} goPage={turn} />}
            <div hidden={tab !== 'ask'}>
              <AskTab doc={doc} page={page} note={cur?.note ?? ''} />
            </div>
            {tab === 'sheet' && known && !pageUnit && back == null && <NextUnit page={page} go={turn} />}
          </div>
        </aside>
      </div>
    </div>
  )
}

/** 문제가 없는 쪽에서는 다음 문제 쪽을 알려 준다 */
function NextUnit({ page, go }: { page: number; go: (p: number) => void }) {
  for (let p = page + 1; p <= page + 40; p++) {
    const u = unitAt(p)
    if (u)
      return (
        <button className="btn ghost small-btn" onClick={() => go(p)}>
          다음 문제로 가기: {u.label} ({p}쪽)
        </button>
      )
  }
  return null
}

function Files({ reopen, removeAll }: { reopen: () => void; removeAll: () => Promise<void> }) {
  const [sure, setSure] = useState(false)
  const file = useLiveQuery(async () => {
    const f = await bookDb.files.get('pdf')
    return f && { name: f.name, mb: Math.round(f.size / 1e6) }
  })
  const count = useLiveQuery(() => bookDb.tracks.count()) ?? 0
  return (
    <section className="card">
      <p>
        <b>{file?.name}</b> <span className="muted small">{file?.mb}MB · 음성 {count}개</span>
      </p>
      <Importer onDone={reopen} />
      <BookDriveBox onFetched={reopen} />
      {sure ? (
        <div className="bk-mini-row">
          <span className="small">책과 음성을 이 브라우저에서 지울까요? 필기와 답안지, 드라이브 백업은 남아요.</span>
          <button className="btn danger small-btn" onClick={removeAll}>지우기</button>
          <button className="btn ghost small-btn" onClick={() => setSure(false)}>취소</button>
        </div>
      ) : (
        <button className="btn danger small-btn" onClick={() => setSure(true)}>책·음성 지우기</button>
      )}
    </section>
  )
}
