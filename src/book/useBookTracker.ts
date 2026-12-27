import { useEffect, useRef, type RefObject } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { unitAt } from '../data/bookIndex'
import { bookDb } from './bookDb'
import { bookPage, isKnownBook } from './bookMap'
import { addBookTime, addStep, bookStats, planToday, READ_SEC, syncSteps } from './plan'

/**
 * 책을 보는 동안 공부 시간, 읽은 쪽, 채점한 문제를 진도에 적는다.
 * timer는 useStudyTimer가 센 초 (자리를 비우면 멈춘다). 오늘 분량을 얼마나 했는지 돌려준다.
 */
export function useBookTracker(shown: number[], total: number, timer: RefObject<number>): { pct: number; full: boolean } | undefined {
  const pages = useRef(shown)
  pages.current = shown

  const graded = useLiveQuery(() => bookDb.sheets.toArray())
  const ready = useRef<Promise<void>>(null)
  useEffect(() => {
    ready.current ??= syncSteps()
    void ready.current.then(() => planToday(total))
  }, [total])
  useEffect(() => {
    if (graded) void ready.current?.then(syncSteps)
  }, [graded])

  useEffect(() => {
    let last = timer.current
    let pending = 0
    const seen = new Map<number, number>()
    const tick = setInterval(() => {
      const d = timer.current - last
      if (d <= 0) return
      last = timer.current
      pending += d
      for (const p of pages.current) {
        const before = seen.get(p) ?? 0
        seen.set(p, before + d)
        if (before >= READ_SEC || before + d < READ_SEC) continue
        const known = isKnownBook()
        const b = known ? bookPage(p) : p
        if (b && !(known && unitAt(p))) void addStep(`p${b}`)
      }
      if (pending >= 15) {
        void addBookTime(pending).then(() => planToday(total))
        pending = 0
      }
    }, 1000)
    return () => {
      clearInterval(tick)
      if (pending) void addBookTime(pending)
    }
  }, [timer, total])

  const s = useLiveQuery(() => bookStats(total), [total])
  return s && { pct: s.today.pct, full: s.today.state === 'full' }
}
