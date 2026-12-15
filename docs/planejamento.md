# Planejamento e registro de mudanças

## Contexto
Vaga da Workana (15/12/2026, orçamento R$ 2.900–6.000): plataforma web de correção de redações e textos. Aluno se cadastra, envia arquivo (pdf, docx, imagem); avaliador tem painel de pendentes, baixa o arquivo, anexa devolutiva (nota, comentários, arquivo corrigido) e notifica o aluno. Desejável: simples, responsivo, login seguro, arquivos organizados.

## Decisões da demo
- Empresa fictícia "Lapidar". Sempre apresentada como demonstração (título da aba, tela de entrada e rodapé).
- Sem backend para rodar 100% na Vercel sem custo: estado em localStorage (`src/dados/loja.ts`), arquivos em IndexedDB (`src/dados/arquivos.ts`). Cada função da loja equivale a um endpoint da versão real.
- Senha com PBKDF2 (100 mil iterações, SHA-256) e sal por usuário; sessão de 12 h.
- PDF da devolutiva e PDFs de exemplo gerados por um gerador mínimo próprio (`src/dados/pdf.ts`), sem dependência.
- Pré-visualização de PDF com pdf.js em canvas (iframe não funciona no iPhone e no Chrome headless), carregado sob demanda.
- Notas: ENEM por 5 competências (0–200, passos de 40); demais tipos 0–10 com meio ponto.
- Prazo padrão de 72 h; a fila do corretor ordena pelo prazo e destaca o que vence em 24 h.
- Roteamento por hash (`#/aluno`, `#/corretor/r/:id`): funciona na Vercel sem rewrite.

## Versão real (proposta ao cliente)
- Front: o mesmo React + Tailwind, publicado na Vercel.
- Backend: Supabase (Auth com confirmação de e-mail e recuperação de senha, Postgres com RLS: aluno só vê as próprias redações, corretor vê todas; Storage com bucket privado e links assinados temporários, pastas `aluno_id/redacao_id/`).
- E-mail: Resend (ou SMTP do cliente) disparado por função ao concluir a correção.
- Admin: cadastrar corretores, distribuir redações, relatórios simples.
- Opcional depois: pagamento por pacote de correções (Asaas/Mercado Pago), anotações direto no PDF.

## Registro
- 15/12/2026: demo criada (aluno, corretor, notificações, PDF da devolutiva, prints em docs/prints).

- 15/12/2026: README virou vitrine para clientes; a parte técnica (comandos, variáveis, estrutura, deploy) foi para `docs/TECNICO.md`.
