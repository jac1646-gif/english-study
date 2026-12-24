import { useEffect, useRef, useState } from 'react'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import type { Box } from '../data/bookSpots'
import type { Stroke } from './bookDb'
import { renderPage } from './pdf'

export type Tool = 'none' | 'pen' | 'mark' | 'erase'

/** 그릴 크기. 쪽마다 너비가 조금씩 달라도 미리 그린 그림을 다시 쓰게 200칸씩 올려 맞춘다 */
const sharp = (width: number) => Math.ceil((width * Math.min(2, window.devicePixelRatio || 1)) / 200) * 200

/** 책 한 쪽. 위에 펜·형광펜으로 그을 수 있다 */
export function PageCanvas({
  doc,
  page,
  width,
  tool = 'none',
  color = '#ffd23f',
  strokes = [],
  onStrokes,
  prefetch,
  area,
  onRatio,
  children,
}: {
  doc: PDFDocumentProxy
  page: number
  /** 쪽 전체의 너비. area가 있으면 그만큼만 잘라서 보여 준다 */
  width: number
  tool?: Tool
  color?: string
  strokes?: Stroke[]
  onStrokes?: (s: Stroke[]) => void
  /** 미리 그려 둘 쪽 */
  prefetch?: { page: number; width: number }
  area?: Box
  onRatio?: (heightPerWidth: number) => void
  /** 쪽 위에 얹는 것. 쪽 그림을 받아서 그린다 */
  children?: (canvas: HTMLCanvasElement | null) => React.ReactNode
}) {
  const host = useRef<HTMLDivElement>(null)
  const [ratio, setRatio] = useState(1.4125)
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading')
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null)
  const [draft, setDraft] = useState<Stroke | null>(null)
  const px = sharp(width)
  const nextPage = prefetch && prefetch.page <= doc.numPages ? prefetch.page : 0
  const nextPx = prefetch ? sharp(prefetch.width) : 0

  useEffect(() => {
    let live = true
    setState('loading')
    renderPage(doc, page, px)
      .then((c) => {
        if (!live || !host.current) return
        host.current.replaceChildren(c)
        setRatio(c.height / c.width)
        setCanvas(c)
        setState('ok')
        onRatio?.(c.height / c.width)
        if (nextPage) setTimeout(() => live && void renderPage(doc, nextPage, nextPx).catch(() => {}), 150)
      })
      .catch(() => live && setState('error'))
    return () => {
      live = false
    }
  }, [doc, page, px, nextPage, nextPx, onRatio])

  const height = width * ratio
  const [x, y, w, h] = area ?? [0, 0, 1, 1]
  function at(e: React.PointerEvent): [number, number] {
    const r = e.currentTarget.getBoundingClientRect()
    return [+((e.clientX - r.left) / r.width).toFixed(4), +((e.clientY - r.top) / r.height).toFixed(4)]
  }
  function erase(e: React.PointerEvent) {
    const [x, y] = at(e)
    const left = strokes.filter((s) => {
      for (let i = 0; i < s.pts.length; i += 2)
        if (Math.hypot(s.pts[i] - x, (s.pts[i + 1] - y) * ratio) < 0.018) return false
      return true
    })
    if (left.length !== strokes.length) onStrokes?.(left)
  }
  function down(e: React.PointerEvent) {
    if (tool === 'none') return
    e.currentTarget.setPointerCapture(e.pointerId)
    if (tool === 'erase') return erase(e)
    setDraft({ tool, color, pts: at(e) })
  }
  function move(e: React.PointerEvent) {
    if (tool === 'erase' && e.buttons) return erase(e)
    if (!draft) return
    const [x, y] = at(e)
    // 형광펜은 줄을 따라 반듯하게
    setDraft({ ...draft, pts: draft.tool === 'mark' ? [draft.pts[0], draft.pts[1], x, draft.pts[1]] : [...draft.pts, x, y] })
  }
  function up() {
    if (draft && draft.pts.length >= 4) onStrokes?.([...strokes, draft])
    setDraft(null)
  }

  return (
    <div className="bk-page" style={{ width: width * w, height: height * h }}>
      <div className="bk-full" style={{ width, height, left: -x * width, top: -y * height }}>
      <div ref={host} className="bk-canvas" role="img" aria-label={`책 ${page}쪽`} />
      <svg
        className={`bk-ink ${tool !== 'none' ? 'on' : ''}`}
        viewBox={`0 0 1 ${ratio}`}
        preserveAspectRatio="none"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {[...strokes, ...(draft ? [draft] : [])].map((s, i) => (
          <polyline
            key={i}
            points={s.pts.map((v, k) => (k % 2 ? v * ratio : v)).join(' ')}
            fill="none"
            stroke={s.color}
            strokeWidth={s.tool === 'mark' ? 0.022 : 0.004}
            strokeOpacity={s.tool === 'mark' ? 0.45 : 1}
            strokeLinecap={s.tool === 'mark' ? 'butt' : 'round'}
            strokeLinejoin="round"
          />
        ))}
      </svg>
      {children?.(state === 'ok' ? canvas : null)}
      </div>
      {state === 'loading' && <div className="bk-wait">쪽을 펴는 중…</div>}
      {state === 'error' && <div className="bk-wait">이 쪽을 열지 못했어요.</div>}
    </div>
  )
}
