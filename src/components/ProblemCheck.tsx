import { useState } from 'react'
import { auditProblem } from '../ai/tasks'
import type { Fields, ProblemTarget } from '../lib/problemFix'

interface Outcome {
  fixed: boolean
  userOk: boolean
  reason: string
  labels: Record<string, string>
  before: Fields
  after: Fields
  undo?: () => Promise<void>
}

const show = (v: string | string[] | undefined) => (Array.isArray(v) ? v.join(' / ') : (v ?? ''))

/**
 * 결과 화면의 "문제 오류 확인" 버튼.
 * AI가 정답이 맞는지, 원어민이 실제로 쓰는 표현인지 확인하고 잘못된 문제는 바로 고쳐 저장한다.
 */
export function ProblemCheck({
  target,
  user,
  correct,
  onCredit,
  onChange,
}: {
  /** 누를 때의 문제 내용으로 확인하도록 함수로 받는다 */
  target: () => ProblemTarget
  user?: string
  /** 이번에 맞혔는지 */
  correct: boolean
  /** 틀렸다고 나왔지만 내 답도 맞는 답일 때 */
  onCredit?: () => void
  /** 문제를 고치거나 되돌린 뒤 화면을 새로 그리기 */
  onChange?: () => void
}) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [out, setOut] = useState<Outcome | null>(null)
  const [undone, setUndone] = useState(false)

  async function check() {
    setBusy(true)
    setErr(null)
    setUndone(false)
    try {
      const t = target()
      const before: Fields = { ...t.current, ...(t.passage ? { passage: t.passage } : {}) }
      const a = await auditProblem(t, user, correct)
      if (a.next) await t.apply(a.next)
      const userOk = !correct && t.canCredit && !!onCredit && a.userOk
      if (userOk) onCredit!()
      setOut({
        fixed: !!a.next,
        userOk,
        reason: a.reason,
        labels: { ...t.labels, passage: '지문' },
        before,
        after: a.next ?? before,
        undo: a.next ? () => t.apply(before) : undefined,
      })
      onChange?.()
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  async function undo() {
    await out?.undo?.()
    setUndone(true)
    onChange?.()
  }

  const changed = out?.fixed ? Object.keys(out.after).filter((k) => show(out.before[k]) !== show(out.after[k])) : []

  return (
    <div className="problem-check">
      {(!out || undone) && (
        <button type="button" className="btn ghost small-btn" onClick={check} disabled={busy}>
          🔎 {busy ? '문제를 확인하는 중…' : '문제 오류 확인'}
        </button>
      )}
      {busy && <div className="muted small">기다리지 않고 다음으로 넘어가도 돼요. 잘못된 문제면 알아서 고쳐 둘게요.</div>}
      {err && (
        <div className="bad-text small">
          {err} {err.includes('API 키') && <a href="#/settings">설정 열기</a>}
        </div>
      )}
      {out && !undone && (
        <div className="problem-result">
          <b>{out.fixed ? '🛠️ 문제를 고쳤어요' : '✅ 이상 없는 문제예요'}</b>
          <div className="small">{out.reason}</div>
          {changed.map((k) => (
            <div key={k} className="problem-diff">
              <span className="muted small">{out.labels[k] ?? k}</span>
              {k === 'passage' ? <PassageDiff before={show(out.before[k])} after={show(out.after[k])} /> : <Diff before={show(out.before[k])} after={show(out.after[k])} />}
            </div>
          ))}
          {out.userOk && <div className="small">👍 내가 쓴 답도 맞는 답이라 정답으로 처리했어요.</div>}
          {out.fixed && (
            <div className="row">
              <span className="muted small">다음부터 고친 문제로 나와요.</span>
              <button type="button" className="btn ghost small-btn" onClick={undo}>
                되돌리기
              </button>
            </div>
          )}
        </div>
      )}
      {undone && <div className="muted small">원래 문제로 되돌렸어요.</div>}
    </div>
  )
}

function Diff({ before, after }: { before: string; after: string }) {
  return (
    <>
      {before && <div className="bad-text strike small">{before}</div>}
      <div className="good-text">{after || '(없앰)'}</div>
    </>
  )
}

/** 지문은 바뀐 문장만 보여 준다 */
function PassageDiff({ before, after }: { before: string; after: string }) {
  const cut = (s: string) =>
    s
      .replace(/\{([^|}]*)\|([^}]*)\}/g, '$1$2')
      .split(/(?<=[.!?])\s+|\n+/)
      .filter(Boolean)
  const a = cut(before)
  const b = cut(after)
  return <Diff before={a.filter((x) => !b.includes(x)).join(' … ')} after={b.filter((x) => !a.includes(x)).join(' … ')} />
}
