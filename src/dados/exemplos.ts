// Dados fictícios criados na primeira visita (pessoas e textos inventados).
import { _interno, criarUsuario, guardarArquivo, HORA, id, pdfDevolutiva, slug } from './loja'
import type { Modalidade, Redacao, Status } from './tipos'
import { gerarPdf } from './pdf'

export const SENHA_DEMO = 'demo1234'

const TEXTOS: Record<string, string> = {
  'Desafios para a valorização de comunidades e povos tradicionais no Brasil':
    'A Constituição de 1988 assegura aos povos tradicionais o direito à terra e à preservação de sua cultura. Na prática, porém, quilombolas, ribeirinhos e povos indígenas ainda enfrentam a invisibilidade e a pressão econômica sobre seus territórios, o que mostra que a lei, sozinha, não garante a valorização desses grupos.\nEm primeiro lugar, a falta de informação nas escolas contribui para estereótipos. Quando o currículo trata essas comunidades apenas como parte do passado, o estudante deixa de reconhecê-las como sujeitos do presente, com saberes que interessam a todo o país.\nAlém disso, a demarcação lenta de terras deixa essas populações expostas a conflitos. Sem segurança jurídica, a pesca, o extrativismo e a agricultura familiar perdem espaço para atividades predatórias.\nPortanto, cabe ao Ministério da Educação incluir conteúdos produzidos com as próprias comunidades nos livros didáticos, e ao governo federal acelerar as demarcações, com fiscalização permanente, para que a valorização saia do papel.',
  'O estigma associado às doenças mentais na sociedade brasileira':
    'Segundo a Organização Mundial da Saúde, o Brasil está entre os países com maior número de pessoas ansiosas. Mesmo assim, falar sobre saúde mental ainda é tabu, e muitos adiam a busca por ajuda por medo de serem vistos como fracos.\nEsse estigma tem raízes históricas: por décadas, pessoas com transtornos foram isoladas em manicômios, longe do convívio social. A ideia de que o sofrimento psíquico deve ser escondido sobreviveu ao fim dessas instituições.\nAs redes sociais, por outro lado, ampliaram o debate, mas também espalham autodiagnósticos sem base. Assim, o tema ganha visibilidade sem que o acesso ao tratamento acompanhe.\nLogo, é necessário que o Ministério da Saúde amplie os Centros de Atenção Psicossocial e promova campanhas nas escolas, para que pedir ajuda seja visto como cuidado, e não como fraqueza.',
  'Caminhos para combater a insegurança alimentar no Brasil':
    'O Brasil é um dos maiores produtores de alimentos do mundo e, ao mesmo tempo, milhões de famílias não sabem se terão a próxima refeição. Esse paradoxo revela que a fome não é falta de comida, mas de acesso.\nA concentração de renda é o primeiro fator. Quando o preço dos alimentos sobe mais que os salários, as famílias mais pobres cortam refeições ou trocam comida fresca por produtos ultraprocessados.\nO desperdício também pesa: toneladas de alimentos se perdem entre a colheita e o mercado, enquanto bancos de alimentos operam abaixo da capacidade.\nDessa forma, o poder público deve fortalecer programas de compra da agricultura familiar e incentivar a doação de excedentes, com isenção fiscal para os supermercados que aderirem.',
  'Os impactos da inteligência artificial no mercado de trabalho':
    'A inteligência artificial já escreve textos, cria imagens e analisa dados em segundos. Para muitos trabalhadores, essa velocidade traz a pergunta: o meu emprego vai continuar existindo?\nA história mostra que novas tecnologias eliminam tarefas, mas também criam funções. O problema é a transição: quem perde o emprego nem sempre tem formação para ocupar as vagas novas.\nPor isso, a qualificação contínua deixa de ser diferencial e passa a ser necessidade. Empresas e governo precisam dividir essa responsabilidade.\nConclui-se que a IA pode ampliar a produtividade sem aprofundar desigualdades, desde que cursos técnicos gratuitos e programas de requalificação acompanhem a sua adoção.',
  'Carta ao prefeito sobre a iluminação do bairro':
    'Senhor Prefeito,\nvenho, como moradora do bairro Jardim das Acácias, solicitar a revisão da iluminação pública da Rua das Palmeiras. Há três meses, metade dos postes está apagada, o que tem aumentado a sensação de insegurança de quem volta da escola e do trabalho à noite.\nJá foram abertos dois protocolos na ouvidoria, sem retorno. Peço que a troca das lâmpadas seja incluída no cronograma de manutenção deste mês.\nAtenciosamente,\numa moradora.',
}

async function pdfRedacao(titulo: string, aluno: string) {
  return gerarPdf([
    { texto: aluno, tamanho: 9, cor: [0.45, 0.45, 0.45] },
    { texto: titulo, tamanho: 15, negrito: true, espaco: 12 },
    { texto: TEXTOS[titulo], tamanho: 12 },
  ])
}

/** Folha pautada "manuscrita" gerada no canvas, para mostrar envio de foto. */
async function fotoRedacao(titulo: string): Promise<Blob> {
  const c = document.createElement('canvas')
  c.width = 900; c.height = 1200
  const g = c.getContext('2d')!
  g.fillStyle = '#fdfcf7'; g.fillRect(0, 0, 900, 1200)
  g.strokeStyle = '#c9d6ea'; g.lineWidth = 1
  for (let y = 120; y < 1180; y += 38) { g.beginPath(); g.moveTo(40, y); g.lineTo(860, y); g.stroke() }
  g.strokeStyle = '#e8a0a0'; g.beginPath(); g.moveTo(90, 0); g.lineTo(90, 1200); g.stroke()
  g.fillStyle = '#23304d'
  g.font = 'italic 600 30px "Segoe Script", "Comic Sans MS", cursive'
  g.fillText(titulo.slice(0, 44), 100, 100)
  g.font = 'italic 25px "Segoe Script", "Comic Sans MS", cursive'
  let y = 150
  for (const par of TEXTOS[titulo].split('\n')) {
    let linha = '   '
    for (const p of par.split(' ')) {
      if (g.measureText(linha + p).width > 740) { g.fillText(linha, 100, y); y += 38; linha = '' }
      linha += p + ' '
    }
    g.fillText(linha, 100, y); y += 38
  }
  return new Promise((ok) => c.toBlob((b) => ok(b!), 'image/jpeg', 0.85))
}

export async function criarExemplos() {
  if (_interno.get().usuarios.length) return
  const ricardo = await criarUsuario('Prof. Ricardo Alves', 'ricardo@lapidar.com.br', SENHA_DEMO, 'corretor')
  const bia = await criarUsuario('Profa. Beatriz Nunes', 'beatriz@lapidar.com.br', SENHA_DEMO, 'corretor')
  const marina = await criarUsuario('Marina Lopes', 'marina@exemplo.com', SENHA_DEMO)
  const pedro = await criarUsuario('Pedro Henrique Sousa', 'pedro@exemplo.com', SENHA_DEMO)
  const julia = await criarUsuario('Júlia Castro', 'julia@exemplo.com', SENHA_DEMO)
  const caio = await criarUsuario('Caio Mendes', 'caio@exemplo.com', SENHA_DEMO)
  const larissa = await criarUsuario('Larissa Prado', 'larissa@exemplo.com', SENHA_DEMO)

  const agora = Date.now()
  const lista: { aluno: typeof marina; titulo: string; mod: Modalidade; horasAtras: number; status: Status; foto?: boolean; corretor?: string; nota?: number; comp?: number[]; coment?: string }[] = [
    { aluno: marina, titulo: 'Desafios para a valorização de comunidades e povos tradicionais no Brasil', mod: 'ENEM', horasAtras: 120, status: 'corrigida', corretor: ricardo.id, comp: [160, 200, 160, 180, 180],
      coment: 'Marina, ótimo texto! A tese está clara logo na introdução e o repertório da Constituição foi bem usado.\n\nPontos de atenção:\n• 2º parágrafo: "estereótipos" pede um exemplo concreto para ganhar força.\n• Cuidado com a vírgula antes de "o que mostra" (1º parágrafo).\n• Na proposta de intervenção, faltou detalhar o MEIO (como o MEC vai produzir esse conteúdo).\n\nContinue assim: você está muito perto dos 1000.' },
    { aluno: marina, titulo: 'O estigma associado às doenças mentais na sociedade brasileira', mod: 'ENEM', horasAtras: 30, status: 'em_correcao', corretor: ricardo.id },
    { aluno: pedro, titulo: 'Caminhos para combater a insegurança alimentar no Brasil', mod: 'ENEM', horasAtras: 62, status: 'pendente' },
    { aluno: julia, titulo: 'Os impactos da inteligência artificial no mercado de trabalho', mod: 'Vestibular', horasAtras: 50, status: 'pendente', foto: true },
    { aluno: caio, titulo: 'Carta ao prefeito sobre a iluminação do bairro', mod: 'Texto livre', horasAtras: 20, status: 'pendente' },
    { aluno: larissa, titulo: 'O estigma associado às doenças mentais na sociedade brasileira', mod: 'ENEM', horasAtras: 6, status: 'pendente' },
    { aluno: pedro, titulo: 'Os impactos da inteligência artificial no mercado de trabalho', mod: 'Concurso', horasAtras: 96, status: 'corrigida', corretor: bia.id, nota: 7.5,
      coment: 'Boa estrutura e linguagem adequada ao concurso. Faltou um dado ou exemplo no desenvolvimento e a conclusão repete a introdução. Revise a concordância em "as vagas novas".' },
    { aluno: julia, titulo: 'Caminhos para combater a insegurança alimentar no Brasil', mod: 'ENEM', horasAtras: 140, status: 'corrigida', corretor: bia.id, comp: [140, 160, 120, 140, 160],
      coment: 'Júlia, o tema foi compreendido, mas o 3º parágrafo fica só na constatação: explique por que o desperdício agrava a fome. Atenção à pontuação nos períodos longos.' },
  ]

  const redacoes: Redacao[] = []
  for (const e of lista) {
    const enviadaEm = agora - e.horasAtras * HORA
    const nome = `${slug(e.titulo).slice(0, 40)}.${e.foto ? 'jpg' : 'pdf'}`
    const blob = e.foto ? await fotoRedacao(e.titulo) : await pdfRedacao(e.titulo, e.aluno.nome)
    const arquivo = await guardarArquivo(blob, nome)
    const corretor = [ricardo, bia].find((c) => c.id === e.corretor)
    const r: Redacao = {
      id: id(), alunoId: e.aluno.id, titulo: e.titulo, tema: e.titulo, modalidade: e.mod, arquivo, status: e.status,
      enviadaEm, prazo: enviadaEm + 72 * HORA, corretorId: e.corretor,
      historico: [{ quando: enviadaEm, texto: 'Redação enviada' }],
    }
    if (corretor) r.historico.push({ quando: enviadaEm + 4 * HORA, texto: `Correção iniciada por ${corretor.nome}` })
    if (e.status === 'corrigida') {
      const nota = e.comp ? e.comp.reduce((a, b) => a + b, 0) : e.nota!
      const d = { nota, competencias: e.comp, comentarios: e.coment! }
      const corrigidaEm = enviadaEm + 30 * HORA
      const pdf = await guardarArquivo(pdfDevolutiva(r, d, e.aluno.nome, corretor!.nome), `devolutiva-${slug(e.titulo).slice(0, 30)}.pdf`)
      r.devolutiva = { ...d, pdfDevolutiva: pdf, corrigidaEm }
      r.historico.push({ quando: corrigidaEm, texto: 'Correção concluída' }, { quando: corrigidaEm, texto: `Aluno avisado no painel e por e-mail (${e.aluno.email})` })
    }
    redacoes.push(r)
  }
  const st = _interno.get()
  const corrigidaMarina = redacoes[0]
  _interno.salvar({
    ...st,
    redacoes,
    notificacoes: [{ id: id(), usuarioId: marina.id, redacaoId: corrigidaMarina.id, quando: corrigidaMarina.devolutiva!.corrigidaEm!, lida: true,
      email: marina.email, texto: `Sua redação "${corrigidaMarina.titulo}" foi corrigida. Nota: 880/1000.` }],
  })
}
