import { useEffect, useState } from 'react'
import { seedIfNeeded } from './db/seed'
import { NavIcon, type NavIconName } from './components/NavIcon'
import { HomePage } from './pages/HomePage'
import { LearnPage } from './pages/LearnPage'
import { TestPage } from './pages/TestPage'
import { ReviewPage } from './pages/ReviewPage'
import { WordsPage } from './pages/WordsPage'
import { RecordsPage } from './pages/RecordsPage'
import { SettingsPage } from './pages/SettingsPage'

export type Route =
  | 'home'
  | 'learn'
  | 'test'
  | 'review'
  | 'mistakes'
  | 'words'
  | 'records'
  | 'settings'

const NAV: { route: Route; label: string; icon: NavIconName }[] = [
  { route: 'home', label: '오늘의 루틴', icon: 'home' },
  { route: 'review', label: '오늘의 복습', icon: 'review' },
  { route: 'learn', label: '새 단어', icon: 'learn' },
  { route: 'test', label: '단어 테스트', icon: 'test' },
  { route: 'words', label: '단어장', icon: 'words' },
  { route: 'mistakes', label: '오답 노트', icon: 'mistakes' },
  { route: 'records', label: '출석·학습 기록', icon: 'records' },
  { route: 'settings', label: '설정', icon: 'settings' },
]

function readHash(): { route: Route; query: URLSearchParams } {
  const raw = window.location.hash.replace(/^#\/?/, '')
  const [path, qs] = raw.split('?')
  const route = (NAV.find((n) => n.route === path)?.route ?? 'home') as Route
  return { route, query: new URLSearchParams(qs ?? '') }
}

export function go(route: Route, query?: Record<string, string>) {
  const qs = query ? '?' + new URLSearchParams(query).toString() : ''
  window.location.hash = `/${route}${qs}`
}

export default function App() {
  const [ready, setReady] = useState(false)
  const [loc, setLoc] = useState(readHash)

  useEffect(() => {
    seedIfNeeded().then(() => setReady(true))
    const h = () => setLoc(readHash())
    window.addEventListener('hashchange', h)
    return () => window.removeEventListener('hashchange', h)
  }, [])

  if (!ready) return <div className="loading">불러오는 중…</div>

  const key = window.location.hash // 같은 경로로 다시 들어오면 화면 초기화
  let page
  switch (loc.route) {
    case 'learn':
      page = <LearnPage key={key} />
      break
    case 'test':
      page = (
        <TestPage
          key={key}
          preset={loc.query.get('set') ?? undefined}
          ids={(loc.query.get('ids') ?? '').split(',').map(Number).filter((n) => n > 0)}
        />
      )
      break
    case 'review':
      page = <ReviewPage key={key} mode="review" />
      break
    case 'mistakes':
      page = <ReviewPage key={key} mode="notebook" />
      break
    case 'words':
      page = <WordsPage />
      break
    case 'records':
      page = <RecordsPage />
      break
    case 'settings':
      page = <SettingsPage />
      break
    default:
      page = <HomePage />
  }

  return (
    <div className="layout">
      <nav className="sidebar">
        <div className="brand">
          나의 영어 공부
          <small>TOEFL ★ STUDY ABROAD</small>
        </div>
        {NAV.map((n) => (
          <a
            key={n.route}
            href={`#/${n.route}`}
            className={loc.route === n.route ? 'active' : ''}
          >
            <NavIcon name={n.icon} />
            {n.label}
          </a>
        ))}
        <div className="nav-soon muted small">
          곧 추가: 리스닝 · 스피킹 · 라이팅 (새 토플 유형)
        </div>
      </nav>
      <div className="main-wrap">
        <Ticker />
        <main className="content">{page}</main>
      </div>
    </div>
  )
}

const TICKER = [
  'STUDY ABROAD',
  'TOEFL 기초',
  'ONE WORD A TIME',
  '오늘도 한 걸음',
  'KEEP GOING',
  '복습이 실력이다',
]

function Ticker() {
  const items = [...TICKER, ...TICKER, ...TICKER, ...TICKER]
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">
        {items.map((t, i) => (
          <span key={i}>{t} ✦</span>
        ))}
      </div>
    </div>
  )
}
