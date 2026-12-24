/**
 * 실전 모의고사 (2026년 새 토플 형식, 직접 작성한 문제).
 * 구성·길이·난이도는 ETS 공식 모의고사(2026.1.21 시행 형식)를 따랐고, 문제 내용은 모두 새로 썼다.
 *
 * 읽기: 모듈 2개 × (빈칸 단어 완성 10 + 일상 글 5문제 + 학술 지문 5문제)
 * 듣기: 모듈 1 (응답 고르기 8 + 대화 2개 + 공지 1개 + 강의 1개 = 18), 모듈 2 (8 + 대화 1 + 공지 1 + 강의 1 = 16)
 * 쓰기: 문장 만들기 10 + 이메일 7분 + 학술 토론 10분
 * 말하기: 듣고 따라 말하기 7 + 인터뷰 4
 *
 * 빈칸 단어 완성 표기: {보이는 앞부분|채울 글자}
 */

export interface MC {
  q: string
  options: string[]
  answer: number
  /** 한국어 해설 */
  why: string
}

export type ReadingSet =
  | { kind: 'words'; text: string }
  | {
      kind: 'daily'
      label: string
      format: 'notice' | 'email' | 'post' | 'text' | 'schedule'
      title?: string
      meta?: { k: string; v: string }[]
      body: string
      questions: MC[]
    }
  | { kind: 'academic'; title: string; body: string; questions: MC[] }

export interface Line {
  s: string
  t: string
}

export type ListeningSet =
  | { kind: 'response'; speaker: 'Man' | 'Woman'; line: string; options: string[]; answer: number; why: string }
  | { kind: 'conversation' | 'announcement' | 'talk'; intro: string; lines: Line[]; questions: MC[] }

export interface BuildItem {
  context: string
  before?: string
  /** 올바른 순서의 단어 덩어리 */
  chunks: string[]
  /** 뒤에 붙는 고정 부분 (마침표·물음표 포함) */
  after: string
  /** 안 쓰는 함정 덩어리 */
  extra?: string
  ko: string
}

/** 섹션별 제한 시간(초). repeat는 따라 말하기 문장마다 다르다 */
export interface MockTiming {
  readingModule: number
  listeningModule: number
  build: number
  email: number
  discussion: number
  repeat: number[]
  interviewSec: number
}

export interface MockTest {
  id: string
  title: string
  /** 미니 모의고사 목록에 보이는 소재 */
  topic?: string
  /** 미니 모의고사 (영역마다 3문제) */
  mini?: boolean
  /** 정하지 않으면 실전 시간(MOCK_TIME) */
  time?: MockTiming
  reading: { modules: ReadingSet[][] }
  listening: { modules: ListeningSet[][] }
  writing: {
    build: BuildItem[]
    email: { situation: string; points: string[]; to: string; subject: string }
    discussion: { course: string; professor: string; posts: { name: string; text: string }[] }
  }
  speaking: {
    repeat: { setting: string; speaker: string; lines: string[]; ko?: string[] }
    interview: { setting: string; questions: string[] }
  }
}

const mc = (q: string, options: string[], answer: number, why: string): MC => ({ q, options, answer, why })

/* ───────────────────────── 모의고사 1 ───────────────────────── */

const TEST1: MockTest = {
  id: 'mock1',
  title: '실전 모의고사 1',
  reading: {
    modules: [
      [
        {
          kind: 'words',
          text:
            'Honeybees are well known for making honey, but their most important job may be pollination. ' +
            'When a {b|ee} visits a {flo|wer}, {pol|len} sticks {t|o} its {bo|dy}. When {i|t} flies {t|o} the {ne|xt} flower, {so|me} of {th|at} pollen is left behind. ' +
            'This simple process allows many fruits and vegetables to grow.',
        },
        {
          kind: 'daily',
          label: '공지문 읽기',
          format: 'notice',
          title: 'Riverside Public Library',
          body:
            'Starting May 1, the library will open at 10:00 a.m. instead of 9:00 a.m. on weekdays. ' +
            'Closing time will remain 8:00 p.m. Book returns can still be made 24 hours a day using the drop box next to the main entrance.',
          questions: [
            mc('What is changing at the library?', ['Its closing time', 'Its weekday opening time', 'The location of the drop box', 'The rules for borrowing books'], 1,
              '“will open at 10:00 a.m. instead of 9:00 a.m. on weekdays” → 평일 여는 시간이 바뀐다. 닫는 시간은 그대로(remain)예요.'),
            mc('How can people return books before the library opens?', ['By mailing them to the library', 'By leaving them with a staff member', 'By using a box near the entrance', 'By returning them at another branch'], 2,
              '“using the drop box next to the main entrance” → 입구 옆 반납함. 24시간 가능하다고 했어요.'),
          ],
        },
        {
          kind: 'daily',
          label: '문자 메시지 읽기',
          format: 'text',
          title: 'Group chat: Bio 101 study group',
          body:
            'Daniel: Hey everyone, the room we booked for Thursday is being repainted, so we can\'t use it.\n' +
            'Mina: Oh no. Should we cancel?\n' +
            'Daniel: No need. I reserved study room 3B on the second floor of the science building instead. Same time, 4 p.m.\n' +
            'Mina: Great. I\'ll bring the practice quiz the professor posted.\n' +
            'Daniel: Perfect. Could someone bring a laptop? The room doesn\'t have a screen.',
          questions: [
            mc('Why did the study group\'s plans change?', ['The professor canceled class.', 'Their original room is not available.', 'Daniel cannot come on Thursday.', 'The science building is closed.'], 1,
              '“the room we booked ... is being repainted, so we can\'t use it” → 원래 방을 못 쓴다.'),
            mc('What will Mina bring?', ['A laptop', 'A screen', 'A practice quiz', 'Snacks for the group'], 2,
              '“I\'ll bring the practice quiz” → 연습 퀴즈. 노트북은 Daniel이 누군가에게 부탁한 거예요.'),
            mc('What can be inferred about study room 3B?', ['It is larger than the original room.', 'It does not have a display for presentations.', 'It is in a different city.', 'It must be reserved a week in advance.'], 1,
              '“The room doesn\'t have a screen” → 화면(display)이 없다는 걸 추론할 수 있어요.'),
          ],
        },
        {
          kind: 'academic',
          title: 'Why Leaves Change Color',
          body:
            'In autumn, the leaves of many trees turn from green to bright yellow, orange, and red. For a long time, people assumed that these colors were created in the fall. In fact, some of them are present in the leaf all summer long.\n\n' +
            'Leaves are green because they contain chlorophyll, a pigment that plants use to turn sunlight into food. Chlorophyll is so abundant during the growing season that it hides other pigments, such as yellow and orange carotenoids. As days become shorter and cooler, trees stop producing chlorophyll. When the green fades, the yellow and orange that were there all along become visible.\n\n' +
            'Red is different. The red pigments, called anthocyanins, are actually produced in the fall. Scientists believe these pigments may protect the leaf from strong light while the tree pulls valuable nutrients back into its branches before the leaf drops. This explains why the brightest reds often appear after a series of sunny days and cool nights.',
          questions: [
            mc('What is the passage mainly about?', ['How trees produce food from sunlight', 'The reasons leaves show different colors in autumn', 'Why some trees lose their leaves earlier than others', 'How weather affects the growth of trees'], 1,
              '전체 글이 가을 잎 색(노랑·주황·빨강)이 생기는 이유를 설명해요.'),
            mc('The word “abundant” in the passage is closest in meaning to', ['plentiful', 'valuable', 'visible', 'delicate'], 0,
              'abundant = 풍부한 → plentiful. 엽록소가 많아서 다른 색을 가린다는 뜻이에요.'),
            mc('According to the passage, why are yellow and orange not seen in summer?', ['They are produced only in cold weather.', 'They are covered by large amounts of chlorophyll.', 'They are destroyed by strong sunlight.', 'They move into the branches during summer.'], 1,
              '“Chlorophyll is so abundant ... that it hides other pigments” → 엽록소에 가려진다.'),
            mc('What is true about anthocyanins?', ['They are present in leaves all summer.', 'They give leaves their green color.', 'They are made by the tree in the fall.', 'They are only found in yellow leaves.'], 2,
              '“The red pigments, called anthocyanins, are actually produced in the fall.” → 가을에 만들어진다.'),
            mc('Why does the author mention sunny days and cool nights?', ['To explain when the brightest red colors usually appear', 'To describe the best season for planting trees', 'To show that weather has no effect on leaf color', 'To compare autumn with summer weather'], 0,
              '마지막 문장: 맑은 날과 서늘한 밤 뒤에 가장 선명한 빨강이 나타난다 → 그 시기를 설명하려고.'),
          ],
        },
      ],
      [
        {
          kind: 'words',
          text:
            'Many cities are planting gardens on the roofs of large buildings. ' +
            'These {gar|dens} can {re|duce} the {temp|erature} inside {th|e} building {du|ring} hot {sum|mers}. They {al|so} absorb {rain|water}, {wh|ich} {lo|wers} the risk of flooding. ' +
            'In addition, rooftop gardens provide new homes for birds and insects in crowded urban areas.',
        },
        {
          kind: 'daily',
          label: '이메일 읽기',
          format: 'email',
          meta: [
            { k: 'To', v: 'all-residents@maplehall.edu' },
            { k: 'From', v: 'housing-office@maplehall.edu' },
            { k: 'Subject', v: 'Water shut-off on Wednesday' },
          ],
          body:
            'Dear Maple Hall residents,\n\n' +
            'Plumbers will replace old pipes in the building this Wednesday. As a result, there will be no running water from 9:00 a.m. to 1:00 p.m. ' +
            'Showers in the gym on the first floor of Carter Hall will be available to Maple Hall residents during this time. Please show your student ID at the front desk.\n\n' +
            'We apologize for the inconvenience.\nHousing Office',
          questions: [
            mc('Why was the email sent?', ['To announce new rules for the gym', 'To inform residents about a temporary service interruption', 'To ask residents to report broken pipes', 'To invite residents to a building meeting'], 1,
              '물이 4시간 동안 안 나온다는 안내 → 일시적인 서비스 중단(temporary interruption).'),
            mc('What must residents do to use the showers in Carter Hall?', ['Pay a small fee', 'Register online in advance', 'Present identification', 'Arrive before 9:00 a.m.'], 2,
              '“Please show your student ID” → 신분증을 보여 줘야 해요. present identification = show ID.'),
          ],
        },
        {
          kind: 'daily',
          label: '안내문 읽기',
          format: 'schedule',
          title: 'Campus Bike Share — How It Works',
          body:
            '1. Download the CampusRide app and create an account with your university email.\n' +
            '2. Scan the code on any bike to unlock it.\n' +
            '3. The first 30 minutes of each ride are free. After that, the charge is $1 for every 15 minutes.\n' +
            '4. Return the bike to any campus station. Bikes left outside a station will result in a $10 fee.',
          questions: [
            mc('Who is the information mainly intended for?', ['Bike repair workers', 'University students and staff', 'Tourists visiting the city', 'People who want to sell bikes'], 1,
              '대학 이메일로 가입하고 캠퍼스 정류장에 반납 → 대학 구성원 대상.'),
            mc('How much would a 60-minute ride cost?', ['$1', '$2', '$4', '$10'], 1,
              '처음 30분 무료, 남은 30분은 15분마다 $1 → $2.'),
            mc('What happens if a rider leaves a bike outside a station?', ['The bike is locked for a week.', 'The rider must pay an additional charge.', 'The rider loses the account.', 'The next ride becomes free.'], 1,
              '“will result in a $10 fee” → 추가 요금을 내야 해요.'),
          ],
        },
        {
          kind: 'academic',
          title: 'The Spread of Printing',
          body:
            'Before the fifteenth century, books in Europe were copied by hand. A single copy of a long book could take a skilled writer many months, so books were rare and expensive. Most people never owned one.\n\n' +
            'Around 1450, Johannes Gutenberg developed a printing press that used movable metal type. Individual letters could be arranged to form a page, inked, and pressed onto paper again and again. Once the letters were set, hundreds of identical copies could be produced in the time it once took to copy a few pages by hand.\n\n' +
            'The effects were dramatic. Within fifty years, printing shops had appeared in more than two hundred European cities. Because books became cheaper, more people learned to read, and new ideas in science and religion spread far more quickly than before. Some historians argue that the printing press did not simply record history; it changed its direction.',
          questions: [
            mc('What is the main idea of the passage?', ['Hand-copied books were more beautiful than printed ones.', 'Gutenberg\'s printing press greatly changed how information spread.', 'Printing shops were first opened in large cities.', 'Few people could read before the fifteenth century.'], 1,
              '인쇄기의 등장과 그 영향(책값 하락, 사상의 빠른 확산)이 중심 내용이에요.'),
            mc('According to the passage, why were books expensive before 1450?', ['Paper was difficult to find.', 'Only religious leaders were allowed to own them.', 'Copying them by hand took a long time.', 'Writers charged high fees for their stories.'], 2,
              '“A single copy ... could take a skilled writer many months” → 손으로 베끼는 데 오래 걸려서.'),
            mc('The word “identical” in the passage is closest in meaning to', ['exactly the same', 'very large', 'carefully colored', 'easily damaged'], 0,
              'identical = 똑같은 → exactly the same.'),
            mc('Which of the following is NOT mentioned as a result of printing?', ['Books became less expensive.', 'More people learned to read.', 'Hand copying became illegal.', 'New ideas spread more quickly.'], 2,
              '손으로 베끼는 게 금지됐다는 말은 없어요. 나머지는 3문단에 나와요.'),
            mc('What does the author suggest in the final sentence?', ['Historians disagree about when printing began.', 'The printing press had a major influence on historical events.', 'Printed books contained many historical errors.', 'History books were the first to be printed.'], 1,
              '“it changed its direction” → 역사의 흐름 자체를 바꿀 만큼 큰 영향을 줬다는 뜻.'),
          ],
        },
      ],
    ],
  },
  listening: {
    modules: [
      [
        { kind: 'response', speaker: 'Woman', line: 'Weren\'t you supposed to meet your advisor this morning?', options: ['Yes, but she rescheduled for tomorrow.', 'I\'d recommend the morning class.', 'No, it\'s across the street.', 'The advisor is very helpful.'], answer: 0, why: '약속이 있지 않았냐고 묻는 말 → “네, 그런데 내일로 바뀌었어요”가 자연스러워요.' },
        { kind: 'response', speaker: 'Man', line: 'Where can I print my essay?', options: ['About ten pages.', 'There\'s a printer in the computer lab.', 'I already read it.', 'Before Friday.'], answer: 1, why: 'Where → 장소로 답해야 해요. 컴퓨터실에 프린터가 있다.' },
        { kind: 'response', speaker: 'Woman', line: 'How long does it take to get to the airport?', options: ['By taxi.', 'At six o\'clock.', 'About forty minutes without traffic.', 'It\'s a big airport.'], answer: 2, why: 'How long → 걸리는 시간. 교통수단(By taxi)과 헷갈리지 마세요.' },
        { kind: 'response', speaker: 'Man', line: 'I can\'t find my umbrella anywhere.', options: ['Did you check by the front door?', 'It\'s supposed to rain today.', 'I don\'t have any money.', 'Yes, it\'s very sunny.'], answer: 0, why: '우산을 못 찾겠다 → “현관 쪽은 찾아봤어?”라고 도와주는 답.' },
        { kind: 'response', speaker: 'Woman', line: 'Would you mind closing the window?', options: ['Yes, it\'s a nice view.', 'Not at all.', 'I opened it last week.', 'It\'s on the third floor.'], answer: 1, why: 'Would you mind ~? 에 “괜찮아요(해 줄게요)”는 Not at all. 헷갈리기 쉬운 표현이에요.' },
        { kind: 'response', speaker: 'Man', line: 'Has the bookstore received the new textbooks yet?', options: ['It\'s next to the café.', 'I prefer used books.', 'They\'re expected on Monday.', 'Twenty dollars each.'], answer: 2, why: '아직 들어왔냐 → “월요일에 들어올 예정이에요”가 답.' },
        { kind: 'response', speaker: 'Woman', line: 'Let\'s grab lunch after the lecture.', options: ['Sounds good. The usual place?', 'The lecture was about history.', 'I had a big breakfast yesterday.', 'It started at noon.'], answer: 0, why: '제안(Let\'s ~)에는 수락/거절로 답해요. “좋아, 늘 가던 데?”' },
        { kind: 'response', speaker: 'Man', line: 'Why is the parking lot so crowded today?', options: ['I parked there yesterday.', 'There\'s a basketball game tonight.', 'It costs five dollars.', 'Turn left at the corner.'], answer: 1, why: 'Why → 이유. 오늘 밤 농구 경기가 있어서.' },
        {
          kind: 'conversation',
          intro: 'Listen to a conversation between two roommates.',
          lines: [
            { s: 'Man', t: 'Hey, do you still have the vacuum cleaner? I want to clean the living room before my parents visit.' },
            { s: 'Woman', t: 'Oh, I lent it to Jenny next door. She said she\'d bring it back tonight.' },
            { s: 'Man', t: 'Tonight? My parents are arriving at five.' },
            { s: 'Woman', t: 'Then just knock on her door. I\'m sure she\'s finished with it by now.' },
            { s: 'Man', t: 'Good idea. I\'ll do that right now.' },
          ],
          questions: [
            mc('What is the man\'s problem?', ['He broke the vacuum cleaner.', 'He needs something that is not in the apartment.', 'His parents canceled their visit.', 'He forgot Jenny\'s room number.'], 1, '청소기가 이웃(Jenny)에게 있어서 지금 집에 없어요.'),
            mc('What will the man probably do next?', ['Buy a new vacuum cleaner', 'Call his parents', 'Go to Jenny\'s apartment', 'Clean the kitchen'], 2, '“just knock on her door” → “I\'ll do that right now.” Jenny 집에 간다.'),
          ],
        },
        {
          kind: 'conversation',
          intro: 'Listen to a conversation in a university office.',
          lines: [
            { s: 'Woman', t: 'Hi, I\'d like to change my meal plan. I signed up for fifteen meals a week, but I usually eat only about eight.' },
            { s: 'Man', t: 'Sure. We have a ten-meal plan that\'s about two hundred dollars cheaper per semester.' },
            { s: 'Woman', t: 'That sounds better. Can I switch now?' },
            { s: 'Man', t: 'Changes made this week take effect next Monday. You\'ll just need to fill out this form.' },
          ],
          questions: [
            mc('Why does the woman want to change her meal plan?', ['She is moving off campus.', 'She does not use all of her meals.', 'She wants more meals each week.', 'The food quality is poor.'], 1, '15끼를 신청했지만 8끼 정도만 먹는다 → 다 안 쓴다.'),
            mc('When will the change begin?', ['Immediately', 'Next Monday', 'Next semester', 'At the end of the month'], 1, '“take effect next Monday” → 다음 주 월요일부터.'),
          ],
        },
        {
          kind: 'announcement',
          intro: 'Listen to an announcement in a classroom.',
          lines: [
            { s: 'Woman', t: 'Before we start, a quick reminder about the field trip to the natural history museum next Friday. The bus will leave from the front of the library at eight-thirty sharp, so please arrive at least ten minutes early. Lunch is not provided, so bring your own or some money for the museum café. And don\'t forget your notebooks. You\'ll need them for the assignment.' },
          ],
          questions: [
            mc('What is the main purpose of the announcement?', ['To cancel a field trip', 'To give details about an upcoming trip', 'To explain a museum exhibit', 'To assign a new research paper'], 1, '다음 주 금요일 현장학습의 출발 시간·점심·준비물 안내예요.'),
            mc('What are students told to bring?', ['A museum ticket', 'A notebook', 'A bus pass', 'A camera'], 1, '“don\'t forget your notebooks” → 공책.'),
          ],
        },
        {
          kind: 'talk',
          intro: 'Listen to part of a talk in a biology class.',
          lines: [
            { s: 'Professor', t: 'Today I want to talk about animal migration, and specifically, how birds find their way over thousands of kilometers. For a long time, this was a mystery. Researchers now know that birds use several tools at once.' },
            { s: 'Professor', t: 'First, many birds use the sun. They can judge direction from the sun\'s position, and they adjust for the time of day. Birds that fly at night use the stars instead. In one famous experiment, birds kept in a planetarium changed direction when the artificial star pattern was rotated.' },
            { s: 'Professor', t: 'Second, and this is the surprising part, birds can sense the earth\'s magnetic field. It works almost like a built-in compass. This helps on cloudy days when neither the sun nor the stars are visible.' },
            { s: 'Professor', t: 'Finally, as birds get close to their destination, they rely on familiar landmarks, like rivers, coastlines, and mountains. So you can think of it as a system with backups. If one tool fails, another one takes over. Next time, we\'ll look at how young birds learn these routes on their first trip.' },
          ],
          questions: [
            mc('What is the talk mainly about?', ['Why birds migrate in winter', 'How birds find their way during migration', 'How planetariums are used in teaching', 'The dangers birds face while flying'], 1, '새들이 길을 찾는 여러 방법(해, 별, 자기장, 지형)이 주제예요.'),
            mc('Why does the professor mention a planetarium?', ['To describe evidence that birds use stars', 'To suggest a place for a class trip', 'To compare birds with human pilots', 'To explain how stars are formed'], 0, '별 모양을 돌리자 새가 방향을 바꿨다 → 별을 이용한다는 증거.'),
            mc('According to the professor, when is the magnetic sense especially useful?', ['When birds fly over mountains', 'When the weather is cloudy', 'When birds are very young', 'When birds fly short distances'], 1, '“helps on cloudy days when neither the sun nor the stars are visible”'),
            mc('What will the professor probably discuss next?', ['How young birds learn migration routes', 'Why some birds do not migrate', 'How the earth\'s magnetic field changes', 'Which birds fly the farthest'], 0, '“Next time, we\'ll look at how young birds learn these routes”'),
          ],
        },
      ],
      [
        { kind: 'response', speaker: 'Man', line: 'Who\'s in charge of the new project?', options: ['It starts next week.', 'I think Ms. Rivera is leading it.', 'The project is very interesting.', 'Yes, I\'m in.'], answer: 1, why: 'Who → 사람으로 답해요.' },
        { kind: 'response', speaker: 'Woman', line: 'The printer on this floor is out of paper again.', options: ['I\'ll get some from the supply room.', 'I printed it yesterday.', 'It\'s on the fourth floor.', 'Black and white, please.'], answer: 0, why: '종이가 떨어졌다는 말 → “내가 비품실에서 가져올게.”' },
        { kind: 'response', speaker: 'Man', line: 'Do you want the window seat or the aisle seat?', options: ['Yes, please.', 'The flight is three hours.', 'I\'d prefer the aisle.', 'I\'ve already eaten.'], answer: 2, why: 'A or B 질문에는 Yes/No로 답하지 않아요. 하나를 고르면 돼요.' },
        { kind: 'response', speaker: 'Woman', line: 'Didn\'t the meeting start at two?', options: ['It was moved to three.', 'I met him yesterday.', 'Two or three people.', 'It\'s a long meeting.'], answer: 0, why: '두 시 아니었냐 → “세 시로 옮겨졌어요.”' },
        { kind: 'response', speaker: 'Man', line: 'I heard you got an internship at the city museum.', options: ['The museum opens at nine.', 'Yes, I start next month.', 'I haven\'t heard it.', 'It\'s near the river.'], answer: 1, why: '인턴십 축하/확인하는 말 → “응, 다음 달부터 시작해.”' },
        { kind: 'response', speaker: 'Woman', line: 'Could you help me move these boxes?', options: ['They\'re heavy books.', 'I moved last year.', 'Sure, where do they go?', 'In the box.'], answer: 2, why: '부탁(Could you ~?)에는 수락이나 거절. “물론, 어디로 옮겨?”' },
        { kind: 'response', speaker: 'Man', line: 'How often does the shuttle come?', options: ['From the main gate.', 'Every fifteen minutes.', 'It\'s free for students.', 'About twenty people.'], answer: 1, why: 'How often → 빈도. 15분마다.' },
        { kind: 'response', speaker: 'Woman', line: 'You should really try the new noodle place downtown.', options: ['I\'ve been meaning to.', 'Downtown is far.', 'I tried to call you.', 'They\'re closed on Mondays.'], answer: 0, why: '추천에 대한 자연스러운 반응 → “안 그래도 가 보려고 했어.” (닫는 요일은 질문과 엇나감)' },
        {
          kind: 'conversation',
          intro: 'Listen to a conversation between a student and a librarian.',
          lines: [
            { s: 'Man', t: 'Excuse me, I need a book for my history paper, but the online catalog says it\'s checked out.' },
            { s: 'Woman', t: 'Let me look. Yes, it\'s due back in two weeks. But we can request it from another university library. It usually arrives in three or four days.' },
            { s: 'Man', t: 'That would be much better. My paper is due next Friday.' },
            { s: 'Woman', t: 'All right. I\'ll send the request now. We\'ll e-mail you when it arrives.' },
          ],
          questions: [
            mc('Why does the man talk to the librarian?', ['He wants to return a late book.', 'A book he needs is not available.', 'He cannot log in to the catalog.', 'He wants to work at the library.'], 1, '필요한 책이 대출 중이라서.'),
            mc('What will the librarian do?', ['Extend the man\'s due date', 'Ask another library for the book', 'Call the student who has the book', 'Recommend a different book'], 1, '“request it from another university library” → 다른 도서관에 요청.'),
          ],
        },
        {
          kind: 'announcement',
          intro: 'Listen to an announcement at a campus fitness center.',
          lines: [
            { s: 'Man', t: 'Attention, members. Starting next week, the swimming pool will be closed every Tuesday morning for cleaning. Morning swim classes that normally meet on Tuesdays will move to Thursday at the same time. Instructors will contact students in those classes directly. Thank you for your understanding.' },
          ],
          questions: [
            mc('What is the announcement mainly about?', ['A new swimming instructor', 'A change in the pool schedule', 'A swimming competition', 'The cost of fitness classes'], 1, '화요일 아침 수영장 휴장과 수업 요일 변경 안내.'),
            mc('What will happen to the Tuesday morning swim classes?', ['They will be canceled.', 'They will meet on Thursday instead.', 'They will move to the evening.', 'They will become free.'], 1, '“will move to Thursday at the same time”'),
          ],
        },
        {
          kind: 'talk',
          intro: 'Listen to part of a talk in an economics class.',
          lines: [
            { s: 'Professor', t: 'Let\'s talk about something you\'ve probably experienced: the decoy effect. Imagine a café sells a small coffee for three dollars and a large coffee for five. Many people choose the small one. Now the café adds a medium coffee for four dollars and fifty cents.' },
            { s: 'Professor', t: 'What happens? Suddenly, a lot more people buy the large. The medium isn\'t really meant to be sold. It\'s there to make the large look like a great deal. Compared with the medium, the large seems to give you much more for just fifty cents extra.' },
            { s: 'Professor', t: 'This is called a decoy. Companies use it everywhere, from movie theater popcorn to magazine subscriptions. It works because people often judge value by comparing options that are close together, rather than thinking about what they actually need.' },
            { s: 'Professor', t: 'So, the lesson for you as consumers is simple. Before you compare prices, ask yourself whether you need the bigger option at all.' },
          ],
          questions: [
            mc('What is the main topic of the talk?', ['How cafés set coffee prices', 'A pricing strategy that influences choices', 'Why people prefer small sizes', 'The history of magazine subscriptions'], 1, '“decoy effect” → 선택을 바꾸게 만드는 가격 전략.'),
            mc('What is the purpose of the medium coffee in the example?', ['To attract customers who want a cheaper drink', 'To make the large coffee seem like a better value', 'To replace the small coffee', 'To test a new product'], 1, '“It\'s there to make the large look like a great deal.”'),
            mc('According to the professor, why does the decoy effect work?', ['People compare similar options instead of considering their needs.', 'People always buy the most expensive product.', 'Companies hide the real prices.', 'Customers do not notice price differences.'], 0, '“people often judge value by comparing options that are close together, rather than thinking about what they actually need”'),
            mc('What does the professor advise students to do?', ['Always choose the medium size', 'Avoid buying coffee at cafés', 'Consider whether they need a larger option', 'Compare prices at several stores'], 2, '마지막: 더 큰 걸 정말 필요하냐고 스스로 물어보라.'),
          ],
        },
      ],
    ],
  },
  writing: {
    build: [
      { context: 'How was the concert last night?', before: 'The', chunks: ['band', 'that', 'played', 'the', 'final song', 'was'], after: 'amazing.', extra: 'were', ko: '마지막 곡을 연주한 밴드가 정말 멋졌어.' },
      { context: 'I need to finish this report by Friday.', chunks: ['Do', 'you', 'know', 'if', 'the deadline', 'can be'], after: 'extended?', extra: 'does', ko: '마감을 연장할 수 있는지 알아?' },
      { context: 'I\'m thinking about joining the hiking club.', chunks: ['Can', 'you', 'tell me', 'when', 'the next meeting', 'is'], after: '?', extra: 'does', ko: '다음 모임이 언제인지 알려 줄 수 있어?' },
      { context: 'The new café on Main Street just opened.', chunks: ['What', 'kind of', 'food', 'do', 'they', 'serve'], after: '?', ko: '거기 어떤 음식 팔아?' },
      { context: 'I lost my phone on the bus.', chunks: ['Have', 'you', 'called', 'the', 'lost and found', 'office'], after: '?', extra: 'did', ko: '분실물 센터에 전화해 봤어?' },
      { context: 'What did your professor say about the exam?', before: 'She', chunks: ['told', 'us', 'that', 'it', 'would', 'cover'], after: 'chapters four to six.', extra: 'will', ko: '4장부터 6장까지 나온다고 하셨어.' },
      { context: 'Why were you late this morning?', before: 'The', chunks: ['train', 'I', 'usually', 'take', 'was'], after: 'delayed.', extra: 'were', ko: '내가 보통 타는 기차가 늦었어.' },
      { context: 'I\'m going to the bookstore later.', chunks: ['Could', 'you', 'pick up', 'a notebook', 'for', 'me'], after: '?', extra: 'picking', ko: '공책 하나 사다 줄 수 있어?' },
      { context: 'Did you enjoy the museum tour?', chunks: ['Yes,', 'the guide', 'explained', 'everything', 'very', 'clearly'], after: '.', extra: 'clear', ko: '응, 가이드가 모든 걸 아주 명확하게 설명해 줬어.' },
      { context: 'How did you find your apartment?', before: 'I', chunks: ['found', 'it', 'through', 'a website', 'that', 'a friend'], after: 'recommended.', extra: 'which was', ko: '친구가 추천해 준 웹사이트에서 찾았어.' },
    ],
    email: {
      situation:
        'You recently joined a community volunteer group that cleans up local parks. You attended your first event last Saturday, but you left your water bottle at the park. You would also like to help organize future events.',
      points: ['Say what you enjoyed about the first event.', 'Explain what you lost and where you left it.', 'Ask how you can help plan future events.'],
      to: 'coordinator@greenparksvolunteers.org',
      subject: 'My first clean-up event',
    },
    discussion: {
      course: 'education',
      professor:
        'Many universities now record their lectures and post the videos online, so students can watch them at any time. Some people think this helps students learn. Others worry that students will stop coming to class. What do you think? Should universities record all lectures and make them available online? Why or why not?',
      posts: [
        { name: 'Sophia', text: 'Yes, I think all lectures should be recorded. Sometimes I miss important points because the professor speaks quickly. Being able to watch the video again helps me understand difficult topics and take better notes.' },
        { name: 'Marcus', text: 'I disagree. If every class is online, many students will just skip class and plan to watch later, but they often never do. Coming to class also lets you ask questions and discuss ideas with classmates, which a video cannot replace.' },
      ],
    },
  },
  speaking: {
    repeat: {
      setting: 'You are training to work at a university library help desk. Listen to your supervisor and repeat what she says. Repeat only once.',
      speaker: 'Supervisor',
      lines: [
        'Welcome to the main library.',
        'Quiet study rooms are on the third floor.',
        'You can borrow up to ten books at a time.',
        'Laptops can be checked out at the front desk for four hours.',
        'Please remember that food is not allowed in the reading room.',
        'If you need help finding a book, you can ask any staff member at the desk.',
        'The library is open until midnight from Monday to Thursday during the semester.',
      ],
    },
    interview: {
      setting: 'You have agreed to take part in a research study about free time. You will have a short online interview with a researcher.',
      questions: [
        'Thank you for joining me today. First, what do you usually do in your free time?',
        'Some people like to spend their free time with friends, while others prefer to be alone. Which do you prefer, and why?',
        'Many people say they have less free time than they did in the past. Do you think people today are busier than before? Why or why not?',
        'Some companies now give employees one extra day off every week. Do you think this is a good idea for both workers and companies? Explain your opinion.',
      ],
    },
  },
}

/* ───────────────────────── 모의고사 2 ───────────────────────── */

const TEST2: MockTest = {
  id: 'mock2',
  title: '실전 모의고사 2',
  reading: {
    modules: [
      [
        {
          kind: 'words',
          text:
            'Sleep plays an important role in how we learn. ' +
            'While {w|e} sleep, {t|he} brain {rev|iews} information {fr|om} the {d|ay} and {sto|res} important {mem|ories}. {Stu|dents} {w|ho} sleep {we|ll} after studying often remember more. ' +
            'For this reason, staying up all night before an exam may actually lower test scores.',
        },
        {
          kind: 'daily',
          label: '광고 읽기',
          format: 'notice',
          title: 'Sunrise Language Exchange',
          body:
            'Want to practice a new language? Join our free language exchange every Wednesday from 6 to 8 p.m. at the Student Center, Room 204. ' +
            'Spend one hour speaking your native language and one hour practicing the language you are learning. No registration is needed. Just show up!',
          questions: [
            mc('What is being advertised?', ['A paid language course', 'A free event for practicing languages', 'A job at the Student Center', 'A trip to another country'], 1, 'free language exchange → 무료로 언어를 연습하는 모임.'),
            mc('What must people do to take part?', ['Register online', 'Pay a small fee', 'Simply come to the room', 'Take a language test'], 2, '“No registration is needed. Just show up!” → 그냥 오면 돼요.'),
          ],
        },
        {
          kind: 'daily',
          label: '소셜 미디어 글 읽기',
          format: 'post',
          title: 'Leo Martinez',
          body:
            'Just finished my first month of biking to work instead of driving! Honestly, I was worried it would be exhausting, but it\'s only 25 minutes each way, and I arrive feeling more awake than I ever did after sitting in traffic. ' +
            'I\'ve also saved about $120 on gas and parking. The only downside? Rainy days. I\'m still figuring out the best waterproof jacket, so recommendations are welcome!',
          questions: [
            mc('What is the main purpose of the post?', ['To complain about traffic', 'To share an experience of changing how he commutes', 'To sell his car', 'To advertise a bike shop'], 1, '자동차 대신 자전거 출퇴근 한 달 경험 공유.'),
            mc('What concern did Leo have before he started?', ['That biking would be too tiring', 'That he would be late for work', 'That his bike would be stolen', 'That parking would be expensive'], 0, '“I was worried it would be exhausting” → 너무 힘들까 봐.'),
            mc('What does Leo ask his readers for?', ['Directions to his office', 'Advice about rain gear', 'Information about gas prices', 'Help repairing his bike'], 1, '“waterproof jacket ... recommendations are welcome” → 비옷 추천.'),
          ],
        },
        {
          kind: 'academic',
          title: 'Coral Reefs',
          body:
            'Coral reefs cover less than one percent of the ocean floor, yet they support about a quarter of all marine species. Although reefs may look like colorful rocks, they are actually built by tiny animals called coral polyps. Each polyp produces a hard skeleton, and over thousands of years, these skeletons pile up to form huge structures.\n\n' +
            'Corals have a close partnership with microscopic algae that live inside their tissues. The algae use sunlight to produce food, much of which they share with the coral. In return, the coral provides the algae with shelter. The algae also give corals much of their bright color.\n\n' +
            'This partnership is fragile. When ocean water becomes too warm, corals expel the algae, and they turn white, a process known as bleaching. Bleached corals are not dead, but without their main food source, they become weak and may die if high temperatures continue. Because of this, scientists view coral reefs as an early warning sign of changes in ocean health.',
          questions: [
            mc('What is the passage mainly about?', ['How to protect fish in the ocean', 'The nature of coral reefs and a threat they face', 'Why algae are important for all sea animals', 'How scientists measure ocean temperature'], 1, '산호초가 무엇인지, 조류와의 공생, 백화 현상이라는 위협을 설명해요.'),
            mc('According to the passage, what are coral reefs made of?', ['Colorful rocks from the ocean floor', 'The skeletons of tiny animals', 'Layers of dead algae', 'Sand carried by ocean currents'], 1, '“these skeletons pile up to form huge structures” → 작은 동물(폴립)의 골격.'),
            mc('What do corals provide for the algae?', ['Food', 'Sunlight', 'A place to live', 'Their color'], 2, '“the coral provides the algae with shelter” → 살 곳.'),
            mc('The word “fragile” in the passage is closest in meaning to', ['ancient', 'easily damaged', 'very common', 'hidden'], 1, 'fragile = 깨지기 쉬운, 약한 → easily damaged.'),
            mc('Why do scientists consider reefs an early warning sign?', ['They are the oldest structures in the ocean.', 'They react quickly to changes such as rising temperatures.', 'They are home to dangerous species.', 'They are easy to see from space.'], 1, '수온이 오르면 백화가 일어나는 등 변화에 민감하게 반응하기 때문.'),
          ],
        },
      ],
      [
        {
          kind: 'words',
          text:
            'The Silk Road was not a single road but a network of trade routes. ' +
            'For {cen|turies}, merchants {car|ried} goods {s|uch} as {si|lk}, spices, {a|nd} paper {bet|ween} China {a|nd} Europe. {Th|ey} also {sha|red} {ide|as}, languages, and technologies. ' +
            'As a result, the Silk Road connected cultures across thousands of kilometers.',
        },
        {
          kind: 'daily',
          label: '이메일 읽기',
          format: 'email',
          meta: [
            { k: 'To', v: 'j.kim@studentmail.com' },
            { k: 'From', v: 'orders@brightbooks.com' },
            { k: 'Subject', v: 'Your order #48213' },
          ],
          body:
            'Dear Ji-ho Kim,\n\n' +
            'Thank you for your order. Unfortunately, one of the items, Introduction to Psychology (5th edition), is currently out of stock. The rest of your order shipped today and should arrive within three business days.\n\n' +
            'We expect to receive more copies of the psychology textbook next week. If you would prefer a full refund for this item instead, simply reply to this email.\n\nBright Books Customer Service',
          questions: [
            mc('What problem does the email describe?', ['An order was sent to the wrong address.', 'One item is temporarily unavailable.', 'A payment did not go through.', 'A book arrived damaged.'], 1, 'out of stock → 한 권이 일시 품절.'),
            mc('What can Ji-ho do to get his money back for the textbook?', ['Call the store', 'Return the package', 'Reply to the email', 'Visit the website'], 2, '“simply reply to this email” → 답장하면 환불.'),
          ],
        },
        {
          kind: 'daily',
          label: '안내문 읽기',
          format: 'schedule',
          title: 'Westbrook Community Center — Spring Classes',
          body:
            'Beginner Photography — Mondays, 7–9 p.m. — $60 (bring your own camera or phone)\n' +
            'Cooking on a Budget — Wednesdays, 6–8 p.m. — $45 (ingredients included)\n' +
            'Intro to Guitar — Saturdays, 10 a.m.–12 p.m. — $50 (guitars available to borrow)\n\n' +
            'Westbrook residents receive a 20% discount on all classes.',
          questions: [
            mc('Which class includes the cost of materials?', ['Beginner Photography', 'Cooking on a Budget', 'Intro to Guitar', 'All of the classes'], 1, '“ingredients included” → 요리 수업은 재료비 포함.'),
            mc('How much would a Westbrook resident pay for Intro to Guitar?', ['$40', '$45', '$50', '$60'], 0, '$50의 20% 할인 → $40.'),
            mc('What is true about the photography class?', ['It meets on weekends.', 'Students must have their own device for taking pictures.', 'It is the least expensive class.', 'Cameras can be borrowed.'], 1, '“bring your own camera or phone” → 직접 준비해야 해요. 빌릴 수 있는 건 기타예요.'),
          ],
        },
        {
          kind: 'academic',
          title: 'The Bystander Effect',
          body:
            'In emergencies, it might seem logical that the more people who are present, the more likely someone is to help. However, research in social psychology suggests the opposite. This phenomenon is known as the bystander effect.\n\n' +
            'In a classic experiment, participants sat alone or in groups while they believed they were talking with another participant over an intercom. When the other person appeared to have a medical emergency, people who believed they were the only listener almost always went for help. Those who thought others were also listening were much slower to act, and many did nothing at all.\n\n' +
            'Psychologists offer two main explanations. First, responsibility is spread across the group, so each person feels less personally responsible. Second, people look to others to decide how to behave. If no one else is reacting, individuals may conclude that the situation is not serious. Interestingly, training people about the bystander effect appears to make them more likely to step in.',
          questions: [
            mc('What is the main idea of the passage?', ['People in groups are often less likely to help in emergencies.', 'Medical emergencies are more common in crowded places.', 'Most people know how to give first aid.', 'Group members usually work well together.'], 0, '사람이 많을수록 오히려 돕지 않는 현상(방관자 효과)이 중심 내용.'),
            mc('Why does the author describe the intercom experiment?', ['To show how the bystander effect was studied', 'To explain how intercoms work', 'To criticize the participants', 'To describe a real medical case'], 0, '방관자 효과를 보여 준 대표 실험을 소개하려고.'),
            mc('According to the passage, how did people who thought they were alone respond?', ['They waited for instructions.', 'They usually went to get help.', 'They ignored the emergency.', 'They asked others what to do.'], 1, '“almost always went for help”'),
            mc('The word “conclude” in the passage is closest in meaning to', ['decide', 'forget', 'pretend', 'complain'], 0, 'conclude = 결론 내리다 → decide.'),
            mc('What can be inferred from the final sentence?', ['The bystander effect cannot be changed.', 'Knowing about the effect may reduce it.', 'Only trained doctors should help in emergencies.', 'Large groups are usually well trained.'], 1, '방관자 효과를 배우면 더 나선다 → 알면 줄어들 수 있다.'),
          ],
        },
      ],
    ],
  },
  listening: {
    modules: [
      [
        { kind: 'response', speaker: 'Man', line: 'When is the lab report due?', options: ['In the science building.', 'By the end of next week.', 'About five pages.', 'Professor Lee assigned it.'], answer: 1, why: 'When → 시점. 다음 주 말까지.' },
        { kind: 'response', speaker: 'Woman', line: 'Isn\'t the cafeteria closed on Sundays?', options: ['Only in the summer.', 'I\'ll have a salad.', 'It\'s near the gym.', 'No, I closed it.'], answer: 0, why: '일요일에 닫지 않냐 → “여름에만 그래.”' },
        { kind: 'response', speaker: 'Man', line: 'I\'m having trouble with this math problem.', options: ['Math is my favorite subject.', 'Do you want me to take a look?', 'It\'s in chapter three.', 'I had trouble sleeping.'], answer: 1, why: '어려움을 말하면 도움을 제안하는 답이 자연스러워요.' },
        { kind: 'response', speaker: 'Woman', line: 'Which bus goes to the stadium?', options: ['Number 12, I think.', 'The game starts at seven.', 'It\'s a huge stadium.', 'Every ten minutes.'], answer: 0, why: 'Which bus → 버스 번호.' },
        { kind: 'response', speaker: 'Man', line: 'Why don\'t we study at my place tonight?', options: ['Because I studied yesterday.', 'Sure, what time should I come?', 'It\'s a nice place.', 'The library closes at ten.'], answer: 1, why: 'Why don\'t we ~? 는 이유를 묻는 게 아니라 제안이에요.' },
        { kind: 'response', speaker: 'Woman', line: 'Have you registered for next semester\'s classes?', options: ['Not yet. I\'m still deciding.', 'The semester was difficult.', 'Yes, I graduated.', 'I like that class.'], answer: 0, why: '등록했냐 → “아직, 고민 중이야.”' },
        { kind: 'response', speaker: 'Man', line: 'The professor wants to see you after class.', options: ['I saw it last week.', 'Did she say what it\'s about?', 'Class ends at noon.', 'She\'s a good professor.'], answer: 1, why: '교수님이 보자고 한다 → “무슨 일인지 말씀하셨어?”' },
        { kind: 'response', speaker: 'Woman', line: 'Do you mind if I borrow your charger?', options: ['No, go ahead.', 'Yes, it\'s charged.', 'It\'s my phone.', 'I bought it online.'], answer: 0, why: 'Do you mind if ~? 에 허락은 No(안 꺼려요), go ahead.' },
        {
          kind: 'conversation',
          intro: 'Listen to a conversation between two classmates.',
          lines: [
            { s: 'Woman', t: 'Did you finish the reading for tomorrow\'s seminar?' },
            { s: 'Man', t: 'Almost. I have one chapter left, but it\'s really dense. I keep reading the same page.' },
            { s: 'Woman', t: 'I felt the same way. What helped me was reading the summary at the end of the chapter first.' },
            { s: 'Man', t: 'Huh. I never thought of starting at the end. I\'ll try that tonight.' },
          ],
          questions: [
            mc('What problem does the man have?', ['He lost his textbook.', 'He finds a chapter hard to understand.', 'He missed the last seminar.', 'He does not know the reading assignment.'], 1, '“it\'s really dense. I keep reading the same page.” → 이해가 어렵다.'),
            mc('What does the woman suggest?', ['Skipping the chapter', 'Asking the professor for help', 'Reading the chapter summary first', 'Studying together tonight'], 2, '“reading the summary at the end of the chapter first”'),
          ],
        },
        {
          kind: 'conversation',
          intro: 'Listen to a conversation at a phone repair shop.',
          lines: [
            { s: 'Man', t: 'Hi, my phone screen cracked when I dropped it this morning. How long would a repair take?' },
            { s: 'Woman', t: 'For that model, we usually need about two hours. But we\'re really busy today, so it might not be ready until tomorrow morning.' },
            { s: 'Man', t: 'Hmm, I need my phone for a job interview this afternoon.' },
            { s: 'Woman', t: 'In that case, you could bring it back after your interview. We\'re open until eight.' },
          ],
          questions: [
            mc('Why might the repair take longer than usual?', ['A part needs to be ordered.', 'The shop has a lot of customers today.', 'The phone model is very old.', 'The technician is sick.'], 1, '“we\'re really busy today”'),
            mc('What does the woman suggest the man do?', ['Buy a new phone', 'Return to the shop later in the day', 'Go to a different shop', 'Cancel his interview'], 1, '“you could bring it back after your interview” → 면접 후에 다시 오기.'),
          ],
        },
        {
          kind: 'announcement',
          intro: 'Listen to an announcement on a university radio station.',
          lines: [
            { s: 'Woman', t: 'Good morning, everyone. The university career center will hold its annual job fair next Thursday in the main gym. More than sixty companies will be there, including several that are hiring for summer internships. If you\'d like to have your résumé reviewed before the fair, the career center is offering free fifteen-minute appointments all this week. You can book one on the career center website.' },
          ],
          questions: [
            mc('What is the main topic of the announcement?', ['A new university gym', 'An upcoming job fair', 'Changes to the career center hours', 'A summer course'], 1, 'annual job fair next Thursday → 곧 열리는 취업 박람회.'),
            mc('What does the speaker encourage students to do this week?', ['Apply for internships online', 'Visit companies in the city', 'Get feedback on their résumés', 'Volunteer at the fair'], 2, '“have your résumé reviewed ... free fifteen-minute appointments”'),
          ],
        },
        {
          kind: 'talk',
          intro: 'Listen to part of a talk in an art history class.',
          lines: [
            { s: 'Professor', t: 'Today we\'re looking at frescoes. A fresco is a painting made on wet plaster, usually on a wall or ceiling. The word fresco actually means fresh in Italian, because the artist paints while the plaster is still fresh and damp.' },
            { s: 'Professor', t: 'Here\'s why this matters. As the plaster dries, the paint becomes part of the wall itself. That\'s why many frescoes have survived for hundreds of years. Ordinary paint on a dry wall can peel off, but a true fresco cannot.' },
            { s: 'Professor', t: 'There is a challenge, though. The artist has to work fast. Plaster stays wet for only about a day, so painters would prepare just the small section they could finish before it dried. If you look closely at some famous frescoes, you can still see the lines where one day\'s work ends and the next begins.' },
            { s: 'Professor', t: 'Now, let\'s look at a few examples, and I want you to try to find those daily sections yourselves.' },
          ],
          questions: [
            mc('What is the talk mainly about?', ['How to repair old paintings', 'A painting technique that uses wet plaster', 'The life of an Italian artist', 'Why some paintings are expensive'], 1, '젖은 회반죽 위에 그리는 프레스코 기법.'),
            mc('According to the professor, why have many frescoes lasted so long?', ['They were painted indoors.', 'The paint becomes part of the wall.', 'Artists used very expensive paint.', 'They were covered with glass.'], 1, '“the paint becomes part of the wall itself”'),
            mc('Why did artists prepare only a small section of plaster at a time?', ['Plaster was very expensive.', 'They worked with many assistants.', 'The plaster dried in about a day.', 'Small sections were easier to move.'], 2, '“Plaster stays wet for only about a day”'),
            mc('What will students probably do next?', ['Paint their own frescoes', 'Look at examples to find daily sections', 'Read about Italian history', 'Take a short quiz'], 1, '“try to find those daily sections yourselves”'),
          ],
        },
      ],
      [
        { kind: 'response', speaker: 'Woman', line: 'What time does the movie start?', options: ['At the downtown theater.', 'In about twenty minutes.', 'It\'s a comedy.', 'Two tickets, please.'], answer: 1, why: 'What time → 시간.' },
        { kind: 'response', speaker: 'Man', line: 'I left my notes at home.', options: ['You can share mine.', 'I\'ll be home at six.', 'They were very long.', 'Yes, I took notes.'], answer: 0, why: '필기를 두고 왔다 → “내 거 같이 보자.”' },
        { kind: 'response', speaker: 'Woman', line: 'How did your presentation go?', options: ['Next Tuesday.', 'Better than I expected.', 'In room 210.', 'About climate change.'], answer: 1, why: 'How did it go → 결과/느낌. 생각보다 잘 됐어.' },
        { kind: 'response', speaker: 'Man', line: 'Should I take the bus or walk?', options: ['Yes, you should.', 'It\'s only ten minutes on foot.', 'The bus is blue.', 'I walked yesterday.'], answer: 1, why: 'A or B → 하나를 고르는 근거. 걸어서 10분이면 걸어가라는 뜻.' },
        { kind: 'response', speaker: 'Woman', line: 'Is this seat taken?', options: ['No, please sit down.', 'I took it yesterday.', 'It\'s a comfortable chair.', 'Take it easy.'], answer: 0, why: '자리 있냐 → “아니요, 앉으세요.”' },
        { kind: 'response', speaker: 'Man', line: 'Could you send me the slides from today\'s class?', options: ['The class was long.', 'I\'ll e-mail them tonight.', 'There were thirty slides.', 'I sent it by mail.'], answer: 1, why: '부탁 → “오늘 밤에 메일로 보낼게.”' },
        { kind: 'response', speaker: 'Woman', line: 'The heater in our room isn\'t working.', options: ['Let\'s report it to the front desk.', 'It\'s very warm today.', 'I work there too.', 'The room is on the left.'], answer: 0, why: '고장 났다 → “프런트에 알리자.”' },
        { kind: 'response', speaker: 'Man', line: 'Weren\'t you going to visit your family this weekend?', options: ['They live by the sea.', 'I had to change my plans.', 'Yes, it\'s a big family.', 'I visited the museum.'], answer: 1, why: '가기로 하지 않았냐 → “계획을 바꿔야 했어.”' },
        {
          kind: 'conversation',
          intro: 'Listen to a conversation between a student and a professor.',
          lines: [
            { s: 'Man', t: 'Professor Chen, do you have a minute? I wanted to ask about the final project.' },
            { s: 'Woman', t: 'Of course. What\'s on your mind?' },
            { s: 'Man', t: 'I\'d like to write about urban gardens, but I\'m not sure if that topic is too narrow.' },
            { s: 'Woman', t: 'Actually, I think it\'s a good choice. Narrow topics are easier to research in depth. Just make sure you find at least five academic sources.' },
          ],
          questions: [
            mc('What is the student worried about?', ['His topic may be too limited.', 'He missed the deadline.', 'He cannot find a partner.', 'The project is too long.'], 0, '“too narrow” → 주제가 너무 좁을까 봐.'),
            mc('What does the professor tell the student to do?', ['Choose a different topic', 'Use several academic sources', 'Work with another student', 'Visit an urban garden'], 1, '“find at least five academic sources”'),
          ],
        },
        {
          kind: 'announcement',
          intro: 'Listen to an announcement at the beginning of a class.',
          lines: [
            { s: 'Man', t: 'Just a quick note before we begin. Next week\'s midterm will be held in Hall B instead of our usual classroom, because we need more space. The exam will still start at ten. Please bring a pencil and your student ID. Calculators will not be allowed.' },
          ],
          questions: [
            mc('What is changing about the midterm exam?', ['Its date', 'Its start time', 'Its location', 'Its length'], 2, '“held in Hall B instead of our usual classroom” → 장소.'),
            mc('What are students NOT allowed to bring?', ['A pencil', 'A student ID', 'A calculator', 'A water bottle'], 2, '“Calculators will not be allowed.”'),
          ],
        },
        {
          kind: 'talk',
          intro: 'Listen to part of a talk on a podcast about science.',
          lines: [
            { s: 'Host', t: 'Have you ever wondered why you remember the beginning and the end of a list better than the middle? Psychologists call this the serial position effect.' },
            { s: 'Host', t: 'Here\'s how it works. The first items on a list get more of your attention, so they move into long-term memory. That\'s called the primacy effect. The last items are still fresh in your short-term memory when you try to recall them. That\'s the recency effect. The items in the middle get the least attention, so they\'re often forgotten.' },
            { s: 'Host', t: 'This has some practical uses. If you\'re giving a presentation, put your most important points at the beginning and the end. And when you study, try changing the order of the material from time to time, so the middle part doesn\'t always get ignored.' },
          ],
          questions: [
            mc('What is the talk mainly about?', ['Why people forget names', 'A pattern in how people remember lists', 'How to make shopping lists', 'The difference between two memory diseases'], 1, '목록의 처음과 끝을 더 잘 기억하는 현상(serial position effect).'),
            mc('According to the speaker, why are the first items remembered well?', ['They are usually the shortest.', 'They receive more attention.', 'They are repeated more often.', 'They are the most interesting.'], 1, '“The first items ... get more of your attention”'),
            mc('What is the recency effect?', ['Remembering recent events better than old ones', 'Remembering the last items because they are still in short-term memory', 'Forgetting the middle of a list', 'Learning faster in the morning'], 1, '마지막 항목이 단기 기억에 남아 있어서 기억되는 현상.'),
            mc('What does the speaker recommend for studying?', ['Studying only at night', 'Changing the order of the material', 'Making shorter lists', 'Reviewing only the first part'], 1, '“try changing the order of the material from time to time”'),
          ],
        },
      ],
    ],
  },
  writing: {
    build: [
      { context: 'What did you think of the guest speaker?', before: 'The', chunks: ['stories', 'she', 'told', 'about', 'her travels', 'were'], after: 'fascinating.', extra: 'was', ko: '그분이 들려준 여행 이야기가 정말 흥미로웠어.' },
      { context: 'I want to apply for the scholarship.', chunks: ['Do', 'you', 'know', 'what', 'documents', 'are'], after: 'required?', extra: 'is', ko: '어떤 서류가 필요한지 알아?' },
      { context: 'We\'re going camping next month.', chunks: ['Could', 'you', 'find out', 'whether', 'pets', 'are'], after: 'allowed?', extra: 'is', ko: '반려동물이 허용되는지 알아봐 줄래?' },
      { context: 'I just started a new part-time job.', chunks: ['How', 'many', 'hours', 'do', 'you', 'work'], after: 'each week?', extra: 'much', ko: '일주일에 몇 시간 일해?' },
      { context: 'The library is closed today.', chunks: ['Do', 'you', 'know', 'where', 'else', 'we can'], after: 'study?', extra: 'can we', ko: '우리가 다른 어디에서 공부할 수 있는지 알아?' },
      { context: 'What did the manager ask you?', before: 'He', chunks: ['asked', 'me', 'whether', 'I', 'could', 'work'], after: 'on Saturday.', extra: 'can', ko: '토요일에 일할 수 있는지 물어봤어.' },
      { context: 'Which restaurant should we choose?', before: 'The', chunks: ['one', 'that', 'my sister', 'recommended', 'is'], after: 'nearby.', extra: 'are', ko: '언니가 추천한 곳이 근처에 있어.' },
      { context: 'I\'m nervous about my driving test.', chunks: ['Have', 'you', 'practiced', 'parking', 'on', 'a hill'], after: '?', extra: 'did', ko: '언덕 주차 연습해 봤어?' },
      { context: 'Why did you choose this university?', before: 'I', chunks: ['chose', 'it', 'because', 'of', 'its', 'excellent'], after: 'science program.', extra: 'for', ko: '과학 프로그램이 훌륭해서 골랐어.' },
      { context: 'How was your trip to Canada?', before: 'It', chunks: ['was', 'colder', 'than', 'I', 'had'], after: 'expected.', extra: 'more', ko: '생각했던 것보다 추웠어.' },
    ],
    email: {
      situation:
        'You are taking an online course in digital design. The instructor posted the final project instructions, but the deadline on the course page is different from the deadline in the instructions. You also want to know if you can use a design program that was not covered in class.',
      points: ['Tell the instructor what you have enjoyed about the course.', 'Explain the problem with the deadline.', 'Ask whether you can use a different design program.'],
      to: 'instructor.park@onlinelearning.edu',
      subject: 'Question about the final project',
    },
    discussion: {
      course: 'environmental studies',
      professor:
        'Some cities have started charging drivers a fee to enter the city center during busy hours. Supporters say this reduces traffic and air pollution. Critics say it is unfair to people who must drive for work. What is your opinion? Should more cities charge drivers to enter busy downtown areas? Why or why not?',
      posts: [
        { name: 'Hana', text: 'I support the fee. In my city, traffic in the center is terrible, and the air quality is getting worse. If driving becomes more expensive, people will use buses and trains more, and the city can use the money to improve public transportation.' },
        { name: 'Tom', text: 'I don\'t agree. Many workers, like delivery drivers and nurses on night shifts, have no choice but to drive. A fee would hurt them the most, while wealthy people could easily pay it and keep driving as usual.' },
      ],
    },
  },
  speaking: {
    repeat: {
      setting: 'You are a new guide at a science museum. Listen to your manager and repeat what he says. Repeat only once.',
      speaker: 'Manager',
      lines: [
        'Welcome to the science museum.',
        'The dinosaur exhibit is on your left.',
        'Our space gallery is open until six today.',
        'Please do not touch the fossils in the glass cases.',
        'Free guided tours begin every hour at the information desk.',
        'Visitors can take photos, but flash photography is not permitted.',
        'If you have any questions, our staff members in blue shirts are happy to help.',
      ],
    },
    interview: {
      setting: 'You have agreed to take part in a research study about learning new skills. You will have a short online interview with a researcher.',
      questions: [
        'Thank you for taking the time to talk with me. To start, is there a skill you would like to learn in the future?',
        'When you learn something new, do you prefer to learn from a teacher or teach yourself using books and videos? Why?',
        'Some people believe it is easier to learn new skills when you are young. Do you agree? Why or why not?',
        'Some schools are thinking about requiring all students to learn a practical skill, such as cooking or basic repairs, before they graduate. Do you think this is a good idea? Explain your opinion.',
      ],
    },
  },
}

/**
 * 정답 위치가 한쪽(B)에 몰리지 않게, 문제마다 정해진 자리로 정답 보기를 옮긴다.
 * (문제 글자로 위치를 정해서 매번 같은 순서로 나온다)
 */
export function spread<T extends { options: string[]; answer: number }>(x: T, key: string): T {
  let h = 0
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  const to = h % x.options.length
  if (to === x.answer) return x
  const options = [...x.options]
  ;[options[to], options[x.answer]] = [options[x.answer], options[to]]
  return { ...x, options, answer: to }
}

function balanced(t: MockTest): MockTest {
  return {
    ...t,
    reading: {
      modules: t.reading.modules.map((m) =>
        m.map((s) => (s.kind === 'words' ? s : { ...s, questions: s.questions.map((q) => spread(q, q.q)) })),
      ),
    },
    listening: {
      modules: t.listening.modules.map((m) =>
        m.map((s) => (s.kind === 'response' ? spread(s, s.line) : { ...s, questions: s.questions.map((q) => spread(q, q.q)) })),
      ),
    },
  }
}

export const MOCK_TESTS: MockTest[] = [TEST1, TEST2].map(balanced)

/** 섹션별 제한 시간(초) — 2026년 개정 시험 시간을 참고해 정함 */
export const MOCK_TIME: MockTiming = {
  readingModule: 15 * 60,
  listeningModule: 14 * 60,
  build: 5 * 60 + 50,
  email: 7 * 60,
  discussion: 10 * 60,
  repeat: [8, 8, 10, 10, 10, 12, 12],
  interviewSec: 45,
}

/** 빈칸 단어 완성 문단을 조각으로 나눈다 */
export type WordPiece = { kind: 'text'; text: string } | { kind: 'blank'; shown: string; missing: string; n: number }

export function parseWords(text: string): WordPiece[] {
  const out: WordPiece[] = []
  const re = /\{([^|}]*)\|([^}]*)\}/g
  let last = 0
  let n = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ kind: 'text', text: text.slice(last, m.index) })
    out.push({ kind: 'blank', shown: m[1], missing: m[2], n: n++ })
    last = m.index + m[0].length
  }
  if (last < text.length) out.push({ kind: 'text', text: text.slice(last) })
  return out
}

/** 한 모듈의 문제 수 */
export function readingCount(mod: ReadingSet[]): number {
  return mod.reduce((a, s) => a + (s.kind === 'words' ? parseWords(s.text).filter((p) => p.kind === 'blank').length : s.questions.length), 0)
}
export function listeningCount(mod: ListeningSet[]): number {
  return mod.reduce((a, s) => a + (s.kind === 'response' ? 1 : s.questions.length), 0)
}
