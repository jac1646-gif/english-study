/**
 * 토플 중급 단계 문제 (직접 작성).
 * 기초 문제보다 문장이 길고(복문·관계절·분사구문), 학술 내용과 돌려 말하는 대답이 많다.
 */
import type { DictationSeed, ResponseSeed } from './listening'
import type { EmailPrompt, SentenceSeed } from './writing'
import type { InterviewTopic } from './speaking'

export const DICTATION_2: DictationSeed[] = [
  { topic: '캠퍼스', text: 'If you want to change your major, you should talk to your academic advisor before the end of the month.', ko: '전공을 바꾸고 싶으면 이번 달이 끝나기 전에 지도 교수와 상담해야 해.' },
  { topic: '캠퍼스', text: 'The lab assistant explained that our results were inaccurate because the equipment had not been cleaned.', ko: '실험 조교는 장비가 세척되지 않아서 우리 결과가 부정확했다고 설명했다.' },
  { topic: '캠퍼스', text: 'Students who miss more than three classes may lose points for participation.', ko: '수업을 세 번 넘게 빠진 학생은 참여 점수가 깎일 수 있다.' },
  { topic: '캠퍼스', text: 'I was hoping to get an extension, but the professor said the deadline was firm.', ko: '기한 연장을 바랐는데 교수님은 마감이 확정이라고 하셨어.' },
  { topic: '캠퍼스', text: 'The scholarship committee will review applications and announce the results in early April.', ko: '장학금 위원회가 지원서를 검토하고 4월 초에 결과를 발표할 것이다.' },
  { topic: '캠퍼스', text: 'Although the seminar is optional, attending it will make the final project much easier.', ko: '세미나는 선택이지만 참석하면 기말 프로젝트가 훨씬 쉬워질 거야.' },
  { topic: '캠퍼스', text: 'Our group decided to divide the research so that each person could focus on one topic.', ko: '우리 조는 각자 한 주제에 집중할 수 있도록 조사를 나누기로 했다.' },
  { topic: '캠퍼스', text: 'You will need a signature from the department chair to register for a graduate course.', ko: '대학원 과목을 신청하려면 학과장의 서명이 필요할 거예요.' },
  { topic: '캠퍼스', text: 'The housing office recommends that students submit maintenance requests online rather than by phone.', ko: '기숙사 사무실은 수리 요청을 전화 대신 온라인으로 제출하라고 권한다.' },
  { topic: '캠퍼스', text: 'Since the library is being renovated, some books have been moved to a temporary location.', ko: '도서관이 보수 공사 중이라 일부 책이 임시 장소로 옮겨졌다.' },
  { topic: '일상', text: 'I would have called you earlier, but my phone battery died on the way home.', ko: '더 일찍 전화했을 텐데 집에 오는 길에 휴대폰 배터리가 나갔어.' },
  { topic: '일상', text: 'The apartment is a little expensive, but it is close to both the station and the campus.', ko: '그 아파트는 좀 비싸지만 역과 캠퍼스 둘 다 가까워.' },
  { topic: '일상', text: 'She has been volunteering at the animal shelter every weekend for almost two years.', ko: '그녀는 거의 2년 동안 주말마다 동물 보호소에서 봉사해 왔다.' },
  { topic: '일상', text: 'Unless the weather improves, the outdoor concert will be moved to the gym.', ko: '날씨가 좋아지지 않으면 야외 콘서트는 체육관으로 옮겨질 것이다.' },
  { topic: '학술', text: 'Archaeologists believe the ancient city was abandoned after a long period of drought.', ko: '고고학자들은 그 고대 도시가 오랜 가뭄 뒤에 버려졌다고 믿는다.' },
  { topic: '학술', text: 'Unlike most mammals, bats are able to fly by moving the thin skin between their fingers.', ko: '대부분의 포유류와 달리 박쥐는 손가락 사이의 얇은 피부를 움직여 날 수 있다.' },
  { topic: '학술', text: 'The study suggests that children learn languages more easily when they are exposed to them early.', ko: '그 연구는 아이들이 언어를 일찍 접할수록 더 쉽게 배운다는 것을 보여 준다.' },
  { topic: '학술', text: 'Because sound travels faster in water than in air, whales can communicate over long distances.', ko: '소리는 공기보다 물속에서 더 빨리 전달되기 때문에 고래는 먼 거리에서도 소통할 수 있다.' },
  { topic: '학술', text: 'The invention of the steam engine dramatically changed the way goods were produced and transported.', ko: '증기 기관의 발명은 상품을 생산하고 운송하는 방식을 크게 바꿨다.' },
  { topic: '학술', text: 'Some scientists argue that the extinction of large animals was caused by both climate change and hunting.', ko: '일부 과학자들은 대형 동물의 멸종이 기후 변화와 사냥 둘 다 때문이라고 주장한다.' },
  { topic: '학술', text: 'Desert plants often have deep roots that allow them to reach water far below the surface.', ko: '사막 식물은 땅속 깊은 곳의 물에 닿을 수 있게 해 주는 깊은 뿌리를 가진 경우가 많다.' },
  { topic: '학술', text: 'The artist painted the same bridge dozens of times to show how light changed throughout the day.', ko: '그 화가는 하루 동안 빛이 어떻게 변하는지 보여 주려고 같은 다리를 수십 번 그렸다.' },
  { topic: '학술', text: 'In many early societies, trade between regions led to the spread of new ideas and technologies.', ko: '많은 초기 사회에서 지역 간 무역은 새로운 사상과 기술의 확산으로 이어졌다.' },
  { topic: '학술', text: 'The moon has a strong influence on ocean tides, which rise and fall twice a day.', ko: '달은 하루에 두 번 오르내리는 바다의 조수에 큰 영향을 준다.' },
  { topic: '학술', text: 'Researchers measured how quickly the ice was melting by comparing satellite images taken years apart.', ko: '연구자들은 몇 년 간격으로 찍은 위성 사진을 비교해 얼음이 얼마나 빨리 녹는지 측정했다.' },
  { topic: '학술', text: 'Many economists believe that higher education levels contribute to long-term economic growth.', ko: '많은 경제학자들은 교육 수준이 높아지면 장기적인 경제 성장에 도움이 된다고 믿는다.' },
  { topic: '학술', text: 'The novel was not popular when it was first published, but it later became a classic.', ko: '그 소설은 처음 출판됐을 때는 인기가 없었지만 나중에 고전이 되었다.' },
  { topic: '학술', text: 'Bees communicate the location of food by performing a special dance inside the hive.', ko: '벌은 벌집 안에서 특별한 춤을 춰서 먹이의 위치를 알린다.' },
  { topic: '학술', text: 'Coral reefs are threatened by rising ocean temperatures, which cause the corals to lose their color.', ko: '산호초는 산호의 색을 잃게 만드는 해수 온도 상승으로 위협받고 있다.' },
  { topic: '학술', text: 'Psychologists have found that people remember information better when they test themselves regularly.', ko: '심리학자들은 사람들이 스스로를 정기적으로 시험할 때 정보를 더 잘 기억한다는 것을 발견했다.' },
  { topic: '학술', text: 'The population of the region declined sharply after the main industry moved overseas.', ko: '주요 산업이 해외로 옮겨 간 뒤 그 지역의 인구가 급격히 줄었다.' },
  { topic: '학술', text: 'Volcanic ash can remain in the atmosphere for months and temporarily lower global temperatures.', ko: '화산재는 몇 달 동안 대기에 머물며 일시적으로 지구 기온을 낮출 수 있다.' },
  { topic: '학술', text: 'Early maps were often inaccurate because explorers had no reliable way to measure longitude.', ko: '탐험가들에게 경도를 잴 믿을 만한 방법이 없어서 초기 지도는 부정확한 경우가 많았다.' },
  { topic: '학술', text: 'Some birds collect shiny objects, possibly to attract a mate or to decorate their nests.', ko: '어떤 새들은 짝을 유혹하거나 둥지를 꾸미려고 반짝이는 물건을 모으는 것 같다.' },
  { topic: '학술', text: 'The theory was widely accepted until new evidence showed that several of its assumptions were wrong.', ko: '그 이론은 새 증거가 몇몇 가정이 틀렸음을 보여 주기 전까지 널리 받아들여졌다.' },
  { topic: '학술', text: 'Rivers carry sediment downstream and gradually build up land where they meet the sea.', ko: '강은 퇴적물을 하류로 운반해 바다와 만나는 곳에 서서히 땅을 쌓는다.' },
  { topic: '학술', text: 'The growth of cities in the nineteenth century created serious problems with housing and public health.', ko: '19세기 도시의 성장은 주거와 공중 보건에 심각한 문제를 일으켰다.' },
  { topic: '학술', text: 'Certain fungi form partnerships with tree roots and help the trees absorb nutrients from the soil.', ko: '어떤 균류는 나무뿌리와 협력 관계를 이루어 나무가 흙에서 영양분을 흡수하도록 돕는다.' },
  { topic: '학술', text: 'Although the experiment failed, it provided valuable information for future research.', ko: '그 실험은 실패했지만 이후 연구에 귀중한 정보를 주었다.' },
  { topic: '학술', text: 'Sleep allows the brain to organize memories and remove waste that builds up during the day.', ko: '잠은 뇌가 기억을 정리하고 낮 동안 쌓인 노폐물을 없앨 수 있게 해 준다.' },
]

export const RESPONSES_2: ResponseSeed[] = [
  { prompt: 'Do you think you will finish the project by Friday?', ko: '금요일까지 프로젝트 끝낼 수 있을 것 같아?', answer: "It depends on whether my partner sends his part.", wrong: ['Friday is my favorite day.', 'I finished it last year.', 'The project is about energy.'], why: '확답 대신 조건을 다는 대답(It depends on ~)이 자주 정답이에요.' },
  { prompt: "I can't believe the library is closing early again.", ko: '도서관이 또 일찍 닫는다니 믿을 수가 없네.', answer: "I know. I'll have to study at the café tonight.", wrong: ['Yes, I believe it.', 'The library has many books.', 'It opened at nine.'], why: '불평에는 공감하고 대안을 말하는 대답이 자연스러워요.' },
  { prompt: 'Should I take statistics this semester or wait until next year?', ko: '통계학을 이번 학기에 들을까, 내년까지 기다릴까?', answer: "If it's a prerequisite, I'd take it now.", wrong: ['Yes, you should.', 'Statistics is a math class.', 'Next year is 2027.'], why: 'A or B 질문은 Yes/No로 답하지 않아요. 조건을 붙여 하나를 고르는 답.' },
  { prompt: "Haven't you already submitted your application?", ko: '지원서 벌써 내지 않았어?', answer: "I'm still waiting for one more recommendation letter.", wrong: ['Yes, it is a good application.', "I'll apply the lotion.", 'The office is on the left.'], why: '부정 의문문 → 아직 못 낸 이유를 설명하는 답.' },
  { prompt: 'The bookstore is out of the textbook we need.', ko: '서점에 우리가 필요한 교재가 다 떨어졌어.', answer: 'Maybe we can share a copy until more arrive.', wrong: ["It's a heavy book.", 'The store opens at ten.', 'I need a new bag.'], why: '문제 상황 → 해결책 제시.' },
  { prompt: "Why didn't you come to the review session?", ko: '왜 복습 세션에 안 왔어?', answer: 'I had a shift at work that I couldn’t change.', wrong: ['Because it was reviewed.', 'The session was long.', 'I came by bus.'], why: 'Why → 이유. 단어 반복(review)은 함정.' },
  { prompt: 'Would you mind if I recorded the lecture?', ko: '강의를 녹음해도 될까요?', answer: "Not at all, but please don't share it online.", wrong: ['Yes, I recorded it.', 'The lecture is at two.', "I don't mind the cold."], why: 'Would you mind if ~? → Not at all = 괜찮다(허락).' },
  { prompt: "I'm thinking of dropping my chemistry class.", ko: '화학 수업을 철회할까 생각 중이야.', answer: 'Have you checked whether it will affect your financial aid?', wrong: ['I dropped my phone.', 'Chemistry is difficult.', 'The class starts at noon.'], why: '고민 → 확인해야 할 점을 묻는 조언.' },
  { prompt: 'Where did you hear about the internship?', ko: '그 인턴십은 어디서 들었어?', answer: 'A professor mentioned it in class.', wrong: ['In the summer.', 'It pays well.', 'I heard it loudly.'], why: 'Where did you hear → 정보의 출처.' },
  { prompt: "Isn't the deadline for the scholarship next week?", ko: '장학금 마감이 다음 주 아니었어?', answer: 'They actually extended it to the end of the month.', wrong: ['The scholarship is large.', 'Yes, next week is busy.', 'I like deadlines.'], why: '부정 의문문 → 바뀐 정보를 알려 주는 답.' },
  { prompt: 'How did the interview go?', ko: '면접 어땠어?', answer: "Better than I expected, but I won't know until next week.", wrong: ['I went by subway.', 'It was in the morning.', 'The interviewer was tall.'], why: 'How did it go → 결과·느낌.' },
  { prompt: 'We should probably leave now if we want good seats.', ko: '좋은 자리 잡으려면 지금 나가야 할 것 같아.', answer: 'Give me two minutes to grab my jacket.', wrong: ['The seats are red.', 'I left yesterday.', 'Good morning.'], why: '제안에 동의하며 잠깐 기다려 달라는 답.' },
  { prompt: 'Who is in charge of booking the room for the presentation?', ko: '발표 장소 예약은 누가 맡았어?', answer: 'I thought Maria said she would do it.', wrong: ['The room is on the third floor.', 'Next Tuesday.', 'About fifteen minutes.'], why: 'Who → 사람. 확신 없이 돌려 말하는 답도 정답.' },
  { prompt: 'The heating in our building has been broken all week.', ko: '우리 건물 난방이 일주일 내내 고장이야.', answer: 'Did you report it to the housing office?', wrong: ['It was a hot week.', 'The building is new.', 'I broke my arm.'], why: '문제 상황 → 신고했는지 묻는 답.' },
  { prompt: 'Could you look over my essay before I hand it in?', ko: '제출하기 전에 내 에세이 좀 봐 줄래?', answer: "Sure, but I can't until after my exam tomorrow.", wrong: ['I handed it to him.', 'The essay is about history.', 'Look over there.'], why: '부탁 → 수락하되 조건을 다는 답.' },
  { prompt: 'Why is the main road closed today?', ko: '오늘 큰길이 왜 막혔어?', answer: "There's a marathon going through downtown.", wrong: ['It closes at nine.', 'Take the main road.', 'It was open yesterday.'], why: 'Why → 이유.' },
  { prompt: "You look exhausted. Didn't you sleep last night?", ko: '엄청 피곤해 보여. 어젯밤에 못 잤어?', answer: 'I was up late finishing a lab report.', wrong: ['I slept in the library.', 'Night is dark.', 'I look fine in this shirt.'], why: '이유를 설명하는 답.' },
  { prompt: 'Are you going to the career fair or the guest lecture?', ko: '취업 박람회 갈 거야, 초청 강연 갈 거야?', answer: "Probably the fair, since I'm looking for an internship.", wrong: ['Yes, I am.', 'Both are on Thursday.', 'The lecture was great.'], why: 'A or B → 하나를 고르고 이유.' },
  { prompt: "I've never been to the art museum downtown.", ko: '시내 미술관에 한 번도 안 가 봤어.', answer: "You should go. Admission is free on Sundays.", wrong: ["I've never been there either.", 'The museum is old.', 'Downtown is busy.'], why: '대화를 이어 가며 정보를 주는 답이 가장 자연스러워요.' },
  { prompt: 'How long have you been learning the guitar?', ko: '기타 배운 지 얼마나 됐어?', answer: 'Only since the beginning of the semester.', wrong: ['For my birthday.', 'It is a long guitar.', 'Every Tuesday.'], why: 'How long have you been ~ → 기간.' },
  { prompt: "The professor's slides weren't posted online.", ko: '교수님 슬라이드가 온라인에 안 올라왔어.', answer: 'Maybe we should send her a quick email.', wrong: ['The slides were long.', 'I posted a letter.', 'Online classes are easy.'], why: '문제 → 해결책 제안.' },
  { prompt: 'When are you moving into your new apartment?', ko: '새 아파트에 언제 이사해?', answer: "As soon as the landlord finishes the repairs.", wrong: ['Into the living room.', 'It has two bedrooms.', 'I moved the table.'], why: 'When → 시점(조건으로 말하기도 해요).' },
  { prompt: "I don't understand why my grade was so low.", ko: '내 성적이 왜 이렇게 낮은지 모르겠어.', answer: 'You could ask the professor during office hours.', wrong: ['The grade is a letter.', 'Low prices are good.', 'I understand English.'], why: '고민 → 조언.' },
  { prompt: "Let's meet at the café before the study group.", ko: '스터디 전에 카페에서 만나자.', answer: "Good idea. Is three o'clock too early?", wrong: ['The café sells coffee.', 'I studied yesterday.', 'Before or after?'], why: '제안 수락 + 시간 확인.' },
  { prompt: 'Which bus goes to the science museum?', ko: '과학관 가는 버스가 어느 거야?', answer: "I'm not sure. Let's check the transit app.", wrong: ['The museum opens at ten.', 'By bus.', 'It is a science class.'], why: '모를 때 "확인해 보자"도 자연스러운 정답이에요.' },
]

export const SENTENCES_2: SentenceSeed[] = [
  { context: 'Why did you choose this university?', answer: 'I chose it because of its strong research programs.', ko: '연구 프로그램이 강해서 골랐어.', extra: 'because' },
  { context: 'What did the advisor tell you?', answer: 'She told me that I should take fewer classes next term.', ko: '다음 학기에 수업을 줄이라고 했어.', extra: 'said' },
  { context: 'Do you know where the seminar is?', answer: 'I think it is in the room next to the library.', ko: '도서관 옆 방인 것 같아.', extra: 'where' },
  { context: 'Can you tell me what the assignment is?', answer: 'We have to summarize an article that we found ourselves.', ko: '우리가 직접 찾은 기사를 요약해야 해.', extra: 'which was' },
  { context: 'How was the field trip?', answer: 'It was the most interesting trip that I have ever taken.', ko: '지금까지 가 본 여행 중 가장 재미있었어.', extra: 'more' },
  { context: 'Why are you studying so hard?', answer: 'If I do well on this exam, I will get a scholarship.', ko: '이번 시험을 잘 보면 장학금을 받을 거야.', extra: 'would' },
  { context: 'Did you finish the group project?', answer: 'Not yet, but it will be finished by tomorrow.', ko: '아직, 하지만 내일까지는 끝날 거야.', extra: 'finishing' },
  { context: 'What do you remember about the lecture?', answer: 'The professor explained how glaciers shape the land.', ko: '교수님이 빙하가 땅을 어떻게 만드는지 설명하셨어.', extra: 'what' },
  { context: 'Could you help me with my presentation?', answer: 'I would be happy to help you practice it.', ko: '연습하는 거 기꺼이 도와줄게.', extra: 'helping' },
  { context: 'Have you decided where to live next year?', answer: 'I am still deciding whether to stay in the dorm.', ko: '기숙사에 남을지 아직 고민 중이야.', extra: 'if to' },
  { context: 'What did you do during the break?', answer: 'I spent most of the time working at a local museum.', ko: '대부분의 시간을 동네 박물관에서 일하며 보냈어.', extra: 'to work' },
  { context: 'Why was the event canceled?', answer: 'It was canceled because not enough people signed up.', ko: '신청한 사람이 충분하지 않아서 취소됐어.', extra: 'cancel' },
  { context: 'Do you know when the results will be posted?', answer: 'They said the results would be posted on Friday.', ko: '결과가 금요일에 올라온다고 했어.', extra: 'will' },
  { context: 'What is your research about?', answer: 'It is about how sleep affects memory in teenagers.', ko: '잠이 십대의 기억력에 어떤 영향을 주는지에 관한 거야.', extra: 'effects' },
  { context: 'Did you enjoy the book I lent you?', answer: 'I enjoyed it so much that I finished it in two days.', ko: '너무 재미있어서 이틀 만에 다 읽었어.', extra: 'such' },
  { context: 'Why did you change your major?', answer: 'I realized that I was more interested in economics.', ko: '경제학에 더 관심이 있다는 걸 깨달았어.', extra: 'interesting' },
  { context: 'Who should I ask about the lab equipment?', answer: 'You should ask the assistant who manages the lab.', ko: '실험실을 관리하는 조교에게 물어봐.', extra: 'which' },
  { context: 'How long have you worked at the café?', answer: 'I have been working there since last September.', ko: '작년 9월부터 거기서 일하고 있어.', extra: 'for' },
  { context: 'Are you going to the conference?', answer: 'I would go if I had enough money for the trip.', ko: '여비가 충분하면 갈 텐데.', extra: 'will' },
  { context: 'What surprised you about living abroad?', answer: 'I was surprised by how friendly my neighbors were.', ko: '이웃들이 얼마나 친절한지에 놀랐어.', extra: 'surprising' },
  { context: 'Can you explain the main idea of the article?', answer: 'The author argues that cities need more green spaces.', ko: '저자는 도시에 녹지가 더 필요하다고 주장해.', extra: 'arguing' },
  { context: 'What should I bring to the orientation?', answer: 'You need to bring the form that was emailed to you.', ko: '이메일로 받은 서류를 가져가야 해.', extra: 'who' },
  { context: 'Why are you late for the meeting?', answer: 'The train I was on stopped for twenty minutes.', ko: '내가 탄 기차가 20분 동안 멈췄어.', extra: 'stopping' },
  { context: 'How do you usually prepare for exams?', answer: 'I review my notes every night for a week before the test.', ko: '시험 전 일주일 동안 매일 밤 필기를 복습해.', extra: 'reviewing' },
  { context: 'Do you think online classes are effective?', answer: 'They can be effective as long as students stay motivated.', ko: '학생들이 의욕을 유지하기만 하면 효과적일 수 있어.', extra: 'unless' },
  { context: 'What did you learn from the internship?', answer: 'I learned how important it is to communicate clearly.', ko: '명확하게 소통하는 게 얼마나 중요한지 배웠어.', extra: 'what' },
  { context: 'Is the new dormitory open yet?', answer: 'It is supposed to open at the beginning of next semester.', ko: '다음 학기 초에 열기로 되어 있어.', extra: 'supposing' },
  { context: 'What did the survey show?', answer: 'Most students said they wanted longer library hours.', ko: '대부분의 학생이 도서관 운영 시간이 더 길기를 원했어.', extra: 'wanting' },
  { context: 'Why did the professor postpone the quiz?', answer: 'Many students had not received the reading materials.', ko: '많은 학생이 읽기 자료를 받지 못했어.', extra: 'receiving' },
  { context: 'What would you do differently next time?', answer: 'I would start the project much earlier than I did.', ko: '이번보다 훨씬 일찍 프로젝트를 시작할 거야.', extra: 'will' },
]

export const EMAIL_PROMPTS_2: EmailPrompt[] = [
  {
    title: '수업 등록 오류 문의',
    situation: 'You tried to register for a required course, but the system says the class is full even though a friend says there are open seats. Write an email to the registration office.',
    points: ['어떤 수업인지와 문제 설명', '확인해 본 내용(친구 말, 화면 메시지)', '해결 방법 요청'],
  },
  {
    title: '연구 보조 자리 지원',
    situation: 'A professor in your department is looking for a research assistant for the summer. Write an email to the professor to express your interest.',
    points: ['관심을 갖게 된 이유', '관련 경험이나 능력', '면담 가능 여부 질문'],
  },
  {
    title: '조별 과제 갈등',
    situation: 'One member of your project group has not done his part, and the presentation is next week. Write an email to your professor asking for advice.',
    points: ['상황 설명 (누가 뭘 안 했는지 구체적이지 않게)', '지금까지 해 본 노력', '조언이나 해결책 요청'],
  },
  {
    title: '이벤트 개선 제안',
    situation: 'You attended a campus cultural festival organized by the student council. You enjoyed it but noticed some problems. Write an email to the student council.',
    points: ['좋았던 점', '불편했던 점 1~2개', '다음 행사를 위한 구체적인 제안'],
  },
  {
    title: '환불 요청',
    situation: 'You ordered a laptop online for your classes, but it arrived with a damaged screen. Write an email to the company.',
    points: ['주문 정보와 문제', '언제·어떻게 발견했는지', '원하는 해결 방법(환불 또는 교환)과 기한'],
  },
  {
    title: '추천서 부탁',
    situation: 'You are applying to a summer program abroad and need a recommendation letter. Write an email to a professor whose class you took last year.',
    points: ['어떤 프로그램인지', '그 교수님께 부탁하는 이유', '마감일과 필요한 서류'],
  },
  {
    title: '아르바이트 일정 조정',
    situation: 'Your final exams overlap with your work shifts at the campus bookstore. Write an email to your manager.',
    points: ['시험 일정과 겹치는 근무', '다른 근무 시간 제안', '불편을 끼친 점에 대한 양해'],
  },
  {
    title: '도서관 서비스 건의',
    situation: 'The library recently reduced its weekend hours, which makes it hard for you to study. Write an email to the library director.',
    points: ['바뀐 운영 시간이 주는 영향', '다른 학생들의 의견', '구체적인 건의 사항'],
  },
]

/** 중급 자유 글쓰기 주제 (학술 토론 유형 연습) */
export const DIARY_PROMPTS_2 = [
  '대학은 모든 학생에게 외국어 과목을 필수로 해야 할까요? 이유와 예를 들어 의견을 써 보세요.',
  '온라인 수업과 교실 수업 중 어느 쪽이 더 효과적인지 근거를 들어 써 보세요.',
  '도시는 새 도로를 만드는 것보다 대중교통에 더 투자해야 할까요? 의견을 써 보세요.',
  '학생들이 아르바이트를 하는 것은 학업에 도움이 될까요, 방해가 될까요?',
  '기술 발전이 사람들 사이의 관계를 더 가깝게 만들었는지 멀게 만들었는지 써 보세요.',
]

export const INTERVIEW_TOPICS_2: InterviewTopic[] = [
  {
    title: 'Urban Life',
    ko: '도시 생활',
    questions: [
      'Do you currently live in a big city, a small town, or somewhere in between? Describe it briefly.',
      'What is one thing you would change about the place where you live, and why?',
      'Some people say that living in a city makes people less friendly to their neighbors. Do you agree? Why or why not?',
      'Should city governments limit the number of cars allowed downtown in order to reduce pollution? Explain your opinion with reasons.',
    ],
  },
  {
    title: 'Learning and Technology',
    ko: '학습과 기술',
    questions: [
      'How do you usually use technology when you study?',
      'Tell me about an app or website that helped you learn something important.',
      'Some teachers believe that students rely too much on technology to find answers. What is your opinion?',
      'Do you think artificial intelligence tools should be allowed when students write essays? Explain your answer.',
    ],
  },
  {
    title: 'Work and Careers',
    ko: '일과 진로',
    questions: [
      'What kind of job would you like to have in the future?',
      'Is it more important to have a job you enjoy or a job that pays well? Why?',
      'Many young people now change jobs several times in their careers. Do you think this is a good trend?',
      'Some companies allow employees to work from home permanently. What are the advantages and disadvantages for both workers and companies?',
    ],
  },
  {
    title: 'Health and Lifestyle',
    ko: '건강과 생활 습관',
    questions: [
      'What do you do to stay healthy during a busy week?',
      'Describe a habit you have tried to change. Were you successful?',
      'Some schools have removed sugary drinks from their cafeterias. Do you think this is the right decision?',
      'Should governments spend more money encouraging people to exercise, or should this be a personal choice? Explain your view.',
    ],
  },
  {
    title: 'Culture and Travel',
    ko: '문화와 여행',
    questions: [
      'Which country would you most like to visit, and why?',
      'Tell me about a time when you experienced a culture that was different from your own.',
      'Some people believe that tourism harms local cultures. Do you agree or disagree?',
      'Should universities require all students to study abroad for at least one semester? Give reasons for your answer.',
    ],
  },
  {
    title: 'Environment',
    ko: '환경',
    questions: [
      'What is one thing you do in your daily life to help the environment?',
      'Has your town or city done anything recently to protect the environment? Describe it.',
      'Some people think individuals cannot make a real difference for the environment, only governments can. What do you think?',
      'Should companies be required to pay for the pollution they create, even if it makes products more expensive? Explain your opinion.',
    ],
  },
]
