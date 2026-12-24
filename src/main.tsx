import { Component, StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts.css'
import './index.css'
import App from './App.tsx'
import { PasswordGate } from './components/PasswordGate.tsx'

/** 예상 못한 오류가 나도 빈 화면 대신 안내를 보여 준다 */
class ErrorBoundary extends Component<{ children: ReactNode }, { err: Error | null }> {
  state = { err: null as Error | null }
  static getDerivedStateFromError(err: Error) {
    return { err }
  }
  render() {
    if (this.state.err)
      return (
        <div style={{ padding: 40 }}>
          <h2>문제가 생겼어요 😢</h2>
          <p>페이지를 새로고침해 보세요. 계속되면 아래 내용을 알려 주세요.</p>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{String(this.state.err.stack ?? this.state.err)}</pre>
          <button onClick={() => { window.location.hash = '/home'; window.location.reload() }}>처음 화면으로</button>
        </div>
      )
    return this.props.children
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <PasswordGate>
        <App />
      </PasswordGate>
    </ErrorBoundary>
  </StrictMode>,
)
