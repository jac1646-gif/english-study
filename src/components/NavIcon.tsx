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
        <stop offset="0" stopColor="#fff6d0" />
        <stop offset="0.35" stopColor="#ffc94f" />
        <stop offset="1" stopColor="#e9761a" />
      </linearGradient>
      <linearGradient id={`${id}-deep`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffd88a" />
        <stop offset="0.35" stopColor="#f7a23a" />
        <stop offset="1" stopColor="#cc5a0c" />
      </linearGradient>
      <filter id={`${id}-pop`} x="-20%" y="-20%" width="140%" height="150%">
        {/* 바깥 테두리를 진한 주황으로 살짝 둘러 노란 배지와 구분 */}
        <feMorphology in="SourceAlpha" operator="dilate" radius="0.55" result="grow" />
        <feFlood floodColor="#c25a0c" result="rimColor" />
        <feComposite in="rimColor" in2="grow" operator="in" result="rim" />
        <feOffset in="grow" dy="1.1" result="drop" />
        <feGaussianBlur in="drop" stdDeviation="0.5" result="dropBlur" />
        <feFlood floodColor="#8a3d05" floodOpacity="0.45" result="shColor" />
        <feComposite in="shColor" in2="dropBlur" operator="in" result="shadow" />
        <feMerge>
          <feMergeNode in="shadow" />
          <feMergeNode in="rim" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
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
