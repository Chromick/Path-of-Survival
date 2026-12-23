/* Onda 11 — 19A Kingsmarch (hub-cidade leve: ferreiro/disenchant/
   barco/runesmith melhoráveis) + 17A Sanctum (Forbidden Sanctum:
   salas com escolha de caminho, resolve, relíquias, Lycia, recompensa
   acumulada que só banca no checkpoint/fim).
   Lógica pura (node --test): catálogos, estados persistentes com
   migração defensiva, custos/efeitos dos prédios, poeira do
   disenchant, plano/recompensa do barco, encantamentos rúnicos,
   ofertas de sala do sanctum, resolve, relíquias, bênçãos/maldições,
   mercador de aureu e recompensas pendentes.
   engine.js aplica economia/save; run.js instancia/desenha o sanctum;
   Menu/Kingsmarch desenham hub e entrada.
   Adaptações survivors declaradas: Kingsmarch abre no Ato 4 e os 4
   prédios já nascem nível 1 (sem trabalhadores/recursos de mapa);
   ouro cai no fim de cada run (kills/chefes/nível) e paga prédio/
   ferreiro/barco; o barco volta depois de X runs (não tempo real).
   Sanctum abre no Ato 8, entrada com Forbidden Tome (1ª grátis,
   dropa de elite/chefe Ato 8+/mapas), 3 andares × 4 salas + Lycia
   (PoE: 4 andares × 8); resolve drena com o dano que chega na vida;
   recompensa da sala fica PENDENTE e só cai no chão ao bancar num
   checkpoint (fim de andar) ou ao matar a Lycia — resolve zerado,
   morte ou portal perde o pendente. */

const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const pickR=(rng,arr)=>arr[Math.min(arr.length-1,Math.floor(rng()*arr.length))];

/* ================= 19A: Kingsmarch ================= */
export const KINGSMARCH_UNLOCK_ACT=4;   // Johan funda a cidade (vença o Ato 3)
export const BUILDING_MAX_LEVEL=5;
export const GOLD_CAP=9999999;
export const BUILDINGS=[
  {id:'smith',name:'Ferreiro',icon:'⚒',color:'#ff9a3c',
   desc:'Bancada melhor: sobe a quality de arma/armadura além dos 20% normais, pago em ouro.',
   npc:'Dannig, o ferreiro'},
  {id:'disenchant',name:'Desencantador',icon:'✨',color:'#c9a0ff',
   desc:'Quebra item do inventário em Thaumaturgic Dust (único rende muito mais). Poeira melhora prédio e paga runesmith.',
   npc:'Rog, o desencantador'},
  {id:'ship',name:'Porto — Barco de Comércio',icon:'⛵',color:'#7fd8ff',
   desc:'Manda ouro de carga pra um porto: o barco volta depois de algumas runs com loot e ouro multiplicado (porto longe = mais retorno e mais risco).',
   npc:'Tujen, o capitão'},
  {id:'runesmith',name:'Runesmith',icon:'ᚱ',color:'#7fe0c8',
   desc:'Encanta a arma equipada com runa permanente (dano/crítico/velocidade…), pago em poeira + ouro. Re-encantar substitui.',
   npc:'Gwennen, a runesmith'},
];
export const BUILDING_MAP=Object.fromEntries(BUILDINGS.map(b=>[b.id,b]));
export function kingsmarchUnlocked(ch){
  return !!ch&&(ch.actUnlocked||1)>=KINGSMARCH_UNLOCK_ACT;}
export function defaultKingsmarchState(){
  return{gold:0,buildings:{smith:1,disenchant:1,ship:1,runesmith:1},
    ship:null,stats:{disenchanted:0,shipsSent:0,shipsClaimed:0,
      enchants:0,smithUses:0,upgrades:0}};}
export const SHIP_PORTS=[
  {id:'riben',name:'Riben Fell',icon:'⚓',color:'#7fe08a',runs:2,
   returnMul:1.5,risk:0.05,
   desc:'Porto perto e seguro: volta em 2 runs, ouro ×1.5, risco mínimo.'},
  {id:'pondium',name:'Pondium',icon:'🌊',color:'#7fd8ff',runs:3,
   returnMul:2.2,risk:0.16,
   desc:'Rota média: volta em 3 runs, ouro ×2.2, loot melhor, algum risco.'},
  {id:'ngakanu',name:'Ngakanu',icon:'🌋',color:'#ff8a5c',runs:4,
   returnMul:3.2,risk:0.30,
   desc:'Rota karui perigosa: volta em 4 runs, ouro ×3.2, loot de endgame, risco alto de perder metade.'},
];
export const SHIP_PORT_MAP=Object.fromEntries(SHIP_PORTS.map(p=>[p.id,p]));
export function normalizeKingsmarchState(raw){
  const k=raw&&typeof raw==='object'?raw:{};
  const buildings={};
  for(const b of BUILDINGS){
    const v=k.buildings&&typeof k.buildings==='object'?k.buildings[b.id]:null;
    buildings[b.id]=clamp(Math.round(v)||1,1,BUILDING_MAX_LEVEL);}
  let ship=null;
  if(k.ship&&typeof k.ship==='object'&&SHIP_PORT_MAP[k.ship.port]){
    const runsTotal=clamp(Math.round(k.ship.runsTotal)||1,1,9);
    ship={port:k.ship.port,
      cargo:clamp(Math.round(k.ship.cargo)||0,0,1000000),
      runsTotal,
      runsLeft:clamp(Math.round(k.ship.runsLeft)||0,0,runsTotal)};}
  const st=k.stats&&typeof k.stats==='object'?k.stats:{};
  const stat=n=>Math.max(0,Math.round(st[n])||0);
  return{gold:clamp(Math.round(k.gold)||0,0,GOLD_CAP),buildings,ship,
    stats:{disenchanted:stat('disenchanted'),shipsSent:stat('shipsSent'),
      shipsClaimed:stat('shipsClaimed'),enchants:stat('enchants'),
      smithUses:stat('smithUses'),upgrades:stat('upgrades')}};
}
export function gainGold(state,amount){
  if(!state)return 0;
  const before=state.gold||0;
  state.gold=clamp(before+Math.round(amount||0),0,GOLD_CAP);
  return state.gold-before;}
/* Ouro da run (como no PoE, monstro larga ouro): kills + chefes,
   escalando com o nível da área. Morte/portal paga menos. */
export function goldForRun(opts={}){
  const kills=Math.max(0,Math.round(opts.kills)||0);
  const bosses=Math.max(0,Math.round(opts.bosses)||0);
  const level=clamp(Math.round(opts.monsterLevel)||30,1,83);
  const base=(kills*1.15+bosses*130)*(0.45+level/55);
  const mul=opts.reason==='boss'?1:opts.reason==='portal'?0.8:0.55;
  return Math.round(base*mul);
}
/* Custo pra subir o prédio do nível atual pro próximo. */
export function buildingUpgradeCost(level){
  const lv=clamp(Math.round(level)||1,1,BUILDING_MAX_LEVEL);
  if(lv>=BUILDING_MAX_LEVEL)return null;
  return{gold:[0,600,1500,3200,6000][lv],
    dust:[0,0,1000,4000,12000][lv]};   // índice = nível atual
}
export function buildingEffectText(id,level){
  const lv=clamp(Math.round(level)||1,1,BUILDING_MAX_LEVEL);
  switch(id){
    case 'smith':return 'quality até '+smithQualityCap(lv)+'% · serviço '
      +Math.round((1-smithDiscount(lv))*100)+'% mais barato que o nível 1';
    case 'disenchant':return 'poeira ×'+disenchantMul(lv).toFixed(2)+' por item quebrado';
    case 'ship':return 'carga até '+shipCargoCap(lv).toLocaleString('pt-BR')
      +' de ouro'+(lv>=4?' · viagem 1 run mais curta':'')
      +' · risco ×'+shipRiskMul(lv).toFixed(2);
    case 'runesmith':return 'runas até o tier '+runeTierUnlocked(lv)
      +' ('+RUNE_ENCHANTS.length+' runas)';
    default:return '';}
}
/* --- Ferreiro: quality além do normal --- */
export function smithQualityCap(level){
  return 20+clamp(Math.round(level)||1,1,BUILDING_MAX_LEVEL)*2;} // 22..30
export function smithDiscount(level){
  return 1-(clamp(Math.round(level)||1,1,BUILDING_MAX_LEVEL)-1)*0.08;}
export function smithCost(item,level){
  if(!item)return 0;
  const q=Math.max(0,Math.round(item.quality)||0);
  const ilvl=Math.max(1,Math.round(item.ilvl)||1);
  return Math.max(10,Math.round((55+q*16+ilvl*1.1)*smithDiscount(level)));}
export function smithCanWork(item){
  return !!item&&(!item.kind||item.kind==='item')
    &&['weapon','armor','helmet','gloves','boots','offhand','belt']
      .includes(item.slot);}
/* --- Disenchant: item -> Thaumaturgic Dust --- */
export function disenchantMul(level){
  return 1+(clamp(Math.round(level)||1,1,BUILDING_MAX_LEVEL)-1)*0.25;}
const DUST_BASE={normal:40,magic:220,rare:900,unique:9000};
export function disenchantDust(item,level,rng=Math.random){
  if(!item||(item.kind&&item.kind!=='item'))return 0;
  const base=DUST_BASE[item.rarity]||DUST_BASE.normal;
  const ilvl=Math.max(1,Math.round(item.ilvl)||1);
  let dust=base*(0.55+ilvl/42);
  dust*=1+Math.max(0,Math.round(item.quality)||0)*0.02;
  if(item.corrupted)dust*=1.5;
  dust*=disenchantMul(level);
  dust*=0.85+rng()*0.3;
  return Math.max(1,Math.round(dust));}
/* --- Barco: carga de ouro -> loot depois de X runs --- */
export function shipCargoCap(level){
  return [1000,2500,5000,10000,20000]
    [clamp(Math.round(level)||1,1,BUILDING_MAX_LEVEL)-1];}
export function shipRiskMul(level){
  return 1-(clamp(Math.round(level)||1,1,BUILDING_MAX_LEVEL)-1)*0.12;}
export function shipPlan(portId,cargo,level){
  const port=SHIP_PORT_MAP[portId];if(!port)return null;
  const lv=clamp(Math.round(level)||1,1,BUILDING_MAX_LEVEL);
  const runs=Math.max(1,port.runs-(lv>=4?1:0));
  return{port,cargo:clamp(Math.round(cargo)||0,0,shipCargoCap(lv)),
    runs,risk:+(port.risk*shipRiskMul(lv)).toFixed(3),
    expectedGold:Math.round((Math.round(cargo)||0)*port.returnMul)};}
/* Recompensa do barco ao atracar: ouro multiplicado + loot por porto/
   carga. Risco: parte da carga se perde (metade do ouro, sem item alto). */
export function shipReward(ship,level,rng=Math.random){
  const port=SHIP_PORT_MAP[ship&&ship.port]||SHIP_PORTS[0];
  const cargo=Math.max(0,Math.round(ship&&ship.cargo)||0);
  const plan=shipPlan(port.id,cargo,level);
  const lost=rng()<plan.risk;
  const gold=Math.round(cargo*port.returnMul*(lost?0.5:1)
    *(0.9+rng()*0.25));
  const loot=[];
  const cur=(name,count)=>loot.push({kind:'currency',name,count:count||1});
  const tier=cargo>=5000?3:cargo>=2000?2:1;
  cur('Chaos Orb',tier+Math.floor(rng()*3));
  cur('Orb of Alchemy',tier);
  if(port.id!=='riben')cur('Regal Orb',tier);
  if(port.id==='ngakanu'||cargo>=8000)
    cur(rng()<0.5?'Exalted Orb':'Divine Orb');
  if(!lost&&rng()<0.35+tier*0.15)
    loot.push({kind:'item',rarity:rng()<0.22+tier*0.12?'unique':'rare'});
  if(rng()<0.5)loot.push({kind:'map',tierUp:port.id==='ngakanu'?2:1});
  if(rng()<0.4)loot.push({kind:'cardroll'});
  cur('Thaumaturgic Dust',Math.round(cargo*(0.4+rng()*0.5)));
  return{gold,loot,lost,port};}
/* --- Runesmith: runa permanente na arma --- */
export const RUNE_ENCHANTS=[
  {id:'fire',name:'Runa de Fogo',icon:'🔥',color:'#ff8a5c',affix:'dmg',
   values:[8,14,22],label:v=>'+'+v+'% dano (fogo rúnico)'},
  {id:'storm',name:'Runa da Tempestade',icon:'⚡',color:'#a8d8ff',affix:'crit',
   values:[3,5,8],label:v=>'+'+v+'% chance de crítico'},
  {id:'swift',name:'Runa do Vento',icon:'💨',color:'#a8e6ff',affix:'speed',
   values:[4,7,10],label:v=>'+'+v+'% velocidade de movimento'},
  {id:'stone',name:'Runa da Pedra',icon:'🪨',color:'#d8c9a3',affix:'life',
   values:[45,85,140],label:v=>'+'+v+' de vida máxima'},
  {id:'blood',name:'Runa de Sangue',icon:'🩸',color:'#ff8aa0',affix:'regen',
   values:[3,5,8],label:v=>'+'+v+' de regeneração de vida/s'},
  {id:'pack',name:'Runa da Matilha',icon:'🐺',color:'#7fe08a',affix:'minion',
   values:[10,17,26],label:v=>'+'+v+'% dano de minions'},
];
export const RUNE_MAP=Object.fromEntries(RUNE_ENCHANTS.map(r=>[r.id,r]));
export function runeTierUnlocked(level){
  const lv=clamp(Math.round(level)||1,1,BUILDING_MAX_LEVEL);
  return lv>=5?3:lv>=3?2:1;}
export function runeEnchantCost(tier){
  const t=clamp(Math.round(tier)||1,1,3);
  return{dust:[800,3500,12000][t-1],gold:[150,500,1400][t-1]};}
export function rollRuneEnchant(enchantId,tier){
  const def=RUNE_MAP[enchantId];if(!def)return null;
  const t=clamp(Math.round(tier)||1,1,3);
  const value=def.values[t-1];
  return{id:def.id,tier:t,name:def.name,icon:def.icon,color:def.color,
    affixes:{[def.affix]:value},label:def.label(value)};}

/* ================= 17A: Sanctum ================= */
export const SANCTUM_UNLOCK_ACT=8;      // Forbidden Sanctum (vença o Ato 7)
export const SANCTUM_FLOORS=3;
export const SANCTUM_ROOMS_PER_FLOOR=4; // 12 salas + Lycia
export const SANCTUM_TOTAL_ROOMS=SANCTUM_FLOORS*SANCTUM_ROOMS_PER_FLOOR;
export const RELIC_SLOTS=2;
export const SANCTUM_ROOM_TYPES=[
  {id:'combat',name:'Sala de Combate',icon:'⚔',color:'#e8a49a',
   desc:'Mate a quota de cultistas. Recompensa padrão, aureu garantido.',
   rewardLabel:'currency + aureu',quota:14,weight:30},
  {id:'guardian',name:'Sala do Guardião',icon:'🛡',color:'#ffb03c',
   desc:'Um guardião elite com escolta. Perigoso, recompensa alta.',
   rewardLabel:'item raro/único + aureu',quota:8,weight:16},
  {id:'treasure',name:'Câmara do Tesouro',icon:'🧰',color:'#ffd94d',
   desc:'Poucos cultistas, armadilhas de Lycia no chão e um baú rico.',
   rewardLabel:'baú rico (currency/item)',quota:6,weight:14},
  {id:'fountain',name:'Fonte de Resolve',icon:'⛲',color:'#7fd8ff',
   desc:'Sem combate: restaura resolve. O caminho seguro quando o resolve aperta.',
   rewardLabel:'+resolve',quota:0,weight:12},
  {id:'shrine',name:'Altar de Bênção',icon:'✦',color:'#ffe9a8',
   desc:'Escolha 1 de 2 bênçãos pra esta visita ao sanctum (guardas leves).',
   rewardLabel:'bênção da visita',quota:6,weight:12},
  {id:'merchant',name:'Mercador do Sanctum',icon:'🪙',color:'#7fe0c8',
   desc:'Gaste aureu em relíquia, resolve ou bênção. Sem combate.',
   rewardLabel:'loja de aureu',quota:0,weight:10},
  {id:'affliction',name:'Sala da Maldição',icon:'☠',color:'#b78bff',
   desc:'Aceite uma maldição da visita em troca de recompensa dobrada na sala.',
   rewardLabel:'recompensa ×2 + maldição',quota:12,weight:10},
  {id:'lycia',name:'Trono de Lycia',icon:'👑',color:'#ff5a8a',
   desc:'Lycia, Herald of the Scourge. Matar banca TUDO + relíquia garantida.',
   rewardLabel:'prêmio final + relíquia',quota:0,weight:0},
];
export const SANCTUM_ROOM_MAP=
  Object.fromEntries(SANCTUM_ROOM_TYPES.map(r=>[r.id,r]));
export function sanctumUnlocked(ch){
  return !!ch&&(ch.actUnlocked||1)>=SANCTUM_UNLOCK_ACT;}
/* Nível de monstro acompanha o progresso (ato/mapa), faixa do endgame. */
export function sanctumMonsterLevel(ch){
  if(!ch)return 58;
  if(ch.mapsUnlocked||(ch.actUnlocked||1)>10)
    return clamp(66+(ch.mapTierUnlocked||1),67,83);
  return clamp(50+(ch.actUnlocked||1)*2,58,72);}
/* Relíquias: coleção permanente, equipa até 2, valem dentro do sanctum. */
export const RELICS=[
  {id:'chalice',name:'Cálice do Resolve',icon:'🏆',color:'#ffd94d',
   desc:'+35 de resolve máximo',fx:{resolveMax:35}},
  {id:'veil',name:'Véu de Lycia',icon:'🌫',color:'#c9a0ff',
   desc:'resolve cai 30% mais devagar',fx:{resolveLess:30}},
  {id:'ember',name:'Brasa Proibida',icon:'🔥',color:'#ff8a5c',
   desc:'+18% de dano dentro do sanctum',fx:{dmg:18}},
  {id:'coin',name:'Moeda de Aureu Antiga',icon:'🪙',color:'#ffe9a8',
   desc:'+60% de aureu das salas',fx:{aureuMul:0.6}},
  {id:'sandal',name:'Sandália do Peregrino',icon:'👣',color:'#a8e6ff',
   desc:'+12% velocidade dentro do sanctum',fx:{speed:12}},
  {id:'heart',name:'Coração de Pedra',icon:'🪨',color:'#d8c9a3',
   desc:'limpar sala restaura 8 de resolve',fx:{healOnRoom:8}},
  {id:'eye',name:'Olho da Heralda',icon:'👁',color:'#ff8aa0',
   desc:'+6% crítico dentro do sanctum',fx:{crit:6}},
  {id:'tome',name:'Página Rasgada',icon:'📜',color:'#7fe0c8',
   desc:'+20 resolve máximo e resolve cai 15% mais devagar',
   fx:{resolveMax:20,resolveLess:15}},
];
export const RELIC_MAP=Object.fromEntries(RELICS.map(r=>[r.id,r]));
export function normalizeSanctumState(raw){
  const s=raw&&typeof raw==='object'?raw:{};
  const relics=[...new Set((Array.isArray(s.relics)?s.relics:[])
    .filter(id=>RELIC_MAP[id]))];
  let equipped=[...new Set((Array.isArray(s.equipped)?s.equipped:[])
    .filter(id=>relics.includes(id)))].slice(0,RELIC_SLOTS);
  if(!equipped.length&&relics.length)equipped=relics.slice(0,RELIC_SLOTS);
  const num=n=>Math.max(0,Math.round(s[n])||0);
  return{relics,equipped,completed:num('completed'),failed:num('failed'),
    roomsCleared:num('roomsCleared'),bestFloor:clamp(num('bestFloor'),0,SANCTUM_FLOORS),
    lyciaKills:num('lyciaKills'),entered:num('entered')};}
/* Efeito somado das relíquias equipadas. */
export function relicFx(state){
  const s=normalizeSanctumState(state);
  const fx={resolveMax:0,resolveLess:0,dmg:0,speed:0,aureuMul:0,
    healOnRoom:0,crit:0};
  for(const id of s.equipped){
    const f=RELIC_MAP[id].fx;
    for(const k in fx)fx[k]+=(f[k]||0);}
  fx.resolveLess=clamp(fx.resolveLess,0,70);
  return fx;}
export function grantRelic(state,rng=Math.random){
  if(!state)return null;
  state.relics=Array.isArray(state.relics)?state.relics:[];
  const missing=RELICS.filter(r=>!state.relics.includes(r.id));
  if(!missing.length)return null;
  const relic=pickR(rng,missing);
  state.relics.push(relic.id);
  state.equipped=Array.isArray(state.equipped)?state.equipped:[];
  if(state.equipped.length<RELIC_SLOTS)state.equipped.push(relic.id);
  return relic;}
export function toggleRelicEquip(state,relicId){
  if(!state||!RELIC_MAP[relicId])return{ok:false,msg:'Relíquia inválida.'};
  state.relics=Array.isArray(state.relics)?state.relics:[];
  state.equipped=Array.isArray(state.equipped)?state.equipped:[];
  if(!state.relics.includes(relicId))
    return{ok:false,msg:'Você ainda não tem '+RELIC_MAP[relicId].name+'.'};
  if(state.equipped.includes(relicId)){
    state.equipped=state.equipped.filter(id=>id!==relicId);
    return{ok:true,msg:RELIC_MAP[relicId].icon+' '+RELIC_MAP[relicId].name+' desequipado.'};}
  if(state.equipped.length>=RELIC_SLOTS)
    return{ok:false,msg:'Só '+RELIC_SLOTS+' relíquias equipadas — desequipe uma antes.'};
  state.equipped.push(relicId);
  return{ok:true,msg:RELIC_MAP[relicId].icon+' '+RELIC_MAP[relicId].name+' equipado.'};}
/* Bênçãos (altar/mercador) e maldições (sala da maldição): valem a visita. */
export const SANCTUM_BOONS=[
  {id:'might',name:'Bênção da Força',icon:'💪',color:'#ffb03c',
   desc:'+15% de dano nesta visita',fx:{dmg:15}},
  {id:'haste',name:'Bênção da Pressa',icon:'💨',color:'#a8e6ff',
   desc:'+10% velocidade nesta visita',fx:{speed:10}},
  {id:'ward',name:'Bênção da Guarda',icon:'🛡',color:'#7fe0c8',
   desc:'resolve cai 25% mais devagar nesta visita',fx:{resolveLess:25}},
  {id:'greed',name:'Bênção da Ganância',icon:'🪙',color:'#ffd94d',
   desc:'+50% de aureu nesta visita',fx:{aureuMul:0.5}},
  {id:'vigor',name:'Bênção do Vigor',icon:'❤',color:'#ff8aa0',
   desc:'+40 resolve máximo (e restaura 40) nesta visita',
   fx:{resolveMax:40}},
];
export const SANCTUM_AFFLICTIONS=[
  {id:'frailty',name:'Maldição da Fragilidade',icon:'☠',color:'#b78bff',
   desc:'resolve cai 30% mais rápido nesta visita',fx:{resolveLess:-30}},
  {id:'leaden',name:'Maldição do Chumbo',icon:'⛓',color:'#9aa3b8',
   desc:'−12% velocidade nesta visita',fx:{speed:-12}},
  {id:'dull',name:'Maldição da Lâmina Cega',icon:'🗡',color:'#e8a49a',
   desc:'−15% de dano nesta visita',fx:{dmg:-15}},
  {id:'tax',name:'Maldição do Dízimo',icon:'🪙',color:'#d8b13c',
   desc:'−40% de aureu nesta visita',fx:{aureuMul:-0.4}},
];
export const BOON_MAP=Object.fromEntries(SANCTUM_BOONS.map(b=>[b.id,b]));
export const AFFLICTION_MAP=
  Object.fromEntries(SANCTUM_AFFLICTIONS.map(a=>[a.id,a]));
export function rollBoonOffers(rng=Math.random,n=2){
  const pool=[...SANCTUM_BOONS],out=[];
  while(out.length<Math.min(n,pool.length))
    out.push(pool.splice(Math.floor(rng()*pool.length),1)[0]);
  return out;}
export function rollAffliction(rng=Math.random){
  return pickR(rng,SANCTUM_AFFLICTIONS);}
/* Ofertas de caminho: 3 salas distintas pro próximo passo. Última sala
   do último andar é sempre Lycia; resolve baixo garante fonte na mesa. */
export function sanctumRoomOffers(floor,roomIdx,rng=Math.random,opts={}){
  const f=clamp(Math.round(floor)||1,1,SANCTUM_FLOORS);
  const idx=clamp(Math.round(roomIdx)||0,0,SANCTUM_ROOMS_PER_FLOOR-1);
  if(f===SANCTUM_FLOORS&&idx===SANCTUM_ROOMS_PER_FLOOR-1)
    return['lycia'];
  const pool=SANCTUM_ROOM_TYPES.filter(r=>r.id!=='lycia'
    &&!(idx===0&&r.id==='merchant'));   // mercador não abre o andar
  const out=[];
  const take=id=>{if(!out.includes(id))out.push(id);};
  if((opts.resolvePct!=null&&opts.resolvePct<0.35))take('fountain');
  let guard=0;
  while(out.length<3&&guard++<80){
    const total=pool.reduce((a,r)=>a+r.weight,0);
    let roll=rng()*total,chosen=pool[0];
    for(const r of pool){roll-=r.weight;if(roll<=0){chosen=r;break;}}
    take(chosen.id);}
  for(const r of pool){if(out.length>=3)break;take(r.id);}
  return out.slice(0,3);
}
/* Plano da sala escolhida: quota/escala/aureu pela posição no sanctum. */
export function sanctumRoomPlan(typeId,floor,roomIdx,monsterLevel){
  const def=SANCTUM_ROOM_MAP[typeId]||SANCTUM_ROOM_TYPES[0];
  const f=clamp(Math.round(floor)||1,1,SANCTUM_FLOORS);
  const idx=clamp(Math.round(roomIdx)||0,0,SANCTUM_ROOMS_PER_FLOOR-1);
  const step=(f-1)*SANCTUM_ROOMS_PER_FLOOR+idx;   // 0..11
  return{type:def.id,...def,floor:f,roomIdx:idx,step,
    monsterLevel:clamp(Math.round(monsterLevel)||58,40,83),
    quota:def.quota?def.quota+step:0,
    hpMul:+(1+step*0.09).toFixed(2),
    dmgMul:+(1+step*0.045).toFixed(2),
    aureu:def.id==='fountain'||def.id==='merchant'?0
      :Math.round((55+step*16)*(def.id==='guardian'?1.8
        :def.id==='treasure'?1.4:def.id==='affliction'?1.6:1)),
    rewardTier:clamp(1+Math.floor(step/4),1,3),
    aliveCap:15,
    checkpoint:idx===SANCTUM_ROOMS_PER_FLOOR-1&&def.id!=='lycia',
    final:def.id==='lycia'};}
/* Resolve: segundo HP que não regenera. Dano que chega na vida drena
   resolve proporcional; relíquia/bênção/maldição ajustam a taxa. */
export const SANCTUM_BASE_RESOLVE=100;
export function resolveMaxFor(fx){
  return SANCTUM_BASE_RESOLVE+Math.max(0,Math.round((fx&&fx.resolveMax)||0));}
export function resolveLossFor(dmg,maxhp,fx){
  if(!(dmg>0)||!(maxhp>0))return 0;
  const less=clamp((fx&&fx.resolveLess)||0,-60,80);
  const raw=(dmg/maxhp)*SANCTUM_BASE_RESOLVE*0.4*(1-less/100);
  return clamp(Math.round(raw),1,18);}
/* Recompensa PENDENTE da sala (só cai no chão ao bancar). */
export function sanctumRoomReward(typeId,floor,rng=Math.random){
  const f=clamp(Math.round(floor)||1,1,SANCTUM_FLOORS);
  const out=[];
  const cur=(name,count)=>out.push({kind:'currency',name,count:count||1});
  switch(typeId){
    case 'guardian':
      out.push({kind:'item',rarity:rng()<0.18+f*0.12?'unique':'rare'});
      cur('Chaos Orb',1+f);if(f>=2)cur('Regal Orb');
      if(f>=3&&rng()<0.5)cur(rng()<0.5?'Exalted Orb':'Divine Orb');
      break;
    case 'treasure':
      cur('Chaos Orb',2+f);cur('Orb of Alchemy',f);
      if(rng()<0.65)out.push({kind:'item',rarity:'rare'});
      if(rng()<0.5)out.push({kind:'cardroll'});
      if(f>=2)cur('Stacked Deck');
      break;
    case 'affliction':
      cur('Chaos Orb',2+f*2);cur('Vaal Orb',f);
      out.push({kind:'item',rarity:rng()<0.3?'unique':'rare'});
      if(rng()<0.6)out.push({kind:'cardroll'});
      break;
    case 'shrine':
      cur('Chaos Orb',f);break;
    case 'fountain':case 'merchant':
      break;                       // o prêmio é o efeito/loja
    default:                       // combat
      cur(pickR(rng,['Chaos Orb','Orb of Alchemy','Vaal Orb','Regal Orb']),
        1+Math.floor(rng()*2));
      if(rng()<0.3+f*0.12)out.push({kind:'item',rarity:'rare'});
      if(rng()<0.25)out.push({kind:'cardroll'});
  }
  return out;
}
/* Prêmio da Lycia: banca tudo + relíquia garantida (kind 'relic'). */
export function lyciaReward(rng=Math.random){
  const out=[{kind:'relic'},
    {kind:'currency',name:rng()<0.5?'Exalted Orb':'Divine Orb'},
    {kind:'currency',name:'Chaos Orb',count:5+Math.floor(rng()*4)},
    {kind:'item',rarity:rng()<0.65?'unique':'rare'},
    {kind:'cardroll'}];
  if(rng()<0.7)out.push({kind:'map',tierUp:1});
  if(rng()<0.5)out.push({kind:'currency',name:'Stacked Deck',count:2});
  return out;
}
/* Loja do mercador: paga aureu, efeito imediato/pendente. */
export function merchantOffers(floor,rng=Math.random,opts={}){
  const f=clamp(Math.round(floor)||1,1,SANCTUM_FLOORS);
  const offers=[
    {id:'resolve',icon:'⛲',label:'Restaurar 60 de resolve',
     price:90+f*35,kind:'resolve',amount:60},
    {id:'boon',icon:'✦',label:'Bênção aleatória da visita',
     price:140+f*45,kind:'boon'}];
  if(!opts.relicsComplete)
    offers.push({id:'relic',icon:'🏆',label:'Relíquia do Sanctum (pendente até bancar)',
      price:320+f*90,kind:'relic'});
  else
    offers.push({id:'cache',icon:'🧰',label:'Baú do mercador (pendente até bancar)',
      price:240+f*60,kind:'cache'});
  return offers;
}
/* Resumo legível do pendente (HUD/overlay de checkpoint). */
export function pendingSummary(pending){
  const list=Array.isArray(pending)?pending:[];
  if(!list.length)return 'nada pendente';
  const counts={};
  for(const l of list){
    const key=l.kind==='currency'?l.name
      :l.kind==='item'?'item '+(l.rarity||'raro')
      :l.kind==='relic'?'relíquia'
      :l.kind==='cardroll'?'carta de Divinação'
      :l.kind==='map'?'mapa':l.kind;
    counts[key]=(counts[key]||0)+(l.count||1);}
  return Object.entries(counts)
    .map(([k,v])=>k+(v>1?' ×'+v:'')).join(' · ');
}
