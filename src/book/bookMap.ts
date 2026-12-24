/**
 * 안내표(bookIndex)와 자리 좌표(bookSpots)는 562쪽 스캔본 기준이다. 같은 스캔본인데 표지 같은 쪽이
 * 더 들어 있거나 빠진 파일도 쓸 수 있게, 쪽의 밝기 무늬를 견줘서 쪽 번호를 맞춘다.
 * '책 쪽'은 562쪽 기준 번호, '파일 쪽'은 넣은 PDF의 번호.
 */
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { PAGE_PRINTS, PRINT_COLS, PRINT_ROWS } from '../data/bookPrints'

export const KNOWN_PAGES = 562
const SAVED = 'bookPageMap'
const VERSION = 1

/** 파일 쪽 → 책 쪽 (0은 이 책 안내표에 없는 쪽) */
let toBook: number[] | null = null
/** 책 쪽 → 파일 쪽 */
let toFile: number[] | null = null
let known = false
let turn = 0

/** 안내표와 맞는 책이 열려 있는지 */
export const isKnownBook = () => known
export const bookPage = (file: number): number => (toBook ? (toBook[file] ?? 0) : file)
export const filePage = (book: number): number => (toFile ? toFile[book] : book)
/** 쪽 맞춤이 바뀔 때마다 달라지는 번호 */
export const mapTurn = () => turn

/** 쪽을 칸으로 나눠 칸마다 어두운 정도를 0~15로 적는다. 글자를 알아볼 수 없는 거친 무늬다 */
export function printOf(canvas: HTMLCanvasElement): number[] {
  const { width: w, height: h } = canvas
  const px = canvas.getContext('2d')!.getImageData(0, 0, w, h).data
  const sum = new Array<number>(PRINT_COLS * PRINT_ROWS).fill(0)
  const n = new Array<number>(PRINT_COLS * PRINT_ROWS).fill(0)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const c = Math.floor((y * PRINT_ROWS) / h) * PRINT_COLS + Math.floor((x * PRINT_COLS) / w)
      const i = (y * w + x) * 4
      sum[c] += 255 - (px[i] + px[i + 1] + px[i + 2]) / 3
      n[c]++
    }
  return sum.map((s, i) => Math.min(15, Math.round(s / Math.max(1, n[i]) / 4)))
}

/** 두 무늬가 닮은 정도 (상관계수, 1이면 같음) */
function likeness(a: number[], b: number[]): number {
  const mean = (v: number[]) => v.reduce((x, y) => x + y, 0) / v.length
  const [ma, mb] = [mean(a), mean(b)]
  let ab = 0, aa = 0, bb = 0
  a.forEach((x, i) => {
    ab += (x - ma) * (b[i] - mb)
    aa += (x - ma) ** 2
    bb += (b[i] - mb) ** 2
  })
  return aa && bb ? ab / Math.sqrt(aa * bb) : 0
}

const LEN = PRINT_COLS * PRINT_ROWS
const saved = (book: number) => [...PAGE_PRINTS.slice((book - 1) * LEN, book * LEN)].map((c) => parseInt(c, 16))
const SURE = 0.93

type Render = (doc: PDFDocumentProxy, page: number, width: number) => Promise<HTMLCanvasElement>

/** 책 쪽마다 파일 쪽이 얼마나 밀려 있는지 찾는다. 다른 책이면 null */
async function findShifts(doc: PDFDocumentProxy, render: Render): Promise<number[] | null> {
  const total = doc.numPages
  const extra = total - KNOWN_PAGES
  const seen = new Map<number, number[]>()
  async function look(file: number) {
    let v = seen.get(file)
    if (!v) {
      v = printOf(await render(doc, file, PRINT_WIDTH))
      seen.set(file, v)
    }
    return v
  }
  /** 이 책 쪽과 가장 닮은 파일 쪽의 밀린 정도 */
  async function shiftAt(book: number, lo: number, hi: number, first?: number): Promise<number | null> {
    const want = saved(book)
    let best: number | null = null
    let top = 0
    let next = 0
    const all = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)
    for (const s of first == null ? all : [first, ...all]) {
      if (book + s < 1 || book + s > total) continue
      if (s === best) continue
      const score = likeness(want, await look(book + s))
      if (score > top) [best, top, next] = [s, score, top]
      else if (score > next) next = score
      // 앞에서 찾은 만큼 그대로 밀려 있으면 더 찾지 않는다
      if (s === first && score > 0.97) return s
    }
    // 다시 압축한 파일은 무늬가 조금 달라지므로, 덜 닮았어도 옆 쪽들보다 뚜렷하게 닮았으면 맞는 쪽이다
    return top > SURE || (top > 0.8 && top - next > 0.05) ? best : null
  }
  const lo = Math.min(0, extra) - 4
  const hi = Math.max(0, extra) + 4
  const marks: [number, number][] = []
  let misses = 0
  for (const book of ANCHORS) {
    const s = await shiftAt(book, lo, hi, marks[marks.length - 1]?.[1] ?? (extra > 0 ? extra : undefined))
    if (s != null) marks.push([book, s])
    else if (++misses >= 3 && marks.length < misses) return null
  }
  if (marks.length < ANCHORS.length / 2) return null

  const shift = new Array<number>(KNOWN_PAGES + 1).fill(0)
  /** a와 b 사이 어디에서 밀린 정도가 바뀌는지 반씩 좁혀 간다 */
  async function fill(a: [number, number], b: [number, number]): Promise<void> {
    if (a[1] === b[1] || b[0] - a[0] <= 1) {
      for (let p = a[0]; p < b[0]; p++) shift[p] = a[1]
      return
    }
    const mid = Math.floor((a[0] + b[0]) / 2)
    const s = (await shiftAt(mid, Math.min(a[1], b[1]), Math.max(a[1], b[1]))) ?? a[1]
    await fill(a, [mid, s])
    await fill([mid, s], b)
  }
  for (let i = 1; i < marks.length; i++) await fill(marks[i - 1], marks[i])
  const [first, last] = [marks[0], marks[marks.length - 1]]
  for (let p = 1; p < first[0]; p++) shift[p] = first[1]
  for (let p = last[0]; p <= KNOWN_PAGES; p++) shift[p] = last[1]
  return shift
}
const PRINT_WIDTH = 180
/** 책 곳곳에서 그림이나 표가 있어 옆 쪽과 헷갈리지 않는 쪽 */
const ANCHORS = [9, 25, 63, 85, 139, 179, 235, 265, 295, 339, 351, 395, 402, 433, 469, 493, 515, 531, 559]

function use(shift: number[] | null, total: number) {
  known = !!shift
  turn++
  if (!shift || shift.every((s) => !s)) {
    toBook = toFile = null
    return
  }
  toFile = shift.map((s, p) => Math.max(1, Math.min(total, p + s)))
  toBook = new Array<number>(total + 1).fill(0)
  for (let p = 1; p <= KNOWN_PAGES; p++) toBook[toFile[p]] = p
}

/** 연 책의 쪽을 안내표와 맞춘다. 한 번 맞춘 결과는 이 브라우저에 적어 둔다 */
export async function fitBook(doc: PDFDocumentProxy, render: Render): Promise<void> {
  const total = doc.numPages
  if (total === KNOWN_PAGES) return use(new Array<number>(KNOWN_PAGES + 1).fill(0), total)
  const id = `${VERSION}:${doc.fingerprints[0]}:${total}`
  try {
    const old = JSON.parse(localStorage.getItem(SAVED) ?? 'null') as { id: string; shift: number[] | null } | null
    if (old?.id === id) return use(old.shift, total)
  } catch {
    // 적어 둔 것을 못 읽으면 다시 맞춘다
  }
  if (Math.abs(total - KNOWN_PAGES) > 60) return use(null, total)
  try {
    const shift = await findShifts(doc, render)
    use(shift, total)
    localStorage.setItem(SAVED, JSON.stringify({ id, shift }))
  } catch {
    if (!known) use(null, total)
  }
}
