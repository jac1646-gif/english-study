import { useEffect, useRef } from 'react'
import { addStudyTime } from './log'

/** 마지막 입력 후 이 시간이 지나면 자리를 비운 것으로 본다 */
const IDLE_SEC = 90

/**
 * 공부 화면에 있는 동안 실제로 공부한 시간을 잰다.
 * 탭이 보이고 최근 90초 안에 키보드/마우스 입력이 있을 때만 센다.
 * 15초마다 오늘의 공부 시간에 더한다.
 * 반환값 ref.current = 이 화면에서 센 총 초
 */
export function useStudyTimer(active = true) {
  const total = useRef(0)
  const lastInput = useRef(Date.now())

  useEffect(() => {
    if (!active) return
    const bump = () => {
      lastInput.current = Date.now()
    }
    const evs = ['keydown', 'mousedown', 'mousemove', 'touchstart', 'wheel']
    evs.forEach((e) => window.addEventListener(e, bump, { passive: true }))
    // 음성을 듣고만 있어도 공부하는 중으로 본다
    window.addEventListener('timeupdate', bump, { capture: true })
    let pending = 0
    const tick = setInterval(() => {
      const visible = document.visibilityState === 'visible'
      const recent = Date.now() - lastInput.current < IDLE_SEC * 1000
      if (visible && recent) {
        total.current += 1
        pending += 1
      }
      if (pending >= 15) {
        void addStudyTime(pending)
        pending = 0
      }
    }, 1000)
    return () => {
      evs.forEach((e) => window.removeEventListener(e, bump))
      window.removeEventListener('timeupdate', bump, { capture: true })
      clearInterval(tick)
      if (pending > 0) void addStudyTime(pending)
    }
  }, [active])

  return total
}
