# Lapidar · correção de redações (demonstração)
- Vite + React 19 + TS + Tailwind 4. Sem backend: `src/dados/loja.ts` (estado no localStorage) e `src/dados/arquivos.ts` (IndexedDB). Exemplos em `src/dados/exemplos.ts`.
- Telas: `src/telas/Entrar.tsx`, `Aluno.tsx`, `Corretor.tsx`; componentes em `src/componentes/ui.tsx`. Rotas por hash.
- Português nos textos e no código. Empresa e pessoas fictícias; sempre como demonstração.
- Registrar decisões e mudanças em `docs/planejamento.md`.
- Testar: `npm run build`. Prints: Playwright 1440x900 dsf 2 e iPhone 13, em `docs/prints`.

- README.md é vitrine para contratante: o que resolve, link da demo, prints, funcionalidades, tecnologias em uma linha e aviso de demonstração com empresa fictícia. Nada de variáveis de ambiente, comandos, caminhos de arquivo ou deploy no README: isso vai em `docs/TECNICO.md`.
