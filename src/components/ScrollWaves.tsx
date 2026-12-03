import { useEffect, useRef } from 'react'

/** 보이는 폭 1000 기준. 길이가 서로 다른 물결 3개를 겹쳐서 높낮이가 불규칙하게 */
const W = 1000
const H = 260 // 화면 아래로 60px 더 깔려 있다
const BASE = 125
/** 좌우는 높고 가운데는 낮게 (가운데 기준 오목한 정도) */
const BOWL = 45
const WAVES = [
  { len: 330, amp: 30, speed: 1.0 },
  { len: 190, amp: 11, speed: -1.7 },
  { len: 560, amp: 16, speed: 0.6 },
]
const COLOR = '#3d3fd6'

function shape(phase: number[], boost: number): string {
  let d = ''
  for (let x = -10; x <= W + 10; x += 10) {
    const c = (x - W / 2) / (W / 2)
    let y = BASE - BOWL * c * c
    WAVES.forEach((w, i) => {
      y += w.amp * (1 + boost * (i === 1 ? 0.6 : 0.25)) * Math.sin((2 * Math.PI * x) / w.len + phase[i])
    })
    d += `${x === -10 ? 'M' : 'L'}${x} ${y.toFixed(1)}`
  }
  return d + ` L${W + 10} ${H} L-10 ${H} Z`
}

/**
 * 화면 하단에 고정된 파란 물결.
 * 가만히 있으면 멈춰 있고, 스크롤하면 잔잔하게 불규칙적으로 일렁이다가 천천히 가라앉는다.
 */
export function ScrollWaves() {
  const pathRef = useRef<SVGPathElement>(null)
  const init = [0.3, 1.9, 4.1]

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const phase = [...init]
    let energy = 0 // 스크롤로 쌓이는 출렁임
    let dir = 1
    let lastY = window.scrollY
    let raf = 0
    let t = 0

    const frame = () => {
      t += 1
      // 느리고 불규칙하게: 물결마다 속도가 다르고, 속도도 시간에 따라 살짝 흔들린다
      WAVES.forEach((w, i) => {
        const wobble = 0.6 + 0.4 * Math.sin(t * 0.013 * (i + 1) + i * 2)
        phase[i] += energy * 0.022 * w.speed * wobble * dir
      })
      pathRef.current?.setAttribute('d', shape(phase, energy * 0.5))
      energy *= 0.98 // 천천히 가라앉음
      if (energy > 0.004) raf = requestAnimationFrame(frame)
      else {
        energy = 0
        raf = 0
        pathRef.current?.setAttribute('d', shape(phase, 0))
      }
    }
    const onScroll = () => {
      const y = window.scrollY
      const d = y - lastY
      lastY = y
      if (d) dir = d > 0 ? 1 : -1
      energy = Math.min(1.6, energy + Math.abs(d) * 0.003)
      if (!raf) raf = requestAnimationFrame(frame)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="scroll-waves" aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" width="100%" height="100%">
        <path ref={pathRef} d={shape(init, 0)} fill={COLOR} />
      </svg>
    </div>
  )
}
