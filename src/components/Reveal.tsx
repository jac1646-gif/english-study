import { useEffect, useRef, useState, type ReactNode } from 'react'

/** 화면에 들어오면 투명 → 불투명, 아래 → 제자리로 슥 올라오며 나타난다 */
export function Reveal({
  children,
  as: Tag = 'div',
  className = '',
  delay = 0,
  amount = 0.12,
}: {
  children: ReactNode
  as?: 'div' | 'section' | 'li'
  className?: string
  delay?: number
  /** 이만큼(0~1) 보이면 나타난다 */
  amount?: number
}) {
  const ref = useRef<HTMLElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShown(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting && e.intersectionRatio >= amount) setShown(true)
          // 다시 위로 올려서 화면 아래쪽으로 빠지면 숨긴다 (위로 지나간 건 그대로)
          else if (e.boundingClientRect.top > 0) setShown(false)
        }
      },
      { threshold: [0, amount] },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [amount])

  return (
    <Tag
      ref={ref as never}
      className={`reveal ${shown ? 'in' : ''} ${className}`}
      style={{ transitionDelay: shown ? `${delay}ms` : '0ms' }}
    >
      {children}
    </Tag>
  )
}
