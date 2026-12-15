// Gerador mínimo de PDF (texto, Helvetica, várias páginas). Usado nos exemplos e no PDF da devolutiva.
export interface Bloco {
  texto: string
  tamanho?: number
  negrito?: boolean
  cor?: [number, number, number]
  espaco?: number
}

const LARG = 595, ALT = 842, MARGEM = 56

function quebrar(texto: string, tamanho: number): string[] {
  const max = Math.floor((LARG - MARGEM * 2) / (tamanho * 0.5))
  const linhas: string[] = []
  for (const paragrafo of texto.split('\n')) {
    let atual = ''
    for (const palavra of paragrafo.split(' ')) {
      if ((atual + ' ' + palavra).trim().length > max) {
        linhas.push(atual)
        atual = palavra
      } else atual = (atual + ' ' + palavra).trim()
    }
    linhas.push(atual)
  }
  return linhas
}

const escapar = (s: string) =>
  s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-')
    .replace(/[^\x00-\xff]/g, '?').replace(/([\\()])/g, '\\$1')

export function gerarPdf(blocos: Bloco[]): Blob {
  const paginas: string[] = []
  let ops = ''
  let y = ALT - MARGEM
  const novaPagina = () => { paginas.push(ops); ops = ''; y = ALT - MARGEM }
  for (const b of blocos) {
    const t = b.tamanho ?? 11
    const [r, g, bl] = b.cor ?? [0.11, 0.16, 0.27]
    for (const linha of quebrar(b.texto, t)) {
      if (y < MARGEM + t) novaPagina()
      y -= t * 1.45
      ops += `BT /${b.negrito ? 'F2' : 'F1'} ${t} Tf ${r} ${g} ${bl} rg ${MARGEM} ${y.toFixed(1)} Td (${escapar(linha)}) Tj ET\n`
    }
    y -= b.espaco ?? 6
  }
  paginas.push(ops)

  const objs: string[] = []
  const n = paginas.length
  objs.push('<< /Type /Catalog /Pages 2 0 R >>')
  objs.push(`<< /Type /Pages /Kids [${paginas.map((_, i) => `${5 + i * 2} 0 R`).join(' ')}] /Count ${n} >>`)
  objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>')
  objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>')
  paginas.forEach((conteudo, i) => {
    objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${LARG} ${ALT}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + i * 2} 0 R >>`)
    objs.push(`<< /Length ${conteudo.length} >>\nstream\n${conteudo}endstream`)
  })
  let saida = '%PDF-1.4\n'
  const offsets: number[] = []
  objs.forEach((o, i) => { offsets.push(saida.length); saida += `${i + 1} 0 obj\n${o}\nendobj\n` })
  const xref = saida.length
  saida += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`
  saida += offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')
  saida += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  const bytes = new Uint8Array(saida.length)
  for (let i = 0; i < saida.length; i++) bytes[i] = saida.charCodeAt(i) & 0xff
  return new Blob([bytes], { type: 'application/pdf' })
}
