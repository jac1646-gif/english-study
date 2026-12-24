import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { go } from '../App'
import { formatKoDate, formatMinutes, today } from '../lib/date'
import { ATTEND_MIN_SEC, computeStreak, isAttended, REVIEW_SET } from '../lib/log'
import { setSetting, useSettings } from '../lib/settings'
import { dueMistakes } from '../lib/srs'
import { graduationStatus, routineFor, STAGE_NAME } from '../lib/stage'
import { wordsIntroducedToday } from '../lib/words'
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
  const testsToday = todaySessions?.filter((s) => s.activity === 'test').length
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

  if (!settings || !allDays || !due || !learnedToday || !todaySessions) return null

  const streak = computeStreak(new Map(allDays.map((d) => [d.date, d])))
  const studySec = day?.studySec ?? 0
  const attended = isAttended(day)
  const steps = routineFor(settings.stage)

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

  const reviewDone = day?.reviewDone === 1
  const wordsDone = learnedToday.length >= settings.dailyNewWords && (testsToday ?? 0) > 0

  function status(key: string): { text: string; done: boolean } {
    if (key === 'review') {
      if (reviewDone) return { text: due!.length ? `완료 · 더 풀 수 있는 오답 ${due!.length}개` : '완료', done: true }
      if (due!.length === 0) return { text: '오늘 복습할 오답이 없어요', done: true }
      const n = day?.reviewCount ?? 0
      return { text: `오늘 ${n} / ${Math.min(REVIEW_SET, n + due!.length)}문제 · 남은 오답 ${due!.length}개`, done: false }
    }
    if (key === 'words') {
      if (wordsDone) return { text: '완료', done: true }
      if (learnedToday!.length >= settings!.dailyNewWords)
        return { text: '단어 학습 완료 · 테스트 남음', done: false }
      return {
        text: `새 단어 ${learnedToday!.length} / ${settings!.dailyNewWords}`,
        done: false,
      }
    }
    if (key === 'dictation') {
      const d = todaySessions!.some((s) => s.activity === 'dictation')
      const r = todaySessions!.some((s) => s.activity === 'listening')
      if (d && r) return { text: '완료', done: true }
      if (d) return { text: '받아쓰기 완료 · 응답 고르기 남음', done: false }
      if (r) return { text: '응답 고르기 완료 · 받아쓰기 남음', done: false }
      return { text: '받아쓰기 10문장 + 응답 고르기 8문제', done: false }
    }
    if (key === 'conversation') {
      const r = todaySessions!.some((s) => s.activity === 'repeat')
      const iv = todaySessions!.some((s) => s.activity === 'conversation')
      if (r && iv) return { text: '완료', done: true }
      if (r) return { text: '따라 말하기 완료 · AI 인터뷰 남음', done: false }
      if (iv) return { text: '인터뷰 완료 · 따라 말하기 남음', done: false }
      return { text: '따라 말하기 7문장 + AI 인터뷰 질문 4개', done: false }
    }
    if (key === 'writing') {
      const b = todaySessions!.some((s) => s.activity === 'sentence')
      const w = todaySessions!.some((s) => s.activity === 'writing')
      const needAi = !!settings!.geminiKey
      if (b && (w || !needAi)) return { text: needAi ? '완료' : '완료 (첨삭은 Gemini 키가 있어야 해요)', done: true }
      if (b) return { text: '문장 만들기 완료 · 이메일/일기 첨삭 남음', done: false }
      if (w) return { text: '첨삭 완료 · 문장 만들기 남음', done: false }
      return { text: needAi ? '문장 만들기 10문제 + 이메일/일기 한 편' : '문장 만들기 10문제', done: false }
    }
    return { text: '준비 중 (다음 단계에서 추가)', done: false }
  }

  function start(key: string) {
    if (key === 'review') go('review')
    else if (key === 'words') {
      if (learnedToday!.length >= settings!.dailyNewWords) go('test', { set: 'today' })
      else go('learn')
    } else if (key === 'dictation') {
      const d = todaySessions!.some((s) => s.activity === 'dictation')
      go('listening', d ? { tab: 'response' } : undefined)
    } else if (key === 'conversation') {
      const r = todaySessions!.some((s) => s.activity === 'repeat')
      go('speaking', r ? { tab: 'interview' } : undefined)
    } else if (key === 'writing') {
      const b = todaySessions!.some((s) => s.activity === 'sentence')
      go('writing', b ? { tab: 'compose' } : undefined)
    }
  }

  const next = steps.find((s) => s.ready && !status(s.key).done)

  return (
    <div className="page home">
      <ScrollWaves />
      <div className="home-first">
      <section className="hero">
        <div className="hero-top">
          <span className="pill yellow">{formatKoDate(t)}</span>
          <span className="pill">
            {STAGE_NAME[settings.stage]} 단계 · 약 {steps.reduce((a, s) => a + s.minutes, 0)}분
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
          {next ? `다음 할 일: ${next.title}` : '오늘 할 수 있는 루틴을 다 끝냈어요! 🎉'}
        </p>
        {next && (
          <button className="btn big" onClick={() => start(next.key)}>
            {next.title} 시작 →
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

      <Reveal as="section" range={0.35} className="card window">
        <h2>오늘의 루틴</h2>
        <ol className="routine">
          {steps.map((s, i) => {
            const st = status(s.key)
            return (
              <Reveal as="li" range={0.22} shift={30} key={s.key} className={`${st.done ? 'done' : ''} ${s.ready ? '' : 'soon'}`}>
                <span className="r-num">{st.done ? '✓' : i + 1}</span>
                <div className="r-body">
                  <div className="r-title">
                    {s.title} <span className="muted">{s.minutes}분</span>
                  </div>
                  <div className="muted small">{st.text}</div>
                </div>
                {s.ready && !st.done && (
                  <button className="btn ghost" onClick={() => start(s.key)}>
                    시작
                  </button>
                )}
              </Reveal>
            )
          })}
        </ol>
        <p className="muted small">
          복습을 먼저 하고 새 학습을 하는 순서예요. 3~5번은 새 토플 유형(리스닝 · 스피킹 · 라이팅)
          연습이에요. AI 첨삭·인터뷰 평가는 설정에 Gemini 키가 있어야 해요.
        </p>
      </Reveal>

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
