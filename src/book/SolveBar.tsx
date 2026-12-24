import { useSettings } from '../lib/settings'
import { spotTop } from './SpotLayer'
import type { SheetApi } from './useSheet'

/** 책 바로 아래 줄: 몇 문제 풀었는지 보고 채점하고, 채점한 문제의 해설을 편다 */
export function SolveBar({
  api,
  page,
  focus,
  onFocus,
  goPage,
  manual,
}: {
  api: SheetApi
  page: number
  focus: number | null
  onFocus: (q: number | null) => void
  goPage: (p: number) => void
  /** 옆 칸에서 직접 채점하기 */
  manual: () => void
}) {
  const geminiKey = useSettings()?.geminiKey
  const { qs, filled, done, right, busy, unit } = api
  const wait = filled.filter((q) => !done.includes(q)).length
  const r = focus != null ? api.sheet?.results[focus] : undefined
  const how = api.sheet?.form === 'choice' ? (unit?.textQ ? '보기를 누르고, 빈칸은 눌러서 써요' : '책에서 보기를 눌러요') : unit?.id.startsWith('r1') ? '빈칸을 눌러 써요' : '단어를 차례로 눌러요'
  return (
    <div className="bk-solve">
      {r && focus != null && (
        <div className={`bk-explain ${r.ok ? 'ok' : 'no'} ${spotTop(page, focus) > 0.5 ? 'top' : ''}`} role="status">
          <div>
            <b>
              {focus}번 {r.ok ? '⭕' : '❌'} {r.answer && `정답 ${r.answer}`}
            </b>
            {r.why && <p>{r.why}</p>}
          </div>
          <div className="bk-mini-row">
            {unit && (
              <button className="btn ghost small-btn" onClick={() => goPage(unit.ans[0])}>
                해설 쪽 보기
              </button>
            )}
            <button className="btn ghost small-btn" onClick={() => api.mark(focus, !r.ok)}>
              {r.ok ? '틀린 걸로 바꾸기' : '맞은 걸로 바꾸기'}
            </button>
            <button className="btn small-btn" onClick={() => onFocus(null)}>
              닫기
            </button>
          </div>
        </div>
      )}
      <span className="bk-solve-now">
        {done.length > 0 && (
          <b>
            {done.length}문제 중 {right}개 맞음{' '}
          </b>
        )}
        {api.err ? (
          <span className="bad-text small">{api.err}</span>
        ) : done.length < qs.length ? (
          <span className="small">
            {done.length === 0 && <b>{filled.length} / {qs.length} </b>}
            <span className="muted">{how}</span>
          </span>
        ) : (
          <span className="muted small">책에서 답을 누르면 해설이 나와요</span>
        )}
      </span>
      {done.length > 0 && (
        <button
          className="btn ghost small-btn"
          disabled={busy}
          onClick={() => {
            onFocus(null)
            api.reset()
          }}
        >
          다시 풀기
        </button>
      )}
      {done.length < qs.length &&
        (geminiKey ? (
          <button className="btn small-btn" disabled={busy || !wait} onClick={() => api.gradeAi()}>
            {busy ? '채점하는 중…' : `채점하기${wait ? ` (${wait}문제)` : ''}`}
          </button>
        ) : (
          <button className="btn small-btn" disabled={!wait} onClick={manual} title="설정에 Gemini 키를 넣으면 자동으로 채점해요">
            직접 채점하기
          </button>
        ))}
    </div>
  )
}
