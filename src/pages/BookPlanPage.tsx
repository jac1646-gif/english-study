import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { go } from '../App'
import { filePage } from '../book/bookMap'
import { savedPdf } from '../book/pdf'
import {
  BOOK_ATTEND_SEC,
  bookStats,
  isBookAttended,
  markChapter,
  PACES,
  paceMinutes,
  planToday,
  setPace,
  syncSteps,
  WEEK_DAYS,
  type BookStats,
  type PlanRow,
} from '../book/plan'
import { formatKoDate, formatMinutes, today } from '../lib/date'
import { monthGrid } from '../lib/log'

const ATTEND_MIN = BOOK_ATTEND_SEC / 60
const open = (p: number) => go('book', { p: String(filePage(p)) })

/** 책 진도·출석: 루틴과 따로, 내 책을 얼마나 했는지 본다 */
export function BookPlanPage() {
  /** 책 쪽 수. 0이면 아직 넣은 책이 없음 */
  const [total, setTotal] = useState<number>()
  useEffect(() => {
    let live = true
    void savedPdf()
      .catch(() => null)
      .then(async (doc) => {
        if (doc) {
          await syncSteps()
          await planToday(doc.numPages)
        }
        if (live) setTotal(doc?.numPages ?? 0)
      })
    return () => {
      live = false
    }
  }, [])
  const s = useLiveQuery(async () => (total ? bookStats(total) : undefined), [total])

  if (total === 0)
    return (
      <div className="page">
        <h1>책 진도·출석</h1>
        <section className="card window blue">
          <h2>먼저 책을 넣어 주세요</h2>
          <p>교재 PDF를 넣으면 하루 분량을 정해 주고, 얼마나 했는지와 출석을 여기에 모아 보여 줘요.</p>
          <button className="btn" onClick={() => go('book')}>내 책 넣으러 가기</button>
        </section>
      </div>
    )
  if (!total || !s) return <div className="page"><h1>책 진도·출석</h1><p className="muted">책을 여는 중…</p></div>

  const attended = isBookAttended(s.today)
  return (
    <div className="page bp">
      <h1>책 진도·출석</h1>
      <div className="grid3">
        <div className="card stat">
          <div className="stat-label">책 전체 진도</div>
          <div className="stat-value">{s.pct}%</div>
          <div className="bar"><div style={{ width: `${s.pct}%` }} /></div>
          <div className="muted small">{s.finish ? `이 속도로 가면 ${formatKoDate(s.finish)}쯤 끝나요` : '책을 다 끝냈어요! 🎉'}</div>
        </div>
        <div className="card stat">
          <div className="stat-label">오늘 분량</div>
          <div className={`stat-value ${s.today.state === 'full' ? 'good' : ''}`}>{s.today.state === 'full' ? '다 했어요 ✅' : `${s.today.pct}%`}</div>
          <div className="bar"><div style={{ width: `${s.today.pct}%` }} /></div>
          <div className="muted small">오늘 책 공부 {formatMinutes(s.today.sec)}</div>
        </div>
        <div className="card stat">
          <div className="stat-label">책 출석</div>
          <div className={`stat-value ${attended ? 'good' : ''}`}>{attended ? '출석 완료 ✅' : '아직이에요'}</div>
          <div className="muted small">이번 주 {s.week}일 출석 · 목표 {WEEK_DAYS}일</div>
          <div className="muted small">책을 {ATTEND_MIN}분 이상 공부하거나 오늘 분량을 다 하면 출석이에요</div>
        </div>
      </div>

      <TodayPlan s={s} total={total} />
      <div className="records">
        <Calendar s={s} />
        <Chapters s={s} total={total} />
      </div>
    </div>
  )
}

function rowText({ item, to, count }: PlanRow) {
  const [a, b] = [filePage(item.from), filePage(to)]
  return { pages: a === b ? `${a}쪽` : `${a}~${b}쪽`, what: item.read ? item.label : `${item.label} · ${count}문제` }
}

function TodayPlan({ s, total }: { s: BookStats; total: number }) {
  const full = s.today.state === 'full'
  const todo = s.plan.find((r) => !r.done)
  const next = !full && todo ? todo.item.from : s.next
  const pace = PACES.find((p) => p.days === s.pace)!
  return (
    <section className="card window">
      <h2>오늘 할 분량 <span className="muted small">약 {Math.round(s.goal)}분</span></h2>
      {s.plan.length > 0 && (
        <ul className="bp-plan">
          {s.plan.map((r) => {
            const { pages, what } = rowText(r)
            return (
              <li key={r.item.id}>
                <button className={r.done ? 'done' : ''} onClick={() => open(r.item.from)}>
                  <span className="bp-check">{r.done ? '✓' : ''}</span>
                  <b>{pages}</b>
                  <span>{what}</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
      {next != null && (
        <button className={`btn ${full ? 'ghost' : ''}`} onClick={() => open(next)}>
          {full ? '더 공부하기' : s.today.pct > 0 ? '이어서 공부하기' : '오늘 분량 시작하기'} →
        </button>
      )}
      <p className="muted small">
        문제는 채점하면, 글쓰기는 20단어 이상 쓰면, 말하기는 녹음하면, 설명 쪽은 20초 넘게 읽으면 저절로 표시돼요. 다른 쪽을 공부해도 오늘 분량에 들어가요.
      </p>
      <div className="bp-pace">
        <b>하루 분량</b>
        <div className="seg small-seg">
          {PACES.map((p) => (
            <button key={p.days} className={s.pace === p.days ? 'on' : ''} aria-pressed={s.pace === p.days} onClick={() => setPace(total, p.days)}>
              {p.label} <span className="muted">약 {Math.round(paceMinutes(total, p.days))}분</span>
            </button>
          ))}
        </div>
        <span className="muted small">{pace.note}예요. 책 전체를 {pace.days}번에 나눠 해요.</span>
      </div>
    </section>
  )
}

function Calendar({ s }: { s: BookStats }) {
  const t = today()
  const [ym, setYm] = useState(() => ({ y: +t.slice(0, 4), m: +t.slice(5, 7) - 1 }))
  const [sel, setSel] = useState(t)
  const shift = (n: number) => {
    const d = new Date(ym.y, ym.m + n, 1)
    setYm({ y: d.getFullYear(), m: d.getMonth() })
  }
  const d = s.days.get(sel)
  return (
    <section className="card window orange">
      <h2>책 출석 달력</h2>
      <div className="cal-head">
        <button className="btn ghost small" onClick={() => shift(-1)} aria-label="지난달">◀</button>
        <b>{ym.y}년 {ym.m + 1}월</b>
        <button className="btn ghost small" onClick={() => shift(1)} aria-label="다음 달">▶</button>
      </div>
      <div className="cal">
        {['일', '월', '화', '수', '목', '금', '토'].map((w) => <div key={w} className="cal-w">{w}</div>)}
        {monthGrid(ym.y, ym.m).map((c, i) => {
          if (!c) return <div key={i} />
          const state = s.days.get(c)?.state
          const cls = ['cal-d', state === 'full' ? 'att full' : (state ?? ''), c === sel && 'sel', c === t && 'today', c > t && 'future']
          return (
            <button key={c} className={cls.filter(Boolean).join(' ')} onClick={() => setSel(c)} disabled={c > t}>
              {+c.slice(8)}
              {state === 'full' && <span className="dot">★</span>}
            </button>
          )
        })}
      </div>
      <div className="legend small muted">
        <span><span className="lg att" /> 출석</span> <span>★ 분량까지 다 함</span> <span><span className="lg some" /> 조금 봄</span>
      </div>
      <p className="bp-day">
        <b>{formatKoDate(sel)}</b> {isBookAttended(d) ? '출석' : '출석 안 함'} · 공부 {formatMinutes(d?.sec ?? 0)} · 분량 {d?.pct ?? 0}%
      </p>
    </section>
  )
}

function Chapters({ s, total }: { s: BookStats; total: number }) {
  const groups = [...new Set(s.chapters.map((c) => c.chapter.group))]
  return (
    <section className="card window blue">
      <h2>단원별 진도</h2>
      <p className="muted small">이 화면이 생기기 전에 읽은 곳은 "이미 했어요"를 누르면 진도에 들어가요.</p>
      {groups.map((g) => (
        <div key={g} className="bp-group">
          <h3>{g}</h3>
          {s.chapters.filter((c) => c.chapter.group === g).map(({ chapter: c, pct, manual }) => (
            <div key={c.label} className="bp-ch">
              <button className="link" onClick={() => open(c.items[0].from)}>{c.label}</button>
              <div className="bar thin"><div style={{ width: `${pct}%` }} /></div>
              <span className="bp-pct small">{pct}%</span>
              {manual ? (
                <button className="btn ghost small-btn" onClick={() => markChapter(total, c, false)}>표시 취소</button>
              ) : pct < 100 ? (
                <button className="btn ghost small-btn" onClick={() => markChapter(total, c, true)}>이미 했어요</button>
              ) : (
                <span className="small good-text bp-end">끝 ✓</span>
              )}
            </div>
          ))}
        </div>
      ))}
    </section>
  )
}
