/** 유형별 공략 (2026년 개정 토플 12가지 유형). 설명과 예문은 모두 직접 썼다. */

export type GuideSection = 'reading' | 'listening' | 'writing' | 'speaking'

export interface GuideItem {
  id: string
  section: GuideSection
  name: string
  en: string
  /** 시험에서 어떻게 나오는지 */
  what: string
  steps: string[]
  traps: string[]
  example: string
  /** 연습하러 가기 */
  link: { href: string; label: string }
}

export const EXAM_ROWS: { section: string; time: string; count: string; parts: string }[] = [
  { section: '읽기', time: '약 30분', count: '최대 50문제', parts: '모듈 2개. 단어 완성 → 실용문 → 학술 지문' },
  { section: '듣기', time: '약 30분', count: '최대 47문제', parts: '모듈 2개. 응답 고르기 → 대화 → 공지 → 강연' },
  { section: '쓰기', time: '약 23분', count: '12문제', parts: '문장 만들기 10개(약 6분), 이메일 7분, 학술 토론 10분' },
  { section: '말하기', time: '약 8분', count: '11문제', parts: '듣고 따라 말하기 7문장, 인터뷰 4문제(각 45초)' },
]

export const GUIDE: GuideItem[] = [
  {
    id: 'words', section: 'reading', name: '단어 완성', en: 'Complete the Words',
    what: '70~100단어 문단에서 단어 10개의 뒤쪽 글자가 지워져 있어요. 첫 문장과 마지막 문장은 온전하게 나와요.',
    steps: [
      '온전한 첫 문장과 마지막 문장을 먼저 읽고 무엇에 대한 글인지 잡아요.',
      '쉬운 것부터 채워요. th__은 the·they·this·that, o_는 of·on·or처럼 후보가 몇 개뿐이에요.',
      '빈칸 자리의 품사를 생각해요. a/the 뒤는 명사, 주어 뒤는 동사, 명사 앞은 형용사예요.',
      '끝 글자를 확인해요. 복수 -s, 과거 -ed, 부사 -ly, 명사 -tion·-ment를 빼먹기 쉬워요.',
      '다 채운 뒤 문단을 처음부터 소리 없이 읽으며 어색한 곳을 고쳐요.',
    ],
    traps: ['앞의 명사가 단수인지 복수인지에 따라 it / they, its / their가 달라져요.', '모르는 단어에 오래 멈추지 말아요. 글자를 짐작해서라도 채우고 넘어가요.'],
    example: 'Bees collect nectar from flowers. Th__ carry i_ back t_ the hive.\n→ They(벌들이) · it(꿀을) · to(벌집으로). 대명사가 앞의 무엇을 가리키는지 보면 풀려요.',
    link: { href: '#/reading?tab=words', label: '단어 완성 연습' },
  },
  {
    id: 'daily', section: 'reading', name: '실용문', en: 'Read in Daily Life',
    what: '공지, 이메일, 문자, 광고, 시간표 같은 짧은 글에 2~3문제가 딸려 나와요.',
    steps: [
      '글의 종류와 제목, 받는 사람부터 봐요. 누가 누구에게 왜 썼는지가 첫 문제로 자주 나와요.',
      '질문을 읽고 열쇠가 되는 말(날짜, 장소, 사람)을 정해요.',
      '글을 훑어 그 말이 나온 곳만 자세히 읽어요.',
      '보기는 본문과 다른 말로 바뀌어 있어요. free of charge → at no cost처럼 뜻이 같은 것을 골라요.',
    ],
    traps: ['별표(*), only, except, unless가 붙은 작은 조건이 정답을 가르는 경우가 많아요.', '문자에서는 Actually, instead 뒤에서 계획이 바뀌어요. 처음 말만 보고 고르면 틀려요.'],
    example: '“Pool closed for cleaning. Members may use the Oak Street pool at no extra charge.”\nQ. What can members do? → Swim at another location. (다른 곳에서 수영하기)',
    link: { href: '#/reading?tab=daily', label: '실용문 연습' },
  },
  {
    id: 'academic', section: 'reading', name: '학술 지문', en: 'Read an Academic Passage',
    what: '역사, 과학, 예술, 경제 같은 주제의 200단어 안팎 지문에 5문제가 나와요.',
    steps: [
      '문단마다 첫 문장을 천천히 읽고 한국어 한 줄로 요지를 말해 봐요.',
      '주제 문제는 모든 문단을 덮는 보기를 골라요. 한 문단에만 나온 내용은 오답이에요.',
      '어휘 문제는 보기를 그 자리에 넣어 뜻이 통하는지 확인해요. 사전 뜻보다 문맥이 먼저예요.',
      '“왜 언급했나” 문제는 바로 앞 문장을 봐요. 예시는 앞 문장의 주장을 돕기 위해 나와요.',
      'NOT 문제는 본문에서 확인되는 보기를 하나씩 지워요.',
    ],
    traps: ['본문 단어를 그대로 쓴 보기가 오히려 함정일 때가 많아요.', 'all, never, only처럼 너무 센 말이 들어간 보기를 의심해요.', '추론 문제도 상상이 아니라 본문 근거 한 줄이 있어야 해요.'],
    example: '“Unlike bones, footprints show how an animal moved.”\nQ. 추론할 수 있는 것은? → Bones alone cannot reveal an animal\'s movement.',
    link: { href: '#/reading?tab=academic', label: '학술 지문 연습' },
  },
  {
    id: 'response', section: 'listening', name: '응답 고르기', en: 'Listen and Choose a Response',
    what: '한 문장을 듣고 가장 자연스러운 대답을 골라요. 문장은 화면에 나오지 않고 한 번만 들려요.',
    steps: [
      '첫 단어에 집중해요. Who인지 When인지 Where인지만 잡아도 보기 절반이 지워져요.',
      '새 토플은 곧바로 답하지 않는 정답이 많아요. “확인해 볼게”, “아직 안 정해졌어”, “톰한테 물어봐”를 눈여겨봐요.',
      '평서문이 나오면 그 말을 한 이유를 생각해요. 문제를 말했으면 해결책이나 공감이 정답이에요.',
    ],
    traps: ['들은 단어가 그대로 또는 비슷한 소리로 나온 보기(copy / coffee)는 대개 함정이에요.', 'Who, When 같은 질문에 Yes/No로 시작하는 보기는 지워요.', 'Why don\'t we ~?는 이유가 아니라 제안이에요.'],
    example: '“When will the results be posted?”\n✗ They posted a letter. (단어 반복)\n✓ The professor hasn\'t finished grading. (채점이 안 끝났다 = 아직 모른다)',
    link: { href: '#/listening?tab=response', label: '응답 고르기 연습' },
  },
  {
    id: 'conversation', section: 'listening', name: '대화', en: 'Listen to a Conversation',
    what: '학교나 일상에서 두 사람이 나누는 짧은 대화를 듣고 2문제쯤 풀어요.',
    steps: [
      '첫 두 마디에서 두 사람이 누구이고 무엇이 문제인지 잡아요.',
      '대부분 “문제 → 제안 → 결정” 순서예요. 제안(You could, How about, Why don\'t you)에 귀를 세워요.',
      '마지막 말이 “다음에 할 일” 문제의 답이 되는 경우가 많아요.',
    ],
    traps: ['중간에 계획이 바뀌면 나중 것이 정답이에요.', 'swamped(아주 바쁜), out of order(고장 난) 같은 표현은 글자 그대로 옮기면 안 돼요.'],
    example: 'A: The printer\'s out of ink again.\nB: There\'s one on the third floor you can use.\nQ. 여자가 제안한 것은? → Using a different printer',
    link: { href: '#/listening?tab=talk', label: '긴 듣기 연습' },
  },
  {
    id: 'announcement', section: 'listening', name: '공지', en: 'Listen to an Announcement',
    what: '교실, 캠퍼스, 역 같은 곳의 안내 방송을 듣고 2문제쯤 풀어요.',
    steps: [
      '“인사 → 무엇에 대한 공지인지 → 세부 내용 → 부탁” 순서로 흘러가요.',
      '바뀐 것과 그대로인 것을 나눠 적어요. (장소 X→Y, 시간 그대로)',
      '마지막에 듣는 사람이 해야 할 일(please, make sure, don\'t forget)을 꼭 잡아요.',
    ],
    traps: ['not A but B, B instead of A에서 A를 고르는 실수가 흔해요.', '숫자가 여러 개 나오면 각각 무엇의 숫자인지 같이 적어요.'],
    example: '“We\'ll meet in the library, not in our usual room.”\nQ. 무엇이 바뀌었나? → The location of the class',
    link: { href: '#/listening?tab=talk', label: '긴 듣기 연습' },
  },
  {
    id: 'talk', section: 'listening', name: '학술 강연', en: 'Listen to an Academic Talk',
    what: '교수가 한 주제를 설명하는 1~2분 강연을 듣고 4문제쯤 풀어요.',
    steps: [
      '“Today we\'ll talk about ~”나 첫 질문에서 주제를 잡아요.',
      '일상 이야기로 시작하면 곧 나올 개념을 소개하려는 예시예요.',
      'but, however, actually 뒤가 진짜 하고 싶은 말이에요.',
      '받아쓰기하듯 다 적지 말고 핵심어와 화살표만 적어요.',
    ],
    traps: ['예시로 나온 것을 주제로 고르지 않게 조심해요.', '교수가 스스로 묻고 답하는 곳은 거의 문제로 나와요.'],
    example: '메모 줄이기: → 결과 · ↑ 늘다 · ↓ 줄다 · b/c 때문에 · w/ 함께 · ex 예시 · ≠ 다르다\n“Leaves fall because the tree needs to save water.” → 잎↓ b/c 물 save',
    link: { href: '#/listening?tab=talk', label: '긴 듣기 연습' },
  },
  {
    id: 'build', section: 'writing', name: '문장 만들기', en: 'Build a Sentence',
    what: '섞인 단어 카드를 순서대로 놓아 대답 문장을 완성해요. 10문제에 약 6분이라 한 문제에 35초쯤이에요.',
    steps: [
      '끝 문장부호를 먼저 봐요. 물음표면 Do you know, Can you tell me 같은 시작을 찾아요.',
      '주어와 동사를 먼저 놓고 나머지를 붙여요.',
      '간접 의문문은 의문사 뒤가 “주어 + 동사” 순서예요. (where the station is)',
      '명사 뒤에 주어 + 동사가 또 오면 앞 명사를 꾸미는 말이에요. (the book I bought)',
    ],
    traps: ['안 쓰는 카드가 섞여 있어요. do/does/did가 남으면 간접 의문문일 가능성이 커요.', '주어와 동사 사이가 멀 때 단수·복수를 다시 확인해요.'],
    example: '✗ Do you know when does the store open?\n✓ Do you know when the store opens?',
    link: { href: '#/writing', label: '문장 만들기 연습' },
  },
  {
    id: 'email', section: 'writing', name: '이메일 쓰기', en: 'Write an Email',
    what: '상황과 꼭 넣을 내용 3가지가 주어져요. 7분 동안 100단어 넘게 쓰는 걸 목표로 해요.',
    steps: [
      '받는 사람을 보고 말투를 정해요. 교수님이면 Dear Professor ~, 친구면 Hi ~.',
      '첫 문장에 쓰는 이유를 바로 말해요.',
      '세 가지 내용마다 2~3문장씩 써요. 한 문장은 사실, 한 문장은 자세한 설명이에요.',
      '맺음말과 이름을 쓰고, 마지막 1분은 주어·동사, 관사, 철자를 봐요.',
    ],
    traps: ['세 가지 중 하나라도 빠지면 점수가 크게 깎여요. 쓰면서 하나씩 지워요.', '항의하는 메일도 I would appreciate it if ~처럼 정중하게 써요.'],
    example: '밋밋한 문장: The room was bad.\n자세한 문장: The heater did not work, so I had to sleep in my coat for two nights.',
    link: { href: '#/writing?tab=compose', label: '이메일 쓰기 연습' },
  },
  {
    id: 'discussion', section: 'writing', name: '학술 토론', en: 'Write for an Academic Discussion',
    what: '교수의 질문과 두 학생의 글을 읽고 10분 동안 내 의견을 100단어 넘게 써요.',
    steps: [
      '1분 동안 생각을 정해요. 마음이 가는 쪽보다 구체적인 예가 떠오르는 쪽을 골라요.',
      '두 학생 중 한 명의 말을 짧게 받아 주고 내 의견을 분명히 밝혀요.',
      '두 학생이 말하지 않은 새 이유를 하나 들어요.',
      '내 경험이나 구체적인 상황을 예로 들고, 그래서 어떻게 됐는지까지 써요.',
      '한 문장으로 마무리해요.',
    ],
    traps: ['다른 학생의 말을 되풀이하기만 하면 점수가 안 나와요.', '이유를 세 개 늘어놓는 것보다 하나를 깊이 쓰는 편이 나아요.'],
    example: 'Victor makes a good point about teamwork, but I still think working from home is better. When my sister started working from home, she used the two hours she had spent on the bus to take an online course.',
    link: { href: '#/writing?tab=discussion', label: '학술 토론 연습' },
  },
  {
    id: 'repeat', section: 'speaking', name: '듣고 따라 말하기', en: 'Listen and Repeat',
    what: '한 장소를 안내하는 문장 7개를 듣고 그대로 말해요. 점점 길어지고 문장마다 8~12초를 줘요.',
    steps: [
      '소리가 아니라 뜻으로 기억해요. “학생은 / 표를 살 수 있다 / 입구에서”처럼 덩어리로 묶어요.',
      '화면의 그림에서 지금 어디를 말하는지 찾으면 장소 단어를 잊지 않아요.',
      '듣자마자 같은 억양으로 바로 시작해요.',
      '중간을 잊었으면 멈추지 말고 끝까지 문장을 완성해요.',
    ],
    traps: ['끝소리 -s, -ed와 a/the가 가장 많이 빠져요.', '너무 빨리 말하면 단어가 뭉개져요. 또박또박이 먼저예요.'],
    example: 'If you lose your card, / please go to the front desk / on the first floor.\n→ 세 덩어리로 끊어 “잃어버리면 / 안내 데스크로 / 1층” 그림을 떠올려요.',
    link: { href: '#/speaking', label: '따라 말하기 연습' },
  },
  {
    id: 'interview', section: 'speaking', name: '인터뷰', en: 'Take an Interview',
    what: '면접관이 한 주제로 4가지를 물어요. 준비 시간 없이 45초씩 대답해요.',
    steps: [
      '질문은 보통 습관 → 묘사 → 경험이나 가정 → 의견 순서로 어려워져요.',
      '첫 문장에서 바로 답해요. 그다음 이유 → 예 → 한 줄 마무리로 45초를 채워요.',
      '시제를 맞춰요. 습관은 현재, 경험은 과거, If you could ~는 I would ~예요.',
      '할 말이 막히면 For example, one time ~으로 내 이야기를 시작해요.',
    ],
    traps: ['외운 답을 그대로 말하면 질문에서 벗어나기 쉬워요.', '짧은 침묵은 괜찮아요. Let me think은 한 번만 써요.', '듣기 좋은 말보다 구체적인 말(이름, 숫자, 장소)이 점수를 올려요.'],
    example: 'Q. Do you prefer studying alone or with friends?\nI prefer studying alone. (답) I focus better when it\'s quiet. (이유) Last month, I studied with three friends, and we ended up talking about movies for an hour. (예) So now I go to the library by myself. (마무리)',
    link: { href: '#/speaking?tab=interview', label: 'AI 인터뷰 연습' },
  },
]
