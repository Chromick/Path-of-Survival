/* Onda 1 de mecânicas (doc refs-ui/MECANICAS-E-MELHORIAS.md):
   Shrine 21A, Strongbox 20A, Essence 1A, Torment 23A, Ritual 7A.
   Lógica pura (catálogos, rolagens, preços) separada do monólito run.js
   pra testar com node --test sem canvas/DOM. run.js só instancia,
   desenha, aplica efeitos e entrega recompensa no inventário. */

/* ---------- Elegibilidade / agenda ---------- */
// sel: {kind:'act',act} | {kind:'map',tier} | {kind:'lab',lab}
export function eventEligible(kind,sel){
  if(!sel)return false;
  if(sel.kind==='map')return true; // mapa = pós-campanha: tudo liberado
  if(sel.kind==='lab')return kind==='shrine'||kind==='strongbox';
  const act=sel.act||1;
  if(kind==='shrine'||kind==='strongbox')return act>=1; // 20A: desde o Ato 1
  if(kind==='essence'||kind==='torment')return act>=2;  // 1A: atos 2+
  if(kind==='ritual')return act>=3;                     // 7A: atos 3+
  if(kind==='ultimatum')return act>=4;                  // 16A: atos 4+
  if(kind==='legion')return act>=6;                     // 5A: atos 6+
  if(kind==='blight')return act>=4;                     // 3A: atos 4+ e mapas
  return false;
}
export const EVENT_KINDS=['strongbox','shrine','torment','essence','ritual','legion','ultimatum','blight'];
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
   cost:60,range:255,cd:1.1,dmg:30,splash:88,
   desc:'Jatos de fogo em área — queima a fila inteira'},
  {id:'ice',name:'Torre Glacial',icon:'❄',color:'#7fd8ff',element:'cold',
   cost:55,range:265,cd:0.85,dmg:15,splash:64,
   desc:'Gelo que desacelera e congela a fila'},
  {id:'lightning',name:'Torre Tempestuosa',icon:'⚡',color:'#a8d8ff',element:'lightning',
   cost:70,range:305,cd:1.35,dmg:34,chain:3,
   desc:'Raio que encadeia entre os monstros da veia'},
  {id:'minion',name:'Torre de Minions',icon:'🧟',color:'#9fe870',element:'physical',
   cost:65,range:0,cd:2.6,dmg:19,minions:2,
   desc:'Invoca minions fúngicos que seguram a veia no corpo a corpo'},
  {id:'buff',name:'Torre de Empoderamento',icon:'✨',color:'#ffd94d',element:null,
   cost:50,range:275,cd:0,dmg:0,
   desc:'Aura: torres no alcance +35% dano e +20% cadência; você +15% dano dentro dela'},
  {id:'debuff',name:'Torre Enfraquecedora',icon:'☠',color:'#c9a0ff',element:'chaos',
   cost:50,range:250,cd:0,dmg:0,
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
   Economia: começa com ~2 torres, cada onda paga ~1 torre/melhorias. */
export function blightResourceFor(e){
  if(!e)return 0;
  if(e.elite)return 30;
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
      count:(blighted?13:11)+w*(blighted?3:4),   // 3A: 15/19/23 · 3B: 16..31
      interval:Math.max(0.34,0.52-w*0.03),       // fila aperta nas últimas
      tankPct:0.10+w*0.025,                      // mais tanques com o tempo
      fastPct:0.22+w*0.02,
      elite:w===nWaves,                          // devorador fecha a defesa
      bonus:35+w*10,                             // recurso ao limpar a onda
    });
  }
  return{veins:angles,waves,startResource:blighted?215:155,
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
