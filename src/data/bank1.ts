/**
 * 기초 문제 추가분 (직접 작성, 2026-12-22). 각 영역 100문제 이상이 되도록 채운다.
 * 한 줄에 한 문제, | 로 구분한다.
 *   받아쓰기·따라 말하기: 주제|영어|한국어
 *   응답 고르기: 질문|한국어|정답|오답1|오답2|오답3|해설
 *   문장 만들기: 상대의 말|대답|한국어|헷갈리는 단어
 */
import { parseDictation, parseResponses, parseSentences } from './bankParse'

export const DICTATION_1_B = parseDictation(`
캠퍼스|I have to finish this report before the library closes.|도서관이 닫기 전에 이 보고서를 끝내야 해.
캠퍼스|The new student center opened last month.|새 학생회관이 지난달에 문을 열었어.
캠퍼스|Please bring a pencil and your student ID to the exam.|시험에 연필과 학생증을 가져오세요.
캠퍼스|My English class starts at nine every morning.|내 영어 수업은 매일 아침 9시에 시작해.
캠퍼스|We need to choose a topic for our group project.|우리 조별 과제 주제를 정해야 해.
캠퍼스|The lecture hall was almost full this morning.|오늘 아침 강의실이 거의 꽉 찼어.
캠퍼스|You can find the schedule on the department website.|학과 웹사이트에서 일정을 찾을 수 있어요.
캠퍼스|I usually eat lunch with my classmates after biology.|나는 보통 생물 수업 후에 반 친구들과 점심을 먹어.
캠퍼스|The professor will answer questions at the end of class.|교수님이 수업 끝에 질문에 답해 주실 거야.
캠퍼스|There is a free math tutoring session on Wednesday.|수요일에 무료 수학 과외 시간이 있어.
캠퍼스|I lost my notebook somewhere in the science building.|과학관 어딘가에서 공책을 잃어버렸어.
캠퍼스|The deadline for the scholarship is next Friday.|장학금 마감은 다음 주 금요일이야.
캠퍼스|Our teacher asked us to read two chapters this week.|선생님이 이번 주에 두 장을 읽으라고 하셨어.
일상|I usually go jogging in the park before breakfast.|나는 보통 아침 먹기 전에 공원에서 조깅해.
일상|The restaurant was too busy, so we ordered pizza instead.|식당이 너무 붐벼서 대신 피자를 시켰어.
일상|Can you turn down the music a little?|음악 소리 좀 줄여 줄래?
일상|My brother is moving to a new apartment next week.|동생이 다음 주에 새 아파트로 이사해.
일상|I bought a new pair of running shoes yesterday.|어제 새 운동화를 한 켤레 샀어.
일상|It usually takes me twenty minutes to get to work.|출근하는 데 보통 20분 걸려.
일상|We should leave early because the traffic is bad.|차가 막히니까 일찍 출발해야 해.
일상|I forgot to bring my umbrella, and I got wet.|우산을 깜빡해서 비에 젖었어.
일상|The museum is free for students on Sundays.|박물관은 일요일에 학생 무료야.
일상|She always drinks a glass of water after she wakes up.|그녀는 일어나면 항상 물 한 잔을 마셔.
학술|Some fish can change their color to hide from enemies.|어떤 물고기는 적에게서 숨으려고 색을 바꿀 수 있다.
학술|The Sun is much bigger than the Earth.|태양은 지구보다 훨씬 크다.
학술|Wind and water slowly change the shape of rocks.|바람과 물은 바위의 모양을 천천히 바꾼다.
학술|Most plants make their own food from sunlight.|대부분의 식물은 햇빛으로 스스로 양분을 만든다.
학술|The ancient Greeks held the first Olympic Games.|고대 그리스인들이 최초의 올림픽을 열었다.
학술|Many animals travel long distances to find food.|많은 동물이 먹이를 찾아 먼 거리를 이동한다.
학술|Snow is made of tiny pieces of ice.|눈은 아주 작은 얼음 조각으로 이루어져 있다.
학술|The human brain uses a lot of energy.|사람의 뇌는 많은 에너지를 쓴다.
학술|Deserts get very little rain during the year.|사막에는 1년 동안 비가 아주 조금 내린다.
학술|Paper was first made in China a long time ago.|종이는 아주 오래전에 중국에서 처음 만들어졌다.
`)

export const REPEAT_1_B = parseDictation(`
캠퍼스|I left my textbook in the library.|교과서를 도서관에 두고 왔어.
캠퍼스|What time does the next class start?|다음 수업은 몇 시에 시작해?
캠퍼스|I need to talk to my advisor today.|오늘 지도 교수님과 이야기해야 해.
캠퍼스|The test was easier than I expected.|시험이 생각보다 쉬웠어.
캠퍼스|Could you send me the homework?|숙제 좀 보내 줄래?
캠퍼스|I am taking four classes this semester.|이번 학기에 수업을 네 개 들어.
캠퍼스|Let's study together after lunch.|점심 먹고 같이 공부하자.
캠퍼스|The professor speaks very clearly.|교수님은 아주 또박또박 말씀하셔.
캠퍼스|I can't find my student card anywhere.|학생증을 아무 데서도 못 찾겠어.
캠퍼스|Our presentation is on Monday morning.|우리 발표는 월요일 아침이야.
캠퍼스|Is this seat free?|이 자리 비었어요?
캠퍼스|I'm going to the bookstore after class.|수업 끝나고 서점에 갈 거야.
캠퍼스|The dormitory is next to the gym.|기숙사는 체육관 옆에 있어.
캠퍼스|I didn't understand the last part of the lecture.|강의 마지막 부분을 이해하지 못했어.
캠퍼스|We have a lab report due tomorrow.|내일까지 실험 보고서를 내야 해.
캠퍼스|Can you explain this question to me?|이 문제 좀 설명해 줄래?
캠퍼스|I joined a study group for chemistry.|화학 스터디 그룹에 들어갔어.
일상|I'm going to the gym after work.|퇴근하고 헬스장에 갈 거야.
일상|Could you pass me the salt, please?|소금 좀 건네주실래요?
일상|It was really nice to meet you.|만나서 정말 반가웠어요.
일상|I usually take a shower at night.|나는 보통 밤에 샤워해.
일상|Can I pay with my card?|카드로 계산해도 되나요?
일상|My sister is two years older than me.|언니는 나보다 두 살 많아.
일상|We are going camping next weekend.|우리는 다음 주말에 캠핑 가.
일상|I don't eat meat very often.|나는 고기를 자주 먹지 않아.
일상|Do you know a good place for dinner?|저녁 먹기 좋은 곳 알아?
일상|The train leaves in ten minutes.|기차가 10분 뒤에 출발해.
일상|I'm sorry, I didn't hear you.|미안해, 못 들었어.
일상|Let me know when you get home.|집에 도착하면 알려 줘.
일상|This coffee is too hot to drink.|이 커피는 너무 뜨거워서 못 마시겠어.
일상|I'd like to make a reservation for tonight.|오늘 밤 예약을 하고 싶어요.
일상|My phone is on the kitchen table.|내 휴대폰은 부엌 식탁 위에 있어.
일상|Can you help me carry these bags?|이 가방들 드는 것 좀 도와줄래?
일상|I watched a funny movie last night.|어젯밤에 웃긴 영화를 봤어.
일상|It's getting cold, so wear a jacket.|추워지고 있으니 재킷 입어.
학술|The heart is a strong muscle.|심장은 강한 근육이다.
학술|Many trees lose their leaves in the fall.|많은 나무가 가을에 잎을 떨어뜨린다.
학술|Sound moves through the air in waves.|소리는 파동의 형태로 공기 중을 이동한다.
학술|Whales are mammals, not fish.|고래는 물고기가 아니라 포유류다.
학술|The Earth has one natural moon.|지구에는 자연 위성이 하나 있다.
학술|Rivers carry water to the ocean.|강은 물을 바다로 운반한다.
학술|Spiders are not insects.|거미는 곤충이 아니다.
학술|Ice melts when it gets warm.|얼음은 따뜻해지면 녹는다.
학술|Early people lived in small groups.|초기 인류는 작은 무리로 살았다.
학술|The library has books about ancient history.|도서관에는 고대 역사에 관한 책이 있다.
학술|Our bones grow until we are about twenty.|뼈는 스무 살쯤까지 자란다.
학술|Some plants grow well in the shade.|어떤 식물은 그늘에서 잘 자란다.
학술|Mars is often called the red planet.|화성은 흔히 붉은 행성이라고 불린다.
학술|Salt water does not freeze easily.|소금물은 쉽게 얼지 않는다.
학술|Most birds build nests in the spring.|대부분의 새는 봄에 둥지를 짓는다.
학술|The first cars were very slow.|최초의 자동차는 매우 느렸다.
학술|Exercise is good for the heart.|운동은 심장에 좋다.
`)

export const RESPONSES_1_B = parseResponses(`
Where did you park your car?|차 어디에 주차했어?|In the lot behind the library.|I parked it yesterday.|It's a blue car.|By bus.|Where는 장소를 물어요. 위치로 답해요.
When is your next class?|다음 수업이 언제야?|Not until two o'clock.|In the science building.|It's a history class.|I liked the class.|When은 시간을 물어요. Not until ~는 '~이 되어서야'라는 뜻이에요.
Who left this jacket here?|이 재킷 누가 여기 두고 갔어?|I think it's Mike's.|It's a warm jacket.|I left at five.|Here it is.|Who는 사람을 물어요.
How was your weekend?|주말 어땠어?|It was relaxing. I stayed home.|On Saturday and Sunday.|I have a week off.|Next weekend.|How was ~?는 어땠는지 물어요. 느낌이나 경험으로 답해요.
Can you lend me a pen?|펜 좀 빌려줄래?|Sure, here you go.|I lent it yesterday.|It's a blue pen.|At the bookstore.|부탁에는 들어주거나 거절하는 답이 자연스러워요.
Why didn't you come to the party?|왜 파티에 안 왔어?|I had to work late.|The party was fun.|At my friend's house.|Yes, I came.|Why 질문에는 이유를 말해요. because가 없어도 돼요.
Would you like to join us for dinner?|저녁 같이 먹을래?|I'd love to. What time?|I had dinner.|The dinner was good.|Join the club.|초대에는 수락하거나 사양하는 답이 자연스러워요.
How much does the ticket cost?|표가 얼마예요?|It's fifteen dollars.|It costs a lot of time.|Two tickets, please.|At the box office.|How much는 가격을 물어요.
Is the library open on Saturday?|도서관 토요일에 열어?|Yes, from ten to six.|I read a book.|It's a big library.|On Sunday.|여부를 묻는 질문에 Yes/No와 함께 정보를 덧붙여요.
Did you finish the reading assignment?|읽기 과제 다 했어?|Almost. I have one chapter left.|The reading was in English.|Yes, I assigned it.|At the library.|Yes/No 대신 '거의'처럼 돌려 말하는 답도 정답이 될 수 있어요.
Which bus goes downtown?|어느 버스가 시내로 가요?|The number five.|I went downtown.|The bus is late.|It takes an hour.|Which bus는 몇 번 버스인지 물어요.
What's the weather like today?|오늘 날씨 어때?|It's sunny but a little cold.|I like the weather.|Today is Monday.|It was rainy yesterday.|오늘 날씨를 물었으니 현재 날씨로 답해요.
Do you want tea or coffee?|차 마실래, 커피 마실래?|Coffee, please.|Yes, I do.|I drank it.|It's hot.|A or B 질문에는 Yes/No로 답하지 않고 하나를 골라요.
How long have you lived here?|여기 산 지 얼마나 됐어?|About three years.|In a small apartment.|It's a long way.|With my family.|How long have you ~는 기간을 물어요.
The room is really cold.|방이 정말 춥다.|I'll turn on the heater.|It's a big room.|I'm cold too much.|The room was cleaned.|문제를 말하면 해결책을 제시하는 답이 자연스러워요.
Could you tell me where the restroom is?|화장실이 어디인지 알려 주시겠어요?|It's down the hall on the right.|Yes, I could.|I rested at home.|At three o'clock.|Could you tell me ~는 정보를 요청하는 말이에요. Yes, I could는 함정이에요.
Have you met our new teacher?|새 선생님 만나 봤어?|Not yet. Is she nice?|I meet her at noon.|She teaches math.|I met him last year.|Have you ~?는 경험을 묻고, 아직 안 했다는 답이 자연스러워요.
What are you doing tonight?|오늘 밤에 뭐 해?|I'm just staying home.|I did it last night.|It's nine o'clock.|Tonight is cold.|계획을 물었으니 계획으로 답해요.
Why is the store closed?|가게가 왜 닫혔어?|It's a holiday today.|At nine in the morning.|The store sells shoes.|Yes, it's closed.|Why 질문에는 이유를 말해요.
How do you get to school?|학교에 어떻게 가?|I usually take the subway.|At eight thirty.|I like my school.|For two years.|How는 방법을 물어요.
Can I borrow your notes?|필기 좀 빌려도 돼?|Sure, but I need them back tomorrow.|I wrote a note.|They are my notes.|I borrowed a book.|허락을 구하면 허락하면서 조건을 붙이는 답이 자연스러워요.
Whose umbrella is this?|이 우산 누구 거야?|It's mine. Thanks.|It's raining.|It's a black umbrella.|I bought it.|Whose는 주인을 물어요.
Are you free this afternoon?|오늘 오후에 시간 있어?|I have a class until three.|It's free to enter.|This afternoon is sunny.|I was free.|시간이 있는지 물으면 일정으로 답할 수 있어요. free의 다른 뜻(무료)은 함정이에요.
Let's take a short break.|잠깐 쉬자.|Good idea. I'm tired.|It broke yesterday.|The break was long.|I'll take it.|제안에는 동의하거나 거절하는 답이 자연스러워요. break의 다른 뜻(깨지다)은 함정이에요.
What did you think of the movie?|영화 어땠어?|It was better than I expected.|I watched it on Friday.|At the theater.|I think so.|What did you think of ~는 의견을 물어요.
How often does the shuttle run?|셔틀은 얼마나 자주 다녀?|Every twenty minutes.|For twenty minutes.|It runs fast.|At the main gate.|How often은 빈도를 물어요. For twenty minutes(기간)는 함정이에요.
I can't find my keys anywhere.|열쇠를 아무 데서도 못 찾겠어.|Did you check your coat pocket?|They are my keys.|I found a key shop.|Anywhere is fine.|문제 상황에는 도와주는 답이 자연스러워요.
When does the semester end?|학기가 언제 끝나?|In the middle of December.|At the end of the hall.|It ended well.|For four months.|When은 시점을 물어요.
Who is in charge of the event?|행사 담당자가 누구야?|Ms. Lee from the student office.|It's in the main hall.|The event is free.|It charges ten dollars.|Who는 사람을 물어요. charge의 다른 뜻(요금)은 함정이에요.
Do you mind if I sit here?|여기 앉아도 될까요?|Not at all. Go ahead.|Yes, I sit here.|My mind is tired.|I sat there.|Do you mind if ~?에는 Not at all(전혀요, 괜찮아요)이 허락의 뜻이에요.
Where can I buy a bus pass?|버스 정기권은 어디서 살 수 있어요?|At the office next to the station.|It passed by.|It costs thirty dollars.|By bus.|Where는 장소를 물어요.
How did you do on the test?|시험 어떻게 봤어?|Better than last time.|I did it on Monday.|The test was in room ten.|I studied math.|How did you do on ~는 결과를 물어요.
Should I call you or text you?|전화할까, 문자할까?|A text is better for me.|Yes, call me.|I called you.|My phone is new.|A or B 질문에는 하나를 골라 답해요.
What's your major?|전공이 뭐야?|I'm studying economics.|It's a major problem.|I'm a second-year student.|In the main building.|전공을 물었으니 전공으로 답해요. major의 다른 뜻(큰)은 함정이에요.
Isn't the meeting at four?|회의 4시 아니었어?|It was moved to five.|Yes, I met him.|Four people are coming.|The meeting was long.|부정 의문문에는 바뀐 사실을 알려 주는 답이 자연스러워요.
How about going for a walk?|산책하러 가는 게 어때?|Sure, let me get my shoes.|I walked yesterday.|It's a long walk.|About an hour ago.|How about ~ing는 제안이에요.
Why are you so happy today?|오늘 왜 그렇게 기분이 좋아?|I got an A on my essay.|I'm happy to help.|Today is Friday.|Yes, I am.|Why 질문에는 이유를 말해요.
Have you eaten lunch yet?|점심 먹었어?|Not yet. Want to go together?|I eat lunch at noon.|The lunch was good.|Yes, I will.|현재완료 질문에 아직 안 했다며 제안하는 답이 자연스러워요.
Who should I ask about the schedule?|일정에 대해 누구한테 물어봐야 해?|The front desk can help you.|At nine o'clock.|The schedule is online.|I asked him.|Who는 사람(또는 담당 부서)을 물어요.
The printer isn't working.|프린터가 안 돼.|Try the one in the library.|I printed it.|It's a new printer.|Work is hard.|문제에는 대안을 제시하는 답이 자연스러워요.
What time should we meet?|몇 시에 만날까?|How about six thirty?|At the station.|We met yesterday.|For one hour.|What time은 시각을 물어요.
Is it far from here?|여기서 멀어요?|It's about a ten-minute walk.|It's not here.|I'm from Korea.|Far away is good.|거리를 묻는 질문에 걸리는 시간으로 답할 수 있어요.
Did you hear the news about the test?|시험 소식 들었어?|No, what happened?|I heard music.|The news is on TV.|Yes, I tested it.|소식을 들었냐는 말에는 되묻는 반응이 자연스러워요.
How many people are in your group?|너희 조는 몇 명이야?|There are five of us.|It's a big group.|We are in room five.|I joined last week.|How many는 수를 물어요.
Could you open the window?|창문 좀 열어 줄래?|Of course. It's hot in here.|It's a big window.|It opened yesterday.|I could see it.|부탁에는 수락하는 답이 자연스러워요.
Where are you from?|어디 출신이야?|I'm from Busan, in Korea.|I'm going home.|From nine to five.|I'm a student.|Where are you from은 출신을 물어요.
When will the results come out?|결과는 언제 나와?|Sometime next week.|They came out of the room.|The results are good.|At the office.|When은 시점을 물어요.
What kind of music do you like?|어떤 음악 좋아해?|Mostly pop and jazz.|I like it very much.|I listen at night.|On my phone.|What kind of는 종류를 물어요.
Would you mind waiting a few minutes?|몇 분만 기다려 주시겠어요?|No problem. Take your time.|Yes, I'm waiting.|I mind the gap.|A few minutes ago.|Would you mind ~ing?에는 No problem이 '괜찮아요'라는 뜻이에요.
Why don't you try the new cafe?|새 카페에 가 보는 게 어때?|That sounds great. Where is it?|Because I'm tired.|I tried it on.|It's a new cafe.|Why don't you ~는 제안이에요. Because로 답하면 함정이에요.
How long is the flight to Tokyo?|도쿄까지 비행 시간이 얼마나 돼요?|About two hours.|It's a long flight.|At two o'clock.|By plane.|How long은 걸리는 시간을 물어요.
I'm thinking about changing my major.|전공을 바꿀까 생각 중이야.|Really? What do you want to study?|My major is English.|Change is good for you.|I changed my clothes.|고민을 말하면 되묻거나 조언하는 반응이 자연스러워요.
Is there a bank near here?|이 근처에 은행 있어요?|Yes, right across the street.|I banked yesterday.|It's a big bank.|Near here is good.|있는지 묻는 질문에 위치를 알려 주는 답이 자연스러워요.
Who won the game last night?|어젯밤 경기 누가 이겼어?|Our school team did.|It was a long game.|At the stadium.|I watched it.|Who는 사람(팀)을 물어요.
Can you come to my office at three?|3시에 내 사무실로 올 수 있어요?|Yes, I'll be there.|Your office is big.|It's three now.|I came at three.|요청에는 수락하는 답이 자연스러워요.
What did you do over the break?|방학 동안 뭐 했어?|I visited my grandparents.|The break was two weeks.|I'll do it later.|It broke.|What did you do는 한 일을 물어요.
Are these seats reserved?|이 자리들 예약된 거예요?|No, you can sit anywhere.|I reserved a table.|They are blue seats.|Yes, I'm seated.|여부를 묻는 질문에 No와 함께 안내하는 답이 자연스러워요.
How do you spell your last name?|성의 철자가 어떻게 돼요?|K-I-M.|My last name is long.|I spelled it.|It's Korean.|How do you spell은 철자를 물어요.
Why is the class canceled today?|오늘 수업 왜 취소됐어?|The professor is sick.|At ten in the morning.|It's a math class.|Yes, it's canceled.|Why 질문에는 이유를 말해요.
Which one is your bag?|어느 게 네 가방이야?|The black one on the chair.|My bag is heavy.|I bought it here.|Yes, it's mine.|Which one은 여러 개 중 하나를 고르게 해요.
I don't feel well today.|오늘 몸이 안 좋아.|You should go home and rest.|I feel the wall.|Today is Tuesday.|It's well done.|몸이 안 좋다는 말에는 걱정하거나 조언하는 답이 자연스러워요.
Do you know when the bank opens?|은행이 언제 여는지 알아?|I think it opens at nine.|Yes, I know the bank.|It's next to the cafe.|I opened an account.|Do you know when ~은 시간을 묻는 말이에요. Yes, I know만으로는 부족해요.
`)

export const SENTENCES_1_B = parseSentences(`
What did you do last weekend?|I went hiking with my friends.|친구들이랑 등산 갔어.|go
Where do you usually study?|I usually study at the library.|보통 도서관에서 공부해.|in
How long does it take to get there?|It takes about thirty minutes by bus.|버스로 30분쯤 걸려.|took
Why do you look so tired?|I stayed up late last night.|어젯밤에 늦게까지 안 잤어.|stay
What would you like to drink?|I would like a glass of orange juice.|오렌지 주스 한 잔 주세요.|want
When is your birthday?|My birthday is in the middle of May.|내 생일은 5월 중순이야.|on
Have you ever been to Japan?|I have never been to Japan.|일본에 가 본 적이 없어.|went
Can you help me with my homework?|I can help you after dinner.|저녁 먹고 도와줄 수 있어.|helps
Who is your favorite teacher?|My favorite teacher is Ms. Park.|제일 좋아하는 선생님은 박 선생님이야.|best
How was the weather in Jeju?|It was sunny and warm every day.|매일 맑고 따뜻했어.|is
What are you going to eat?|I am going to have a chicken salad.|치킨 샐러드 먹을 거야.|ate
Why did you miss the bus?|I woke up later than usual.|평소보다 늦게 일어났어.|wake
Do you like your new apartment?|It is small but very clean.|작지만 아주 깨끗해.|and
Where did you put my book?|I put it on your desk.|네 책상 위에 뒀어.|in
How often do you exercise?|I exercise three times a week.|일주일에 세 번 운동해.|exercises
What time does the movie start?|The movie starts at eight thirty.|영화는 8시 30분에 시작해.|in
Is the library still open?|It closes in about ten minutes.|10분 뒤에 닫아.|closed
What do you want to be in the future?|I want to be a science teacher.|과학 선생님이 되고 싶어.|wants
How did you hear about this job?|A friend told me about it.|친구가 알려 줬어.|said
Why are you learning English?|I want to study in America.|미국에서 공부하고 싶어.|studying
What did the doctor say?|He told me to get more sleep.|잠을 더 자라고 하셨어.|said
Can we meet tomorrow morning?|I am busy until noon tomorrow.|내일 정오까지 바빠.|by
How was your first day at work?|It was busy but really fun.|바빴지만 정말 재미있었어.|funny
Where are you going on vacation?|We are going to visit my uncle in Canada.|캐나다에 사는 삼촌 댁에 갈 거야.|went
What is the best way to learn words?|You should read a little every day.|매일 조금씩 읽는 게 좋아.|must
Did you call the restaurant?|I called them an hour ago.|한 시간 전에 전화했어.|before
Why is the store so crowded?|There is a big sale this week.|이번 주에 큰 세일을 해.|are
Which book should I read first?|You should start with the shorter one.|짧은 것부터 시작해.|short
How much did the shoes cost?|They cost about fifty dollars.|50달러쯤 했어.|costed
What is your brother like?|He is quiet but very kind.|조용하지만 아주 친절해.|likes
Are you ready to order?|I need a few more minutes.|몇 분만 더 주세요.|little
When did you start learning the piano?|I started when I was seven.|일곱 살 때 시작했어.|start
How do you like the new phone?|The camera is much better than before.|카메라가 전보다 훨씬 좋아.|more
Can you tell me the way to the station?|Go straight and turn left at the bank.|쭉 가다가 은행에서 왼쪽으로 도세요.|right
Why didn't you answer my call?|My phone was in my bag.|휴대폰이 가방에 있었어.|were
What are you doing this evening?|I am meeting my cousin for dinner.|사촌이랑 저녁 먹기로 했어.|met
Who will take care of your dog?|My neighbor will feed him every day.|이웃이 매일 밥을 줄 거야.|feeds
How long have you known Sarah?|I have known her since high school.|고등학교 때부터 알았어.|for
What was the best part of the trip?|The food was the best part.|음식이 최고였어.|better
Is it okay if I come late?|Please let me know before you come.|오기 전에 알려 줘.|after
Why do you like summer?|I love swimming in the ocean.|바다에서 수영하는 걸 좋아해.|swim
What should I bring to class tomorrow?|You need to bring your calculator.|계산기를 가져와야 해.|brings
`)
