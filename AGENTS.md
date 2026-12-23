# AGENTS — Path of Survival

## Regra de testes (Bruno, 23/12/2026)
Cada nova mudança realiza testes pra ver se está tudo correto **antes de
publicar/reportar**: build (`cd app && npm run build`) + suíte completa
(`cd app && node --test test/*.test.mjs`) + verificação visual/asset quando couber
(ex.: conferir que todo caminho de sprite/ícone referenciado existe em
`app/public/`, folha de contato de sprites novos, layout em viewport baixa).
Só reporta como pronto com build e testes verdes; gap de verificação
visual no navegador é declarado, nunca escondido.
