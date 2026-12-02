import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Word, type WordStatus } from '../db/db'
import { generateExamples, suggestMeaning } from '../ai/tasks'
import { speak } from '../lib/speech'
import { useSettings } from '../lib/settings'

const STATUS_LABEL: Record<WordStatus, string> = {
  new: '안 배움',
  learning: '학습 중',
  known: '아는 단어',
}

export function WordsPage() {
  const words = useLiveQuery(() => db.words.orderBy('createdAt').toArray())
  const mistakes = useLiveQuery(() => db.mistakes.where('kind').equals('word').toArray())
  const settings = useSettings()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<WordStatus | 'all'>('all')
  const [topic, setTopic] = useState('all')
  const [open, setOpen] = useState<number | null>(null)

  const topics = useMemo(
    () => [...new Set((words ?? []).map((w) => w.topic ?? '직접 추가'))],
    [words],
  )

  if (!words || !mistakes) return null

  const mistakeMap = new Map(mistakes.map((m) => [m.refId, m]))
  const list = words.filter(
    (w) =>
      (status === 'all' || w.status === status) &&
      (topic === 'all' || (w.topic ?? '직접 추가') === topic) &&
      (!q ||
        w.word.toLowerCase().includes(q.toLowerCase()) ||
        w.meaning.includes(q)),
  )
  const cnt = (s: WordStatus) => words.filter((w) => w.status === s).length

  return (
    <div className="page">
      <header className="page-head">
        <h1>단어장</h1>
        <span className="muted">
          전체 {words.length} · 학습 중 {cnt('learning')} · 아는 단어 {cnt('known')}
        </span>
      </header>

      <AddWord hasKey={!!settings?.geminiKey} />

      <div className="filters">
        <input
          placeholder="검색 (영어 또는 뜻)"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select value={status} onChange={(e) => setStatus(e.target.value as WordStatus | 'all')}>
          <option value="all">모든 상태</option>
          {(Object.keys(STATUS_LABEL) as WordStatus[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
        <select value={topic} onChange={(e) => setTopic(e.target.value)}>
          <option value="all">모든 주제</option>
          {topics.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>

      <div className="card">
        <table className="table words">
          <thead>
            <tr>
              <th>단어</th>
              <th>뜻</th>
              <th>상태</th>
              <th>정답률</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {list.map((w) => {
              const tot = w.correct + w.wrong
              const m = mistakeMap.get(w.id)
              return (
                <WordRow
                  key={w.id}
                  w={w}
                  open={open === w.id}
                  onToggle={() => setOpen(open === w.id ? null : w.id!)}
                  rate={tot ? `${Math.round((w.correct / tot) * 100)}% (${tot})` : '-'}
                  mistakeNote={
                    m
                      ? `오답 노트: ${m.wrongCount}번 틀림${m.graduated ? ' · 졸업' : ''}`
                      : undefined
                  }
                  hasKey={!!settings?.geminiKey}
                />
              )
            })}
          </tbody>
        </table>
        {list.length === 0 && <p className="muted">해당하는 단어가 없어요.</p>}
      </div>
    </div>
  )
}

function WordRow({
  w,
  open,
  onToggle,
  rate,
  mistakeNote,
  hasKey,
}: {
  w: Word
  open: boolean
  onToggle: () => void
  rate: string
  mistakeNote?: string
  hasKey: boolean
}) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  async function makeEx() {
    setBusy(true)
    setErr(null)
    try {
      await generateExamples([w])
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <tr className="clickable" onClick={onToggle}>
        <td>
          <b>{w.word}</b>{' '}
          <button
            className="link"
            onClick={(e) => {
              e.stopPropagation()
              speak(w.word)
            }}
          >
            🔊
          </button>
          {w.pos && <span className="muted small"> {w.pos}</span>}
        </td>
        <td>{w.meaning}</td>
        <td>
          <span className={`status ${w.status}`}>{STATUS_LABEL[w.status]}</span>
        </td>
        <td className="muted">{rate}</td>
        <td className="muted small">{open ? '▲' : '▼'}</td>
      </tr>
      {open && (
        <tr className="detail">
          <td colSpan={5}>
            {w.example ? (
              <div className="example">
                <div>
                  {w.example}{' '}
                  <button className="link" onClick={() => speak(w.example!, 0.85)}>
                    🔊
                  </button>
                </div>
                <div className="muted">{w.exampleKo}</div>
              </div>
            ) : (
              <div className="muted">예문이 아직 없어요.</div>
            )}
            {mistakeNote && <div className="bad-text small">{mistakeNote}</div>}
            {err && <div className="bad-text small">{err}</div>}
            <div className="row">
              {hasKey && (
                <button className="btn ghost small" onClick={makeEx} disabled={busy}>
                  {busy ? '만드는 중…' : w.example ? 'AI 예문 다시 만들기' : 'AI 예문 만들기'}
                </button>
              )}
              {w.source !== 'core' && (
                <button
                  className="btn ghost small danger"
                  onClick={async () => {
                    if (w.id != null) {
                      await db.words.delete(w.id)
                      await db.mistakes.where('[kind+refId]').equals(['word', w.id]).delete()
                    }
                  }}
                >
                  삭제
                </button>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

function AddWord({ hasKey }: { hasKey: boolean }) {
  const [word, setWord] = useState('')
  const [meaning, setMeaning] = useState('')
  const [pos, setPos] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function fill() {
    if (!word.trim()) return
    setBusy(true)
    setMsg(null)
    try {
      const r = await suggestMeaning(word.trim())
      setMeaning(r.meaning)
      setPos(r.pos)
    } catch (e) {
      setMsg((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  async function add(e: React.FormEvent) {
    e.preventDefault()
    const wd = word.trim()
    if (!wd || !meaning.trim()) {
      setMsg('단어와 뜻을 모두 넣어 주세요.')
      return
    }
    const exists = await db.words.where('word').equalsIgnoreCase(wd).first()
    if (exists) {
      setMsg(`"${wd}"는 이미 단어장에 있어요.`)
      return
    }
    await db.words.add({
      word: wd,
      meaning: meaning.trim(),
      pos: pos || undefined,
      topic: '직접 추가',
      stage: 1,
      source: 'custom',
      status: 'new',
      correct: 0,
      wrong: 0,
      createdAt: 0, // 직접 추가한 단어는 새 단어 학습에서 가장 먼저 나온다
    })
    setMsg(`"${wd}"를 추가했어요. 다음 새 단어 학습 때 먼저 나와요.`)
    setWord('')
    setMeaning('')
    setPos('')
  }

  return (
    <form className="card add-word" onSubmit={add}>
      <h2>단어 직접 추가</h2>
      <div className="row">
        <input placeholder="영어 단어" value={word} onChange={(e) => setWord(e.target.value)} />
        <input
          placeholder="한국어 뜻"
          value={meaning}
          onChange={(e) => setMeaning(e.target.value)}
        />
        {hasKey && (
          <button type="button" className="btn ghost" onClick={fill} disabled={busy || !word.trim()}>
            {busy ? '찾는 중…' : 'AI로 뜻 채우기'}
          </button>
        )}
        <button className="btn" type="submit">
          추가
        </button>
      </div>
      {msg && <div className="muted small">{msg}</div>}
    </form>
  )
}
