import { useState, type FormEvent, type ReactNode } from 'react'

/**
 * 사이트 입구 비밀번호. 맞히면 이 브라우저에 기억해 둔다.
 * 서버가 없는 사이트라 화면만 가리는 잠금이다. 공개 저장소에 있는 내용까지 숨겨 주지는 못하므로
 * 공개하면 안 되는 자료를 이 잠금을 믿고 넣지 않는다.
 */
const PASS_HASH = '7ac25d5d84cae3dcc037c52a93dfe320fe83b2a6abe787451b4fc15aeba2c9e7'
const KEY = 'siteUnlocked'

async function sha256(s: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function remembered(): boolean {
  try {
    return localStorage.getItem(KEY) === PASS_HASH
  } catch {
    return false
  }
}

export function PasswordGate({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(remembered)
  const [input, setInput] = useState('')
  const [wrong, setWrong] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if ((await sha256(input.trim())) !== PASS_HASH) {
      setWrong(true)
      setInput('')
      return
    }
    try {
      localStorage.setItem(KEY, PASS_HASH)
    } catch {
      /* 저장이 안 되는 환경이면 다음에 다시 묻는다 */
    }
    setOpen(true)
  }

  if (open) return children
  return (
    <div className="gate">
      <form className="card window yellow" onSubmit={submit}>
        <h2>나의 영어 공부</h2>
        <label htmlFor="gate-pw">비밀번호를 입력하세요</label>
        <input
          id="gate-pw"
          type="password"
          inputMode="numeric"
          autoComplete="current-password"
          autoFocus
          value={input}
          onChange={(e) => {
            setInput(e.target.value)
            setWrong(false)
          }}
        />
        {wrong && (
          <p className="bad-text small" role="alert">
            비밀번호가 달라요. 다시 입력해 주세요.
          </p>
        )}
        <button className="btn big" disabled={!input.trim()}>
          들어가기 →
        </button>
      </form>
    </div>
  )
}
