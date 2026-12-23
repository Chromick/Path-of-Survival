/* Inimigos e bosses — catálogo executável (refs-ui/INIMIGOS-REFERENCIA.md).
   Referência primeiro, igual skills/supports: identidade/comportamento PoE
   por ato, sprite recriado no estilo Death Must Die pixel HD (não é asset
   copiado da biblioteca de screenshots do Bruno). */
const E=(slug,name,behavior,element,visual,attack,hp=1,spd=1,dmg=1)=>({slug,name,behavior,element,visual,attack,hp,spd,dmg,sprite:'enemy-'+slug+'.webp'});
export const ACT_ENEMIES={
1:[E('zombie','Zumbi da Costa','melee','cold','corpse inchado cinza-azulado, olhos brancos, farrapos de marinheiro','mordida lenta e pesada',1.25,.82,1.15),
   E('cannibal','Canibal','fast','physical','selvagem magro de pele pintada, faca de osso','corre e corta rápido',.8,1.35,.9),
   E('sand-spitter','Sand Spitter','ranged','cold','caranguejo-serpente de areia com saco de veneno azul','cospe projétil à distância',.85,.9,1),
   E('rhoa','Rhoa','charger','physical','ave corredora grande de bico curvo e pernas longas','prepara e investe em linha',1,1.1,1.2)],
2:[E('ape','Macaco da Selva','fast','chaos','macaco escuro de olhos verdes, cauda longa','pula rápido e bate',.8,1.4,.9),
   E('bandit','Bandido','ranged','physical','bandido de capuz marrom com arco curto','flecha à distância, recua',.9,1,1),
   E('goatman','Goatman Shaman','caster','fire','homem-cabra com cajado e chamas laranja','bola de fogo telegrafada',.9,.85,1.15),
   E('devourer','Devourer','charger','chaos','verme subterrâneo de mandíbula circular','emerge e investe',1.35,.95,1.25)],
3:[E('blackguard','Blackguard','melee','fire','soldado de armadura negra e lança, elmo fechado','lançada disciplinada',1.15,1,1.1),
   E('undying','Undying','caster','chaos','morto-vivo de Sarn com garras e névoa roxa','projétil de caos',1,.9,1.15),
   E('miscreation','Miscreation','tank','lightning','abominação costurada grande, bobinas nas costas','soco lento em área',1.7,.72,1.3),
   E('voidbearer','Voidbearer','ranged','fire','cultista mascarado com orbe de fogo','rajada de fogo à distância',.9,.95,1.1)],
4:[E('pitbull','Cão do Pesadelo','fast','fire','cão demoníaco magro, olhos de brasa','mordida rápida',.8,1.45,.95),
   E('retch','Retch','exploder','chaos','zumbi inchado verde prestes a estourar','explode ao encostar/morrer',.9,1.05,1.3),
   E('mine-golem','Golem da Mina','tank','fire','golem de pedra negra com veios de magma','slam lento',1.8,.7,1.35),
   E('nightmare-cultist','Cultista do Pesadelo','caster','chaos','figura de manto vermelho e máscara branca','nova de caos telegrafada',.95,.88,1.2)],
5:[E('templar','Templário de Oriath','melee','fire','soldado templário dourado com maça','golpe pesado',1.2,1,1.15),
   E('kitava-cultist','Cultista de Kitava','caster','fire','cultista de máscara de madeira e chamas','chuva de fogo no jogador',.95,.9,1.2),
   E('hellion','Hellion','fast','fire','fera vermelha de crina flamejante','investida curta rápida',.85,1.4,1),
   E('oriath-brute','Bruto de Oriath','tank','physical','bruto acorrentado de armadura imperial','slam com corrente',1.75,.75,1.35)],
6:[E('mud-crab','Caranguejo da Lama','tank','cold','caranguejo gigante azul-cinza, garra enorme','pinçada lenta',1.6,.78,1.25),
   E('karui','Guerreiro Karui','melee','cold','guerreiro tatuado com mere de pedra','combo corpo a corpo',1.15,1.05,1.15),
   E('sea-witch','Bruxa do Mar','caster','cold','bruxa afogada de cabelo de alga, orbe azul','projétil gélido que desacelera',.9,.9,1.15),
   E('corrupted-rhoa','Rhoa Corrompida','charger','chaos','rhoa negra de olhos roxos','investida longa',1.05,1.15,1.25)],
7:[E('spider','Aranha Venenosa','fast','chaos','aranha negra de abdômen verde brilhante','mordida venenosa rápida',.8,1.45,.95),
   E('vaal-construct','Construto Vaal','tank','lightning','estátua vaal de pedra com núcleo elétrico','slam elétrico',1.7,.74,1.3),
   E('chaos-cultist','Cultista do Caos','caster','chaos','cultista de manto roxo e máscara de aranha','projétil de caos em leque',.95,.9,1.2),
   E('forest-ape','Símio da Floresta','charger','physical','símio grande de pelo verde-escuro','salta/investe',1.1,1.15,1.2)],
8:[E('solaris-zealot','Zelote de Solaris','caster','fire','zelote dourado com disco solar','feixe/chama solar telegrafada',1,.92,1.2),
   E('lunaris-zealot','Zelote de Lunaris','ranged','cold','zelote prateado com crescente lunar','projétil lunar gélido',1,.95,1.15),
   E('gemling','Gemling Legionnaire','tank','lightning','legionário com gemas cravadas na armadura','slam com gemas',1.65,.78,1.3),
   E('sarn-undying','Undying de Sarn','exploder','chaos','morto-vivo inchado de esgoto','explode em caos',.95,1.05,1.3)],
9:[E('scorpion','Escorpião da Areia','fast','chaos','escorpião ocre de ferrão roxo','ferroada rápida',.85,1.4,1),
   E('basilisk','Basilisco','ranged','chaos','réptil de crista e garganta verde','cuspe ácido',1.15,.9,1.2),
   E('doedre-cultist','Cultista de Doedre','caster','chaos','cultista deformado de três máscaras','maldição/projétil de caos',1,.9,1.25),
   E('sand-golem','Golem de Areia','tank','physical','golem de arenito com runas','slam de areia',1.8,.72,1.35)],
10:[E('kitava-brute','Bruto de Kitava','tank','fire','bruto demoníaco de mandíbula e chifres','slam flamejante',1.85,.76,1.4),
    E('corrupted-templar','Templário Corrompido','melee','fire','templário negro de olhos de fogo','golpe pesado',1.25,1.05,1.2),
    E('demon','Demônio Faminto','fast','chaos','demônio magro alado de garras','corta rápido',.9,1.45,1.05),
    E('ravenous-cultist','Cultista Faminto','caster','fire','cultista de boca costurada e orbe de fogo','mortar de fogo telegrafado',1,.9,1.25)]};
export const LAB_ENEMIES=[
 E('lab-guardian','Guardião Esqueleto','melee','physical','esqueleto imperial dourado com lança','lançada',1.15,1,1.1),
 E('lab-gargoyle','Gárgula do Labirinto','charger','lightning','gárgula de pedra com asas e olhos dourados','mergulha/investe',1.25,1.1,1.2),
 E('lab-cultist','Aspirante Caído','caster','fire','aspirante de manto dourado rasgado','projétil solar',.95,.9,1.15)];
export const ELITE_AFFIXES=[
 {id:'hasted',name:'Veloz',color:'#7fe0a8',icon:'💨',desc:'muito mais rápido',speed:1.45},
 {id:'armored',name:'Blindado',color:'#c8d0dc',icon:'🛡',desc:'muita vida, lento',hp:1.8,speed:.82},
 {id:'molten',name:'Magmático',color:'#ff7a2a',icon:'🔥',desc:'explode em fogo ao morrer',explode:'fire'},
 {id:'frost',name:'Gélido',color:'#7fd8ff',icon:'❄',desc:'aura que desacelera perto',aura:'cold'},
 {id:'storm',name:'Tempestuoso',color:'#a8d8ff',icon:'⚡',desc:'raios periódicos no jogador',zap:true},
 {id:'vampiric',name:'Vampírico',color:'#ff5a7a',icon:'🩸',desc:'regenera vida',regen:.012},
 {id:'summoner',name:'Invocador',color:'#c9a0ff',icon:'✦',desc:'invoca lacaios',summon:true},
 {id:'shielded',name:'Escudado',color:'#ffd94d',icon:'◆',desc:'escudo que absorve dano',shield:.45}];
const B=(slug,name,visual,attacks)=>({slug,name,visual,attacks});
export const BOSS_KITS={
1:B('brutus','Brutus, o Guarda','bruto prisioneiro enorme, ganchos e correntes, carne costurada',['hooks','slam','charge']),
2:B('vaal','Vaal Oversoul','golem vaal vermelho de pedra e metal, núcleo brilhante',['laser','slam','summon']),
3:B('dominus','Dominus, Alto Templário','templário alto de manto dourado e halo, forma ascendente',['rain','nova','spread']),
4:B('malachai','Malachai, o Pesadelo','figura de chifres de veado, coração exposto pulsante',['mortar','spikes','summon']),
5:B('kitava','Kitava, o Insaciável','deus faminto colossal, mandíbula cheia de dentes, chifres',['slam','mortar','summon']),
6:B('tsoagoth','Tsoagoth, Rei da Salmoura','caranguejo-rei colossal azul, garras e coroa de coral',['wave','slam','spikes']),
7:B('arakaali','Arakaali, Tecelã das Sombras','mulher-aranha de pernas longas e véu negro',['laser','spikes','summon']),
8:B('solaris-lunaris','Solaris e Lunaris','duas deusas gêmeas, metade fogo dourado metade gelo prateado',['rain','nova','spread']),
9:B('trindade','Trindade Depravada','três figuras fundidas — Maligaro, Doedre e Shavronne',['spread','mortar','laser']),
10:B('kitava','Kitava, o Insaciável','Kitava maior e mais faminto, arena em chamas',['slam','rain','summon','charge']),
lab:B('izaro','Izaro, o Imperador','imperador espectral dourado com disco solar e espada',['charge','wave','mortar','summon'])};
export const MAP_BOSS_KITS=[
 B('brutus','Chefe do Mapa — Bruto','bruto de mapa',['hooks','slam','charge']),
 B('vaal','Chefe do Mapa — Construto','construto de mapa',['laser','slam','summon']),
 B('dominus','Chefe do Mapa — Zelote','zelote de mapa',['rain','nova','spread']),
 B('arakaali','Chefe do Mapa — Tecelã','tecelã de mapa',['laser','spikes','summon']),
 B('tsoagoth','Chefe do Mapa — Rei da Salmoura','caranguejo de mapa',['wave','slam','spikes'])];
export function enemiesFor(sel){
  if(sel.kind==='lab')return LAB_ENEMIES;
  if(sel.kind==='delve')return ACT_ENEMIES[4]; // moradores da mina (Ato 4)
  if(sel.kind==='temple')return ACT_ENEMIES[7]; // vaal do Templo de Atzoatl
  if(sel.kind==='heistrun')return ACT_ENEMIES[9]; // guardas de Oriath
  if(sel.kind==='sanctum')return ACT_ENEMIES[8]; // cultistas de Solaris/Lunaris no sanctum
  if(sel.kind==='pinnacle')return ACT_ENEMIES[10]; // lacaios da arena pinnacle
  const act=sel.kind==='act'?sel.act:((sel.tier-1)%10)+1;
  return ACT_ENEMIES[act];}
export function bossKitFor(sel){
  if(sel.kind==='lab')return BOSS_KITS.lab;
  if(sel.kind==='map'||sel.kind==='invitation')return MAP_BOSS_KITS[((sel.tier||14)-1)%MAP_BOSS_KITS.length];
  if(sel.kind==='delve')return BOSS_KITS[4];
  if(sel.kind==='temple')return BOSS_KITS[7]; // Omnitector usa o kit vaal
  if(sel.kind==='heistrun')return BOSS_KITS[9];
  if(sel.kind==='sanctum')return BOSS_KITS[8]; // Lycia usa o kit de Solaris/Lunaris
  if(sel.kind==='pinnacle')return BOSS_KITS[10]; // fallback: run.js troca pelo kit do pinnacle (onda12)
  return BOSS_KITS[sel.act];}
export function bossPhase(hp,maxhp){const f=maxhp?hp/maxhp:1;return f<=.33?3:f<=.66?2:1;}
export function pickEnemySpec(sel,r=Math.random()){
  const pool=enemiesFor(sel);return pool[Math.min(pool.length-1,Math.floor(r*pool.length))];}
