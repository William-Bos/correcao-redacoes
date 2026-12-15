<!-- Parte técnica (antigo README). O README.md da raiz é a vitrine para clientes. -->

# Lapidar · Plataforma de correção de redações (demonstração)

Demonstração funcional de uma plataforma web onde **alunos enviam redações** (PDF, Word ou foto) e **corretores devolvem a correção** com nota, comentários e arquivo corrigido. O aluno é avisado quando a correção sai.

> Lapidar é uma empresa fictícia. Pessoas, textos e e-mails são inventados. Nesta demo tudo fica salvo no próprio navegador (localStorage + IndexedDB); o envio de e-mail é simulado.

## O que dá para fazer

**Aluno**
- Criar conta e entrar (senha com PBKDF2 + sal, sessão de 12 h)
- Enviar redação: título, tipo (ENEM, Vestibular, Concurso, Texto livre), tema e arquivo (PDF, DOCX, JPG/PNG até 10 MB, arrastar ou tirar foto no celular)
- Acompanhar o andamento (enviada → em correção → corrigida) e o prazo de 72 h
- Ver a devolutiva: nota (por competência no ENEM, 0–10 nos demais), comentários, arquivo corrigido e PDF da devolutiva gerado automaticamente
- Receber notificação no sininho (e "por e-mail", simulado)

**Corretor / administrador**
- Painel com fila ordenada pelo prazo, contadores (na fila, com você, vencem em 24 h, corrigidas) e busca
- Abrir a redação com pré-visualização (PDF renderizado com pdf.js, imagem) e baixar o original
- Assumir a correção (sai da fila dos outros), salvar rascunho, devolver à fila
- Notas por competência do ENEM com um clique, comentários rápidos, anexar arquivo corrigido
- Concluir e avisar o aluno; histórico de cada redação

## Acesso de exemplo

Na tela de entrada há botões de acesso rápido. Senha de todas as contas: `demo1234`.

| Perfil | E-mail |
|---|---|
| Aluna | marina@exemplo.com |
| Corretor | ricardo@lapidar.com.br |
| Corretora | beatriz@lapidar.com.br |

"Reiniciar demonstração" no rodapé apaga tudo e recria os exemplos.

## Rodar

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/
```

## Publicar na Vercel

Importar o repositório em vercel.com/new. A Vercel detecta Vite sozinha (build `npm run build`, saída `dist`). Não precisa de variáveis de ambiente.

## Prints

| | |
|---|---|
| ![Entrar](prints/01-entrar.png) | ![Painel do corretor](prints/02-painel-corretor.png) |
| ![Corrigindo](prints/03-corrigindo.png) | ![Devolutiva do aluno](prints/07-aluno-devolutiva.png) |

Celular: `prints/08-celular-minhas.png`, `09-celular-enviar.png`, `10-celular-enviada.png`.

## Stack

Vite + React 19 + TypeScript + Tailwind CSS 4, lucide-react, pdfjs-dist. Sem backend nesta demo: `src/dados/loja.ts` faz o papel da API. Como fica a versão real está em [docs/planejamento.md](planejamento.md).
