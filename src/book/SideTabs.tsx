import { useEffect, useState } from 'react'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { askPage, pickWords, type PageWord } from '../ai/bookTasks'
import { suggestMeaning } from '../ai/tasks'
import { db } from '../db/db'
import { useSettings } from '../lib/settings'
import { speak } from '../lib/speech'
import { patchPage } from './bookDb'
import { pageImages } from './pdf'

/** 단어장에 담기. 이미 있으면 false */
async function addWord(w: PageWord): Promise<boolean> {
  const word = w.word.trim()
  if (await db.words.where('word').equalsIgnoreCase(word).first()) return false
  await db.words.add({
    word, meaning: w.meaning.trim(), pos: w.pos || undefined, topic: '내 책', stage: 1, source: 'custom', status: 'new', correct: 0, wrong: 0, createdAt: 0,
  })
  return true
}

/** 단어 칸: 모르는 단어를 적어 담거나, AI가 이 쪽에서 골라 준다 */
export function WordTab({ doc, page }: { doc: PDFDocumentProxy; page: number }) {
  const geminiKey = useSettings()?.geminiKey
  const [word, setWord] = useState('')
  const [meaning, setMeaning] = useState('')
  const [pos, setPos] = useState('')
  const [picked, setPicked] = useState<{ page: number; words: PageWord[] } | null>(null)
  const [state, setState] = useState<Record<string, 'added' | 'have'>>({})
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  async function run(f: () => Promise<void>) {
    setBusy(true)
    setMsg(null)
    try {
      await f()
    } catch (e) {
      setMsg((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const find = () =>
    run(async () => {
      const r = await suggestMeaning(word.trim())
      setMeaning(r.meaning)
      setPos(r.pos)
    })
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!word.trim()) return
    if (!meaning.trim()) {
      if (geminiKey && !busy) await find()
      else setMsg('뜻도 적어 주세요.')
      return
    }
    const ok = await addWord({ word, meaning, pos })
    setMsg(ok ? `"${word.trim()}"를 단어장에 담았어요. 다음 새 단어 학습 때 먼저 나와요.` : `"${word.trim()}"는 이미 단어장에 있어요.`)
    setWord('')
    setMeaning('')
    setPos('')
  }
  async function put(w: PageWord) {
    const ok = await addWord(w)
    setState((s) => ({ ...s, [w.word]: ok ? 'added' : 'have' }))
  }

  return (
    <div className="bk-tab">
      <form className="bk-word-form" onSubmit={submit}>
        <input value={word} onChange={(e) => setWord(e.target.value)} placeholder="모르는 단어" autoCapitalize="off" spellCheck={false} />
        <input value={meaning} onChange={(e) => setMeaning(e.target.value)} placeholder={geminiKey ? '뜻 (비우면 AI가 찾아요)' : '뜻'} />
        <button className="btn" disabled={busy || !word.trim()}>
          {meaning.trim() || !geminiKey ? '단어장에 담기' : busy ? '찾는 중…' : '뜻 찾기'}
        </button>
      </form>
      {msg && <p className="small">{msg}</p>}
      <button
        className="btn ghost"
        disabled={busy || !geminiKey}
        onClick={() => run(async () => setPicked({ page, words: await pickWords(await pageImages(doc, [page])) }))}
      >
        이 쪽에서 외울 단어 골라 줘
      </button>
      {!geminiKey && <p className="muted small">AI 기능은 설정에 Gemini 키를 넣으면 쓸 수 있어요.</p>}
      {picked && (
        <div className="bk-words">
          <div className="muted small">{picked.page}쪽에서 고른 단어</div>
          {picked.words.map((w) => (
            <div key={w.word} className="bk-word">
              <button className="icon-btn" onClick={() => speak(w.word)} title="듣기">🔊</button>
              <div>
                <b>{w.word}</b> <span className="muted small">{w.pos}</span>
                <div className="small">{w.meaning}</div>
              </div>
              <button className="btn small-btn" disabled={!!state[w.word]} onClick={() => put(w)}>
                {state[w.word] === 'added' ? '담았어요' : state[w.word] === 'have' ? '이미 있어요' : '담기'}
              </button>
            </div>
          ))}
          {picked.words.some((w) => !state[w.word]) && (
            <button
              className="btn"
              onClick={async () => {
                for (const w of picked.words) if (!state[w.word]) await put(w)
              }}
            >
              모두 담기
            </button>
          )}
        </div>
      )}
    </div>
  )
}

const QUICK = ['이 쪽 내용을 쉽게 정리해 줘', '이 쪽 영어 지문을 한 문장씩 해석해 줘', '이 쪽에서 헷갈리기 쉬운 문법을 설명해 줘']

/** AI에게 묻기: 지금 보는 쪽만 보낸다 */
export function AskTab({ doc, page, note }: { doc: PDFDocumentProxy; page: number; note: string }) {
  const geminiKey = useSettings()?.geminiKey
  const [q, setQ] = useState('')
  const [log, setLog] = useState<{ page: number; q: string; a: string }[]>([])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [kept, setKept] = useState<Set<string>>(new Set())

  async function ask(text: string) {
    if (!text.trim() || busy) return
    setBusy(true)
    setErr(null)
    try {
      const a = await askPage(await pageImages(doc, [page]), text.trim())
      setLog((l) => [{ page, q: text.trim(), a }, ...l])
      setQ('')
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="bk-tab">
      <div className="bk-mini-row">
        {QUICK.map((x) => (
          <button key={x} className="btn ghost small-btn" disabled={busy || !geminiKey} onClick={() => ask(x)}>
            {x}
          </button>
        ))}
      </div>
      <form
        className="bk-word-form"
        onSubmit={(e) => {
          e.preventDefault()
          void ask(q)
        }}
      >
        <textarea rows={2} value={q} onChange={(e) => setQ(e.target.value)} placeholder="예: 3번은 왜 B가 아니야?" />
        <button className="btn" disabled={busy || !geminiKey || !q.trim()}>
          {busy ? '답을 기다리는 중…' : '물어보기'}
        </button>
      </form>
      <p className="muted small">
        {geminiKey ? '누르면 지금 보는 쪽 그림만 내 Gemini 키로 보내요.' : '설정에 Gemini 키를 넣으면 쓸 수 있어요.'}
      </p>
      {err && <p className="bad-text small">{err}</p>}
      {log.map((x, i) => {
        const id = `${x.page}:${x.q}:${log.length - i}`
        return (
          <div key={id} className="bk-note-box">
            <div className="muted small">
              {x.page}쪽 · {x.q}
            </div>
            <div className="bk-answer">{x.a}</div>
            {x.page === page && (
              <button
                className="link small"
                disabled={kept.has(id)}
                onClick={async () => {
                  await patchPage(page, { note: [note, x.a].filter(Boolean).join('\n\n') })
                  setKept(new Set(kept).add(id))
                }}
              >
                {kept.has(id) ? '메모에 남겼어요' : '이 쪽 메모에 남기기'}
              </button>
            )}
          </div>
        )
      })}
    </div>
  )
}

export function NoteTab({ page, note, notes, goPage }: { page: number; note: string; notes: { page: number; note?: string; marked?: 0 | 1 }[]; goPage: (p: number) => void }) {
  const [text, setText] = useState(note)
  useEffect(() => setText(note), [page, note])
  return (
    <div className="bk-tab">
      <textarea
        rows={7}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => text !== note && patchPage(page, { note: text })}
        placeholder="이 쪽에 남길 메모 (저절로 저장돼요)"
      />
      <h3>책갈피와 메모</h3>
      {notes.length === 0 && <p className="muted small">아직 없어요. 책 위의 ☆를 누르면 책갈피가 생겨요.</p>}
      <div className="bk-notes">
        {notes.map((n) => (
          <button key={n.page} className={n.page === page ? 'on' : ''} onClick={() => goPage(n.page)}>
            <b>
              {n.marked ? '★ ' : ''}
              {n.page}쪽
            </b>
            <span className="small">{n.note?.trim().slice(0, 60)}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
