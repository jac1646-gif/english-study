/**
 * 메뉴 아이콘: 레트로 스티커 느낌 (색 동그라미 + 굵은 검정 선)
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

const BG: Record<NavIconName, string> = {
  home: '#ffc21a',
  review: '#ff7eb6',
  learn: '#5ec8f2',
  test: '#f47a45',
  words: '#4cc46b',
  mistakes: '#ff5c5c',
  records: '#b9a8ff',
  settings: '#fff4dc',
}

const INK = '#17171f'

function Glyph({ name }: { name: NavIconName }) {
  const s = { fill: 'none', stroke: INK, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  switch (name) {
    case 'home':
      return (
        <>
          <path d="M8 16.5 16 9.5l8 7" {...s} />
          <path d="M10.5 15v8h11v-8" {...s} fill="#fff" />
          <path d="M14.5 23v-4.5h3V23" {...s} />
        </>
      )
    case 'review':
      return (
        <>
          <path d="M22.5 13.5A7 7 0 0 0 10 12.5" {...s} />
          <path d="M22.8 9.5v4.2h-4.2" {...s} />
          <path d="M9.5 18.5a7 7 0 0 0 12.5 1" {...s} />
          <path d="M9.2 22.5v-4.2h4.2" {...s} />
        </>
      )
    case 'learn':
      return (
        <>
          <path d="M14 8.5c.6 3.6 2 5 5.5 5.5-3.5.6-4.9 2-5.5 5.5-.6-3.5-2-4.9-5.5-5.5 3.5-.5 4.9-1.9 5.5-5.5Z" {...s} fill="#fff" />
          <path d="M21.5 18.5c.3 1.7 1 2.4 2.6 2.6-1.6.3-2.3 1-2.6 2.6-.3-1.6-1-2.3-2.6-2.6 1.6-.2 2.3-.9 2.6-2.6Z" {...s} fill="#ffc21a" />
        </>
      )
    case 'test':
      return (
        <>
          <rect x="9" y="8" width="12" height="16" rx="2" {...s} fill="#fff" />
          <path d="M12 13h6M12 16.5h4" {...s} />
          <path d="m18.5 23.5 5.5-5.5 1.6 1.6-5.5 5.5-2.2.6.6-2.2Z" {...s} fill="#ffc21a" />
        </>
      )
    case 'words':
      return (
        <>
          <path d="M16 11c-2-1.6-4.5-2-7-1.5v12.5c2.5-.5 5-.1 7 1.5 2-1.6 4.5-2 7-1.5V9.5c-2.5-.5-5-.1-7 1.5Z" {...s} fill="#fff" />
          <path d="M16 11v12.5" {...s} />
        </>
      )
    case 'mistakes':
      return (
        <>
          <path d="M16 8.5 24.5 23h-17L16 8.5Z" {...s} fill="#fff" />
          <path d="M16 14v4" {...s} strokeWidth={2.4} />
          <circle cx="16" cy="20.6" r="1.1" fill={INK} />
        </>
      )
    case 'records':
      return (
        <>
          <rect x="8.5" y="10" width="15" height="13.5" rx="2.5" {...s} fill="#fff" />
          <path d="M8.5 14.5h15" {...s} />
          <path d="M12.5 8v4M19.5 8v4" {...s} />
          <path d="m13 18.5 2 2 4-4" {...s} />
        </>
      )
    case 'settings':
      return (
        <>
          <path d="M9 11.5h14M9 16h14M9 20.5h14" {...s} />
          <circle cx="13" cy="11.5" r="2" {...s} fill="#ffc21a" />
          <circle cx="19.5" cy="16" r="2" {...s} fill="#ff7eb6" />
          <circle cx="12" cy="20.5" r="2" {...s} fill="#5ec8f2" />
        </>
      )
  }
}

export function NavIcon({ name }: { name: NavIconName }) {
  return (
    <svg className="nav-svg" width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="14.5" fill={BG[name]} stroke={INK} strokeWidth="2" />
      <Glyph name={name} />
    </svg>
  )
}
