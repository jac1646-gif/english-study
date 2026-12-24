/**
 * 미니 모의고사 (2026년 개정 토플 형식, 모두 직접 작성).
 * 영역마다 3문제씩 12문제. 읽기와 쓰기는 시험 유형이 각각 3가지라, 3문제면 한 세트에서 모든 유형을 한 번씩 만난다.
 *   읽기: 단어 완성 1문단 + 실용문 1 + 학술 지문 1
 *   듣기: 응답 고르기 1 + 대화 1 + 공지 또는 강연 1
 *   쓰기: 문장 만들기 1 + 이메일 1 + 학술 토론 1
 *   말하기: 따라 말하기 2 (짧은 문장, 긴 문장) + 인터뷰 1
 * 원고에는 정답을 첫 번째 보기로 적는다 (자리는 q()·spread()가 섞는다).
 */
import { spread, type BuildItem, type ListeningSet, type MC, type MockTest, type MockTiming, type ReadingSet } from './mockTests'
import { blanks, q } from './quizKit'
import { lines } from './longListening'

export const MINI_TIME: MockTiming = {
  readingModule: 6 * 60,
  listeningModule: 5 * 60,
  build: 60,
  email: 7 * 60,
  discussion: 10 * 60,
  repeat: [8, 12],
  interviewSec: 45,
}

type Daily = Extract<ReadingSet, { kind: 'daily' }>

interface Seed {
  topic: string
  words: string
  daily: Omit<Daily, 'kind' | 'questions'> & { q: MC }
  academic: { title: string; body: string; q: MC }
  /** [말, 정답, 오답1, 오답2, 오답3, 해설] */
  response: [string, string, string, string, string, string]
  conv: { intro: string; script: string; q: MC }
  long: { kind: 'announcement' | 'talk'; intro: string; script: string; q: MC }
  build: BuildItem
  email: MockTest['writing']['email']
  discussion: MockTest['writing']['discussion']
  repeat: { setting: string; speaker: string; lines: [string, string]; ko: [string, string] }
  interview: { setting: string; question: string }
}

function make(n: number, s: Seed): MockTest {
  const { q: dq, ...daily } = s.daily
  const [line, right, w1, w2, w3, why] = s.response
  const listening: ListeningSet[] = [
    spread({ kind: 'response' as const, speaker: n % 2 ? ('Man' as const) : ('Woman' as const), line, options: [right, w1, w2, w3], answer: 0, why }, line),
    { kind: 'conversation', intro: s.conv.intro, lines: lines(s.conv.script), questions: [s.conv.q] },
    { kind: s.long.kind, intro: s.long.intro, lines: lines(s.long.script), questions: [s.long.q] },
  ]
  return {
    id: `mini${n}`,
    title: `미니 모의고사 ${n}`,
    topic: s.topic,
    mini: true,
    time: MINI_TIME,
    reading: {
      modules: [
        [
          { kind: 'words', text: blanks(s.words) },
          { kind: 'daily', ...daily, questions: [dq] },
          { kind: 'academic', title: s.academic.title, body: s.academic.body, questions: [s.academic.q] },
        ],
      ],
    },
    listening: { modules: [listening] },
    writing: { build: [s.build], email: s.email, discussion: s.discussion },
    speaking: {
      repeat: s.repeat,
      interview: { setting: s.interview.setting, questions: [s.interview.question] },
    },
  }
}

const SEEDS: Seed[] = [
  {
    topic: '펭귄 · 카페 쿠폰 · 우표의 탄생',
    words:
      'Emperor penguins live in one of the coldest places on Earth. To *stay warm, *they stand *close together *in a *large group. *The birds *on the *outside slowly *move toward *the center, so everyone gets a turn in the warmest spot. This teamwork helps the whole group survive the winter.',
    daily: {
      label: '쿠폰 읽기', format: 'notice', title: 'Corner Bean Café — Student Coupon',
      body: 'Buy any large drink and get a muffin for half price!\n\nValid Monday to Friday, 7 a.m. – 11 a.m. Show your student ID at the counter. One coupon per person per day. Not valid with other offers. Expires March 31.',
      q: q('When can a student use this coupon?', 'On a Tuesday at 9 a.m.', 'On a Saturday at 8 a.m.', 'On a Monday at 2 p.m.', 'On a Friday in April', '“Monday to Friday, 7 a.m. – 11 a.m.”, “Expires March 31” → 요일·시간·기한을 모두 만족하는 건 화요일 오전 9시뿐이에요.'),
    },
    academic: {
      title: 'The First Postage Stamp',
      body: 'Before 1840, sending a letter in Britain was slow and expensive. The price depended on the distance and the number of pages, and it was usually the receiver, not the sender, who had to pay. Some families avoided the cost with a trick. They put secret marks on the outside of the envelope, so the receiver could understand the message at a glance and then refuse to accept the letter.\n\nA teacher named Rowland Hill proposed a simple solution: one low price for every letter, paid in advance by the sender. A small piece of paper on the envelope would show that the money had been paid. The new system was a great success. Within a year, the number of letters sent in Britain had more than doubled.',
      q: q('Why does the author mention secret marks on envelopes?', 'To show how people avoided paying for letters', 'To explain how the first stamps were designed', 'To describe a problem caused by Rowland Hill', 'To prove that most letters were very long', '바로 앞 문장이 “Some families avoided the cost with a trick”이에요. 비밀 표시는 돈을 안 내는 꼼수의 “예시”죠. 예시 문제는 바로 앞 문장(요지)을 보세요.'),
    },
    response: ['Do you know if the cafeteria is open today?', 'I haven\'t been there yet.', 'Yes, I opened the window.', 'The food was delicious.', 'It\'s on the first floor.', '“아직 안 가 봤어” = 모르겠다는 간접적인 답이에요. open(열린/열다)이 반복된 보기는 함정!'],
    conv: {
      intro: 'Listen to a conversation between two students.',
      script: 'M: You look worried. What\'s going on?\nW: I left my notebook in the science hall, and now the building is locked.\nM: Did you ask the campus security office? They can open it for you.\nW: Really? I thought I\'d have to wait until Monday.\nM: No, just bring your student ID. They helped me last month.',
      q: q('What will the woman probably do next?', 'Go to the campus security office', 'Wait until Monday', 'Buy a new notebook', 'Meet the man in the science hall', '남자가 보안실에 가 보라고 제안했고(학생증만 가져가면 됨), 여자는 월요일까지 안 기다려도 된다는 걸 알게 됐어요.'),
    },
    long: {
      kind: 'announcement', intro: 'Listen to an announcement in a classroom.',
      script: 'P: Before we start, a quick note about Thursday. I\'ll be at a conference, so we won\'t meet in person. Instead, please watch the video I posted on the class page and write three questions about it. Bring your questions on paper next Tuesday. We\'ll use them for our group discussion.',
      q: q('What should students do before next Tuesday?', 'Prepare questions about a video', 'Attend a conference', 'Post a video online', 'Read a chapter of the textbook', '“watch the video ... and write three questions about it” → 영상에 관한 질문 준비.'),
    },
    build: { context: 'I\'m looking for a birthday present for my brother.', chunks: ['Do', 'you', 'know', 'what', 'he', 'is'], after: 'interested in?', extra: 'does', ko: '그가 무엇에 관심 있는지 알아? (간접 의문문: what + 주어 + 동사)' },
    email: {
      situation: 'You borrowed a book from your classmate, Jenny, last week. Yesterday, you accidentally spilled coffee on it.',
      points: ['Explain what happened to the book.', 'Apologize for the damage.', 'Say how you will solve the problem.'],
      to: 'jenny.moore@campusmail.edu', subject: 'About your book',
    },
    discussion: {
      course: 'education',
      professor: 'Many schools now give every student a tablet instead of paper textbooks. Do you think this is a good change for students? Why or why not?',
      posts: [
        { name: 'Aaron', text: 'I think it is a good change. Tablets are light, and books can be updated easily. My backpack used to hurt my shoulders every day.' },
        { name: 'Yuki', text: 'I prefer paper. When I study on a screen, I get tired quickly, and it is too easy to open a game instead of the lesson.' },
      ],
    },
    repeat: { setting: 'You are learning to welcome visitors to a small café. Listen to the manager and repeat what she says.', speaker: 'Manager', lines: ['Please order at the counter.', 'If you bring your own cup, you will get a small discount on any drink.'], ko: ['카운터에서 주문해 주세요.', '개인 컵을 가져오시면 어떤 음료든 조금 할인받으실 수 있습니다.'] },
    interview: { setting: 'You are talking with a researcher about study habits.', question: 'Where do you usually like to study, and why is that place good for you?' },
  },
  {
    topic: '비버 · 단체 문자 · 착시',
    words:
      'Beavers are often called the engineers of the animal world. They *cut down *trees with *their strong *teeth and *build dams *across small *rivers. The *water behind *the dam *becomes a quiet pond, where the family can live safely. Many other animals, such as frogs and ducks, also move into these new ponds.',
    daily: {
      label: '단체 문자 읽기', format: 'text', title: 'Group chat: Moving day',
      body: 'Leah: Thanks for offering to help on Saturday, everyone!\nOmar: No problem. What time should we be there?\nLeah: The truck comes at 10, but the elevator is reserved for us from 9:30.\nTess: I can bring boxes from work.\nLeah: Actually, I have plenty. Could you bring tape instead?\nTess: Sure thing.',
      q: q('What will Tess bring on Saturday?', 'Tape', 'Boxes', 'A truck', 'Lunch', 'Tess는 상자를 가져오겠다고 했지만 Leah가 충분하다며 테이프를 부탁했고, “Sure thing”으로 받아들였어요. 말이 바뀌는 곳(Actually, instead)이 정답 자리예요.'),
    },
    academic: {
      title: 'What Optical Illusions Teach Us',
      body: 'We usually trust our eyes, but optical illusions show that seeing is not a simple process. In one well-known image, two lines of equal length appear different because small arrows at their ends point in opposite directions. Even after people measure the lines, one still looks longer.\n\nPsychologists value such images because they reveal how the brain works. Rather than recording the world like a camera, the brain makes quick guesses based on past experience. Most of the time, these guesses are accurate and save time. Illusions simply catch the brain making the wrong guess.',
      q: q('According to the passage, why are optical illusions useful to psychologists?', 'They show how the brain interprets what we see.', 'They prove that most people have poor eyesight.', 'They help people measure lines accurately.', 'They work in the same way as a camera.', '“they reveal how the brain works” → 뇌가 본 것을 어떻게 해석하는지 보여 준다. 카메라처럼 “작동하지 않는다”고 했으니 camera 보기는 함정이에요.'),
    },
    response: ['Why don\'t we take a break?', 'Good idea. I could use some coffee.', 'Because I broke it.', 'It was broken yesterday.', 'It takes ten minutes to get there.', 'Why don\'t we ~?는 “~하자”는 제안이에요. Because로 답하거나 break(휴식/깨다)를 쓴 보기는 함정이에요.'],
    conv: {
      intro: 'Listen to a conversation between friends.',
      script: 'W: Are you still selling your bike?\nM: Yeah, it\'s in great shape. I\'m asking eighty dollars.\nW: Hmm. I was hoping to spend a bit less than that.\nM: Well, if you take it today, I\'ll throw in the lock and the lights for free.\nW: That sounds fair. Let me see it after class.',
      q: q('What does the man offer to do?', 'Include extra items at no cost', 'Lower the price to sixty dollars', 'Deliver the bike to her house', 'Repair the lights on the bike', 'throw in = 덤으로 주다. 가격을 깎은 게 아니라 자물쇠와 전등을 공짜로 준다고 했어요.'),
    },
    long: {
      kind: 'talk', intro: 'Listen to part of a talk in a biology class.',
      script: 'P: How do trees survive the winter? You might think the biggest problem is the cold. Actually, it\'s the lack of water. When the ground freezes, roots can\'t take in water. So many trees drop their leaves, because leaves lose a lot of water into the air. In other words, dropping leaves is a way of saving water. Next time, we\'ll look at trees that keep their leaves all year.',
      q: q('Why do many trees drop their leaves in winter?', 'To avoid losing water', 'To make room for snow', 'To protect their roots from animals', 'To produce more food', '“dropping leaves is a way of saving water” → 물을 잃지 않으려고. Actually, In other words 뒤에 핵심이 나와요.'),
    },
    build: { context: 'Did you find a place to live?', before: 'The', chunks: ['apartment', 'that', 'we', 'visited', 'yesterday', 'was'], after: 'perfect.', extra: 'were', ko: '어제 우리가 가 본 아파트가 딱 좋았어. (주어 apartment를 관계사절이 꾸밈)' },
    email: {
      situation: 'You signed up for a weekend cooking class. However, a family event has been scheduled for the same day.',
      points: ['Explain why you cannot attend the class.', 'Ask whether you can move to a later class.', 'Ask what will happen to the fee you paid.'],
      to: 'info@greenstreetcooking.com', subject: 'Changing my class date',
    },
    discussion: {
      course: 'health science',
      professor: 'Some companies pay employees a small bonus if they exercise regularly. Do you think companies should encourage healthy habits in this way? Explain your opinion.',
      posts: [
        { name: 'Rosa', text: 'Yes. Healthy workers take fewer sick days, so the bonus helps the company as well. It also gives people a reason to start.' },
        { name: 'Ethan', text: 'I do not think a company should get involved in private life. Some people cannot exercise because of health problems, and they would lose money.' },
      ],
    },
    repeat: { setting: 'You are learning to help visitors at an aquarium. Listen to the guide and repeat what he says.', speaker: 'Guide', lines: ['The sharks are fed at noon.', 'Please do not tap on the glass, because loud sounds can frighten the fish.'], ko: ['상어는 정오에 먹이를 먹습니다.', '큰 소리에 물고기가 놀랄 수 있으니 유리를 두드리지 마세요.'] },
    interview: { setting: 'You are talking with a researcher about hobbies.', question: 'Tell me about a hobby you enjoy now. How did you first become interested in it?' },
  },
  {
    topic: '달력 · 기숙사 공지 · 도시 까마귀',
    words:
      'Early farmers needed to know when to plant their crops. They *watched the *moon and the stars *to follow *the changing *seasons. After *many years, *they turned *this knowledge *into the first *calendars. These simple tools made it possible to plan work for the whole year.',
    daily: {
      label: '공지문 읽기', format: 'notice', title: 'Maple Hall — Water Shut-Off',
      body: 'Hot water will not be available on Wednesday, October 9, from 9 a.m. to 3 p.m. while workers replace a pipe in the basement. Cold water will not be affected.\n\nResidents who need a hot shower during these hours may use the facilities at the student gym free of charge. Please bring your own towel.',
      q: q('What are residents told they can do on October 9?', 'Take a shower in another building', 'Help workers in the basement', 'Get a free towel at the gym', 'Use hot water in the morning', '“may use the facilities at the student gym free of charge” → 다른 건물(체육관)에서 샤워. 수건은 직접 가져와야 해요.'),
    },
    academic: {
      title: 'Clever Crows in the City',
      body: 'Many wild animals struggle in cities, but crows have learned to use them. In some Japanese cities, crows place hard nuts on the road and wait for cars to crack the shells. A few birds have even been observed dropping nuts at crosswalks, where they can collect the food safely when the traffic stops.\n\nResearchers are especially interested in how this behavior spreads. Crows living near the place where it was first seen adopted it earlier than those living farther away. This pattern suggests that the birds learn by watching one another rather than being born with the skill.',
      q: q('What can be inferred about crows from the passage?', 'They can learn new behavior from other crows.', 'They are born knowing how to crack nuts.', 'They avoid places with heavy traffic.', 'They live only in Japanese cities.', '가까운 까마귀부터 먼저 따라 했다 → “the birds learn by watching one another”. 서로 보고 배운다는 추론이에요. rather than 뒤는 부정되는 내용!'),
    },
    response: ['Who\'s picking up the guests from the airport?', 'Nobody told me about any guests.', 'I picked the blue one.', 'At Terminal 2.', 'The flight was longer than usual.', '“손님 얘기를 못 들었는데요” = 모른다는 뜻의 간접적인 답이에요. pick이 반복된 보기는 함정!'],
    conv: {
      intro: 'Listen to a conversation at a library.',
      script: 'M: Excuse me, I\'m looking for this book, but it isn\'t on the shelf.\nW: Let me see. Ah, it\'s checked out until the twentieth.\nM: That\'s too late. My paper is due on the fifteenth.\nW: We could request a copy from another library. It usually arrives in three days.\nM: That would be perfect. How do I do that?',
      q: q('Why is the man unable to wait for the book?', 'His paper is due before it is returned.', 'The library is closing soon.', 'He is leaving town on the fifteenth.', 'The book has been lost.', '책은 20일에 돌아오는데 과제는 15일 마감 → 반납 전에 마감이 있어요.'),
    },
    long: {
      kind: 'announcement', intro: 'Listen to an announcement at a train station.',
      script: 'W: Attention, passengers. The 4:15 express train to Lakeview has been delayed by about forty minutes because of heavy snow. Passengers who need to reach Lakeview sooner may take the local train from platform 6 at 4:30. Your express ticket will be accepted on the local train. We apologize for the inconvenience.',
      q: q('What is true about the local train?', 'Passengers can ride it with an express ticket.', 'It has been canceled because of snow.', 'It leaves at 4:15.', 'It costs extra to ride.', '“Your express ticket will be accepted on the local train.” → 급행 표로 탈 수 있어요. 4:15는 급행 시각이라 함정!'),
    },
    build: { context: 'The meeting room is locked.', chunks: ['Can', 'you', 'find out', 'who', 'has', 'the key'], after: '?', extra: 'does', ko: '누가 열쇠를 가지고 있는지 알아봐 줄래? (who가 주어인 간접 의문문)' },
    email: {
      situation: 'Your professor, Dr. Wilson, wrote a recommendation letter for you last month. You have just learned that you were accepted into the summer program.',
      points: ['Share the good news.', 'Thank the professor for the help.', 'Describe what you hope to learn in the program.'],
      to: 'wilson@northcollege.edu', subject: 'Good news about the summer program',
    },
    discussion: {
      course: 'urban studies',
      professor: 'Imagine that a city has an empty piece of land downtown. Some residents want a park, while others want affordable apartments. Which would you choose, and why?',
      posts: [
        { name: 'Dana', text: 'I would choose the apartments. Rents are so high that teachers and nurses have to live far away from their jobs.' },
        { name: 'Miguel', text: 'I would build a park. People who live in small apartments need a place to exercise and meet their neighbors for free.' },
      ],
    },
    repeat: { setting: 'You are learning to assist passengers at a train station. Listen to the supervisor and repeat what she says.', speaker: 'Supervisor', lines: ['Your train leaves from platform nine.', 'If you miss your train, you can use the same ticket until the end of the day.'], ko: ['기차는 9번 승강장에서 출발합니다.', '기차를 놓치시면 오늘까지 같은 표를 쓰실 수 있습니다.'] },
    interview: { setting: 'You are talking with a researcher about city life.', question: 'If you could change one thing about the city or town where you live, what would you change? Why?' },
  },
  {
    topic: '초콜릿 · 분실물 글 · 웃음의 이유',
    words:
      'Chocolate comes from the seeds of the cacao tree. Long *ago, people *in Central *America used *these seeds *to make a *bitter *drink. When *it reached *Europe, cooks *added sugar and milk to make it sweet. The solid chocolate bar we know today did not appear until the nineteenth century.',
    daily: {
      label: '게시글 읽기', format: 'post', title: 'Campus Lost & Found',
      body: 'Found: a small silver ring near the tennis courts on Sunday evening. There are some letters written on the inside. If you think it\'s yours, send me a message and tell me what the letters are. I\'ll leave it at the student center information desk on Friday if nobody contacts me.\n— Noah',
      q: q('Why does Noah ask for the letters?', 'To make sure the ring goes to its owner', 'To learn how to spell a name', 'To find out where the ring was made', 'To decide how much the ring costs', '반지 안쪽 글자를 말하게 하는 건 진짜 주인인지 확인하려는 거예요. 글에 직접 안 써 있지만 목적을 추론하는 문제!'),
    },
    academic: {
      title: 'Why We Laugh',
      body: 'Most people believe that laughter is a response to jokes. To test this idea, a psychologist and his students listened to ordinary conversations in public places and recorded what was said just before people laughed. Surprisingly, most of the comments were not funny at all. They were everyday remarks such as “I should do that, too” or “Look, it\'s Andre.”\n\nThe study also found that people were about thirty times more likely to laugh when they were with others than when they were alone. These findings suggest that laughter is mainly a social signal. It shows friendliness and helps people feel connected to a group.',
      q: q('What is the main idea of the passage?', 'Laughter is more about social connection than humor.', 'People laugh the most when they hear good jokes.', 'Psychologists have difficulty studying laughter.', 'Laughing alone is good for your health.', '농담이 아니라 관계 때문에 웃는다는 게 결론이에요. 첫 문장은 “흔한 오해”라서 그대로 고르면 틀려요.'),
    },
    response: ['How was your interview this morning?', 'I\'ll find out next week.', 'At nine o\'clock.', 'I interviewed the mayor for the newspaper.', 'It\'s a great view.', '어땠냐는 말에 “다음 주에 결과가 나와”라고 돌려 답했어요. interview와 view는 비슷한 소리 함정!'],
    conv: {
      intro: 'Listen to a conversation between two roommates.',
      script: 'W: Did you turn the heat up? It\'s like an oven in here.\nM: Sorry, I was freezing when I got home.\nW: Our bill was huge last month, remember?\nM: You\'re right. How about we keep it at twenty degrees and I\'ll just wear a sweater?\nW: Deal.',
      q: q('What are the speakers mainly discussing?', 'How warm to keep their home', 'Where to buy a sweater', 'Who should cook dinner', 'When to move to a new place', 'heat, bill, twenty degrees → 집 온도 이야기예요. like an oven은 “너무 덥다”는 비유라서 요리와는 상관없어요.'),
    },
    long: {
      kind: 'talk', intro: 'Listen to part of a talk in a marketing class.',
      script: 'P: Have you ever noticed that prices often end in ninety-nine? Nine ninety-nine instead of ten dollars, for example. The difference is only one cent, but it matters. We read numbers from left to right, so our brain pays the most attention to the first number. We see the nine and think, "It\'s about nine dollars." However, this doesn\'t work for everything. Luxury brands usually avoid it, because a round number like five hundred feels more elegant.',
      q: q('What does the speaker say about luxury brands?', 'They tend to use round numbers for prices.', 'They lower their prices by one cent.', 'They print prices in small letters.', 'They pay no attention to their prices.', '“Luxury brands usually avoid it, because a round number ... feels more elegant.” However 뒤에 나온 내용이 문제가 됐어요.'),
    },
    build: { context: 'What did the doctor say?', before: 'She', chunks: ['told', 'me', 'to', 'drink', 'more', 'water'], after: 'every day.', extra: 'drinking', ko: '매일 물을 더 마시라고 하셨어. (tell + 사람 + to + 동사)' },
    email: {
      situation: 'You ordered a pair of running shoes online, but the shoes that arrived were the wrong size.',
      points: ['Describe the problem with your order.', 'Say what you would like the store to do.', 'Explain why you need a quick answer.'],
      to: 'support@quickstepshoes.com', subject: 'Wrong size received',
    },
    discussion: {
      course: 'psychology',
      professor: 'Some people make important decisions quickly by following their feelings. Others take a long time to collect information first. Which approach do you think leads to better decisions? Why?',
      posts: [
        { name: 'Karim', text: 'Collecting information is better. When I bought my first laptop without any research, I regretted it after one week.' },
        { name: 'Sara', text: 'I trust my feelings. If I think too much, I become confused, and sometimes I miss the chance completely.' },
      ],
    },
    repeat: { setting: 'You are learning to work at a shoe store. Listen to the manager and repeat what he says.', speaker: 'Manager', lines: ['What size are you looking for?', 'You can return these shoes within thirty days if you keep the receipt.'], ko: ['어떤 사이즈를 찾으세요?', '영수증이 있으면 30일 안에 이 신발을 반품하실 수 있습니다.'] },
    interview: { setting: 'You are talking with a researcher about shopping.', question: 'Do you prefer shopping online or going to a store? Give a reason and an example.' },
  },
  {
    topic: '다리 · 아르바이트 공고 · 물 절약',
    words:
      'Bridges have connected people for thousands of years. The *first ones *were simple *logs placed *across small *rivers. Later, *builders used *stone to *make longer *bridges that *could carry heavy carts. Today, engineers use steel cables to build bridges that stretch across entire bays.',
    daily: {
      label: '구인 공고 읽기', format: 'notice', title: 'Now Hiring: Weekend Museum Assistant',
      body: 'The City History Museum is looking for a student to help on weekends.\n\n• Hours: Saturday and Sunday, 10 a.m. – 4 p.m.\n• Duties: greet visitors, sell tickets, answer simple questions\n• Requirements: friendly attitude; a second language is a plus but not required\n• No experience needed. We will train you.\n\nTo apply, email a short introduction to jobs@cityhistory.org by May 20.',
      q: q('What must applicants do by May 20?', 'Send an email about themselves', 'Visit the museum on a weekend', 'Complete a training program', 'Take a language test', '“email a short introduction ... by May 20” → 자기소개 메일 보내기. 제2외국어는 a plus(있으면 좋은 것)일 뿐 필수가 아니에요.'),
    },
    academic: {
      title: 'Farming in Dry Lands',
      body: 'Agriculture uses about seventy percent of the fresh water that humans take from rivers and lakes. In traditional irrigation, farmers flood entire fields, but much of this water evaporates before it reaches the roots of the plants.\n\nDrip irrigation offers a more efficient solution. Thin pipes with tiny holes run along each row of crops and release water slowly, exactly where it is needed. This method can reduce water use by up to half. However, the pipes are costly to install and must be cleaned often, so many small farms still cannot afford them.',
      q: q('The word “efficient” in the passage is closest in meaning to', 'making good use of resources', 'easy to find', 'popular with small farms', 'expensive to build', 'efficient = 효율적인. 바로 뒤에 필요한 곳에만 물을 주고 절반으로 줄인다는 설명이 단서예요.'),
    },
    response: ['I can\'t find the file you sent me.', 'Check your spam folder.', 'I\'ll find a seat.', 'She sent it by mail.', 'It was a long line.', '문제를 말하는 평서문에는 해결책을 주는 답이 자연스러워요. find, sent가 반복된 보기는 함정!'],
    conv: {
      intro: 'Listen to a conversation between two coworkers.',
      script: 'M: Do you want to grab lunch at the new noodle place?\nW: I\'d love to, but I\'m swamped. I have to finish these slides by two.\nM: I could bring something back for you.\nW: You\'re a lifesaver! Anything without peanuts is fine.',
      q: q('What does the woman imply about herself?', 'She cannot eat peanuts.', 'She does not like noodles.', 'She has already had lunch.', 'She does not know the restaurant.', '“Anything without peanuts is fine” → 땅콩을 피해야 한다는 뜻이에요. swamped = 일이 아주 많은.'),
    },
    long: {
      kind: 'announcement', intro: 'Listen to an announcement at a university.',
      script: 'W: Good afternoon, everyone. The outdoor movie night will take place this Friday on the library lawn, not in the football stadium as we first announced. The grass in the stadium is being replaced. The film still starts at eight. Bring a blanket or a chair, because there won\'t be any seats. Popcorn will be free for the first hundred students, so come early if you\'re hungry.',
      q: q('What has changed about the movie night?', 'Its location', 'Its starting time', 'The film to be shown', 'The price of popcorn', '“on the library lawn, not in the football stadium as we first announced” → 장소가 바뀌었어요. The film still starts at eight의 still은 “그대로”라는 신호예요.'),
    },
    build: { context: 'Why didn\'t you join us last night?', before: 'I', chunks: ['had', 'to', 'finish', 'the report', 'that', 'was'], after: 'due today.', extra: 'were', ko: '오늘 마감인 보고서를 끝내야 했어. (that was due가 report를 꾸밈)' },
    email: {
      situation: 'You live in a university dormitory. The student in the room next to yours plays loud music late at night, and you have not been able to sleep.',
      points: ['Describe the problem.', 'Explain how it is affecting your studies.', 'Ask the dormitory manager for help.'],
      to: 'manager@pinehall.edu', subject: 'Noise at night',
    },
    discussion: {
      course: 'economics',
      professor: 'Tipping is common in some countries, while in others, service workers simply receive higher wages. Which system do you think is better for workers and customers? Explain your reasons.',
      posts: [
        { name: 'Olivia', text: 'Higher wages are better. Workers can plan their lives when they know how much they will earn each month.' },
        { name: 'Ben', text: 'I like tipping. It gives servers a reason to be friendly, and customers can show that they are happy with the service.' },
      ],
    },
    repeat: { setting: 'You are learning to work at a museum. Listen to the trainer and repeat what she says.', speaker: 'Trainer', lines: ['The gift shop is next to the exit.', 'Students with a valid identification card can enter for free on the first Sunday of the month.'], ko: ['기념품점은 출구 옆에 있습니다.', '유효한 학생증이 있는 학생은 매달 첫째 일요일에 무료로 들어갈 수 있습니다.'] },
    interview: { setting: 'You are talking with a researcher about work.', question: 'What kind of job would you like to have in the future? What makes it attractive to you?' },
  },
  {
    topic: '기억 · 세미나 이메일 · 화석 발자국',
    words:
      'Human memory does not work like a video recording. Each *time we *remember an *event, the *brain rebuilds *it from *separate pieces *of information. *During this *process, small *details may change without our noticing. As a result, two people can describe the same event in very different ways and both feel completely certain.',
    daily: {
      label: '이메일 읽기', format: 'email',
      meta: [{ k: 'To', v: 'All seminar participants' }, { k: 'From', v: 'Dr. Helen Moss' }, { k: 'Subject', v: 'Change to our final session' }],
      body: 'Dear all,\n\nOur guest speaker, Dr. Ito, has kindly agreed to join our last session, but she is only free in the morning. We will therefore meet at 9:30 a.m. rather than 2 p.m. on June 4. If you have another class at that time, let me know by Friday and I will share a recording with you.\n\nThe room and the reading list are unchanged.\n\nBest,\nHelen Moss',
      q: q('Who should contact Dr. Moss by Friday?', 'Students who cannot attend in the morning', 'Students who want to meet Dr. Ito alone', 'Students who need the reading list', 'Students who cannot find the room', '“If you have another class at that time, let me know by Friday” → 그 시간(아침)에 올 수 없는 학생. If ~, let me know가 정답 자리예요.'),
    },
    academic: {
      title: 'Reading Ancient Footprints',
      body: 'Bones tell scientists what an ancient animal looked like, but footprints reveal how it lived. By measuring the distance between prints, researchers can estimate how fast an animal was moving. The depth of each print offers clues about its weight and the condition of the ground.\n\nFootprints can also record behavior that bones never could. At one site, dozens of tracks from plant-eating dinosaurs run side by side in the same direction, with the smaller prints in the middle. Many scientists interpret this arrangement as evidence that the animals traveled in groups and protected their young. Still, footprints have a limitation: it is rarely possible to say exactly which species made them.',
      q: q('According to the passage, what is a disadvantage of studying footprints?', 'It is hard to identify the species that left them.', 'They give no information about an animal\'s weight.', 'They are usually destroyed by bones.', 'They cannot show how fast an animal moved.', '“footprints have a limitation: it is rarely possible to say exactly which species made them” → disadvantage = limitation로 바꿔 쓴 표현이에요.'),
    },
    response: ['Has the budget been approved yet?', 'The director is reviewing it now.', 'It\'s about five thousand dollars.', 'I bought it last week.', 'Yes, that\'s good proof.', '지금 검토 중 = 아직 승인되지 않았다는 간접적인 답이에요. approved와 proof는 비슷한 소리 함정!'],
    conv: {
      intro: 'Listen to a conversation between a student and an advisor.',
      script: 'M: I\'d like to drop my statistics class. It\'s just too much with my part-time job.\nW: I understand, but you\'ll need it before you can take the research course next year.\nM: Oh, I didn\'t realize that.\nW: There\'s an evening section that moves at a slower pace. It has the same credits, and two seats are still open.\nM: Hmm, evenings could actually work better for me.',
      q: q('What will the man most likely do?', 'Switch to a different section of the course', 'Quit his part-time job', 'Take the research course this year', 'Drop statistics and take it online later', '“evenings could actually work better for me” → 저녁 반으로 옮길 것 같아요. 처음 계획(drop)에서 바뀐 흐름을 따라가야 해요.'),
    },
    long: {
      kind: 'talk', intro: 'Listen to part of a talk in an architecture class.',
      script: 'P: When we think of great buildings, we think of architects. But today I want to talk about a man who sold elevators. In the 1850s, elevators already existed, but people were afraid to ride them, because the rope could break. So Elisha Otis invented a brake that would stop the elevator automatically. To prove it worked, he stood on a platform high above a crowd and had the rope cut. The platform didn\'t fall. It sounds like a small thing, but it changed everything. Before that, buildings rarely had more than six floors, and the top floors were the cheapest. After the safety elevator, cities could grow upward, and the top floor became the most desirable place to live.',
      q: q('What is the speaker\'s main point?', 'A safety device changed the way cities were built.', 'Architects refused to use elevators in their buildings.', 'Elisha Otis was the first person to build an elevator.', 'The top floors of buildings have always been expensive.', '안전 브레이크라는 작은 발명 덕분에 도시가 위로 자랄 수 있었다는 이야기예요. “It changed everything” 뒤가 요지! 엘리베이터 자체는 이미 있었다고 했으니 “처음 만든 사람”은 함정이에요.'),
    },
    build: { context: 'The professor changed the format of the exam.', chunks: ['Did', 'she', 'explain', 'why', 'the change', 'was'], after: 'necessary?', extra: 'did', ko: '왜 변경이 필요한지 설명하셨어? (why + 주어 + was)' },
    email: {
      situation: 'You are a member of a campus environmental club. The university is planning to cut down several old trees to build a new parking lot, and your club disagrees with this plan.',
      points: ['Explain why the trees are important to students.', 'Suggest another solution to the parking problem.', 'Request a meeting to discuss the plan.'],
      to: 'facilities@riverdale.edu', subject: 'Concerns about the parking lot plan',
    },
    discussion: {
      course: 'media and communication',
      professor: 'Some companies now use computer-generated voices and faces in their advertisements instead of hiring real actors. Should companies be required to tell the public when they do this? Why or why not?',
      posts: [
        { name: 'Nadia', text: 'Absolutely. Customers have a right to know what is real. If a company hides it, I would start to doubt everything else it says.' },
        { name: 'Lucas', text: 'I do not think a rule is necessary. Advertisements have always used special effects, and people already know that ads are not real life.' },
      ],
    },
    repeat: { setting: 'You are training to lead a seminar for new graduate students. Listen to the coordinator and repeat what he says.', speaker: 'Coordinator', lines: ['Please sign the attendance sheet by the door.', 'Those of you who are presenting today should upload your slides before the session begins.'], ko: ['문 옆에 있는 출석표에 서명해 주세요.', '오늘 발표하는 분들은 세미나가 시작되기 전에 슬라이드를 올려 주세요.'] },
    interview: { setting: 'You are talking with a researcher about memory and learning.', question: 'Some people say that memorizing facts is a waste of time because we can look everything up online. Do you agree or disagree? Why?' },
  },
  {
    topic: '철새 · 건강 안내문 · 도시의 소음',
    words:
      'Every autumn, billions of birds leave their homes and fly south. How *they find *their way *has puzzled *scientists for *centuries. Recent *studies suggest *that some *birds can *sense the *magnetic field of the Earth. Others seem to rely on the position of the sun and the stars, or on familiar landmarks such as rivers.',
    daily: {
      label: '안내문 읽기', format: 'notice', title: 'Student Health Center: Flu Shots',
      body: 'Free flu shots are available to all enrolled students from October 1 to November 15. No appointment is necessary on weekdays before noon. For afternoon visits, please book online at least one day ahead.\n\nStudents who have had a fever in the past 48 hours should wait until they have fully recovered. Faculty and staff may also receive a shot for a fee of $20.',
      q: q('Which of the following is true according to the notice?', 'Afternoon visits must be arranged in advance.', 'Flu shots are free for faculty members.', 'Students with a fever will be treated first.', 'The center gives flu shots until the end of November.', '“For afternoon visits, please book online at least one day ahead.” → 미리 예약. 교직원은 20달러, 기한은 11월 15일까지예요. 세부 조건을 하나씩 지워 보세요.'),
    },
    academic: {
      title: 'Birdsong in Noisy Cities',
      body: 'City life is loud, and noise can be a serious problem for birds, which depend on songs to attract mates and defend territory. Traffic produces mostly low-pitched sound that easily drowns out low notes. Biologists comparing urban and forest populations of the same species found that city birds tend to sing at a higher pitch, where there is less competition from traffic.\n\nWhen streets suddenly became quiet during the spring of 2020, researchers in San Francisco had a rare opportunity. Within weeks, local sparrows returned to lower, softer songs that had not been heard there for decades. The adjustment indicates that birds respond to noise far more flexibly than scientists had assumed.',
      q: q('Why does the author discuss the spring of 2020?', 'To provide evidence that birds can quickly change their songs', 'To explain why so many birds left the city of San Francisco', 'To argue that traffic noise is increasing', 'To describe the first study of forest birds', '거리가 조용해지자 몇 주 만에 노래가 달라졌다 → 새들이 유연하게 바뀐다는 근거예요. 마지막 문장(The adjustment indicates ~)이 답을 알려 줘요.'),
    },
    response: ['Didn\'t you say the workshop starts at ten?', 'They pushed it back an hour.', 'I bought it at the shop.', 'It was a good start.', 'Ten people signed up.', 'push back = 뒤로 미루다. “응, 그런데 한 시간 늦춰졌어”라는 뜻이에요. workshop과 shop, ten을 이용한 함정 주의!'],
    conv: {
      intro: 'Listen to a conversation between two classmates.',
      script: 'W: Have you started the group report yet?\nM: Not really. I\'m waiting for Kevin\'s data. He keeps saying he\'ll send it "tomorrow."\nW: Again? At this rate, we\'ll never finish.\nM: I know. Should we tell the professor?\nW: Let\'s give him one more day. But in the meantime, we could write the introduction. We don\'t need his numbers for that.\nM: Fair enough.',
      q: q('What do the speakers decide to do?', 'Work on a part that does not require the data', 'Speak to the professor about it right away', 'Collect the data themselves', 'Ask Kevin to leave the group', '“we could write the introduction. We don\'t need his numbers for that” → 자료가 필요 없는 부분부터 쓰기로 했어요. Fair enough = 좋아, 그러자.'),
    },
    long: {
      kind: 'announcement', intro: 'Listen to an announcement from a student organization.',
      script: 'M: Hi, everyone. Thanks to all of you, our book drive has collected over two thousand books, twice as many as last year. We now need volunteers to sort them by age group before we deliver them to local schools. If you can spare even an hour this weekend, come to the student lounge. And please, no more donations for now. We\'ve completely run out of space!',
      q: q('What does the speaker ask listeners to do?', 'Help organize the books', 'Donate more books', 'Visit local schools', 'Find a larger storage room', '“We now need volunteers to sort them” → sort = organize로 바꿔 말했어요. 기부는 더 받지 않는다고 했으니 함정!'),
    },
    build: { context: 'How was the conference?', before: 'The', chunks: ['researcher', 'who', 'gave', 'the final talk', 'was', 'extremely'], after: 'persuasive.', extra: 'giving', ko: '마지막 발표를 한 연구자가 아주 설득력 있었어. (who gave ~가 주어를 꾸밈)' },
    email: {
      situation: 'You recently attended a workshop on public speaking at your university. It was helpful, but there were too many participants, and you had no chance to practice.',
      points: ['Say what you found useful about the workshop.', 'Describe the problem you experienced.', 'Suggest how future workshops could be improved.'],
      to: 'workshops@studentlearning.edu', subject: 'Feedback on the speaking workshop',
    },
    discussion: {
      course: 'environmental policy',
      professor: 'Air travel is a growing source of pollution. Some people suggest that short flights should be banned when the same trip can be made by train in a few hours. Do you support this idea? Explain why.',
      posts: [
        { name: 'Camille', text: 'I support it. Trains produce far less pollution, and they take you directly to the city center, so you hardly lose any time.' },
        { name: 'Raj', text: 'A ban goes too far. Train tickets are often more expensive than flights, and some travelers need to connect to an international flight.' },
      ],
    },
    repeat: { setting: 'You are training to work at a student health center. Listen to the nurse and repeat what she says.', speaker: 'Nurse', lines: ['Please fill out this form before you see the doctor.', 'If you are taking any medicine, make sure you write down its name and how often you take it.'], ko: ['진료를 받기 전에 이 양식을 작성해 주세요.', '드시는 약이 있으면 약 이름과 얼마나 자주 드시는지 꼭 적어 주세요.'] },
    interview: { setting: 'You are talking with a researcher about health.', question: 'Describe something you do to stay healthy. Has it made a real difference in your life?' },
  },
  {
    topic: '유리 · 구독 취소 이메일 · 미루는 습관',
    words:
      'Glass is made from one of the most common materials on Earth: sand. When *sand is *heated to a *very *high temperature, *it melts *and turns *into a *clear liquid. *Workers can *then shape it before it cools. Because glass can be melted again and again without losing quality, it is one of the easiest materials to recycle.',
    daily: {
      label: '이메일 읽기', format: 'email',
      meta: [{ k: 'To', v: 'Marta Silva' }, { k: 'From', v: 'StreamBox Support' }, { k: 'Subject', v: 'Your subscription' }],
      body: 'Dear Marta,\n\nWe have received your request to cancel your StreamBox subscription. You will continue to have full access until the end of your current billing period on August 31. After that date, your saved lists will be kept for 90 days in case you decide to return.\n\nIf you did not make this request, please change your password immediately and contact us at the number below.\n\nStreamBox Support',
      q: q('What will happen on September 1?', 'Marta will no longer be able to watch StreamBox.', 'Marta\'s saved lists will be deleted.', 'Marta will be charged for another month.', 'Marta will receive a new password.', '이용은 8월 31일까지 → 9월 1일에는 볼 수 없어요. 저장 목록은 그 뒤 90일 동안 남아 있어요.'),
    },
    academic: {
      title: 'Why We Put Things Off',
      body: 'Procrastination, the habit of delaying tasks we know we should do, is commonly blamed on laziness or poor time management. Recent research points to a different cause. According to several psychologists, people delay tasks mainly to escape the unpleasant feelings connected with them, such as boredom, anxiety, or fear of failure. Avoiding the task brings immediate relief, and this relief rewards the behavior, making it more likely to happen again.\n\nThis view has practical consequences. If procrastination is an emotional problem, a better calendar alone will not solve it. In one study, students who forgave themselves for delaying their preparation for a first exam actually delayed less before the second. Reducing guilt, the researchers concluded, made it easier to face the material again. Another useful technique is to begin with a step so small that it hardly feels like work at all.',
      q: q('According to the passage, what is the main reason people procrastinate?', 'They want to avoid negative emotions.', 'They do not know how to use a calendar.', 'They are lazier than other people.', 'They have forgiven themselves too often.', '“people delay tasks mainly to escape the unpleasant feelings” → unpleasant feelings = negative emotions. 게으름·시간 관리는 첫 문장에서 “흔한 오해”로 나온 내용이라 함정이에요.'),
    },
    response: ['Could you turn in the form by Thursday?', 'I\'ve already given it to your assistant.', 'Turn left at the corner.', 'It\'s only Wednesday today, isn\'t it?', 'Yes, he\'s well informed.', 'turn in = 제출하다. “이미 조교에게 냈어요”라는 답이에요. Turn left, informed는 소리 함정!'],
    conv: {
      intro: 'Listen to a conversation between a student and a professor.',
      script: 'W: Professor Lang, I read your comments on my draft. You said the argument was too broad?\nM: Yes. You\'re trying to cover the entire history of advertising in five pages.\nW: So I should pick a shorter period?\nM: That\'s one way. Or you could focus on a single campaign and use it to show how the industry changed.\nW: Oh, I like that. The soap ads from the 1920s would be a perfect case.',
      q: q('What does the professor suggest the student do?', 'Concentrate on one example', 'Write a longer paper', 'Choose a topic other than advertising', 'Add more historical periods', '“focus on a single campaign” = 한 가지 사례에 집중. focus on → concentrate on, a single campaign → one example로 바꿔 썼어요.'),
    },
    long: {
      kind: 'talk', intro: 'Listen to part of a talk in an economics class.',
      script: 'P: Let\'s say you paid twenty dollars for a movie ticket, and after thirty minutes, you realize the movie is terrible. Do you stay or leave? Most people stay, because they don\'t want to waste the money. But think about it. The twenty dollars is gone either way. The only thing you can still save is your time. Economists call this the sunk cost effect. And it doesn\'t only happen with movies. Companies keep spending money on failing projects for exactly the same reason.',
      q: q('Why does the professor talk about a bad movie?', 'To introduce an economic idea with a familiar situation', 'To complain about the price of tickets', 'To recommend a better film to students', 'To explain how large movie companies make their money', '강연 첫머리의 일상 예시는 거의 항상 “개념 소개용”이에요. 바로 뒤에 sunk cost effect라는 용어가 나와요.'),
    },
    build: { context: 'I heard your team is hiring.', before: 'We', chunks: ['are looking for', 'someone', 'who', 'can', 'work', 'independently'], after: 'on weekends.', extra: 'works', ko: '주말에 혼자서도 일할 수 있는 사람을 찾고 있어. (who can + 동사원형)' },
    email: {
      situation: 'You are the president of the photography club. Last week, a member named Chris complained that a few experienced members make all the decisions.',
      points: ['Thank Chris for sharing the concern.', 'Explain how decisions are currently made.', 'Propose a way to include more members.'],
      to: 'chris.nolan@campusmail.edu', subject: 'Your concern about the club',
    },
    discussion: {
      course: 'business ethics',
      professor: 'Many online stores collect information about what customers view and buy in order to recommend products. Do the benefits of this practice outweigh the risks to privacy? Give reasons for your view.',
      posts: [
        { name: 'Ivy', text: 'I think they do. Recommendations have helped me discover books I love, and I would rather see useful ads than random ones.' },
        { name: 'Samuel', text: 'For me, the risks are greater. We rarely know who else receives our information, and a data leak can affect people for years.' },
      ],
    },
    repeat: { setting: 'You are training to work at a recycling center. Listen to the supervisor and repeat what he says.', speaker: 'Supervisor', lines: ['Glass bottles go in the green container.', 'Please remove the caps and rinse the bottles before you bring them to the center.'], ko: ['유리병은 초록색 통에 넣습니다.', '센터에 가져오기 전에 뚜껑을 떼고 병을 헹궈 주세요.'] },
    interview: { setting: 'You are talking with a researcher about relationships.', question: 'Tell me about a time when your first impression of a person turned out to be wrong. What happened?' },
  },
  {
    topic: '지하 균류 · 셔틀 시간표 · 향신료 무역',
    words:
      'Beneath a forest floor lies a hidden network of fungi. These *tiny threads *connect the *roots of *different trees *and help *them exchange *water and *nutrients. In *return, the *trees provide the fungi with sugar. Some researchers even believe that trees can use this network to warn their neighbors about insect attacks.',
    daily: {
      label: '시간표 읽기', format: 'schedule', title: 'North Campus Shuttle — Winter Break Schedule',
      body: 'Library → Train Station\n8:00 a.m. · 11:00 a.m. · 3:00 p.m. · 6:00 p.m.*\n\nTrain Station → Library\n8:30 a.m. · 11:30 a.m. · 3:30 p.m. · 6:30 p.m.*\n\n* Weekdays only\n\nThere will be no service on December 25 or January 1. Large suitcases must be stored under the bus. In case of heavy snow, check the shuttle page for updates before leaving.',
      q: q('What is the last shuttle a student can take from the library on a Saturday?', '3:00 p.m.', '3:30 p.m.', '6:00 p.m.', '6:30 p.m.', '별표(*)는 “평일만” → 토요일에는 6시 버스가 없어요. 3:30은 역에서 출발하는 시간이라 함정! 표에서는 작은 글씨를 꼭 확인해요.'),
    },
    academic: {
      title: 'Pepper and World Trade',
      body: 'Today, black pepper sits on almost every kitchen table, but in medieval Europe it was precious enough to be used as payment for rent and taxes. Its high price resulted less from scarcity in the lands where it grew than from the length of its journey. Pepper passed from the southwest coast of India through the hands of many merchants, each of whom added a profit before it reached European markets.\n\nThe desire to avoid these middlemen motivated rulers to finance voyages in search of a direct sea route. When Portuguese ships finally reached India in 1498, the old trading cities gradually lost their control over the spice trade, and the center of European commerce shifted from the Mediterranean to the Atlantic coast.',
      q: q('According to the passage, why was pepper expensive in medieval Europe?', 'Many traders took a profit along the way.', 'It was very rare in the places where it grew.', 'Kings used all of it to pay their taxes.', 'It could be transported only by Portuguese ships.', '“less from scarcity ... than from the length of its journey” + 상인마다 이윤을 붙였다 → 정답. less A than B는 B가 진짜 이유예요.'),
    },
    response: ['Would you rather meet in person or online?', 'Whatever works best for you.', 'Yes, I met that person.', 'The line is too long.', 'I\'d rather not say his name.', 'A or B 질문에 “편한 대로 해”라고 답했어요. person, online/line, rather를 이용한 함정이 가득해요.'],
    conv: {
      intro: 'Listen to a conversation between two students.',
      script: 'M: I can\'t believe I got a C on that presentation. I practiced for a week.\nW: Your content was solid. But honestly, you were reading from your notes the whole time.\nM: Was it that obvious?\nW: Kind of. Next time, just write down key words. That way, you\'ll have to look up and actually talk to people.\nM: Easier said than done.',
      q: q('What does the man mean when he says, “Easier said than done”?', 'He thinks the advice will be difficult to follow.', 'He believes the presentation was easy.', 'He wants the woman to speak more slowly.', 'He has already tried using key words.', 'Easier said than done = 말은 쉽지. 조언대로 하기가 어려울 거라는 뜻이에요.'),
    },
    long: {
      kind: 'announcement', intro: 'Listen to an announcement in a laboratory class.',
      script: 'P: One change before next week\'s lab. We were going to test water samples from the river, but the water is too high after all this rain, and it isn\'t safe to collect them. So we\'ll use the samples that last year\'s class froze and stored. This means you\'ll be able to compare your results with theirs, which should be interesting. Please read section four of the manual, not section three, before you come.',
      q: q('Why did the professor change the plan?', 'Weather conditions made the river unsafe.', 'The laboratory equipment was damaged.', 'Last year\'s results were incorrect.', 'The students had not read the manual.', '“the water is too high after all this rain, and it isn\'t safe” → 비 때문에 강이 위험해요. too high after rain → weather conditions로 바꿔 말했어요.'),
    },
    build: { context: 'Why is everyone standing outside?', chunks: ['No one', 'seems', 'to know', 'when', 'the building', 'will'], after: 'reopen.', extra: 'does', ko: '건물이 언제 다시 열지 아무도 모르는 것 같아. (when + 주어 + will)' },
    email: {
      situation: 'You applied for a part-time position as a research assistant three weeks ago, but you have not received a reply. Meanwhile, another employer has offered you a job.',
      points: ['Ask about the status of your application.', 'Explain why you need an answer soon.', 'Express why you are still interested in the position.'],
      to: 'dr.kessler@marinelab.org', subject: 'Status of my application',
    },
    discussion: {
      course: 'international relations',
      professor: 'Some people argue that every university student should be required to spend at least one semester abroad. Others believe this should remain a personal choice. What is your position, and why?',
      posts: [
        { name: 'Anya', text: 'I am in favor of it. Living in another country forces you to solve problems by yourself, and that kind of confidence cannot be learned in a classroom.' },
        { name: 'Theo', text: 'It should be a choice. Even with financial aid, some students have to support their families and cannot simply leave for six months.' },
      ],
    },
    repeat: { setting: 'You are training to drive a campus shuttle. Listen to the supervisor and repeat what she says.', speaker: 'Supervisor', lines: ['This shuttle does not stop at the hospital.', 'In case of heavy snow, the last bus of the day may leave earlier than scheduled.'], ko: ['이 셔틀은 병원에 서지 않습니다.', '눈이 많이 오면 그날 마지막 버스가 예정보다 일찍 출발할 수 있습니다.'] },
    interview: { setting: 'You are talking with a researcher about travel and culture.', question: 'Do you think traveling to other countries is the best way to understand different cultures? Why or why not?' },
  },
  {
    topic: '번역 · 콘퍼런스 공지 · 게으른 뇌',
    words:
      'Translating a poem is far more difficult than translating a manual. A *poet chooses *words not *only for *their meaning *but also *for their *sound and *rhythm. When *these cannot *be carried into another language, the translator must decide what to keep and what to give up. In this sense, every translation is a new work of art.',
    daily: {
      label: '공지문 읽기', format: 'notice', title: 'Call for Student Presentations',
      body: 'The Undergraduate Research Conference invites students from all departments to present their work on April 18.\n\nProposals (maximum 300 words) are due February 28. Selected presenters will be notified by March 14 and will be paired with a faculty mentor. Presentations should last no longer than 12 minutes, followed by a short question period.\n\nGroup projects are welcome, but only one proposal per group will be accepted. Students who presented last year may apply with new material only.',
      q: q('What is indicated about students who presented last year?', 'They may take part if they have a new topic.', 'They are not allowed to apply again.', 'They will serve as mentors to others.', 'They must submit two proposals.', '“may apply with new material only” → 새 내용이면 지원 가능. only를 “지원 못 한다”로 오해하면 함정에 빠져요.'),
    },
    academic: {
      title: 'The Energy-Saving Brain',
      body: 'Although the human brain makes up only about two percent of body weight, it consumes roughly twenty percent of the body\'s energy. To cope with this demand, the brain relies heavily on habits. When an action is repeated often enough, control over it moves from regions responsible for conscious thought to deeper structures that require less effort.\n\nThis transfer explains why an experienced driver can hold a conversation while driving, whereas a beginner cannot. It also explains why habits are so persistent. The brain does not distinguish between helpful routines and harmful ones; it simply preserves whatever saves energy. Psychologists therefore suggest that replacing an unwanted habit with a new one is more effective than trying to eliminate it entirely.',
      q: q('What can be inferred about a beginning driver?', 'Driving still requires the driver\'s conscious attention.', 'Driving uses less energy than having a conversation.', 'The driver has already formed a harmful habit.', 'The driver\'s brain is smaller than that of an expert.', '초보는 운전이 아직 습관이 아니라서 의식적인 생각이 필요하고, 그래서 대화를 함께 못 해요. whereas로 대조한 부분에서 추론하는 문제!'),
    },
    response: ['I was hoping to get an extension on my essay.', 'That depends on your reason.', 'I hope you get well soon.', 'It\'s an extension cord.', 'It was about modern poetry.', '부탁을 돌려 말한 평서문이에요. “이유에 따라 달라요”가 자연스러운 답. extension(기한 연장/연장선), hope 반복은 함정!'],
    conv: {
      intro: 'Listen to a conversation between two graduate students.',
      script: 'W: Are you going to apply for the grant? The deadline\'s Friday.\nM: I was planning to, but it says you need at least one published paper.\nW: Look at the fine print. A conference paper counts, too.\nM: Seriously? I presented one in Denver last fall.\nW: Then what are you waiting for?',
      q: q('What does the woman help the man realize?', 'He meets the requirements for the grant.', 'He has missed the deadline.', 'He should publish his paper in Denver.', 'He needs to attend another conference.', '학회 논문도 인정된다 + 작년 가을에 발표했다 → 지원 자격이 된다는 뜻이에요. 정보 두 개를 합쳐야 풀려요.'),
    },
    long: {
      kind: 'talk', intro: 'Listen to part of a talk in an environmental science class.',
      script: 'P: When we hear the word "desert," we imagine sand and heat. But scientifically, a desert is defined by one thing only: how little precipitation it gets. By that definition, the largest desert in the world isn\'t the Sahara. It\'s Antarctica. The interior receives less than five centimeters of precipitation a year. You might ask, "Then why is there so much ice?" Well, because it\'s so cold, the little snow that does fall almost never melts. It has simply been piling up for millions of years.',
      q: q('Why is there so much ice in Antarctica, according to the speaker?', 'Snow has built up over a very long time.', 'It snows heavily throughout the year.', 'Rain freezes before it reaches the ground.', 'Sand prevents the ice from melting.', '“It has simply been piling up for millions of years” → pile up = build up. 눈이 많이 와서가 아니라 안 녹아서 쌓인 거예요. 스스로 묻고 답하는 부분이 정답 자리!'),
    },
    build: { context: 'What did the reviewers think of your article?', before: 'They', chunks: ['suggested', 'that', 'I', 'include', 'the data', 'collected'], after: 'last year.', extra: 'including', ko: '작년에 모은 자료를 넣으라고 제안했어. (suggest that + 주어 + 동사원형, collected가 data를 꾸밈)' },
    email: {
      situation: 'Your university is considering ending its free tutoring program because of the cost. You have used the program and want it to continue.',
      points: ['Describe how the program has helped you.', 'Explain what might happen if the program ends.', 'Suggest a way to reduce the cost.'],
      to: 'student.affairs@westfield.edu', subject: 'Please keep the tutoring program',
    },
    discussion: {
      course: 'philosophy',
      professor: 'We often admire people who achieve great success. Some thinkers claim that success depends mostly on hard work, while others argue that luck plays a larger role than we admit. What do you think? Support your answer with an example.',
      posts: [
        { name: 'Greta', text: 'Hard work matters more. Lucky chances come to many people, but only those who have prepared can use them.' },
        { name: 'Kenji', text: 'We underestimate luck. Being born in a peaceful country with good schools is already a huge advantage that nobody earns.' },
      ],
    },
    repeat: { setting: 'You are training to host an academic conference. Listen to the organizer and repeat what he says.', speaker: 'Organizer', lines: ['Name tags are available at the registration desk.', 'Presenters whose sessions begin after lunch should test their equipment during the morning break.'], ko: ['이름표는 등록 데스크에 있습니다.', '점심 이후에 발표하는 분들은 오전 쉬는 시간에 장비를 점검해 주세요.'] },
    interview: { setting: 'You are talking with a researcher about success and motivation.', question: 'Do you think schools should reward students for their effort or for their results? Explain your opinion with an example.' },
  },
]

export const MINI_TESTS: MockTest[] = SEEDS.map((s, i) => make(i + 1, s))
