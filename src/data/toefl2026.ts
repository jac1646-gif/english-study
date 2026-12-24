/**
 * 2026년 개정 토플 대비 추가 콘텐츠 (모두 직접 작성).
 *  - 응답 고르기: "모른다 / 확인해 보겠다 / 아직 미정" 같은 돌려 말하는 정답
 *  - 문장 만들기: 간접 의문문·관계사절·수동태 어순
 *  - 상황별 따라 말하기: 한 장소를 안내하는 7문장 (점점 길어짐)
 *  - 인터뷰 주제, 이메일, 학술 토론, 시험 표현(연어·관용 표현)
 */
import { parseResponses, parseSentences } from './bankParse'
import type { CoreWord } from './coreWords'
import type { InterviewTopic } from './speaking'
import type { EmailPrompt } from './writing'

/* 질문|한국어|정답|오답1|오답2|오답3|해설 */
export const RESPONSES_1_C = parseResponses(`
Who's going to lead the campus tour tomorrow?|내일 캠퍼스 투어는 누가 이끌어요?|It hasn't been decided yet.|It starts at the main gate.|The tour was wonderful.|Yes, I'm going tomorrow.|Who 질문에 “아직 안 정해졌어요”라고 돌려 답하는 정답이에요. 새 토플에서 아주 자주 나와요.
What time does the bookstore close on Sundays?|서점은 일요일에 몇 시에 닫아요?|Let me check their website.|It's near the cafeteria.|I bought three books.|Every Sunday, I think.|모르면 “확인해 볼게요”가 자연스러운 답이에요.
Do you know where Professor Hill's office is?|힐 교수님 연구실이 어딘지 알아요?|You should ask at the front desk.|He teaches biology.|My office is quite small.|At ten in the morning.|직접 답하는 대신 알 만한 곳을 알려 주는 “제3자에게 물어봐” 유형이에요.
Are you coming to the picnic on Saturday?|토요일 소풍에 올 거야?|It depends on the weather.|The park was crowded.|I made some sandwiches yesterday.|It's in the basket.|It depends on ~ = ~에 달려 있어. Yes/No 없이도 정답이 돼요.
Why was the lecture canceled?|강의가 왜 취소됐어요?|I have no idea.|It's in room 210.|The lecture lasts an hour.|Yes, it was canceled.|Why에 “전혀 모르겠어요”도 훌륭한 정답이에요.
Can I borrow your umbrella?|우산 좀 빌려도 돼?|I didn't bring one today.|It's raining hard.|I borrowed a book.|The umbrella is blue.|거절을 직접 말하지 않고 빌려줄 수 없는 사정을 말했어요.
Did you hear who won the contest?|대회 누가 이겼는지 들었어?|They're announcing it tonight.|I can hear you well.|The contest has three rounds.|I want to win.|오늘 밤 발표한다 = 아직 모른다. 간접적인 답이에요.
Where should we put these chairs?|이 의자들 어디에 둘까요?|Anywhere is fine.|They're very comfortable.|About twenty chairs.|I sat over there.|“아무 데나 괜찮아요”도 장소를 묻는 질문의 답이에요.
Have you finished the reading for tomorrow?|내일 읽을거리 다 읽었어?|I completely forgot about it.|I finished lunch already.|The reading room is upstairs.|It was a red book.|finish, reading이 다시 나온 보기는 함정이에요.
The printer isn't working again.|프린터가 또 안 돼요.|Have you tried turning it off and on?|I printed it in color.|I work on weekends.|It's a new building.|평서문에는 해결책을 되묻는 답이 자주 나와요.
Would you like to go first, or should I?|네가 먼저 할래, 아니면 내가 할까?|Go ahead. I'm still getting ready.|Yes, I would.|It was my first time.|At the end of the hall.|A or B 질문에 Yes/No로 답하면 오답이에요.
How do I get to the art museum from here?|여기서 미술관에 어떻게 가요?|Sorry, I'm not from around here.|The museum has modern art.|It closes at six.|By an artist from Spain.|길을 모른다는 뜻을 돌려 말한 답이에요.
You left your jacket in the classroom.|너 교실에 재킷 두고 갔더라.|Oh, thanks for telling me.|I'll take the right one.|It's cold outside.|The classroom is on the left.|left(두고 갔다)와 left(왼쪽)를 섞은 함정이 있어요.
When is the next team meeting?|다음 팀 회의가 언제예요?|Didn't you get the email?|In the meeting room.|It was a good team.|About the budget.|질문에 질문으로 답하기: “메일 못 받았어요?” = 메일에 적혀 있다.
Isn't this seat taken?|이 자리 주인 있지 않아요?|No, you can sit here.|I'll take the bus.|The seats are blue.|He took it yesterday.|부정 의문문은 긍정 의문문과 똑같이 생각해요. 자리가 비었으면 No.
This coffee is really strong.|이 커피 진짜 진하다.|Do you want some milk in it?|He goes to the gym.|I drank it this morning.|The cup is on the table.|strong의 다른 뜻(힘센)을 이용한 함정에 주의!
`)

export const RESPONSES_2_C = parseResponses(`
Which company was chosen to redesign the website?|웹사이트를 새로 만들 회사로 어디가 뽑혔어요?|The project has been put on hold.|It's a well-designed website.|I chose the blue one.|They have two offices.|회사가 안 뽑혔다는 걸 “프로젝트가 보류됐다”로 돌려 말했어요.
Should we invite the whole department or just our team?|학과 전체를 부를까요, 우리 팀만 부를까요?|Let's see how big the room is first.|Yes, we should.|The department is on the third floor.|They invited me last week.|둘 중 하나를 고르지 않고 결정을 미루는 답이에요.
Would you mind looking over my cover letter?|제 자기소개서 좀 봐 주실래요?|I'm tied up until four, but I can do it after that.|Yes, please cover it.|I looked everywhere for it.|The letter arrived yesterday.|be tied up = 바쁘다. 조건을 달아 수락한 답이에요.
Weren't you supposed to be in Chicago this week?|너 이번 주에 시카고에 있어야 하는 거 아니야?|My flight was canceled.|I suppose it's cold there.|Chicago is a big city.|It took two hours.|“응, 그런데”를 생략하고 못 간 이유만 말했어요.
The first speaker was excellent, wasn't she?|첫 연사 정말 훌륭했죠?|I only got here a minute ago.|Yes, I speak English.|She'll be the first.|The speakers are too loud.|못 봐서 판단할 수 없다는 뜻이에요. speaker(연사/스피커) 함정도 있어요.
How many people are we expecting tonight?|오늘 밤 몇 명이나 올까요?|Ask Priya. She has the list.|I expected it to be longer.|Around seven o'clock.|The people were friendly.|답을 아는 사람을 알려 주는 유형. around seven은 시간이라 함정이에요.
Can you give me a ride to the airport on Friday?|금요일에 공항까지 태워 줄 수 있어?|My car's in the shop until next week.|I rode a bike on Friday.|The airport has two terminals.|It's a direct flight.|in the shop = 수리 중. 태워 줄 수 없는 이유를 말했어요.
I thought the assignment was due next Monday.|과제 마감이 다음 주 월요일인 줄 알았어.|The professor moved it up.|I'll do it tomorrow evening.|It was a difficult assignment.|Monday is a holiday.|move up = 앞당기다. 마감이 바뀐 사정을 알려 줘요.
Do you have the notes from Tuesday's lecture?|화요일 강의 필기 있어?|I missed that class, too.|Yes, on Tuesday.|He noticed the difference.|The lecture hall is full.|“나도 못 갔어” = 필기가 없다. notes와 noticed 소리 함정 주의.
Who should I talk to about changing my dorm room?|기숙사 방 바꾸는 건 누구한테 말해야 해요?|That information is on the housing website.|My room is on the top floor.|I changed my clothes.|We talked for an hour.|사람 이름 대신 정보가 있는 곳을 알려 준 답이에요.
It looks like the elevator is out of order.|엘리베이터가 고장 난 것 같네요.|Then I guess we're taking the stairs.|I'd like to order now.|It's on the tenth floor.|They look alike.|상황을 듣고 다음 행동을 말한 답. order(주문)는 함정이에요.
Have you decided which courses to take next semester?|다음 학기에 뭐 들을지 정했어?|I'm still weighing my options.|The semester ends in June.|Of course, take one.|It weighs ten pounds.|weigh one's options = 선택지를 저울질하다. course/of course 함정 주의.
Why don't we meet a little earlier tomorrow?|내일 좀 더 일찍 만나는 게 어때요?|Fine with me. Say, nine thirty?|Because we were late.|I met her yesterday.|It was a little early.|Why don't we ~?는 이유가 아니라 제안이에요. Because로 답하면 오답.
Did the professor say anything about the final exam?|교수님이 기말시험에 대해 뭐라고 하셨어?|Only that it won't be multiple choice.|I finally finished it.|He's a famous professor.|I'd say no.|Only that ~ = ~라는 말씀만 하셨어. final/finally 함정이 있어요.
Is there any chance I could get an extension?|기한을 좀 연장받을 수 있을까요?|That's up to Dr. Morris.|My extension is 204.|I took a chance.|Yes, it's quite long.|be up to ~ = ~에게 달려 있다. extension은 내선 번호라는 뜻도 있어서 함정이 돼요.
I can't believe the tickets sold out so fast.|표가 이렇게 빨리 매진되다니.|I heard they might add another show.|The seller was kind.|I ran as fast as I could.|Yes, two tickets, please.|아쉬워하는 말에 새 정보를 주는 자연스러운 반응이에요.
`)

/* 상대의 말|대답|한국어|헷갈리는 단어 */
export const SENTENCES_1_C = parseSentences(`
I need to talk to Mr. Kim.|Do you know when he will be back?|그가 언제 돌아올지 아세요?|does
The museum looks closed.|Can you tell me what time it opens?|몇 시에 여는지 말해 줄 수 있어요?|does
I love this song.|Do you know who wrote it?|누가 이 곡을 썼는지 알아?|did
Our train leaves soon.|Could you tell me where the station is?|역이 어디인지 알려 주시겠어요?|does
Kate didn't come to class.|I wonder why she was absent.|그 애가 왜 결석했는지 궁금해.|did
How was the restaurant?|The food we ordered was too salty.|우리가 주문한 음식이 너무 짰어.|it
Whose bag is this?|It belongs to the girl who sits behind me.|내 뒤에 앉는 여자애 거야.|she
Did you like the book?|It was the best book I have ever read.|지금까지 읽은 책 중 최고였어.|never
What happened to the old library?|It was turned into a student center.|학생회관으로 바뀌었어.|turning
Is the homework difficult?|The questions I skipped were really confusing.|내가 건너뛴 문제들은 정말 헷갈렸어.|they
Why are you so tired?|The people next door had a loud party.|옆집 사람들이 시끄러운 파티를 했어.|who
Did you find your keys?|They were in the jacket I wore yesterday.|어제 입었던 재킷 안에 있었어.|it
What did Sam ask you?|He asked me if I could help him move.|이사를 도와줄 수 있는지 물었어.|do
Are you ready for the test?|I still need to review the last two chapters.|아직 마지막 두 장을 복습해야 해.|reviewing
Should I bring anything to the party?|You don't have to bring anything but yourself.|몸만 오면 돼.|nothing
How do you like your new job?|I enjoy working with people who are creative.|창의적인 사람들과 일하는 게 즐거워.|work
`)

export const SENTENCES_2_C = parseSentences(`
I heard the workshop was moved.|Do you know whether the new location has been announced?|새 장소가 발표됐는지 알아?|does
I have to register for the seminar.|Could you tell me how I can sign up online?|온라인으로 어떻게 신청하는지 알려 주시겠어요?|do
The guest speaker canceled at the last minute.|Did they explain why he was unable to come?|그가 왜 못 왔는지 설명해 줬어?|does
Our presentation is next week.|We need to decide who will talk about the results.|누가 결과를 발표할지 정해야 해.|does
How did you like the documentary?|The scenes that were filmed underwater were breathtaking.|물속에서 찍은 장면들이 숨 막히게 멋졌어.|they
Did you get the internship?|I was told that they would contact me by Friday.|금요일까지 연락해 준다고 들었어.|telling
What did the advisor recommend?|She suggested that I take statistics before economics.|경제학보다 통계를 먼저 들으라고 제안하셨어.|taking
Is the gym open during the break?|The staff have not decided when it will reopen.|직원들이 언제 다시 열지 아직 못 정했어.|does
Why did you change your topic?|The one I chose first was far too broad.|처음 고른 주제는 너무 넓었어.|it
What is the new building for?|It will be used by students who study engineering.|공학을 공부하는 학생들이 쓰게 될 거야.|using
Have you talked to the landlord?|He wants to know how long we are planning to stay.|우리가 얼마나 오래 머물 계획인지 알고 싶어 해.|do
Was the lecture useful?|It made me realize how little I knew about the subject.|그 주제에 대해 내가 얼마나 몰랐는지 깨닫게 됐어.|realizing
Did the package arrive?|It should have been delivered two days ago.|이틀 전에 배달됐어야 했는데.|delivering
How was the field trip?|Not only did we see the ruins but we also met an archaeologist.|유적을 봤을 뿐만 아니라 고고학자도 만났어.|were
Do you need my help with the report?|All I have left to do is check the references.|남은 일은 참고 문헌 확인뿐이야.|checked
Why is the road closed?|The bridge that connects the two towns is being repaired.|두 마을을 잇는 다리가 수리되고 있어.|repairing
`)

/* ───────── 상황별 따라 말하기 (장소 하나 = 7문장, 갈수록 길어짐) ───────── */

export interface RepeatScenario {
  title: string
  emoji: string
  intro: string
  lines: { en: string; ko: string }[]
}

const S = (title: string, emoji: string, intro: string, body: string): RepeatScenario => ({
  title,
  emoji,
  intro,
  lines: body
    .trim()
    .split('\n')
    .map((l) => {
      const [en, ko] = l.split('|')
      return { en: en.trim(), ko: ko.trim() }
    }),
})

export const REPEAT_SCENARIOS: RepeatScenario[] = [
  S('도서관 안내', '📚', '대학 도서관에서 신입생에게 시설을 안내하는 연습이에요.', `
Welcome to the main library.|중앙 도서관에 오신 것을 환영합니다.
The front desk is on your right.|안내 데스크는 오른쪽에 있습니다.
You can borrow up to ten books at a time.|한 번에 열 권까지 빌릴 수 있습니다.
Printers and scanners are located near the elevator.|프린터와 스캐너는 엘리베이터 근처에 있습니다.
Please keep your voice low in the reading area.|열람 구역에서는 목소리를 낮춰 주세요.
If you need a study room, you can reserve one on our website.|스터디룸이 필요하면 웹사이트에서 예약할 수 있습니다.
Books that are returned late will result in a small fine for each day.|늦게 반납한 책에는 하루마다 소액의 연체료가 붙습니다.`),
  S('체육관 안내', '🏋️', '학교 체육관에서 새 회원에게 이용법을 알려 주는 연습이에요.', `
Let me show you around the gym.|체육관을 안내해 드릴게요.
The locker rooms are downstairs.|탈의실은 아래층에 있습니다.
Fresh towels are available at the counter.|깨끗한 수건은 카운터에 있습니다.
Please wipe down the machines after you use them.|기구를 쓴 뒤에는 닦아 주세요.
Our trainers can help you create an exercise plan.|트레이너가 운동 계획 짜는 것을 도와 드립니다.
Group classes are free, but you need to sign up a day in advance.|단체 수업은 무료지만 하루 전에 신청해야 합니다.
If you feel dizzy while exercising, stop immediately and tell a staff member.|운동하다가 어지러우면 바로 멈추고 직원에게 말하세요.`),
  S('미술관 안내', '🖼️', '미술관에서 관람객을 맞이하는 연습이에요.', `
Tickets are sold at this window.|표는 이 창구에서 팝니다.
Please leave large bags in the lockers.|큰 가방은 사물함에 두세요.
The modern art gallery is on the second floor.|현대 미술 전시실은 2층에 있습니다.
You may take pictures, but please do not use a flash.|사진은 찍어도 되지만 플래시는 쓰지 마세요.
Audio guides are available in six different languages.|오디오 가이드는 여섯 개 언어로 있습니다.
A guided tour of the sculpture garden starts here every hour.|조각 정원 안내 투어가 매시간 여기서 시작합니다.
Visitors who want to see the special exhibition will need a separate ticket.|특별전을 보려는 관람객은 별도의 표가 필요합니다.`),
  S('동물원 안내', '🦒', '동물원에서 방문객에게 안내 방송을 하는 연습이에요.', `
The lions are sleeping right now.|사자들은 지금 자고 있어요.
Please do not feed the animals.|동물에게 먹이를 주지 마세요.
The penguin show begins at two thirty.|펭귄 쇼는 2시 30분에 시작합니다.
You can find a map of the zoo at every gate.|모든 문에서 동물원 지도를 받을 수 있습니다.
Children under five must hold an adult's hand near the water.|다섯 살 미만 어린이는 물가에서 어른 손을 잡아야 합니다.
The bird house will be closed this week because it is being repaired.|새장은 수리 중이라 이번 주에 문을 닫습니다.
If you would like to learn more, our guides give a short talk after each show.|더 알고 싶으시면 쇼가 끝날 때마다 가이드가 짧은 설명을 해 드립니다.`),
  S('국립공원 안내', '🏞️', '공원 관리인이 등산객에게 주의 사항을 알려 주는 연습이에요.', `
Stay on the marked trail.|표시된 길로만 다니세요.
Carry plenty of water with you.|물을 넉넉히 가지고 다니세요.
The lake trail takes about two hours.|호수 길은 두 시간쯤 걸립니다.
Fires are only allowed in the camping area.|불은 캠핑 구역에서만 피울 수 있습니다.
Take your trash with you when you leave the park.|공원을 떠날 때 쓰레기는 가져가세요.
The best view of the valley is from the tower at the top of the hill.|계곡 전망은 언덕 꼭대기 전망대에서 가장 좋습니다.
If you see a bear, stay calm, back away slowly, and contact a park ranger.|곰을 보면 침착하게 천천히 물러나서 공원 관리인에게 연락하세요.`),
  S('컴퓨터실 안내', '💻', '학교 컴퓨터실에서 이용 규칙을 설명하는 연습이에요.', `
Log in with your student number.|학번으로 로그인하세요.
Food is not allowed in this room.|이 방에서는 음식을 먹을 수 없습니다.
Remember to save your work before you leave.|나가기 전에 작업한 것을 저장하세요.
Color printing costs twenty cents per page.|컬러 인쇄는 한 장에 20센트입니다.
Headphones can be borrowed from the help desk.|헤드폰은 상담 창구에서 빌릴 수 있습니다.
If the computer freezes, please do not turn it off by yourself.|컴퓨터가 멈추면 직접 끄지 마세요.
The lab is open around the clock during the final week of the semester.|컴퓨터실은 학기 마지막 주에 24시간 엽니다.`),
  S('호텔 프런트', '🏨', '호텔 안내 데스크에서 손님을 맞이하는 연습이에요.', `
May I see your passport, please?|여권을 보여 주시겠어요?
Your room is on the seventh floor.|방은 7층입니다.
Breakfast is served from six thirty to ten.|아침 식사는 6시 30분부터 10시까지입니다.
The password for the internet is on this card.|인터넷 비밀번호는 이 카드에 있습니다.
We can store your luggage after you check out.|체크아웃한 뒤에 짐을 맡아 드릴 수 있습니다.
A free shuttle to the airport leaves every hour from the front door.|공항 가는 무료 셔틀이 매시간 정문에서 출발합니다.
Please let us know by nine tonight if you would like a wake-up call.|모닝콜을 원하시면 오늘 밤 9시까지 알려 주세요.`),
  S('실험실 안내', '🧪', '과학 실험실에서 안전 수칙을 전달하는 연습이에요.', `
Wear your gloves at all times.|항상 장갑을 끼세요.
The sink is behind the door.|싱크대는 문 뒤에 있습니다.
Wash your hands before leaving the lab.|실험실을 나가기 전에 손을 씻으세요.
Label every bottle with the date and your name.|모든 병에 날짜와 이름을 적으세요.
The fire extinguisher is on the wall next to the exit.|소화기는 출구 옆 벽에 있습니다.
Never pour chemicals back into the bottle that they came from.|화학 약품을 원래 병에 다시 붓지 마세요.
In case of an emergency, press the red button and leave the building quickly.|비상시에는 빨간 버튼을 누르고 빨리 건물을 나가세요.`),
  S('학생 식당 안내', '🍽️', '학생 식당에서 새 직원이 안내하는 연습이에요.', `
The salad bar is over there.|샐러드 바는 저쪽에 있어요.
Today's soup is chicken and rice.|오늘의 수프는 치킨과 밥입니다.
Trays go on the shelf by the exit.|쟁반은 출구 옆 선반에 놓으세요.
Students can pay with cash or a meal card.|학생은 현금이나 식권 카드로 낼 수 있습니다.
Please tell us if you are allergic to any food.|음식 알레르기가 있으면 말해 주세요.
Vegetarian dishes are marked with a green sticker on the menu.|채식 메뉴에는 초록색 스티커가 붙어 있습니다.
Because lunchtime is so busy, we ask everyone to share tables with others.|점심시간은 아주 붐벼서 모두 테이블을 함께 써 주시길 부탁드립니다.`),
  S('은행 창구', '🏦', '학교 근처 은행에서 손님을 안내하는 연습이에요.', `
Please take a number and have a seat.|번호표를 뽑고 앉아 계세요.
The cash machine is outside.|현금 인출기는 밖에 있습니다.
You need two forms of identification.|신분증 두 가지가 필요합니다.
It takes about ten minutes to open an account.|계좌를 만드는 데 10분쯤 걸립니다.
Your new card will arrive in the mail next week.|새 카드는 다음 주에 우편으로 도착합니다.
Never share your password with anyone, even with our employees.|비밀번호는 누구에게도, 저희 직원에게도 알려 주지 마세요.
Students who open an account this month will not be charged a monthly fee.|이번 달에 계좌를 여는 학생에게는 월 수수료를 받지 않습니다.`),
  S('기숙사 투어', '🛏️', '기숙사에서 입주 학생에게 시설을 소개하는 연습이에요.', `
This is the main lounge.|여기는 중앙 휴게실입니다.
The laundry room is in the basement.|세탁실은 지하에 있습니다.
Quiet hours start at eleven every night.|조용히 해야 하는 시간은 매일 밤 11시부터입니다.
Write your name on any food you put in the refrigerator.|냉장고에 넣는 음식에는 이름을 적으세요.
Guests must sign in at the desk before going upstairs.|손님은 위층에 올라가기 전에 데스크에서 이름을 적어야 합니다.
If you lose your key, go to the housing office for a new one.|열쇠를 잃어버리면 기숙사 사무실에 가서 새로 받으세요.
Bicycles should be kept in the storage room instead of in the hallway.|자전거는 복도가 아니라 보관실에 두어야 합니다.`),
  S('식물원 안내', '🌷', '식물원에서 단체 관람객을 안내하는 연습이에요.', `
The rose garden is straight ahead.|장미 정원은 똑바로 앞에 있습니다.
Please do not pick the flowers.|꽃을 꺾지 마세요.
This tree is more than two hundred years old.|이 나무는 200년이 넘었습니다.
The greenhouse is kept warm throughout the year.|온실은 일 년 내내 따뜻하게 유지됩니다.
Most of these plants come from the forests of South America.|이 식물들은 대부분 남아메리카 숲에서 왔습니다.
Volunteers water the vegetable garden early in the morning.|자원봉사자들이 아침 일찍 채소밭에 물을 줍니다.
If you are interested in gardening, we offer weekend classes for beginners.|정원 가꾸기에 관심이 있으시면 초보자를 위한 주말 수업이 있습니다.`),
]

/* ───────── 인터뷰 (빈도·습관 → 묘사 → 경험/가정 → 사회적 의견) ───────── */

export const INTERVIEW_TOPICS_1_C: InterviewTopic[] = [
  { title: 'Transportation', ko: '교통수단', questions: [
    'How do you usually get to school or work? How long does it take?',
    'Can you describe one thing you like or dislike about public transportation in your area?',
    'Tell me about a time when you had trouble getting somewhere. What happened?',
    'Some people believe that public transportation should be free for everyone. Do you agree or disagree? Why?' ] },
  { title: 'Music', ko: '음악', questions: [
    'How often do you listen to music, and when do you usually listen to it?',
    'Can you describe a song or a singer you like? What do you like about it?',
    'If you could learn to play any instrument, which one would you choose? Why?',
    'Some people think that every student should take music classes at school. What is your opinion?' ] },
  { title: 'Weekends', ko: '주말', questions: [
    'What do you usually do on weekends?',
    'Do you prefer to plan your weekend or just see what happens? Why?',
    'Tell me about a weekend that you enjoyed very much.',
    'Some companies are trying a four-day workweek. Do you think this is a good idea? Why or why not?' ] },
  { title: 'Books and Reading', ko: '책과 독서', questions: [
    'What kinds of things do you like to read?',
    'Can you describe a book or a story that you remember well?',
    'Do you prefer paper books or digital books? Why?',
    'Some people say that libraries are no longer necessary because everything is online. Do you agree? Why?' ] },
  { title: 'Exercise', ko: '운동', questions: [
    'How often do you exercise in a normal week?',
    'What sport or activity do you find most enjoyable, and what do you like about it?',
    'If you had more free time, what kind of exercise would you like to try?',
    'Do you think children should play sports at school every day? Why or why not?' ] },
  { title: 'Phones and Social Media', ko: '휴대폰과 SNS', questions: [
    'How much time do you spend on social media in a day?',
    'What kind of posts do you like to look at? Why?',
    'Tell me about something useful you learned from the internet recently.',
    'Some people believe that children should not use social media before the age of sixteen. What do you think?' ] },
]

export const INTERVIEW_TOPICS_2_C: InterviewTopic[] = [
  { title: 'Volunteering', ko: '봉사 활동', questions: [
    'Have you ever done any volunteer work, or would you like to? Tell me about it.',
    'What kind of volunteer work do you think is most needed in your community?',
    'If you could start an organization to help people, what would it do?',
    'Some high schools require students to volunteer before they graduate. Do you support this policy? Why or why not?' ] },
  { title: 'Artificial Intelligence', ko: '인공지능', questions: [
    'Do you use any AI tools in your daily life? What do you use them for?',
    'Can you describe a task that you would never want AI to do for you? Why?',
    'Looking ahead, how do you think AI will change the way people learn languages?',
    'Some people worry that AI will take away jobs from young workers. Do you share this concern? Explain.' ] },
  { title: 'Time Management', ko: '시간 관리', questions: [
    'How do you organize your schedule when you are busy?',
    'Tell me about a time when you missed a deadline or almost missed one. What did you learn?',
    'If you could remove one activity from your daily routine, what would it be and why?',
    'Some experts say that multitasking makes people less productive. Do you agree with this view?' ] },
  { title: 'Food and Culture', ko: '음식과 문화', questions: [
    'How would you describe the food culture in your country?',
    'Is there a dish from another country that you have come to enjoy? Tell me about it.',
    'What do you think people can learn about a culture from its food?',
    'Some people argue that international fast-food chains are harming local food traditions. What is your opinion?' ] },
  { title: 'Teamwork', ko: '팀워크', questions: [
    'Do you prefer working alone or in a group? Why?',
    'Tell me about a group project that did not go as planned. What was the problem?',
    'What qualities do you think make someone a good team leader?',
    'In many courses, all group members receive the same grade. Do you think this is fair? Why or why not?' ] },
  { title: 'Saving Money', ko: '돈 관리', questions: [
    'Are you someone who likes to save money or spend it? Explain.',
    'Can you describe something you saved money for? Was it worth it?',
    'If you suddenly received a large amount of money, what would you do with it first?',
    'Should personal finance be a required subject in high school? Give reasons for your opinion.' ] },
]

/* ───────── 이메일 ───────── */

export const EMAIL_PROMPTS_1_C: EmailPrompt[] = [
  { title: '친구에게 여행 제안', situation: 'You want to take a short trip with your friend during the vacation. Write an email to your friend.', points: ['여행을 제안하는 이유', '가고 싶은 곳과 하고 싶은 일', '가능한 날짜 묻기'] },
  { title: '온라인 강의 접속 문제', situation: 'You cannot open the videos for your online class. Write an email to the technical support team.', points: ['어떤 문제가 있는지', '이미 해 본 방법', '언제까지 해결되어야 하는지'] },
  { title: '이웃에게 감사 인사', situation: 'Your neighbor took care of your cat while you were away. Write an email to thank your neighbor.', points: ['고마운 점', '여행이 어땠는지', '보답하고 싶은 방법'] },
  { title: '수업에 두고 온 물건', situation: 'You left your glasses in a classroom yesterday. Write an email to the building office.', points: ['무엇을 어디에 두고 왔는지', '물건의 생김새', '찾으면 어떻게 연락할지'] },
  { title: '친구 초대 거절', situation: 'A friend invited you to a concert, but you cannot go. Write an email to your friend.', points: ['초대해 줘서 고맙다는 말', '갈 수 없는 이유', '다른 만남 제안'] },
  { title: '스터디 모임 만들기', situation: 'You want to start an English study group. Write an email to your classmates.', points: ['모임의 목적', '어떻게 진행할지', '날짜·시간·장소 제안'] },
]

export const EMAIL_PROMPTS_2_C: EmailPrompt[] = [
  { title: '초청 강사에게 요청 (영어 지시문)', situation: 'You are a member of the student film club. The club would like to invite a local director, Ms. Alvarez, to speak at its next event.', points: ['Introduce the club and explain the purpose of the event.', 'Say why you think she would be a good speaker.', 'Suggest a date and ask what she would need.'] },
  { title: '잘못된 성적 문의 (영어 지시문)', situation: 'You received a lower grade than you expected in your history course. When you checked your records, you noticed that one assignment was marked as missing, although you turned it in on time.', points: ['Explain the problem with your grade.', 'Describe how you can show that you submitted the assignment.', 'Ask the professor what you should do next.'] },
  { title: '행사 자원봉사 문의 (영어 지시문)', situation: 'The city is looking for volunteers for its summer science festival. You are interested, but you have some questions.', points: ['Explain why you want to volunteer.', 'Describe a skill or experience that would be useful.', 'Ask at least two questions about the work.'] },
  { title: '숙소 문제 항의 (영어 지시문)', situation: 'You recently stayed at a small hotel for a conference. The room was not as described on the website, and you had trouble sleeping because of noise.', points: ['Describe how the room was different from the description.', 'Explain how the noise affected you.', 'Say what you would like the hotel to do.'] },
  { title: '조원 충원 부탁 (영어 지시문)', situation: 'One member of your research group has left the course, and the remaining members are worried about finishing the project on time.', points: ['Tell the professor what has happened.', 'Explain how it affects your project.', 'Propose a solution and ask for approval.'] },
  { title: '동네 공원 개선 제안 (영어 지시문)', situation: 'The park near your apartment is popular with students, but it is dark at night and has very few benches. You decide to write to the city parks department.', points: ['Explain why the park is important to you.', 'Describe the problems you have noticed.', 'Suggest specific improvements.'] },
]

/* ───────── 학술 토론 ───────── */

export interface Discussion {
  title: string
  course: string
  professor: string
  posts: { name: string; text: string }[]
  /** 생각이 안 날 때 볼 한국어 힌트 (찬성 근거 / 반대 근거) */
  hint: [string, string]
}

export const DISCUSSIONS: Discussion[] = [
  { title: '재택근무', course: 'business management', professor: 'This week, we are looking at how the workplace is changing. Many companies now let employees work from home, while others are asking them to return to the office. In your opinion, is working from home better for companies than working in an office? Why or why not?',
    posts: [{ name: 'Elena', text: 'I think working from home is better. Employees save time because they do not have to commute, so they have more energy for their jobs. Companies can also spend less on office space.' }, { name: 'Victor', text: 'I disagree. When people work in the same place, they share ideas more easily. New employees in particular learn a lot just by watching their coworkers.' }],
    hint: ['통근 시간 절약 / 집중 / 사무실 비용 절감', '소통·신입 교육 / 집에서는 집중이 흐트러짐 / 소속감'] },
  { title: '대학 출석 의무', course: 'education', professor: 'Some universities lower students\' grades if they miss too many classes. Others leave the decision to students, as long as they pass the exams. Should attendance be required at the university level? Explain your view.',
    posts: [{ name: 'Mei', text: 'Attendance should be required. Class discussions are a big part of learning, and they do not work well when half of the seats are empty.' }, { name: 'Jonas', text: 'University students are adults. Some have jobs or learn better by reading alone. If they can pass the exam, I do not see why attendance should matter.' }],
    hint: ['토론·질문 참여 / 규칙적인 습관 / 뒤처지는 학생 방지', '성인의 책임 / 아르바이트 / 녹화 강의로 대체 가능'] },
  { title: '관광과 도시', course: 'geography', professor: 'Tourism brings money and jobs to a city, but it can also raise the cost of housing and crowd public spaces. Some popular cities have begun limiting the number of visitors. Do you think cities should limit tourism? Why or why not?',
    posts: [{ name: 'Sofia', text: 'Yes, they should. In some neighborhoods, so many apartments are rented to tourists that local families cannot find a home. A city should first take care of the people who live there.' }, { name: 'Daniel', text: 'I do not think limits are the answer. Restaurants, museums, and taxi drivers depend on visitors. Instead, cities could encourage tourists to come in quieter seasons.' }],
    hint: ['집값·소음 / 문화재 보호 / 주민의 생활', '일자리·세금 수입 / 문화 교류 / 비수기로 분산'] },
  { title: '우주 탐사 예산', course: 'public policy', professor: 'Governments spend billions of dollars on space exploration. Supporters point to scientific discoveries and new technology. Critics say the money should be used to solve problems on Earth. Which side do you support, and why?',
    posts: [{ name: 'Amir', text: 'I support space exploration. Satellites give us weather forecasts and navigation, and none of that would exist without earlier space programs.' }, { name: 'Grace', text: 'I would rather see that money spent on hospitals and clean water. Millions of people need help now, and private companies are already interested in space.' }],
    hint: ['신기술·위성 / 학생에게 꿈 / 지구 이해', '빈곤·의료가 더 급함 / 민간 기업이 대신 / 비용 대비 효과'] },
  { title: '온라인 쇼핑과 동네 가게', course: 'economics', professor: 'Online shopping has grown quickly, and many small shops have closed. Some people think local governments should support small shops with money or lower taxes. Do you think this is a good use of public money?',
    posts: [{ name: 'Hugo', text: 'I think it is. Small shops make streets lively and safe. If they disappear, the center of a town becomes empty, and that costs the city more in the long run.' }, { name: 'Lina', text: 'In my view, shops should adapt instead of depending on support. Many small businesses have succeeded by selling online themselves.' }],
    hint: ['거리의 활기 / 지역 일자리 / 노인에게 필요', '경쟁력 약화 / 세금 낭비 / 스스로 온라인 판매'] },
  { title: '일회용 플라스틱 금지', course: 'environmental science', professor: 'Several countries have banned single-use plastic items such as straws and shopping bags. Some experts say bans are the fastest way to change behavior, but others prefer education and recycling. What do you think is the most effective approach?',
    posts: [{ name: 'Naomi', text: 'Bans work. When my town stopped giving out plastic bags, everyone started carrying their own within a month. Education alone would have taken years.' }, { name: 'Peter', text: 'A ban on a few items does not solve the real problem. We need better recycling systems so that all kinds of plastic can be used again.' }],
    hint: ['빠른 행동 변화 / 대체재 개발 / 바다 보호', '장애인 등 필요한 사람 / 재활용 기술 / 교육이 오래간다'] },
  { title: '시험 대신 과제', course: 'education', professor: 'Some teachers are replacing final exams with projects or presentations. They believe projects show real understanding better than tests. Others argue that exams are fairer and easier to grade. Which method do you think is better for evaluating students?',
    posts: [{ name: 'Clara', text: 'I prefer projects. For an exam, I memorize facts and forget them a week later. When I made a short film for history class, I remembered everything.' }, { name: 'Owen', text: 'Exams are fairer. With projects, it is hard to know who really did the work, and students with more free time have an advantage.' }],
    hint: ['깊은 이해 / 창의력·협동 / 실제 업무와 비슷', '공정함 / AI·대리 작성 문제 / 채점 기준이 분명'] },
  { title: '젊은 세대와 뉴스', course: 'media studies', professor: 'Many young people now get their news from social media instead of newspapers or television. Is this change mostly positive or mostly negative for society? Give reasons for your answer.',
    posts: [{ name: 'Rafael', text: 'It is mostly positive. Young people who never opened a newspaper now hear about world events every day, and they can discuss them with others.' }, { name: 'Ingrid', text: 'I see it as a negative change. False stories spread very quickly online, and most users share them without checking where they came from.' }],
    hint: ['빠르고 쉬운 접근 / 다양한 목소리 / 참여', '가짜 뉴스 / 비슷한 의견만 봄 / 깊이 부족'] },
  { title: '동물원의 역할', course: 'biology', professor: 'Zoos say that they educate the public and protect endangered animals. Critics respond that wild animals should not be kept in cages for any reason. Do you think zoos do more good than harm?',
    posts: [{ name: 'Tara', text: 'Zoos do more good. Some species exist today only because zoos raised them and returned them to nature.' }, { name: 'Felix', text: 'I am not convinced. Animals that travel long distances in nature suffer in small spaces, and people can learn about them from documentaries.' }],
    hint: ['멸종 위기종 보호 / 어린이 교육 / 연구', '동물의 스트레스 / 다큐로 대체 / 돈벌이'] },
  { title: '대학에서 전공 선택', course: 'sociology', professor: 'Some people advise students to choose a major that leads to a high-paying job. Others say students should follow their interests. Which advice would you give to a first-year student, and why?',
    posts: [{ name: 'Yusuf', text: 'I would tell students to think about jobs first. University is expensive, and it is stressful to graduate with debt and no clear career.' }, { name: 'Bianca', text: 'I would say follow your interests. People work harder at things they enjoy, so they are more likely to succeed in the end.' }],
    hint: ['학비·빚 / 안정 / 취미로도 관심 유지 가능', '동기·끈기 / 직업 시장은 변함 / 행복'] },
  { title: '도시의 자동차 없는 거리', course: 'urban planning', professor: 'Some cities have closed certain streets to cars so that people can walk, eat, and shop there. Shop owners sometimes worry about losing customers who drive. Should more cities create car-free streets? Why or why not?',
    posts: [{ name: 'Leo', text: 'Definitely. People who walk slowly past shops are more likely to stop and buy something than people who drive by.' }, { name: 'Hannah', text: 'It sounds nice, but older people and parents with small children may find it hard to reach those streets without a car.' }],
    hint: ['안전·공기 / 상점 매출 / 만남의 장소', '노약자 불편 / 배달·긴급차 / 다른 길 정체'] },
  { title: 'AI와 글쓰기', course: 'technology and society', professor: 'Next week, we will discuss artificial intelligence in the classroom. Some professors allow students to use AI tools when they write papers, while others forbid it completely. What rule do you think universities should have, and why?',
    posts: [{ name: 'Priya', text: 'Students should be allowed to use AI as long as they say how they used it. They will need these tools at work, so they should learn to use them responsibly.' }, { name: 'Marcus', text: 'I would not allow it. Writing teaches us to think. If a machine writes for us, we lose the most important part of the exercise.' }],
    hint: ['직장에서 필요 / 외국인 학생에게 도움 / 사용법 교육', '사고력 저하 / 공정성 / 표절'] },
]

/* ───────── 시험 표현: 연어·관용 표현 ───────── */

/** 표현|뜻|비슷한 말|예문|예문 해석 */
const phrases = (topic: string, s: string): (CoreWord & { example: string; exampleKo: string })[] =>
  s
    .trim()
    .split('\n')
    .map((l) => {
      const [word, meaning, syn, example, exampleKo] = l.split('|').map((x) => x.trim())
      return { word, pos: '표현', meaning, topic, synonyms: syn || undefined, example, exampleKo }
    })

/** 기초: 단어 완성에 자주 걸리는 연어 + 쉬운 캠퍼스·일상 표현 */
export const PHRASES_1 = [
  ...phrases('시험 표현: 짝꿍 단어(연어)', `
according to|~에 따르면|as stated by|According to the report, sea levels are rising.|보고서에 따르면 해수면이 오르고 있다.
adapt to|~에 적응하다|adjust to, get used to|Some birds adapt to city life very quickly.|어떤 새들은 도시 생활에 아주 빨리 적응한다.
contribute to|~에 기여하다|add to, help cause|Good sleep can contribute to better grades.|잘 자는 것은 더 좋은 성적에 기여할 수 있다.
lead to|~로 이어지다|result in, cause|Too much stress can lead to health problems.|지나친 스트레스는 건강 문제로 이어질 수 있다.
deal with|~을 다루다, 처리하다|handle, manage|The office can deal with your request today.|사무실에서 오늘 요청을 처리할 수 있어요.
consist of|~로 이루어져 있다|be made up of, include|Water molecules consist of hydrogen and oxygen.|물 분자는 수소와 산소로 이루어져 있다.
depend on|~에 달려 있다, 의존하다|rely on|Many small towns depend on tourism.|많은 소도시가 관광에 의존한다.
focus on|~에 집중하다|concentrate on|Please focus on the main idea first.|먼저 요지에 집중하세요.
protect from|~로부터 보호하다|defend against, shield from|A hat can protect you from the sun.|모자는 햇볕으로부터 너를 보호해 준다.
be based on|~에 기반하다|be built on, come from|Your answer should be based on the passage.|답은 지문에 기반해야 한다.
play a role in|~에서 역할을 하다|be involved in, affect|Insects play a role in keeping soil healthy.|곤충은 흙을 건강하게 유지하는 데 역할을 한다.
such as|~와 같은|like, for example|Citrus fruits such as lemons contain vitamin C.|레몬 같은 감귤류에는 비타민 C가 있다.
as well as|~뿐만 아니라|in addition to, along with|She speaks French as well as English.|그는 영어뿐만 아니라 프랑스어도 한다.
in order to|~하기 위해|so as to, to|We left early in order to avoid traffic.|교통 체증을 피하려고 일찍 떠났다.
over time|시간이 지나면서|gradually, eventually|Rivers change their shape over time.|강은 시간이 지나면서 모양이 바뀐다.
a wide range of|아주 다양한|a variety of, many kinds of|The library offers a wide range of services.|도서관은 아주 다양한 서비스를 제공한다.
as a result of|~의 결과로|because of, due to|Many fish died as a result of pollution.|오염의 결과로 많은 물고기가 죽었다.
instead of|~ 대신에|rather than, in place of|Take the stairs instead of the elevator.|엘리베이터 대신 계단을 이용하세요.
`),
  ...phrases('시험 표현: 캠퍼스·일상 듣기', `
sign up for|~을 신청하다|register for, enroll in|You can sign up for the class online.|온라인으로 수업을 신청할 수 있어요.
hand in|제출하다|submit, turn in|Please hand in your essay by noon.|정오까지 에세이를 제출하세요.
pick up|가지러 가다, 태우러 가다|collect, get|I need to pick up a package after class.|수업 끝나고 소포를 찾으러 가야 해.
drop off|갖다 놓다, 내려 주다|deliver, leave|You can drop off the key at the front desk.|열쇠는 안내 데스크에 맡기면 돼요.
stop by|잠깐 들르다|drop in, visit|Can you stop by my office tomorrow?|내일 내 사무실에 잠깐 들를 수 있어?
run out of|~이 다 떨어지다|use up, exhaust|We always run out of milk on Fridays.|우리는 금요일이면 늘 우유가 떨어져.
be supposed to|~하기로 되어 있다|be expected to, should|The shuttle is supposed to come at nine.|셔틀은 9시에 오기로 되어 있어.
fill out|(양식을) 작성하다|complete, fill in|Please fill out this form before the meeting.|회의 전에 이 양식을 작성해 주세요.
look forward to|~을 고대하다|anticipate, be excited about|I look forward to hearing from you.|답장 기다리겠습니다.
in advance|미리|ahead of time, beforehand|You should book your seats in advance.|좌석은 미리 예약하는 게 좋아요.
sold out|매진된|unavailable, gone|The evening show is already sold out.|저녁 공연은 이미 매진이에요.
out of order|고장 난|broken, not working|The coffee machine is out of order again.|커피 기계가 또 고장 났어.
free of charge|무료로|for free, at no cost|Students may enter the museum free of charge.|학생은 박물관에 무료로 들어갈 수 있다.
right away|바로, 즉시|immediately, at once|Call me right away if you need help.|도움이 필요하면 바로 전화해.
`),
]

/** 중급: 학술 연어 + 대화·강연 관용 표현 */
export const PHRASES_2 = [
  ...phrases('시험 표현: 학술 연어', `
account for|~을 설명하다, 차지하다|explain, make up|These cells account for half of its weight.|이 세포가 무게의 절반을 차지한다.
give rise to|~을 생기게 하다|cause, produce|Trade can give rise to new languages.|무역은 새로운 언어를 생기게 할 수 있다.
shed light on|~을 밝혀 주다|clarify, explain|The letters shed light on daily life in 1800.|그 편지들은 1800년의 일상을 밝혀 준다.
insight into|~에 대한 통찰|understanding of|The study offers insight into animal behavior.|그 연구는 동물 행동에 대한 통찰을 준다.
lay the foundation for|~의 토대를 놓다|prepare the way for|Her work helped lay the foundation for modern physics.|그의 연구는 현대 물리학의 토대를 놓는 데 도움이 됐다.
turning point|전환점|milestone, key moment|The discovery was a turning point in medicine.|그 발견은 의학의 전환점이었다.
in contrast to|~와 대조적으로|unlike, as opposed to|In contrast to frogs, lizards have dry skin.|개구리와 달리 도마뱀은 피부가 건조하다.
be aware of|~을 알고 있다|know about, be conscious of|Drivers must be aware of the new rules.|운전자는 새 규칙을 알고 있어야 한다.
result from|~에서 비롯되다|come from, be caused by|Many errors result from poor planning.|많은 실수가 엉성한 계획에서 비롯된다.
interact with|~와 상호 작용하다|communicate with, affect|The chemicals interact with water in the soil.|그 화학 물질은 흙 속의 물과 상호 작용한다.
be exposed to|~에 노출되다|be in contact with|Children should be exposed to many kinds of books.|아이들은 여러 종류의 책을 접해야 한다.
regardless of|~에 상관없이|no matter, despite|Anyone can join regardless of age.|나이에 상관없이 누구나 가입할 수 있다.
take for granted|당연하게 여기다|assume, undervalue|We often take clean water for granted.|우리는 깨끗한 물을 종종 당연하게 여긴다.
to some extent|어느 정도는|partly, somewhat|The plan was successful to some extent.|그 계획은 어느 정도 성공했다.
`),
  ...phrases('시험 표현: 대화 관용 표현', `
a piece of cake|아주 쉬운 일|very easy, simple|The quiz was a piece of cake.|퀴즈는 식은 죽 먹기였어.
under the weather|몸이 안 좋은|sick, ill|I am feeling a bit under the weather today.|오늘 몸이 좀 안 좋아.
burn the midnight oil|밤늦게까지 일하다|work late, stay up late|I had to burn the midnight oil to finish it.|그걸 끝내려고 밤늦게까지 해야 했어.
break the ice|어색함을 깨다|start a conversation|A short game can break the ice on the first day.|짧은 게임이 첫날의 어색함을 깰 수 있다.
cost an arm and a leg|엄청 비싸다|be very expensive|New textbooks can cost an arm and a leg.|새 교재는 엄청 비쌀 수 있어.
be tied up|바빠서 꼼짝 못 하다|be busy, be occupied|I will be tied up in meetings until five.|5시까지 회의로 꼼짝 못 할 거야.
run late|늦어지다|be behind schedule|Start without me if I run late.|내가 늦으면 먼저 시작해.
wrap up|마무리하다|finish, complete|Let us wrap up the meeting by four.|4시까지 회의를 마무리하자.
push back|(일정을) 미루다|postpone, delay|Could we push back the deadline by a day?|마감을 하루 미룰 수 있을까요?
move up|(일정을) 앞당기다|bring forward, make earlier|They decided to move up the exam.|시험을 앞당기기로 했대.
bring up to speed|최신 상황을 알려 주다|update, inform|Can someone bring me up to speed on the project?|누가 프로젝트 진행 상황을 알려 줄래요?
lose track of|~을 놓치다, 잊다|forget, miss|I always lose track of time when I read.|책을 읽을 때면 늘 시간 가는 줄 몰라.
heads-up|미리 알려 주는 말|warning, notice|Thanks for the heads-up about the test.|시험에 대해 미리 알려 줘서 고마워.
first come, first served|선착순|in order of arrival|Seats are first come, first served.|좌석은 선착순입니다.
keep in mind|명심하다|remember, bear in mind|Please keep in mind that the lab closes at six.|실험실이 6시에 닫는다는 걸 기억하세요.
get the hang of|요령을 익히다|learn how to do, master|You will get the hang of it after a few tries.|몇 번 해 보면 요령을 익힐 거야.
hit the nail on the head|정곡을 찌르다|be exactly right|I think you hit the nail on the head.|네 말이 정곡을 찔렀다고 생각해.
in a nutshell|간단히 말해서|briefly, in short|In a nutshell, the plan did not work.|간단히 말해 그 계획은 통하지 않았다.
`),
]
