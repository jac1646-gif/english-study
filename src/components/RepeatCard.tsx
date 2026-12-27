import { useEffect, useState } from 'react'
import { AttemptView, CheckingNote, useSpeakCheck, type Attempt } from './SpeakCheck'
import type { ListenItem } from '../db/db'
import { type DictationResult } from '../lib/dictation'
import { speak, type Accent } from '../lib/speech'
import { sttSupported } from '../lib/stt'
import { listenTarget } from '../lib/problemFix'
import { ProblemCheck } from './ProblemCheck'

/** 통과 기준: 단어 80% 이상 인식 */
export const REPEAT_PASS = 0.8
const MAX_TRIES = 3

/** 듣고 따라 말하기 한 문제 (Listen and Repeat) */
export function RepeatCard({
  item,
  accent = 'US',
  onDone,
  index,
  total,
}: {
  item: ListenItem
  accent?: Accent
  onDone: (ok: boolean, said: string, r: DictationResult | null) => void
  index?: number
  total?: number
}) {
  const stt = sttSupported()
  const [tries, setTries] = useState(0)
  const [best, setBest] = useState<Attempt | null>(null)
  const [showText, setShowText] = useState(false)
  const sc = useSpeakCheck(item.text, REPEAT_PASS, (a) => {
    setTries((n) => n + 1)
    setBest((b) => (!b || (a.ok && !b.ok) || (a.ok === b.ok && a.r.accuracy > b.r.accuracy) ? a : b))
  })
  const recording = sc.recording

  useEffect(() => {
    const t = setTimeout(() => speak(item.text, 0.9, accent), 300)
    return () => clearTimeout(t)
  }, [item, accent])

  const passed = best != null && best.ok
  const finished = passed || tries >= MAX_TRIES

  return (
    <div className="card question window pink">
      <div className="q-head">
        <span className="tag">듣고 따라 말하기</span>
        <span className="muted">
          {accent === 'UK' ? '🇬🇧 영국 발음' : '🇺🇸 미국 발음'}
          {index != null && total != null && ` · ${index + 1} / ${total}`}
        </span>
      </div>
      <p className="muted small">
        문장을 듣고 똑같이 따라 말하세요. 단어 {Math.round(REPEAT_PASS * 100)}% 이상 알아들으면 통과, 기회는 {MAX_TRIES}번이에요.
      </p>
      <div className="listen-controls">
        <button className="btn ghost" onClick={() => speak(item.text, 0.9, accent)} disabled={recording}>
          🔊 다시 듣기
        </button>
        <button className="btn ghost" onClick={() => speak(item.text, 0.6, accent)} disabled={recording}>
          🐢 천천히
        </button>
        <button className="btn ghost" onClick={() => setShowText(!showText)}>
          {showText ? '문장 숨기기' : '문장 보기'}
        </button>
      </div>
      {(showText || finished) && (
        <div className="hint-box">
          {item.text}
          <div className="muted small">{item.ko}</div>
        </div>
      )}

      {stt ? (
        <>
          {!finished && !sc.checking && (
            <div className="mic-row">
              {recording ? (
                <button className="mic-btn on" onClick={sc.stop}>
                  <span className="mic-dot" /> 다 말했어요
                </button>
              ) : (
                <button className="mic-btn" onClick={sc.start} disabled={sc.preparing}>
                  🎤 {sc.preparing ? '마이크 준비 중…' : tries === 0 ? '말하기' : '다시 말하기'}
                </button>
              )}
              <span className="muted small">남은 기회 {MAX_TRIES - tries}번</span>
            </div>
          )}
          {recording && <div className="live-text">{sc.live || '듣는 중… 다 말하면 버튼을 누르세요'}</div>}
          {sc.progress && <CheckingNote progress={sc.progress} onSkip={sc.skip} />}
          {sc.err && <div className="bad-text small">{sc.err}</div>}
          {sc.last && !recording && !sc.checking && <AttemptView a={sc.last} pass={REPEAT_PASS} />}
          {finished && !sc.checking && (
            <>
              <button className="btn" onClick={() => onDone(passed, best!.said, best!.r)}>
                다음 →
              </button>
              <ProblemCheck target={() => listenTarget(item)} user={best!.said} correct={passed} />
            </>
          )}
        </>
      ) : (
        <div className="feedback">
          <div className="small">
            이 브라우저는 음성 인식을 지원하지 않아서 직접 확인해요. 문장을 보고 소리 내어 따라 말한 뒤 골라 주세요. (크롬·엣지에서는
            자동 채점돼요)
          </div>
          {!showText && (
            <button className="btn ghost" onClick={() => setShowText(true)}>
              문장 보기
            </button>
          )}
          <div className="row">
            <button className="btn" onClick={() => onDone(true, '', null)}>
              잘 따라 했어요
            </button>
            <button className="btn ghost" onClick={() => onDone(false, '', null)}>
              어려웠어요
            </button>
          </div>
          {showText && <ProblemCheck target={() => listenTarget(item)} correct />}
        </div>
      )}
    </div>
  )
}
