import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { bookDb, patchPage } from '../book/bookDb'
import { AudioTab } from '../book/BookAudio'
import { BookDriveBox, BookDriveLine } from '../book/BookDriveBox'
import { importFiles } from '../book/importer'
import { PageCanvas, type Tool } from '../book/PageCanvas'
import { closePdf, savedPdf } from '../book/pdf'
import { SheetTab } from '../book/SheetTab'
import { AskTab, NoteTab, WordTab } from '../book/SideTabs'
import { BOOK_CHAPTERS, KNOWN_PAGES, printedPage, unitAt } from '../data/bookIndex'
import { BOOK_RESTORED } from '../lib/backup'
import { syncBook } from '../lib/bookDrive'
import { logSession } from '../lib/log'
import { useStudyTimer } from '../lib/useStudyTimer'

const LAST = 'bookLastPage'
const ZOOM = 'bookZoom'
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

  if (doc === undefined) return <div className="page"><h1>내 책</h1><p className="muted">책을 여는 중…</p></div>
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

function Reader({ doc, initialPage, reopen }: { doc: PDFDocumentProxy; initialPage?: number; reopen: () => void }) {
  const total = doc.numPages
  const known = total === KNOWN_PAGES
  const clamp = (p: number) => Math.max(1, Math.min(total, Math.round(p)))
  const [page, setPage] = useState(() => clamp(initialPage || load(LAST, 1)))
  const [typed, setTyped] = useState<string | null>(null)
  const [zoom, setZoom] = useState(() => load(ZOOM, 1))
  const [tab, setTab] = useState<Tab>('sheet')
  /** 휴대폰에서 아래 창을 열었는지 */
  const [sheetOpen, setSheetOpen] = useState(false)
  const [panel, setPanel] = useState<'none' | 'index' | 'files'>('none')
  const [ink, setInk] = useState<{ tool: Tool; color: string }>({ tool: 'none', color: '#ffd23f' })
  /** 정답 쪽을 보러 갔을 때 돌아올 쪽 */
  const [back, setBack] = useState<number | null>(null)
  const [width, setWidth] = useState(0)
  const view = useRef<HTMLDivElement>(null)

  const info = useLiveQuery(async () => ({ page, data: await bookDb.pages.get(page) }), [page])
  const cur = info?.page === page ? info.data : undefined
  const notes = useLiveQuery(() => bookDb.pages.filter((p) => !!p.marked || !!p.note?.trim()).toArray()) ?? []

  // 답안지는 정답 쪽에 있는 동안에도 풀던 문제 것을 그대로 보여 준다
  const sheetPage = back ?? page
  const unit = known ? unitAt(sheetPage) : null
  const pageUnit = known ? unitAt(page) : null

  const timer = useStudyTimer()
  const log = useRef({ at: Date.now(), correct: 0, total: 0, first: page, last: page })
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
    const ro = new ResizeObserver(() => setWidth(el.clientWidth - 2))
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
      if (e.key === 'ArrowRight' || e.key === 'PageDown') turn(page + 1)
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') turn(page - 1)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [page, turn])

  /** 정답 쪽 펴기: 돌아올 곳을 기억한다 */
  function peek(p: number) {
    setBack(back ?? page)
    setPage(clamp(p))
  }
  function setZ(z: number) {
    const v = Math.max(0.6, Math.min(2.6, +z.toFixed(2)))
    setZoom(v)
    keep(ZOOM, v)
  }
  const printed = known ? printedPage(page) : null
  const chapter = useMemo(() => {
    if (!known) return null
    let best: { group: string; label: string; page: number } | null = null
    for (const g of BOOK_CHAPTERS) for (const i of g.items) if (i.page <= page && (!best || i.page >= best.page)) best = { group: g.group, ...i }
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
      <header className="page-head">
        <h1>내 책</h1>
        <div className="bk-mini-row">
          <button className={`btn small-btn ${panel === 'index' ? '' : 'ghost'}`} onClick={() => setPanel(panel === 'index' ? 'none' : 'index')}>
            바로가기
          </button>
          <button className={`btn small-btn ${panel === 'files' ? '' : 'ghost'}`} onClick={() => setPanel(panel === 'files' ? 'none' : 'files')}>
            파일
          </button>
        </div>
      </header>

      <BookDriveLine />

      {panel === 'index' && (
        <section className="card bk-index">
          {known ? (
            BOOK_CHAPTERS.map((g) => (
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
      {panel === 'files' && <Files reopen={reopen} removeAll={removeAll} />}

      <div className="bk-split">
        <section className="bk-left">
          <div className="bk-bar">
            <button className="btn small-btn" onClick={() => turn(page - 1)} disabled={page <= 1} aria-label="앞쪽">←</button>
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
            <button className="btn small-btn" onClick={() => turn(page + 1)} disabled={page >= total} aria-label="뒤쪽">→</button>
            <button className="bk-star" onClick={() => patchPage(page, { marked: cur?.marked ? 0 : 1 })} aria-label={cur?.marked ? '책갈피 빼기' : '책갈피 넣기'} title="책갈피">
              {cur?.marked ? '★' : '☆'}
            </button>
            <span className="bk-where muted small">
              {[chapter && `${chapter.group} ${chapter.label}`, printed && `책 ${printed}`].filter(Boolean).join(' · ')}
            </span>
            <span className="bk-tools">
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
              <button className="btn ghost small-btn" onClick={() => setZ(zoom - 0.2)} aria-label="작게">−</button>
              <button className="btn ghost small-btn" onClick={() => setZ(1)} title="너비에 맞추기">{Math.round(zoom * 100)}%</button>
              <button className="btn ghost small-btn" onClick={() => setZ(zoom + 0.2)} aria-label="크게">＋</button>
            </span>
          </div>
          {back != null && (
            <button className="btn green bk-back" onClick={() => turn(back)}>
              ← 풀던 {back}쪽으로 돌아가기
            </button>
          )}
          <div ref={view} className="bk-view">
            {width > 0 && (
              <PageCanvas
                doc={doc}
                page={page}
                width={Math.round(width * zoom)}
                tool={ink.tool}
                color={ink.color}
                strokes={cur?.strokes}
                onStrokes={(s) => patchPage(page, { strokes: s })}
                prefetch
              />
            )}
          </div>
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
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                compact={tab === 'sheet'}
              />
            </div>
            {tab === 'sheet' && (
              <SheetTab
                key={unit?.id ?? `p${sheetPage}`}
                doc={doc}
                page={sheetPage}
                unit={unit}
                goPage={peek}
                onGraded={(c, n) => {
                  log.current.correct += c
                  log.current.total += n
                }}
              />
            )}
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
  for (let p = page + 1; p <= Math.min(KNOWN_PAGES, page + 40); p++) {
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
