/**
 * 메뉴 아이콘: 손으로 대충 그린 낙서(두들) 느낌.
 * 검은 손그림 선 + 살짝 어긋나게 칠한 색 덩어리. 일부러 삐뚤삐뚤하게(선을 흔드는 필터).
 */
import type { ReactNode } from 'react'

export type NavIconName =
  | 'home'
  | 'review'
  | 'learn'
  | 'test'
  | 'listening'
  | 'speaking'
  | 'writing'
  | 'mock'
  | 'mini'
  | 'guide'
  | 'book'
  | 'bookplan'
  | 'reading'
  | 'ranking'
  | 'words'
  | 'mistakes'
  | 'records'
  | 'settings'

const INK = '#22202b'
const C = {
  yellow: '#ffd23f',
  pink: '#ff9cc6',
  sky: '#8fd8f7',
  green: '#93dfa5',
  orange: '#ffad7a',
  purple: '#c3b8ff',
}

/** 귀여운 얼굴 (점 눈 두 개 + 작은 웃음) */
function Face({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="-2.2" cy="0" r="0.95" fill={INK} stroke="none" />
      <circle cx="2.2" cy="0" r="0.95" fill={INK} stroke="none" />
      <path d="M-1.3 1.9q1.3 1.1 2.6 0" />
    </g>
  )
}

function gear(cx: number, cy: number, r: number, bump: number, n: number) {
  const pts: string[] = []
  const steps = n * 4
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2 + 0.2
    const rr = i % 4 < 2 ? r + bump : r
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`)
  }
  return 'M' + pts.join('L') + 'Z'
}

/** 색 덩어리 (선과 살짝 어긋나게) + 손그림 선 */
const GLYPHS: Record<NavIconName, { blob: ReactNode; line: ReactNode }> = {
  home: {
    blob: <path d="M7 15 16 7.5 25 15v10.5H7Z" fill={C.yellow} />,
    line: (
      <>
        <path d="M5.5 15.5 16 6.5l10.5 9" />
        <path d="M8 13.6V25.8h16V13.6" />
        <path d="M21 9.6V6.8h2.4v5" />
        <path d="M22.6 4.4q1-1.2 0-2.4" />
        <path d="M14 25.8v-5.2q2-1.4 4 0v5.2" />
        <Face x={16} y={15.6} s={0.9} />
      </>
    ),
  },
  review: {
    blob: <circle cx="17" cy="17" r="8.5" fill={C.sky} />,
    line: (
      <>
        <path d="M24.6 13.4A9 9 0 0 0 8.2 11.6" />
        <path d="M7.6 7.4l.6 4.4 4.3-.8" />
        <path d="M7.4 18.6a9 9 0 0 0 16.4 1.8" />
        <path d="M24.4 24.6l-.6-4.4-4.3.8" />
        <Face x={16} y={15.4} s={0.85} />
      </>
    ),
  },
  learn: {
    blob: <path d="M15.5 6.5l2.7 6 6.4.7-4.8 4.3 1.4 6.3-5.7-3.3-5.6 3.3 1.3-6.3-4.8-4.3 6.4-.7Z" fill={C.yellow} transform="translate(1 1)" />,
    line: (
      <>
        <path d="M16 5l2.7 6 6.4.7-4.8 4.3 1.4 6.3L16 19l-5.7 3.3 1.4-6.3-4.8-4.3 6.4-.7Z" />
        <Face x={16} y={14.2} s={0.75} />
        <path d="M26 22.5v4M24 24.5h4" />
        <path d="M5.5 23.5v2.6M4.2 24.8h2.6" />
      </>
    ),
  },
  test: {
    blob: <rect x="8.5" y="6.5" width="14" height="19" rx="2" fill={C.pink} />,
    line: (
      <>
        <path d="M7.5 5.5h13.6l2.4 2.6v17.4H7.5Z" />
        <path d="M10.6 11.4l1.4 1.5 2.6-3" />
        <path d="M16.4 11.6h4" />
        <path d="M10.6 17.4l1.4 1.5 2.6-3" />
        <path d="M16.4 17.6h4" />
        <path d="M10.8 22.6h6" />
        <path d="M26.6 12.4l-6.4 12.2-2 1.2.1-2.4 6.4-12.2Z" fill="#fff" />
      </>
    ),
  },
  listening: {
    blob: (
      <>
        <rect x="6.5" y="16.5" width="6" height="9" rx="2.5" fill={C.orange} />
        <rect x="20.5" y="16.5" width="6" height="9" rx="2.5" fill={C.orange} />
      </>
    ),
    line: (
      <>
        <path d="M7.5 19.5v-3.6a8.5 8.5 0 0 1 17 0v3.6" />
        <rect x="5.6" y="16" width="5.6" height="9" rx="2.4" />
        <rect x="20.8" y="16" width="5.6" height="9" rx="2.4" />
        <path d="M15 12.6v5.2" />
        <circle cx="13.9" cy="18" r="1.3" />
        <path d="M15 12.6l2.4 1" />
      </>
    ),
  },
  speaking: {
    blob: <rect x="12" y="5.5" width="9" height="13.5" rx="4.5" fill={C.pink} />,
    line: (
      <>
        <rect x="11" y="4.6" width="9" height="13.6" rx="4.5" />
        <path d="M7.8 14.2a7.7 7.7 0 0 0 15.4 0" />
        <path d="M15.5 21.9v4M11.6 26.2h7.8" />
        <Face x={15.5} y={10.6} s={0.75} />
        <path d="M25.6 7.8q1.6 2.2 0 4.4M27.8 6.4q2.6 3.6 0 7.2" />
      </>
    ),
  },
  writing: {
    blob: <rect x="6.5" y="10" width="20" height="14" rx="1.6" fill={C.sky} />,
    line: (
      <>
        <rect x="5.5" y="9" width="20.5" height="14.5" rx="1.6" />
        <path d="M5.8 9.6l10 7.4 10-7.4" />
        <path d="M23.6 21.6q-2.4-1.8-1.2-3.2 .9-.9 1.6.2.7-1.1 1.6-.2 1.2 1.4-2 3.2Z" fill={C.pink} />
      </>
    ),
  },
  ranking: {
    blob: <path d="M10 6.5h13v6.5a6.5 6.5 0 0 1-13 0Z" fill={C.yellow} transform="translate(.8 .8)" />,
    line: (
      <>
        <path d="M9.6 5.8h12.8v6.6a6.4 6.4 0 0 1-12.8 0Z" />
        <path d="M9.6 8.2H6.4q0 4.6 4 5.4M22.4 8.2h3.2q0 4.6-4 5.4" />
        <path d="M16 18.8v3.6M11.6 26.2h8.8l-1.2-3.8h-6.4Z" />
        <Face x={16} y={11} s={0.7} />
      </>
    ),
  },
  mock: {
    blob: <path d="M9 6.5h14l-3 5 3 5H9Z" fill={C.orange} transform="translate(.8 .8)" />,
    line: (
      <>
        <path d="M8.4 5.2v21.6" />
        <path d="M8.6 6h14.2l-3.2 5.2 3.2 5.2H8.6" />
        <Face x={14.6} y={10.6} s={0.7} />
        <path d="M5.6 26.8h6" />
      </>
    ),
  },
  reading: {
    blob: <rect x="7.5" y="6" width="15" height="19" rx="1.8" fill={C.sky} transform="translate(.8 .8)" />,
    line: (
      <>
        <path d="M7 5.4h11.6l4 4v15.8H7Z" />
        <path d="M18.4 5.6v4h4" />
        <path d="M10 13.4h9.4M10 16.6h6" />
        <circle cx="20.4" cy="20.4" r="4.2" fill="#fff" />
        <path d="M23.6 23.6l3.4 3.4" />
        <Face x={20.4} y={19.8} s={0.62} />
      </>
    ),
  },
  mini: {
    blob: <circle cx="17" cy="18" r="8.4" fill={C.green} />,
    line: (
      <>
        <circle cx="16" cy="17.4" r="8.8" />
        <path d="M13.4 5h5.2M16 5v3.4" />
        <path d="M23.4 9l2 2" />
        <path d="M16 17.4v-4.6" />
        <Face x={16} y={19.4} s={0.8} />
      </>
    ),
  },
  guide: {
    blob: <path d="M16.5 5.5a7.6 7.6 0 0 1 4.4 13.8v3h-8.8v-3A7.6 7.6 0 0 1 16.5 5.5Z" fill={C.yellow} transform="translate(.6 .6)" />,
    line: (
      <>
        <path d="M16 5a7.8 7.8 0 0 1 4.4 14.2v3h-8.8v-3A7.8 7.8 0 0 1 16 5Z" />
        <path d="M12.4 24.8h7.2M13.8 27.2h4.4" />
        <Face x={16} y={12.6} s={0.85} />
        <path d="M5 6.6l2 1.2M27 6.6l-2 1.2M3.8 13.4h2.2M28.2 13.4H26" />
      </>
    ),
  },
  book: {
    blob: <path d="M8.5 5.5h15v18h-15a2.6 2.6 0 0 0-2 1V8a2.6 2.6 0 0 1 2-2.5Z" fill={C.sky} transform="translate(.8 .8)" />,
    line: (
      <>
        <path d="M24.6 22.4V4.8H9.2A2.8 2.8 0 0 0 6.4 7.6v17" />
        <path d="M24.6 22.4H9.2a2.4 2.4 0 1 0 0 4.8h15.4Z" />
        <path d="M19.6 4.8v5.4l-1.8-1.5-1.8 1.5V4.8" />
        <Face x={15} y={15.8} s={0.9} />
      </>
    ),
  },
  bookplan: {
    blob: <path d="M6 6.5h18a2 2 0 0 1 2 2V25a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2Z" fill={C.orange} transform="translate(.8 .8)" />,
    line: (
      <>
        <path d="M6.2 6.4h19.6a2 2 0 0 1 2 2v16.8a2 2 0 0 1-2 2H6.2a2 2 0 0 1-2-2V8.4a2 2 0 0 1 2-2Z" />
        <path d="M10.4 3.8v5M21.6 3.8v5" />
        <Face x={12.2} y={17} s={0.85} />
        <path d="m18.4 18.6 2.4 2.6 4.2-5.8" />
      </>
    ),
  },
  words: {
    blob: <path d="M5.5 9.5q5-2 10.5 1 5.5-3 10.5-1v15q-5-2-10.5 1-5.5-3-10.5-1Z" fill={C.green} transform="translate(.8 1)" />,
    line: (
      <>
        <path d="M4.8 8.4q5.4-2.2 11.2 1.2 5.8-3.4 11.2-1.2v15.6q-5.4-2.2-11.2 1.2-5.8-3.4-11.2-1.2Z" />
        <path d="M16 9.6v15.6" />
        <path d="M7.8 12.6q2.8-.8 5.2.4M7.8 16.4q2.8-.8 5.2.4" />
        <path d="M19 13q2.6-1 5.2-.2" />
        <path d="M19 16.6q2.4-.7 4.6 0" />
      </>
    ),
  },
  mistakes: {
    blob: <path d="M16 6 27 25H5Z" fill={C.pink} transform="translate(.9 1)" />,
    line: (
      <>
        <path d="M15.6 5.2q.8-.6 1.4.4l9.8 17.6q.5 1.4-1 1.6H6.4q-1.6-.2-1-1.6l9.8-17.6Z" />
        <path d="M16 11.4v6.2" />
        <circle cx="16" cy="21" r="1" fill={INK} stroke="none" />
      </>
    ),
  },
  records: {
    blob: <rect x="6.5" y="8.5" width="19.5" height="17" rx="2.5" fill={C.yellow} />,
    line: (
      <>
        <rect x="5.5" y="7.4" width="20.5" height="17.6" rx="2.6" />
        <path d="M5.8 12.6h20" />
        <path d="M10.6 5v4.6M21 5v4.6" />
        <path d="M11.4 18.4l2.8 2.8 5.6-5.6" />
      </>
    ),
  },
  settings: {
    blob: <circle cx="17" cy="17" r="8" fill={C.purple} />,
    line: (
      <>
        <path d={gear(16, 16, 8.2, 2.2, 7)} />
        <circle cx="16" cy="16" r="3.2" />
      </>
    ),
  },
}

export function NavIcon({ name }: { name: NavIconName }) {
  const g = GLYPHS[name]
  const id = `doodle-${name}`
  return (
    <span className="nav-doodle">
      <svg width="34" height="34" viewBox="2 2 28 28" aria-hidden="true">
        <defs>
          {/* 선을 살짝 흔들어서 손으로 그린 느낌 */}
          <filter id={id} x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves="2" seed={name.length * 7} />
            <feDisplacementMap in="SourceGraphic" scale="2.4" />
          </filter>
        </defs>
        <g opacity="0.95" transform="translate(0.9 0.7) rotate(-3 16 16)" filter={`url(#${id})`}>
          {g.blob}
        </g>
        <g
          filter={`url(#${id})`}
          fill="none"
          stroke={INK}
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {g.line}
        </g>
      </svg>
    </span>
  )
}
