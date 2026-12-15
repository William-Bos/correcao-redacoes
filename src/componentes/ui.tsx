import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { Bell, Download, FileImage, FileText, FileType2, LogOut, PenLine } from 'lucide-react'
import type { Arquivo, Redacao, Status, Usuario } from '../dados/tipos'
import { baixar, lerBlob } from '../dados/arquivos'
import { marcarLidas, reiniciarDemo, sair, useEstado } from '../dados/loja'
const PaginasPdf = lazy(() => import('./PaginasPdf'))

export const ir = (rota: string) => { location.hash = rota }

export function useRota() {
  const [r, setR] = useState(location.hash.slice(1) || '/')
  useEffect(() => {
    const f = () => { setR(location.hash.slice(1) || '/'); window.scrollTo(0, 0) }
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  return r
}

export function Marca({ claro }: { claro?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 font-serif text-xl font-semibold ${claro ? 'text-white' : ''}`}>
      <span className="grid size-8 place-items-center rounded-lg bg-tinta text-white ring-1 ring-white/20"><PenLine size={17} /></span>
      Lapidar
    </span>
  )
}

const ROTULO: Record<Status, string> = { pendente: 'Aguardando correção', em_correcao: 'Em correção', corrigida: 'Corrigida' }
const COR: Record<Status, string> = {
  pendente: 'bg-amber-50 text-amber-800 ring-amber-200',
  em_correcao: 'bg-sky-50 text-sky-800 ring-sky-200',
  corrigida: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
}
export const SeloStatus = ({ s }: { s: Status }) => (
  <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${COR[s]}`}>{ROTULO[s]}</span>
)

export function relativo(t: number) {
  const min = Math.round((Date.now() - t) / 60000)
  if (min < 1) return 'agora'
  if (min < 60) return `há ${min} min`
  const h = Math.round(min / 60)
  if (h < 24) return `há ${h} h`
  const d = Math.round(h / 24)
  return d === 1 ? 'ontem' : `há ${d} dias`
}

export function prazoTexto(r: Redacao) {
  const h = Math.round((r.prazo - Date.now()) / 3600_000)
  if (h < 0) return { texto: `atrasada ${-h} h`, urgente: true }
  return { texto: h < 24 ? `vence em ${h} h` : `vence em ${Math.round(h / 24)} dias`, urgente: h < 24 }
}

export const dataHora = (t: number) =>
  new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

export function IconeArquivo({ a, size = 18 }: { a: Arquivo; size?: number }) {
  if (a.tipo.startsWith('image/')) return <FileImage size={size} className="text-violet-600" />
  if (a.tipo === 'application/pdf') return <FileText size={size} className="text-caneta" />
  return <FileType2 size={size} className="text-sky-700" />
}

export const tamanho = (b: number) => (b > 1e6 ? `${(b / 1e6).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`)

export function BotaoBaixar({ a, rotulo = 'Baixar' }: { a: Arquivo; rotulo?: string }) {
  return (
    <button className="btn-leve" onClick={() => baixar(a.id, a.nome)}>
      <Download size={16} /> {rotulo}
    </button>
  )
}

export function LinhaArquivo({ a, rotulo }: { a: Arquivo; rotulo?: string }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-linha bg-papel/60 p-3">
      <IconeArquivo a={a} size={22} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{a.nome}</p>
        <p className="text-xs text-tinta/60">{tamanho(a.tamanho)}</p>
      </div>
      <BotaoBaixar a={a} rotulo={rotulo} />
    </div>
  )
}

/** Pré-visualização: PDF e imagem abrem na tela; DOCX só baixa. */
export function Visualizador({ a }: { a: Arquivo }) {
  const [url, setUrl] = useState<string>()
  const [blob, setBlob] = useState<Blob>()
  useEffect(() => {
    let u: string | undefined
    lerBlob(a.id).then((b) => { if (b) { u = URL.createObjectURL(b); setUrl(u); setBlob(b) } })
    return () => { if (u) URL.revokeObjectURL(u) }
  }, [a.id])
  if (!url) return <div className="grid h-96 place-items-center text-sm text-tinta/50">Carregando arquivo…</div>
  if (a.tipo.startsWith('image/')) return <img src={url} alt={a.nome} className="mx-auto max-h-[75vh] rounded-lg shadow-sm" />
  if (a.tipo === 'application/pdf' && blob) return <Suspense fallback={null}><PaginasPdf blob={blob} /></Suspense>
  return (
    <div className="grid h-72 place-items-center rounded-lg border border-dashed border-linha text-center text-sm text-tinta/60">
      <div className="space-y-3"><IconeArquivo a={a} size={36} /><p>Documento Word: baixe para abrir.</p><BotaoBaixar a={a} /></div>
    </div>
  )
}

export function Topo({ u, children }: { u: Usuario; children?: ReactNode }) {
  const est = useEstado()
  const [aberto, setAberto] = useState(false)
  const minhas = est.notificacoes.filter((n) => n.usuarioId === u.id)
  const naoLidas = minhas.filter((n) => !n.lida).length
  return (
    <header className="sticky top-0 z-20 border-b border-linha bg-papel/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
        <button onClick={() => ir(u.papel === 'aluno' ? '/aluno' : '/corretor')}><Marca /></button>
        <span className="hidden rounded-md bg-tinta/5 px-2 py-0.5 text-xs text-tinta/70 sm:inline">
          {u.papel === 'aluno' ? 'Área do aluno' : 'Painel do corretor'}
        </span>
        <div className="flex-1" />
        {children}
        {u.papel === 'aluno' && (
          <div className="relative">
            <button className="relative grid size-10 place-items-center rounded-lg hover:bg-white" aria-label="Notificações"
              onClick={() => { setAberto(!aberto); if (!aberto) setTimeout(() => marcarLidas(u.id), 1500) }}>
              <Bell size={19} />
              {naoLidas > 0 && <span className="absolute right-1.5 top-1.5 grid size-4 place-items-center rounded-full bg-caneta text-[10px] font-bold text-white">{naoLidas}</span>}
            </button>
            {aberto && (
              <div className="absolute right-0 top-12 w-80 overflow-hidden rounded-xl border border-linha bg-white shadow-lg">
                <p className="border-b border-linha px-4 py-2.5 text-sm font-semibold">Notificações</p>
                {minhas.length === 0 && <p className="px-4 py-6 text-center text-sm text-tinta/50">Nada por aqui ainda.</p>}
                {minhas.map((n) => (
                  <button key={n.id} onClick={() => { setAberto(false); ir(`/aluno/r/${n.redacaoId}`) }}
                    className={`block w-full border-b border-linha px-4 py-3 text-left text-sm last:border-0 hover:bg-papel ${n.lida ? '' : 'bg-caneta-claro'}`}>
                    <p>{n.texto}</p>
                    <p className="mt-1 text-xs text-tinta/50">{relativo(n.quando)}{n.email && ' · também enviado por e-mail'}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        <div className="hidden text-right text-sm leading-tight sm:block">
          <p className="font-medium">{u.nome}</p>
          <p className="text-xs text-tinta/55">{u.email}</p>
        </div>
        <button className="grid size-10 place-items-center rounded-lg hover:bg-white" title="Sair" onClick={() => { sair(); ir('/') }}>
          <LogOut size={18} />
        </button>
      </div>
    </header>
  )
}

export function Rodape() {
  return (
    <footer className="mx-auto max-w-6xl px-4 py-8 text-center text-xs text-tinta/50">
      Demonstração com dados fictícios: arquivos e contas ficam só neste navegador.{' '}
      <button className="underline hover:text-tinta" onClick={() => confirm('Apagar tudo e voltar aos dados de exemplo?') && reiniciarDemo()}>
        Reiniciar demonstração
      </button>
    </footer>
  )
}

export function Aviso({ texto, onFim }: { texto: string; onFim: () => void }) {
  useEffect(() => { const t = setTimeout(onFim, 4500); return () => clearTimeout(t) }, [onFim])
  return (
    <div className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-md rounded-xl bg-tinta px-4 py-3 text-sm text-white shadow-xl sm:inset-x-auto sm:right-6">
      {texto}
    </div>
  )
}
