/* Onda 2B — S6 bases reais + S7 uniques nomeados + V1 ícone por base/unique.
   Catálogo puro (sem importar engine) pra testar com node --test.
   S6: dezenas de bases por slot, cada uma com atributo (pesa requisito e
   cor de soquete, como no PoE), ilvl mínimo (base forte só cai depois),
   implícito próprio (rola na faixa, Blessed Orb rerrola) e tipo de defesa.
   S7: unique nomeado com afixos fixos em faixa + efeito próprio (fx
   numérico que entra nos bônus + flag especial executada na run quando
   houver) + texto de sabor. Coleção da aba Únicos lê este catálogo.
   V1: a biblioteca de ícones do Bruno (12.114) NÃO está neste repo —
   app/public/sprites só tem 12 ícones genéricos de item. Então cada base/
   unique mapeia pro ícone existente mais próximo (por tipo de arma/peça)
   e carrega um matiz (tint) próprio pra diferenciar na tela. Quando a
   biblioteca entrar no repo, é trocar `icon` pelo arquivo real da base. */

/* attr: str|dex|int|str-dex|str-int|dex-int|all — peso do requisito.
   imp: [afixo, min, max] implícito da base (null = sem implícito).
   icon: arquivo existente em sprites/item-<icon>.webp.
   tint: matiz aplicado sobre o ícone (diferencia bases do mesmo tipo).
   def: tipo de defesa da peça (armor|evasion|es|mixed|shield|buckler|focus|quiver).
   crit: chance de crítico base da arma (%). */
const B=(name,attr,minIlvl,imp,icon,tint,extra)=>({name,attr,minIlvl,
  implicit:imp?{affix:imp[0],lo:imp[1],hi:imp[2]}:null,icon,tint:tint||null,...(extra||{})});

export const BASE_DEFS={
  weapon:[
    B('Varinha do Vazio','int',1,['cast',4,8],'wand','#b78bff',{crit:7,kind:'wand'}),
    B('Varinha de Ossos','int',8,['minion',6,12],'wand','#e8dfc9',{crit:7,kind:'wand'}),
    B('Cetro de Bronze','str-int',6,['dmg',5,10],'wand','#d8a05a',{crit:6,kind:'sceptre'}),
    B('Cetro do Templário','str-int',22,['res',3,6],'wand','#ffd94d',{crit:6.5,kind:'sceptre'}),
    B('Cajado Ossudo','int',4,['block',2,4],'wand','#c9b896',{crit:7,kind:'staff'}),
    B('Cajado do Eclipse','int',30,['crit',4,8],'wand','#8a7aff',{crit:7.5,kind:'staff'}),
    B('Adaga de Vidro','dex-int',1,['crit',5,10],'weapon','#a8e6ff',{crit:7.5,kind:'dagger'}),
    B('Adaga Ritual','dex-int',18,['critMulti',8,16],'weapon','#ff5a3c',{crit:7.5,kind:'dagger'}),
    B('Lâmina Espectral','dex',6,['speed',3,6],'weapon','#7fe0c8',{crit:6.5,kind:'sword'}),
    B('Espada do Duelista','dex',20,['crit',3,6],'weapon','#d8dee8',{crit:6.5,kind:'sword'}),
    B('Machado de Guerra','str',4,['dmg',6,12],'weapon','#ffb03c',{crit:5,kind:'axe'}),
    B('Maça de Guerra','str',1,['armor',3,7],'weapon','#a89a7a',{crit:5,kind:'mace'}),
    B('Martelo do Julgamento','str',28,['dmg',8,14],'weapon','#f3d27a',{crit:5.5,kind:'mace'}),
    B('Arco de Cinzas','dex',1,['crit',3,7],'bow','#c98a5a',{crit:5,kind:'bow'}),
    B('Arco Longo do Caçador','dex',16,['dmg',6,11],'bow','#7fe08a',{crit:5.5,kind:'bow'}),
    B('Arco do Eclipse','dex-int',34,['critMulti',10,18],'bow','#5a4a8a',{crit:6,kind:'bow'}),
    B('Garra do Predador','dex-int',10,['leech',1,2],'weapon','#9fe870',{crit:7,kind:'claw'}),
    B('Lança de Maraketh','dex-str',14,['crit',4,8],'weapon','#e8c987',{crit:6.5,kind:'spear'}),
  ],
  offhand:[
    B('Escudo de Tábuas','str',1,['life',8,16],'offhand','#a87a4a',{def:'shield'}),
    B('Escudo Torre de Ferro','str',18,['armor',4,9],'offhand','#8fb7ff',{def:'shield'}),
    B('Escudo do Baluarte','str',36,['block',3,6],'offhand','#f3d27a',{def:'shield'}),
    B('Broquel de Ferro','dex',1,['speed',2,5],'offhand','#b8c4d4',{def:'buckler'}),
    B('Broquel do Duelista','dex',20,['crit',3,6],'offhand','#7fe0a8',{def:'buckler'}),
    B('Foco de Ametista','int',1,['cast',3,7],'offhand','#b78bff',{def:'focus'}),
    B('Foco do Oráculo','int',24,['crit',4,7],'offhand','#a8e6ff',{def:'focus'}),
    B('Aljava de Couro','dex',8,['dmg',4,9],'quiver','#c98a5a',{def:'quiver'}),
    B('Aljava do Caçador','dex',26,['critMulti',8,14],'quiver','#5a8a4a',{def:'quiver'}),
  ],
  helmet:[
    B('Capuz do Exílio','dex',1,['life',6,12],'helmet','#8a9a7a',{def:'evasion'}),
    B('Elmo de Cinzas','str',4,['armor',3,7],'helmet','#9a8a7a',{def:'armor'}),
    B('Tiara de Ossos','int',4,['int',5,10],'helmet','#e8dfc9',{def:'es'}),
    B('Elmo do Legionário','str',20,['res',2,5],'helmet','#d8b13c',{def:'armor'}),
    B('Capuz do Assassino','dex-int',18,['crit',3,6],'helmet','#4a4a5a',{def:'mixed'}),
    B('Coroa do Ocultista','int',32,['cast',4,8],'helmet','#8a5aff',{def:'es'}),
  ],
  armor:[
    B('Manto Rasgado','int',1,['es',6,14],'armor','#7a6a9a',{def:'es'}),
    B('Armadura de Couro Negro','dex',4,['evasion',8,18],'armor','#5a4a3a',{def:'evasion'}),
    B('Cota de Ossos','str',6,['life',10,20],'armor','#c9b896',{def:'armor'}),
    B('Veste do Ocultista','int',14,['cast',3,6],'armor','#5a3a8a',{def:'es'}),
    B('Armadura de Placas','str',22,['armor',5,10],'armor','#a8b8c8',{def:'armor'}),
    B('Manto do Andarilho','dex-int',28,['speed',3,6],'armor','#3a6a5a',{def:'mixed'}),
    B('Couraça do Astrônomo','str-int',38,['res',3,6],'armor','#3a4a8a',{def:'mixed'}),
  ],
  gloves:[
    B('Luvas de Couro Negro','dex',1,['speed',2,5],'gloves','#5a4a3a',{def:'evasion'}),
    B('Manoplas de Ferro','str',4,['armor',2,6],'gloves','#a8b8c8',{def:'armor'}),
    B('Luvas do Conjurador','int',10,['cast',3,7],'gloves','#8a7aff',{def:'es'}),
    B('Manoplas do Legionário','str-dex',22,['dmg',4,8],'gloves','#d8b13c',{def:'mixed'}),
    B('Luvas do Carrasco','dex-int',30,['critMulti',6,12],'gloves','#8a2a2a',{def:'mixed'}),
  ],
  boots:[
    B('Botas do Andarilho','dex',1,['speed',3,7],'boots','#8a6a4a',{def:'evasion'}),
    B('Grevas de Ferro','str',4,['armor',2,6],'boots','#a8b8c8',{def:'armor'}),
    B('Botas do Ocultista','int',10,['es',5,12],'boots','#5a3a8a',{def:'es'}),
    B('Botas do Mensageiro','dex',20,['speed',5,9],'boots','#7fe0a8',{def:'evasion'}),
    B('Grevas do Baluarte','str-int',32,['res',2,5],'boots','#f3d27a',{def:'mixed'}),
  ],
  amulet:[
    B('Amuleto de Ametista','int',1,['int',6,12],'amulet','#b78bff'),
    B('Colar de Presas','str',4,['str',6,12],'amulet','#e8dfc9'),
    B('Olho do Abismo','all',10,['life',10,20],'amulet','#3a3a4a'),
    B('Amuleto de Jade','dex',8,['dex',6,12],'amulet','#5ae08a'),
    B('Amuleto do Sol','str-int',22,['resFire',6,12],'amulet','#ffd94d'),
    B('Amuleto da Lua','dex-int',30,['crit',4,8],'amulet','#a8e6ff'),
    B('Amuleto de Ônix','all',36,['resChaos',8,14],'amulet','#2a2a35'),
  ],
  ring:[
    B('Anel de Ferro Frio','all',1,['life',6,12],'ring','#a8b8c8'),
    B('Anel Sussurrante','int',6,['cast',2,5],'ring','#b78bff'),
    B('Anel de Topázio','dex',8,['resLightning',8,14],'ring','#ffe94d'),
    B('Anel de Rubi','str',8,['resFire',8,14],'ring','#ff5a3c'),
    B('Anel de Safira','int',8,['resCold',8,14],'ring','#5aaae0'),
    B('Anel de Ametista','all',16,['resChaos',6,11],'ring','#c9a0ff'),
    B('Anel de Jade','dex',20,['dex',5,10],'ring','#5ae08a'),
    B('Anel do Legionário','str-dex',28,['dmg',4,8],'ring','#d8b13c'),
  ],
  belt:[
    B('Cinto de Couro Grosso','str',1,['life',8,16],'belt','#8a6a4a',{def:'armor'}),
    B('Cinto de Correntes','all',8,['res',2,5],'belt','#a8b8c8',{def:'mixed'}),
    B('Cinto do Ocultista','int',14,['es',8,16],'belt','#5a3a8a',{def:'es'}),
    B('Cinto do Caçador','dex',18,['speed',3,6],'belt','#5a8a4a',{def:'evasion'}),
    B('Cinto do Baluarte','str',30,['armor',4,8],'belt','#f3d27a',{def:'armor'}),
  ],
};
BASE_DEFS.ring1=BASE_DEFS.ring;BASE_DEFS.ring2=BASE_DEFS.ring;

const BASE_BY_NAME={};
for(const slot of['weapon','offhand','helmet','armor','gloves','boots','amulet','ring','belt'])
  for(const b of BASE_DEFS[slot])BASE_BY_NAME[b.name]={...b,slot};
export function baseByName(name){return BASE_BY_NAME[name]||null;}
export function basesForSlot(slot){return BASE_DEFS[slot]||BASE_DEFS.ring;}
/* Bases que podem cair no ilvl: minIlvl<=ilvl; se nenhuma (ilvl 1 em slot
   sem base inicial), a mais fraca. Peso cresce com o tier pra base forte
   aparecer mais no fim sem apagar a fraca (como no PoE). */
export function eligibleBases(slot,ilvl){
  const all=basesForSlot(slot);
  const ok=all.filter(b=>b.minIlvl<=(ilvl||1));
  return ok.length?ok:[all[0]];
}
export function rollBase(slot,ilvl,rng=Math.random){
  const pool=eligibleBases(slot,ilvl);
  let total=0;const weights=pool.map(b=>{const w=1+b.minIlvl/14;total+=w;return w;});
  let r=rng()*total;
  for(let i=0;i<pool.length;i++){r-=weights[i];if(r<=0)return pool[i];}
  return pool[pool.length-1];
}
export function rollImplicit(base,rng=Math.random){
  if(!base||!base.implicit)return null;
  const{affix,lo,hi}=base.implicit;
  return{affix,value:Math.round((lo+rng()*(hi-lo))*10)/10};
}
const ATTR_WEIGHTS={str:{str:1,dex:0,int:0},dex:{str:0,dex:1,int:0},int:{str:0,dex:0,int:1},
  'str-dex':{str:.6,dex:.4,int:0},'dex-str':{str:.4,dex:.6,int:0},
  'str-int':{str:.55,dex:0,int:.45},'dex-int':{str:0,dex:.55,int:.45},
  all:{str:.34,dex:.33,int:.33}};
export function attrWeights(attr){return ATTR_WEIGHTS[attr]||ATTR_WEIGHTS.all;}
/* Requisito da base no ilvl do item (é ele que pesa a cor dos soquetes). */
export function baseReq(base,ilvl){
  const w=attrWeights(base&&base.attr);
  const total=12+Math.max(1,ilvl||1)*6.5+(base?base.minIlvl*0.35:0);
  return{str:Math.round(w.str*total),dex:Math.round(w.dex*total),int:Math.round(w.int*total)};
}

/* ---------- S7: uniques nomeados ----------
   affixes: afixos fixos em faixa [min,max] (Divine rerrola dentro dela).
   fx: efeito próprio numérico (entra nos bônus como afixo).
   flag: efeito especial executado na run (culling/onslaught) quando houver.
   flavor: linha de sabor PT-BR. */
const U=(name,slot,base,minIlvl,affixes,fx,flavor,extra)=>({name,slot,base,minIlvl,
  affixes,fx:fx||{},flavor,...(extra||{})});
export const UNIQUES=[
  U('Fome do Vazio','weapon','Varinha do Vazio',14,{cast:[10,16],int:[12,20]},{dmg:18,critInc:40},
    'O vazio não pede licença. Ele conjura através de você.'),
  U('Lâmina do Exílio','weapon','Lâmina Espectral',16,{speed:[6,10],crit:[6,10]},{dmg:14,speed:6},
    'Forjada na praia onde Wraeclast recebe os condenados.'),
  U('Arco da Última Caçada','weapon','Arco Longo do Caçador',24,{crit:[8,12],dex:[14,22]},{proj:1,dmg:10},
    'Uma flecha a mais, sempre. O bando que se cuide.'),
  U('Martelo de Kitava','weapon','Martelo do Julgamento',34,{dmg:[14,20],str:[16,24]},{dmg:22,life:40},
    'O deus faminto ainda morde quem o empunha.'),
  U('Adaga do Carrasco','weapon','Adaga Ritual',26,{crit:[10,14],critMulti:[14,22]},{critInc:60},
    'Ela sabe onde a vida mora.',{flag:'culling'}),
  U('Cajado do Eclipse Eterno','weapon','Cajado do Eclipse',38,{cast:[12,18],crit:[8,12]},{aoe:16,dmg:14},
    'Quando o sol some, o céu inteiro é seu.'),
  U('Escudo do Baluarte Eterno','offhand','Escudo do Baluarte',36,{life:[40,60],armor:[8,12]},{block:12,armorInc:25},
    'Nenhuma horda passou. Nenhuma passará.'),
  U('Foco da Oráculo Cega','offhand','Foco do Oráculo',28,{crit:[8,12],int:[14,20]},{critMulti:30,cast:8},
    'Ela não vê o futuro. Ela o acerta.'),
  U('Aljava Sem Fundo','offhand','Aljava do Caçador',30,{critMulti:[12,18],dex:[12,18]},{proj:1},
    'Conte as flechas. Nunca acaba.'),
  U('Coroa do Rei Afogado','helmet','Coroa do Ocultista',36,{int:[16,24],es:[24,36]},{cast:10,resChaos:12},
    'O mar devolveu a coroa. Não devolveu o rei.'),
  U('Elmo do Legionário Morto','helmet','Elmo do Legionário',24,{life:[30,45],res:[6,10]},{armorInc:18,life:30},
    'Ele segurou a linha sozinho. A linha segurou ele.'),
  U('Capuz do Assassino Sem Nome','helmet','Capuz do Assassino',22,{crit:[7,11],dex:[12,18]},{speed:8,critInc:35},
    'Ninguém lembra o rosto. Todos lembram o corte.'),
  U('Manto do Andarilho Eterno','armor','Manto do Andarilho',32,{speed:[7,11],evasion:[24,36]},{speed:10,evasionInc:20},
    'Quem nunca para, nunca é alcançado.',{flag:'onslaught'}),
  U('Couraça do Astrônomo','armor','Couraça do Astrônomo',42,{res:[8,12],life:[45,65]},{esInc:25,armorInc:15},
    'Ele leu as estrelas e vestiu o céu.'),
  U('Veste da Bruxa do Pântano','armor','Veste do Ocultista',20,{minion:[16,24],int:[12,18]},{minion:22,life:25},
    'Os mortos dela não descansam. Trabalham.'),
  U('Luvas do Carrasco Real','gloves','Luvas do Carrasco',34,{critMulti:[16,24],dmg:[8,12]},{critInc:45},
    'O machado é só cerimônia. As mãos decidem.',{flag:'culling'}),
  U('Manoplas do Legionário','gloves','Manoplas do Legionário',26,{dmg:[8,12],str:[12,18]},{armorInc:14,dmg:10},
    'Punhos de ferro, juramento de pedra.'),
  U('Botas do Mensageiro Veloz','boots','Botas do Mensageiro',24,{speed:[10,14],dex:[12,18]},{speed:12},
    'A notícia sempre chega. Às vezes, antes do fato.',{flag:'onslaught'}),
  U('Grevas do Baluarte','boots','Grevas do Baluarte',36,{res:[6,9],life:[30,45]},{armorInc:16,block:5},
    'Plantar os pés é uma forma de dizer não.'),
  U('Olho de Kitava','amulet','Olho do Abismo',30,{life:[35,50],dmg:[10,15]},{resChaos:15,dmg:12},
    'Ele olha de volta. Sempre.'),
  U('Amuleto da Lua Cheia','amulet','Amuleto da Lua',34,{crit:[9,13],int:[14,20]},{critMulti:35},
    'Maré alta na veia, maré baixa no medo.'),
  U('Coração do Sol','amulet','Amuleto do Sol',26,{resFire:[14,20],str:[12,18]},{regen:1.2,life:35},
    'Quente demais pra morrer.'),
  U('Anel do Legionário Caído','ring','Anel do Legionário',32,{dmg:[8,12],life:[25,38]},{dmg:12,armorInc:10},
    'Dois mil anos de guerra num dedo só.'),
  U('Anel Sussurrante do Vazio','ring','Anel Sussurrante',18,{cast:[7,11],int:[10,16]},{cast:9,critInc:30},
    'O sussurro conjura junto.'),
  U('Anel de Ônix Negro','ring','Anel de Ametista',28,{resChaos:[12,17],life:[22,34]},{resChaos:10,esInc:14},
    'O caos bate e volta.'),
  U('Cinto do Baluarte','belt','Cinto do Baluarte',34,{life:[40,58],armor:[7,11]},{armorInc:18,life:30},
    'Segura a calça. Segura a linha.'),
  U('Cinto do Caçador Eterno','belt','Cinto do Caçador',24,{speed:[6,9],dex:[12,18]},{speed:8,dmg:8},
    'Leve pra correr, pesado pra cair.',{flag:'onslaught'}),
  U('Cinto de Correntes do Abismo','belt','Cinto de Correntes',20,{res:[6,9],life:[28,42]},{resChaos:12,esInc:12},
    'Cada elo é um nome que o abismo esqueceu.'),
  /* Onda 12: unique de pinnacle (1 por boss da escada; minIlvl alto —
     cai garantido da kill, raríssimo fora dela) */
  U('Coroa do Exarca Abrasador','helmet','Coroa do Ocultista',62,{int:[22,32],resFire:[16,24]},{cast:14,dmg:16,resFire:10},
    'O sol julgou. A coroa ficou.'),
  U('Olho do Devorador de Mundos','amulet','Olho do Abismo',62,{life:[50,70],dmg:[14,20]},{resCold:18,dmg:16,critInc:40},
    'Ele viu mundos inteiros piscarem pela última vez.'),
  U('Tentáculo do Ancião','weapon','Varinha do Vazio',64,{cast:[14,20],int:[20,30]},{dmg:24,critInc:50,minion:16},
    'Ainda se mexe quando ninguém olha.'),
  U('Manto do Moldador','armor','Couraça do Astrônomo',66,{res:[12,18],life:[60,85]},{esInc:32,armorInc:20,cast:10},
    'O mundo é dele. O manto, agora, é seu.'),
  U('Cetro da Maven','weapon','Cajado do Eclipse',68,{cast:[16,22],crit:[10,15]},{aoe:20,dmg:20,critMulti:35},
    'Ela aprovou o seu desempenho. Por enquanto.'),
];
const UNIQUE_BY_NAME={};for(const u of UNIQUES)UNIQUE_BY_NAME[u.name]=u;
export function uniqueByName(name){return UNIQUE_BY_NAME[name]||null;}
export function uniquesForSlot(slot,ilvl){
  const s=slot==='ring1'||slot==='ring2'?'ring':slot;
  return UNIQUES.filter(u=>u.slot===s&&u.minIlvl<=(ilvl||1));
}
export function rollUnique(slot,ilvl,rng=Math.random,excludeName){
  let pool=uniquesForSlot(slot,ilvl);
  if(excludeName&&pool.length>1)pool=pool.filter(u=>u.name!==excludeName);
  if(!pool.length)return null;
  return pool[Math.min(pool.length-1,Math.floor(rng()*pool.length))];
}
export function rollUniqueAffixes(u,rng=Math.random){
  const out={};
  for(const k in u.affixes){const[lo,hi]=u.affixes[k];
    out[k]=Math.round((lo+rng()*(hi-lo))*10)/10;}
  return out;
}

/* ---------- V1: ícone por base/unique ----------
   Retorna {src,tint,label}: arquivo existente + matiz da base/unique.
   Unique herda o ícone da base com matiz dourado-alaranjado forte. */
export function iconForItem(it){
  if(!it)return{src:'/sprites/item-weapon.webp',tint:null,label:''};
  const slot=(it.slot||'weapon').replace(/\d$/,'');
  const u=it.rarity==='unique'?uniqueByName(it.name):null;
  const base=baseByName(u?u.base:(it.baseName||it.name));
  const KNOWN=['weapon','offhand','helmet','armor','gloves','boots','amulet','ring','belt','bow','wand','quiver'];
  const icon=(base&&base.icon)||(KNOWN.includes(slot)?slot:'weapon');
  return{src:'/sprites/item-'+icon+'.webp',
    tint:u?'#ffb03c':(base?base.tint:null),
    label:u?u.name:(base?base.name:it.name||'')};
}
/* Escala do ícone por tipo/slot (print do Bruno: item desproporcional).
   O ícone genérico é ~quadrado; no doll o slot da arma é alto e estreito
   (2x4) e o object-contain encolhia a arte pra largura, deixando arma e
   armadura minúsculas no meio do slot. Como no PoE, arma/offhand ocupam
   a altura do slot, armadura é grande, elmo/luvas/botas proporcionais e
   anel/amuleto/cinto menores mas legíveis. Na grade o ícone ocupa a
   célula com margem uniforme (arte fina/escura ganha escala maior). */
const ICON_SCALE={
  doll:{weapon:2.05,offhand:1.95,bow:2.05,wand:2.05,quiver:1.95,armor:1.5,
    helmet:1.18,gloves:1.15,boots:1.15,ring:1.3,amulet:1.3,belt:1.9},
  grid:{weapon:1.5,offhand:1.4,bow:1.5,wand:1.5,quiver:1.45,armor:1.4,
    helmet:1.3,gloves:1.3,boots:1.3,ring:1.2,amulet:1.2,belt:1.5},
  box:{weapon:1.25,offhand:1.2,bow:1.25,wand:1.25,quiver:1.2,armor:1.2,
    helmet:1.12,gloves:1.12,boots:1.12,ring:1.1,amulet:1.1,belt:1.3}};
export function itemIconScale(slot,variant='box'){
  const s=String(slot||'weapon').replace(/\d$/,'');
  const table=ICON_SCALE[variant]||ICON_SCALE.box;
  return table[s]||1.15;
}
export const ITEM_ICON_GAP='Biblioteca de ícones por base/unique (12.114 arquivos) não está no repo: '
  +'cada base/unique usa o ícone genérico existente do seu tipo com matiz próprio até a biblioteca entrar.';
