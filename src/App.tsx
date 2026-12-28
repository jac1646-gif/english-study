import { useEffect, useState } from 'react'
import { BookPage } from './pages/BookPage'
import { BookPlanPage } from './pages/BookPlanPage'
import { GuidePage } from './pages/GuidePage'
import { MiniPage } from './pages/MiniPage'
import { ReadingPage } from './pages/ReadingPage'
import { MockPage } from './pages/MockPage'
import { RankingPage } from './pages/RankingPage'
import { startDriveSync } from './lib/gdrive'
import { loadProblemFixes, matchSplitPairs } from './lib/problemFix'
import { splitBundledMistakes } from './lib/splitReview'
import { startBookDrive } from './lib/bookDrive'
import { AiLoading } from './components/AiLoading'
import { applyGraduateRuleIfNeeded, seedBankIfNeeded, seedExtraContentIfNeeded, seedIfNeeded, seedIntermediateContentIfNeeded, seedIntermediateIfNeeded, seedListeningIfNeeded, seedToefl2026IfNeeded, seedWritingIfNeeded } from './db/seed'
import { NavIcon, type NavIconName } from './components/NavIcon'
import { VolumeControl } from './components/VolumeControl'
import { HomePage } from './pages/HomePage'
import { LearnPage } from './pages/LearnPage'
import { TestPage } from './pages/TestPage'
import { ListeningPage } from './pages/ListeningPage'
import { WritingPage } from './pages/WritingPage'
import { SpeakingPage } from './pages/SpeakingPage'
import { ReviewPage } from './pages/ReviewPage'
import { WordsPage } from './pages/WordsPage'
import { RecordsPage } from './pages/RecordsPage'
import { SettingsPage } from './pages/SettingsPage'

export type Route =
  | 'home'
  | 'mock'
  | 'mini'
  | 'guide'
  | 'book'
  | 'bookplan'
  | 'reading'
  | 'ranking'
  | 'learn'
  | 'test'
  | 'listening'
  | 'speaking'
  | 'writing'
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
  { route: 'reading', label: '리딩', icon: 'reading' },
  { route: 'listening', label: '리스닝', icon: 'listening' },
  { route: 'speaking', label: '스피킹', icon: 'speaking' },
  { route: 'writing', label: '라이팅', icon: 'writing' },
  { route: 'mini', label: '미니 모의고사', icon: 'mini' },
  { route: 'mock', label: '실전 모의고사', icon: 'mock' },
  { route: 'guide', label: '유형별 공략', icon: 'guide' },
  { route: 'book', label: '내 책', icon: 'book' },
  { route: 'bookplan', label: '책 진도·출석', icon: 'bookplan' },
  { route: 'words', label: '단어장', icon: 'words' },
  { route: 'mistakes', label: '오답 노트', icon: 'mistakes' },
  { route: 'records', label: '출석·학습 기록', icon: 'records' },
  { route: 'ranking', label: '점수·랭킹', icon: 'ranking' },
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
  // 메뉴 접힘 상태는 이 브라우저에만 기억 (저장이 안 되는 환경이면 무시)
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('menuCollapsed') === '1'
    } catch {
      return false
    }
  })
  function toggleMenu(v: boolean) {
    setCollapsed(v)
    try {
      localStorage.setItem('menuCollapsed', v ? '1' : '0')
    } catch {
      /* ignore */
    }
  }

  useEffect(() => {
    seedIfNeeded()
      .then(seedListeningIfNeeded)
      .then(seedWritingIfNeeded)
      .then(seedIntermediateIfNeeded)
      .then(seedIntermediateContentIfNeeded)
      .then(seedExtraContentIfNeeded)
      .then(seedBankIfNeeded)
      .then(seedToefl2026IfNeeded)
      .then(applyGraduateRuleIfNeeded)
      .then(loadProblemFixes)
      .then(matchSplitPairs)
      .then(splitBundledMistakes)
      .then(() => {
        setReady(true)
        startBookDrive()
        startDriveSync()
      })
    const h = () => setLoc(readHash())
    window.addEventListener('hashchange', h)
    return () => window.removeEventListener('hashchange', h)
  }, [])

  if (!ready) return <div className="loading">불러오는 중…</div>

  const key = window.location.hash // 같은 경로로 다시 들어오면 화면 초기화
  let page
  switch (loc.route) {
    case 'learn':
      page = <LearnPage key={key} more={Number(loc.query.get('more')) || 0} />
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
    case 'listening':
      page = <ListeningPage key={key} initialTab={loc.query.get('tab') ?? undefined} />
      break
    case 'speaking':
      page = <SpeakingPage key={key} initialTab={loc.query.get('tab') ?? undefined} />
      break
    case 'writing':
      page = <WritingPage key={key} initialTab={loc.query.get('tab') ?? undefined} />
      break
    case 'ranking':
      page = <RankingPage />
      break
    case 'reading':
      page = <ReadingPage key={key} initialTab={loc.query.get('tab') ?? undefined} />
      break
    case 'mini':
      page = <MiniPage key={key} />
      break
    case 'guide':
      page = <GuidePage key={key} initial={loc.query.get('type') ?? undefined} />
      break
    case 'book':
      page = <BookPage key={key} initialPage={Number(loc.query.get('p')) || undefined} />
      break
    case 'bookplan':
      page = <BookPlanPage />
      break
    case 'mock':
      page = <MockPage key={key} />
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
    <div className={`layout ${collapsed ? 'collapsed' : ''}`}>
      <nav className="sidebar">
        <div className="brand-row">
          <div className="brand">
            나의 영어 공부
            <small>TOEFL ★ STUDY ABROAD</small>
          </div>
          <button className="menu-toggle" onClick={() => toggleMenu(true)} title="메뉴 숨기기" aria-label="메뉴 숨기기">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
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
      </nav>
      {collapsed && (
        <button className="menu-toggle open-menu" onClick={() => toggleMenu(false)} title="메뉴 보이기" aria-label="메뉴 보이기">
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M4 5.5h12M4 10h12M4 14.5h12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </button>
      )}
      <VolumeControl collapsed={collapsed} />
      <div className="main-wrap">
        <Ticker />
        <main className="content">{page}</main>
      </div>
      <MobileNav current={loc.route} />
      <AiLoading />
    </div>
  )
}

/** 휴대폰 화면: 아래 탭 막대 + "전체 메뉴" 시트 */
const TABS: Route[] = ['home', 'review', 'test', 'listening']
function MobileNav({ current }: { current: Route }) {
  const [open, setOpen] = useState(false)
  // 다른 화면으로 가면 시트를 닫는다
  useEffect(() => {
    setOpen(false)
  }, [current])
  const inTabs = TABS.includes(current)
  return (
    <>
      {open && (
        <div className="msheet-bg" onClick={() => setOpen(false)}>
          <div className="msheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="전체 메뉴">
            <div className="msheet-head">
              <b>전체 메뉴</b>
              <button className="btn ghost small-btn" onClick={() => setOpen(false)}>
                닫기
              </button>
            </div>
            <div className="msheet-grid">
              {NAV.map((n) => (
                <a key={n.route} href={`#/${n.route}`} className={current === n.route ? 'active' : ''} onClick={() => setOpen(false)}>
                  <NavIcon name={n.icon} />
                  <span>{n.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
      <nav className="mnav" aria-label="메뉴">
        {TABS.map((r) => {
          const n = NAV.find((x) => x.route === r)!
          return (
            <a key={r} href={`#/${r}`} className={current === r && !open ? 'active' : ''}>
              <NavIcon name={n.icon} />
              <span>{n.label.replace('오늘의 ', '')}</span>
            </a>
          )
        })}
        <button className={open || !inTabs ? 'active' : ''} onClick={() => setOpen(!open)}>
          <span className="mnav-burger" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>{!inTabs && !open ? NAV.find((x) => x.route === current)?.label.replace('오늘의 ', '') : '전체 메뉴'}</span>
        </button>
      </nav>
    </>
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
