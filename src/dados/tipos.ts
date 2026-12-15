export type Papel = 'aluno' | 'corretor'
export type Status = 'pendente' | 'em_correcao' | 'corrigida'
export type Modalidade = 'ENEM' | 'Vestibular' | 'Concurso' | 'Texto livre'

export interface Usuario {
  id: string
  nome: string
  email: string
  papel: Papel
  sal: string
  hash: string
  criadoEm: number
}

/** Metadados do arquivo; o conteúdo (Blob) fica no IndexedDB com a mesma id. */
export interface Arquivo {
  id: string
  nome: string
  tipo: string
  tamanho: number
}

export interface Devolutiva {
  nota: number
  competencias?: number[]
  comentarios: string
  arquivo?: Arquivo
  pdfDevolutiva?: Arquivo
  corrigidaEm?: number
}

export interface Evento {
  quando: number
  texto: string
}

export interface Redacao {
  id: string
  alunoId: string
  titulo: string
  tema: string
  modalidade: Modalidade
  arquivo: Arquivo
  status: Status
  enviadaEm: number
  prazo: number
  corretorId?: string
  devolutiva?: Devolutiva
  historico: Evento[]
}

export interface Notificacao {
  id: string
  usuarioId: string
  redacaoId: string
  texto: string
  quando: number
  lida: boolean
  email?: string
}

export interface Estado {
  usuarios: Usuario[]
  redacoes: Redacao[]
  notificacoes: Notificacao[]
}
