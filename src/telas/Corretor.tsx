import { useMemo, useRef, useState } from 'react'
import { ArrowLeft, Clock, Inbox, Paperclip, PenLine, Search, Send, Undo2, X } from 'lucide-react'
import type { Arquivo, Devolutiva, Redacao, Usuario } from '../dados/tipos'
import { assumir, COMPETENCIAS, concluir, devolverParaFila, EXTENSOES, formatarNota, guardarArquivo, HORA, salvarRascunho, usuario, useEstado, validarArquivo } from '../dados/loja'
import { Aviso, BotaoBaixar, dataHora, IconeArquivo, ir, LinhaArquivo, prazoTexto, relativo, SeloStatus, Visualizador } from '../componentes/ui'

export default function Corretor({ u, rota }: { u: Usuario; rota: string }) {
  const m = rota.match(/^\/corretor\/r\/(.+)$/)
  return m ? <Correcao u={u} rid={m[1]} /> : <Painel u={u} />
}

type Aba = 'fila' | 'minhas' | 'corrigidas' | 'todas'

function Painel({ u }: { u: Usuario }) {
  const est = useEstado()
  const [aba, setAba] = useState<Aba>('fila')
  const [busca, setBusca] = useState('')
  const rs = est.redacoes
  const fila = rs.filter((r) => r.status === 'pendente')
  const minhas = rs.filter((r) => r.status === 'em_correcao' && r.corretorId === u.id)
  const corrigidas = rs.filter((r) => r.status === 'corrigida')
  const urgentes = rs.filter((r) => r.status !== 'corrigida' && r.prazo - Date.now() < 24 * HORA)
  const semana = corrigidas.filter((r) => Date.now() - r.devolutiva!.corrigidaEm! < 7 * 24 * HORA)
  const listas: Record<Aba, Redacao[]> = {
    fila: [...fila].sort((a, b) => a.prazo - b.prazo),
    minhas,
    corrigidas: [...corrigidas].sort((a, b) => b.devolutiva!.corrigidaEm! - a.devolutiva!.corrigidaEm!),
    todas: rs,
  }
  const q = busca.trim().toLowerCase()
  const lista = listas[aba].filter((r) => !q || `${r.titulo} ${usuario(r.alunoId)?.nome}`.toLowerCase().includes(q))

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-serif text-3xl">Painel de correção</h1>
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {([
          ['Na fila', fila.length, 'aguardando corretor'],
          ['Com você', minhas.length, 'em correção'],
          ['Vencem em 24 h', urgentes.length, 'fila + em correção'],
          ['Corrigidas', semana.length, 'nos últimos 7 dias'],
        ] as const).map(([t, v, d], i) => (
          <div key={t} className={`cartao p-4 ${i === 2 && v > 0 ? 'border-caneta/40 bg-caneta-claro/50' : ''}`}>
            <p className="text-sm text-tinta/60">{t}</p><p className="font-serif text-3xl">{v}</p><p className="text-xs text-tinta/45">{d}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-1 overflow-x-auto rounded-lg bg-tinta/5 p-1">
          {([['fila', 'Fila', fila.length], ['minhas', 'Minhas', minhas.length], ['corrigidas', 'Corrigidas', corrigidas.length], ['todas', 'Todas', rs.length]] as const).map(([k, t, n]) => (
            <button key={k} onClick={() => setAba(k)} className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm ${aba === k ? 'bg-white font-medium shadow-sm' : 'text-tinta/60 hover:text-tinta'}`}>
              {t} <span className="text-tinta/40">{n}</span>
            </button>
          ))}
        </div>
        <label className="relative sm:ml-auto sm:w-72">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-tinta/40" />
          <input className="campo pl-9" placeholder="Buscar aluno ou título" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </label>
      </div>

      <div className="cartao mt-4 overflow-hidden">
        <div className="hidden grid-cols-[2.2fr_1.2fr_1fr_1fr_auto] gap-4 border-b border-linha bg-papel/70 px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-tinta/50 md:grid">
          <span>Redação</span><span>Aluno</span><span>Enviada</span><span>{aba === 'corrigidas' ? 'Nota' : 'Prazo'}</span><span className="w-24" />
        </div>
        {lista.length === 0 && (
          <div className="grid place-items-center gap-2 py-14 text-sm text-tinta/50"><Inbox size={28} />Nada aqui no momento.</div>
        )}
        {lista.map((r) => <Linha key={r.id} r={r} u={u} />)}
      </div>
    </main>
  )
}

function Linha({ r, u }: { r: Redacao; u: Usuario }) {
  const aluno = usuario(r.alunoId)
  const p = prazoTexto(r)
  const acao = r.status === 'pendente' ? 'Corrigir' : r.status === 'em_correcao' && r.corretorId === u.id ? 'Continuar' : 'Abrir'
  return (
    <div className="grid gap-2 border-b border-linha px-4 py-3.5 last:border-0 md:grid-cols-[2.2fr_1.2fr_1fr_1fr_auto] md:items-center md:gap-4">
      <div className="flex min-w-0 items-start gap-3">
        <span className="mt-0.5"><IconeArquivo a={r.arquivo} /></span>
        <div className="min-w-0"><p className="truncate font-medium">{r.titulo}</p>
          <p className="flex items-center gap-2 text-xs text-tinta/55">{r.modalidade}{r.status !== 'pendente' && <SeloStatus s={r.status} />}</p></div>
      </div>
      <p className="text-sm text-tinta/80 md:text-tinta">{aluno?.nome}</p>
      <p className="text-sm text-tinta/60">{relativo(r.enviadaEm)}</p>
      <p className="text-sm">
        {r.status === 'corrigida'
          ? <b className="font-medium text-caneta">{formatarNota(r, r.devolutiva!.nota)}</b>
          : <span className={`inline-flex items-center gap-1 ${p.urgente ? 'font-medium text-caneta' : 'text-tinta/70'}`}><Clock size={14} />{p.texto}</span>}
      </p>
      <button className={`${acao === 'Abrir' ? 'btn-leve' : 'btn-primario'} w-full md:w-24`} onClick={() => ir(`/corretor/r/${r.id}`)}>{acao}</button>
    </div>
  )
}

const RAPIDOS = ['Tese clara e bem posicionada.', 'Revise a concordância verbal.', 'Faltou repertório sociocultural.', 'Atenção à pontuação nos períodos longos.', 'Proposta de intervenção incompleta (agente, ação, meio, finalidade, detalhamento).', 'Conclusão repete a introdução.']

function Correcao({ u, rid }: { u: Usuario; rid: string }) {
  const est = useEstado()
  const r = est.redacoes.find((x) => x.id === rid)
  const [comp, setComp] = useState<number[]>(r?.devolutiva?.competencias ?? [120, 120, 120, 120, 120])
  const [nota, setNota] = useState(r?.devolutiva?.nota ?? 7)
  const [coment, setComent] = useState(r?.devolutiva?.comentarios ?? '')
  const [anexo, setAnexo] = useState<Arquivo | undefined>(r?.devolutiva?.arquivo)
  const [aviso, setAviso] = useState('')
  const [enviando, setEnviando] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const total = useMemo(() => comp.reduce((a, b) => a + b, 0), [comp])
  if (!r) return <main className="p-10 text-center">Redação não encontrada.</main>

  const aluno = usuario(r.alunoId)!
  const enem = r.modalidade === 'ENEM'
  const minha = r.status === 'em_correcao' && r.corretorId === u.id
  const outro = r.status === 'em_correcao' && r.corretorId !== u.id
  const dev = (): Devolutiva => ({ nota: enem ? total : nota, competencias: enem ? comp : undefined, comentarios: coment.trim(), arquivo: anexo })

  async function anexar(f?: File) {
    if (!f) return
    const e = validarArquivo(f)
    if (e) return setAviso(e)
    setAnexo(await guardarArquivo(f, f.name))
  }
  async function finalizar() {
    if (!coment.trim()) return setAviso('Escreva os comentários antes de concluir.')
    setEnviando(true)
    await concluir(r!.id, dev())
    setEnviando(false)
    setAviso(`Correção enviada. ${aluno.nome.split(' ')[0]} foi avisada no painel e por e-mail (${aluno.email}).`)
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-6">
      <button className="mb-3 inline-flex items-center gap-1 text-sm text-tinta/60 hover:text-tinta" onClick={() => ir('/corretor')}><ArrowLeft size={16} /> Painel</button>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-serif text-2xl leading-tight">{r.titulo}</h1>
          <p className="mt-1 text-sm text-tinta/60">{aluno.nome} · {r.modalidade} · enviada em {dataHora(r.enviadaEm)}{r.status !== 'corrigida' && ` · ${prazoTexto(r).texto}`}</p>
        </div>
        <div className="flex items-center gap-2"><SeloStatus s={r.status} /><BotaoBaixar a={r.arquivo} rotulo="Baixar original" /></div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <section className="cartao p-3"><Visualizador a={r.arquivo} /></section>

        <section className="cartao h-fit p-5 lg:sticky lg:top-20">
          {r.status === 'pendente' && (
            <div className="space-y-3 text-center">
              <PenLine className="mx-auto text-tinta/30" size={32} />
              <p className="font-medium">Redação na fila</p>
              <p className="text-sm text-tinta/60">Ao assumir, ela sai da fila dos outros corretores.</p>
              <button className="btn-primario w-full" onClick={() => assumir(r.id, u.id)}>Assumir correção</button>
            </div>
          )}
          {outro && <p className="text-center text-sm text-tinta/60">{usuario(r.corretorId)?.nome} está corrigindo esta redação.</p>}
          {r.status === 'corrigida' && r.devolutiva && (
            <div className="space-y-4">
              <div className="rounded-lg bg-tinta p-4 text-white"><p className="text-xs uppercase text-white/60">Nota enviada</p><p className="font-serif text-3xl">{formatarNota(r, r.devolutiva.nota)}</p></div>
              <p className="whitespace-pre-line text-sm leading-relaxed">{r.devolutiva.comentarios}</p>
              {r.devolutiva.arquivo && <LinhaArquivo a={r.devolutiva.arquivo} />}
              {r.devolutiva.pdfDevolutiva && <LinhaArquivo a={r.devolutiva.pdfDevolutiva} />}
              <ol className="space-y-1 border-t border-linha pt-3 text-xs text-tinta/60">
                {r.historico.map((h, i) => <li key={i}>{dataHora(h.quando)} · {h.texto}</li>)}
              </ol>
            </div>
          )}
          {minha && (
            <div className="space-y-5">
              {enem ? (
                <div>
                  <div className="mb-3 flex items-baseline justify-between"><p className="font-semibold">Competências</p><p className="font-serif text-2xl text-caneta">{total}<span className="text-sm text-tinta/40">/1000</span></p></div>
                  <div className="space-y-3">
                    {COMPETENCIAS.map((c, i) => (
                      <div key={c}>
                        <div className="mb-1 flex justify-between text-sm"><span>C{i + 1} · {c}</span><b className="font-medium">{comp[i]}</b></div>
                        <div className="grid grid-cols-6 gap-1">
                          {[0, 40, 80, 120, 160, 200].map((v) => (
                            <button key={v} type="button" onClick={() => setComp(comp.map((x, j) => (j === i ? v : x)))}
                              className={`rounded-md py-1 text-xs ${comp[i] === v ? 'bg-tinta text-white' : 'bg-papel hover:bg-linha'}`}>{v}</button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="mb-2 flex items-baseline justify-between"><label className="font-semibold" htmlFor="nota">Nota</label><p className="font-serif text-2xl text-caneta">{nota.toFixed(1).replace('.', ',')}<span className="text-sm text-tinta/40">/10</span></p></div>
                  <input id="nota" type="range" min={0} max={10} step={0.5} value={nota} onChange={(e) => setNota(+e.target.value)} className="w-full accent-[#d9480f]" />
                </div>
              )}
              <div>
                <label className="rotulo" htmlFor="coment">Comentários para o aluno</label>
                <textarea id="coment" rows={7} className="campo resize-y leading-relaxed" value={coment} onChange={(e) => setComent(e.target.value)} placeholder="O que está bom, o que melhorar e como." />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {RAPIDOS.map((t) => (
                    <button key={t} type="button" onClick={() => setComent((c) => (c ? c + '\n• ' : '• ') + t)} className="rounded-full border border-linha px-2.5 py-1 text-xs hover:border-tinta/30 hover:bg-papel">+ {t.length > 34 ? t.slice(0, 32) + '…' : t}</button>
                  ))}
                </div>
              </div>
              <div>
                <p className="rotulo">Arquivo corrigido <span className="font-normal text-tinta/50">(opcional)</span></p>
                {anexo ? (
                  <div className="flex items-center gap-2 rounded-lg border border-linha bg-papel p-2.5 text-sm">
                    <IconeArquivo a={anexo} /><span className="min-w-0 flex-1 truncate">{anexo.nome}</span>
                    <button onClick={() => setAnexo(undefined)} className="grid size-7 place-items-center rounded hover:bg-white" aria-label="Remover"><X size={15} /></button>
                  </div>
                ) : (
                  <button type="button" className="btn-leve w-full" onClick={() => input.current?.click()}><Paperclip size={16} /> Anexar texto com marcações</button>
                )}
                <input ref={input} type="file" accept={EXTENSOES} className="hidden" onChange={(e) => anexar(e.target.files?.[0])} />
                <p className="mt-1 text-xs text-tinta/50">Um PDF da devolutiva (nota + comentários) é gerado automaticamente.</p>
              </div>
              <div className="flex flex-col gap-2 border-t border-linha pt-4">
                <button className="btn-caneta" disabled={enviando} onClick={finalizar}><Send size={16} /> {enviando ? 'Enviando…' : 'Concluir e avisar o aluno'}</button>
                <div className="grid grid-cols-2 gap-2">
                  <button className="btn-leve" onClick={() => { salvarRascunho(r.id, dev()); setAviso('Rascunho salvo.') }}>Salvar rascunho</button>
                  <button className="btn-leve" onClick={() => { salvarRascunho(r.id, dev()); devolverParaFila(r.id); ir('/corretor') }}><Undo2 size={15} /> Devolver à fila</button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
      {aviso && <Aviso texto={aviso} onFim={() => setAviso('')} />}
    </main>
  )
}

