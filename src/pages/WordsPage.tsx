import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Word, type WordStatus } from '../db/db'
import { go } from '../App'
import { generateExamples, suggestMeaning } from '../ai/tasks'
import { speak } from '../lib/speech'
import { useSettings } from '../lib/settings'

const STATUS_LABEL: Record<WordStatus, string> = {
  new: '안 배움',
  learning: '학습 중',
  known: '아는 단어',
}

/** 단어 여러 개 삭제 (오답 노트 기록도 함께) */
async function deleteWords(ids: number[]) {
  await db.transaction('rw', db.words, db.mistakes, async () => {
    await db.words.bulkDelete(ids)
    for (const id of ids) await db.mistakes.where('[kind+refId]').equals(['word', id]).delete()
  })
}

export function WordsPage() {
  const settings = useSettings()
  const myStage = settings?.stage ?? 1
  // 아직 올라가지 않은 단계의 단어는 단어장에 보이지 않게
  const words = useLiveQuery(
    () => db.words.orderBy('createdAt').filter((w) => w.stage <= myStage).toArray(),
    [myStage],
  )
  const mistakes = useLiveQuery(() => db.mistakes.where('kind').equals('word').toArray())
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<WordStatus | 'all'>('all')
  const [topic, setTopic] = useState('all')
  const [open, setOpen] = useState<number | null>(null)
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [flash, setFlash] = useState<string | null>(null)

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
      (!q || w.word.toLowerCase().includes(q.toLowerCase()) || w.meaning.includes(q)),
  )
  const cnt = (s: WordStatus) => words.filter((w) => w.status === s).length
  // 지워진 단어는 선택에서 뺀다
  const sel = [...selected].filter((id) => words.some((w) => w.id === id))
  const allVisibleSelected = list.length > 0 && list.every((w) => selected.has(w.id!))

  function toggle(id: number) {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelected(next)
  }
  function toggleAllVisible() {
    const next = new Set(selected)
    if (allVisibleSelected) list.forEach((w) => next.delete(w.id!))
    else list.forEach((w) => next.add(w.id!))
    setSelected(next)
  }
  function say(m: string) {
    setFlash(m)
    setTimeout(() => setFlash(null), 3000)
  }

  async function removeSelected() {
    if (!confirm(`선택한 단어 ${sel.length}개를 삭제할까요?\n오답 노트 기록도 같이 지워져요.`)) return
    await deleteWords(sel)
    setSelected(new Set())
    say(`${sel.length}개를 삭제했어요.`)
  }
  async function markKnown() {
    await db.words.bulkUpdate(sel.map((id) => ({ key: id, changes: { status: 'known' as const } })))
    say(`${sel.length}개를 아는 단어로 표시했어요.`)
  }
  async function relearn() {
    // 다시 새 단어로: 내일부터 새 단어 학습에 먼저 나오게
    await db.words.bulkUpdate(
      sel.map((id) => ({
        key: id,
        changes: { status: 'new' as const, introducedAt: undefined, createdAt: 0 },
      })),
    )
    say(`${sel.length}개를 다시 배울 단어로 돌렸어요. 새 단어 학습에서 먼저 나와요.`)
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>단어장</h1>
          <p className="muted">
            전체 {words.length} · 학습 중 {cnt('learning')} · 아는 단어 {cnt('known')} · 안 배움{' '}
            {cnt('new')}
          </p>
        </div>
      </header>

      <AddWord hasKey={!!settings?.geminiKey} />

      <div className="filters">
        <input placeholder="🔍 검색 (영어 또는 뜻)" value={q} onChange={(e) => setQ(e.target.value)} />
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

      {sel.length > 0 && (
        <div className="select-bar">
          <b>{sel.length}개 선택</b>
          <button className="btn small" onClick={() => go('test', { set: 'selected', ids: sel.join(',') })}>
            📝 이 단어로 테스트
          </button>
          <button className="btn small green" onClick={markKnown}>
            ✓ 아는 단어로
          </button>
          <button className="btn small pink" onClick={relearn}>
            ↺ 다시 배우기
          </button>
          <button className="btn small danger" onClick={removeSelected}>
            🗑 삭제
          </button>
          <span className="spacer" />
          <button className="btn small ghost" onClick={() => setSelected(new Set())}>
            선택 해제
          </button>
        </div>
      )}
      {flash && <div className="notice">{flash}</div>}

      <div className="card">
        <table className="table words">
          <thead>
            <tr>
              <th className="check-cell">
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={toggleAllVisible}
                  title="보이는 단어 전체 선택"
                />
              </th>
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
                  checked={selected.has(w.id!)}
                  onCheck={() => toggle(w.id!)}
                  onToggle={() => setOpen(open === w.id ? null : w.id!)}
                  rate={tot ? `${Math.round((w.correct / tot) * 100)}% (${tot})` : '-'}
                  mistakeNote={
                    m ? `오답 노트: ${m.wrongCount}번 틀림${m.graduated ? ' · 졸업' : ''}` : undefined
                  }
                  hasKey={!!settings?.geminiKey}
                  onDeleted={() => say(`"${w.word}"를 삭제했어요.`)}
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
  checked,
  onCheck,
  onToggle,
  rate,
  mistakeNote,
  hasKey,
  onDeleted,
}: {
  w: Word
  open: boolean
  checked: boolean
  onCheck: () => void
  onToggle: () => void
  rate: string
  mistakeNote?: string
  hasKey: boolean
  onDeleted: () => void
}) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [edit, setEdit] = useState<null | { meaning: string; synonyms: string }>(null)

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
      <tr className={`clickable ${checked ? 'selected' : ''}`} onClick={onToggle}>
        <td className="check-cell" onClick={(e) => e.stopPropagation()}>
          <input type="checkbox" checked={checked} onChange={onCheck} />
        </td>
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
          <td colSpan={6}>
            {edit ? (
              <div className="row" style={{ marginTop: 0 }}>
                <input
                  value={edit.meaning}
                  onChange={(e) => setEdit({ ...edit, meaning: e.target.value })}
                  placeholder="뜻"
                />
                <input
                  value={edit.synonyms}
                  onChange={(e) => setEdit({ ...edit, synonyms: e.target.value })}
                  placeholder="동의어 (쉼표로 구분)"
                />
                <button
                  className="btn small"
                  onClick={async () => {
                    if (w.id != null && edit.meaning.trim())
                      await db.words.update(w.id, {
                        meaning: edit.meaning.trim(),
                        synonyms: edit.synonyms.trim() || undefined,
                      })
                    setEdit(null)
                  }}
                >
                  저장
                </button>
                <button className="btn small ghost" onClick={() => setEdit(null)}>
                  취소
                </button>
              </div>
            ) : (
              <>
                {w.synonyms && (
                  <div className="small" style={{ marginBottom: 8 }}>
                    <b>동의어</b> {w.synonyms}
                  </div>
                )}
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
                  <div className="muted small">예문이 아직 없어요.</div>
                )}
              </>
            )}
            {mistakeNote && <div className="bad-text small">{mistakeNote}</div>}
            {err && <div className="bad-text small">{err}</div>}
            {!edit && (
              <div className="row">
                <button className="btn small ghost" onClick={() => speak(w.word, 0.9, 'UK')}>
                  🔊 영국 발음
                </button>
                <button
                  className="btn small ghost"
                  onClick={() => setEdit({ meaning: w.meaning, synonyms: w.synonyms ?? '' })}
                >
                  ✏️ 뜻·동의어 고치기
                </button>
                {hasKey && (
                  <button className="btn small ghost" onClick={makeEx} disabled={busy}>
                    {busy ? '만드는 중…' : w.example ? 'AI 예문 다시 만들기' : 'AI 예문 만들기'}
                  </button>
                )}
                <button
                  className="btn small danger"
                  onClick={async () => {
                    if (w.id == null) return
                    if (!confirm(`"${w.word}"를 삭제할까요?`)) return
                    await deleteWords([w.id])
                    onDeleted()
                  }}
                >
                  🗑 삭제
                </button>
              </div>
            )}
          </td>
        </tr>
      )}
    </>
  )
}

/** "단어 - 뜻" 한 줄씩 여러 개 붙여넣기 지원 */
function parseBulk(text: string): { word: string; meaning: string }[] {
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const m = l.match(/^(.+?)\s*(?:\t|\s-\s|:|=|\|)\s*(.+)$/)
      return m ? { word: m[1].trim(), meaning: m[2].trim() } : { word: l, meaning: '' }
    })
}

function AddWord({ hasKey }: { hasKey: boolean }) {
  const [mode, setMode] = useState<'one' | 'bulk'>('one')
  const [word, setWord] = useState('')
  const [meaning, setMeaning] = useState('')
  const [pos, setPos] = useState('')
  const [synonyms, setSynonyms] = useState('')
  const [bulk, setBulk] = useState('')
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

  async function addOne(wd: string, mn: string, ps?: string, syn?: string): Promise<boolean> {
    const exists = await db.words.where('word').equalsIgnoreCase(wd).first()
    if (exists) return false
    await db.words.add({
      word: wd,
      meaning: mn,
      pos: ps || undefined,
      synonyms: syn || undefined,
      topic: '직접 추가',
      stage: 1,
      source: 'custom',
      status: 'new',
      correct: 0,
      wrong: 0,
      createdAt: 0, // 직접 추가한 단어는 새 단어 학습에서 가장 먼저 나온다
    })
    return true
  }

  async function submitOne(e: React.FormEvent) {
    e.preventDefault()
    const wd = word.trim()
    if (!wd || !meaning.trim()) {
      setMsg('단어와 뜻을 모두 넣어 주세요.')
      return
    }
    if (!(await addOne(wd, meaning.trim(), pos, synonyms.trim()))) {
      setMsg(`"${wd}"는 이미 단어장에 있어요.`)
      return
    }
    setMsg(`"${wd}"를 추가했어요. 다음 새 단어 학습 때 먼저 나와요.`)
    setWord('')
    setMeaning('')
    setPos('')
    setSynonyms('')
  }

  async function submitBulk(e: React.FormEvent) {
    e.preventDefault()
    const rows = parseBulk(bulk)
    const noMeaning = rows.filter((r) => !r.meaning)
    if (noMeaning.length) {
      setMsg(`뜻이 없는 줄이 있어요: ${noMeaning.map((r) => r.word).join(', ')}. "단어 - 뜻" 형식으로 써 주세요.`)
      return
    }
    let added = 0
    const dup: string[] = []
    for (const r of rows) {
      if (await addOne(r.word, r.meaning)) added++
      else dup.push(r.word)
    }
    setMsg(`${added}개 추가했어요.${dup.length ? ` 이미 있는 단어는 건너뛰었어요: ${dup.join(', ')}` : ''}`)
    setBulk('')
  }

  return (
    <div className="card add-word window orange">
      <div className="page-head" style={{ marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>＋ 단어 추가</h2>
        <div className="seg">
          <button className={mode === 'one' ? 'on' : ''} onClick={() => setMode('one')}>
            하나씩
          </button>
          <button className={mode === 'bulk' ? 'on' : ''} onClick={() => setMode('bulk')}>
            여러 개 한 번에
          </button>
        </div>
      </div>
      {mode === 'one' ? (
        <form onSubmit={submitOne}>
          <div className="row" style={{ marginTop: 0 }}>
            <input placeholder="영어 단어" value={word} onChange={(e) => setWord(e.target.value)} />
            <input placeholder="한국어 뜻" value={meaning} onChange={(e) => setMeaning(e.target.value)} />
            <input
              placeholder="동의어 (선택, 쉼표로)"
              value={synonyms}
              onChange={(e) => setSynonyms(e.target.value)}
            />
          </div>
          <div className="row">
            {hasKey && (
              <button type="button" className="btn ghost" onClick={fill} disabled={busy || !word.trim()}>
                {busy ? '찾는 중…' : '🤖 AI로 뜻 채우기'}
              </button>
            )}
            <button className="btn" type="submit">
              추가
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={submitBulk}>
          <textarea
            rows={5}
            value={bulk}
            onChange={(e) => setBulk(e.target.value)}
            placeholder={'한 줄에 하나씩 "단어 - 뜻" 형식으로 붙여넣으세요.\nexamine - 조사하다\ndeplete - 고갈시키다'}
          />
          <div className="row">
            <button className="btn" type="submit" disabled={!bulk.trim()}>
              {parseBulk(bulk).length ? `${parseBulk(bulk).length}개 추가` : '추가'}
            </button>
          </div>
        </form>
      )}
      {msg && <div className="muted small" style={{ marginTop: 10 }}>{msg}</div>}
    </div>
  )
}
