import { connectDrive, useDriveStatus } from '../lib/gdrive'
import { fetchBook, KIND_KO, setBookBackup, syncBook, useBookDrive } from '../lib/bookDrive'

const mb = (n: number) => `${Math.max(1, Math.round(n / 1e6))}MB`

/** 올리거나 받는 중일 때 책 화면 위에 보이는 한 줄 */
export function BookDriveLine() {
  const { job } = useBookDrive()
  if (!job) return null
  return (
    <div className="bk-drive-line small" role="status">
      <span>
        {job.dir === 'up'
          ? `${KIND_KO[job.kind]} 파일을 내 구글 드라이브에 백업하는 중 ${job.pct}% (창을 닫아도 다음에 이어서 해요)`
          : `드라이브에서 ${KIND_KO[job.kind]} 파일을 받는 중 ${job.pct}% (끝날 때까지 창을 닫지 마세요)`}
      </span>
      <div className="bar thin">
        <div style={{ width: `${job.pct}%` }} />
      </div>
    </div>
  )
}

/** 책 파일의 드라이브 백업 상태와 불러오기 */
export function BookDriveBox({ empty, onFetched }: { empty?: boolean; onFetched: () => void }) {
  const drive = useDriveStatus()
  const b = useBookDrive()
  const files = (['pdf', 'audio'] as const).filter((k) => b.remote[k])

  async function bring(kinds?: ('pdf' | 'audio')[]) {
    if (await fetchBook(kinds)) onFetched()
  }

  if (drive.state === 'off' || drive.state === 'needs-login')
    return (
      <div className="bk-note-box">
        <p className="small">
          {empty
            ? '다른 컴퓨터에서 드라이브에 백업해 둔 책이 있으면, 구글로 연결해서 책과 필기를 불러올 수 있어요.'
            : '구글로 연결하면 책·음성 파일과 필기, 답안지가 내 구글 드라이브에 자동으로 백업돼요.'}
        </p>
        <button className="btn ghost small-btn" data-drive-action onClick={connectDrive}>
          {drive.state === 'off' ? '구글로 연결하기' : '구글 다시 연결하기'}
        </button>
        {drive.message && <p className="small">{drive.message}</p>}
      </div>
    )

  return (
    <div className="bk-note-box">
      <b className="small">내 구글 드라이브 백업</b>
      {empty ? (
        files.length ? (
          <>
            <p className="small">
              백업해 둔 {files.map((k) => `${b.remote[k]!.label} (${mb(b.remote[k]!.size)})`).join(', ')}이 있어요.
            </p>
            <button className="btn" disabled={!!b.job} onClick={() => bring()}>
              {b.job ? '불러오는 중…' : '드라이브에서 불러오기'}
            </button>
          </>
        ) : (
          <p className="small">{b.checked ? '아직 백업해 둔 책이 없어요.' : '드라이브를 확인하는 중…'}</p>
        )
      ) : (
        <>
          <p className="small">필기·메모·책갈피·답안지는 공부 기록과 함께 자동으로 백업돼요.</p>
          {!b.on ? (
            <button className="btn small-btn" disabled={!!b.job} onClick={() => setBookBackup(true)}>
              책 파일도 백업하기
            </button>
          ) : (
            <>
              {files.map((k) =>
                b.same[k] ? (
                  <p key={k} className="small good-text">
                    {KIND_KO[k]} 파일 백업됨 ({mb(b.remote[k]!.size)})
                  </p>
                ) : b.conflict[k] ? (
                  <div key={k} className="bk-warn small">
                    드라이브에는 다른 {KIND_KO[k]} 파일({b.remote[k]!.label})이 백업돼 있어요. 어느 쪽을 쓸까요?
                    <div className="bk-mini-row">
                      <button className="btn small-btn" disabled={!!b.job} onClick={() => syncBook(k)}>
                        지금 파일로 백업 바꾸기
                      </button>
                      <button className="btn ghost small-btn" disabled={!!b.job} onClick={() => bring([k])}>
                        드라이브 파일 불러오기
                      </button>
                    </div>
                  </div>
                ) : b.job ? null : (
                  <button key={k} className="btn ghost small-btn" onClick={() => bring([k])}>
                    드라이브에서 {b.remote[k]!.label} 불러오기
                  </button>
                ),
              )}
              {!b.job && !files.length && <p className="small">{b.checked ? '책 파일은 아직 백업되지 않았어요.' : '드라이브를 확인하는 중…'}</p>}
              <button
                className="link small"
                disabled={!!b.job}
                onClick={() => confirm('책 파일 백업을 끄고, 드라이브에 올려 둔 책·음성 파일을 지울까요? 필기와 답안지 백업은 그대로예요.') && setBookBackup(false)}
              >
                책 파일은 백업하지 않기
              </button>
            </>
          )}
        </>
      )}
      {b.error && (
        <div className="bk-mini-row">
          <span className="bad-text small">{b.error}</span>
          <button className="btn ghost small-btn" disabled={!!b.job} onClick={() => syncBook()}>
            다시 하기
          </button>
        </div>
      )}
    </div>
  )
}
