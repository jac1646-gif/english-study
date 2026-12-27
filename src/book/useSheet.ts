import { useCallback, useEffect, useRef, useState } from 'react'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { gradeSheet, KEY_LABEL, readKey } from '../ai/bookTasks'
import { trackAi } from '../ai/provider'
import { correctWriting, type WritingFeedback } from '../ai/tasks'
import { unitHint, type BookUnit } from '../data/bookIndex'
import { SPOT_HINTS } from '../data/bookSpots'
import { db } from '../db/db'
import { bookDb, type KeyItem, type Sheet } from './bookDb'
import { checkAnswer, isChoice, isFilled, orderSpot, sameBookAnswer, saveBookMistake, splitKey, usableOrder } from './grade'
import { pageImages, pageRange } from './pdf'

type Results = Sheet['results']
interface Status {
  busy?: boolean
  msg?: string
  err?: string
  /** 글쓰기 첨삭 결과 */
  fb?: WritingFeedback
}

/** 답안지 한 장의 상태와 채점. 책 위에서 누르는 답과 옆 칸 답안지가 같은 것을 쓴다 */
export interface SheetApi {
  key: string
  label: string
  unit: BookUnit | null
  /** null: 아직 답안지를 만들지 않은 쪽 */
  sheet: Sheet | null
  /** 책 위나 옆 칸에서 채점할 수 있는 답안지인지 (글쓰기·말하기는 따로) */
  solvable: boolean
  qs: number[]
  /** 답을 다 적은 번호 */
  filled: number[]
  /** 채점이 끝난 번호 */
  done: number[]
  right: number
  busy: boolean
  msg?: string
  err?: string
  fb?: WritingFeedback
  choice: (q: number) => boolean
  answer: (q: number, v: string) => void
  gradeAi: () => Promise<void>
  /** 이메일·토론 글 첨삭 */
  checkEssay: () => Promise<void>
  /** 직접 적은 정답으로 채점. 성공하면 true */
  gradeByKey: (line: string, target: number[], choice: boolean) => Promise<boolean>
  /** 맞음·틀림을 직접 정한다 */
  mark: (q: number, ok: boolean) => Promise<void>
  reset: () => void
  create: (s: Pick<Sheet, 'q' | 'form'>) => void
  remove: () => void
  patch: (f: (s: Sheet) => Sheet) => Promise<void>
}

const blank = (u: BookUnit): Sheet => ({ key: u.id, from: u.from, to: u.to, q: u.q, form: u.form, answers: {}, results: {} })

/** 미리 읽고 있는 정답표. 풀기 시작하면 읽어 두어서 채점을 누를 때 기다리지 않게 한다 */
const reading = new Map<string, Promise<unknown>>()
/** 미리 읽기는 단원마다 한 번만 해 본다 (실패하면 채점을 누를 때 다시 읽는다) */
const tried = new Set<string>()

/** AI에게 보낼 문제 쪽과 해설 쪽. 해설이 같은 쪽에 있으면 한 번만 보낸다 */
export async function unitImages(doc: PDFDocumentProxy, u: BookUnit) {
  const pages = pageRange(u.from, u.to)
  const ans = pageRange(...u.ans).filter((p) => !pages.includes(p))
  return { images: await pageImages(doc, [...pages, ...ans]), answers: ans.length }
}
export const hintOf = (u: BookUnit) => [unitHint(u), SPOT_HINTS[u.id]].filter(Boolean).join('\n')

export function useSheet(doc: PDFDocumentProxy, page: number, unit: BookUnit | null, onGraded: (correct: number, total: number) => void): SheetApi | null {
  const key = unit?.id ?? `p${page}`
  const label = unit?.label ?? `책 ${page}쪽 문제`
  // 빨리 이어서 적어도 앞의 답이 사라지지 않게 최신 값을 들고 있는다
  const ref = useRef<{ key: string; sheet: Sheet | null } | null>(null)
  const [, redraw] = useState(0)
  const [status, setStatus] = useState<Record<string, Status>>({})

  useEffect(() => {
    let live = true
    void bookDb.sheets.get(key).then((s) => {
      if (!live) return
      ref.current = { key, sheet: s && unit ? { ...s, from: unit.from, to: unit.to } : (s ?? (unit ? blank(unit) : null)) }
      redraw((n) => n + 1)
    })
    return () => {
      live = false
    }
  }, [key, unit])

  /** 채점하는 사이 다른 쪽으로 넘어갔어도 원래 답안지에 적는다 */
  const patch = useCallback(
    async (f: (s: Sheet) => Sheet) => {
      if (ref.current?.key === key) {
        if (!ref.current.sheet) return
        ref.current = { key, sheet: f(ref.current.sheet) }
        redraw((n) => n + 1)
        await bookDb.sheets.put(ref.current.sheet!)
        return
      }
      const s = (await bookDb.sheets.get(key)) ?? (unit ? blank(unit) : null)
      if (s) await bookDb.sheets.put(f(s))
    },
    [key, unit],
  )

  if (ref.current?.key !== key) return null
  const sheet = ref.current.sheet
  const now = status[key] ?? {}
  const say = (s: Status) => setStatus((all) => ({ ...all, [key]: s }))
  const qs = sheet ? pageRange(sheet.q[0], sheet.q[1]) : []
  const choice = (q: number) => isChoice(sheet!.form, q, unit)
  const filled = qs.filter((q) => isFilled(sheet!.answers[q]))
  const done = qs.filter((q) => sheet!.results[q])

  async function finish(results: Results, keys: Record<number, KeyItem> = {}) {
    await patch((s) => ({ ...s, results: { ...s.results, ...results } }))
    const at = { ...sheet!, results }
    const list = Object.keys(results).map(Number)
    const bad = list.filter((q) => !results[q].ok)
    for (const q of bad) await saveBookMistake(at, q, label, choice(q), keys[q])
    onGraded(list.length - bad.length, list.length)
    return `${list.length}문제 중 ${list.length - bad.length}개 ${unit?.open ? '좋아요' : '맞았어요'}.${bad.length && !unit?.open ? ` 틀린 ${bad.length}개는 오답 노트에 담았고 내일 복습에 나와요.` : ' 👏'}`
  }

  /** 이 단원 정답표. 한 번 읽은 정답은 저장해 두고 다시 쓴다 */
  async function unitKey(u: BookUnit, need: number[], quiet = false): Promise<Record<number, KeyItem>> {
    const have = (await bookDb.keys.get(key))?.items ?? {}
    if (need.every((q) => have[q])) return have
    const ask = qs
      .filter((q) => !have[q])
      .map((q) => {
        const spot = orderSpot(u.from, u.to, q)
        return spot ? { q, kind: 'order' as const, chips: spot[2].length } : { q, kind: !choice(q) ? ('blank' as const) : u.opts?.length === 2 ? ('pair' as const) : ('choice' as const) }
      })
    const { images, answers } = await unitImages(doc, u)
    const got = await readKey(images, answers, ask, hintOf(u), quiet)
    for (const q of Object.keys(got).map(Number)) {
      const spot = orderSpot(u.from, u.to, q)
      if (spot && !usableOrder(got[q], spot)) delete got[q]
    }
    const items = { ...have, ...got }
    await bookDb.keys.put({ key, items })
    return items
  }

  function readAhead() {
    if (!unit || unit.free || tried.has(key) || (sheet?.form !== 'choice' && sheet?.form !== 'text')) return
    tried.add(key)
    const work = unitKey(unit, qs, true)
      .catch(() => {})
      .finally(() => reading.delete(key))
    reading.set(key, work)
  }

  async function gradeAi() {
    if (now.busy) return
    say({ busy: true })
    try {
      const todo = filled.filter((q) => !sheet!.results[q])
      const results: Results = {}
      let keys: Record<number, KeyItem> = {}
      const mine = Object.fromEntries(todo.map((q) => [q, sheet!.answers[q]]))
      if (unit?.free) {
        // 해석이나 메모는 글자로 견줄 수 없어서 AI가 뜻을 보고 판단한다
        const { images, answers } = await unitImages(doc, unit)
        for (const x of await gradeSheet(images, answers, mine, hintOf(unit))) results[x.q] = { ok: x.ok, answer: x.answer, why: x.why }
      } else if (unit) {
        const ahead = reading.get(key)
        if (ahead) await trackAi(KEY_LABEL, ahead)
        keys = await unitKey(unit, todo)
        for (const q of todo) {
          const k = keys[q]
          if (k) results[q] = { ok: checkAnswer(sheet!.answers[q], k), answer: k.answer, why: k.why }
        }
      } else {
        for (const x of await gradeSheet(await pageImages(doc, pageRange(sheet!.from, sheet!.to)), 0, mine)) {
          // 객관식은 글자를 직접 비교해서 AI가 채점을 헷갈릴 일을 없앤다
          const letter = x.answer.toUpperCase().match(/[A-D]/)?.[0]
          if (choice(x.q) && !letter) continue
          const ok = choice(x.q) ? letter === mine[x.q] : x.ok || sameBookAnswer(mine[x.q], x.answer)
          results[x.q] = { ok, answer: choice(x.q) ? letter! : x.answer, why: x.why }
        }
      }
      const n = Object.keys(results).length
      if (!n) throw new Error('채점 결과를 읽지 못했어요. 다시 눌러 주세요.')
      const msg = await finish(results, keys)
      say({ msg, ...(n < todo.length ? { err: `${todo.length - n}문제는 채점하지 못했어요. 한 번 더 누르면 그 문제만 다시 채점해요.` } : {}) })
    } catch (e) {
      say({ err: (e as Error).message })
    }
  }

  async function checkEssay() {
    if (now.busy || !sheet) return
    say({ busy: true, fb: now.fb })
    try {
      const images = await pageImages(doc, pageRange(sheet.from, sheet.to))
      const seen = '함께 보낸 책 쪽 그림의 영어 문제 상자에 적혀 있음'
      const fb = await correctWriting(
        sheet.answers[sheet.q[0]] ?? '',
        label.includes('이메일') ? { kind: 'email', situation: seen, points: [seen] } : { kind: 'discussion', question: seen, posts: [seen] },
        images,
      )
      say({ fb })
      onGraded(0, 0)
    } catch (e) {
      say({ err: (e as Error).message, fb: now.fb })
    }
  }

  async function gradeByKey(line: string, target: number[], isAbcd: boolean) {
    const keys = splitKey(line, isAbcd, unit)
    if (keys.length !== target.length) {
      say({ err: `정답을 ${target.length}개 적어 주세요. 지금은 ${keys.length}개예요.` })
      return false
    }
    const results: Results = {}
    target.forEach((q, i) => {
      const mine = sheet!.answers[q]?.trim()
      if (mine && !sheet!.results[q]) results[q] = { ok: sameBookAnswer(mine, keys[i]), answer: keys[i] }
    })
    if (!Object.keys(results).length) {
      say({ err: '채점할 답이 없어요. 답을 먼저 적어 주세요.' })
      return false
    }
    say({ msg: await finish(results) })
    return true
  }

  async function mark(q: number, ok: boolean) {
    const old = sheet!.results[q]
    const saved = await bookDb.keys.get(key)
    const k = saved?.items[q]
    const r = old ? { ...old, ok } : { ok, answer: '' }
    await patch((s) => ({ ...s, results: { ...s.results, [q]: r } }))
    if (!old) onGraded(ok ? 1 : 0, 1)
    if (!ok) await saveBookMistake({ ...sheet!, results: { [q]: r } }, q, label, choice(q), k)
    else {
      const m = await db.mistakes.where('[kind+refId]').equals(['book', sheet!.from * 1000 + q]).first()
      if (m?.id != null) await db.mistakes.delete(m.id)
    }
    // 읽어 둔 정답이 틀렸을 수 있으니 다음에는 다시 읽는다
    if (old && saved && k) {
      delete saved.items[q]
      await bookDb.keys.put(saved)
    }
  }

  return {
    key,
    label,
    unit,
    sheet,
    solvable: !!sheet && (sheet.form === 'choice' || sheet.form === 'text'),
    qs,
    filled,
    done,
    right: done.filter((q) => sheet!.results[q].ok).length,
    busy: !!now.busy,
    msg: now.msg,
    err: now.err,
    fb: now.fb,
    choice,
    answer: (q, v) => {
      readAhead()
      if (!ref.current?.sheet?.results[q]) void patch((s) => ({ ...s, answers: { ...s.answers, [q]: v } }))
    },
    gradeAi,
    checkEssay,
    gradeByKey,
    mark,
    reset: () => {
      say({})
      void patch((s) => ({ ...s, answers: {}, results: {} }))
    },
    create: (s) => {
      ref.current = { key, sheet: { key, from: page, to: page, ...s, answers: {}, results: {} } }
      redraw((n) => n + 1)
      void bookDb.sheets.put(ref.current.sheet!)
    },
    remove: () => {
      ref.current = { key, sheet: null }
      redraw((n) => n + 1)
      void bookDb.sheets.delete(key)
    },
    patch,
  }
}

