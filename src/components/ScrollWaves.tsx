import { useEffect, useRef } from 'react'

/** 한 주기 W px짜리 물결을 길게 이어 그린 경로 */
function wavePath(width: number, period: number, amp: number, base: number, height: number) {
  let d = `M0 ${base}`
  for (let x = 0; x < width; x += period) {
    d += ` q${period / 4} ${-amp} ${period / 2} 0 t${period / 2} 0`
  }
  return d + ` V${height} H0 Z`
}

/** 화면에 물결 4~5개가 보이도록: 보이는 폭 1000 안에 주기 220 */
const LAYERS = [{ color: '#3d3fd6', opacity: 1, period: 220, amp: 30, base: 48, k: 1 }]
const H = 140
const PAD = 300 // 좌우로 출렁일 때 끝이 안 보이도록 여유
const W = 1000 + PAD * 2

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
      x = Math.max(-160, Math.min(160, x))
      refs.current.forEach((g, i) => {
        if (!g) return
        const L = LAYERS[i]
        const dy = -Math.min(8, Math.abs(v) * 0.5) * (i % 2 ? -1 : 1)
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
      <svg viewBox={`${PAD} 0 1000 ${H + 60}`} preserveAspectRatio="none" width="100%" height="100%">
        {LAYERS.map((L, i) => (
          <g key={i} ref={(el) => void (refs.current[i] = el)}>
            <path d={wavePath(W, L.period, L.amp, L.base, H + 120)} fill={L.color} opacity={L.opacity} />
          </g>
        ))}
      </svg>
    </div>
  )
}
