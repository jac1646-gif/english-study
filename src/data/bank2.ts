/**
 * 중급 문제 추가분 (직접 작성, 2026-12-22). 각 영역 100문제 이상이 되도록 채운다.
 * 형식은 bank1.ts와 같다.
 */
import { parseDictation, parseResponses, parseSentences } from './bankParse'

export const DICTATION_2_B = parseDictation(`
캠퍼스|If you need a quiet place to study, the fourth floor of the library is usually empty.|조용히 공부할 곳이 필요하면 도서관 4층이 보통 비어 있어.
캠퍼스|The registration system will be closed for maintenance until Monday morning.|수강 신청 시스템은 점검 때문에 월요일 아침까지 닫혀 있을 것이다.
캠퍼스|Our professor recommended that we start the research paper at least a month early.|교수님은 연구 논문을 적어도 한 달 일찍 시작하라고 권하셨다.
캠퍼스|Students who live on campus have to renew their housing contract every spring.|캠퍼스에 사는 학생들은 매년 봄에 기숙사 계약을 갱신해야 한다.
캠퍼스|The career fair gives students a chance to meet employers from many different fields.|취업 박람회는 학생들에게 여러 분야의 고용주를 만날 기회를 준다.
캠퍼스|I would have joined the debate team, but the meetings conflict with my work schedule.|토론 동아리에 들어갔을 텐데 모임이 내 근무 일정과 겹쳐.
캠퍼스|You can request a copy of your transcript online, but it takes about five days.|성적 증명서는 온라인으로 신청할 수 있지만 5일쯤 걸린다.
캠퍼스|The writing center offers one-on-one help with essays, but you need to book in advance.|글쓰기 센터는 에세이 일대일 도움을 주지만 미리 예약해야 한다.
캠퍼스|Because the lab equipment is expensive, students must sign a form before using it.|실험 장비가 비싸서 학생들은 사용하기 전에 서류에 서명해야 한다.
캠퍼스|The teaching assistant said that late assignments will lose ten percent each day.|조교는 늦게 낸 과제는 하루에 10퍼센트씩 깎인다고 했다.
캠퍼스|Several students complained that the online quiz closed before they could submit it.|몇몇 학생들은 온라인 퀴즈가 제출하기 전에 닫혔다고 불평했다.
캠퍼스|The university plans to build a new dormitory near the sports complex next year.|대학은 내년에 종합 운동장 근처에 새 기숙사를 지을 계획이다.
캠퍼스|If you drop a course after the second week, it will appear on your record.|2주 차 이후에 수강을 취소하면 기록에 남는다.
캠퍼스|The guest speaker talked about how she started her own company after graduation.|초청 연사는 졸업 후 어떻게 자기 회사를 시작했는지 이야기했다.
캠퍼스|I'm planning to apply for a summer internship at a local research center.|지역 연구소의 여름 인턴십에 지원할 계획이야.
캠퍼스|The library extended its hours during final exams, so it now stays open until two.|도서관이 기말고사 기간에 시간을 늘려서 이제 새벽 2시까지 연다.
캠퍼스|Most of the readings for this course are available as free files on the class website.|이 수업 읽기 자료 대부분은 수업 웹사이트에서 무료 파일로 받을 수 있다.
캠퍼스|My roommate and I agreed to keep the room quiet after eleven on weeknights.|룸메이트와 나는 평일 밤 11시 이후에는 방을 조용히 하기로 했다.
캠퍼스|The field trip was canceled because the bus company could not provide a driver.|버스 회사가 기사를 구하지 못해 현장 학습이 취소되었다.
캠퍼스|Anyone who wants extra credit can volunteer at the science museum this weekend.|추가 점수를 원하는 사람은 이번 주말에 과학관에서 봉사할 수 있다.
일상|I had planned to cook dinner, but I was so tired that I ordered food instead.|저녁을 해 먹으려 했지만 너무 피곤해서 대신 음식을 시켰다.
일상|The apartment I looked at yesterday was nice, although the rent was a bit high.|어제 본 아파트는 좋았지만 월세가 조금 비쌌다.
일상|Since the power went out last night, I couldn't finish charging my laptop.|어젯밤에 정전이 돼서 노트북 충전을 끝내지 못했다.
일상|My neighbor offered to water my plants while I'm away on vacation.|이웃이 내가 휴가 간 동안 화분에 물을 주겠다고 했다.
일상|If you sign up for the gym before Friday, you get the first month for free.|금요일 전에 헬스장에 등록하면 첫 달은 무료다.
일상|We decided to take the train because driving in the city is so stressful.|도시에서 운전하는 게 너무 스트레스라 기차를 타기로 했다.
일상|The bakery on the corner sells fresh bread every morning until it runs out.|모퉁이 빵집은 매일 아침 다 팔릴 때까지 갓 구운 빵을 판다.
일상|I've been trying to drink more water, but I keep forgetting during the day.|물을 더 마시려고 하는데 낮에 자꾸 잊어버려.
일상|The repair person said the washing machine needs a new part that will arrive next week.|수리 기사는 세탁기에 새 부품이 필요한데 다음 주에 온다고 했다.
일상|My parents are coming to visit, so I need to clean the whole apartment this weekend.|부모님이 오셔서 이번 주말에 집 전체를 청소해야 해.
일상|The concert was sold out, but we managed to find two tickets online.|공연이 매진됐지만 온라인에서 표 두 장을 겨우 구했다.
일상|I usually read the news on my phone while I'm waiting for the bus.|나는 보통 버스를 기다리면서 휴대폰으로 뉴스를 읽는다.
학술|The Industrial Revolution began in Britain and changed the way people worked and lived.|산업 혁명은 영국에서 시작되어 사람들이 일하고 사는 방식을 바꾸었다.
학술|Photosynthesis allows plants to turn sunlight, water, and carbon dioxide into sugar.|광합성은 식물이 햇빛, 물, 이산화탄소를 당으로 바꾸게 해 준다.
학술|Some scientists believe that music can help patients recover more quickly from surgery.|일부 과학자들은 음악이 환자가 수술에서 더 빨리 회복하도록 도울 수 있다고 믿는다.
학술|The Great Wall of China was built over many centuries to protect against invaders.|만리장성은 침략자를 막기 위해 수 세기에 걸쳐 지어졌다.
학술|When a volcano erupts, ash can travel thousands of kilometers through the atmosphere.|화산이 폭발하면 화산재가 대기를 통해 수천 킬로미터를 이동할 수 있다.
학술|Many economists argue that education is one of the best long-term investments a country can make.|많은 경제학자는 교육이 국가가 할 수 있는 최고의 장기 투자 중 하나라고 주장한다.
학술|The honeybee population has declined in recent years, which could affect food production.|최근 몇 년간 꿀벌 개체 수가 줄었고, 이는 식량 생산에 영향을 줄 수 있다.
학술|Ancient sailors used the positions of the stars to find their way across the ocean.|고대 선원들은 별의 위치를 이용해 바다를 건너는 길을 찾았다.
학술|The theory suggests that the continents were once joined together in one large landmass.|그 이론은 대륙들이 한때 하나의 큰 땅덩어리로 붙어 있었다고 말한다.
학술|Children who are bilingual often show stronger problem-solving skills than their peers.|두 언어를 쓰는 아이들은 또래보다 문제 해결 능력이 더 뛰어난 경우가 많다.
학술|Because water expands when it freezes, ice can break rocks into smaller pieces.|물은 얼면 부피가 커지기 때문에 얼음이 바위를 작은 조각으로 쪼갤 수 있다.
학술|The printing press helped spread new ideas quickly across Europe in the fifteenth century.|인쇄기는 15세기 유럽 전역에 새로운 생각을 빠르게 퍼뜨리는 데 도움을 주었다.
학술|Some species of birds can recognize themselves in a mirror, which was once thought impossible.|어떤 새들은 거울 속 자신을 알아볼 수 있는데, 이는 한때 불가능하다고 여겨졌다.
학술|Urban areas are often warmer than the surrounding countryside because of buildings and roads.|도시 지역은 건물과 도로 때문에 주변 시골보다 더 따뜻한 경우가 많다.
학술|The study found that people remember information better when they explain it to someone else.|그 연구는 사람들이 다른 사람에게 설명할 때 정보를 더 잘 기억한다는 것을 발견했다.
학술|Early farmers learned to save the best seeds from each harvest to plant the next year.|초기 농부들은 매 수확에서 가장 좋은 씨앗을 남겨 다음 해에 심는 법을 배웠다.
학술|The ocean absorbs a large amount of heat, which helps keep the planet's temperature stable.|바다는 많은 열을 흡수해 지구의 온도를 안정적으로 유지하는 데 도움을 준다.
학술|Historians study old letters and diaries to understand how ordinary people lived.|역사학자들은 평범한 사람들이 어떻게 살았는지 이해하려고 옛 편지와 일기를 연구한다.
학술|Many desert animals are active at night to avoid the extreme heat of the day.|많은 사막 동물은 낮의 극심한 더위를 피하려고 밤에 활동한다.
학술|The discovery of penicillin changed medicine by making many infections easy to treat.|페니실린의 발견은 많은 감염을 쉽게 치료할 수 있게 하여 의학을 바꾸었다.
학술|Psychologists have found that small rewards can increase motivation in the short term.|심리학자들은 작은 보상이 단기적으로 동기를 높일 수 있다는 것을 발견했다.
학술|Rivers deposit sand and soil at their mouths, which can slowly create new land.|강은 하구에 모래와 흙을 쌓아 천천히 새로운 땅을 만들 수 있다.
학술|The architect designed the building to use natural light and reduce energy costs.|건축가는 자연광을 이용하고 에너지 비용을 줄이도록 건물을 설계했다.
학술|Some languages have disappeared because younger generations stopped speaking them.|어떤 언어들은 젊은 세대가 쓰지 않게 되면서 사라졌다.
학술|A healthy forest depends on fungi that help trees share water and nutrients.|건강한 숲은 나무들이 물과 양분을 나누도록 돕는 균류에 의존한다.
학술|The city grew rapidly after the railroad connected it to major ports.|철도가 주요 항구와 연결된 뒤 그 도시는 빠르게 성장했다.
학술|Researchers are testing whether a four-day work week can improve productivity.|연구자들은 주 4일 근무가 생산성을 높일 수 있는지 실험하고 있다.
학술|Comets are made of ice and dust, and they develop long tails as they approach the Sun.|혜성은 얼음과 먼지로 이루어져 있으며 태양에 가까워지면 긴 꼬리가 생긴다.
학술|The museum's new exhibit explains how ancient people made tools from stone.|박물관의 새 전시는 고대인들이 돌로 도구를 만든 방법을 설명한다.
학술|Advertising often works by connecting a product with a positive feeling or image.|광고는 흔히 제품을 긍정적인 느낌이나 이미지와 연결하는 방식으로 효과를 낸다.
`)

export const REPEAT_2_B = parseDictation(`
캠퍼스|I was wondering if you could look over my essay before I submit it.|제출하기 전에 제 에세이를 한번 봐 주실 수 있을까 해서요.
캠퍼스|The seminar has been moved to a larger room because so many people signed up.|신청한 사람이 너무 많아서 세미나가 더 큰 방으로 옮겨졌다.
캠퍼스|Make sure you cite every source you use, or the paper could be marked as plagiarism.|사용한 출처는 모두 밝혀야 해. 아니면 표절로 처리될 수 있어.
캠퍼스|I'm not sure whether I should take the advanced class or the regular one.|심화반을 들을지 일반반을 들을지 잘 모르겠어.
캠퍼스|If you can't attend the exam, you need to contact the professor beforehand.|시험에 참석할 수 없으면 미리 교수님께 연락해야 해.
캠퍼스|The campus shuttle doesn't run on holidays, so you'll have to take a taxi.|공휴일에는 캠퍼스 셔틀이 안 다녀서 택시를 타야 할 거야.
캠퍼스|I spent the whole weekend collecting data for my psychology experiment.|주말 내내 심리학 실험 데이터를 모았어.
캠퍼스|Our group finally agreed on a topic after arguing about it for an hour.|우리 조는 한 시간 동안 논쟁한 끝에 마침내 주제를 정했다.
캠퍼스|The professor posted the grades, but mine still says incomplete.|교수님이 성적을 올리셨는데 내 건 아직 미완료로 나와.
캠퍼스|You should talk to the financial aid office before the payment deadline.|납부 마감 전에 학자금 지원 사무실과 상담해야 해.
캠퍼스|I'd rather study in the morning when my mind is still fresh.|머리가 맑은 아침에 공부하는 게 더 좋아.
캠퍼스|The lab will be closed next week while they install new equipment.|새 장비를 설치하는 동안 다음 주에 실험실이 닫힌다.
캠퍼스|Could you tell me which building the history department is in?|역사학과가 어느 건물에 있는지 알려 주실 수 있나요?
캠퍼스|Since the class is so popular, it usually fills up on the first day.|그 수업은 인기가 많아서 보통 첫날에 마감된다.
캠퍼스|I didn't realize the reading was due today, so I only finished half.|읽기 과제가 오늘까지인 줄 몰라서 절반밖에 못 했어.
캠퍼스|The student council is collecting ideas for improving the cafeteria.|학생회가 학생 식당을 개선할 아이디어를 모으고 있다.
캠퍼스|You'll need to bring a laptop because the exam will be taken online.|시험은 온라인으로 보니까 노트북을 가져와야 해.
캠퍼스|My advisor suggested that I take fewer credits during my first semester.|지도 교수님은 첫 학기에 학점을 덜 들으라고 하셨다.
캠퍼스|There's a workshop on time management this Thursday in the student center.|이번 목요일 학생회관에서 시간 관리 워크숍이 있다.
캠퍼스|The library will charge a fee if you return the book after the due date.|반납일 이후에 책을 돌려주면 도서관이 연체료를 받는다.
캠퍼스|I'm thinking of joining a club so I can meet people outside my major.|전공 밖의 사람들을 만나려고 동아리에 들어갈까 생각 중이야.
캠퍼스|It would help a lot if you could share the slides from today's lecture.|오늘 강의 슬라이드를 공유해 주시면 정말 도움이 될 거예요.
일상|I've been meaning to call you, but I've been really busy with work.|전화하려고 했는데 일 때문에 정말 바빴어.
일상|If it doesn't rain tomorrow, let's have lunch outside in the park.|내일 비가 안 오면 공원에서 점심 먹자.
일상|The package was supposed to arrive yesterday, but it still hasn't come.|소포가 어제 오기로 했는데 아직 안 왔어.
일상|I'm trying to save money, so I've started cooking at home more often.|돈을 모으려고 집에서 요리를 더 자주 하기 시작했어.
일상|We got lost on the way because the map on my phone wasn't updated.|휴대폰 지도가 업데이트가 안 돼서 가는 길에 길을 잃었어.
일상|Would you mind keeping an eye on my bag while I go to the restroom?|화장실 다녀오는 동안 가방 좀 봐 주시겠어요?
일상|The hotel was nicer than the pictures, and the staff were very friendly.|호텔은 사진보다 좋았고 직원들도 아주 친절했어.
일상|I usually take a short walk after dinner to help me relax.|나는 보통 저녁 먹고 긴장을 풀려고 짧게 산책해.
일상|My laptop has been running slowly, so I might need to buy a new one.|노트북이 계속 느려서 새로 사야 할지도 몰라.
일상|Let me check my calendar, and I'll get back to you by tonight.|일정 확인하고 오늘 밤까지 다시 연락할게.
일상|The line at the post office was so long that I decided to come back later.|우체국 줄이 너무 길어서 나중에 다시 오기로 했어.
일상|I can't decide whether to buy the blue jacket or the gray one.|파란 재킷을 살지 회색 재킷을 살지 못 정하겠어.
일상|It's been a long time since I've seen my high school friends.|고등학교 친구들을 본 지 오래됐어.
일상|The restaurant only takes reservations for groups of six or more.|그 식당은 6명 이상 단체만 예약을 받는다.
일상|If you're free this weekend, we could go see that new movie.|이번 주말에 시간 되면 그 새 영화 보러 갈 수 있어.
일상|I accidentally deleted the photos, but luckily I had a backup.|실수로 사진을 지웠는데 다행히 백업이 있었어.
일상|My cousin just started a new job at a bank downtown.|사촌이 시내 은행에서 새 일을 막 시작했어.
일상|The weather forecast says it will snow heavily on Saturday night.|일기예보에서 토요일 밤에 눈이 많이 온대.
학술|Scientists use satellites to track changes in the size of polar ice sheets.|과학자들은 위성으로 극지방 빙상의 크기 변화를 추적한다.
학술|The ancient city was abandoned after a series of droughts destroyed its farms.|그 고대 도시는 연이은 가뭄이 농장을 망친 뒤 버려졌다.
학술|Some animals hibernate to save energy when food is hard to find in winter.|어떤 동물은 겨울에 먹이를 찾기 어려울 때 에너지를 아끼려고 겨울잠을 잔다.
학술|The novel was criticized at first, but it later became a classic.|그 소설은 처음엔 비판받았지만 나중에 고전이 되었다.
학술|Trade routes allowed goods and ideas to move between distant civilizations.|교역로 덕분에 물건과 생각이 멀리 떨어진 문명 사이를 오갔다.
학술|Sleep helps the brain organize the information we learn during the day.|잠은 뇌가 낮에 배운 정보를 정리하도록 돕는다.
학술|The researchers compared two groups of students who used different study methods.|연구자들은 서로 다른 공부법을 쓴 두 학생 집단을 비교했다.
학술|A small change in temperature can have a big effect on ocean ecosystems.|작은 온도 변화가 해양 생태계에 큰 영향을 줄 수 있다.
학술|Many early photographs took several minutes to capture a single image.|초기 사진 중 상당수는 한 장을 찍는 데 몇 분이 걸렸다.
학술|The government introduced the policy to reduce traffic in the city center.|정부는 도심 교통량을 줄이려고 그 정책을 도입했다.
학술|Certain plants release chemicals that keep insects from eating their leaves.|어떤 식물은 곤충이 잎을 먹지 못하게 하는 화학 물질을 내뿜는다.
학술|The lecture focused on how climate shaped the development of early cities.|강의는 기후가 초기 도시의 발달에 어떤 영향을 주었는지에 초점을 맞췄다.
학술|Earthquakes are most common along the edges of the plates that form the Earth's crust.|지진은 지각을 이루는 판의 가장자리를 따라 가장 흔하게 일어난다.
학술|Some economists believe that higher wages can actually increase productivity.|일부 경제학자는 임금이 오르면 오히려 생산성이 높아질 수 있다고 믿는다.
학술|The artist used bright colors to show the energy of city life.|그 화가는 도시 생활의 활기를 표현하려고 밝은 색을 썼다.
학술|Elephants communicate using low sounds that humans cannot hear.|코끼리는 사람이 들을 수 없는 낮은 소리로 소통한다.
학술|The experiment showed that plants grow faster when they receive more light.|실험은 식물이 빛을 더 많이 받으면 더 빨리 자란다는 것을 보여 주었다.
학술|Ancient Egyptians preserved their dead using a long and careful process.|고대 이집트인들은 길고 정성스러운 과정을 거쳐 죽은 사람을 보존했다.
학술|The moon's gravity causes the rise and fall of ocean tides.|달의 중력이 바다의 밀물과 썰물을 일으킨다.
학술|People who learn a musical instrument often improve their memory as well.|악기를 배우는 사람은 기억력도 좋아지는 경우가 많다.
학술|The bridge was designed to move slightly so that it wouldn't break in strong winds.|그 다리는 강한 바람에 부서지지 않도록 살짝 움직이게 설계되었다.
학술|Bacteria can become resistant to medicine if antibiotics are used too often.|항생제를 너무 자주 쓰면 세균이 약에 내성을 갖게 될 수 있다.
학술|In some cultures, older people are respected as the most important source of knowledge.|어떤 문화에서는 노인이 가장 중요한 지식의 원천으로 존중받는다.
학술|The population of the city doubled within twenty years after the factory opened.|공장이 생긴 뒤 20년 만에 그 도시의 인구가 두 배가 되었다.
학술|Coral can lose its color when the water around it becomes too warm.|주변 바닷물이 너무 따뜻해지면 산호가 색을 잃을 수 있다.
학술|The author argues that technology has changed the way we form friendships.|저자는 기술이 우리가 우정을 맺는 방식을 바꾸었다고 주장한다.
학술|Volcanic soil is often very rich, which is why many farms are found near volcanoes.|화산 토양은 매우 비옥한 경우가 많아서 화산 근처에 농장이 많다.
학술|The professor explained that most stars are much farther away than they appear.|교수는 대부분의 별이 보이는 것보다 훨씬 멀리 있다고 설명했다.
학술|Migrating birds can sense the Earth's magnetic field to find their direction.|철새는 지구의 자기장을 느껴 방향을 찾을 수 있다.
학술|Writing systems developed so that people could keep records of trade and taxes.|문자 체계는 사람들이 거래와 세금을 기록하려고 발달했다.
학술|Recycling paper uses less energy than making new paper from trees.|종이를 재활용하는 것은 나무로 새 종이를 만드는 것보다 에너지가 덜 든다.
학술|The survey showed that most students prefer classes that include group discussion.|설문 조사는 대부분의 학생이 조별 토론이 있는 수업을 선호한다는 것을 보여 주었다.
`)

export const RESPONSES_2_B = parseResponses(`
Do you know if the library has a copy of this textbook?|도서관에 이 교과서가 있는지 알아?|You could check the online catalog.|Yes, I know the library.|I copied my notes.|The textbook is expensive.|정보를 묻는 말에 직접 답하지 않고 확인 방법을 알려 주는 답도 정답이 될 수 있어요.
Why don't we split the presentation into three parts?|발표를 세 부분으로 나누는 게 어때?|Good idea. I'll take the introduction.|Because it's too long.|I split my pants.|There are three people.|Why don't we ~는 제안이에요. Because로 답하면 함정이에요.
I heard the professor is retiring after this semester.|교수님이 이번 학기 끝나고 은퇴하신대.|Really? Who's going to teach the course?|He was tired yesterday.|The semester is long.|I'm not retiring.|소식에는 놀라며 되묻는 반응이 자연스러워요.
Wouldn't it be faster to take the highway?|고속도로로 가는 게 더 빠르지 않을까?|Not at this hour. There's always a traffic jam.|Yes, it was fast.|The highway is long.|I'd like to take it.|부정 의문문 제안에는 상황을 들어 동의하거나 반대해요.
Have you decided which internship to accept?|어느 인턴십을 받을지 정했어?|I'm leaning toward the one in Seattle.|I decided yesterday.|Internships are useful.|I accept your apology.|아직 고민 중이라는 '~쪽으로 기울어'가 자연스러운 답이에요.
How did your job interview turn out?|면접 결과는 어떻게 됐어?|They offered me the position yesterday.|I turned left at the corner.|It was on the third floor.|The interviewer wore a suit.|turn out은 '결과가 ~로 되다'라는 뜻이에요. 결과를 말하는 답이 자연스러워요.
Shouldn't we wait for the others before we start?|다른 사람들 기다렸다가 시작해야 하지 않을까?|They said to start without them.|Yes, we started.|The others are students.|I'm waiting for the bus.|부정 의문문에는 사정을 설명하는 답이 자연스러워요.
The deadline for the scholarship has been extended.|장학금 마감이 연장됐어.|Great, that gives me time to revise my essay.|It's a long deadline.|The scholarship is big.|I extended my stay.|좋은 소식에는 그로 인한 결과를 말하는 반응이 자연스러워요.
Where should I submit my lab report?|실험 보고서를 어디에 내야 해?|There's a box outside the professor's office.|I submitted it yesterday.|The report is ten pages.|In the morning.|Where는 장소를 물어요.
Would you be willing to tutor a first-year student?|1학년 학생 과외를 해 줄 수 있을까?|It depends on how many hours a week.|I was a first-year student.|The tutor is kind.|Yes, I willed it.|부탁에 조건을 붙이는 답이 자주 정답이에요.
I can't make it to the meeting this afternoon.|오늘 오후 회의에 못 갈 것 같아.|No problem. I'll send you the notes.|I made it myself.|The meeting is at two.|It's this afternoon.|불참 소식에는 대안을 제시하는 답이 자연스러워요.
What was your impression of the new manager?|새 매니저 첫인상 어땠어?|She seems organized and easy to talk to.|I was impressed by the printer.|The manager is new.|At the staff meeting.|impression은 '인상'이에요. 사람에 대한 느낌을 말하면 돼요.
Is the computer lab usually crowded in the evening?|저녁에 컴퓨터실이 보통 붐벼?|Only during exam weeks.|The computer is new.|I usually go in the morning.|It crowded the room.|빈도나 조건을 덧붙인 답이 자연스러워요.
Why was the field trip postponed?|현장 학습이 왜 연기됐어?|The weather forecast called for heavy rain.|It's next Friday.|We went to the museum.|Yes, it was postponed.|Why 질문에는 이유를 말해요.
Could you recommend a good book on economics?|경제학 좋은 책 추천해 줄 수 있어?|Sure. What level are you looking for?|I read it yesterday.|Economics is difficult.|Yes, I could.|추천 요청에 되물어 조건을 확인하는 답이 자연스러워요.
I'm thinking about dropping my chemistry class.|화학 수업을 취소할까 생각 중이야.|Have you talked to your advisor about it?|I dropped my phone.|Chemistry is a science.|The class is full.|고민에는 조언하는 답이 자연스러워요.
Didn't you say the cafe closes at eight?|카페 8시에 닫는다고 하지 않았어?|They changed their hours last week.|Yes, I said it.|The cafe is near.|I closed the door.|부정 의문문에는 바뀐 사실을 알려 주는 답이 자연스러워요.
How long will it take to fix my laptop?|노트북 고치는 데 얼마나 걸려요?|We should have it ready by Thursday.|It's a new laptop.|It costs fifty dollars.|I fixed it myself.|How long은 시간을 물어요. 완료 시점으로 답할 수 있어요.
Which section of the course are you in?|그 과목 몇 분반이야?|The Tuesday and Thursday one.|I'm in the library.|The course is hard.|Section three of the book.|Which section은 분반을 물어요.
The heater in my room hasn't been working since Monday.|방 난방기가 월요일부터 안 돼.|You should file a request with housing services.|It's very hot.|Monday was cold.|I'm working on Monday.|문제 상황에는 해결 방법을 알려 주는 답이 자연스러워요.
Are you going to the career fair tomorrow?|내일 취업 박람회 가?|I'm planning to, if I finish my paper.|It was a fair game.|Tomorrow is Friday.|I went last year.|조건을 붙인 계획으로 답할 수 있어요.
Who's responsible for booking the room?|방 예약은 누가 담당해?|I think Jenny said she'd handle it.|The room is booked.|It's a big room.|I'm responsible.|Who 질문에 '~가 하겠다고 한 것 같아'처럼 답해요.
How come you're not taking the bus today?|오늘은 왜 버스 안 타?|My friend offered me a ride.|The bus comes at eight.|I took it yesterday.|By bus.|How come은 why와 같은 뜻으로 이유를 물어요.
Would it be possible to change my exam date?|시험 날짜를 바꿀 수 있을까요?|Only if you have a medical reason.|The exam is hard.|I changed my mind.|It's next week.|요청에 조건을 다는 답이 자주 정답이에요.
I wonder why the professor canceled class.|교수님이 왜 수업을 취소하셨는지 궁금해.|She's presenting at a conference this week.|The class is canceled.|I wonder too much.|It's a big class.|궁금증에는 이유를 알려 주는 답이 자연스러워요.
Do you have time to review my resume?|내 이력서 봐 줄 시간 있어?|I can look at it after lunch.|I reviewed the movie.|Time flies.|It's a long resume.|부탁에는 가능한 시간을 말하는 답이 자연스러워요.
Where did you hear about the job opening?|그 채용 공고 어디서 들었어?|It was posted on the department website.|I opened the window.|I heard a noise.|In the morning.|Where did you hear는 정보의 출처를 물어요.
Is it okay to bring a friend to the workshop?|워크숍에 친구 데려가도 돼?|As long as they register online first.|Yes, my friend is nice.|The workshop is free.|I brought it.|허락 질문에 조건을 붙인 답이 자주 정답이에요.
Why don't you apply for the research assistant position?|연구 조교 자리에 지원해 보는 게 어때?|I'm not sure I have enough experience.|Because I applied.|The position is open.|I'm a research student.|제안에 망설이는 이유를 말하는 답도 정답이 될 수 있어요.
The library's printers are all out of order.|도서관 프린터가 다 고장 났어.|Then let's use the one in the computer lab.|I ordered a book.|The printers are new.|I printed my order.|문제에는 대안을 제시해요. out of order(고장)와 order(주문)는 함정이에요.
How often do you meet with your study group?|스터디 그룹은 얼마나 자주 만나?|Twice a week, usually on weekends.|For two hours.|With five people.|In the library.|How often은 빈도를 물어요.
Have you finished the survey for the class?|수업 설문 다 했어?|I'm still collecting responses.|The survey was long.|I finished the class.|Yes, I surveyed it.|진행 중이라는 답이 자연스러워요.
What's the fastest way to get to the airport?|공항까지 가장 빠른 방법이 뭐야?|The express train, definitely.|The airport is big.|It takes an hour.|I fly fast.|What's the way는 방법을 물어요.
I'm not sure I understood today's lecture.|오늘 강의를 이해했는지 모르겠어.|Why don't we go over it together?|I'm sure you're right.|The lecture was today.|I understood him.|걱정에는 함께하자는 제안이 자연스러워요.
Does the professor accept late assignments?|교수님이 늦은 과제 받아 주셔?|Only with a good excuse.|He assigned it late.|Yes, it's late.|The professor is nice.|조건을 붙인 답이 자연스러워요.
Can you believe how much the rent has gone up?|월세가 얼마나 올랐는지 믿겨져?|I know. I might have to find a roommate.|I believe in you.|The rent is due.|I went up the stairs.|불평에는 공감하며 대책을 말하는 답이 자연스러워요.
Would you rather present first or last?|발표를 먼저 할래, 마지막에 할래?|I'd prefer to get it over with first.|Yes, I would.|The presentation is long.|I was the last one.|A or B 질문에는 하나를 골라요.
When are you planning to graduate?|언제 졸업할 계획이야?|Hopefully next spring.|I graduated from high school.|The plan is good.|At the ceremony.|When은 시점을 물어요.
I left my charger in the classroom.|강의실에 충전기를 두고 왔어.|The building should still be open.|I'm in charge.|The classroom is big.|I left early.|문제 상황에 도움이 되는 정보를 주는 답이 자연스러워요.
Who's going to replace Professor Lee next semester?|다음 학기에 이 교수님 대신 누가 와?|They haven't announced it yet.|He's a great professor.|Next semester starts in March.|I replaced my phone.|아직 모른다는 답도 정답이 될 수 있어요.
Should I print the paper or submit it online?|논문을 출력할까, 온라인으로 낼까?|The syllabus says online only.|Yes, you should.|The paper is printed.|I submitted it.|A or B 질문에는 근거를 들어 하나를 골라요.
Why is the parking lot so empty today?|오늘 주차장이 왜 이렇게 비었어?|It's a holiday for most staff.|I parked over there.|It's a big lot.|Yes, it's empty.|Why 질문에는 이유를 말해요.
Could you speak up a little? I can't hear you.|좀 크게 말해 줄래? 안 들려.|Sorry, is this better?|I heard it yesterday.|I speak English.|It's a little loud.|요청에 바로 반응하는 답이 자연스러워요.
How was the conference in Chicago?|시카고 학회 어땠어?|Very useful. I met a lot of researchers.|It was in Chicago.|I flew there.|Last weekend.|How was ~는 느낌이나 평가를 물어요.
Isn't the assignment due on Monday?|과제 월요일까지 아니야?|The professor gave us until Wednesday.|Yes, I signed it.|Monday is busy.|The assignment is easy.|부정 의문문에는 바뀐 사실로 답해요.
What should I do if I lose my student ID?|학생증 잃어버리면 어떻게 해야 해?|Go to the main office and request a new one.|I lost it yesterday.|It's my ID.|It's free.|What should I do는 해결 방법을 물어요.
Is anyone using this computer?|이 컴퓨터 누가 쓰고 있어요?|I'm just about to leave, so go ahead.|It's a new computer.|I used it yesterday.|Anyone can use it.|여부를 묻는 질문에 상황을 설명하는 답이 자연스러워요.
I've been offered a job, but it's in another city.|일자리를 제안받았는데 다른 도시야.|That's a big decision. What does it pay?|I'm in the city.|I offered him a job.|It's a good city.|중요한 소식에는 공감하고 되묻는 반응이 자연스러워요.
How many credits are you taking this term?|이번 학기 몇 학점 들어?|Fifteen, which is the usual amount.|I took my credit card.|The term is long.|Three classes ago.|How many는 수를 물어요.
Do you think it will rain during the outdoor concert?|야외 공연 중에 비 올 것 같아?|They said there's a small chance.|I like the concert.|It rained yesterday.|I think so, it's outside.|예보를 근거로 답하는 것이 자연스러워요.
Why is the professor's office door closed?|교수님 연구실 문이 왜 닫혀 있어?|Office hours ended at three.|The door is brown.|I closed my book.|Yes, it's closed.|Why 질문에는 이유를 말해요.
Would you like me to save you a seat?|자리 맡아 줄까?|That would be great. I'll be ten minutes late.|I saved some money.|The seat is blue.|Yes, I sat down.|제안에는 고마워하며 상황을 덧붙이는 답이 자연스러워요.
Where can I find information about study abroad programs?|유학 프로그램 정보는 어디서 찾을 수 있어?|The international office has brochures.|I studied abroad last year.|It's a good program.|Next semester.|Where는 장소를 물어요.
The bus driver said this route doesn't go downtown anymore.|버스 기사가 이 노선은 이제 시내에 안 간대.|Then we'd better take the subway.|The driver is kind.|I went downtown.|The route is long.|문제에 대안을 제시하는 답이 자연스러워요.
Have you seen the new schedule for the final exams?|기말고사 새 일정 봤어?|Yes, and mine are all in the same week.|I saw the exam.|The schedule is final.|I'll see you later.|봤다고 답하며 관련 정보를 덧붙여요.
Do you mind if I record the lecture?|강의 녹음해도 될까요?|Not at all, but please don't share it online.|I don't mind the lecture.|It's a long lecture.|I recorded a song.|Do you mind if ~에는 Not at all이 허락이에요.
How much longer will the construction take?|공사가 얼마나 더 걸려요?|It should be finished by next month.|The construction is loud.|It's a long building.|They started in May.|How much longer는 남은 시간을 물어요.
I don't think I can finish the report by tomorrow.|내일까지 보고서를 못 끝낼 것 같아.|Ask the manager for an extra day.|I finished the report.|Tomorrow is Friday.|I think so too.|걱정에는 해결책을 제시하는 답이 자연스러워요.
Who should I contact about changing my dorm room?|기숙사 방을 바꾸려면 누구에게 연락해야 해?|Your resident advisor is the best person to ask.|The dorm is big.|I changed my room.|In the evening.|Who 질문에는 사람으로 답해요.
What made you choose this university?|왜 이 대학을 골랐어?|Mainly its strong engineering program.|I chose it last year.|It's a big university.|I made a choice.|What made you ~는 이유를 물어요.
Are we supposed to read the whole book for next week?|다음 주까지 책 전체를 읽어야 해?|Just the first four chapters.|Yes, it's a good book.|I read it last week.|We are supposed to go.|범위를 정확히 알려 주는 답이 자연스러워요.
Can I get a refund if I drop the course?|수강 취소하면 환불받을 수 있어요?|Only within the first two weeks.|I dropped my book.|The course is popular.|Yes, I can get it.|조건을 붙인 답이 자연스러워요.
Why did the store close so early?|가게가 왜 그렇게 일찍 닫았어?|They're taking inventory tonight.|At six o'clock.|It's a small store.|I closed early.|Why 질문에는 이유를 말해요.
Should we take a taxi or walk?|택시 탈까, 걸어갈까?|It's only ten minutes, so let's walk.|Yes, we should.|The taxi was yellow.|I walked yesterday.|A or B 질문에는 근거를 들어 하나를 골라요.
I just got my test results back.|방금 시험 결과 받았어.|And? How did you do?|The test was on Monday.|I got back home.|The results are back.|소식에는 결과를 묻는 반응이 자연스러워요.
Is the gym open during the holiday?|체육관 연휴에도 열어?|Only in the mornings.|I went to the gym.|The holiday is long.|It's open to students.|조건을 붙인 답이 자연스러워요.
What's the main point of the article?|그 기사의 요점이 뭐야?|That social media affects how we sleep.|It's a long article.|I read it yesterday.|The point is sharp.|요점을 물었으니 내용으로 답해요.
How about meeting at the cafe instead of the library?|도서관 말고 카페에서 만나는 게 어때?|That works for me. It's closer anyway.|I met him at the library.|The cafe is expensive.|Instead of coffee.|제안에 동의하며 이유를 덧붙이는 답이 자연스러워요.
Where did you get those concert tickets?|그 공연 표 어디서 구했어?|A friend had two extra.|I got them yesterday.|The concert is on Friday.|They cost a lot.|Where did you get은 출처를 물어요.
Do you think the professor will curve the grades?|교수님이 성적을 상대 평가로 조정하실까?|She did last year, so probably.|The grades are high.|I think the test is hard.|Yes, it curves.|근거를 들어 추측하는 답이 자연스러워요.
I can't figure out how to use this software.|이 프로그램 쓰는 법을 모르겠어.|There's a tutorial video on the website.|I figured it out.|The software is new.|I can use it.|도움이 되는 정보를 주는 답이 자연스러워요.
How soon do you need the documents?|서류가 얼마나 빨리 필요해요?|By the end of the week, if possible.|They are important documents.|I need them.|In the office.|How soon은 기한을 물어요.
Why do you always sit in the front row?|왜 항상 맨 앞줄에 앉아?|I can concentrate better there.|The front row is full.|I sat there yesterday.|Because it's a row.|Why 질문에는 이유를 말해요.
Would you like to see the menu again?|메뉴 다시 보시겠어요?|Yes, I think I'll order dessert.|The menu is long.|I saw it again.|I'd like a table.|권유에 응하며 이유를 말하는 답이 자연스러워요.
Were you able to get the book you needed?|필요했던 책 구했어?|Someone had already checked it out.|I needed a book.|The book is heavy.|I was able to read.|구하지 못한 사정을 설명하는 답이 자연스러워요.
Would you rather take the morning section or the evening one?|아침 반 들을래, 저녁 반 들을래?|The morning one, since I work at night.|I'd rather not.|The section is full of rooms.|It's eight in the morning.|Would you rather A or B?는 선택을 물어요. 하나를 고르고 이유를 붙이면 좋아요.
Have you decided which topic you're writing about?|어떤 주제로 쓸지 정했어?|I'm still choosing between two ideas.|I wrote it with a pen.|The topic is decided by people.|Yes, I'm writing a letter to my friend about it.|아직 못 정했다는 답도 자연스러운 응답이에요.
Do you happen to know when the shuttle leaves?|혹시 셔틀 언제 출발하는지 알아?|Every twenty minutes from the main gate.|It happened yesterday.|I know the shuttle driver.|Yes, I happen to.|Do you happen to know ~?는 공손하게 정보를 묻는 말이에요. 시간 정보로 답해요.
I can't believe how crowded the gym is today.|오늘 헬스장 정말 붐비네.|It's always like this at the start of the year.|I believe in the gym.|The gym is a building.|Crowds are loud.|놀람을 나타내는 말에는 이유를 짐작해 주는 반응이 자연스러워요.
`)

export const SENTENCES_2_B = parseSentences(`
What did the professor say about the final exam?|She said it would cover the whole semester.|학기 전체 범위가 나온다고 하셨어.|says
Why are you studying in the library so late?|I have to finish a paper that is due tomorrow.|내일 마감인 논문을 끝내야 해.|which
How did you prepare for the interview?|I practiced answering questions with my roommate.|룸메이트와 질문에 답하는 연습을 했어.|answer
Do you know where the meeting is?|I think it will be held in the main hall.|대강당에서 열릴 것 같아.|hold
What would you do if you missed the bus?|I would probably call a taxi.|아마 택시를 부를 거야.|will
Why did you choose to major in biology?|I have always been interested in how living things work.|생물이 어떻게 작동하는지 늘 관심이 있었어.|interesting
Have you finished the group project yet?|We still need to write the conclusion.|아직 결론을 써야 해.|already
What is the hardest part of studying abroad?|The hardest part is being away from my family.|가족과 떨어져 있는 게 가장 힘들어.|harder
How long have you been working at the cafe?|I have been working there for about a year.|거기서 일한 지 1년쯤 됐어.|since
Can you tell me why the class was canceled?|The professor had to attend a conference.|교수님이 학회에 가셔야 했대.|attends
What did you learn from the experiment?|We learned that temperature affects the reaction.|온도가 반응에 영향을 준다는 걸 배웠어.|effects
Why didn't you apply for the scholarship?|I didn't realize the deadline had already passed.|마감이 이미 지난 줄 몰랐어.|past
Where should we hold the welcome party?|The student lounge would be big enough for everyone.|학생 라운지면 모두 들어갈 만큼 넓을 거야.|enough big
How do you usually take notes in class?|I type them on my laptop during the lecture.|강의 중에 노트북으로 쳐.|while
What did you think of the novel we read?|The ending was more surprising than I expected.|결말이 예상보다 더 놀라웠어.|most
Why are you moving out of the dormitory?|I found an apartment that is closer to my job.|직장에서 더 가까운 아파트를 찾았어.|close
Is it difficult to get into that program?|Only a few students are accepted each year.|매년 몇 명만 합격해.|little
What should I do before the lab tomorrow?|You should read the safety guidelines carefully.|안전 수칙을 꼼꼼히 읽어야 해.|careful
How was your summer internship?|It gave me a lot of practical experience.|실무 경험을 많이 쌓았어.|experiences
Why do you prefer online classes?|They allow me to study at my own pace.|내 속도에 맞춰 공부할 수 있어.|allows
What happened to your phone?|I dropped it while I was getting off the bus.|버스에서 내리다가 떨어뜨렸어.|during
Who told you about the job opening?|My advisor mentioned it after our meeting.|지도 교수님이 면담 후에 말해 주셨어.|mention
How can I improve my speaking skills?|You should practice speaking English every day.|매일 영어로 말하는 연습을 해야 해.|speak
What is the topic of your research paper?|I am writing about how sleep affects memory.|잠이 기억에 미치는 영향에 대해 써.|effect
When will the results be announced?|They will be posted on the website next week.|다음 주에 웹사이트에 올라올 거야.|posting
Why is the cafeteria so crowded today?|They are serving a special lunch for the festival.|축제라서 특별 점심을 줘.|serve
Have you ever been late for an exam?|I was late once because my alarm did not go off.|알람이 안 울려서 한 번 늦었어.|went
What do you plan to do after graduation?|I am hoping to work for an international company.|국제적인 회사에서 일하고 싶어.|hope
Why did the experiment fail?|We forgot to measure the temperature at the start.|처음에 온도를 재는 걸 잊었어.|measuring
How do you manage your time during exams?|I make a schedule and stick to it.|일정을 짜고 그대로 지켜.|sticks
Can you explain what the article was about?|It was about the effects of social media on teenagers.|소셜 미디어가 십 대에게 미치는 영향에 관한 거였어.|affect
What did you like most about the city?|I liked how easy it was to get around by train.|기차로 다니기 쉬운 게 좋았어.|easily
Why are you taking so many classes this term?|I want to graduate one semester early.|한 학기 일찍 졸업하고 싶어.|earlier
Where did you find that information?|I found it in a report published last year.|작년에 나온 보고서에서 찾았어.|publishing
How was the guest lecture on climate change?|It made me think about my own habits.|내 습관에 대해 생각하게 했어.|thinking
Do you think the bookstore is still open?|It usually stays open until nine on weekdays.|평일에는 보통 9시까지 열어.|by
What would you change about this course?|I would add more time for group discussion.|조별 토론 시간을 더 넣을 거야.|will
Why did you decide to learn Spanish?|I am planning to travel around South America.|남미를 여행할 계획이야.|plan
How did your team solve the problem?|We divided the work into smaller tasks.|일을 작은 과제로 나눴어.|divide
Is the professor strict about attendance?|She takes attendance at the beginning of every class.|수업마다 처음에 출석을 불러.|begin
What should I bring to the job interview?|You should bring a few copies of your resume.|이력서 몇 부를 가져가야 해.|little
Why was the road closed this morning?|A truck broke down in the middle of the bridge.|트럭이 다리 한가운데서 고장 났어.|broken
What is the best way to prepare for the TOEFL?|Taking practice tests under real conditions helps a lot.|실제 조건에서 모의고사를 보는 게 많이 도움 돼.|help
How long did it take you to finish the essay?|It took me almost three days to finish it.|끝내는 데 거의 사흘 걸렸어.|takes
Why are you so interested in history?|I enjoy learning how people lived in the past.|옛날 사람들이 어떻게 살았는지 배우는 게 즐거워.|enjoying
Did you get the email from the department?|I have not checked my inbox since yesterday.|어제부터 메일함을 확인 안 했어.|for
What was the most useful thing you learned?|I learned how to organize my ideas clearly.|생각을 분명하게 정리하는 법을 배웠어.|clear
Why do you think the store closed down?|It could not compete with the larger chains.|더 큰 체인점과 경쟁할 수 없었어.|couldn't
How do you feel about the new policy?|I think it will make the campus safer.|캠퍼스가 더 안전해질 것 같아.|safe
Where are you going to stay in New York?|I am staying with a friend who lives in Brooklyn.|브루클린에 사는 친구 집에 묵어.|which
What made the presentation so successful?|The speaker used clear examples that everyone understood.|연사가 모두가 이해하는 분명한 예를 썼어.|clearly
Why did you leave the party so early?|I had to wake up early for work the next day.|다음 날 일 때문에 일찍 일어나야 했어.|woke
Have you decided where to live next year?|I am thinking about sharing an apartment with two friends.|친구 두 명이랑 아파트를 같이 쓸까 생각 중이야.|share
What is the main reason for the price increase?|The cost of materials has gone up a lot.|재료비가 많이 올랐어.|went
How did you become interested in photography?|My grandfather gave me his old camera.|할아버지가 옛날 카메라를 주셨어.|gives
Why should I join the student council?|It is a great way to meet people and gain experience.|사람을 만나고 경험을 쌓기 좋은 방법이야.|gaining
What did you do when you got lost?|I asked a police officer for directions.|경찰관에게 길을 물었어.|direction
How often should I water this plant?|You only need to water it once a week.|일주일에 한 번만 주면 돼.|twice
What are the benefits of living on campus?|You can walk to class and save money on transportation.|수업에 걸어갈 수 있고 교통비를 아낄 수 있어.|saving
Why did the company hire more workers?|They received more orders than they expected.|예상보다 주문을 많이 받았어.|receive
What did the doctor recommend?|He recommended that I get more exercise.|운동을 더 하라고 권하셨어.|recommends
How can we reduce the noise in the dorm?|We could set quiet hours after ten at night.|밤 10시 이후를 조용한 시간으로 정할 수 있어.|before
Why didn't the experiment work the second time?|Someone had changed the settings on the machine.|누군가 기계 설정을 바꿔 놨었어.|change
What do you usually do to relax?|I like to listen to music while I go for a walk.|산책하면서 음악 듣는 걸 좋아해.|during
Why are you saving money this year?|I want to study abroad after I graduate.|졸업 후에 유학 가고 싶어.|graduated
How did the city change after the new subway opened?|It became much easier for people to commute.|사람들이 통근하기 훨씬 쉬워졌어.|easy
What will you do if the flight is canceled?|I will try to book another flight the same day.|같은 날 다른 비행기를 예약해 볼 거야.|would
Where did you learn to speak English so well?|I lived in Canada for three years as a child.|어릴 때 캐나다에서 3년 살았어.|during
Why do you think reading is important?|It helps us understand people who are different from us.|우리와 다른 사람들을 이해하도록 도와줘.|helping
What was the result of the survey?|Most students wanted longer library hours.|대부분의 학생이 도서관 시간을 늘리길 원했어.|long
How do you stay motivated when studying alone?|I set small goals and reward myself.|작은 목표를 세우고 나에게 보상을 줘.|rewards
`)
