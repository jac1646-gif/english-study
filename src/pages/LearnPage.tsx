import { useEffect, useState } from 'react'
import { db, type Word } from '../db/db'
import { go } from '../App'
import { generateExamples } from '../ai/tasks'
import { logSession } from '../lib/log'
import { getSettings } from '../lib/settings'
import { speak } from '../lib/speech'
import { useStudyTimer } from '../lib/useStudyTimer'
import { markIntroduced, todaysNewWordBatch } from '../lib/words'

export function LearnPage({ more = 0 }: { more?: number }) {
  const [words, setWords] = useState<Word[] | null>(null)
  const [i, setI] = useState(0)
  const [aiMsg, setAiMsg] = useState<string | null>(null)
  const [finished, setFinished] = useState(false)
  const [startedAt] = useState(Date.now())
  const timer = useStudyTimer(!finished)

  useEffect(() => {
    ;(async () => {
      const batch = await todaysNewWordBatch(more)
      setWords(batch)
      const s = await getSettings()
      const missing = batch.filter((w) => !w.example)
      if (s.geminiKey && missing.length) {
        setAiMsg('AI가 예문을 만드는 중…')
        try {
          await generateExamples(missing)
          const ids = batch.map((w) => w.id!)
          const fresh = await db.words.bulkGet(ids)
          setWords(fresh.filter(Boolean) as Word[])
          setAiMsg(null)
        } catch (e) {
          setAiMsg((e as Error).message)
        }
      } else if (!s.geminiKey) {
        setAiMsg('설정에서 Gemini API 키를 넣으면 단어마다 AI 예문이 붙어요.')
      }
    })()
  }, [more])

  const w = words?.[i]
  useEffect(() => {
    if (w) {
      void markIntroduced(w)
      speak(w.word)
    }
  }, [w?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!words) return null
  if (words.length === 0)
    return (
      <div className="page">
        <h1>새 단어</h1>
        <div className="card">
          <p>지금 단계의 새 단어를 모두 배웠어요! 🎉</p>
          <p className="muted">단어장에서 직접 단어를 추가할 수 있어요.</p>
        </div>
      </div>
    )

  async function finish() {
    setFinished(true)
    await logSession({
      activity: 'learn',
      startedAt,
      durationSec: timer.current,
      summary: `새 단어 ${words!.length}개`,
    })
  }

  if (finished)
    return (
      <div className="page">
        <h1>새 단어 학습 끝!</h1>
        <div className="card">
          <p>
            오늘 단어 {words.length}개를 봤어요. 바로 테스트로 확인해 볼까요? 틀린 단어는
            오답 노트에 들어가서 내일 다시 나와요.
          </p>
          <div className="row">
            <button className="btn big" onClick={() => go('test', { set: 'today' })}>
              오늘 단어 테스트 →
            </button>
            <button className="btn ghost" onClick={() => go('home')}>
              루틴으로
            </button>
          </div>
        </div>
      </div>
    )

  return (
    <div className="page">
      <header className="page-head">
        <h1>새 단어</h1>
        <span className="muted">
          {i + 1} / {words.length}
        </span>
      </header>
      {aiMsg && <div className="notice">{aiMsg}</div>}
      <div className="bar thin">
        <div style={{ width: `${((i + 1) / words.length) * 100}%` }} />
      </div>
      {w && (
        <div className="card flash window blue">
          <div className="muted small">
            {w.topic} {w.pos && `· ${w.pos}`}
          </div>
          <div className="q-prompt">
            <span className="big-word">{w.word}</span>
            <button className="accent-btn" onClick={() => speak(w.word, 0.9, 'US')} title="미국 발음">
              🔊 US
            </button>
            <button className="accent-btn" onClick={() => speak(w.word, 0.9, 'UK')} title="영국 발음">
              🔊 UK
            </button>
          </div>
          <div className="big-ko">{w.meaning}</div>
          {w.synonyms && (
            <div className="synonyms">
              <span className="muted small">동의어 (토플 바꿔 말하기)</span>
              <div>{w.synonyms}</div>
            </div>
          )}
          {w.example && (
            <div className="example">
              <div>
                {w.example}{' '}
                <button className="link" onClick={() => speak(w.example!, 0.85)}>
                  🔊
                </button>
              </div>
              <div className="muted">{w.exampleKo}</div>
            </div>
          )}
          <div className="row">
            <button className="btn ghost" disabled={i === 0} onClick={() => setI(i - 1)}>
              ← 이전
            </button>
            {i < words.length - 1 ? (
              <button className="btn" onClick={() => setI(i + 1)} autoFocus>
                다음 →
              </button>
            ) : (
              <button className="btn" onClick={finish}>
                다 봤어요
              </button>
            )}
          </div>
          <p className="muted small">
            미국·영국 발음을 둘 다 듣고 소리 내어 따라 읽어 보세요. 새 토플은 여러 나라 발음으로
            나와요. 동의어도 같이 외우면 독해·청해의 바꿔 말하기 문제에 강해져요.
          </p>
        </div>
      )}
    </div>
  )
}
