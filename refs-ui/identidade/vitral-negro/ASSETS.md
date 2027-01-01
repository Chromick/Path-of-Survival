# VITRAL NEGRO — biblioteca de assets reutilizáveis

Método (Bruno, 2027-01-01): criar sprites/elementos primeiro, armazenar,
reusar nas telas seguintes. Uma tela por vez, com comparação lado a lado
contra a imagem aprovada e avaliação do Bruno antes da próxima.

## Onde fica cada coisa
- `app/public/vitral/` — imagens/SVG servidos (`/vitral/...`)
- `app/src/components/vitral.jsx` — componentes React (`VitralLogo`,
  `VnPanel`, `VnDivider`, `Emblema`, `Caco`, `Cantos`, tokens `VN`)
- `app/src/index.css` — tokens `--vn-*` e classes `.vn-panel`, `.vn-input`,
  `.vn-btn-primary`, `.vn-btn`, `.vn-divider`, `.vn-gold-text`, `.vn-font`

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

## Estado
- [x] Login (comparação em `comparacao-login.webp`) — aguardando avaliação
- [ ] Seleção de personagem — só após aprovação do login
- [ ] Criar novo personagem (3 classes) — idem
