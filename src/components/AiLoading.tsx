import { useEffect, useState } from 'react'
import { currentAiJobs, onAiJobs, type AiJob } from '../ai/provider'

/** AI를 기다리는 동안 화면 아래에 뜨는 공통 로딩창 */
export function AiLoading() {
  const [jobs, setJobs] = useState<AiJob[]>(currentAiJobs())
  const [now, setNow] = useState(Date.now())
  useEffect(() => onAiJobs(() => setJobs(currentAiJobs())), [])
  useEffect(() => {
    if (!jobs.length) return
    const t = setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(t)
  }, [jobs.length])
  if (!jobs.length) return null
  const first = jobs[0]
  const sec = Math.max(0, (now - first.at) / 1000)
  // 보통 몇 초: 처음엔 빠르게 차고 오래 걸리면 95%에서 천천히
  const pct = Math.min(95, Math.round(100 * (1 - Math.exp(-sec / 6))))
  return (
    <div className="ai-loading" role="status" aria-live="polite">
      <div className="ai-progress-head">
        <span className="ai-spinner" />
        <b>🤖 {first.label}…</b>
        <span className="muted small">{sec.toFixed(1)}초</span>
      </div>
      <div className="bar thin">
        <div style={{ width: `${pct}%` }} />
      </div>
      {jobs.length > 1 && <div className="muted small">AI 작업 {jobs.length}개 진행 중</div>}
      {sec > 15 && <div className="muted small">서버가 붐비면 다른 모델로 다시 시도해서 조금 더 걸려요.</div>}
    </div>
  )
}
