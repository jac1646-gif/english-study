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
