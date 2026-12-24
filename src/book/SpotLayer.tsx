import { useEffect, useRef, useState } from 'react'
import { BLANK_SPOTS, CHOICE_SPOTS, ESSAY_SPOTS, LINK_SPOTS, NOTE_SPOTS, ORDER_SPOTS, pageArea, pillLabel, TEXT_SPOTS, type Box, type OrderSpot } from '../data/bookSpots'
import type { SheetResult } from './bookDb'
import { bookPage, filePage } from './bookMap'
import { pickedChips, toggleChip } from './grade'

export function hasSpots(file: number): boolean {
  const page = bookPage(file)
  return !!(CHOICE_SPOTS[page] || BLANK_SPOTS[page] || ORDER_SPOTS[page] || TEXT_SPOTS[page] || ESSAY_SPOTS[page])
}

/** 그 문제가 보이는 쪽의 어디쯤 있는지 (0 위 ~ 1 아래). 해설 칸이 문제를 가리지 않게 쓴다 */
export function spotTop(file: number, q: number): number {
  const page = bookPage(file)
  const c = CHOICE_SPOTS[page]?.find((s) => s[0] === q)?.[1][0]
  const y = c ? ((Array.isArray(c[0]) ? c[0] : c) as Box)[1] : ((BLANK_SPOTS[page] ?? TEXT_SPOTS[page])?.find((s) => s[0] === q)?.[2] ?? ORDER_SPOTS[page]?.find((s) => s[0] === q)?.[3][0] ?? 0)
  const [, top, , h] = pageArea(page)
  return (y - top) / h
}

const pct = (v: number) => `${(v * 100).toFixed(3)}%`
const place = ([x, y, w, h]: Box): React.CSSProperties => ({ left: pct(x), top: pct(y), width: pct(w), height: pct(h) })
const LETTERS = ['A', 'B', 'C', 'D', 'E']
/** 구 종류를 적는 문제는 단추로도 넣을 수 있다 */
const PHRASE_PAGE = 19
const PHRASES = ['명사구', '동사구', '전명구', 'to부정사구', '동명사구', '분사구', '분사구문']

/** 책 쪽 위에서 보기를 누르고, 빈칸을 채우고, 단어 카드를 놓는다 */
export function SpotLayer({
  page: file,
  width,
  canvas,
  essayQ = 1,
  answers,
  results,
  onAnswer,
  only,
  focus,
  onFocus,
  goPage,
  note,
  onNote,
}: {
  page: number
  width: number
  canvas: HTMLCanvasElement | null
  /** 글쓰기 문제의 번호 */
  essayQ?: number
  answers: Record<number, string>
  results: Record<number, SheetResult>
  onAnswer: (q: number, v: string) => void
  /** 이 번호만 풀기 (복습) */
  only?: number
  /** 해설을 보고 있는 번호 */
  focus?: number | null
  onFocus?: (q: number) => void
  goPage?: (p: number) => void
  /** 이 쪽 메모 (책의 정리 칸에 이어서 보여 준다) */
  note?: string
  onNote?: (v: string) => void
}) {
  const page = bookPage(file)
  const link = goPage && LINK_SPOTS[page]
  const mine = (s: readonly [number, ...unknown[]]) => only == null || s[0] === only
  return (
    <div className="bk-spots">
      {(CHOICE_SPOTS[page] ?? []).filter(mine).map(([q, options]) =>
        options.map((o, i) => {
          const c = LETTERS[i]
          const r = results[q]
          const on = answers[q] === c
          const boxes = (Array.isArray(o[0]) ? o : [o]) as Box[]
          const state = r ? (r.answer === c ? 'right' : on ? (r.ok ? 'right' : 'wrong') : '') : on ? 'on' : ''
          const pill = pillLabel(page, q, i)
          return boxes.map((b, k) => (
            <button
              key={`${q}${c}${k}`}
              className={`bk-opt ${state} ${pill ? 'pill' : options.length === 2 ? 'pair' : ''} ${r ? 'done' : ''} ${focus === q ? 'focus' : ''}`}
              style={place(b)}
              tabIndex={k ? -1 : 0}
              aria-hidden={k > 0 || undefined}
              aria-label={`${q}번 ${c}`}
              aria-pressed={on}
              onClick={() => (r ? onFocus?.(q) : onAnswer(q, on ? '' : c))}
            >
              {pill && <span style={{ fontSize: width * 0.016 }}>{pill}</span>}
              {r && k === 0 && state && <i style={{ fontSize: width * 0.02 }}>{state === 'right' ? '✓' : '✗'}</i>}
            </button>
          ))
        }),
      )}
      {(BLANK_SPOTS[page] ?? []).filter(mine).map(([q, x, y, w, h]) => {
        const r = results[q]
        return (
          <input
            key={q}
            className={`bk-blank ${r ? (r.ok ? 'right' : 'wrong') : answers[q] ? 'on' : ''} ${focus === q ? 'focus' : ''}`}
            style={{ ...place([x, y - 0.002, w, h + 0.003]), fontSize: width * 0.0165 }}
            value={answers[q] ?? ''}
            readOnly={!!r}
            aria-label={`${q}번 빈칸`}
            title={`${q}번`}
            autoCapitalize="off"
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => onAnswer(q, e.target.value)}
            onClick={() => r && onFocus?.(q)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
              const all = [...(e.currentTarget.closest('.bk-spots')?.querySelectorAll<HTMLInputElement>('.bk-blank') ?? [])]
              all[all.indexOf(e.currentTarget) + 1]?.focus()
            }}
          />
        )
      })}
      {(TEXT_SPOTS[page] ?? []).filter(mine).map(([q, ...b]) => (
        <TextSpot key={q} page={page} q={q} box={b} width={width} value={answers[q] ?? ''} result={results[q]} focus={focus === q} onAnswer={onAnswer} onFocus={onFocus} />
      ))}
      {ESSAY_SPOTS[page] && (
        <textarea
          className="bk-write essay"
          style={{ ...place(ESSAY_SPOTS[page]), fontSize: Math.max(11, width * 0.0165), ['--bottom' as string]: pct(1 - ESSAY_SPOTS[page][1] - ESSAY_SPOTS[page][3]) }}
          value={answers[essayQ] ?? ''}
          onChange={(e) => onAnswer(essayQ, e.target.value)}
          placeholder="여기를 누르고 영어로 써 보세요"
          aria-label="책 위에 글쓰기"
          spellCheck={false}
        />
      )}
      {link && (
        <button className="bk-link" style={{ ...place(link.box), fontSize: Math.max(11, width * 0.0165) }} onClick={() => goPage(filePage(link.to))}>
          아래에 아이디어를 적고,<br />글은 {filePage(link.to)}쪽에서 써요 →
        </button>
      )}
      {NOTE_SPOTS[page] && onNote && <NoteSpot box={NOTE_SPOTS[page]} width={width} note={note ?? ''} onNote={onNote} />}
      {(ORDER_SPOTS[page] ?? []).filter(mine).map((s) => (
        <Order key={s[0]} spot={s} canvas={canvas} width={width} value={answers[s[0]]} result={results[s[0]]} onAnswer={onAnswer} onFocus={onFocus} focus={focus === s[0]} />
      ))}
    </div>
  )
}

/** 해석이나 메모를 책의 빈 줄에 적는다 */
function TextSpot({
  page,
  q,
  box,
  width,
  value,
  result,
  focus,
  onAnswer,
  onFocus,
}: {
  page: number
  q: number
  box: Box
  width: number
  value: string
  result?: SheetResult
  focus: boolean
  onAnswer: (q: number, v: string) => void
  onFocus?: (q: number) => void
}) {
  const [open, setOpen] = useState(false)
  const phrases = page === PHRASE_PAGE
  const [x, y, w, h] = box
  return (
    <>
      <textarea
        className={`bk-write ${result ? (result.ok ? 'right' : 'wrong') : value ? 'on' : ''} ${focus ? 'focus' : ''}`}
        style={{ ...place(box), fontSize: Math.max(9, width * 0.0145) }}
        value={value}
        readOnly={!!result}
        aria-label={`${q}번 답`}
        placeholder={phrases ? '눌러서 구의 종류를 차례로 골라요' : '눌러서 적어요'}
        spellCheck={false}
        onChange={(e) => onAnswer(q, e.target.value)}
        onClick={() => result && onFocus?.(q)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
      />
      {phrases && open && !result && (
        // 누르는 동안 글 칸의 커서가 사라지지 않게 한다
        <div className="bk-phrases" style={{ left: pct(x), width: pct(w), ...(y > 0.8 || width < 500 ? { bottom: pct(1 - y + 0.003) } : { top: pct(y + h + 0.003) }) }} onPointerDown={(e) => e.preventDefault()} onMouseDown={(e) => e.preventDefault()}>
          {PHRASES.map((t) => (
            <button key={t} onClick={() => onAnswer(q, value.trim() ? `${value.trim()} + ${t}` : t)}>
              {t}
            </button>
          ))}
          <button disabled={!value.trim() || value.includes('(주어)')} onClick={() => onAnswer(q, `${value.trim()}(주어)`)}>
            (주어)
          </button>
          <button disabled={!value} onClick={() => onAnswer(q, value.split(' + ').slice(0, -1).join(' + '))}>
            지우기
          </button>
        </div>
      )}
    </>
  )
}

/** 책의 '어휘 정리' 칸. 이 쪽 메모와 같은 글이다 */
function NoteSpot({ box, width, note, onNote }: { box: Box; width: number; note: string; onNote: (v: string) => void }) {
  const [text, setText] = useState<string | null>(null)
  return (
    <textarea
      className="bk-write"
      style={{ ...place(box), fontSize: Math.max(10, width * 0.0155) }}
      value={text ?? note}
      onChange={(e) => {
        setText(e.target.value)
        onNote(e.target.value)
      }}
      onBlur={() => setText(null)}
      placeholder="눌러서 단어를 정리해요 (이 쪽 메모에 저장돼요)"
      aria-label="어휘 정리"
      spellCheck={false}
    />
  )
}

/** 문장 만들기: 단어 카드를 누르면 다음 밑줄에 놓인다 */
function Order({
  spot,
  canvas,
  width,
  value,
  result,
  onAnswer,
  onFocus,
  focus,
}: {
  spot: OrderSpot
  canvas: HTMLCanvasElement | null
  width: number
  value?: string
  result?: SheetResult
  onAnswer: (q: number, v: string) => void
  onFocus?: (q: number) => void
  focus: boolean
}) {
  const [q, slots, chips, [top, high]] = spot
  const placed = pickedChips(value, slots.length)
  const state = result ? (result.ok ? 'right' : 'wrong') : ''
  const press = (chip: number) => (result ? onFocus?.(q) : chip && onAnswer(q, toggleChip(value, slots.length, chip)))
  return (
    <>
      {slots.map(([x, y, w], i) => (
        <button
          key={`s${i}`}
          className={`bk-slot ${placed[i] ? 'on' : ''} ${state} ${focus ? 'focus' : ''}`}
          style={place([x + 0.001, y - 0.021, w - 0.002, 0.021])}
          aria-label={`${q}번 ${i + 1}번째 자리${placed[i] ? ` (${placed[i]}번 카드 빼기)` : ''}`}
          onClick={() => press(placed[i])}
        >
          {placed[i] > 0 && canvas && <Crop canvas={canvas} box={[chips[placed[i] - 1][0], top, chips[placed[i] - 1][1], high]} />}
        </button>
      ))}
      {chips.map(([x, w], i) => {
        const at = placed.indexOf(i + 1)
        return (
          <button
            key={`c${i}`}
            className={`bk-chip ${at >= 0 ? 'on' : ''} ${result ? 'done' : ''}`}
            style={place([x - 0.004, top - 0.003, w + 0.008, high + 0.006])}
            aria-label={`${q}번 단어 카드 ${i + 1}`}
            aria-pressed={at >= 0}
            onClick={() => press(i + 1)}
          >
            {at >= 0 && <i style={{ fontSize: Math.max(7, width * 0.013) }}>{at + 1}</i>}
          </button>
        )
      })}
    </>
  )
}

/** 책 그림에서 단어 카드 부분만 오려서 보여 준다 */
function Crop({ canvas, box }: { canvas: HTMLCanvasElement; box: Box }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [x, y, w, h] = box
  useEffect(() => {
    const c = ref.current
    if (!c) return
    c.width = Math.max(1, Math.round(w * canvas.width))
    c.height = Math.max(1, Math.round(h * canvas.height))
    c.getContext('2d')?.drawImage(canvas, Math.round(x * canvas.width), Math.round(y * canvas.height), c.width, c.height, 0, 0, c.width, c.height)
  }, [canvas, x, y, w, h])
  return <canvas ref={ref} />
}
