/**
 * 메뉴 아이콘: 홈 화면 스마일 스티커처럼
 * 색 동그라미 배지 안에 선 없이 그라데이션으로 살짝 입체감을 준 그림.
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

const BADGE: Record<NavIconName, string> = {
  home: '#ffd23f',
  review: '#ffb3d4',
  learn: '#8ed8f8',
  test: '#ffd23f',
  words: '#a8e6b8',
  mistakes: '#ffc2b3',
  records: '#d3c8ff',
  settings: '#ffe9b8',
}

/** 그라데이션 정의 (아이콘마다 id 앞에 이름을 붙여 겹치지 않게) */
function Defs({ id }: { id: string }) {
  const lin = (name: string, top: string, bottom: string) => (
    <linearGradient id={`${id}-${name}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={top} />
      <stop offset="1" stopColor={bottom} />
    </linearGradient>
  )
  return (
    <defs>
      {lin('red', '#ff9478', '#d4361f')}
      {lin('orange', '#ffb15c', '#f2721f')}
      {lin('yellow', '#fff09a', '#e9a300')}
      {lin('cream', '#ffffff', '#e6d6b8')}
      {lin('blue', '#8fdcff', '#1f74c9')}
      {lin('green', '#8aeea0', '#1f9440')}
      {lin('pink', '#ffb0d2', '#e03c7c')}
      {lin('purple', '#b9a6ff', '#7558e8')}
      {lin('gray', '#dfe2ec', '#666b80')}
      {lin('brown', '#c98a5a', '#8a5532')}
      <filter id={`${id}-pop`} x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="1.3" stdDeviation="0.5" floodColor="#17171f" floodOpacity="0.45" />
      </filter>
      <radialGradient id={`${id}-shine`} cx="0.35" cy="0.3" r="0.6">
        <stop offset="0" stopColor="#fff" stopOpacity="0.75" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
    </defs>
  )
}

function Glyph({ name, id }: { name: NavIconName; id: string }) {
  const g = (n: string) => `url(#${id}-${n})`
  switch (name) {
    case 'home':
      return (
        <>
          <rect x="9.5" y="14" width="13" height="11" rx="1.5" fill={g('cream')} />
          <path d="M16 6.8 25 14.6c.6.5.2 1.4-.6 1.4H7.6c-.8 0-1.2-.9-.6-1.4L16 6.8Z" fill={g('red')} />
          <path d="M16 8.4 9 14.4h4.5L16 9.8Z" fill="#fff" opacity="0.35" />
          <rect x="14" y="18.5" width="4" height="6.5" rx="1.2" fill={g('brown')} />
          <rect x="18.8" y="16.6" width="2.6" height="2.6" rx="0.6" fill={g('blue')} />
        </>
      )
    case 'review':
      return (
        <>
          <path d="M16 6a9.5 9.5 0 0 1 9.1 6.8h-4.2a5.6 5.6 0 0 0-9.4-.6l2.6 2.5H6.5V7.1l2.4 2.3A9.5 9.5 0 0 1 16 6Z" fill={g('blue')} />
          <path d="M16 25.5a9.5 9.5 0 0 1-9.1-6.8h4.2a5.6 5.6 0 0 0 9.4.6l-2.6-2.5h7.6v7.6l-2.4-2.3A9.5 9.5 0 0 1 16 25.5Z" fill={g('pink')} />
          <path d="M11 9.6a7 7 0 0 1 6-1.7" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0.7" />
        </>
      )
    case 'learn':
      return (
        <>
          <path d="M14 5.5c.9 5 2.8 6.9 7.8 7.8-5 .9-6.9 2.8-7.8 7.8-.9-5-2.8-6.9-7.8-7.8 5-.9 6.9-2.8 7.8-7.8Z" fill={g('yellow')} />
          <path d="M14 7.8c.5 3 1.3 4.3 3 5.1-2.5-.2-3.4.3-3 3.2-.7-3.2-1.6-4.2-3.9-5 2.5-.3 3.3-1 3.9-3.3Z" fill="#fff" opacity="0.45" />
          <path d="M22.5 17.2c.4 2.1 1.2 2.9 3.3 3.3-2.1.4-2.9 1.2-3.3 3.3-.4-2.1-1.2-2.9-3.3-3.3 2.1-.4 2.9-1.2 3.3-3.3Z" fill={g('pink')} />
        </>
      )
    case 'test':
      return (
        <>
          <rect x="8" y="6.5" width="13" height="18" rx="2" fill={g('cream')} />
          <rect x="10.5" y="10" width="8" height="1.6" rx="0.8" fill="#9aa0b5" />
          <rect x="10.5" y="13.4" width="6" height="1.6" rx="0.8" fill="#9aa0b5" />
          <rect x="10.5" y="16.8" width="7" height="1.6" rx="0.8" fill="#9aa0b5" />
          <g transform="rotate(40 21 18)">
            <rect x="19.4" y="9" width="3.4" height="13" rx="1" fill={g('orange')} />
            <rect x="19.4" y="8" width="3.4" height="2.6" rx="1" fill={g('pink')} />
            <path d="M19.4 22h3.4l-1.7 3.2Z" fill="#f1d3a4" />
            <path d="M20.5 24h1.2l-.6 1.2Z" fill="#3a3a48" />
          </g>
        </>
      )
    case 'words':
      return (
        <>
          <rect x="7" y="19" width="18" height="5.5" rx="1.4" fill={g('blue')} />
          <rect x="7" y="19" width="18" height="1.6" rx="0.8" fill="#fff" opacity="0.35" />
          <rect x="8.5" y="13.5" width="15.5" height="5.5" rx="1.4" fill={g('green')} />
          <rect x="21" y="14.6" width="2" height="3.4" fill="#fff" opacity="0.8" />
          <rect x="9.5" y="8" width="13" height="5.5" rx="1.4" fill={g('pink')} transform="rotate(-6 16 10.7)" />
          <rect x="11" y="9" width="7" height="1.4" rx="0.7" fill="#fff" opacity="0.5" transform="rotate(-6 16 10.7)" />
        </>
      )
    case 'mistakes':
      return (
        <>
          <circle cx="16" cy="15.5" r="9" fill={g('red')} />
          <circle cx="16" cy="15.5" r="9" fill={g('shine')} />
          <rect x="14.4" y="9.6" width="3.2" height="8" rx="1.6" fill="#fff" />
          <circle cx="16" cy="20.6" r="1.8" fill="#fff" />
        </>
      )
    case 'records':
      return (
        <>
          <rect x="7" y="8.5" width="18" height="16" rx="3" fill={g('cream')} />
          <path d="M7 11.5a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v2.5H7Z" fill={g('red')} />
          <rect x="10.8" y="6.5" width="2.2" height="4.5" rx="1.1" fill="#5a5a6e" />
          <rect x="19" y="6.5" width="2.2" height="4.5" rx="1.1" fill="#5a5a6e" />
          <circle cx="11.5" cy="17.5" r="1.4" fill={g('green')} />
          <circle cx="16" cy="17.5" r="1.4" fill={g('green')} />
          <circle cx="20.5" cy="17.5" r="1.4" fill="#d9d2c2" />
          <circle cx="11.5" cy="21.3" r="1.4" fill={g('green')} />
          <circle cx="16" cy="21.3" r="1.4" fill="#d9d2c2" />
        </>
      )
    case 'settings': {
      const teeth = Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x="14.3" y="6" width="3.4" height="5" rx="1.2" fill={g('gray')} transform={`rotate(${i * 45} 16 15.5)`} />
      ))
      return (
        <>
          {teeth}
          <circle cx="16" cy="15.5" r="7.2" fill={g('gray')} />
          <circle cx="16" cy="15.5" r="7.2" fill={g('shine')} />
          <circle cx="16" cy="15.5" r="2.8" fill={g('yellow')} />
        </>
      )
    }
  }
}

export function NavIcon({ name }: { name: NavIconName }) {
  const id = `ni-${name}`
  return (
    <span className="nav-badge" style={{ background: BADGE[name] }}>
      <svg width="40" height="40" viewBox="4.2 3.6 23.6 23.6" aria-hidden="true">
        <Defs id={id} />
        <g filter={`url(#${id}-pop)`}>
          <Glyph name={name} id={id} />
        </g>
      </svg>
    </span>
  )
}
