/**
 * 토플 중급 단계 단어.
 * 형식은 coreWords와 같다: "#주제" 줄 다음에 "단어|품사|뜻|동의어(쉼표로 구분)".
 * 학술 강의·지문에 자주 나오는 어휘를 직접 고른 목록 (기초 단어보다 한 단계 위).
 */
import type { CoreWord } from './coreWords'

const RAW = `
#학술 동사: 주장·논증
contend|동|주장하다|argue, claim, maintain
assert|동|단언하다, 주장하다|declare, state, claim
refute|동|반박하다|disprove, rebut, counter
undermine|동|약화시키다|weaken, erode, damage
corroborate|동|뒷받침하다, 확증하다|confirm, support, verify
substantiate|동|입증하다|prove, confirm, validate
postulate|동|가정하다|propose, hypothesize, assume
infer|동|추론하다|deduce, conclude, derive
discern|동|알아차리다, 분간하다|detect, perceive, distinguish
speculate|동|추측하다|guess, theorize, conjecture
advocate|동|지지하다, 옹호하다|support, champion, promote
dispute|동|이의를 제기하다|challenge, contest, question
concede|동|(마지못해) 인정하다|admit, acknowledge, grant
reconcile|동|조화시키다, 화해시키다|harmonize, resolve, settle
#학술 동사: 변화·과정
deteriorate|동|악화되다|worsen, decline, degrade
fluctuate|동|변동하다|vary, shift, swing
diminish|동|줄어들다|decrease, reduce, shrink
proliferate|동|급증하다, 퍼지다|multiply, spread, increase
accumulate|동|축적되다|gather, collect, build up
disperse|동|흩어지다|scatter, spread, distribute
erode|동|침식하다, 약화시키다|wear away, weaken, corrode
emerge|동|나타나다|appear, arise, surface
evolve|동|진화하다, 발전하다|develop, progress, change
transform|동|변형시키다|convert, change, alter
facilitate|동|용이하게 하다|ease, assist, enable
hinder|동|방해하다|obstruct, impede, hamper
impede|동|지연시키다, 방해하다|hinder, block, slow
trigger|동|촉발하다|cause, spark, set off
sustain|동|유지하다, 지탱하다|maintain, support, keep up
exploit|동|이용하다, 착취하다|use, utilize, take advantage of
deplete|동|고갈시키다|exhaust, use up, drain
enhance|동|향상시키다|improve, boost, strengthen
compensate|동|보상하다, 메우다|make up for, offset, balance
replicate|동|복제하다, 재현하다|copy, reproduce, duplicate
#학술 형용사
plausible|형|그럴듯한|believable, likely, reasonable
ambiguous|형|모호한|unclear, vague, uncertain
inherent|형|본래의, 내재된|intrinsic, built-in, natural
prevalent|형|널리 퍼진|widespread, common, prevailing
substantial|형|상당한|considerable, significant, large
marginal|형|미미한, 가장자리의|slight, minor, small
comprehensive|형|포괄적인|thorough, complete, extensive
rigorous|형|엄격한, 철저한|strict, thorough, careful
arbitrary|형|임의의|random, unreasoned, chance
empirical|형|경험적인, 실증적인|observed, experimental, practical
hypothetical|형|가설의|theoretical, supposed, assumed
crucial|형|매우 중요한|vital, essential, critical
detrimental|형|해로운|harmful, damaging, destructive
feasible|형|실현 가능한|possible, practical, viable
indispensable|형|필수적인|essential, necessary, vital
intricate|형|복잡한|complex, complicated, elaborate
obsolete|형|구식의, 쓸모없는|outdated, old-fashioned, out of date
profound|형|심오한, 엄청난|deep, intense, great
scarce|형|부족한, 드문|rare, limited, insufficient
abundant|형|풍부한|plentiful, ample, rich
dormant|형|휴면 중인|inactive, sleeping, latent
robust|형|튼튼한, 강건한|strong, sturdy, solid
fragile|형|깨지기 쉬운|delicate, breakable, weak
tangible|형|만질 수 있는, 실재하는|concrete, physical, real
contemporary|형|동시대의, 현대의|modern, current, present-day
preliminary|형|예비의|initial, introductory, early
subsequent|형|그 다음의|later, following, succeeding
explicit|형|명시적인|clear, direct, stated
implicit|형|암시적인|implied, unstated, indirect
#학술 명사
hypothesis|명|가설|theory, assumption, proposition
phenomenon|명|현상|occurrence, event, happening
consensus|명|합의|agreement, accord, unanimity
discrepancy|명|불일치|difference, inconsistency, gap
correlation|명|상관관계|connection, relationship, link
criterion|명|기준|standard, measure, benchmark
implication|명|영향, 함축|consequence, effect, suggestion
paradigm|명|패러다임, 모범|model, pattern, framework
premise|명|전제|assumption, basis, proposition
constraint|명|제약|limitation, restriction, limit
catalyst|명|촉매, 계기|stimulus, trigger, spark
anomaly|명|변칙, 이례|irregularity, abnormality, exception
magnitude|명|규모, 크기|size, extent, scale
trait|명|특성|characteristic, feature, quality
mechanism|명|메커니즘, 구조|process, system, means
proportion|명|비율|ratio, share, percentage
sequence|명|순서, 연속|order, series, succession
threshold|명|문턱, 한계점|limit, boundary, starting point
tendency|명|경향|inclination, trend, propensity
#생물·생태
organism|명|유기체, 생물|creature, living thing, being
habitat|명|서식지|environment, home, territory
predator|명|포식자|hunter, killer, carnivore
prey|명|먹이, 사냥감|victim, quarry, target
species|명|종|type, kind, variety
adaptation|명|적응|adjustment, modification, change
mutation|명|돌연변이|alteration, variation, change
symbiosis|명|공생|cooperation, interdependence, partnership
camouflage|명|위장|disguise, concealment, cover
migrate|동|이동하다, 이주하다|move, relocate, travel
extinct|형|멸종한|vanished, died out, lost
hibernate|동|겨울잠을 자다|sleep, lie dormant, rest
pollinate|동|수분하다|fertilize, cross-pollinate, fertilise
photosynthesis|명|광합성|energy conversion, plant food making, light reaction
nutrient|명|영양소|nourishment, food, sustenance
offspring|명|자손, 새끼|young, descendants, progeny
reproduce|동|번식하다|breed, multiply, propagate
#지구과학·천문
sediment|명|퇴적물|deposit, residue, silt
erosion|명|침식|wearing away, weathering, corrosion
glacier|명|빙하|ice sheet, ice field, ice mass
volcanic|형|화산의|igneous, eruptive, fiery
tectonic|형|지각 구조의|crustal, geological, structural
fossil|명|화석|remains, relic, petrified trace
mineral|명|광물|ore, rock, inorganic substance
atmosphere|명|대기|air, sky, ozone layer
orbit|명|궤도|path, revolution, circuit
celestial|형|천체의, 하늘의|heavenly, astronomical, cosmic
precipitation|명|강수(량)|rainfall, rain, snowfall
drought|명|가뭄|dry spell, water shortage, aridity
terrain|명|지형|land, ground, landscape
crust|명|지각, 껍질|shell, surface, outer layer
#역사·사회·예술
civilization|명|문명|culture, society, nation
artifact|명|인공 유물|relic, object, item
settlement|명|정착지, 정착|colony, community, village
nomadic|형|유목의|wandering, roaming, migrant
agrarian|형|농업의|agricultural, farming, rural
colonize|동|식민지로 만들다|settle, occupy, populate
monarchy|명|군주제|kingdom, royalty, crown
democracy|명|민주주의|self-government, republic, representative system
revolution|명|혁명|uprising, revolt, transformation
commerce|명|상업|trade, business, commercial activity
urbanization|명|도시화|city growth, development, modernization
immigrant|명|이민자|newcomer, settler, migrant
heritage|명|유산|legacy, tradition, inheritance
aesthetic|형|미적인|artistic, visual, tasteful
depict|동|묘사하다|portray, show, represent
mural|명|벽화|wall painting, fresco, painting
ornament|명|장식|decoration, embellishment, accessory
genre|명|장르|category, type, style
#심리·교육
cognitive|형|인지의|mental, intellectual, thinking
perception|명|인식, 지각|awareness, understanding, sense
motivation|명|동기 부여|incentive, drive, inspiration
stimulus|명|자극|incentive, trigger, spur
reinforce|동|강화하다|strengthen, support, bolster
instinct|명|본능|intuition, impulse, inclination
bias|명|편견|prejudice, partiality, preference
retention|명|기억 유지, 보유|memory, recall, preservation
conformity|명|순응|compliance, obedience, adherence
peer|명|또래|equal, classmate, colleague
curriculum|명|교육 과정|syllabus, program, course
#캠퍼스 표현
prerequisite|명|선수 과목, 전제 조건|requirement, condition, precondition
transcript|명|성적 증명서|academic record, grade report, record
extension|명|기한 연장|postponement, more time, delay
tuition|명|수업료|fees, school fees, charges
scholarship|명|장학금|grant, award, financial aid
seminar|명|세미나|discussion class, workshop, tutorial
dormitory|명|기숙사|residence hall, hall, student housing
faculty|명|교수진|teaching staff, professors, instructors
enroll|동|등록하다|register, sign up, join
withdraw|동|(수강을) 취소하다, 물러나다|drop, pull out, retreat
submit|동|제출하다|hand in, turn in, deliver
revise|동|수정하다|edit, amend, rework
office hours|표현|교수 면담 시간|consultation hours, meeting time, open hours
fall behind|표현|뒤처지다|lag, trail, drop back
catch up on|표현|밀린 것을 따라잡다|make up, get up to date, recover
#연결어·태도
nevertheless|부|그럼에도 불구하고|however, still, yet
consequently|부|그 결과|therefore, as a result, thus
whereas|표현|반면에|while, although, but
furthermore|부|게다가|moreover, in addition, besides
predominantly|부|대체로, 주로|mainly, mostly, largely
ostensibly|부|표면상으로는|apparently, seemingly, supposedly
inevitably|부|필연적으로|unavoidably, necessarily, certainly
virtually|부|사실상|almost, nearly, practically
notably|부|특히|especially, particularly, remarkably
merely|부|단지|only, just, simply
#고급 학술 동사
allocate|동|할당하다, 배분하다|assign, distribute, allot
alleviate|동|완화하다|relieve, ease, reduce
amend|동|수정하다|revise, change, modify
articulate|동|분명히 표현하다|express, state, voice
augment|동|늘리다, 증대하다|increase, expand, add to
bolster|동|강화하다, 북돋우다|strengthen, support, boost
circumvent|동|피해 가다, 우회하다|avoid, bypass, get around
coincide|동|동시에 일어나다, 일치하다|occur together, match, correspond
commence|동|시작하다|begin, start, launch
conceive|동|생각해 내다, 상상하다|imagine, devise, think of
convene|동|소집하다, 모이다|assemble, gather, meet
culminate|동|정점에 이르다, 결국 ~이 되다|end, climax, conclude
curtail|동|줄이다, 단축하다|reduce, cut, limit
decipher|동|해독하다|decode, interpret, figure out
delineate|동|묘사하다, 윤곽을 나타내다|outline, describe, define
deviate|동|벗어나다|depart, diverge, stray
diffuse|동|퍼뜨리다, 확산시키다|spread, scatter, distribute
disrupt|동|방해하다, 지장을 주다|interrupt, disturb, upset
elicit|동|끌어내다|draw out, evoke, obtain
embody|동|구현하다, 상징하다|represent, express, personify
encompass|동|포함하다, 아우르다|include, cover, contain
endorse|동|지지하다, 승인하다|support, approve, back
entail|동|수반하다|involve, require, mean
exacerbate|동|악화시키다|worsen, aggravate, intensify
excavate|동|발굴하다|dig up, unearth, uncover
fabricate|동|만들어 내다, 조작하다|make, construct, invent
foster|동|촉진하다, 기르다|encourage, promote, nurture
hamper|동|방해하다|hinder, obstruct, impede
illuminate|동|밝히다, 설명하다|light up, clarify, explain
incorporate|동|포함하다, 통합하다|include, integrate, combine
induce|동|유도하다, 일으키다|cause, bring about, produce
intervene|동|개입하다|step in, interfere, mediate
manipulate|동|조작하다, 다루다|handle, control, influence
mitigate|동|완화하다|lessen, reduce, ease
navigate|동|길을 찾다, 항해하다|steer, find one's way, guide
necessitate|동|필요하게 만들다|require, demand, call for
nurture|동|양육하다, 키우다|raise, foster, care for
obscure|동|가리다, 모호하게 하다|hide, conceal, cloud
perpetuate|동|영속시키다|continue, maintain, preserve
precede|동|앞서다|come before, go before, lead
presume|동|추정하다|assume, suppose, believe
prohibit|동|금지하다|ban, forbid, outlaw
propel|동|나아가게 하다|drive, push, move forward
provoke|동|유발하다, 자극하다|cause, trigger, stir up
relinquish|동|포기하다, 내주다|give up, surrender, abandon
render|동|~하게 만들다|make, cause to become, leave
retain|동|유지하다, 보유하다|keep, hold, preserve
scrutinize|동|면밀히 조사하다|examine, inspect, study
simulate|동|모의 실험하다, 흉내 내다|imitate, reproduce, model
stimulate|동|자극하다|encourage, spur, activate
supplement|동|보충하다|add to, complement, enhance
suppress|동|억제하다|restrain, hold back, stop
surpass|동|능가하다|exceed, outdo, go beyond
synthesize|동|종합하다, 합성하다|combine, integrate, produce
terminate|동|끝내다|end, stop, conclude
transmit|동|전송하다, 전달하다|send, pass on, transfer
undergo|동|겪다|experience, go through, endure
uphold|동|유지하다, 지지하다|support, maintain, defend
validate|동|입증하다|confirm, prove, verify
yield|동|산출하다, 양보하다|produce, give, provide
#고급 학술 형용사
adjacent|형|인접한|neighboring, next to, nearby
adverse|형|불리한, 해로운|harmful, negative, unfavorable
affluent|형|부유한|wealthy, rich, prosperous
analogous|형|유사한|similar, comparable, parallel
authentic|형|진짜의|genuine, real, original
benign|형|무해한, 온화한|harmless, mild, gentle
coherent|형|일관성 있는|logical, consistent, clear
compatible|형|양립할 수 있는|consistent, suitable, harmonious
concise|형|간결한|brief, short, compact
conspicuous|형|눈에 띄는|noticeable, obvious, visible
credible|형|믿을 만한|believable, reliable, plausible
dubious|형|의심스러운|doubtful, questionable, uncertain
elaborate|형|정교한|detailed, complex, intricate
eminent|형|저명한|famous, distinguished, prominent
erratic|형|불규칙한, 변덕스러운|irregular, unpredictable, inconsistent
finite|형|유한한|limited, restricted, fixed
formidable|형|가공할, 만만치 않은|powerful, difficult, impressive
homogeneous|형|동질적인|uniform, similar, consistent
imminent|형|임박한|approaching, about to happen, near
inadvertent|형|고의가 아닌|accidental, unintentional, careless
incessant|형|끊임없는|constant, continuous, endless
innate|형|타고난|natural, inborn, inherent
integral|형|필수적인|essential, basic, fundamental
intrinsic|형|본질적인|inherent, essential, basic
lucrative|형|수익성이 좋은|profitable, rewarding, well-paid
meticulous|형|꼼꼼한|careful, precise, thorough
mundane|형|평범한, 일상적인|ordinary, everyday, dull
notorious|형|악명 높은|infamous, well-known, disreputable
novel|형|새로운, 참신한|new, original, innovative
optimal|형|최적의|best, ideal, most favorable
paramount|형|가장 중요한|supreme, chief, foremost
pervasive|형|널리 퍼진|widespread, common, extensive
pragmatic|형|실용적인|practical, realistic, sensible
prominent|형|두드러진, 저명한|noticeable, important, famous
prolific|형|다작의, 많이 생산하는|productive, fruitful, creative
rudimentary|형|기초적인|basic, elementary, simple
salient|형|두드러진, 핵심적인|noticeable, important, main
sporadic|형|산발적인|occasional, irregular, scattered
stagnant|형|정체된|still, inactive, sluggish
subtle|형|미묘한|slight, delicate, fine
superficial|형|피상적인|shallow, surface, slight
tedious|형|지루한|boring, dull, tiresome
transient|형|일시적인|temporary, brief, short-lived
ubiquitous|형|어디에나 있는|everywhere, widespread, omnipresent
versatile|형|다재다능한, 다용도의|flexible, adaptable, all-purpose
vigorous|형|활발한, 격렬한|energetic, strong, active
viable|형|실행 가능한|feasible, workable, practical
volatile|형|변덕스러운, 불안정한|unstable, unpredictable, changeable
`

export const INTERMEDIATE_WORDS: CoreWord[] = (() => {
  const out: CoreWord[] = []
  let topic = ''
  for (const raw of RAW.split('\n')) {
    const line = raw.trim()
    if (!line) continue
    if (line.startsWith('#')) {
      topic = line.slice(1).trim()
      continue
    }
    const [word, pos, meaning, syn] = line.split('|')
    out.push({ word, pos, meaning, topic, synonyms: syn?.trim() || undefined })
  }
  return out
})()
