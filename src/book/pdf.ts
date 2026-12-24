/** 큰 PDF를 필요한 부분만 읽어서 쪽 그림으로 바꾼다 */
import type { PDFDocumentProxy } from 'pdfjs-dist'
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.min.mjs'
import workerCode from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?raw'
import { bookDb } from './bookDb'
import { fitBook } from './bookMap'

let workerUrl = ''
function setup() {
  if (workerUrl) return
  // 파일 하나짜리 사이트라서 일꾼 코드도 안에 넣어 두고 꺼내 쓴다
  workerUrl = URL.createObjectURL(new Blob([workerCode], { type: 'text/javascript' }))
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl
}

class BlobTransport extends pdfjs.PDFDataRangeTransport {
  private blob: Blob
  constructor(blob: Blob) {
    super(blob.size, null)
    this.blob = blob
  }
  requestDataRange(begin: number, end: number) {
    void this.blob
      .slice(begin, end)
      .arrayBuffer()
      .then((b) => this.onDataRange(begin, new Uint8Array(b)))
  }
}

export function openPdf(blob: Blob): Promise<PDFDocumentProxy> {
  setup()
  return pdfjs.getDocument({
    range: new BlobTransport(blob),
    rangeChunkSize: 1 << 19,
    disableAutoFetch: true,
    disableStream: true,
  }).promise as Promise<PDFDocumentProxy>
}

/** 저장된 책을 한 번만 열어 둔다 (책 화면과 복습 화면이 같이 쓴다) */
let opened: Promise<PDFDocumentProxy | null> | null = null
export function savedPdf(): Promise<PDFDocumentProxy | null> {
  opened ??= bookDb.files.get('pdf').then(async (f) => {
    if (!f) return null
    const doc = await openPdf(f.blob)
    await fitBook(doc, renderPage)
    return doc
  })
  opened.catch(() => (opened = null))
  return opened
}
export function closePdf(next: Promise<PDFDocumentProxy | null> | null = null): void {
  const old = opened
  opened = next
  cache.clear()
  void old?.then((d) => d?.loadingTask.destroy()).catch(() => {})
}

const cache = new Map<string, Promise<HTMLCanvasElement>>()
const KEEP = 5

/** 쪽 하나를 주어진 너비(픽셀)로 그린다. 최근 몇 쪽은 기억해 둔다 */
export function renderPage(doc: PDFDocumentProxy, page: number, width: number): Promise<HTMLCanvasElement> {
  const key = `${page}@${Math.round(width)}`
  const hit = cache.get(key)
  if (hit) {
    cache.delete(key)
    cache.set(key, hit)
    return hit
  }
  const work = (async () => {
    const pg = await doc.getPage(page)
    const scale = width / pg.getViewport({ scale: 1 }).width
    const viewport = pg.getViewport({ scale })
    const canvas = document.createElement('canvas')
    canvas.width = Math.floor(viewport.width)
    canvas.height = Math.floor(viewport.height)
    await pg.render({ canvas, viewport }).promise
    pg.cleanup()
    return canvas
  })()
  work.catch(() => cache.delete(key))
  cache.set(key, work)
  while (cache.size > KEEP) cache.delete(cache.keys().next().value!)
  return work
}

/** AI에게 보여 줄 쪽 그림 (JPEG) */
export async function pageImages(doc: PDFDocumentProxy, pages: number[]): Promise<{ mime: string; base64: string }[]> {
  const out = []
  for (const p of pages) {
    const c = await renderPage(doc, p, 1300)
    out.push({ mime: 'image/jpeg', base64: c.toDataURL('image/jpeg', 0.8).split(',')[1] })
  }
  return out
}

export const pageRange = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
