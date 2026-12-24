import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Activity } from '../db/db'
import { formatKoDate, formatMinutes, parseYmd, today } from '../lib/date'
import {
  computeStreak,
  isAttended,
  monthGrid,
  REST_PASSES_PER_MONTH,
  restPassesUsed,
  applyRestPass,
} from '../lib/log'

const ACT_LABEL: Record<Activity, string> = {
  review: '🔁 오늘의 복습',
  learn: '✨ 새 단어',
  test: '📝 단어 테스트',
  dictation: '🎧 받아쓰기',
  listening: '💬 응답 고르기',
  sentence: '🧩 문장 만들기',
  repeat: '🔁 따라 말하기',
  conversation: '🎙️ AI 인터뷰',
  writing: '✉️ 이메일·토론·일기 첨삭',
  mock: '🏁 모의고사',
  reading: '📖 리딩',
  talk: '📻 대화·공지·강연',
  book: '📘 내 책',
}

export function RecordsPage() {
  const t = today()
  const now = new Date()
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() })
  const [sel, setSel] = useState(t)
  const [msg, setMsg] = useState<string | null>(null)
  const days = useLiveQuery(() => db.days.toArray())
  const sessions = useLiveQuery(() => db.sessions.where('date').equals(sel).toArray(), [sel])
  const dayMistakes = useLiveQuery(async () => {
    const start = parseYmd(sel).getTime()
    return db.mistakes.where('createdAt').between(start, start + 86400000).toArray()
  }, [sel])

  if (!days) return null
  const map = new Map(days.map((d) => [d.date, d]))
  const prefix = `${ym.y}-${String(ym.m + 1).padStart(2, '0')}`
  const cells = monthGrid(ym.y, ym.m)
  // 처음 공부한 날부터 센다
  const firstDay = days.length ? days.map((d) => d.date).sort()[0] : t
  const elapsed = cells.filter((c) => c && c <= t && c >= firstDay).length
  const attendedThisMonth = cells.filter((c) => c && isAttended(map.get(c))).length
  const totalSec = days.reduce((a, d) => a + d.studySec, 0)
  const passesLeft = REST_PASSES_PER_MONTH - restPassesUsed(days, prefix)
  const selDay = map.get(sel)

  function shift(n: number) {
    const d = new Date(ym.y, ym.m + n, 1)
    setYm({ y: d.getFullYear(), m: d.getMonth() })
  }

  return (
    <div className="page">
      <h1>출석·학습 기록</h1>
      <div className="grid3">
        <div className="card stat">
          <div className="stat-label">연속 출석</div>
          <div className="stat-value">🔥 {computeStreak(map)}일</div>
        </div>
        <div className="card stat">
          <div className="stat-label">{ym.m + 1}월 출석률</div>
          <div className="stat-value">
            {elapsed ? Math.round((attendedThisMonth / elapsed) * 100) : 0}%
          </div>
          <div className="muted small">
            {attendedThisMonth}일 / {elapsed}일 · 쉬는 날 사용권 {passesLeft}개 남음
          </div>
        </div>
        <div className="card stat">
          <div className="stat-label">누적 공부 시간</div>
          <div className="stat-value">{formatMinutes(totalSec)}</div>
        </div>
      </div>

      <div className="records">
        <div className="card window orange">
          <div className="cal-head">
            <button className="btn ghost small" onClick={() => shift(-1)}>
              ◀
            </button>
            <b>
              {ym.y}년 {ym.m + 1}월
            </b>
            <button className="btn ghost small" onClick={() => shift(1)}>
              ▶
            </button>
          </div>
          <div className="cal">
            {['일', '월', '화', '수', '목', '금', '토'].map((w) => (
              <div key={w} className="cal-w">
                {w}
              </div>
            ))}
            {cells.map((c, i) => {
              if (!c) return <div key={i} />
              const d = map.get(c)
              let cls = 'cal-d'
              if (isAttended(d)) cls += ' att'
              else if (d?.restPass) cls += ' rest'
              else if (d && d.studySec > 0) cls += ' some'
              if (c === sel) cls += ' sel'
              if (c === t) cls += ' today'
              if (c > t) cls += ' future'
              return (
                <button key={c} className={cls} onClick={() => setSel(c)} disabled={c > t}>
                  {Number(c.slice(8))}
                  {d?.restPass ? <span className="dot">휴</span> : null}
                </button>
              )
            })}
          </div>
          <div className="legend small muted">
            <span className="lg att" /> 출석 <span className="lg rest" /> 쉬는 날{' '}
            <span className="lg some" /> 조금 공부
          </div>
        </div>

        <div className="card window blue">
          <h2>{formatKoDate(sel)}</h2>
          <p>
            {isAttended(selDay) ? '✅ 출석' : selDay?.restPass ? '😴 쉬는 날' : '출석 안 함'} · 공부{' '}
            {formatMinutes(selDay?.studySec ?? 0)}
            {selDay?.reviewDone ? ' · 복습 완료' : ''}
          </p>
          {!isAttended(selDay) && !selDay?.restPass && sel < t && passesLeft > 0 && (
            <button
              className="btn ghost small"
              onClick={async () => setMsg(await applyRestPass(sel))}
            >
              이 날 쉬는 날 사용권 쓰기 (연속 기록 유지)
            </button>
          )}
          {msg && <div className="bad-text small">{msg}</div>}

          <h3>한 일</h3>
          {sessions && sessions.length > 0 ? (
            <ul className="sessions">
              {sessions.map((s) => (
                <li key={s.id}>
                  <span>{ACT_LABEL[s.activity]}</span>
                  <span className="muted">
                    {s.summary}
                    {s.total ? ` · ${s.correct}/${s.total} (${Math.round(((s.correct ?? 0) / s.total) * 100)}%)` : ''}
                    {' · '}
                    {formatMinutes(s.durationSec)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">기록이 없어요.</p>
          )}

          <h3>이 날 틀린 것</h3>
          {dayMistakes && dayMistakes.length > 0 ? (
            <div className="chips">
              {dayMistakes.map((m) => (
                <span key={m.id} className="chip">
                  <b>{m.prompt}</b> {m.answer}
                </span>
              ))}
            </div>
          ) : (
            <p className="muted">없어요.</p>
          )}
        </div>
      </div>
    </div>
  )
}
