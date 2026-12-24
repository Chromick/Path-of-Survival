/* Onda 1 de mecânicas (doc refs-ui/MECANICAS-E-MELHORIAS.md):
   Shrine 21A, Strongbox 20A, Essence 1A, Torment 23A, Ritual 7A.
   Lógica pura (catálogos, rolagens, preços) separada do monólito run.js
   pra testar com node --test sem canvas/DOM. run.js só instancia,
   desenha, aplica efeitos e entrega recompensa no inventário. */

/* ---------- Elegibilidade / agenda ---------- */
// sel: {kind:'act',act} | {kind:'map',tier} | {kind:'lab',lab}
export function eventEligible(kind,sel){
  if(!sel)return false;
  if(sel.kind==='delve'||sel.kind==='invitation'||sel.kind==='temple'||sel.kind==='heistrun'||sel.kind==='sanctum'||sel.kind==='pinnacle')return false; // modos próprios, sem evento solto
  if(sel.kind==='map')return true; // mapa = pós-campanha: tudo liberado
  if(sel.kind==='lab')return kind==='shrine'||kind==='strongbox';
  const act=sel.act||1;
  if(kind==='shrine'||kind==='strongbox')return act>=1; // 20A: desde o Ato 1
  if(kind==='essence'||kind==='torment')return act>=2;  // 1A: atos 2+
  if(kind==='ritual')return act>=3;                     // 7A: atos 3+
  if(kind==='ultimatum')return act>=4;                  // 16A: atos 4+
  if(kind==='legion')return act>=6;                     // 5A: atos 6+
  if(kind==='blight')return act>=4;                     // 3A: atos 4+ e mapas
  if(kind==='rogue')return act>=3;                      // 22A: exilado renegado
  if(kind==='breach')return act>=5;                     // 4A: atos 5+ e mapas
  if(kind==='abyss')return act>=6;                      // 12A: atos 6+ e mapas
  if(kind==='harbinger')return act>=6;                  // 13A: atos 6+ e mapas
  if(kind==='betrayal')return act>=4;                   // 11B: sindicato, atos 4+
  if(kind==='metamorph')return act>=5;                  // 14A: tanque de Tane, atos 5+
  if(kind==='harvest')return act>=6;                    // 10A: Sacred Grove, atos 6+
  if(kind==='delirium')return act>=8;                   // 15A: espelho, atos 8+ e mapas
  if(kind==='delve')return act>=4;                      // 2B: veia de azurita, atos 4+
  if(kind==='incursion')return act>=5;                  // 6B: portal da Alva, atos 5+
  if(kind==='heist')return act>=4;                      // 9B: baú com alarme, atos 4+
  if(kind==='necropolis')return act>=6;                 // 18A: packs assombrados, atos 6+
  if(kind==='bestiary')return act>=3;                   // 25B: captura do Einhar, atos 3+
  if(kind==='mercenary')return act>=4;                  // 26A: mercenário recrutável, atos 4+
  if(kind==='affliction')return act>=6;                 // 26B: wisps da Wildwood, atos 6+
  if(kind==='kalandra')return act>=7;                   // 26B: tile espelhado, atos 7+
  if(kind==='crucible')return act>=5;                   // 26C: forja do Crucible, atos 5+
  if(kind==='synthesis')return act>=7;                  // 26B: fragmento de memória, atos 7+
  return false;
}
export const EVENT_KINDS=['strongbox','shrine','torment','essence','ritual','legion','ultimatum','blight','rogue','breach','abyss','harbinger','betrayal','metamorph','harvest','delirium','delve','incursion','heist','necropolis','bestiary','mercenary','affliction','kalandra','crucible','synthesis'];
/* Primeiro aparecimento escalonado (o jogador conhece um por vez; ritual
   aos 100s pra caber os 40s dele antes do chefe ~140s, que ainda espera
   se o ritual estiver ativo) e intervalo entre repetições. */
export const EVENT_SCHEDULE={
  strongbox:{first:18, min:105,max:155},
  shrine:   {first:38, min:95, max:145},
  torment:  {first:58, min:115,max:175},
  essence:  {first:78, min:125,max:185},
  ritual:   {first:100,min:175,max:255},
  legion:   {first:125,min:220,max:320},   // 5A: encontro grande, raro
  ultimatum:{first:155,min:240,max:340},   // 16A: idem (5 rodadas)
  blight:   {first:95, min:270,max:400},   // 3A: defesa longa, a mais rara
  rogue:    {first:72, min:230,max:340},   // 22A: caçada rara
  breach:   {first:102,min:240,max:350},   // 4A: círculo de 20s
  abyss:    {first:128,min:260,max:380},   // 12A: seguir a fenda leva tempo
  harbinger:{first:150,min:280,max:400},   // 13A: 3 packs + vulnerável
  betrayal: {first:88, min:240,max:360},   // 11B: elite nomeado do sindicato
  metamorph:{first:118,min:300,max:430},   // 14A: tanque (precisa de 3+ partes)
  harvest:  {first:142,min:300,max:430},   // 10A: 3 canteiros em sequência
  delirium: {first:168,min:320,max:460},   // 15A: névoa de 45s, a mais rara
  /* Onda 6: primeiros encontros escalonados e repetições longas — com
     26 tipos de evento, intervalo curto viraria spam e passaria do teto
     de entidades; cada um aparece ~1x por run longa. */
  delve:    {first:185, min:330,max:470},   // 2B: defender a veia 30s
  incursion:{first:195,min:340,max:480},   // 6B: arquiteto elite
  heist:    {first:175, min:320,max:460},   // 9B: destrancar sob alarme
  necropolis:{first:185,min:300,max:440},  // 18A: pack assombrado
  bestiary: {first:165, min:310,max:450},   // 25B: enfraquecer e capturar
  mercenary:{first:90, min:420,max:600},   // 26A: recruta luta a run toda
  affliction:{first:195,min:330,max:470},  // 26B: wisps por 45s
  kalandra: {first:205,min:360,max:500},   // 26B: tile espelhado 25s
  crucible: {first:215,min:360,max:500},   // 26C: guardião da forja
  synthesis:{first:225,min:380,max:520},   // 26B: guardião da memória
};
export const EVENT_META={
  strongbox:{icon:'🧰',label:'Baú Forte',color:'#f3d27a'},
  shrine:   {icon:'⛩',label:'Santuário',color:'#a8e6ff'},
  torment:  {icon:'👻',label:'Espírito Atormentado',color:'#ffd94d'},
  essence:  {icon:'💎',label:'Cristal de Essência',color:'#7fe0c8'},
  ritual:   {icon:'🕯',label:'Altar do Ritual',color:'#ff5a3c'},
  legion:   {icon:'🗿',label:'Monólito da Legião',color:'#d8b13c'},
  ultimatum:{icon:'🔺',label:'Círculo do Ultimato',color:'#ff3c5a'},
  blight:   {icon:'🍄',label:'Bomba de Cassia (Praga)',color:'#9fe870'},
  rogue:    {icon:'🗡',label:'Exilado Renegado',color:'#ff9a5c'},
  breach:   {icon:'🖐',label:'Mão da Fenda (Breach)',color:'#b78bff'},
  abyss:    {icon:'🕳',label:'Fenda do Abismo',color:'#7fe08a'},
  harbinger:{icon:'🛸',label:'Harbinger',color:'#7fd8ff'},
  beyond:   {icon:'👹',label:'Portal do Além (Beyond)',color:'#ff5a3c'},
  betrayal: {icon:'🎭',label:'Sindicato (Betrayal)',color:'#c9a0ff'},
  metamorph:{icon:'🧪',label:'Tanque de Tane (Metamorph)',color:'#7fe08a'},
  harvest:  {icon:'🌱',label:'Sacred Grove (Harvest)',color:'#ffd94d'},
  delirium: {icon:'🪞',label:'Espelho de Delirium',color:'#d8dee8'},
  delve:    {icon:'⛏',label:'Veia de Azurita (Delve)',color:'#7fd8ff'},
  incursion:{icon:'🌀',label:'Portal da Alva (Incursion)',color:'#ffb03c'},
  heist:    {icon:'🔓',label:'Baú de Heist',color:'#c9a0ff'},
  necropolis:{icon:'🏮',label:'Lanterna de Arimor (Necropolis)',color:'#9fe870'},
  bestiary: {icon:'🕸',label:'Besta Rara (Bestiary)',color:'#ff7a5c'},
  mercenary:{icon:'🤝',label:'Mercenário',color:'#f3d27a'},
  affliction:{icon:'✨',label:'Wisps da Wildwood (Affliction)',color:'#c9f2ff'},
  kalandra: {icon:'🪩',label:'Tile Espelhado (Kalandra)',color:'#a8e6ff'},
  crucible: {icon:'🔥',label:'Forja do Crucible',color:'#ff7a2a'},
  synthesis:{icon:'🧩',label:'Fragmento de Memória (Synthesis)',color:'#7fe0c8'},
};

/* ---------- 21A Shrine ---------- */
export const SHRINE_DURATION=25; // doc: buff de 20–30s
export const SHRINES=[
  {id:'acceleration',name:'Santuário da Aceleração',icon:'💨',color:'#7fe0a8',
   desc:'+35% velocidade de movimento e de conjuração por 25s'},
  {id:'brutal',name:'Santuário Brutal',icon:'⚔',color:'#ff7a2a',
   desc:'+40% de dano por 25s'},
  {id:'divine',name:'Santuário Divino',icon:'✦',color:'#fff3c4',
   desc:'Você não pode morrer por 25s (vida nunca cai abaixo de 1)'},
  {id:'resistance',name:'Santuário da Resistência',icon:'🛡',color:'#a8d8ff',
   desc:'+20% a todas as resistências (teto 75%) por 25s'},
  {id:'replenishing',name:'Santuário Reabastecedor',icon:'♥',color:'#7fe08a',
   desc:'Regenera 3% da vida/s, mana e cargas de frasco por 25s'},
  {id:'diamond',name:'Santuário de Diamante',icon:'◆',color:'#c9f2ff',
   desc:'Chance de crítico enorme (+60%) por 25s'},
  {id:'impenetrable',name:'Santuário Impenetrável',icon:'⛨',color:'#d8dee8',
   desc:'40% menos dano recebido por 25s'},
];
const SHRINE_NEUTRAL={dmgMul:1,speedMul:1,castMul:1,critAdd:0,resAdd:0,
  lessTaken:0,regenPct:0,cannotDie:false};
export function shrineFx(id){
  const fx={...SHRINE_NEUTRAL};
  if(id==='acceleration'){fx.speedMul=1.35;fx.castMul=1.35;}
  else if(id==='brutal')fx.dmgMul=1.40;
  else if(id==='divine')fx.cannotDie=true;
  else if(id==='resistance')fx.resAdd=20;
  else if(id==='replenishing')fx.regenPct=3;
  else if(id==='diamond')fx.critAdd=60;
  else if(id==='impenetrable')fx.lessTaken=40;
  return fx;
}
export function rollShrine(rng=Math.random){
  return SHRINES[Math.min(SHRINES.length-1,Math.floor(rng()*SHRINES.length))];
}

/* ---------- 20A Strongbox ---------- */
export const STRONGBOX_TYPES=[
  {id:'arcanist', name:'Baú do Arcanista',   icon:'🔮',color:'#c9a0ff',loot:'currency',desc:'Currency variada'},
  {id:'cartographer',name:'Baú do Cartógrafo',icon:'🗺',color:'#d8b13c',loot:'map',desc:'Mapas'},
  {id:'blacksmith',name:'Baú do Ferreiro',  icon:'⚔',color:'#ffb03c',loot:'weapon',desc:'Armas'},
  {id:'armourer', name:'Baú do Armeiro',    icon:'🛡',color:'#8fb7ff',loot:'armor',desc:'Armaduras'},
  {id:'jeweller', name:'Baú do Joalheiro',  icon:'💍',color:'#7fe0c8',loot:'quality',desc:'Melhoria de quality'},
  {id:'gemcutter',name:'Baú do Lapidador',  icon:'◆',color:'#a8e6ff',loot:'gemquality',desc:'Quality alta de gema'},
  {id:'diviner',  name:'Baú Divinatório',   icon:'🃏',color:'#e8c987',loot:'card',desc:'Stacked Decks'},
  {id:'ornate',   name:'Baú Ornamentado',   icon:'👑',color:'#ffd94d',loot:'mixed',desc:'Item + currency'},
  {id:'large',    name:'Baú Grande',        icon:'🧰',color:'#f3d27a',loot:'mixed',desc:'Um pouco de tudo'},
];
export const STRONGBOX_MODS=[
  {id:'frozen',  name:'congelado',            desc:'Explosão de gelo ao abrir (saia do círculo!)'},
  {id:'explodes',name:'explode ao abrir',     desc:'Explosão de fogo ao abrir (saia do círculo!)'},
  {id:'guarded', name:'guardiões reforçados', desc:'Pack maior, com elite'},
  {id:'swift',   name:'guardiões velozes',    desc:'Guardiões 35% mais rápidos'},
  {id:'bloody',  name:'guardiões sangrentos', desc:'Guardiões causam 30% mais dano'},
  {id:'storm',   name:'eletrizado',           desc:'Raios caem ao abrir (saia dos círculos!)'},
];
const BOX_CURRENCY=['Orb of Transmutation','Orb of Augmentation','Orb of Alteration',
  'Orb of Alchemy','Jeweller\'s Orb','Orb of Fusing','Chromatic Orb','Chaos Orb',
  'Orb of Chance','Regal Orb','Vaal Orb','Gemcutter\'s Prism'];
function pickR(rng,arr){return arr[Math.min(arr.length-1,Math.floor(rng()*arr.length))];}
function rollMods(rng,n,exclude){
  const pool=STRONGBOX_MODS.filter(m=>!(exclude||[]).includes(m.id));
  const out=[];
  while(out.length<n&&pool.length)out.push(pool.splice(Math.floor(rng()*pool.length),1)[0].id);
  return out;
}
/* Raridade como item do PoE: normal sem mod, mágico 1–2, raro 2–3.
   Mod = perigo E mais loot (lootMul), igual ao jogo. */
export function rollStrongbox(rng=Math.random){
  const type=pickR(rng,STRONGBOX_TYPES);
  const r=rng();
  const rarity=r<0.45?'normal':r<0.82?'magic':'rare';
  const nMods=rarity==='normal'?0:rarity==='magic'?(rng()<0.5?1:2):(rng()<0.5?2:3);
  return{type:type.id,rarity,mods:rollMods(rng,nMods)};
}
export function strongboxInfo(box){
  const type=STRONGBOX_TYPES.find(t=>t.id===box.type)||STRONGBOX_TYPES[0];
  const rarityLabel={normal:'Normal',magic:'Mágico',rare:'Raro'}[box.rarity]||box.rarity;
  const mods=box.mods.map(id=>STRONGBOX_MODS.find(m=>m.id===id)).filter(Boolean);
  return{type,rarityLabel,mods,
    lootMul:(box.rarity==='rare'?2.1:box.rarity==='magic'?1.45:1)*(1+box.mods.length*0.25)};
}
/* Currency ANTES de abrir, como no PoE (doc 20A):
   normal --Transmutation--> mágico (+1 mod)
   mágico --Alteration--> rerrola os mods · --Alchemy--> raro (+1 mod)
   raro: nada (já é o teto aqui). Retorna a ação ou null. */
export function strongboxCurrencyActions(box){
  if(box.rarity==='normal')return[{id:'upgrade',currency:'Orb of Transmutation',
    label:'Transmutar: vira Mágico (+1 mod, mais loot)'}];
  if(box.rarity==='magic')return[
    {id:'reroll',currency:'Orb of Alteration',label:'Alterar: rerrola os mods'},
    {id:'upgrade',currency:'Orb of Alchemy',label:'Alquimia: vira Raro (+1 mod, muito mais loot)'}];
  return[];
}
export function applyStrongboxCurrency(box,action,rng=Math.random){
  const ok=strongboxCurrencyActions(box).find(a=>a.id===action);
  if(!ok)return null;
  const next={...box,mods:[...box.mods]};
  if(action==='reroll')next.mods=rollMods(rng,Math.max(1,box.mods.length));
  else{next.rarity=box.rarity==='normal'?'magic':'rare';
    next.mods=[...box.mods,...rollMods(rng,1,box.mods)];}
  return{box:next,currency:ok.currency};
}
/* Plano de loot (descritores; run.js materializa no chão -> inventário).
   Nunca gema: quality é o substituto, como no resto do jogo. */
export function strongboxLoot(box,rng=Math.random){
  const info=strongboxInfo(box),mul=info.lootMul,out=[];
  const n=base=>Math.max(1,Math.round(base*mul));
  const cur=k=>{for(let i=0;i<k;i++)out.push({kind:'currency',name:pickR(rng,BOX_CURRENCY)});};
  switch(info.type.loot){
    case 'currency':cur(n(3));break;
    case 'map':for(let i=0;i<n(1);i++)out.push({kind:'map',tierUp:rng()<0.35?1:0});cur(1);break;
    case 'weapon':for(let i=0;i<n(1);i++)out.push({kind:'item',slot:'weapon'});break;
    case 'armor':for(let i=0;i<n(1);i++)out.push({kind:'item',slot:pickR(rng,['armor','helmet','gloves','boots'])});break;
    case 'quality':for(let i=0;i<n(2);i++)out.push({kind:'quality',amount:2+Math.floor(rng()*6)});cur(1);break;
    case 'gemquality':out.push({kind:'quality',amount:8+Math.floor(rng()*9)});
      if(rng()<0.6)out.push({kind:'currency',name:'Gemcutter\'s Prism'});break;
    case 'card':for(let i=0;i<n(2);i++)out.push({kind:'currency',name:'Stacked Deck'});break;
    default:out.push({kind:'item',slot:null});cur(n(2)); // mixed
  }
  if(box.rarity==='rare'&&rng()<0.5)cur(1); // raro sempre pode surpreender
  return out;
}

/* ---------- 1A Essence ---------- */
/* Tipos com ato mínimo e tier mínimo existentes no catálogo de currency
   do engine (ex.: não existe "Whispering Essence of Fear"). */
export const ESSENCE_TYPES=[
  {name:'Greed',minAct:2,minTier:0,color:'#e8c987'},{name:'Contempt',minAct:2,minTier:0,color:'#d8dee8'},
  {name:'Hatred',minAct:2,minTier:0,color:'#7fd8ff'},{name:'Woe',minAct:2,minTier:0,color:'#5aaae0'},
  {name:'Fear',minAct:2,minTier:1,color:'#b78bff'},{name:'Anger',minAct:2,minTier:1,color:'#ff8a3c'},
  {name:'Torment',minAct:2,minTier:1,color:'#c9a0ff'},{name:'Sorrow',minAct:2,minTier:1,color:'#8fb7ff'},
  {name:'Rage',minAct:3,minTier:2,color:'#ff5a3c'},{name:'Suffering',minAct:3,minTier:2,color:'#9fe870'},
  {name:'Wrath',minAct:3,minTier:2,color:'#ffe94d'},{name:'Doubt',minAct:3,minTier:2,color:'#a8b8c8'},
  {name:'Loathing',minAct:4,minTier:3,color:'#7fe0a8'},{name:'Zeal',minAct:4,minTier:3,color:'#ffd94d'},
  {name:'Anguish',minAct:4,minTier:3,color:'#ff7a9c'},{name:'Spite',minAct:4,minTier:3,color:'#e06a5a'},
  {name:'Scorn',minAct:5,minTier:4,color:'#f3d27a'},{name:'Envy',minAct:5,minTier:4,color:'#5ae08a'},
  {name:'Misery',minAct:5,minTier:4,color:'#8a7aff'},{name:'Dread',minAct:5,minTier:4,color:'#d63a3a'},
];
export const ESSENCE_TIERS=['Whispering','Muttering','Weeping','Wailing','Screaming','Shrieking','Deafening'];
/* Tier da cor do ato (doc 1A): sobe com a campanha; mapa alto = Deafening
   e chance das essências especiais (Insanity/Horror/Delirium/Hysteria). */
export function essenceTierRange(sel){
  if(sel&&sel.kind==='map'){
    if(sel.tier>=11)return[6,6];
    if(sel.tier>=6)return[5,6];
    return[4,5];
  }
  const act=(sel&&sel.act)||2;
  return act<=2?[0,1]:act===3?[1,2]:act===4?[2,3]:act===5?[3,4]
    :act===6?[4,4]:act===7?[4,5]:act===8?[5,5]:act===9?[5,6]:[6,6];
}
export function rollEssence(sel,rng=Math.random){
  if(sel&&sel.kind==='map'&&sel.tier>=11&&rng()<0.04){
    const name=pickR(rng,['Essence of Insanity','Essence of Horror','Essence of Delirium','Essence of Hysteria']);
    return{name,color:'#ff5ad2',special:true};
  }
  const act=sel&&sel.kind==='act'?sel.act:11;
  const pool=ESSENCE_TYPES.filter(t=>act>=t.minAct);
  const type=pickR(rng,pool.length?pool:ESSENCE_TYPES);
  const[lo,hi]=essenceTierRange(sel);
  const tier=Math.max(type.minTier,lo+Math.floor(rng()*(hi-lo+1)));
  return{name:ESSENCE_TIERS[Math.min(6,tier)]+' Essence of '+type.name,color:type.color};
}

/* ---------- 23A Torment ---------- */
export const TORMENT_NAMES=['Espírito Atormentado','Espírito da Ganância',
  'Espírito da Fúria','Espírito do Lamento','Espírito da Inveja'];
/* Possuído: grande, rápido, bate mais, vale mais (doc 23A). Cura pro novo
   teto — possuir monstro quase morto não é presente. */
export function possessedStats(e){
  const maxhp=Math.round(e.maxhp*2.4);
  return{maxhp,hp:maxhp,speed:e.speed*1.35,dmg:e.dmg*1.5,
    r:Math.round(e.r*1.35),xp:(e.xp||1)*3};
}

/* ---------- 7A Ritual ---------- */
export const RITUAL_RADIUS=330;
export const RITUAL_DURATION=40;
/* Tributo só de morte DENTRO do círculo (doc 7A). */
export function ritualTributeFor(e,inside){
  if(!inside)return 0;
  if(e.boss)return 400;
  if(e.elite)return 90;
  if(e.possessed)return 60;
  return e.r>=24?16:11;
}
export function ritualRerollCost(rerolls){return 90+rerolls*70;}
export function deferredPrice(price){return Math.max(40,Math.round(price*0.72));}
const RITUAL_CURRENCY=[['Chaos Orb',320],['Orb of Alchemy',150],['Regal Orb',300],
  ['Vaal Orb',260],['Gemcutter\'s Prism',280],["Jeweller's Orb",140],
  ['Orb of Fusing',140],['Stacked Deck',240],['Exalted Orb',950],['Divine Orb',1100]];
/* 4 recompensas com preço em tributo (doc 7A). A adiada de uma run
   anterior entra primeiro, com desconto; pelo menos uma é barata pra
   tributo baixo nunca ser janela vazia. Descritores serializáveis —
   é o que persiste no save ao adiar (campo novo, save antigo sem ele ok). */
export function rollRitualRewards(sel,rng=Math.random,deferred=null){
  const out=[];
  if(deferred&&deferred.kind)out.push({...deferred,price:deferredPrice(deferred.price||300),deferred:true});
  const cheap=pickR(rng,RITUAL_CURRENCY.slice(1,7));
  out.push({kind:'currency',name:cheap[0],count:1,price:cheap[1],
    label:cheap[0],icon:'◆'});
  while(out.length<4){
    const r=rng();
    if(r<0.42){const c=pickR(rng,RITUAL_CURRENCY);
      out.push({kind:'currency',name:c[0],count:c[1]<200?2:1,price:c[1]+Math.floor(rng()*60),
        label:c[0]+(c[1]<200?' ×2':''),icon:'◆'});}
    else if(r<0.62){const rare=rng()<0.55;
      out.push({kind:'item',rarity:rare?'rare':'magic',price:rare?520:300,
        label:rare?'Item raro (ilvl da fase)':'Item mágico (ilvl da fase)',icon:'⚔'});}
    else if(r<0.76){const ess=rollEssence(sel&&sel.kind==='act'&&sel.act<2?{kind:'act',act:3}:sel,rng);
      out.push({kind:'currency',name:ess.name,count:1,price:340,
        label:ess.name+' (craft com afixo garantido)',icon:'💎'});}
    else if(r<0.88){const amount=6+Math.floor(rng()*10);
      out.push({kind:'quality',amount,price:260+amount*14,
        label:'Melhoria de quality +'+amount+'%',icon:'✦'});}
    else{const up=rng()<0.4?1:0;
      out.push({kind:'map',tierUp:up,price:380,
        label:'Mapa'+(sel&&sel.kind==='map'?' Tier '+(sel.tier+up):' Tier 1'),icon:'🗺'});}
  }
  return out.slice(0,4).map((r,i)=>({...r,id:'rw'+i+'-'+Math.floor(rng()*1e6)}));
}

/* ---------- 16A Ultimatum ----------
   Trial em círculo: rodadas com objetivo (sobreviver / matar marcados /
   ficar no círculo); entre rodadas, escolher 1 de 3 modificadores ruins
   por recompensa maior — ou sair com o acumulado. Falhar o objetivo ou
   morrer perde o acumulado (como no PoE). 5 rodadas na adaptação. */
export const ULTIMATUM_RADIUS=300;
export const ULTIMATUM_ROUNDS=5;
export const ULTIMATUM_MODS=[
  {id:'haste',name:'Monstros Velozes',icon:'💨',desc:'Monstros 25% mais rápidos',fx:{enemySpeedMul:1.25}},
  {id:'brutal',name:'Monstros Brutais',icon:'💢',desc:'Monstros causam 30% mais dano',fx:{enemyDmgMul:1.30}},
  {id:'tanky',name:'Monstros Resistentes',icon:'🧱',desc:'Monstros têm 40% mais vida',fx:{enemyHpMul:1.40}},
  {id:'glass',name:'Vidro Quebrado',icon:'🪟',desc:'Você recebe 25% mais dano',fx:{takenMul:1.25}},
  {id:'dampen',name:'Dano Amortecido',icon:'🫧',desc:'Você causa 20% menos dano',fx:{dmgMul:0.80}},
  {id:'mud',name:'Lama do Trial',icon:'🐌',desc:'Você anda 20% mais devagar',fx:{speedMul:0.80}},
  {id:'noflask',name:'Frascos Selados',icon:'🚫',desc:'Frascos não ganham cargas',fx:{noFlaskCharges:true}},
  {id:'ruin',name:'Chamas da Ruína',icon:'🔥',desc:'Chamas explodem sob seus pés de tempos em tempos',fx:{ruin:true}},
  {id:'storm',name:'Tempestade do Trial',icon:'⚡',desc:'Raios caem perto de você de tempos em tempos',fx:{storm:true}},
  {id:'blades',name:'Lâminas Giratórias',icon:'🌀',desc:'Lâminas orbitam o círculo e cortam quem encosta',fx:{blades:true}},
  {id:'regen',name:'Monstros Regeneram',icon:'💚',desc:'Monstros regeneram 2% da vida/s',fx:{enemyRegenPct:2}},
  {id:'crit',name:'Monstros Críticos',icon:'🎯',desc:'Monstros têm 25% de chance de crítico (×1,6)',fx:{enemyCrit:25}},
  {id:'leechless',name:'Sem Roubo de Vida',icon:'🩸',desc:'Roubo de vida não funciona',fx:{noLeech:true}},
  {id:'resminus',name:'Resistências Rachadas',icon:'💔',desc:'−20% em todas as resistências',fx:{resMinus:20}},
  {id:'smaller',name:'Círculo Apertado',icon:'⭕',desc:'O círculo do trial encolhe 25%',fx:{radiusMul:0.75}},
];
const ULT_NEUTRAL={enemySpeedMul:1,enemyDmgMul:1,enemyHpMul:1,takenMul:1,dmgMul:1,
  speedMul:1,noFlaskCharges:false,ruin:false,storm:false,blades:false,
  enemyRegenPct:0,enemyCrit:0,noLeech:false,resMinus:0,radiusMul:1};
export function ultimatumFx(chosenIds){
  const fx={...ULT_NEUTRAL};
  for(const id of chosenIds||[]){
    const mod=ULTIMATUM_MODS.find(m=>m.id===id);if(!mod)continue;
    for(const k in mod.fx){
      if(typeof mod.fx[k]==='number'&&k.endsWith('Mul'))fx[k]*=mod.fx[k];
      else if(typeof mod.fx[k]==='number')fx[k]+=mod.fx[k];
      else fx[k]=mod.fx[k];}}
  return fx;
}
export function rollUltimatumOffer(chosenIds,rng=Math.random){
  const pool=ULTIMATUM_MODS.filter(m=>!(chosenIds||[]).includes(m.id));
  const out=[];
  while(out.length<3&&pool.length)
    out.push(pool.splice(Math.floor(rng()*pool.length),1)[0]);
  return out;
}
export function ultimatumObjective(round,rng=Math.random){
  const kinds=['survive','slay','circle'];
  const kind=kinds[Math.min(2,Math.floor(rng()*3))];
  if(kind==='slay')return{kind,label:'Mate os monstros marcados',
    quota:4+round*2,duration:30};
  if(kind==='circle')return{kind,label:'Fique dentro do círculo',
    quota:16+round*2,duration:45}; // quota = segundos dentro; duration = teto
  return{kind,label:'Sobreviva',quota:18+round*2,duration:18+round*2};
}
const CATALYSTS=['Abrasive Catalyst','Accelerating Catalyst','Fertile Catalyst',
  'Imbued Catalyst','Intrinsic Catalyst','Noxious Catalyst','Prismatic Catalyst',
  'Tempering Catalyst','Turbulent Catalyst','Unstable Catalyst'];
/* Recompensa da rodada (descritor, mesmo formato do Ritual): escala com a
   rodada; última rodada paga único ou Inscribed Ultimatum. */
export function ultimatumReward(round,sel,rng=Math.random){
  const r=rng();
  if(round>=ULTIMATUM_ROUNDS)
    return r<0.55?{kind:'item',rarity:'unique',label:'Item único nomeado',icon:'👑'}
      :{kind:'currency',name:'Inscribed Ultimatum',count:1,label:'Inscribed Ultimatum',icon:'🔺'};
  if(round===1)
    return r<0.6?{kind:'currency',name:pickR(rng,CATALYSTS),count:1,label:'Catalisador',icon:'🧪'}
      :{kind:'currency',name:pickR(rng,['Chaos Orb','Orb of Alchemy','Regal Orb']),count:1,label:'Currency',icon:'◆'};
  if(round===2)
    return r<0.5?{kind:'currency',name:pickR(rng,CATALYSTS),count:2,label:'Catalisadores ×2',icon:'🧪'}
      :{kind:'item',rarity:'rare',label:'Item raro',icon:'⚔'};
  if(round===3)
    return r<0.4?{kind:'map',tierUp:1,label:'Mapa +1 tier',icon:'🗺'}
      :r<0.75?{kind:'item',rarity:'rare',label:'Item raro',icon:'⚔'}
      :{kind:'quality',amount:10+Math.floor(rng()*7),label:'Quality alta de gema',icon:'✦'};
  return r<0.45?{kind:'currency',name:pickR(rng,['Divine Orb','Exalted Orb','Chaos Orb']),count:1,label:'Currency valiosa',icon:'◆'}
    :r<0.75?{kind:'currency',name:pickR(rng,CATALYSTS),count:3,label:'Catalisadores ×3',icon:'🧪'}
    :{kind:'item',rarity:'rare',label:'Item raro',icon:'⚔'};
}

/* ---------- 5A Legion ----------
   Monólito congela dois exércitos em formação; 12s pra "quebrar" o
   máximo (dano marca, não mata); ao fim, só os quebrados acordam hostis
   e dropam a recompensa do ícone sobre eles. Generais e baús marcados. */
export const LEGION_BREAK_TIME=12;
export const LEGION_FACTIONS=[
  {id:'karui',name:'Karui',color:'#ff8a3c',splinter:'Timeless Karui Splinter'},
  {id:'maraketh',name:'Maraketh',color:'#7fe0a8',splinter:'Timeless Maraketh Splinter'},
  {id:'eternal',name:'Eternal Empire',color:'#d8b13c',splinter:'Timeless Eternal Empire Splinter'},
  {id:'templar',name:'Templar',color:'#a8d8ff',splinter:'Timeless Templar Splinter'},
  {id:'vaal',name:'Vaal',color:'#ff5a3c',splinter:'Timeless Vaal Splinter'},
];
export const LEGION_REWARDS={
  currency:{icon:'◆',label:'Currency',color:'#e8c987'},
  item:{icon:'⚔',label:'Item',color:'#f3d27a'},
  map:{icon:'🗺',label:'Mapa',color:'#d8b13c'},
  essence:{icon:'💎',label:'Essência',color:'#7fe0c8'},
  quality:{icon:'✦',label:'Quality',color:'#a8e6ff'},
  splinter:{icon:'🧩',label:'Fragmento atemporal',color:'#c9a0ff'},
  chest:{icon:'🧰',label:'Baú da Legião',color:'#ffd94d'},
};
/* Plano da formação: dois exércitos frente a frente. count total,
   generals (elite) e recompensa marcada em parte dos soldados. */
export function legionPlan(sel,rng=Math.random){
  const factions=[...LEGION_FACTIONS];
  const a=factions.splice(Math.floor(rng()*factions.length),1)[0];
  const b=factions[Math.floor(rng()*factions.length)];
  const count=32+Math.floor(rng()*9); // ~32–40, como no doc
  const rewardKinds=['currency','currency','item','essence','quality','splinter','map'];
  const soldiers=[];
  for(let i=0;i<count;i++){
    const general=i<2; // 1 general por exército
    soldiers.push({
      side:i%2===0?0:1,
      kind:general?'elite':(rng()<0.18?'tank':rng()<0.42?'fast':'chaser'),
      general,
      reward:general?'chest':(rng()<0.38?rewardKinds[Math.floor(rng()*rewardKinds.length)]:null),
    });
  }
  return{factions:[a,b],count,soldiers};
}
/* Dano pra quebrar: fração da vida máxima (general quebra mais fácil em
   % pra valer o foco, como no PoE). */
export function legionBreakThreshold(maxhp,general){
  return Math.max(1,(maxhp||1)*(general?0.22:0.38));
}
export function legionRewardDrop(kind,faction,sel,rng=Math.random){
  switch(kind){
    case 'chest':return[{kind:'currency',name:faction.splinter},
      {kind:'currency',name:pickR(rng,['Chaos Orb','Regal Orb','Vaal Orb','Orb of Alchemy'])},
      {kind:'item',rarity:'rare'}];
    case 'splinter':return[{kind:'currency',name:faction.splinter}];
    case 'essence':{const e=rollEssence(sel&&sel.kind==='act'&&sel.act<2?{kind:'act',act:3}:sel,rng);
      return[{kind:'currency',name:e.name}];}
    case 'map':return[{kind:'map',tierUp:rng()<0.35?1:0}];
    case 'quality':return[{kind:'quality',amount:5+Math.floor(rng()*9)}];
    case 'item':return[{kind:'item',rarity:rng()<0.45?'rare':'magic'}];
    default:return[{kind:'currency',name:pickR(rng,BOX_CURRENCY)}];
  }
}

/* ---------- 3A Blight (Praga) + 3B Mapa Blighted ----------
   Defesa da bomba de Cassia: veias de fungo trazem monstros em fila até
   a bomba no centro; o jogador gasta o recurso da própria mecânica
   (colhido dos monstros da praga) pra erguer/melhorar torres nos pontos
   marcados ao longo das veias. Recompensa: óleos (anoint S2, aba Praga)
   + baú da praga. 3B: item de mapa Blighted = run inteira é a defesa,
   mais ondas/veias e recompensa multiplicada.
   Lógica pura aqui (catálogo, custos, plano de ondas, recompensa);
   run.js instancia, desenha, move a fila e entrega o loot no chão. */
export const BLIGHT_PUMP_R=46;          // raio da bomba (alvo dos monstros)
export const BLIGHT_VEIN_LEN=540;       // distância portal -> bomba
export const BLIGHT_ALIVE_CAP=42;       // teto de monstros da praga vivos (perf)
export const BLIGHT_TOWER_MAX_LEVEL=3;
export const BLIGHT_BUILD_RANGE=340;    // distância máx. jogador->ponto pra construir
export const BLIGHT_TOWERS=[
  {id:'flame',name:'Torre de Chamas',icon:'🔥',color:'#ff7a2a',element:'fire',
   cost:66,range:255,cd:1.1,dmg:30,splash:88,
   desc:'Jatos de fogo em área — queima a fila inteira'},
  {id:'ice',name:'Torre Glacial',icon:'❄',color:'#7fd8ff',element:'cold',
   cost:60,range:265,cd:0.85,dmg:15,splash:64,
   desc:'Gelo que desacelera e congela a fila'},
  {id:'lightning',name:'Torre Tempestuosa',icon:'⚡',color:'#a8d8ff',element:'lightning',
   cost:77,range:305,cd:1.35,dmg:34,chain:3,
   desc:'Raio que encadeia entre os monstros da veia'},
  {id:'minion',name:'Torre de Minions',icon:'🧟',color:'#9fe870',element:'physical',
   cost:72,range:0,cd:2.6,dmg:19,minions:2,
   desc:'Invoca minions fúngicos que seguram a veia no corpo a corpo'},
  {id:'buff',name:'Torre de Empoderamento',icon:'✨',color:'#ffd94d',element:null,
   cost:55,range:275,cd:0,dmg:0,
   desc:'Aura: torres no alcance +35% dano e +20% cadência; você +15% dano dentro dela'},
  {id:'debuff',name:'Torre Enfraquecedora',icon:'☠',color:'#c9a0ff',element:'chaos',
   cost:55,range:250,cd:0,dmg:0,
   desc:'Aura: monstros no alcance 35% mais lentos e recebendo +20% de dano'},
];
export const BLIGHT_TOWER_MAP=Object.fromEntries(BLIGHT_TOWERS.map(t=>[t.id,t]));
/* Stats por nível (1–3): dano e alcance sobem, cadência melhora.
   dmg é BASE — run.js multiplica pela escala de vida dos monstros da
   fase, senão a torre vira enfeite no Ato 10/mapa alto. */
export function blightTowerStats(id,level){
  const t=BLIGHT_TOWER_MAP[id];if(!t)return null;
  const lv=Math.max(1,Math.min(BLIGHT_TOWER_MAX_LEVEL,level||1));
  return{...t,level:lv,
    dmg:Math.round(t.dmg*(1+0.85*(lv-1))*10)/10,
    range:t.range?t.range+14*(lv-1):0,
    cd:t.cd?Math.round(t.cd*Math.pow(0.9,lv-1)*100)/100:0,
    splash:t.splash?t.splash+10*(lv-1):0,
    chain:t.chain?t.chain+(lv-1):0,
    minions:t.minions?t.minions+lv-1:0};
}
export function blightBuildCost(id){
  const t=BLIGHT_TOWER_MAP[id];return t?t.cost:Infinity;
}
export function blightUpgradeCost(id,level){
  const t=BLIGHT_TOWER_MAP[id];
  if(!t||level>=BLIGHT_TOWER_MAX_LEVEL)return Infinity;
  return Math.round(t.cost*(0.85+0.65*level)); // 1->2 ~1,5x · 2->3 ~2,15x
}
/* Recurso da mecânica: morto da praga rende; elite rende muito.
   Economia apertada (Bruno 23/12, fácil demais): começa com ~2 torres, onda paga ~1 torre/melhorias sem sobra. */
export function blightResourceFor(e){
  if(!e)return 0;
  if(e.elite)return 26;
  if(e.kind==='tank')return 6;
  if(e.kind==='fast')return 3;
  return 4;
}
export function blightVeinCount(sel,blighted,rng=Math.random){
  let n;
  if(sel&&sel.kind==='map')n=sel.tier>=6?4:3;
  else{const act=(sel&&sel.act)||4;n=act<=5?2:act<=8?3:(rng()<0.5?3:4);}
  return Math.min(5,n+(blighted?1:0));
}
/* Plano da defesa: ângulos das veias (espalhados, sem sobrepor), ondas
   (quantidade/composição/recado) e recurso inicial. Evento 3A: 3 ondas.
   Mapa Blighted 3B: 6 ondas, fila maior, recurso inicial maior. */
export function blightPlan(sel,rng=Math.random,blighted=false){
  const veins=blightVeinCount(sel,blighted,rng);
  const base=rng()*6.283,angles=[];
  for(let i=0;i<veins;i++)
    angles.push(base+i/veins*6.283+(rng()-0.5)*0.55);
  const nWaves=blighted?6:3;
  const waves=[];
  for(let w=1;w<=nWaves;w++){
    waves.push({
      wave:w,
      count:(blighted?14:12)+w*(blighted?3:4),   // 3A: 16/20/24 · 3B: 17..32 (apertado 23/12)
      interval:Math.max(0.32,0.48-w*0.03),       // fila aperta nas últimas
      tankPct:0.12+w*0.03,                       // mais tanques com o tempo
      fastPct:0.22+w*0.02,
      elite:w===nWaves,                          // devorador fecha a defesa
      bonus:30+w*9,                              // recurso ao limpar a onda
    });
  }
  return{veins:angles,waves,startResource:blighted?205:148,
    totalMonsters:waves.reduce((a,w)=>a+w.count,0)+(blighted?0:0),
    rewardMul:blighted?3:1};
}
/* Tipo do próximo monstro da fila (o último da última onda é o elite). */
export function blightMonsterKind(wavePlan,index,rng=Math.random){
  if(wavePlan.elite&&index===wavePlan.count-1)return'elite';
  const r=rng();
  if(r<wavePlan.tankPct)return'tank';
  if(r<wavePlan.tankPct+wavePlan.fastPct)return'fast';
  return'chaser';
}
/* Óleos por fase (mesma ordem do anoint S2): ato 4 = óleos baixos,
   mapa alto chega no Golden. Faixa [min,max] de índice em BLIGHT_OILS. */
export const BLIGHT_OILS=['Clear Oil','Sepia Oil','Amber Oil','Verdant Oil',
  'Teal Oil','Azure Oil','Indigo Oil','Violet Oil','Crimson Oil','Black Oil',
  'Opalescent Oil','Silver Oil','Golden Oil'];
export function blightOilRange(sel){
  if(sel&&sel.kind==='map'){
    if(sel.tier>=11)return[8,12];
    if(sel.tier>=6)return[6,10];
    return[4,8];
  }
  const act=(sel&&sel.act)||4;
  return act<=4?[0,3]:act===5?[0,4]:act===6?[1,5]:act===7?[2,6]
    :act===8?[3,7]:act===9?[4,8]:[5,9];
}
export function rollBlightOil(sel,rng=Math.random){
  const[lo,hi]=blightOilRange(sel);
  // viés pro óleo baixo da faixa: o raro da faixa é prêmio, não padrão
  const idx=lo+Math.floor(Math.pow(rng(),1.5)*(hi-lo+1));
  return BLIGHT_OILS[Math.min(hi,idx)];
}
/* Recompensa da vitória (descritores; run.js materializa no chão).
   Óleos + baú da praga (currency/item/quality/mapa). Bomba intacta paga
   óleo extra. 3B multiplica óleos e baús e garante mapa Blighted novo;
   3A tem chance de dropar o item de mapa Blighted (é assim que ele nasce). */
export function blightReward(sel,rng=Math.random,opts={}){
  const mul=opts.blighted?3:1;
  const pumpPct=opts.pumpPct==null?1:opts.pumpPct;
  const out=[];
  const oils=(3+(pumpPct>=0.99?2:pumpPct>=0.5?1:0))*mul;
  for(let i=0;i<oils;i++)out.push({kind:'currency',name:rollBlightOil(sel,rng)});
  for(let c=0;c<mul;c++){ // baú(s) da praga
    out.push({kind:'item',rarity:rng()<0.6?'rare':'magic'});
    const curN=2+Math.floor(rng()*2);
    for(let i=0;i<curN;i++)out.push({kind:'currency',name:pickR(rng,BOX_CURRENCY)});
    out.push({kind:'quality',amount:6+Math.floor(rng()*10)});
    if(rng()<0.45)out.push({kind:'map',tierUp:rng()<0.35?1:0});
  }
  if(opts.blighted)out.push({kind:'blightedmap',tierUp:0});
  else if(rng()<0.4)out.push({kind:'blightedmap',tierUp:0});
  return out;
}
export const CASSIA_LINES={
  start:'Cassia: “A praga vem pelas veias! Erga torres nos pontos marcados — o recurso sai dos próprios monstros. Não deixe chegarem na minha bomba!”',
  wave:'Cassia: “Lá vêm eles pela veia! Segura a fila!”',
  between:'Cassia: “Respira… e gasta o recurso: torre nova ou melhoria, você escolhe. E quando estiver pronto.”',
  pumpHurt:'Cassia: “Estão mordendo a bomba! Tira eles daí!”',
  pumpLow:'Cassia: “A BOMBA NÃO AGUENTA MUITO MAIS!”',
  victory:'Cassia: “A praga recuou! Pega os óleos — servem pra ungir amuleto na bancada (aba Praga).”',
  fail:'Cassia: “A bomba caiu… a praga tomou conta. Sem baú dessa vez.”',
};

/* ---------- Onda 4: Breach 4A · Abyss 12A · Harbinger 13A ·
   Beyond 24A (mapas) · Rogue Exile 22A · Divination 28A ----------
   Mesma regra das ondas anteriores: lógica pura aqui (catálogos,
   planos, recompensas em descritores), run.js instancia/desenha. */

/* 4A Breach: mão toca a fenda, círculo expande ~20s spawnando monstros
   de outra dimensão; matar DENTRO rende fragmentos (splinters) do lord. */
export const BREACH_DURATION=20;
export const BREACH_TYPES=[
  {id:'xoph',lord:'Xoph',element:'fire',color:'#ff7a2a',splinter:'Splinter of Xoph',blessing:'Blessing of Xoph'},
  {id:'tul',lord:'Tul',element:'cold',color:'#7fd8ff',splinter:'Splinter of Tul',blessing:'Blessing of Tul'},
  {id:'esh',lord:'Esh',element:'lightning',color:'#a8d8ff',splinter:'Splinter of Esh',blessing:'Blessing of Esh'},
  {id:'uul',lord:'Uul-Netol',element:'physical',color:'#d8c9a3',splinter:'Splinter of Uul-Netol',blessing:'Blessing of Uul-Netol'},
  {id:'chayula',lord:'Chayula',element:'chaos',color:'#b78bff',splinter:'Splinter of Chayula',blessing:'Blessing of Chayula'},
];
export function rollBreach(sel,rng=Math.random){
  // Chayula (caos) é a rara: só mapa alto / ato 10, como no PoE
  const chayulaOk=sel&&(sel.kind==='map'?sel.tier>=6:sel.act>=10);
  const pool=BREACH_TYPES.filter(t=>t.id!=='chayula'||chayulaOk);
  const weights=pool.map(t=>t.id==='chayula'?0.35:1);
  let r=rng()*weights.reduce((a,w)=>a+w,0);
  for(let i=0;i<pool.length;i++){r-=weights[i];if(r<=0)return pool[i];}
  return pool[0];
}
/* Raio do círculo conforme o tempo decorrido (expande e fecha no fim). */
export function breachRadius(elapsed){
  const t=Math.max(0,Math.min(BREACH_DURATION,elapsed||0));
  const grow=Math.min(1,t/7),shrink=t>BREACH_DURATION-3?(BREACH_DURATION-t)/3:1;
  return Math.round((175+265*grow)*Math.max(0.25,shrink));
}
export function breachReward(type,killsInside,rng=Math.random){
  const out=[];
  const splinters=Math.max(1,Math.min(9,1+Math.floor((killsInside||0)/6)));
  for(let i=0;i<splinters;i++)out.push({kind:'currency',name:type.splinter});
  const curN=killsInside>=24?3:killsInside>=12?2:1;
  for(let i=0;i<curN;i++)out.push({kind:'currency',name:pickR(rng,BOX_CURRENCY)});
  if(killsInside>=18&&rng()<0.30)out.push({kind:'currency',name:type.blessing});
  if(killsInside>=10)out.push({kind:'item',rarity:killsInside>=26&&rng()<0.4?'unique':'rare'});
  return out;
}

/* 12A Abyss: fenda rasteja pelo chão; seguir perto abre 2–3 buracos com
   monstros; no fim, baú do abismo ou Abyssal Depths com lich. */
export function abyssPlan(sel,rng=Math.random){
  const holes=2+(rng()<0.55?1:0);
  const depthsChance=sel&&sel.kind==='map'?0.38:0.28;
  return{holes,depths:rng()<depthsChance,
    packSize:6+Math.floor(rng()*4)}; // 6–9 por buraco
}
export const ABYSS_EYES=['Murderous Eye Jewel','Searching Eye Jewel',
  'Hypnotic Eye Jewel','Ghastly Eye Jewel'];
export function abyssReward(depths,rng=Math.random){
  const out=[{kind:'abyssjewel',eye:pickR(rng,ABYSS_EYES)}];
  out.push({kind:'currency',name:pickR(rng,['Chaos Orb','Orb of Alchemy','Regal Orb','Vaal Orb'])});
  if(depths){ // lich dos Depths paga melhor
    out.push({kind:'abyssjewel',eye:pickR(rng,ABYSS_EYES)});
    out.push({kind:'item',rarity:rng()<0.45?'unique':'rare'});
    out.push({kind:'quality',amount:8+Math.floor(rng()*9)});
  }else if(rng()<0.5)out.push({kind:'item',rarity:'rare'});
  return out;
}

/* 13A Harbinger: flutua invulnerável invocando packs; matar os packs
   enfraquece até ficar vulnerável; dropa shards que juntam currency. */
export const HARBINGER_PACKS=3;
export const HARBINGER_SHARDS=['Ancient Shard',"Harbinger's Shard","Engineer's Shard"];
export function harbingerReward(rng=Math.random){
  const out=[];
  const n=3+Math.floor(rng()*3); // 3–5 shards
  for(let i=0;i<n;i++)out.push({kind:'currency',name:pickR(rng,HARBINGER_SHARDS)});
  if(rng()<0.35)out.push({kind:'currency',name:pickR(rng,['Ancient Orb',"Harbinger's Orb","Engineer's Orb"])});
  out.push({kind:'item',rarity:'rare'});
  return out;
}

/* 24A Beyond (só mapas): kills agrupadas enchem o medidor; ao encher,
   portal abre com pack de demônios e chance de boss Beyond. */
export const BEYOND_THRESHOLD=100;
export function beyondGain(e){
  if(!e||e.beyondMon)return 0;
  if(e.boss)return 0; // chefe do mapa não alimenta o portal
  if(e.elite)return 16;
  if(e.kind==='tank')return 4;
  return 2;
}
export function beyondPackPlan(sel,rng=Math.random){
  const tier=sel&&sel.kind==='map'?sel.tier:1;
  return{count:7+Math.min(5,Math.floor(tier/3))+Math.floor(rng()*3),
    boss:rng()<0.22+Math.min(0.18,tier*0.012)};
}
export const BEYOND_TAINTED=['Tainted Chaos Orb','Tainted Orb of Fusing',
  "Tainted Jeweller's Orb",'Tainted Chromatic Orb',"Tainted Armourer's Scrap",
  "Tainted Blacksmith's Whetstone",'Tainted Catalyst'];
export function beyondReward(boss,rng=Math.random){
  const out=[{kind:'currency',name:pickR(rng,BEYOND_TAINTED)}];
  if(boss){out.push({kind:'currency',name:pickR(rng,BEYOND_TAINTED)});
    out.push({kind:'item',rarity:rng()<0.4?'unique':'rare'});}
  return out;
}

/* 22A Rogue Exile: exilado nomeado com classe/skill própria caça você,
   foge quando apanha, dropa 2–3 itens. */
export const ROGUE_EXILES=[
  {name:'Igna Phoenix',cls:'Witch',skill:'Fireball',element:'fire',color:'#ff7a2a'},
  {name:'Xandro Blooddrinker',cls:'Marauder',skill:'Ground Slam',element:'physical',color:'#d63a3a'},
  {name:'Orra Greengate',cls:'Ranger',skill:'Rain of Arrows',element:'physical',color:'#7fe08a'},
  {name:'Antalie Napora',cls:'Ranger',skill:'Ice Shot',element:'cold',color:'#7fd8ff'},
  {name:'Thena Moga',cls:'Duelist',skill:'Cyclone',element:'physical',color:'#e8c987'},
  {name:'Wilorin Demondrive',cls:'Templar',skill:'Arc',element:'lightning',color:'#a8d8ff'},
  {name:'Ash Lessard',cls:'Shadow',skill:'Blade Vortex',element:'physical',color:'#c9a0ff'},
  {name:'Augustina Solaria',cls:'Templar',skill:'Flameblast',element:'fire',color:'#ffb03c'},
];
export function rollRogue(rng=Math.random){return pickR(rng,ROGUE_EXILES);}
export function rogueReward(rng=Math.random){
  const out=[{kind:'item',rarity:'rare'},{kind:'item',rarity:rng()<0.5?'rare':'magic'}];
  if(rng()<0.55)out.push({kind:'item',rarity:rng()<0.3?'unique':'rare'});
  out.push({kind:'currency',name:pickR(rng,['Chaos Orb','Regal Orb','Orb of Alchemy','Vaal Orb'])});
  return out;
}

/* 28A Divination Cards: cartas nomeadas caem de monstros temáticos
   (elemento/tipo) e o conjunto completo troca no mercador pelo prêmio.
   reward = descritor que engine.js materializa (currency/item/quality/
   mapa/gema). stack = quantas cartas completam o conjunto. */
export const DIVINATION_CARDS=[
  {id:'rain-of-chaos',name:'Rain of Chaos',stack:8,theme:'chaos',icon:'🌧',color:'#b78bff',
   desc:'Troca por Chaos Orb ×3',reward:{kind:'currency',name:'Chaos Orb',count:3}},
  {id:'three-faces',name:'Three Faces in the Dark',stack:7,theme:'chaos',icon:'🎭',color:'#8a7aff',
   desc:'Troca por Chaos Orb ×2',reward:{kind:'currency',name:'Chaos Orb',count:2}},
  {id:'the-hoarder',name:'The Hoarder',stack:12,theme:'any',icon:'💰',color:'#ffd94d',
   desc:'Troca por Exalted Orb',reward:{kind:'currency',name:'Exalted Orb',count:1}},
  {id:'saints-treasure',name:"The Saint's Treasure",stack:10,theme:'fire',icon:'👑',color:'#ffb03c',
   desc:'Troca por Chaos Orb ×5',reward:{kind:'currency',name:'Chaos Orb',count:5}},
  {id:'the-doctor',name:'The Doctor',stack:8,theme:'map',icon:'🩺',color:'#ff5a3c',
   desc:'Troca por item único nomeado (o Headhunter do PoE)',reward:{kind:'item',rarity:'unique'}},
  {id:'humility',name:'Humility',stack:9,theme:'any',icon:'🕊',color:'#d8dee8',
   desc:'Troca por melhoria de quality +20% (a Tabula Rasa do PoE, adaptada)',
   reward:{kind:'quality',amount:20}},
  {id:'floras-gift',name:"The Flora's Gift",stack:5,theme:'cold',icon:'🌸',color:'#7fe0a8',
   desc:'Troca por arma rara',reward:{kind:'item',slot:'weapon',rarity:'rare'}},
  {id:'chains-that-bind',name:'The Chains that Bind',stack:11,theme:'physical',icon:'⛓',color:'#c8bfa8',
   desc:'Troca por armadura rara',reward:{kind:'item',slot:'armor',rarity:'rare'}},
  {id:'the-wind',name:'The Wind',stack:7,theme:'cold',icon:'🌬',color:'#7fd8ff',
   desc:'Troca por botas raras',reward:{kind:'item',slot:'boots',rarity:'rare'}},
  {id:'brittle-emperor',name:'The Brittle Emperor',stack:8,theme:'cold',icon:'🧊',color:'#a8e6ff',
   desc:'Troca por Vaal Orb ×2',reward:{kind:'currency',name:'Vaal Orb',count:2}},
  {id:'the-wretched',name:'The Wretched',stack:6,theme:'physical',icon:'💀',color:'#9a8a68',
   desc:'Troca por item raro',reward:{kind:'item',rarity:'rare'}},
  {id:'the-scholar',name:'The Scholar',stack:3,theme:'lightning',icon:'📚',color:'#a8d8ff',
   desc:'Troca pela gema ativa Arc',reward:{kind:'gem',name:'Arc',gemKind:'active'}},
  {id:'the-summoner',name:'The Summoner',stack:6,theme:'chaos',icon:'🧟',color:'#9fe870',
   desc:'Troca pela gema ativa Raise Zombie',reward:{kind:'gem',name:'Raise Zombie',gemKind:'active'}},
  {id:'the-trial',name:'The Trial',stack:9,theme:'lightning',icon:'🗺',color:'#d8b13c',
   desc:'Troca por mapa +1 tier',reward:{kind:'map',tierUp:1}},
];
export const DIVINATION_MAP=Object.fromEntries(DIVINATION_CARDS.map(c=>[c.id,c]));
export function divinationByName(name){
  return DIVINATION_CARDS.find(c=>c.name===name)||null;
}
/* Carta temática: elemento do monstro manda; 'map' só em mapa; 'any'
   cai de qualquer um (mais rara). Retorna a carta ou null. */
export function rollDivinationCard(sel,element,rng=Math.random){
  const inMap=sel&&sel.kind==='map';
  const pool=DIVINATION_CARDS.filter(c=>
    c.theme===element||c.theme==='any'||(c.theme==='map'&&inMap));
  if(!pool.length)return null;
  const weights=pool.map(c=>c.theme==='any'?0.5:c.theme==='map'?0.35:1);
  let r=rng()*weights.reduce((a,w)=>a+w,0);
  for(let i=0;i<pool.length;i++){r-=weights[i];if(r<=0)return pool[i];}
  return pool[0];
}
/* Chance de carta cair de um monstro (temática, não spam). */
export function divinationDropChance(e){
  if(!e)return 0;
  if(e.boss)return 1;          // chefe sempre larga carta
  if(e.elite)return 0.20;
  if(e.rogue||e.beyondBoss||e.abyssLich)return 0.5;
  return 0.0016;               // comum: raríssima, mas temática
}

/* ---------- Onda 5: Harvest 10A · Delirium 15A · Metamorph 14A ·
   Betrayal 11B · Expedition 8C (comerciantes) ----------
   Mesma regra: lógica pura aqui; run.js instancia/desenha, engine.js
   aplica craft/veiled/comércio sobre inventário/save. */

/* 10A Harvest: canteiro com 3 plots (um de cada cor); ativar um spawna
   o pack da cor; matar gera lifeforce da cor; craft direcionado na
   bancada gasta lifeforce e reforja garantindo afixo do tema. */
export const HARVEST_PLOTS=[
  {id:'vivid',name:'Canteiro Vivid',icon:'🌻',color:'#ffd94d',element:'fire',
   lifeforce:'Vivid Crystallised Lifeforce',
   desc:'Monstros de fogo/vida — lifeforce amarela (craft de fogo e vida)'},
  {id:'wild',name:'Canteiro Wild',icon:'🪻',color:'#c9a0ff',element:'chaos',
   lifeforce:'Wild Crystallised Lifeforce',
   desc:'Monstros de caos/raio — lifeforce roxa (craft de raio e caos)'},
  {id:'primal',name:'Canteiro Primal',icon:'🪷',color:'#7fd8ff',element:'cold',
   lifeforce:'Primal Crystallised Lifeforce',
   desc:'Monstros de gelo/defesa — lifeforce azul (craft de gelo e defesa)'},
];
export const HARVEST_PLOT_MAP=Object.fromEntries(HARVEST_PLOTS.map(p=>[p.id,p]));
export const HARVEST_ALIVE_CAP=18; // teto de monstros do grove vivos (perf)
export function harvestPlan(sel,rng=Math.random){
  const order=[...HARVEST_PLOTS];
  for(let i=order.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
  return{plots:order.map(p=>({id:p.id,count:10+Math.floor(rng()*5), // 10–14 por canteiro
    elite:rng()<0.65}))}; // elite da colheita paga lifeforce gorda
}
export function harvestLifeforceFor(e){
  if(!e)return 0;
  if(e.elite)return 14;
  if(e.kind==='tank')return 5;
  return 3;
}
export const HARVEST_CRAFTS=[
  {id:'vivid-fire',label:'🌻 Reforge com afixo de FOGO',lifeforce:'Vivid Crystallised Lifeforce',cost:35,
   affixes:['resFire','dmg'],desc:'Reforja o item (mágico/raro) garantindo resistência a fogo ou dano'},
  {id:'vivid-life',label:'🌻 Reforge com afixo de VIDA',lifeforce:'Vivid Crystallised Lifeforce',cost:35,
   affixes:['life','regen'],desc:'Reforja garantindo vida ou regeneração'},
  {id:'wild-lightning',label:'🪻 Reforge com afixo de RAIO',lifeforce:'Wild Crystallised Lifeforce',cost:35,
   affixes:['resLightning','crit'],desc:'Reforja garantindo resistência a raio ou crítico'},
  {id:'wild-chaos',label:'🪻 Reforge com afixo de CAOS',lifeforce:'Wild Crystallised Lifeforce',cost:40,
   affixes:['resChaos','leech'],desc:'Reforja garantindo resistência a caos ou roubo de vida'},
  {id:'primal-cold',label:'🪷 Reforge com afixo de GELO',lifeforce:'Primal Crystallised Lifeforce',cost:35,
   affixes:['resCold','es'],desc:'Reforja garantindo resistência a gelo ou escudo de energia'},
  {id:'primal-defence',label:'🪷 Reforge com afixo de DEFESA',lifeforce:'Primal Crystallised Lifeforce',cost:40,
   affixes:['armor','evasion','es','block'],desc:'Reforja garantindo armadura, evasão, ES ou bloqueio'},
];
export const HARVEST_CRAFT_MAP=Object.fromEntries(HARVEST_CRAFTS.map(c=>[c.id,c]));

/* 15A Delirium: espelho cobre a arena de névoa que recua; contador de
   recompensa sobe com kills DENTRO da névoa; monstros de delírio
   misturam e escalam com o contador. Recompensa: orbs/cluster/splinter. */
export const DELIRIUM_DURATION=45;
export const DELIRIUM_ALIVE_CAP=16; // teto de monstros de delírio vivos (perf)
export const DELIRIUM_TIERS=[0,15,30,50,75,110]; // kills dentro -> nível de recompensa
export function deliriumTier(killsInside){
  let t=0;for(let i=0;i<DELIRIUM_TIERS.length;i++)if((killsInside||0)>=DELIRIUM_TIERS[i])t=i;
  return t; // 0..5
}
export function deliriumNextTierAt(killsInside){
  const t=deliriumTier(killsInside);
  return t>=DELIRIUM_TIERS.length-1?null:DELIRIUM_TIERS[t+1];
}
/* Raio da névoa: começa grande e recua — acompanhar a borda é o jogo. */
export function deliriumRadius(elapsed){
  const t=Math.max(0,Math.min(DELIRIUM_DURATION,elapsed||0));
  return Math.round(640-380*(t/DELIRIUM_DURATION)); // 640 -> 260
}
export const DELIRIUM_ORBS=['Fine Delirium Orb','Singular Delirium Orb',
  "Thaumaturge's Delirium Orb",'Blacksmith\'s Delirium Orb','Armoursmith\'s Delirium Orb',
  "Jeweller's Delirium Orb",'Cartographer\'s Delirium Orb','Diviner\'s Delirium Orb',
  'Skittering Delirium Orb','Abyssal Delirium Orb','Blighted Delirium Orb',
  'Fossilised Delirium Orb','Fragmented Delirium Orb','Timeless Delirium Orb',
  'Whispering Delirium Orb','Foreboding Delirium Orb'];
export function deliriumReward(killsInside,rng=Math.random){
  const tier=deliriumTier(killsInside),out=[];
  for(let i=0;i<tier;i++)out.push({kind:'currency',name:pickR(rng,DELIRIUM_ORBS)});
  const splinters=tier*3+Math.floor(rng()*4);
  if(splinters>0)out.push({kind:'currency',name:'Simulacrum Splinter',count:splinters});
  if(tier>=3&&rng()<0.55)out.push({kind:'clusterjewel'});
  if(tier>=4)out.push({kind:'item',rarity:rng()<0.3?'unique':'rare'});
  if(tier>=2&&rng()<0.6)out.push({kind:'quality',amount:8+Math.floor(rng()*9)});
  return out;
}

/* 14A Metamorph: elites dropam partes; no tanque de Tane você monta o
   boss escolhendo 3–5 partes — cada uma dá mod de perigo E recompensa. */
export const METAMORPH_PARTS=[
  {id:'heart',name:'Coração',icon:'🫀',color:'#ff5a3c',
   desc:'Boss com +80% de vida',fx:{hpMul:1.8},
   rewardLabel:'currency valiosa',reward:rng=>({kind:'currency',
     name:pickR(rng,['Chaos Orb','Regal Orb','Vaal Orb','Exalted Orb'])})},
  {id:'brain',name:'Cérebro',icon:'🧠',color:'#c9a0ff',
   desc:'Boss conjura projéteis de caos',fx:{shoots:true,element:'chaos'},
   rewardLabel:'joia cluster',reward:()=>({kind:'clusterjewel'})},
  {id:'lung',name:'Pulmão',icon:'🫁',color:'#7fd8ff',
   desc:'Boss 35% mais rápido e bate 20% mais',fx:{speedMul:1.35,dmgMul:1.2},
   rewardLabel:'quality alta',reward:rng=>({kind:'quality',amount:10+Math.floor(rng()*9)})},
  {id:'liver',name:'Fígado',icon:'🟤',color:'#9fe870',
   desc:'Boss regenera 1,2% da vida/s',fx:{regenPct:1.2},
   rewardLabel:'item raro',reward:()=>({kind:'item',rarity:'rare'})},
  {id:'eye',name:'Olho',icon:'👁',color:'#ffd94d',
   desc:'Boss crítico e telegrafa explosões',fx:{crit:30,telegraphs:true},
   rewardLabel:'artefato de Expedição',reward:(rng,sel)=>expeditionDrop(sel,rng)[0]},
];
export const METAMORPH_PART_MAP=Object.fromEntries(METAMORPH_PARTS.map(p=>[p.id,p]));
export const METAMORPH_MIN_PARTS=3,METAMORPH_MAX_PARTS=5;
export function rollMetamorphPart(rng=Math.random){return pickR(rng,METAMORPH_PARTS);}
/* Parte cai de elite (e chefe garante) a partir do Ato 5. */
export function metamorphPartChance(e,sel){
  if(!e)return 0;
  const ok=sel&&(sel.kind==='map'||(sel.kind==='act'&&sel.act>=5));
  if(!ok)return 0;
  if(e.boss)return 1;
  if(e.elite&&!e.metamorphBoss)return 0.45;
  return 0;
}
export function metamorphFx(partIds){
  const fx={hpMul:2.6,dmgMul:1.25,speedMul:0.92,regenPct:0,crit:0,
    shoots:false,telegraphs:false,element:null};
  for(const id of partIds||[]){
    const p=METAMORPH_PART_MAP[id];if(!p)continue;
    if(p.fx.hpMul)fx.hpMul*=p.fx.hpMul;
    if(p.fx.dmgMul)fx.dmgMul*=p.fx.dmgMul;
    if(p.fx.speedMul)fx.speedMul*=p.fx.speedMul;
    if(p.fx.regenPct)fx.regenPct+=p.fx.regenPct;
    if(p.fx.crit)fx.crit+=p.fx.crit;
    if(p.fx.shoots)fx.shoots=true;
    if(p.fx.telegraphs)fx.telegraphs=true;
    if(p.fx.element)fx.element=p.fx.element;
  }
  return fx;
}
export function metamorphReward(partIds,sel,rng=Math.random){
  const out=[];
  for(const id of partIds||[]){
    const p=METAMORPH_PART_MAP[id];if(p)out.push(p.reward(rng,sel));
  }
  if((partIds||[]).length>=5)out.push({kind:'item',rarity:rng()<0.35?'unique':'rare'});
  return out;
}

/* 11B Betrayal: membro do sindicato como elite nomeado; dropa item com
   afixo VELADO (veiled) pra revelar na bancada escolhendo 1 de 3. */
export const BETRAYAL_MEMBERS=[
  {name:'Aisling Laffrey',branch:'Research',branchPt:'Pesquisa',skill:'Blade Flurry',element:'physical',color:'#c9a0ff',veiled:['crit','critMulti','cast']},
  {name:'Cameria the Coldblooded',branch:'Transportation',branchPt:'Transporte',skill:'Ice Shot',element:'cold',color:'#7fd8ff',veiled:['resCold','dex','speed']},
  {name:'Elreon, Light\'s Judge',branch:'Research',branchPt:'Pesquisa',skill:'Arc',element:'lightning',color:'#a8d8ff',veiled:['resLightning','int','es']},
  {name:'Gravicius',branch:'Fortification',branchPt:'Fortificação',skill:'Fireball',element:'fire',color:'#ff8a3c',veiled:['resFire','life','armor']},
  {name:'Haku, Armourmaster',branch:'Fortification',branchPt:'Fortificação',skill:'Ground Slam',element:'physical',color:'#d8c9a3',veiled:['armor','life','str']},
  {name:'Hillock, the Blacksmith',branch:'Transportation',branchPt:'Transporte',skill:'Cleave',element:'physical',color:'#e8c987',veiled:['dmg','armor','life']},
  {name:'It That Fled',branch:'Research',branchPt:'Pesquisa',skill:'Essence Drain',element:'chaos',color:'#9fe870',veiled:['resChaos','minion','leech']},
  {name:'Janus Perandus',branch:'Intervention',branchPt:'Intervenção',skill:'Cyclone',element:'physical',color:'#ffd94d',veiled:['speed','crit','dex']},
  {name:'Korell Goya',branch:'Transportation',branchPt:'Transporte',skill:'Flameblast',element:'fire',color:'#ffb03c',veiled:['dmg','cast','resFire']},
  {name:'Leo, Wolf of the Pits',branch:'Fortification',branchPt:'Fortificação',skill:'Heavy Strike',element:'physical',color:'#d63a3a',veiled:['str','life','regen']},
  {name:'Riker Maloney',branch:'Intervention',branchPt:'Intervenção',skill:'Rain of Arrows',element:'physical',color:'#7fe08a',veiled:['dex','speed','evasion']},
  {name:'Rin Yuushu',branch:'Intervention',branchPt:'Intervenção',skill:'Frost Blades',element:'cold',color:'#a8e6ff',veiled:['crit','speed','resCold']},
  {name:'Tora',branch:'Research',branchPt:'Pesquisa',skill:'Toxic Rain',element:'chaos',color:'#5ae08a',veiled:['dex','leech','resChaos']},
  {name:'Vagan, Victory\'s Herald',branch:'Intervention',branchPt:'Intervenção',skill:'Double Strike',element:'physical',color:'#f3d27a',veiled:['crit','dmg','speed']},
  {name:'Vorici, Silent Brother',branch:'Research',branchPt:'Pesquisa',skill:'Blade Vortex',element:'physical',color:'#8fb7ff',veiled:['cast','int','critMulti']},
];
export function rollBetrayalMember(rng=Math.random){return pickR(rng,BETRAYAL_MEMBERS);}
export function betrayalReward(member,rng=Math.random){
  return[{kind:'veileditem',member:member?member.name:null},
    {kind:'currency',name:pickR(rng,['Chaos Orb','Regal Orb','Orb of Alchemy','Vaal Orb'])}];
}

/* 8C Expedition (só comerciantes, sem evento): artefatos + moedas dos
   comerciantes caem de elite/chefe (Ato 5+); Rog crafta com escolhas,
   Tujen troca currency (com pechincha), Gwennen gamble, Dannig vende
   logbook e renova o estoque. Lógica de comércio em engine.js. */
export const EXPEDITION_MERCHANTS=[
  {id:'rog',name:'Rog',icon:'🔨',color:'#ffb03c',currency:'Scrap Metal',
   artifactFamily:'Broken Circle',desc:'Crafta equipamento com escolhas de melhoria'},
  {id:'tujen',name:'Tujen',icon:'🪙',color:'#ffd94d',currency:'Exotic Coinage',
   artifactFamily:'Black Scythe',desc:'Troca currency — dá pra pechinchar'},
  {id:'gwennen',name:'Gwennen',icon:'🎲',color:'#c9a0ff',currency:'Astragali',
   artifactFamily:'Order',desc:'Gamble: base à escolha, raridade na sorte'},
  {id:'dannig',name:'Dannig',icon:'📖',color:'#7fd8ff',currency:'Burial Medallion',
   artifactFamily:'Sun',desc:'Vende logbook e renova o estoque dos comerciantes'},
];
export const EXPEDITION_MERCHANT_MAP=Object.fromEntries(EXPEDITION_MERCHANTS.map(m=>[m.id,m]));
export const ARTIFACT_TIERS=['Lesser','Greater','Grand','Exceptional'];
export function artifactName(family,tierIdx){
  return ARTIFACT_TIERS[Math.max(0,Math.min(3,tierIdx||0))]+' '+family+' Artifact';
}
export function artifactTierFor(sel,rng=Math.random){
  if(sel&&sel.kind==='map')return sel.tier>=11?(rng()<0.4?3:2):sel.tier>=6?2:1;
  const act=(sel&&sel.act)||5;
  return act<=6?0:act<=8?1:2;
}
/* Drop de elite/chefe: artefato da família de um comerciante + moeda
   dele (é o que alimenta os 4 balcões sem evento próprio). */
export function expeditionDrop(sel,rng=Math.random){
  const m=pickR(rng,EXPEDITION_MERCHANTS);
  const out=[{kind:'currency',name:artifactName(m.artifactFamily,artifactTierFor(sel,rng))}];
  out.push({kind:'currency',name:m.currency,count:1+Math.floor(rng()*2)});
  return out;
}
export function expeditionDropChance(e,sel){
  if(!e)return 0;
  const ok=sel&&(sel.kind==='map'||(sel.kind==='act'&&sel.act>=5));
  if(!ok||e.metamorphBoss)return 0;
  if(e.boss)return 1;
  if(e.elite)return 0.35;
  return 0;
}

/* ---------- Onda 6: eventos restantes recomendados, sem modo grande ----------
   Delve 2B · Incursion 6B · Heist 9B · Necropolis 18A · Bestiary 25B ·
   Mercenaries 26A · Affliction 26B · Kalandra 26B · Crucible 26C ·
   Synthesis 26B · Prophecy 28A · Pantheon (Divine Vessel) · Endgame 27B.
   Mesma regra: lógica pura aqui (catálogos/planos/recompensas em
   descritores), run.js instancia/desenha, engine.js aplica item/save.
   Caps de vivos por evento: a horda comum pausa nos encontros grandes e
   cada pack novo tem teto próprio (perf), como nas ondas anteriores. */

/* 2B Delve: veia de azurita defendida por 30s; a horda foca a veia
   (como a bomba da Blight, sem torres). Veia intacta paga mais. */
export const DELVE_DURATION=30;
export const DELVE_ALIVE_CAP=20;
export const DELVE_FOSSILS=['Aberrant Fossil','Aetheric Fossil','Corroded Fossil',
  'Dense Fossil','Frigid Fossil','Jagged Fossil','Lucent Fossil','Metallic Fossil',
  'Prismatic Fossil','Pristine Fossil','Scorched Fossil','Serrated Fossil',
  'Shuddering Fossil','Bound Fossil','Deft Fossil','Fundamental Fossil'];
export const DELVE_RESONATORS=['Primitive Chaotic Resonator','Primitive Alchemical Resonator',
  'Potent Chaotic Resonator','Potent Alchemical Resonator',
  'Powerful Chaotic Resonator','Powerful Alchemical Resonator'];
export function delvePlan(sel,rng=Math.random){
  const depth=sel&&sel.kind==='map'?40+sel.tier*9:18+((sel&&sel.act)||4)*7;
  return{duration:DELVE_DURATION,depth,packEvery:2.6,packSize:4};
}
export function delveReward(sel,rng=Math.random,opts={}){
  const veinPct=opts.veinPct==null?1:opts.veinPct;
  const out=[];
  const fossils=veinPct>=0.99?3:veinPct>=0.5?2:1;
  for(let i=0;i<fossils;i++)out.push({kind:'currency',name:pickR(rng,DELVE_FOSSILS)});
  const resIdx=sel&&sel.kind==='map'&&sel.tier>=11?4:sel&&sel.kind==='map'&&sel.tier>=6?2:0;
  out.push({kind:'currency',name:DELVE_RESONATORS[resIdx+Math.floor(rng()*2)]});
  const azurite=Math.round((90+((sel&&sel.kind==='map')?sel.tier*22:((sel&&sel.act)||4)*14))
    *(0.5+veinPct*0.5)*(1+(opts.delveAzurite||0)/100));
  out.push({kind:'currency',name:'Azurite',count:azurite});
  if(veinPct>=0.5&&rng()<0.45)out.push({kind:'item',rarity:'rare'});
  return out;
}

/* 6B Incursion: portal da Alva abre arena curta com arquiteto elite +
   guardas; recompensa item corrompido (chance de double-corrupt: dois
   bônus de corrupção) e vial do templo. Sem templo inteiro (modo grande). */
export const INCURSION_ARCHITECTS=[
  {name:'Arquiteto da Câmara de Chamas',room:'Câmara de Chamas',element:'fire',color:'#ff7a2a',skill:'Flameblast'},
  {name:'Arquiteto da Câmara de Gelo',room:'Câmara de Gelo',element:'cold',color:'#7fd8ff',skill:'Ice Shot'},
  {name:'Arquiteto da Câmara de Raios',room:'Câmara de Raios',element:'lightning',color:'#a8d8ff',skill:'Arc'},
  {name:'Arquiteto da Câmara de Veneno',room:'Câmara de Veneno',element:'chaos',color:'#9fe870',skill:'Toxic Rain'},
  {name:'Arquiteto da Câmara de Corrupção',room:'Câmara de Corrupção',element:'chaos',color:'#b78bff',skill:'Essence Drain'},
  {name:'Arquiteto da Câmara de Sangue',room:'Câmara de Sangue',element:'physical',color:'#d63a3a',skill:'Cleave'},
];
export const INCURSION_VIALS=['Vial of Awakening','Vial of Consequence','Vial of Dominance',
  'Vial of Fate','Vial of Summoning','Vial of the Ritual','Vial of Transcendence',
  'Vial of Sacrifice','Vial of the Ghost'];
export function rollArchitect(rng=Math.random){return pickR(rng,INCURSION_ARCHITECTS);}
export function incursionReward(sel,rng=Math.random){
  const doubleChance=sel&&sel.kind==='map'&&sel.tier>=11?0.3:0.18;
  return[{kind:'corrupteditem',double:rng()<doubleChance},
    {kind:'currency',name:pickR(rng,INCURSION_VIALS)},
    {kind:'currency',name:'Vaal Orb',count:rng()<0.5?2:1}];
}

/* 9B Heist: baú trancado; destrancar leva tempo e cada etapa sobe o
   alarme e chama uma onda. Completar as 3 etapas abre o baú; sair de
   perto pausa o destrancamento (o alarme não desce). */
export const HEIST_WAVES=3;
export const HEIST_UNLOCK_TIME=9;   // segundos perto do baú por etapa
export const HEIST_ALIVE_CAP=18;
export function heistPlan(sel,rng=Math.random){
  return{waves:HEIST_WAVES,unlockTime:HEIST_UNLOCK_TIME,
    packSize:6+Math.floor(rng()*3)}; // 6–8 por onda do alarme
}
export function heistReward(sel,rng=Math.random){
  const out=[{kind:'currency',name:"Rogue's Marker",count:60+Math.floor(rng()*80)},
    {kind:'currency',name:rng()<0.5?'Tempering Orb':'Tailoring Orb'},
    {kind:'item',rarity:rng()<0.35?'unique':'rare'}];
  if(rng()<0.6)out.push({kind:'currency',name:pickR(rng,['Chaos Orb','Regal Orb','Vaal Orb','Exalted Orb'])});
  if(sel&&sel.kind==='map')out.push({kind:'map',tierUp:rng()<0.35?1:0});
  return out;
}

/* 18A Necropolis: pack assombrado — a alma (ícone/cor) muda o drop e o
   perigo. Elite assombrado larga Allflame Ember da alma; com um ember
   no inventário, o próximo pack é CONVERTIDO pra alma do ember
   (Allflame troca o pack, como no PoE) e o ember é consumido. */
export const NECROPOLIS_SOULS=[
  {id:'greed',name:'Alma da Ganância',icon:'💰',color:'#ffd94d',ember:'Allflame Ember of Greed',
   desc:'dropa currency',hpMul:1.1,dmgMul:1,speedMul:1},
  {id:'rage',name:'Alma da Fúria',icon:'💢',color:'#ff5a3c',ember:'Allflame Ember of Rage',
   desc:'rápido e bate mais, dropa item',hpMul:1,dmgMul:1.3,speedMul:1.3},
  {id:'sorrow',name:'Alma do Lamento',icon:'💧',color:'#8fb7ff',ember:'Allflame Ember of Sorrow',
   desc:'muita vida, dropa quality',hpMul:1.7,dmgMul:1,speedMul:0.85},
  {id:'fear',name:'Alma do Medo',icon:'😱',color:'#b78bff',ember:'Allflame Ember of Fear',
   desc:'dropa carta de Divinação',hpMul:1.15,dmgMul:1.1,speedMul:1.1},
  {id:'hunger',name:'Alma da Fome',icon:'🍖',color:'#9fe870',ember:'Allflame Ember of Hunger',
   desc:'dropa parte do Metamorph/artefato',hpMul:1.25,dmgMul:1.15,speedMul:1},
];
export const NECROPOLIS_SOUL_MAP=Object.fromEntries(NECROPOLIS_SOULS.map(s=>[s.id,s]));
export const ALLFLAME_EMBERS=NECROPOLIS_SOULS.map(s=>s.ember);
export const NECROPOLIS_ALIVE_CAP=16;
export function rollSoul(rng=Math.random){return pickR(rng,NECROPOLIS_SOULS);}
export function soulByEmber(name){
  return NECROPOLIS_SOULS.find(s=>s.ember===name)||null;
}
export function necropolisPlan(sel,rng=Math.random){
  return{count:9+Math.floor(rng()*4),elite:true}; // 9–12 + elite assombrado
}
/* Drop de um assombrado morto (descritores; elite paga ember da alma). */
export function hauntedDrop(soul,e,rng=Math.random){
  if(!soul)return[];
  if(e&&e.elite)return[{kind:'currency',name:soul.ember},
    {kind:'currency',name:pickR(rng,['Chaos Orb','Regal Orb','Vaal Orb'])}];
  const chance=e&&e.kind==='tank'?0.4:0.16;
  if(rng()>=chance)return[];
  switch(soul.id){
    case 'greed':return[{kind:'currency',name:pickR(rng,BOX_CURRENCY)}];
    case 'rage':return[{kind:'item',rarity:rng()<0.4?'rare':'magic'}];
    case 'sorrow':return[{kind:'quality',amount:5+Math.floor(rng()*9)}];
    case 'fear':return[{kind:'cardroll'}]; // run.js rola a carta temática
    case 'hunger':return[rng()<0.5?{kind:'organroll'}:{kind:'expeditionroll'}];
    default:return[];
  }
}

/* 25B Bestiary: besta rara marcada; enfraquecer até o limiar e o
   Einhar joga a rede (captura = loot direto da receita). Matar antes
   do limiar não acontece: ao cruzar, a rede segura a besta. */
export const BESTIARY_BEASTS=[
  {name:'Besta de Farric',icon:'🐺',color:'#ff7a5c',element:'fire'},
  {name:'Besta de Saqawal',icon:'🦅',color:'#7fd8ff',element:'cold'},
  {name:'Besta de Craiceann',icon:'🦀',color:'#7fe08a',element:'physical'},
  {name:'Besta de Fenumus',icon:'🕷',color:'#b78bff',element:'chaos'},
  {name:'Besta Primordial',icon:'🦖',color:'#ffd94d',element:'lightning'},
];
export const BESTIARY_CAPTURE_PCT=0.3;
export const BESTIARY_CAPTURE_TIME=2.4;
export function rollBeast(rng=Math.random){return pickR(rng,BESTIARY_BEASTS);}
export function captureReady(hp,maxhp){
  return maxhp>0&&hp<=maxhp*BESTIARY_CAPTURE_PCT;
}
export function bestiaryReward(sel,rng=Math.random){
  const out=[{kind:'currency',name:'Bestiary Orb'},
    {kind:'item',rarity:rng()<0.4?'unique':'rare'}];
  if(rng()<0.55)out.push({kind:'quality',amount:8+Math.floor(rng()*9)});
  else out.push({kind:'currency',name:pickR(rng,['Chaos Orb','Regal Orb','Vaal Orb'])});
  return out;
}

/* 26A Mercenaries: mercenário recrutável luta com você o resto da run
   (reusa minion) e concede a aura dele enquanto vive. Um por vez. */
export const MERCENARIES=[
  {name:'Kira, a Lâmina',cls:'Duelist',skill:'Cyclone',element:'physical',color:'#f3d27a',
   role:'melee',aura:{kind:'dmg',value:12},auraDesc:'+12% de dano pra você'},
  {name:'Tomas, o Arqueiro',cls:'Ranger',skill:'Rain of Arrows',element:'physical',color:'#7fe08a',
   role:'ranged',aura:{kind:'crit',value:10},auraDesc:'+10% de chance de crítico pra você'},
  {name:'Mira, a Piromante',cls:'Witch',skill:'Fireball',element:'fire',color:'#ff7a2a',
   role:'ranged',aura:{kind:'dmg',value:12},auraDesc:'+12% de dano pra você'},
  {name:'Bram, o Muralha',cls:'Marauder',skill:'Ground Slam',element:'physical',color:'#d63a3a',
   role:'melee',aura:{kind:'regen',value:0.8},auraDesc:'regenera 0,8% da sua vida/s'},
  {name:'Sera, a Tempestade',cls:'Templar',skill:'Arc',element:'lightning',color:'#a8d8ff',
   role:'ranged',aura:{kind:'crit',value:10},auraDesc:'+10% de chance de crítico pra você'},
  {name:'Nox, o Sombra',cls:'Shadow',skill:'Blade Vortex',element:'chaos',color:'#c9a0ff',
   role:'melee',aura:{kind:'regen',value:0.8},auraDesc:'regenera 0,8% da sua vida/s'},
];
export function rollMercenary(rng=Math.random){return pickR(rng,MERCENARIES);}
/* Stats do mercenário escalam com a fase (ele acompanha, não carrega). */
export function mercenaryStats(sel){
  const diff=sel&&sel.kind==='map'?10+sel.tier*0.7:sel&&sel.kind==='lab'?6:(sel&&sel.act)||4;
  return{maxhp:Math.round(260+diff*95),speed:248,dmgMul:1.15+diff*0.05,r:17};
}

/* 26B Affliction: wisps da Wildwood seguem você por 45s; kills com
   wisp por perto têm chance de loot extra da cor do wisp. */
export const AFFLICTION_DURATION=45;
export const WISP_TYPES=[
  {id:'primal',name:'Wisp Primal',icon:'🔵',color:'#5aaae0',desc:'loot extra: currency'},
  {id:'wild',name:'Wisp Selvagem',icon:'🟣',color:'#b78bff',desc:'loot extra: item'},
  {id:'vivid',name:'Wisp Vivid',icon:'🟡',color:'#ffd94d',desc:'loot extra: quality/carta'},
];
export function wispLootFor(typeId,rng=Math.random){
  if(typeId==='primal')return{kind:'currency',name:pickR(rng,BOX_CURRENCY)};
  if(typeId==='wild')return{kind:'item',rarity:rng()<0.45?'rare':'magic'};
  return rng()<0.5?{kind:'quality',amount:6+Math.floor(rng()*9)}:{kind:'cardroll'};
}
export function wispDropChance(e){
  if(!e)return 0;
  if(e.boss)return 1;
  if(e.elite)return 0.65;
  return 0.05;
}

/* 26B Kalandra: tile espelhado — círculo de 25s; matar DENTRO rende
   loot dobrado no fim e um item espelhado (mirrored, sem craft). */
export const KALANDRA_DURATION=25;
export const KALANDRA_RADIUS=300;
export const KALANDRA_ALIVE_CAP=16;
export function kalandraReward(killsInside,rng=Math.random){
  const out=[{kind:'mirroreditem'}];
  const pairs=Math.max(1,Math.min(4,1+Math.floor((killsInside||0)/8)));
  for(let i=0;i<pairs;i++){
    const name=pickR(rng,['Chaos Orb','Regal Orb','Vaal Orb','Orb of Alchemy','Stacked Deck']);
    out.push({kind:'currency',name,count:2}); // dobrado, como o tile
  }
  if(killsInside>=16)out.push({kind:'currency',name:'Reflecting Mist'});
  return out;
}

/* 26C Crucible: forja com guardião; matar revela arma rara com
   passiva de Crucible (afixo extra permanente na arma). */
export const CRUCIBLE_PASSIVES=[
  {affix:'dmg',label:'Passiva de Crucible: dano',min:10,max:22},
  {affix:'crit',label:'Passiva de Crucible: crítico',min:12,max:28},
  {affix:'cast',label:'Passiva de Crucible: conjuração',min:8,max:18},
  {affix:'speed',label:'Passiva de Crucible: velocidade',min:5,max:11},
  {affix:'life',label:'Passiva de Crucible: vida',min:24,max:60},
  {affix:'leech',label:'Passiva de Crucible: roubo de vida',min:1,max:3},
  {affix:'minion',label:'Passiva de Crucible: dano de minion',min:10,max:24},
  {affix:'res',label:'Passiva de Crucible: resistências',min:5,max:11},
];
export function rollCruciblePassive(rng=Math.random){
  const p=pickR(rng,CRUCIBLE_PASSIVES);
  return{affix:p.affix,label:p.label,
    value:p.min+Math.floor(rng()*(p.max-p.min+1))};
}
export function crucibleReward(rng=Math.random){
  return[{kind:'crucibleweapon',passive:rollCruciblePassive(rng)},
    {kind:'currency',name:pickR(rng,['Chaos Orb','Regal Orb','Blacksmith\'s Whetstone'])}];
}

/* 26B Synthesis: fragmento de memória com guardião sintetizado;
   matar rende item com implícito sintetizado (afixo especial). */
export const SYNTH_IMPLICITS=[
  {affix:'dmg',label:'Implícito sintetizado: dano',min:8,max:18},
  {affix:'life',label:'Implícito sintetizado: vida',min:20,max:52},
  {affix:'critMulti',label:'Implícito sintetizado: multiplicador de crítico',min:12,max:30},
  {affix:'cast',label:'Implícito sintetizado: conjuração',min:6,max:15},
  {affix:'armor',label:'Implícito sintetizado: armadura',min:30,max:90},
  {affix:'es',label:'Implícito sintetizado: escudo de energia',min:18,max:48},
  {affix:'resChaos',label:'Implícito sintetizado: resistência a caos',min:8,max:18},
  {affix:'speed',label:'Implícito sintetizado: velocidade',min:4,max:10},
];
export function rollSynthImplicit(rng=Math.random){
  const p=pickR(rng,SYNTH_IMPLICITS);
  return{affix:p.affix,label:p.label,
    value:p.min+Math.floor(rng()*(p.max-p.min+1))};
}
export function synthesisReward(rng=Math.random){
  return[{kind:'synthitem',implicit:rollSynthImplicit(rng)},
    {kind:'currency',name:pickR(rng,['Chaos Orb','Regal Orb','Vaal Orb'])}];
}

/* 28A Prophecy (Navali): profecia selada muda a PRÓXIMA run — o
   encontro prometido é agendado cedo nela (mesmo fora do ato normal).
   Selar custa Silver Coin no mercador; elite/chefe largam Silver Coin. */
export const PROPHECIES=[
  {id:'exile-hunt',name:'A Caçada do Exilado',icon:'🗡',color:'#ff9a5c',event:'rogue',
   desc:'Um exilado renegado vai te caçar na próxima run'},
  {id:'vein',name:'A Veia Prometida',icon:'⛏',color:'#7fd8ff',event:'delve',
   desc:'Uma veia de azurita espera na próxima run'},
  {id:'architect',name:'O Arquiteto Acorda',icon:'🌀',color:'#ffb03c',event:'incursion',
   desc:'Um portal da Alva abre na próxima run'},
  {id:'alarm',name:'O Alarme Soa',icon:'🔓',color:'#c9a0ff',event:'heist',
   desc:'Um baú de Heist trancado aparece na próxima run'},
  {id:'beast',name:'A Besta Marcada',icon:'🕸',color:'#ff7a5c',event:'bestiary',
   desc:'Einhar marcou uma besta rara pra próxima run'},
  {id:'mercenary',name:'Companhia na Estrada',icon:'🤝',color:'#f3d27a',event:'mercenary',
   desc:'Um mercenário oferece os serviços na próxima run'},
  {id:'mirror',name:'O Espelho Chama',icon:'🪩',color:'#a8e6ff',event:'kalandra',
   desc:'Um tile espelhado de Kalandra surge na próxima run'},
  {id:'forge',name:'A Forja Antiga',icon:'🔥',color:'#ff7a2a',event:'crucible',
   desc:'Uma forja do Crucible aguarda na próxima run'},
  {id:'souls',name:'Almas Inquietas',icon:'🏮',color:'#9fe870',event:'necropolis',
   desc:'Um pack assombrado vaga na próxima run'},
  {id:'wisps',name:'Luzes da Wildwood',icon:'✨',color:'#c9f2ff',event:'affliction',
   desc:'Wisps da Wildwood seguem você na próxima run'},
];
export const PROPHECY_MAP=Object.fromEntries(PROPHECIES.map(p=>[p.id,p]));
export const PROPHECY_COST={'Silver Coin':3};
export function rollProphecy(rng=Math.random){return pickR(rng,PROPHECIES);}
export function prophecyById(id){return PROPHECY_MAP[id]||null;}

/* 27B Endgame: boss de mapa NOMEADO com kit por faixa de tier
   (sem pinnacle grande: mesmo boss, nome/elemento/ataques/recompensa
   sobem com o tier; T16 é o guardião do Atlas). slug = sprite existente. */
export const MAP_BOSS_TIERS=[
  {minTier:1,maxTier:5,label:'Guardião Menor',hpMul:1,dmgMul:1,
   bosses:[
     {name:'Bruto das Ruínas',slug:'brutus',element:'physical',color:'#c8bfa8',attacks:['hooks','slam','charge']},
     {name:'Construto Vaal',slug:'vaal',element:'fire',color:'#ff8a3c',attacks:['laser','slam','summon']},
     {name:'Zelote Caído',slug:'dominus',element:'lightning',color:'#a8d8ff',attacks:['rain','nova','spread']}]},
  {minTier:6,maxTier:10,label:'Guardião do Atlas',hpMul:1.25,dmgMul:1.12,
   bosses:[
     {name:'Tecelã das Sombras',slug:'arakaali',element:'chaos',color:'#b78bff',attacks:['laser','spikes','summon']},
     {name:'Rei da Salmoura',slug:'tsoagoth',element:'cold',color:'#7fd8ff',attacks:['wave','slam','spikes']},
     {name:'Pesadelo de Malachai',slug:'malachai',element:'fire',color:'#ff5a3c',attacks:['mortar','spikes','summon']}]},
  {minTier:11,maxTier:15,label:'Guardião Maior',hpMul:1.55,dmgMul:1.25,
   bosses:[
     {name:'Solaris, a Ardente',slug:'solaris-lunaris',element:'fire',color:'#ffb03c',attacks:['rain','nova','spread','slam']},
     {name:'Lunaris, a Gélida',slug:'solaris-lunaris',element:'cold',color:'#a8e6ff',attacks:['rain','nova','wave','spikes']},
     {name:'Trindade Depravada',slug:'trindade',element:'chaos',color:'#c9a0ff',attacks:['spread','mortar','laser','nova']}]},
  {minTier:16,maxTier:16,label:'Guardião do Atlas (T16)',hpMul:1.9,dmgMul:1.4,
   bosses:[
     {name:'Kitava, o Insaciável',slug:'kitava',element:'fire',color:'#d63a3a',attacks:['slam','rain','summon','charge']},
     {name:'Izaro, o Imperador Eterno',slug:'izaro',element:'physical',color:'#f3d27a',attacks:['charge','wave','mortar','summon']}]},
];
export function mapBossKitForTier(tier,rng=Math.random){
  const t=Math.max(1,Math.min(16,tier||1));
  const band=MAP_BOSS_TIERS.find(b=>t>=b.minTier&&t<=b.maxTier)||MAP_BOSS_TIERS[0];
  const boss=pickR(rng,band.bosses);
  return{...boss,tier:t,bandLabel:band.label,hpMul:band.hpMul,dmgMul:band.dmgMul,
    visual:band.label+' — kit do tier '+t};
}
export function mapBossReward(tier,rng=Math.random){
  const t=Math.max(1,Math.min(16,tier||1));
  const out=[{kind:'item',rarity:t>=11&&rng()<0.4?'unique':'rare'}];
  if(t>=6)out.push({kind:'currency',name:pickR(rng,
    ['Crescent Splinter','Chaos Orb','Regal Orb','Vaal Orb'])});
  if(t>=11)out.push({kind:'currency',name:pickR(rng,
    ['Exalted Orb','Divine Orb','Crescent Splinter'])});
  if(t>=16)out.push({kind:'quality',amount:14+Math.floor(rng()*7)});
  return out;
}
/* Divine Vessel: cai do boss de mapa (captura de alma do panteão). */
export function vesselDropChance(sel){
  if(!sel||sel.kind!=='map')return 0;
  return sel.tier>=11?0.65:sel.tier>=6?0.45:0.3;
}

/* V9: dica da tela de loading por ato/mapa/labirinto. */
export const LOADING_TIPS={
  act:[
    'Ato 1: encoste nos Santuários — o buff dura 25s e pode salvar a run.',
    'Ato 2: Cristais de Essência prendem um monstro buffado; a essência crafta afixo garantido.',
    'Ato 3: no Ritual, só morte DENTRO do círculo gera tributo. Einhar captura besta rara enfraquecida — não mate, enfraqueça.',
    'Ato 4: a Praga de Cassia paga em óleos; defenda a veia de azurita (Delve), destranque o baú de Heist sob alarme e recrute o mercenário.',
    'Ato 5: a Mão da Fenda abre um círculo; elites largam partes do Metamorph e artefatos pros comerciantes da Expedição no mercador.',
    'Ato 6: siga a fenda do Abismo; no Sacred Grove, cada canteiro paga lifeforce da cor pra craft direcionado.',
    'Ato 7: Harbinger é invulnerável enquanto os packs dele vivem. Mate os packs primeiro.',
    'Ato 8: o Espelho de Delirium cobre a arena de névoa — mate dentro dela pra encher o contador de recompensa.',
    'Ato 9: cartas de Divinação completas trocam no mercador pelo prêmio da carta.',
    'Ato 10: depois de Kitava, mapas liberam o medidor Beyond — kills juntas abrem portal de demônios.',
  ],
  map:'Mapa: kills agrupadas enchem o medidor Beyond. Portal aberto = demônios e currency maculada (tainted).',
  lab:'Labirinto: Izaro espera no fim — o altar libera ascendência e encantamento.',
};
export function loadingTip(sel){
  if(!sel)return LOADING_TIPS.act[0];
  if(sel.kind==='map')return LOADING_TIPS.map;
  if(sel.kind==='delve')return 'Mina de Azurita: fique na luz do carrinho — a escuridão empilha dano. Tecla G joga flare; o baú do nó paga fósseis, resonadores e azurita.';
  if(sel.kind==='invitation')return 'Convite da Maven: os chefes testemunhados lutam juntos. Derrube todos e banque pra conquistar a Ceremonial Voidstone.';
  if(sel.kind==='temple')return 'Templo de Atzoatl: salas em sequência, arquiteto em cada uma e o Omnitector no fim. O tier que você moldou nas incursões manda na recompensa — e o templo é consumido ao entrar.';
  if(sel.kind==='heistrun')return 'Heist: pegue o alvo no fim do corredor e fuja pro portal. Kills, tempo e portas sobem o alarme; em 100% (ou ao pegar o alvo) o lockdown cronometra sua fuga.';
  if(sel.kind==='sanctum')return 'Forbidden Sanctum: escolha o caminho sala a sala, proteja o resolve (dano drena ele e ele não regenera) e só banque a recompensa acumulada nos checkpoints — ou mate Lycia e leve tudo.';
  if(sel.kind==='pinnacle')return 'Pinnacle: arena de boss único — leia os telegraphs, respeite as fases (66%/33%) e banque depois da kill pra conquistar a voidstone do degrau.';
  if(sel.kind==='lab')return LOADING_TIPS.lab;
  return LOADING_TIPS.act[Math.max(0,Math.min(9,(sel.act||1)-1))];
}
