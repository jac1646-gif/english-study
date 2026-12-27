import type { WritingGrade } from '../lib/gradeWriting'

/** 채점 이유. AI를 쓰지 못해 글자만 견줬으면 다시 채점하거나 결과를 바꿀 수 있게 한다 */
export function WritingGradeNote({ g, onRetry, onCredit }: { g: WritingGrade; onRetry: () => void; onCredit: () => void }) {
  return (
    <>
      {g.why && <div>{g.why}</div>}
      {!g.ok && g.fixed && (
        <div>
          내 문장을 고치면: <b>{g.fixed}</b>
        </div>
      )}
      {g.textOnly && (
        <div className="small">
          {g.textOnly === 'nokey' ? (
            <>
              정답과 글자만 비교했어요. <a href="#/settings">설정</a>에 Gemini 키를 넣으면 표현이 달라도 AI가 뜻을 보고 채점해요.
            </>
          ) : (
            <span className="bad-text">AI가 채점하지 못해서 정답과 글자만 비교했어요. {g.err}</span>
          )}
          <div className="row">
            {g.textOnly === 'error' && (
              <button className="btn small-btn" onClick={onRetry}>
                AI로 다시 채점
              </button>
            )}
            <button className="btn ghost small-btn" onClick={onCredit}>
              맞은 걸로 할게요
            </button>
          </div>
        </div>
      )}
    </>
  )
}
