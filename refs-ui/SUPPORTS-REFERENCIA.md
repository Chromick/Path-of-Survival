# Supports — referência uma a uma (Path of Exile)

Método Bruno (2026-12-22): catálogo ANTES de implementar — para cada support,
o efeito mecânico e **se tem efeito visual** (o que muda visualmente na ativa)
ou se é **só número** (declarado, sem VFX inventado). Awakened e Greater
derivam da base anotando a diferença; exceptional sem correspondente normal
tem entrada própria. Fonte por linha: `poewiki.net/wiki/<Nome>`; exceptional
novos sem base normal: efeito pelo arquétipo do nome, a confirmar em jogo.

**Cobertura: 259/259** de `data/supports.json` ·
**com visual: 221** · **só número: 38**.
Gerado de `app/src/engine/supports.js` por `tools/gen-supports-ref.mjs`
(mesma fonte que o `run.js` executa via `supportMods` — catálogo e código
não divergem; teste em `app/test/supports.test.mjs`).

| tipo | total | com visual | só número |
|---|---|---|---|
| awakened | 38 | 28 | 10 |
| drop-disabled | 1 | 0 | 1 |
| exceptional | 46 | 43 | 3 |
| normal | 174 | 150 | 24 |

## Como ler o visual

- **Repetição**: Multistrike repete a animação do golpe; Spell Echo/Unleash
  repetem a conjuração (eco/selos).
- **Projéteis**: GMP/Volley mais projéteis (leque vs paralelo), Barrage
  rajada sequencial, Arrow Nova nova no impacto, Fork bifurca, Chain arco
  entre alvos, Pierce atravessa, Returning volta.
- **Área**: Increased Area/Pulverise maior, Concentrated menor e densa,
  Melee Splash respingo no alvo, Ancestral Call golpes extras nos vizinhos,
  Spell Cascade áreas deslocadas.
- **Cor/elemento**: Added X tinge rastro/impacto e traz o ailment do elemento;
  conversão troca a cor; Brutality apaga o elemento; Elemental Focus satura
  e apaga o ailment.
- **Entidade**: Multiple Totems/Traps/Cluster/Minefield quantidade;
  Spell/Ballista Totem e Trap Support trocam quem usa a skill; Phantasm/
  Mirage nascem entidade; minion supports mudam aura/comportamento do minion.
- **Ailment/status**: ícone e efeito no alvo (🔥❄⚡☠🩸, blind/maim/flee/stun/
  impale/wither), proliferação salta para vizinhos.
- **Gatilho/entrega**: Cast on X dispara a skill no evento; Blasphemy/Cursed
  Ground/Hextouch/Mark on Hit mudam como maldição/marca chega.
- **Só número**: penetração, crítico, Empower/Enhance/Enlighten, leech,
  raridade/quantidade etc. — sem VFX próprio, declarado linha a linha.

## normal (174)

| nome | req | cor | mult | efeito mecânico | TEM visual? o que muda na ativa | fx | fonte |
|---|---|---|---|---|---|---|---|
| Added Chaos Damage Support | 31 | blue | 120% | +dano de caos adicionado ao acerto | **SIM** — rastro/impacto tingido de roxo-caos; pode envenenar (☠) | element | poewiki.net/wiki/Added_Chaos_Damage_Support |
| Added Cold Damage Support | 8 | green | 120% | +dano de gelo adicionado | **SIM** — rastro azul-gelo; chill/freeze (❄/🧊) mais frequentes | element | poewiki.net/wiki/Added_Cold_Damage_Support |
| Added Fire Damage Support | 8 | red | 120% | +dano de fogo adicionado | **SIM** — rastro laranja; ignite (🔥) mais frequente | element | poewiki.net/wiki/Added_Fire_Damage_Support |
| Added Lightning Damage Support | 8 | blue | 120% | +dano de raio adicionado | **SIM** — rastro azul-branco elétrico; shock (⚡) mais frequente | element | poewiki.net/wiki/Added_Lightning_Damage_Support |
| Additional Accuracy Support | 8 | green | 110% | +precisão (e dano por precisão) | **NÃO — só número** | — | poewiki.net/wiki/Additional_Accuracy_Support |
| Advanced Traps Support | 31 | green | 120% | traps armam/jogam mais rápido, cooldown menor | **SIM** — trap arma visivelmente mais rápido (some o "armando…") | trap-speed | poewiki.net/wiki/Advanced_Traps_Support |
| Ancestral Call Support | 4 | red | 130% | strike também acerta até 2 inimigos próximos | **SIM** — golpes ancestrais extras saltam nos vizinhos do alvo | ancestral | poewiki.net/wiki/Ancestral_Call_Support |
| Arcane Surge Support | 1 | blue | 130% | usar a skill concede Arcane Surge (cast speed/dano) | **SIM** — buff roxo Arcane Surge ao redor do jogador | buff | poewiki.net/wiki/Arcane_Surge_Support |
| Archmage Support | 31 | blue | 100% | custo de mana vira dano de raio adicionado | **SIM** — raios de mana azul-branco no efeito da skill | buff element | poewiki.net/wiki/Archmage_Support |
| Arrogance Support | 31 | red | 220%-201% | aura reserva vida em vez de mana, efeito maior | **SIM** — anel de aura vermelho-sangue (reserva de vida) | aura-mode | poewiki.net/wiki/Arrogance_Support |
| Arrow Nova Support | 8 | green | 150% | flecha vira nova de projéteis ao atingir o alvo | **SIM** — no impacto a flecha explode em nova de flechas | arrow-nova | poewiki.net/wiki/Arrow_Nova_Support |
| Ballista Totem Support | 8 | red | 120% | ataque com arco passa a ser usado por balista | **SIM** — nasce uma balista que atira a skill no seu lugar | entity-convert | poewiki.net/wiki/Ballista_Totem_Support |
| Barrage Support | 38 | green | 200% | projéteis extras em rajada sequencial no mesmo alvo | **SIM** — rajada sequencial concentrada (não leque) | barrage | poewiki.net/wiki/Barrage_Support |
| Behead Support | 38 | red | 130% | executa inimigos com pouca vida (cull) | **SIM** — execução visível: alvo com pouca vida cai de uma vez | execute | poewiki.net/wiki/Behead_Support |
| Blasphemy Support | 31 | blue | 100% | maldição vira aura ao redor do jogador | **SIM** — anel de maldição permanente ao redor; quem entra é amaldiçoado | blasphemy | poewiki.net/wiki/Blasphemy_Support |
| Blastchain Mine Support | 8 | blue | 65% | minas detonam em cadeia, cada uma mais forte | **SIM** — detonação em sequência mina-a-mina com aura de cadeia | mine-mode | poewiki.net/wiki/Blastchain_Mine_Support |
| Blessed Call Support | 31 | red | 115% | strike chama golpe ancestral sagrado extra | **SIM** — golpe dourado extra salta num vizinho | ancestral element | poewiki.net/wiki/Blessed_Call_Support |
| Blind Support | 8 | green | 110% | chance de cegar no acerto | **SIM** — ícone de cegueira; inimigo erra/anda perdido | status | poewiki.net/wiki/Blind_Support |
| Block Chance Reduction Support | 18 | green | 100% | inimigos bloqueiam menos | **NÃO — só número** | — | poewiki.net/wiki/Block_Chance_Reduction_Support |
| Bloodlust Support | 18 | red | 140% | muito mais dano contra inimigos sangrando | **SIM** — lâmina/efeito avermelhado de sangue | element | poewiki.net/wiki/Bloodlust_Support |
| Bloodthirst Support | 31 | red | 140% | dano extra pagando vida / em vida baixa | **SIM** — efeito vermelho-sangue, pulsa em vida baixa | buff element | poewiki.net/wiki/Bloodthirst_Support |
| Bonechill Support | 38 | blue | 130% | chill mais forte; inimigo gelado recebe mais dano de gelo | **SIM** — chill (❄) garantido e chão/osso gelado no alvo | ailment status | poewiki.net/wiki/Bonechill_Support |
| Brutality Support | 38 | red | 140% | só dano físico; sem dano elemental/caos | **SIM** — efeito perde a cor elemental: cinza físico, sem ailment elemental | element | poewiki.net/wiki/Brutality_Support |
| Burning Damage Support | 31 | red | 130% | +dano de queimadura/ignite | **SIM** — ignite (🔥) mais forte e visível no alvo | ailment | poewiki.net/wiki/Burning_Damage_Support |
| Cast On Critical Strike Support | 38 | green | 120% | magia ligada dispara ao critar com ataque | **SIM** — a skill dispara sozinha no crítico (gatilho) | trigger | poewiki.net/wiki/Cast_On_Critical_Strike_Support |
| Cast on Death Support | 38 | green | 0% | magia ligada dispara ao morrer | **SIM** — explosão final da skill ao cair | trigger | poewiki.net/wiki/Cast_on_Death_Support |
| Cast on Melee Kill Support | 38 | red | 120% | magia ligada dispara ao matar com melee | **SIM** — a skill dispara ao matar corpo a corpo | trigger | poewiki.net/wiki/Cast_on_Melee_Kill_Support |
| Cast when Damage Taken Support | 38 | red | 250% | magia ligada dispara ao receber dano acumulado | **SIM** — a skill dispara sozinha quando você apanha | trigger | poewiki.net/wiki/Cast_when_Damage_Taken_Support |
| Cast when Stunned Support | 38 | blue | 100% | magia ligada dispara ao ser atordoado | **SIM** — a skill dispara quando um golpe te atordoa | trigger | poewiki.net/wiki/Cast_when_Stunned_Support |
| Cast while Channelling Support | 38 | blue | 120% | magia ligada dispara enquanto canaliza | **SIM** — disparos periódicos enquanto a canalizada roda | trigger | poewiki.net/wiki/Cast_while_Channelling_Support |
| Chain Support | 38 | green | 140% | projétil encadeia +1 alvo | **SIM** — arco salta do alvo atingido para o próximo | chain | poewiki.net/wiki/Chain_Support |
| Chance to Bleed Support | 1 | red | 120% | chance de bleed + dano físico | **SIM** — sangramento (🩸) frequente no alvo | ailment | poewiki.net/wiki/Chance_to_Bleed_Support |
| Chance to Flee Support | 8 | green | 100% | chance de fazer o inimigo fugir | **SIM** — inimigo vira e foge de você | status | poewiki.net/wiki/Chance_to_Flee_Support |
| Chance to Poison Support | 1 | green | 120% | chance de poison + dano de caos | **SIM** — veneno (☠) empilhando no alvo | ailment | poewiki.net/wiki/Chance_to_Poison_Support |
| Charged Mines Support | 31 | blue | 140% | minas ganham Power Charges (crit) | **SIM** — aura de crit visível ao redor das minas armadas | mine-mode | poewiki.net/wiki/Charged_Mines_Support |
| Charged Traps Support | 31 | green | 120% | traps ganham Frenzy/Power Charges | **SIM** — traps armadas com brilho de charges | trap-mode | poewiki.net/wiki/Charged_Traps_Support |
| Close Combat Support | 18 | green | 140% | mais dano quanto mais perto do alvo | **NÃO — só número** | — | poewiki.net/wiki/Close_Combat_Support |
| Cluster Traps Support | 38 | green | 140% | joga +2 traps agrupadas | **SIM** — três traps caem juntas no aglomerado | entity-count | poewiki.net/wiki/Cluster_Traps_Support |
| Cold Penetration Support | 31 | green | 130% | penetra resistência a gelo | **NÃO — só número** | — | poewiki.net/wiki/Cold_Penetration_Support |
| Cold to Fire Support | 18 | red | 120% | converte dano de gelo em fogo | **SIM** — efeito de gelo vira laranja-fogo | element | poewiki.net/wiki/Cold_to_Fire_Support |
| Combustion Support | 8 | blue | 130% | ignite reduz resistência a fogo do alvo | **SIM** — ignite (🔥) com exposição de fogo no alvo | ailment | poewiki.net/wiki/Combustion_Support |
| Concentrated Effect Support | 18 | blue | 140% | área menor, dano maior | **SIM** — área visivelmente menor e mais densa/brilhante | aoe | poewiki.net/wiki/Concentrated_Effect_Support |
| Controlled Blaze Support | 31 | red | 130% | ignite empilha e cresce com acertos de fogo | **SIM** — chama do ignite cresce a cada acerto (stacks) | ailment | poewiki.net/wiki/Controlled_Blaze_Support |
| Controlled Destruction Support | 18 | blue | 140% | +dano de magia, -chance de crítico | **NÃO — só número** | — | poewiki.net/wiki/Controlled_Destruction_Support |
| Corrupting Cry Support | 31 | red | 1000% | grito aplica Corrupting Blood nos próximos | **SIM** — sangue corruptor (🩸) nos inimigos ao redor do grito | ailment status | poewiki.net/wiki/Corrupting_Cry_Support |
| Critical Strike Affliction Support | 31 | green | 130% | crítico aplica ailment mais forte | **SIM** — ailment (🔥❄⚡) garantido e maior no crítico | ailment | poewiki.net/wiki/Critical_Strike_Affliction_Support |
| Cruelty Support | 18 | red | 140% | acerto forte concede Cruelty (DoT maior) | **SIM** — buff Cruelty visível após acerto forte | buff ailment | poewiki.net/wiki/Cruelty_Support |
| Culling Strike Support | 18 | green | 110% | executa inimigos abaixo de 10% de vida | **SIM** — execução visível em alvo com pouca vida | execute | poewiki.net/wiki/Culling_Strike_Support |
| Cursed Ground Support | 31 | blue | 140% | maldição vira chão amaldiçoado | **SIM** — zona roxa de maldição no chão; quem pisa é amaldiçoado | cursed-ground | poewiki.net/wiki/Cursed_Ground_Support |
| Damage on Full Life Support | 18 | red | 130% | mais dano com vida cheia | **NÃO — só número** | — | poewiki.net/wiki/Damage_on_Full_Life_Support |
| Deadly Ailments Support | 18 | green | 140% | ailment muito mais forte, acerto mais fraco | **SIM** — DoT (🔥☠🩸) visivelmente mais pesado no alvo | ailment | poewiki.net/wiki/Deadly_Ailments_Support |
| Decay Support | 38 | blue | 120% | acerto aplica Decay (DoT de caos) | **SIM** — podridão roxa (☠) decaindo no alvo | ailment | poewiki.net/wiki/Decay_Support |
| Devour Support | 8 | blue | 120% | minion devora cadáver e se cura/buffa | **SIM** — minion consome cadáver com feixe de devoração | minion-fx | poewiki.net/wiki/Devour_Support |
| Efficacy Support | 8 | blue | 130% | +dano e +duração de magia | **SIM** — efeito/zonas duram visivelmente mais | duration | poewiki.net/wiki/Efficacy_Support |
| Elemental Army Support | 31 | blue | 120% | minions aplicam exposição elemental | **SIM** — anel elemental ao redor dos minions expondo inimigos | minion-fx | poewiki.net/wiki/Elemental_Army_Support |
| Elemental Damage with Attacks Support | 18 | red | 130% | +dano elemental de ataques (a cor já é da ativa) | **NÃO — só número** | — | poewiki.net/wiki/Elemental_Damage_with_Attacks_Support |
| Elemental Focus Support | 18 | blue | 130% | +dano elemental, sem aplicar ailment | **SIM** — efeito maior/saturado, mas sem 🔥❄⚡ no alvo | element aoe | poewiki.net/wiki/Elemental_Focus_Support |
| Elemental Penetration Support | 31 | blue | 130% | penetra resistências elementais | **NÃO — só número** | — | poewiki.net/wiki/Elemental_Penetration_Support |
| Elemental Proliferation Support | 1 | blue | 110% | ailment elemental espalha para vizinhos | **SIM** — 🔥❄⚡ pulam do alvo para os vizinhos | ailment-prolif | poewiki.net/wiki/Elemental_Proliferation_Support |
| Endurance Charge on Melee Stun Support | 18 | red | 120% | stun melee gera Endurance Charge | **SIM** — orbe de Endurance Charge ao atordoar | charge status | poewiki.net/wiki/Endurance_Charge_on_Melee_Stun_Support |
| Energy Leech Support | 31 | blue | 130% | rouba escudo de energia, dano com ES cheio | **NÃO — só número** | — | poewiki.net/wiki/Energy_Leech_Support |
| Eternal Blessing Support | 38 | red | 100% | uma aura sem reserva | **SIM** — anel dourado de aura eterna sem reservar mana | aura-mode | poewiki.net/wiki/Eternal_Blessing_Support |
| Excommunicate Support | 31 | red | 130% | marca de excomunhão: amaldiçoa e executa amaldiçoados | **SIM** — selo de excomunhão no alvo; amaldiçoado fraco é executado | curse-on-hit execute | poewiki.net/wiki/Excommunicate_Support |
| Exemplar Support | 18 | blue | 120% | minion exemplar buffa os outros minions | **SIM** — minion com halo exemplar reforçando os aliados | minion-fx | poewiki.net/wiki/Exemplar_Support |
| Expert Retaliation Support | 31 | red | 130% | retaliação mais forte e pronta mais cedo | **SIM** — retaliação visivelmente maior ao disparar | retaliation aoe | poewiki.net/wiki/Expert_Retaliation_Support |
| Faster Attacks Support | 8 | green | 110% | +velocidade de ataque | **SIM** — animação/cadência do ataque mais rápida | speed | poewiki.net/wiki/Faster_Attacks_Support |
| Faster Casting Support | 18 | blue | 110% | +velocidade de conjuração | **SIM** — cadência de conjuração mais rápida | speed | poewiki.net/wiki/Faster_Casting_Support |
| Faster Projectiles Support | 31 | green | 120% | +velocidade e dano de projétil | **SIM** — projétil voa visivelmente mais rápido | proj-speed | poewiki.net/wiki/Faster_Projectiles_Support |
| Feeding Frenzy Support | 31 | blue | 120% | minions agressivos, mais dano/velocidade | **SIM** — minions de olhos vermelhos, rápidos e agressivos | minion-fx | poewiki.net/wiki/Feeding_Frenzy_Support |
| Fire Penetration Support | 31 | red | 130% | penetra resistência a fogo | **NÃO — só número** | — | poewiki.net/wiki/Fire_Penetration_Support |
| Fist of War Support | 38 | red | 140% | slam periódico gigante (Fist of War) | **SIM** — a cada poucos slams, um punho gigante cai em área maior | fist-of-war | poewiki.net/wiki/Fist_of_War_Support |
| Flamewood Support | 8 | red | 140% | totem dispara projéteis de fogo ao ser atingido/periodicamente | **SIM** — totem cospe projéteis de fogo extras | entity-fx | poewiki.net/wiki/Flamewood_Support |
| Focused Ballista Support | 31 | green | 140% | balista mira o alvo marcado, mais dano | **SIM** — feixe de mira da balista no alvo focado | entity-convert entity-fx | poewiki.net/wiki/Focused_Ballista_Support |
| Focused Channelling Support | 31 | blue | 100% | canalizada focada: dano maior, área menor | **SIM** — feixe/cone canalizado mais estreito e denso | aoe channel | poewiki.net/wiki/Focused_Channelling_Support |
| Fork Support | 31 | green | 130% | projétil bifurca em dois ao acertar | **SIM** — projétil se divide em dois em V no impacto | fork | poewiki.net/wiki/Fork_Support |
| Fortify Support | 31 | red | 130% | acerto melee concede Fortify | **SIM** — anel/escudo dourado de Fortify no jogador | buff | poewiki.net/wiki/Fortify_Support |
| Fresh Meat Support | 18 | blue | 140% | minion recém-invocado crita/age mais forte | **SIM** — minion nasce com brilho fresco de crítico | minion-fx | poewiki.net/wiki/Fresh_Meat_Support |
| Frigid Bond Support | 38 | blue | 140% | vínculo de gelo entre você e o minion | **SIM** — feixe de gelo ligando jogador e minion, gelando quem toca | minion-fx | poewiki.net/wiki/Frigid_Bond_Support |
| Generosity Support | 31 | red | 100% | aura só afeta aliados, efeito maior | **SIM** — anel de aura voltado aos aliados (não a você) | aura-mode | poewiki.net/wiki/Generosity_Support |
| Greater Multiple Projectiles Support | 38 | green | 150% | +2 projéteis, dano menor — Greater: +2 projéteis a mais que Multiple Projectiles (leque largo) | **SIM** — leque com +2 projéteis (Greater: +2 projéteis a mais que Multiple Projectiles (leque largo)) | proj-count | poewiki.net/wiki/Greater_Multiple_Projectiles_Support |
| Greater Volley Support | 38 | green | 150% | +2 projéteis em paralelo — Greater: +2 projéteis a mais que Volley (fileira paralela larga) | **SIM** — fileira paralela de projéteis (não leque) (Greater: +2 projéteis a mais que Volley (fileira paralela larga)) | proj-count volley | poewiki.net/wiki/Greater_Volley_Support |
| Guardian's Blessing Support | 31 | red | 200% | minion concede bênção (aura) a você | **SIM** — aura de bênção dourada ao redor do minion | minion-fx | poewiki.net/wiki/Guardian's_Blessing_Support |
| Hallow Support | 1 | red | 110% | acerto consagra o chão | **SIM** — círculo consagrado dourado sob o alvo | on-hit | poewiki.net/wiki/Hallow_Support |
| Hex Bloom Support | 38 | blue | 140% | maldição floresce: explode/espalha ao morrer amaldiçoado | **SIM** — flor de maldição explode do cadáver amaldiçoado | on-kill | poewiki.net/wiki/Hex_Bloom_Support |
| Hextouch Support | 38 | blue | 130% | acerto aplica a maldição ligada | **SIM** — olho de maldição aparece no alvo atingido | curse-on-hit | poewiki.net/wiki/Hextouch_Support |
| High-Impact Mine Support | 31 | blue | 65% | mina com aura de crítico | **SIM** — aura de crit visível ao redor da mina | mine-mode | poewiki.net/wiki/High-Impact_Mine_Support |
| Hypothermia Support | 31 | green | 130% | mais dano contra gelados; chill | **SIM** — chill (❄) frequente no alvo | ailment status | poewiki.net/wiki/Hypothermia_Support |
| Ice Bite Support | 31 | green | 120% | +gelo; matar gelado gera Frenzy Charge | **SIM** — mordida de gelo (❄) e orbe de Frenzy ao matar | element charge | poewiki.net/wiki/Ice_Bite_Support |
| Ignite Proliferation Support | 38 | blue | 130% | ignite espalha para vizinhos | **SIM** — 🔥 pula do alvo queimando para os vizinhos | ailment-prolif | poewiki.net/wiki/Ignite_Proliferation_Support |
| Immolate Support | 38 | blue | 120% | +fogo contra inimigos queimando | **SIM** — chama extra sobre alvo já queimando (🔥) | ailment element | poewiki.net/wiki/Immolate_Support |
| Impale Support | 31 | green | 130% | acertos empalam: dano físico guardado libera nos próximos | **SIM** — espinhos de impale espetados no alvo (stacks) | status | poewiki.net/wiki/Impale_Support |
| Impending Doom Support | 31 | blue | 130% | maldição explode com atraso (Doom) | **SIM** — contagem de Doom sobre o amaldiçoado e explosão roxa | on-hit | poewiki.net/wiki/Impending_Doom_Support |
| Increased Area of Effect Support | 38 | blue | 130% | +área de efeito | **SIM** — área visivelmente maior | aoe | poewiki.net/wiki/Increased_Area_of_Effect_Support |
| Increased Critical Damage Support | 18 | blue | 130% | +multiplicador de crítico | **NÃO — só número** | — | poewiki.net/wiki/Increased_Critical_Damage_Support |
| Increased Critical Strikes Support | 8 | blue | 120% | +chance de crítico | **NÃO — só número** | — | poewiki.net/wiki/Increased_Critical_Strikes_Support |
| Infernal Legion Support | 8 | blue | 120% | minion queima tudo ao redor (e a si) | **SIM** — aura de chamas ao redor do minion queimando vizinhos | minion-fx | poewiki.net/wiki/Infernal_Legion_Support |
| Infused Channelling Support | 4 | blue | 130% | canalizar infunde: dano e defesa do elemento | **SIM** — glow infundido do elemento enquanto canaliza | buff channel | poewiki.net/wiki/Infused_Channelling_Support |
| Innervate Support | 31 | blue | 120% | +raio; matar chocado concede Onslaught | **SIM** — shock (⚡) e buff Onslaught veloz ao matar | ailment buff | poewiki.net/wiki/Innervate_Support |
| Inspiration Support | 31 | red | 120% | usar gera Inspiration Charges (custo/dano) | **SIM** — orbes de Inspiration orbitando o jogador | buff charge | poewiki.net/wiki/Inspiration_Support |
| Intensify Support | 31 | blue | 130% | ficar/canalizar empilha Intensify: área e dano crescem | **SIM** — área cresce visivelmente a cada estágio | intensify | poewiki.net/wiki/Intensify_Support |
| Iron Grip Support | 18 | red | 110% | força aumenta dano de projétil | **NÃO — só número** | — | poewiki.net/wiki/Iron_Grip_Support |
| Iron Will Support | 18 | red | 110% | força aumenta dano de magia | **NÃO — só número** | — | poewiki.net/wiki/Iron_Will_Support |
| Item Rarity Support | 31 | blue | 100% | +raridade de itens | **NÃO — só número** | — | poewiki.net/wiki/Item_Rarity_Support |
| Kinetic Instability Support | 18 | blue | 120% | minion explode ao ficar com pouca vida | **SIM** — minion instável explode em nova ao quase morrer | minion-fx | poewiki.net/wiki/Kinetic_Instability_Support |
| Knockback Support | 8 | red | 100% | empurra inimigos no acerto | **SIM** — inimigo é empurrado para trás visivelmente | status | poewiki.net/wiki/Knockback_Support |
| Less Duration Support | 31 | red | 130% | duração menor, dano maior, ticks rápidos | **SIM** — efeito dura menos e ticka mais rápido | duration | poewiki.net/wiki/Less_Duration_Support |
| Life Gain on Hit Support | 8 | red | 130% | ganha vida ao acertar | **NÃO — só número** | — | poewiki.net/wiki/Life_Gain_on_Hit_Support |
| Life Leech Support | 31 | red | 110% | rouba vida com o dano | **NÃO — só número** | — | poewiki.net/wiki/Life_Leech_Support |
| Lifetap Support | 8 | red | 300% | custo vira vida; Lifetap buffa dano | **SIM** — sangue pago no uso e buff vermelho Lifetap | buff | poewiki.net/wiki/Lifetap_Support |
| Lightning Penetration Support | 31 | blue | 130% | penetra resistência a raio | **NÃO — só número** | — | poewiki.net/wiki/Lightning_Penetration_Support |
| Living Lightning Support | 18 | blue | 120% | raio vivo salta entre inimigos | **SIM** — arco de raio vivo saltando do alvo | on-hit | poewiki.net/wiki/Living_Lightning_Support |
| Locus Mine Support | 8 | green | 50% | minas surgem no local alvo | **SIM** — mina aparece direto no aglomerado alvo | mine-mode | poewiki.net/wiki/Locus_Mine_Support |
| Maim Support | 8 | red | 130% | chance de maim: inimigo lento e recebe mais físico | **SIM** — ícone de maim; inimigo manca lento | status | poewiki.net/wiki/Maim_Support |
| Mana Leech Support | 31 | green | 100% | rouba mana com o dano | **NÃO — só número** | — | poewiki.net/wiki/Mana_Leech_Support |
| Manaforged Arrows Support | 8 | green | 200% | gastar mana dispara flechas forjadas automáticas | **SIM** — flechas extras automáticas entre os ataques | trigger | poewiki.net/wiki/Manaforged_Arrows_Support |
| Mark On Hit Support | 38 | green | 200% | acerto aplica a marca ligada | **SIM** — marca (🎯) aparece no alvo atingido | mark-on-hit | poewiki.net/wiki/Mark_On_Hit_Support |
| Meat Shield Support | 31 | blue | 120% | minions defensivos provocam (taunt) | **SIM** — anel azul de escudo de carne; inimigos focam o minion | minion-fx | poewiki.net/wiki/Meat_Shield_Support |
| Melee Physical Damage Support | 18 | red | 130% | +dano físico melee | **NÃO — só número** | — | poewiki.net/wiki/Melee_Physical_Damage_Support |
| Melee Splash Support | 8 | red | 130% | strike respinga dano ao redor do alvo | **SIM** — respingo (splash) em área ao redor do alvo do strike | splash | poewiki.net/wiki/Melee_Splash_Support |
| Minefield Support | 38 | blue | 140% | joga +2 minas espalhadas | **SIM** — campo de minas espalhado no aglomerado | entity-count | poewiki.net/wiki/Minefield_Support |
| Minion Damage Support | 8 | blue | 140% | +dano dos minions | **NÃO — só número** | — | poewiki.net/wiki/Minion_Damage_Support |
| Minion Life Support | 18 | blue | 120% | +vida dos minions | **NÃO — só número** | — | poewiki.net/wiki/Minion_Life_Support |
| Minion Speed Support | 18 | blue | 120% | +velocidade de movimento/ataque dos minions | **SIM** — minions visivelmente mais rápidos, com rastro | minion-fx speed | poewiki.net/wiki/Minion_Speed_Support |
| Mirage Archer Support | 4 | green | 130% | acerto com arco cria arqueiro miragem | **SIM** — clone miragem arqueiro atira junto por duração | mirage | poewiki.net/wiki/Mirage_Archer_Support |
| Momentum Support | 1 | green | 110% | mover-se concede Momentum (dano/velocidade) | **SIM** — rastro de Momentum ao se mover e atacar | buff | poewiki.net/wiki/Momentum_Support |
| More Duration Support | 31 | red | 130% | duração muito maior | **SIM** — efeito/zonas/minions duram visivelmente mais | duration | poewiki.net/wiki/More_Duration_Support |
| Multiple Projectiles Support | 8 | green | 130% | +2 projéteis, dano menor | **SIM** — leque com +2 projéteis | proj-count | poewiki.net/wiki/Multiple_Projectiles_Support |
| Multiple Totems Support | 38 | red | 140% | +2 totens máximos, invoca 2 | **SIM** — dois totens a mais em campo | entity-count | poewiki.net/wiki/Multiple_Totems_Support |
| Multiple Traps Support | 8 | green | 140% | joga +2 traps | **SIM** — três traps por jogada | entity-count | poewiki.net/wiki/Multiple_Traps_Support |
| Multistrike Support | 38 | red | 150% | ataque melee repete 2x, mais rápido | **SIM** — animação do golpe repete 3x em sequência rápida | repeat | poewiki.net/wiki/Multistrike_Support |
| Nightblade Support | 18 | green | 140% | crítico concede Elusive; dano de crit com adaga | **SIM** — fantasma Elusive translúcido após critar | buff | poewiki.net/wiki/Nightblade_Support |
| Overcharge Support | 18 | blue | 120% | shock muito mais forte | **SIM** — shock (⚡) pesado no alvo | ailment | poewiki.net/wiki/Overcharge_Support |
| Overexertion Support | 38 | red | 140% | exert de grito empilha e potencializa melee | **SIM** — glow de exert empilhado no próximo golpe | buff | poewiki.net/wiki/Overexertion_Support |
| Physical to Lightning Support | 18 | blue | 120% | converte físico em raio | **SIM** — efeito físico vira azul-branco elétrico | element | poewiki.net/wiki/Physical_to_Lightning_Support |
| Pierce Support | 4 | green | 120% | projétil perfura +2 alvos | **SIM** — projétil atravessa a fila de inimigos | pierce | poewiki.net/wiki/Pierce_Support |
| Pinpoint Support | 31 | blue | 130% | projéteis convergem; estágios de precisão | **SIM** — projéteis convergem no alvo e crescem por estágio | intensify proj-count | poewiki.net/wiki/Pinpoint_Support |
| Point Blank Support | 18 | green | 110% | mais dano de projétil de perto | **NÃO — só número** | — | poewiki.net/wiki/Point_Blank_Support |
| Power Charge On Critical Support | 18 | blue | 120% | crítico gera Power Charge | **SIM** — orbe de Power Charge ao critar | charge | poewiki.net/wiki/Power_Charge_On_Critical_Support |
| Predator Support | 18 | blue | 130% | marca presa: minions focam e critam nela | **SIM** — marca de presa (🎯) e minions convergindo nela | minion-fx mark-on-hit | poewiki.net/wiki/Predator_Support |
| Prismatic Burst Support | 1 | blue | 130% | ataque dispara explosão prismática elemental | **SIM** — nova prismática colorida ao acertar | on-hit | poewiki.net/wiki/Prismatic_Burst_Support |
| Pulverise Support | 31 | red | 130% | slam com área maior, mais lento e forte | **SIM** — slam visivelmente maior e mais pesado | aoe speed | poewiki.net/wiki/Pulverise_Support |
| Rage Support | 18 | red | 130% | acertos geram Rage (dano/velocidade) | **SIM** — stacks de Rage vermelhos crescendo no jogador | buff charge | poewiki.net/wiki/Rage_Support |
| Returning Projectiles Support | 38 | green | 150% | projétil volta para você acertando de novo | **SIM** — projétil faz a curva e retorna atravessando a horda | returning | poewiki.net/wiki/Returning_Projectiles_Support |
| Rupture Support | 38 | green | 140% | bleed de ruptura empilha em críticos | **SIM** — ruptura (🩸) empilhando no alvo | ailment | poewiki.net/wiki/Rupture_Support |
| Ruthless Support | 1 | red | 120% | a cada 3º golpe, Ruthless: dano e stun enormes | **SIM** — golpe Ruthless periódico maior, com knock/stun | ruthless | poewiki.net/wiki/Ruthless_Support |
| Sacred Wisps Support | 18 | blue | 140% | wisps sagrados orbitam e disparam | **SIM** — orbes sagrados orbitando e atirando | wisps | poewiki.net/wiki/Sacred_Wisps_Support |
| Sacrifice Support | 31 | blue | 100% | sacrifica vida/minion por dano | **SIM** — explosão de sacrifício do minion/vida em buff | minion-fx buff | poewiki.net/wiki/Sacrifice_Support |
| Sadism Support | 18 | green | 130% | ailment muito mais rápido e curto | **SIM** — DoT ticka visivelmente rápido e acaba cedo | ailment duration | poewiki.net/wiki/Sadism_Support |
| Second Wind Support | 31 | green | 200% | carga extra de cooldown | **SIM** — segunda carga: skill volta e pode reusar logo | cooldown buff | poewiki.net/wiki/Second_Wind_Support |
| Shockwave Support | 18 | red | 140% | melee dispara onda de choque periódica | **SIM** — onda de choque em anel a partir do golpe | on-hit | poewiki.net/wiki/Shockwave_Support |
| Slower Projectiles Support | 31 | green | 120% | projétil mais lento e forte | **SIM** — projétil visivelmente mais lento e maior | proj-speed aoe | poewiki.net/wiki/Slower_Projectiles_Support |
| Spell Cascade Support | 4 | blue | 130% | magia em área repete em áreas deslocadas | **SIM** — áreas extras cascateiam ao redor do ponto alvo | cascade | poewiki.net/wiki/Spell_Cascade_Support |
| Spell Echo Support | 38 | blue | 140% | magia repete 1x (eco) | **SIM** — eco translúcido repete a conjuração | repeat | poewiki.net/wiki/Spell_Echo_Support |
| Spell Totem Support | 8 | red | 200% | magia passa a ser usada por totem | **SIM** — nasce um totem que conjura a magia | entity-convert | poewiki.net/wiki/Spell_Totem_Support |
| Spellblade Support | 38 | blue | 130% | melee dispara lâmina de magia | **SIM** — lâmina arcana voa do golpe melee | on-hit | poewiki.net/wiki/Spellblade_Support |
| Stun Support | 8 | red | 100% | chance/duração de stun maiores | **SIM** — estrelas de stun; inimigo para no lugar | status | poewiki.net/wiki/Stun_Support |
| Summon Phantasm Support | 4 | blue | 120% | matar com a skill invoca Phantasm | **SIM** — fantasma (phantasm) nasce do inimigo morto e atira | phantasm | poewiki.net/wiki/Summon_Phantasm_Support |
| Swift Affliction Support | 31 | green | 140% | DoT mais rápido e forte, duração menor | **SIM** — DoT ticka rápido no alvo | ailment duration | poewiki.net/wiki/Swift_Affliction_Support |
| Swift Assembly Support | 4 | green | 110% | joga traps/minas mais rápido, chance de extra | **SIM** — jogada rápida com trap extra ocasional | trap-speed entity-count | poewiki.net/wiki/Swift_Assembly_Support |
| Swiftbrand Support | 31 | blue | 130% | brand anexa e ativa mais rápido | **SIM** — runa da brand gruda e ticka mais rápido | brand speed | poewiki.net/wiki/Swiftbrand_Support |
| Trap and Mine Damage Support | 18 | green | 130% | +dano de traps/minas | **NÃO — só número** | — | poewiki.net/wiki/Trap_and_Mine_Damage_Support |
| Trap Support | 8 | green | 120% | magia/ataque vira trap | **SIM** — a skill vira dispositivo no chão que dispara ao pisar | entity-convert | poewiki.net/wiki/Trap_Support |
| Trauma Support | 38 | red | 140% | melee empilha Trauma em você: dano crescente | **SIM** — stacks de Trauma (🦴) crescendo no jogador | buff | poewiki.net/wiki/Trauma_Support |
| Trinity Support | 18 | blue | 140% | ressonância dos 3 elementos buffa dano | **SIM** — orbes de ressonância fogo/gelo/raio orbitando | buff element | poewiki.net/wiki/Trinity_Support |
| Unbound Ailments Support | 8 | blue | 120% | ailment dura mais e efeito maior | **SIM** — 🔥❄⚡☠🩸 duram visivelmente mais no alvo | ailment duration | poewiki.net/wiki/Unbound_Ailments_Support |
| Unleash Support | 38 | blue | 140% | selos acumulam e a magia repete ao soltar | **SIM** — selos orbitando; ao soltar, a magia repete | repeat buff | poewiki.net/wiki/Unleash_Support |
| Urgent Orders Support | 31 | red | 200% | grito muito mais rápido, exert imediato | **SIM** — grito sai na hora com anel urgente | cooldown buff | poewiki.net/wiki/Urgent_Orders_Support |
| Vicious Projectiles Support | 18 | green | 130% | projétil físico forte, mais lento | **SIM** — projétil mais lento e pesado | proj-speed | poewiki.net/wiki/Vicious_Projectiles_Support |
| Vile Toxins Support | 38 | green | 130% | poison empilha dano crescente | **SIM** — toxinas verdes (☠) empilhando no alvo | ailment | poewiki.net/wiki/Vile_Toxins_Support |
| Void Manipulation Support | 8 | green | 130% | +dano de caos, menos elemental | **SIM** — efeito tingido de roxo-vazio | element | poewiki.net/wiki/Void_Manipulation_Support |
| Volatility Support | 18 | red | 130% | dano volátil: acertos variam muito | **SIM** — tamanho/brilho do efeito varia a cada uso | volatility | poewiki.net/wiki/Volatility_Support |
| Volley Support | 4 | green | 130% | +2 projéteis em paralelo | **SIM** — fileira paralela de projéteis (não leque) | proj-count volley | poewiki.net/wiki/Volley_Support |
| Windburst Support | 31 | green | 120% | ataque dispara rajada de vento | **SIM** — rajada de vento empurra inimigos ao acertar | on-hit status | poewiki.net/wiki/Windburst_Support |
| Withering Touch Support | 38 | green | 130% | acertos aplicam Wither (caos recebido maior) | **SIM** — stacks de Wither (☠×n) no alvo | status ailment | poewiki.net/wiki/Withering_Touch_Support |

## exceptional (46)

| nome | req | cor | mult | efeito mecânico | TEM visual? o que muda na ativa | fx | fonte |
|---|---|---|---|---|---|---|---|
| Annihilation Support | 72 | red | 120% | exceptional sem base normal: crítico aniquila em explosão | **SIM** — crítico detona nova de aniquilação no alvo | on-hit | poewiki.net/wiki/Annihilation_Support |
| Bloodsoaked Banner Support | 72 | red | 1000% | exceptional sem base normal: estandarte encharcado de sangue | **SIM** — anel de estandarte vermelho-sangue ao redor | aura-mode | poewiki.net/wiki/Bloodsoaked_Banner_Support |
| Bonespire Support | 72 | red | 130% | exceptional sem base normal: espira de ossos no acerto | **SIM** — espinhos de osso eruptem do alvo atingido | on-hit | poewiki.net/wiki/Bonespire_Support |
| Cast on Ward Break Support | 72 | green | 200% | exceptional sem base normal: dispara quando a guarda quebra | **SIM** — a skill dispara quando você apanha forte (guarda quebra) | trigger | poewiki.net/wiki/Cast_on_Ward_Break_Support |
| Companionship Support | 72 | green | 140% | exceptional sem base normal: minion companheiro reforça você | **SIM** — anel de companheirismo ligando minion e jogador | minion-fx | poewiki.net/wiki/Companionship_Support |
| Congregation Support | 72 | blue | 150% | exceptional sem base normal: congregação de minions | **SIM** — +2 minions em campo ao mesmo tempo | entity-count | poewiki.net/wiki/Congregation_Support |
| Cooldown Recovery Support | 72 | blue | 150% | exceptional sem base normal: cooldown recupera mais rápido | **SIM** — a skill volta visivelmente mais rápido (cadência) | cooldown | poewiki.net/wiki/Cooldown_Recovery_Support |
| Cull the Weak Support | 72 | green | 120% | exceptional sem base normal: executa os fracos | **SIM** — execução visível em alvo com pouca vida | execute | poewiki.net/wiki/Cull_the_Weak_Support |
| Divine Sentinel Support | 72 | red | 200% | exceptional sem base normal: sentinela divina ao matar | **SIM** — sentinela dourada nasce dos inimigos mortos | on-kill | poewiki.net/wiki/Divine_Sentinel_Support |
| Eclipse Support | 72 | colorless | 98%-94% | exceptional sem base normal: alterna luz e sombra | **SIM** — efeito alterna dourado-eclipse e roxo-sombra | buff element | poewiki.net/wiki/Eclipse_Support |
| Eldritch Blasphemy Support | 72 | blue | 100% | exceptional sem base normal: Blasphemy eldritch maior | **SIM** — anel de maldição eldritch maior e roxo ao redor | blasphemy | poewiki.net/wiki/Eldritch_Blasphemy_Support |
| Empower Support | 1 | red | 130% | +níveis da gema ativa | **NÃO — só número** | — | poewiki.net/wiki/Empower_Support |
| Enhance Support | 1 | green | 120% | +quality das gemas ligadas | **NÃO — só número** | — | poewiki.net/wiki/Enhance_Support |
| Enlighten Support | 1 | blue | 100%-92% | reduz reserva das auras ligadas | **NÃO — só número** | — | poewiki.net/wiki/Enlighten_Support |
| Fissure Support | 72 | red | 140% | exceptional sem base normal: fissura no acerto | **SIM** — fissura abre no chão sob o alvo atingido | on-hit | poewiki.net/wiki/Fissure_Support |
| Foulgrasp Support | 72 | blue | 130% | exceptional sem base normal: garra vil agarra o alvo | **SIM** — garra de caos prende (root) e apodrece o alvo | status ailment | poewiki.net/wiki/Foulgrasp_Support |
| Frostmage Support | 72 | blue | 100% | exceptional sem base normal: minion conjura gelo | **SIM** — minions disparam projéteis de gelo (❄) | minion-fx element | poewiki.net/wiki/Frostmage_Support |
| Gluttony Support | 72 | blue | 140% | exceptional sem base normal: devora mortos e se fortalece | **SIM** — feixes de glutonaria dos cadáveres para você | on-kill | poewiki.net/wiki/Gluttony_Support |
| Greater Ancestral Call Support | 72 | red | 140% | strike também acerta até 2 inimigos próximos — Greater: +1 golpe ancestral e dano maior | **SIM** — golpes ancestrais extras saltam nos vizinhos do alvo (Greater: +1 golpe ancestral e dano maior) | ancestral | poewiki.net/wiki/Greater_Ancestral_Call_Support |
| Greater Chain Support | 72 | green | 150% | projétil encadeia +1 alvo — Greater: encadeia +2 alvos a mais que Chain | **SIM** — arco salta do alvo atingido para o próximo (Greater: encadeia +2 alvos a mais que Chain) | chain | poewiki.net/wiki/Greater_Chain_Support |
| Greater Devour Support | 72 | blue | 130% | minion devora cadáver e se cura/buffa — Greater: devora mais rápido e buffa mais | **SIM** — minion consome cadáver com feixe de devoração (Greater: devora mais rápido e buffa mais) | minion-fx | poewiki.net/wiki/Greater_Devour_Support |
| Greater Fork Support | 72 | green | 140% | projétil bifurca em dois ao acertar — Greater: bifurca uma segunda vez | **SIM** — projétil se divide em dois em V no impacto (Greater: bifurca uma segunda vez) | fork | poewiki.net/wiki/Greater_Fork_Support |
| Greater Kinetic Instability Support | 72 | blue | 130% | minion explode ao ficar com pouca vida — Greater: explosão do minion maior | **SIM** — minion instável explode em nova ao quase morrer (Greater: explosão do minion maior) | minion-fx | poewiki.net/wiki/Greater_Kinetic_Instability_Support |
| Greater Multistrike Support | 72 | red | 160% | ataque melee repete 2x, mais rápido — Greater: repete +1 vez (4 golpes) | **SIM** — animação do golpe repete 3x em sequência rápida (Greater: repete +1 vez (4 golpes)) | repeat | poewiki.net/wiki/Greater_Multistrike_Support |
| Greater Spell Cascade Support | 72 | blue | 140% | magia em área repete em áreas deslocadas — Greater: +2 áreas em cascata | **SIM** — áreas extras cascateiam ao redor do ponto alvo (Greater: +2 áreas em cascata) | cascade | poewiki.net/wiki/Greater_Spell_Cascade_Support |
| Greater Spell Echo Support | 72 | blue | 160% | magia repete 1x (eco) — Greater: eco repete +1 vez | **SIM** — eco translúcido repete a conjuração (Greater: eco repete +1 vez) | repeat | poewiki.net/wiki/Greater_Spell_Echo_Support |
| Greater Unleash Support | 72 | blue | 150% | selos acumulam e a magia repete ao soltar — Greater: selos extras: repete +1 vez | **SIM** — selos orbitando; ao soltar, a magia repete (Greater: selos extras: repete +1 vez) | repeat buff | poewiki.net/wiki/Greater_Unleash_Support |
| Hexpass Support | 72 | blue | 150% | exceptional sem base normal: maldição passa ao próximo | **SIM** — maldição salta do cadáver para o vizinho | on-kill | poewiki.net/wiki/Hexpass_Support |
| Hextoad Support | 72 | blue | 160% | exceptional sem base normal: sapo de maldição | **SIM** — sapo aliado pula amaldiçoando inimigos | entity-fx | poewiki.net/wiki/Hextoad_Support |
| Hiveborn Support | 72 | blue | 130% | exceptional sem base normal: enxame nascido da colmeia | **SIM** — minion extra de enxame zumbindo ao redor | entity-count minion-fx | poewiki.net/wiki/Hiveborn_Support |
| Invention Support | 72 | green | 130% | exceptional sem base normal: dispositivo inventado extra | **SIM** — trap/dispositivo extra em campo | entity-count | poewiki.net/wiki/Invention_Support |
| Invert the Rules Support | 72 | blue | 140% | exceptional sem base normal: projéteis invertem e voltam | **SIM** — projétil volta para você acertando de novo | returning | poewiki.net/wiki/Invert_the_Rules_Support |
| Lethal Dose Support | 72 | green | 140% | exceptional sem base normal: dose letal de veneno | **SIM** — veneno (☠) pesado empilhando rápido | ailment | poewiki.net/wiki/Lethal_Dose_Support |
| Machinations Support | 72 | green | 120% | exceptional sem base normal: maquinações de traps/minas | **SIM** — trap extra do esquema em campo | entity-count | poewiki.net/wiki/Machinations_Support |
| Minion Pact Support | 72 | blue | 100% | exceptional sem base normal: pacto drena minion por dano | **SIM** — feixe de pacto drenando o minion para o seu dano | minion-fx | poewiki.net/wiki/Minion_Pact_Support |
| Overheat Support | 72 | red | 120% | exceptional sem base normal: superaquece e explode em fogo | **SIM** — alvo superaquece e detona em chamas | ailment on-hit | poewiki.net/wiki/Overheat_Support |
| Overloaded Intensity Support | 72 | blue | 140% | exceptional sem base normal: Intensify sobrecarregado | **SIM** — estágios de intensidade crescem área/dano mais rápido | intensify | poewiki.net/wiki/Overloaded_Intensity_Support |
| Pacifism Support | 72 | green | 100% | exceptional sem base normal: sem charges, defesa/área | **SIM** — anel pacifista defensivo ao redor | buff | poewiki.net/wiki/Pacifism_Support |
| Pyre Support | 72 | red | 130% | exceptional sem base normal: pira de fogo ao matar | **SIM** — pira queimando no chão onde o inimigo morreu | on-kill | poewiki.net/wiki/Pyre_Support |
| Scornful Herald Support | 72 | blue | 130% | exceptional sem base normal: arauto do desprezo explode ao matar | **SIM** — explosão de arauto desprezível nos vizinhos do morto | on-kill | poewiki.net/wiki/Scornful_Herald_Support |
| Transfusion Support | 72 | red | 150%-190% | exceptional sem base normal: transfusão de vida/mana ao acertar | **SIM** — feixe de transfusão vermelho-azul do alvo para você | on-hit buff | poewiki.net/wiki/Transfusion_Support |
| Unholy Trinity Support | 72 | green | 140% | exceptional sem base normal: trindade profana de caos | **SIM** — orbes profanos roxos de ressonância de caos | buff element | poewiki.net/wiki/Unholy_Trinity_Support |
| Vaal Sacrifice Support | 72 | blue | 100% | exceptional sem base normal: sacrifício Vaal ao matar | **SIM** — alma Vaal vermelha sobe do morto para você | on-kill | poewiki.net/wiki/Vaal_Sacrifice_Support |
| Vaal Temptation Support | 72 | red | 100% | exceptional sem base normal: tentação Vaal buffa dano | **SIM** — aura vermelha Vaal de tentação no jogador | buff | poewiki.net/wiki/Vaal_Temptation_Support |
| Void Shockwave Support | 72 | red | 150% | exceptional sem base normal: onda de choque do vazio | **SIM** — anel roxo de choque do vazio no acerto | on-hit | poewiki.net/wiki/Void_Shockwave_Support |
| Voidstorm Support | 72 | green | 140% | exceptional sem base normal: tempestade do vazio | **SIM** — zona de tempestade roxa sobre o alvo | on-hit | poewiki.net/wiki/Voidstorm_Support |

## awakened (38)

| nome | req | cor | mult | efeito mecânico | TEM visual? o que muda na ativa | fx | fonte |
|---|---|---|---|---|---|---|---|
| Awakened Added Chaos Damage Support | 72 | blue | 120% | +dano de caos adicionado ao acerto — Awakened: valores maiores; +chance de poison | **SIM** — rastro/impacto tingido de roxo-caos; pode envenenar (☠) (Awakened: valores maiores; +chance de poison) | element | poewiki.net/wiki/Awakened_Added_Chaos_Damage_Support |
| Awakened Added Cold Damage Support | 72 | green | 120% | +dano de gelo adicionado — Awakened: valores maiores; chill mais forte | **SIM** — rastro azul-gelo; chill/freeze (❄/🧊) mais frequentes (Awakened: valores maiores; chill mais forte) | element | poewiki.net/wiki/Awakened_Added_Cold_Damage_Support |
| Awakened Added Fire Damage Support | 72 | red | 120% | +dano de fogo adicionado — Awakened: valores maiores; ignite mais forte | **SIM** — rastro laranja; ignite (🔥) mais frequente (Awakened: valores maiores; ignite mais forte) | element | poewiki.net/wiki/Awakened_Added_Fire_Damage_Support |
| Awakened Added Lightning Damage Support | 72 | blue | 120% | +dano de raio adicionado — Awakened: valores maiores; shock mais forte | **SIM** — rastro azul-branco elétrico; shock (⚡) mais frequente (Awakened: valores maiores; shock mais forte) | element | poewiki.net/wiki/Awakened_Added_Lightning_Damage_Support |
| Awakened Ancestral Call Support | 72 | red | 130% | strike também acerta até 2 inimigos próximos — Awakened: golpe ancestral extra (+1 alvo) e menos penalidade | **SIM** — golpes ancestrais extras saltam nos vizinhos do alvo (Awakened: golpe ancestral extra (+1 alvo) e menos penalidade) | ancestral | poewiki.net/wiki/Awakened_Ancestral_Call_Support |
| Awakened Arrow Nova Support | 72 | green | 150% | flecha vira nova de projéteis ao atingir o alvo — Awakened: nova com mais projéteis | **SIM** — no impacto a flecha explode em nova de flechas (Awakened: nova com mais projéteis) | arrow-nova | poewiki.net/wiki/Awakened_Arrow_Nova_Support |
| Awakened Blasphemy Support | 72 | blue | 100% | maldição vira aura ao redor do jogador — Awakened: anel maior; +1 maldição simultânea | **SIM** — anel de maldição permanente ao redor; quem entra é amaldiçoado (Awakened: anel maior; +1 maldição simultânea) | blasphemy | poewiki.net/wiki/Awakened_Blasphemy_Support |
| Awakened Brutality Support | 72 | red | 140% | só dano físico; sem dano elemental/caos — Awakened: dano físico ainda maior | **SIM** — efeito perde a cor elemental: cinza físico, sem ailment elemental (Awakened: dano físico ainda maior) | element | poewiki.net/wiki/Awakened_Brutality_Support |
| Awakened Burning Damage Support | 72 | red | 130% | +dano de queimadura/ignite — Awakened: ignite ainda mais forte/longo | **SIM** — ignite (🔥) mais forte e visível no alvo (Awakened: ignite ainda mais forte/longo) | ailment | poewiki.net/wiki/Awakened_Burning_Damage_Support |
| Awakened Cast On Critical Strike Support | 72 | green | 120% | magia ligada dispara ao critar com ataque — Awakened: gatilho mais frequente/forte | **SIM** — a skill dispara sozinha no crítico (gatilho) (Awakened: gatilho mais frequente/forte) | trigger | poewiki.net/wiki/Awakened_Cast_On_Critical_Strike_Support |
| Awakened Cast While Channelling Support | 72 | blue | 120% | magia ligada dispara enquanto canaliza — Awakened: valores maiores que a base | **SIM** — disparos periódicos enquanto a canalizada roda (Awakened: valores maiores que a base) | trigger | poewiki.net/wiki/Awakened_Cast_While_Channelling_Support |
| Awakened Chain Support | 72 | green | 150% | projétil encadeia +1 alvo — Awakened: encadeia +1 alvo a mais que a base | **SIM** — arco salta do alvo atingido para o próximo (Awakened: encadeia +1 alvo a mais que a base) | chain | poewiki.net/wiki/Awakened_Chain_Support |
| Awakened Cold Penetration Support | 72 | green | 130% | penetra resistência a gelo — Awakened: penetração maior | **NÃO — só número** | — | poewiki.net/wiki/Awakened_Cold_Penetration_Support |
| Awakened Controlled Destruction Support | 72 | blue | 140% | +dano de magia, -chance de crítico — Awakened: dano maior | **NÃO — só número** | — | poewiki.net/wiki/Awakened_Controlled_Destruction_Support |
| Awakened Deadly Ailments Support | 72 | green | 140% | ailment muito mais forte, acerto mais fraco — Awakened: ailment ainda mais pesado | **SIM** — DoT (🔥☠🩸) visivelmente mais pesado no alvo (Awakened: ailment ainda mais pesado) | ailment | poewiki.net/wiki/Awakened_Deadly_Ailments_Support |
| Awakened Elemental Damage with Attacks Support | 72 | red | 130% | +dano elemental de ataques (a cor já é da ativa) — Awakened: dano maior | **NÃO — só número** | — | poewiki.net/wiki/Awakened_Elemental_Damage_with_Attacks_Support |
| Awakened Elemental Focus Support | 72 | blue | 130% | +dano elemental, sem aplicar ailment — Awakened: efeito ainda maior, sem ailment | **SIM** — efeito maior/saturado, mas sem 🔥❄⚡ no alvo (Awakened: efeito ainda maior, sem ailment) | element aoe | poewiki.net/wiki/Awakened_Elemental_Focus_Support |
| Awakened Empower Support | 72 | red | 130% | +níveis da gema ativa — Awakened: +1 nível a mais que a base | **NÃO — só número** | — | poewiki.net/wiki/Awakened_Empower_Support |
| Awakened Enhance Support | 72 | green | 120% | +quality das gemas ligadas — Awakened: +quality maior que a base | **NÃO — só número** | — | poewiki.net/wiki/Awakened_Enhance_Support |
| Awakened Enlighten Support | 72 | blue | 100%-88% | reduz reserva das auras ligadas — Awakened: reserva ainda menor | **NÃO — só número** | — | poewiki.net/wiki/Awakened_Enlighten_Support |
| Awakened Fire Penetration Support | 72 | red | 130% | penetra resistência a fogo — Awakened: penetração maior | **NÃO — só número** | — | poewiki.net/wiki/Awakened_Fire_Penetration_Support |
| Awakened Fork Support | 72 | green | 130% | projétil bifurca em dois ao acertar — Awakened: bifurca uma segunda vez | **SIM** — projétil se divide em dois em V no impacto (Awakened: bifurca uma segunda vez) | fork | poewiki.net/wiki/Awakened_Fork_Support |
| Awakened Generosity Support | 72 | red | 100% | aura só afeta aliados, efeito maior — Awakened: aura de aliados ainda maior | **SIM** — anel de aura voltado aos aliados (não a você) (Awakened: aura de aliados ainda maior) | aura-mode | poewiki.net/wiki/Awakened_Generosity_Support |
| Awakened Greater Multiple Projectiles Support | 72 | green | 150% | +2 projéteis, dano menor — Greater: +2 projéteis a mais que Multiple Projectiles (leque largo) — Awakened: base é Greater Multiple Projectiles: +projéteis a mais | **SIM** — leque com +2 projéteis (Greater: +2 projéteis a mais que Multiple Projectiles (leque largo)) (Awakened: base é Greater Multiple Projectiles: +projéteis a mais) | proj-count | poewiki.net/wiki/Awakened_Greater_Multiple_Projectiles_Support |
| Awakened Hextouch Support | 72 | blue | 130% | acerto aplica a maldição ligada — Awakened: maldição no acerto mais forte; +1 maldição | **SIM** — olho de maldição aparece no alvo atingido (Awakened: maldição no acerto mais forte; +1 maldição) | curse-on-hit | poewiki.net/wiki/Awakened_Hextouch_Support |
| Awakened Increased Area of Effect Support | 72 | blue | 130% | +área de efeito — Awakened: área ainda maior | **SIM** — área visivelmente maior (Awakened: área ainda maior) | aoe | poewiki.net/wiki/Awakened_Increased_Area_of_Effect_Support |
| Awakened Lightning Penetration Support | 72 | blue | 130% | penetra resistência a raio — Awakened: penetração maior | **NÃO — só número** | — | poewiki.net/wiki/Awakened_Lightning_Penetration_Support |
| Awakened Melee Physical Damage Support | 72 | red | 130% | +dano físico melee — Awakened: dano maior | **NÃO — só número** | — | poewiki.net/wiki/Awakened_Melee_Physical_Damage_Support |
| Awakened Melee Splash Support | 72 | red | 130% | strike respinga dano ao redor do alvo — Awakened: splash maior | **SIM** — respingo (splash) em área ao redor do alvo do strike (Awakened: splash maior) | splash | poewiki.net/wiki/Awakened_Melee_Splash_Support |
| Awakened Minion Damage Support | 72 | blue | 140% | +dano dos minions — Awakened: dano de minion maior | **NÃO — só número** | — | poewiki.net/wiki/Awakened_Minion_Damage_Support |
| Awakened Multistrike Support | 72 | red | 150% | ataque melee repete 2x, mais rápido — Awakened: repete com dano crescente a cada repetição | **SIM** — animação do golpe repete 3x em sequência rápida (Awakened: repete com dano crescente a cada repetição) | repeat | poewiki.net/wiki/Awakened_Multistrike_Support |
| Awakened Spell Cascade Support | 72 | blue | 130% | magia em área repete em áreas deslocadas — Awakened: área em cascata extra | **SIM** — áreas extras cascateiam ao redor do ponto alvo (Awakened: área em cascata extra) | cascade | poewiki.net/wiki/Awakened_Spell_Cascade_Support |
| Awakened Spell Echo Support | 72 | blue | 140% | magia repete 1x (eco) — Awakened: eco com chance de repetir de novo | **SIM** — eco translúcido repete a conjuração (Awakened: eco com chance de repetir de novo) | repeat | poewiki.net/wiki/Awakened_Spell_Echo_Support |
| Awakened Swift Affliction Support | 72 | green | 140% | DoT mais rápido e forte, duração menor — Awakened: DoT ainda mais rápido/forte | **SIM** — DoT ticka rápido no alvo (Awakened: DoT ainda mais rápido/forte) | ailment duration | poewiki.net/wiki/Awakened_Swift_Affliction_Support |
| Awakened Unbound Ailments Support | 72 | blue | 120% | ailment dura mais e efeito maior — Awakened: ailment ainda mais longo/forte | **SIM** — 🔥❄⚡☠🩸 duram visivelmente mais no alvo (Awakened: ailment ainda mais longo/forte) | ailment duration | poewiki.net/wiki/Awakened_Unbound_Ailments_Support |
| Awakened Unleash Support | 72 | blue | 140% | selos acumulam e a magia repete ao soltar — Awakened: selo extra: repete mais uma vez | **SIM** — selos orbitando; ao soltar, a magia repete (Awakened: selo extra: repete mais uma vez) | repeat buff | poewiki.net/wiki/Awakened_Unleash_Support |
| Awakened Vicious Projectiles Support | 72 | green | 130% | projétil físico forte, mais lento — Awakened: projétil ainda mais pesado | **SIM** — projétil mais lento e pesado (Awakened: projétil ainda mais pesado) | proj-speed | poewiki.net/wiki/Awakened_Vicious_Projectiles_Support |
| Awakened Void Manipulation Support | 72 | green | 130% | +dano de caos, menos elemental — Awakened: caos ainda maior | **SIM** — efeito tingido de roxo-vazio (Awakened: caos ainda maior) | element | poewiki.net/wiki/Awakened_Void_Manipulation_Support |

## drop-disabled (1)

| nome | req | cor | mult | efeito mecânico | TEM visual? o que muda na ativa | fx | fonte |
|---|---|---|---|---|---|---|---|
| Item Quantity Support | 24 | green | 100% | +quantidade de itens (drop-disabled) | **NÃO — só número** | — | poewiki.net/wiki/Item_Quantity_Support |

## Implementação (ETAPA 4)

Spec pura em `app/src/engine/supports.js` (`supportSpec`/`supportMods`),
executada pelo `run.js` reusando `supportMods`/`modsOf`: repetição com
eco/fantasma, projéteis (contagem/leque/paralelo/rajada/nova/fork/chain/
pierce/retorno/velocidade/tamanho), área (maior/menor/splash/ancestral/
cascade/intensify), cor/elemento/ailment/status no alvo, quantidade e tipo
de entidade (totem/balista/trap/mina/minion/phantasm/miragem), gatilhos,
entrega de maldição/marca, buffs visíveis no jogador e efeitos on-hit/on-kill.
Os 38 só-número entram só nos números (dano/crit/penetração/leech/
reserva/nível/quality/drop), sem VFX inventado.
Adaptação survivors mantida: mira automática e loop por cooldown; gatilho
dispara a própria ativa do grupo (não há segunda gema ligada separada).
