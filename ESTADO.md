# ESTADO — Path of Survival
Atualizado: 2026-12-20 (v0.4 entregue, aguardando playtest)

## O que é
Jogo do Bruno: Path of Exile + Vampire Survivors no navegador (HTML5 Canvas + JS puro,
um único `index.html` gerado de `src/` + `data/`). Equipamento/baú permanentes,
gemas ganhas na run, árvore de passivas e atributos estilo PoE.

## Migração React + Tailwind (branch `react-tailwind`, produção segue vanilla)
- Fase 1 feita (`b9f9dce`): app Vite+React+Tailwind em `app/`, tokens de cor/fonte/
  sombra padronizados e componentes reutilizáveis (Plaque/PoeButton/Toggle/
  ClassIcon/SocketGrid/Orb); telas Login, Criação, Seleção, Menu e Opções.
- Fase 2, fatia Ascendência: tela `app/src/screens/Ascendancy.jsx` igual ao
  vanilla (travada antes do nível 33 com prévia dos caminhos, escolha/troca
  grátis a partir do 33, 2 pts em 33/55/68/75, persiste via `persist()`);
  botão no Menu com ascendência/pontos ou nível de desbloqueio.
- Restante da fase 2: hideout/baú, gemas/loadout, árvore, run/HUD. Só depois
  merge na main — até lá a produção (Vercel) continua servindo o vanilla.

## Regra das gemas (Bruno, 20/12/2026)
- No fim da run, o jogador leva **1 gema ativa** pra próxima run.
- Começa com no máximo **3 ativas**, já soquetadas no equipamento; as **ligações**
  da peça definem quantos suportes cada ativa pode receber durante a run.
- Suportes são da run (drop/level up) e soquetam nas ligações livres compatíveis.

## XP, nível e risco (Bruno, 20/12/2026 — v0.2.1)
- Nível máximo 100, curva de XP íngreme estilo PoE; ponto de passiva por nível.
- O **score da run é o XP** que o personagem ganha (abates, sobrevivência, chefes;
  multiplicador por tier e profundidade), visível no HUD.
- **Após cada chefe**: escolher encerrar (banca 100% do score) ou continuar pra
  profundidade seguinte (monstros mais fortes, score +40%, outro chefe em ~2 min).
- **Morte**: banca só 50% do score + punição de 10% do XP do nível atual
  (sem descer de nível, como no PoE). Portal no meio da run banca 75%.
  A decisão parar/arriscar é o coração do farm, principalmente perto do 100.

## Gemas: quality, bolsa e arrastar (Bruno, 20/12/2026 — v0.2.2)
- Todo personagem começa com **2 itens** (arma e armadura), cada um com 2 ligações
  = 1 ativa + **1 suporte**.
- **Quality de gema até 20%** (limite do PoE), valendo +1,5% de dano/efeito por %.
  Na run caem melhorias de quality por raridade: comum +1–3%, mágica +4–7%,
  rara +8–12%, épica +13–17%, lendária +18–20% (chefe garante rara ou melhor;
  elite 40%; aplica na ativa de menor quality). Gemcutter's Prism = +1% no baú.
- Só pode levar **1 gema ativa que pegou na run** (drop/level up); ela vai pra
  **bolsa de gemas** e o jogador **arrasta pro soquete do item** no inventário
  (ou clica na gema e no soquete), como no jogo original. Máx. 3 soquetadas.

## Ascendência nos níveis do PoE (Bruno, 20/12/2026 — v0.2.3)
- Criação escolhe só a classe; ascendências aparecem como prévia travada.
- Pontos liberam como nos labirintos do PoE: **2 pts nos níveis 33, 55, 68 e 75**
  (8 total). A especialização só é escolhida no nível 33, na tela de Ascendência;
  bônus do tema escala com os pontos (2 pts = 1 camada). Troca grátis por enquanto.

## Inventário igual ao PoE + fonte Path of Building (Bruno, 20/12/2026 — v0.2.4)
- Inventário redesenhado no layout da imagem do PoE: arma e mão secundária altos
  nas laterais (com I/II de troca), elmo e armadura no centro, amuleto e anéis
  ao lado, luvas/cinto/botas embaixo e a fileira de 5 frascos; slots azul-escuros
  com borda dourada, cor por raridade, soquetes sobre o item e soltar gema
  arrastada direto na peça.
- **Path of Building como fonte de dados** (sugestão do Bruno, confirmado): o repo
  PathOfBuildingCommunity/PathOfBuilding guarda em `src/Data` bases, únicos, mods,
  gemas, minions etc. e em `src/TreeData/<versão>/tree.lua` a árvore de cada patch
  (posições, conexões, ascendências). É a melhor fonte pra árvore exata e stats
  reais das gemas na sincronização por patch, junto do export oficial da GGG.
  Cuidado: estrutura/dados sim, arte/ícones da GGG não copiar se um dia publicar.

## REGRA VISUAL (Bruno, 20/12/2026)
Todo efeito/tela visual deve ser **avaliado em todas as telas antes de finalizar**:
logo sem corte, arco contornando o personagem, textos enquadrados. Print do Bruno
é o juiz final; testes de código não provam visual.

## Animações + soquetes fiéis (Bruno, 20/12/2026 — v0.4)
- Bruno pediu estudo dos primeiros ~20 min do PoE: login, escolha de personagem,
  inventário e sistema de encaixe/links/cores. Implementado: animações de entrada
  (logo caindo com blur, painel subindo, flicker de tocha, banner/lore entrando,
  destaque pulsante no exilado selecionado).
- Soquetes como no PoE: cor por atributo (vermelho Força, verde Destreza, azul
  Inteligência, branco qualquer); gema só encaixa na cor dela dentro do grupo
  ligado; suporte na run só em soquete ligado da cor dele; cores pesadas pelos
  requisitos da base (fórmula Vorici atributo+20); Chromatic/Fusing ponderados;
  item mostra requisitos e cores. Starter: arma com soquete da cor da gema + branco.

## Visual PoE + login (Bruno, 20/12/2026 — v0.3)
- Declaração de amor de fã: tela de **login** réplica próxima da do PoE (catedral,
  estátua, painel Email/Senha/Gateway, botões Log In/Create/Credits/Exit, bandeiras),
  logo própria **PATH OF SURVIVOR** (asas, medalhões, gema vermelha) e tela de
  **criação** com os 7 exilados em fila diante da estátua, lore à direita e destaque
  no selecionado. Arte original gerada (assets/*.webp), sem assets da GGG.
- Login básico local (email/senha, conta por navegador, save por conta, migração do
  save antigo) + convidado. **Google**: código pronto (Google Identity Services),
  falta o Client ID gratuito do Google Cloud do Bruno em `GOOGLE_CLIENT_ID`.
- Seleção de personagem estilo PoE entre login e menu.

## Árvore exata + repo/Vercel (Bruno, 20/12/2026 — v0.2.5)
- **Árvore de passivas exata do patch 3.30 integrada**: convertida do Path of
  Building (`src/TreeData/3_30/tree.lua`, 2.156 nós alcançáveis, 478 notables,
  48 keystones, 57 jewel sockets, posições/conexões reais, stats reais em inglês).
  Conversor em `tools/convert-pob-tree.py`; a cada patch, baixar o novo tree.lua
  e regenerar `src/tree-data.js`. Nós de ascendência ficam na tela de Ascendência.
- **Versionamento**: repo `github.com/Chromick/Path-of-Survival` (Bruno criou);
  v0.2.5 publicada: push feito e Vercel ligada ao repo.
  **Jogo no ar: https://path-of-survival.vercel.app** (deploy a cada push na main).

## Dados sincronizados com o PoE de verdade
- Patch atual dos dados: **3.30.0 Covens of Umbra** (hotfix 3.30.0f), extraído da
  PoE Wiki em 20/12/2026 para `data/`: 542 ativas (incl. transfiguradas/Vaal),
  259 suportes (incl. Awakened/Exceptional), 453 currencies, 15 stash tabs,
  7 classes/21 ascendências, 49 keystones, 515 notables.
- **Regra de atualização (Bruno): sempre manter baseado no jogo de verdade.**
  Saiu patch novo no PoE 1 → re-extrair gemas/currencies/árvore da wiki e regenerar
  `src/data.js`; a árvore completa tem fonte oficial da GGG
  (github.com/grindinggear/skilltree-export, release por patch) para layout exato.
- Ressalvas: tags de variantes herdadas da base; 11 notables não capturados;
  posição dos nós na árvore é estrutural (regiões/clusters), não o layout exato
  do export oficial ainda.

## v0.2 (20/12/2026)
- Criação de personagem: 7 classes, atributos iniciais, 21 ascendências, gema
  inicial por classe; vários personagens, baú compartilhado; save v0.1 migra.
- Inventário estilo PoE (boneco com 10 slots + grade 12x5) e baú com as 15 tabs
  especiais liberadas grátis (Currency, Essence, Map, Fragment, Unique, Gem,
  Flask, Delve, Blight, Ultimatum, Delirium, Divination, Premium, Quad, Merchant's).
- Currencies dropam na run e craftam: orbes básicos completos (Transmutation →
  Mirror), essências, fósseis, catalisadores, óleos, Vaal, Jeweller's/Fusing/
  Chromatic mexendo em soquetes/ligações/cores; itens raros/únicos vêm não
  identificados (Scroll of Wisdom).
- Catálogo completo de gemas na Gem tab com busca; ativas funcionam por família
  de comportamento (projétil, nova, melee, minion, totem, trap, aura, curse,
  warcry, beam, meteor, movement) e suportes modificam por regra/tag.
- Árvore de passivas navegável (pan/zoom): inícios de classe, 515 notables,
  49 keystones, ~1.600 nós com caminho de alocação; respec grátis.
- HUD com orbes de vida/mana, frascos 1–5, reserva de mana de auras, tiers e
  mapas dropando de chefes. Fim de run: escolha da gema ativa pra levar.
- Testado por simulação automática (criação, telas, árvore, craft, run completa,
  fim de run e carry) sem erros. Playtest do Bruno pendente.

## Como gerar o index.html
`cat src/head.html src/data.js src/main1.js src/main2.js src/main3.js > index.html`
e fechar com `</script></body></html>`. Cópia jogável nos Downloads do PC do Bruno
como `Path of Survival.html` (save fica no navegador onde ele jogar).

## Regras
- Uma etapa por vez; playtest do Bruno fecha cada uma. Obsidian sempre atualizado.
- Sem publicar/commit/push sem aprovação. Alvo: notebook dele e celular, no navegador.

- 2027-01-02: onda assets história integrada (inimigos/chefes/NPCs/props/banners/ícones/T-pose), 333 testes.
