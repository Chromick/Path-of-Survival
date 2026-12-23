# XP — personagem (passiva) x run

Pedido do Bruno (2026-12-22): nível da run está bom; XP que upa o personagem/
passiva tem que ser menor e fixa por monstro, estilo PoE, porque no survival
mata-se muito mais bicho que no jogo original.

## Como é no PoE (pesquisa)

- XP total pra nível 100: **4.250.334.444**. Exemplos: nível 2 = 525,
  10 = 61.693, 20 = 843.709, 50 = 54.607.467, 68 = 304.972.236,
  80 = 855.129.128, 90 = 1.934.009.687, 99→100 sozinho = 317.515.914.
  (poedb.tw/Experience)
- XP base por monstro cresce com o nível do monstro: nível 13 ≈ 297,
  23 ≈ 1.013, 33 ≈ 2.235, 45 ≈ 4.415 — bem aproximado por `1,02 × L^2,2`.
- Raridade multiplica (mágico/raro/único rendem várias vezes o normal).
- Penalidade por diferença de nível: zona segura = `3 + nível/16`; fora dela
  o multiplicador cai rápido (mínimo 1%), e área acima de nível 70 conta como
  nível efetivo menor (T16/ml83 ≈ 77,5). Nível 95+ tem penalidade extra.
- Morte perde % da XP do próximo nível (0% Atos 1–5, 5% Atos 6–10, 10% mapas),
  sem descer de nível.

## Como ficou aqui

Dois trilhos separados:

1. **Nível da run** (escolhas de gema/atributo): inalterado — orbes de XP dos
   monstros, `xpNext = 6 + nível×4,2`. Ritmo que o Bruno aprovou.
2. **XP de personagem** (passiva): acumulada por kill na run e bancada no fim
   (boss 100%, portal 75%, morte 50% + punição de 10% do nível, sem descer).
   Score virou só placar, não banca mais XP.

Fórmula por kill (`charXpForKill` no engine):

```
base = round(1,02 × nívelDoMonstro^2,2)      // tabela PoE
× raridade: comum/rápido 1 · tanque 1,6 · elite 4 · boss 15
÷ 340                                          // divisor de densidade do survival
× penalidade PoE se personagem muito acima do monstro (farmar ato baixo ≈ 0)
× taper endgame acima do nível 50: ÷ (1 + ((nível−50)/12)²)
× (1 + 0,4 × profundidade)                     // arriscar após o boss paga mais
```

A curva de nível do personagem continua a comprimida do jogo
(`90·n^1,9 + 2,2·n^2,7`, total ~1,09M até o 100) — trocar pela curva real do
PoE exigiria reescalar todo save e o ganho por run não acompanharia, porque a
campanha aqui são 10 runs curtas, não ~5h de atos. O que foi trazido do PoE é
a lógica de ganho por monstro.

## Ritmo estimado (só kills comuns, sem repetir ato)

| Ato | ml | kills est. | XP da run | nível ao fim |
|-----|----|-----------|-----------|--------------|
| 1 | 13 | 400 | ~340 | 2–3 |
| 2 | 23 | 450 | ~1.340 | 5 |
| 3 | 33 | 500 | ~3.290 | 8 |
| 4 | 40 | 550 | ~5.520 | 12 |
| 5 | 45 | 600 | ~7.800 | 15 |
| 6 | 51 | 620 | ~10.620 | 19 |
| 7 | 57 | 650 | ~14.220 | 23 |
| 8 | 63 | 680 | ~18.540 | 27 |
| 9 | 68 | 700 | ~22.580 | 31 |
| 10 | 72 | 720 | ~26.340 | 36 |

Elites/boss somam um pouco mais. Antes: a primeira run bancava ~1.600 de
score como XP e o personagem saía do Ato 1 nível ~6.

Endgame (mapa T16, ml83, ~800 kills): nível 60 ≈ 23k XP/run (~1,5 nível),
70 ≈ 10,5k (~0,7), 80 ≈ 5,4k (~0,3), 90 ≈ 3,3k (~0,15), 99 ≈ 2,2k (~0,09).
90→100 leva dezenas de runs — grind estilo PoE, sem travar a campanha.
