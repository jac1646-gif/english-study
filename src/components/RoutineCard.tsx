import { useState } from 'react'
import { go } from '../App'
import type { RoutineKey } from '../db/db'
import {
  chooseRoutine,
  DAILY_MINUTES,
  linkFor,
  progressOf,
  ROUTINE_ITEMS,
  routineItem,
  SKILL_NAME,
  resetRoutine,
  type ProgressInput,
  type Skill,
  type TodayRoutine,
} from '../lib/routine'
import { Reveal } from './Reveal'

const minutesOf = (keys: RoutineKey[]) => keys.reduce((a, k) => a + routineItem(k).minutes, 0)
const same = (a: RoutineKey[], b: RoutineKey[]) => a.length === b.length && a.every((k) => b.includes(k))

/** 오늘의 루틴 목록 + 항목 바꾸기 */
export function RoutineCard({ plan, progress, hasKey }: { plan: TodayRoutine; progress: ProgressInput; hasKey: boolean }) {
  const [draft, setDraft] = useState<RoutineKey[] | null>(null)
  const isFixed = !!plan.fixed && same(plan.keys, plan.fixed)
  const isAuto = !isFixed && same(plan.keys, plan.auto)

  return (
    <Reveal as="section" range={0.35} className="card window">
      <h2>오늘의 루틴</h2>
      <div className="routine-head">
        <p className="muted small">
          {isAuto
            ? '오답 노트와 최근 기록을 보고 오늘 할 것을 골랐어요. 약한 것부터 나와요.'
            : isFixed
              ? '직접 고른 루틴을 매일 쓰고 있어요.'
              : '오늘은 직접 고른 루틴이에요. 내일은 ' + (plan.fixed ? '매일 쓰기로 정한 루틴으로 돌아가요.' : '다시 맞춤으로 골라 드려요.')}{' '}
          전체 약 {minutesOf(plan.keys)}분
        </p>
        {!draft && (
          <button className="btn ghost small" onClick={() => setDraft(plan.keys)}>
            항목 바꾸기
          </button>
        )}
      </div>
      {draft && <Editor plan={plan} draft={draft} setDraft={setDraft} hasKey={hasKey} />}

      <ol className="routine">
        {plan.keys.map((k, i) => {
          const it = routineItem(k)
          const st = progressOf(k, progress)
          const adv = plan.advice.get(k)
          return (
            <Reveal as="li" range={0.22} shift={30} key={k} className={st.done ? 'done' : ''}>
              <span className="r-num">{st.done ? '✓' : i + 1}</span>
              <div className="r-body">
                <div className="r-title">
                  {it.title} <span className="muted">{it.minutes}분</span>
                  {adv?.weak && <span className="r-tag">약점</span>}
                </div>
                <div className="muted small">
                  {st.text}
                  {!st.done && k !== 'review' && adv && ` · ${adv.reason}`}
                  {it.guide && adv?.weak && (
                    <>
                      {' · '}
                      <a href={`#/guide?type=${it.guide}`}>공략 보기</a>
                    </>
                  )}
                </div>
              </div>
              <div className="r-acts">
                {st.done ? (
                  <MoreButtons k={k} progress={progress} />
                ) : (
                  <button className="btn ghost" onClick={() => go(...linkFor(k, progress))}>
                    시작
                  </button>
                )}
              </div>
            </Reveal>
          )
        })}
      </ol>
      {!hasKey && <p className="muted small">AI 인터뷰와 글쓰기 첨삭은 설정에 Gemini 키를 넣으면 루틴에 들어와요.</p>}
    </Reveal>
  )
}

/** 끝낸 칸에서도 이어서 더 할 수 있게 */
function MoreButtons({ k, progress }: { k: RoutineKey; progress: ProgressInput }) {
  if (k === 'review')
    return progress.due ? (
      <button className="btn ghost" onClick={() => go('review')}>
        더 하기
      </button>
    ) : (
      <button className="btn ghost" onClick={() => go('mistakes')}>
        오답 노트 보기
      </button>
    )
  if (k === 'words')
    return (
      <>
        {progress.hasNewWords && (
          <button className="btn ghost" onClick={() => go('learn', { more: '10' })}>
            새 단어 10개 더
          </button>
        )}
        <button className="btn ghost" onClick={() => go('test', { set: 'learned' })}>
          테스트 더 하기
        </button>
      </>
    )
  return (
    <button className="btn ghost" onClick={() => go(...linkFor(k, progress))}>
      더 하기
    </button>
  )
}

function Editor({
  plan,
  draft,
  setDraft,
  hasKey,
}: {
  plan: TodayRoutine
  draft: RoutineKey[]
  setDraft: (d: RoutineKey[] | null) => void
  hasKey: boolean
}) {
  const total = minutesOf(draft)

  function toggle(k: RoutineKey) {
    setDraft(draft.includes(k) ? draft.filter((x) => x !== k) : [...draft, k])
  }
  async function save(daily: boolean) {
    await chooseRoutine(draft, daily)
    setDraft(null)
  }

  return (
    <div className="routine-edit">
      {(Object.keys(SKILL_NAME) as Skill[]).map((s) => (
        <div key={s} className="re-group">
          <b>{SKILL_NAME[s]}</b>
          <div className="chips">
            {ROUTINE_ITEMS.filter((x) => x.skill === s && (hasKey || !x.needsAi || draft.includes(x.key))).map((x) => (
              <button
                key={x.key}
                className={`chip pick ${draft.includes(x.key) ? 'on' : ''}`}
                aria-pressed={draft.includes(x.key)}
                onClick={() => toggle(x.key)}
              >
                {draft.includes(x.key) ? '✓ ' : ''}
                {x.title.replace(/^.*: /, '')} {x.minutes}분
                {plan.auto.includes(x.key) && <span className="r-tag">추천</span>}
              </button>
            ))}
          </div>
        </div>
      ))}
      <p className="small">
        고른 것 <b>{draft.length}개, 약 {total}분</b>
        {total > DAILY_MINUTES + 10 && ` · 하루 목표 ${DAILY_MINUTES}분보다 길어요`}
      </p>
      <div className="row">
        <button className="btn" disabled={!draft.length} onClick={() => save(false)}>
          오늘만 이렇게
        </button>
        <button className="btn ghost" disabled={!draft.length} onClick={() => save(true)}>
          매일 이렇게
        </button>
        <button
          className="btn ghost"
          onClick={async () => {
            await resetRoutine(plan.auto)
            setDraft(null)
          }}
        >
          맞춤 추천으로 되돌리기
        </button>
        <button className="btn ghost" onClick={() => setDraft(null)}>
          취소
        </button>
      </div>
    </div>
  )
}
