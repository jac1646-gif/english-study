/**
 * '내 책' 화면에서 쓰는 쪽 안내 (562쪽짜리 토플 BASIC 교재 스캔본 기준).
 * 쪽 번호와 문제 번호, 직접 붙인 이름만 있고 책 내용은 들어 있지 않다.
 * 표의 쪽 번호는 모두 562쪽 스캔본 기준이고, 밖으로 내보낼 때 지금 연 파일의 쪽 번호로 바꾼다.
 */
import { bookPage, filePage, KNOWN_PAGES, mapTurn } from '../book/bookMap'

/** 답 적는 방식: 객관식 / 빈칸·문장 쓰기 / 글쓰기 / 말하기 */
export type SheetForm = 'choice' | 'text' | 'essay' | 'speak'

export interface BookUnit {
  id: string
  label: string
  from: number
  to: number
  q: [number, number]
  form: SheetForm
  /** 객관식 묶음 안에서 글자로 답하는 번호 (단어 완성) */
  textQ?: [number, number]
  /** 정답·해설 쪽 */
  ans: [number, number]
  /** 소리를 듣고 푸는 문제 */
  audio?: boolean
  /** 고르는 것이 A~D가 아닐 때 화면에 보여 줄 이름 (둘 중 고르기 등) */
  opts?: string[]
  /** 글로 답해서 AI가 뜻을 보고 채점하는 문제 */
  free?: boolean
  /** 정답이 하나가 아닌 메모. 오답 노트에 담지 않는다 */
  open?: boolean
  /** 기초 단원 QUIZ의 Basic Skill 번호 */
  skill?: number
  /** 설명 쪽에 있는 예제 */
  example?: boolean
  /** 채점하는 AI에게 알려 주는 말 */
  hint?: string
}

type Row = [label: string, from: number, to: number, q0: number, q1: number, a0: number, a1: number]

const make = (id: string, form: SheetForm, rows: Row[], extra: Partial<BookUnit> = {}): BookUnit[] =>
  rows.map(([label, from, to, q0, q1, a0, a1]) => ({ id: `${id}-${from}`, label, from, to, q: [q0, q1], form, ans: [a0, a1], ...extra }))

/** 두 문제씩 한 쪽인 듣기 연습 */
const pairs = (label: string, page: number, ans: number): Row[] =>
  Array.from({ length: 10 }, (_, i) => [label, page + i, page + i, i * 2 + 1, i * 2 + 2, ans + i, ans + i])

/** 기초 단원의 QUIZ */
const quiz = (form: SheetForm, name: string, skill: number, from: number, to: number, q1: number, a0: number, a1: number, extra: Partial<BookUnit> = {}) =>
  make('quiz', form, [[`${name} QUIZ ${skill}`, from, to, 1, q1, a0, a1]], { skill, ...extra })
/** 설명 쪽에 있는 예제 */
const example = (id: string, form: SheetForm, rows: Row[], extra: Partial<BookUnit> = {}) => make(id, form, rows, { example: true, ...extra })

const PAIR = { opts: ['앞', '뒤'] }

/** 562쪽 스캔본 쪽 번호 그대로인 표 (진도 계산용) */
export const UNITS: BookUnit[] = [
  // 기초 단원
  ...quiz('choice', '단어 완성', 1, 13, 13, 3, 397, 397, PAIR),
  ...quiz('choice', '단어 완성', 2, 15, 15, 10, 397, 397, PAIR),
  ...quiz('choice', '단어 완성', 3, 17, 17, 10, 398, 398, PAIR),
  ...quiz('text', '단어 완성', 4, 19, 19, 5, 398, 399, {
    free: true,
    hint: '학생은 빗금으로 나뉜 구의 종류를 차례대로 적었어. 종류와 순서가 해설과 같으면 ok. 기호, 띄어쓰기, 줄임말은 무시해. 주어인 구를 표시하지 않았거나 틀렸으면 ok는 그대로 두고 why에서 어느 구가 주어인지 알려 줘. "동사"와 "동사구"는 같은 것으로 봐.',
  }),
  ...quiz('text', '단어 완성', 5, 21, 21, 10, 399, 400, {
    free: true,
    hint: '학생은 문장 해석만 적었어. 뜻이 통하면 표현이 달라도 ok. answer는 해설의 해석. why에는 접속사가 무엇이고 어떤 절을 이끄는지, 각 절의 주어와 동사가 무엇인지 알려 줘.',
  }),
  ...quiz('choice', '실용문 읽기', 1, 35, 35, 2, 406, 406),
  ...quiz('choice', '실용문 읽기', 2, 37, 37, 3, 407, 407),
  ...quiz('text', '학술 지문', 1, 59, 59, 10, 418, 419, {
    free: true,
    hint: '학생은 문장 해석을 적었어. 앞에서부터 끊어 읽은 어순이어도 되고, 뜻이 통하면 표현이 달라도 ok. answer는 해설의 해석. why에는 어디서 끊어 읽는지와 놓친 뜻을 알려 줘.',
  }),
  ...quiz('choice', '학술 지문', 2, 62, 63, 5, 419, 420),
  ...quiz('choice', '응답 고르기', 1, 89, 89, 3, 426, 426, { ...PAIR, audio: true }),
  ...quiz('choice', '응답 고르기', 3, 93, 93, 2, 426, 426, { audio: true }),
  ...quiz('choice', '응답 고르기', 4, 95, 95, 2, 426, 427, { audio: true }),
  ...quiz('choice', '응답 고르기', 5, 97, 97, 5, 427, 428, { audio: true }),
  ...quiz('text', '문장 만들기', 1, 181, 181, 5, 464, 464),
  ...quiz('text', '문장 만들기', 2, 183, 183, 5, 464, 465),
  ...quiz('text', '문장 만들기', 3, 185, 185, 5, 465, 465),
  ...quiz('text', '이메일', 1, 203, 203, 3, 470, 470, {
    free: true, open: true,
    hint: '이메일에 쓸 세 가지 포인트의 아이디어 메모야. 1, 2, 3번이 포인트 1, 2, 3이야. 정답은 하나가 아니니 포인트에 맞고 글로 이어 쓸 만하면 ok. 한국어로 적어도 괜찮아. answer는 해설의 예시를 짧게, why에는 어떻게 더 구체적으로 쓸지 알려 줘.',
  }),
  ...quiz('essay', '이메일', 2, 205, 205, 1, 471, 471),
  ...quiz('choice', '학술 토론', 1, 217, 217, 5, 480, 480, {
    textQ: [1, 4], opts: ['위', '아래'], free: true, open: true,
    hint: '표를 채우는 아이디어 메모야. 1번은 첫째 의견의 근거, 2번은 첫째 의견의 예시, 3번은 둘째 의견의 근거, 4번은 둘째 의견의 예시, 5번은 고른 의견(A는 첫째, B는 둘째)이야. 정답은 하나가 아니니 의견을 잘 받쳐 주면 ok. 한국어로 적어도 괜찮아. 1~4번의 answer는 해설의 예시를 짧게, why에는 어떻게 더 구체적으로 쓸지 알려 줘. 5번은 무엇을 골라도 ok이고 answer는 학생 답 그대로, why에는 그 의견을 고를 때 쓰기 좋은 근거를 알려 줘.',
  }),
  ...quiz('essay', '학술 토론', 2, 219, 219, 1, 481, 481),
  ...quiz('speak', '따라 말하기', 1, 233, 233, 7, 490, 490, { audio: true }),
  ...quiz('speak', '따라 말하기', 2, 235, 235, 5, 491, 491, { audio: true }),
  ...quiz('choice', '인터뷰', 1, 265, 265, 4, 495, 495, {
    audio: true, opts: ['①', '②', '③', '④', '⑤'],
    hint: '질문 패턴 번호를 고르는 문제야. ①은 A, ②는 B, ③은 C, ④는 D, ⑤는 E로 답해.',
  }),
  ...quiz('speak', '인터뷰', 2, 268, 269, 4, 495, 497, { audio: true }),
  // 설명 쪽의 예제
  ...example('ex', 'text', [
    ['단어 완성 예제', 10, 10, 1, 10, 11, 11],
    ['단어 완성 예제', 22, 22, 1, 10, 23, 23],
    ['문장 만들기 예제', 178, 178, 1, 1, 179, 179],
    ['문장 만들기 예제', 186, 186, 1, 1, 187, 187],
  ]),
  ...example('ex', 'choice', [
    ['실용문 읽기 예제', 32, 32, 1, 2, 33, 33],
    ['실용문 읽기 예제', 36, 36, 1, 2, 36, 36],
    ['실용문 읽기 예제', 38, 38, 1, 2, 40, 40],
    ['학술 지문 예제', 54, 55, 1, 5, 56, 56],
    ['학술 지문 예제', 61, 61, 1, 2, 61, 61],
    ['학술 지문 예제', 64, 64, 1, 3, 66, 66],
  ]),
  ...example('tip', 'choice', Array.from({ length: 8 }, (_, i): Row => ['학술 지문 예제', 67 + i, 67 + i, 1, i ? 1 : 2, 67 + i, 67 + i])),
  ...example('ex', 'choice', [
    ['응답 고르기 예제', 86, 86, 1, 1, 87, 87],
    ['응답 고르기 예제', 98, 98, 1, 1, 98, 98],
    ['대화 듣기 예제', 114, 115, 1, 2, 116, 116],
    ['대화 듣기 예제', 120, 121, 1, 2, 121, 121],
    ['공지 듣기 예제', 134, 135, 1, 2, 135, 135],
    ['공지 듣기 예제', 138, 139, 1, 2, 139, 139],
    ['강연 듣기 예제', 152, 153, 1, 4, 154, 155],
    ['강연 듣기 예제', 160, 163, 1, 4, 164, 164],
  ], { audio: true }),
  ...example('ex', 'essay', [
    ['이메일 예제', 200, 200, 1, 1, 201, 201],
    ['이메일 예제', 206, 206, 1, 1, 207, 207],
    ['학술 토론 예제', 214, 214, 1, 1, 215, 215],
    ['학술 토론 예제', 220, 220, 1, 1, 221, 221],
  ]),
  // 실전 문제
  ...make('r1', 'text', [
    ['단어 완성 연습', 28, 28, 1, 30, 401, 402],
    ['단어 완성 연습', 29, 29, 31, 60, 402, 403],
    ['단어 완성 연습', 30, 30, 61, 90, 403, 404],
    ['단어 완성 연습', 31, 31, 91, 120, 404, 405],
  ]),
  ...make('r2', 'choice', [
    ['실용문 읽기 연습', 44, 44, 1, 2, 408, 408],
    ['실용문 읽기 연습', 45, 45, 3, 4, 409, 409],
    ['실용문 읽기 연습', 46, 46, 5, 6, 410, 410],
    ['실용문 읽기 연습', 47, 47, 7, 8, 411, 411],
    ['실용문 읽기 연습', 48, 48, 9, 10, 412, 412],
    ['실용문 읽기 연습', 49, 49, 11, 13, 413, 413],
    ['실용문 읽기 연습', 50, 50, 14, 16, 414, 414],
    ['실용문 읽기 연습', 51, 51, 17, 19, 415, 415],
    ['실용문 읽기 연습', 52, 52, 20, 22, 416, 416],
    ['실용문 읽기 연습', 53, 53, 23, 25, 417, 417],
  ]),
  ...make('r3', 'choice', [
    ['학술 지문 연습', 76, 77, 1, 5, 421, 422],
    ['학술 지문 연습', 78, 79, 6, 10, 422, 423],
    ['학술 지문 연습', 80, 81, 11, 15, 423, 424],
    ['학술 지문 연습', 82, 83, 16, 20, 424, 425],
  ]),
  ...make('l1', 'choice', [
    ['응답 고르기 연습', 106, 107, 1, 6, 429, 430],
    ['응답 고르기 연습', 108, 109, 7, 12, 430, 431],
    ['응답 고르기 연습', 110, 111, 13, 18, 431, 432],
    ['응답 고르기 연습', 112, 113, 19, 24, 432, 433],
  ], { audio: true }),
  ...make('l2', 'choice', pairs('대화 듣기 연습', 124, 434), { audio: true }),
  ...make('l3', 'choice', pairs('공지 듣기 연습', 142, 444), { audio: true }),
  ...make('l4', 'choice', [
    ['강연 듣기 연습', 166, 167, 1, 4, 454, 455],
    ['강연 듣기 연습', 168, 169, 5, 8, 456, 457],
    ['강연 듣기 연습', 170, 171, 9, 12, 458, 459],
    ['강연 듣기 연습', 172, 173, 13, 16, 460, 461],
    ['강연 듣기 연습', 174, 175, 17, 20, 462, 463],
  ], { audio: true }),
  ...make('w1', 'text', Array.from({ length: 10 }, (_, i): Row => ['문장 만들기 연습', 190 + i, 190 + i, i * 3 + 1, i * 3 + 3, 466 + Math.min(3, Math.floor(i / 2.5)), Math.min(469, 467 + Math.floor(i / 2.5))])),
  ...make('w2', 'essay', [
    ['이메일 쓰기 연습', 210, 210, 1, 1, 472, 473],
    ['이메일 쓰기 연습', 211, 211, 2, 2, 474, 475],
    ['이메일 쓰기 연습', 212, 212, 3, 3, 476, 477],
    ['이메일 쓰기 연습', 213, 213, 4, 4, 478, 479],
  ]),
  ...make('w3', 'essay', [
    ['학술 토론 연습', 224, 224, 1, 1, 482, 483],
    ['학술 토론 연습', 225, 225, 2, 2, 484, 485],
    ['학술 토론 연습', 226, 226, 3, 3, 486, 487],
    ['학술 토론 연습', 227, 227, 4, 4, 488, 489],
  ]),
  ...make('s1', 'speak', [
    ['따라 말하기 연습', 242, 245, 1, 7, 492, 492],
    ['따라 말하기 연습', 246, 249, 8, 14, 492, 493],
    ['따라 말하기 연습', 250, 253, 15, 21, 493, 493],
    ['따라 말하기 연습', 254, 257, 22, 28, 494, 494],
  ], { audio: true }),
  ...make('s2', 'speak', [
    ['인터뷰 연습', 274, 275, 1, 4, 498, 499],
    ['인터뷰 연습', 276, 277, 5, 8, 500, 501],
    ['인터뷰 연습', 278, 279, 9, 12, 502, 503],
    ['인터뷰 연습', 280, 281, 13, 16, 504, 505],
  ], { audio: true }),
  ...make('t1', 'choice', [
    ['모의 1회 읽기 모듈 1', 285, 294, 1, 20, 506, 509],
    ['모의 1회 읽기 모듈 2', 296, 305, 1, 20, 510, 513],
  ], { textQ: [1, 10] }),
  ...make('t1', 'choice', [
    ['모의 1회 듣기 모듈 1', 307, 314, 1, 18, 514, 520],
    ['모의 1회 듣기 모듈 2', 316, 322, 1, 16, 521, 526],
  ], { audio: true }),
  ...make('t1', 'text', [['모의 1회 문장 만들기', 324, 327, 1, 10, 527, 529]]),
  ...make('t1', 'essay', [
    ['모의 1회 이메일', 328, 328, 1, 1, 527, 530],
    ['모의 1회 학술 토론', 329, 329, 1, 1, 528, 531],
  ]),
  ...make('t1', 'speak', [
    ['모의 1회 따라 말하기', 331, 334, 1, 7, 532, 532],
    ['모의 1회 인터뷰', 335, 337, 8, 11, 532, 534],
  ], { audio: true }),
  ...make('t2', 'choice', [
    ['모의 2회 읽기 모듈 1', 341, 350, 1, 20, 535, 538],
    ['모의 2회 읽기 모듈 2', 352, 361, 1, 20, 539, 542],
  ], { textQ: [1, 10] }),
  ...make('t2', 'choice', [
    ['모의 2회 듣기 모듈 1', 363, 370, 1, 18, 543, 548],
    ['모의 2회 듣기 모듈 2', 372, 378, 1, 16, 549, 554],
  ], { audio: true }),
  ...make('t2', 'text', [['모의 2회 문장 만들기', 380, 383, 1, 10, 555, 557]]),
  ...make('t2', 'essay', [
    ['모의 2회 이메일', 384, 384, 1, 1, 555, 558],
    ['모의 2회 학술 토론', 385, 385, 1, 1, 556, 559],
  ]),
  ...make('t2', 'speak', [
    ['모의 2회 따라 말하기', 387, 390, 1, 7, 560, 560],
    ['모의 2회 인터뷰', 391, 393, 8, 11, 560, 562],
  ], { audio: true }),
]

interface Chapter {
  group: string
  items: { label: string; page: number }[]
}
/** 바로가기 (처음 쪽) */
export const CHAPTERS: Chapter[] = [
  { group: '시작', items: [{ label: '시험 안내', page: 3 }, { label: '학습 계획표', page: 7 }] },
  {
    group: '📖 읽기',
    items: [
      { label: '단어 완성 기초', page: 10 }, { label: '단어 완성 문제', page: 28 },
      { label: '실용문 기초', page: 32 }, { label: '실용문 문제', page: 44 },
      { label: '학술 지문 기초', page: 54 }, { label: '학술 지문 문제', page: 76 },
    ],
  },
  {
    group: '🎧 듣기',
    items: [
      { label: '응답 고르기 기초', page: 86 }, { label: '응답 고르기 문제', page: 106 },
      { label: '대화 기초', page: 114 }, { label: '대화 문제', page: 124 },
      { label: '공지 기초', page: 134 }, { label: '공지 문제', page: 142 },
      { label: '강연 기초', page: 152 }, { label: '강연 문제', page: 166 },
    ],
  },
  {
    group: '✍️ 쓰기',
    items: [
      { label: '문장 만들기 기초', page: 178 }, { label: '문장 만들기 문제', page: 190 },
      { label: '이메일 기초', page: 200 }, { label: '이메일 문제', page: 210 },
      { label: '학술 토론 기초', page: 214 }, { label: '학술 토론 문제', page: 224 },
    ],
  },
  {
    group: '🗣️ 말하기',
    items: [
      { label: '따라 말하기 기초', page: 230 }, { label: '따라 말하기 문제', page: 242 },
      { label: '인터뷰 기초', page: 258 }, { label: '인터뷰 문제', page: 274 },
    ],
  },
  {
    group: '🏁 모의 1회',
    items: [
      { label: '읽기', page: 285 }, { label: '듣기', page: 307 }, { label: '쓰기', page: 324 }, { label: '말하기', page: 331 },
    ],
  },
  {
    group: '🏁 모의 2회',
    items: [
      { label: '읽기', page: 341 }, { label: '듣기', page: 363 }, { label: '쓰기', page: 380 }, { label: '말하기', page: 387 },
    ],
  },
  {
    group: '✅ 정답·해설',
    items: [
      { label: '읽기', page: 397 }, { label: '듣기', page: 426 }, { label: '쓰기', page: 464 }, { label: '말하기', page: 490 },
      { label: '모의 1회', page: 506 }, { label: '모의 2회', page: 535 },
    ],
  },
]

let fitted: { turn: number; units: BookUnit[]; chapters: Chapter[] } | null = null
/** 지금 연 PDF의 쪽 번호로 바꾼 표. 같은 책이면 늘 같은 객체를 준다 */
function fit() {
  if (fitted?.turn !== mapTurn())
    fitted = {
      turn: mapTurn(),
      units: UNITS.map((u) => ({ ...u, from: filePage(u.from), to: filePage(u.to), ans: [filePage(u.ans[0]), filePage(u.ans[1])] })),
      chapters: CHAPTERS.map((g) => ({ ...g, items: g.items.map((i) => ({ ...i, page: filePage(i.page) })) })),
    }
  return fitted
}
export const bookUnits = (): BookUnit[] => fit().units
export const bookChapters = (): Chapter[] => fit().chapters

/** 해설이 문제와 다른 쪽에 있는지 */
export const answersApart = (u: BookUnit) => u.ans[0] > u.to

/** 읽을 내용이 없는 쪽 (영역 표지, 모의고사 안내, 메모장). 진도에서 뺀다 */
export const SKIP_PAGES = new Set([8, 9, 84, 85, 176, 177, 228, 229, 282, 283, 284, 295, 306, 315, 323, 330, 338, 339, 340, 351, 362, 371, 379, 386, 394])

/** AI에게 이 단원의 어느 문제를 볼지 알려 주는 말 */
export function unitHint(u: BookUnit): string {
  return [
    u.skill && `문제 쪽에서는 "QUIZ" 칸의 문제만 봐. 해설 쪽에서는 "QUIZ Basic Skill ${u.skill}" 부분만 봐.`,
    u.example && '영어 문제 상자의 문제만 봐. 아래에서 설명하려고 다시 보여 주는 같은 문제는 세지 마. 정답은 설명, 표시, 정답 칸에서 확인해.',
    `번호가 인쇄되지 않은 문제는 나오는 순서대로 ${u.q[0]}번부터 세.`,
    u.hint,
  ]
    .filter(Boolean)
    .join(' ')
}

/** 책 종이에 인쇄된 쪽 번호 */
export function printedPage(file: number): string | null {
  const p = bookPage(file)
  if (p >= 3 && p <= 393) return `${p + 6}쪽`
  if (p >= 397 && p <= KNOWN_PAGES) return `해설 ${p - 395}쪽`
  return null
}

const pad = (n: number) => String(n).padStart(2, '0')
/** 한 쪽에 두 개씩 이어지는 소리 (첫 쪽에는 1번만) */
const oneThenTwo = (page: number, start: number, first: number) => (page === start ? [first] : [first + (page - start) * 2 - 1, first + (page - start) * 2])

/** 그 쪽에 인쇄된 음성 이름. '_'로 끝나면 그 이름으로 시작하는 음성 전부 */
export function trackNames(file: number): string[] {
  const p = bookPage(file)
  const inR = (a: number, b: number) => p >= a && p <= b
  if (p === 86) return ['L1_01_01']
  if (p === 89) return ['L1_01_04', 'L1_01_05', 'L1_01_06']
  if (p === 93 || p === 95 || p === 97) return [`L1_01_${12 + (p - 93) / 2}`]
  if (inR(87, 97)) return ['L1_01_']
  if (p === 98) return ['L1_02']
  if (inR(106, 113)) return [1, 2, 3].map((k) => `L1_02_${pad((p - 106) * 3 + k)}`)
  if (inR(114, 117)) return ['L2_01']
  if (inR(120, 121)) return ['L2_02']
  if (inR(124, 133)) return [`L2_02_${pad((p - 124) * 2 + 1)}${pad((p - 124) * 2 + 2)}`]
  if (inR(134, 137)) return ['L3_01']
  if (inR(138, 139)) return ['L3_02']
  if (inR(142, 151)) return [`L3_02_${pad((p - 142) * 2 + 1)}${pad((p - 142) * 2 + 2)}`]
  if (inR(152, 159)) return ['L4_01']
  if (inR(160, 163)) return ['L4_02']
  if (inR(166, 175)) {
    const s = Math.floor((p - 166) / 2) * 4
    return [`L4_02_${pad(s + 1)}${pad(s + 4)}`]
  }
  if (p === 235) return [2, 3, 4, 5, 6].map((k) => `S1_01_${pad(k)}`)
  if (inR(230, 235)) return ['S1_01_']
  for (const [start, first] of [[242, 1], [246, 8], [250, 15], [254, 22]] as const)
    if (inR(start, start + 3)) return oneThenTwo(p, start, first).map((n) => `S1_02_${pad(n)}`)
  if (p === 265) return [5, 6, 7, 8].map((k) => `S2_01_${pad(k)}`)
  if (inR(268, 269)) return [1, 2].map((k) => `S2_01_${pad(8 + (p - 268) * 2 + k)}`)
  if (inR(258, 269)) return ['S2_01_']
  if (inR(274, 281)) return [1, 2].map((k) => `S2_02_${pad((p - 274) * 2 + k)}`)
  for (const [t, l1, l2, s] of [['T1', 307, 316, 331], ['T2', 363, 372, 387]] as const) {
    if (inR(l1, l1 + 1)) return [1, 2, 3].map((k) => `${t}_L1_${pad((p - l1) * 3 + k)}`)
    if (p === l1 + 2) return [`${t}_L1_07`, `${t}_L1_08`]
    if (inR(l1 + 3, l1 + 7)) return [`${t}_L1_${['0910', '1112', '1314', '1518', '1518'][p - l1 - 3]}`]
    if (inR(l2, l2 + 1)) return [1, 2, 3].map((k) => `${t}_L2_${pad((p - l2) * 3 + k)}`)
    if (p === l2 + 2) return [`${t}_L2_07`, `${t}_L2_08`]
    if (inR(l2 + 3, l2 + 6)) return [`${t}_L2_${['0910', '1112', '1316', '1316'][p - l2 - 3]}`]
    if (inR(s, s + 3)) return oneThenTwo(p, s, 1).map((n) => `${t}_S_${pad(n)}`)
    if (inR(s + 5, s + 6)) return [1, 2].map((k) => `${t}_S_${pad((p - s - 5) * 2 + 7 + k)}`)
  }
  return []
}

/**
 * 이 책의 음성 묶음인지. 이름이 같은 다른 책(T1_L1_01 등) 음성을 잘못 틀어 주지 않도록,
 * 이 책에만 있는 이름이 있을 때만 쪽에 맞춰 준다.
 */
export function isBookAudio(names: string[]): boolean {
  return names.some((n) => /^L1_02_\d\d$/i.test(n))
}

export function unitAt(p: number): BookUnit | null {
  return bookUnits().find((u) => p >= u.from && p <= u.to) ?? null
}
