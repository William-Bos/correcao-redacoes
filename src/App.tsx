import { useEstado, usuarioLogado } from './dados/loja'
import { ir, Rodape, Topo, useRota } from './componentes/ui'
import Entrar from './telas/Entrar'
import Aluno from './telas/Aluno'
import Corretor from './telas/Corretor'

export default function App() {
  const rota = useRota()
  useEstado()
  const u = usuarioLogado()
  if (!u) return <Entrar />
  const area = u.papel === 'aluno' ? '/aluno' : '/corretor'
  if (!rota.startsWith(area)) { queueMicrotask(() => ir(area)); return null }
  return (
    <div className="flex min-h-screen flex-col">
      <Topo u={u} />
      <div className="flex-1">{u.papel === 'aluno' ? <Aluno u={u} rota={rota} /> : <Corretor u={u} rota={rota} />}</div>
      <Rodape />
    </div>
  )
}
