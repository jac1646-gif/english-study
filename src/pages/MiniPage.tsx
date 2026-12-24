import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { MINI_TESTS } from '../data/miniTests'
import type { MockTest } from '../data/mockTests'
import { getVolume } from '../lib/speech'
import { sttSupported } from '../lib/stt'
import { Runner, SECTION_KO, type MockPayload, type Section } from './MockPage'

const SECTIONS: Section[] = ['reading', 'listening', 'writing', 'speaking']
const MINUTES: Record<Section, number> = { reading: 6, listening: 5, writing: 18, speaking: 2 }

/** 미니 모의고사: 네 영역을 3문제씩, 한 세트 약 30분 */
export function MiniPage() {
  const [run, setRun] = useState<{ test: MockTest; sections: Section[] } | null>(null)
  const history = useLiveQuery(() => db.sessions.where('activity').equals('mock').reverse().sortBy('startedAt'))

  if (run) return <Runner test={run.test} sections={run.sections} onExit={() => setRun(null)} />
  if (!history) return null

  /** 영역별 최근 점수 */
  const lastScore = (id: string, sec: Section) =>
    history.map((s) => s.payload as MockPayload | undefined).find((p) => p?.testId === id && p.section === sec)?.score
  const left = (t: MockTest) => SECTIONS.filter((sec) => !lastScore(t.id, sec))
  const next = MINI_TESTS.find((t) => left(t).length > 0)
  const finished = MINI_TESTS.filter((t) => left(t).length === 0).length

  function start(test: MockTest, sections: Section[]) {
    window.scrollTo(0, 0)
    setRun({ test, sections })
  }

  return (
    <div className="page mock">
      <h1>미니 모의고사</h1>
      <p className="muted">
        읽기·듣기·쓰기·말하기를 3문제씩, 한 세트에 약 30분이면 끝나요. 새 토플은 읽기와 쓰기 유형이 각각 3가지라서, 3문제면 모든 유형을 한 번씩 만나요.
      </p>
      {getVolume().muted && <div className="notice">🔇 소리가 꺼져 있어요. 듣기·말하기는 소리를 켜고 풀어 주세요.</div>}
      {!sttSupported() && <div className="notice">말하기는 음성 인식이 되는 크롬이나 엣지에서 풀 수 있어요.</div>}

      <section className="card window yellow">
        {next ? (
          <>
            <h2>{left(next).length < 4 ? '이어서 풀기' : '다음 세트'}: {next.title}</h2>
            <p className="muted">소재: {next.topic}</p>
            <div className="chips">
              <span className="chip">
                끝낸 세트 <b>{finished} / {MINI_TESTS.length}</b>
              </span>
              <span className="chip">
                남은 영역 <b>{left(next).map((s) => SECTION_KO[s]).join(' ')}</b>
              </span>
            </div>
            <div className="row">
              <button className="btn big" onClick={() => start(next, left(next))}>
                {left(next).length < 4 ? '남은 영역 이어서 풀기 →' : '시작 →'}
              </button>
            </div>
          </>
        ) : (
          <>
            <h2>미니 모의고사를 모두 풀었어요! 🎉</h2>
            <p>
              이제 <a href="#/mock">실전 모의고사</a>로 전체 시험 시간을 견디는 연습을 해 보세요. 아래에서 원하는 세트를 다시 풀 수도 있어요.
            </p>
          </>
        )}
      </section>

      <div className="mini-list">
        {MINI_TESTS.map((t) => (
          <section key={t.id} className="card mini-item">
            <h3>
              {left(t).length === 0 ? '✅ ' : ''}
              {t.title}
            </h3>
            <div className="muted small">{t.topic}</div>
            <div className="mock-sections">
              {SECTIONS.map((sec) => (
                <button key={sec} className="mock-sec" onClick={() => start(t, [sec])}>
                  <b>{SECTION_KO[sec]}</b>
                  <span className="small muted">{lastScore(t.id, sec) ?? `약 ${MINUTES[sec]}분`}</span>
                </button>
              ))}
            </div>
            <div className="row">
              <button className="btn ghost small-btn" onClick={() => start(t, SECTIONS)}>
                {left(t).length === 0 ? '처음부터 다시' : '네 영역 모두 풀기'}
              </button>
            </div>
          </section>
        ))}
      </div>
      <p className="muted small">틀린 문제와 첨삭받은 문장은 오답 노트에 들어가서 &quot;오늘의 복습&quot;에 다시 나와요.</p>
    </div>
  )
}
