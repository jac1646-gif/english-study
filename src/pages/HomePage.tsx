import { useLiveQuery } from 'dexie-react-hooks'
import { db, type RoutineKey } from '../db/db'
import { go } from '../App'
import { formatKoDate, formatMinutes, today } from '../lib/date'
import { ATTEND_MIN_SEC, computeStreak, isAttended } from '../lib/log'
import { hasNewWords, linkFor, progressOf, ROUTINE_ITEMS, routineItem, todayRoutine } from '../lib/routine'
import { getSettings, setSetting, useSettings } from '../lib/settings'
import { dueMistakes } from '../lib/srs'
import { graduationStatus, STAGE_NAME } from '../lib/stage'
import { wordsIntroducedToday } from '../lib/words'
import { RoutineCard } from '../components/RoutineCard'
import { NavIcon } from '../components/NavIcon'
import { Reveal } from '../components/Reveal'
import { useEffect } from 'react'
import { computeScores } from '../lib/score'
import { myNickname, pushScore, rankingConfigured } from '../lib/ranking'
import { ScrollWaves } from '../components/ScrollWaves'

export function HomePage() {
  const settings = useSettings()
  const t = today()
  const day = useLiveQuery(() => db.days.get(t), [t])
  const allDays = useLiveQuery(() => db.days.toArray())
  const due = useLiveQuery(dueMistakes)
  const learnedToday = useLiveQuery(wordsIntroducedToday)
  const todaySessions = useLiveQuery(() => db.sessions.where('date').equals(t).toArray(), [t])
  const mocks = useLiveQuery(() => db.sessions.where('activity').equals('mock').toArray())
  const plan = useLiveQuery(todayRoutine)
  const fresh = useLiveQuery(async () => hasNewWords((await getSettings()).stage))
  const grad = useLiveQuery(
    () => (settings ? graduationStatus(settings.stage) : Promise.resolve([])),
    [settings?.stage],
  )

  // 점수는 기록이 바뀔 때마다 다시 계산
  const score = useLiveQuery(computeScores)
  const nick = useLiveQuery(myNickname)
  useEffect(() => {
    if (score && nick && rankingConfigured())
      pushScore({ total: score.total, week: score.week, streak: score.today.streakDays }).catch(() => {})
  }, [score?.total, score?.week, nick])

  if (!settings || !allDays || !due || !learnedToday || !todaySessions || !mocks || !plan || fresh == null) return null

  const streak = computeStreak(new Map(allDays.map((d) => [d.date, d])))
  const studySec = day?.studySec ?? 0
  const attended = isAttended(day)

  async function jumpToIntermediate() {
    const ok = confirm(
      '정말 토플 중급 단계로 넘어갈까요?\n\n' +
        '· 새 단어가 중급 학술 어휘로 바뀌어요.\n' +
        '· AI가 만드는 문제와 첨삭도 중급 수준이 돼요.\n' +
        '· 지금까지의 기록과 복습은 그대로 남아요.\n\n' +
        '설정 화면에서 언제든 기초로 돌아갈 수 있어요.',
    )
    if (!ok) return
    await setSetting('stage', 2)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const items = plan.keys.map(routineItem)
  const progress = {
    day,
    sessions: todaySessions,
    mocks,
    newWords: learnedToday.length,
    dailyNewWords: settings.dailyNewWords,
    hasNewWords: fresh,
    due: due.length,
  }
  const isDone = (k: RoutineKey) => progressOf(k, progress).done
  const start = (k: RoutineKey) => go(...linkFor(k, progress))

  const next = items.find((s) => !isDone(s.key))
  const minutesLeft = items.filter((s) => !isDone(s.key)).reduce((a, s) => a + s.minutes, 0)
  // 루틴을 다 끝낸 날: 루틴에 없던 것 중 가장 도움이 될 연습
  const bonus = ROUTINE_ITEMS.filter((x) => x.skill !== 'base' && !plan.keys.includes(x.key) && !isDone(x.key) && (settings.geminiKey || !x.needsAi)).sort(
    (x, y) => plan.advice.get(y.key)!.priority - plan.advice.get(x.key)!.priority,
  )[0]

  return (
    <div className="page home">
      <ScrollWaves />
      <div className="home-first">
      <section className="hero">
        <div className="hero-top">
          <span className="pill yellow">{formatKoDate(t)}</span>
          <span className="pill">
            {STAGE_NAME[settings.stage]} 단계 · {next ? `남은 루틴 약 ${minutesLeft}분` : '오늘 루틴 완료'}
          </span>
        </div>
        <span className="sparkle" style={{ left: '46%', top: 70 }}>✦</span>
        <span className="sparkle" style={{ right: 140, top: 150, fontSize: 22 }}>✦</span>
        <div className="sticker">{attended ? '😎' : '🙂'}</div>
        <div className="hero-title">
          TODAY&apos;S
          <br />
          ROUTINE
        </div>
        <p className="hero-sub">
          {next ? `다음 할 일: ${next.title}` : `오늘 루틴을 다 끝냈어요! 🎉${bonus ? ' 더 하고 싶다면 이걸 추천해요.' : ''}`}
        </p>
        {next && (
          <button className="btn big" onClick={() => start(next.key)}>
            {next.title} 시작 →
          </button>
        )}
        {!next && bonus && (
          <button className="btn big" onClick={() => start(bonus.key)}>
            {bonus.title} 더 하기 →
          </button>
        )}
      </section>

      <div className="grid3">
        <div className="card stat">
          <div className="stat-label">오늘 출석</div>
          <div className={`stat-value ${attended ? 'good' : ''}`}>
            {attended ? '출석 완료 ✅' : '아직이에요'}
          </div>
          <div className="muted small">
            복습 20문제를 풀거나 30분 이상 공부하면 출석이에요
          </div>
        </div>
        <div className="card stat">
          <div className="stat-label">오늘 공부 시간</div>
          <div className="stat-value">{formatMinutes(studySec)}</div>
          <div className="bar">
            <div style={{ width: `${Math.min(100, (studySec / ATTEND_MIN_SEC) * 100)}%` }} />
          </div>
        </div>
        <div className="card stat">
          <div className="stat-label">연속 출석 · 성실 점수</div>
          <div className="stat-value streak-score">
            <span>🔥 {streak}일</span>
            <span className="score-num">⭐ {(score?.total ?? 0).toLocaleString()}점</span>
          </div>
          <div className="muted small">
            오늘 +{score?.today.total ?? 0}점{nick ? ` · ${nick}` : ''}
          </div>
          <div className="row stat-links">
            <a className="muted small" href="#/records">
              달력 보기 →
            </a>
            <a className="muted small" href="#/ranking">
              랭킹 보기 →
            </a>
          </div>
        </div>
      </div>
      </div>

      <RoutineCard plan={plan} progress={progress} hasKey={!!settings.geminiKey} />

      <Reveal as="section" range={0.35} className="card window orange">
        <h2>2026 새 토플 더 연습하기</h2>
        <div className="extra-grid">
          <a href="#/mini">
            <NavIcon name="mini" />
            <b>미니 모의고사</b>
            <span className="muted small">네 영역 3문제씩, 약 30분</span>
          </a>
          <a href="#/reading">
            <NavIcon name="reading" />
            <b>리딩</b>
            <span className="muted small">단어 완성 · 실용문 · 학술 지문</span>
          </a>
          <a href="#/listening?tab=talk">
            <NavIcon name="listening" />
            <b>긴 듣기</b>
            <span className="muted small">대화 · 공지 · 강연</span>
          </a>
          <a href="#/guide">
            <NavIcon name="guide" />
            <b>유형별 공략</b>
            <span className="muted small">12가지 유형 푸는 법</span>
          </a>
          <a href="#/book">
            <NavIcon name="book" />
            <b>내 책</b>
            <span className="muted small">내 교재로 풀고 채점하기</span>
          </a>
        </div>
      </Reveal>

      {grad && grad.length > 0 && (
        <Reveal as="section" range={0.35} className="card window green">
          <div className="grad-head">
            <h2>{STAGE_NAME[settings.stage]} 단계 졸업 조건</h2>
            {settings.stage === 1 && (
              <button className="btn skip-stage" onClick={jumpToIntermediate}>
                중급으로 바로 넘어가기 →
              </button>
            )}
          </div>
          <p className="muted small">
            기간은 상관없어요. 조건을 모두 채우면 다음 단계로 가자고 알려 드릴게요.
          </p>
          <ul className="grad">
            {grad.map((g) => {
              const pct = g.current == null ? null : Math.round(g.current * 100)
              const ok =
                g.current != null &&
                g.current >= g.target
              return (
                <Reveal as="li" range={0.22} shift={30} key={g.label}>
                  <div className="g-row">
                    <span>
                      {ok ? '✅ ' : ''}
                      {g.label}
                    </span>
                    <span className="muted">
                      {pct != null ? `${pct}%` : '-'}
                      {` / 목표 ${Math.round(g.target * 100)}%`}
                    </span>
                  </div>
                  {pct != null && (
                    <div className="bar">
                      <div style={{ width: `${Math.min(100, pct)}%` }} />
                    </div>
                  )}
                  {g.note && <div className="muted small">{g.note}</div>}
                </Reveal>
              )
            })}
          </ul>
        </Reveal>
      )}
    </div>
  )
}
