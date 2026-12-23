# Skills de referência — faixa alta (reqLevel 17+)

Catálogo + auditoria. **Não é implementação**: nenhuma linha de código foi alterada para produzir este documento.

## Escopo e método

- Fonte de nomes/req/tags: `data/actives.json` (542 ativas). **Base** = sem tag `Vaal` e sem ser transfigurada `X of Y` onde `X` é outra ativa existente (prefixo mais longo — é isso que exclui `Eye of Winter of Finality/Transience`, cuja base é `Eye of Winter`, e mantém `Purity of Fire/Ice/Lightning/Elements` e `Sigil of Power`, que são base).
- Resultado: **122 ativas base com reqLevel ≥ 17** — req 24: 38 · req 28: 59 · req 34: 24 · req 38: 1. Não há base em 17–23 nem 29–37 nesta base de dados; a faixa “alta” é, na prática, 24/28/34/38.
- **Vaal e transfiguradas derivam da base** (não ganham linha própria): Vaal = mesmo comportamento-base com efeito Vaal próprio (souls, geralmente maior/diferente — ex.: Vaal Cyclone prende, Vaal Earthquake repete, Vaal Discipline/Haste/Grace são buffs temporários, não auras reservadas); transfigurada = variante da base com mecânica alterada (ex.: `Ball Lightning of Orbiting` gira em volta do conjurador). Para VFX, ambas herdam forma/cor da base com torção (ver auditoria §7).
- Implementação auditada: `app/src/engine/vfx.js` (perfis `LOW/MID/HIGH`, `vfxFor`, desenho de projétil/arco/nova/beam/zona), `gemBehavior`/`castGroup`/`effectiveBehavior` e loops de entidades em `app/src/engine/run.js`, `audio.js` (som), e — só onde a faixa depende dele — `entityKindForGem`/`entityStats`/`AURAS`/`auraInfo` em `app/src/engine/engine.js`.
- Coluna “som/impacto” descreve o som/impacto **real do PoE** (descritivo, p/ referência de síntese), não um arquivo de áudio.
- Fonte de cada linha: `poewiki.net/wiki/<Nome>` (espaços como `_`).

## Tabela — req 24 (38)

| nome | req | comportamento real PoE | forma VFX real | cor | minion/entidade visual | som/impacto | fonte |
|---|---|---|---|---|---|---|---|
| Alchemist's Mark | 24 | Marca **um** inimigo; dano de fogo/caos que ele recebe acumula e explode em AoE ao atingir o limiar (Burning Ground se ignite) | símbolo de marca sobre a cabeça + explosão de frasco | verde-veneno/laranja | — (marca no alvo) | borbulha ácida; estouro de frasco | poewiki.net/wiki/Alchemist's_Mark |
| Anger | 24 | Aura reservada: dano de fogo adicional p/ você e aliados | anel de aura no chão + chamas nos pés | laranja/vermelho | — | crepitar contínuo baixo; ativação com whoosh de fogo | poewiki.net/wiki/Anger |
| Autoexertion | 24 | Reserva mana e **dispara repetidamente os warcries ligados** (sem buff/charges p/ você) | ícone/buff, sem projétil próprio | laranja | — (gatilho) | clique de ativação; o som é o do warcry disparado | poewiki.net/wiki/Autoexertion |
| Automation | 24 | Ligada: **dispara repetidamente as magias ligadas** quando o cooldown acaba | buff, sem projétil próprio | verde-azulado | — (gatilho) | clique mecânico de ativação | poewiki.net/wiki/Automation |
| Bane | 24 | DoT de caos em área que **aplica as maldições ligadas** e se espalha ao matar amaldiçoado | onda roxa que se propaga entre inimigos | roxo/verde | — | sussurro grave, pulso de DoT | poewiki.net/wiki/Bane |
| Battlemage's Cry | 24 | Warcry: próximos ataques melee são exerted e disparam magias ligadas; buff de crit de magia por Power | onda de grito + runas arcanas | roxo/dourado | — | grito + estalo arcano | poewiki.net/wiki/Battlemage's_Cry |
| Conductivity | 24 | Hex: inimigos têm menos resistência a raio e chance de serem shocked | símbolo hex sobre a cabeça, faíscas | amarelo elétrico | — | zumbido elétrico curto | poewiki.net/wiki/Conductivity |
| Convocation | 24 | **Recolhe todos os minions** p/ perto de você + regen de vida temporário neles | portal/anel de recall nos minions e no jogador | azul espectral | os minions existentes (teleportam) | whoosh de teleporte coletivo | poewiki.net/wiki/Convocation |
| Despair | 24 | Hex: menos resistência a caos + dano de caos ao longo do tempo recebido maior | símbolo hex, névoa roxa | roxo/verde | — | sussurro sombrio | poewiki.net/wiki/Despair |
| Determination | 24 | Aura reservada: mais armadura p/ você e aliados | anel de aura, brilho metálico nos pés | bronze/dourado | — | clang metálico na ativação | poewiki.net/wiki/Determination |
| Discipline | 24 | Aura reservada: +Energy Shield p/ você e aliados | anel de aura, véu azul-roxo | azul/roxo | — | hum cristalino | poewiki.net/wiki/Discipline |
| Dread Banner | 24 | Banner reservado: impale chance/efeito p/ aliados; pode **plantar** p/ buff maior temporário | estandarte nas costas; plantado, fincado no chão com anel | cinza/vermelho-sangue | **estandarte** (plantado) | pano tremulando; fincada seca | poewiki.net/wiki/Dread_Banner |
| Elemental Weakness | 24 | Hex: menos resistências elementais | símbolo hex multicolorido | laranja/azul/amarelo | — | acorde dissonante curto | poewiki.net/wiki/Elemental_Weakness |
| Energy Blade | 24 | Buff: sacrifica ES máximo e transforma espadas equipadas em **lâminas de energia** | espadas viram lâminas translúcidas crepitantes | azul elétrico/branco | — (arma transformada) | zumbido de sabre de luz ao ativar | poewiki.net/wiki/Energy_Blade |
| Enfeeble | 24 | Hex: inimigos causam menos dano, menos accuracy/crit | símbolo hex apagado | cinza-azulado | — | tom grave abafado | poewiki.net/wiki/Enfeeble |
| Flammability | 24 | Hex: menos resistência a fogo, chance de ignite | símbolo hex em chamas | laranja/vermelho | — | crepitar | poewiki.net/wiki/Flammability |
| Frostbite | 24 | Hex: menos resistência a gelo, chance de freeze | símbolo hex de gelo | azul-claro/branco | — | estalo de gelo | poewiki.net/wiki/Frostbite |
| General's Cry | 24 | Warcry: provoca e **invoca Mirage Warriors de cadáveres** que usam seu ataque melee ligado | onda de grito + guerreiros espectrais surgindo | dourado espectral | **Mirage Warriors** (temporários) | grito + aço espectral | poewiki.net/wiki/General's_Cry |
| Grace | 24 | Aura reservada: +evasão p/ você e aliados | anel de aura, rastros de vento | verde-claro | — | sopro de vento | poewiki.net/wiki/Grace |
| Haste | 24 | Aura reservada: velocidade de ataque/conjuração/movimento | anel de aura, linhas de velocidade | verde-azulado | — | whoosh rápido | poewiki.net/wiki/Haste |
| Hatred | 24 | Aura reservada: dano físico adicional como gelo | anel de aura gélido | azul-gelo | — | vento frio | poewiki.net/wiki/Hatred |
| Infernal Cry | 24 | Warcry: provoca, aplica Combust (explode ao morrer) e exerts ataques melee c/ explosão | onda de grito flamejante | laranja/vermelho | — | grito + rugido de fogo | poewiki.net/wiki/Infernal_Cry |
| Malevolence | 24 | Aura reservada: mais dano ao longo do tempo | anel de aura roxo-esverdeado | roxo/verde | — | borbulha venenosa baixa | poewiki.net/wiki/Malevolence |
| Petrified Blood | 24 | Buff reservado: parte do dano abaixo de meia vida é prevenido e pago ao longo do tempo; vida travada em low-life | sangue petrificado/crostas no corpo, orbe vermelho | vermelho/cinza | — | batida grave, pedra rachando | poewiki.net/wiki/Petrified_Blood |
| Plague Bearer | 24 | Infecta **você**: acumula Plague Value envenenando e, ao reativar, irradia DoT de caos ao redor | nuvem verde ao redor do jogador | verde-veneno | — (aura pessoal de DoT) | borbulha tóxica contínua | poewiki.net/wiki/Plague_Bearer |
| Pride | 24 | Aura reservada: inimigos próximos tomam mais dano físico (cresce c/ tempo perto) | anel de aura opressivo | laranja/bronze | — | pulso grave | poewiki.net/wiki/Pride |
| Punishment | 24 | Hex: inimigos em low-life tomam muito mais dano; buff p/ quem mata amaldiçoado | símbolo hex vermelho | vermelho/laranja | — | tom ameaçador | poewiki.net/wiki/Punishment |
| Purity of Elements | 24 | Aura reservada: +resistências elementais e imunidade a ailments elementais | anel de aura prismático | laranja/azul/amarelo | — | acorde cristalino | poewiki.net/wiki/Purity_of_Elements |
| Purity of Fire | 24 | Aura reservada: +resistência a fogo e max fire res | anel de aura flamejante | laranja/branco | — | crepitar suave | poewiki.net/wiki/Purity_of_Fire |
| Purity of Ice | 24 | Aura reservada: +resistência a gelo e max cold res | anel de aura gélido | azul/branco | — | sino de gelo | poewiki.net/wiki/Purity_of_Ice |
| Purity of Lightning | 24 | Aura reservada: +resistência a raio e max lightning res | anel de aura elétrico | amarelo/branco | — | faísca suave | poewiki.net/wiki/Purity_of_Lightning |
| Rallying Cry | 24 | Warcry: buff de dano/regen de mana p/ aliados escalando c/ Power dos inimigos | onda de grito dourada | dourado | — | grito de comando | poewiki.net/wiki/Rallying_Cry |
| Spellslinger | 24 | Reserva mana: magias ligadas **disparam ao atacar com varinha** (projéteis) | buff na varinha, sem projétil próprio | roxo/dourado | — (gatilho) | clique de ativação; som é o da magia disparada | poewiki.net/wiki/Spellslinger |
| Temporal Chains | 24 | Hex: inimigos mais lentos e efeitos neles duram mais | símbolo hex com correntes/relógio | roxo | — | tique-taque distorcido | poewiki.net/wiki/Temporal_Chains |
| Vengeful Cry | 24 | Warcry de **retaliação** (só após Savage Hit): provoca, buff de Rage (gera, +max, não decai) | onda de grito vermelha | vermelho | — | grito de fúria | poewiki.net/wiki/Vengeful_Cry |
| Vulnerability | 24 | Hex: inimigos tomam mais dano físico/DoT físico, chance de bleed | símbolo hex de sangue | vermelho | — | rasgo grave | poewiki.net/wiki/Vulnerability |
| Wrath | 24 | Aura reservada: dano de raio adicional (ataques e magias) | anel de aura elétrico | amarelo/branco | — | crepitar elétrico | poewiki.net/wiki/Wrath |
| Zealotry | 24 | Aura reservada: mais dano de magia e crit de magia, chance de Consecrated Ground | anel de aura sagrado | dourado/branco | — | coro/hum sagrado | poewiki.net/wiki/Zealotry |

## Tabela — req 28 (59)

| nome | req | comportamento real PoE | forma VFX real | cor | minion/entidade visual | som/impacto | fonte |
|---|---|---|---|---|---|---|---|
| Animate Guardian | 28 | Invoca guardião que usa **equipamento que você dá** a ele (persiste) | armadura/armas animadas flutuando | dourado/aço | **Animate Guardian** (equipado) | clang de armadura se montando | poewiki.net/wiki/Animate_Guardian |
| Armageddon Brand | 28 | Brand que **gruda no inimigo** e chama meteoros periódicos nele | runa no alvo + meteoro caindo do céu | laranja/vermelho | brand grudada no alvo | assobio de meteoro, explosão | poewiki.net/wiki/Armageddon_Brand |
| Artillery Ballista | 28 | Totem-balista que dispara **chuva de flechas** em área | balista de madeira disparando p/ cima | laranja/madeira | **balista** (totem) | corda estalando, chuva de flechas | poewiki.net/wiki/Artillery_Ballista |
| Ball Lightning | 28 | Orbe lento que **zapa inimigos próximos periodicamente** enquanto viaja | esfera elétrica com arcos p/ alvos | amarelo/branco | — (orbe viajante) | crepitar elétrico contínuo, zap por tick | poewiki.net/wiki/Ball_Lightning |
| Blade Flurry | 28 | Canaliza golpes melee rápidos; ao soltar, **lâminas voam** nos inimigos | arco de lâminas + projéteis de lâmina ao soltar | azul-aço/branco | — | cortes rápidos, sibilo ao soltar | poewiki.net/wiki/Blade_Flurry |
| Bladefall | 28 | Lâminas caem do céu em volleys sobre a área (e ficam p/ Blade Blast) | chuva de lâminas espectrais fincadas | azul-aço | lâminas no chão (temporárias) | assobio e fincada metálica | poewiki.net/wiki/Bladefall |
| Bladestorm | 28 | Golpe melee que deixa **tempestade de lâminas girando** no lugar | redemoinho de lâminas persistente | aço/dourado | tempestade de lâminas (zona) | redemoinho cortante contínuo | poewiki.net/wiki/Bladestorm |
| Blast Rain | 28 | Flechas sobem e **chovem** na área, explodindo | arco de flechas caindo, explosões no chão | laranja | — | assobio de queda, explosões em série | poewiki.net/wiki/Blast_Rain |
| Boneshatter | 28 | Strike que gera Trauma em você (mais dano, mas você toma dano) e pulsa AoE | impacto ósseo com onda de choque | osso/vermelho | — | osso quebrando, baque grave | poewiki.net/wiki/Boneshatter |
| Charged Dash | 28 | Canaliza: miragem avança e você **dash** até ela, explodindo no caminho | miragem elétrica + rastro de raios | amarelo | miragem (temporária) | zumbido crescente, estalo do dash | poewiki.net/wiki/Charged_Dash |
| Conflagration | 28 | Flechas de fogo chovem, **fincam no chão** e explodem em cadeia se outra cai perto | flechas flamejantes fincadas explodindo | laranja/vermelho | flechas fincadas (temporárias) | chuva de fogo, explosões encadeadas | poewiki.net/wiki/Conflagration |
| Consecrated Path | 28 | **Teleporta** até o inimigo e slam, deixando Consecrated Ground | slam sagrado + chão consagrado brilhante | dourado/branco | — | whoosh de teleporte, baque sagrado | poewiki.net/wiki/Consecrated_Path |
| Crackling Lance | 28 | Lança de raio em linha; canalizar/parado gera Intensify (mais dano, menos área) | feixe-lança elétrico estreito | amarelo/branco | — | crack elétrico agudo | poewiki.net/wiki/Crackling_Lance |
| Cremation | 28 | Projétil que vira **gêiser de fogo** sobre cadáver/chão, cuspindo projéteis | gêiser vulcânico cuspindo bolas de fogo | laranja | gêiser (zona) | borbulha de magma, cuspe de fogo | poewiki.net/wiki/Cremation |
| Cyclone | 28 | Canaliza **girando e se movendo**, acertando ao redor | redemoinho ao redor do jogador em movimento | aço/bege | — | redemoinho contínuo | poewiki.net/wiki/Cyclone |
| Dark Pact | 28 | **Sacrifica vida de um minion** (ou sua) p/ explosão de caos em cadeia nos minions | explosão roxa a partir do esqueleto/minion | roxo/vermelho | usa minion existente como fonte | implosão sombria | poewiki.net/wiki/Dark_Pact |
| Discharge | 28 | **Consome todas as charges** e explode em nova elemental conforme os tipos | nova tri-elemental grande | amarelo/laranja/azul | — | explosão elétrica massiva | poewiki.net/wiki/Discharge |
| Divine Blast | 28 | Feixe do escudo implodindo no alvo, energia fica e depois **explode maior** | feixe sagrado + orbe que detona | dourado/branco | orbe de energia (temporária) | hum sagrado, detonação | poewiki.net/wiki/Divine_Blast |
| Divine Ire | 28 | Canaliza feixe, ganha stages e **solta onda** de dano físico→raio | feixe contínuo + onda ao soltar | dourado/branco | — | hum crescente, descarga da onda | poewiki.net/wiki/Divine_Ire |
| Dominating Blow | 28 | Strike que, ao matar, **invoca Sentinel** do inimigo morto | golpe sagrado; sentinelas espectrais lutando | dourado | **Sentinels** (de inimigos mortos) | golpe, sino ao invocar | poewiki.net/wiki/Dominating_Blow |
| Earthquake | 28 | Slam que deixa fissura e **aftershock** após atraso | rachadura no chão, erupção atrasada | marrom/laranja | fissura (temporária) | baque, rumble, erupção | poewiki.net/wiki/Earthquake |
| Explosive Arrow | 28 | Flechas **fincam e acumulam**, explodindo após fuse (mais stacks = mais dano/área) | flechas fincadas com pavio aceso | laranja | flechas fincadas no alvo | fincada, pavio, explosão grande | poewiki.net/wiki/Explosive_Arrow |
| Explosive Concoction | 28 | Arremessa frascos que explodem (consome charges de frasco, tri-elemental) | frasco girando explodindo | laranja/azul/amarelo | — | vidro quebrando, explosão | poewiki.net/wiki/Explosive_Concoction |
| Eye of Winter | 28 | Olho de gelo viajante que **dispara estilhaços em espiral** ao redor | olho gélido girando cuspindo shards | azul-gelo/branco | — (olho viajante) | vento gelado, shards sibilando | poewiki.net/wiki/Eye_of_Winter |
| Firestorm | 28 | Chuva de bolas de fogo na área, deixando Burning Ground | meteoros de fogo caindo, chão queimando | laranja | — | chuva de fogo contínua | poewiki.net/wiki/Firestorm |
| Flameblast | 28 | Canaliza **círculo crescente** e solta explosão de fogo proporcional | círculo de fogo crescendo no chão | laranja/vermelho | — | rugido crescente, explosão | poewiki.net/wiki/Flameblast |
| Flamethrower Trap | 28 | Trap que, ao disparar, **cospe cone de fogo contínuo** girando | trap no chão com jato de chamas | laranja/amarelo | **trap** (lança-chamas) | rugido de lança-chamas | poewiki.net/wiki/Flamethrower_Trap |
| Glacial Cascade | 28 | **Onda de espinhos de gelo** avançando em linha, explodindo no fim | fileira de cristais emergindo | azul-gelo | — | gelo emergindo em sequência | poewiki.net/wiki/Glacial_Cascade |
| Hexblast | 28 | Explode área; se acertar inimigo **amaldiçoado, remove a maldição** p/ dano muito maior | explosão roxa sobre o hex | roxo/vermelho | — | implosão arcana | poewiki.net/wiki/Hexblast |
| Holy Hammers | 28 | Slam que chama **martelo sagrado do céu**; acertar cascateia outro adiante (Power Charge = lados) | martelos dourados caindo em cascata | dourado/branco | martelos caindo (temporários) | sino/baque sagrado por martelo | poewiki.net/wiki/Holy_Hammers |
| Ice Crash | 28 | Slam de gelo em estágios de área crescente ao redor | anéis de gelo expandindo | azul-gelo/branco | — | gelo rachando em ondas | poewiki.net/wiki/Ice_Crash |
| Ice Trap | 28 | Trap que explode em gelo ao ser disparada | trap gélida explodindo em shards | azul-gelo | **trap** | estalo e estilhaço de gelo | poewiki.net/wiki/Ice_Trap |
| Kinetic Blast | 28 | Projéteis de varinha que **explodem ao acertar** (parede/chão/inimigo) | orbes roxos explodindo em área | roxo | — | estouro cinético | poewiki.net/wiki/Kinetic_Blast |
| Kinetic Rain | 28 | Projéteis cinéticos **chovem mirando inimigos**, com marcadores no chão antes | marcadores + chuva de orbes roxos | roxo/azul | marcadores de queda | assobio de queda, estouros | poewiki.net/wiki/Kinetic_Rain |
| Lancing Steel | 28 | Arremessa lâminas de aço; consome Steel Shards p/ mais projéteis/impale | lâminas de aço voando | aço/branco | — | sibilo metálico | poewiki.net/wiki/Lancing_Steel |
| Lightning Conduit | 28 | Raios caem em inimigos **shocked** próximos, removendo o shock | raios do céu nos alvos marcados | amarelo/roxo | — | trovões em série | poewiki.net/wiki/Lightning_Conduit |
| Lightning Spire Trap | 28 | Trap que vira **espira** disparando raios repetidos | espira elétrica no chão | amarelo | **espira** (trap) | zaps repetidos | poewiki.net/wiki/Lightning_Spire_Trap |
| Penance Brand | 28 | Brand que gruda, acumula energia e **explode** ao expirar/remover | runa dourada/roxa no alvo, explosão final | dourado/roxo | brand grudada no alvo | hum crescente, explosão | poewiki.net/wiki/Penance_Brand |
| Pestilent Strike | 28 | Strike venenoso; ao matar envenenado, **espalha o veneno** em AoE | golpe verde, nuvem ao matar | verde-veneno | — | corte úmido, nuvem tóxica | poewiki.net/wiki/Pestilent_Strike |
| Pyroclast Mine | 28 | Mina que, detonada, dispara **projéteis de fogo em nova** (aura de crit por mina próxima) | mina no chão cuspindo fogo em leque | laranja | **mina** | clique de armar, explosão em leque | poewiki.net/wiki/Pyroclast_Mine |
| Rage Vortex | 28 | Arremessa machado que vira **vórtice girando** que viaja e consome Rage | machado-redemoinho viajante | vermelho/dourado | vórtice (zona móvel) | redemoinho cortante | poewiki.net/wiki/Rage_Vortex |
| Raise Spectre | 28 | Levanta **espectro de um cadáver** com as habilidades do monstro | fantasma translúcido do monstro | azul espectral/roxo | **Spectre** (tipo do cadáver) | sussurro espectral ao levantar | poewiki.net/wiki/Raise_Spectre |
| Reap | 28 | Foice de sangue em arco que aplica DoT físico e gera Blood Charges | arco de foice vermelha | vermelho/roxo | — | corte de foice, sangue | poewiki.net/wiki/Reap |
| Scourge Arrow | 28 | Canaliza flecha de caos; solta projétil que **dispara espinhos** ao longo do caminho | flecha roxa/verde cuspindo espinhos | verde/roxo | — | tensão do arco, espinhos sibilando | poewiki.net/wiki/Scourge_Arrow |
| Seismic Trap | 28 | Trap que gera **ondas sísmicas repetidas** em área | trap tremendo, ondas de terra | marrom/laranja | **trap** | tremores repetidos | poewiki.net/wiki/Seismic_Trap |
| Shock Nova | 28 | Nova de raio em anel (centro e anel têm dano/efeito distintos) | anel elétrico expandindo | amarelo/branco | — | estalo elétrico em anel | poewiki.net/wiki/Shock_Nova |
| Shockwave Totem | 28 | Totem que pulsa **ondas de choque** físicas ao redor | totem de pedra pulsando | marrom/branco | **totem** | baque sísmico por pulso | poewiki.net/wiki/Shockwave_Totem |
| Somatic Shell | 28 | Projétil aplica **barreira cinética** no inimigo; absorve dano e explode, lançando outro projétil | bolha/barreira azul ao redor do alvo | azul cinético | barreira no alvo | hum de barreira, estouro | poewiki.net/wiki/Somatic_Shell |
| Soulrend | 28 | Projétil **teleguiado** de caos com DoT, que busca inimigos | espírito roxo perseguindo | roxo/verde | — | sussurro perseguindo | poewiki.net/wiki/Soulrend |
| Spectral Shield Throw | 28 | Arremessa **cópia espectral do escudo** que ricocheteia e volta | escudo espectral girando | azul espectral | — | sibilo de escudo girando | poewiki.net/wiki/Spectral_Shield_Throw |
| Storm Rain | 28 | Flechas chovem na área deixando **tempestade elétrica** no chão | chuva de flechas + zona de raios | amarelo | zona de tempestade | chuva + crepitar elétrico | poewiki.net/wiki/Storm_Rain |
| Stormbind | 28 | Canaliza colocando **runas**; soltar faz raios caírem nelas em cadeia | runas no chão, raios em sequência | amarelo/branco | runas (temporárias) | trovões em cadeia | poewiki.net/wiki/Stormbind |
| Summon Reaper | 28 | Invoca **Reaper** que consome outros minions p/ ficar mais forte, foice com bleed | ceifadora sombria com foice | roxo/vermelho | **Reaper** | foice cortando, sussurro | poewiki.net/wiki/Summon_Reaper |
| Tectonic Slam | 28 | Slam que gera **fissuras** de fogo; consome Endurance Charge p/ fissuras extras | fissuras flamejantes no chão | laranja | fissuras (temporárias) | terra rachando com fogo | poewiki.net/wiki/Tectonic_Slam |
| Thunderstorm | 28 | Flecha cria **tempestade** que cega; entrar/sair carrega estágios, sair no máximo explode (Thunderburst) | nuvem de tempestade com raios | amarelo/azul | tempestade (zona) | trovão contínuo, explosão final | poewiki.net/wiki/Thunderstorm |
| Tornado Shot | 28 | Flecha que, ao chegar, **explode em projéteis secundários** em todas as direções | flecha verde explodindo em leque | verde-claro | — | sibilo, explosão de flechas | poewiki.net/wiki/Tornado_Shot |
| Vortex | 28 | Nova de gelo instantânea que deixa **vórtice de DoT** no chão | redemoinho gélido persistente | azul-gelo/branco | vórtice (zona) | vento gelado contínuo | poewiki.net/wiki/Vortex |
| Wild Strike | 28 | Strike melee + **efeito secundário aleatório** de fogo/gelo/raio (explosão, projétil ou cadeia) | golpe + explosão/projétil/faísca elemental | laranja/azul/amarelo | — | golpe + elemento aleatório | poewiki.net/wiki/Wild_Strike |
| Winter Orb | 28 | Canaliza p/ carregar **orbe que gira ao redor** disparando projéteis de gelo; stages decaem | orbe gélido orbitando cuspindo shards | azul-gelo/branco | orbe orbital (temporária) | vento gelado, shards por disparo | poewiki.net/wiki/Winter_Orb |

## Tabela — req 34 (24) e req 38 (1)

| nome | req | comportamento real PoE | forma VFX real | cor | minion/entidade visual | som/impacto | fonte |
|---|---|---|---|---|---|---|---|
| Ambush | 34 | **Teleporta atrás** do inimigo; próximo ataque tem crit garantido/extra | teleporte sombrio atrás do alvo | roxo/vermelho | — | whoosh sombrio, golpe crítico | poewiki.net/wiki/Ambush |
| Berserk | 34 | Buff que **consome Rage** acelerando: mais dano/velocidade, menos dano recebido | aura de fúria vermelha no corpo | vermelho/dourado | — | rugido, batimento acelerado | poewiki.net/wiki/Berserk |
| Destructive Link | 34 | **Link** num aliado: dano dele é refletido/amplificado, vocês compartilham efeitos | feixe de link vermelho/roxo entre os dois | vermelho/roxo | aliado linkado | hum de link, estalo ao refletir | poewiki.net/wiki/Destructive_Link |
| Flame Link | 34 | Link: aliado ganha dano de fogo adicional e você queima inimigos próximos dele | feixe flamejante entre os dois | laranja | aliado linkado | crepitar do feixe | poewiki.net/wiki/Flame_Link |
| Frost Shield | 34 | **Cúpula de gelo** ao redor: reduz dano de projéteis e explode ao acabar/quebrar | cúpula translúcida de gelo | azul-gelo/branco | cúpula (zona defensiva) | gelo se formando, estilhaço final | poewiki.net/wiki/Frost_Shield |
| Frozen Legion | 34 | Invoca **soldados de gelo** que golpeiam com sua arma e se estilhaçam | fileira de estátuas/soldados gélidos golpeando | azul-gelo | **soldados de gelo** (temporários) | gelo rachando, golpes em uníssono | poewiki.net/wiki/Frozen_Legion |
| Hydrosphere | 34 | Esfera de água que **segue você/alvo**, pulsa gelo e pode ser infundida c/ raio/fogo | esfera aquosa flutuante pulsando | azul/roxo | esfera (entidade móvel) | água borbulhando, pulso | poewiki.net/wiki/Hydrosphere |
| Immortal Call | 34 | Guard: consome Endurance Charges, **reduz dano recebido** por curta duração | escudo/anel protetor dourado | bronze/dourado | — | clang protetor | poewiki.net/wiki/Immortal_Call |
| Intuitive Link | 34 | Link: magias ligadas **disparam a partir do aliado** linkado | feixe arcano entre os dois | azul/roxo | aliado linkado | hum arcano | poewiki.net/wiki/Intuitive_Link |
| Phase Run | 34 | Buff de **velocidade + phasing** (atravessa inimigos), consome Frenzy Charges | rastro fantasma ao correr | roxo-claro | — | whoosh de corrida fantasma | poewiki.net/wiki/Phase_Run |
| Protective Link | 34 | Link: você **absorve parte do dano** do aliado linkado | feixe dourado protetor | dourado/branco | aliado linkado | hum protetor | poewiki.net/wiki/Protective_Link |
| Sigil of Power | 34 | Círculo no chão: ficar dentro e gastar mana **carrega estágios** que buffam magias | sigilo rúnico no chão brilhando por estágio | roxo/branco | sigilo (zona) | hum rúnico crescente | poewiki.net/wiki/Sigil_of_Power |
| Snipe | 34 | Canaliza mira e solta **flecha perfurante** de dano crescente c/ estágios | flecha carregada com mira | dourado/branco | — | tensão do arco, disparo potente | poewiki.net/wiki/Snipe |
| Soul Link | 34 | Link: aliado ganha ES e você **absorve dano** por ele via ES | feixe espectral entre os dois | azul espectral/roxo | aliado linkado | hum espectral | poewiki.net/wiki/Soul_Link |
| Summon Carrion Golem | 34 | Golem de carne/osso; buff de dano físico p/ minions não-golem | golem de carniça com ossos | verde/osso | **Carrion Golem** | carne/osso se montando, rugido | poewiki.net/wiki/Summon_Carrion_Golem |
| Summon Chaos Golem | 34 | Golem de caos; buff de redução de dano físico p/ você | golem roxo com aura de caos | roxo/verde | **Chaos Golem** | borbulha de caos ao surgir | poewiki.net/wiki/Summon_Chaos_Golem |
| Summon Flame Golem | 34 | Golem de fogo que cospe projéteis; buff de dano | golem flamejante | laranja | **Flame Golem** | rugido de fogo | poewiki.net/wiki/Summon_Flame_Golem |
| Summon Ice Golem | 34 | Golem de gelo; buff de crit/accuracy p/ você | golem cristalino de gelo | azul-gelo | **Ice Golem** | gelo se formando | poewiki.net/wiki/Summon_Ice_Golem |
| Summon Lightning Golem | 34 | Golem elétrico que dispara raios; buff de velocidade de ataque/conjuração | golem crepitante | amarelo | **Lightning Golem** | crepitar elétrico | poewiki.net/wiki/Summon_Lightning_Golem |
| Summon Stone Golem | 34 | Golem de pedra tanque com slam; buff de regen de vida p/ você | golem rochoso grande | marrom/pedra | **Stone Golem** | pedra se montando, baque | poewiki.net/wiki/Summon_Stone_Golem |
| Temporal Rift | 34 | **Volta no tempo** p/ posição/vida/mana/ES de segundos atrás | fenda temporal, rastro reverso | roxo/azul | — | som reverso distorcido | poewiki.net/wiki/Temporal_Rift |
| Tornado | 34 | **Tornado** que avança refletindo projéteis que o atingem, dano físico ao redor | funil de vento viajante | azul-claro/branco | tornado (entidade móvel) | vento uivante contínuo | poewiki.net/wiki/Tornado |
| Vampiric Link | 34 | Link: você **rouba vida** do aliado linkado p/ se curar (e buffa ele) | feixe de sangue entre os dois | vermelho | aliado linkado | pulso de sangue | poewiki.net/wiki/Vampiric_Link |
| Void Sphere | 34 | Esfera do vazio que **puxa inimigos** e aplica DoT de caos/físico | esfera negra/roxa com vórtice | roxo-escuro | esfera (zona móvel curta) | hum grave de vácuo | poewiki.net/wiki/Void_Sphere |
| Arcanist Brand | 38 | Brand que gruda no inimigo e **dispara as magias ligadas** nele periodicamente | runa arcana no alvo soltando magias | roxo/azul | brand grudada no alvo | estalo arcano por disparo | poewiki.net/wiki/Arcanist_Brand |

## DIVERGÊNCIAS vs implementação atual

Auditoria de `gemBehavior`/`castGroup` (`run.js`), perfis/desenho (`vfx.js`), `audio.js` e entidades/auras (`engine.js`). Só divergências reais; adaptação legítima ao formato survivors (auto-cast no inimigo mais próximo, cooldown fixo por família, dano escalando por req/nível da gema) **não** é listada como erro. Correção sugerida é direção, não código.

**Resumo quantitativo:** das 122, `gemBehavior` distribui: projectile 31 · aura 16 · meteor 15 · curse 12 · minion 12 · melee 9 · beam 7 · warcry 6 · movement 5 · trap 4 · nova 3 · totem 2. Perfil VFX explícito: **122/122** (121 em `HIGH` + `General's Cry` em `MID`). Ou seja: cobertura de perfil é total; o problema é família de comportamento genérica e perfil que não aparece na tela (itens 1, 10).

### 1. Família errada — a skill faz outra coisa (crítico)

- **`Pyroclast Mine` vira `aura` e morre**: `gemBehavior` testa tag `Aura` antes de `Trap/Mine`, e a mina tem tag `Aura` (a aura de crit dela). `castGroup` em `aura` só retorna cooldown; e `auraInfo('Pyroclast Mine')` é nulo, então nem reserva/buff ela dá. Gema morta. *Correção: testar `Mine/Trap` antes de `Aura` (ou exceção por nome).*
- **Gatilhos/buffs viram projétil**: `Automation`, `Spellslinger`, `Energy Blade`, `Petrified Blood`, `Berserk`, `Immortal Call`, `Temporal Rift` e os 6 Links (`Destructive/Flame/Intuitive/Protective/Soul/Vampiric`) caem no default `projectile` e disparam forma colorida no inimigo. Nenhum reserva, linka, protege ou volta no tempo. `Autoexertion` cai em `warcry` e ele mesmo dá dano/slow/cura em vez de disparar warcries ligados. *Correção: família `trigger/buff/link` própria (reservar + disparar grupo ligado / aplicar buff com duração), mesmo que simplificada; no mínimo não disparar projétil.*
- **`Convocation`, `Dark Pact`, `Dominating Blow` viram invocação genérica** (tag `Minion`): Convocation deveria recolher minions existentes, Dark Pact sacrificar um, Dominating Blow ser strike que gera Sentinel ao matar — hoje os três spawnam minion melee novo (kind `minion`/`guardian` por regex de nome). *Correção: casos nomeados antes do teste de tag `Minion`.*
- **`Bane` e `Hexblast` viram curse sem dano**: entram em `curse` (só aplicam `e.curse`), mas Bane é DoT que aplica maldições ligadas e Hexblast é explosão que consome a maldição. `Alchemist's Mark` marca **todos** num raio de 340, não um alvo, e nunca explode. *Correção: Bane/Hexblast como `meteor`+curse; Mark como alvo único com contador.*
- **`Plague Bearer`, `Frost Shield`, `Sigil of Power` viram `meteor` no inimigo**: zona ofensiva centrada no alvo, quando o real é aura de DoT no jogador / cúpula defensiva / círculo de buff onde você fica. *Correção: zona centrada no jogador com efeito próprio (DoT ao redor / redução / buff por estágio).*
- **`Arcanist Brand`, `Armageddon Brand`, `Penance Brand` não grudam**: Arcanist vira projétil, as outras duas viram zona no chão; nenhuma acompanha o inimigo nem dispara magia ligada. *Correção: entidade `brand` anexada ao alvo com tick próprio.*
- **`Frozen Legion` vira arco melee**: sem soldados de gelo. *Correção: spawn temporário de entidades melee de gelo (reusa `minions`).*

### 2. `movement` não move o jogador

`Cyclone`, `Charged Dash`, `Consecrated Path`, `Ambush`, `Phase Run`: `castGroup` desenha uma linha até o inimigo e dá AoE nele; `P.x/P.y` nunca mudam, não há dash/teleporte/spin contínuo nem buff de velocidade/phasing. Cyclone em especial é canalização móvel, não teleporte de dano. *Correção: mover `P` (dash/teleporte p/ perto do alvo; Cyclone = aura de dano enquanto se move; Phase Run = buff de velocidade).*

### 3. `beam` apaga a canalização (7 skills, 1 linha reta)

`Blade Flurry`, `Divine Ire`, `Flameblast`, `Scourge Arrow`, `Snipe`, `Stormbind`, `Winter Orb` viram o mesmo feixe instantâneo em um alvo (cooldown 0,42s). Perde-se: círculo crescente (Flameblast), stages+onda (Divine Ire), orbe orbital que atira (Winter Orb), runas em cadeia (Stormbind), flecha carregada (Snipe/Scourge), lâminas ao soltar (Blade Flurry). *Correção: pelo menos separar “carga→solta” (raio/dano cresce e descarrega) de “orbe/runas persistentes”; Winter Orb pede entidade orbital.*

### 4. `projectile` reto apaga trajetórias-assinatura

Projétil genérico (580 px/s, reto, morre no 1º hit) para: chuva do céu (`Blast Rain`, `Storm Rain`, `Thunderstorm`, `Conflagration`, `Kinetic Rain` — hoje voam na horizontal), orbe que zapa ao passar (`Ball Lightning`), olho que cospe shards em espiral (`Eye of Winter`), flecha que finca e acumula (`Explosive Arrow`), gêiser (`Cremation`), escudo que ricocheteia/volta (`Spectral Shield Throw`), teleguiado com DoT (`Soulrend`), explosão ao acertar (`Kinetic Blast`), barreira que encadeia (`Somatic Shell`), strike+secundário elemental (`Wild Strike` — nem melee ela é hoje). *Correção: sub-tipos de projétil (`rain`, `orb-zap`, `spiral`, `fuse`, `bounce`, `homing`) reaproveitando `projs`/`zones`; chuva é a maior família afetada (5).*

### 5. `melee`/`nova`/`meteor` sem o segundo tempo da skill

- Arco único sem persistência: `Bladestorm`/`Rage Vortex` (tempestade/vórtice que fica), `Earthquake` (aftershock atrasado), `Tectonic Slam` (fissuras), `Ice Crash` (estágios), `Boneshatter` (Trauma em você), `Pestilent Strike` (espalhar veneno ao matar), `Holy Hammers` (cascata de martelos). *Correção: zona atrasada/persistente pós-golpe (`zones` já existe) + contador simples onde couber.*
- `Discharge` não consome charges; `Vortex` não deixa DoT no chão (nova sem zona); `Shock Nova` sem distinção anel/centro. *Correção: Discharge zera `P.charges` escalando dano; Vortex spawna `zone`.*
- `meteor` (zona+hit imediato) achata `Crackling Lance` (linha), `Glacial Cascade` (onda em linha), `Reap` (arco de foice), `Divine Blast` (implosão→explosão maior), `Lightning Conduit` (raios só em shocked), `Hydrosphere`/`Void Sphere`/`Tornado` (entidade móvel; hoje zona parada de 1,6s). *Correção: formas de área direcionais (linha/arco) e entidade móvel p/ esferas/tornado.*

### 6. Totem/trap: entidade certa, disparo genérico

- `Artillery Ballista` planta totem, mas ele atira projétil reto em vez de chuva de flechas; `Shockwave Totem` está ok (nova).
- As 4 traps explodem igual (nova): `Flamethrower Trap` deveria ser cone contínuo, `Lightning Spire Trap` espira de zaps repetidos, `Seismic Trap` ondas repetidas; só `Ice Trap` é explosão única. Traps também nascem em posição aleatória ao redor do jogador, não arremessadas no alvo. *Correção: disparo por nome dentro de `trap` (cone/espira/ondas) e spawn mirado.*

### 7. Minions: sprite e buff incompletos

- Todos lutam melee igual, exceto `spectre` (ranged). `Flame/Lightning Golem` deveriam atirar; `Raise Spectre` não herda tipo do cadáver; `Animate Guardian` não tem equipamento; `Summon Reaper` não consome outros minions.
- Buffs de golem: só `Stone` (regen pequeno) existe; `Chaos` seta `mn._chaosBuff` que nada lê; `Flame/Ice/Lightning/Carrion` sem buff.
- Sprite: `allySprite` só mapeia golem flame/ice/lightning/stone — **`Chaos` e `Carrion` caem no sprite de pedra**. Não há `ally-golem-chaos/carrion.webp` em `app/public/sprites/`.
- Tetos: fórmula `min(cap, 2+nível/3)` com `ENTITY_BASE` dá Guardian cap 2 (PoE: 1) e Spectre cap 3 fixo. *Correção: ataque ranged p/ golems elementais, buffs nomeados, 2 sprites novos, cap do Guardian 1.*

### 8. Auras, maldições e warcries sem identidade própria

- **Aura não tem visual persistente**: `castGroup` em `aura` não desenha nada e o burst inicial é excluído p/ aura; o perfil VFX (anel `nova`) nunca aparece. Buff vem só da tabela `AURAS` em `newRun` — e **`Dread Banner` não está nela**: sem reserva, sem buff, sem estandarte plantado (gema morta, igual Pyroclast). As outras 15 auras da faixa estão na tabela. *Correção: anel de aura desenhado ao redor de `P` por aura ativa + entrada do Dread Banner (e entidade estandarte se plantar).*
- **Maldição única e genérica**: um só `e.curse` por inimigo (nova sobrescreve), ícone 🔮 igual p/ todas, raio/duração iguais. Efeito real só em parte: `hurtEnemy` cobre Vulnerability/Punishment/Elemental Weakness/Flammability/Frostbite/Conductivity/Despair; slow cobre Temporal Chains/Enfeeble; `Alchemist's Mark`/`Bane`/`Hexblast` sem efeito (item 1). *Correção: ícone/cor por maldição e limite de maldições explícito.*
- **Warcry igual p/ todos**: dano+slow+**cura o jogador** em qualquer warcry; sem Mirage Warriors (`General's Cry`), sem exerted (`Battlemage's`/`Infernal`), sem buff por Power (`Rallying`), sem Rage nem trava de retaliação (`Vengeful Cry` dispara livre). *Correção: efeito nomeado por warcry; tirar a cura genérica.*

### 9. Som: 5 timbres por elemento, nenhum impacto

`audio.js` só tem `cast-fire/cold/lightning/chaos/physical` (oscilador único, throttle 140ms) disparado no cast; não há som de impacto, explosão, trap/totem/minion, aura, maldição ou warcry (grito soa como cast físico). Elemento é o primeiro tag que casar (Fire>Cold>Lightning>Chaos), então skills tri-elementais (`Discharge`, `Explosive Concoction`, `Wild Strike`) e físicas-sagradas (`Divine Blast`, `Holy Hammers`) soam como um elemento só/físico. *Correção: camada de impacto por família (`impact` do perfil VFX já distingue burst/zap/shards/cracks/splash/ring) + timbre de grito/ativação.*

### 10. VFX: perfil existe, mas nem sempre aparece ou acerta a cor

- **Forma invisível fora de projétil**: `shape` só é desenhada em projétil; em aura/curse/warcry/minion/melee/nova/meteor só `c1` + estilo de `nova`/`arc`/`zone` aparecem. Os olhos das maldições, orbes das auras, punhos/estrelas dos warcries e formas dos golems no perfil nunca são vistos. *Correção: desenhar `shape` também como ícone sobre alvo/jogador (maldição/marca), anel de aura e burst de invocação.*
- **Cores que divergem do real**: `Somatic Shell` bege/pedra (real: barreira azul cinética), `Energy Blade` roxo (real: azul elétrico/branco), `Discharge` amarelo/laranja sem o azul do gelo, `Explosive Concoction` só laranja (tri-elemental), `Wild Strike` sem amarelo do raio. *Correção: ajustar `c1/c2` desses 5 perfis.*
- **Transfigurada `Eye of Winter of …` quebra a herança**: `vfxFor` faz `name.split(' of ')[0]` → base `"Eye"`, que não existe, e cai no fallback genérico em vez de herdar `Eye of Winter`. Mesmo risco p/ qualquer base com “of” no nome. *Correção: casar o prefixo mais longo que exista em `EXPLICIT`.*
- **Transfigurada quase idêntica à base**: a “torção” troca `c1/c2`, mas se `c2` é branco (maioria dos perfis) a cor não muda — só tamanho +12% e spin. Vaal está melhor (vermelho, +35%, rastro shadow). *Correção: deslocar matiz de `c1` na transfigurada.*
- Ponto forte a manter: 122/122 com perfil explícito, formas variadas (arrow/orb/blade/claw/flask/eye/…) e `nova`/`zone`/`beam` com estilo por família — a divergência é de comportamento e de onde a forma é desenhada, não de cobertura.
