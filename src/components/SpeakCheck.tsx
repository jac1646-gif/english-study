import { useEffect, useRef, useState } from 'react'
import { checkPronunciation, type PronFeedback } from '../ai/tasks'
import { gradeDictation, type DictationResult } from '../lib/dictation'
import { startRecording, toWavBase64, warmMic } from '../lib/recorder'
import { getSettings } from '../lib/settings'
import { speak } from '../lib/speech'
import { listen } from '../lib/stt'

/** 한 번 말한 결과 */
export interface Attempt {
  said: string
  r: DictationResult
  /** 최종 통과 여부 (음성 인식 또는 AI 판단) */
  ok: boolean
  /** 음성 인식은 못 알아들었지만 AI가 들어 보니 맞게 말한 경우 */
  byAi?: boolean
  /** 내 목소리 녹음 */
  audio?: string
  fb?: PronFeedback
  fbErr?: string
}

/**
 * 말하기 한 번: 음성 인식 + 녹음.
 * 음성 인식 기준(pass)에 못 미치면 녹음을 AI에게 들려줘서 다시 판단하고 발음을 교정받는다.
 */
export function useSpeakCheck(expected: string, pass: number, onFinal: (a: Attempt) => void) {
  const [recording, setRecording] = useState(false)
  const [checking, setChecking] = useState<null | { stage: 'prep' | 'ai'; at: number }>(null)
  const pending = useRef<{ a: Attempt; token: number } | null>(null)
  const token = useRef(0)
  const [live, setLive] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [last, setLast] = useState<Attempt | null>(null)
  const rec = useRef<{ stop: () => void } | null>(null)
  const final = useRef(onFinal)
  final.current = onFinal
  const alive = useRef(true)
  const [preparing, setPreparing] = useState(false)
  useEffect(() => {
    alive.current = true
    const release = warmMic()
    return () => {
      alive.current = false
      rec.current?.stop()
      release()
    }
  }, [])

  async function start() {
    if (preparing || recording) return
    setErr(null)
    setLive('')
    if ('speechSynthesis' in window) speechSynthesis.cancel()
    // 녹음이 실제로 시작된 뒤에 '말하세요' 상태로 바꾼다 (앞부분이 빠지지 않게)
    setPreparing(true)
    const audio = startRecording()
    await audio.ready
    if (!alive.current) {
      void audio.stop()
      return
    }
    setPreparing(false)
    setRecording(true)
    rec.current = listen({
      untilStop: true,
      expected,
      onText: (f, i) => setLive((f + ' ' + i).trim()),
      onError: setErr,
      onEnd: async (said) => {
        rec.current = null
        const clip = await audio.stop()
        if (!alive.current) return
        setRecording(false)
        const hasKey = !!(await getSettings()).geminiKey
        if (!alive.current) return
        if (!said.trim() && (!clip || !hasKey)) return
        const r = gradeDictation(expected, said)
        const a: Attempt = { said, r, ok: r.accuracy >= pass, audio: clip?.url }
        setLast(a)
        if (a.ok || !clip || !hasKey) {
          final.current(a)
          return
        }
        const my = ++token.current
        pending.current = { a, token: my }
        const at = Date.now()
        setChecking({ stage: 'prep', at })
        try {
          const wav = await toWavBase64(clip.blob)
          if (token.current !== my) return
          setChecking({ stage: 'ai', at })
          const fb = await checkPronunciation(expected, wav, said)
          a.fb = fb
          if (fb.ok) {
            a.ok = true
            a.byAi = true
          }
        } catch (e) {
          a.fbErr = e instanceof Error ? e.message : String(e)
        }
        // 기다리지 않고 넘어갔으면 결과를 버린다
        if (!alive.current || token.current !== my) return
        pending.current = null
        setChecking(null)
        setLast({ ...a })
        final.current(a)
      },
    })
  }

  /** AI 확인을 기다리지 않고 음성 인식 결과로 넘어가기 */
  function skip() {
    const p = pending.current
    if (!p) return
    token.current++
    pending.current = null
    setChecking(null)
    setLast({ ...p.a })
    final.current(p.a)
  }

  return { preparing, recording, checking: checking != null, progress: checking, skip, live, err, last, start, stop: () => rec.current?.stop() }
}

/** 내가 말한 결과: 인식된 단어, 내 목소리, AI 발음 교정 */
export function AttemptView({ a, pass, showDiff = true }: { a: Attempt; pass: number; showDiff?: boolean }) {
  return (
    <div className={`feedback ${a.ok ? 'ok' : 'no'}`}>
      <div className="dict-score">
        {a.ok ? (a.byAi ? 'AI가 들어 보니 잘 말했어요! 🎉' : '통과! 🎉') : '조금만 더!'}
        <span className="muted"> · 음성 인식이 알아들은 단어 {Math.round(a.r.accuracy * 100)}%</span>
      </div>
      {showDiff && (
        <div className="dict-tokens">
          {a.r.tokens.map((t, i) => (
            <span key={i} className={t.status === 'ok' ? 'tok-ok' : 'tok-miss'}>
              {t.word}
            </span>
          ))}
        </div>
      )}
      <div className="small">
        음성 인식: <i>{a.said || '(못 알아들음)'}</i>
        {a.audio && (
          <button className="btn ghost small-btn my-voice" onClick={() => new Audio(a.audio).play()}>
            ▶ 내 목소리 듣기
          </button>
        )}
      </div>
      {a.byAi && <div className="muted small">음성 인식은 놓쳤지만 AI가 녹음을 직접 들어 보니 제대로 말했어요.</div>}
      {!a.ok && !a.fb && !a.fbErr && pass < 1 && (
        <div className="muted small">
          <span className="tok-miss inline">빨간 단어</span>는 알아듣지 못한 단어예요. 설정에 Gemini 키를 넣으면 AI가 왜 그렇게
          들렸는지 발음을 교정해 줘요.
        </div>
      )}
      {a.fbErr && <div className="muted small">AI 발음 교정을 못 받았어요: {a.fbErr}</div>}
      {a.fb && <PronBox fb={a.fb} />}
    </div>
  )
}

function PronBox({ fb }: { fb: PronFeedback }) {
  return (
    <div className="pron-box">
      <div className="small">
        🤖 AI가 들은 문장: <b>{fb.heard || '(잘 안 들려요)'}</b>
      </div>
      {fb.words.map((w, i) => (
        <div key={i} className="pron-word">
          <div className="pron-head">
            <b>{w.word}</b>
            <button className="icon-btn" onClick={() => speak(w.word, 0.6)} title="천천히 듣기">
              🔊
            </button>
          </div>
          {w.issue && <div className="small">❌ {w.issue}</div>}
          {w.how && <div className="small">✅ {w.how}</div>}
        </div>
      ))}
      {fb.tip && <div className="small muted">💡 {fb.tip}</div>}
    </div>
  )
}

/** AI 확인 진행 표시: 단계, 걸린 시간, 예상 진행 막대 */
export function CheckingNote({ progress, onSkip }: { progress: { stage: 'prep' | 'ai'; at: number } | null; onSkip: () => void }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(t)
  }, [])
  if (!progress) return null
  const sec = (now - progress.at) / 1000
  // 보통 5초 안팎: 처음엔 빠르게 차고, 오래 걸리면 95%에서 천천히 멈춘다
  const pct = Math.min(95, Math.round(100 * (1 - Math.exp(-sec / 4))))
  return (
    <div className="ai-progress">
      <div className="ai-progress-head">
        <span className="ai-spinner" />
        <b>{progress.stage === 'prep' ? '녹음을 정리하는 중…' : '🤖 AI가 내 녹음을 듣고 발음을 확인하는 중…'}</b>
        <span className="muted small">{sec.toFixed(1)}초</span>
      </div>
      <div className="ai-steps small">
        <span className="on">① 녹음 정리</span>
        <span className={progress.stage === 'ai' ? 'on' : ''}>② AI 듣기·채점</span>
        <span>③ 결과</span>
      </div>
      <div className="bar thin">
        <div style={{ width: `${pct}%` }} />
      </div>
      <div className="row">
        <span className="muted small">음성 인식이 잘 못 알아들어서 AI가 다시 들어 보고 있어요.</span>
        <button className="btn ghost small-btn" onClick={onSkip}>
          기다리지 않고 넘어가기
        </button>
      </div>
    </div>
  )
}
