import { useState } from 'react'
import { EXAM_ROWS, GUIDE, type GuideSection } from '../data/guide'

const SECTION: Record<GuideSection, { label: string; color: string }> = {
  reading: { label: '📖 읽기', color: 'blue' },
  listening: { label: '🎧 듣기', color: 'orange' },
  writing: { label: '✍️ 쓰기', color: 'green' },
  speaking: { label: '🗣️ 말하기', color: 'pink' },
}

/** 유형별 공략: 2026년 새 토플 12가지 유형의 푸는 순서와 함정 */
export function GuidePage({ initial }: { initial?: string }) {
  const [id, setId] = useState(GUIDE.find((g) => g.id === initial)?.id ?? GUIDE[0].id)
  const g = GUIDE.find((x) => x.id === id)!
  const s = SECTION[g.section]
  return (
    <div className="page">
      <header className="page-head">
        <h1>유형별 공략</h1>
        <span className="muted">2026년 새 토플 12가지 유형</span>
      </header>

      <div className="seg">
        {(Object.keys(SECTION) as GuideSection[]).map((k) => (
          <button key={k} className={g.section === k ? 'on' : ''} onClick={() => setId(GUIDE.find((x) => x.section === k)!.id)}>
            {SECTION[k].label}
          </button>
        ))}
      </div>
      <div className="seg small-seg">
        {GUIDE.filter((x) => x.section === g.section).map((x) => (
          <button key={x.id} className={x.id === id ? 'on' : ''} onClick={() => setId(x.id)}>
            {x.name}
          </button>
        ))}
      </div>

      <section className={`card window ${s.color}`}>
        <h2>
          {g.name} ({g.en})
        </h2>
        <p>{g.what}</p>
        <h3>이렇게 풀어요</h3>
        <ol className="guide-tips">
          {g.steps.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ol>
        <h3>조심할 함정</h3>
        <ul className="guide-tips">
          {g.traps.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <h3>예를 들면</h3>
        <div className="guide-ex">{g.example}</div>
        <div className="row">
          <a className="btn big" href={g.link.href}>
            {g.link.label} →
          </a>
        </div>
      </section>

      <section className="card">
        <h2>시험 한눈에 보기</h2>
        <div className="guide-scroll">
          <table className="guide-table">
            <thead>
              <tr>
                <th>영역</th>
                <th>시간</th>
                <th>문제 수</th>
                <th>구성</th>
              </tr>
            </thead>
            <tbody>
              {EXAM_ROWS.map((r) => (
                <tr key={r.section}>
                  <td>
                    <b>{r.section}</b>
                  </td>
                  <td>{r.time}</td>
                  <td>{r.count}</td>
                  <td>{r.parts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted small">
          읽기와 듣기는 첫 모듈 성적에 따라 둘째 모듈 난이도가 달라져요. 점수는 1~6점(0.5점 단위)으로 나오고 예전 120점 환산 점수도 함께 표시돼요.
          점수에 안 들어가는 시험용 문제가 섞일 수 있어서 문제 수는 조금 달라질 수 있어요.
        </p>
      </section>
    </div>
  )
}
