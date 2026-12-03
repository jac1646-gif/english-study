import { useEffect, useRef, type ReactNode } from 'react'

/**
 * 스크롤 위치와 연동된 등장 효과.
 * 요소 윗부분이 화면 아래에서 올라오는 만큼 불투명해지고 제자리로 올라온다.
 * 위로 다시 올리면 같은 비율로 다시 흐려지며 내려간다.
 */
export function Reveal({
  children,
  as: Tag = 'div',
  className = '',
  range = 0.3,
  shift = 60,
}: {
  children: ReactNode
  as?: 'div' | 'section' | 'li'
  className?: string
  /** 화면 높이의 이 비율만큼 스크롤하는 동안 0→100% 나타난다 */
  range?: number
  /** 처음 아래로 내려가 있는 거리 (px) */
  shift?: number
}) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    let cur = 0
    let raf = 0
    const update = () => {
      raf = 0
      const vh = window.innerHeight
      const top = el.getBoundingClientRect().top - cur // 움직이기 전 원래 위치
      // 페이지 맨 아래에 닿으면 마지막 항목도 다 보이도록
      const left = document.documentElement.scrollHeight - (window.scrollY + vh)
      const nearEnd = 1 - left / (vh * range)
      const p = Math.min(1, Math.max(0, (vh - top) / (vh * range), top < vh ? nearEnd : 0))
      cur = (1 - p) * shift
      el.style.opacity = String(p)
      el.style.transform = cur ? `translateY(${cur.toFixed(1)}px)` : ''
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [range, shift])

  return (
    <Tag ref={ref as never} className={`reveal ${className}`}>
      {children}
    </Tag>
  )
}
