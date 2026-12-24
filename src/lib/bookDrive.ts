/**
 * 내 책 파일(PDF·음성)을 내 구글 드라이브의 숨김 앱 폴더에 백업하고 되돌린다.
 * 공부 기록 백업(gdrive.ts)과 따로 움직인다: 파일이 커서 조각으로 올리고, 끊기면 이어서 올린다.
 */
import { useSyncExternalStore } from 'react'
import { bookDb, trackKey } from '../book/bookDb'
import { closePdf, openPdf } from '../book/pdf'
import { driveApi, hasDriveToken, onDriveReady, onDriveDisconnect } from './gdrive'

type Kind = 'pdf' | 'audio'
const KINDS: Kind[] = ['pdf', 'audio']
const FILE: Record<Kind, string> = { pdf: 'english-study-book.pdf', audio: 'english-study-book-audio.bin' }
export const KIND_KO: Record<Kind, string> = { pdf: '책', audio: '음성' }

/** 조각 크기는 256KB의 배수여야 한다 */
const CHUNK = 32 * 256 * 1024

const LS_OFF = 'bookDriveOff'
const lsSig = (k: Kind) => `bookDriveSig:${k}` // 이 브라우저와 드라이브가 마지막으로 같았던 파일
const lsJob = (k: Kind) => `bookDriveJob:${k}` // 올리다 만 자리

function get(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function set(key: string, v: string | null) {
  try {
    if (v == null) localStorage.removeItem(key)
    else localStorage.setItem(key, v)
  } catch {
    /* ignore */
  }
}

export interface RemoteFile {
  id: string
  size: number
  sig: string
  /** 책 이름이나 음성 개수 */
  label: string
}
interface Status {
  /** 자동 백업을 켜 두었는지 */
  on: boolean
  /** 드라이브를 확인했는지 */
  checked: boolean
  remote: Partial<Record<Kind, RemoteFile>>
  /** 이 브라우저 파일이 드라이브 것과 같은지 */
  same: Partial<Record<Kind, boolean>>
  /** 드라이브에 다른 파일이 있어서 물어봐야 하는 것 */
  conflict: Partial<Record<Kind, boolean>>
  job: { kind: Kind; dir: 'up' | 'down'; pct: number } | null
  error: string | null
}
let status: Status = { on: get(LS_OFF) !== '1', checked: false, remote: {}, same: {}, conflict: {}, job: null, error: null }
const listeners = new Set<() => void>()
function patch(p: Partial<Status>) {
  status = { ...status, ...p }
  listeners.forEach((f) => f())
}
export function useBookDrive(): Status {
  return useSyncExternalStore(
    (f) => {
      listeners.add(f)
      return () => listeners.delete(f)
    },
    () => status,
  )
}

/* ---------- 파일 묶기 ---------- */

function fnv(bytes: Uint8Array, h = 0x811c9dc5): number {
  for (const b of bytes) h = Math.imul(h ^ b, 0x01000193)
  return h >>> 0
}
/** 파일이 같은지 알아보는 짧은 이름표: 크기 + 앞·가운데·뒤 일부 */
async function signature(blob: Blob): Promise<string> {
  let h: number | undefined
  const n = 65536
  for (const at of [0, Math.floor(blob.size / 2), Math.max(0, blob.size - n)])
    h = fnv(new Uint8Array(await blob.slice(at, at + n).arrayBuffer()), h)
  return `${blob.size}-${h!.toString(36)}`
}

interface PackHead {
  tracks: { name: string; folder: string; size: number; type: string }[]
}
interface Local {
  blob: Blob
  sig: string
  label: string
}

/** 음성 여러 개를 한 파일로: [머리글 길이 4바이트][머리글 JSON][소리들] */
async function localFile(kind: Kind): Promise<Local | null> {
  if (kind === 'pdf') {
    const f = await bookDb.files.get('pdf')
    return f ? { blob: f.blob, sig: await signature(f.blob), label: f.name } : null
  }
  const tracks = await bookDb.tracks.toArray()
  if (!tracks.length) return null
  // 넣은 순서가 달라도 같은 묶음이면 같은 이름표가 나오게
  tracks.sort((a, b) => (trackKey(a) < trackKey(b) ? -1 : 1))
  const head: PackHead = { tracks: tracks.map((t) => ({ name: t.name, folder: t.folder, size: t.blob.size, type: t.blob.type })) }
  const text = new TextEncoder().encode(JSON.stringify(head))
  const len = new Uint8Array(4)
  new DataView(len.buffer).setUint32(0, text.length)
  const blob = new Blob([len, text, ...tracks.map((t) => t.blob)])
  let h = fnv(text)
  // 이름과 크기가 같아도 내용이 다르면 알아채도록 소리마다 조금씩 읽는다
  for (const t of tracks) h = fnv(new Uint8Array(await t.blob.slice(Math.floor(t.blob.size / 2), Math.floor(t.blob.size / 2) + 2048).arrayBuffer()), h)
  return { blob, sig: `${blob.size}-${h.toString(36)}`, label: `음성 ${tracks.length}개` }
}

async function putLocal(kind: Kind, blob: Blob, label: string): Promise<void> {
  if (kind === 'pdf') {
    const pdf = new Blob([blob], { type: 'application/pdf' })
    const doc = await openPdf(pdf)
    const pages = doc.numPages
    await doc.loadingTask.destroy()
    await bookDb.files.put({ key: 'pdf', name: label, size: pdf.size, pages, blob: pdf })
    closePdf()
    return
  }
  const len = new DataView(await blob.slice(0, 4).arrayBuffer()).getUint32(0)
  const head = JSON.parse(await blob.slice(4, 4 + len).text()) as PackHead
  let at = 4 + len
  const rows: { name: string; folder: string; size: number; blob: Blob }[] = []
  for (const t of head.tracks) {
    rows.push({ name: t.name, folder: t.folder, size: t.size, blob: new Blob([await blob.slice(at, at + t.size).arrayBuffer()], { type: t.type }) })
    at += t.size
  }
  await bookDb.transaction('rw', bookDb.tracks, async () => {
    await bookDb.tracks.clear()
    await bookDb.tracks.bulkAdd(rows)
  })
}

/* ---------- 드라이브 ---------- */

async function list(): Promise<Partial<Record<Kind, RemoteFile & { old: string[] }>>> {
  const q = encodeURIComponent(KINDS.map((k) => `name='${FILE[k]}'`).join(' or '))
  const r = await driveApi(
    `/drive/v3/files?spaces=appDataFolder&q=${q}&orderBy=modifiedTime desc&pageSize=100&fields=files(id,name,size,description,appProperties)`,
  )
  const { files } = (await r.json()) as {
    files: { id: string; name: string; size: string; description?: string; appProperties?: { sig?: string } }[]
  }
  const out: Partial<Record<Kind, RemoteFile & { old: string[] }>> = {}
  for (const k of KINDS) {
    const [f, ...rest] = files.filter((x) => x.name === FILE[k])
    if (f) out[k] = { id: f.id, size: Number(f.size), sig: f.appProperties?.sig ?? '', label: f.description || KIND_KO[k], old: rest.map((x) => x.id) }
  }
  return out
}

async function newSession(kind: Kind, file: Local): Promise<string> {
  const r = await driveApi('/upload/drive/v3/files?uploadType=resumable&fields=id,size', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=UTF-8',
      'X-Upload-Content-Type': kind === 'pdf' ? 'application/pdf' : 'application/octet-stream',
      'X-Upload-Content-Length': String(file.blob.size),
    },
    body: JSON.stringify({ name: FILE[kind], parents: ['appDataFolder'], description: file.label, appProperties: { sig: file.sig } }),
  })
  const uri = r.headers.get('Location')
  if (!uri) throw new Error('드라이브에 올릴 자리를 받지 못했어요.')
  set(lsJob(kind), JSON.stringify({ uri, sig: file.sig }))
  return uri
}

/** 받은 데까지의 바이트. 끝났으면 done */
function progressOf(r: Response): { next: number; done: boolean } {
  if (r.status === 200 || r.status === 201) return { next: 0, done: true }
  const m = r.headers.get('Range')?.match(/-(\d+)$/)
  return { next: m ? Number(m[1]) + 1 : 0, done: false }
}

async function errorOf(r: Response): Promise<Error> {
  const text = await r.text().catch(() => '')
  if (/storageQuotaExceeded|quotaExceeded/i.test(text)) return new Error('구글 드라이브 저장 공간이 모자라서 책을 백업하지 못했어요.')
  return new Error(`드라이브 오류 (${r.status})`)
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function upload(kind: Kind, file: Local): Promise<void> {
  const total = file.blob.size
  const show = (at: number) => patch({ job: { kind, dir: 'up', pct: Math.floor((at / total) * 100) } })
  show(0)

  let uri = ''
  let at = 0
  // 전에 올리다 만 것이 있으면 이어서
  const saved = JSON.parse(get(lsJob(kind)) || 'null') as { uri: string; sig: string } | null
  if (saved?.sig === file.sig) {
    const r = await fetch(saved.uri, { method: 'PUT', headers: { 'Content-Range': `bytes */${total}` } }).catch(() => null)
    if (r && (r.ok || r.status === 308)) {
      const p = progressOf(r)
      if (p.done) return set(lsJob(kind), null)
      if (p.next) {
        uri = saved.uri
        at = p.next
      }
    }
  }
  if (!uri) uri = await newSession(kind, file)

  let stuck = 0
  while (at < total) {
    show(at)
    const end = Math.min(total, at + CHUNK)
    let r: Response | null = null
    try {
      r = await fetch(uri, { method: 'PUT', headers: { 'Content-Range': `bytes ${at}-${end - 1}/${total}` }, body: file.blob.slice(at, end) })
      if (r.status === 429 || r.status >= 500) r = null
    } catch {
      /* 아래에서 어디까지 갔는지 다시 물어본다 */
    }
    if (!r) {
      if (++stuck > 5) throw new Error('인터넷이 끊겨서 책 백업을 멈췄어요. 다음에 이어서 올려요.')
      await wait(1000 * 2 ** stuck)
      r = await fetch(uri, { method: 'PUT', headers: { 'Content-Range': `bytes */${total}` } }).catch(() => null)
      if (!r) continue
    }
    if (!r.ok && r.status !== 308) {
      const err = await errorOf(r)
      if (r.status !== 400) {
        set(lsJob(kind), null)
        throw err
      }
      break
    }
    const p = progressOf(r)
    if (p.done) return set(lsJob(kind), null)
    // 어디까지 받았는지 알 수 없으면 조각으로 이어 갈 수 없다
    if (!p.next) break
    if (p.next > at) stuck = 0
    else if (++stuck >= 3) break
    at = p.next
  }

  // 조각 방식이 이 브라우저에서 안 통하면 한 번에 올린다
  uri = await newSession(kind, file)
  const r = await fetch(uri, { method: 'PUT', body: file.blob })
  set(lsJob(kind), null)
  if (!r.ok) throw await errorOf(r)
}

async function download(kind: Kind, f: RemoteFile): Promise<Blob> {
  const parts: Blob[] = []
  let at = 0
  while (at < f.size) {
    patch({ job: { kind, dir: 'down', pct: Math.floor((at / f.size) * 100) } })
    const end = Math.min(f.size, at + CHUNK * 2) - 1
    let r: Response | null = null
    for (let i = 0; !r; i++)
      try {
        r = await driveApi(`/drive/v3/files/${f.id}?alt=media`, { headers: { Range: `bytes=${at}-${end}` } })
      } catch (e) {
        if (i >= 2 || !hasDriveToken()) throw e
        await wait(1500)
      }
    const b = await r.blob()
    if (r.status === 200) return b // 한 번에 다 준 경우
    if (!b.size) break
    parts.push(b)
    at += b.size
  }
  return new Blob(parts)
}

/* ---------- 맞추기 ---------- */

let working = false
let again = false

/** 다른 탭과 겹치지 않게 한 곳에서만 한다 */
async function alone(work: () => Promise<void>): Promise<void> {
  if (!navigator.locks) return work()
  await navigator.locks.request('english-study-book-drive', { ifAvailable: true }, async (lock) => {
    if (lock) await work()
  })
}

async function guarded(work: () => Promise<void>): Promise<void> {
  if (working) {
    again = true
    return
  }
  working = true
  patch({ error: null })
  try {
    await alone(work)
  } catch (e) {
    patch({ error: (e as Error).message })
  } finally {
    working = false
    patch({ job: null })
    if (again) {
      again = false
      void syncBook()
    }
  }
}

/**
 * 드라이브와 비교해서 새로 넣은 파일만 올린다.
 * 드라이브에 다른 기기가 올린 다른 책이 있으면 덮어쓰지 않고 물어본다. force에 넣은 것은 사용자가 고른 것이라 올린다.
 */
export function syncBook(force?: Kind): Promise<void> {
  if (!hasDriveToken()) return Promise.resolve()
  return guarded(async () => {
    const remote = await list()
    const same: Status['same'] = {}
    const conflict: Status['conflict'] = {}
    patch({ checked: true, remote, same, conflict })
    for (const kind of KINDS) {
      const mine = await localFile(kind)
      if (!mine) continue
      const theirs = remote[kind]
      if (theirs?.sig === mine.sig) {
        set(lsSig(kind), mine.sig)
        same[kind] = true
        // 새 파일로 바꾼 뒤 남은 예전 백업 정리
        for (const id of theirs.old) await driveApi(`/drive/v3/files/${id}`, { method: 'DELETE' }).catch(() => {})
      } else if (!status.on) {
        continue
      } else if (theirs && force !== kind && get(lsSig(kind)) !== theirs.sig) {
        conflict[kind] = true
      } else {
        await upload(kind, mine)
        const now = (await list())[kind]
        if (now?.sig !== mine.sig || now.size !== mine.blob.size) throw new Error('책 백업이 끝까지 올라가지 않았어요. 다시 해 주세요.')
        set(lsSig(kind), mine.sig)
        remote[kind] = now
        same[kind] = true
        for (const id of now.old) await driveApi(`/drive/v3/files/${id}`, { method: 'DELETE' }).catch(() => {})
      }
      patch({ remote: { ...remote }, same: { ...same }, conflict: { ...conflict } })
    }
    patch({ same: { ...same }, conflict: { ...conflict } })
  })
}

/** 드라이브에 있는 책·음성을 이 브라우저로 가져온다. 가져왔으면 true */
export async function fetchBook(kinds: Kind[] = KINDS): Promise<boolean> {
  let got = false
  await guarded(async () => {
    const remote = await list()
    const same = { ...status.same }
    const conflict = { ...status.conflict }
    for (const kind of kinds) {
      const f = remote[kind]
      if (!f || same[kind]) continue
      const blob = await download(kind, f)
      if (blob.size !== f.size) throw new Error('파일을 끝까지 받지 못했어요. 다시 해 주세요.')
      await putLocal(kind, blob, f.label)
      set(lsSig(kind), f.sig)
      same[kind] = true
      conflict[kind] = false
      got = true
    }
    patch({ checked: true, remote, same, conflict })
  })
  return got
}

/** 책 파일 백업 켜기·끄기. 끌 때는 드라이브에 있는 책 파일도 지운다 (필기 백업은 그대로) */
export async function setBookBackup(on: boolean): Promise<void> {
  set(LS_OFF, on ? null : '1')
  patch({ on })
  if (on) return syncBook()
  await guarded(async () => {
    const remote = await list()
    for (const k of KINDS) {
      const f = remote[k]
      if (f) for (const id of [f.id, ...f.old]) await driveApi(`/drive/v3/files/${id}`, { method: 'DELETE' })
      set(lsSig(k), null)
      set(lsJob(k), null)
    }
    patch({ remote: {}, same: {}, conflict: {} })
  })
}

let started = false
/** 앱 시작 때 한 번: 드라이브에 연결될 때마다 책 파일도 맞춘다 */
export function startBookDrive(): void {
  if (started) return
  started = true
  onDriveReady(() => void syncBook())
  onDriveDisconnect(() => {
    for (const k of KINDS) {
      set(lsSig(k), null)
      set(lsJob(k), null)
    }
    patch({ checked: false, remote: {}, same: {}, conflict: {}, error: null })
  })
}
