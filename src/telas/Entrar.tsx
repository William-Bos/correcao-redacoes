import { useState, type FormEvent } from 'react'
import { BellRing, FileUp, GraduationCap, MessageSquareText, ShieldCheck, UserCheck } from 'lucide-react'
import { criarUsuario, entrar } from '../dados/loja'
import { SENHA_DEMO } from '../dados/exemplos'
import { ir, Marca } from '../componentes/ui'

export default function Entrar() {
  const [modo, setModo] = useState<'entrar' | 'criar'>('entrar')
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function acessar(e: string, s: string) {
    setErro(''); setCarregando(true)
    try {
      const u = await entrar(e, s)
      ir(u.papel === 'aluno' ? '/aluno' : '/corretor')
    } catch (x) { setErro((x as Error).message) } finally { setCarregando(false) }
  }

  async function enviar(ev: FormEvent) {
    ev.preventDefault()
    if (modo === 'entrar') return acessar(email, senha)
    setErro(''); setCarregando(true)
    try { await criarUsuario(nome, email, senha); await acessar(email, senha) }
    catch (x) { setErro((x as Error).message); setCarregando(false) }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-tinta p-12 text-white lg:flex lg:flex-col">
        <Marca claro />
        <div className="my-auto max-w-lg">
          <p className="mb-4 text-sm uppercase tracking-[0.2em] text-white/60">Correção de redações e textos</p>
          <h1 className="font-serif text-5xl leading-[1.1]">
            Envie o texto.<br />Receba a correção <span className="text-[#ff9a62] underline decoration-wavy decoration-2 underline-offset-8">comentada</span>.
          </h1>
          <ul className="mt-10 space-y-5 text-white/85">
            {[
              [FileUp, 'Envie em PDF, Word ou foto da folha', 'Do computador ou direto do celular.'],
              [MessageSquareText, 'Nota, comentários e arquivo corrigido', 'Por competência no ENEM, de 0 a 10 nos demais.'],
              [BellRing, 'Aviso quando a correção sair', 'No painel e por e-mail.'],
            ].map(([Icone, t, d]) => {
              const I = Icone as typeof FileUp
              return (
                <li key={t as string} className="flex gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-white/10"><I size={19} /></span>
                  <span><b className="block font-medium text-white">{t as string}</b><span className="text-sm text-white/60">{d as string}</span></span>
                </li>
              )
            })}
          </ul>
        </div>
        <p className="text-xs text-white/40">Lapidar é uma empresa fictícia criada para esta demonstração.</p>
        <svg className="pointer-events-none absolute -right-24 bottom-10 w-[420px] opacity-[0.07]" viewBox="0 0 200 200"><path d="M10 150 C 60 120, 90 170, 140 130 S 190 90, 195 60" stroke="white" strokeWidth="6" fill="none" /></svg>
      </section>

      <section className="flex flex-col justify-center px-5 py-10 sm:px-12">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 lg:hidden"><Marca /></div>
          <h2 className="font-serif text-3xl">{modo === 'entrar' ? 'Entrar' : 'Criar conta de aluno'}</h2>
          <p className="mt-1 text-sm text-tinta/60">
            {modo === 'entrar' ? 'Alunos e corretores usam o mesmo acesso.' : 'Leva menos de um minuto.'}
          </p>
          <form onSubmit={enviar} className="mt-6 space-y-4">
            {modo === 'criar' && (
              <div><label className="rotulo" htmlFor="nome">Nome completo</label>
                <input id="nome" className="campo" required minLength={3} value={nome} onChange={(e) => setNome(e.target.value)} /></div>
            )}
            <div><label className="rotulo" htmlFor="email">E-mail</label>
              <input id="email" type="email" className="campo" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            <div><label className="rotulo" htmlFor="senha">Senha</label>
              <input id="senha" type="password" className="campo" required minLength={modo === 'criar' ? 8 : 1}
                autoComplete={modo === 'criar' ? 'new-password' : 'current-password'} value={senha} onChange={(e) => setSenha(e.target.value)} />
              {modo === 'criar' && <p className="mt-1 text-xs text-tinta/50">Mínimo de 8 caracteres.</p>}</div>
            {erro && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
            <button className="btn-primario w-full" disabled={carregando}>{carregando ? 'Aguarde…' : modo === 'entrar' ? 'Entrar' : 'Criar conta'}</button>
          </form>
          <p className="mt-4 text-center text-sm text-tinta/60">
            {modo === 'entrar' ? 'Ainda não tem conta? ' : 'Já tem conta? '}
            <button className="font-medium text-caneta hover:underline" onClick={() => { setModo(modo === 'entrar' ? 'criar' : 'entrar'); setErro('') }}>
              {modo === 'entrar' ? 'Cadastre-se' : 'Entrar'}
            </button>
          </p>

          <div className="mt-10 rounded-xl border border-dashed border-linha p-4">
            <p className="mb-3 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-tinta/50">
              <ShieldCheck size={14} /> Acesso rápido da demonstração
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button className="btn-leve" disabled={carregando} onClick={() => acessar('marina@exemplo.com', SENHA_DEMO)}><GraduationCap size={16} /> Aluna</button>
              <button className="btn-leve" disabled={carregando} onClick={() => acessar('ricardo@lapidar.com.br', SENHA_DEMO)}><UserCheck size={16} /> Corretor</button>
            </div>
            <p className="mt-2 text-xs text-tinta/50">Senha de todas as contas de exemplo: {SENHA_DEMO}</p>
          </div>
        </div>
      </section>
    </div>
  )
}
