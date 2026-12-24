/**
 * 구글 드라이브 자동 백업.
 * 구글 로그인(Google Identity Services) → 내 드라이브의 숨김 앱 폴더(appDataFolder)에
 * 백업 파일 하나를 두고, 기록이 바뀌면 잠시 뒤 덮어쓴다.
 * 서버 없이 브라우저에서 바로 드라이브 API를 부른다.
 */
import { useSyncExternalStore } from 'react'
import { hasBookNotes, isFreshLocal, makeBackup, onDataChange, restoreBackup, type BackupData } from './backup'

/** 구글 클라우드에서 만든 OAuth 클라이언트 ID (공개돼도 되는 값) */
export const GOOGLE_CLIENT_ID: string = import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '357766780194-b9qakgljfladc09ujarlro1iaq80ogbo.apps.googleusercontent.com'

const SCOPE = 'https://www.googleapis.com/auth/drive.appdata openid email'
const FILE_NAME = 'english-study-backup.json'
const DEBOUNCE_MS = 15_000

const LS_EMAIL = 'gdriveEmail'
const LS_SYNCED = 'gdriveSyncedAt' // 마지막으로 드라이브와 맞춘 드라이브 파일 시각
const LS_DIRTY = 'gdriveDirty' // 아직 못 올린 변경이 있음
const LS_BOOK = 'gdriveHasBook' // 내 책 필기까지 넣어 올린 적이 있음
const SS_TOKEN = 'gdriveToken'

export type DriveState =
  | 'off' // 연결 안 함
  | 'needs-login' // 연결했었지만 로그인이 만료됨 (다음 클릭 때 자동 재연결)
  | 'idle'
  | 'saving'
  | 'loading'
  | 'error'

interface Status {
  state: DriveState
  email: string | null
  lastSaved: string | null
  message: string | null
}

function ls(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function lsSet(key: string, v: string | null) {
  try {
    if (v == null) localStorage.removeItem(key)
    else localStorage.setItem(key, v)
  } catch {
    /* ignore */
  }
}

let status: Status = {
  state: ls(LS_EMAIL) ? 'needs-login' : 'off',
  email: ls(LS_EMAIL),
  lastSaved: ls(LS_SYNCED),
  message: null,
}
const listeners = new Set<() => void>()
function setStatus(p: Partial<Status>) {
  status = { ...status, ...p }
  listeners.forEach((f) => f())
}
export function useDriveStatus(): Status {
  return useSyncExternalStore(
    (f) => {
      listeners.add(f)
      return () => listeners.delete(f)
    },
    () => status,
  )
}

export function driveConfigured(): boolean {
  return GOOGLE_CLIENT_ID !== ''
}

/* ---------- 로그인 ---------- */

interface TokenResponse {
  access_token?: string
  expires_in?: number
  error?: string
}
interface TokenClient {
  callback: (r: TokenResponse) => void
  error_callback?: (e: { type: string }) => void
  requestAccessToken(o?: { prompt?: string; login_hint?: string }): void
}
interface GoogleOAuth {
  accounts: {
    oauth2: {
      initTokenClient(o: {
        client_id: string
        scope: string
        callback: (r: TokenResponse) => void
        error_callback?: (e: { type: string }) => void
      }): TokenClient
      revoke(token: string, done?: () => void): void
    }
  }
}

let token: { value: string; exp: number } | null = (() => {
  try {
    const t = JSON.parse(sessionStorage.getItem(SS_TOKEN) || 'null')
    return t && t.exp > Date.now() ? t : null
  } catch {
    return null
  }
})()
if (token && status.state === 'needs-login') status = { ...status, state: 'idle' }

let gisPromise: Promise<GoogleOAuth> | null = null
function loadGis(): Promise<GoogleOAuth> {
  const w = window as unknown as { google?: GoogleOAuth }
  if (w.google?.accounts?.oauth2) return Promise.resolve(w.google)
  if (!gisPromise)
    gisPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script')
      s.src = 'https://accounts.google.com/gsi/client'
      s.async = true
      s.onload = () => (w.google ? resolve(w.google) : reject(new Error('구글 로그인을 불러오지 못했어요.')))
      s.onerror = () => {
        gisPromise = null
        reject(new Error('구글 로그인을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.'))
      }
      document.head.appendChild(s)
    })
  return gisPromise
}

function validToken(): string | null {
  return token && token.exp - 60_000 > Date.now() ? token.value : null
}

/** 구글 로그인 창을 띄워 토큰을 받는다. 반드시 클릭 같은 사용자 동작 안에서 불러야 한다. */
function requestToken(prompt: '' | 'consent' | 'select_account'): Promise<string> {
  return loadGis().then(
    (g) =>
      new Promise<string>((resolve, reject) => {
        const client = g.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: SCOPE,
          callback: (r) => {
            if (!r.access_token) return reject(new Error(r.error || '로그인하지 못했어요.'))
            token = { value: r.access_token, exp: Date.now() + (r.expires_in ?? 3600) * 1000 }
            try {
              sessionStorage.setItem(SS_TOKEN, JSON.stringify(token))
            } catch {
              /* ignore */
            }
            resolve(r.access_token)
          },
          error_callback: (e) =>
            reject(new Error(e.type === 'popup_closed' ? '로그인 창이 닫혔어요.' : '로그인 창을 열지 못했어요. 팝업 차단을 확인해 주세요.')),
        })
        client.requestAccessToken({ prompt, login_hint: status.email ?? undefined })
      }),
  )
}

/* ---------- 드라이브 API ---------- */

const readyFns = new Set<() => void>()
const offFns = new Set<() => void>()
/** 드라이브에 연결되고 기록 맞추기가 끝날 때마다 부른다 (책 파일 백업용) */
export const onDriveReady = (f: () => void) => void readyFns.add(f)
export const onDriveDisconnect = (f: () => void) => void offFns.add(f)
export const hasDriveToken = () => validToken() != null

export async function driveApi(path: string, init: RequestInit = {}): Promise<Response> {
  return api(path, init)
}

async function api(path: string, init: RequestInit = {}): Promise<Response> {
  const t = validToken()
  if (!t) throw new NeedLogin()
  const r = await fetch(`https://www.googleapis.com${path}`, {
    ...init,
    headers: { ...(init.headers || {}), Authorization: `Bearer ${t}` },
  })
  if (r.status === 401) {
    token = null
    throw new NeedLogin()
  }
  if (!r.ok) {
    const why = await r.text().catch(() => '')
    if (/storageQuotaExceeded/.test(why)) throw new Error('구글 드라이브 저장 공간이 모자라요.')
    throw new Error(`드라이브 오류 (${r.status})`)
  }
  return r
}
class NeedLogin extends Error {
  constructor() {
    super('구글 로그인이 만료됐어요.')
  }
}

interface DriveFile {
  id: string
  modifiedTime: string
}

async function findFile(): Promise<DriveFile | null> {
  const q = encodeURIComponent(`name='${FILE_NAME}'`)
  const r = await api(`/drive/v3/files?spaces=appDataFolder&q=${q}&fields=files(id,modifiedTime)&orderBy=modifiedTime desc`)
  const j = (await r.json()) as { files: DriveFile[] }
  return j.files[0] ?? null
}

async function readFile(id: string): Promise<BackupData> {
  const r = await api(`/drive/v3/files/${id}?alt=media`)
  return (await r.json()) as BackupData
}

async function writeFile(existing: DriveFile | null, data: BackupData): Promise<DriveFile> {
  const body = JSON.stringify(data)
  if (existing) {
    const r = await api(`/upload/drive/v3/files/${existing.id}?uploadType=media&fields=id,modifiedTime`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body,
    })
    return (await r.json()) as DriveFile
  }
  const boundary = 'es' + Math.random().toString(36).slice(2)
  const meta = JSON.stringify({ name: FILE_NAME, parents: ['appDataFolder'] })
  const multipart =
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n` +
    `--${boundary}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${boundary}--`
  const r = await api(`/upload/drive/v3/files?uploadType=multipart&fields=id,modifiedTime`, {
    method: 'POST',
    headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
    body: multipart,
  })
  return (await r.json()) as DriveFile
}

async function fetchEmail(): Promise<string | null> {
  try {
    const r = await api('/oauth2/v3/userinfo')
    const j = (await r.json()) as { email?: string }
    return j.email ?? null
  } catch {
    return null
  }
}

/* ---------- 동기화 ---------- */

let cachedFile: DriveFile | null = null
let timer: ReturnType<typeof setTimeout> | null = null
let busy = false

function markSynced(f: DriveFile) {
  cachedFile = f
  lsSet(LS_SYNCED, f.modifiedTime)
  lsSet(LS_DIRTY, null)
  setStatus({ lastSaved: f.modifiedTime })
}

async function upload(): Promise<void> {
  const f = await writeFile(cachedFile ?? (await findFile()), await makeBackup())
  markSynced(f)
  lsSet(LS_BOOK, '1')
}

/**
 * 로그인 직후: 드라이브와 이 브라우저 중 어느 쪽 기록을 쓸지 정한다.
 * - 드라이브에 없음 → 지금 기록을 올림
 * - 이 브라우저가 새것(기록 없음) → 드라이브에서 불러옴
 * - 다른 기기에서 더 새로 저장됐고 여기선 안 바뀜 → 불러옴
 * - 양쪽 다 바뀜 → 물어봄
 */
async function reconcile(askUser: boolean): Promise<void> {
  const f = await findFile()
  cachedFile = f
  if (!f) {
    setStatus({ state: 'saving' })
    await upload()
    return
  }
  const synced = ls(LS_SYNCED)
  const dirty = ls(LS_DIRTY) === '1'
  const remoteNewer = !synced || new Date(f.modifiedTime).getTime() > new Date(synced).getTime()
  if (!remoteNewer) {
    if (dirty) {
      setStatus({ state: 'saving' })
      await upload()
    }
    return
  }
  const fresh = await isFreshLocal()
  let pull = fresh || (!dirty && !!synced)
  if (!pull && askUser) {
    const when = new Date(f.modifiedTime).toLocaleString('ko-KR')
    pull = confirm(
      `구글 드라이브에 ${when}에 저장된 기록이 있어요.\n\n` +
        `[확인] 드라이브 기록으로 바꾸기 (이 브라우저 기록은 사라져요)\n` +
        `[취소] 이 브라우저 기록을 드라이브에 올리기`,
    )
  }
  if (pull) {
    setStatus({ state: 'loading' })
    await restoreBackup(await readFile(f.id))
    markSynced(f)
  } else {
    setStatus({ state: 'saving' })
    await upload()
  }
}

async function run(job: () => Promise<void>, okMsg: string | null = null, login = false) {
  if (busy) return
  busy = true
  try {
    await job()
    setStatus({ state: 'idle', message: okMsg })
    if (login) readyFns.forEach((f) => f())
  } catch (e) {
    if (e instanceof NeedLogin) setStatus({ state: 'needs-login', message: null })
    else setStatus({ state: 'error', message: (e as Error).message })
  } finally {
    busy = false
  }
}

/** 설정 화면의 "구글로 연결" 버튼 */
export async function connectDrive(): Promise<void> {
  if (!driveConfigured()) return
  setStatus({ state: 'loading', message: null })
  try {
    await requestToken(status.email ? '' : 'select_account')
  } catch (e) {
    setStatus({ state: status.email ? 'needs-login' : 'off', message: (e as Error).message })
    return
  }
  const email = (await fetchEmail()) ?? status.email
  if (email && status.email && email !== status.email) {
    // 다른 계정으로 바꿨으면 이전 계정 기준 동기화 정보는 버린다
    lsSet(LS_SYNCED, null)
  }
  lsSet(LS_EMAIL, email)
  setStatus({ email })
  await run(() => reconcile(true), '연결했어요. 이제 공부 기록이 자동으로 드라이브에 저장돼요.', true)
}

export async function backupNow(): Promise<void> {
  if (!validToken()) return connectDrive()
  setStatus({ state: 'saving', message: null })
  await run(upload, '드라이브에 저장했어요.')
}

export async function restoreFromDrive(): Promise<void> {
  if (!validToken()) {
    try {
      await requestToken('')
    } catch (e) {
      setStatus({ message: (e as Error).message })
      return
    }
  }
  await run(async () => {
    const f = await findFile()
    if (!f) throw new Error('드라이브에 저장된 기록이 아직 없어요.')
    const when = new Date(f.modifiedTime).toLocaleString('ko-KR')
    if (!confirm(`드라이브에 ${when}에 저장된 기록으로 바꿀까요? 이 브라우저의 지금 기록은 사라져요.`)) return
    setStatus({ state: 'loading' })
    await restoreBackup(await readFile(f.id))
    markSynced(f)
  }, '드라이브 기록을 불러왔어요.')
}

export function disconnectDrive(): void {
  const t = token?.value
  token = null
  cachedFile = null
  try {
    sessionStorage.removeItem(SS_TOKEN)
  } catch {
    /* ignore */
  }
  lsSet(LS_EMAIL, null)
  lsSet(LS_SYNCED, null)
  lsSet(LS_DIRTY, null)
  offFns.forEach((f) => f())
  if (t) loadGis().then((g) => g.accounts.oauth2.revoke(t)).catch(() => {})
  setStatus({ state: 'off', email: null, lastSaved: null, message: '연결을 끊었어요. 드라이브에 있는 백업은 그대로 남아 있어요.' })
}

function scheduleUpload() {
  if (!status.email) return
  lsSet(LS_DIRTY, '1')
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    timer = null
    if (!validToken()) {
      setStatus({ state: 'needs-login' })
      return
    }
    setStatus({ state: 'saving' })
    run(upload)
  }, DEBOUNCE_MS)
}

let started = false
let autoLoginFailed = false
/** 앱 시작 때 한 번. 변경 감지 + 로그인 만료 시 다음 클릭에 조용히 다시 연결 */
export function startDriveSync(): void {
  if (started || !driveConfigured()) return
  started = true
  onDataChange(scheduleUpload)

  // 토큰이 살아 있으면(같은 탭에서 새로고침) 바로 맞춰 본다
  void (async () => {
    // 예전 버전에서 남긴 책 필기는 아직 드라이브에 없으니 한 번 올린다
    if (status.email && !ls(LS_BOOK) && (await hasBookNotes())) scheduleUpload()
    if (status.email && validToken()) await run(() => reconcile(false), null, true)
  })()

  // 로그인은 클릭 안에서만 창을 띄울 수 있어서, 만료됐으면 다음 클릭 때 다시 받는다
  document.addEventListener(
    'click',
    (e) => {
      if (!status.email || validToken() || busy || autoLoginFailed) return
      const el = e.target as HTMLElement | null
      if (el?.closest('[data-drive-action]')) return // 설정 화면 버튼은 직접 처리
      busy = true
      requestToken('')
        .then(() => {
          busy = false
          return run(() => reconcile(true), null, true)
        })
        .catch(() => {
          busy = false
          autoLoginFailed = true // 창을 닫았으면 계속 띄우지 않는다 (설정에서 다시 연결)
          setStatus({ state: 'needs-login' })
        })
    },
    true,
  )

  // 탭을 닫거나 다른 탭으로 갈 때 밀린 변경이 있으면 바로 올린다
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && timer && validToken()) {
      clearTimeout(timer)
      timer = null
      run(upload)
    }
  })
}
