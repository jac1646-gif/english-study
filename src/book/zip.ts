/** 음성 zip 파일에서 mp3 같은 소리 파일만 꺼낸다 (라이브러리 없이 브라우저 기능만 사용) */
const AUDIO = /\.(mp3|m4a|wav|ogg|aac)$/i
const MIME: Record<string, string> = { mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg', aac: 'audio/aac' }
/** 비정상적으로 큰 압축 파일을 막는 한도 */
const MAX_TOTAL = 1.5e9
const MAX_ENTRY = 2e8

export interface AudioEntry {
  name: string
  folder: string
  blob: Blob
}

export const isAudioName = (n: string) => AUDIO.test(n)

export function splitPath(path: string): { name: string; folder: string } {
  const parts = path.split(/[\\/]/).filter(Boolean)
  const file = parts.pop() ?? path
  return { name: file.replace(AUDIO, ''), folder: parts.pop() ?? '' }
}

export function audioMime(name: string): string {
  return MIME[name.split('.').pop()!.toLowerCase()] ?? 'audio/mpeg'
}

function decodeName(bytes: Uint8Array, utf8: boolean): string {
  if (utf8) return new TextDecoder().decode(bytes)
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    // 윈도우에서 만든 한글 이름
    return new TextDecoder('euc-kr').decode(bytes)
  }
}

export async function readAudioZip(zip: Blob, onProgress?: (done: number, total: number) => void): Promise<AudioEntry[]> {
  const tailStart = Math.max(0, zip.size - 66000)
  const tail = new DataView(await zip.slice(tailStart).arrayBuffer())
  let end = -1
  for (let i = tail.byteLength - 22; i >= 0; i--)
    if (tail.getUint32(i, true) === 0x06054b50) {
      end = i
      break
    }
  if (end < 0) throw new Error('zip 파일을 읽지 못했어요. 압축을 풀어서 mp3를 넣어 주세요.')
  const count = tail.getUint16(end + 10, true)
  const dirSize = tail.getUint32(end + 12, true)
  const dirAt = tail.getUint32(end + 16, true)
  const dirBuf = await zip.slice(dirAt, dirAt + dirSize).arrayBuffer()
  const dir = new DataView(dirBuf)

  const list: { path: string; method: number; packed: number; size: number; at: number }[] = []
  let p = 0
  for (let i = 0; i < count && p + 46 <= dir.byteLength; i++) {
    if (dir.getUint32(p, true) !== 0x02014b50) break
    const flags = dir.getUint16(p + 8, true)
    const nameLen = dir.getUint16(p + 28, true)
    const path = decodeName(new Uint8Array(dirBuf, p + 46, nameLen), (flags & 0x800) !== 0)
    if (isAudioName(path) && !path.startsWith('__MACOSX') && !(flags & 1))
      list.push({
        path,
        method: dir.getUint16(p + 10, true),
        packed: dir.getUint32(p + 20, true),
        size: dir.getUint32(p + 24, true),
        at: dir.getUint32(p + 42, true),
      })
    p += 46 + nameLen + dir.getUint16(p + 30, true) + dir.getUint16(p + 32, true)
  }
  if (list.reduce((s, e) => s + e.size, 0) > MAX_TOTAL || list.some((e) => e.size > MAX_ENTRY))
    throw new Error('zip 안의 파일이 너무 커요. 압축을 풀어서 필요한 mp3만 넣어 주세요.')

  const out: AudioEntry[] = []
  for (const e of list) {
    const head = new DataView(await zip.slice(e.at, e.at + 30).arrayBuffer())
    const start = e.at + 30 + head.getUint16(26, true) + head.getUint16(28, true)
    const raw = zip.slice(start, start + e.packed)
    let data: ArrayBuffer | null = null
    if (e.method === 0) data = await raw.arrayBuffer()
    else if (e.method === 8) data = await new Response(raw.stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()
    if (data) out.push({ ...splitPath(e.path), blob: new Blob([data], { type: audioMime(e.path) }) })
    onProgress?.(out.length, list.length)
  }
  return out
}
