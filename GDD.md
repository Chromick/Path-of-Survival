# Path of Survival — GDD v0.3
Data: 2026-12-20 · Autor da ideia e do nome: Bruno · Status: v0.2 jogável no navegador (index.html), dados do patch 3.30 do PoE 1

## Conceito em uma frase
Vampire Survivors na run (andar, desviar, horda, skills automáticas) + Path of Exile fora dela
(equipamento permanente com afixos, pedras de habilidade e suporte, árvore de passivas e atributos).
Você só vai mais longe quando seu equipamento melhora.

## Os 3 pilares (decisão do Bruno, 20/12/2026)
1. **Equipamento contínuo**: o loot fica com o personagem para todas as runs. É o progresso principal.
2. **Pedras de habilidade + suportes**: ganhas durante a run (level up e drops de elite/chefe).
   Combinar pedra + suportes é a build da run.
3. **Level up com árvore de passivas e atributos** estilo PoE: Força / Destreza / Inteligência
   importam para equipar itens, usar pedras e escalar dano/defesa.

## Como os pilares se amarram (aprovado pelo Bruno)
O equipamento tem **soquetes ligados** (como PoE 1). Cada grupo de soquetes ligados guarda
1 pedra de habilidade + N suportes. Equipamento inicial: 2 ligações (1 suporte).
Equipamento bom de fim de jogo: 5–6 ligações (4–5 suportes na mesma skill).
=> Melhorar o equipamento não é só "+dano": é destravar combos maiores na próxima run.
É isso que faz o jogador querer farmar equipamento para ir mais longe.

## A run (15–20 min)
- Só movimento (WASD / controle) + 1 dash com cooldown. Skills disparam sozinhas.
- Horda crescente, elites com afixos próprios, chefe a cada 5 min, chefe final aos ~18 min.
- Gemas de XP -> level up na run = escolha 1 de 3: pedra nova, suporte novo ou subir nível de uma pedra.
- Loot de equipamento cai de elites/chefes (e raramente da horda), com feixe de luz por raridade
  e filtro de loot simples (esconder normal/mágico quando o jogador quiser).
- Morreu? **Mantém o equipamento que pegou** (aprovado: sem punição que desanime; a punição é
  não desbloquear o próximo tier).
- Antes da run, escolhe o **tier** (1, 2, 3...): tier maior = monstros mais fortes,
  item level maior, mais quantidade/raridade, e modificadores de mapa estilo PoE
  (ex.: monstros +20% velocidade, monstros ganham projéteis extras).
  Tier novo só desbloqueia vencendo o chefe final do anterior.

## Fora da run (persistente)
- **Equipamento**: 10 slots (arma, escudo/secundária, elmo, armadura, luvas, botas, cinto,
  amuleto, 2 anéis). Raridades: normal, mágico (2 afixos), raro (até 6 afixos), único (efeito fixo).
  Afixos prefixo/sufixo com tiers conforme o item level. Requisitos de atributo para equipar.
- **Personagem**: nível persistente (XP da run vira XP do personagem). Cada nível = 1 ponto
  na árvore de passivas. Respec barato (não punir experimentar).
- **Árvore de passivas**: versão final ~120–180 nós; MVP ~40 nós. Três regiões
  (Força / Destreza / Inteligência) ligadas por um centro, nós pequenos, notáveis e 2–3 keystones
  que mudam a regra (ex.: "seus minions ganham seu dano de arma", "você não pode esquivar,
  mas ganha armadura dobrada").
- **Atributos**: Força = vida + dano físico + vida dos minions. Destreza = velocidade de
  movimento/ataque + evasão. Inteligência = escudo de energia + dano elemental + dano dos minions.
- **Coleção de pedras**: pedra achada na run é da run, mas fica **desbloqueada no pool**
  para aparecer nas próximas. Progresso de coleção sem quebrar o roguelite.
- Depois do MVP: moedas de crafting estilo orbes (rerrolar afixo, adicionar soquete, ligar soquetes),
  baú, classes iniciais (ponto de partida diferente na árvore), ligas/temporadas não.

## Pedras (MVP: 3 habilidades, 6 suportes)
Habilidades: Projétil Arcano (projétil), Nova (área ao redor), Invocar Esqueletos (minion — build do Bruno).
Suportes: Projéteis Múltiplos, Perfuração, Encadeamento (chain), Área Aumentada,
Conjuração Rápida, Dano de Minion. Cada pedra tem tags (projétil/área/minion/fogo...) e
suporte só encaixa se a tag combinar — igual PoE, e a UI explica o porquê quando não encaixa.

## Técnica
- **Navegador** (decisão do Bruno, 20/12/2026): HTML5 Canvas + JavaScript puro, um único
  `index.html`, sem build e sem instalar nada — abre em qualquer navegador, PC ou celular
  (joystick de toque). Depois pode ir para GitHub/Vercel com link público.
- Top-down sombrio. Alvo: rodar liso no notebook do Bruno (i5-1135G7, Iris Xe, 8 GB)
  com centenas de inimigos: sprites simples, teto de inimigos, nada de 3D.
- Gameplay primeiro com formas simples (greybox); arte depois que o loop estiver divertido.
  Lição do Amandaconda: teste verde não é jogo bonito nem divertido — veredito é playtest do Bruno.
- Save no navegador (localStorage: equipamento, árvore, personagem). Sem online, sem conta, sem servidor no protótipo; conta/sincronização só se um dia fizer sentido.
- Nomes e visual próprios: inspirado nos gêneros, sem copiar nomes/arte de PoE ou Vampire Survivors.

## Etapas (uma por vez, playtest do Bruno fecha cada uma)
1. **Protótipo jogável no navegador — FEITO em 20/12/2026** (`index.html`): movimento + dash,
   horda crescente, Projétil Arcano automático, Nova e Esqueletos desbloqueáveis, suportes
   (múltiplos, perfuração, encadeamento, conjuração rápida, área, dano de minion) limitados
   pelos soquetes do equipamento, gemas de XP, level up 1-de-3, elites/chefe dropando
   equipamento permanente com afixos/raridade/ligações, árvore de passivas de 9 nós
   (For/Des/Int) com pontos por nível do personagem, save em localStorage.
   Aguardando playtest e veredito do Bruno.
2. **Pedras e suportes**: sistema orientado a dados, 3 habilidades, 6 suportes, soquetes ligados (UI simples).
3. **Loot e equipamento persistente**: geração de afixos, inventário, equipar, comparar, save.
4. **Árvore de passivas + atributos**: tela da árvore (~40 nós), nível persistente, requisitos.
5. **Tiers, elites, chefes e balanceamento**: a escada de dificuldade que pede equipamento melhor.
Sem commit/push/publicar sem aprovação do Bruno por etapa.

## Decisões (Bruno, 20/12/2026)
- [x] Nome: **Path of Survival**
- [x] Todas as sugestões da Muse mantidas: soquetes ligados, morrer mantém o loot,
      árvore permanente com respec grátis, runs com tiers, tema sombrio
- [x] Plataforma: **navegador**
- [x] v0.2 (20/12/2026): todas as gemas/suportes/currencies da wiki, inventário e baú
      com as 15 tabs especiais grátis, craft com currencies, criação de personagem
      (7 classes/21 ascendências), árvore com notables/keystones do patch 3.30
- [x] Regra das gemas (Bruno): fim de run leva 1 ativa; início com no máximo 3 ativas
      soquetadas no equipamento, ligações definem os suportes
- [x] Manter sempre atualizado pelo PoE de verdade: re-extrair dados a cada patch
      (árvore completa via export oficial da GGG)
- [ ] Próximo passo após o playtest da v0.2: balanceamento? layout exato da árvore
      via skilltree-export? arte de verdade? publicar link (Vercel)?
