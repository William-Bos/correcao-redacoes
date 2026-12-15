// Conteúdo dos arquivos no IndexedDB do navegador (na versão real: Supabase Storage, bucket privado).
const BANCO = 'lapidar-arquivos'
const LOJA = 'arquivos'

function abrir(): Promise<IDBDatabase> {
  return new Promise((ok, erro) => {
    const req = indexedDB.open(BANCO, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(LOJA)
    req.onsuccess = () => ok(req.result)
    req.onerror = () => erro(req.error)
  })
}

async function transacao<T>(modo: IDBTransactionMode, fn: (l: IDBObjectStore) => IDBRequest): Promise<T> {
  const db = await abrir()
  return new Promise((ok, erro) => {
    const req = fn(db.transaction(LOJA, modo).objectStore(LOJA))
    req.onsuccess = () => ok(req.result as T)
    req.onerror = () => erro(req.error)
  })
}

export const guardarBlob = (id: string, blob: Blob) => transacao<void>('readwrite', (l) => l.put(blob, id))
export const lerBlob = (id: string) => transacao<Blob | undefined>('readonly', (l) => l.get(id))
export const limparBlobs = () => transacao<void>('readwrite', (l) => l.clear())

export async function baixar(id: string, nome: string) {
  const blob = await lerBlob(id)
  if (!blob) return alert('Arquivo não encontrado neste navegador.')
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nome
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
