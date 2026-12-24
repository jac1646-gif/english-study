import { useSettings } from '../lib/settings'
import { answersApart } from '../data/bookIndex'
import { answerName } from './grade'
import { spotTop } from './SpotLayer'
import type { SheetApi } from './useSheet'

export const countWords = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0)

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
  /** 옆 칸의 답안지 펴기 */
  manual: () => void
}) {
  const geminiKey = useSettings()?.geminiKey
  const { qs, filled, done, right, busy, unit } = api
  const wait = filled.filter((q) => !done.includes(q)).length
  const r = focus != null ? api.sheet?.results[focus] : undefined
  if (api.sheet?.form === 'speak')
    return (
      <div className="bk-solve">
        <span className="bk-solve-now muted small">말하기는 녹음해서 AI에게 봐 달라고 할 수 있어요</span>
        <button className="btn small-btn" onClick={manual}>
          🎤 녹음하기
        </button>
      </div>
    )
  if (api.sheet?.form === 'essay') {
    const words = countWords(api.sheet.answers[qs[0]] ?? '')
    return (
      <div className="bk-solve">
        <span className="bk-solve-now">
          <b>{words}단어 </b>
          {api.err ? <span className="bad-text small">{api.err}</span> : <span className="muted small">{api.fb ? '첨삭 결과는 옆 칸에 있어요' : '책의 글 상자를 눌러 써요'}</span>}
        </span>
        <button className="btn ghost small-btn" onClick={manual}>
          {api.fb ? '첨삭 결과 보기' : '크게 쓰기'}
        </button>
        <button
          className="btn small-btn"
          disabled={busy || words < 5 || !geminiKey}
          title={geminiKey ? undefined : '설정에 Gemini 키를 넣으면 쓸 수 있어요'}
          onClick={() => void api.checkEssay().then(manual)}
        >
          {busy ? '첨삭하는 중…' : 'AI 첨삭 받기'}
        </button>
      </div>
    )
  }
  const how = unit?.free ? '빈 줄을 눌러 써요' : unit?.opts?.length === 2 ? '둘 중 맞는 단어를 눌러요' : api.sheet?.form === 'choice' ? (unit?.textQ ? '보기를 누르고, 빈칸은 눌러서 써요' : '책에서 보기를 눌러요') : /단어 완성/.test(unit?.label ?? '') ? '빈칸을 눌러 써요' : '단어를 차례로 눌러요'
  return (
    <div className="bk-solve">
      {r && focus != null && (
        <div className={`bk-explain ${r.ok ? 'ok' : 'no'} ${spotTop(page, focus) > 0.5 ? 'top' : ''}`} role="status">
          <div>
            <b>
              {focus}번 {r.ok ? '⭕' : '❌'} {r.answer && `${unit?.open ? '예시' : '정답'} ${answerName(r.answer, api.choice(focus), unit)}`}
            </b>
            {r.why && <p>{r.why}</p>}
          </div>
          <div className="bk-mini-row">
            {unit && answersApart(unit) && (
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
            {done.length}문제 중 {right}개 {unit?.open ? '좋아요' : '맞음'}{' '}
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
