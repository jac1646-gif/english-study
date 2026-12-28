/**
 * 문제 오류 확인: 결과 화면에서 고른 문제를 AI가 검수하고, 고친 내용을 저장한다.
 * - 단어·리스닝·문장 만들기·오답 노트 문제는 DB의 그 행을 바로 고친다.
 * - 지문 문제와 모의고사는 코드에 들어 있으므로, 고친 내용을 settings의 quizFixes에 두고
 *   사이트를 열 때 원래 문제 위에 덮어쓴다 (드라이브 백업에도 함께 들어간다).
 */
import { db, type ListenItem, type Mistake, type SentenceItem } from '../db/db'
import { TALK_ALL } from '../data/longListening'
import { MINI_TESTS } from '../data/miniTests'
import { MOCK_TESTS, parseWords, type BuildItem, type ListeningSet, type MockTest, type ReadingSet } from '../data/mockTests'
import { READING_ALL } from '../data/reading'
import { normText } from './dedupe'
import { blanksOf, blankText, type QuizPart } from './quiz'
import { splitSentences } from './sentences'
import { makeBlank, TEST_LABEL, type Question } from './questions'
import { forgetSteps } from './recallSteps'
import { MODEL_CATEGORY } from './srs'
import { buildAnswer } from './writing'

export type Fields = Record<string, string | string[]>

/** 검수할 문제 하나 */
export interface ProblemTarget {
  /** 어떤 문제인지 (AI에게 설명) */
  kind: string
  /** 고칠 때 지킬 규칙 */
  rules: string
  /** 고칠 수 있는 내용 */
  current: Fields
  /** 화면에 보여 줄 이름 */
  labels: Record<string, string>
  /** 지문·대본. AI는 통째로 다시 쓰지 않고 일부만 바꿔 끼운다 */
  passage?: string
  /** 고치지는 않지만 판단에 필요한 내용 */
  context?: string
  /** 내 답이 맞는 답일 수도 있는 문제인지 (받아쓰기처럼 답이 하나뿐이면 false) */
  canCredit: boolean
  /** 고친 내용에 잘못이 있으면 그 이유 */
  validate: (next: Fields) => string | null
  apply: (next: Fields) => Promise<void>
}

const str = (v: string | string[] | undefined) => (typeof v === 'string' ? v.trim() : '')
const list = (v: string | string[] | undefined) => (Array.isArray(v) ? v.map((x) => x.trim()) : [])
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()
const hasKo = (s: string) => /[가-힣]/.test(s)

/* ───────── 단어 ───────── */

export function wordTarget(q: Question): ProblemTarget {
  const w = q.word
  return {
    kind: `단어 테스트 (${TEST_LABEL[q.type]})`,
    rules: `- 단어 "${w.word}" 자체는 바꾸지 않는다.
- meaning은 짧은 한국어 뜻, synonyms는 쉼표로 구분한 영어 동의어(실제로 바꿔 쓸 수 있는 것만).
- example이 있으면 "${w.word}"가 (원래 예문처럼) 철자 그대로 한 번 들어가야 하고, 빈칸으로 비웠을 때 답이 분명해야 한다. exampleKo는 그 해석.`,
    current: { meaning: w.meaning, synonyms: w.synonyms ?? '', example: w.example ?? '', exampleKo: w.exampleKo ?? '' },
    labels: { meaning: '뜻', synonyms: '동의어', example: '예문', exampleKo: '예문 해석' },
    context: [
      `단어: ${w.word}${w.pos ? ` (${w.pos})` : ''}`,
      q.blankSentence && `빈칸 문장: ${q.blankSentence}`,
      `정답: ${q.answer}`,
      (q.choices ?? q.meaningChoices) && `보기(다른 단어에서 자동으로 골라 온 것): ${(q.choices ?? q.meaningChoices)!.join(' / ')}`,
    ]
      .filter(Boolean)
      .join('\n'),
    canCredit: q.type !== 'listen',
    validate: (n) => {
      if (!hasKo(str(n.meaning))) return 'meaning이 한국어 뜻이 아님'
      // "take ~ for granted"처럼 떨어져 쓰는 표현은 원래 예문에도 그대로 들어 있지 않다
      const exact = q.type === 'blank' || (!!w.example && makeBlank(w.example, w.word) != null)
      if (exact && !makeBlank(str(n.example), w.word)) return `example에 "${w.word}"가 그대로 들어 있지 않음`
      if (q.type === 'synonym' && !str(n.synonyms)) return 'synonyms가 비어 있음'
      return null
    },
    apply: async (n) => {
      if (w.id == null) return
      await db.words.update(w.id, {
        meaning: str(n.meaning),
        synonyms: str(n.synonyms) || undefined,
        example: str(n.example) || undefined,
        exampleKo: str(n.exampleKo) || undefined,
      })
      await db.mistakes.where('[kind+refId]').equals(['word', w.id]).modify({ answer: str(n.meaning) })
    },
  }
}

/* ───────── 리스닝·따라 말하기 ───────── */

async function saveListen(id: number, n: Partial<ListenItem>): Promise<void> {
  const row = await db.listening.get(id)
  if (!row) return
  const next = { ...row, ...n }
  await db.listening.update(id, { ...n, orig: row.orig ?? row.text })
  await db.mistakes
    .where('[kind+refId]')
    .equals([row.type, id])
    .modify({
      prompt: next.text,
      answer: row.type === 'response' ? (next.answer ?? '') : next.text,
      note: row.type === 'response' ? next.why : next.ko,
    })
}

/** 인터뷰 기록에 남은 AI 피드백 (모범 답변·추천 답변) */
type InterviewLog = { feedback?: { answers: { question: string; said: string; better: string; upgraded?: string }[] } }

/**
 * 같은 영어 문장이 여러 문제에 들어 있으면 모두 함께 고쳐서 정답이 서로 달라지지 않게 한다.
 * - 라이팅·스피킹 두 가지로 담은 모범 답변, 회화·작문 첨삭
 * - 받아쓰기와 따라 말하기에 함께 있는 문장 (새 해석을 알 때만)
 * - 지난 인터뷰 기록의 모범 답변 (나중에 다른 쪽으로 담아도 고친 문장이 담기도록)
 */
async function replaceEverywhere(old: string, next: string, ko?: string): Promise<void> {
  const key = normText(old)
  if (!key) return
  const hit = (s: string | undefined) => !!s && normText(s) === key
  /** 여러 문장짜리 글 속의 한 문장이면 그 문장만 바꾼다 */
  const swap = (s: string) => {
    if (hit(s)) return next
    const parts = splitSentences(s)
    return parts.some(hit) ? parts.map((p) => (hit(p) ? next : p)).join(' ') : s
  }
  await db.transaction('rw', db.mistakes, db.listening, db.sessions, async () => {
    const own = await db.mistakes
      .filter((m) => (m.kind === 'writing' || m.kind === 'conversation' || (m.kind === 'repeat' && m.category === MODEL_CATEGORY)) && hit(m.answer))
      .toArray()
    for (const m of own) {
      forgetSteps(m.id!)
      // 한국어 해석(steps)은 다음 복습 때 고친 문장으로 새로 만든다
      await db.mistakes.update(m.id!, { answer: next, steps: undefined })
    }
    // 문장마다 나눠 담은 답변은 나누기 전 글도 맞춰 둔다 (이미 담았는지 확인할 때 인터뷰 기록과 비교한다)
    await db.mistakes.filter((m) => !!m.whole && swap(m.whole) !== m.whole).modify((m) => {
      m.whole = swap(m.whole!)
    })
    for (const x of await db.listening.filter((x) => x.type !== 'response' && hit(x.text)).toArray()) {
      if (x.type === 'model') await db.listening.update(x.id!, { text: next })
      else if (ko) await saveListen(x.id!, { text: next, ko })
    }
    for (const s of await db.sessions.where('activity').equals('conversation').toArray()) {
      const p = s.payload as InterviewLog | undefined
      const answers = p?.feedback?.answers
      if (!answers) continue
      const fixed = answers.map((a) => ({ ...a, better: a.better && swap(a.better), upgraded: a.upgraded && swap(a.upgraded) }))
      if (fixed.every((a, i) => a.better === answers[i].better && a.upgraded === answers[i].upgraded)) continue
      await db.sessions.update(s.id!, { payload: { ...p, feedback: { ...p!.feedback, answers: fixed } } })
    }
  })
}

/** 두 문장에 함께 들어 있는 단어 비율 (0~1) */
function overlap(a: string, b: string): number {
  const x = new Set(normText(a).split(' '))
  const y = new Set(normText(b).split(' '))
  return [...x].filter((w) => y.has(w)).length / Math.max(x.size, y.size)
}

/**
 * 연동하기 전에 라이팅·스피킹 중 한쪽만 고쳐서 정답이 달라진 모범 답변을 고친 쪽으로 맞춘다 (한 번만).
 * 인터뷰 기록에 남은 원래 답변과 비교해, 원래 그대로인 쪽과 고친 쪽이 분명할 때만 바꾼다.
 */
export async function matchSplitPairs(): Promise<void> {
  if ((await db.settings.get('pairsMatched'))?.value) return
  // 문장마다 나눈 답변은 연동한 뒤에 담은 것이라 볼 필요가 없다
  const models = await db.mistakes.filter((m) => m.category === MODEL_CATEGORY && !m.whole).toArray()
  for (const s of models.length ? await db.sessions.where('activity').equals('conversation').toArray() : [])
    for (const a of (s.payload as InterviewLog | undefined)?.feedback?.answers ?? []) {
      const stored = [a.better, a.upgraded ?? ''].filter(Boolean)
      const note = a.said ? `질문: ${a.question}\n내 대답: ${a.said}` : `질문: ${a.question}`
      const mine = models.filter((m) => m.note === note)
      const edited = mine.filter((m) => !stored.some((x) => normText(x) === normText(m.answer)))
      for (const x of stored) {
        const same = mine.filter((m) => normText(m.answer) === normText(x))
        if (same.length !== 1) continue
        const pair = edited.filter(
          (m) => m.kind !== same[0].kind && overlap(m.answer, x) >= 0.4 && stored.every((y) => y === x || overlap(m.answer, y) < overlap(m.answer, x)),
        )
        if (pair.length === 1) await replaceEverywhere(x, pair[0].answer)
      }
    }
  await db.settings.put({ key: 'pairsMatched', value: true })
}

const checkLine = (n: Fields) =>
  str(n.text).split(/\s+/).length < 3 ? 'text가 너무 짧음' : !hasKo(str(n.ko)) ? 'ko가 한국어 해석이 아님' : null

export function listenTarget(it: ListenItem): ProblemTarget {
  if (it.type === 'response')
    return {
      kind: '응답 고르기 (상대방의 말을 듣고 가장 알맞은 대답 고르기)',
      rules: `- text는 상대방이 하는 말, answer는 정답, distractors는 오답 ${it.distractors?.length ?? 3}개(개수 그대로), ko는 text의 해석, why는 한국어 해설.
- 정답은 하나뿐이어야 하고, 오답은 문법은 맞지만 이 말에 대한 대답으로는 분명히 어색해야 한다.`,
      current: { text: it.text, answer: it.answer ?? '', distractors: it.distractors ?? [], ko: it.ko, why: it.why ?? '' },
      labels: { text: '들려주는 말', answer: '정답', distractors: '오답 보기', ko: '해석', why: '해설' },
      canCredit: true,
      validate: (n) => {
        const wrong = list(n.distractors)
        const all = [str(n.answer), ...wrong].map((x) => x.toLowerCase())
        if (!str(n.text) || all.some((x) => !x)) return 'text나 보기가 비어 있음'
        if (wrong.length !== (it.distractors?.length ?? 3)) return 'distractors 개수가 다름'
        if (new Set(all).size !== all.length) return '똑같은 보기가 있음'
        return hasKo(str(n.ko)) ? null : 'ko가 한국어 해석이 아님'
      },
      apply: async (n) => {
        if (it.id != null)
          await saveListen(it.id, { text: str(n.text), answer: str(n.answer), distractors: list(n.distractors), ko: str(n.ko), why: str(n.why) })
      },
    }
  return {
    kind: it.type === 'dictation' ? '문장 받아쓰기 (들려주는 문장)' : '듣고 따라 말하기 (들려주는 문장)',
    rules: '- text는 들려줄 영어 문장(길이와 난이도는 비슷하게, 숫자는 단어로), ko는 자연스러운 한국어 해석.',
    current: { text: it.text, ko: it.ko },
    labels: { text: '문장', ko: '해석' },
    canCredit: false,
    validate: checkLine,
    apply: async (n) => {
      const row = it.id != null && (await db.listening.get(it.id))
      if (row) await replaceEverywhere(row.text, str(n.text), str(n.ko))
    },
  }
}

/* ───────── 문장 만들기 ───────── */

async function saveSentence(id: number, n: Pick<SentenceItem, 'context' | 'answer' | 'ko' | 'extra'>): Promise<void> {
  const row = await db.sentences.get(id)
  if (!row) return
  await db.sentences.update(id, { ...n, orig: row.orig ?? row.answer })
  await db.mistakes.where('[kind+refId]').equals(['sentence', id]).modify({ prompt: n.context, answer: n.answer, note: n.ko })
}

function checkExtra(extra: string, answer: string): string | null {
  return normText(answer).split(' ').includes(normText(extra)) ? 'extra가 정답 문장에 이미 들어 있음' : null
}

export function sentenceTarget(it: SentenceItem): ProblemTarget {
  return {
    kind: '문장 만들기 (단어 카드를 순서대로 놓아 대답 문장 완성)',
    rules: `- context는 상대방의 말, answer는 대답 문장(5~14단어, 단어 순서가 하나로 정해지게), ko는 answer의 해석.
- extra는 카드에 섞는 필요 없는 단어(카드 한 장). answer에 들어 있지 않아야 하고, 넣었을 때 또 다른 맞는 문장이 되면 안 된다.`,
    current: { context: it.context, answer: it.answer, ko: it.ko, extra: it.extra ?? '' },
    labels: { context: '상대방의 말', answer: '정답', ko: '해석', extra: '필요 없는 단어' },
    canCredit: true,
    validate: (n) => {
      if (!str(n.context)) return 'context가 비어 있음'
      if (str(n.answer).split(/\s+/).length < 3) return 'answer가 너무 짧음'
      if (!hasKo(str(n.ko))) return 'ko가 한국어 해석이 아님'
      return str(n.extra) === (it.extra ?? '') && str(n.answer) === it.answer ? null : checkExtra(str(n.extra), str(n.answer))
    },
    apply: async (n) => {
      if (it.id != null) await saveSentence(it.id, { context: str(n.context), answer: str(n.answer), ko: str(n.ko), extra: str(n.extra) || undefined })
    },
  }
}

/* ───────── 회화·작문 첨삭, 모범 답변 (오답 노트에만 있는 문제) ───────── */

export function mistakeTarget(m: Mistake): ProblemTarget {
  const model = m.category === MODEL_CATEGORY
  const spoken = m.kind !== 'writing'
  return {
    kind: `${spoken ? '말하기' : '글쓰기'} 복습 (${model ? '질문에 대한 모범 답변' : '틀린 문장을 고친 문장'}을 다시 ${spoken ? '말하기' : '쓰기'})`,
    rules: `- answer는 정답으로 외울 영어. 원래 뜻과 내용, 문장 수를 지키고 ${spoken ? '실제 대화에서 쓰는 구어체로' : '글에 어울리게'}.${model ? '' : '\n- note는 왜 이렇게 고치는지 한국어 설명.'}`,
    current: { answer: m.answer, ...(model ? {} : { note: m.note ?? '' }) },
    labels: { answer: '정답', note: '설명' },
    context: [model ? `질문: ${m.prompt}` : `학습자가 처음에 쓴 틀린 문장: ${m.prompt}`, m.whole && `answer는 이 글의 한 문장이다: ${m.whole}`].filter(Boolean).join('\n'),
    canCredit: true,
    validate: (n) => (str(n.answer) ? null : 'answer가 비어 있음'),
    apply: async (n) => {
      const row = m.id != null && (await db.mistakes.get(m.id))
      if (!row) return
      await replaceEverywhere(row.answer, str(n.answer))
      if (!model) await db.mistakes.update(m.id!, { note: str(n.note) || undefined })
    },
  }
}

/* ───────── 코드에 들어 있는 문제: 지문 문제, 모의고사 ───────── */

type Repeat = MockTest['speaking']['repeat']
type Fixable = ReadingSet | ListeningSet | BuildItem | Repeat

const FIX_KEY = 'quizFixes'
const byId = new Map<string, Fixable>()
const idOf = new Map<Fixable, string>()
const reg = (id: string, x: Fixable) => {
  byId.set(id, x)
  idOf.set(x, id)
}
for (const x of [...READING_ALL, ...TALK_ALL]) reg(x.id, x.set)
for (const t of [...MINI_TESTS, ...MOCK_TESTS]) {
  t.reading.modules.forEach((m, i) => m.forEach((s, k) => reg(`${t.id}:r${i}-${k}`, s)))
  t.listening.modules.forEach((m, i) => m.forEach((s, k) => reg(`${t.id}:l${i}-${k}`, s)))
  t.writing.build.forEach((b, k) => reg(`${t.id}:b${k}`, b))
  reg(`${t.id}:repeat`, t.speaking.repeat)
}

/** 고치기 전 원래 내용 (되돌리거나 다른 백업을 불러올 때 필요) */
const originals = new Map<string, string>()

async function savedFixes(): Promise<Record<string, Fixable>> {
  return ((await db.settings.get(FIX_KEY))?.value as Record<string, Fixable> | undefined) ?? {}
}

/** 저장해 둔 고친 내용을 문제에 덮어쓴다 (사이트를 열 때, 백업을 불러온 뒤) */
export async function loadProblemFixes(): Promise<void> {
  const fixes = await savedFixes()
  for (const [id, json] of originals) Object.assign(byId.get(id)!, JSON.parse(json))
  for (const [id, fix] of Object.entries(fixes)) {
    const x = byId.get(id)
    if (!x) continue
    if (!originals.has(id)) originals.set(id, JSON.stringify(x))
    Object.assign(x, structuredClone(fix))
  }
}

async function saveFixed(x: Fixable, next: Partial<Fixable>): Promise<void> {
  const id = idOf.get(x)
  if (!id) throw new Error('이 문제는 고친 내용을 저장할 수 없어요.')
  if (!originals.has(id)) originals.set(id, JSON.stringify(x))
  await db.transaction('rw', db.settings, async () => {
    const fixes = await savedFixes()
    await db.settings.put({ key: FIX_KEY, value: { ...fixes, [id]: { ...x, ...next } } })
  })
  Object.assign(x, next)
}

type QuizLike = ReadingSet | ListeningSet

const passageOf = (s: QuizLike): string =>
  s.kind === 'words' ? s.text : s.kind === 'daily' || s.kind === 'academic' ? s.body : s.kind === 'response' ? '' : s.lines.map((l) => `${l.s}: ${l.t}`).join('\n')

const checkText = (s: QuizLike, text: string): string | null => {
  if (s.kind === 'words') {
    const count = (t: string) => parseWords(t).filter((p) => p.kind === 'blank' && p.shown && p.missing).length
    return count(text) === count(s.text) ? null : '빈칸 {앞부분|채울 글자}의 개수가 달라짐'
  }
  if (s.kind === 'conversation' || s.kind === 'announcement' || s.kind === 'talk') {
    const rows = text.split('\n')
    return rows.length === s.lines.length && rows.every((r, i) => r.startsWith(`${s.lines[i].s}: `) && r.length > s.lines[i].s.length + 2)
      ? null
      : '대본의 말하는 사람이나 줄 수가 달라짐'
  }
  return null
}

function withText(s: QuizLike, text: string): Partial<QuizLike> {
  if (s.kind === 'words') return { text }
  if (s.kind === 'daily' || s.kind === 'academic') return { body: text }
  if (s.kind === 'response') return {}
  return { lines: text.split('\n').map((r, i) => ({ s: s.lines[i].s, t: r.slice(s.lines[i].s.length + 2) })) }
}

/** 오답 노트에 이미 담긴 지문 문제의 글도 함께 고친다 */
async function syncQuizMistakes(s: QuizLike, qi: number, f: { prompt?: string; answer: string; note: string; oldQ?: string; newQ?: string }): Promise<void> {
  const key = quizKeyOf(s, qi)
  if (!key) return
  await db.mistakes
    .filter((m) => m.quizKey === key)
    .modify((m) => {
      m.answer = f.answer
      m.note = f.note
      if (f.prompt) m.prompt = f.prompt
      else if (f.oldQ && f.newQ) m.prompt = m.prompt.replace(f.oldQ, () => f.newQ!)
    })
}

/** lib/quiz.ts의 오답 열쇠. 미니 모의고사는 "mini1:r0#2"처럼 모듈 번호가 없다 */
function quizKeyOf(s: QuizLike, part: QuizPart): string | null {
  const id = idOf.get(s)
  return id ? `${id.replace(/:([rl])0-/, ':$1')}#${part}` : null
}

/** 지문 문제 하나 (qi번 질문). 단어 완성 문단이면 qi는 무시한다 */
export function quizTarget(s: QuizLike, qi: number): ProblemTarget {
  const passage = passageOf(s)
  // 지문을 실제로 바꿀 때만 저장한다 (같은 지문의 다른 문제를 동시에 고쳐도 서로 덮어쓰지 않게)
  let saved = passage
  const textChange = (n: Fields) => {
    const text = str(n.passage)
    if (text === saved.trim()) return {}
    saved = text
    return withText(s, text)
  }
  if (s.kind === 'words')
    return {
      kind: '빈칸 단어 완성 (문단 속 단어의 뒷부분 채우기)',
      rules: '- 지문의 {보이는 앞부분|채울 글자} 표시는 빈칸이다. 개수와 형식을 그대로 지키고, 앞부분과 글자 수로 답이 하나로 정해져야 한다.',
      current: {},
      labels: {},
      passage,
      canCredit: true,
      validate: (n) => checkText(s, str(n.passage)),
      apply: async (n) => {
        await saveFixed(s, textChange(n))
        // 빈칸마다 담아 둔 오답의 정답도 고친 지문에 맞춘다
        for (const b of blanksOf(s.text)) {
          const key = quizKeyOf(s, `w${b.n}`)
          await db.mistakes
            .filter((m) => !!key && m.quizKey === key)
            .modify((m) => {
              Object.assign(m, blankText(m.prompt.match(/^\[(.*?)\]/)?.[1] ?? '', b))
            })
        }
      },
    }
  if (s.kind === 'response')
    return {
      kind: '응답 고르기 (상대방의 말을 듣고 가장 알맞은 대답 고르기)',
      rules: OPTION_RULES + '\n- line은 상대방이 하는 말.',
      current: { line: s.line, options: s.options, answer: s.options[s.answer], why: s.why },
      labels: { line: '들려주는 말', options: '보기', answer: '정답', why: '해설' },
      canCredit: true,
      validate: (n) => (str(n.line) ? checkOptions(n, s.options.length) : 'line이 비어 있음'),
      apply: async (n) => {
        await saveFixed(s, { line: str(n.line), ...pickOptions(n) })
        await syncQuizMistakes(s, 0, { prompt: s.line, answer: s.options[s.answer], note: s.why })
      },
    }
  const q = s.questions[qi]
  const others = s.questions.filter((_, i) => i !== qi).map((x) => `- ${x.q} → ${x.options[x.answer]}`)
  return {
    kind: s.kind === 'daily' || s.kind === 'academic' ? '독해 객관식 (지문을 읽고 답 고르기)' : '듣기 객관식 (대본을 듣고 답 고르기)',
    rules: OPTION_RULES + '\n- q는 질문. 정답의 근거가 지문에 분명히 있어야 한다.\n- 지문을 고치더라도 같은 지문의 다른 문제 답은 그대로 맞아야 한다.',
    current: { q: q.q, options: q.options, answer: q.options[q.answer], why: q.why },
    labels: { q: '질문', options: '보기', answer: '정답', why: '해설' },
    passage,
    context: others.length ? `같은 지문의 다른 문제와 정답:\n${others.join('\n')}` : undefined,
    canCredit: true,
    validate: (n) => (str(n.q) ? (checkOptions(n, q.options.length) ?? checkText(s, str(n.passage))) : 'q가 비어 있음'),
    apply: async (n) => {
      const oldQ = s.questions[qi].q
      const fixed = { q: str(n.q), ...pickOptions(n) }
      await saveFixed(s, { ...textChange(n), questions: s.questions.map((x, i) => (i === qi ? fixed : x)) })
      await syncQuizMistakes(s, qi, { oldQ, newQ: fixed.q, answer: fixed.options[fixed.answer], note: fixed.why })
    },
  }
}

const OPTION_RULES = `- options는 보기 목록(개수와 순서 그대로), answer는 options 중 정답 하나와 글자까지 똑같이, why는 한국어 해설.
- 정답은 하나뿐이어야 하고, 정답만 유독 길거나 티가 나면 안 된다.`

function checkOptions(n: Fields, count: number): string | null {
  const o = list(n.options)
  if (o.length !== count || o.some((x) => !x)) return `options가 ${count}개가 아님`
  if (new Set(o.map((x) => x.toLowerCase())).size !== o.length) return '똑같은 보기가 있음'
  return o.some((x) => same(x, str(n.answer))) ? null : 'answer가 options에 없음'
}
const pickOptions = (n: Fields) => {
  const options = list(n.options)
  return { options, answer: options.findIndex((x) => same(x, str(n.answer))), why: str(n.why) }
}

/** 모의고사 문장 만들기 */
export function buildTarget(b: BuildItem): ProblemTarget {
  const full = (n: Fields) => buildAnswer({ context: '', before: str(n.before), chunks: list(n.chunks), after: str(n.after), ko: '' })
  return {
    kind: '문장 만들기 (단어 덩어리를 순서대로 놓아 대답 문장 완성)',
    rules: `- context는 상대방의 말. 정답 문장 = before + chunks를 순서대로 + after. after는 뒤에 고정으로 붙는 부분(마침표·물음표로 끝남).
- 덩어리 순서가 하나로 정해져야 한다. extra는 안 쓰는 함정 덩어리로, 넣었을 때 또 다른 맞는 문장이 되면 안 된다. ko는 해석.`,
    current: { context: b.context, before: b.before ?? '', chunks: b.chunks, after: b.after, extra: b.extra ?? '', ko: b.ko },
    labels: { context: '상대방의 말', before: '앞부분', chunks: '정답 덩어리', after: '뒷부분', extra: '안 쓰는 덩어리', ko: '해석' },
    context: `정답 문장: ${buildAnswer(b)}`,
    canCredit: true,
    validate: (n) => {
      const c = list(n.chunks)
      if (!str(n.context) || c.length < 3 || c.some((x) => !x)) return 'context나 chunks가 비어 있음'
      if (!/[.?!]$/.test(str(n.after))) return 'after가 문장부호로 끝나지 않음'
      if (str(n.extra) !== (b.extra ?? '') && c.some((x) => same(x, str(n.extra)))) return 'extra가 chunks에 이미 있음'
      return hasKo(str(n.ko)) ? null : 'ko가 한국어 해석이 아님'
    },
    apply: async (n) => {
      const old = buildAnswer(b)
      const next = { context: str(n.context), before: str(n.before), chunks: list(n.chunks), after: str(n.after), extra: str(n.extra), ko: str(n.ko) }
      await saveFixed(b, next)
      // 미니 모의고사에서 틀려 복습용으로 옮겨 둔 문제도 함께
      const row = await db.sentences.filter((x) => normText(x.answer) === normText(old)).first()
      if (row?.id != null) await saveSentence(row.id, { context: next.context, answer: full(n), ko: next.ko, extra: next.extra || undefined })
    },
  }
}

/** 모의고사 따라 말하기 문장 하나 */
export function repeatLineTarget(r: Repeat, k: number): ProblemTarget {
  const ko = r.ko?.[k]
  return {
    kind: '듣고 따라 말하기 (들려주는 문장)',
    rules: '- text는 들려줄 영어 문장(길이와 난이도는 비슷하게).' + (ko ? ' ko는 자연스러운 한국어 해석.' : ''),
    current: { text: r.lines[k], ...(ko ? { ko } : {}) },
    labels: { text: '문장', ko: '해석' },
    context: `상황: ${r.setting}`,
    canCredit: false,
    validate: (n) => (ko ? checkLine(n) : str(n.text) ? null : 'text가 비어 있음'),
    apply: async (n) => {
      const old = r.lines[k]
      const put = (a: string[], v: string) => a.map((x, i) => (i === k ? v : x))
      await saveFixed(r, { lines: put(r.lines, str(n.text)), ...(ko ? { ko: put(r.ko!, str(n.ko)) } : {}) })
      const row = await db.listening.filter((x) => x.type === 'repeat' && normText(x.text) === normText(old)).first()
      if (row) await replaceEverywhere(row.text, str(n.text), ko ? str(n.ko) : row.ko)
    },
  }
}

/* ───────── 내 답도 맞았을 때: 모의고사가 이미 담은 오답 빼기 ───────── */

/** 이번에 처음 담긴 오답만 뺀다 (전에도 틀린 적이 있으면 그대로 둔다) */
async function dropNew(ms: Mistake[]): Promise<void> {
  await db.mistakes.bulkDelete(ms.filter((m) => m.wrongCount <= 1).map((m) => m.id!))
}
export async function dropQuizMistake(s: QuizLike, qi: number): Promise<void> {
  const key = quizKeyOf(s, s.kind === 'words' ? 'w' : qi)
  // 단어 완성은 틀린 빈칸마다 담겨 있다 (#w0, #w1, …)
  if (key) await dropNew(await db.mistakes.filter((m) => m.quizKey === key || (s.kind === 'words' && !!m.quizKey?.startsWith(key))).toArray())
}
export async function dropBuildMistake(b: BuildItem): Promise<void> {
  const row = await db.sentences.filter((x) => normText(x.answer) === normText(buildAnswer(b))).first()
  if (row?.id != null) await dropNew(await db.mistakes.where('[kind+refId]').equals(['sentence', row.id]).toArray())
}
