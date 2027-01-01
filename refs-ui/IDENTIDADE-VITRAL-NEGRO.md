# VITRAL NEGRO — identidade própria (escolhida por Bruno, 2027-01-01)

Referência: `refs-ui/identidade/media-generation-...-70173547-....webp`, painel 5.
Sem "Survivor", sem "Path of": o nome é **VITRAL NEGRO**.

## Motivo
Sol partido em vitral de catedral negra: círculo solar quebrado em cacos
geométricos, luz colorida caindo em losangos no chão. Cada sistema ganha um
caco: rubi = vida/perigo, teal = mana/arcano, ouro = recompensa/raridade.
O Eco de Assinatura é a luz atravessando o vitral — motivo e mecânica são
a mesma coisa.

## Paleta
- Preto de chumbo `#0a0a0f` (fundo, linhas do vitral)
- Ouro `#d4af37` / claro `#ffe9a8` (moldura, recompensa, foco)
- Rubi `#c1273a` (vida, perigo, chefe)
- Teal `#1b7a6e` / claro `#7fe0c8` (mana, arcano, cura)
- Pedra de catedral `#23202a`–`#3a3548` (chão, painéis)

## Tipografia
Display geométrica de catedral (serifada afiada, tracking largo, caixa alta)
nos títulos/logo; texto corrido na serifada atual (Georgia/Palatino) por
legibilidade. Logo desenhada em código (SVG): sol partido + VITRAL / NEGRO.

## Materiais de UI
Moldura de chumbo com filete de ouro, cantos em losango (caco), painéis de
pedra escura com brilho de vitral discreto nos cantos. HUD continua limpa
(regra do Bruno): identidade entra em moldura/cor, nunca em mais texto.

## Regras isométrico 2,5D
- Projeção dimétrica 2:1: mundo (x,y) → tela ((x−y)/√2, (x+y)/(2√2)).
  Gameplay continua em coordenadas de mundo; só o render projeta.
- Chão em losangos de pedra com juntas de chumbo; luz de vitral (rubi/
  teal/ouro translúcidos) em faixas diagonais sobre os losangos.
- Altura legível: pilares, plataforma com escada e parede com janela de
  vitral desenhados com faces laterais; sombra elíptica sob tudo que vive.
- Profundidade por (x+y): quem está "atrás" desenha antes; prop da frente
  pode cobrir parcialmente (translúcido perto do jogador).
- Movimento WASD/joystick é direção de tela (W = cima da tela), convertido
  pra mundo; minimapa projeta igual.
- Sprites continuam frontais (billboard) nesta fatia — ângulos desenhados
  por direção são etapa futura, declarada.

## O que muda / o que não muda
Muda: nome/logo, paleta/molduras, projeção da run, chão/props, minimapa.
Não muda: sistemas, gemas/suportes, árvore, atos/mapas/mecânicas, Eco de
Assinatura, save (chaves antigas preservadas — personagem continua igual).

## Imagens aprovadas (2027-01-01) — alvo tela a tela
`refs-ui/identidade/vitral-negro/*.webp`: gameplay iso, criação,
inventário/baú e passivas. Bruno: "o jogo tem que ficar assim como na
imagem", inspiração nas mecânicas, não idêntico ao PoE. Ao iniciar,
somente 3 classes: Quebra-Vitral (força), Vigia da Luz (destreza),
Tecelã de Cacos (inteligência); personagens antigos preservados.
Aplicado em ondas: criação 3 classes/poças de luz, gameplay catedral
(rosácea/janelas/caco no inimigo/orbes rubi-teal), inventário santo de
vitral/abas-caco/soquete-joia, passivas Sol Partido (cunhas de vidro,
nós-caco, caminho de ouro; dados/alocação por baixo intactos).
