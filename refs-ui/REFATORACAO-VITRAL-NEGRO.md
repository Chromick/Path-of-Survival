# Refatoração Vitral Negro — não é mais survival (2027-01-01)
Pedido Bruno: refatorar, manter ideias.

## Mantém (ideias boas)
3 classes próprias, build profunda, gemas ativas/suporte em soquetes ligados, árvore sol partido, loot/craft/moedas, inventário encaixe, baú, frascos, ascendência, atos→mapas, chefes, Eco de Assinatura, identidade vitral iso 2,5D, biblioteca de elementos.

## Sai / muda (survival)
- Horda infinita por tempo e spawn contínuo -> zonas exploráveis com packs, objetivos e saída.
- Skills automáticas mirando sozinhas -> skills manuais (mouse/teclas), movimento WASD ou clique.
- Level-up 1 de 3 a cada nível da run -> XP de personagem, gema sobe de nível usando, recompensa de quest/chefe.
- Score/banking 100/75/50 e profundidade -> progresso de campanha/mapa, portal, morte com penalidade XP.
- Arena única -> mapas/zonas com layout, paredes, portas, NPC/mercador, waypoint.

## Fases propostas
1. Fundação: separar motor em zona/combate/UI, save compatível, tela criar personagem.
2. Fatia jogável: 1 zona iso explorável, packs, chefe, loot, portal, HUD manual.
3. Campanha: atos curtos próprios, quests, NPCs.
4. Endgame: mapas (analisar vídeo guardado SzmxAs0z0og), atlas próprio.
5. Telas restantes no método imagem->elementos->lado a lado.

## Fase 1+2 entregue (fatia jogável)
- Campanha (atos) e mapas entram numa zona iso finita explorável: packs posicionados, elite abre a porta do chefe, chefe abre o portal, waypoint na entrada. Sem horda infinita/tempo, skill automática, level-up 1-de-3 ou score/banking no caminho principal. Modos especiais antigos seguem no motor dormente (Run.jsx), save intacto.
- Controles: WASD move (direção de tela), mouse mira, clique skill principal, Q/R/T outras skills das gemas equipadas (W é movimento), F Eco de Assinatura (remapeado do R), E pegar loot/sair, Espaço dash, 1-5 frascos, V voltar ao refúgio.
- XP de personagem por kill, loot no chão pego com E pro inventário, morte mantém loot e perde 10% do XP do nível atual (sem deslevelar). Vencer ato desbloqueia o próximo (Kitava 5/10 mantido); mapa consome o item, usa mods/tier e desbloqueia tier/Atlas.
- Vídeo de mapas guardado ainda não analisado.

## Ideias Two Brothers (GDD 2020, Drive "Anotações Two Brothers")
Guardado a pedido do Bruno 2027-01-01. Fonte: documento dele com o irmão, última edição 2020-06-26.
- Tutorial campanha até lvl 5 libera habilidades/multiplayer -> adaptar: intro curta campanha libera sistemas aos poucos.
- Modos Campanha/Brawl/MOBA -> campanha+mapas é o núcleo; Brawl/MOBA só futuro/modo separado se ele pedir.
- 4 países/facções com bônus, drop e batalhas semestrais -> adaptar como 4 ordens/casas do vitral (rubi/ouro/teal/+1), bônus atributo/drop, escolha na criação ou hub.
- Ranking por pontos/seasons recompensa todos -> mapas com ranking local/season futura.
- Counter Hit defender no momento exato, 3 modos (Ataque/Defesa/Ataque Defensivo) -> mecânica assinatura candidata, testar fatia depois Eco.
- Gemas especiais com níveis (Indestrutível, Reflexo, Regeneração, Crítica, Contragolpe, Irritada) -> gemas únicas raras do Vitral, não substituir sistema soquetes.
- Classes Cientista/Assassino/Caçador/Brigão/Sobrevivente/Patriota -> inspiração desbloqueios futuros além das 3 iniciais.
- Seleção de país primeira abertura, Brasil pós-guerra recursos -> inspiração lore/facção, não copiar literal sem decisão dele.
