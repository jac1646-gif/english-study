/**
 * 토플 기초 단계 기본 단어.
 * 형식: "#주제" 줄 다음에 "단어|품사|뜻|동의어(쉼표로 구분, 없으면 비움)" 줄.
 * 품사: 명 동 형 부 표현
 * 토플 기초반 교재 수준(학술 어휘 + 동의어 바꿔 말하기, 캠퍼스·생활 표현)에 맞춰 직접 고른 목록.
 */
const RAW = `
#학술 동사: 연구·분석
examine|동|조사하다, 검토하다|inspect, investigate, study
analyze|동|분석하다|examine, evaluate, break down
assess|동|평가하다|evaluate, judge, estimate
evaluate|동|평가하다|assess, judge, rate
estimate|동|추정하다, 어림잡다|calculate, approximate, guess
measure|동|측정하다|gauge, quantify, calculate
observe|동|관찰하다|watch, notice, monitor
detect|동|감지하다, 발견하다|discover, notice, identify
identify|동|확인하다, 식별하다|recognize, distinguish, pinpoint
classify|동|분류하다|categorize, sort, group
categorize|동|분류하다|classify, sort, group
interpret|동|해석하다|explain, understand, read
indicate|동|나타내다, 가리키다|show, suggest, signal
demonstrate|동|보여주다, 증명하다|show, prove, illustrate
illustrate|동|보여주다, 설명하다|show, depict, demonstrate
reveal|동|드러내다|disclose, expose, show
confirm|동|확인하다, 입증하다|verify, prove, support
verify|동|검증하다|confirm, check, validate
determine|동|결정하다, 알아내다|decide, establish, find out
investigate|동|조사하다|examine, explore, look into
explore|동|탐구하다, 탐험하다|investigate, examine, survey
survey|동|조사하다, 살펴보다|examine, study, review
predict|동|예측하다|forecast, foresee, anticipate
anticipate|동|예상하다|expect, foresee, predict
hypothesize|동|가설을 세우다|propose, suppose, theorize
assume|동|가정하다, 추정하다|suppose, presume, believe
conclude|동|결론짓다|deduce, infer, decide
infer|동|추론하다|deduce, conclude, gather
deduce|동|추론하다|infer, conclude, reason
distinguish|동|구별하다|differentiate, tell apart, discriminate
compare|동|비교하다|contrast, weigh, match
contrast|동|대조하다|compare, differ, oppose
emphasize|동|강조하다|stress, highlight, underline
highlight|동|강조하다|emphasize, stress, spotlight
describe|동|묘사하다|depict, portray, explain
depict|동|묘사하다|portray, represent, describe
represent|동|나타내다, 대표하다|stand for, symbolize, depict
refer|동|언급하다, 참조하다|mention, cite, allude
cite|동|인용하다, 언급하다|quote, mention, refer to
define|동|정의하다|explain, describe, specify
#학술 동사: 변화·증감
increase|동|증가하다|rise, grow, expand
decrease|동|감소하다|decline, drop, reduce
decline|동|감소하다, 거절하다|decrease, drop, refuse
expand|동|확장하다|enlarge, extend, grow
extend|동|연장하다, 뻗다|lengthen, expand, stretch
enlarge|동|확대하다|expand, magnify, increase
shrink|동|줄어들다|contract, diminish, reduce
diminish|동|줄어들다|decrease, lessen, reduce
reduce|동|줄이다|decrease, lower, cut
accelerate|동|가속하다|speed up, hasten, quicken
alter|동|바꾸다|change, modify, adjust
modify|동|수정하다|change, alter, adjust
adjust|동|조정하다|adapt, modify, alter
adapt|동|적응하다, 조정하다|adjust, modify, accommodate
transform|동|변형시키다|change, convert, alter
convert|동|전환하다|change, transform, turn
evolve|동|진화하다, 발전하다|develop, progress, grow
fluctuate|동|변동하다|vary, change, swing
vary|동|다르다, 다양하다|differ, change, fluctuate
expand|동|확장하다|enlarge, extend, grow
emerge|동|나타나다|appear, arise, surface
appear|동|나타나다|emerge, arise, show up
vanish|동|사라지다|disappear, fade, die out
disappear|동|사라지다|vanish, fade, die out
eliminate|동|제거하다|remove, get rid of, eradicate
remove|동|제거하다|eliminate, take away, extract
eradicate|동|근절하다|eliminate, wipe out, abolish
abolish|동|폐지하다|end, eliminate, cancel
replace|동|대체하다|substitute, supplant, take the place of
substitute|동|대신하다|replace, swap, exchange
restore|동|복원하다|repair, renew, rebuild
enhance|동|향상시키다|improve, boost, strengthen
improve|동|개선하다|enhance, better, upgrade
strengthen|동|강화하다|reinforce, fortify, intensify
reinforce|동|강화하다|strengthen, support, fortify
intensify|동|강화하다, 심해지다|strengthen, heighten, increase
weaken|동|약화시키다|undermine, diminish, impair
deteriorate|동|악화되다|worsen, decline, decay
deplete|동|고갈시키다|exhaust, use up, consume
exhaust|동|다 써버리다, 지치게 하다|deplete, use up, tire
#학술 동사: 원인·결과·관계
cause|동|일으키다|produce, trigger, lead to
trigger|동|유발하다|cause, spark, set off
generate|동|만들어내다, 발생시키다|produce, create, cause
produce|동|생산하다|make, create, generate
contribute|동|기여하다, 원인이 되다|add to, lead to, help
result|동|결과로 생기다|follow, arise, stem
stem|동|~에서 생기다|arise, originate, derive
derive|동|끌어내다, 유래하다|obtain, get, originate
originate|동|비롯되다|arise, begin, stem
affect|동|영향을 주다|influence, impact, change
influence|동|영향을 주다|affect, shape, sway
impact|동|영향을 주다|affect, influence, hit
determine|동|결정하다|decide, establish, shape
depend|동|의존하다|rely, count on, hinge
rely|동|의존하다|depend, count on, trust
relate|동|관련시키다|connect, link, associate
associate|동|연관 짓다|connect, link, relate
link|동|연결하다|connect, join, associate
correlate|동|상관관계가 있다|correspond, relate, connect
combine|동|결합하다|merge, join, integrate
integrate|동|통합하다|combine, incorporate, merge
merge|동|합병하다, 합치다|combine, unite, join
separate|동|분리하다|divide, split, detach
isolate|동|고립시키다, 분리하다|separate, detach, cut off
involve|동|포함하다, 관련시키다|include, entail, contain
include|동|포함하다|contain, involve, cover
consist|동|구성되다|comprise, be made up, include
comprise|동|구성하다|consist of, include, contain
constitute|동|구성하다|make up, form, compose
contain|동|포함하다|hold, include, comprise
require|동|필요로 하다|need, demand, call for
demand|동|요구하다|require, call for, insist
enable|동|가능하게 하다|allow, permit, empower
allow|동|허락하다|permit, let, enable
prevent|동|막다|stop, hinder, block
hinder|동|방해하다|obstruct, impede, hamper
inhibit|동|억제하다|restrain, hinder, suppress
promote|동|촉진하다, 홍보하다|encourage, boost, advance
facilitate|동|용이하게 하다|ease, help, assist
#학술 동사: 행동·생존
acquire|동|얻다, 습득하다|obtain, gain, get
obtain|동|얻다|acquire, gain, get
gain|동|얻다|acquire, obtain, earn
achieve|동|성취하다|accomplish, attain, reach
attain|동|달성하다|achieve, reach, accomplish
accomplish|동|완수하다|achieve, complete, fulfill
maintain|동|유지하다, 주장하다|keep, preserve, sustain
sustain|동|유지하다, 지탱하다|maintain, support, keep up
preserve|동|보존하다|protect, conserve, maintain
conserve|동|보존하다, 아끼다|preserve, save, protect
protect|동|보호하다|defend, shield, guard
survive|동|살아남다|endure, outlast, persist
endure|동|견디다|withstand, bear, tolerate
tolerate|동|견디다, 용인하다|endure, bear, put up with
withstand|동|견뎌내다|resist, endure, survive
resist|동|저항하다|oppose, withstand, defy
persist|동|지속되다|continue, last, endure
thrive|동|번성하다|flourish, prosper, grow
flourish|동|번창하다|thrive, prosper, bloom
dominate|동|지배하다|control, rule, prevail
compete|동|경쟁하다|contend, rival, vie
cooperate|동|협력하다|collaborate, work together, unite
collaborate|동|협업하다|cooperate, work together, team up
interact|동|상호작용하다|communicate, connect, engage
migrate|동|이동하다, 이주하다|move, relocate, travel
inhabit|동|거주하다, 서식하다|live in, occupy, dwell
occupy|동|차지하다|fill, take up, inhabit
consume|동|소비하다, 먹다|use, eat, devour
absorb|동|흡수하다|take in, soak up, assimilate
release|동|방출하다|emit, discharge, free
emit|동|내뿜다|release, give off, discharge
store|동|저장하다|keep, save, accumulate
accumulate|동|축적하다|gather, collect, build up
distribute|동|분배하다, 분포시키다|spread, allocate, scatter
transport|동|운반하다|carry, move, transfer
transfer|동|옮기다|move, shift, transport
extract|동|추출하다|remove, draw out, obtain
exploit|동|이용하다, 착취하다|use, utilize, take advantage of
utilize|동|이용하다|use, employ, harness
employ|동|사용하다, 고용하다|use, utilize, hire
#학술 동사: 생각·의사소통
argue|동|주장하다|claim, contend, assert
claim|동|주장하다|assert, maintain, argue
assert|동|단언하다|claim, declare, state
propose|동|제안하다|suggest, recommend, put forward
suggest|동|제안하다, 암시하다|propose, imply, indicate
imply|동|암시하다|suggest, hint, indicate
recommend|동|추천하다|suggest, advise, propose
acknowledge|동|인정하다|admit, accept, recognize
recognize|동|인식하다, 인정하다|identify, acknowledge, realize
perceive|동|인지하다|notice, sense, recognize
comprehend|동|이해하다|understand, grasp, follow
convey|동|전달하다|communicate, express, transmit
inform|동|알리다|tell, notify, advise
notify|동|통지하다|inform, tell, alert
clarify|동|명확히 하다|explain, clear up, simplify
justify|동|정당화하다|defend, explain, support
criticize|동|비판하다|condemn, attack, blame
challenge|동|이의를 제기하다|question, dispute, contest
oppose|동|반대하다|resist, object to, counter
support|동|지지하다|back, uphold, endorse
emphasize|동|강조하다|stress, highlight, underline
consider|동|고려하다|think about, regard, weigh
regard|동|여기다|consider, view, see
devise|동|고안하다|invent, create, design
invent|동|발명하다|create, devise, design
design|동|설계하다|plan, create, devise
establish|동|설립하다, 확립하다|found, set up, create
implement|동|시행하다|carry out, execute, apply
apply|동|적용하다, 지원하다|use, employ, submit
#학술 형용사: 정도·성질
significant|형|중요한, 상당한|important, considerable, notable
considerable|형|상당한|significant, substantial, large
substantial|형|상당한|considerable, large, significant
crucial|형|매우 중요한|essential, vital, critical
essential|형|필수적인|necessary, vital, crucial
vital|형|필수적인|essential, crucial, critical
fundamental|형|근본적인|basic, essential, primary
primary|형|주된, 최초의|main, chief, principal
principal|형|주요한|main, chief, primary
major|형|주요한|main, significant, key
minor|형|작은, 사소한|small, slight, trivial
trivial|형|사소한|minor, insignificant, petty
negligible|형|무시해도 될 정도의|minor, trivial, insignificant
massive|형|거대한|huge, enormous, vast
enormous|형|거대한|huge, vast, immense
immense|형|막대한|huge, vast, enormous
vast|형|광대한|huge, immense, enormous
tiny|형|아주 작은|minute, small, little
minute|형|극히 작은|tiny, microscopic, minuscule
abundant|형|풍부한|plentiful, ample, rich
scarce|형|부족한, 드문|rare, limited, insufficient
rare|형|드문|uncommon, scarce, unusual
common|형|흔한|usual, ordinary, widespread
widespread|형|널리 퍼진|common, prevalent, extensive
prevalent|형|널리 퍼진|common, widespread, dominant
extensive|형|광범위한|broad, wide, comprehensive
comprehensive|형|포괄적인|complete, thorough, extensive
thorough|형|철저한|complete, careful, detailed
accurate|형|정확한|precise, exact, correct
precise|형|정밀한|exact, accurate, specific
approximate|형|대략의|rough, estimated, close
apparent|형|명백한, 겉보기의|obvious, evident, seeming
evident|형|분명한|obvious, clear, apparent
obvious|형|명백한|clear, evident, apparent
explicit|형|명시적인|clear, direct, specific
implicit|형|암시적인|indirect, implied, unstated
distinct|형|뚜렷한, 별개의|clear, different, separate
similar|형|비슷한|alike, comparable, akin
identical|형|동일한|same, equal, alike
diverse|형|다양한|various, varied, different
various|형|여러 가지의|diverse, different, several
complex|형|복잡한|complicated, intricate, involved
intricate|형|복잡한|complex, detailed, elaborate
simple|형|단순한|easy, basic, plain
rapid|형|빠른|fast, quick, swift
gradual|형|점진적인|slow, steady, progressive
sudden|형|갑작스러운|abrupt, unexpected, quick
constant|형|끊임없는, 일정한|continuous, steady, stable
stable|형|안정적인|steady, constant, secure
permanent|형|영구적인|lasting, enduring, perpetual
temporary|형|일시적인|brief, short-term, momentary
ancient|형|고대의|old, early, prehistoric
contemporary|형|현대의, 동시대의|modern, current, present-day
modern|형|현대의|contemporary, current, recent
traditional|형|전통적인|conventional, customary, classic
conventional|형|관습적인|traditional, usual, standard
#학술 형용사: 판단·태도
efficient|형|효율적인|effective, productive, economical
effective|형|효과적인|efficient, successful, useful
adequate|형|충분한|sufficient, enough, satisfactory
sufficient|형|충분한|enough, adequate, ample
inadequate|형|불충분한|insufficient, lacking, poor
appropriate|형|적절한|suitable, proper, fitting
suitable|형|알맞은|appropriate, fit, proper
relevant|형|관련 있는|related, pertinent, applicable
reliable|형|믿을 수 있는|dependable, trustworthy, consistent
valid|형|타당한|sound, legitimate, reasonable
plausible|형|그럴듯한|likely, believable, reasonable
feasible|형|실현 가능한|possible, practical, viable
potential|형|잠재적인|possible, likely, prospective
inevitable|형|피할 수 없는|unavoidable, certain, sure
crucial|형|결정적인|critical, vital, key
beneficial|형|유익한|helpful, useful, advantageous
harmful|형|해로운|damaging, dangerous, detrimental
detrimental|형|해로운|harmful, damaging, destructive
hostile|형|적대적인|unfriendly, aggressive, adverse
favorable|형|유리한, 호의적인|positive, advantageous, good
dependent|형|의존하는|reliant, contingent, conditional
independent|형|독립적인|autonomous, free, self-sufficient
capable|형|능력 있는|able, competent, skilled
vulnerable|형|취약한|weak, exposed, susceptible
susceptible|형|민감한, 영향받기 쉬운|vulnerable, prone, sensitive
resistant|형|저항력 있는|immune, impervious, tough
flexible|형|유연한|adaptable, adjustable, elastic
rigid|형|딱딱한, 엄격한|stiff, strict, inflexible
fragile|형|깨지기 쉬운|delicate, breakable, weak
durable|형|내구성 있는|lasting, sturdy, tough
irreversible|형|되돌릴 수 없는|permanent, irreparable, final
controversial|형|논란이 많은|debatable, disputed, contentious
skeptical|형|회의적인|doubtful, suspicious, unconvinced
#학술 명사
evidence|명|증거|proof, sign, data
theory|명|이론|hypothesis, idea, explanation
hypothesis|명|가설|theory, assumption, proposition
concept|명|개념|idea, notion, theory
principle|명|원리, 원칙|rule, law, standard
phenomenon|명|현상|event, occurrence, fact
factor|명|요인|element, cause, aspect
aspect|명|측면|feature, side, element
feature|명|특징|characteristic, trait, quality
characteristic|명|특징|feature, trait, quality
trait|명|특성|characteristic, feature, quality
function|명|기능|role, purpose, use
structure|명|구조|framework, form, organization
component|명|구성 요소|part, element, ingredient
element|명|요소, 원소|component, part, factor
process|명|과정|procedure, method, system
method|명|방법|technique, approach, way
approach|명|접근법|method, way, strategy
strategy|명|전략|plan, approach, tactic
technique|명|기술, 기법|method, skill, approach
outcome|명|결과|result, consequence, effect
consequence|명|결과|result, outcome, effect
impact|명|영향|effect, influence, consequence
benefit|명|이점|advantage, gain, profit
advantage|명|이점|benefit, strength, edge
drawback|명|단점|disadvantage, weakness, flaw
obstacle|명|장애물|barrier, hurdle, obstruction
resource|명|자원|supply, asset, material
source|명|근원, 출처|origin, cause, root
origin|명|기원|source, beginning, root
period|명|기간, 시대|era, age, time
era|명|시대|age, period, epoch
decade|명|10년||
century|명|세기, 100년||
generation|명|세대|age group, era, peers
population|명|인구, 개체 수|inhabitants, residents, people
species|명|종(생물)|kind, type, breed
environment|명|환경|surroundings, habitat, setting
habitat|명|서식지|home, environment, territory
region|명|지역|area, zone, district
territory|명|영토, 영역|area, region, land
climate|명|기후|weather, conditions, environment
temperature|명|온도|heat, warmth, degree
surface|명|표면|exterior, outside, top
layer|명|층|level, stratum, coating
volume|명|부피, 양|amount, quantity, capacity
quantity|명|양|amount, number, volume
proportion|명|비율|ratio, percentage, share
ratio|명|비율|proportion, rate, percentage
range|명|범위|scope, extent, variety
extent|명|정도, 범위|degree, scope, range
trend|명|경향|tendency, pattern, movement
pattern|명|패턴, 양식|design, model, trend
tendency|명|경향|trend, inclination, habit
#자연과학: 생물·환경·우주
organism|명|생물, 유기체|creature, living thing, being
cell|명|세포||
gene|명|유전자||
predator|명|포식자|hunter, killer, carnivore
prey|명|먹이, 사냥감|victim, quarry, target
mammal|명|포유류||
reptile|명|파충류||
insect|명|곤충|bug||
fossil|명|화석|remains, relic||
extinction|명|멸종|dying out, disappearance, destruction
ecosystem|명|생태계|environment, habitat, biome
nutrient|명|영양소|nourishment, food||
photosynthesis|명|광합성||
oxygen|명|산소||
carbon|명|탄소||
pollution|명|오염|contamination||
erosion|명|침식|wearing away, corrosion||
sediment|명|퇴적물|deposit, residue||
glacier|명|빙하||
volcano|명|화산||
earthquake|명|지진||
atmosphere|명|대기, 분위기|air, sky, mood
planet|명|행성||
orbit|명|궤도|path, circuit, revolution
gravity|명|중력||
galaxy|명|은하||
telescope|명|망원경||
comet|명|혜성||
asteroid|명|소행성||
rotate|동|회전하다, 자전하다|spin, turn, revolve
revolve|동|공전하다, 돌다|orbit, circle, rotate
collide|동|충돌하다|crash, hit, strike
#사회·역사·경제
society|명|사회|community, culture, civilization
civilization|명|문명|society, culture, development
culture|명|문화|civilization, customs, tradition
custom|명|관습|tradition, practice, habit
tradition|명|전통|custom, convention, practice
ritual|명|의식|ceremony, rite, custom
settlement|명|정착지, 합의|colony, community, agreement
colony|명|식민지, 군체|settlement, territory||
empire|명|제국|kingdom, realm||
agriculture|명|농업|farming, cultivation||
cultivate|동|경작하다, 기르다|grow, farm, develop
harvest|명|수확|crop, yield, gathering
trade|명|무역, 거래|commerce, business, exchange
commerce|명|상업|trade, business||
economy|명|경제||
industry|명|산업|business, manufacturing||
labor|명|노동|work, effort, workers
wage|명|임금|pay, salary, earnings
income|명|소득|earnings, salary, revenue
revenue|명|수익|income, profit, earnings
demand|명|수요, 요구|need, request, call
supply|명|공급|provision, stock, source
investment|명|투자||
policy|명|정책|plan, rule, strategy
government|명|정부|administration, state||
authority|명|권한, 당국|power, control, official
citizen|명|시민|resident, inhabitant||
immigrant|명|이민자|newcomer, settler||
urban|형|도시의|city, metropolitan, municipal
rural|형|시골의|country, rustic, agricultural
social|형|사회의, 사교적인|communal, public, community
economic|형|경제의|financial, fiscal, commercial
political|형|정치의|governmental, civic||
#캠퍼스 생활 (표현)
academic advisor|표현|학업 지도 교수|
office hours|표현|교수 면담 시간|
course registration|표현|수강 신청|
drop a class|표현|수강을 취소하다|
add a class|표현|수강 과목을 추가하다|
prerequisite|명|선수 과목, 전제 조건|requirement, condition
syllabus|명|강의 계획서|outline, course plan
assignment|명|과제|task, homework, project
due date|표현|마감일|
extension|명|기한 연장|delay, postponement
midterm exam|표현|중간고사|
final exam|표현|기말고사|
lecture hall|표현|강의실|
study group|표현|스터디 모임|
lab report|표현|실험 보고서|
research paper|표현|연구 논문|
graduate student|표현|대학원생|
teaching assistant|표현|조교 (TA)|
tuition fee|표현|등록금|
scholarship|명|장학금|grant, award, bursary
financial aid|표현|학비 지원|
student ID|표현|학생증|
dormitory|명|기숙사|residence hall, dorm
roommate|명|룸메이트|
meal plan|표현|학생 식당 식권 요금제|
campus shuttle|표현|캠퍼스 셔틀버스|
career center|표현|취업 지원 센터|
counseling service|표현|상담 서비스|
tutoring center|표현|학습 지도 센터|
club fair|표현|동아리 박람회|
sign up for|표현|~에 등록하다, 신청하다|register for, enroll in
work-study job|표현|교내 근로 장학 일자리|
internship|명|인턴십|
major in|표현|~을 전공하다|specialize in, study
transfer credits|표현|학점을 인정받다|
fill out a form|표현|양식을 작성하다|complete a form
#일상생활·대화 (표현)
stop by|표현|잠깐 들르다|drop by, visit
check out|표현|확인하다, 살펴보다|look at, examine
figure out|표현|알아내다, 이해하다|work out, understand, solve
run out of|표현|~이 다 떨어지다|use up, exhaust
come up with|표현|생각해내다|think of, devise, invent
look forward to|표현|~을 기대하다|anticipate, await
put off|표현|미루다|postpone, delay
turn in|표현|제출하다|submit, hand in
hand in|표현|제출하다|submit, turn in
catch up on|표현|밀린 것을 따라잡다|
keep track of|표현|기록하다, 파악하다|monitor, follow
make up for|표현|만회하다, 보상하다|compensate for, offset
get along with|표현|~와 잘 지내다|
take care of|표현|처리하다, 돌보다|handle, look after
be supposed to|표현|~하기로 되어 있다|
I'm not sure yet.|표현|아직 잘 모르겠어요.|
That makes sense.|표현|그거 말 되네요. 이해돼요.|
It's up to you.|표현|당신이 정하세요.|
No wonder.|표현|어쩐지 그렇더라.|
I'll let you know.|표현|알려 줄게요.|
sign a lease|표현|임대 계약을 하다|
part-time job|표현|아르바이트|
grocery store|표현|식료품점|
pharmacy|명|약국|drugstore
appointment|명|약속, 예약|meeting, booking, reservation
reservation|명|예약|booking, appointment
refund|명|환불|repayment, reimbursement
receipt|명|영수증|
discount|명|할인|reduction, markdown
schedule|명|일정|timetable, plan, agenda
available|형|이용 가능한, 시간이 되는|free, accessible, obtainable
convenient|형|편리한|handy, useful, suitable
`

export interface CoreWord {
  word: string
  pos: string
  meaning: string
  topic: string
  synonyms?: string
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
    const [word, pos, meaning, syn] = l.split('|')
    if (!word || !meaning || seen.has(word.toLowerCase())) continue
    seen.add(word.toLowerCase())
    const synonyms = (syn ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .join(', ')
    out.push({ word, pos, meaning, topic, synonyms: synonyms || undefined })
  }
  return out
}
