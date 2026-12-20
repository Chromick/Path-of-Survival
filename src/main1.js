/* ============ Path of Survival v0.2 — dados da wiki do PoE 1 (patch 3.30) ============ */
const cv=document.getElementById('game'),ctx=cv.getContext('2d');
let W=0,H=0,DPR=1;
function resize(){DPR=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0);}
addEventListener('resize',resize);resize();
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a,b)=>a+Math.random()*(b-a),irnd=(a,b)=>Math.floor(rnd(a,b+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const dist2=(a,b)=>{const dx=a.x-b.x,dy=a.y-b.y;return dx*dx+dy*dy;};
const fmtT=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let uidC=Date.now()%100000;const uid=()=>'i'+(++uidC)+Math.floor(Math.random()*999);

/* ---------- Índices dos dados da wiki ---------- */
const ACTIVE_MAP={};for(const a of ACTIVES)ACTIVE_MAP[a[0]]={name:a[0],tags:a[1]?a[1].split('|'):[],req:a[2]};
const SUPPORT_MAP={};for(const s of SUPPORTS)SUPPORT_MAP[s[0]]={name:s[0],color:s[1],req:s[2],kind:s[3]};
const CURRENCY_MAP={};for(const c of CURRENCIES)CURRENCY_MAP[c[0]]={name:c[0],cat:c[1],effect:c[2]};
const CLASS_MAP={};for(const c of CLASSES)CLASS_MAP[c.name]=c;
const STARTER_GEM={Marauder:'Ground Slam',Ranger:'Lightning Arrow',Witch:'Fireball',Duelist:'Cleave',Templar:'Glacial Hammer',Shadow:'Cobra Lash',Scion:'Spectral Throw'};
const CLASS_ICON={Marauder:'🪓',Ranger:'🏹',Witch:'🧙‍♀️',Duelist:'⚔️',Templar:'🔨',Shadow:'🗡️',Scion:'🌟'};
const ATTR_PT={str:'Força',dex:'Destreza',int:'Inteligência','str-dex':'Força/Destreza','str-int':'Força/Inteligência','dex-int':'Destreza/Inteligência',all:'Todos os atributos'};

/* ---------- Equipamento ---------- */
const SLOTS=[['weapon','Arma','🪄'],['offhand','Mão secundária','🛡️'],['helmet','Elmo','⛑️'],['amulet','Amuleto','📿'],['armor','Armadura','🥋'],['gloves','Luvas','🧤'],['belt','Cinto','🪢'],['ring1','Anel','💍'],['ring2','Anel','💍'],['boots','Botas','👢']];
const SLOT_LABEL={};for(const s of SLOTS)SLOT_LABEL[s[0]]=s[1];
const SLOT_ICON={};for(const s of SLOTS)SLOT_ICON[s[0]]=s[2];
const MAX_SOCKETS={weapon:6,armor:6,offhand:3,helmet:4,gloves:4,boots:4,amulet:0,belt:0,ring1:0,ring2:0};
const BASES={weapon:['Varinha do Vazio','Cajado Ossudo','Lâmina Espectral','Arco de Cinzas','Maça de Guerra'],offhand:['Escudo de Tábuas','Foco de Ametista','Broquel de Ferro'],helmet:['Capuz do Exílio','Elmo de Cinzas','Tiara de Ossos'],armor:['Manto Rasgado','Cota de Ossos','Armadura de Couro Negro','Veste do Ocultista'],gloves:['Luvas de Couro Negro','Manoplas de Ferro'],boots:['Botas do Andarilho','Grevas de Ferro'],amulet:['Amuleto de Ametista','Olho do Abismo','Colar de Presas'],ring1:['Anel de Ferro Frio','Anel Sussurrante','Anel de Topázio'],ring2:['Anel de Ferro Frio','Anel Sussurrante','Anel de Rubi'],belt:['Cinto de Correntes','Cinto de Couro Grosso']};
const AFFIX=[['dmg','% de dano',4,14],['life','de vida',10,45],['speed','% de velocidade',3,9],['armor','de armadura',2,7],['crit','% de crítico',3,9],['cast','% de conjuração',4,12],['minion','% de dano de minion',8,25],['str','de Força',5,20],['dex','de Destreza',5,20],['int','de Inteligência',5,20],['res','% de resistências',4,15],['leech','% de roubo de vida',1,4]];
const AFFIX_MAP={};for(const a of AFFIX)AFFIX_MAP[a[0]]=a;
function itemReq(it){
  // Requisito de atributo da base — é ele que pesa a cor dos soquetes, como no PoE.
  if(it&&it.req)return it.req;
  const name=(it&&it.name)||'',slot=it&&it.slot,ilvl=(it&&it.ilvl)||1;
  let base={str:0,dex:0,int:0};
  if(/Varinha|Cajado|Tiara|Capuz|Veste|Ocultista|Foco|Ametista/.test(name))base.int=1;
  else if(/Arco|Couro|Andarilho|Broquel/.test(name))base.dex=1;
  else if(/Maça|Manoplas|Elmo de Cinzas|Ossos|Tábuas/.test(name))base.str=1;
  else if(slot==='weapon')base={str:.4,dex:.3,int:.3};
  else if(slot==='armor')base={str:.5,dex:.2,int:.3};
  else if(slot==='boots'||slot==='gloves')base={str:.3,dex:.6,int:.1};
  else base={str:.34,dex:.33,int:.33};
  const total=14+ilvl*7;
  return{str:Math.round(base.str*total),dex:Math.round(base.dex*total),int:Math.round(base.int*total)};
}
function rollSocketColor(req){
  // Fórmula da comunidade (Vorici): peso = atributo + 20.
  const w={red:req.str+20,green:req.dex+20,blue:req.int+20};
  let r=Math.random()*(w.red+w.green+w.blue);
  for(const c of['red','green','blue']){r-=w[c];if(r<=0)return c;}
  return 'blue';
}
function socketColors(slot,n,it){
  const req=itemReq(it||{slot,ilvl:5,name:''});
  const out=[];for(let i=0;i<n;i++)out.push(rollSocketColor(req));return out;
}
function gemColor(name){
  const sp=SUPPORT_MAP[name];if(sp)return sp.color;
  const a=ACTIVE_MAP[name];const tags=a?a.tags:[];
  if(tags.some(t=>['Warcry','Slam','Strike','Melee'].includes(t)))return 'red';
  if(tags.some(t=>['Bow','Trap','Mine'].includes(t)))return tags.includes('Mine')?'blue':'green';
  if(tags.includes('Attack'))return tags.includes('Projectile')?'green':'red';
  if(tags.some(t=>['Aura','Herald'].includes(t)))return tags.includes('Fire')||tags.includes('Physical')?'red':'blue';
  return 'blue'; // Spell/Minion/Curse e afins
}
const COLOR_PT={red:'vermelho (Força)',green:'verde (Destreza)',blue:'azul (Inteligência)',white:'branco (qualquer gema)',colorless:'incolor'};
function socketFits(socketColor,gemName){
  const gc=gemColor(gemName);
  return socketColor==='white'||gc==='colorless'||socketColor===gc;
}
function linkedSockets(it){return it&&it.sockets?it.sockets.slice(0,Math.max(1,it.links||1)):[];}
function pieceAcceptsGem(it,gemName){
  // A ativa precisa de um soquete da cor dela dentro do grupo ligado.
  return linkedSockets(it).some(c=>socketFits(c,gemName));
}
function rollAffixes(n,ilvl,only){
  const aff={};const pool=AFFIX.filter(a=>!only||only.includes(a[0]));
  for(let i=0;i<n&&pool.length;i++){const a=pool.splice(irnd(0,pool.length-1),1)[0];
    aff[a[0]]=Math.round(rnd(a[2],a[3])*(1+ilvl*0.1));}
  return aff;
}
function itemPower(it){return Object.values(it.affixes||{}).reduce((s,v)=>s+v,0)+(it.links||0)*6+(it.quality||0);}
function rollItem(ilvl,forceSlot,forceRarity){
  const slot=forceSlot||pick(SLOTS)[0];
  const roll=Math.random();
  const rarity=forceRarity||(roll<0.05?'unique':roll<0.4?'rare':roll<0.78?'magic':'normal');
  const nAff=rarity==='normal'?0:rarity==='magic'?irnd(1,2):rarity==='rare'?irnd(3,5):4;
  const maxS=MAX_SOCKETS[slot];
  const sockets=maxS?clamp(irnd(1,Math.min(maxS,2+Math.floor(ilvl/2))),1,maxS):0;
  const links=sockets?clamp(irnd(1,sockets),1,sockets):0;
  const it={id:uid(),slot,name:pick(BASES[slot]),rarity,ilvl,affixes:rollAffixes(nAff,ilvl),
    req:null,sockets:[],links,quality:0,corrupted:false,identified:rarity==='normal'||rarity==='magic'};
  it.req=itemReq(it);it.sockets=socketColors(slot,sockets,it);it.power=itemPower(it);return it;
}
function affixText(k,v){const a=AFFIX_MAP[k];if(!a)return '+'+v+' '+k;
  return '+'+v+(a[1].startsWith('%')?'% ':' ')+a[1].replace('% ','');}
function itemTitle(it){return it.identified?it.name:'Item não identificado';}
function itemDesc(it){
  if(!it.identified)return 'Use um Scroll of Wisdom para identificar.';
  const parts=Object.entries(it.affixes).map(([k,v])=>affixText(k,v));
  let s='<span class="'+it.rarity+'">'+esc(it.name)+'</span> · '+it.rarity+' · ilvl '+it.ilvl;
  if(it.quality)s+=' · qualidade '+it.quality+'%';
  if(it.sockets&&it.sockets.length){const req=itemReq(it);
    s+='<br>Requer For '+req.str+' · Des '+req.dex+' · Int '+req.int;
    s+='<br>Soquetes: '+it.sockets.map(c=>'<span style="color:'+({red:'#e06a5a',green:'#5ae08a',blue:'#5aaae0',white:'#eee'}[c])+'">●</span>').join(' ')+' ('+it.links+' ligados)';}
  if(parts.length)s+='<br>'+parts.join('<br>');
  if(it.corrupted)s+='<br><span style="color:#d63a3a">Corrompido</span>';
  return s;
}
function socketsHTML(it,group){
  if(!it||!it.sockets||!it.sockets.length)return '<span class="small">sem soquetes</span>';
  const order=[0,1,3,2,4,5].filter(i=>i<it.sockets.length);
  const ring={red:'#e04a3a',green:'#4ae06a',blue:'#4a9ae0',white:'#f2f2f2'};
  let h='<span class="sockgrid">';
  order.forEach((idx,pos)=>{
    const c=it.sockets[idx];
    let gem='';
    if(group&&idx===0)gem='<span class="gemdot" style="background:radial-gradient(circle at 38% 32%,#e6d4ff,#6a2fd6 72%)"></span>';
    else if(group&&group.supports&&group.supports[idx-1]){
      const sp=SUPPORT_MAP[group.supports[idx-1]];
      const gc={red:'#e04a3a',green:'#4ae06a',blue:'#4a9ae0',colorless:'#ddd'}[sp?sp.color:'blue'];
      gem='<span class="gemdot" style="background:radial-gradient(circle at 38% 32%,#fff,'+gc+' 55%,rgba(0,0,0,.6))"></span>';
    }
    // elo dourado com o próximo soquete da ordem, se estiver dentro do grupo ligado
    let linkCls='';
    const next=order[pos+1];
    if(next!==undefined&&idx<it.links&&next<it.links){
      if(pos%2===0)linkCls=' link-r';
      else if(pos===1||pos===3)linkCls=' link-d';
    }
    h+='<span class="sock'+linkCls+'" style="border:3px solid '+ring[c]+'" title="soquete '+c+'">'+gem+'</span>';
  });
  return h+'</span>';
}
function classIconHTML(cls,asc,size){
  const img='<img class="classicon" src="assets/icon-'+cls.toLowerCase()+'.webp" alt="'+cls+'"'+(size?' style="width:'+size+'px;height:'+size+'px"':'')+'>';
  return asc?'<span class="classicon-wrap">'+img+'<span class="asc-badge" title="'+esc(asc)+'">★ '+esc(asc.split(' ')[0])+'</span></span>':img;
}

/* ---------- Save (personagens + baú compartilhado) ---------- */
let SAVE_KEY='path-of-survival-v1';
function starterGear(cls){
  // Todo personagem começa com 2 itens, cada um com 2 ligações = 1 ativa + 1 suporte.
  const g={};
  const w=rollItem(1,'weapon','magic');w.sockets=[gemColor(STARTER_GEM[cls]),'white'];w.links=2;w.identified=true;g.weapon=w;
  const a=rollItem(1,'armor','magic');a.sockets=['white','white'];a.links=2;a.identified=true;g.armor=a;
  return g;
}
const GEM_QUALITY_MAX=20; // limite de quality das gemas, como no PoE
function addGemToBag(ch,name,level,quality){
  ch.gemBag=ch.gemBag||[];
  const ex=ch.gemBag.find(g=>g.active===name);
  if(ex){ex.level=Math.max(ex.level,level||1);ex.quality=Math.max(ex.quality||0,quality||0);return ex;}
  const g={active:name,level:level||1,quality:clamp(quality||0,0,GEM_QUALITY_MAX)};
  ch.gemBag.push(g);return g;
}
// Ascendência como no PoE: labirintos nos níveis ~33/55/68/75, 2 pontos cada (8 total).
// A especialização só é escolhida ao liberar os primeiros pontos (nível 33).
const ASC_LEVELS=[33,55,68,75];
function ascPointsForLevel(level){return ASC_LEVELS.filter(l=>level>=l).length*2;}
function nextAscLevel(level){return ASC_LEVELS.find(l=>level<l)||null;}
function newCharacter(name,cls){
  const c=CLASS_MAP[cls];
  return{id:uid(),name,cls,asc:null,level:1,charXP:0,points:1,passives:[],ascPoints:0,
    gear:starterGear(cls),inventory:[],best:0,runs:0,totalKills:0,tierUnlocked:1,
    loadout:[{piece:'weapon',active:STARTER_GEM[cls],level:1,quality:0}],gemBag:[],
    flasks:[{name:'Frasco de Vida',icon:'🧪',color:'#d63a3a',charges:3,max:3},{name:'Frasco de Mana',icon:'💧',color:'#3a7bd6',charges:3,max:3},
            {name:'Frasco de Quicksilver',icon:'💨',color:'#cfd8dc',charges:2,max:2},{name:'Frasco de Granito',icon:'🪨',color:'#a1887f',charges:2,max:2},
            {name:'Frasco de Jade',icon:'🍃',color:'#66bb6a',charges:2,max:2}]};
}
let save=null;
function defaultSave(){return{v:2,characters:[],currentId:null,
  shared:{currency:{'Scroll of Wisdom':10,'Portal Scroll':3,'Orb of Transmutation':5,'Orb of Augmentation':3},
    stashItems:[],maps:[{tier:1}],cards:0,uniques:[],gemsSeen:{},flaskStash:[]}};}
function loadSave(){
  try{const s=JSON.parse(localStorage.getItem(SAVE_KEY));
    if(s&&s.v===2&&Array.isArray(s.characters)){save=s;save.characters.forEach(c=>{c.gemBag=c.gemBag||[];c.level=charLevelOf(c);if(c.level<ASC_LEVELS[0]){c.asc=null;c.ascPoints=0;}else c.ascPoints=ascPointsForLevel(c.level);});return;}
    if(s&&s.gear){ // migra v0.1: vira um personagem com o equipamento guardado
      save=defaultSave();
      const ch=newCharacter('Exilado','Witch');
      for(const slot in s.gear){const it=s.gear[slot];if(!it)continue;
        const ns=slot==='ring'?'ring1':slot;
        ch.gear[ns]={id:uid(),slot:ns,name:it.name,rarity:it.rarity,ilvl:it.ilvl,affixes:it.affixes||{},
          sockets:socketColors(ns,clamp(it.links||2,0,MAX_SOCKETS[ns]||0)),links:it.links||2,quality:0,corrupted:false,identified:true};
        ch.gear[ns].power=itemPower(ch.gear[ns]);}
      ch.charXP=s.charXP||0;ch.points=s.points||1;ch.best=s.best||0;ch.runs=s.runs||0;ch.totalKills=s.totalKills||0;
      ch.level=charLevelOf(ch);
      save.characters=[ch];save.currentId=ch.id;persist();return;}
  }catch(e){}
  save=defaultSave();
}
function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save));}catch(e){}}
/* ---------- Exportar / importar save (arquivo Downloads x link x celular) ---------- */
function exportSaveCode(){
  return btoa(unescape(encodeURIComponent(JSON.stringify(save))));
}
function importSaveCode(code){
  try{
    code=(code||'').trim(); if(!code)return{ok:false,msg:'Cole o código do save primeiro.'};
    let raw=code;
    if(code[0]!=='{')raw=decodeURIComponent(escape(atob(code.replace(/\s+/g,''))));
    const s=JSON.parse(raw);
    if(s&&s.v===2&&Array.isArray(s.characters)&&s.shared){
      save=s;
      save.characters.forEach(c=>{c.gemBag=c.gemBag||[];c.level=charLevelOf(c);
        if(c.level<ASC_LEVELS[0]){c.asc=null;c.ascPoints=0;}else c.ascPoints=ascPointsForLevel(c.level);});
      if(!save.characters.find(c=>c.id===save.currentId))save.currentId=save.characters[0]?save.characters[0].id:null;
      persist();
      return{ok:true,msg:'Save importado: '+save.characters.length+' personagem(ns). Bom jogo!'};
    }
    if(s&&s.gear){ // save antigo da v0.1
      localStorage.setItem(SAVE_KEY,JSON.stringify(s));loadSave();persist();
      return{ok:true,msg:'Save antigo (v0.1) importado e migrado.'};
    }
    return{ok:false,msg:'Esse código não é um save do Path of Survival.'};
  }catch(e){return{ok:false,msg:'Não consegui ler esse código — confere se copiou ele inteiro.'};}
}
const MAX_LEVEL=100;
function xpForLevel(l){if(l<=1)return 0;const n=Math.min(l,MAX_LEVEL)-1;return Math.round(90*Math.pow(n,1.9)+2.2*Math.pow(n,2.7));}
function levelFromXP(xp){let l=1;while(l<MAX_LEVEL&&xp>=xpForLevel(l+1))l++;return l;}
function charLevelOf(ch){return levelFromXP(ch.charXP||0);}
function xpProgress(ch){const level=charLevelOf(ch);const base=xpForLevel(level);
  const next=level>=MAX_LEVEL?base:xpForLevel(level+1);const span=Math.max(1,next-base);
  const into=clamp((ch.charXP||0)-base,0,span);
  return{level,into,span,next,pct:level>=MAX_LEVEL?100:Math.floor(into/span*100)};}
function cur(){return save.characters.find(c=>c.id===save.currentId)||save.characters[0]||null;}
function curCount(name){return save.shared.currency[name]||0;}
function addCurrency(name,n){save.shared.currency[name]=(save.shared.currency[name]||0)+n;
  if(save.shared.currency[name]<=0)delete save.shared.currency[name];}
loadSave();

/* ---------- Bônus do personagem ---------- */
function parseEffectBonus(text,b){
  const t=(text||'').toLowerCase();
  if(/vida|life/.test(t))b.life+=18;
  if(/minion|esqueleto|zumbi|espectro/.test(t))b.minion+=16;
  if(/crít|crit/.test(t))b.crit+=4;
  if(/velocidade|speed|mobilidade/.test(t))b.speed+=4;
  if(/armadura|armor|armour|defesa|bloqueio|evasão|evasion/.test(t))b.armor+=4;
  if(/resist/.test(t))b.res+=6;
  if(/área|area/.test(t))b.aoe+=8;
  if(/projétil|projetil|projectile/.test(t))b.proj+=1;
  if(/dano|damage|fogo|gelo|raio|caos|físico|elemental/.test(t))b.dmg+=7;
  if(/mana/.test(t))b.mana+=14;
  if(/leech|roubo/.test(t))b.leech+=1;
  return b;
}
function bonuses(ch){
  ch=ch||cur();const cls=CLASS_MAP[ch.cls];
  const b={dmg:0,life:0,speed:0,armor:0,crit:5,cast:0,minion:0,res:0,leech:0,aoe:0,proj:0,mana:0,
    str:cls.startStats.str,dex:cls.startStats.dex,int:cls.startStats.int};
  for(const slot in ch.gear){const it=ch.gear[slot];if(!it||!it.identified)continue;
    for(const k in it.affixes)b[k]=(b[k]||0)+it.affixes[k];
    if(it.quality)b.dmg+=it.quality*0.15;}
  for(const pid of ch.passives){const n=TREE_NODES[pid];if(!n)continue;
    if(n.attr){const m=/\+(\d+) to (Strength|Dexterity|Intelligence)/.exec(n.effect||'');
      if(m)b[n.attr]+= +m[1];}
    parseEffectBonus(n.effect,b);}
  const asc=cls.ascendancies.find(a=>a.name===ch.asc);
  if(asc)for(let i=0;i<Math.floor((ch.ascPoints||0)/2);i++)parseEffectBonus(asc.theme,b); // 2 pontos = 1 camada do tema, até 8
  b.life+=b.str*0.6;b.mana+=b.int*0.8;
  return b;
}

/* ---------- Crafting com currencies ---------- */
function rerollItem(it,rarity,only){
  it.rarity=rarity;
  const n=rarity==='normal'?0:rarity==='magic'?irnd(1,2):rarity==='rare'?irnd(3,5):4;
  it.affixes=rollAffixes(n,it.ilvl,only);it.identified=true;it.power=itemPower(it);
}
const ESSENCE_AFFIX=[[/greed/i,['life']],[/wrath/i,['dmg']],[/hatred/i,['crit']],[/woe/i,['cast']],[/fear/i,['minion']],[/anger/i,['dmg']],[/torment/i,['crit']],[/sorrow/i,['int']],[/rage/i,['str']],[/suffering/i,['res']],[/doubt/i,['armor']],[/loathing/i,['speed']],[/zeal/i,['cast']],[/anguish/i,['dex']],[/spite/i,['leech']],[/scorn/i,['crit']],[/envy/i,['chaos']],[/misery/i,['dmg']],[/dread/i,['armor']],[/contempt/i,['dmg']]];
function applyCurrency(name,it){
  // retorna {ok,msg}; consome a currency só em caso de sucesso (quem chama decide)
  const ch=cur();
  if(!it){
    if(name==='Orb of Regret'){ch.points++;return{ok:true,msg:'+1 ponto de passiva'};}
    if(name==='Stacked Deck'){save.shared.cards++;return{ok:true,msg:'Você ganhou uma Carta do Destino'};}
    return{ok:false,msg:'Selecione um item primeiro (no inventário ou no baú).'};
  }
  if(it.corrupted&&!/tainted/i.test(name))return{ok:false,msg:'Item corrompido não aceita essa currency.'};
  const done=m=>{it.power=itemPower(it);return{ok:true,msg:m};};
  switch(name){
    case 'Scroll of Wisdom': if(it.identified)return{ok:false,msg:'Já identificado.'};it.identified=true;return done('Identificado: '+it.name);
    case 'Orb of Transmutation': if(it.rarity!=='normal')return{ok:false,msg:'Só em item normal.'};rerollItem(it,'magic');return done('Virou mágico!');
    case 'Orb of Augmentation': case 'Foulborn Orb of Augmentation':
      if(it.rarity!=='magic'||Object.keys(it.affixes).length>=2)return{ok:false,msg:'Só em mágico com espaço.'};
      Object.assign(it.affixes,rollAffixes(1,it.ilvl));return done('Novo afixo adicionado.');
    case 'Orb of Alteration': if(it.rarity!=='magic')return{ok:false,msg:'Só em item mágico.'};rerollItem(it,'magic');return done('Afixos refeitos.');
    case 'Orb of Alchemy': if(it.rarity!=='normal')return{ok:false,msg:'Só em item normal.'};rerollItem(it,'rare');return done('Virou raro!');
    case 'Orb of Chance': if(it.rarity!=='normal')return{ok:false,msg:'Só em item normal.'};
      rerollItem(it,Math.random()<0.08?'unique':Math.random()<0.5?'rare':'magic');return done('Virou '+it.rarity+'!');
    case 'Regal Orb': case 'Foulborn Regal Orb':
      if(it.rarity!=='magic')return{ok:false,msg:'Só em item mágico.'};it.rarity='rare';
      Object.assign(it.affixes,rollAffixes(1,it.ilvl));return done('Virou raro com novo afixo.');
    case 'Chaos Orb': if(it.rarity!=='rare')return{ok:false,msg:'Só em item raro.'};rerollItem(it,'rare');return done('Raro refeito do zero.');
    case 'Exalted Orb': case 'Foulborn Exalted Orb':
      if(it.rarity!=='rare'||Object.keys(it.affixes).length>=6)return{ok:false,msg:'Só em raro com espaço.'};
      Object.assign(it.affixes,rollAffixes(1,it.ilvl));return done('Novo afixo exaltado!');
    case 'Orb of Annulment': {const ks=Object.keys(it.affixes);if(!ks.length)return{ok:false,msg:'Sem afixos.'};
      delete it.affixes[pick(ks)];return done('Um afixo foi removido.');}
    case 'Orb of Scouring': rerollItem(it,'normal');return done('Item limpo, voltou a normal.');
    case 'Divine Orb': for(const k in it.affixes){const a=AFFIX_MAP[k];if(a)it.affixes[k]=Math.round(rnd(a[2],a[3])*(1+it.ilvl*0.1));}
      return done('Valores dos afixos refeitos.');
    case 'Blessed Orb': it.quality=clamp((it.quality||0)+irnd(1,5),0,20);return done('Implícito abençoado (+qualidade).');
    case 'Sacred Orb': it.affixes.armor=Math.round(rnd(2,9)*(1+it.ilvl*0.1));return done('Defesa base refeita.');
    case "Jeweller's Orb": {const maxS=MAX_SOCKETS[it.slot];if(!maxS)return{ok:false,msg:'Esse item não tem soquetes.'};
      const n=clamp(irnd(1,maxS)+(Math.random()<0.25?1:0),1,maxS);
      it.sockets=socketColors(it.slot,n,it);it.links=clamp(it.links,1,n);return done('Agora tem '+n+' soquetes.');}
    case 'Orb of Fusing': if(!it.sockets||it.sockets.length<2)return{ok:false,msg:'Precisa de 2+ soquetes.'};
      {const n=it.sockets.length;const w=[];for(let i=1;i<=n;i++)w.push(Math.pow(0.42,n-i));let r=Math.random()*w.reduce((a,b)=>a+b,0);it.links=1;for(let i=0;i<n;i++){r-=w[i];if(r<=0){it.links=i+1;break;}}}
      return done(it.links+' soquetes ligados!');
    case 'Chromatic Orb': if(!it.sockets||!it.sockets.length)return{ok:false,msg:'Sem soquetes.'};
      it.sockets=socketColors(it.slot,it.sockets.length,it);return done('Cores refeitas: '+it.sockets.join(', ')+'. (peso pelos requisitos do item)');
    case 'Vaal Orb': {it.corrupted=true;const r=Math.random();
      if(r<0.3&&it.sockets&&it.sockets.length<MAX_SOCKETS[it.slot]){it.sockets.push('white');return done('Corrompido: ganhou soquete branco!');}
      if(r<0.6){Object.assign(it.affixes,rollAffixes(1,it.ilvl));return done('Corrompido: novo afixo!');}
      if(r<0.8){rerollItem(it,'rare');it.corrupted=true;return done('Corrompido: item refeito.');}
      return done('Corrompido: nada mudou... dessa vez.');}
    case 'Ancient Orb': if(it.rarity!=='unique')return{ok:false,msg:'Só em item único.'};
      it.name=pick(BASES[it.slot]);rerollItem(it,'unique');return done('Único transformado em '+it.name);
    case 'Mirror of Kalandra': {const copy=JSON.parse(JSON.stringify(it));copy.id=uid();copy.name=it.name+' (espelhado)';
      ch.inventory.push(copy);return done('Cópia espelhada criada no inventário!');}
    case "Blacksmith's Whetstone": if(it.slot!=='weapon')return{ok:false,msg:'Só em arma.'};
      it.quality=clamp((it.quality||0)+5,0,20);return done('Qualidade da arma: '+it.quality+'%');
    case "Armourer's Scrap": if(!['armor','helmet','gloves','boots','offhand'].includes(it.slot))return{ok:false,msg:'Só em armadura.'};
      it.quality=clamp((it.quality||0)+5,0,20);return done('Qualidade: '+it.quality+'%');
    case "Gemcutter's Prism": {const g=ch.loadout[0];if(!g)return{ok:false,msg:'Sem gema ativa no loadout.'};
      g.quality=clamp((g.quality||0)+1,0,GEM_QUALITY_MAX);return{ok:true,msg:g.active+' agora tem '+g.quality+'% de qualidade'};}
    case 'Orb of Binding': if(it.rarity!=='normal')return{ok:false,msg:'Só em item normal.'};rerollItem(it,'rare');
      if(it.sockets&&it.sockets.length)it.links=Math.min(4,it.sockets.length);return done('Raro com soquetes ligados!');
  }
  const cat=(CURRENCY_MAP[name]||{}).cat;
  if(cat==='essence'){
    if(/remnant/i.test(name))return{ok:false,msg:'Remnant corrompe essências — ainda sem uso na v0.2.'};
    let only=null;for(const[re,aff]of ESSENCE_AFFIX)if(re.test(name)){only=aff.filter(a=>AFFIX_MAP[a]);break;}
    rerollItem(it,'rare');
    if(only&&only.length)Object.assign(it.affixes,rollAffixes(1,it.ilvl,only));
    return done('Essência aplicada: raro com afixo garantido.');
  }
  if(cat==='delve'&&/fossil/i.test(name)){rerollItem(it,'rare');return done('Fóssil aplicado: raro refeito com viés.');}
  if(cat==='ultimatum'&&/catalyst/i.test(name)){
    if(!['ring1','ring2','amulet','belt'].includes(it.slot))return{ok:false,msg:'Catalisador é para joias (anel/amuleto/cinto).'};
    it.quality=clamp((it.quality||0)+5,0,20);
    for(const k in it.affixes)it.affixes[k]=Math.round(it.affixes[k]*1.05);
    return done('Qualidade de joia: '+it.quality+'%');}
  if(cat==='blight'&&/oil/i.test(name)){
    if(it.slot!=='amulet')return{ok:false,msg:'Óleo unge amuleto.'};
    ch.points++;return{ok:true,msg:'Amuleto ungido: +1 ponto de passiva'};}
  if(cat==='tainted'){rerollItem(it,it.rarity==='normal'?'magic':it.rarity);it.corrupted=true;return done('Currency maculada aplicada.');}
  if(/exalted orb/i.test(name)&&cat==='endgame'){
    if(it.rarity!=='rare')return{ok:false,msg:'Só em item raro.'};
    Object.assign(it.affixes,rollAffixes(1,it.ilvl));return done('Afixo de influência adicionado.');}
  return{ok:false,msg:name+' ainda não tem uso de craft na v0.2 — fica guardada no baú.'};
}
