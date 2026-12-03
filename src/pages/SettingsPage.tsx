import { useEffect, useState } from 'react'
import { db } from '../db/db'
import { DEFAULT_GEMINI_MODEL } from '../ai/gemini'
import { getProvider, setSetting, useSettings } from '../lib/settings'
import { STAGE_NAME } from '../lib/stage'

export function SettingsPage() {
  const s = useSettings()
  const [key, setKey] = useState('')
  const [model, setModel] = useState('')
  const [test, setTest] = useState<string | null>(null)
  const [backupMsg, setBackupMsg] = useState<string | null>(null)

  useEffect(() => {
    if (s) {
      setKey(s.geminiKey)
      setModel(s.geminiModel)
    }
  }, [s?.geminiKey, s?.geminiModel]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!s) return null

  async function saveAndTest() {
    await setSetting('geminiKey', key.trim())
    await setSetting('geminiModel', model.trim() || DEFAULT_GEMINI_MODEL)
    if (!key.trim()) {
      setTest('키를 지웠어요.')
      return
    }
    setTest('연결 확인 중… (서버가 붐비면 다른 모델로 다시 시도해서 30초쯤 걸릴 수 있어요)')
    try {
      const p = await getProvider()
      const r = await p.generate('Say "Hello!" in one word.')
      const used = (p as { lastModel?: string }).lastModel
      setTest(`연결 성공 ✅ (AI 답: ${r.trim().slice(0, 40)}${used ? ` · 사용한 모델: ${used}` : ''})`)
    } catch (e) {
      setTest(`연결 실패: ${(e as Error).message}`)
    }
  }

  async function exportData() {
    const data = {
      app: 'english-study',
      version: 1,
      exportedAt: new Date().toISOString(),
      words: await db.words.toArray(),
      mistakes: await db.mistakes.toArray(),
      sessions: await db.sessions.toArray(),
      days: await db.days.toArray(),
      // API 키는 백업 파일에 넣지 않는다
      settings: (await db.settings.toArray()).filter((r) => r.key !== 'geminiKey'),
    }
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `영어공부-백업-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
    setBackupMsg('백업 파일을 내려받았어요.')
  }

  async function importData(file: File) {
    try {
      const data = JSON.parse(await file.text())
      if (data.app !== 'english-study') throw new Error('이 사이트의 백업 파일이 아니에요.')
      if (!confirm('지금 기록을 백업 파일 내용으로 바꿀까요? 지금 기록은 사라져요.')) return
      const keep = await db.settings.get('geminiKey')
      await db.transaction('rw', [db.words, db.mistakes, db.sessions, db.days, db.settings], async () => {
        await Promise.all([db.words.clear(), db.mistakes.clear(), db.sessions.clear(), db.days.clear(), db.settings.clear()])
        await db.words.bulkAdd(data.words)
        await db.mistakes.bulkAdd(data.mistakes)
        await db.sessions.bulkAdd(data.sessions)
        await db.days.bulkAdd(data.days)
        await db.settings.bulkPut(data.settings)
        if (keep) await db.settings.put(keep)
      })
      setBackupMsg('복원했어요.')
    } catch (e) {
      setBackupMsg(`복원 실패: ${(e as Error).message}`)
    }
  }

  return (
    <div className="page">
      <h1>설정</h1>

      <section className="card form window">
        <h2>AI 연결 (Gemini)</h2>
        <ol className="guide">
          <li>
            <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
              Google AI Studio
            </a>
            에 구글 계정으로 로그인해요.
          </li>
          <li>"Create API key" (API 키 만들기)를 눌러요. 무료로 쓸 수 있어요.</li>
          <li>만들어진 키(AIza로 시작)를 복사해서 아래에 붙여넣고 "저장하고 연결 확인"을 눌러요.</li>
        </ol>
        <p className="muted small">
          키는 이 컴퓨터의 브라우저 안에만 저장되고, 백업 파일에도 들어가지 않아요. 다른 사람에게
          보여 주지 마세요.
        </p>
        <label>API 키</label>
        <input
          type="password"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder="AIza..."
          autoComplete="off"
        />
        <label>모델 이름</label>
        <input value={model} onChange={(e) => setModel(e.target.value)} placeholder={DEFAULT_GEMINI_MODEL} />
        <p className="muted small">
          보통은 그대로 두면 돼요. 연결이 안 되면 AI Studio에 보이는 모델 이름(예: gemini-2.5-flash)으로
          바꿔 보세요.
        </p>
        <button className="btn" onClick={saveAndTest}>
          저장하고 연결 확인
        </button>
        {test && <div className="notice">{test}</div>}
      </section>

      <section className="card form window">
        <h2>학습</h2>
        <label>지금 단계</label>
        <div className="muted">
          {STAGE_NAME[s.stage]} 단계 (졸업 조건을 채우면 다음 단계로 올라가요)
        </div>
        <label>하루 새 단어 수</label>
        <div className="seg">
          {[10, 20, 30, 50].map((n) => (
            <button
              key={n}
              className={s.dailyNewWords === n ? 'on' : ''}
              onClick={() => setSetting('dailyNewWords', n)}
            >
              {n}개{n === 20 ? ' (추천)' : ''}
            </button>
          ))}
        </div>
      </section>

      <section className="card form window">
        <h2>기록 백업</h2>
        <p className="muted small">
          공부 기록은 이 브라우저 안에 저장돼요. 브라우저 데이터를 지우면 사라지니 가끔 백업해 두세요.
        </p>
        <div className="row">
          <button className="btn" onClick={exportData}>
            백업 파일 내려받기
          </button>
          <label className="btn ghost file">
            백업 파일로 복원
            <input
              type="file"
              accept="application/json"
              onChange={(e) => e.target.files?.[0] && importData(e.target.files[0])}
            />
          </label>
        </div>
        {backupMsg && <div className="notice">{backupMsg}</div>}
      </section>
    </div>
  )
}
