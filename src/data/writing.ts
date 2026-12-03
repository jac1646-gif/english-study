/**
 * 라이팅 기본 문제 (직접 작성).
 * 문장 만들기: 새 토플 Build a Sentence 유형. 상대의 말(context)에 답하는 문장을 단어 카드로 완성한다.
 * extra: 헷갈리게 섞어 넣는 필요 없는 단어 1개
 */

export interface SentenceSeed {
  context: string
  answer: string
  ko: string
  extra: string
}

export const SENTENCES: SentenceSeed[] = [
  { context: 'Did you finish the lab report?', answer: 'I still need to add the graphs.', ko: '아직 그래프를 넣어야 해.', extra: 'yet' },
  { context: 'Where are you going after class?', answer: 'I am going to the career center.', ko: '취업 지원 센터에 가.', extra: 'went' },
  { context: 'Why were you late this morning?', answer: 'The bus did not come on time.', ko: '버스가 제시간에 안 왔어.', extra: 'because' },
  { context: 'Can you help me with this assignment?', answer: 'I can meet you in the library tonight.', ko: '오늘 밤 도서관에서 만날 수 있어.', extra: 'at' },
  { context: 'What did the professor say about the exam?', answer: 'She said it will cover chapters three to five.', ko: '3장부터 5장까지 나온다고 하셨어.', extra: 'says' },
  { context: 'How was the guest lecture yesterday?', answer: 'It was more interesting than I expected.', ko: '생각보다 더 재미있었어.', extra: 'most' },
  { context: 'Are you joining the study group?', answer: 'I would like to, but I have a part-time job.', ko: '그러고 싶은데 아르바이트가 있어.', extra: 'want' },
  { context: 'Have you chosen your major yet?', answer: 'I am thinking about environmental science.', ko: '환경과학을 생각하고 있어.', extra: 'think' },
  { context: 'Do you know when the library closes?', answer: 'It closes at ten on weekdays.', ko: '평일에는 10시에 닫아.', extra: 'in' },
  { context: 'Why did you drop the chemistry class?', answer: 'The schedule conflicted with my other course.', ko: '시간표가 다른 수업과 겹쳤어.', extra: 'conflict' },
  { context: 'Could you send me the lecture notes?', answer: 'I will email them to you after lunch.', ko: '점심 먹고 이메일로 보내 줄게.', extra: 'sent' },
  { context: 'What are you doing this weekend?', answer: 'I am planning to visit my cousin in Boston.', ko: '보스턴에 있는 사촌을 만나러 갈 계획이야.', extra: 'plan' },
  { context: 'Is the computer lab open now?', answer: 'It is closed for maintenance until Monday.', ko: '월요일까지 점검 때문에 닫혀 있어.', extra: 'close' },
  { context: 'How did you do on the quiz?', answer: 'I got a better score than last time.', ko: '지난번보다 점수가 더 좋았어.', extra: 'good' },
  { context: 'Why is the hallway so crowded?', answer: 'Students are waiting to register for classes.', ko: '학생들이 수강 신청하려고 기다리고 있어.', extra: 'waited' },
  { context: 'Did you read the article for today?', answer: 'I read it twice, but it was hard to understand.', ko: '두 번 읽었는데 이해하기 어려웠어.', extra: 'understood' },
  { context: 'Where can I buy a parking permit?', answer: 'You can buy one at the transportation office.', ko: '교통 사무실에서 살 수 있어요.', extra: 'bought' },
  { context: 'What is the main idea of the passage?', answer: 'It explains how bees communicate with each other.', ko: '벌들이 서로 어떻게 소통하는지 설명해.', extra: 'explain' },
  { context: 'Why do some birds fly south in winter?', answer: 'They need to find food and warmer weather.', ko: '먹이와 더 따뜻한 날씨를 찾아야 해서야.', extra: 'warm' },
  { context: 'Should I take notes during the lecture?', answer: 'It is a good idea to write down key terms.', ko: '핵심 용어를 적어 두는 게 좋아.', extra: 'writes' },
  { context: 'Are you free to talk now?', answer: 'Sorry, I have to finish this report first.', ko: '미안, 이 보고서 먼저 끝내야 해.', extra: 'finished' },
  { context: 'How long have you lived in the dorm?', answer: 'I have lived there since last September.', ko: '작년 9월부터 거기 살았어.', extra: 'for' },
  { context: 'Who is in charge of the event?', answer: 'The student council is organizing it this year.', ko: '올해는 학생회가 준비하고 있어.', extra: 'organize' },
  { context: 'What happened to the experiment?', answer: 'We had to repeat it because of an error.', ko: '오류 때문에 다시 해야 했어.', extra: 'repeated' },
  { context: 'Do you want to grab coffee later?', answer: "Sure, let's meet at the cafe near the gym.", ko: '좋아, 체육관 근처 카페에서 만나자.', extra: 'meeting' },
  { context: 'Why is this topic important?', answer: 'It helps us understand how cities grow.', ko: '도시가 어떻게 성장하는지 이해하게 도와줘.', extra: 'growing' },
  { context: 'Did the professor extend the deadline?', answer: 'Yes, we have one more week to finish.', ko: '응, 끝내는 데 일주일 더 생겼어.', extra: 'many' },
  { context: 'What do you usually eat for breakfast?', answer: 'I usually have cereal and a banana.', ko: '보통 시리얼이랑 바나나를 먹어.', extra: 'eating' },
  { context: 'How can I improve my listening skills?', answer: 'Try listening to short podcasts every day.', ko: '매일 짧은 팟캐스트를 들어 봐.', extra: 'listen' },
  { context: 'Was the museum trip worth it?', answer: 'It was the best field trip I have taken.', ko: '내가 가 본 현장 학습 중 최고였어.', extra: 'better' },
]

/** 이메일 쓰기 (새 토플 Write an Email 유형) 상황 */
export interface EmailPrompt {
  title: string
  situation: string
  /** 꼭 넣을 내용 */
  points: string[]
}

export const EMAIL_PROMPTS: EmailPrompt[] = [
  {
    title: '교수님께 마감 연장 부탁',
    situation: 'You were sick last week and could not finish your essay. Write an email to Professor Kim.',
    points: ['아팠던 상황 설명', '마감 연장 부탁', '언제까지 낼 수 있는지'],
  },
  {
    title: '룸메이트에게 소음 문제',
    situation: 'Your roommate plays music late at night. Write an email to your roommate.',
    points: ['문제 설명', '나에게 미치는 영향', '해결 방법 제안'],
  },
  {
    title: '도서관에 책 분실 알리기',
    situation: 'You lost a library book. Write an email to the library staff.',
    points: ['무슨 책인지', '어떻게 잃어버렸는지', '어떻게 해결하고 싶은지'],
  },
  {
    title: '스터디 그룹 일정 바꾸기',
    situation: 'You cannot attend this week’s study group meeting. Write an email to your group members.',
    points: ['못 가는 이유', '새 날짜 제안', '내가 맡은 부분은 어떻게 할지'],
  },
  {
    title: '동아리 가입 문의',
    situation: 'You want to join the campus photography club. Write an email to the club leader.',
    points: ['자기소개', '관심 있는 이유', '궁금한 점 질문'],
  },
  {
    title: '기숙사 방 수리 요청',
    situation: 'The heater in your dorm room is broken. Write an email to the housing office.',
    points: ['고장 난 것 설명', '언제부터 그랬는지', '수리 요청과 가능한 시간'],
  },
  {
    title: '친구에게 추천 부탁',
    situation: 'A friend took a class you want to take next semester. Write an email to your friend.',
    points: ['어떤 수업인지', '궁금한 점 2가지', '고마움 표현'],
  },
  {
    title: '아르바이트 지원',
    situation: 'The campus cafe is hiring part-time workers. Write an email to the manager.',
    points: ['지원 의사', '관련 경험이나 장점', '일할 수 있는 시간'],
  },
]

export const DIARY_PROMPTS = [
  '오늘 하루 있었던 일을 3~5문장으로 써 보세요.',
  '요즘 가장 관심 있는 것에 대해 써 보세요.',
  '유학 가서 꼭 해 보고 싶은 일을 써 보세요.',
  '가장 좋아하는 장소를 소개해 보세요.',
  '최근에 배운 것 하나를 설명해 보세요.',
]
