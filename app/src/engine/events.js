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
  return false;
}
export const EVENT_KINDS=['strongbox','shrine','torment','essence','ritual'];
/* Primeiro aparecimento escalonado (o jogador conhece um por vez; ritual
   aos 100s pra caber os 40s dele antes do chefe ~140s, que ainda espera
   se o ritual estiver ativo) e intervalo entre repetições. */
export const EVENT_SCHEDULE={
  strongbox:{first:18, min:105,max:155},
  shrine:   {first:38, min:95, max:145},
  torment:  {first:58, min:115,max:175},
  essence:  {first:78, min:125,max:185},
  ritual:   {first:100,min:175,max:255},
};
export const EVENT_META={
  strongbox:{icon:'🧰',label:'Baú Forte',color:'#f3d27a'},
  shrine:   {icon:'⛩',label:'Santuário',color:'#a8e6ff'},
  torment:  {icon:'👻',label:'Espírito Atormentado',color:'#ffd94d'},
  essence:  {icon:'💎',label:'Cristal de Essência',color:'#7fe0c8'},
  ritual:   {icon:'🕯',label:'Altar do Ritual',color:'#ff5a3c'},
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
