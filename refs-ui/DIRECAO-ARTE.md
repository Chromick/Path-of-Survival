# Direção de arte — Path of Survival (2026-12-22, pedido do Bruno)

Réplicas do Path of Exile em outro estilo de arte: **Death Must Die + Dead Cells**.
O conteúdo continua PoE (classes, roupa/arma, atos, bosses, UI); muda a linguagem visual.

## Referências pesquisadas
- **Death Must Die**: arena top-down de horda, sprites HD pixel/pintados escuros,
  iluminação dinâmica dramática, fundo escuro dessaturado, herói e efeitos
  saturados por cima, silhueta legível no meio da horda, clima gótico de
  "storybook" sombrio. HUD mínimo nas bordas; o mundo é a interface.
- **Dead Cells**: pixel art 2D com volume (3D renderizado em sprite), paleta
  **saturada como instrumento de gameplay** (atenção/reação), contorno escuro
  fino separando sprite do fundo, arquitetura medieval/celta, alquimia
  (cobre, vidro, runas), cada bioma com família de cor própria (complementar
  em interior, análoga em exterior), protagonista com elemento claro de
  localização imediata, luz dinâmica quente contra fundo frio.

## Guia aplicado
- **Silhueta primeiro**: proporção levemente exagerada (cabeça/arma/ombros
  maiores), pose de combate legível a 48–64px na run. Detalhe fino que some
  em tamanho pequeno é cortado.
- **Contorno forte**: outline escuro contínuo em volta do sprite (o que mais
  separa do estilo anterior, pintado fotorrealista sem contorno).
- **Paleta**: fundo/cenário escuro e dessaturado (azul-petróleo, marrom,
  cinza frio); personagem com **uma cor de acento saturada por classe**
  (Marauder vermelho-tatuagem, Duelist carmesim, Ranger verde, Shadow
  roxo/azul, Witch azul elétrico, Templar vermelho/branco, Scion azul royal).
- **Luz**: rim light quente de um lado, sombra fria do outro; brilho só em
  arma/magia/olhos. Cenário com vinheta e luz pontual (tocha/lua), centro
  mais escuro pra loot/inimigo ler.
- **Cenário por ato = bioma com cor própria** (regra Dead Cells): Ato 1 costa
  azul-cinza, 2 floresta verde, 3 Sarn ocre/esgoto, 4 mina vermelho-escuro,
  5 Oriath roxo imperial, 6–10 revisitados = mesma família mais escura/
  corrompida, mapas = pedra arcana roxa. Tile de chão pintado, sem costura
  visível, contraste baixo no chão.
- **O que NÃO muda (réplica PoE)**: identidade de cada classe (roupa, arma,
  cabelo, tatuagem do Marauder, tabardo do Templar, vestido azul da Scion),
  nomes/temas/bosses dos atos, layout e símbolos da UI, ícones de gema/
  currency da biblioteca.
- **Pipeline**: gerar folha em fundo sólido, fatiar, chroma/luma pra alpha,
  contorno reforçado no pós, exportar WebP altura 320 (personagem) e tile
  512 (chão). Arquivos versionados `player-<classe>-v2.webp` /
  `ground-act<N>.webp`, fallback pros antigos se faltar.

## Correção 2026-12-22 (reprovação do Bruno no print da run)
- **Personagem v2 rejeitado**: modelo PoE perfeito mas realista demais.
  Critério v3 (obrigatório): proporção exagerada ~4 cabeças, cabeça/mãos/arma
  grandes, cel shading 2–3 tons, pincelada visível, contorno preto grosso,
  cor saturada, ZERO render realista/fotorrealista. Arquivos
  `player-<classe>-v3.webp` (run, seleção, criação, hub, ascendência).
- **Chão cortado rejeitado**: tile 512 repetido denunciava faixas verticais.
  Tiles `ground-*.webp` processados seamless (blend toroidal sin²/cos² de 4
  cópias deslocadas de meio tile; espelho foi testado e virou caleidoscópio).
  Pattern escala 1.35 + manchas suaves e props (pedra/osso/planta/poça) por
  hash de mundo quebrando repetição. Teste 1920x1080 sem faixa/costura.

## Estudo do trailer Death Must Die (referência do Bruno, 2026-12-22)
Fonte: GIF trailer (moddb, via share.google) + gameplay/reviews. Frames descritos:
horda de esqueletos em arena top-down escura azul-cinza, herói pequeno no
centro cercado, raios/fogo luminosos saturados cortando a tela, loot brilhando
sobre chão quase preto, HUD mínimo nas bordas.
- **Herói**: ~1/12 da altura da tela na run, proporção adulta ~6 cabeças,
  pixel art HD detalhada (clusters de pixel, NÃO chibi/anime, NÃO cel
  chapado), cores contidas/dessaturadas, contorno escuro fino, um acento
  luminoso (arma/magia). Silhueta lê pelo contraste com o chão, não pelo tamanho.
- **Inimigos**: mesmo pixel detalhado, osso/cinza/ferrugem dessaturados,
  olhos brilhantes como único acento; elite/boss maiores e mais escuros.
- **Chão/arena**: muito escuro, textura fina de pedra/terra em escala pequena,
  props esparsos, vinheta forte; nada de laje grande clara competindo.
- **Efeitos**: o elemento mais saturado da tela — glow aditivo branco no
  núcleo + cor do elemento, trilhas luminosas; dano/loot legíveis no caos.
- **HUD**: mínimo, bordas; o mundo domina.

### O que estava fora no v3 e correção v4
- v3 era chibi anime (~4 cabeças, rosto fofo, cel shading) e herói de 126px
  na run — grande e fofo demais. v4: 7 jogáveis pixel HD ~6 cabeças, cores
  contidas, acento luminoso; herói na run 126→88px.
- Inimigos antigos eram render pintado claro (brightness 1.7). Novos
  enemy-*-v2 pixel detalhado dessaturado, olhos brilhantes, aspecto
  preservado (sem achatar), elite/boss maiores.
- Chão: escala do tile 1.35→0.92 (textura mais fina) e véu escuro
  .28→.44, aproximando do chão quase preto do trailer.
- Efeitos: projétil com glow aditivo ('lighter') 44→60px, núcleo branco.

## Espalhamento v4 aprovado (2026-12-22, "isso curti, faz nesse estilo")
- Animação procedural sobre sprite estático: herói bob/lean/squash por fase de
  movimento + flip por direção, flash de ataque (silhueta + glow do elemento),
  rastro de dash (ghosts da silhueta); inimigos bob/lean/flip por fase própria.
- Aliados pixel HD gerados em folha (zumbi, esqueleto, golem, totem, trap,
  espectro) + variantes tintadas (spirit, reaper, guardian, skitterbot,
  relic, clone, minion): `ally-<kind>.webp`, substituem emoji na run.
- Bosses por ato: geração da folha de bosses foi BLOQUEADA pela ferramenta de
  imagem; variantes programáticas dos sprites pixel existentes (silhueta/cor/
  acessório distintos: Brutus largo ferrugem+ganchos, Vaal golem vermelho,
  Dominus dourado+halo, Malachai chifres, Kitava largo+chifres+mandíbula,
  Tsoagoth garras, Arakaali pernas, Solaris/Lunaris metade fogo/gelo,
  Trindade três figuras, Izaro dourado+disco solar) `boss-<nome>.webp`.
  Regenerar arte própria quando a ferramenta permitir.
- Ícones de classe: busto recortado do sprite v4, pixelizado, fundo escuro.
- Fundos login/criação `*-bg-v2.webp`: mesma composição/layout PoE,
  pixelizados, escurecidos, dessaturados, vinheta (clima DMD).
- Efeitos: linhas/novas/arcos com glow aditivo núcleo branco, morte com
  dissolve do sprite + glow, loot currency/gema com beam discreto + glow.
  Performance: sprites pré-carregados, glow em cache, caps mantidos.

## v5 — identidade réplica fiel (2026-12-22, Bruno: v4 bonito mas não parecido)
Gerados a partir das referências `personagem-*.png`, estilo DMD mantido.
Traços obrigatórios conferidos um a um:
- Marauder: cabelo longo castanho, sem barba, tatuagem espiral vermelha
  metade do rosto/braço direito/peito, peito nu, cinto dourado ornado,
  saia de pele, martelo de pedra. (NÃO careca, NÃO machado.)
- Duelist: cabelo escuro ondulado médio, barba rala, camisa vermelha de
  botão manga dobrada, calça preta, rapieira guarda de cesto vermelha/dourada.
- Ranger: bob loiro curto bagunçado, top de couro marrom com faixa diagonal,
  arco curvo alto + adaga. (Sem manto verde/capuz.)
- Shadow: pálido, cabelo preto curto, peito nu com alças, tatuagem zigzag
  azul no abdômen, pano na cintura com chaves, botas altas, adaga.
  (Sem máscara/capuz.)
- Witch: cabelo longo liso escuro, pálida, vestido preto curto rasgado,
  renda bege nos ombros/peito, varinha-adaga dourada fina.
- Templar: velho careca, barba branca, peito nu, pano listrado claro
  diagonal + saia amarrada, cajado alto, descalço com faixas no tornozelo.
  (Sem tabardo/armadura.)
- Scion: cabelo loiro longo, roupa azul royal, faixa branca diagonal,
  colar dourado, franja dourada, rapieira + chama azul na mão.
Arquivos `player-<classe>-v5.webp` (run/seleção/criação/hub/ascendência);
ícones `icon-<classe>.webp` refeitos do busto v5.

## Restante no estilo v5 aprovado (2026-12-22, "show de bola pode aplicar ao restante")
- Inimigos por ato `enemy-act1..10.webp` identidade PoE: zumbi da costa,
  macaco da selva, blackguard de Sarn, demônio do pesadelo, cultista de
  Kitava, caranguejo, aranha venenosa, zelote de Solaris, fantasma de
  Oriath, bruto de Kitava. Elite usa o sprite do ato maior; fast = esqueleto.
  Mapa/lab reusam por tier/ato 3.
- Bosses arte PRÓPRIA `boss-<nome>-v2.webp` (folha gerada sem bloqueio desta
  vez): Brutus ganchos/correntes, Vaal Oversoul golem vermelho, Dominus halo,
  Malachai chifres/coração, Kitava mandíbula, Tsoagoth caranguejo, Arakaali
  pernas de aranha, Solaris/Lunaris fogo/gelo, Trindade, Izaro disco solar.
- Ascendências `asc-<nome>.webp` ×21: busto v5 da classe + anel/medalhão com
  cor e emblema próprios (escudo, chama, caveira, olho, sol, adaga...),
  sem hue-rotate genérico.
- Props por ato `prop-act1..10.webp`: navio encalhado, árvore, ruína de Sarn,
  cristais da mina, cabeça de estátua de Oriath, carapaça/coral, ovos de
  aranha, altar sol/lua, vitral quebrado, totem de Kitava — esparsos por
  célula de mundo 900px, alpha .5, chão seamless mantido.
- Fundos `login-bg-v3`/`creation-bg-v3`: lineup v5 das 7 classes composto no
  login (logo/layout mantidos); criação mantém sprites v5 clicáveis.
- Aliados v2: zumbi/esqueleto/espectro novos, golem por elemento
  (flame/ice/lightning/stone conforme a gema), totem ancestral de madeira.
- Franja magenta do chroma removida (despill) em todos os sprites novos.
