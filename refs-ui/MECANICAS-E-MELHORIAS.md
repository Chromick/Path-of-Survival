# Mecânicas e melhorias — documento de decisão (23/12/2026)

> Pedido do Bruno na noite de 22/12: pesquisar como encaixar cada mecânica do
> PoE no Path of Survival (Delve, Blight, Essence e as que tiver), **pelo
> menos 3 formas por mecânica**, e listar melhorias de semelhança em três
> frentes: (1) sistemas faltando, (2) coisas que não funcionam como no jogo,
> (3) visuais faltando. **Nada aqui foi implementado** — é pra escolher amanhã.
>
> **Status 23/12/2026:** Bruno aprovou todas as recomendadas + Blight grande.
> **Onda 1 implementada e publicada:** Shrine 21A, Strongbox 20A, Essence 1A,
> Torment 23A, Ritual 7A (eventos na run; lógica pura em `app/src/engine/events.js`).
> **Onda 2A implementada e publicada:** S1 joias na árvore (+cluster simples),
> S2 anoint de amuleto (3 óleos), S3 enchant de labirinto (elmo/luvas/botas),
> S4 frascos reais (drop/afixo/quality/troca), F1 dois grupos de link (3+3).
"> **Onda 2B implementada e publicada (Top 10 restante):** S12 character
> sheet (Ofensa/Defesa/Diversos) + S13 DPS/tooltip de skill, V1 ícone por
> base/unique (matiz próprio — biblioteca de 12.114 ícones ainda fora do
> repo, gap declarado), Ultimatum 16A (5 rodadas, 1 de 3 modificadores,
> sair com acumulado/falhar perde), Legion 5A (monólito, 12s pra quebrar,
> recompensa do ícone), S6 bases reais (57 bases, implícito, req por
> atributo) + S7 uniques nomeados (28, efeito próprio, coleção na aba
> Únicos), S24 filtro de loot (4 presets, tecla Z).
> **Onda 3 implementada e publicada (Blight grande):** 3A defesa da bomba
> de Cassia na run (atos 4+ e mapas; 2–4 veias em fila, 3 ondas, recurso da
> mecânica, torres flame/ice/lightning/minion + buff/debuff em pontos
> marcados, melhorar até nv.3; recompensa óleos p/ anoint S2 + baú da praga,
> chance de Mapa Blighted) e 3B Mapa Blighted como item (run inteira é a
> defesa, 6 ondas, recompensa ×3, vitória banca 100% como chefe, bomba
> caída banca 75%). Painel de construção com mouse + Tab/6–0/-/U/E.
"> **Onda 4 implementada e publicada:** Breach 4A (ato 5+/mapas; mão abre
> círculo expansivo de 20s por lord — Xoph/Tul/Esh/Uul-Netol/Chayula
> endgame —, morte dentro rende splinter/blessing), Abyss 12A (ato 6+/
> mapas; fenda rastejante segue de perto, 2–3 buracos, fim em baú ou
> Abyssal Depths com lich, joias do abismo), Harbinger 13A (ato 6+/mapas;
> invulnerável invocando 3 packs, vulnerável quando caem, shards),
> Beyond 24A (só mapas; kills agrupadas enchem medidor no HUD, portal com
> demônios e chance de boss, currency tainted), Rogue Exile 22A (ato 3+/
> mapas; 8 exilados nomeados com skill própria, foge ferido, dropa 2–3
> itens), Divination 28A (14 cartas nomeadas por tema/elemento, coleção na
> aba Divinação, troca do conjunto no mercador; cartas antigas sem nome
> convertem). Melhorias rápidas: F2 aura soquetada no meio da run
> liga/reserva na hora, F12 mercador vende gemas do ato + refresh de
> estoque, V9 tela de loading com arte e dica por ato, V11 level-up com
> pilar/anel/som e feixe de drop por raridade com som, V16 tela de morte
> estilo PoE ("VOCÊ MORREU / You have died").
> **Onda 5 implementada e publicada:** Harvest 10A (ato 6+/mapas; Sacred
> Grove com 3 canteiros Vivid/Wild/Primal em sequência, lifeforce da cor
> por kill, 6 crafts direcionados na bancada — reforge com afixo garantido
> de fogo/vida/raio/caos/gelo/defesa), Delirium 15A (ato 8+/mapas; espelho
> cobre a arena de névoa que recua por 45s, contador de recompensa por
> kills dentro em 6 níveis, monstros de delírio escalando com teto de
> vivos, recompensa em orbs de Delirium — aplicáveis como implícito —,
> Simulacrum Splinters e joia cluster), Metamorph 14A (ato 5+/mapas;
> elites dropam partes coração/cérebro/pulmão/fígado/olho pro inventário,
> tanque de Tane monta o boss com escolha de 3–5 partes, cada uma com mod
> de perigo e recompensa próprios), Betrayal 11B (ato 4+/mapas; 15 membros
> do sindicato nomeados por ramo com guardas, drop de item raro com afixo
> velado pra revelar na bancada escolhendo 1 de 3) e Expedition 8C (sem
> evento: artefatos das 4 famílias + moedas caem de elite/chefe no ato 5+;
> no mercador, Rog vende peça rara com escolha de craft, Tujen troca
> currency com pechincha, Gwennen gamble por categoria de base, Dannig
> vende logbook — elite/chefe largam artefato garantido dentro dele — e
> renova o estoque). Save compatível (campos novos opcionais: órgãos no
> inventário, estoque da Expedição, veiled/implícito no item).
> **Onda 6 implementada e publicada (eventos restantes recomendados, sem
> modo grande):** Delve 2B (ato 4+/mapas; veia de azurita defendida por
> 30s, horda foca a veia, recompensa fóssil+resonador+azurita), Incursion
> 6B (ato 5+/mapas; portal da Alva, arquiteto elite nomeado por câmara,
> item corrompido com chance de double-corrupt + vial), Heist 9B (ato 4+/
> mapas; baú destranca ficando perto, 3 etapas de alarme com ondas,
> Rogue's Markers + Tempering/Tailoring Orb), Necropolis 18A (ato 6+/
> mapas; pack assombrado com alma visível que muda drop/perigo, elite
> larga Allflame Ember e ember no inventário converte o próximo pack),
> Bestiary 25B (ato 3+/mapas; besta rara, enfraquecer até 30% e Einhar
> captura com a rede, receita paga Bestiary Orb+item), Mercenaries 26A
> (ato 4+/mapas; recrutável luta o resto da run como minion com aura),
> Affliction 26B (ato 6+/mapas; wisps primal/selvagem/vivid seguem 45s,
> loot extra da cor), Kalandra 26B (ato 7+/mapas; tile espelhado 25s,
> matar dentro paga loot dobrado + item espelhado sem craft), Crucible
> 26C (ato 5+/mapas; guardião da forja, arma rara com passiva de
> Crucible), Synthesis 26B (ato 7+/mapas; guardião sintetizado, item com
> implícito sintetizado), Prophecy 28A (Navali no mercador sela por 3×
> Silver Coin — elite/chefe largam — e o encontro prometido aparece cedo
> na próxima run), Pantheon expandido (Divine Vessel do boss de mapa
> captura a alma e libera upgrade do deus, na escolha de fase) e Endgame
> 27B (boss de mapa nomeado com kit/elemento/HP/dano/recompensa por
> faixa de tier T1–5/6–10/11–15/16). Save compatível (campos novos
> opcionais: `ch.prophecy`, `ch.pantheonUpgrades`, `it.crucible`,
> `it.synthImplicit`, `it.mirrored`/`doubleCorrupted`). Caps de vivos por
> evento e primeiros encontros grandes depois do chefe (~140s) pra não
> empilhar. Gaps declarados: ícones de Azurite/Silver Coin/Allflame
> Ember ainda sem arte própria (fallback orb-chaos da aba), verificação
> visual no navegador não feita (build+suíte+simulações headless verdes).
> **Onda 7 implementada e publicada (correções/sistemas/visuais restantes,
> sem modo grande):** S5 tincture (frasco de arma ilvl 10+, +dano/crítico,
> mana burn empilha e derruba sem mana), S16 bandits do Ato 2 (Alira/
> Kraityn/Oak/matar todos +1 passiva, permanente, na escolha de fase),
> S20 Hardcore/SSF na criação (morreu no HC vira Standard/SSF preservado;
> SSF sem baú compartilhado/currency/mapa do baú), S23 código de build
> `POSBUILD1.` exportar/importar na tela Personagem (importa como novo
> personagem, validado/clampado), S14 custo de mana por cast (suporte
> encarece, aura reserva, totem/trap pagam na invocação; regen 10+6% do
> pool/s + bônus — sheet/HUD mostram custo), S15 requisito de atributo
> suave (aviso ao equipar/soquetar; item sem requisito atendido rende
> metade dos afixos), F3/F16 tipo de dano do monstro (attack esquiva+
> bloqueio, spell só spell block — caster/boss elemental é spell,
> secondary explosão/armadilha não bloqueia), F4 ES fórmula PoE (+1% ES
> a cada 5 Int; recharge 33%/s após 2s), F9 cap fino de trap (5+supports;
> totem/trap pagam mana), F13 bancada soquete/cor/link garantidos por
> preço fechado, F15 aviso de mapa branco antes de entrar e na run,
> F18 cargas de frasco por raridade (0,5/1,5/4/12), F19 quality por tipo
> (arma dano local, defesa base, joia catalisador, frasco efeito/cargas),
> F20 corrupção variada (implícito corrompido/soquete branco/afixo/
> quality até 30/brick/nada), V7 minimapa com ícones de mecânica dos
> markers, V8 buffs/debuffs com tempo no HUD, V10 cursor dourado SVG +
> fonte Fontin/Palatino local (sem baixar fonte), V12 clima leve por ato
> (chuva/folhas/cinzas/brasas/esporos/areia, teto por qualidade), V13
> fallback de ícone desenhado por categoria (tattoo/runegraft/gema/
> currency sem arte nunca cai no orb genérico). Lógica pura em
> `app/src/engine/onda7.js`, testes em `app/test/onda7.test.mjs` (15).
> Save compatível (campos opcionais: `ch.league`, `ch.bandit`,
> `it.corruptedImplicit`; save antigo = standard sem bandit). Restos
> declarados: metamods de bancada (F13 parcial), arte própria dos
> ícones faltantes (V13 é fallback desenhado, não arte), verificação
> visual no navegador não feita (build+suíte verdes).
> **Onda 8 implementada e publicada (restantes S/F/V sem modo grande):**
> S8 pool de afixos prefixo/sufixo com tier T5–T1 por ilvl, tag, peso e
> teto 3+3 (magnitude calibrada na escala antiga pra não nerfar o loot;
> Alt mostra tier/faixa/lado/tags), S9 craft avançado (metamods na
> bancada — prefixo/sufixo travado sobrevive a Chaos/Annul/Exalt/Divine,
> cannot-roll attack/caster, multimod 3 crafted; fossil com viés de tag
> more/less por nome + resonador por tamanho; essence completa — tier
> Whispering→Deafening manda no valor garantido; eldritch Ember/Ichor
> implícito dominante + Eldritch Chaos/Exalted/Annulment respeitando o
> lado dominante), S10 currency com efeito (tattoo permanente teto 8,
> runegraft permanente teto 4, omen vale pra próxima run e consome —
> XP/quantidade/cheat-death/sem perda de XP/portal 90% de verdade),
> S17 quests de ato (NPC por ato, recompensa passiva/gema/currency 1 vez,
> waypoint aberto, na escolha de fase), S22 som/música leve por ato
> (drone retuna raiz/escala/onda/tempo por ato/mapa/lab, sem empilhar
> nós), F5 valor de gema por nível (curva 1–30; aura escala com o nível
> da gema, catálogo = nv.16, reserva fixa; sheet e run na mesma curva),
> F8 minion com defesa própria (armadura/evasão/ES com recharge/resistência
> por tipo; comportamento aggressive/ranged/kite/guard/stationary com
> distância e leash próprios), F10 atlas com pontos por tier completado,
> árvore em SVG leve e Orb of Unmaking refundindo nó folha (respec grátis
> acabou), V6 orbe segurado pela estátua integrada ao HUD (pedestal +
> brilho), V14 frame de grupo da árvore desenhado (anéis de órbita, aro
> duplo, rebites, raios), V2 retrato distinto por ascendência (arte
> asc-*.webp + cor/sigilo programáticos no ícone e no medalhão da
> árvore), V5 profundidade do cenário (silhuetas em parallax, tiles de
> borda/estrutura com sombra projetada, sombra nos props, teto por
> qualidade). Lógica pura em `app/src/engine/onda8.js`, testes em
> `app/test/onda8.test.mjs` (10). Save compatível (campos opcionais:
> `ch.questsDone/waypoints/tattoos/runegrafts/omen`, `it.affixMeta/
> metamod/eldritchImplicit/craftedAffixes`). Gaps declarados: tattoo/
> runegraft são bônus permanente com teto (não substituem nó da árvore
> como no PoE), atlas é SVG leve (não o gráfico completo com voidstones
> — S11 segue aberto), música é drone sintetizado por ato (sem trilha/
> voz), verificação visual no navegador não feita (build+suíte verdes).
> **Onda 9 implementada e publicada:** S11 Atlas gráfico completo
> (36 nós/voidstones/favoritos/convite da Maven) e Delve 2A completo
> (Mina de Azurita: carrinho, trilho, escuridão, flare, profundidade, baú).
> **Onda 10 implementada e publicada:** Templo 6A completo (arquiteto do
> portal da Alva banca carga de incursão; na tela de fases gastar carga
> melhora o tier da sala I→III ou troca o tipo por 1 de 2 ofertas —
> trocar volta tier I; 4 mudanças liberam o Templo de Atzoatl: 6 salas
> em sequência moldadas, quota + arquiteto com skill por sala, baú por
> tipo/tier, Omnitector no fim; nível = média das incursões; templo
> consumido ao entrar, cargas bancadas ficam) e Heist 9A completo
> (contrato com alvo/especialidade/nível — dropa de elite/chefe e do
> baú 9B, compra com Rogue's Markers, 1º grátis; 8 ladinos com
> especialidade/perk/nível/XP; corredor com 3 portas que o ladino abre,
> baús laterais, armadilhas, alvo no fim, alarme por kills/tempo/portas
> e fuga cronometrada no lockdown; contrato consumido ao entrar).
> Lógica pura em `app/src/engine/onda10.js`, testes em
> `app/test/onda10.test.mjs` (17, incl. simulações reais dos dois modos).
> Save compatível (campos novos opcionais: `ch.temple`, `ch.heist`).
> Adaptações declaradas: templo com 6 salas em sequência (PoE: 11 em
> grade com portas), heist em corredor único sem blueprint/grand heist.
> Gap declarado: verificação visual no navegador não feita
> (build+suíte+simulações headless+draw verdes).
> **Onda 11 implementada e publicada:** Kingsmarch 19A (hub-cidade
> leve, Ato 4+: tela própria com 4 prédios melhoráveis nv.1–5 —
> ferreiro sobe quality além de 20% até 30%, disenchant quebra item
> do inventário em Thaumaturgic Dust, barco manda carga de ouro pra
> 3 portos e volta depois de X runs com ouro multiplicado + loot,
> runesmith grava runa permanente na arma em 3 tiers; ouro cai no
> fim de cada run) e Sanctum 17A (Forbidden Sanctum, Ato 8+,
> entrada com Forbidden Tome dropado de elite/chefe, 1ª grátis:
> 3 andares × 4 salas com escolha de caminho entre 3 ofertas —
> combate/guardião/tesouro/fonte/altar de bênção/mercador de
> aureu/maldição — resolve como segundo HP que não regenera e
> drena com o dano, recompensa acumulada pendente que só banca no
> checkpoint do fim do andar ou matando Lycia, relíquias
> colecionáveis equipáveis 2 por vez). Lógica pura em
> `app/src/engine/onda11.js`, testes em `app/test/onda11.test.mjs`
> (19, incl. simulações reais: checkpoint, resolve zerado e as
> 12 salas até Lycia). Save compatível (campos novos opcionais:
> `ch.kingsmarch`, `ch.sanctum`, `it.runeEnchant`). Adaptações
> declaradas: cidade sem trabalhadores/recursos de mapa e prédios
> nascem nv.1; barco volta por runs, não tempo real; sanctum
> 3×4+Lycia (PoE: 4×8). Gap declarado: verificação visual no
> navegador não feita (build+suíte+simulações headless+draw verdes).
> **Onda 12 implementada e publicada:** pinnacles 27A — escada de
> bosses Exarch → Eater → Elder → Shaper → Maven (degrau seguinte só
> abre com a kill do anterior; mapas abertos são o pré-requisito).
> Fragmentos nomeados (4 por boss; Maven = 10 Crescent Splinters)
> caem garantidos do chefe de mapa no tier do degrau (T11/T11/T12/
> T13/T14, preferindo o tipo que falta pro convite) e raro de elite;
> o convite consome os fragmentos ao entrar pela seção Pinnacles da
> tela de fases. Arena própria por boss (entrada ~10s, sem evento
> solto), kit com 4 mecânicas próprias cada e fase nova em 66%/33%
> (Exarch meteoros/magma/purgação em grade; Eater tentáculos que
> perseguem/feixe/filhotes/goela com abertura; Elder linha e anel de
> tentáculos/propagação/sifão; Shaper bullet hell em espiral/feixe/
> vórtices; Maven jogo da memória numerado/nova com abertura/
> testemunhado solto), tudo telegrafado reusando ezones/eprojs com
> os tetos de performance existentes. Recompensa: unique nomeado
> garantido por boss + currency endgame + mapa; banca da 1ª kill
> concede e soqueta a voidstone do degrau (Blazing/Crystallised/
> Decayed/Ceremonial — Shaper sem voidstone, como no PoE) e +1 ponto
> de Atlas. Lógica pura em `app/src/engine/onda12.js`, testes em
> `app/test/onda12.test.mjs` (10, incl. simulação real do Exarch até
> a banca). Save compatível (campo novo opcional `ch.pinnacles`;
> voidstone conquistada pelo atalho antigo infere a kill do degrau
> na migração — ninguém perde progresso). Adaptações declaradas:
> fragmento garantido do chefe (sem RNG de guardião), sprite de boss
> reusado por tema (sem arte própria dos 5), Uber Elder/Uber Maven
> fora (escada normal só). Gap declarado: verificação visual no
> navegador não feita (build+suíte+simulação headless+draw verdes).
> **Com a Onda 12, as mecânicas A/B/C e melhorias S/F/V deste doc
> estão todas implementadas** — o que resta são os gaps declarados
> em cada onda (arte própria, verificação visual do Bruno).
>
> **Como escolher:** cada mecânica tem opções **A / B / C**. Responde com os
> códigos (ex.: "1A, 2C, 5B") ou "faz as recomendadas na ordem". A opção
> marcada ⭐ é a recomendação, pensando em: familiaridade com o PoE, caber no
> survivors (run de 15–20 min, mira automática), reaproveitar o que já existe
> (baú com abas, currency, atlas, labirinto, mercador, bancada) e esforço.

## Estado atual (pra não propor o que já existe)

Já funciona: atos 1–10 → mapas T1–16 com mods, Atlas (16 nós em lista),
labirintos + ascendência, panteão, baú com abas por mecânica (Moedas,
Essências, Divinação, Mapas, Fragmentos, Únicos, Delve, Praga/Blight,
Ultimato, Delírio, Gemas, Frascos, Mercador), currency com craft parcial,
bancada, mercador visual, fósseis/óleos/catalisadores **guardados** nas abas.

O buraco: as mecânicas de liga existem como **aba de baú e currency**, não
como **encontro jogável**. É isso que a Parte 1 resolve.

**Legenda de esforço:** P = pequeno (1 leva), M = médio (2–3 levas),
G = grande (modo novo). **Onde:** run = dentro da partida; fase = tela
Escolher Fase; hub = fora da run.

---

# PARTE 1 — Mecânicas: 3 formas de encaixar cada uma

## 1. Essence (Essência)

No PoE: monstro preso em cristal; clicar solta ele buffado; matar dá a
essência, que crafta item raro com 1 afixo garantido.

- **A ⭐ Evento na run:** cristal aparece na arena com monstro visível dentro;
  encostar/clicar quebra, monstro sai como elite buffado (sem spawn comum
  junto, igual boss). Matar dropa a essência da cor/tier do ato. Custo P,
  recompensa já tem aba e uso na bancada. Onde: atos 2+ e mapas.
- **B Essência no elite:** elite nasce já "essenciado" com cristal nas costas;
  sem evento separado, só mais forte e dropa essência. Custo P, mas perde o
  ritual de quebrar o cristal (a parte familiar).
- **C Modo Essência na fase:** run curta só de monstros cristalizados em
  sequência, pagando essência pra entrar. Custo M, vira farm dedicado —
  bom no endgame, cedo demais pra campanha.

**Recomendação: A** — é o encontro mais barato de fazer e a recompensa já
tem onde morar (aba Essências + craft garantido).

## 2. Delve (Mineração / Azurite Mine)

No PoE: carrinho segue trilho no escuro, flare/dinamite, profundidade
infinita, fósseis e resonadores, Niko.

- **A ⭐ Modo próprio na fase:** "Mina de Azurita" — arena escura, um carrinho
  anda sozinho por caminho, você defende ele; escuridão fora do raio do
  carrinho machuca (degeneração), profundidade sobe a cada nó, fósseis/
  resonadores/azurita de recompensa. Custo G, mas é o modo mais diferente
  do jogo base e o mais pedido por familiaridade.
- **B Evento na run:** veia de azurita aparece; defender o ponto por 30s
  enquanto a horda foca nele; recompensa fóssil. Custo M, perde trilho/escuro.
- **C Hub:** gastar azurita no Niko pra melhorar flare (raio de luz = bônus
  passivo) e comprar fóssil. Custo P, vira só loja — sem gameplay.

**Recomendação: A no endgame, B na campanha.** Delve completo é projeto;
o evento B entrega o sabor cedo e alimenta a aba Delve que já existe.

## 3. Blight (Praga)

No PoE: veias de fungo avançam até a bomba de Cassia; construir torres
(flame/ice/lightning/minion) com recursos, defender.

- **A ⭐ Evento de defesa na run:** bomba no centro, 2–4 veias de onde vêm
  monstros de praga em fila; entre ondas você gasta recurso da própria
  mecânica pra erguer/melhorar torres nos pontos marcados. Recompensa:
  óleos (anoint) e baú da praga. Custo M–G (torres são entidades novas, mas
  totem/minion já existem como base). Onde: atos 4+ e mapas.
- **B Mapa Blighted:** run inteira é defesa da bomba, sem andar livre;
  recompensa multiplicada. Custo M reusando A. Bom como item de mapa raro.
- **C Só óleos:** praga vira só fonte de óleo via drop raro e anoint na
  bancada. Custo P, perde a mecânica inteira (torres são a identidade).

**Recomendação: A**, depois B como variante de mapa. Anoint de amuleto
(notável da árvore) entra junto e usa a aba Praga.

## 4. Breach (Fenda)

No PoE: mão toca a fenda, círculo expande, monstros de outra dimensão,
fechar rápido = mais loot, fragmentos pra Breachlord.

- **A ⭐ Evento na run:** mão/fenda aparece; encostar abre círculo que cresce
  por ~20s spawnando monstros de Breach dentro dele; matar dentro do círculo
  rende fragmentos e currency; sair do círculo é seguro mas não rende.
  Custo M (círculo + spawn dirigido). Onde: atos 5+ e mapas.
- **B Breachstone:** item abre arena-fenda com boss (Breachlord) e timer.
  Custo M reusando A; endgame.
- **C Afixo de mapa:** mapa pode rolar "fendas abrem sozinhas". Custo P
  depois de A existir.

**Recomendação: A → B.** O círculo expandindo é visualmente inconfundível.

## 5. Legion (Legião / Monolith)

No PoE: monólito congela dois exércitos; quebrar o máximo no tempo, depois
eles acordam; generais e baús marcados com ícones de recompensa.

- **A ⭐ Evento na run:** monólito no chão; ativar congela ~40 monstros em
  formação (não atacam), você tem 12s pra "quebrar" quantos conseguir
  (dano marca, não mata); ao fim, os quebrados acordam hostis e dropam a
  recompensa do ícone sobre eles. Custo M (estado congelado + marca).
  Onde: atos 6+ e mapas.
- **B Só generais:** elite congelado único com recompensa grande. Custo P,
  perde a fantasia dos dois exércitos.
- **C Timeless Jewel no hub:** recompensa final da legião vira joia que muda
  nós da árvore ao redor. Custo G (mexe na árvore), endgame distante.

**Recomendação: A.** O "quebrar no tempo" combina demais com survivors.

## 6. Incursion (Templo de Atzoatl / Alva)

No PoE: incursões no passado mudam salas do templo; depois roda o templo
inteiro com arquitetos e recompensas por sala.

- **A ⭐ Templo como fase:** cada run de ato/mapa pode ter 1 incursão curta
  (60s, matar arquiteto ou trocar sala); ao completar 4, libera "Templo"
  na tela de fases: sequência de salas-arena com recompensa da sala
  escolhida. Custo G.
- **B Evento simples:** portal da Alva na run; arena pequena com arquiteto
  elite; recompensa item corrompido/double-corrupt raro. Custo M.
- **C Só recompensa:** itens de templo (corrompidos especiais) caem de boss
  de mapa. Custo P, sem Alva nem templo.

**Recomendação: B primeiro, A quando houver fôlego.** Templo é dos modos
mais queridos, mas é grande.

## 7. Ritual

No PoE: altar, matar dentro do círculo enche tributo, gastar tributo em
recompensas mostradas (defer pra depois).

- **A ⭐ Evento na run:** altar aparece; ativar cria círculo, horda entra;
  mortes dentro geram tributo; ao fim abre janela com 4 recompensas e
  preços em tributo, pode adiar item pra próxima run. Custo M (janela de
  recompensa reusável pra outras mecânicas). Onde: atos 3+ e mapas.
- **B Tributo passivo:** toda kill na run gera tributo, altar no fim da run
  pra gastar. Custo P–M, perde o círculo.
- **C Hub:** loja de tributo permanente. Custo P, vira mercador 2.

**Recomendação: A** — a janela de recompensa serve de molde pra Heist,
Expedition e Ultimatum depois.

## 8. Expedition (Expedição)

No PoE: colocar explosivos em cadeia sobre relíquias/monstros enterrados,
detonar, loot dos comerciantes (Tujen/Rog/Gwennen/Dannig).

- **A ⭐ Evento na run:** campo com 6–10 pontos enterrados marcados com
  ícone de recompensa; você posiciona 3 explosivos (clique) ligando o
  máximo de pontos, detona, monstros desenterram hostis. Recompensa:
  artefatos pra gastar nos 4 comerciantes no hub. Custo M–G.
- **B Sem posicionar:** explosivo único desenterra tudo de uma vez. Custo P,
  perde a decisão (que é a graça).
- **C Só comerciantes:** Rog crafta item com escolhas, Tujen troca currency,
  Gwennen gamble, Dannig vende logbook — sem evento. Custo M, e os
  comerciantes são conteúdo bom sozinhos.

**Recomendação: C primeiro (Rog/Tujen são familiares e baratos), A depois.**

## 9. Heist (Contrato / Rogue Harbour)

No PoE: contrato, ladino com especialidade, pegar alvo, alarme sobe, fugir.

- **A ⭐ Modo na fase:** "Contrato" curto: arena-corredor, pegar o alvo no
  fim, alarme enche com kills/tempo, na fuga portas fecham e reforço vem;
  ladino escolhido dá bônus (lockpicking = baús extras etc.). Recompensa:
  currency/alternate quality gem. Custo G.
- **B Evento na run:** baú trancado de heist; abrir chama ondas enquanto
  "destranca". Custo P–M.
- **C Só recompensa:** gemas de qualidade alternativa e itens de heist como
  drop de mapa. Custo P.

**Recomendação: B agora, A como modo de endgame.** Heist completo é grande;
o baú com alarme já dá o sabor.

## 10. Harvest (Colheita / Sacred Grove)

No PoE: plantar sementes, colher monstros, crafts de reforge direcionado.

- **A ⭐ Evento na run:** canteiro com 3 plots; ativar um spawna monstros da
  cor; matar gera lifeforce da cor; crafts de Harvest na bancada (reforge
  com afixo de fogo/gelo/etc.). Custo M (craft direcionado é o valor real).
- **B Só craft:** lifeforce cai de elite/boss, crafts entram na bancada.
  Custo P–M, perde o grove.
- **C Grove no hub:** plantar e colher entre runs com timer. Custo M, vira
  fazendinha — foge do survivors.

**Recomendação: A**, porque craft direcionado é o que o jogador lembra.

## 11. Betrayal (Sindicato / Jun)

No PoE: membros do sindicato, interrogar/executar, quadro de investigação,
safehouse e Mastermind.

- **A ⭐ Evento + quadro no hub:** membro do sindicato aparece como elite
  nomeado na run; ao derrotar, escolher Interrogar (sobe rank/info) ou
  Executar (item). Quadro simplificado no hub mostra os 4 ramos; encher um
  libera Safehouse (arena com boss do ramo). Custo G.
- **B Só elite nomeado:** membros caem como elite com drop de veiled item
  (afixo velado pra revelar na bancada). Custo M, e veiled é familiar.
- **C Só veiled:** afixo velado em drop raro comum. Custo P.

**Recomendação: B → A.** Veiled primeiro; quadro é projeto.

## 12. Abyss (Abismo)

No PoE: fenda no chão anda, você segue, ela abre buracos com monstros, fim
em baú ou Abyssal Depths com lich.

- **A ⭐ Evento na run:** fenda rasteja pelo chão deixando rastro; seguir
  perto dela faz abrir 2–3 buracos com monstros; no fim, baú do abismo ou
  portal pros Depths (arena com lich). Recompensa: jewels de abismo.
  Custo M (fenda móvel é o charme).
- **B Buraco fixo:** fissura parada que cospe monstros por 30s. Custo P.
- **C Só jewels:** jewel de abismo como drop. Custo P.

**Recomendação: A** — seguir a fenda muda como você se move na run.

## 13. Harbinger

No PoE: arauto invoca packs, invulnerável até matar os invocados, dropa
shards de currency.

- **A ⭐ Evento na run:** harbinger flutua invulnerável invocando packs;
  matar os packs enfraquece ele até ficar vulnerável; dropa shards que
  juntam currency (Ancient/Harbinger/Engineer's). Custo M.
- **B Elite invocador:** elite comum com summon. Custo P, genérico.
- **C Só shards:** shard cai de boss e junta na aba Moedas. Custo P.

**Recomendação: A** — mecânica simples, leitura visual clara.

## 14. Metamorph (Tane)

No PoE: coletar partes de monstros, montar o metamorph escolhendo partes,
boss com os afixos das partes.

- **A ⭐ Evento na run:** elites dropam partes (coração/cérebro/pulmão...);
  no fim da run ou num tanque na arena, montar boss escolhendo 3–5 partes,
  cada uma dá afixo e recompensa. Custo M–G.
- **B Boss montado automático:** tanque aparece com boss já montado aleatório.
  Custo P–M, perde a escolha.
- **C Hub:** Tane monta com partes guardadas. Custo M.

**Recomendação: A** — montar o próprio boss é a identidade.

## 15. Delirium (Névoa / Simulacrum)

No PoE: espelho de névoa, quanto mais fundo/tempo, mais recompensa e mais
perigo; orbs de delírio, cluster jewels.

- **A ⭐ Evento na run:** espelho aparece; tocar cobre a arena de névoa,
  contador de recompensa sobe com kills, monstros de delírio misturam,
  névoa recua com o tempo — acompanhar a borda mantém o bônus. Recompensa:
  orbs/cluster. Custo M. Onde: mapas principalmente.
- **B Simulacrum:** modo ondas infinitas escalando, recompensa por onda.
  Custo M reusando arena; endgame.
- **C Névoa passiva de mapa:** mod de mapa "nevoeiro". Custo P depois de A.

**Recomendação: A → B.** Cluster jewel na árvore entra como recompensa.

## 16. Ultimatum

No PoE: trial em arena, escolher modificador a cada rodada, risco/recompensa
crescente, pode sair com o que ganhou.

- **A ⭐ Evento na run:** círculo do trial; rodadas de 20s (sobreviver/
  matar marcados/fica no círculo), entre rodadas escolher 1 de 3
  modificadores ruins por recompensa maior, ou sair com o acumulado.
  Custo M. Combina perfeitamente com survivors.
- **B Trial como fase:** run inteira de ultimatum. Custo M reusando A.
- **C Só catalisador:** drop de elite. Custo P.

**Recomendação: A** — provavelmente o encaixe mais natural de todos.

## 17. Sanctum (Forbidden Sanctum)

No PoE: roguelike com resolve (vida separada), salas, relíquias, Lycia.

- **A ⭐ Modo na fase:** sequência de salas-arena curtas com escolha de
  caminho no mapa do sanctum, resolve como segundo HP que não regenera,
  recompensa acumulada só banca no fim ou ao sair nos checkpoints.
  Custo G — mas é um roguelike dentro do roguelike, muito familiar.
- **B Resolve na run:** mod de mapa com resolve. Custo M.
- **C Só relíquia:** item de sanctum como drop. Custo P.

**Recomendação: A como projeto de endgame**, depois das mecânicas de evento.

## 18. Necropolis (Necrópole / Lantern of Arimor)

No PoE: monstros assombrados por tipos de alma, crafts de cemitério com
corpses, Allflame embers.

- **A ⭐ Monstros assombrados na run:** packs vêm com tipo de alma visível
  (ícone/cor) que muda drop (mais currency, mais raro, mais gemas...);
  Allflame troca o pack por outro tipo. Custo M.
- **B Craft de cemitério no hub:** corpses coletados viram item craftado com
  afixos escolhidos. Custo G.
- **C Só Allflame:** item que muda pack. Custo P.

**Recomendação: A** — alma visível no pack é leitura rápida e familiar.

## 19. Settlers / Kingsmarch (cidade)

No PoE: construir cidade, trabalhadores, barcos de comércio, disenchant,
runesmithing.

- **A ⭐ Hub-cidade leve:** tela Kingsmarch com 4 prédios melhoráveis
  (ferreiro = bancada melhor, disenchant = quebrar item em poeira, barco =
  mandar currency e voltar com loot depois de X runs, runesmith = encantar
  arma). Custo G, mas vira o "meta hub" do jogo.
- **B Só barco:** mandar loot e receber depois. Custo M.
- **C Só disenchant:** quebrar único em poeira pra craft. Custo P–M.

**Recomendação: C → B → A** em etapas; cidade completa é expansão.

## 20. Strongbox (Baú forte)

No PoE: baú clicável com mods, abre e spawna pack guardião, loot dentro.

- **A ⭐ Evento na run:** baú aparece com nome/mods no hover (ex.: "Baú do
  Cartógrafo", "congelado", "explode"); abrir spawna o pack e libera loot
  do tipo do baú. Pode usar currency no baú antes de abrir (igual PoE).
  Custo P–M. Onde: desde o Ato 1.
- **B Baú sem pack:** só loot. Custo P, perde o susto.
- **C Baú de hub:** recompensa diária. Custo P, genérico.

**Recomendação: A** — barato, familiar, entra já no Ato 1.

## 21. Shrine (Santuário)

No PoE: altar que dá buff temporário forte (speed, dano, imortalidade...).

- **A ⭐ Evento na run:** santuário clicável concede buff de 20–30s com
  visual próprio (Acceleration, Brutal, Divine, Resistance...). Custo P.
- **B Buff permanente da run:** santuário raro dura a run. Custo P.
- **C Auras de santuário como gema:** vira skill. Custo M, foge.

**Recomendação: A** — o evento mais barato da lista.

## 22. Rogue Exile (Exilado renegado)

No PoE: exilado com build de jogador te caça, dropa gear.

- **A ⭐ Evento na run:** exilado nomeado com classe/skill própria (usa as
  skills do jogo contra você), foge quando apanha, dropa 2–3 itens.
  Custo M (IA de "jogador" reusando skills).
- **B Elite com nome:** elite comum nomeado. Custo P.
- **C Invasão no hub:** exilado aparece na fase. Custo M.

**Recomendação: A** — ver Fireball vindo contra você é muito PoE.

## 23. Torment (Espírito atormentado)

No PoE: espírito foge, possui monstro deixando ele forte e com loot melhor.

- **A ⭐ Evento na run:** espírito dourado foge de você; se alcançar um
  monstro, possui (fica grande, rápido, drop melhor); matar possuído rende
  currency. Custo P–M.
- **B Espírito direto:** matar o espírito rende loot. Custo P.
- **C Mod de mapa:** mais espíritos. Custo P depois de A.

**Recomendação: A.**

## 24. Beyond (Além / demônios)

No PoE: matar packs juntos abre portais de demônios; chefes Beyond.

- **A ⭐ Sistema na run:** kills agrupadas enchem medidor "Beyond"; ao encher,
  portal abre com pack de demônios e chance de boss Beyond. Recompensa:
  currency corrupta/tainted. Custo M. Natural no survivors (mata muito junto).
- **B Mod de mapa:** beyond só em mapa com mod. Custo P depois de A.
- **C Só boss:** demônio como boss de mapa. Custo P.

**Recomendação: A em mapas, medidor visível no HUD.**

## 25. Bestiary (Einhar / captura)

No PoE: besta vermelha captura, receitas no Menagerie.

- **A ⭐ Evento na run:** besta rara marcada; enfraquecer sem matar e
  capturar (Einhar joga a rede); receitas no hub (criar item, rerrolar cor,
  etc.). Custo M–G.
- **B Só captura = loot:** capturar rende item direto. Custo P–M.
- **C Só receitas:** craft novo na bancada. Custo P.

**Recomendação: B → A.**

## 26. Kalandra / Lake (espelho) e Crucible, Synthesis, Affliction, Mercenaries

Ligas mais recentes/menores, agrupadas:

- **Lake of Kalandra:** A) montar caminho de tiles com dificuldade/recompensa
  espelhada (G, modo); B) tile espelhado como evento com loot dobrado (M);
  C) só item espelhado raro (P). ⭐ B.
- **Crucible:** A) forja na run carrega arma e revela árvore passiva da arma
  (G); B) árvore de crucible como craft de hub (M); C) só passiva extra rara
  em arma dropada (P). ⭐ C → B.
- **Synthesis:** A) memórias como fases com decaimento do chão (G);
  B) itens sintetizados com implícito especial de boss (M); C) só implícito
  raro (P). ⭐ B.
- **Affliction/Wildwood:** A) floresta escura paralela com wisps que seguem
  e buffam loot (M–G); B) wisps como evento na run (P–M); C) só charm como
  item novo (P). ⭐ B.
- **Mercenaries:** A) mercenário recrutável que luta com você na run (M,
  reusa minion); B) mercenário só no hub dando bônus (P); C) duelo de
  mercenário por gear dele (M). ⭐ A — minion já existe, é barato e familiar.

## 27. Endgame bosses e Atlas expandido (Maven/Elder/Shaper/Exarch/Eater/Uber)

- **A ⭐ Escada de bosses:** fragmentos de mapa montam convite; boss pinnacle
  com fases e mecânicas próprias (Maven memory game simplificado, Elder
  tentáculos, Shaper bullet hell, Exarch meteoros, Eater tentáculos);
  voidstones que sobem tier do atlas. Custo G por boss, fazer 1 por vez.
  **(Implementado na Onda 12 — os 5 de uma vez, ver topo do doc.)**
- **B Boss de mapa nomeado:** boss atual ganha nome/kit de pinnacle por tier.
  Custo M.
- **C Só voidstone:** progressão de atlas sem boss novo. Custo P–M.

**Recomendação: B agora, A um boss por vez no endgame.** Atlas gráfico
(árvore de verdade, não lista) entra junto — ver Parte 2.

## 28. Divination Cards, Prophecies, Pantheon expandido, Lab enchants

- **Divination:** A) cartas caem de monstros temáticos e trocam no mercador
  pelo item da carta (P–M, aba já existe) ⭐; B) carta como recompensa de
  ritual/ultimatum (P); C) só coleção visual (P).
- **Prophecy (Navali):** A) profecia ativa muda a próxima run ("um exilado
  te caça") (M); B) profecia como quest no hub (P); C) não trazer (foi
  removida do PoE) — ⭐ A se quiser, é familiar pra veterano.
- **Pantheon:** já existe; melhorar com captura de alma (Divine Vessel em
  boss de mapa libera upgrade do panteão) (P–M) ⭐.
- **Labyrinth enchant:** fim do lab oferece encantar elmo/luvas/botas com
  efeito de skill (M) ⭐ — hoje o lab não tem enchant, é gap conhecido.

### Ordem sugerida de implementação (se aprovar "as recomendadas")

1. **Onda barata/familiar:** Shrine, Strongbox, Essence, Torment, Ritual.
2. **Onda média:** Ultimatum, Breach, Legion, Abyss, Harbinger, Beyond,
   Rogue Exile, Divination.
3. **Onda sistemas:** Harvest craft, Blight torres, Expedition comerciantes,
   Betrayal veiled, Metamorph, Delirium.
4. **Modos grandes:** Delve, Sanctum, Heist, Incursion templo, Kingsmarch,
   bosses pinnacle — um por vez, escolha do Bruno.

---

# PARTE 2 — Melhorias de semelhança (priorizadas)

## 2.1 Sistemas faltando (que o Bruno pode não lembrar)

| # | Sistema | O que é no PoE | Esforço | Impacto |
|---|---------|----------------|---------|---------|
| S1 | **Joias na árvore** | Jewel socket já existe na árvore; falta jewel dropar, equipar e dar stats; cluster jewel depois | M | Alto — socket vazio hoje |
| S2 | **Anoint (óleos)** | Amuleto ganha notável da árvore com 3 óleos; aba Praga já guarda óleo | P–M | Alto |
| S3 | **Enchant de labirinto** | Fim do lab encanta elmo/luvas/botas | M | Alto |
| S4 | **Frascos de verdade** | Hoje tipos fixos; falta frasco dropar com afixo, trocar, quality, enchant (instilling/enkindling) | M | Alto |
| S5 | **Tintura (tincture)** | Frasco de arma dos Wardens, mana burn | P–M | Médio |
| S6 | **Bases de item reais** | Hoje 2 bases por slot (fraca/forte); PoE tem dezenas com implícito e req de atributo | M–G | Alto |
| S7 | **Uniques reais** | Unique hoje é gerado; falta unique nomeado com efeito próprio (coleção da aba Únicos) | M–G | Alto |
| S8 | **Afixos reais por tier** | Pool de prefixo/sufixo com tier, tag e peso igual PoE (hoje simplificado) | G | Alto |
| S9 | **Craft avançado** | Metamods (prefixos não mudam etc.), bench de soquete/cor/link, fossil craft, essence craft completo, harvest craft, eldritch implicit | M–G | Alto |
| S10 | **Currency sem efeito** | Parte das 453 currencies está catalogada/guardada sem efeito de craft (tattoo, runegraft, omen...) | M | Médio |
| S11 | **Atlas gráfico + voidstones** | Árvore do atlas desenhada, 4 voidstones, maven invitations, favourite maps | G | Alto endgame |
| S12 | **Character sheet** | Tela de personagem estilo PoE (ofensa/defesa/misc) com DPS por skill | M | Alto |
| S13 | **DPS e tooltip de skill** | Hover na skill mostra dano, crit, cast, mana — hoje parcial | P–M | Alto |
| S14 | **Mana de verdade** | Reserva existe; falta custo de mana por cast pesando, leech/regen decidindo build | M | Médio |
| S15 | **Atributos com requisito** | Gear/gema pede Str/Dex/Int; hoje atributo quase não trava nada | M | Médio |
| S16 | **Bandits** | Escolha no Ato 2 (Alira/Kraityn/Oak/matar todos) com bônus permanente | P | Médio, muito familiar |
| S17 | **Quests de ato** | NPCs, recompensa de gema/passiva por quest, waypoints | M | Médio |
| S18 | **Hideout decorável** | Esconderijo com NPCs, masters, decoração | G | Médio |
| S19 | **Guild stash / trade** | Troca com outros jogadores | G | Baixo agora (single player) |
| S20 | **Leagues / SSF / Hardcore** | Modos de personagem na criação (Hardcore = morreu, vira standard) | P–M | Médio |
| S21 | **Race / eventos** | Run com timer e ranking local | M | Baixo |
| S22 | **Som e música por ato** | Trilha e ambiência próprias, voz de boss/NPC | M | Médio |
| S23 | **Salvar build / PoB export** | Exportar/importar build (código) pra compartilhar | P–M | Médio |
| S24 | **Filtro de loot** | Esconder loot comum, destacar por regra (igual loot filter) | P–M | Alto quando loot enche |
| S25 | **Charm / jewel de abismo / timeless** | Itens novos das mecânicas da Parte 1 | M | Depende da mecânica |

## 2.2 Coisas que não funcionam como no jogo (corrigir)

| # | Hoje | Como é no PoE | Esforço |
|---|------|---------------|---------|
| F1 | Links simplificados: primeiros N soquetes = 1 grupo | Dois grupos separados no mesmo item (ex.: 3+3) | M |
| F2 | Aura soquetada no meio da run só reserva na próxima | Liga/desliga aura na hora, reserva imediata | P–M |
| F3 | Spell block calculado, não aplicado (dano de monstro é ataque) | Monstro caster causa spell, block de spell vale | M |
| F4 | ES de Inteligência simplificado; recharge aproximado | Fórmula e delay exatos | P |
| F5 | Valores de aura/gema aproximados ao nível alto | Valor por nível da gema, tabela real | M |
| F6 | Efeitos condicionais de maestria/ascendência pelo parser genérico | Regra própria por efeito exótico | M–G |
| F7 | Exceptional supports sem base pelo arquétipo do nome | Efeito real um a um | M |
| F8 | Minion sem resistência/ES próprios, IA só persegue | Minion com defesa e comportamento por tipo | M |
| F9 | Totem não gasta mana, trap sem limite fino | Custo e cap como PoE | P |
| F10 | Atlas é lista de 16 nós, respec grátis | Árvore, pontos por mapa completado, orb of unmaking | G |
| F11 | Labirinto é arena com armadilha, sem salas/trials | Salas, chaves douradas, Izaro em 3 fases, enchant | G |
| F12 | Mercador sem estoque que gira por nível, não vende gema | Vendor com gemas por ato e refresh | M |
| F13 | Bancada sem craft de soquete/cor/link nem metamod | Bench completa | M |
| F14 | Morte só perde XP/score | PoE perde 10% XP (já tem) — manter, é adaptação boa | — |
| F15 | Mapa sem item entra branco (anti-travar) | PoE exige item; manter como adaptação, mas avisar | P |
| F16 | Dano de monstro sem tipo fino (ataque/spell/secondary) | Tipos reais decidem block/dodge | M |
| F17 | Charges sem fontes finas (stun, crit etc. parcial) | Fontes completas | P–M |
| F18 | Flask charges por kill fixo | Cargas por raridade e afixo de frasco | P |
| F19 | Qualidade de item/gema com bônus genérico | Quality por tipo (arma dano físico, armadura defesa, gema efeito próprio) | M |
| F20 | Corrupção sem resultado variado | Vaal pode dar implícito, branco, brick, nada | M |

## 2.3 Visuais faltando

| # | Visual | Estado | Esforço |
|---|--------|--------|---------|
| V1 | Ícones reais de item por base/unique (biblioteca tem 12.114) | Item usa ícone genérico por tipo | M |
| V2 | Retrato próprio por ascendência (hoje busto da classe + medalhão) | 21 retratos novos no estilo | M |
| V3 | Animação desenhada andar/atacar (hoje procedural bob/lean) | Frames por classe/inimigo | G |
| V4 | Boss com arte 100% própria em todos (mapa/lab reusam variante) | Sprites faltantes | M |
| V5 | Cenário com parede/estrutura e profundidade (hoje chão + prop esparso) | Tiles de borda, sombra, parallax | M–G |
| V6 | HUD orbes com estátuas iguais PoE (hoje anel bronze + vidro) | Estátua vida/mana desenhada | M |
| V7 | Minimapa com layout e ícones de mecânica | Hoje pontos | M |
| V8 | Ícones de buff/debuff completos no HUD | Parcial | P–M |
| V9 | Tela de loading com arte e dica por ato | Não tem | P |
| V10 | Cursor e fonte do PoE (Fontin) | Fonte genérica | P |
| V11 | Efeito de level up, drop beam por raridade com som | Parcial | P |
| V12 | Chuva/clima por ato, luz dinâmica de skill | Não tem | M |
| V13 | Ícones faltantes: 64 currencies (tattoo/runegraft), Dark Pact, Portal, Vaal Domination, Minion Pact | Fallback colorido | P (gerar no estilo) |
| V14 | Frame/fundo de grupo da árvore originais (PSSkillFrame) | Desenhado, não sprite | P–M |
| V15 | Login/criação com cena gerada nova (hoje composição de sprites) | Fundo próprio no estilo | M |
| V16 | Morte do personagem com tela "You have died" estilo PoE | Tela simples | P |

### Top 10 recomendado pra amanhã decidir primeiro

1. **Onda barata de mecânicas** (Shrine, Strongbox, Essence, Torment, Ritual) — familiaridade rápida.
2. **S1 Joias na árvore + S2 Anoint + S3 Enchant de lab** — fecha buracos visíveis.
3. **S4 Frascos de verdade** — hoje é o sistema mais "fake".
4. **F1 Dois grupos de link** — liberdade de soquete que o Bruno já pediu antes.
5. **S12+S13 Character sheet e DPS por skill** — jogador de PoE vive disso.
6. **V1 Ícones reais de item** — biblioteca já tem, é só integrar.
7. **Ultimatum (16A) e Legion (5A)** — encaixe perfeito no survivors.
8. **S6+S7 Bases e uniques reais** — loot com identidade.
9. **S24 Filtro de loot** — antes do loot virar bagunça.
10. **Modo grande da vez:** Delve (2A), Sanctum (17A), Blight (3A) ou Kingsmarch (19A) — escolher um.

> Amanhã: Bruno escolhe códigos da Parte 1 (ex.: 1A, 16A) + itens das
> tabelas (S/F/V). Implementação só depois da escolha.
