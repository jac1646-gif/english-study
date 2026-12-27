import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { formatKoDate } from '../lib/date'
import { ALL_CLEAR_MIN, computeScores, SCORED_STEPS, SCORE_RULES } from '../lib/score'
import {
  checkNickname,
  fetchLeaderboard,
  leaveRanking,
  myNickname,
  myUid,
  rankingConfigured,
  registerNickname,
  type RankRow,
} from '../lib/ranking'

export function RankingPage() {
  const score = useLiveQuery(computeScores)
  const nick = useLiveQuery(myNickname)
  const uid = useLiveQuery(myUid)
  const [by, setBy] = useState<'score' | 'week'>('score')
  const [rows, setRows] = useState<RankRow[] | null>(null)
  const [loadErr, setLoadErr] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const ready = rankingConfigured()

  async function load() {
    if (!ready) return
    setLoadErr(null)
    try {
      setRows(await fetchLeaderboard(by))
    } catch (e) {
      setLoadErr((e as Error).message)
    }
  }
  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [by, nick])

  if (!score) return null
  const R = SCORE_RULES
  const recent = [...score.days].reverse().slice(0, 7)

  async function register() {
    const bad = checkNickname(name)
    if (bad) return setMsg(bad)
    setBusy(true)
    setMsg(null)
    try {
      await registerNickname(name, { total: score!.total, week: score!.week, streak: score!.today.streakDays })
      setEditing(false)
      setName('')
      setMsg(nick ? '닉네임을 바꿨어요.' : '랭킹판에 등록했어요! 이제 점수가 자동으로 올라가요.')
      await load()
    } catch (e) {
      setMsg((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  async function leave() {
    if (!confirm('랭킹판에서 빠질까요? 내 닉네임과 점수가 순위표에서 사라져요. (내 기록은 그대로 남아요)')) return
    setBusy(true)
    try {
      await leaveRanking()
      setMsg('랭킹판에서 빠졌어요.')
      await load()
    } catch (e) {
      setMsg((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const myRank = rows && uid ? rows.findIndex((r) => r.uid === uid) + 1 : 0

  return (
    <div className="page">
      <h1>점수 · 랭킹</h1>
      {msg && <div className="notice">{msg}</div>}

      <div className="grid3">
        <div className="card stat">
          <div className="stat-label">내 성실 점수</div>
          <div className="stat-value">⭐ {score.total.toLocaleString()}</div>
          <div className="muted small">{nick ? `닉네임: ${nick}${myRank ? ` · ${myRank}위` : ''}` : '랭킹판에 아직 등록 안 함'}</div>
        </div>
        <div className="card stat">
          <div className="stat-label">오늘 얻은 점수</div>
          <div className="stat-value">+{score.today.total}</div>
          <div className="muted small">
            출석 {score.today.attend} · 시간 {score.today.time} · 루틴 {score.today.routine} · 연속 {score.today.streak}
          </div>
        </div>
        <div className="card stat">
          <div className="stat-label">최근 7일</div>
          <div className="stat-value">+{score.week.toLocaleString()}</div>
          <div className="muted small">연속 출석 {score.today.streakDays}일째</div>
        </div>
      </div>

      <section className="card window pink">
        <h2>순위표</h2>
        {!ready ? (
          <p className="muted">랭킹판 서버를 연결하는 중이에요. 준비되면 여기서 닉네임을 등록하고 다른 사람과 점수를 비교할 수 있어요.</p>
        ) : (
          <>
            {!nick || editing ? (
              <div className="rank-join">
                <p className="small">
                  {nick ? '새 닉네임을 적어 주세요.' : '닉네임을 정해서 랭킹판에 등록하세요. 등록하면 내 점수가 자동으로 올라가요.'}
                </p>
                <div className="row">
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="닉네임 (2~12글자)"
                    maxLength={12}
                    onKeyDown={(e) => e.key === 'Enter' && register()}
                  />
                  <button className="btn" onClick={register} disabled={busy || !name.trim()}>
                    {busy ? '등록 중…' : nick ? '바꾸기' : '등록하기'}
                  </button>
                  {editing && (
                    <button className="btn ghost" onClick={() => setEditing(false)}>
                      취소
                    </button>
                  )}
                </div>
                <p className="muted small">순위표에는 닉네임과 점수, 연속 출석만 보여요. 다른 기록은 올라가지 않아요.</p>
              </div>
            ) : (
              <div className="row">
                <span>
                  내 닉네임 <b>{nick}</b>
                </span>
                <button className="btn ghost small-btn" onClick={() => setEditing(true)}>
                  닉네임 바꾸기
                </button>
                <button className="btn ghost small-btn" onClick={leave} disabled={busy}>
                  랭킹판에서 빠지기
                </button>
              </div>
            )}

            <div className="seg rank-tabs">
              <button className={by === 'score' ? 'on' : ''} onClick={() => setBy('score')}>
                전체 점수
              </button>
              <button className={by === 'week' ? 'on' : ''} onClick={() => setBy('week')}>
                최근 7일
              </button>
              <button onClick={load}>↻ 새로고침</button>
            </div>
            {loadErr && <div className="notice">{loadErr}</div>}
            {rows && rows.length === 0 && <p className="muted">아직 등록한 사람이 없어요. 첫 번째로 등록해 보세요!</p>}
            {rows && rows.length > 0 && (
              <ol className="rank-list">
                {rows.map((r, i) => (
                  <li key={r.uid} className={r.uid === uid ? 'me' : ''}>
                    <span className="rank-no">{i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span>
                    <span className="rank-name">
                      {r.nickname}
                      {r.uid === uid && <span className="pill tiny">나</span>}
                    </span>
                    <span className="rank-streak muted small">🔥 {r.streak}일</span>
                    <span className="rank-score">{(by === 'score' ? r.score : r.week).toLocaleString()}점</span>
                  </li>
                ))}
              </ol>
            )}
          </>
        )}
      </section>

      <section className="card window yellow">
        <h2>점수 얻는 방법</h2>
        <ul className="score-rules">
          <li>
            <b>출석</b> 하루 +{R.attend}점 <span className="muted small">(복습 20문제를 풀거나 30분 이상 공부)</span>
          </li>
          <li>
            <b>공부 시간</b> 5분마다 +{R.per5min}점 <span className="muted small">(하루 최대 {R.timeCap}점)</span>
          </li>
          <li>
            <b>루틴</b> 한 칸 끝낼 때마다 +{R.step}점 <span className="muted small">(하루 최대 {SCORED_STEPS}칸)</span>, 오늘 루틴을 모두 끝내면 보너스 +{R.allClear}점{' '}
            <span className="muted small">(루틴이 {ALL_CLEAR_MIN}칸 이상일 때)</span>
          </li>
          <li>
            <b>연속 출석</b> 연속 일수 × {R.streakPer}점 <span className="muted small">(하루 최대 {R.streakCap}점)</span>
          </li>
        </ul>
        <p className="muted small">하루 최대 {R.attend + R.timeCap + SCORED_STEPS * R.step + R.allClear + R.streakCap}점. 점수는 내 학습 기록으로 매번 다시 계산돼요.</p>
      </section>

      <section className="card window blue">
        <h2>최근 7일 내역</h2>
        <table className="table">
          <thead>
            <tr>
              <th>날짜</th>
              <th>출석</th>
              <th>시간</th>
              <th>루틴</th>
              <th>연속</th>
              <th>합계</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((d) => (
              <tr key={d.date}>
                <td>{formatKoDate(d.date)}</td>
                <td>{d.attend}</td>
                <td>{d.time}</td>
                <td>
                  {d.routine} <span className="muted small">({d.steps}/{d.stepTotal})</span>
                </td>
                <td>{d.streak}</td>
                <td>
                  <b>{d.total}</b>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}
