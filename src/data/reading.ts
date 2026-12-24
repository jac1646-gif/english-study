/**
 * 리딩 연습 문제 (2026년 개정 토플 형식, 모두 직접 작성).
 *   단어 완성(Complete the Words) · 실용문(Read in Daily Life) · 학술 지문(Read an Academic Passage)
 * 원고에는 정답을 첫 번째 보기로 적는다 (자리는 q()가 섞는다).
 */
import type { ReadingSet } from './mockTests'
import { blanks, q, vocab } from './quizKit'

export interface ReadingItem {
  id: string
  level: 1 | 2
  /** 목록·오답 노트에 보이는 이름 */
  name: string
  set: ReadingSet
  /** 지문 요지 (채점 뒤에 보여 준다) */
  ko: string
  vocab: { en: string; ko: string }[]
}

const W = (id: string, level: 1 | 2, name: string, text: string, ko: string, v: string): ReadingItem => ({
  id, level, name, set: { kind: 'words', text: blanks(text) }, ko, vocab: vocab(v),
})

type Daily = Extract<ReadingSet, { kind: 'daily' }>
const D = (id: string, level: 1 | 2, name: string, set: Omit<Daily, 'kind'>, ko: string, v: string): ReadingItem => ({
  id, level, name, set: { kind: 'daily', ...set }, ko, vocab: vocab(v),
})

type Academic = Extract<ReadingSet, { kind: 'academic' }>
const A = (id: string, level: 1 | 2, name: string, set: Omit<Academic, 'kind'>, ko: string, v: string): ReadingItem => ({
  id, level, name, set: { kind: 'academic', ...set }, ko, vocab: vocab(v),
})

/* ───────────────────────── 단어 완성 ───────────────────────── */

export const READING_WORDS: ReadingItem[] = [
  W('rw01', 1, '꿀벌의 춤',
    'Honeybees have a surprising way of sharing information about food. When a *bee *finds a *good group *of flowers, *it returns *to the hive *and performs a *special *dance. The *direction of the dance tells the other bees where to fly. In this way, the whole colony can save time and energy.',
    '꿀벌은 꽃을 찾으면 벌집으로 돌아와 춤을 추고, 춤의 방향으로 먹이의 위치를 알려 준다.',
    'share=나누다; return to=~로 돌아가다; hive=벌집; perform=하다, 공연하다; colony=(벌의) 무리'),
  W('rw02', 1, '우리가 잠을 자는 이유',
    'Sleep is not simply a time when the body rests. During *the night, *the brain *sorts through *new information *and stores *important memories. *People who *do not *sleep enough *often find it hard to concentrate. For this reason, doctors advise students to sleep well before an exam.',
    '잠자는 동안 뇌는 새 정보를 정리하고 중요한 기억을 저장한다. 그래서 시험 전에는 잘 자야 한다.',
    'rest=쉬다; sort through=~을 정리하다; store=저장하다; concentrate=집중하다; advise A to=A에게 ~하라고 조언하다'),
  W('rw03', 1, '사막의 식물',
    'Deserts receive very little rain, yet many plants live there. Some *plants have *long roots *that reach *water deep *under the *ground. Others *store water *in thick *stems and *use it during dry months. These special features allow them to survive in one of the hardest environments on Earth.',
    '사막 식물은 긴 뿌리로 지하수를 찾거나 두꺼운 줄기에 물을 저장해서 살아남는다.',
    'root=뿌리; reach=닿다; store=저장하다; stem=줄기; feature=특징; survive=살아남다'),
  W('rw04', 1, '종이의 역사',
    'Paper was first made in China about two thousand years ago. Before *that, people *wrote on *materials such *as wood, *stone, and *silk. Paper *was lighter *and cheaper, *so more *people could own books. Over time, the skill of making paper spread to the rest of the world.',
    '종이는 약 2천 년 전 중국에서 처음 만들어졌고, 가볍고 싸서 책이 널리 퍼지게 했다.',
    'material=재료; such as=~ 같은; silk=비단; over time=시간이 지나면서; spread to=~로 퍼지다'),
  W('rw05', 1, '화산이 만드는 땅',
    'Volcanoes are often seen only as a danger to people. However, *they can *also create *new land. *When hot *lava flows *into the *sea, it *cools quickly *and becomes *hard rock. Many islands in the Pacific Ocean were formed through this slow and powerful process.',
    '화산은 위험하지만 용암이 바다에서 식어 단단한 바위가 되면서 새 땅을 만들기도 한다.',
    'volcano=화산; create=만들다; flow into=~로 흘러들다; cool=식다; form=형성하다; process=과정'),
  W('rw06', 1, '도시의 나무',
    'Trees make a city more than just beautiful. In *summer, their *leaves give *shade and *keep the *streets cool. *They also *clean the *air by *catching dust *and smoke. Because of these benefits, many cities now plant thousands of new trees every year.',
    '도시의 나무는 그늘을 주고 공기를 깨끗하게 하므로 많은 도시가 나무를 더 심고 있다.',
    'shade=그늘; dust=먼지; smoke=연기; benefit=이점; plant=심다'),
  W('rw07', 1, '음악과 뇌',
    'Learning to play an instrument is good exercise for the brain. A *player must *read notes, *move both *hands, and *listen carefully *at the *same time. *Studies show *that this *practice can improve memory and attention. Even adults who begin late in life can enjoy these effects.',
    '악기 연주는 악보 읽기·손 움직임·듣기를 동시에 하게 해서 기억력과 집중력을 높인다.',
    'instrument=악기; note=음표; at the same time=동시에; improve=향상시키다; attention=집중력; effect=효과'),
  W('rw08', 1, '달과 바다',
    'The level of the sea rises and falls every day. These *changes, called *tides, are *mainly caused *by the *moon. Its *gravity pulls *the water *toward it, *making the *sea level higher in some places. Fishermen have studied this pattern for centuries in order to plan their work.',
    '바닷물이 매일 오르내리는 조수는 주로 달의 중력 때문에 생긴다.',
    'rise=오르다; tide=조수; be caused by=~ 때문에 생기다; gravity=중력; pull=당기다; in order to=~하기 위해'),
  W('rw09', 2, '박물관의 역할',
    'Museums were once places where wealthy families displayed their private treasures. Today, *most museums *are open *to the *public and *focus on *education. They *preserve objects *from the *past and *help visitors understand different cultures. Many also offer digital collections so that people anywhere can explore them.',
    '예전 박물관은 부자의 보물을 보여 주는 곳이었지만, 오늘날은 대중 교육과 문화 보존에 집중한다.',
    'wealthy=부유한; display=전시하다; focus on=~에 집중하다; preserve=보존하다; explore=탐험하다, 살펴보다'),
  W('rw10', 2, '습관의 형성',
    'Psychologists define a habit as an action that people perform with little thought. Habits *develop when a *behavior *is repeated *in the *same situation. *Over time, *the brain *uses less *energy to *control it. Understanding this process can help people replace harmful routines with healthier ones.',
    '습관은 같은 상황에서 행동을 반복할 때 생기며, 뇌가 점점 적은 에너지로 그 행동을 한다.',
    'define A as B=A를 B로 정의하다; behavior=행동; repeat=반복하다; replace A with B=A를 B로 바꾸다; routine=일상적인 습관'),
  W('rw11', 2, '산호초',
    'Coral reefs cover only a small part of the ocean floor. Even *so, they *provide food *and shelter *for a *large number *of sea *creatures. When *the water *becomes too *warm, corals lose their color and may die. Scientists are therefore searching for species that can adapt to higher temperatures.',
    '산호초는 많은 바다 생물의 집이지만 수온이 오르면 색을 잃고 죽을 수 있다.',
    'provide=제공하다; shelter=보금자리; creature=생물; species=(생물의) 종; adapt to=~에 적응하다'),
  W('rw12', 2, '물물교환에서 화폐로',
    'Early societies exchanged goods directly without using money. A *farmer, for *example, might *trade grain *for tools. *This system *worked only *when both *sides wanted *what the *other had. The invention of coins solved this problem because everyone accepted them as payment.',
    '초기 사회는 물건을 직접 바꿨지만, 서로 원하는 것이 맞아야 했고 동전이 그 문제를 해결했다.',
    'exchange=교환하다; goods=물건; trade A for B=A를 B와 바꾸다; invention=발명; accept=받아들이다; payment=지불 수단'),
  W('rw13', 2, '외래종의 영향',
    'Some species are carried to new regions by ships or travelers. Without *natural enemies, *these plants *and animals *can spread *very quickly. *They compete *with native *species for *food and *space. As a result, local ecosystems may lose their balance, and governments must spend large amounts of money to restore them.',
    '천적이 없는 외래종은 빠르게 퍼져 토종과 경쟁하고 생태계의 균형을 깨뜨린다.',
    'region=지역; natural enemy=천적; compete with=~와 경쟁하다; native=토종의; restore=복원하다; as a result=그 결과'),
  W('rw14', 2, '도시의 소음',
    'Noise is one of the most common complaints among people who live in cities. Long *exposure to *loud sounds *can increase *stress and *lead to *poor sleep. *Researchers have *found that children in *noisy schools *learn to read more slowly. To deal with this problem, some cities are building walls and planting trees along busy roads.',
    '도시 소음에 오래 노출되면 스트레스가 늘고 잠을 못 자며, 아이들의 읽기 학습도 느려진다.',
    'complaint=불평; exposure to=~에 노출; increase=증가시키다; lead to=~로 이어지다; deal with=~을 다루다, 해결하다'),
  W('rw15', 2, '초기 사진술',
    'The earliest photographs required a great deal of patience. People *had to *sit still *for several *minutes while *the camera *recorded their *image. This *is one *reason why *nobody smiles in old portraits. As the technology improved, taking pictures became faster, and photography turned into a hobby that anyone could enjoy.',
    '초기 사진은 몇 분 동안 가만히 있어야 해서 옛 초상 사진에는 웃는 얼굴이 드물다.',
    'require=필요로 하다; patience=인내심; still=가만히; portrait=초상(사진); turn into=~로 변하다'),
  W('rw16', 2, '협상의 기술',
    'Negotiation is an important skill in both business and daily life. Successful *negotiators prepare *by learning *what the *other side *needs. They *listen carefully *and avoid *making quick *judgments about *people. In many cases, the best agreement is one that offers benefits to everyone involved.',
    '성공하는 협상가는 상대가 필요로 하는 것을 미리 알아보고 주의 깊게 듣는다.',
    'negotiation=협상; prepare=준비하다; avoid -ing=~을 피하다; judgment=판단; agreement=합의; involved=관련된'),
]

/* ───────────────────────── 실용문 ───────────────────────── */

export const READING_DAILY: ReadingItem[] = [
  D('rd01', 1, '이메일: 치과 예약 변경', {
    label: 'Read an email.', format: 'email',
    meta: [{ k: 'From', v: 'Green Hill Dental Clinic' }, { k: 'Subject', v: 'Your appointment on May 9' }],
    body: 'Dear Mr. Owens,\n\nDr. Lin will be out of the office on Thursday, May 9, so we need to move your appointment. She has openings on Friday at 10:00 A.M. and on the following Monday at 3:30 P.M. Please call us by Wednesday to let us know which time works for you.\n\nThere will be no charge for this change.\n\nSincerely,\nGreen Hill Dental Clinic',
    questions: [
      q('Why was the email sent?', 'To reschedule an appointment', 'To introduce a new dentist', 'To request a payment', 'To announce longer office hours', '“we need to move your appointment” → 예약을 옮겨야 한다. move = reschedule로 바꿔 말했어요.'),
      q('What is Mr. Owens asked to do by Wednesday?', 'Choose a new time', 'Pay a small fee', 'Fill out a form online', 'Visit the clinic in person', '“Please call us by Wednesday to let us know which time works” → 가능한 시간을 골라 알려 달라는 말.'),
    ],
  }, '의사가 자리를 비워 예약을 옮겨야 하니 수요일까지 전화로 시간을 골라 달라는 메일.', 'be out of the office=자리를 비우다; opening=빈 시간; work for=~에게 (시간이) 맞다; charge=요금'),
  D('rd02', 1, '공지문: 엘리베이터 점검', {
    label: 'Read a notice.', format: 'notice', title: 'ELEVATOR OUT OF SERVICE',
    body: 'The east elevator will be closed for repairs from Monday, June 3, through Wednesday, June 5. During this time, please use the west elevator or the stairs.\n\nIf you are expecting a large delivery on these days, contact the building manager at least 24 hours in advance.',
    questions: [
      q('What is the notice mainly about?', 'A temporary closure for repairs', 'A new delivery service', 'The opening of a new entrance', 'A change of building manager', '제목과 첫 문장: 수리 때문에 3일 동안 동쪽 엘리베이터를 못 쓴다 → temporary closure.'),
      q('Who should contact the building manager?', 'Residents who expect a large delivery', 'Anyone who uses the west elevator', 'People who prefer the stairs', 'Workers who repair elevators', '“If you are expecting a large delivery ... contact the building manager” → 큰 배송이 올 사람.'),
    ],
  }, '동쪽 엘리베이터가 3일간 수리로 멈추니 다른 길을 쓰고, 큰 배송은 하루 전에 알리라는 공지.', 'out of service=사용 중지; repair=수리; delivery=배송; in advance=미리'),
  D('rd03', 1, '문자 메시지: 영화 약속', {
    label: 'Read a text message chain.', format: 'text', title: 'Movie night 🎬',
    body: 'Leah: The 7:00 show is sold out. There are still seats at 9:15.\nOmar: That\'s a bit late for me. I have an early class tomorrow.\nLeah: How about Saturday afternoon then? There\'s a 2:30 show.\nOmar: Perfect. Want to get lunch before that?\nLeah: Sure! I\'ll book the tickets now. You pick the restaurant.',
    questions: [
      q('Why does Omar not want to go at 9:15?', 'He has a class the next morning.', 'He has already seen the movie.', 'He is having dinner with friends.', 'He does not like the seats.', '“I have an early class tomorrow” → 다음 날 아침 수업이 있어서.'),
      q('What will Omar probably do next?', 'Decide where to eat', 'Buy the movie tickets', 'Cancel his class', 'Call the theater', '“You pick the restaurant” → 식당을 고를 차례. 표는 Leah가 예매해요.'),
    ],
  }, '7시 표가 매진이라 토요일 오후로 바꾸고, 표는 Leah가, 식당은 Omar가 맡기로 했다.', 'sold out=매진된; a bit=조금; How about ~?=~은 어때?; book=예매하다; pick=고르다'),
  D('rd04', 1, '광고: 자전거 가게 세일', {
    label: 'Read an advertisement.', format: 'notice', title: 'SPRING SALE at Wheel World',
    body: '• 20% off all city bikes\n• Free helmet with any children\'s bike\n• Free safety check for bikes bought in our store\n\nSale ends April 30. Students receive an extra 5% off with a valid ID.\nOpen Tuesday–Sunday, 10 A.M.–6 P.M.',
    questions: [
      q('What will customers receive when they buy a children\'s bike?', 'A free helmet', 'A 25% discount', 'A free city bike', 'A student ID', '“Free helmet with any children\'s bike”'),
      q('What can be inferred about the store?', 'It is closed on Mondays.', 'It sells only used bikes.', 'It is located on a campus.', 'It opened in April.', '“Open Tuesday–Sunday” → 월요일은 쉰다고 추론할 수 있어요.'),
      q('What should students do to get an extra discount?', 'Show their identification', 'Bring an old helmet', 'Arrive before 10 A.M. on Saturday', 'Buy two bikes', '“with a valid ID” → 유효한 신분증(identification)을 보여 줘야 해요.'),
    ],
  }, '자전거 가게 봄 세일. 시내용 자전거 20% 할인, 어린이 자전거엔 헬멧 무료, 학생은 5% 추가 할인.', 'off=할인된; safety check=안전 점검; extra=추가의; valid=유효한'),
  D('rd05', 1, 'SNS 글: 이사 도움 요청', {
    label: 'Read a social media post.', format: 'post', title: 'Priya S. · Maple Street Neighbors',
    body: 'Hi everyone! I just moved into the blue house on the corner, and I have about thirty empty boxes in good condition. If you are moving soon or need boxes for storage, they\'re free. Just come by after 5 P.M. on weekdays. I\'ll leave whatever is left out for recycling on Sunday night.',
    questions: [
      q('What is the purpose of the post?', 'To give away some boxes', 'To sell used furniture', 'To ask for help with moving', 'To complain about recycling', '“I have about thirty empty boxes ... they\'re free” → 상자를 나눠 주려는 글. give away = 거저 주다.'),
      q('What will Priya do on Sunday night?', 'Put the remaining boxes out for recycling', 'Move into the blue house', 'Introduce herself to her new neighbors', 'Buy more boxes', '“I\'ll leave whatever is left out for recycling on Sunday night” → 남은 것(remaining)을 재활용으로 내놓는다.'),
    ],
  }, '새로 이사 온 이웃이 빈 상자를 무료로 나눠 주고, 남은 것은 일요일 밤에 재활용으로 내놓는다는 글.', 'move into=~로 이사 오다; condition=상태; storage=보관; come by=들르다; whatever is left=남은 것은 무엇이든'),
  D('rd06', 1, '공지문: 수영장 규칙', {
    label: 'Read a sign.', format: 'notice', title: 'POOL RULES',
    body: '1. Shower before entering the pool.\n2. No running or diving.\n3. Children under 12 must be with an adult at all times.\n4. Food is allowed only in the picnic area.\n5. Swim caps are required in the lap lanes.\n\nLifeguards are on duty from 9 A.M. to 7 P.M.',
    questions: [
      q('Where are visitors allowed to eat?', 'In the picnic area', 'Next to the lap lanes', 'In the shower room', 'Anywhere outside the water', '“Food is allowed only in the picnic area.”'),
      q('What is true about children under 12?', 'An adult must stay with them.', 'They cannot use the pool.', 'They must leave by noon.', 'They have to wear swim caps everywhere.', '“must be with an adult at all times” → 항상 어른과 함께.'),
    ],
  }, '수영장 이용 규칙: 입장 전 샤워, 뛰지 않기, 12세 미만은 보호자 동반, 음식은 피크닉 구역에서만.', 'at all times=항상; be allowed=허용되다; required=필수인; on duty=근무 중인'),
  D('rd07', 1, '이메일: 요가 수업 환불', {
    label: 'Read an email.', format: 'email',
    meta: [{ k: 'To', v: 'members@calmstudio.com' }, { k: 'Subject', v: 'Saturday class canceled' }],
    body: 'Hello members,\n\nOur Saturday morning yoga class has been canceled this week because the instructor is ill. If you already paid, you may join any class next week for free or receive a full refund. To get a refund, simply reply to this email by Friday.\n\nWe are sorry for the short notice.\n\nCalm Studio',
    questions: [
      q('Why was the class canceled?', 'The teacher is sick.', 'The studio is being repaired.', 'Not enough people signed up.', 'It is a holiday.', '“because the instructor is ill” → ill = sick, instructor = teacher.'),
      q('How can members get their money back?', 'By answering the email', 'By calling the instructor', 'By visiting the studio', 'By joining another class', '“simply reply to this email” → reply = answer.'),
    ],
  }, '강사가 아파서 토요일 수업이 취소됐고, 다음 주 무료 수업이나 환불 중에 고를 수 있다는 안내.', 'instructor=강사; full refund=전액 환불; reply=답장하다; short notice=갑작스러운 통보'),
  D('rd08', 1, '양식: 도서관 회원증 신청', {
    label: 'Read a form.', format: 'schedule', title: 'LIBRARY CARD APPLICATION',
    body: 'Name: ____________   Phone: ____________\nType of card:  ☐ Adult   ☐ Student   ☐ Child (parent must sign)\n\nPlease note\n– Bring a photo ID and one document that shows your address.\n– New cards are ready in two business days.\n– There is a $3 fee to replace a lost card.',
    questions: [
      q('What must applicants bring?', 'Proof of their address', 'A $3 payment', 'A letter from a teacher', 'Two photographs', '“one document that shows your address” → proof of address(주소 증명).'),
      q('When would a person have to pay a fee?', 'When a card is lost', 'When a child applies', 'When a card is picked up late', 'When a parent signs the form', '“a $3 fee to replace a lost card” → 잃어버려 다시 만들 때만.'),
    ],
  }, '도서관 회원증 신청서. 사진 있는 신분증과 주소 서류가 필요하고, 분실 재발급은 3달러.', 'application=신청서; document=서류; business day=영업일; replace=교체하다, 다시 발급하다'),
  D('rd09', 1, '채팅: 조별 과제', {
    label: 'Read a group chat.', format: 'text', title: 'History project team',
    body: 'Carla: Did everyone finish their part of the slides?\nBen: Mine are done. I just uploaded them.\nYuna: I need one more day. My laptop broke last night, but the library lent me one.\nCarla: No problem. Let\'s practice on Thursday instead of Wednesday, then.\nBen: Works for me. Same room?\nCarla: Yes, room 204 at four.',
    questions: [
      q('Why does Yuna need more time?', 'She had trouble with her computer.', 'She lost the slides.', 'She was sick last night.', 'She could not find room 204.', '“My laptop broke last night” → 노트북 고장.'),
      q('When will the group practice?', 'On Thursday', 'On Wednesday', 'Tonight', 'After the presentation', '“Let\'s practice on Thursday instead of Wednesday” → 수요일이 아니라 목요일.'),
      q('What does Ben mean when he writes, “Works for me”?', 'He agrees with the new plan.', 'He has a job that day.', 'He finished his slides alone.', 'He wants to change the room.', '“Works for me”는 “난 좋아(그 시간 돼)”라는 뜻의 관용 표현이에요.'),
    ],
  }, 'Yuna의 노트북이 고장 나서 발표 연습을 목요일 4시, 204호로 미뤘다.', 'part=맡은 부분; upload=올리다; lend=빌려주다; instead of=~ 대신에; work for me=난 괜찮아'),
  D('rd10', 2, '이메일: 인턴십 합격', {
    label: 'Read an email.', format: 'email',
    meta: [{ k: 'From', v: 'Dana Whitfield, Harbor Media' }, { k: 'Subject', v: 'Summer internship' }],
    body: 'Dear Mr. Castillo,\n\nWe are pleased to offer you a position as a summer intern in our design department. The internship runs from June 10 to August 16, three days a week.\n\nTo accept, please sign the attached agreement and return it no later than May 20. You will also need to complete a short online orientation before your first day. If the dates conflict with your class schedule, let me know, as we may be able to be flexible.\n\nBest regards,\nDana Whitfield',
    questions: [
      q('What is the main purpose of the email?', 'To offer Mr. Castillo an internship', 'To invite Mr. Castillo to an interview', 'To advertise a design course', 'To confirm a class schedule', '“We are pleased to offer you a position as a summer intern” → 인턴 자리를 제안.'),
      q('What must Mr. Castillo do by May 20?', 'Send back a signed document', 'Finish the online orientation', 'Submit a design sample', 'Choose his working days', '“sign the attached agreement and return it no later than May 20” → 서명한 서류 보내기. 온라인 교육은 첫 출근 전까지예요.'),
      q('What does Ms. Whitfield suggest about the dates?', 'They might be changed if necessary.', 'They have already been extended.', 'They are the same every year.', 'They depend on the design department.', '“we may be able to be flexible” → 필요하면 조정할 수 있다.'),
    ],
  }, '여름 인턴 합격 메일. 5월 20일까지 계약서에 서명해 보내고, 첫 출근 전에 온라인 교육을 마쳐야 한다.', 'position=자리, 직책; attached=첨부된; no later than=늦어도 ~까지; conflict with=~와 겹치다; flexible=유연한'),
  D('rd11', 2, '신문 기사: 야시장', {
    label: 'Read a news article.', format: 'notice', title: 'Night Market Returns to Old Harbor',
    body: 'After a two-year break, the Old Harbor Night Market will reopen on the first Friday of July. More than sixty vendors have signed up, twice as many as in the last season.\n\nLocal shop owners once worried that the market would take away their customers. A city survey, however, found that nearby stores sold more on market nights. This year, the city will also run free shuttle buses from the train station to reduce parking problems.',
    questions: [
      q('What is the article mainly about?', 'The reopening of a market', 'A new train station', 'The closing of local shops', 'A survey of parking lots', '제목과 첫 문장: 2년 쉬었던 야시장이 다시 열린다.'),
      q('What did the survey show?', 'Nearby stores benefited from the market.', 'Customers disliked the vendors.', 'Most visitors came by car.', 'Shop owners wanted to sell their own food.', '“nearby stores sold more on market nights” → 근처 가게도 이득을 봤다(benefited).'),
      q('Why will the city run shuttle buses?', 'To make parking less of a problem', 'To bring vendors to the harbor', 'To raise money for the city', 'To advertise the train station', '“to reduce parking problems”'),
    ],
  }, '2년 쉰 야시장이 7월에 다시 열린다. 걱정과 달리 근처 가게 매출도 늘었고, 주차 문제를 줄이려 셔틀버스를 운행한다.', 'break=휴식 기간; vendor=노점상; sign up=신청하다; survey=설문 조사; reduce=줄이다'),
  D('rd12', 2, '공지문: 연구 참가자 모집', {
    label: 'Read a notice.', format: 'notice', title: 'PARTICIPANTS NEEDED: Sleep and Memory Study',
    body: 'The Psychology Department is looking for volunteers aged 18 to 30 who do not take any sleep medication.\n\nParticipants will visit the lab twice, one week apart. Each session lasts about 90 minutes. You will receive a $25 gift card after the second visit.\n\nPlease do not drink coffee on the day of a session. To sign up, email sleepstudy@northlake.edu with your name and available times.',
    questions: [
      q('Who can take part in the study?', 'A 22-year-old who takes no sleep medicine', 'A 16-year-old high school student', 'A 45-year-old psychology professor', 'A 25-year-old who uses sleep medication', '18~30세이고 수면제를 먹지 않는 사람 → 조건을 하나씩 대조해요.'),
      q('When will participants get the gift card?', 'After they complete both visits', 'As soon as they sign up', 'At the end of the first session', 'One week after the study ends', '“after the second visit” → 두 번 다 방문한 뒤.'),
      q('What are participants told to avoid on session days?', 'Drinking coffee', 'Taking a nap', 'Using email', 'Eating breakfast', '“Please do not drink coffee on the day of a session.”'),
    ],
  }, '수면·기억 연구 참가자 모집: 18~30세, 수면제 복용 안 하는 사람, 두 번 방문하면 25달러 상품권.', 'participant=참가자; volunteer=자원자; medication=약; last=(시간이) 걸리다; available=시간이 되는'),
  D('rd13', 2, '이메일: 주문 배송 지연', {
    label: 'Read an email.', format: 'email',
    meta: [{ k: 'From', v: 'Customer Care, Oakline Furniture' }, { k: 'Subject', v: 'Update on order #40817' }],
    body: 'Dear Ms. Rowe,\n\nThank you for ordering the Alder desk. Due to unexpectedly high demand, your order will ship about ten days later than planned. We now expect it to arrive between March 18 and March 21.\n\nAs an apology, we have removed the delivery fee from your bill. If you would rather not wait, you can switch to the Birch desk, which is in stock and costs the same, or cancel at no cost through your online account.\n\nOakline Furniture',
    questions: [
      q('What caused the delay?', 'Many people ordered the desk.', 'The desk was damaged.', 'The address was wrong.', 'The company changed owners.', '“Due to unexpectedly high demand” → 주문이 예상보다 많아서.'),
      q('What has the company already done for Ms. Rowe?', 'Taken the shipping charge off her bill', 'Sent her a different desk', 'Canceled her order', 'Given her a new account on the website', '“we have removed the delivery fee from your bill” → delivery fee = shipping charge.'),
      q('What is indicated about the Birch desk?', 'It is available now.', 'It is cheaper than the Alder desk.', 'It is sold only online.', 'It takes ten days to make.', '“which is in stock and costs the same” → 재고가 있어 바로 살 수 있고 가격은 같아요.'),
    ],
  }, '주문이 몰려 책상 배송이 열흘쯤 늦어진다. 배송비를 빼 주고, 다른 책상으로 바꾸거나 무료 취소도 가능.', 'due to=~ 때문에; demand=수요; bill=청구서; would rather not=~하고 싶지 않다; in stock=재고가 있는'),
  D('rd14', 2, 'SNS 글: 식당 후기', {
    label: 'Read a social media post.', format: 'post', title: 'Marcus T. · Local Food Lovers',
    body: 'Finally tried the new noodle bar on Fifth Street. The broth was rich, the portions were huge, and my bowl was only $11. That said, be ready for a line: we waited 40 minutes on a Tuesday! They don\'t take reservations, but if you put your name on the list, they\'ll text you when a table opens up. I\'d go back, just not at lunchtime.',
    questions: [
      q('What did Marcus dislike about the restaurant?', 'The long wait', 'The price of the food', 'The size of the portions', 'The taste of the broth', '“be ready for a line: we waited 40 minutes” → 오래 기다린 것.'),
      q('What happens after customers put their name on the list?', 'They receive a message when a table is ready.', 'They get a discount on their meal.', 'They can order food online.', 'They have to wait inside the restaurant.', '“they\'ll text you when a table opens up” → text = 문자 메시지를 보내다.'),
      q('What does Marcus imply in the last sentence?', 'He would visit at a less busy time.', 'He will not return to the restaurant.', 'He prefers to cook lunch at home.', 'He works on Fifth Street.', '“I\'d go back, just not at lunchtime” → 붐비지 않을 때 다시 가겠다는 뜻.'),
    ],
  }, '새 국숫집 후기: 맛·양·가격은 좋지만 줄이 길다. 이름을 적어 두면 자리가 날 때 문자가 온다.', 'broth=국물; portion=1인분 양; that said=그렇긴 하지만; line=줄; open up=(자리가) 나다'),
  D('rd15', 2, '채팅: 비품실 문제', {
    label: 'Read a text message chain.', format: 'text', title: 'Campus Café Staff',
    body: 'Nora (8:05): Heads-up: the card reader is down again.\nTheo (8:07): Not again. Should we call the company?\nNora (8:08): Already did. The technician can\'t get here until noon.\nTheo (8:10): I\'ll put a “cash only” sign on the door, then.\nNora (8:11): Thanks. And could someone pick up extra coins? We\'re running low.\nIvy (8:13): I\'m next to the bank. I\'ll grab some on my way in.',
    questions: [
      q('What problem are the workers discussing?', 'A machine is not working.', 'The café has no coffee.', 'A technician was rude.', 'The front door is locked.', '“the card reader is down” → 카드 단말기가 고장. down = 작동하지 않는.'),
      q('What will Ivy do?', 'Get some coins', 'Make a sign', 'Call the company', 'Fix the card reader', '“I\'ll grab some on my way in” → some = coins(동전).'),
      q('What does Nora mean by “Heads-up”?', 'She wants to warn her coworkers.', 'She is asking them to look at the sign.', 'She is happy about the news.', 'She is about to leave work.', 'Heads-up은 “미리 알려 두는데”라는 뜻으로, 주의를 줄 때 써요.'),
    ],
  }, '카드 단말기가 고장 나 정오까지 현금만 받는다. Theo는 안내문을 붙이고 Ivy는 동전을 바꿔 온다.', 'heads-up=미리 알림; down=고장 난; technician=기술자; run low=부족해지다; on my way in=출근길에'),
  D('rd16', 2, '송장: 행사 비품 대여', {
    label: 'Read an invoice.', format: 'schedule', title: 'BRIGHT EVENTS RENTAL — INVOICE 2216',
    body: 'Customer: Eastgate Drama Club          Rental date: Oct. 12\n\n40 folding chairs ............ $80\n2 speakers ................... $60\nDelivery and pickup .......... $25\nTotal ........................ $165\nDeposit paid ................. –$50\nBalance due by Oct. 10 ....... $115\n\nItems returned after Oct. 13 will be charged an extra $20 per day.',
    questions: [
      q('How much does the drama club still need to pay?', '$115', '$165', '$50', '$25', '“Balance due” = 남은 금액 $115. 총액 $165에서 이미 낸 보증금 $50을 뺀 값이에요.'),
      q('What will happen if the chairs are returned on October 15?', 'The club will pay an additional fee.', 'The club will lose its speakers.', 'The deposit will be doubled.', 'The company will cancel the order.', '10월 13일 이후 반납 → 하루에 $20 추가 요금.'),
    ],
  }, '연극부의 의자·스피커 대여 청구서. 총 165달러 중 보증금 50달러를 뺀 115달러를 10월 10일까지 내야 한다.', 'invoice=송장, 청구서; deposit=보증금; balance due=내야 할 잔액; additional fee=추가 요금'),
  D('rd17', 2, '웹페이지: 교환 학생', {
    label: 'Read a web page.', format: 'notice', title: 'Study Abroad — Frequently Asked Questions',
    body: 'Can first-year students apply?\nNo. You must have completed at least two semesters.\n\nWill my credits transfer?\nIn most cases, yes, but your advisor must approve your courses before you leave.\n\nIs there financial support?\nStudents may use existing scholarships. In addition, travel grants are awarded each March. The application is separate from the program application.',
    questions: [
      q('What must students do before they leave?', 'Get their courses approved by an advisor', 'Finish four semesters', 'Apply for a new scholarship', 'Transfer to another university next year', '“your advisor must approve your courses before you leave”'),
      q('What is stated about travel grants?', 'Students must apply for them separately.', 'They are given to every participant.', 'They cover the cost of all courses.', 'They are only for first-year students.', '“The application is separate from the program application.” → 따로 신청해야 해요.'),
    ],
  }, '교환 학생 FAQ: 두 학기를 마쳐야 지원 가능, 과목은 떠나기 전 지도교수 승인, 여행 지원금은 별도 신청.', 'semester=학기; credit=학점; transfer=인정되다, 옮기다; approve=승인하다; grant=보조금'),
  D('rd18', 2, '공지문: 아파트 재활용 규칙', {
    label: 'Read a notice.', format: 'notice', title: 'New Recycling Rules at Parkview Apartments',
    body: 'Beginning September 1, glass will no longer be collected with other recycling. Please place it in the green bins behind Building C.\n\nLast month, several loads were rejected because they contained food waste. Rinse all containers before you recycle them. Units that repeatedly ignore the rules may be fined.\n\nQuestions? Stop by the office on weekdays before 5 P.M.',
    questions: [
      q('What is changing on September 1?', 'How glass is collected', 'When the office opens', 'Who empties the bins', 'Where food waste is stored', '“glass will no longer be collected with other recycling” → 유리 수거 방식이 바뀐다.'),
      q('Why were some loads rejected?', 'The containers were not clean.', 'The bins were too heavy.', 'They were left at Building C.', 'They included too much glass.', '“because they contained food waste” → 음식물이 남아 있었다 = 깨끗하지 않았다.'),
      q('The word “fined” in the notice is closest in meaning to', 'charged money', 'praised', 'inspected', 'cleaned', 'fine(동사) = 벌금을 물리다 → charged money.'),
    ],
  }, '9월 1일부터 유리는 따로 모으고, 용기는 헹궈서 버려야 하며, 계속 어기면 벌금이 있을 수 있다.', 'no longer=더 이상 ~않다; reject=거부하다; contain=포함하다; rinse=헹구다; fine=벌금(을 물리다)'),
]

/* ───────────────────────── 학술 지문 ───────────────────────── */

export const READING_ACADEMIC: ReadingItem[] = [
  A('ra01', 1, '문어의 지능 (생물학)', {
    title: 'The Clever Octopus',
    body: 'Octopuses are known for their soft bodies and eight arms, but scientists are equally interested in their intelligence. In laboratories, octopuses have learned to open jars, find their way through mazes, and even recognize individual people.\n\nWhat makes this surprising is how different their nervous system is from ours. Humans have one central brain that controls the body. In an octopus, more than half of the nerve cells are located in its arms. As a result, each arm can explore and react to objects to some extent without waiting for orders from the brain.\n\nOctopuses usually live for only one or two years, and most of them never meet their parents. They must therefore learn almost everything on their own. Researchers believe that this need to solve problems quickly may be one reason why octopuses became so intelligent.',
    questions: [
      q('What is the passage mainly about?', 'The unusual intelligence of octopuses', 'How octopuses care for their young', 'The dangers octopuses face in the sea', 'Why octopuses have eight arms', '세 문단 모두 문어의 지능(할 수 있는 일, 신경 구조, 이유)을 다뤄요.'),
      q('The word “individual” in the passage is closest in meaning to', 'particular', 'friendly', 'famous', 'several', 'individual people = 한 사람 한 사람, 특정한 사람 → particular.'),
      q('According to the passage, how does an octopus differ from a human?', 'Many of its nerve cells are in its arms.', 'It has no brain at all.', 'It cannot react to objects by itself.', 'Its brain controls only one arm.', '“more than half of the nerve cells are located in its arms”'),
      q('Why does the author mention that octopuses never meet their parents?', 'To explain why they must learn by themselves', 'To show that they are lonely animals', 'To describe how they choose a home', 'To argue that they should live in laboratories', '바로 뒤 “They must therefore learn almost everything on their own.” therefore(그러므로)가 이유를 알려 줘요.'),
      q('What can be inferred about octopuses from the passage?', 'They have little time to learn what they need.', 'They live longer than most sea animals.', 'They learn best in large groups.', 'They remember their parents’ behavior.', '수명이 1~2년뿐이고 문제를 빨리 풀어야 한다 → 배울 시간이 짧다.'),
    ],
  }, '문어는 신경세포의 절반 이상이 팔에 있어 팔이 스스로 반응한다. 짧은 수명 동안 혼자 배워야 해서 지능이 발달했을 수 있다.', 'intelligence=지능; maze=미로; recognize=알아보다; nerve cell=신경세포; react to=~에 반응하다; to some extent=어느 정도; on their own=스스로'),

  A('ra02', 1, '커피하우스 (역사)', {
    title: 'London Coffeehouses',
    body: 'In the late 1600s, coffeehouses became popular meeting places in London. For the price of a single cup, a customer could sit for hours, read newspapers, and listen to the latest news. For this reason, people sometimes called them “penny universities.”\n\nDifferent coffeehouses attracted different groups. Writers gathered in one, scientists in another, and merchants in a third. One coffeehouse owned by Edward Lloyd was a favorite of sailors and ship owners. They exchanged information about voyages and arranged insurance for their ships there. Lloyd\'s business later grew into one of the best-known insurance markets in the world.\n\nNot everyone approved of coffeehouses. In 1675, King Charles II tried to close them because he feared that people were criticizing the government there. The public reaction was so strong that he changed his mind within days.',
    questions: [
      q('What is the main topic of the passage?', 'The role of coffeehouses in London society', 'How coffee was first brought to England', 'The education system of the 1600s', 'Why King Charles II disliked coffee', '커피하우스가 뉴스·모임·사업의 장소였다는 내용이 전체를 묶어요.'),
      q('Why were coffeehouses called “penny universities”?', 'People could learn a lot there at a low cost.', 'They were owned by university professors.', 'Students received free coffee.', 'Classes were taught there every evening.', '커피 한 잔 값으로 신문을 읽고 소식을 들을 수 있어서.'),
      q('Why does the author mention Edward Lloyd?', 'To give an example of a business that began in a coffeehouse', 'To describe the first coffeehouse that opened in England', 'To explain how ships were built', 'To show that sailors preferred tea', 'Lloyd의 커피하우스가 유명한 보험 시장으로 성장한 예시예요.'),
      q('The word “arranged” in the passage is closest in meaning to', 'organized', 'refused', 'painted', 'forgot', 'arrange insurance = 보험을 마련하다, 준비하다 → organized.'),
      q('What happened after the king tried to close the coffeehouses?', 'He quickly gave up the plan.', 'Most owners moved to other cities.', 'People stopped criticizing him.', 'The price of coffee went up.', '“he changed his mind within days” → 며칠 만에 계획을 접었다.'),
    ],
  }, '17세기 런던 커피하우스는 싼값에 소식과 지식을 나누는 곳이었고, 보험 시장 같은 사업도 여기서 시작됐다.', 'attract=끌어들이다; merchant=상인; voyage=항해; insurance=보험; approve of=~을 좋게 보다; criticize=비판하다; change one\'s mind=마음을 바꾸다'),

  A('ra03', 1, '동굴 (지구과학)', {
    title: 'How Caves Form',
    body: 'Most large caves begin with something very ordinary: rainwater. As rain falls through the air and soil, it takes in carbon dioxide and becomes a weak acid. When this water enters small cracks in a type of rock called limestone, it slowly dissolves the rock.\n\nThe process is extremely slow. A crack may need thousands of years to become wide enough for a person to enter. Over hundreds of thousands of years, however, the water can create huge rooms and long tunnels underground.\n\nWater also decorates the caves it creates. Each drop that falls from the ceiling leaves behind a tiny amount of mineral. Little by little, these minerals build up into stone shapes that hang down like icicles. Similar shapes rise from the floor below. Because they grow so slowly, visitors are asked never to touch them.',
    questions: [
      q('What does the passage mainly explain?', 'How water creates and shapes caves', 'Why caves are dangerous to visit', 'Where limestone is found', 'How animals live underground', '빗물이 바위를 녹여 동굴을 만들고 장식까지 하는 과정이에요.'),
      q('According to the passage, what makes rainwater able to dissolve limestone?', 'Carbon dioxide that it takes in', 'Minerals from the cave ceiling', 'The high speed at which it falls', 'Heat from under the ground', '“it takes in carbon dioxide and becomes a weak acid” → 이산화탄소를 흡수해 약한 산이 돼서.'),
      q('The word “it” in the first paragraph (“it slowly dissolves the rock”) refers to', 'water', 'soil', 'a crack', 'the air', '바위를 녹이는 주체는 앞의 “this water”예요. 지시어는 바로 앞에서 찾아요.'),
      q('What is suggested about the stone shapes in caves?', 'Damage to them would take a very long time to repair.', 'They are made of ice in winter.', 'They grow faster when people touch them.', 'They are found only on the floors of the largest caves.', '아주 천천히 자라니까 만지지 말라고 한다 → 망가지면 회복에 오래 걸린다.'),
      q('Why does the author compare the stone shapes to icicles?', 'To help readers picture how they look', 'To explain that caves are cold', 'To show how quickly they melt', 'To argue that they contain ice', '“hang down like icicles” → 고드름처럼 매달린 모양을 떠올리게 하려고.'),
    ],
  }, '이산화탄소를 머금은 빗물이 석회암을 천천히 녹여 동굴을 만들고, 떨어지는 물방울의 광물이 쌓여 돌 고드름이 된다.', 'ordinary=평범한; carbon dioxide=이산화탄소; acid=산; crack=틈; limestone=석회암; dissolve=녹이다; build up=쌓이다; icicle=고드름'),

  A('ra04', 1, '선택이 너무 많을 때 (심리학)', {
    title: 'Too Many Choices',
    body: 'Most people believe that having more choices is always better. Psychologists, however, have found that this is not necessarily true.\n\nIn a well-known study, researchers offered free samples of jam at a food store. On some days, customers could choose from twenty-four flavors. On other days, there were only six. The larger display attracted more people, but few of them actually bought anything. Customers who saw only six flavors were about ten times more likely to buy a jar.\n\nWhy did this happen? Comparing many options takes effort, and people may worry about making the wrong decision. As a result, some choose nothing at all. Later studies have not always found the same effect, so researchers are now trying to learn when too much choice becomes a problem. One answer seems to be that it matters most when people do not know clearly what they want.',
    questions: [
      q('What is the main idea of the passage?', 'Having many options can make deciding harder.', 'Free samples always increase sales.', 'People prefer sweet food to healthy food.', 'Stores should sell only one flavor of jam.', '선택지가 많다고 항상 좋은 건 아니라는 내용이에요.'),
      q('What was the result of the jam study?', 'The smaller display led to more purchases.', 'The larger display attracted fewer people.', 'Both displays sold the same amount.', 'Customers bought twenty-four jars on average.', '6가지를 본 손님이 살 가능성이 약 10배 높았어요. purchases = 구매.'),
      q('The word “likely” in the passage is closest in meaning to', 'expected', 'happy', 'unable', 'careful', 'be likely to = ~할 것 같다 → expected to.'),
      q('According to the passage, why might some people choose nothing?', 'They are afraid of choosing badly.', 'They do not trust free food.', 'They have already bought something else.', 'They are in a hurry.', '“people may worry about making the wrong decision”'),
      q('What does the author say about later studies?', 'They did not all have the same result.', 'They proved that the first study was false.', 'They tested only people who disliked jam.', 'They were done in the same store.', '“Later studies have not always found the same effect” → 결과가 늘 같지는 않았다.'),
    ],
  }, '선택지가 너무 많으면 비교하기 힘들고 틀릴까 걱정돼 아예 안 고르기도 한다. 단, 항상 그런 것은 아니다.', 'not necessarily=꼭 ~인 것은 아닌; flavor=맛; display=진열; be likely to=~할 것 같다; effort=노력; matter=중요하다'),

  A('ra05', 1, '초기 자전거 (기술사)', {
    title: 'The Bicycle and Social Change',
    body: 'Early bicycles were difficult to ride. One popular model of the 1870s had a huge front wheel and a tiny back wheel, and riders often fell from a great height. In the 1880s, a new design changed everything. The “safety bicycle” had two wheels of the same size, a chain, and, a few years later, tires filled with air.\n\nBecause it was safer and gradually became cheaper, ordinary people could use it. Workers were able to live farther from their factories. Young people could visit nearby towns without the cost of a horse or a train.\n\nThe bicycle was especially important for women. It allowed them to travel alone, and heavy, long dresses were slowly replaced by more practical clothing. Many women of the time saw the bicycle as a symbol of freedom.',
    questions: [
      q('What does the passage mainly discuss?', 'How an improved bicycle affected people’s lives', 'Why most trains were replaced by bicycles', 'The history of bicycle racing', 'How factories produced tires', '안전 자전거의 등장과 그로 인한 생활 변화가 중심이에요.'),
      q('What was a problem with the popular model of the 1870s?', 'Riders could fall and be hurt.', 'It was too small for adults.', 'Its tires lost air easily.', 'It could be ridden only by women.', '“riders often fell from a great height”'),
      q('The word “practical” in the passage is closest in meaning to', 'useful', 'expensive', 'colorful', 'traditional', 'practical = 실용적인 → useful.'),
      q('Which of the following is NOT mentioned as a feature of the safety bicycle?', 'A light for riding at night', 'A chain', 'Two wheels of equal size', 'Air-filled tires', '체인, 같은 크기의 바퀴, 공기 타이어는 1문단에 있어요. 전등은 없어요.'),
      q('Why does the author mention workers and factories?', 'To show that people had more choice about where to live', 'To explain where bicycles were made', 'To describe poor working conditions', 'To argue that factory workers disliked trains', '“Workers were able to live farther from their factories” → 사는 곳의 선택이 넓어졌다.'),
    ],
  }, '1880년대 안전 자전거 덕분에 평범한 사람들이 멀리 다닐 수 있게 됐고, 특히 여성에게 자유의 상징이 됐다.', 'gradually=점차; ordinary=평범한; be able to=~할 수 있다; allow A to=A가 ~하게 해 주다; replace=대체하다; symbol=상징'),

  A('ra06', 1, '도시 농업 (환경학)', {
    title: 'Farming in the City',
    body: 'When people think of farms, they usually imagine wide fields far from any city. Yet a growing number of vegetables are now produced in the middle of urban areas, on rooftops, in empty lots, and even inside old warehouses.\n\nUrban farming has several advantages. Food does not have to travel far, so it stays fresh and less fuel is used. Green rooftops also keep buildings cooler in summer. In addition, community gardens give neighbors a reason to meet and work together.\n\nThere are limits, however. Land in cities is expensive, and the soil may contain harmful chemicals from earlier use. Indoor farms avoid these problems, but they need a lot of electricity for lighting. For these reasons, most experts do not expect urban farms to replace traditional ones. Instead, they see them as a helpful addition to the food system.',
    questions: [
      q('What is the main purpose of the passage?', 'To describe the benefits and limits of urban farming', 'To explain how to start a garden at home', 'To argue that traditional farms should close', 'To compare the taste of different vegetables', '2문단은 장점(advantages), 3문단은 한계(limits)예요.'),
      q('Which of the following is mentioned as an advantage of urban farming?', 'It brings people in a neighborhood together.', 'It uses cheaper land.', 'It needs no electricity.', 'It produces vegetables that are larger.', '“community gardens give neighbors a reason to meet and work together”'),
      q('According to the passage, what is a problem with indoor farms?', 'They use a large amount of electricity.', 'They cannot grow vegetables in summer.', 'Their soil is often dangerous.', 'They are too far from the city.', '“they need a lot of electricity for lighting”'),
      q('The word “them” in the last sentence refers to', 'urban farms', 'experts', 'traditional farms', 'reasons', '“Instead, they(전문가들) see them(도시 농장들) as a helpful addition” → 도움이 되는 추가 수단은 도시 농장.'),
      q('What do most experts believe about urban farms?', 'They will support, not replace, other farms.', 'They will soon produce most of our food.', 'They are harmful to the environment.', 'They should be moved to the countryside.', '“do not expect urban farms to replace traditional ones ... a helpful addition”'),
    ],
  }, '도시 농업은 신선한 식품·시원한 건물·이웃 교류라는 장점이 있지만 땅값·오염된 흙·전기 문제로 기존 농업을 보완하는 역할에 그친다.', 'urban=도시의; warehouse=창고; fuel=연료; in addition=게다가; chemical=화학 물질; expert=전문가; addition=추가되는 것'),

  A('ra07', 2, '빙하가 남긴 기록 (지구과학)', {
    title: 'Reading the Past in Ice',
    body: 'In Greenland and Antarctica, snow has been falling for hundreds of thousands of years without completely melting. Each year\'s snow is pressed down by the snow above it until it turns into a thin layer of ice. By drilling deep into the ice, scientists can remove long cylinders called ice cores, which hold a record of the climate of the past.\n\nThe layers contain several kinds of evidence. Tiny bubbles trap samples of ancient air, allowing researchers to measure how much carbon dioxide it contained. Layers of ash reveal when major volcanoes erupted. Even the chemistry of the ice itself provides clues, because it changes slightly depending on the temperature at which the snow formed.\n\nIce cores have shown that temperature and carbon dioxide levels have risen and fallen together over long periods. They have also shown that present levels of carbon dioxide are higher than at any other time in the ice record. Since many glaciers are now shrinking, scientists are hurrying to collect cores before this natural archive disappears.',
    questions: [
      q('What is the passage mainly about?', 'What scientists can learn from layers of ice', 'How volcanoes affect the climate', 'Why it rarely snows in Antarctica', 'How to protect glaciers from melting', '얼음 층(ice core)에 담긴 과거 기후 기록이 중심이에요.'),
      q('According to the passage, what do the bubbles in the ice provide?', 'Samples of air from the distant past', 'Information about animals that lived there', 'Evidence of recent pollution only', 'A way to drill more quickly', '“Tiny bubbles trap samples of ancient air”'),
      q('The word “reveal” in the passage is closest in meaning to', 'show', 'cause', 'prevent', 'hide', 'reveal = 드러내다 → show. hide는 반대말이에요.'),
      q('What can be inferred about the ice cores from the last paragraph?', 'Some of them may be impossible to collect in the future.', 'They are no longer useful to researchers.', 'They melt as soon as they are removed.', 'They show that glaciers are growing again.', '빙하가 줄고 있어 사라지기 전에 서둘러 모은다 → 나중엔 못 모을 수도 있다.'),
      q('How is the second paragraph organized?', 'It lists different types of evidence.', 'It compares two opposite theories.', 'It describes events in order of time.', 'It presents a problem and its solution.', '공기 방울, 화산재, 얼음의 화학 성분을 나열(several kinds of evidence)했어요.'),
    ],
  }, '극지방 얼음 층에는 옛 공기 방울, 화산재, 화학 성분이 남아 있어 과거 기후를 알 수 있다. 빙하가 줄어 채취를 서두르고 있다.', 'melt=녹다; layer=층; evidence=증거; trap=가두다; reveal=드러내다; erupt=분출하다; depending on=~에 따라; shrink=줄어들다; archive=기록 보관소'),

  A('ra08', 2, '이름 붙이는 언어, 색깔 (언어학)', {
    title: 'Words for Color',
    body: 'All humans with normal vision can see millions of colors, but languages differ greatly in how many basic color words they have. English has eleven basic terms, including red, green, and brown. Some languages have only two or three. Others make distinctions that English does not: Russian, for example, uses separate basic words for light blue and dark blue.\n\nIn 1969, two researchers, Brent Berlin and Paul Kay, compared nearly one hundred languages and noticed a pattern. If a language has only two color terms, they usually mean “dark” and “light.” If it has a third, that term is almost always “red.” Words for green or yellow tend to come next, and blue appears later.\n\nDoes language influence how we see color? Experiments suggest a small effect. Russian speakers are slightly faster than English speakers at telling light and dark blue apart. The difference is measured in fractions of a second, though. Language seems to direct our attention rather than change what our eyes can detect.',
    questions: [
      q('What is the passage mainly about?', 'How languages divide and name colors', 'Why some people cannot see colors', 'The history of the Russian language', 'How to teach color words to children', '언어마다 색 이름이 다르고 그것이 인식에 주는 영향까지 다뤄요.'),
      q('What did Berlin and Kay discover?', 'Color terms tend to appear in a certain order.', 'Every language has eleven color terms.', 'Words for blue appear before words for red.', 'Most languages have no word for dark.', '어두움/밝음 → 빨강 → 초록·노랑 → 파랑 순서의 규칙(pattern)이에요.'),
      q('Why does the author mention Russian?', 'To give an example of a distinction English lacks', 'To show that Russian has the most color words', 'To explain where color terms came from', 'To argue that English is easier to learn', '“Others make distinctions that English does not: Russian, for example”'),
      q('The word “detect” in the passage is closest in meaning to', 'notice', 'create', 'describe', 'avoid', 'detect = 감지하다 → notice.'),
      q('What does the author conclude about language and color?', 'Language has a limited effect on how we see color.', 'Language completely changes what we can see.', 'People without color words cannot see color.', 'Only Russian speakers can see light blue.', '“a small effect”, “direct our attention rather than change what our eyes can detect” → 영향은 있지만 제한적.'),
    ],
  }, '언어마다 기본 색 단어 수가 다르지만 생기는 순서에는 규칙이 있다. 언어는 색 인식에 아주 작은 영향만 준다.', 'differ=다르다; distinction=구별; tend to=~하는 경향이 있다; influence=영향을 주다; tell A and B apart=A와 B를 구별하다; fraction=아주 작은 부분; detect=감지하다'),

  A('ra09', 2, '적정 기술 (공학)', {
    title: 'Simple Solutions',
    body: 'New technology is often expensive and complicated. In many parts of the world, however, the most useful inventions are simple, cheap, and easy to repair. Engineers call this approach appropriate technology.\n\nOne example is a method of cooling food with two clay pots. A smaller pot is placed inside a larger one, and the space between them is filled with wet sand. As water evaporates from the sand, it carries heat away, keeping the food inside cool. The system requires no electricity, and it can keep some vegetables fresh for weeks instead of days in hot, dry regions.\n\nNot every simple invention succeeds. Some projects failed because engineers did not ask local people what they actually needed. In one case, water pumps were installed in villages, but nobody was trained to fix them, and many soon stopped working. Successful projects usually involve the community from the beginning, use local materials, and make sure that repairs can be done nearby.',
    questions: [
      q('What is the main idea of the passage?', 'Technology works best when it fits local needs.', 'Expensive inventions are usually more reliable.', 'Clay pots are better than refrigerators.', 'Engineers should avoid working in villages.', '적정 기술: 단순하고 지역에 맞아야 성공한다는 내용이에요.'),
      q('How does the two-pot system keep food cool?', 'Heat is removed as water evaporates.', 'Cold sand is replaced every hour.', 'Electricity cools the larger pot.', 'The food is covered with ice.', '“As water evaporates from the sand, it carries heat away”'),
      q('Why does the author mention water pumps?', 'To give an example of a project that was poorly planned', 'To show how clean water improves people\'s health', 'To describe the cheapest invention', 'To explain how evaporation works', '수리할 사람을 교육하지 않아 실패한 사례예요.'),
      q('The word “involve” in the passage is closest in meaning to', 'include', 'pay', 'leave', 'warn', 'involve the community = 주민을 참여시키다 → include.'),
      q('Which of the following is NOT mentioned as part of a successful project?', 'Support from a large company', 'Materials found in the area', 'Participation by the community', 'Repairs that can be done nearby', '마지막 문장에 나온 세 가지에 대기업 지원은 없어요.'),
    ],
  }, '적정 기술은 단순하고 싸고 고치기 쉬워야 한다. 주민의 필요를 묻지 않거나 수리할 사람이 없으면 실패한다.', 'complicated=복잡한; repair=고치다; appropriate=알맞은; clay pot=질그릇; evaporate=증발하다; install=설치하다; involve=참여시키다'),

  A('ra10', 2, '초기 영화의 소리 (예술)', {
    title: 'When Movies Learned to Talk',
    body: 'The first films, shown in the 1890s, had no recorded sound, but theaters were rarely silent. A pianist or a small orchestra usually played during the show, partly to create a mood and partly to cover the noise of the projector.\n\nIn the late 1920s, new systems made it possible to play recorded speech together with moving pictures. Audiences were fascinated, and studios rushed to make “talkies.” The change was not easy for everyone. Early microphones could pick up sound only from a short distance, so actors had to stand close to them and could hardly move. Cameras were placed inside heavy boxes to hide their noise. As a result, many early sound films looked stiffer than the silent films made just before them.\n\nSome performers lost their careers because their voices did not match their images, and thousands of theater musicians lost their jobs. At the same time, new professions appeared, such as sound engineers and dialogue writers. Within a few years, equipment had improved, and film regained the freedom of movement it had briefly lost.',
    questions: [
      q('What does the passage mainly discuss?', 'The effects of adding recorded sound to films', 'The invention of the first film projector', 'The lives of famous silent film actors', 'Why audiences preferred silent films', '녹음된 소리가 들어오면서 생긴 변화와 영향이에요.'),
      q('According to the passage, why was music played during early films?', 'It helped hide the sound of the projector.', 'It told actors when to move.', 'It was required by law.', 'It replaced the actors\' recorded speech.', '“partly to cover the noise of the projector” → cover = hide.'),
      q('Why did many early sound films look stiff?', 'Actors had to stay near the microphones.', 'Actors wore heavy costumes.', 'Directors copied popular theater plays.', 'Cameras were moved too often.', '“actors had to stand close to them and could hardly move”'),
      q('The word “hardly” in the passage is closest in meaning to', 'almost not', 'very strongly', 'at last', 'with pleasure', 'hardly = 거의 ~않다. hard(열심히)와 헷갈리지 마세요.'),
      q('What is true about jobs in the film industry at that time?', 'Some disappeared while others were created.', 'Musicians were hired as sound engineers.', 'All actors kept their careers.', 'Dialogue writers were no longer needed.', '음악가는 일자리를 잃고(disappeared) 음향 기사·대사 작가가 생겼어요(created).'),
    ],
  }, '1920년대 말 유성 영화가 나오자 배우의 움직임이 제한되고 음악가는 일자리를 잃었지만, 새 직업이 생기고 장비도 곧 좋아졌다.', 'rarely=드물게; mood=분위기; fascinated=매료된; pick up=(소리를) 잡다; hardly=거의 ~않다; stiff=뻣뻣한; profession=직업; regain=되찾다'),

  A('ra11', 2, '공유지 문제 (경제학)', {
    title: 'Sharing a Common Resource',
    body: 'Imagine a lake where anyone may fish. Each person gains by catching one more fish, but if everyone does the same, there will soon be no fish left. Economists use this situation to explain why shared resources, such as forests, pastures, and clean air, are often overused.\n\nFor many years, experts assumed that there were only two solutions. Either the government had to control the resource, or it had to be divided and sold to private owners. The political scientist Elinor Ostrom questioned this view. She studied communities around the world, including mountain villages in Switzerland and Japan, that had managed shared land successfully for centuries.\n\nOstrom found that these groups had several things in common. They made their own rules, watched one another\'s behavior, and gave small punishments that grew larger if someone broke the rules again. Because members had helped to design the system, they were willing to follow it. In 2009, Ostrom became the first woman to receive the Nobel Prize in economics for this work.',
    questions: [
      q('What is the passage mainly about?', 'How communities can manage shared resources', 'Why fishing should be illegal in lakes', 'The history of the Nobel Prize', 'Farming methods in Switzerland and Japan', '공유 자원의 남용 문제와 공동체의 해결 방식이에요.'),
      q('Why does the author describe a lake in the first paragraph?', 'To make an economic idea easy to understand', 'To introduce a place that Ostrom studied', 'To explain how fish reproduce', 'To show that lakes are privately owned', '“Imagine a lake...” → 추상적인 개념을 쉬운 예로 설명하려고.'),
      q('What did Ostrom question?', 'The idea that only two solutions were possible', 'The need to protect forests', 'The rules made by villages in the mountains', 'The use of punishments', '“experts assumed that there were only two solutions ... Ostrom questioned this view”'),
      q('According to the passage, why did members follow the rules?', 'They had taken part in making them.', 'They were afraid of the government.', 'They were paid to do so.', 'The rules never changed.', '“Because members had helped to design the system, they were willing to follow it.”'),
      q('The phrase “in common” in the passage means that the groups', 'were similar in some ways', 'lived in the same place', 'used the same language', 'were not very special', 'have ~ in common = ~라는 공통점이 있다.'),
    ],
  }, '함께 쓰는 자원은 남용되기 쉽지만, 오스트롬은 주민이 직접 규칙을 만들고 서로 지켜본 공동체가 수백 년간 잘 관리해 왔음을 밝혔다.', 'resource=자원; overuse=남용하다; assume=가정하다; divide=나누다; question=의문을 제기하다; have ~ in common=공통점이 있다; punishment=처벌; be willing to=기꺼이 ~하다'),

  A('ra12', 2, '개미와 식물의 협력 (생물학)', {
    title: 'A Useful Partnership',
    body: 'In the dry forests of Central America, a type of acacia tree has an unusual way of defending itself: it keeps an army of ants. The ants live inside the tree\'s large, hollow thorns and feed on sweet liquid that the tree produces. They also eat small, protein-rich structures that grow at the tips of the leaves.\n\nIn return, the ants protect their home. When an insect or even a large animal tries to eat the leaves, the ants rush out and bite it. They also destroy young plants that sprout near the tree, which reduces competition for sunlight and water.\n\nIn the 1960s, the biologist Daniel Janzen tested how important this relationship was. He removed the ants from some trees and left them on others. The trees without ants were soon damaged by insects and covered by other plants, and many of them died. Trees with ants grew much faster. Scientists call a relationship in which both species benefit mutualism, and the acacia and its ants remain one of the clearest examples.',
    questions: [
      q('What is the main topic of the passage?', 'A relationship that helps both a tree and ants', 'How ants destroy forests', 'The best way to grow acacia trees at home', 'Insects that live in Central America', '나무는 집과 먹이를, 개미는 보호를 준다 → 서로 이익(mutualism).'),
      q('Which of the following do the ants receive from the tree?', 'Food and a place to live', 'Protection from other ants', 'Young plants to eat', 'Water stored in the roots', '가시 속에서 살고(live inside the thorns) 단 액체를 먹어요(feed on sweet liquid).'),
      q('Why do the ants destroy plants near the tree?', 'The passage suggests it gives the tree more light and water.', 'The passage says they use the plants to build nests.', 'The passage says the plants are poisonous.', 'The passage suggests they mistake them for insects.', '“which reduces competition for sunlight and water” → 경쟁이 줄어 빛과 물을 더 얻는다.'),
      q('What did Janzen’s experiment show?', 'Trees without ants had trouble surviving.', 'Ants preferred trees that were damaged.', 'Trees grew faster without ants.', 'Insects avoided trees without ants.', '개미를 없앤 나무는 곧 손상되고 많이 죽었어요.'),
      q('The word “sprout” in the passage is closest in meaning to', 'begin to grow', 'fall down', 'produce fruit', 'dry out', 'sprout = 싹트다 → begin to grow.'),
    ],
  }, '아카시아는 개미에게 집과 먹이를 주고, 개미는 나무를 지킨다. 개미를 없앤 실험에서 나무는 많이 죽었다(상리 공생).', 'defend=방어하다; hollow=속이 빈; thorn=가시; feed on=~을 먹고 살다; in return=그 대가로; competition=경쟁; sprout=싹트다; benefit=이익을 얻다'),
]

export const READING_ALL: ReadingItem[] = [...READING_WORDS, ...READING_DAILY, ...READING_ACADEMIC]
