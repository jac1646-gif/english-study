import { db, type ListenItem, type SentenceItem } from '../db/db'

/** 같은 문제인지 비교할 때 쓰는 열쇠: 대소문자·문장부호·공백 차이는 무시 */
export const normText = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9' ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const listenKey = (x: Pick<ListenItem, 'type' | 'text'>) => `${x.type}:${normText(x.text)}`
const sentenceKey = (x: Pick<SentenceItem, 'answer'>) => normText(x.answer)

/** 이미 있는 문장(같은 유형)은 빼고 리스닝·따라 말하기 문제를 넣는다. 넣은 개수를 돌려준다 */
export async function addNewListening(rows: ListenItem[]): Promise<number> {
  // 고친 문제는 원래 문장으로도 기억해서, 고치기 전 문제가 다시 들어오지 않게 한다
  const have = new Set((await db.listening.toArray()).flatMap((x) => [listenKey(x), listenKey({ type: x.type, text: x.orig ?? x.text })]))
  const fresh = rows.filter((r) => {
    const k = listenKey(r)
    if (have.has(k)) return false
    have.add(k)
    return true
  })
  if (fresh.length) await db.listening.bulkAdd(fresh)
  return fresh.length
}

/** 이미 있는 정답 문장은 빼고 문장 만들기 문제를 넣는다 */
export async function addNewSentences(rows: SentenceItem[]): Promise<number> {
  const have = new Set((await db.sentences.toArray()).flatMap((x) => [sentenceKey(x), normText(x.orig ?? x.answer)]))
  const fresh = rows.filter((r) => {
    const k = sentenceKey(r)
    if (have.has(k)) return false
    have.add(k)
    return true
  })
  if (fresh.length) await db.sentences.bulkAdd(fresh)
  return fresh.length
}

/** 묶음 안에서 가장 먼저 생긴 것을 남기고 나머지의 푼 기록을 합친다. 지울 id 목록과 id→남길 id 표를 돌려준다 */
function mergeGroups<T extends { id?: number; seen: number; correct: number; lastSeenAt?: number }>(
  items: T[],
  key: (x: T) => string,
) {
  const groups = new Map<string, T[]>()
  for (const it of items) {
    const k = key(it)
    if (!groups.has(k)) groups.set(k, [])
    groups.get(k)!.push(it)
  }
  const keep: T[] = []
  const drop: number[] = []
  const remap = new Map<number, number>()
  for (const g of groups.values()) {
    if (g.length < 2) continue
    g.sort((a, b) => (a.id ?? 0) - (b.id ?? 0))
    const [first, ...rest] = g
    for (const r of rest) {
      first.seen += r.seen
      first.correct += r.correct
      if ((r.lastSeenAt ?? 0) > (first.lastSeenAt ?? 0)) first.lastSeenAt = r.lastSeenAt
      drop.push(r.id!)
      remap.set(r.id!, first.id!)
    }
    keep.push(first)
  }
  return { keep, drop, remap }
}

/**
 * 같은 문장이 두 번 이상 들어 있으면 하나로 합친다 (푼 횟수·맞힌 횟수도 합침).
 * 오답 노트가 지워지는 쪽을 가리키면 남는 쪽으로 옮기고, 이미 같은 오답이 있으면 하나만 남긴다.
 */
export async function mergeDuplicateItems(): Promise<number> {
  return db.transaction('rw', db.listening, db.sentences, db.mistakes, async () => {
    const li = mergeGroups(
      (await db.listening.toArray()).filter((x) => x.type !== 'model'),
      listenKey,
    )
    const se = mergeGroups(await db.sentences.toArray(), sentenceKey)
    if (!li.drop.length && !se.drop.length) return 0

    await db.listening.bulkPut(li.keep)
    await db.listening.bulkDelete(li.drop)
    await db.sentences.bulkPut(se.keep)
    await db.sentences.bulkDelete(se.drop)

    const mistakes = await db.mistakes.toArray()
    const taken = new Set(mistakes.map((m) => `${m.kind}:${m.refId}`))
    for (const m of mistakes) {
      if (m.refId == null) continue
      const map = m.kind === 'sentence' ? se.remap : ['dictation', 'response', 'repeat'].includes(m.kind) ? li.remap : null
      const to = map?.get(m.refId)
      if (to == null) continue
      const k = `${m.kind}:${to}`
      if (taken.has(k)) {
        await db.mistakes.delete(m.id!)
      } else {
        taken.add(k)
        await db.mistakes.update(m.id!, { refId: to })
      }
    }
    return li.drop.length + se.drop.length
  })
}
