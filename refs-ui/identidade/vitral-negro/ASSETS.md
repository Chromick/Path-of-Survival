# VITRAL NEGRO — biblioteca de assets reutilizáveis

Método (Bruno, 2027-01-01): criar sprites/elementos primeiro, armazenar,
reusar nas telas seguintes. Uma tela por vez, com comparação lado a lado
contra a imagem aprovada e avaliação do Bruno antes da próxima.

## Onde fica cada coisa
- `app/public/vitral/` — imagens/SVG servidos (`/vitral/...`)
- `app/src/components/vitral.jsx` — componentes React (`VitralLogo`,
  `VitralLogoStacked`, `VnPanel`, `VnDivider`, `Emblema`, `Caco`, `Cantos`,
  `RosaceaPool`, `PortraitFrame`, `CharCard`, `ActionButton`, `ResourceBar`,
  `StatDiamond`, `vnClassColor`, tokens `VN`, `VitralLogoInline`,
  `ClassPool`, `LightBeam`, `AttrSeal`, `ClassPlate`, `AttrBar`,
  `CrossButton`, `BackChip`)
- `app/src/index.css` — tokens `--vn-*` e classes `.vn-panel`, `.vn-input`,
  `.vn-btn-primary`, `.vn-btn`, `.vn-divider`, `.vn-gold-text`, `.vn-font`,
  `.vn-card` (cor via `--vn-card`), `.vn-chip`, `.vn-xpbar`, `.vn-action`
  (`-play` rubi/`-create` teal/`-delete`), `.vn-bar`, `.vn-key`, `.vn-diamond`,
  `.vn-plate`, `.vn-attrbar`, `.vn-cross`, `.vn-backchip`, `.vn-nameinput`

## Paleta (tokens)
| Token | Hex | Uso |
|---|---|---|
| `--vn-lead` | `#0a0a0f` | chumbo: linhas, moldura externa |
| `--vn-ink` | `#07080d` | fundo quase preto |
| `--vn-gold` | `#d4af37` | ouro principal, filetes, lettering |
| `--vn-gold-light` | `#ffe9a8` | brilho do ouro, foco, hover |
| `--vn-gold-dark` | `#8a6d1f` | sombra do ouro, gradiente |
| `--vn-ruby` | `#c1273a` | vidro rubi (esquerda/força) |
| `--vn-ruby-light` | `#ff5a4e` | brilho rubi |
| `--vn-teal` | `#1b7a6e` | vidro teal (direita/inteligência) |
| `--vn-teal-light` | `#5ff2dd` | brilho teal, links |
| `--vn-parchment` | `#e8dcc0` | texto principal |
| `--vn-muted` | `#a99a78` | texto secundário |

Gradiente de ouro do lettering/botão: `#fff3c4 → #ffe9a8 → #d4af37 → #9a7a24`.
Tipografia: serifada clássica (`Palatino Linotype`, Palatino, Georgia) —
sem baixar fonte; títulos em caixa alta com letter-spacing largo.

## Assets prontos
| Arquivo | O que é | Reuso |
|---|---|---|
| `bg-catedral.webp` (2048×1152) | placa de fundo: catedral, sol partido rubi/teal, estátuas, candelabros, chão losango reflexivo, sem texto/UI | login, seleção, criação, hub |
| `emblema-sol-partido.svg` | losango rubi/teal com estrela de ouro e pingente | logo, loading, favicon, selos |
| `caco.svg` | caco losango rubi→teal com moldura de ouro | topo de painel, marcadores, raridade |
| `divisor.svg` | linha de ouro com losango central | sob logo, separadores |
| `canto-moldura.svg` | canto de moldura com cacos rubi/teal (espelhar p/ 4 cantos) | painéis, janelas, tooltip |
| `chao-losango.svg` | tile de chão isométrico 128×64 | arena, fundos, padrões |
| `feixe-luz.svg` | feixe de luz translúcido (tingir via CSS/opacity) | criação, altar, destaques |
| `poca-rosacea.svg` (860×240) | poça de luz em rosácea: elipse iso 2:1, cunhas rubi/teal/ouro, chumbo, sol partido no centro | seleção, criação, altar |
| `moldura-retrato.svg` | moldura overlay de retrato: cantos-caco rubi/teal/ouro, losango no topo (estica) | card de personagem, criação, hub |
| `card-caco.svg` (600×160) | textura de vidro em losangos de chumbo + brilho diagonal (sob a cor da classe) | cards, botões JOGAR/CRIAR |
| `poca-luz.svg` (860×240) | poça de luz neutra branco/ouro (tingir via filter/opacity; cor exata = componente `ClassPool`) | criação, altar, destaques |
| `selo-atributo.svg` (80×80) | selo-losango ouro/chumbo com cacos rubi/teal (ícone por cima via `AttrSeal`) | placa de classe, atributos, raridade |

## Medidas da imagem alvo do login (2048×1152) e regra de escala
Tela escala por `s = min(1, altura/1152, largura/1500)`, mínimo 0,52 —
em 1920×850, s≈0,74 e nada corta.
- Logo: `VITRAL` ~54px, tracking 0,42em, emblema ~118px sobre o centro;
  `NEGRO` ~118px; divisor ~540px; subtítulo 17px, tracking 0,52em.
- Painel: 610px de largura (≈30% da imagem), padding lateral 58px,
  topo 34px; caco de 74px vazando −40px no topo centro.
- Título do painel 19px tracking 0,34em entre linhas de ouro.
- Inputs 54px de altura, fonte 21px, ícone 26px a 18px da esquerda,
  texto começa a 58px; olho à direita.
- Linha lembrar/esqueci 18px; botão primário 62px, fonte 27px,
  tracking 0,34em; divisor "ou" 16px; secundários 56px, fonte 20px,
  gap 18px; rodapé do painel 15px.
- Espaçamentos: 26/18/16/24/20/18/14/20px entre blocos (tokens
  `--vn-space-1..5`: 6/12/18/26/38).
- Cantos da tela: © esquerda, versão/build direita, 17px, margem 34/26px.

## Medidas da imagem alvo da seleção (2048×1152) e regra de escala
Tela escala por `s = min(1, altura/1152, largura/1900)`, mínimo 0,5 —
em 1920×850, s≈0,74 e nada corta (conferido em render real).
- Logo empilhada topo esquerdo: emblema ~196px, `VITRAL` ~104px,
  `NEGRO` ~46px tracking 0,62em entre linhas, subtítulo 21px.
- Herói ~620px de altura sobre poça-rosácea ~940×262px; card de
  informações 520px (nome 40px, classe 27px, barras Vida/Essência 24px,
  ato 22px) + atributos FOR/DES/VIT/INT 36px e 4 losangos de 62px.
- Painel direito 640px (≈31% da imagem), padding 34px; título 27px
  tracking 0,3em + contador `N / 6`; cards-caco 152px de altura
  (retrato 132px com moldura, nome 35px, classe 26px na cor do vidro,
  chip `Nv.` 21px, XP segmentada 10 casas), gap 18px, rolagem interna.
- Botões JOGAR/CRIAR NOVO 88px, EXCLUIR 74px, gap 18px; dicas
  ENTER/DEL com tecla `.vn-key` 18px. Rodapé 19px: versão · dica · conta.
- Cor de vidro por classe (`vnClassColor`): Quebra-Vitral rubi,
  Vigia da Luz ouro, Tecelã de Cacos teal; antigas: Duelist laranja,
  Templar ouro velho, Shadow violeta, Scion azul.

## Medidas da imagem alvo da criação (2048×1152) e regra de escala
Tela escala por `s = min(1, altura/1152, largura/1900)`, mínimo 0,5 —
em 1920×850, s≈0,74 e nada corta (conferido em render real 2048×1152
e 1920×850: nome + ATRAVESSAR visíveis nos dois).
- Voltar topo esquerdo + `CAPÍTULO I / A CATEDRAL PARTIDA`; logo central:
  emblema ~128px sobre `VITRAL` pergaminho + `NEGRO` rubi ~76px,
  divisor com `CRIAR PERSONAGEM` 21px tracking 0,42em.
- 3 heróis ~508px (selecionado ~568px) sobre poças de luz ~566px na cor
  da classe (rubi/ouro/teal), feixe na selecionada; placas de nome
  ~330px+ com selo-losango 64px, nome 31px, subtítulo colorido 19px
  (FORÇA BRUTA/PRECISÃO LETAL/MAGIA DOS FRAGMENTOS).
- Painel direito 620px (≈30% da imagem), padding 34px: retrato 116px
  com moldura, nome da classe 34px, título colorido, 3 traços com ícone;
  HISTÓRIA 19px; ATRIBUTOS 5 barras (Força/Destreza/Vigor/Inteligência/
  Sorte, valor 1–10 derivado dos atributos reais de início);
  HABILIDADES INICIAIS 3 caixas 58px (gema ativa + suporte reais com
  tooltip + Eco de Assinatura); chips arma/armadura; liga
  Standard/Hardcore/SSF; nome 56px com dado aleatório; ATRAVESSAR
  dourado 62px (desabilitado até nome válido de 2–24 letras).
- Rodapé: `ESC Voltar`, `1–3 Trocar classe`, frase central. Teclas:
  1/2/3 trocam classe, ESC volta, Enter cria.

## Estado
- [x] Login (comparação em `comparacao-login.webp`) — aprovado pelo Bruno
- [x] Seleção de personagem (comparação em `comparacao-selecao.webp`) —
  aprovado pelo Bruno
- [x] Criar novo personagem (3 classes, comparação em
  `comparacao-criacao.webp`) — aguardando avaliação

## Sprites das 3 classes iniciais
- Fonte Tecelã de Cacos (2027-01-01, Bruno: fora do estilo dos outros):
  `media-generation-create-one-new-full-body-game-0-7c6ac100-e480-4504-8c41-041bd57f08bf.webp`
  (gerada usando Quebra-Vitral/Vigia como referência, fundo magenta chroma).
- Processada: chroma removido sem fringe magenta, normalizada no padrão
  das outras — canvas 240×360, corpo 300px, cabeça y40, pés y340.
- Arquivos em uso: `app/public/sprites/player-witch-v5.webp` (criação,
  seleção, hub, run, árvore), `app/public/icon-witch.webp` (busto
  130×130) e cópia de biblioteca `app/public/vitral/tecela-de-cacos.webp`.
- Conferência lado a lado: `comparacao-3-classes.webp`.

## Personagens aprovados (2027-01-01, Bruno: "gostei desses personagens")
- Fontes fundo preto em `personagens/media-generation-extract-*.webp`
  (Quebra-Vitral rubi/martelo, Vigia da Luz ouro/arco, Tecelã teal/cajado).
- Processados: fundo preto removido por flood-fill da borda + rampa de
  alpha na transição e descontaminação (sem halo), canvas igual
  800×960, corpo 900px, pés y935, centro pelo bbox.
- Arquivos: `app/public/vitral/quebra-vitral.webp`, `vigia-da-luz.webp`,
  `tecela-de-cacos.webp` + bustos 256×256 `icon-quebra-vitral.webp`,
  `icon-vigia-da-luz.webp`, `icon-tecela-de-cacos.webp`.
- Uso via `classArt()`/`classIcon()` em `engine/vitral.js`: criação,
  seleção, hub, zona (flip por direção mantido, altura 118px), árvore,
  retrato da run e ClassIcon. Classes antigas mantêm sprite/ícone delas.
- Folha de conferência: `personagens/folha-personagens.webp`;
  comparativo telas: `comparacao-personagens.webp`.

## Progressão visual por nível (2027-01-01, ideia do Bruno)
- Começa mais normal, sem tanta armadura; o vitral se fecha sobre o
  personagem conforme o nível: **estágio 1 nv.1–9, estágio 2 nv.10–29,
  estágio 3 nv.30+** (armadura completa = personagens aprovados).
- Fontes fundo preto em `personagens/media-generation-same-*.webp`
  (Quebra/Vigia/Tecelã e1/e2), processadas igual ao estágio 3:
  flood-fill da borda + rampa de alpha, canvas 800×960, corpo 900px,
  pés y935.
- Arquivos: `app/public/vitral/{quebra-vitral,vigia-da-luz,tecela-de-cacos}-e1.webp`
  e `-e2.webp` + bustos `icon-*-e1/e2.webp` 256×256.
- Uso: `classArt(classe,nivel)`/`classIcon(classe,nivel)`/`visualStage(nivel)`
  em `engine/vitral.js`. Criação mostra estágio 1 com dica "o visual
  evolui nos níveis 10 e 30"; seleção/hub/zona/árvore pelo nível real;
  ao cruzar nv.10/30 na zona, sprite troca na hora com aviso
  "O vitral se fecha sobre você".
- Classes antigas preservadas não têm estágio (sprite delas sempre).
- Folha 3×3: `progressao-visual.webp`.
- Futuro (Bruno): peças de equipamento equipadas compõem o visual do
  personagem — muitos assets, não agora; por enquanto progressão é
  por nível.

## NPCs Padre e Destino (2027-01-02)
- Fontes fundo preto em `personagens/media-generation-extract-only-the-old-priest-*.webp`
  e `media-generation-recreate-the-destiny-villain-*.webp`.
- Processados igual aos heróis: fundo preto removido, canvas 800×960,
  pés y935. Arquivos: `app/public/vitral/padre.webp`, `destino.webp`
  + bustos 256×256 `icon-padre.webp`, `icon-destino.webp`.
- Uso: `NPC_ART`/`PRIEST_DIALOGUE` em `engine/vitral.js`; Padre é NPC
  clicável no hub/refúgio com diálogo curto (véu, paixão vs amor,
  Destino administra a fé, discernimento); Destino aparece como
  presença/teaser no diálogo, ainda não é chefe jogável.
- Folha de conferência: `personagens/folha-padre-destino.webp`.

## Onda assets história (2027-01-02)
- Inimigos 800x960 alpha: inimigo-demonio-cacos, inimigo-acolito-sangue, inimigo-elite-imbuido, inimigo-espectro-fios. Zona: elite=imbuído, caster=acólito, fast=espectro, demais=demônio.
- Chefes: chefe-odio, chefe-paixao, chefe-equilibrio; campanha/mapas ciclam por ato/tier.
- NPCs: padre, destino, mercador (hub clicável), sacerdote-sangue (biblioteca).
- Props/banners: prop-bau, prop-bancada, prop-waypoint, banner-quebra-vitral/vigia-da-luz/tecela-de-cacos.
- Ícones 512: gema-rubi/ouro/teal, frasco-vida/essencia, moeda-caco, amuleto-sol-partido.
- T-pose alpha 1200x960 em tpose/*-tpose-alpha.webp: 3 heróis estágio3, padre, destino, 4 inimigos. Ressalva: Quebra saiu A-pose diagonal, regenerar antes rig.
- Pipeline animação futura: T-pose limpa -> recorte peças (cabeça/torso/braços/pernas/capa) -> pivôs -> idle respiração, walk bob/pernas, attack arco arma, hit flash/recuo; sprites atuais frontais sem animação desenhada.
