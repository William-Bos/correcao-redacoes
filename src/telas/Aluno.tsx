import { useRef, useState, type DragEvent, type FormEvent } from 'react'
import { ArrowLeft, Check, CloudUpload, Plus, X } from 'lucide-react'
import type { Modalidade, Redacao, Usuario } from '../dados/tipos'
import { COMPETENCIAS, enviarRedacao, EXTENSOES, formatarNota, LIMITE_MB, PRAZO_HORAS, usuario, useEstado, validarArquivo } from '../dados/loja'
import { Aviso, dataHora, IconeArquivo, ir, LinhaArquivo, relativo, SeloStatus, tamanho } from '../componentes/ui'

export default function Aluno({ u, rota }: { u: Usuario; rota: string }) {
  if (rota === '/aluno/nova') return <NovaRedacao u={u} />
  const m = rota.match(/^\/aluno\/r\/(.+)$/)
  if (m) return <Detalhe u={u} rid={m[1]} />
  return <Lista u={u} />
}

function Lista({ u }: { u: Usuario }) {
  const est = useEstado()
  const minhas = est.redacoes.filter((r) => r.alunoId === u.id)
  const corrigidas = minhas.filter((r) => r.status === 'corrigida')
  const enem = corrigidas.filter((r) => r.modalidade === 'ENEM')
  const media = enem.length ? Math.round(enem.reduce((s, r) => s + r.devolutiva!.nota, 0) / enem.length) : null
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-tinta/60">Olá, {u.nome.split(' ')[0]}</p>
          <h1 className="font-serif text-3xl">Minhas redações</h1>
        </div>
        <button className="btn-caneta" onClick={() => ir('/aluno/nova')}><Plus size={17} /> Enviar redação</button>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3">
        {[['Enviadas', minhas.length], ['Corrigidas', corrigidas.length], ['Média ENEM', media ?? '—']].map(([t, v]) => (
          <div key={t} className="cartao p-4"><p className="text-xs text-tinta/60 sm:text-sm">{t}</p><p className="mt-1 font-serif text-2xl sm:text-3xl">{v}</p></div>
        ))}
      </div>

      {minhas.length === 0 ? (
        <div className="cartao mt-6 grid place-items-center gap-3 px-6 py-16 text-center">
          <CloudUpload className="text-tinta/30" size={40} />
          <p className="font-medium">Você ainda não enviou nenhuma redação.</p>
          <button className="btn-primario" onClick={() => ir('/aluno/nova')}>Enviar a primeira</button>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {minhas.map((r) => (
            <li key={r.id}>
              <button onClick={() => ir(`/aluno/r/${r.id}`)} className="cartao flex w-full flex-col gap-3 p-4 text-left transition hover:border-tinta/30 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <span className="mt-0.5"><IconeArquivo a={r.arquivo} /></span>
                  <div className="min-w-0">
                    <p className="font-medium leading-snug">{r.titulo}</p>
                    <p className="mt-0.5 text-sm text-tinta/55">{r.modalidade} · enviada {relativo(r.enviadaEm)}</p>
                  </div>
                </div>
                <Etapas r={r} />
                <div className="flex items-center gap-3 sm:w-44 sm:justify-end">
                  {r.status === 'corrigida' && <span className="font-serif text-lg text-caneta">{formatarNota(r, r.devolutiva!.nota)}</span>}
                  <SeloStatus s={r.status} />
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

function Etapas({ r }: { r: Redacao }) {
  const n = { pendente: 1, em_correcao: 2, corrigida: 3 }[r.status]
  return (
    <div className="hidden items-center gap-1 md:flex" aria-hidden>
      {['Enviada', 'Em correção', 'Corrigida'].map((t, i) => (
        <div key={t} className="flex items-center gap-1">
          <span className={`size-2.5 rounded-full ${i < n ? 'bg-tinta' : 'bg-linha'}`} />
          {i < 2 && <span className={`h-0.5 w-8 ${i + 1 < n ? 'bg-tinta' : 'bg-linha'}`} />}
        </div>
      ))}
    </div>
  )
}

function NovaRedacao({ u }: { u: Usuario }) {
  const [titulo, setTitulo] = useState('')
  const [modalidade, setModalidade] = useState<Modalidade>('ENEM')
  const [tema, setTema] = useState('')
  const [arquivo, setArquivo] = useState<File>()
  const [erro, setErro] = useState('')
  const [arrastando, setArrastando] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  function escolher(f?: File) {
    if (!f) return
    const e = validarArquivo(f)
    setErro(e ?? '')
    setArquivo(e ? undefined : f)
  }
  const soltar = (e: DragEvent) => { e.preventDefault(); setArrastando(false); escolher(e.dataTransfer.files[0]) }

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!arquivo) return setErro('Escolha o arquivo da redação.')
    setEnviando(true)
    const r = await enviarRedacao(u.id, { titulo: titulo.trim(), tema: tema.trim() || titulo.trim(), modalidade }, arquivo)
    ir(`/aluno/r/${r.id}?enviada`)
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <button className="mb-4 inline-flex items-center gap-1 text-sm text-tinta/60 hover:text-tinta" onClick={() => ir('/aluno')}><ArrowLeft size={16} /> Voltar</button>
      <h1 className="font-serif text-3xl">Enviar redação</h1>
      <p className="mt-1 text-sm text-tinta/60">A correção sai em até {PRAZO_HORAS} horas. Você recebe um aviso aqui e por e-mail.</p>
      <form onSubmit={enviar} className="cartao mt-6 space-y-5 p-5 sm:p-6">
        <div><label className="rotulo" htmlFor="titulo">Título da redação</label>
          <input id="titulo" className="campo" required maxLength={120} value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ex.: Os desafios da mobilidade urbana" /></div>
        <div className="grid gap-5 sm:grid-cols-[1fr_2fr]">
          <div><label className="rotulo" htmlFor="mod">Tipo</label>
            <select id="mod" className="campo" value={modalidade} onChange={(e) => setModalidade(e.target.value as Modalidade)}>
              {['ENEM', 'Vestibular', 'Concurso', 'Texto livre'].map((m) => <option key={m}>{m}</option>)}
            </select></div>
          <div><label className="rotulo" htmlFor="tema">Tema ou proposta <span className="font-normal text-tinta/50">(opcional)</span></label>
            <input id="tema" className="campo" value={tema} onChange={(e) => setTema(e.target.value)} placeholder="Cole o tema da prova, se tiver" /></div>
        </div>
        <div>
          <p className="rotulo">Arquivo</p>
          {arquivo ? (
            <div className="flex items-center gap-3 rounded-lg border border-linha bg-papel p-3">
              <IconeArquivo a={{ id: '', nome: arquivo.name, tipo: arquivo.type, tamanho: arquivo.size }} size={22} />
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{arquivo.name}</p><p className="text-xs text-tinta/55">{tamanho(arquivo.size)}</p></div>
              <button type="button" className="grid size-8 place-items-center rounded-md hover:bg-white" onClick={() => setArquivo(undefined)} aria-label="Remover"><X size={16} /></button>
            </div>
          ) : (
            <button type="button" onClick={() => input.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setArrastando(true) }} onDragLeave={() => setArrastando(false)} onDrop={soltar}
              className={`grid w-full place-items-center gap-2 rounded-xl border-2 border-dashed px-4 py-10 text-center transition ${arrastando ? 'border-caneta bg-caneta-claro' : 'border-linha hover:border-tinta/30'}`}>
              <CloudUpload size={30} className="text-tinta/40" />
              <span className="text-sm"><b className="font-medium">Toque para escolher</b> ou arraste o arquivo aqui</span>
              <span className="text-xs text-tinta/50">PDF, DOCX, JPG ou PNG · até {LIMITE_MB} MB · no celular dá para tirar foto da folha</span>
            </button>
          )}
          <input ref={input} type="file" accept={EXTENSOES} className="hidden" onChange={(e) => escolher(e.target.files?.[0])} />
        </div>
        {erro && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
        <button className="btn-caneta w-full" disabled={enviando}>{enviando ? 'Enviando…' : 'Enviar para correção'}</button>
      </form>
    </main>
  )
}

function Detalhe({ u, rid }: { u: Usuario; rid: string }) {
  const est = useEstado()
  const [aviso, setAviso] = useState(location.hash.endsWith('?enviada') ? 'Redação enviada! Avisamos quando a correção ficar pronta.' : '')
  const r = est.redacoes.find((x) => x.id === rid.replace('?enviada', ''))
  if (!r || r.alunoId !== u.id) return <main className="p-10 text-center">Redação não encontrada.</main>
  const d = r.devolutiva
  const corretor = usuario(r.corretorId)
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <button className="mb-4 inline-flex items-center gap-1 text-sm text-tinta/60 hover:text-tinta" onClick={() => ir('/aluno')}><ArrowLeft size={16} /> Minhas redações</button>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-serif text-2xl leading-tight sm:text-3xl">{r.titulo}</h1>
          <p className="mt-1 text-sm text-tinta/60">{r.modalidade} · enviada em {dataHora(r.enviadaEm)}</p>
        </div>
        <SeloStatus s={r.status} />
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          {r.status === 'corrigida' && d ? (
            <section className="cartao overflow-hidden">
              <div className="flex items-center justify-between bg-tinta px-5 py-4 text-white">
                <div><p className="text-xs uppercase tracking-wider text-white/60">Nota final</p><p className="font-serif text-4xl">{formatarNota(r, d.nota)}</p></div>
                <p className="text-right text-xs text-white/60">Corrigida por<br /><span className="text-sm text-white">{corretor?.nome}</span></p>
              </div>
              <div className="space-y-5 p-5">
                {d.competencias && (
                  <div className="space-y-2.5">
                    {d.competencias.map((c, i) => (
                      <div key={i}>
                        <div className="flex justify-between text-sm"><span>C{i + 1} · {COMPETENCIAS[i]}</span><b className="font-medium">{c}</b></div>
                        <div className="mt-1 h-2 rounded-full bg-linha"><div className="h-2 rounded-full bg-caneta" style={{ width: `${c / 2}%` }} /></div>
                      </div>
                    ))}
                  </div>
                )}
                <div>
                  <p className="mb-2 text-sm font-semibold">Comentários do corretor</p>
                  <div className="whitespace-pre-line rounded-lg border-l-4 border-caneta bg-caneta-claro/60 p-4 text-sm leading-relaxed">{d.comentarios}</div>
                </div>
                <div className="space-y-2">
                  {d.arquivo && <LinhaArquivo a={d.arquivo} rotulo="Texto corrigido" />}
                  {d.pdfDevolutiva && <LinhaArquivo a={d.pdfDevolutiva} rotulo="Devolutiva PDF" />}
                </div>
              </div>
            </section>
          ) : (
            <section className="cartao p-6 text-center">
              <p className="font-serif text-xl">{r.status === 'pendente' ? 'Na fila de correção' : 'Sendo corrigida agora'}</p>
              <p className="mt-1 text-sm text-tinta/60">
                {r.status === 'pendente' ? `Prazo: até ${dataHora(r.prazo)}.` : `${corretor?.nome} está corrigindo seu texto.`} Você será avisado aqui e por e-mail.
              </p>
            </section>
          )}
          <section>
            <p className="mb-2 text-sm font-semibold">Arquivo enviado</p>
            <LinhaArquivo a={r.arquivo} />
          </section>
        </div>
        <aside className="cartao h-fit p-5">
          <p className="mb-4 text-sm font-semibold">Andamento</p>
          <ol className="space-y-4">
            {r.historico.filter((h) => !h.texto.startsWith('Aluno avisado')).map((h, i) => (
              <li key={i} className="flex gap-3 text-sm">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-tinta text-white"><Check size={12} /></span>
                <span><span className="block">{h.texto}</span><span className="text-xs text-tinta/50">{dataHora(h.quando)}</span></span>
              </li>
            ))}
          </ol>
        </aside>
      </div>
      {aviso && <Aviso texto={aviso} onFim={() => setAviso('')} />}
    </main>
  )
}
