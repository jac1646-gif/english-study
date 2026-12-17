import { useEffect, useRef, useState } from 'react'
import type { ListenItem } from '../db/db'
import { gradeDictation, type DictationResult } from '../lib/dictation'
import { speak, type Accent } from '../lib/speech'
import { listen, sttSupported } from '../lib/stt'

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
  const [recording, setRecording] = useState(false)
  const [live, setLive] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [best, setBest] = useState<{ said: string; r: DictationResult } | null>(null)
  const [last, setLast] = useState<{ said: string; r: DictationResult } | null>(null)
  const [showText, setShowText] = useState(false)
  const rec = useRef<{ stop: () => void } | null>(null)

  useEffect(() => {
    const t = setTimeout(() => speak(item.text, 0.9, accent), 300)
    return () => {
      clearTimeout(t)
      rec.current?.stop()
    }
  }, [item, accent])

  function start() {
    setErr(null)
    setLive('')
    setRecording(true)
    if ('speechSynthesis' in window) speechSynthesis.cancel()
    rec.current = listen({
      untilStop: true,
      onText: (f, i) => setLive((f + ' ' + i).trim()),
      onError: setErr,
      onEnd: (said) => {
        setRecording(false)
        rec.current = null
        if (!said.trim()) return
        const r = gradeDictation(item.text, said)
        const cur = { said, r }
        setLast(cur)
        setTries((n) => n + 1)
        setBest((b) => (!b || r.accuracy > b.r.accuracy ? cur : b))
      },
    })
  }

  const passed = best != null && best.r.accuracy >= REPEAT_PASS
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
          {!finished && (
            <div className="mic-row">
              {recording ? (
                <button className="mic-btn on" onClick={() => rec.current?.stop()}>
                  <span className="mic-dot" /> 다 말했어요
                </button>
              ) : (
                <button className="mic-btn" onClick={start}>
                  🎤 {tries === 0 ? '말하기' : '다시 말하기'}
                </button>
              )}
              <span className="muted small">
                남은 기회 {MAX_TRIES - tries}번
              </span>
            </div>
          )}
          {recording && <div className="live-text">{live || '듣는 중… 말해 보세요'}</div>}
          {err && <div className="bad-text small">{err}</div>}
          {last && !recording && (
            <div className={`feedback ${last.r.accuracy >= REPEAT_PASS ? 'ok' : 'no'}`}>
              <div className="dict-score">
                {last.r.accuracy >= REPEAT_PASS ? '통과! 🎉' : '조금만 더!'}
                <span className="muted"> · 알아들은 단어 {Math.round(last.r.accuracy * 100)}%</span>
              </div>
              <div className="dict-tokens">
                {last.r.tokens.map((t, i) => (
                  <span key={i} className={t.status === 'ok' ? 'tok-ok' : 'tok-miss'}>
                    {t.word}
                  </span>
                ))}
              </div>
              <div className="small">
                내가 말한 것: <i>{last.said}</i>
              </div>
              {last.r.accuracy < 1 && (
                <div className="muted small">
                  <span className="tok-miss inline">빨간 단어</span>는 컴퓨터가 알아듣지 못한 단어예요. 그 단어를 또박또박 말해 보세요.
                </div>
              )}
              {finished && (
                <button className="btn" onClick={() => onDone(passed, best!.said, best!.r)}>
                  다음 →
                </button>
              )}
            </div>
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
        </div>
      )}
    </div>
  )
}
