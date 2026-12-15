// "Backend" da demonstração: estado no localStorage + arquivos no IndexedDB.
// Na versão real cada função vira uma chamada ao Supabase (Auth, Postgres com RLS e Storage).
import { useSyncExternalStore } from 'react'
import type { Arquivo, Devolutiva, Estado, Modalidade, Notificacao, Redacao, Usuario } from './tipos'
import { guardarBlob, limparBlobs } from './arquivos'
import { gerarPdf } from './pdf'

const CHAVE = 'lapidar-estado-v1'
const CHAVE_SESSAO = 'lapidar-sessao'
export const HORA = 3600_000
export const PRAZO_HORAS = 72
export const TIPOS_ACEITOS = ['application/pdf', 'image/jpeg', 'image/png',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword']
export const EXTENSOES = '.pdf,.docx,.doc,.jpg,.jpeg,.png'
export const LIMITE_MB = 10

let estado: Estado = JSON.parse(localStorage.getItem(CHAVE) ?? 'null') ?? { usuarios: [], redacoes: [], notificacoes: [] }
const ouvintes = new Set<() => void>()

function salvar(novo: Estado) {
  estado = novo
  localStorage.setItem(CHAVE, JSON.stringify(estado))
  ouvintes.forEach((f) => f())
}
const assinar = (f: () => void) => { ouvintes.add(f); return () => ouvintes.delete(f) }
export const useEstado = () => useSyncExternalStore(assinar, () => estado)
export const id = () => crypto.randomUUID().slice(0, 8)

// ---------- Autenticação (PBKDF2 + sal por usuário; sessão expira em 12 h) ----------
async function derivar(senha: string, sal: string) {
  const chave = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: new TextEncoder().encode(sal), iterations: 100_000, hash: 'SHA-256' }, chave, 256)
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function criarUsuario(nome: string, email: string, senha: string, papel: Usuario['papel'] = 'aluno') {
  email = email.trim().toLowerCase()
  if (estado.usuarios.some((u) => u.email === email)) throw new Error('Já existe uma conta com esse e-mail.')
  if (senha.length < 8) throw new Error('A senha precisa ter pelo menos 8 caracteres.')
  const sal = id() + id()
  const u: Usuario = { id: id(), nome: nome.trim(), email, papel, sal, hash: await derivar(senha, sal), criadoEm: Date.now() }
  salvar({ ...estado, usuarios: [...estado.usuarios, u] })
  return u
}

export async function entrar(email: string, senha: string) {
  const u = estado.usuarios.find((x) => x.email === email.trim().toLowerCase())
  if (!u || (await derivar(senha, u.sal)) !== u.hash) throw new Error('E-mail ou senha incorretos.')
  localStorage.setItem(CHAVE_SESSAO, JSON.stringify({ id: u.id, expira: Date.now() + 12 * HORA }))
  ouvintes.forEach((f) => f())
  return u
}

export function sair() {
  localStorage.removeItem(CHAVE_SESSAO)
  ouvintes.forEach((f) => f())
}

export function usuarioLogado(): Usuario | undefined {
  const s = JSON.parse(localStorage.getItem(CHAVE_SESSAO) ?? 'null')
  if (!s || s.expira < Date.now()) return undefined
  return estado.usuarios.find((u) => u.id === s.id)
}

export const usuario = (uid?: string) => estado.usuarios.find((u) => u.id === uid)

// ---------- Redações ----------
export async function guardarArquivo(arquivo: File | Blob, nome: string): Promise<Arquivo> {
  const a: Arquivo = { id: id(), nome, tipo: arquivo.type, tamanho: arquivo.size }
  await guardarBlob(a.id, arquivo)
  return a
}

export function validarArquivo(f: File): string | null {
  const ext = f.name.split('.').pop()?.toLowerCase() ?? ''
  if (!TIPOS_ACEITOS.includes(f.type) && !['pdf', 'docx', 'doc', 'jpg', 'jpeg', 'png'].includes(ext))
    return 'Formato não aceito. Envie PDF, DOCX ou imagem (JPG/PNG).'
  if (f.size > LIMITE_MB * 1024 * 1024) return `O arquivo passa de ${LIMITE_MB} MB.`
  return null
}

export async function enviarRedacao(alunoId: string, dados: { titulo: string; tema: string; modalidade: Modalidade }, f: File) {
  const arquivo = await guardarArquivo(f, f.name)
  const agora = Date.now()
  const r: Redacao = {
    id: id(), alunoId, ...dados, arquivo, status: 'pendente', enviadaEm: agora, prazo: agora + PRAZO_HORAS * HORA,
    historico: [{ quando: agora, texto: 'Redação enviada' }],
  }
  salvar({ ...estado, redacoes: [r, ...estado.redacoes] })
  return r
}

function atualizar(rid: string, fn: (r: Redacao) => Redacao, extras: Partial<Estado> = {}) {
  salvar({ ...estado, ...extras, redacoes: estado.redacoes.map((r) => (r.id === rid ? fn(r) : r)) })
}

export function assumir(rid: string, corretorId: string) {
  const nome = usuario(corretorId)?.nome
  atualizar(rid, (r) => ({ ...r, status: 'em_correcao', corretorId,
    historico: [...r.historico, { quando: Date.now(), texto: `Correção iniciada por ${nome}` }] }))
}

export function devolverParaFila(rid: string) {
  atualizar(rid, (r) => ({ ...r, status: 'pendente', corretorId: undefined,
    historico: [...r.historico, { quando: Date.now(), texto: 'Voltou para a fila de correção' }] }))
}

export function salvarRascunho(rid: string, d: Devolutiva) {
  atualizar(rid, (r) => ({ ...r, devolutiva: d }))
}

export async function concluir(rid: string, d: Devolutiva) {
  const r = estado.redacoes.find((x) => x.id === rid)!
  const aluno = usuario(r.alunoId)!
  const corretor = usuario(r.corretorId)
  const agora = Date.now()
  const pdf = await guardarArquivo(pdfDevolutiva(r, d, aluno.nome, corretor?.nome ?? ''), `devolutiva-${slug(r.titulo)}.pdf`)
  const n: Notificacao = {
    id: id(), usuarioId: aluno.id, redacaoId: rid, quando: agora, lida: false, email: aluno.email,
    texto: `Sua redação "${r.titulo}" foi corrigida. Nota: ${formatarNota(r, d.nota)}.`,
  }
  atualizar(rid, (x) => ({ ...x, status: 'corrigida', devolutiva: { ...d, pdfDevolutiva: pdf, corrigidaEm: agora },
    historico: [...x.historico, { quando: agora, texto: 'Correção concluída' }, { quando: agora, texto: `Aluno avisado no painel e por e-mail (${aluno.email})` }] }),
  { notificacoes: [n, ...estado.notificacoes] })
}

export function marcarLidas(uid: string) {
  salvar({ ...estado, notificacoes: estado.notificacoes.map((n) => (n.usuarioId === uid ? { ...n, lida: true } : n)) })
}

export const formatarNota = (r: Pick<Redacao, 'modalidade'>, nota: number) =>
  r.modalidade === 'ENEM' ? `${nota}/1000` : `${nota.toFixed(1).replace('.', ',')}/10`

export const slug = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const COMPETENCIAS = [
  'Domínio da norma culta',
  'Compreensão da proposta',
  'Seleção e organização dos argumentos',
  'Coesão e mecanismos linguísticos',
  'Proposta de intervenção',
]

export function pdfDevolutiva(r: Redacao, d: Devolutiva, aluno: string, corretor: string) {
  const data = new Date().toLocaleDateString('pt-BR')
  return gerarPdf([
    { texto: 'Lapidar · Correção de redações (demonstração)', tamanho: 9, cor: [0.5, 0.5, 0.5] },
    { texto: 'Devolutiva da redação', tamanho: 20, negrito: true, espaco: 4 },
    { texto: `${r.titulo} · ${r.modalidade}`, tamanho: 12 },
    { texto: `Aluno(a): ${aluno}   Corretor(a): ${corretor}   Data: ${data}`, tamanho: 10, espaco: 16 },
    { texto: `Nota final: ${formatarNota(r, d.nota)}`, tamanho: 16, negrito: true, cor: [0.85, 0.28, 0.06], espaco: 10 },
    ...(d.competencias ? d.competencias.map((c, i) => ({ texto: `C${i + 1} · ${COMPETENCIAS[i]}: ${c}/200`, tamanho: 11 })) : []),
    { texto: '', espaco: 8 },
    { texto: 'Comentários do corretor', tamanho: 13, negrito: true },
    { texto: d.comentarios || '(sem comentários)', tamanho: 11 },
  ])
}

export async function reiniciarDemo() {
  localStorage.removeItem(CHAVE)
  localStorage.removeItem(CHAVE_SESSAO)
  await limparBlobs()
  location.hash = ''
  location.reload()
}

export const _interno = { salvar, get: () => estado }
