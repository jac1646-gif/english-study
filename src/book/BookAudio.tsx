import { useEffect, useMemo, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { isBookAudio, trackNames, unitHint, type BookUnit } from '../data/bookIndex'
import { readScript } from '../ai/bookTasks'
import { getVolume, onVolumeChange, speakSeq } from '../lib/speech'
import { bookDb, patchPage, trackKey, type ScriptPart } from './bookDb'
import { pageImages, pageRange, savedPdf } from './pdf'

export interface TrackInfo {
  id: number
  name: string
  folder: string
}

/** 음성 목록 (소리 파일 자체는 틀 때만 읽는다) */
export function useTracks(): TrackInfo[] | undefined {
  return useLiveQuery(async () => {
    const out: TrackInfo[] = []
    await bookDb.tracks.each((t) => void out.push({ id: t.id!, name: t.name, folder: t.folder }))
    const collator = new Intl.Collator('ko', { numeric: true })
    return out.sort((a, b) => collator.compare(`${a.folder}/${a.name}`, `${b.folder}/${b.name}`))
  })
}

/** 이 쪽에 맞는 음성: 직접 연결한 것 + 책에 인쇄된 이름과 같은 것 */
export function tracksFor(page: number, known: boolean, tracks: TrackInfo[], linked: string[] = []): TrackInfo[] {
  const auto = known && isBookAudio(tracks.map((t) => t.name)) ? trackNames(page) : []
  const hit = (t: TrackInfo) => auto.some((n) => (n.endsWith('_') ? t.name.startsWith(n) : t.name.toLowerCase() === n.toLowerCase()))
  return tracks.filter((t) => linked.includes(trackKey(t)) || hit(t))
}

const RATES = [0.7, 0.85, 1, 1.15, 1.3]
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

/** 재생기: 속도, 5초 이동, 구간 반복 */
export function Player({ track, autoPlay }: { track: TrackInfo; autoPlay?: boolean }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [url, setUrl] = useState('')
  const [t, setT] = useState(0)
  const [len, setLen] = useState(0)
  const [on, setOn] = useState(false)
  const [rate, setRate] = useState(1)
  const [a, setA] = useState<number | null>(null)
  const [b, setB] = useState<number | null>(null)

  useEffect(() => {
    let u = ''
    let live = true
    setA(null)
    setB(null)
    setT(0)
    void bookDb.tracks.get(track.id).then((x) => {
      if (!x || !live) return
      u = URL.createObjectURL(x.blob)
      setUrl(u)
    })
    return () => {
      live = false
      if (u) URL.revokeObjectURL(u)
    }
  }, [track.id])

  useEffect(() => {
    const apply = () => {
      const v = getVolume()
      if (audio.current) audio.current.volume = v.muted ? 0 : v.volume
    }
    apply()
    return onVolumeChange(apply)
  }, [url])
  useEffect(() => {
    if (audio.current) audio.current.playbackRate = rate
  }, [rate, url])

  function tick() {
    const el = audio.current!
    if (a != null && b != null && el.currentTime >= b) el.currentTime = a
    setT(el.currentTime)
  }
  const jump = (d: number) => {
    const el = audio.current
    if (el) el.currentTime = Math.max(0, Math.min(len, el.currentTime + d))
  }
  function loopStep() {
    const now = audio.current?.currentTime ?? 0
    if (a == null) setA(now)
    else if (b == null) {
      if (now > a + 0.3) setB(now)
    } else {
      setA(null)
      setB(null)
    }
  }

  return (
    <div className="bk-player">
      <audio
        ref={audio}
        src={url || undefined}
        autoPlay={autoPlay}
        onTimeUpdate={tick}
        onLoadedMetadata={(e) => {
          setLen(e.currentTarget.duration)
          e.currentTarget.playbackRate = rate
        }}
        onPlay={() => setOn(true)}
        onPause={() => setOn(false)}
        onEnded={(e) => {
          if (a != null) {
            e.currentTarget.currentTime = a
            void e.currentTarget.play()
          }
        }}
      />
      <div className="bk-player-top">
        <button
          className="btn bk-play"
          onClick={() => (on ? audio.current?.pause() : void audio.current?.play())}
          aria-label={on ? '멈추기' : '듣기'}
        >
          {on ? '❚❚' : '▶'}
        </button>
        <b className="bk-track-name">{track.name}</b>
        <span className="muted small">
          {clock(t)} / {clock(len)}
        </span>
      </div>
      <input type="range" min={0} max={len || 1} step={0.1} value={t} onChange={(e) => audio.current && (audio.current.currentTime = +e.target.value)} aria-label="재생 위치" />
      <div className="bk-mini-row">
        <button className="btn ghost small-btn" onClick={() => jump(-5)}>−5초</button>
        <button className="btn ghost small-btn" onClick={() => jump(5)}>+5초</button>
        <button className={`btn small-btn ${a != null ? '' : 'ghost'}`} onClick={loopStep}>
          {a == null ? '구간 반복 시작' : b == null ? `${clock(a)}부터, 여기까지` : `${clock(a)}~${clock(b)} 반복 끄기`}
        </button>
        <select value={rate} onChange={(e) => setRate(+e.target.value)} aria-label="빠르기">
          {RATES.map((r) => (
            <option key={r} value={r}>
              {r}배
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

/** 음성 파일이 없을 때: 해설 쪽 대본을 AI가 읽어 와서 컴퓨터 목소리로 들려준다 */
export function ScriptPlayer({ unit, only }: { unit: BookUnit; only?: number }) {
  const saved = useLiveQuery(() => bookDb.scripts.get(unit.id).then((x) => x ?? null), [unit.id])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [now, setNow] = useState(-1)
  const [slow, setSlow] = useState(false)
  const run = useRef<{ cancel: () => void } | null>(null)
  useEffect(() => () => run.current?.cancel(), [unit.id])

  async function load() {
    setBusy(true)
    setErr(null)
    try {
      const doc = await savedPdf()
      if (!doc) throw new Error('책 PDF가 없어요.')
      const parts = await readScript(await pageImages(doc, pageRange(...unit.ans)), ...unit.q, unitHint(unit))
      if (!parts.length) throw new Error('해설 쪽에서 대본을 찾지 못했어요. 다시 눌러 주세요.')
      await bookDb.scripts.put({ key: unit.id, parts })
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  function play(p: ScriptPart, i: number) {
    run.current?.cancel()
    if (now === i) return setNow(-1)
    const r = speakSeq(p.lines, slow ? 0.75 : 0.95)
    run.current = r
    setNow(i)
    void r.done.then(() => run.current === r && setNow(-1))
  }
  const covers = (q: string) => {
    const [x, y] = (q.match(/\d+/g) ?? []).map(Number)
    return only == null || (only >= x && only <= (y ?? x))
  }

  if (saved === undefined) return null
  if (!saved)
    return (
      <div className="bk-note-box">
        <p className="small">이 문제에 맞는 음성 파일이 없어요. 책의 QR 코드로 듣거나, AI가 해설 쪽 대본을 읽어 와서 컴퓨터 목소리로 들려줄 수 있어요. 대본 글자는 보여 주지 않아요.</p>
        <button className="btn small-btn" onClick={load} disabled={busy}>
          {busy ? '대본 읽는 중…' : '🔊 대본으로 듣기 만들기'}
        </button>
        {err && <p className="bad-text small">{err}</p>}
      </div>
    )
  return (
    <div className="bk-note-box">
      <div className="bk-mini-row">
        <b className="small">컴퓨터 목소리로 듣기</b>
        <label className="small">
          <input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} /> 천천히
        </label>
      </div>
      <div className="bk-mini-row">
        {saved.parts.map((p, i) =>
          covers(p.q) ? (
            <button key={i} className={`btn small-btn ${now === i ? '' : 'ghost'}`} onClick={() => play(p, i)}>
              {now === i ? '■' : '▶'} {p.q}번
            </button>
          ) : null,
        )}
      </div>
      {only == null && (
        <button className="link small" onClick={() => bookDb.scripts.delete(unit.id)}>
          대본 다시 읽기
        </button>
      )}
    </div>
  )
}

/** 음성 칸: 이 쪽 음성 + 전체 목록 */
export function AudioTab({ page, known, unit, linked, onAdd, compact }: { page: number; known: boolean; unit: BookUnit | null; linked: string[]; onAdd: () => void; compact?: boolean }) {
  const tracks = useTracks()
  const [cur, setCur] = useState<TrackInfo | null>(null)
  const [picked, setPicked] = useState(false)
  const [find, setFind] = useState('')
  const here = useMemo(() => tracksFor(page, known, tracks ?? [], linked), [page, known, tracks, linked])

  // 쪽을 넘기면 그 쪽 음성을 준비해 둔다 (듣는 중인 다른 음성은 그대로)
  const firstId = here[0]?.id
  useEffect(() => {
    if (firstId == null || here.some((t) => t.id === cur?.id)) return
    setCur(here[0])
    setPicked(false)
  }, [page, firstId])

  if (!tracks) return null
  const mismatch = known && tracks.length > 0 && !isBookAudio(tracks.map((t) => t.name))
  const list = tracks.filter((t) => `${t.folder} ${t.name}`.toLowerCase().includes(find.trim().toLowerCase()))
  const folders = [...new Set(list.map((t) => t.folder))]
  const pick = (t: TrackInfo) => {
    setCur(t)
    setPicked(true)
  }
  const isLinked = cur != null && linked.includes(trackKey(cur))

  return (
    <div className="bk-tab">
      {cur && (!compact || here.length > 0) && <Player key={cur.id} track={cur} autoPlay={picked} />}
      {here.length > 0 && (
        <div className="bk-mini-row">
          <b className="small">이 쪽 음성</b>
          {here.map((t) => (
            <button key={t.id} className={`btn small-btn ${cur?.id === t.id ? '' : 'ghost'}`} onClick={() => pick(t)}>
              {t.name}
            </button>
          ))}
        </div>
      )}
      {!compact && cur && (isLinked || !here.some((t) => t.id === cur.id)) && (
        <button
          className="btn ghost small-btn"
          onClick={() => patchPage(page, { tracks: isLinked ? linked.filter((x) => x !== trackKey(cur)) : [...linked, trackKey(cur)] })}
        >
          {isLinked ? `${cur.name} 연결 풀기` : `📌 ${cur.name} 음성을 이 쪽에 연결`}
        </button>
      )}
      {unit?.audio && here.length === 0 && <ScriptPlayer key={unit.id} unit={unit} />}
      {/* 답안지 위에서는 이 쪽 음성만 보여 준다 */}
      {!compact && mismatch && (
        <p className="bk-warn small">
          넣은 음성은 이 책(BASIC)에 인쇄된 음성 이름과 달라요. 이름이 비슷해도 내용이 다른 책의 음성이라 쪽에 자동으로 맞추지 않았어요. 아래 목록에서 따로 들을 수 있어요.
        </p>
      )}
      {!compact && <div className="bk-mini-row">
        <input value={find} onChange={(e) => setFind(e.target.value)} placeholder="음성 이름 찾기" className="bk-find" />
        <button className="btn ghost small-btn" onClick={onAdd}>
          ＋ 음성 넣기
        </button>
      </div>}
      {!compact && tracks.length === 0 && <p className="muted small">아직 넣은 음성이 없어요. mp3나 음성 zip을 그대로 넣으면 돼요.</p>}
      {!compact && <div className="bk-tracks">
        {folders.map((f) => (
          <details key={f} open={find !== '' || folders.length === 1}>
            <summary>
              {f || '음성'} <span className="muted small">{list.filter((t) => t.folder === f).length}개</span>
            </summary>
            <div className="bk-mini-row">
              {list
                .filter((t) => t.folder === f)
                .map((t) => (
                  <button key={t.id} className={`btn small-btn ${cur?.id === t.id ? '' : 'ghost'}`} onClick={() => pick(t)}>
                    {t.name}
                  </button>
                ))}
            </div>
          </details>
        ))}
      </div>}
    </div>
  )
}
