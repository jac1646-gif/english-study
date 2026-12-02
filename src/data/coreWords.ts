/**
 * 기초 단계 기본 단어. 형식: "#주제" 줄 다음에 "단어|품사|뜻" 줄.
 * 품사: 명 동 형 부 전 접 대 감
 * 더 많은 단어는 이후 AI로 단계별 추가한다.
 */
const RAW = `
#사람·가족
family|명|가족
father|명|아버지
mother|명|어머니
parent|명|부모
brother|명|형제, 형, 오빠, 남동생
sister|명|자매, 누나, 언니, 여동생
son|명|아들
daughter|명|딸
child|명|아이
baby|명|아기
friend|명|친구
people|명|사람들
person|명|사람
man|명|남자
woman|명|여자
boy|명|소년
girl|명|소녀
name|명|이름
age|명|나이
neighbor|명|이웃
#학교·공부
school|명|학교
student|명|학생
teacher|명|선생님
class|명|수업, 반
classroom|명|교실
homework|명|숙제
test|명|시험
question|명|질문
answer|명|대답, 정답
book|명|책
library|명|도서관
word|명|단어
sentence|명|문장
language|명|언어
subject|명|과목, 주제
university|명|대학교
lesson|명|수업, 교훈
grade|명|성적, 학년
learn|동|배우다
study|동|공부하다
teach|동|가르치다
read|동|읽다
write|동|쓰다
#시간·날짜
time|명|시간
day|명|날, 하루
week|명|주
month|명|달, 월
year|명|해, 년
today|부|오늘
tomorrow|부|내일
yesterday|부|어제
morning|명|아침
afternoon|명|오후
evening|명|저녁
night|명|밤
hour|명|시간(1시간)
minute|명|분
weekend|명|주말
early|형|이른, 일찍
late|형|늦은, 늦게
always|부|항상
usually|부|보통
often|부|자주
sometimes|부|가끔
never|부|절대 ~않다
now|부|지금
soon|부|곧
again|부|다시
#집·생활
house|명|집
home|명|집, 가정
room|명|방
kitchen|명|부엌
bathroom|명|화장실, 욕실
bed|명|침대
door|명|문
window|명|창문
table|명|탁자
chair|명|의자
key|명|열쇠
phone|명|전화, 휴대폰
computer|명|컴퓨터
money|명|돈
bag|명|가방
clothes|명|옷
shoes|명|신발
water|명|물
light|명|빛, 전등
rent|명|집세, 월세
#음식
food|명|음식
breakfast|명|아침 식사
lunch|명|점심 식사
dinner|명|저녁 식사
rice|명|밥, 쌀
bread|명|빵
meat|명|고기
fish|명|생선, 물고기
egg|명|달걀
fruit|명|과일
apple|명|사과
vegetable|명|채소
milk|명|우유
coffee|명|커피
tea|명|차
restaurant|명|식당
menu|명|메뉴
hungry|형|배고픈
thirsty|형|목마른
delicious|형|맛있는
eat|동|먹다
drink|동|마시다
cook|동|요리하다
order|동|주문하다
#장소·이동
city|명|도시
country|명|나라, 시골
street|명|거리
store|명|가게
market|명|시장
hospital|명|병원
bank|명|은행
station|명|역
airport|명|공항
office|명|사무실
park|명|공원
place|명|장소
bus|명|버스
train|명|기차
car|명|자동차
ticket|명|표
map|명|지도
left|명|왼쪽
right|명|오른쪽
near|전|~ 가까이에
far|형|먼
here|부|여기
there|부|거기
go|동|가다
come|동|오다
walk|동|걷다
drive|동|운전하다
arrive|동|도착하다
leave|동|떠나다
travel|동|여행하다
#기본 동사
be|동|~이다, 있다
have|동|가지다, 먹다
do|동|하다
make|동|만들다
get|동|얻다, 받다
take|동|가져가다, 타다
give|동|주다
see|동|보다
look|동|보다, ~처럼 보이다
watch|동|지켜보다
hear|동|듣다(들리다)
listen|동|듣다(귀 기울이다)
say|동|말하다
tell|동|말해 주다
speak|동|말하다(언어를)
talk|동|이야기하다
ask|동|묻다, 요청하다
know|동|알다
think|동|생각하다
want|동|원하다
need|동|필요하다
like|동|좋아하다
love|동|사랑하다
feel|동|느끼다
use|동|사용하다
find|동|찾다
help|동|돕다
try|동|시도하다
start|동|시작하다
finish|동|끝내다
stop|동|멈추다
open|동|열다
close|동|닫다
buy|동|사다
sell|동|팔다
pay|동|지불하다
work|동|일하다
play|동|놀다, 경기하다
live|동|살다
sleep|동|자다
wait|동|기다리다
call|동|전화하다, 부르다
meet|동|만나다
understand|동|이해하다
remember|동|기억하다
forget|동|잊다
choose|동|고르다
change|동|바꾸다
bring|동|가져오다
send|동|보내다
keep|동|유지하다, 계속하다
put|동|놓다
sit|동|앉다
stand|동|서다
run|동|달리다
become|동|~이 되다
believe|동|믿다
hope|동|바라다
plan|동|계획하다
#기본 형용사
good|형|좋은
bad|형|나쁜
big|형|큰
small|형|작은
long|형|긴
short|형|짧은
new|형|새로운
old|형|오래된, 나이 든
young|형|젊은
hot|형|뜨거운, 더운
cold|형|차가운, 추운
warm|형|따뜻한
easy|형|쉬운
difficult|형|어려운
important|형|중요한
different|형|다른
same|형|같은
happy|형|행복한
sad|형|슬픈
tired|형|피곤한
busy|형|바쁜
free|형|자유로운, 무료의
expensive|형|비싼
cheap|형|싼
beautiful|형|아름다운
kind|형|친절한
quiet|형|조용한
loud|형|시끄러운
fast|형|빠른
slow|형|느린
clean|형|깨끗한
dirty|형|더러운
full|형|가득 찬, 배부른
empty|형|비어 있는
right|형|옳은, 맞는
wrong|형|틀린
sure|형|확실한
ready|형|준비된
sick|형|아픈
healthy|형|건강한
interesting|형|흥미로운
boring|형|지루한
favorite|형|가장 좋아하는
special|형|특별한
possible|형|가능한
#감정·건강
feeling|명|느낌, 감정
angry|형|화난
afraid|형|두려워하는
worried|형|걱정하는
excited|형|신이 난
nervous|형|긴장한
lonely|형|외로운
proud|형|자랑스러운
health|명|건강
body|명|몸
head|명|머리
hand|명|손
medicine|명|약
doctor|명|의사
pain|명|통증
#일·돈
job|명|직업, 일
company|명|회사
money|명|돈
price|명|가격
card|명|카드
cash|명|현금
account|명|계좌, 계정
problem|명|문제
idea|명|생각, 아이디어
information|명|정보
reason|명|이유
example|명|예, 예시
way|명|길, 방법
thing|명|물건, 것
part|명|부분
#자연·날씨
weather|명|날씨
rain|명|비
snow|명|눈
sun|명|해, 태양
wind|명|바람
sky|명|하늘
tree|명|나무
flower|명|꽃
animal|명|동물
dog|명|개
cat|명|고양이
season|명|계절
spring|명|봄
summer|명|여름
fall|명|가을
winter|명|겨울
#기능어
and|접|그리고
but|접|그러나
or|접|또는
because|접|~ 때문에
so|접|그래서
if|접|만약 ~라면
when|접|~할 때
before|전|~ 전에
after|전|~ 후에
with|전|~와 함께
without|전|~ 없이
about|전|~에 대해
from|전|~로부터
between|전|~ 사이에
during|전|~ 동안
every|형|모든, 매~
many|형|많은(셀 수 있는)
much|형|많은(셀 수 없는)
some|형|약간의
few|형|거의 없는, 몇몇의
all|형|모든
each|형|각각의
other|형|다른
only|부|오직
also|부|또한
very|부|매우
really|부|정말
too|부|너무, 또한
still|부|아직도
already|부|이미
together|부|함께
maybe|부|아마
#유학 준비
abroad|부|해외에
visa|명|비자
passport|명|여권
dormitory|명|기숙사
roommate|명|룸메이트
professor|명|교수
major|명|전공
semester|명|학기
schedule|명|일정
deadline|명|마감일
campus|명|캠퍼스
apply|동|지원하다, 신청하다
prepare|동|준비하다
explain|동|설명하다
practice|동|연습하다
improve|동|향상시키다
discuss|동|토론하다
borrow|동|빌리다
`

export interface CoreWord {
  word: string
  pos: string
  meaning: string
  topic: string
}

export function parseCoreWords(): CoreWord[] {
  const out: CoreWord[] = []
  const seen = new Set<string>()
  let topic = ''
  for (const line of RAW.split('\n')) {
    const l = line.trim()
    if (!l) continue
    if (l.startsWith('#')) {
      topic = l.slice(1)
      continue
    }
    const [word, pos, meaning] = l.split('|')
    if (!word || !meaning || seen.has(word)) continue
    seen.add(word)
    out.push({ word, pos, meaning, topic })
  }
  return out
}
