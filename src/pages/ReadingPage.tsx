import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { QuizRun } from '../components/QuizRun'
import { READING_ACADEMIC, READING_DAILY, READING_WORDS } from '../data/reading'
import { pickQuiz, quizSeen, type QuizSet } from '../lib/quiz'

type Tab = 'words' | 'daily' | 'academic'

const TABS: Record<Tab, { label: string; icon: string; en: string; pool: QuizSet[]; count: number; unit: string; per: string; desc: string; tip: string }> = {
  words: {
    label: '단어 완성',
    icon: '🔤',
    en: 'Complete the Words',
    pool: READING_WORDS,
    count: 2,
    unit: '문단',
    per: '문단마다 빈칸 10개',
    desc: '짧은 학술 문단에서 뒤쪽 글자가 지워진 단어 10개를 채워요. 새 토플 리딩의 첫 유형이고, 뜻과 철자, 문법을 한꺼번에 봐요.',
    tip: '지워진 글자 수는 보이는 글자 수와 같거나 하나 더 많아요. the, of, that, they 같은 짧은 단어부터 채우면 쉬워요.',
  },
  daily: {
    label: '실용문',
    icon: '📬',
    en: 'Read in Daily Life',
    pool: READING_DAILY,
    count: 3,
    unit: '글',
    per: '글마다 2~3문제',
    desc: '공지, 이메일, 문자, 시간표처럼 생활에서 만나는 글을 읽고 필요한 정보를 찾아요.',
    tip: '제목과 받는 사람을 먼저 보고, 질문을 읽은 뒤 날짜·조건·예외(only, except, *)를 찾아요.',
  },
  academic: {
    label: '학술 지문',
    icon: '🔬',
    en: 'Read an Academic Passage',
    pool: READING_ACADEMIC,
    count: 1,
    unit: '지문',
    per: '지문마다 5문제',
    desc: '140~200단어 학술 글을 읽고 주제, 어휘, 세부 내용, 추론 문제를 풀어요.',
    tip: '문단마다 첫 문장으로 요지를 잡고, however·for example·as a result 뒤를 눈여겨봐요.',
  },
}

export function ReadingPage({ initialTab }: { initialTab?: string }) {
  const [tab, setTab] = useState<Tab>(initialTab === 'daily' || initialTab === 'academic' ? initialTab : 'words')
  const [run, setRun] = useState<{ n: number; items: QuizSet[] } | null>(null)
  const seen = useLiveQuery(quizSeen)
  const t = TABS[tab]

  async function start() {
    const items = await pickQuiz(t.pool, t.count)
    setRun((r) => ({ n: (r?.n ?? 0) + 1, items }))
  }

  if (run) return <QuizRun key={run.n} title={`리딩 · ${t.label}`} activity="reading" items={run.items} onAgain={start} onExit={() => setRun(null)} />

  const fresh = seen ? t.pool.filter((x) => !seen.has(x.id)).length : t.pool.length

  return (
    <div className="page">
      <header className="page-head">
        <h1>리딩</h1>
        <span className="muted">2026년 새 토플 유형 연습</span>
      </header>
      <div className="seg">
        {(Object.keys(TABS) as Tab[]).map((k) => (
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
            {TABS[k].icon} {TABS[k].label}
          </button>
        ))}
      </div>
      <section className="card window blue">
        <h2>
          {t.label} ({t.en})
        </h2>
        <p>{t.desc}</p>
        <div className="chips">
          <span className="chip">
            한 번에 <b>{t.count}{t.unit}</b> · {t.per}
          </span>
          <span className="chip">
            전체 <b>{t.pool.length}{t.unit}</b> · 안 푼 것 <b>{fresh}{t.unit}</b>
          </span>
        </div>
        <div className="hint-box">💡 {t.tip}</div>
        <div className="row">
          <button className="btn big" onClick={start}>
            {t.label} 시작 →
          </button>
          <a className="btn ghost" href={`#/guide?type=${tab}`}>
            공략 보기
          </a>
        </div>
      </section>
      <p className="muted small">
        채점하면 한국어 해설과 지문 요지, 꼭 알아 둘 표현이 바로 나와요. 틀린 문제는 &quot;오늘의 복습&quot;에 지문과 함께 다시 나와요.
      </p>
    </div>
  )
}
