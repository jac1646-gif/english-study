/**
 * 스피킹 인터뷰 주제 (새 토플 Take an Interview 유형, 직접 작성).
 * 질문 4개: 쉬운 개인 질문 → 경험 → 의견 → 이유를 들어 주장 순서로 조금씩 어려워진다.
 */
export interface InterviewTopic {
  title: string
  ko: string
  questions: string[]
}

export const INTERVIEW_TOPICS: InterviewTopic[] = [
  {
    title: 'Study Habits',
    ko: '공부 습관',
    questions: [
      'Where do you usually study, and why do you like that place?',
      'Tell me about a time when you studied very hard for something.',
      'Do you prefer studying alone or with other people? Why?',
      'Some people say students should study a little every day instead of a lot before a test. What do you think?',
    ],
  },
  {
    title: 'Hometown',
    ko: '고향',
    questions: [
      'Can you describe your hometown?',
      'What is your favorite place in your hometown, and what do you do there?',
      'How has your hometown changed in recent years?',
      'Do you think it is better to live in a big city or a small town? Explain your answer.',
    ],
  },
  {
    title: 'Technology',
    ko: '기술',
    questions: [
      'What apps do you use most often on your phone?',
      'Tell me about a time when technology helped you solve a problem.',
      'Do you think people spend too much time on their phones? Why or why not?',
      'Some schools do not allow phones in class. Do you agree with this rule? Explain why.',
    ],
  },
  {
    title: 'Free Time',
    ko: '여가 시간',
    questions: [
      'What do you like to do in your free time?',
      'Tell me about a new hobby you would like to try.',
      'Is it better to spend free time at home or outside? Why?',
      'Some people think busy students should not have hobbies. What is your opinion?',
    ],
  },
  {
    title: 'Studying Abroad',
    ko: '유학',
    questions: [
      'Why do you want to study abroad?',
      'What do you think will be the most difficult part of living in another country?',
      'How are you preparing for studying abroad?',
      'Some people say studying abroad is the best way to learn a language. Do you agree? Why?',
    ],
  },
  {
    title: 'Food',
    ko: '음식',
    questions: [
      'What kind of food do you enjoy the most?',
      'Tell me about a special meal you remember.',
      'Do you prefer eating at home or at restaurants? Why?',
      'Should schools offer only healthy food in their cafeterias? Explain your answer.',
    ],
  },
  {
    title: 'The Environment',
    ko: '환경',
    questions: [
      'What do you do in your daily life to protect the environment?',
      'Tell me about an environmental problem in your city.',
      'Do you think individuals or governments should do more to protect the environment? Why?',
      'Some people say we should stop using plastic completely. Is this a good idea? Explain.',
    ],
  },
  {
    title: 'Friends',
    ko: '친구',
    questions: [
      'Can you tell me about one of your close friends?',
      'What do you usually do when you spend time with your friends?',
      'Is it easier to make friends at school or online? Why?',
      'Some people think it is better to have a few close friends than many friends. What do you think?',
    ],
  },
]

/** 질문 하나당 대답 시간 (초) */
export const ANSWER_SEC = 45
