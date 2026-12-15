# Lapidar · plataforma de correção de redações

Plataforma web em que **alunos enviam redações** (PDF, Word ou foto do caderno) e **corretores devolvem a correção** com nota, comentários e arquivo corrigido. O aluno é avisado assim que a correção sai.

**[Ver a demonstração](https://correcao-redacoes.vercel.app)**

![Painel do corretor](docs/prints/02-painel-corretor.png)

## Para o aluno
- Criar conta e enviar a redação: tipo (ENEM, vestibular, concurso, texto livre), tema e arquivo, inclusive tirando foto pelo celular.
- Acompanhar o andamento (enviada, em correção, corrigida) e o prazo de 72 horas.
- Receber a devolutiva: nota (por competência no ENEM), comentários, arquivo corrigido e PDF pronto para guardar.
- Ser avisado no site e por e-mail.

## Para o corretor e a escola
- Fila organizada pelo prazo, com contadores e busca.
- Ver a redação na própria tela e baixar o original.
- Assumir a correção (sai da fila dos outros), salvar rascunho ou devolver à fila.
- Notas do ENEM com um clique, comentários rápidos e envio do arquivo corrigido.
- Histórico de cada redação.

| Corrigindo | Devolutiva do aluno |
|---|---|
| ![Corrigindo](docs/prints/03-corrigindo.png) | ![Devolutiva](docs/prints/07-aluno-devolutiva.png) |

## Experimente
Na tela de entrada há botões de acesso rápido. Senha de todas as contas: `demo1234`.

| Perfil | E-mail |
|---|---|
| Aluna | marina@exemplo.com |
| Corretor | ricardo@lapidar.com.br |
| Corretora | beatriz@lapidar.com.br |

"Reiniciar demonstração", no rodapé, volta tudo ao início.

**Tecnologias:** React, TypeScript e Tailwind CSS; funciona no computador e no celular.

> Demonstração: a Lapidar é uma empresa fictícia, pessoas e textos são inventados e o e-mail é simulado.

<sub>Documentação técnica: [docs/TECNICO.md](docs/TECNICO.md) · planejamento: [docs/planejamento.md](docs/planejamento.md)</sub>
