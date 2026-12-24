import { bookDb } from './bookDb'
import { closePdf, openPdf } from './pdf'
import { audioMime, isAudioName, readAudioZip, splitPath, type AudioEntry } from './zip'

/** 고른 파일들(PDF, mp3, 음성 zip)을 이 브라우저에 저장한다. 한 줄 결과를 돌려준다 */
export async function importFiles(files: File[], say: (s: string) => void): Promise<string> {
  const done: string[] = []
  const bad: string[] = []
  // 저장 공간이 부족할 때 브라우저가 책을 지우지 않도록 부탁한다
  void navigator.storage?.persist?.().catch(() => false)

  for (const f of files) {
    const head = new Uint8Array(await f.slice(0, 5).arrayBuffer())
    const sig = String.fromCharCode(...head)
    if (sig.startsWith('%PDF')) {
      say('책을 여는 중…')
      const doc = await openPdf(f)
      say('책을 이 컴퓨터에 저장하는 중… (큰 책은 조금 걸려요)')
      const pages = doc.numPages
      await doc.loadingTask.destroy()
      try {
        await bookDb.files.put({ key: 'pdf', name: f.name, size: f.size, pages, blob: f })
      } catch (e) {
        if (/quota/i.test(`${(e as Error).name} ${(e as Error).message}`)) throw new Error('이 컴퓨터의 저장 공간이 모자라서 책을 넣지 못했어요.')
        throw e
      }
      closePdf()
      done.push(`책 ${pages}쪽`)
    } else if (sig.startsWith('PK') || isAudioName(f.name)) {
      let list: AudioEntry[]
      if (sig.startsWith('PK')) {
        say('음성 묶음을 푸는 중…')
        list = await readAudioZip(f, (n, all) => say(`음성 묶음을 푸는 중… ${n}/${all}`))
      } else list = [{ ...splitPath(f.name), blob: new Blob([await f.arrayBuffer()], { type: audioMime(f.name) }) }]
      if (!list.length) bad.push(`${f.name}에는 음성이 없어요`)
      // 같은 음성을 다시 넣으면 바꿔 넣는다 (쪽에 연결해 둔 것은 그대로)
      const old = new Map<string, number>()
      await bookDb.tracks.each((t) => void old.set(`${t.folder}/${t.name}`, t.id!))
      await bookDb.tracks.bulkPut(
        list.map((t) => {
          const id = old.get(`${t.folder}/${t.name}`)
          return { ...(id != null ? { id } : {}), ...t, size: t.blob.size }
        }),
      )
      if (list.length) done.push(`음성 ${list.length}개`)
    } else bad.push(`${f.name}은 넣을 수 없는 파일이에요`)
  }
  return [done.length ? `${done.join(', ')}를 넣었어요.` : '', ...bad.map((b) => `${b}.`)].filter(Boolean).join(' ')
}
