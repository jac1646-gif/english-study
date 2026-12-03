import { useEffect, useRef } from 'react'

/** 한 주기 W px짜리 물결을 길게 이어 그린 경로 */
function wavePath(width: number, period: number, amp: number, base: number, height: number) {
  let d = `M0 ${base}`
  for (let x = 0; x < width; x += period) {
    d += ` q${period / 4} ${-amp} ${period / 2} 0 t${period / 2} 0`
  }
  return d + ` V${height} H0 Z`
}

const LAYERS = [
  { color: '#8fd8f7', opacity: 0.55, period: 260, amp: 16, base: 40, k: 1.0 },
  { color: '#5e7dea', opacity: 0.45, period: 320, amp: 18, base: 58, k: -0.8 },
  { color: '#3d3fd6', opacity: 0.55, period: 220, amp: 12, base: 78, k: 1.3 },
]
const H = 120
const W = 3200

/**
 * 화면 하단에 고정된 파란 물결.
 * 가만히 있을 땐 멈춰 있고, 스크롤할 때만 그 속도만큼 좌우로 출렁이다가 천천히 가라앉는다.
 */
export function ScrollWaves() {
  const refs = useRef<(SVGGElement | null)[]>([])

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    let lastY = window.scrollY
    let x = 0 // 출렁인 정도
    let v = 0 // 속도
    let raf = 0

    const frame = () => {
      // 스프링: 제자리로 돌아오려는 힘 + 마찰
      v += -x * 0.035
      v *= 0.93
      x += v
      x = Math.max(-140, Math.min(140, x))
      refs.current.forEach((g, i) => {
        if (!g) return
        const L = LAYERS[i]
        const dy = Math.min(10, Math.abs(v) * 0.6) * (i % 2 ? 1 : -1)
        g.setAttribute('transform', `translate(${(x * L.k).toFixed(2)} ${dy.toFixed(2)})`)
      })
      if (Math.abs(x) > 0.05 || Math.abs(v) > 0.05) raf = requestAnimationFrame(frame)
      else {
        x = 0
        v = 0
        raf = 0
        refs.current.forEach((g) => g?.setAttribute('transform', 'translate(0 0)'))
      }
    }
    const onScroll = () => {
      const y = window.scrollY
      const d = y - lastY
      lastY = y
      v += Math.max(-12, Math.min(12, d * 0.25))
      if (!raf) raf = requestAnimationFrame(frame)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="scroll-waves" aria-hidden="true">
      <svg viewBox={`200 0 ${W - 400} ${H}`} preserveAspectRatio="none" width="100%" height="100%">
        {LAYERS.map((L, i) => (
          <g key={i} ref={(el) => void (refs.current[i] = el)}>
            <path d={wavePath(W, L.period, L.amp, L.base, H)} fill={L.color} opacity={L.opacity} />
          </g>
        ))}
      </svg>
    </div>
  )
}
