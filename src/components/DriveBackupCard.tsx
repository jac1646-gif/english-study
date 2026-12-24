import {
  backupNow,
  connectDrive,
  disconnectDrive,
  driveConfigured,
  restoreFromDrive,
  useDriveStatus,
} from '../lib/gdrive'

function ago(iso: string | null): string {
  if (!iso) return '아직 없음'
  const d = new Date(iso)
  const min = Math.round((Date.now() - d.getTime()) / 60000)
  if (min < 1) return '방금'
  if (min < 60) return `${min}분 전`
  return d.toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

const STATE_KO = {
  off: '',
  'needs-login': '로그인이 만료됐어요. 아무 곳이나 누르면 다시 연결돼요.',
  idle: '자동 저장 중',
  saving: '저장하는 중…',
  loading: '불러오는 중…',
  error: '저장하지 못했어요',
} as const

export function DriveBackupCard() {
  const st = useDriveStatus()
  const on = st.state !== 'off'
  const working = st.state === 'saving' || st.state === 'loading'

  return (
    <section className="card form window drive-card">
      <h2>구글 드라이브 자동 백업</h2>
      {!driveConfigured() ? (
        <p className="muted small">구글 로그인 준비 중이에요. 곧 쓸 수 있어요.</p>
      ) : !on ? (
        <>
          <p className="muted small">
            구글 계정으로 연결하면 공부 기록과 내 책(파일·필기·답안지)이 내 구글 드라이브에 자동으로 저장돼요. 브라우저 데이터를
            지우거나 다른 컴퓨터에서 열어도 로그인하면 그대로 불러와요. 드라이브의 숨김 앱 폴더만 쓰고,
            다른 파일은 보지 않아요. API 키는 저장하지 않아요.
          </p>
          <button className="btn" data-drive-action onClick={connectDrive}>
            구글로 연결하기
          </button>
        </>
      ) : (
        <>
          <div className="drive-status">
            <span className={`drive-dot ${st.state}`} />
            <div>
              <b>{st.email ?? '구글 계정'}</b>
              <div className="muted small">
                {STATE_KO[st.state]} · 마지막 저장 {ago(st.lastSaved)}
              </div>
            </div>
          </div>
          <div className="row">
            <button className="btn" data-drive-action disabled={working} onClick={backupNow}>
              {st.state === 'needs-login' ? '다시 연결하기' : '지금 저장'}
            </button>
            <button className="btn ghost" data-drive-action disabled={working} onClick={restoreFromDrive}>
              드라이브에서 불러오기
            </button>
            <button
              className="btn ghost"
              data-drive-action
              disabled={working}
              onClick={() => confirm('구글 드라이브 연결을 끊을까요? 드라이브에 있는 백업은 남아 있어요.') && disconnectDrive()}
            >
              연결 끊기
            </button>
          </div>
        </>
      )}
      {st.message && <div className="notice">{st.message}</div>}
    </section>
  )
}
