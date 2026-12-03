/**
 * 리스닝 기본 문제 (직접 작성).
 * 받아쓰기: 캠퍼스·일상·학술 주제의 짧은 문장
 * 응답 고르기: 새 토플 Listen and Choose a Response 유형
 */

export interface DictationSeed {
  text: string
  ko: string
  topic: '캠퍼스' | '일상' | '학술'
}

export const DICTATION: DictationSeed[] = [
  { topic: '캠퍼스', text: 'I need to drop by the library before my next class.', ko: '다음 수업 전에 도서관에 들러야 해.' },
  { topic: '캠퍼스', text: 'The professor changed the deadline for the research paper.', ko: '교수님이 연구 논문 마감일을 바꾸셨어.' },
  { topic: '캠퍼스', text: 'Could you tell me where the registration office is?', ko: '등록 사무실이 어디인지 알려 주실 수 있나요?' },
  { topic: '캠퍼스', text: 'My roommate usually studies in the lounge until midnight.', ko: '내 룸메이트는 보통 자정까지 라운지에서 공부해.' },
  { topic: '캠퍼스', text: 'The shuttle bus leaves every fifteen minutes from the main gate.', ko: '셔틀버스는 정문에서 15분마다 출발해.' },
  { topic: '캠퍼스', text: 'I forgot to submit my assignment, so I emailed my professor.', ko: '과제 제출을 깜빡해서 교수님께 이메일을 보냈어.' },
  { topic: '캠퍼스', text: 'We are supposed to meet in the study room at four.', ko: '우리는 4시에 스터디룸에서 만나기로 되어 있어.' },
  { topic: '일상', text: 'The cafeteria is closed this weekend because of the holiday.', ko: '휴일이라 이번 주말에 학생 식당이 문을 닫아.' },
  { topic: '일상', text: 'She majored in biology, but now she works in marketing.', ko: '그녀는 생물학을 전공했지만 지금은 마케팅 일을 해.' },
  { topic: '캠퍼스', text: 'You can borrow up to ten books with your student ID.', ko: '학생증으로 책을 10권까지 빌릴 수 있어요.' },
  { topic: '학술', text: 'Many plants rely on insects to carry pollen from flower to flower.', ko: '많은 식물은 꽃가루를 꽃에서 꽃으로 옮기는 데 곤충에 의존한다.' },
  { topic: '학술', text: 'The population of the city increased rapidly after the railroad was built.', ko: '철도가 생긴 뒤 그 도시의 인구가 빠르게 늘었다.' },
  { topic: '학술', text: 'Scientists observed that the glacier had shrunk over the past decade.', ko: '과학자들은 지난 10년간 빙하가 줄어든 것을 관찰했다.' },
  { topic: '학술', text: 'Early farmers stored grain to survive the long winter.', ko: '초기 농부들은 긴 겨울을 나기 위해 곡식을 저장했다.' },
  { topic: '학술', text: 'The planet takes about two hundred days to orbit its star.', ko: '그 행성은 자기 별을 한 바퀴 도는 데 약 200일이 걸린다.' },
  { topic: '학술', text: 'Volcanic eruptions can release huge amounts of gas into the atmosphere.', ko: '화산 폭발은 대기 중으로 엄청난 양의 가스를 내뿜을 수 있다.' },
  { topic: '학술', text: 'This theory explains why some animals migrate in the fall.', ko: '이 이론은 왜 어떤 동물들이 가을에 이동하는지 설명한다.' },
  { topic: '일상', text: 'The museum is free for students on the first Monday of every month.', ko: '박물관은 매달 첫째 월요일에 학생 무료야.' },
  { topic: '캠퍼스', text: "If the printer isn't working, ask the staff at the front desk.", ko: '프린터가 안 되면 안내 데스크 직원에게 물어봐.' },
  { topic: '캠퍼스', text: "I'd like to make an appointment with my academic advisor.", ko: '지도 교수님과 면담 약속을 잡고 싶어요.' },
  { topic: '캠퍼스', text: "Let's check out the club fair after lunch.", ko: '점심 먹고 동아리 박람회 구경 가자.' },
  { topic: '일상', text: "I'm not sure yet, but I'll let you know by Friday.", ko: '아직 잘 모르겠지만 금요일까지 알려 줄게.' },
  { topic: '캠퍼스', text: "The lecture was so interesting that I didn't notice the time.", ko: '강의가 너무 재미있어서 시간 가는 줄 몰랐어.' },
  { topic: '일상', text: "Sorry, I didn't catch that. Could you say it again?", ko: '죄송해요, 못 알아들었어요. 다시 말해 주실래요?' },
  { topic: '일상', text: 'Prices at the grocery store near campus are pretty reasonable.', ko: '캠퍼스 근처 식료품점 가격이 꽤 괜찮아.' },
  { topic: '캠퍼스', text: 'Our team project is due at the end of the semester.', ko: '우리 팀 프로젝트는 학기 말이 마감이야.' },
  { topic: '학술', text: 'Most desert animals are active at night when it is cooler.', ko: '대부분의 사막 동물은 더 시원한 밤에 활동한다.' },
  { topic: '학술', text: 'The ancient city was abandoned after a long period of drought.', ko: '그 고대 도시는 오랜 가뭄 끝에 버려졌다.' },
  { topic: '학술', text: 'Trade between the two regions grew during the twelfth century.', ko: '12세기에 두 지역 간의 무역이 늘었다.' },
  { topic: '학술', text: 'Bees communicate the location of food through a special dance.', ko: '벌은 특별한 춤으로 먹이의 위치를 전달한다.' },
  { topic: '학술', text: 'The heavy rain caused the river to flood the nearby farms.', ko: '폭우로 강물이 근처 농장으로 넘쳤다.' },
  { topic: '학술', text: 'Researchers collected data from more than five hundred students.', ko: '연구자들은 500명이 넘는 학생에게서 자료를 모았다.' },
  { topic: '일상', text: 'Coffee is half price at the student center until noon.', ko: '학생회관에서 정오까지 커피가 반값이야.' },
  { topic: '캠퍼스', text: 'Please turn off your phones before the exam begins.', ko: '시험이 시작되기 전에 휴대폰을 꺼 주세요.' },
  { topic: '캠퍼스', text: 'Would you mind if I joined your study group?', ko: '제가 스터디 모임에 들어가도 괜찮을까요?' },
  { topic: '일상', text: 'The gym will be closed for repairs until next Tuesday.', ko: '체육관은 다음 주 화요일까지 수리로 문을 닫아요.' },
  { topic: '캠퍼스', text: 'I have to pay my tuition fee before the end of the month.', ko: '이번 달 말 전에 등록금을 내야 해.' },
  { topic: '학술', text: 'Fossils help scientists understand how species changed over time.', ko: '화석은 과학자들이 종이 시간에 따라 어떻게 변했는지 이해하도록 돕는다.' },
  { topic: '학술', text: 'The new policy was controversial among local farmers.', ko: '새 정책은 지역 농부들 사이에서 논란이 되었다.' },
  { topic: '학술', text: 'Light from distant galaxies can take millions of years to reach us.', ko: '먼 은하의 빛은 우리에게 닿기까지 수백만 년이 걸릴 수 있다.' },
]

export interface ResponseSeed {
  prompt: string
  ko: string
  answer: string
  wrong: [string, string, string]
  /** 왜 정답인지 한국어 해설 */
  why: string
}

export const RESPONSES: ResponseSeed[] = [
  { prompt: 'Where can I find the lost and found?', ko: '분실물 센터가 어디 있나요?', answer: "It's next to the information desk on the first floor.", wrong: ['I lost my keys yesterday.', 'Yes, I found it very interesting.', "At three o'clock."], why: '장소를 묻는 Where 질문 → 위치로 답해요.' },
  { prompt: "Why don't we grab lunch after class?", ko: '수업 끝나고 점심 먹을래?', answer: 'Sure, how about the new place on Main Street?', wrong: ['Because I was hungry.', 'I already took that class.', 'It was delicious.'], why: "Why don't we ~는 이유가 아니라 제안이에요. Because로 답하면 함정이에요." },
  { prompt: 'Have you finished the reading for tomorrow?', ko: '내일 읽을 거 다 읽었어?', answer: "I'm about halfway through.", wrong: ['Tomorrow is Friday.', 'The library closes at nine.', 'Yes, she is.'], why: 'Yes/No 대신 "반쯤 읽었어"처럼 돌려 말하는 답도 정답이 될 수 있어요.' },
  { prompt: 'The printer on the second floor is out of paper again.', ko: '2층 프린터 또 종이가 떨어졌어.', answer: "I'll let the front desk know.", wrong: ['I printed it yesterday.', 'Two pages, please.', "It's a new printer."], why: '문제 상황을 말하면 해결책을 제시하는 답이 자연스러워요.' },
  { prompt: 'How long does it take to get to the airport?', ko: '공항까지 얼마나 걸려요?', answer: 'About forty minutes by bus.', wrong: ['The flight was long.', 'At the airport.', 'Since last year.'], why: 'How long은 걸리는 시간을 물어요.' },
  { prompt: 'Could you help me move this table?', ko: '이 탁자 옮기는 것 좀 도와줄래?', answer: 'Sure, where do you want it?', wrong: ['The table is brown.', 'I helped him yesterday.', 'It was moved last week.'], why: '부탁에는 수락하면서 되묻는 답이 자연스러워요. 같은 단어(move, help)가 나오는 보기는 함정이에요.' },
  { prompt: "I can't decide whether to take biology or chemistry next semester.", ko: '다음 학기에 생물학을 들을지 화학을 들을지 못 정하겠어.', answer: 'Why not talk to your advisor about it?', wrong: ['The semester starts in March.', 'I took a chemistry test.', 'Biology is a science.'], why: '고민을 말하면 조언하는 답이 자연스러워요.' },
  { prompt: 'Is this seat taken?', ko: '여기 자리 있나요?', answer: 'No, go ahead.', wrong: ['I took it yesterday.', 'The seat is blue.', "I'll take the bus."], why: '"자리 있어요?"에 "아니요, 앉으세요"라고 답해요. take가 반복되는 보기는 함정이에요.' },
  { prompt: 'When is the deadline for the scholarship application?', ko: '장학금 신청 마감이 언제예요?', answer: "I think it's the fifteenth.", wrong: ['The application is two pages.', 'Online, I believe.', "It's a large scholarship."], why: 'When은 날짜·시간을 물어요.' },
  { prompt: "Didn't you say you were going home this weekend?", ko: '이번 주말에 집에 간다고 하지 않았어?', answer: 'My plans changed.', wrong: ['Home is far.', 'I said it loudly.', 'This weekend is sunny.'], why: '부정 의문문에는 상황이 바뀌었다는 식의 답이 자주 나와요.' },
  { prompt: "The professor's office hours have been moved to Thursday.", ko: '교수님 면담 시간이 목요일로 바뀌었어.', answer: 'Oh, thanks for telling me.', wrong: ['The office is small.', 'He moved last year.', 'Every hour.'], why: '정보를 알려 주면 고맙다고 답하는 게 자연스러워요.' },
  { prompt: 'What did you think of the guest lecture?', ko: '초청 강연 어땠어?', answer: 'It was more useful than I expected.', wrong: ['The guest arrived at noon.', 'I think so too.', 'In the main hall.'], why: 'What did you think of ~는 의견을 묻는 질문이에요.' },
  { prompt: 'Would you like me to send you my notes?', ko: '내 필기 보내 줄까?', answer: 'That would be great, thanks.', wrong: ['I sent it already.', 'The notes are long.', "I'd like some coffee."], why: 'Would you like me to ~는 도와주겠다는 제안이에요.' },
  { prompt: 'Excuse me, does this bus go downtown?', ko: '실례합니다, 이 버스 시내 가나요?', answer: 'No, you need the number 12.', wrong: ['The bus is new.', 'I go downtown on weekends.', "I don't have a car."], why: '아니라고 하면서 대안을 알려 주는 답이에요.' },
  { prompt: 'I heard the café is hiring part-time workers.', ko: '카페에서 아르바이트생 뽑는대.', answer: 'Really? I should apply.', wrong: ['The coffee is cheap.', 'I heard it was too loud.', 'Since this morning.'], why: '새 소식에 반응하는 답이 자연스러워요.' },
  { prompt: 'How was your presentation?', ko: '발표 어땠어?', answer: 'Better than I thought it would be.', wrong: ['I presented it to them.', 'Next Tuesday.', 'In room 204.'], why: 'How was ~는 어땠는지 묻는 질문이에요.' },
  { prompt: 'Can I pay by card here?', ko: '여기 카드 되나요?', answer: 'Sorry, cash only.', wrong: ['The card is red.', 'I paid yesterday.', 'Twenty dollars.'], why: '가능 여부를 묻는 질문에 "현금만 돼요"로 답해요.' },
  { prompt: "Aren't you supposed to be at work now?", ko: '너 지금 일하고 있어야 하는 거 아니야?', answer: 'My shift starts at five today.', wrong: ['I worked yesterday.', 'I suppose so.', 'The office is downtown.'], why: '이유를 설명하며 간접적으로 답하는 유형이에요.' },
  { prompt: "Who's in charge of the science fair this year?", ko: '올해 과학 박람회 책임자가 누구야?', answer: 'Professor Lee, I believe.', wrong: ['The fair is in May.', "It's free.", 'Science is my favorite.'], why: 'Who는 사람을 물어요.' },
  { prompt: "Let's meet at the library entrance at six.", ko: '6시에 도서관 입구에서 만나자.', answer: 'Sounds good. See you then.', wrong: ['The library has six floors.', 'I entered at six.', 'Since six.'], why: '약속 제안에는 수락하는 답이 자연스러워요. six가 반복되는 보기는 함정이에요.' },
  { prompt: 'Why was the field trip canceled?', ko: '현장 학습이 왜 취소됐어?', answer: 'Because of the storm warning.', wrong: ["It's in the field.", 'Next Monday.', 'I canceled my phone plan.'], why: 'Why는 이유를 물어요.' },
  { prompt: 'Do you know if the lab is open on Sundays?', ko: '실험실이 일요일에 여는지 알아?', answer: 'Let me check the schedule.', wrong: ['I know her.', 'The lab is big.', 'On Monday.'], why: '모를 때 "확인해 볼게"라는 답도 정답이 돼요.' },
  { prompt: 'I think I left my umbrella in the classroom.', ko: '교실에 우산을 두고 온 것 같아.', answer: 'Do you want me to wait while you get it?', wrong: ["It's raining.", 'The classroom is cold.', 'I left early.'], why: '상황을 말하면 도와주겠다고 제안하는 답이 자연스러워요.' },
  { prompt: 'Should I print the report or email it?', ko: '보고서를 출력할까, 이메일로 보낼까?', answer: 'Email is fine.', wrong: ["It's a good report.", 'Yes, you should.', 'The printer is new.'], why: 'A or B 선택 질문에는 Yes/No로 답하지 않아요.' },
  { prompt: 'How often does the campus shuttle run?', ko: '캠퍼스 셔틀은 얼마나 자주 다녀?', answer: 'Every twenty minutes.', wrong: ['It runs fast.', 'To the stadium.', 'I run every day.'], why: 'How often은 빈도를 물어요.' },
]
