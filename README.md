# Path of Survival

Jogo de navegador que mistura **Path of Exile + Vampire Survivors**: equipamento e baú
permanentes entre runs, gemas de habilidade/suporte ganhas durante a run, árvore de
passivas e atributos no estilo PoE.

**Jogar:** abra o `index.html` no navegador (sem instalar nada) ou jogue online: https://path-of-survival.vercel.app

## Regras do jogo
- Equipamento é contínuo pra todas as runs; gemas são ganhas na run.
- Fim da run: leve **1 gema ativa que pegou na run** pra bolsa; comece com no máximo
  **3 ativas** soquetadas no equipamento (arraste pro soquete no inventário).
  As ligações da peça definem quantos suportes cada ativa aceita.
- Nível máximo 100. O score da run é o XP do personagem: após cada chefe, encerre
  bancando 100% ou continue mais fundo (score +40%); morrer banca 50% e pune 10%
  do XP do nível atual, sem descer de nível.
- Ascendência escolhida no nível 33; 2 pontos em 33/55/68/75, como nos labirintos do PoE.
- Quality de gema até 20%, com melhorias por raridade caindo na run.

## Dados sincronizados com o PoE de verdade
Dados versionados pelo patch do Path of Exile 1 (atual: **3.30.0 Covens of Umbra**):
542 gemas ativas, 259 suportes, 453 currencies, 15 stash tabs, 7 classes/21 ascendências
e a **árvore de passivas exata** (2.156 nós, posições e conexões reais) convertida do
[Path of Building](https://github.com/PathOfBuildingCommunity/PathOfBuilding)
(`src/TreeData/3_30/tree.lua` → `tools/convert-pob-tree.py` → `src/tree-data.js`).
Saiu patch novo: re-extrair e regenerar.

## Estrutura
- `index.html` — jogo completo em um arquivo (gerado de `src/`)
- `src/` — head/CSS, dados embutidos, árvore, lógica
- `data/` — extrações da wiki e da árvore em JSON
- `tools/` — conversores
- `GDD.md` / `ESTADO.md` — design e estado do projeto

Projeto de fã, sem afiliação com a Grinding Gear Games.
