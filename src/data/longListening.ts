/**
 * 긴 듣기 연습 (2026년 개정 토플 형식, 모두 직접 작성).
 *   대화(Conversation) · 공지(Announcement) · 학술 강연(Academic Talk)
 * 원고에는 정답을 첫 번째 보기로 적는다 (자리는 q()가 섞는다).
 */
import type { Line, ListeningSet, MC } from './mockTests'
import { q, vocab } from './quizKit'

type Long = Exclude<ListeningSet, { kind: 'response' }>

export interface TalkItem {
  id: string
  level: 1 | 2
  name: string
  set: Long
  /** 대본 요지 (채점 뒤에 보여 준다) */
  ko: string
  vocab: { en: string; ko: string }[]
}

/** "M: ... / W: ..." 를 줄마다 나눈다 */
export const lines = (s: string): Line[] =>
  s
    .trim()
    .split('\n')
    .map((l) => {
      const [, who, t] = l.trim().match(/^([MWP]): (.*)$/)!
      return { s: who === 'M' ? 'Man' : who === 'W' ? 'Woman' : 'Professor', t }
    })

const T = (kind: Long['kind']) => (id: string, level: 1 | 2, name: string, intro: string, script: string, questions: MC[], ko: string, v: string): TalkItem => ({
  id, level, name, set: { kind, intro, lines: lines(script), questions }, ko, vocab: vocab(v),
})
const C = T('conversation')
const N = T('announcement')
const L = T('talk')

/* ───────────────────────── 대화 ───────────────────────── */

export const CONVERSATIONS: TalkItem[] = [
  C('lc01', 1, '대화: 시끄러운 노트북', 'Listen to a conversation between two students.', `
W: My laptop keeps shutting down in the middle of class.
M: Is the battery old?
W: No, it's new. But the bottom gets really hot.
M: Then it's probably dust. There's a repair desk in the library basement. They clean laptops for free.
W: Really? I'll stop by after lunch.`, [
    q('What problem does the woman have?', 'Her computer turns off suddenly.', 'Her battery was stolen.', 'She missed a class.', 'She cannot find the library.', '“keeps shutting down” = 자꾸 꺼진다 → turns off.'),
    q('What does the man suggest?', 'Taking the laptop to a repair desk', 'Buying a new battery', 'Borrowing a computer', 'Studying in the library basement', '“There\'s a repair desk in the library basement.” → 수리 창구에 가 보라는 제안.'),
  ], '노트북이 자꾸 꺼진다고 하자, 먼지 때문일 거라며 도서관 지하 무료 수리 창구를 알려 준다.', 'shut down=꺼지다; dust=먼지; basement=지하; stop by=들르다'),
  C('lc02', 1, '대화: 콘서트 표', 'Listen to a conversation between friends.', `
M: Did you get tickets for the jazz concert?
W: I tried, but the website crashed twice.
M: They also sell them at the student center. I got mine there this morning.
W: Was there a long line?
M: Not at all. But they only take cash.
W: Good to know. I'll hit the ATM first.`, [
    q('Why was the woman unable to buy tickets?', 'The website did not work.', 'The concert was sold out.', 'She had no money left.', 'The line was too long.', '“the website crashed twice” → 웹사이트가 멈췄다.'),
    q('What will the woman do first?', 'Get some cash', 'Go to the concert', 'Call the student center', 'Try the website again', '“I\'ll hit the ATM first.” hit the ATM = 현금 인출기에 들르다.'),
  ], '웹사이트가 멈춰 표를 못 샀는데, 학생회관에서 현금으로 살 수 있다고 해서 먼저 돈을 뽑으러 간다.', 'crash=(시스템이) 멈추다; line=줄; cash=현금; hit the ATM=현금을 뽑으러 가다'),
  C('lc03', 1, '대화: 늦은 버스', 'Listen to a conversation at a bus stop.', `
W: Excuse me, has the number 12 bus come by yet?
M: No, I've been waiting for twenty minutes. The app says there's an accident on Main Street.
W: Oh no. I have a job interview at three.
M: The subway station is only five minutes away. You'd get downtown faster that way.
W: You're right. I'd better hurry. Thanks!`, [
    q('Why is the bus late?', 'There was an accident.', 'The driver is ill.', 'The route has changed.', 'It is raining hard.', '“there\'s an accident on Main Street”'),
    q('What will the woman most likely do next?', 'Go to the subway station', 'Wait for the next bus', 'Call the interviewer', 'Walk downtown', '지하철을 권하자 “You\'re right. I\'d better hurry.” → 지하철역으로 간다.'),
  ], '사고로 버스가 늦어서, 3시 면접이 있는 여자는 지하철역으로 간다.', 'come by=지나가다; accident=사고; downtown=시내; had better=~하는 게 좋다'),
  C('lc04', 1, '대화: 룸메이트의 생일', 'Listen to a conversation between two friends.', `
M: Kate's birthday is on Friday. Should we do something?
W: I was thinking of a surprise dinner at that Italian place.
M: She's been there twice this month. How about cooking for her at my apartment?
W: Even better. It'll be cheaper, too. I can bake the cake.
M: Great. I'll invite the others, but don't let the cat out of the bag!`, [
    q('What are the speakers mainly discussing?', 'Plans for a friend’s birthday', 'A new Italian restaurant', 'How to bake a cake', 'Looking for a pet', '생일을 어떻게 축하할지 의논하고 있어요.'),
    q('What does the man mean when he says, “don’t let the cat out of the bag”?', 'The woman should keep the plan secret.', 'The woman should not bring a pet.', 'The woman should not spend much money.', 'The woman should buy a gift bag.', 'let the cat out of the bag = 비밀을 무심코 말해 버리다. 깜짝 파티니까 말하지 말라는 뜻.'),
  ], '친구 생일을 식당 대신 남자 집에서 깜짝 저녁으로 축하하기로 하고, 비밀을 지키자고 한다.', 'surprise=깜짝; How about -ing?=~하는 게 어때?; bake=굽다; let the cat out of the bag=비밀을 말해 버리다'),
  C('lc05', 1, '대화: 책 반납', 'Listen to a conversation in a library.', `
M: Hi, I'd like to return these. I think this one is a few days late.
W: Let me check. Yes, it was due on Monday, so there's a fine of two dollars.
M: Can I pay by card?
W: Not at this desk, but you can pay online any time this week.
M: OK. Also, could I keep the other one longer?
W: Sure. I'll renew it for two more weeks.`, [
    q('Why does the man have to pay two dollars?', 'He returned a book late.', 'He damaged a book.', 'He lost his library card.', 'He printed some pages.', '“it was due on Monday, so there\'s a fine” → 연체료.'),
    q('What does the woman do for the man?', 'She extends the time he can keep a book.', 'She cancels his fine.', 'She accepts his credit card.', 'She orders another copy of the book.', '“I\'ll renew it for two more weeks” → renew = 대출 기간을 늘리다(extend).'),
  ], '책 한 권은 늦어서 연체료 2달러를 온라인으로 내야 하고, 다른 책은 2주 연장했다.', 'due=기한인; fine=벌금, 연체료; renew=연장하다; keep=가지고 있다'),
  C('lc06', 1, '대화: 주말 등산', 'Listen to a conversation between coworkers.', `
W: Are you still up for hiking on Saturday?
M: I'd love to, but the forecast says it'll rain all morning.
W: What about Sunday? It's supposed to clear up.
M: Sunday works. Should I bring anything?
W: Just water and snacks. I'll pick you up at eight.`, [
    q('Why do the speakers change their plan?', 'The weather will be bad.', 'The man has to work.', 'The trail is closed.', 'The woman’s car broke down.', '“the forecast says it\'ll rain all morning” → 비 예보.'),
    q('What will the man bring?', 'Food and drinks', 'An umbrella', 'A map', 'His car', '“Just water and snacks.” → food and drinks로 바꿔 말했어요.'),
  ], '토요일에 비가 와서 등산을 일요일로 옮기고, 남자는 물과 간식을 가져간다.', 'be up for=~할 마음이 있다; forecast=예보; clear up=(날씨가) 개다; pick up=태우러 가다'),
  C('lc07', 1, '대화: 카페 아르바이트', 'Listen to a conversation between a student and a manager.', `
M: Hi, I saw the sign in the window. Are you still hiring?
W: We are. Do you have any experience making coffee?
M: Not really, but I worked at a restaurant last summer.
W: That's fine. We train everyone. Can you work mornings?
M: I have classes until noon, except on Fridays.
W: Then let's talk about afternoon shifts. Have a seat.`, [
    q('Why did the man come to the café?', 'To ask about a job', 'To meet a classmate', 'To buy a coffee machine', 'To complain about the service', '“Are you still hiring?” → 아직 사람을 뽑느냐.'),
    q('What does the woman imply about experience?', 'It is not necessary for this job.', 'It is needed for morning shifts.', 'It must be in a restaurant.', 'It will increase the pay.', '“That\'s fine. We train everyone.” → 경험이 없어도 괜찮다.'),
  ], '남학생이 카페 아르바이트를 문의한다. 경험은 없어도 되고 오후 근무를 이야기하기로 했다.', 'hire=고용하다; experience=경험; train=교육하다; shift=근무 시간대; except=~을 빼고'),
  C('lc08', 1, '대화: 잃어버린 지갑', 'Listen to a conversation at a gym.', `
W: Excuse me, did anyone turn in a small red wallet? I think I left it in the locker room.
M: When was this?
W: About an hour ago, after my swim class.
M: We've had a phone and some keys today, but no wallet yet. Write down your number, and I'll call you if it turns up.
W: Thanks. I'll check my car in the meantime.`, [
    q('What is the woman looking for?', 'Her wallet', 'Her phone', 'Her keys', 'Her swimsuit', '“a small red wallet”. 전화와 열쇠는 다른 사람이 맡긴 물건이에요.'),
    q('What will the woman probably do next?', 'Look in her car', 'Take a swim class', 'Go home by bus', 'Buy a new wallet', '“I\'ll check my car in the meantime.”'),
  ], '여자가 탈의실에 지갑을 두고 온 것 같다고 한다. 나타나면 전화받기로 하고 차 안을 찾아보러 간다.', 'turn in=(분실물을) 맡기다; locker room=탈의실; turn up=나타나다; in the meantime=그동안'),
  C('lc09', 2, '대화: 논문 주제', 'Listen to a conversation between a student and a professor.', `
W: Professor Reed, do you have a minute? I'm worried about my paper topic.
M: Of course. You're writing about the history of railroads, right?
W: Yes, but every time I start, there's just too much to cover.
M: That's a common problem. Why not focus on one city and ask how the railroad changed it?
W: Oh, I could use my hometown. It practically grew up around the station.
M: Perfect. And the city archive should have old maps and photographs.`, [
    q('What is the student’s problem?', 'Her topic is too broad.', 'She cannot find a topic.', 'She missed the deadline.', 'She disagrees with the professor.', '“there\'s just too much to cover” → 다룰 게 너무 많다 = 주제가 너무 넓다(broad).'),
    q('What does the professor suggest the student do?', 'Concentrate on a single city', 'Write about a different subject', 'Interview railroad workers', 'Work with a classmate', '“Why not focus on one city” → focus on = concentrate on.'),
    q('Why does the professor mention the city archive?', 'It may have useful materials.', 'It is near the train station.', 'He works there on weekends.', 'The student’s paper will be kept there.', '“should have old maps and photographs” → 쓸 만한 자료가 있을 것.'),
  ], '주제가 너무 넓어 고민하는 학생에게 교수는 한 도시에 집중하고 시 기록 보관소 자료를 찾아보라고 한다.', 'cover=다루다; focus on=~에 집중하다; practically=사실상; archive=기록 보관소'),
  C('lc10', 2, '대화: 발표 순서', 'Listen to a conversation between two classmates.', `
M: I just found out we're presenting first tomorrow.
W: First? I thought we were third.
M: The other two groups asked for more time. So we're up at nine.
W: I still have to add the charts. I guess I'll be burning the midnight oil.
M: Send me half of them. Between the two of us, we can wrap it up by ten tonight.
W: You're a lifesaver.`, [
    q('Why has the schedule changed?', 'Other groups were given extra time.', 'The professor will be late.', 'The classroom is not available.', 'The speakers requested it.', '“The other two groups asked for more time.”'),
    q('What does the woman mean by “burning the midnight oil”?', 'She will work late into the night.', 'She will cook dinner for the man.', 'She will turn off the lights.', 'She is tired of the project.', 'burn the midnight oil = 밤늦게까지 공부하다·일하다.'),
    q('What does the man offer to do?', 'Help make the charts', 'Present alone', 'Ask for more time', 'Print the slides', '“Send me half of them(charts).” → 절반을 맡겠다.'),
  ], '다른 조가 시간을 더 달라고 해서 발표가 첫 번째로 당겨졌고, 남자가 도표 절반을 맡아 주기로 한다.', 'find out=알게 되다; burn the midnight oil=밤늦게까지 일하다; wrap up=마무리하다; lifesaver=은인'),
  C('lc11', 2, '대화: 기숙사 난방', 'Listen to a conversation between a student and a housing officer.', `
W: Hi, I sent a repair request last week, but the heater in my room still isn't working.
M: I'm sorry about that. Can I have your room number?
W: 417, in Baker Hall.
M: Hmm. It says a technician came on Tuesday, but nobody answered the door.
W: Oh, I was in class all day. Can he let himself in?
M: Only if you sign this permission form. Then he can come first thing tomorrow.
W: Sure, where do I sign?`, [
    q('Why was the heater not repaired on Tuesday?', 'No one was in the room.', 'The part had not arrived.', 'The request was lost.', 'The room number was wrong.', '“nobody answered the door” → 방에 아무도 없었다.'),
    q('What must the woman do so that the technician can enter?', 'Sign a form', 'Stay in her room', 'Leave the door open', 'Call the technician', '“Only if you sign this permission form.”'),
    q('When will the technician most likely come?', 'Early the next day', 'Later that afternoon', 'The following Tuesday', 'As soon as class ends', '“first thing tomorrow” = 내일 아침 일찍 바로.'),
  ], '난방 수리 기사가 왔을 때 방에 아무도 없었다. 허가서에 서명하면 내일 아침 일찍 다시 온다.', 'request=요청; technician=기사; let oneself in=(열고) 들어오다; permission=허가; first thing=맨 먼저, 아침 일찍'),
  C('lc12', 2, '대화: 연구 참여', 'Listen to a conversation between two students.', `
M: You look exhausted. Late night?
W: No, I'm in a sleep study. I have to wear this wristband and keep a diary every time I wake up.
M: Every time? That would drive me crazy.
W: It's not too bad, and they pay sixty dollars. Plus, I get to see my own data at the end.
M: Now I'm interested. Are they still looking for people?
W: I think so. I'll forward you the email.`, [
    q('Why is the woman tired?', 'She is taking part in a research project.', 'She stayed up late to study for a test.', 'She works at night.', 'She is ill.', '“I\'m in a sleep study” → 연구(study)에 참여 중. study를 “공부”로 들으면 함정에 빠져요.'),
    q('What does the woman say is an advantage of the study?', 'She will learn about her own sleep.', 'She will get credit for her course.', 'She can keep the wristband.', 'She sleeps better now.', '“I get to see my own data at the end”'),
    q('What can be inferred about the man?', 'He may join the study.', 'He dislikes the woman’s plan.', 'He has seen the email already.', 'He works for the researchers.', '“Now I\'m interested. Are they still looking for people?”'),
  ], '여자는 수면 연구에 참여 중이라 피곤하다. 60달러와 자기 데이터를 받는다고 하자 남자도 관심을 보인다.', 'exhausted=지친; keep a diary=일지를 쓰다; drive me crazy=미치게 하다; forward=전달하다'),
  C('lc13', 2, '대화: 중고 책상', 'Listen to a conversation between neighbors.', `
W: Is that desk still for sale?
M: It is. Forty dollars, and I'll throw in the lamp.
W: It's just what I need, but I'm not sure it'll fit through my door.
M: The legs come off. It takes about five minutes with a screwdriver.
W: In that case, it's a deal. Could you hold it until tomorrow? My brother has a truck.
M: No problem.`, [
    q('What is the woman worried about?', 'The size of the desk', 'The price of the desk', 'The color of the lamp', 'The age of the desk', '“I\'m not sure it\'ll fit through my door” → 문을 통과할지, 즉 크기.'),
    q('What does the man mean by “I’ll throw in the lamp”?', 'He will include the lamp for free.', 'He will throw the lamp away.', 'He will repair the lamp.', 'He will sell the lamp to someone else.', 'throw in = 덤으로 주다.'),
    q('Why does the woman ask the man to wait until tomorrow?', 'She needs help moving the desk.', 'She wants to compare prices.', 'She has to borrow money.', 'She is not home today.', '“My brother has a truck.” → 오빠 트럭으로 옮기려고.'),
  ], '여자가 중고 책상을 40달러에 사기로 한다. 다리가 분리돼 문을 지날 수 있고, 내일 오빠 트럭으로 옮긴다.', 'for sale=팔려고 내놓은; throw in=덤으로 주다; fit=(크기가) 맞다; come off=분리되다; it\'s a deal=그렇게 하자'),
  C('lc14', 2, '대화: 수업 변경', 'Listen to a conversation between a student and an advisor.', `
M: I'd like to drop statistics and take it next year instead.
W: The deadline to drop without a fee was yesterday. Is the class too hard?
M: Not exactly. I'm torn between that and a biology lab that meets at the same time.
W: Actually, a second section of the lab was just added. It's on Thursday evenings.
M: Seriously? Then I wouldn't have to drop anything.
W: Right, but it's first come, first served, so sign up today.`, [
    q('Why does the man want to drop statistics?', 'It conflicts with another class.', 'It is too difficult for him.', 'He dislikes the teacher.', 'He has already taken it.', '생물 실험과 “meets at the same time” → 시간이 겹쳐서.'),
    q('What does the woman tell the man?', 'The lab is now offered at another time.', 'The fee has been canceled.', 'Statistics will not be taught next year.', 'The deadline has been extended.', '“a second section of the lab was just added” → 다른 시간대가 새로 생겼다.'),
    q('What does the woman advise the man to do?', 'Register soon', 'Speak to his professor', 'Pay the fee online', 'Wait until next year', '“first come, first served, so sign up today” → 선착순이니 빨리 등록.'),
  ], '통계와 생물 실험 시간이 겹쳐 고민했는데, 목요일 저녁 실험 반이 새로 생겨 둘 다 들을 수 있다. 선착순.', 'drop=수강을 취소하다; be torn between=둘 사이에서 고민하다; section=분반; first come, first served=선착순'),
  C('lc15', 2, '대화: 박물관 견학', 'Listen to a conversation between two teachers.', `
W: How did the museum trip go?
M: The kids loved it, but it took a lot out of me. Two students got lost near the dinosaurs.
W: Oh no! Did you find them quickly?
M: In about ten minutes. A guard brought them to the front desk. Next time, I'm asking for more parents to help.
W: I could come along. My Thursdays are free this spring.
M: I'll take you up on that.`, [
    q('What happened during the trip?', 'Two students were separated from the group.', 'A guard closed one of the exhibits early.', 'The bus arrived late.', 'Some students felt sick.', '“Two students got lost” → 일행과 떨어졌다(separated).'),
    q('What does the man mean by “it took a lot out of me”?', 'The trip made him very tired.', 'The trip was expensive.', 'He forgot many things.', 'He learned a great deal.', 'take a lot out of ~ = ~를 지치게 하다.'),
    q('What does the woman offer to do?', 'Help on a future trip', 'Contact the parents', 'Plan a trip to the zoo', 'Teach his class on Thursday', '“I could come along.” → 다음에 같이 가 주겠다. 남자는 “그 제안 받아들일게”라고 답했어요.'),
  ], '박물관 견학에서 아이 둘을 잠깐 잃어버려 진이 빠졌다. 여자가 다음 견학을 돕겠다고 한다.', 'take a lot out of=지치게 하다; get lost=길을 잃다; guard=경비원; take someone up on=~의 제안을 받아들이다'),
  C('lc16', 2, '대화: 사진 동아리', 'Listen to a conversation between club members.', `
M: Only six people have signed up for the photo contest.
W: That's fewer than last year. Do people even know about it?
M: I put posters all over campus.
W: Nobody reads posters anymore. Let's post some of last year's winners online and extend the deadline by a week.
M: The deadline's easy, but I'd need permission to use the photos.
W: I'll get in touch with the winners tonight.`, [
    q('What are the speakers concerned about?', 'Too few people have entered a contest.', 'The posters were too expensive.', 'The winners were unhappy.', 'The contest was canceled.', '“Only six people have signed up” → 참가자가 적다.'),
    q('What does the woman think about posters?', 'They are not effective.', 'They are against the rules.', 'They look very professional.', 'They should be larger.', '“Nobody reads posters anymore.”'),
    q('What will the woman do tonight?', 'Contact last year’s winners', 'Take new photographs', 'Put up more posters', 'Choose this year’s winner', '“I\'ll get in touch with the winners tonight.” get in touch = contact.'),
  ], '사진 대회 신청자가 적어서 작년 수상작을 온라인에 올리고 마감을 일주일 늘리기로 한다.', 'sign up=신청하다; all over=~ 곳곳에; extend=연장하다; permission=허락; get in touch with=~에게 연락하다'),
]

/* ───────────────────────── 공지 ───────────────────────── */

export const ANNOUNCEMENTS: TalkItem[] = [
  N('ln01', 1, '공지: 도서관 조기 마감', 'Listen to an announcement at a university library.', `
W: Attention, please. Due to the holiday, the library will close at 5 P.M. today instead of midnight. If you need to borrow books, please bring them to the front desk by 4:45. The library will be closed all day tomorrow and will reopen on Thursday at 8 A.M. Have a wonderful holiday.`, [
    q('Why is the library closing early?', 'Because of a holiday', 'Because of a power problem', 'Because of a special event', 'Because of cleaning', '“Due to the holiday”. due to 뒤에 이유가 나와요.'),
    q('By what time should students bring books to the desk?', '4:45 P.M.', '5:00 P.M.', '8:00 A.M.', 'Midnight', '“by 4:45”. 5시는 문을 닫는 시간이에요.'),
  ], '휴일이라 오늘은 5시에 닫고, 대출은 4시 45분까지. 내일은 휴관, 목요일 8시에 다시 연다.', 'due to=~ 때문에; instead of=~ 대신; borrow=빌리다; reopen=다시 열다'),
  N('ln02', 1, '공지: 수업 장소 변경', 'Listen to an announcement in a classroom.', `
M: Before you leave, one quick thing. Our next class won't be here. We'll meet in the computer lab on the second floor of Carson Hall, because you'll be learning to use the design software. Please bring your student ID, since you'll need it to log in. We'll be back in this room the week after.`, [
    q('What is the announcement mainly about?', 'A different location for a class', 'A new computer for each student', 'A change of teacher', 'A test on design', '“Our next class won\'t be here. We\'ll meet in the computer lab”'),
    q('Why do students need their ID?', 'To use the computers', 'To enter Carson Hall', 'To borrow software', 'To register for the course', '“you\'ll need it to log in” → 컴퓨터에 로그인하려고.'),
  ], '다음 수업은 디자인 프로그램을 배우러 카슨 홀 2층 컴퓨터실에서 하니 학생증을 가져오라는 안내.', 'one quick thing=짧게 한 가지; log in=로그인하다; since=~이기 때문에; the week after=그다음 주'),
  N('ln03', 1, '공지: 분실물', 'Listen to an announcement at a train station.', `
W: May I have your attention, please. A black backpack was found on platform 3. If it belongs to you, please come to the information desk near the main entrance. You will be asked to describe what is inside. For your safety, please keep your bags with you at all times. Thank you.`, [
    q('What is the purpose of the announcement?', 'To find the owner of a bag', 'To announce a late train', 'To close a platform', 'To advertise backpacks', '검은 배낭의 주인을 찾고 있어요.'),
    q('What will the owner have to do?', 'Say what the bag contains', 'Show a valid train ticket', 'Pay a small fee', 'Wait on platform 3', '“describe what is inside” → 안에 든 것(contains)을 말하기.'),
  ], '3번 승강장에서 검은 배낭이 발견됐으니 주인은 안내 데스크에 와서 내용물을 설명하라는 방송.', 'belong to=~의 것이다; describe=설명하다; at all times=항상'),
  N('ln04', 1, '공지: 동아리 박람회', 'Listen to a campus radio announcement.', `
M: Looking for something fun to do this semester? Come to the Club Fair this Wednesday from eleven to two on the main lawn. More than eighty student clubs will be there, from chess to salsa dancing. You can try short activities and sign up on the spot. If it rains, the fair will move to the gym. See you there!`, [
    q('What are listeners invited to do?', 'Find a club to join', 'Start a new club', 'Watch a dance contest', 'Play sports in the gym', '동아리 박람회에 와서 바로 신청하라는 초대예요.'),
    q('What will happen if it rains?', 'The event will be held indoors.', 'The event will be canceled.', 'The event will start later.', 'The event will move to Thursday.', '“the fair will move to the gym” → 체육관 = 실내(indoors).'),
  ], '수요일 11~2시 잔디밭에서 동아리 박람회. 80개 넘는 동아리가 참여하고, 비가 오면 체육관에서 한다.', 'fair=박람회; lawn=잔디밭; on the spot=그 자리에서; hold=열다, 개최하다'),
  N('ln05', 1, '공지: 실험실 안전', 'Listen to an announcement in a science lab.', `
W: Welcome to your first lab session. Before you touch anything, please put on your safety glasses and tie back long hair. Food and drinks are never allowed in this room. If you spill something, don't try to clean it up by yourself. Tell me or the lab assistant right away. All right, let's open our manuals to page five.`, [
    q('What is the main topic of the announcement?', 'Rules for staying safe', 'How to clean the lab', 'The results of an experiment', 'A visit to a hospital', '보호 안경, 머리 묶기, 음식 금지, 쏟았을 때 → 안전 규칙.'),
    q('What should students do if they spill something?', 'Report it immediately', 'Clean it up themselves', 'Leave the room', 'Read page five', '“Tell me or the lab assistant right away.” → 바로 알리기(report).'),
  ], '첫 실험 시간 안전 규칙: 보호 안경, 긴 머리 묶기, 음식 금지, 쏟으면 직접 치우지 말고 바로 알리기.', 'put on=착용하다; allowed=허용된; spill=쏟다; right away=바로; manual=안내서'),
  N('ln06', 2, '공지: 무료 이력서 상담', 'Listen to an announcement from the career center.', `
M: Good afternoon, students. I'd like to remind you that companies will be visiting campus next month, so now is the time to get your resumé ready. The career center is offering free reviews every weekday this week. You don't need an appointment, but please bring a printed copy, because our advisors will write their comments directly on it. If you can't come in person, you can upload your resumé to our website, though it may take up to three days to hear back.`, [
    q('What is the purpose of the announcement?', 'To encourage students to have their resumés checked', 'To introduce a company to students', 'To announce a job opening at the career center', 'To explain how to print documents', '이력서 무료 검토를 받으라고 권하고(encourage) 있어요.'),
    q('What should students bring to the career center?', 'A paper copy of their resumé', 'A list of the companies', 'An appointment card', 'A laptop computer', '“please bring a printed copy” → printed = paper.'),
    q('What does the speaker say about using the website?', 'The response will not be immediate.', 'It is only for people with appointments.', 'It costs more than visiting.', 'It is no longer available.', '“it may take up to three days to hear back” → 바로 답이 오지는 않는다.'),
  ], '다음 달 기업 방문을 앞두고 취업 센터가 이번 주 무료 이력서 상담을 한다. 예약 없이 출력본을 가져오면 된다.', 'remind=상기시키다; appointment=예약; in person=직접; up to=최대 ~까지; hear back=답을 받다'),
  N('ln07', 2, '공지: 초청 강연', 'Listen to an announcement in a class.', `
W: One more thing before we begin. Next Tuesday, instead of our regular lecture, we'll have a guest speaker, Dr. Amara Cole. She spent ten years designing earthquake-resistant bridges, and she'll be showing us real models. I'd like each of you to prepare two questions in advance and email them to me by Sunday. The best ones will be used in the discussion, and yes, this counts toward your participation grade.`, [
    q('What will happen next Tuesday?', 'A visitor will speak to the class.', 'The class will visit a bridge.', 'Students will take an exam.', 'The lecture will be canceled.', '“we\'ll have a guest speaker” → 초청 강사(visitor)가 온다.'),
    q('What are students asked to do by Sunday?', 'Send questions to the teacher', 'Build a model bridge', 'Read an article on earthquakes', 'Email Dr. Cole', '“prepare two questions ... and email them to me” → me는 말하고 있는 선생님이에요.'),
    q('What does the speaker imply about the questions?', 'They will affect students’ grades.', 'They must be answered in class.', 'They are optional.', 'They should be about grades.', '“this counts toward your participation grade” → 참여 점수에 들어간다.'),
  ], '다음 화요일엔 내진 다리를 설계한 콜 박사의 특강. 질문 두 개를 일요일까지 선생님께 보내야 하고 점수에 반영된다.', 'regular=평소의; earthquake-resistant=지진에 견디는; in advance=미리; count toward=~에 반영되다; participation=참여'),
  N('ln08', 2, '공지: 주차장 공사', 'Listen to a campus announcement.', `
M: This is a reminder for everyone who drives to campus. Starting this Monday, parking lot C will be closed for about six weeks while solar panels are installed. Drivers with a lot C permit may park in lot F, behind the stadium, at no extra charge. Since lot F is a fifteen-minute walk from most classrooms, a shuttle will run every ten minutes until 7 P.M. We apologize for the inconvenience and appreciate your cooperation.`, [
    q('Why will parking lot C be closed?', 'New equipment will be put in.', 'A stadium will be built there.', 'Too few people use it.', 'It was damaged in a storm.', '“while solar panels are installed” → 태양광 패널(equipment) 설치.'),
    q('What is true about drivers with a lot C permit?', 'They can use another lot without paying more.', 'They will get their money back.', 'They must buy a new permit.', 'They have to park on the street this week.', '“may park in lot F ... at no extra charge”'),
    q('Why will a shuttle be provided?', 'The other lot is far from classrooms.', 'The stadium will be crowded.', 'Many students do not drive to class.', 'Classes end at 7 P.M.', '“lot F is a fifteen-minute walk from most classrooms”'),
  ], '월요일부터 약 6주간 C 주차장에 태양광 패널을 설치한다. C 허가증으로 F 주차장을 쓸 수 있고 셔틀이 다닌다.', 'permit=허가증; solar panel=태양광 패널; install=설치하다; at no extra charge=추가 요금 없이; inconvenience=불편; cooperation=협조'),
  N('ln09', 2, '공지: 시험 규정', 'Listen to an announcement in a classroom.', `
W: Let me go over a few details about Friday's midterm. It will cover chapters one through six, but not chapter four, which we skipped. You may bring one page of handwritten notes. Typed notes won't be accepted. Also, the exam will start ten minutes early so that everyone has enough time, which means the door will close at 8:50. I'll hold extra office hours on Thursday afternoon for anyone who's still confused.`, [
    q('Which chapter will NOT be on the exam?', 'Chapter four', 'Chapter one', 'Chapter six', 'Chapter five', '“but not chapter four, which we skipped”. but 뒤에 답이 자주 나와요.'),
    q('What are students allowed to bring?', 'Notes written by hand', 'Notes printed from a computer', 'The textbook', 'A calculator', '“one page of handwritten notes”. 타자로 친 것은 안 돼요.'),
    q('What can students do on Thursday afternoon?', 'Get help from the teacher', 'Take the exam early', 'Collect their notes', 'Study chapter four together', '“extra office hours ... for anyone who\'s still confused” → 질문하러 갈 수 있다.'),
  ], '금요일 중간고사: 1~6장 중 4장 제외, 손으로 쓴 노트 한 장 허용, 10분 일찍 시작해서 8시 50분에 문을 닫는다.', 'go over=살펴보다; cover=다루다; skip=건너뛰다; handwritten=손으로 쓴; office hours=(교수) 면담 시간'),
  N('ln10', 2, '공지: 봉사 활동', 'Listen to an announcement at a club meeting.', `
M: OK, everyone, let's talk about the river cleanup. Last year, thirty of us collected almost half a ton of trash, and the city actually thanked us in the newspaper. This year, we're teaming up with the hiking club, so we hope to cover twice the distance. Gloves and bags will be provided, but wear old shoes, because it gets muddy. If you're planning to come, add your name to the sheet I'm passing around. I need the final number tonight to order lunch.`, [
    q('What is different about this year’s event?', 'Another club will take part.', 'It will be held in a different city.', 'It will be shorter than last year.', 'Participants must bring gloves.', '“we\'re teaming up with the hiking club”'),
    q('What are participants advised to wear?', 'Shoes that can get dirty', 'A club T-shirt', 'Warm gloves', 'Hiking boots from the club', '“wear old shoes, because it gets muddy”'),
    q('Why does the speaker need the number of people tonight?', 'To arrange a meal', 'To rent a bus', 'To inform the newspaper', 'To buy trash bags', '“I need the final number tonight to order lunch.”'),
  ], '강 청소 봉사: 올해는 등산 동아리와 함께한다. 장갑과 봉투는 주고, 헌 신발을 신고 오기. 점심 주문 때문에 오늘 이름을 적어야 한다.', 'team up with=~와 힘을 합치다; provide=제공하다; muddy=진흙투성이의; pass around=돌리다'),
]

/* ───────────────────────── 학술 강연 ───────────────────────── */

export const TALKS: TalkItem[] = [
  L('lt01', 1, '강연: 위장하는 동물 (생물학)', 'Listen to a talk in a biology class.', `
P: Today, let's look at how animals hide. The scientific word for this is camouflage. In simple terms, it means using color or shape to blend in with the surroundings.
P: The most common type is matching the background. A white rabbit in the snow is a good example. But what happens when the snow melts? Well, some rabbits actually change the color of their fur from white to brown in spring.
P: Another type is pretending to be something else. There are insects that look exactly like dead leaves or small sticks. Birds fly right past them because they don't look like food.
P: Now, you might think camouflage is only for hiding from enemies. However, hunters use it, too. A tiger's stripes make it hard to see in tall grass, so it can get very close to its prey. Next time, we'll talk about animals that do the opposite and use bright colors to be seen.`, [
    q('What is the talk mainly about?', 'Ways animals avoid being seen', 'Why rabbits live in the snow', 'How tigers raise their young', 'The most colorful insects', '첫 문장 “let\'s look at how animals hide” → 주제는 도입부에!'),
    q('What does the professor say about some rabbits?', 'Their fur changes color with the season.', 'They hide under dead leaves.', 'They move to colder places in spring.', 'They are hunted mainly by tigers.', '“change the color of their fur from white to brown in spring”'),
    q('Why does the professor mention tigers?', 'To show that hunters also use camouflage', 'To give an example of an endangered animal', 'To explain why stripes are attractive', 'To compare them with rabbits’ speed', '“However, hunters use it, too.” however 뒤가 핵심이고 호랑이는 그 예예요.'),
    q('What will the professor discuss next?', 'Animals that want to be noticed', 'Birds that eat insects', 'How snow melts in spring', 'Plants that look like animals', '“Next time, we\'ll talk about animals that ... use bright colors to be seen.”'),
  ], '동물의 위장: 배경과 같은 색 되기, 다른 물건인 척하기. 사냥하는 동물도 위장을 쓴다. 다음 시간엔 눈에 띄려는 동물.', 'camouflage=위장; blend in with=~와 섞이다; surroundings=주변 환경; pretend=~인 척하다; prey=먹이; opposite=반대'),
  L('lt02', 1, '강연: 첫인상 (심리학)', 'Listen to a talk in a psychology class.', `
P: How long does it take to form a first impression? A minute? Five minutes? In fact, research suggests that it takes less than a second.
P: In one study, people saw photos of strangers' faces for just one tenth of a second. Then they judged how friendly or trustworthy each person seemed. Another group had as much time as they wanted. Surprisingly, both groups gave very similar answers.
P: So, are fast judgments correct? Not always. We often remember information that supports our first idea and ignore the rest. For example, if you decide that a classmate is unfriendly, you might notice when he doesn't say hello, but forget the time he lent you a pen.
P: The good news is that first impressions can change. It just takes time and repeated experience. So the next time you meet someone new, give that person a second chance.`, [
    q('What is the main topic of the talk?', 'How people judge others at first', 'How to take better photographs', 'Why some people are unfriendly', 'How to remember names', '첫인상(first impression)이 만들어지는 과정이에요.'),
    q('What did the study with photos show?', 'Extra time made little difference.', 'People preferred smiling faces.', 'Most judgments were wrong.', 'Strangers looked alike.', '0.1초 본 집단과 오래 본 집단의 답이 비슷 → 시간이 더 있어도 차이가 거의 없다.'),
    q('Why does the professor mention lending a pen?', 'To give an example of information we ignore', 'To explain how to make friends', 'To describe a second experiment', 'To suggest that students share things', '첫 판단과 안 맞는 정보를 무시한다(ignore)는 예.'),
    q('What does the professor say about changing a first impression?', 'It requires time and experience.', 'It is almost impossible.', 'It happens in less than a second.', 'It depends on one’s age.', '“It just takes time and repeated experience.”'),
  ], '첫인상은 1초도 안 걸려 생긴다. 항상 맞지는 않지만 시간과 경험이 쌓이면 바뀔 수 있다.', 'first impression=첫인상; in fact=사실; judge=판단하다; trustworthy=믿을 만한; ignore=무시하다; support=뒷받침하다'),
  L('lt03', 1, '강연: 빵의 과학 (화학)', 'Listen to a talk in a food science class.', `
P: Let's start with a simple question. Why is bread soft and full of tiny holes? The answer is a living thing called yeast.
P: Yeast is a very small organism, so small that you need a microscope to see just one. When it's mixed with flour and warm water, it begins to eat the sugar in the flour. As it does so, it gives off a gas, carbon dioxide.
P: Now, here's the important part. The gas would simply escape if the dough weren't stretchy. When we press and fold the dough, we make long chains of protein. They work like thousands of little balloons, and they trap the gas inside. That's why the dough rises.
P: Finally, what happens in the oven? The heat kills the yeast, but by then its job is done. The holes stay where the gas used to be. In the lab today, we'll compare what happens with cold, warm, and very hot water.`, [
    q('What is the talk mainly about?', 'What makes bread rise', 'How to choose good flour', 'Why sugar is bad for health', 'The history of baking', '빵이 부풀고 구멍이 생기는 이유를 설명해요.'),
    q('What does yeast do when it eats sugar?', 'It produces a gas.', 'It becomes a protein.', 'It makes the water cold.', 'It stops growing.', '“it gives off a gas” → give off = 내뿜다 = produce.'),
    q('Why does the professor compare the dough to balloons?', 'To explain how gas is held inside', 'To describe the color of bread', 'To show how light the flour is', 'To warn students about the oven', '“They work like thousands of little balloons, and they trap the gas inside.”'),
    q('What will the students do in the lab?', 'Test water at different temperatures', 'Look at yeast through a microscope', 'Bake bread to sell', 'Measure the size of the holes', '“compare what happens with cold, warm, and very hot water”'),
  ], '효모가 밀가루의 당을 먹고 이산화탄소를 내뿜고, 반죽의 단백질이 그 기체를 가둬서 빵이 부푼다.', 'yeast=효모; organism=생물; give off=내뿜다; dough=반죽; stretchy=잘 늘어나는; trap=가두다; rise=부풀다'),
  L('lt04', 1, '강연: 등대 (역사)', 'Listen to a talk in a history class.', `
P: Today, we'll explore the history of lighthouses. As you know, a lighthouse is a tower with a strong light that guides ships at night.
P: The earliest ones were simply fires on hilltops. Around 280 B.C., the Egyptians built a famous tower in Alexandria. It was over a hundred meters tall and helped sailors for many centuries.
P: The big problem was brightness. A fire can't be seen from very far away, especially in fog. Then, in the 1820s, a French scientist named Fresnel invented a special lens. It bent the light into one powerful beam. Because of his lens, sailors could see a lighthouse from more than thirty kilometers away.
P: Today, ships use satellites, so most lighthouses are no longer necessary. But people love them. Many have been turned into museums or even hotels. In fact, there's one on our own coast, and I'll show you some pictures of it now.`, [
    q('What is the talk mainly about?', 'How lighthouses developed over time', 'How to sail a ship at night', 'The life of a French scientist', 'Famous hotels near the sea', '“we\'ll explore the history of lighthouses”'),
    q('What was a problem with early lighthouses?', 'Their light was not strong enough.', 'They were too expensive to visit.', 'They were built far from the sea.', 'Their lenses broke easily.', '“The big problem was brightness.” → 빛이 약했다.'),
    q('What did Fresnel’s invention do?', 'It allowed light to be seen from farther away.', 'It removed the thick fog from the coast.', 'It made towers taller.', 'It replaced ships’ sails.', '빛을 한 줄기로 모아 30km 밖에서도 보이게 했어요.'),
    q('What will the professor do next?', 'Show some pictures', 'Take the class to the coast', 'Explain how satellites work', 'Give a short test', '“I\'ll show you some pictures of it now.”'),
  ], '등대는 언덕 위 불에서 시작해 프레넬 렌즈 덕분에 멀리서도 보이게 됐다. 지금은 위성 때문에 박물관·호텔로 바뀌었다.', 'lighthouse=등대; guide=안내하다; fog=안개; bend=구부리다; beam=빛줄기; no longer=더 이상 ~않다; turn into=~로 바꾸다'),
  L('lt05', 1, '강연: 입소문 마케팅 (경영학)', 'Listen to a talk in a marketing class.', `
P: Think about the last movie you saw. Why did you choose it? If a friend told you about it, then you've experienced what we call word-of-mouth marketing.
P: Word of mouth is simply people talking about a product. It's powerful for two reasons. First, we trust our friends more than we trust advertisements. Second, it's cheap. The company doesn't pay for each conversation.
P: But how do companies get people to talk? One way is to give them something surprising. Let's say a small hotel puts a handwritten card and a local snack in every room. Guests take pictures and share them online. That costs the hotel almost nothing.
P: On the other hand, word of mouth is hard to control. Bad news travels fast, often faster than good news. So before a company tries to get people talking, it should make sure the product is actually good.`, [
    q('What is the main topic of the talk?', 'How people’s conversations help sell products', 'How to write a movie review', 'Why hotels are expensive', 'How to design an advertisement for snacks', '입소문(word of mouth)이 주제예요.'),
    q('According to the professor, why is word of mouth powerful?', 'People believe their friends.', 'It uses famous actors.', 'It reaches only rich customers.', 'It is easy to control.', '“we trust our friends more than we trust advertisements”'),
    q('Why does the professor talk about a small hotel?', 'To give an example of making customers talk', 'To recommend a place to stay', 'To show how snacks are made', 'To compare the prices of hotels and theaters', '“Let\'s say ~”는 예를 들 때 쓰는 신호예요.'),
    q('What does the professor warn about?', 'Negative comments can spread quickly.', 'Handwritten cards cost too much.', 'Guests may not like local snacks.', 'Advertisements are not allowed online.', '“Bad news travels fast” → 부정적인 말이 빨리 퍼진다.'),
  ], '입소문은 친구를 믿기 때문에 강력하고 싸다. 하지만 나쁜 소문이 더 빨리 퍼지니 제품부터 좋아야 한다.', 'word of mouth=입소문; trust=믿다; let\'s say=~라고 해 보자; on the other hand=반면에; make sure=확실히 하다'),
  L('lt06', 2, '강연: 도시 열섬 (환경학)', 'Listen to a talk in an environmental science class.', `
P: If you've ever left a big city on a summer evening, you may have noticed the air getting cooler. That's not your imagination. Cities can be several degrees warmer than the countryside around them. This is known as the urban heat island effect.
P: There are three main causes. First, materials. Asphalt and concrete absorb heat during the day and release it slowly at night. Second, a lack of plants. Trees cool the air by releasing water through their leaves. And third, human activity: cars, factories, and, ironically, air conditioners. They cool the inside of a building, but they push hot air outside.
P: Why does it matter? Hot nights are the real danger. Our bodies need cooler nights to recover, so older people are especially at risk during heat waves.
P: So what can cities do? Some paint their roofs white in order to reflect sunlight. Others plant trees along streets. What I'd like to point out is that these solutions are fairly cheap. The difficult part is deciding which neighborhoods should get them first, and that's what your reading for next week is about.`, [
    q('What does the professor mainly discuss?', 'Why cities are hotter than nearby areas', 'How to build taller buildings', 'Why people leave the countryside', 'How air conditioners were invented', '도시 열섬(urban heat island)의 원인·위험·해결책이에요.'),
    q('What does the professor say about air conditioners?', 'They add to the problem outdoors.', 'They are the only solution.', 'They reflect sunlight.', 'They are rarely used at night.', '“they push hot air outside” → 바깥은 더 더워진다. ironically(아이러니하게도)가 신호예요.'),
    q('According to the professor, why are hot nights dangerous?', 'People’s bodies cannot recover.', 'Factories work harder at night.', 'Trees lose water at night.', 'Roads become too soft.', '“Our bodies need cooler nights to recover”'),
    q('What will the students read about for next week?', 'Which areas should receive help first', 'How much white paint costs', 'The history of asphalt', 'How trees release water into the air', '“deciding which neighborhoods should get them first, and that\'s what your reading ... is about”'),
  ], '도시 열섬의 원인은 열을 품는 재료, 식물 부족, 인간 활동이다. 밤 더위가 위험하고, 흰 지붕과 가로수가 비교적 싼 해결책이다.', 'be known as=~로 알려져 있다; absorb=흡수하다; release=내보내다; ironically=아이러니하게도; at risk=위험한; reflect=반사하다; point out=짚고 넘어가다'),
  L('lt07', 2, '강연: 기억의 오류 (심리학)', 'Listen to a talk in a psychology class.', `
P: Many of us think of memory as a video recording. You press play, and there it is. But memory doesn't work like that. Each time we remember something, we rebuild it, and mistakes can slip in.
P: Take a classic experiment by Elizabeth Loftus. People watched a film of a car accident. Then some were asked, "How fast were the cars going when they hit each other?" Others heard the same question, but with the word "smashed" instead of "hit." The second group guessed higher speeds. A week later, they were also more likely to remember broken glass, although there wasn't any in the film.
P: So a single word changed what people remembered. You can imagine why this matters in court. If a police officer asks a leading question, a witness may honestly remember something that never happened.
P: Does this mean we should never trust witnesses? No. What it means is that we have to be careful about how we ask. In the second half of class, we'll look at interview methods that reduce these errors.`, [
    q('What is the main topic of the talk?', 'How memories can be changed', 'How to drive more safely', 'How films are recorded', 'How to improve one’s memory', '기억은 녹화가 아니라 다시 만들어지며 바뀔 수 있다는 내용.'),
    q('Why does the professor mention a video recording?', 'To describe a common but wrong idea about memory', 'To introduce a film for the class', 'To explain how the car accident was filmed', 'To suggest a way to study', '“But memory doesn\'t work like that.” → 흔한 오해를 말한 뒤 but으로 뒤집어요.'),
    q('What was different between the two groups in the experiment?', 'One word in the question', 'The film they watched', 'The speed of the cars', 'The number of witnesses', '“the word ‘smashed’ instead of ‘hit’” → 단어 하나만 달랐어요.'),
    q('What will the class do next?', 'Study better ways to question people', 'Visit a court', 'Watch the accident film again', 'Interview Elizabeth Loftus', '“we\'ll look at interview methods that reduce these errors”'),
  ], '기억은 떠올릴 때마다 다시 만들어진다. 로프터스 실험에서는 질문의 단어 하나가 기억을 바꿨다. 그래서 질문 방식이 중요하다.', 'rebuild=다시 만들다; slip in=슬쩍 끼어들다; classic=고전적인; smash=세게 부딪치다; court=법정; witness=목격자; leading question=유도 질문'),
  L('lt08', 2, '강연: 인상파 그림 (미술사)', 'Listen to a talk in an art history class.', `
P: I'd like to turn your attention to a small invention that changed painting: the metal paint tube. Before 1841, artists had to mix their own paints in a studio, and they kept them in little bags made from animal bladder, which often burst. Working outdoors was a real headache.
P: Then an American painter, John Rand, came up with a tube that could be closed with a cap. Suddenly, paint could be carried anywhere and kept for a long time.
P: Who took advantage of this? The Impressionists. Painters like Monet and Renoir took their tubes to riversides and fields, and they tried to capture light before it changed. That's why their brushstrokes look so quick. They were quick! Renoir is said to have remarked that without paint in tubes, there would have been no Impressionism.
P: Now, I don't want to exaggerate. New chemical colors and the railway, which took painters to the countryside, were important as well. My point is that art doesn't develop only because of ideas. Tools matter, too.`, [
    q('What is the talk mainly about?', 'How a new tool influenced painters', 'The childhood of Claude Monet', 'Why artists stopped working outdoors', 'How to mix paint in a studio', '금속 물감 튜브가 그림에 준 영향이에요.'),
    q('What was a problem with paint before 1841?', 'It was difficult to carry around.', 'It came in only a few colors.', 'It was too expensive for artists.', 'It dried too slowly.', '주머니가 자주 터져(burst) 밖에서 그리기가 골칫거리였어요.'),
    q('Why do Impressionist brushstrokes look quick, according to the professor?', 'The artists worked fast to capture changing light.', 'The artists had very little paint to work with.', 'The tubes were hard to close.', 'The artists were afraid of rain.', '“they tried to capture light before it changed”'),
    q('Why does the professor mention the railway?', 'To point out that there were other factors', 'To explain how paint tubes were delivered', 'To describe a famous painting', 'To show that Rand traveled often', '“I don\'t want to exaggerate ... were important as well” → 다른 요인도 있었다.'),
  ], '1841년 물감 튜브 덕분에 화가들이 야외에서 그릴 수 있었고, 인상파가 탄생하는 데 도움이 됐다. 도구도 예술을 바꾼다.', 'burst=터지다; headache=골칫거리; come up with=~을 생각해 내다; take advantage of=~을 활용하다; capture=담아내다; brushstroke=붓 자국; exaggerate=과장하다'),
  L('lt09', 2, '강연: 심해의 생명 (해양학)', 'Listen to a talk in an oceanography class.', `
P: Until the 1970s, most scientists assumed that almost nothing could live on the deep ocean floor. It's completely dark, the pressure is enormous, and without sunlight, there are no plants. So where would the energy come from?
P: Then, in 1977, researchers in a small submarine near the Galápagos Islands found something amazing: openings in the sea floor where extremely hot water was pouring out. And around these openings, called hydrothermal vents, there were giant tube worms, clams, and crabs. It was a whole community.
P: The key turned out to be bacteria. They get energy from chemicals in the hot water rather than from light. Some animals eat the bacteria. The tube worms go even further. They have no mouth at all. The bacteria live inside their bodies and feed them.
P: This discovery changed how we think about life. If living things can exist here without the sun, then perhaps they could exist elsewhere, say, under the ice of one of Jupiter's moons. That's an exciting idea, and we'll come back to it at the end of the course.`, [
    q('What is the main topic of the talk?', 'Life that does not depend on sunlight', 'How submarines are built', 'The climate of the Galápagos Islands', 'Plants of the deep ocean', '햇빛 없이 사는 심해 생물 이야기예요.'),
    q('What did scientists believe before the 1970s?', 'The deep sea floor had almost no life.', 'Hot water came from the surface.', 'Bacteria could not live in water.', 'Tube worms lived near the coast.', '“assumed that almost nothing could live on the deep ocean floor”'),
    q('What is unusual about the tube worms?', 'They are fed by bacteria inside them.', 'They hunt crabs and clams.', 'They swim up to the light to eat.', 'They have extremely large mouths.', '“They have no mouth at all. The bacteria live inside their bodies and feed them.”'),
    q('Why does the professor mention one of Jupiter’s moons?', 'To suggest another place where life might exist', 'To explain where hot water comes from', 'To compare the size of the moon with Earth', 'To describe a recent space trip', '햇빛 없이도 산다면 다른 곳에도 생명이 있을지 모른다는 뜻.'),
  ], '1977년 심해 열수구 주변에서 햇빛 대신 화학 물질로 에너지를 얻는 세균과 그에 기대 사는 동물들이 발견됐다.', 'assume=가정하다; pressure=압력; enormous=엄청난; pour out=쏟아져 나오다; turn out=~로 밝혀지다; rather than=~보다는; elsewhere=다른 곳에'),
  L('lt10', 2, '강연: 표준 시간 (사회사)', 'Listen to a talk in a history class.', `
P: What time is it? Today, that's an easy question. In the early 1800s, though, it wasn't. Every town set its own clock by the sun. When it was noon in one city, it might be ten past twelve in the next one.
P: Nobody really minded, as long as people traveled by horse. Then came the railroads. Imagine a timetable in which each station has a different time! Passengers missed their trains, and, more seriously, trains sharing one track could run into each other.
P: So the railroads took matters into their own hands. In 1883, companies in the United States and Canada divided the continent into time zones. Notice that this wasn't a law. Governments accepted the system only later. In the United States, that didn't happen until 1918.
P: Some people were quite unhappy at first. They felt that the companies were stealing their "real" time. It's a good reminder that something we take for granted, like the time on your phone, is actually a social agreement.`, [
    q('What is the talk mainly about?', 'Why time became the same across regions', 'How to read a train timetable', 'Who invented the first clock', 'Why people stopped traveling by horse', '도시마다 달랐던 시간이 표준 시간대로 통일된 이유예요.'),
    q('How did towns decide the time in the early 1800s?', 'By looking at the position of the sun', 'By following the railroad companies', 'By asking the government', 'By copying the largest city', '“Every town set its own clock by the sun.”'),
    q('According to the professor, what was the most serious problem for railroads?', 'Trains could crash into each other.', 'Tickets became more expensive.', 'Stations were too far apart.', 'Horses were faster than trains.', '“more seriously, trains sharing one track could run into each other”. run into = 충돌하다(crash into).'),
    q('What does the professor emphasize about the change in 1883?', 'It was not made by governments.', 'It was welcomed by everyone.', 'It lasted for only one year.', 'It began in small towns.', '“Notice that this wasn\'t a law.” Notice that ~은 강조 신호예요.'),
  ], '1800년대에는 도시마다 시간이 달랐다. 철도 회사들이 1883년 시간대를 만들었고 정부는 나중에 받아들였다.', 'as long as=~하는 한; timetable=시간표; run into=~와 충돌하다; take matters into one\'s own hands=직접 나서다; time zone=시간대; take for granted=당연하게 여기다'),
]

export const TALK_ALL: TalkItem[] = [...CONVERSATIONS, ...ANNOUNCEMENTS, ...TALKS]
