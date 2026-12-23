/* Onda 8 — sistemas/visual restantes sem modo grande.
   Lógica pura (node --test): S8 pool de afixos tier/tag/peso ·
   S9 metamods/fossil/essence/eldritch · S10 tattoo/runegraft/omen ·
   S17 quests de ato · S22 música por ato · F5 valor de gema por nível ·
   F8 defesa/comportamento de minion · F10 atlas pontos/unmaking ·
   V6 estátua do orbe · V14 frame de grupo da árvore · V2 retrato de
   ascendência programático · V5 profundidade do cenário.
   Adaptação survivors declarada: faixas/valores são a escala do jogo,
   não a tabela literal do PoE (ilvl aqui vai ~1–60, não 1–86). */

const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const pickW=(list,rng)=>{let tot=0;for(const x of list)tot+=x._w||x.weight||1;
  let r=rng()*tot;for(const x of list){r-=x._w||x.weight||1;if(r<=0)return x;}
  return list[list.length-1];};

/* ---------- S8: pool prefixo/sufixo com tier, tag e peso ----------
   side: prefix = defesa/vida/dano bruto · suffix = atributo/resistência/
   velocidade (divisão próxima do PoE). tiers T5→T1: ilvl mínimo sobe,
   faixa sobe, peso cai (T1 é raro). slots: onde o afixo pode cair. */
const A=(key,side,tags,weight,lo,hi,slots)=>({key,side,tags,weight,lo,hi,
  slots:slots||null,
  /* magnitude calibrada na escala antiga (ilvl 40 rendia ~4× a faixa
     base): tier médio em ilvl alto ≈ loot de antes, T1 é o prêmio raro */
  tiers:[5,4,3,2,1].map((t,i)=>({tier:t,minIlvl:[1,8,18,30,42][i],
    lo:+(lo*[1,1.8,2.8,4,5.5][i]).toFixed(2),
    hi:+(hi*[1.5,2.6,4,5.8,8][i]).toFixed(2),
    weight:[1000,720,460,260,120][i]}))});
export const AFFIX_POOL=[
  A('life','prefix',['life','defense'],1000,10,45),
  A('dmg','prefix',['damage','attack','caster'],900,4,14),
  A('armor','prefix',['defense','armour'],800,2,7,['armor','helmet','gloves','boots','offhand','belt','weapon']),
  A('evasion','prefix',['defense','evasion'],800,8,40,['armor','helmet','gloves','boots','offhand','belt']),
  A('es','prefix',['defense','energy'],800,6,35,['armor','helmet','gloves','boots','offhand','belt','amulet','ring1','ring2']),
  A('minion','prefix',['minion','damage'],500,8,25,['weapon','offhand','helmet','amulet','ring1','ring2']),
  A('critMulti','suffix',['critical','damage'],500,8,25),
  A('crit','suffix',['critical'],700,3,9),
  A('cast','suffix',['caster','speed'],700,4,12),
  A('speed','suffix',['speed'],700,3,9),
  A('str','suffix',['attribute','strength'],800,5,20),
  A('dex','suffix',['attribute','dexterity'],800,5,20),
  A('int','suffix',['attribute','intelligence'],800,5,20),
  A('res','suffix',['resistance','elemental'],350,4,15),
  A('resFire','suffix',['resistance','fire','elemental'],800,6,18),
  A('resCold','suffix',['resistance','cold','elemental'],800,6,18),
  A('resLightning','suffix',['resistance','lightning','elemental'],800,6,18),
  A('resChaos','suffix',['resistance','chaos'],800,6,18),
  A('leech','suffix',['leech','life','attack'],600,1,4,['weapon','gloves','ring1','ring2','amulet']),
  A('leechMana','suffix',['leech','mana','attack'],400,1,3,['weapon','gloves','ring1','ring2','amulet']),
  A('block','suffix',['defense','block'],350,2,6,['offhand','weapon','amulet']),
  A('regen','suffix',['life','regen'],500,0.4,1.2),
];
export const AFFIX_POOL_MAP=Object.fromEntries(AFFIX_POOL.map(a=>[a.key,a]));
export function affixSide(key){return AFFIX_POOL_MAP[key]?.side||null;}
export function affixTags(key){return [...(AFFIX_POOL_MAP[key]?.tags||[])];}
/* Tier elegível mais alto pro ilvl (T1 só ilvl 42+). */
export function affixTiersFor(key,ilvl){
  const d=AFFIX_POOL_MAP[key];if(!d)return[];
  return d.tiers.filter(t=>(ilvl||1)>=t.minIlvl);}
export function rollAffixValue(key,ilvl,rng=Math.random,opts={}){
  const d=AFFIX_POOL_MAP[key];if(!d)return null;
  let tiers=affixTiersFor(key,ilvl);if(!tiers.length)tiers=[d.tiers[0]];
  if(opts.minTier)tiers=tiers.filter(t=>t.tier<=opts.minTier);
  if(!tiers.length)tiers=[d.tiers[d.tiers.length-1]];
  const t=pickW(tiers.map(x=>({...x,_w:x.weight*(opts.tierBias&&x.tier<=2?opts.tierBias:1)})),rng);
  const raw=t.lo+rng()*(t.hi-t.lo);
  const value=key==='regen'?Math.round(raw*10)/10:Math.max(1,Math.round(raw));
  return{key,value,tier:t.tier,side:d.side,tags:[...d.tags],lo:t.lo,hi:t.hi};}
/* Rola n afixos do pool: respeita slot, only, lados travados (metamod),
   viés/bloqueio de tag (fossil/harvest), existentes e teto 3+3 do raro.
   Retorna {affixes:{k:v}, meta:{k:{tier,side,tags}}}. */
export function rollAffixPool(n,ilvl,opts={}){
  const rng=opts.rng||Math.random;
  const existing=opts.existing||{};
  const counts={prefix:0,suffix:0};
  for(const k in existing){const s=affixSide(k);if(s)counts[s]++;}
  const affixes={},meta={};
  const more=opts.moreTags||[],less=opts.lessTags||[],block=opts.blockTags||[];
  for(let i=0;i<n;i++){
    let pool=AFFIX_POOL.filter(d=>
      !(d.key in existing)&&!(d.key in affixes)
      &&(!opts.only||opts.only.includes(d.key))
      &&(!d.slots||!opts.slot||d.slots.includes(opts.slot))
      &&!(opts.lockedSides||[]).includes(d.side)
      &&counts[d.side]<(opts.sideCap??3)
      &&!d.tags.some(t=>block.includes(t)));
    if(opts.onlySide)pool=pool.filter(d=>d.side===opts.onlySide);
    if(!pool.length)break;
    const weighted=pool.map(d=>{let w=d.weight;
      for(const t of d.tags){if(more.includes(t))w*=4;if(less.includes(t))w*=0.12;}
      return{...d,_w:w};});
    const d=pickW(weighted,rng);
    const r=rollAffixValue(d.key,ilvl,rng,opts);
    affixes[d.key]=r.value;meta[d.key]={tier:r.tier,side:r.side,tags:r.tags};
    counts[d.side]++;}
  return{affixes,meta};}
export function affixMetaText(key,meta){
  const m=meta||{};const side=m.side||affixSide(key);
  const tags=m.tags||affixTags(key);
  return (m.tier?'T'+m.tier+' · ':'')+(side==='prefix'?'prefixo':side==='suffix'?'sufixo':'')
    +(tags.length?' · '+tags.join('/'):'');}

/* ---------- S9: metamods · fossil · essence completa · eldritch ---------- */
export const METAMODS=[
  {id:'prefixes-locked',label:'Prefixos não podem ser alterados',side:'prefix',
   desc:'Chaos/Annul/Exalt/Divine preservam os prefixos (crafted, 2 Divine).',
   cost:{'Divine Orb':2}},
  {id:'suffixes-locked',label:'Sufixos não podem ser alterados',side:'suffix',
   desc:'Chaos/Annul/Exalt/Divine preservam os sufixos (crafted, 2 Divine).',
   cost:{'Divine Orb':2}},
  {id:'cannot-roll-attack',label:'Não pode rolar modificadores de ataque',
   blockTags:['attack'],desc:'Craft novo não rola afixo de ataque (crafted, 1 Divine).',
   cost:{'Divine Orb':1}},
  {id:'cannot-roll-caster',label:'Não pode rolar modificadores de conjurador',
   blockTags:['caster'],desc:'Craft novo não rola afixo de conjurador (crafted, 1 Divine).',
   cost:{'Divine Orb':1}},
  {id:'multimod',label:'Pode ter até 3 modificadores crafted',multimod:true,
   desc:'Libera até 3 crafted no item (crafted, 2 Divine).',cost:{'Divine Orb':2}},
];
export const METAMOD_MAP=Object.fromEntries(METAMODS.map(m=>[m.id,m]));
export function metamodOf(it){return it&&it.metamod?METAMOD_MAP[it.metamod]||null:null;}
export function lockedSidesOf(it){const m=metamodOf(it);
  return m&&m.side?[m.side]:[];}
export function blockedTagsOf(it){const m=metamodOf(it);
  return m&&m.blockTags?[...m.blockTags]:[];}
export function craftedCapOf(it){return metamodOf(it)?.multimod?3:1;}

/* Fossil: viés de tag de verdade (more/less/block), como no PoE. */
export const FOSSIL_BIAS={
  'Aberrant Fossil':{more:['chaos','minion'],less:['elemental'],label:'caos/minion, menos elemental'},
  'Aetheric Fossil':{more:['caster','critical'],less:['attack'],label:'conjurador/crítico, menos ataque'},
  'Bound Fossil':{more:['minion','life'],less:[],label:'minion/vida'},
  'Corroded Fossil':{more:['attack','damage'],less:['elemental'],label:'ataque, menos elemental'},
  'Deft Fossil':{more:['critical','speed','dexterity'],less:[],label:'crítico/velocidade/destreza'},
  'Dense Fossil':{more:['defense','armour','energy','evasion'],less:['life'],label:'defesa, menos vida'},
  'Faceted Fossil':{more:['attribute','intelligence'],less:[],label:'atributo/inteligência'},
  'Frigid Fossil':{more:['cold'],less:['fire'],label:'gelo, menos fogo'},
  'Fundamental Fossil':{more:['attribute'],less:[],label:'atributo'},
  'Jagged Fossil':{more:['attack','life'],less:['caster'],label:'ataque/vida, menos conjurador'},
  'Lucent Fossil':{more:['mana','energy','leech'],less:[],label:'mana/ES/leech'},
  'Metallic Fossil':{more:['lightning'],less:['physical'],label:'raio'},
  'Perfect Fossil':{more:[],less:[],tierBias:2.2,label:'tiers altos (quality de ilvl)'},
  'Pristine Fossil':{more:['life','regen'],less:['defense'],label:'vida/regen, menos defesa'},
  'Prismatic Fossil':{more:['resistance','elemental'],less:['chaos'],label:'resistência elemental'},
  'Scorched Fossil':{more:['fire'],less:['cold'],label:'fogo, menos gelo'},
  'Serrated Fossil':{more:['attack','critical'],less:[],label:'ataque/crítico'},
  'Shuddering Fossil':{more:['speed'],less:[],label:'velocidade'},
  'Bloodstained Fossil':{more:['life','leech'],less:[],label:'vida/leech (corrompido no PoE)'},
  'Fractured Fossil':{more:[],less:[],label:'cópia fraturada (aqui: reforge com tier alto)',tierBias:1.8},
  'Gilded Fossil':{more:[],less:[],label:'vendor paga mais (aqui: +quantidade de afixos)'},
  'Glyphic Fossil':{more:['caster','damage'],less:[],label:'conjurador/dano'},
  'Hollow Fossil':{more:['speed','evasion'],less:[],label:'velocidade/evasão (abismo no PoE)'},
  'Sanctified Fossil':{more:[],less:[],tierBias:1.6,label:'valores altos'},
  'Tangled Fossil':{more:['damage','critical'],less:[],label:'dano/crítico'},
};
export function fossilBias(name){
  return FOSSIL_BIAS[name]||{more:[],less:[],label:'reforge raro com viés leve'};}
export const RESONATOR_SIZE={'Primitive Chaotic Resonator':1,'Primitive Alchemical Resonator':1,
  'Potent Chaotic Resonator':2,'Potent Alchemical Resonator':2,
  'Powerful Chaotic Resonator':3,'Powerful Alchemical Resonator':3,
  'Prime Chaotic Resonator':4,'Prime Alchemical Resonator':4};

/* Essence completa: tier da essência manda no valor garantido
   (Whispering fraco → Deafening T1), tema manda no afixo. */
export const ESSENCE_TIER_RANK={Whispering:0,Muttering:1,Weeping:2,Wailing:3,
  Screaming:4,Shrieking:5,Deafening:6};
export const ESSENCE_THEME={Greed:'life',Contempt:'dmg',Hatred:'crit',Woe:'cast',
  Fear:'minion',Anger:'resFire',Torment:'critMulti',Sorrow:'int',Rage:'str',
  Suffering:'res',Doubt:'armor',Loathing:'speed',Zeal:'cast',Anguish:'dex',
  Spite:'leech',Scorn:'crit',Envy:'resChaos',Misery:'dmg',Dread:'armor',
  Contempt2:'dmg',Horror:'critMulti',Hysteria:'speed',Insanity:'cast',Delirium:'dmg'};
export function essenceSpec(name){
  const m=/^(Whispering|Muttering|Weeping|Wailing|Screaming|Shrieking|Deafening) Essence of (\w+)$/.exec(name||'');
  if(m)return{tier:m[1],rank:ESSENCE_TIER_RANK[m[1]],theme:m[2],
    affix:ESSENCE_THEME[m[2]]||'life',
    minTier:clamp(5-Math.floor(ESSENCE_TIER_RANK[m[1]]*0.85),1,5),
    next:ESSENCE_TIER_RANK[m[1]]<6
      ?Object.keys(ESSENCE_TIER_RANK)[ESSENCE_TIER_RANK[m[1]]+1]+' Essence of '+m[2]:null};
  const sp=/Essence of (Horror|Hysteria|Insanity|Delirium)$/.exec(name||'');
  if(sp)return{tier:'Especial',rank:7,theme:sp[1],affix:ESSENCE_THEME[sp[1]]||'dmg',
    minTier:1,next:null};
  return null;}

/* Eldritch: implícito dominante (Exarch=prefixo, Eater=sufixo) por slot. */
export const ELDRITCH_TIERS={Lesser:5,Greater:4,Grand:3,Exceptional:2};
export const ELDRITCH_POOL={
  exarch:{label:'Searing Exarch',side:'prefix',affixes:['dmg','crit','cast','speed','life']},
  eater:{label:'Eater of Worlds',side:'suffix',affixes:['res','resChaos','critMulti','regen','block']},
};
export function eldritchSpec(name){
  const m=/^(Lesser|Greater|Grand|Exceptional) Eldritch (Ember|Ichor)$/.exec(name||'');
  if(!m)return null;
  const kind=m[2]==='Ember'?'exarch':'eater';
  return{kind,tier:m[1],minTier:ELDRITCH_TIERS[m[1]],...ELDRITCH_POOL[kind]};}
export function rollEldritchImplicit(name,ilvl,rng=Math.random){
  const sp=eldritchSpec(name);if(!sp)return null;
  const affix=sp.affixes[Math.floor(rng()*sp.affixes.length)];
  const r=rollAffixValue(affix,Math.max(ilvl||1,30),rng,{minTier:sp.minTier});
  return{kind:sp.kind,label:sp.label,side:sp.side,affix,value:r.value,tier:r.tier};}

/* ---------- S10: tattoo · runegraft · omen com efeito ---------- */
const TATTOO_RULES=[
  [/Body|Warmonger|Warrior|Deathwarden/,{life:18},'+18 de vida'],
  [/Mind|Shaman|Storyteller/,{int:8,cast:3},'+8 Int, +3% conjuração'],
  [/Soul|Scout|Ranger/,{dex:8,speed:2},'+8 Des, +2% velocidade'],
  [/Moonwarden|Arohongui/,{resCold:6,es:14},'+6% res. gelo, +14 ES'],
  [/Hinekora/,{resChaos:6,regen:0.3},'+6% res. caos, +0,3% regen/s'],
  [/Kitava|Fire/,{resFire:6,dmg:3},'+6% res. fogo, +3% dano'],
  [/Lightning|Storm/,{resLightning:6,crit:3},'+6% res. raio, +3% crítico'],
  [/Minion|Ancestor/,{minion:8},'+8% dano de minion'],
];
export function tattooSpec(name){
  if(!/Tattoo/i.test(name||''))return null;
  for(const[re,fx,label]of TATTOO_RULES)if(re.test(name))return{fx:{...fx},label};
  return{fx:{str:4,dex:4,int:4},label:'+4 em todos os atributos'};}
export const TATTOO_CAP=8; // tatuagens permanentes por personagem
const RUNEGRAFT_RULES=[
  [/Fury/,{dmg:6},'+6% dano'],[/Gemcraft/,{cast:5},'+5% conjuração'],
  [/Connection|Loyalty/,{minion:10},'+10% dano de minion'],
  [/Bellows|Quaffing/,{regen:0.4},'+0,4% regen/s'],
  [/Blasphemy/,{resChaos:8},'+8% res. caos'],
  [/Consecration|Restitching/,{life:24},'+24 de vida'],
  [/Refraction/,{crit:5,critMulti:8},'+5% crítico, +8% multi'],
  [/Resurgence/,{speed:4},'+4% velocidade'],
];
export function runegraftSpec(name){
  if(!/Runegraft/i.test(name||''))return null;
  for(const[re,fx,label]of RUNEGRAFT_RULES)if(re.test(name))return{fx:{...fx},label};
  return{fx:{dmg:3,life:12},label:'+3% dano, +12 de vida'};}
export const RUNEGRAFT_CAP=4;
export const OMENS={
  'Omen of Adrenaline':{id:'adrenaline',label:'Próxima run: +15% velocidade e dano por 60s',fx:{speed:15,dmg:15},duration:60},
  'Omen of Amelioration':{id:'amelioration',label:'Próxima morte não perde XP de personagem',fx:{noXpLoss:1}},
  'Omen of Brilliance':{id:'brilliance',label:'Próxima run: +30% XP',fx:{xp:30}},
  'Omen of Connections':{id:'connections',label:'Próxima run: drops com link melhor',fx:{links:1}},
  "Omen of Death's Door":{id:'deaths-door',label:'Próxima run: sobrevive a 1 golpe fatal (1 HP)',fx:{cheatDeath:1}},
  'Omen of Death-dancing':{id:'death-dancing',label:'Próxima run: +20% crítico',fx:{crit:20}},
  'Omen of Fortune':{id:'fortune',label:'Próxima run: +40% quantidade/raridade',fx:{quantity:40,rarity:40}},
  'Omen of Refreshment':{id:'refreshment',label:'Próxima run: frascos recarregam 50% mais rápido',fx:{flaskCharges:50}},
  'Omen of Return':{id:'return',label:'Próxima run: portal banca 90% do XP',fx:{portalBank:90}},
  'Omen of the Jeweller':{id:'jeweller',label:'Próxima run: joias dropam mais',fx:{jewels:1}},
  'Omen of the Soul Devourer':{id:'soul-devourer',label:'Próxima run: +10% dano e leech',fx:{dmg:10,leech:2}},
  'Omen of Trichromatism':{id:'trichromatism',label:'Próxima run: drops com soquetes de cores variadas',fx:{colors:1}},
};
export function omenSpec(name){return OMENS[name]||null;}

/* ---------- S17: quests de ato (NPC, recompensa, waypoint) ---------- */
export const ACT_QUESTS=[
  {act:1,npc:'Nessa',name:'Olho da Maré',waypoint:'Costa do Crepúsculo',reward:{points:1},label:'+1 ponto de passiva'},
  {act:2,npc:'Yeena',name:'Raízes da Floresta',waypoint:'Floresta',reward:{gem:'Added Fire Damage Support'},label:'gema Added Fire Damage Support'},
  {act:3,npc:'Clarissa',name:'Coração de Sarn',waypoint:'Cidade de Sarn',reward:{points:1},label:'+1 ponto de passiva'},
  {act:4,npc:'Oyun',name:'O Despertar',waypoint:'Mina',reward:{currency:{'Chaos Orb':2}},label:'Chaos Orb ×2'},
  {act:5,npc:'Lani',name:'A Queda de Oriath',waypoint:'Oriath',reward:{points:1},label:'+1 ponto de passiva'},
  {act:6,npc:'Tarkleigh',name:'Costa Amaldiçoada',waypoint:'Costa revisitada',reward:{gem:'Greater Multiple Projectiles Support'},label:'gema Greater Multiple Projectiles Support'},
  {act:7,npc:'Yeena',name:'Templo de Vaal',waypoint:'Floresta revisitada',reward:{points:1},label:'+1 ponto de passiva'},
  {act:8,npc:'Clarissa',name:'Sol e Lua',waypoint:'Sarn revisitada',reward:{currency:{'Exalted Orb':1}},label:'Exalted Orb ×1'},
  {act:9,npc:'Lani',name:'Coração Podre',waypoint:'Oriath revisitada',reward:{points:1},label:'+1 ponto de passiva'},
  {act:10,npc:'Sin',name:'O Templo de Kitava',waypoint:'Templo',reward:{points:2},label:'+2 pontos de passiva'},
];
export function questForAct(act){return ACT_QUESTS.find(q=>q.act===act)||null;}
/* Quest libera quando o boss do ato caiu (actUnlocked passou do ato). */
export function questState(ch,act){
  const q=questForAct(act);if(!q)return'unknown';
  if((ch?.questsDone||[]).includes(act))return'done';
  return (ch?.actUnlocked||1)>act||ch?.mapsUnlocked?'claimable':'locked';}

/* ---------- S22: som/música leve por ato ---------- */
export const ACT_MUSIC=[
  {root:55,scale:[0,3,7,10],wave:'sine',tempo:52,ambience:'ondas da costa',label:'costa — drone grave e ondas'},
  {root:65.4,scale:[0,2,5,9],wave:'triangle',tempo:60,ambience:'floresta e insetos',label:'floresta — madeira e folhas'},
  {root:73.4,scale:[0,3,6,10],wave:'triangle',tempo:66,ambience:'cidade e esgoto',label:'Sarn — pedra e goteira'},
  {root:49,scale:[0,1,6,8],wave:'sawtooth',tempo:58,ambience:'mina e correntes',label:'mina — metal grave'},
  {root:82.4,scale:[0,4,7,11],wave:'sine',tempo:64,ambience:'sino de Oriath',label:'Oriath — sino distante'},
  {root:58.3,scale:[0,3,7,12],wave:'sine',tempo:56,ambience:'costa amaldiçoada',label:'costa revisitada — maré escura'},
  {root:69.3,scale:[0,2,7,9],wave:'triangle',tempo:62,ambience:'templo Vaal',label:'floresta revisitada — tambor baixo'},
  {root:87.3,scale:[0,4,8,11],wave:'triangle',tempo:70,ambience:'sol e lua',label:'Sarn revisitada — brilho tenso'},
  {root:61.7,scale:[0,1,5,8],wave:'sawtooth',tempo:60,ambience:'coração podre',label:'Oriath revisitada — pulso orgânico'},
  {root:46.2,scale:[0,3,6,9],wave:'sawtooth',tempo:54,ambience:'templo de Kitava',label:'templo — coro grave'},
];
export function musicSpecFor(sel){
  if(!sel||sel.kind==='act')return{...ACT_MUSIC[clamp((sel?.act||1)-1,0,9)],kind:'act'};
  if(sel.kind==='delve')return{root:41.2,scale:[0,3,6,10],wave:'sine',tempo:52,
    ambience:'carrinho no trilho, gotas na pedra',label:'mina de azurita — escuro e trilho',kind:'delve'};
  if(sel.kind==='invitation')return{root:49,scale:[0,1,6,10],wave:'sawtooth',tempo:78,
    ambience:'olhos da Maven',label:'convite da Maven — julgamento',kind:'invitation'};
  if(sel.kind==='lab')return{root:52,scale:[0,3,7,10],wave:'triangle',tempo:72,
    ambience:'armadilhas do labirinto',label:'labirinto — engrenagem e eco',kind:'lab'};
  const t=clamp(sel.tier||1,1,16);
  return{root:55*Math.pow(2,((t-1)%5)/12),scale:[0,3,7,10],wave:t>10?'sawtooth':'triangle',
    tempo:62+Math.min(18,t),ambience:'mapa do Atlas',label:'mapa T'+t+' — tensão do Atlas',kind:'map'};}

/* ---------- F5: valor de gema por nível ---------- */
/* Curva por nível (1–20+): crescimento forte no começo, achata no topo,
   como tabela de gema do PoE. Nível 1 = 1. */
export function gemLevelCurve(level){
  const lv=clamp(Math.round(level||1),1,30);
  let mul=1;for(let i=2;i<=lv;i++)mul*=1+(i<=10?0.16:i<=20?0.11:0.07);
  return Math.round(mul*1000)/1000;}
export function gemDamageFactor(level){
  return Math.round((1+(gemLevelCurve(level)-1)*0.5)*1000)/1000;}
export function gemValueAtLevel(base,level){
  return Math.round((base||0)*gemLevelCurve(level)*10)/10;}
const AURA_NUMERIC=['dmg','dot','critInc','speed','cast','res','resFire','resCold',
  'resLightning','resChaos','regen','armorInc','evasionFlat','esFlat','mana',
  'manaRegen','lessTaken','pride'];
/* Aura no nível da gema: valores do catálogo = nível ~16 (alto);
   nível 1 rende ~45%, nível 20 rende ~118%. Reserva não muda. */
export function auraAtLevel(aura,level){
  if(!aura)return null;
  const f=Math.pow(gemLevelCurve(level)/gemLevelCurve(16),0.4);
  const out={...aura,level:clamp(Math.round(level||1),1,30),levelFactor:Math.round(f*100)/100};
  for(const k of AURA_NUMERIC)if(typeof aura[k]==='number')
    out[k]=Math.round(aura[k]*f*10)/10;
  return out;}

/* ---------- F8: minion com defesa/ES/comportamento por tipo ---------- */
export const MINION_DEFENSE={
  zombie:{armor:900,evasion:200,esPct:0,res:{fire:20,cold:20,lightning:20,chaos:40},behavior:'aggressive',label:'zumbi tanque agressivo'},
  skeleton:{armor:300,evasion:900,esPct:0,res:{fire:10,cold:30,lightning:10,chaos:40},behavior:'aggressive',label:'esqueleto rápido'},
  spectre:{armor:250,evasion:600,esPct:35,res:{fire:30,cold:30,lightning:30,chaos:50},behavior:'ranged',label:'espectro à distância com ES'},
  golem:{armor:2200,evasion:100,esPct:10,res:{fire:40,cold:40,lightning:40,chaos:40},behavior:'guard',label:'golem guardião'},
  spirit:{armor:0,evasion:1200,esPct:0,res:{fire:75,cold:0,lightning:0,chaos:0},behavior:'aggressive',label:'espírito de fogo evasivo'},
  reaper:{armor:1200,evasion:500,esPct:15,res:{fire:20,cold:20,lightning:20,chaos:60},behavior:'aggressive',label:'reaper caçador'},
  guardian:{armor:1800,evasion:300,esPct:20,res:{fire:35,cold:35,lightning:35,chaos:35},behavior:'guard',label:'guardião animado'},
  skitterbot:{armor:200,evasion:1500,esPct:25,res:{fire:0,cold:40,lightning:60,chaos:0},behavior:'kite',label:'skitterbot que orbita'},
  sentinel:{armor:700,evasion:500,esPct:20,res:{fire:25,cold:25,lightning:25,chaos:25},behavior:'ranged',label:'sentinela à distância'},
  crawler:{armor:600,evasion:1100,esPct:0,res:{fire:0,cold:20,lightning:0,chaos:60},behavior:'kite',label:'crawler de agonia'},
  clone:{armor:350,evasion:1300,esPct:0,res:{fire:15,cold:15,lightning:15,chaos:15},behavior:'ranged',label:'clone arqueiro'},
  weapon:{armor:500,evasion:1000,esPct:10,res:{fire:20,cold:20,lightning:20,chaos:20},behavior:'aggressive',label:'arma animada'},
  ancestral:{armor:400,evasion:800,esPct:30,res:{fire:30,cold:30,lightning:30,chaos:30},behavior:'aggressive',label:'espírito ancestral'},
  totem:{armor:1000,evasion:0,esPct:0,res:{fire:30,cold:30,lightning:30,chaos:30},behavior:'stationary',label:'totem plantado'},
  trap:{armor:200,evasion:0,esPct:0,res:{fire:20,cold:20,lightning:20,chaos:20},behavior:'stationary',label:'armadilha'},
  minion:{armor:600,evasion:600,esPct:10,res:{fire:20,cold:20,lightning:20,chaos:20},behavior:'aggressive',label:'minion'},
};
export function minionDefense(kind,gemLevel=1,mods={}){
  const d=MINION_DEFENSE[kind]||MINION_DEFENSE.minion;
  const lv=1+clamp(gemLevel-1,0,29)*0.09;
  const res={};for(const k in d.res)
    res[k]=clamp(Math.round(d.res[k]+(mods.minionRes||0)),-60,75);
  return{kind,behavior:d.behavior,label:d.label,
    armor:Math.round(d.armor*lv*(mods.minionArmorMul||1)),
    evasion:Math.round(d.evasion*lv),
    esPct:d.esPct,res,
    wantDist:d.behavior==='ranged'?230:d.behavior==='kite'?170
      :d.behavior==='guard'?90:d.behavior==='stationary'?0:34,
    aggro:d.behavior==='guard'?420:d.behavior==='ranged'?560:520};}
/* Dano no minion: evasão (só ataque), armadura (físico), resistência
   (elemental/caos), ES absorve antes da vida (caos ignora ES). */
export function applyMinionDamage(ent,raw,element='physical',opts={}){
  if(!ent||ent.invuln)return{taken:0,evaded:false};
  const def=ent.defense||minionDefense(ent.kind,opts.gemLevel||1);
  const rng=opts.rng||Math.random;
  if(opts.type!=='spell'&&opts.type!=='secondary'&&def.evasion>0){
    const acc=opts.accuracy||400;
    const ev=clamp(1-acc/(acc+Math.pow(def.evasion/4,0.8)),0,0.75);
    if(rng()<ev)return{taken:0,evaded:true};}
  let dmg=Math.max(0,raw||0);
  if(element==='physical'||!element)
    dmg*=1-clamp(def.armor/(def.armor+5*Math.max(1,dmg)),0,0.9);
  else dmg*=1-clamp((def.res[element]||0),-60,75)/100;
  dmg=Math.max(1,dmg);
  let absorbed=0;
  if(element!=='chaos'&&ent.es>0){absorbed=Math.min(ent.es,dmg);ent.es-=absorbed;dmg-=absorbed;}
  ent.hp-=dmg;ent.flash=0.12;ent.lastHurtAt=opts.now??ent.lastHurtAt;
  if(ent.hp<=0)ent.dead=true;
  return{taken:Math.round(dmg),absorbed:Math.round(absorbed),evaded:false};}

/* ---------- F10: atlas — layout, pontos, unmaking (sem gráfico pesado) ---------- */
/* Posições 0–100 pra desenhar a árvore do atlas em SVG leve. */
export const ATLAS_LAYOUT={q1:[18,78],q2:[18,58],x1:[18,34],r1:[34,82],r2:[34,60],
  c1:[50,84],c2:[50,62],g1:[66,82],g2:[66,60],m1:[82,78],m2:[82,56],
  b1:[42,38],b2:[42,16],e1:[62,38],s1:[26,40],s2:[26,18]};
export function atlasLayout(nodes){
  return (nodes||[]).map(n=>({id:n.id,x:(ATLAS_LAYOUT[n.id]||[50,50])[0],
    y:(ATLAS_LAYOUT[n.id]||[50,50])[1],req:n.req||null}));}
/* Nó pode ser refundido com Orb of Unmaking se nenhum alocado depende dele. */
export function atlasRefundable(allocated,nodes,id){
  if(!(allocated||[]).includes(id))return false;
  return !(nodes||[]).some(n=>n.req===id&&allocated.includes(n.id));}
export function atlasPointsEarned(completedTiers){
  return new Set((completedTiers||[]).filter(t=>t>=1&&t<=16)).size;}

/* ---------- V6/V14/V2/V5: specs visuais programáticas ---------- */
export function statueOrbSpec(kind){
  return kind==='life'
    ?{kind,figure:'mulher',side:'left',stone:'#8a7a68',accent:'#c22e1e',
      label:'estátua da vida segurando o orbe vermelho'}
    :{kind:'mana',figure:'homem',side:'right',stone:'#6a7484',accent:'#3a6ad6',
      label:'estátua da mana segurando o orbe azul'};}
export function treeFrameSpec(kind,state){
  const alloc=state==='allocated',can=state==='available';
  return{kind,state,
    ring:alloc?'#e8c877':can?'#c9a44e':'#5d4c2e',
    inner:alloc?'#ffe9bb':'#3d3018',
    rivets:kind==='mastery'?12:kind==='keystone'?12:kind==='notable'?4:kind==='jewel'?4:0,
    spokes:kind==='mastery'?8:0,
    groupDisc:true,orbitRings:[0.55,0.82,1],
    label:'frame '+(kind||'small')+' '+(state||'locked')};}
const ASC_VISUAL={
  Juggernaut:['#c96a2e','⛓'],Berserker:['#d63a3a','🪓'],Chieftain:['#ff7a2a','🔥'],
  Deadeye:['#5ae08a','🏹'],Warden:['#7fe0c8','🌿'],Pathfinder:['#9fe870','🧪'],
  Necromancer:['#9fe870','☠'],Elementalist:['#ff9a5c','✦'],Occultist:['#c9a0ff','☾'],
  Slayer:['#e8c877','⚔'],Gladiator:['#d8b13c','🛡'],Champion:['#ffd94d','♞'],
  Inquisitor:['#ffe9b0','✚'],Hierophant:['#a8d8ff','🗿'],Guardian:['#7fb2ff','🛡'],
  Assassin:['#9fe870','🗡'],Saboteur:['#ffb03c','💣'],Trickster:['#7fe0c8','🌀'],
  Ascendant:['#f3d27a','🌟'],Luminary:['#fff2c9','☀'],Reliquarian:['#c9a44e','🏺'],
};
export function ascPortraitSpec(asc,cls){
  const v=ASC_VISUAL[asc];
  return{asc:asc||null,cls:cls||null,
    src:asc?'/sprites/asc-'+String(asc).toLowerCase()+'.webp':null,
    color:v?v[0]:'#c9a44e',sigil:v?v[1]:'✦',
    filter:v?'saturate(1.15) contrast(1.06)':'none',
    label:asc?'retrato de '+asc:'retrato de '+(cls||'classe')};}
export function sceneDepthSpec(sel,quality='alta'){
  const act=sel?.kind==='act'?sel.act:sel?.kind==='lab'?3:sel?.kind==='delve'?4:((sel?.tier||1)-1)%10+1;
  const q=quality==='baixa'?0.4:quality==='media'?0.7:1;
  return{act,parallax:0.35,edgeTiles:Math.round(14*q),shadowAlpha:0.32,
    silhouetteAlpha:0.16,propShadow:true,
    label:'bordas/estruturas com sombra e parallax leve (ato '+act+')'};}
