import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type ListenItem, type Mistake, type MistakeKind, type SentenceItem } from '../db/db'
import { BuildSentenceCard } from '../components/BuildSentenceCard'
import { ProblemCheck } from '../components/ProblemCheck'
import { mistakeTarget } from '../lib/problemFix'
import { RecallCard } from '../components/RecallCard'
import { WritingGradeNote } from '../components/WritingGradeNote'
import { RepeatCard } from '../components/RepeatCard'
import { prefetchSteps } from '../lib/recallSteps'
import { DictationCard, ResponseCard } from '../components/ListeningCards'
import { BookReviewCard } from '../book/BookReviewCard'
import { go } from '../App'
import { QuizPanel, type QuizResult } from '../components/QuizPanel'
import { blanksOf, findQuiz, questionsOf, type QuizPart, type QuizSet } from '../lib/quiz'
import { QuestionCard } from '../components/QuestionCard'
import { formatKoDate, today } from '../lib/date'
import { countReview, logSession, markReviewDone, REVIEW_SET } from '../lib/log'
import { canAsk, makeQuestion, TEST_LABEL, type Question } from '../lib/questions'
import { gradeWriting, type WritingGrade } from '../lib/gradeWriting'
import { dueMistakes, GRADUATE_STREAK, MODEL_CATEGORY, recordMistake, recordSpokenFix, reviewResult } from '../lib/srs'
import { useStudyTimer } from '../lib/useStudyTimer'

const KIND_LABEL: Record<MistakeKind, string> = {
  word: '단어',
  dictation: '받아쓰기',
  response: '응답 고르기',
  sentence: '문장 만들기',
  repeat: '따라 말하기',
  conversation: '회화',
  writing: '작문',
  reading: '리딩',
  talk: '긴 듣기',
  book: '내 책',
}

type Item = { m: Mistake; q?: Question; li?: ListenItem; si?: SentenceItem; quiz?: { item: QuizSet; part: QuizPart } }

export function ReviewPage({ mode }: { mode: 'review' | 'notebook' }) {
  return mode === 'review' ? <ReviewSession /> : <Notebook />
}

function ReviewSession() {
  const [items, setItems] = useState<Item[] | null>(null)
  const [idx, setIdx] = useState(0)
  /** 지금 세트가 시작한 위치 (20문제씩 1세트) */
  const [setStart, setSetStart] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [graduated, setGraduated] = useState(0)
  const [startedAt, setStartedAt] = useState(Date.now())
  const [todayCount, setTodayCount] = useState(0)
  const setEnd = items ? Math.min(setStart + REVIEW_SET, items.length) : 0
  const setSize = setEnd - setStart
  const left = items ? items.length - idx : 0
  const done = items != null && idx >= setEnd
  const timer = useStudyTimer(items != null && items.length > 0 && !done)

  useEffect(() => {
    ;(async () => {
      const due = await dueMistakes()
      const pool = await db.words.toArray()
      const out: Item[] = []
      for (const m of due) {
        if (m.kind === 'word') {
          const w = pool.find((x) => x.id === m.refId)
          if (!w) continue
          const t = m.testType && canAsk(w, m.testType) ? m.testType : 'ko2en'
          out.push({ m, q: makeQuestion(w, t, pool) })
        } else if ((m.kind === 'dictation' || m.kind === 'response' || m.kind === 'repeat') && m.refId != null) {
          const li = await db.listening.get(m.refId)
          out.push(li ? { m, li } : { m })
        } else if (m.kind === 'sentence' && m.refId != null) {
          const si = await db.sentences.get(m.refId)
          out.push(si ? { m, si } : { m })
        } else if (m.quizKey && m.kind !== 'book') {
          out.push({ m, quiz: findQuiz(m.quizKey) ?? undefined })
        } else {
          out.push({ m })
        }
      }
      const list = spreadBlanks(out)
      setItems(list)
      setTodayCount((await db.days.get(today()))?.reviewCount ?? 0)
      prefetchFor(list.slice(0, REVIEW_SET))
    })()
  }, [])

  /** 스피킹 복습 카드의 한국어 해석을 세트 단위로 미리 만들어 둔다 */
  function prefetchFor(list: Item[]) {
    prefetchSteps(
      list.filter((x) => !x.q && (x.m.kind === 'repeat' || x.m.kind === 'conversation' || (x.m.kind === 'writing' && x.m.category === MODEL_CATEGORY))),
    )
  }

  async function finishSet(c: number, solved: number, noneLeft: boolean) {
    // 남은 오답이 20개보다 적어 다 풀었으면 그것도 오늘 복습 완료
    if (noneLeft) await markReviewDone()
    await logSession({
      activity: 'review',
      startedAt,
      durationSec: timer.current,
      correct: c,
      total: solved,
      summary: `오답 복습 ${solved}개`,
    })
  }

  /**
   * 남은 문제를 저장된 내용으로 새로 읽는다.
   * 앞에서 문제 오류 확인으로 고친 문장이 뒤에 나올 짝 문제에도 들어 있을 수 있다.
   */
  async function refresh(list: Item[], from: number): Promise<Item[]> {
    return Promise.all(
      list.map(async (x, i) =>
        i < from
          ? x
          : {
              ...x,
              m: (await db.mistakes.get(x.m.id!)) ?? x.m,
              ...(x.li && { li: (await db.listening.get(x.li.id!)) ?? x.li }),
              ...(x.si && { si: (await db.sentences.get(x.si.id!)) ?? x.si }),
            },
      ),
    )
  }

  function nextSet() {
    const s = idx
    setSetStart(s)
    setCorrect(0)
    setGraduated(0)
    setStartedAt(Date.now())
    timer.current = 0
    prefetchFor(items!.slice(s, s + REVIEW_SET))
  }

  async function onAnswer(ok: boolean, user: string) {
    const it = items![idx]
    const r = await reviewResult(it.m, ok, user)
    if (it.q) {
      // 단어 통계만 갱신 (오답 노트는 reviewResult가 이미 처리)
      const w = await db.words.get(it.q.word.id!)
      if (w?.id != null)
        await db.words.update(w.id, {
          correct: w.correct + (ok ? 1 : 0),
          wrong: w.wrong + (ok ? 0 : 1),
        })
    }
    const c = correct + (ok ? 1 : 0)
    setCorrect(c)
    if (r.graduated) setGraduated(graduated + 1)
    setTodayCount(await countReview())
    setItems(await refresh(items!, idx + 1))
    if (idx + 1 >= setEnd) await finishSet(c, setEnd - setStart, idx + 1 >= items!.length)
    setIdx(idx + 1)
  }

  /** 소리를 못 듣는 상황: 채점하지 않고 빼기 (다음 복습 때 다시 나와요) */
  async function skip() {
    const rest = await refresh(items!.filter((_, i) => i !== idx), idx)
    setItems(rest)
    // 뒤에 남은 문제가 없어 세트가 여기서 끝나면 기록
    if (idx >= rest.length && idx > setStart) await finishSet(correct, idx - setStart, true)
  }

  if (!items) return null
  if (items.length === 0)
    return (
      <div className="page">
        <h1>오늘의 복습</h1>
        <div className="card">
          <p>오늘 복습할 오답이 없어요. 👍</p>
          <p className="muted">
            테스트에서 틀린 단어는 다음 날부터 여기에 나와요. 새 단어 학습으로 넘어가요.
          </p>
          <button className="btn" onClick={() => go('learn')}>
            새 단어 학습 →
          </button>
        </div>
      </div>
    )

  if (done)
    return (
      <div className="page">
        <h1>{left > 0 ? '복습 1세트 완료! ✅' : '오늘의 복습 완료! ✅'}</h1>
        <div className="card">
          <div className="score">
            {correct} / {setSize}
          </div>
          <p>
            {todayCount >= REVIEW_SET || left === 0
              ? '오늘 복습 루틴을 채웠어요. 출석도 인정됐어요.'
              : `오늘 ${todayCount}문제 풀었어요. ${REVIEW_SET}문제를 채우면 복습 루틴이 완료돼요.`}
            {graduated > 0 && ` ${graduated}개는 ${GRADUATE_STREAK}번 연속으로 맞혀서 졸업했어요! 🎓`}
          </p>
          <p className="muted">틀린 것은 내일 다시 나와요.</p>
          <div className="row">
            <button className="btn big" onClick={() => go('home')}>
              다음 루틴으로 →
            </button>
            {left > 0 && (
              <button className="btn ghost" onClick={nextSet}>
                한 세트 더 하기 (남은 오답 {left}개)
              </button>
            )}
          </div>
        </div>
      </div>
    )

  const it = items[idx]
  return (
    <div className="page">
      <header className="page-head">
        <h1>오늘의 복습</h1>
        <span className="muted">
          이번 세트 {idx - setStart + 1}/{setSize} · 남은 오답 {left}개 · 연속 정답 {it.m.streak}/{GRADUATE_STREAK} · 틀린 횟수 {it.m.wrongCount}
        </span>
      </header>
      <div className="bar thin">
        <div style={{ width: `${((idx - setStart) / setSize) * 100}%` }} />
      </div>
      {it.m.kind === 'book' ? (
        // 내 책: 그 쪽을 다시 펴서 같은 문제를 푼다
        <BookReviewCard key={it.m.id} m={it.m} head={`${idx - setStart + 1} / ${setSize}`} onDone={onAnswer} onSkip={skip} />
      ) : it.q ? (
        <QuestionCard q={it.q} onDone={onAnswer} onSkip={skip} index={idx - setStart} total={setSize} />
      ) : it.quiz ? (
        // 리딩·긴 듣기: 지문이나 소리를 다시 주고 틀린 문제만 다시 푼다
        <QuizPanel
          key={it.m.id}
          item={it.quiz.item}
          only={it.quiz.part}
          head={`${idx - setStart + 1} / ${setSize}`}
          onDone={(r) => onAnswer(r.ok, quizAnswer(it.quiz!, r))}
        />
      ) : it.li && it.m.kind === 'dictation' ? (
        <DictationCard key={it.m.id} item={it.li} accent="US" index={idx - setStart} total={setSize} onDone={(ok, u) => onAnswer(ok, u)} />
      ) : it.li && it.m.kind === 'repeat' && it.m.category !== MODEL_CATEGORY ? (
        // 따라 말하기에서 틀린 문장은 그대로 듣고 따라 말하기
        <RepeatCard key={it.m.id} item={it.li} index={idx - setStart} total={setSize} onDone={(ok, u) => onAnswer(ok, u)} />
      ) : it.m.kind === 'repeat' || it.m.kind === 'conversation' || (it.m.kind === 'writing' && it.m.category === MODEL_CATEGORY) ? (
        <RecallCard key={it.m.id} m={it.m} li={it.li} index={idx - setStart} total={setSize} onDone={onAnswer} />
      ) : it.si ? (
        <BuildSentenceCard key={it.m.id} item={it.si} index={idx - setStart} total={setSize} onDone={onAnswer} />
      ) : it.li && it.m.kind === 'response' ? (
        <ResponseCard key={it.m.id} item={it.li} accent="US" index={idx - setStart} total={setSize} onDone={onAnswer} />
      ) : (
        <RewriteCard key={it.m.id} m={it.m} onDone={onAnswer} />
      )}
    </div>
  )
}

/** 같은 문단의 빈칸끼리는 떨어뜨린다. 한 문제에서 채워 보여 준 단어가 바로 다음 문제의 정답이 되지 않게 */
function spreadBlanks(list: Item[]): Item[] {
  const GAP = 6
  const seen = new Map<string, number>()
  return list
    .map((x, i) => {
      if (typeof x.quiz?.part !== 'string') return { x, at: i }
      const k = seen.get(x.quiz.item.id) ?? 0
      seen.set(x.quiz.item.id, k + 1)
      return { x, at: i + k * GAP }
    })
    .sort((a, b) => a.at - b.at)
    .map((r) => r.x)
}

/** 오답 노트의 '마지막 내 답'에 남길 글 */
function quizAnswer(quiz: { item: QuizSet; part: QuizPart }, r: QuizResult): string {
  if (quiz.part === 'w') return `${r.correct} / ${r.total}`
  if (typeof quiz.part === 'string') {
    const n = Number(quiz.part.slice(1))
    const set = quiz.item.set
    return r.typed[n] && set.kind === 'words' ? blanksOf(set.text)[n].shown + r.typed[n] : '(빈칸)'
  }
  const picked = r.picked[quiz.part]
  return picked == null ? '' : questionsOf(quiz.item.set)[quiz.part].options[picked]
}

/** 작문 오답: 내가 쓴 틀린 문장을 보고 고쳐 쓰면 자동으로 채점한다 */
function RewriteCard({ m, onDone }: { m: Mistake; onDone: (ok: boolean, u: string) => void }) {
  const [input, setInput] = useState('')
  const [grade, setGrade] = useState<WritingGrade | null>(null)
  const [busy, setBusy] = useState(false)
  /** 내 답도 맞는 답이라 정답으로 바꿈 */
  const [credit, setCredit] = useState(false)
  const model = m.category === MODEL_CATEGORY
  /** 틀린 문장을 고치는 문제인지 (아니면 질문이나 상황에 답하는 문제) */
  const rewrite = !model && (m.kind === 'writing' || m.kind === 'conversation')
  const ok = !!grade?.ok || credit

  async function check() {
    if (busy || !input.trim()) return
    setBusy(true)
    setGrade(
      await gradeWriting({
        answer: m.answer,
        user: input,
        note: m.note,
        ...(rewrite ? { wrong: m.prompt } : { question: m.prompt }),
      }),
    )
    setBusy(false)
  }

  return (
    <div className="card question window pink">
      {model ? (
        <>
          <span className="tag">{KIND_LABEL[m.kind]} · 모범 답변 써 보기</span>
          <div className="muted small">이 질문에 모범 답변처럼 영어로 답해 보세요.</div>
          <div className="sentence">{m.prompt}</div>
        </>
      ) : (
        <>
          <span className="tag">{KIND_LABEL[m.kind]} · 고쳐 쓰기</span>
          <div className="sentence bad-text">{m.prompt}</div>
        </>
      )}
      <textarea
        value={input}
        disabled={busy || !!grade}
        onChange={(e) => setInput(e.target.value)}
        rows={model ? 5 : 3}
        placeholder={model ? '영어로 답을 써 보세요' : '바르게 고쳐 써 보세요'}
      />
      {!grade ? (
        <div className="row">
          <button className="btn" onClick={check} disabled={busy || !input.trim()}>
            {busy ? '채점하는 중…' : '채점하기'}
          </button>
          <button className="btn ghost" onClick={() => setGrade({ ok: false })} disabled={busy}>
            모르겠어요
          </button>
        </div>
      ) : (
        <div className={`feedback ${ok ? 'ok' : 'no'}`}>
          <b>{ok ? '정답이에요! 🎉' : '아쉬워요 😢'}</b>
          {!credit && <WritingGradeNote g={grade} onRetry={check} onCredit={() => setCredit(true)} />}
          <div>
            {model ? '모범 답변' : '고친 문장'}: <b>{m.answer}</b>
          </div>
          {m.note && <div className="muted note-text">{m.note}</div>}
          <button className="btn" onClick={() => onDone(ok, input)} disabled={busy} autoFocus>
            다음 →
          </button>
          <ProblemCheck target={() => mistakeTarget(m)} user={input} correct={ok} onCredit={() => setCredit(true)} />
        </div>
      )}
    </div>
  )
}

async function deleteMistakes(ids: number[]) {
  const ms = await db.mistakes.bulkGet(ids)
  // 모범 답변 따라 말하기로 담은 문장은 함께 지운다
  const modelItems = ms
    .filter((m) => m?.kind === 'repeat' && m.category === MODEL_CATEGORY && m.refId != null)
    .map((m) => m!.refId!)
  await db.mistakes.bulkDelete(ids)
  if (modelItems.length) await db.listening.bulkDelete(modelItems)
}

const ADD_KINDS: { kind: MistakeKind; label: string }[] = [
  { kind: 'writing', label: '작문 (라이팅)' },
  { kind: 'conversation', label: '회화 (스피킹)' },
]
const ADD_CATEGORIES = ['관사', '시제', '주어-동사 일치', '전치사', '어순', '단어 선택', '철자', '문장부호', '단수·복수', '발음', '기타']

function AddMistakeForm({ onClose }: { onClose: () => void }) {
  const [kind, setKind] = useState<MistakeKind>('writing')
  const [prompt, setPrompt] = useState('')
  const [answer, setAnswer] = useState('')
  const [note, setNote] = useState('')
  const [category, setCategory] = useState('기타')
  const [msg, setMsg] = useState<string | null>(null)

  async function save() {
    if (!prompt.trim() || !answer.trim()) return
    const row = { prompt: prompt.trim(), answer: answer.trim(), note: note.trim() || undefined, category }
    if (kind === 'conversation') await recordSpokenFix(row)
    else await recordMistake({ kind, ...row })
    setPrompt('')
    setAnswer('')
    setNote('')
    setMsg('추가했어요. 내일 복습에 나와요.')
  }

  return (
    <div className="card window orange add-mistake">
      <div className="row spread">
        <h2>오답 직접 추가</h2>
        <button className="btn ghost small-btn" onClick={onClose}>
          닫기
        </button>
      </div>
      <div className="seg small-seg">
        {ADD_KINDS.map((k) => (
          <button key={k.kind} className={kind === k.kind ? 'on' : ''} onClick={() => setKind(k.kind)}>
            {k.label}
          </button>
        ))}
      </div>
      <label className="field">
        <span className="muted small">틀린 문장 (또는 문제)</span>
        <input value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="예: I go to school yesterday." />
      </label>
      <label className="field">
        <span className="muted small">올바른 문장</span>
        <input value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="예: I went to school yesterday." />
      </label>
      <label className="field">
        <span className="muted small">설명 (선택)</span>
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="예: 어제 일이라 과거형 went" />
      </label>
      <div className="field">
        <span className="muted small">틀린 유형</span>
        <div className="chips">
          {ADD_CATEGORIES.map((c) => (
            <button key={c} className={`chip pick ${category === c ? 'on' : ''}`} onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="row">
        <button className="btn" onClick={save} disabled={!prompt.trim() || !answer.trim()}>
          오답 노트에 추가
        </button>
        {msg && <span className="good-text small">{msg}</span>}
      </div>
    </div>
  )
}

function Notebook() {
  const [filter, setFilter] = useState<'active' | 'graduated'>('active')
  const [adding, setAdding] = useState(false)
  const [sel, setSel] = useState<Set<number>>(new Set())
  const [confirm, setConfirm] = useState(false)
  const all = useLiveQuery(() => db.mistakes.orderBy('createdAt').reverse().toArray())
  if (!all) return null
  const list = all.filter((m) => (filter === 'active' ? !m.graduated : m.graduated))
  const t = today()
  const visibleIds = list.map((m) => m.id!).filter((id) => id != null)
  const selected = visibleIds.filter((id) => sel.has(id))
  const allChecked = visibleIds.length > 0 && selected.length === visibleIds.length

  function toggle(id: number) {
    const n = new Set(sel)
    if (n.has(id)) n.delete(id)
    else n.add(id)
    setSel(n)
    setConfirm(false)
  }
  function toggleAll() {
    setSel(allChecked ? new Set() : new Set(visibleIds))
    setConfirm(false)
  }
  async function removeSelected() {
    await deleteMistakes(selected)
    setSel(new Set())
    setConfirm(false)
  }

  const byCat = new Map<string, number>()
  for (const m of all) {
    const k = `${KIND_LABEL[m.kind]} · ${m.category ?? '기타'}`
    byCat.set(k, (byCat.get(k) ?? 0) + m.wrongCount)
  }
  const cats = [...byCat.entries()].sort((a, b) => b[1] - a[1])

  return (
    <div className="page">
      <header className="page-head">
        <h1>오답 노트</h1>
        <div className="row" style={{ marginTop: 0 }}>
          <button className="btn ghost" onClick={() => setAdding(!adding)}>
            ＋ 직접 추가
          </button>
          <button className="btn" onClick={() => go('review')}>
            오늘의 복습 하기
          </button>
        </div>
      </header>
      <p className="muted">
        단어·리딩·리스닝·문장 만들기·작문·회화에서 틀린 것이 모두 여기 모여요. 1일 → 3일 → 7일 → 14일
        간격으로 다시 나오고, {GRADUATE_STREAK}번 연속으로 맞히면 졸업해요.
      </p>

      {adding && <AddMistakeForm onClose={() => setAdding(false)} />}

      {cats.length > 0 && (
        <div className="card">
          <h2>자주 틀리는 유형</h2>
          <div className="chips">
            {cats.map(([k, n]) => (
              <span key={k} className="chip">
                {k} <b>{n}회</b>
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="seg">
        <button className={filter === 'active' ? 'on' : ''} onClick={() => { setFilter('active'); setSel(new Set()) }}>
          복습 중 ({all.filter((m) => !m.graduated).length})
        </button>
        <button className={filter === 'graduated' ? 'on' : ''} onClick={() => { setFilter('graduated'); setSel(new Set()) }}>
          졸업 ({all.filter((m) => m.graduated).length})
        </button>
      </div>

      {selected.length > 0 && (
        <div className="select-bar">
          <span>
            <b>{selected.length}</b>개 선택
          </span>
          <span className="spacer" />
          {confirm ? (
            <>
              <span className="small">정말 삭제할까요? 되돌릴 수 없어요.</span>
              <button className="btn danger" onClick={removeSelected}>
                삭제
              </button>
              <button className="btn" onClick={() => setConfirm(false)}>
                취소
              </button>
            </>
          ) : (
            <>
              <button className="btn" onClick={() => setSel(new Set())}>
                선택 해제
              </button>
              <button className="btn danger" onClick={() => setConfirm(true)}>
                🗑 삭제
              </button>
            </>
          )}
        </div>
      )}

      <div className="card">
        {list.length === 0 ? (
          <p className="muted">아직 없어요.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th className="check-cell">
                  <input type="checkbox" checked={allChecked} onChange={toggleAll} aria-label="전체 선택" />
                </th>
                <th>종류</th>
                <th>문제</th>
                <th>정답</th>
                <th>마지막 내 답</th>
                <th>틀린 횟수</th>
                <th>다음 복습</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {list.map((m) => (
                <tr key={m.id} className={sel.has(m.id!) ? 'selected' : ''}>
                  <td className="check-cell">
                    <input type="checkbox" checked={sel.has(m.id!)} onChange={() => toggle(m.id!)} aria-label="선택" />
                  </td>
                  <td className="muted">
                    {KIND_LABEL[m.kind]}
                    {m.testType && <div className="small">{TEST_LABEL[m.testType]}</div>}
                    {m.category === MODEL_CATEGORY && <div className="small">모범 답변</div>}
                  </td>
                  <td><b>{m.prompt}</b></td>
                  <td>
                    {m.answer}
                    {m.note && m.kind !== 'word' && <div className="muted small note-text">{m.note}</div>}
                  </td>
                  <td className="bad-text">{m.userAnswer || '-'}</td>
                  <td>{m.wrongCount}</td>
                  <td className="muted">
                    {m.graduated ? '🎓 졸업' : m.dueDate <= t ? '오늘' : formatKoDate(m.dueDate)}
                    {!m.graduated && <div className="small">연속 {m.streak}/{GRADUATE_STREAK}</div>}
                  </td>
                  <td>
                    <button className="icon-btn row-del" title="삭제" onClick={() => deleteMistakes([m.id!])}>
                      🗑
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
