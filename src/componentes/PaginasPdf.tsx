// Renderiza o PDF em canvas com pdf.js: funciona igual no computador e no celular (iOS não mostra PDF em iframe).
import { useEffect, useRef, useState } from 'react'

export default function PaginasPdf({ blob }: { blob: Blob }) {
  const caixa = useRef<HTMLDivElement>(null)
  const [erro, setErro] = useState(false)
  useEffect(() => {
    let cancelado = false
    ;(async () => {
      const pdfjs = await import('pdfjs-dist')
      pdfjs.GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default
      const doc = await pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise
      const alvo = caixa.current
      if (!alvo || cancelado) return
      alvo.innerHTML = ''
      for (let i = 1; i <= doc.numPages; i++) {
        const pagina = await doc.getPage(i)
        const escala = (alvo.clientWidth / pagina.getViewport({ scale: 1 }).width) * devicePixelRatio
        const vp = pagina.getViewport({ scale: escala })
        const c = document.createElement('canvas')
        c.width = vp.width; c.height = vp.height
        c.className = 'w-full rounded-md bg-white shadow-sm ring-1 ring-linha'
        alvo.appendChild(c)
        await pagina.render({ canvas: c, viewport: vp }).promise
      }
    })().catch(() => setErro(true))
    return () => { cancelado = true }
  }, [blob])
  if (erro) return <p className="p-6 text-center text-sm text-tinta/60">Não foi possível mostrar o PDF. Use o botão Baixar.</p>
  return <div ref={caixa} className="max-h-[75vh] space-y-3 overflow-y-auto bg-papel p-2" />
}
