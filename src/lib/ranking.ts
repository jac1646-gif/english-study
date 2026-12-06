/**
 * 랭킹판: Firebase 익명 로그인 + Firestore(REST)로 닉네임과 점수를 공유한다.
 * SDK 없이 REST만 써서 사이트 파일을 가볍게 유지한다.
 * 로그인 정보(uid, refresh token)는 settings 표에 저장해서 드라이브 백업에도 같이 들어간다.
 */
import { db } from '../db/db'

export const FIREBASE = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyAizgLX0y0O3mGmhjvXgXGqT2JtldqiPWw',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'english-ranking',
}

export const rankingConfigured = () => !!(FIREBASE.apiKey && FIREBASE.projectId)

export interface RankRow {
  uid: string
  nickname: string
  score: number
  week: number
  streak: number
  updatedAt: string
}

const DOCS = () => `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents`

async function getKV<T>(key: string): Promise<T | undefined> {
  return (await db.settings.get(key))?.value as T | undefined
}
async function setKV(key: string, value: unknown) {
  await db.settings.put({ key, value })
}

export async function myNickname(): Promise<string | undefined> {
  return getKV<string>('rankNickname')
}

/* ───── 로그인 (익명) ───── */

let idToken: { token: string; exp: number } | null = null

async function auth(): Promise<{ uid: string; token: string }> {
  const uid = await getKV<string>('rankUid')
  const refresh = await getKV<string>('rankRefresh')
  if (uid && idToken && idToken.exp > Date.now() + 60_000) return { uid, token: idToken.token }
  if (uid && refresh) {
    const r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${FIREBASE.apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(refresh)}`,
    })
    if (r.ok) {
      const j = await r.json()
      idToken = { token: j.id_token, exp: Date.now() + Number(j.expires_in) * 1000 }
      if (j.refresh_token !== refresh) await setKV('rankRefresh', j.refresh_token)
      return { uid: j.user_id, token: j.id_token }
    }
  }
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FIREBASE.apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ returnSecureToken: true }),
  })
  if (!r.ok) throw new Error('랭킹 서버에 로그인하지 못했어요. Firebase에서 익명 로그인이 켜져 있는지 확인해 주세요.')
  const j = await r.json()
  await setKV('rankUid', j.localId)
  await setKV('rankRefresh', j.refreshToken)
  idToken = { token: j.idToken, exp: Date.now() + Number(j.expiresIn) * 1000 }
  return { uid: j.localId, token: j.idToken }
}

/* ───── 닉네임 ───── */

export function checkNickname(n: string): string | null {
  const s = n.trim()
  if (s.length < 2 || s.length > 12) return '닉네임은 2~12글자로 해 주세요.'
  if (!/^[0-9A-Za-z가-힣_.\-]+$/.test(s)) return '한글, 영어, 숫자와 _ . - 만 쓸 수 있어요. (띄어쓰기 안 돼요)'
  return null
}

const nickKey = (n: string) => encodeURIComponent(n.trim().toLowerCase())

/** 닉네임 등록 또는 바꾸기. 이미 쓰는 닉네임이면 에러 */
export async function registerNickname(nickname: string, score: { total: number; week: number; streak: number }) {
  const bad = checkNickname(nickname)
  if (bad) throw new Error(bad)
  const name = nickname.trim()
  const { uid, token } = await auth()
  const old = await myNickname()
  const H = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
  if (!old || old.toLowerCase() !== name.toLowerCase()) {
    const r = await fetch(`${DOCS()}/nicknames?documentId=${nickKey(name)}`, {
      method: 'POST',
      headers: H,
      body: JSON.stringify({ fields: { uid: { stringValue: uid }, nickname: { stringValue: name } } }),
    })
    if (r.status === 409 || r.status === 403) {
      // 403은 이미 있는 문서를 덮으려 할 때도 나온다
      throw new Error('이미 다른 사람이 쓰는 닉네임이에요. 다른 닉네임을 골라 주세요.')
    }
    if (!r.ok) throw new Error(`닉네임을 등록하지 못했어요. (${r.status})`)
    if (old) await fetch(`${DOCS()}/nicknames/${nickKey(old)}`, { method: 'DELETE', headers: H }).catch(() => {})
  }
  await setKV('rankNickname', name)
  await pushScore(score, true)
}

/** 랭킹판에서 빠지기 (닉네임도 풀어 준다) */
export async function leaveRanking() {
  const old = await myNickname()
  const { uid, token } = await auth()
  const H = { Authorization: `Bearer ${token}` }
  await fetch(`${DOCS()}/leaderboard/${uid}`, { method: 'DELETE', headers: H })
  if (old) await fetch(`${DOCS()}/nicknames/${nickKey(old)}`, { method: 'DELETE', headers: H })
  await db.settings.delete('rankNickname')
  try {
    localStorage.removeItem('rankPushed')
  } catch {
    /* ignore */
  }
}

/* ───── 점수 올리기 / 순위 보기 ───── */

/** 점수가 바뀌었으면 랭킹판에 올린다 (닉네임을 등록한 경우만) */
export async function pushScore(s: { total: number; week: number; streak: number }, force = false) {
  if (!rankingConfigured()) return
  const nickname = await myNickname()
  if (!nickname) return
  const sig = `${nickname}|${s.total}|${s.week}|${s.streak}`
  try {
    if (!force && localStorage.getItem('rankPushed') === sig) return
  } catch {
    /* ignore */
  }
  const { uid, token } = await auth()
  const r = await fetch(`${DOCS()}/leaderboard/${uid}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      fields: {
        nickname: { stringValue: nickname },
        score: { integerValue: String(Math.round(s.total)) },
        week: { integerValue: String(Math.round(s.week)) },
        streak: { integerValue: String(s.streak) },
        updatedAt: { timestampValue: new Date().toISOString() },
      },
    }),
  })
  if (!r.ok) throw new Error(`점수를 올리지 못했어요. (${r.status})`)
  try {
    localStorage.setItem('rankPushed', sig)
  } catch {
    /* ignore */
  }
}

export async function myUid(): Promise<string | undefined> {
  return getKV<string>('rankUid')
}

/** 순위표 (점수 높은 순 100명) */
export async function fetchLeaderboard(by: 'score' | 'week' = 'score'): Promise<RankRow[]> {
  const r = await fetch(`${DOCS()}:runQuery`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: 'leaderboard' }],
        orderBy: [{ field: { fieldPath: by }, direction: 'DESCENDING' }],
        limit: 100,
      },
    }),
  })
  if (!r.ok) throw new Error(`순위표를 불러오지 못했어요. (${r.status})`)
  const rows = (await r.json()) as { document?: { name: string; fields: Record<string, { stringValue?: string; integerValue?: string; timestampValue?: string }> } }[]
  return rows
    .filter((x) => x.document)
    .map(({ document: d }) => ({
      uid: d!.name.split('/').pop()!,
      nickname: d!.fields.nickname?.stringValue ?? '?',
      score: Number(d!.fields.score?.integerValue ?? 0),
      week: Number(d!.fields.week?.integerValue ?? 0),
      streak: Number(d!.fields.streak?.integerValue ?? 0),
      updatedAt: d!.fields.updatedAt?.timestampValue ?? '',
    }))
}
