/**
 * 메뉴 아이콘: 홈 화면 스마일 스티커와 같은 느낌.
 * 노란 동그라미 배지 + 스마일 이모지처럼 주황빛 노랑 그라데이션 그림, 짙은 갈색 디테일.
 * 하이라이트는 거의 쓰지 않는다.
 */
export type NavIconName =
  | 'home'
  | 'review'
  | 'learn'
  | 'test'
  | 'listening'
  | 'speaking'
  | 'writing'
  | 'words'
  | 'mistakes'
  | 'records'
  | 'settings'

const DARK = '#3b2a22'

function Defs({ id }: { id: string }) {
  return (
    <defs>
      {/* 스마일 이모지 얼굴 색 */}
      <linearGradient id={`${id}-face`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffb86b" />
        <stop offset="0.45" stopColor="#ff9638" />
        <stop offset="1" stopColor="#ef6418" />
      </linearGradient>
      <linearGradient id={`${id}-deep`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ff9a52" />
        <stop offset="0.45" stopColor="#f5752a" />
        <stop offset="1" stopColor="#d44e0e" />
      </linearGradient>
      <filter id={`${id}-pop`} x="-30%" y="-30%" width="160%" height="170%">
        {/* 테두리 없이 부드러운 그림자로만 띄운다 */}
        <feDropShadow dx="0" dy="1.4" stdDeviation="1" floodColor="#9c3f00" floodOpacity="0.38" />
      </filter>
    </defs>
  )
}

function Glyph({ name, id }: { name: NavIconName; id: string }) {
  const face = `url(#${id}-face)`
  const deep = `url(#${id}-deep)`
  switch (name) {
    case 'home':
      return (
        <>
          <rect x="9.5" y="14" width="13" height="11" rx="2" fill={face} />
          <path d="M16 6.5 25.3 14.4c.7.6.3 1.6-.6 1.6H7.3c-.9 0-1.3-1-.6-1.6L16 6.5Z" fill={deep} />
          <rect x="14" y="18.3" width="4" height="6.7" rx="1.6" fill={DARK} />
        </>
      )
    case 'review':
      return (
        <>
          <path d="M16 6a9.5 9.5 0 0 1 9.1 6.8h-4.2a5.6 5.6 0 0 0-9.4-.6l2.6 2.5H6.5V7.1l2.4 2.3A9.5 9.5 0 0 1 16 6Z" fill={face} />
          <path d="M16 25.5a9.5 9.5 0 0 1-9.1-6.8h4.2a5.6 5.6 0 0 0 9.4.6l-2.6-2.5h7.6v7.6l-2.4-2.3A9.5 9.5 0 0 1 16 25.5Z" fill={deep} />
        </>
      )
    case 'learn':
      return (
        <>
          <path d="M14 5.5c.9 5 2.8 6.9 7.8 7.8-5 .9-6.9 2.8-7.8 7.8-.9-5-2.8-6.9-7.8-7.8 5-.9 6.9-2.8 7.8-7.8Z" fill={face} />
          <path d="M22.5 17.2c.4 2.1 1.2 2.9 3.3 3.3-2.1.4-2.9 1.2-3.3 3.3-.4-2.1-1.2-2.9-3.3-3.3 2.1-.4 2.9-1.2 3.3-3.3Z" fill={deep} />
        </>
      )
    case 'test':
      return (
        <>
          <rect x="8" y="6.5" width="13" height="18" rx="2.2" fill={face} />
          <rect x="10.6" y="10.2" width="7.8" height="1.8" rx="0.9" fill={DARK} />
          <rect x="10.6" y="13.8" width="5.8" height="1.8" rx="0.9" fill={DARK} />
          <rect x="10.6" y="17.4" width="6.8" height="1.8" rx="0.9" fill={DARK} />
          <g transform="rotate(40 21 18)">
            <rect x="19.4" y="9" width="3.6" height="13" rx="1.1" fill={deep} />
            <path d="M19.4 22h3.6l-1.8 3.3Z" fill={DARK} />
          </g>
        </>
      )
    case 'listening':
      return (
        <>
          <path d="M8.6 19v-3a7.4 7.4 0 0 1 14.8 0v3" stroke={deep} strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <rect x="6.3" y="16.2" width="6" height="9.3" rx="2.6" fill={face} />
          <rect x="19.7" y="16.2" width="6" height="9.3" rx="2.6" fill={face} />
          <rect x="9.9" y="18.3" width="1.6" height="5.1" rx="0.8" fill={DARK} />
          <rect x="20.5" y="18.3" width="1.6" height="5.1" rx="0.8" fill={DARK} />
        </>
      )
    case 'speaking':
      return (
        <>
          <rect x="11.6" y="5.5" width="8.8" height="13.5" rx="4.4" fill={face} />
          <path d="M8.4 14.2a7.6 7.6 0 0 0 15.2 0" stroke={deep} strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <rect x="14.7" y="21.4" width="2.6" height="3.4" rx="0.9" fill={deep} />
          <rect x="11.2" y="24.2" width="9.6" height="2.4" rx="1.2" fill={deep} />
          <rect x="14" y="9" width="4" height="1.7" rx="0.85" fill={DARK} />
          <rect x="14" y="12.4" width="4" height="1.7" rx="0.85" fill={DARK} />
        </>
      )
    case 'writing':
      return (
        <>
          <rect x="6" y="9" width="20" height="14.5" rx="2.6" fill={face} />
          <path d="M6.6 10.4 16 17.4l9.4-7a2.6 2.6 0 0 0-2-1.4H8.6a2.6 2.6 0 0 0-2 1.4Z" fill={deep} />
          <path d="m9.5 12.2 6.5 4.6 6.5-4.6" stroke={DARK} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </>
      )
    case 'words':
      return (
        <>
          <rect x="7" y="19" width="18" height="5.5" rx="1.6" fill={deep} />
          <rect x="8.5" y="13.5" width="15.5" height="5.5" rx="1.6" fill={face} />
          <rect x="20.6" y="14.8" width="2" height="3" rx="0.5" fill={DARK} />
          <rect x="9.5" y="8" width="13" height="5.5" rx="1.6" fill={deep} transform="rotate(-6 16 10.7)" />
        </>
      )
    case 'mistakes':
      return (
        <>
          <circle cx="16" cy="15.5" r="9" fill={face} />
          <rect x="14.4" y="9.6" width="3.2" height="8" rx="1.6" fill={DARK} />
          <circle cx="16" cy="20.6" r="1.8" fill={DARK} />
        </>
      )
    case 'records':
      return (
        <>
          <rect x="7" y="8.5" width="18" height="16" rx="3" fill={face} />
          <path d="M7 11.5a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v2.5H7Z" fill={deep} />
          <rect x="10.8" y="6.3" width="2.2" height="4.6" rx="1.1" fill={DARK} />
          <rect x="19" y="6.3" width="2.2" height="4.6" rx="1.1" fill={DARK} />
          <path d="m11.8 18.8 2.6 2.6 5.6-5.6" stroke={DARK} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </>
      )
    case 'settings': {
      const teeth = Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x="14.2" y="6" width="3.6" height="5" rx="1.2" fill={deep} transform={`rotate(${i * 45} 16 15.5)`} />
      ))
      return (
        <>
          {teeth}
          <circle cx="16" cy="15.5" r="7.2" fill={face} />
          <circle cx="16" cy="15.5" r="2.8" fill={DARK} />
        </>
      )
    }
  }
}

export function NavIcon({ name }: { name: NavIconName }) {
  const id = `ni-${name}`
  return (
    <span className="nav-badge">
      <svg width="40" height="40" viewBox="4.2 3.6 23.6 23.6" aria-hidden="true">
        <Defs id={id} />
        <g filter={`url(#${id}-pop)`}>
          <Glyph name={name} id={id} />
        </g>
      </svg>
    </span>
  )
}
