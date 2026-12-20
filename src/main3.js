/* ---------- Comportamento das gemas (famílias adaptadas ao survivors) ---------- */
function gemElement(meta){const t=meta.tags;
  if(t.includes('Fire'))return{name:'fire',color:'#ff8a3c'};
  if(t.includes('Cold'))return{name:'cold',color:'#7fd8ff'};
  if(t.includes('Lightning'))return{name:'lightning',color:'#ffe27a'};
  if(t.includes('Chaos'))return{name:'chaos',color:'#b78bff'};
  return{name:'physical',color:'#e8dfc9'};}
function gemBehavior(meta){
  const t=meta.tags,n=meta.name;
  if(t.includes('Aura')||t.includes('Banner')||t.includes('Stance')||/^(Herald|Pride|Malevolence|Zealotry|Wrath|Hatred|Anger|Determination|Grace|Discipline|Vitality|Clarity|Precision|Haste|Purity|Envy)/.test(n))return'aura';
  if(t.includes('Warcry'))return'warcry';
  if(t.includes('Curse')||t.includes('Hex')||t.includes('Mark'))return'curse';
  if(t.includes('Minion'))return'minion';
  if(t.includes('Totem'))return'totem';
  if(t.includes('Trap')||t.includes('Mine'))return'trap';
  if(t.includes('Movement')||t.includes('Travel'))return'movement';
  if(t.includes('Nova')||/Nova$/.test(n))return'nova';
  if(t.includes('Channelling')||/Beam|Ray|Torrent/.test(n))return'beam';
  if(t.includes('Projectile')||t.includes('Bow')||t.includes('Chaining'))return'projectile';
  if(t.includes('Melee')||t.includes('Strike')||t.includes('Slam'))return'melee';
  if(t.includes('AoE'))return'meteor';
  return'projectile';
}
function supportMods(group){
  const m={dmg:1,speed:1,aoe:1,proj:0,pierce:0,chain:0,fork:0,crit:0,dot:0,leech:0,knock:0,minionDmg:1,minionCount:0,repeat:0,duration:1};
  for(const name of group.supports){const sp=SUPPORT_MAP[name];if(!sp)continue;
    const k=sp.kind==='awakened'?1.5:sp.kind==='exceptional'?2:1;const n=name;
    if(/Greater Multiple Projectiles|Greater Volley/.test(n)){m.proj+=4;m.dmg*=0.82;}
    else if(/Multiple Projectiles|Volley|Barrage|Arrow Nova|Fork/.test(n)){if(/Fork/.test(n))m.fork+=1;else m.proj+=2;m.dmg*=0.9;}
    else if(/Pierce/.test(n))m.pierce+=2;
    else if(/Chain/.test(n))m.chain+=1;
    else if(/Returning/.test(n))m.chain+=1;
    else if(/Spell Echo|Unleash|Multistrike/.test(n))m.repeat+=1;
    else if(/Faster|Swift|Momentum|Rage|Tailwind/.test(n))m.speed*=1+0.16*k;
    else if(/Increased Area|Pulverise|Ancestral Call|Melee Splash|Spell Cascade/.test(n))m.aoe*=1+0.3*k;
    else if(/Concentrated/.test(n)){m.aoe*=0.75;m.dmg*=1+0.3*k;}
    else if(/Minion Damage|Predator|Feeding Frenzy|Elemental Army|Fresh Meat/.test(n))m.minionDmg*=1+0.35*k;
    else if(/Minion Life|Meat Shield/.test(n))m.minionDmg*=1+0.12*k;
    else if(/Minion Speed/.test(n))m.speed*=1+0.1*k;
    else if(/Summon Phantasm|Multiple Totems|Cluster Traps|Multiple Traps|Minefield/.test(n))m.minionCount+=1;
    else if(/Critical/.test(n))m.crit+=12*k;
    else if(/Leech|Life Gain/.test(n))m.leech+=0.02*k;
    else if(/Knockback|Maim|Blind|Chance to Flee|Stun/.test(n))m.knock+=1;
    else if(/Burning|Bleed|Poison|Decay|Deadly Ailments|Swift Affliction|Unbound Ailments|Ignite|Corrupting|Sadism|Vile Toxins|Withering/.test(n))m.dot+=0.35*k;
    else if(/Duration|Efficacy/.test(n))m.duration*=1+0.3*k;
    else if(/Penetration|Brutality|Elemental Focus|Controlled Destruction|Melee Physical|Damage on Full Life|Bloodlust|Cruelty|Hypothermia|Immolate|Trinity|Archmage|Empower|Enhance/.test(n))m.dmg*=1+0.3*k;
    else if(/Added|Elemental Damage|Void Manipulation|Physical to Lightning|Cold to Fire|Combustion|Innervate|Ice Bite/.test(n))m.dmg*=1+0.22*k;
    else m.dmg*=1+0.13*k;
  }
  return m;
}
function supportCompatible(spName,group){
  const meta=ACTIVE_MAP[group.active];if(!meta)return false;const t=meta.tags,n=spName;
  if(/Projectile|Volley|Barrage|Fork|Chain|Pierce|Arrow/.test(n)&&!(t.includes('Projectile')||t.includes('Bow')))return false;
  if(/Minion|Predator|Feeding Frenzy|Meat Shield/.test(n)&&!t.includes('Minion'))return false;
  if(/Melee|Multistrike|Ancestral Call|Close Combat|Fortify|Ruthless/.test(n)&&!t.includes('Melee'))return false;
  if(/Totem/.test(n)&&!t.includes('Totem')&&gemBehavior(meta)!=='totem')return false;
  if(/Trap/.test(n)&&!t.includes('Trap'))return false;
  if(/Mine/.test(n)&&!t.includes('Mine'))return false;
  if(/Aura|Generosity|Arrogance|Eternal Blessing/.test(n)&&gemBehavior(meta)!=='aura')return false;
  if(/Curse|Hex|Blasphemy|Hextouch/.test(n)&&gemBehavior(meta)!=='curse')return false;
  if(/Warcry|Urgent Orders|Overexertion/.test(n)&&!t.includes('Warcry'))return false;
  if(/Spell/.test(n)&&!t.includes('Spell'))return false;
  if(/Attack|Bow/.test(n)&&!t.includes('Attack'))return false;
  return true;
}

/* ---------- Estado da run ---------- */
let P=null,enemies=[],projs=[],gems=[],loots=[],parts=[],floaters=[],minions=[],lines=[],totems=[],traps=[],zones=[];
let groups=[],runFound=[],time=0,kills=0,spawnT=0,eliteT=0,bossT=0,shake=0,toastT=0,runTier=1,runEnded=false;
let runScore=0,runDepth=0,bossesKilled=0,scoreFrac=0;
function scoreMul(){return (1+(runTier-1)*0.6)*(1+runDepth*0.4);}
function addScore(n){runScore+=Math.round(n*scoreMul());}
const keys={};let joy=null;
function makeGroup(active,level,quality,piece,supports){
  const meta=ACTIVE_MAP[active]||{name:active,tags:[],req:1};
  return{active,level:level||1,quality:quality||0,piece:piece||null,supports:supports||[],
    meta,behavior:gemBehavior(meta),element:gemElement(meta),cd:rnd(0.1,0.5)};
}
function groupCapacityRun(g){
  if(!g.piece)return 3; // ativa achada na run: 1 ativa + 2 suportes
  return groupCapacity(cur(),g);
}
function newRun(tier){
  const ch=cur();if(!ch)return renderMenu();
  runTier=tier||ui.tier||1;runEnded=false;
  const b=bonuses(ch);
  groups=ch.loadout.slice(0,3).map(g=>makeGroup(g.active,g.level,g.quality,g.piece,[]));
  runFound=[];
  let reserve=0;const auraBuff={dmg:0,armor:0,speed:0,life:0};
  for(const g of groups)if(g.behavior==='aura'||g.behavior==='warcry'||g.behavior==='curse'){
    reserve+=0.2;parseEffectBonus(g.active+' '+(g.meta.tags.join(' ')),auraBuff);}
  P={x:0,y:0,r:16,maxhp:Math.round(110+b.life+auraBuff.life),speed:235*(1+(b.speed+auraBuff.speed)/100),
    dmgMul:(1+(b.dmg+auraBuff.dmg)/100),armor:b.armor+auraBuff.armor,crit:b.crit+b.crit*0,castMul:1+b.cast/100,
    minionMul:1+b.minion/100,res:b.res,leech:b.leech,aoeMul:1+b.aoe/100,extraProj:b.proj,
    lvl:1,xp:0,xpNext:6,magnet:125,dashCd:0,dashT:0,hurtCd:0,face:1,
    maxmana:Math.round(80+b.mana),reserve};
  P.hp=P.maxhp;P.mana=P.maxmana*(1-reserve);
  ch.flasks.forEach(f=>f.charges=f.max);
  enemies=[];projs=[];gems=[];loots=[];parts=[];floaters=[];minions=[];lines=[];totems=[];traps=[];zones=[];
  time=0;kills=0;spawnT=0;eliteT=38;bossT=140;shake=0;runScore=0;runDepth=0;bossesKilled=0;scoreFrac=0;
  ch.runs++;persist();
  hideScreen();mode='playing';
  $('hud').style.display='block';$('dashbtn').style.display=('ontouchstart'in window)?'block':'none';
  updateBuild();toast('Tier '+runTier+' — o score da run é o XP do personagem. Derrote o chefe e decida: parar ou arriscar.');
}
function toast(msg){const t=$('toast');t.textContent=msg;t.style.opacity=1;toastT=3.4;}
function burst(x,y,color,n,sp){for(let i=0;i<n&&parts.length<340;i++){const a=rnd(0,6.28),v=rnd(sp*0.3,sp);
  parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.25,.6),color,r:rnd(1.5,3.5)});}}
function floater(x,y,text,color){if(floaters.length<55)floaters.push({x,y,text,color,life:.85});}
function nearest(x,y,maxD,exclude){let best=null,bd=maxD*maxD;
  for(const e of enemies){if(e.hp<=0||(exclude&&exclude.has(e)))continue;const d=dist2({x,y},e);if(d<bd){bd=d;best=e;}}return best;}
function groupDamage(g,base){
  const m=supportMods(g);
  return base*(1+(g.meta.req||1)*0.045)*(1+(g.level-1)*0.16)*(1+(g.quality||0)*0.015)*P.dmgMul*m.dmg;
}
function hurtEnemy(e,dmg,crit,opts){
  opts=opts||{};e.hp-=dmg;e.flash=0.08;
  floater(e.x+rnd(-8,8),e.y-e.r-4,Math.round(dmg),crit?'#ffd94d':'#fff');
  if(opts.dot)e.dot=Math.max(e.dot||0,dmg*opts.dot);
  if(opts.knock){const a=Math.atan2(e.y-P.y,e.x-P.x);e.x+=Math.cos(a)*14*opts.knock;e.y+=Math.sin(a)*14*opts.knock;}
  if(opts.leech||P.leech)P.hp=Math.min(P.maxhp,P.hp+dmg*((opts.leech||0)+P.leech/100));
  if(e.hp<=0&&!e.dead){e.dead=true;kills++;cur().totalKills++;
    addScore(e.boss?320:e.elite?65:e.r>=24?5:2);
    burst(e.x,e.y,e.color,e.elite||e.boss?44:12,e.boss?270:175);
    gems.push({x:e.x+rnd(-14,14),y:e.y+rnd(-14,14),v:e.xp,r:5});
    const ch=cur();ch.flasks.forEach(f=>{if(Math.random()<0.14)f.charges=Math.min(f.max,f.charges+1);});
    dropRoll(e);
    if(e.boss){shake=8;bossesKilled++;setTimeout(()=>{if(mode==='playing'&&!runEnded)bossChoice();},650);}
  }
}
const CURRENCY_DROPS=[['Scroll of Wisdom',16],['Portal Scroll',4],['Orb of Transmutation',10],['Orb of Augmentation',8],
  ['Orb of Alteration',8],['Orb of Alchemy',5],['Orb of Chance',4],['Chaos Orb',3],['Regal Orb',2],['Orb of Scouring',3],
  ["Jeweller's Orb",5],['Orb of Fusing',5],['Chromatic Orb',4],['Vaal Orb',2],['Orb of Regret',2],["Gemcutter's Prism",2],
  ["Blacksmith's Whetstone",4],["Armourer's Scrap",4],["Glassblower's Bauble",2],['Exalted Orb',0.5],['Divine Orb',0.35],
  ['Orb of Annulment',0.6],['Screaming Essence of Greed',1.2],['Screaming Essence of Wrath',1],['Stacked Deck',0.7]];
function weightedDrop(){
  let total=0;for(const d of CURRENCY_DROPS)total+=d[1];let r=Math.random()*total;
  for(const d of CURRENCY_DROPS){r-=d[1];if(r<=0)return d[0];}return'Scroll of Wisdom';
}
const QUALITY_TIERS=[
  {id:'common',label:'Comum',icon:'⚪',min:1,max:3,w:62},
  {id:'magic',label:'Mágica',icon:'🔵',min:4,max:7,w:24},
  {id:'rare',label:'Rara',icon:'🟡',min:8,max:12,w:9},
  {id:'epic',label:'Épica',icon:'🟣',min:13,max:17,w:4},
  {id:'legendary',label:'Lendária',icon:'🟠',min:18,max:20,w:1}];
function rollQualityTier(minIdx){
  const pool=QUALITY_TIERS.slice(minIdx||0);
  let total=0;for(const t of pool)total+=t.w;let r=Math.random()*total;
  for(const t of pool){r-=t.w;if(r<=0)return t;}return pool[0];
}
function dropQuality(e,minIdx){
  const t=rollQualityTier(minIdx);
  loots.push({x:e.x+rnd(-26,26),y:e.y+rnd(-10,26),kind:'quality',tier:t,amount:irnd(t.min,t.max),bob:rnd(0,6)});
}
function dropRoll(e){
  const ilvl=runTier*3+Math.floor(time/40)+(e.boss?6:e.elite?2:0);
  if(e.elite||e.boss||Math.random()<0.005)
    loots.push({x:e.x,y:e.y,kind:'item',item:rollItem(ilvl),bob:rnd(0,6)});
  if(e.boss){save.shared.maps.push({tier:runTier+1});dropQuality(e,2);
    loots.push({x:e.x+30,y:e.y,kind:'currency',name:weightedDrop(),bob:0});
    loots.push({x:e.x-30,y:e.y,kind:'gem',gemKind:'active',name:randomActiveName(),bob:0});}
  else if(e.elite){
    if(Math.random()<0.4)dropQuality(e,0);
    loots.push({x:e.x+24,y:e.y,kind:'currency',name:weightedDrop(),bob:0});
    if(Math.random()<0.65)loots.push({x:e.x-24,y:e.y,kind:'gem',gemKind:Math.random()<0.5?'active':'support',
      name:Math.random()<0.5?randomActiveName():randomSupportName(),bob:0});
  }
  else if(Math.random()<0.028)loots.push({x:e.x,y:e.y,kind:'currency',name:weightedDrop(),bob:rnd(0,6)});
  else if(Math.random()<0.006)dropQuality(e,0);
  else if(Math.random()<0.004)loots.push({x:e.x,y:e.y,kind:'gem',gemKind:Math.random()<0.5?'active':'support',
    name:Math.random()<0.5?randomActiveName():randomSupportName(),bob:rnd(0,6)});
}
function randomActiveName(){
  const ch=cur();const maxReq=8+ch.level*4+runTier*8;
  const pool=ACTIVES.filter(a=>a[2]<=maxReq&&!groups.some(g=>g.active===a[0]));
  return pick(pool.length?pool:ACTIVES)[0];
}
function randomSupportName(){
  const pool=SUPPORTS.filter(s=>s[3]==='normal'&&groups.some(g=>supportCompatible(s[0],g)&&g.supports.length<groupCapacityRun(g)-1));
  return pick(pool.length?pool:SUPPORTS.filter(s=>s[3]==='normal'))[0];
}
function spawnEnemy(kind){
  const a=rnd(0,6.28),d=Math.max(W,H)*0.62+rnd(0,120);
  const scale=(1+time/95)*(1+(runTier-1)*0.85)*(1+runDepth*0.6);
  const base={x:P.x+Math.cos(a)*d,y:P.y+Math.sin(a)*d,flash:0,dead:false,boss:false,elite:false,dot:0,slow:0};
  if(kind==='boss')Object.assign(base,{r:44,hp:1600*scale,maxhp:1600*scale,speed:53,dmg:26,xp:60,color:'#ff5a3c',boss:true});
  else if(kind==='elite')Object.assign(base,{r:27,hp:360*scale,maxhp:360*scale,speed:67,dmg:18,xp:22,color:'#ffb03c',elite:true});
  else if(kind==='fast')Object.assign(base,{r:12,hp:16*scale,maxhp:16*scale,speed:rnd(118,146),dmg:7,xp:1,color:'#7fe0a8'});
  else if(kind==='tank')Object.assign(base,{r:24,hp:100*scale,maxhp:100*scale,speed:45,dmg:15,xp:4,color:'#8fb7ff'});
  else Object.assign(base,{r:15,hp:25*scale,maxhp:25*scale,speed:rnd(68,93),dmg:9*(1+runDepth*0.2),xp:1,color:'#c65b7c'});
  enemies.push(base);
}

/* ---------- Conjuração por comportamento ---------- */
function castGroup(g){
  const m=supportMods(g);const col=g.element.color;
  const critC=P.crit+m.crit;
  const hit=(e,base,opts)=>{const crit=Math.random()*100<critC;
    hurtEnemy(e,groupDamage(g,base)*(crit?1.8:1),crit,Object.assign({dot:m.dot,knock:m.knock,leech:m.leech},opts||{}));};
  switch(g.behavior){
    case 'aura': case 'curse': return 2.5;
    case 'warcry': {const R=190*P.aoeMul*m.aoe;
      lines.push({nova:true,x:P.x,y:P.y,r:12,maxR:R,life:.35,color:col});
      for(const e of enemies)if(dist2(P,e)<R*R){e.slow=Math.max(e.slow,1.6);hit(e,13);}
      P.hp=Math.min(P.maxhp,P.hp+6);return 4.2/(P.castMul*m.speed);}
    case 'minion': {
      const want=clamp(2+Math.floor(g.level/2)+m.minionCount,2,9);
      const mine=minions.filter(x=>x.group===g).length;
      if(mine<want)minions.push({x:P.x+rnd(-46,46),y:P.y+rnd(-46,46),cd:0,r:11,group:g,color:col});
      return 1.1;}
    case 'totem': {
      const want=1+m.minionCount;
      if(totems.filter(t=>t.group===g).length<want)
        totems.push({x:P.x+rnd(-90,90),y:P.y+rnd(-90,90),cd:0,life:9*m.duration,group:g,color:col});
      return 2.6;}
    case 'trap': {
      traps.push({x:P.x+rnd(-130,130),y:P.y+rnd(-130,130),life:8*m.duration,group:g,color:col});
      if(traps.length>14)traps.shift();
      return 1.5/(P.castMul*m.speed);}
    case 'movement': {
      const t=nearest(P.x,P.y,520);if(!t)return 0.8;
      lines.push({x1:P.x,y1:P.y,x2:t.x,y2:t.y,life:.18,color:col});
      burst(t.x,t.y,col,14,190);
      for(const e of enemies)if(dist2(t,e)<120*120)hit(e,24);
      return 2.8/(P.castMul*m.speed);}
    case 'nova': {const R=(112+10*g.level)*P.aoeMul*m.aoe;
      lines.push({nova:true,x:P.x,y:P.y,r:12,maxR:R,life:.34,color:col});
      for(const e of enemies)if(dist2(P,e)<(R+e.r)*(R+e.r))hit(e,17);
      shake=Math.max(shake,2);return 2.3/(P.castMul*m.speed);}
    case 'melee': {const t=nearest(P.x,P.y,300);const ang=t?Math.atan2(t.y-P.y,t.x-P.x):0;
      const R=(128+8*g.level)*P.aoeMul*m.aoe;
      lines.push({arc:true,x:P.x,y:P.y,r:R,ang,life:.22,color:col});
      for(const e of enemies){const d=Math.sqrt(dist2(P,e));if(d>R+e.r)continue;
        let da=Math.abs(Math.atan2(e.y-P.y,e.x-P.x)-ang);if(da>Math.PI)da=2*Math.PI-da;
        if(da<1.25||d<62)hit(e,25);}
      return 0.85/(P.castMul*m.speed);}
    case 'meteor': {const t=nearest(P.x,P.y,640);if(!t)return 0.7;
      const R=(96+9*g.level)*P.aoeMul*m.aoe;
      zones.push({x:t.x,y:t.y,r:R,life:1.6*m.duration,tick:0,group:g,color:col});
      lines.push({nova:true,x:t.x,y:t.y,r:10,maxR:R,life:.3,color:col});
      for(const e of enemies)if(dist2(t,e)<(R+e.r)*(R+e.r))hit(e,22);
      return 1.7/(P.castMul*m.speed);}
    case 'beam': {const t=nearest(P.x,P.y,560);if(!t)return 0.5;
      lines.push({x1:P.x,y1:P.y-8,x2:t.x,y2:t.y,life:.16,color:col,width:5});
      hit(t,15);
      if(m.chain>0){const nx=nearest(t.x,t.y,220,new Set([t]));
        if(nx){lines.push({x1:t.x,y1:t.y,x2:nx.x,y2:nx.y,life:.16,color:col});hit(nx,10);}}
      return 0.42/(P.castMul*m.speed);}
    default: { // projectile
      const t=nearest(P.x,P.y,660);if(!t)return 0.5;
      const n=1+m.proj+P.extraProj;const baseA=Math.atan2(t.y-P.y,t.x-P.x);
      for(let i=0;i<n;i++){const a=baseA+(i-(n-1)/2)*0.15;
        projs.push({x:P.x,y:P.y-6,vx:Math.cos(a)*580,vy:Math.sin(a)*580,r:6,life:1.15,color:col,
          dmg:groupDamage(g,17),critC,pierce:m.pierce+(g.meta.tags.includes('Chaining')?0:0),
          chain:m.chain+(g.meta.tags.includes('Chaining')?1:0),fork:m.fork,dot:m.dot,knock:m.knock,leech:m.leech,hit:new Set()});}
      return 0.58/(P.castMul*m.speed);}
  }
}

/* ---------- Level up na run ---------- */
function levelUp(){
  P.lvl++;P.xp-=P.xpNext;P.xpNext=Math.round(6+P.lvl*4.2);
  const choices=[];
  const newActive=randomActiveName();
  choices.push({icon:'💎',tag:'Gema ativa',name:newActive,
    desc:(ACTIVE_MAP[newActive].tags.join(', '))+' — entra na run agora; no fim você pode levá-la pra próxima.',
    apply:()=>addActiveToRun(newActive)});
  const supName=randomSupportName();const sp=SUPPORT_MAP[supName];
  choices.push({icon:'◆',tag:'Suporte '+(sp?sp.color:''),name:supName,
    desc:'Soqueta na primeira ativa compatível com ligação livre.',
    apply:()=>socketSupport(supName)});
  const g=pick(groups);
  choices.push({icon:'⬆️',tag:'Subir gema',name:g.active+' → nível '+(g.level+1),
    desc:'Mais dano e efeito nessa ativa.',
    apply:()=>{g.level++;const lo=cur().loadout.find(x=>x.active===g.active);if(lo)lo.level=g.level;}});
  choices.push({icon:'❤️',tag:'Atributo',name:'Vitalidade',desc:'+28 de vida máxima e cura 28.',
    apply:()=>{P.maxhp+=28;P.hp=Math.min(P.maxhp,P.hp+28);}});
  choices.push({icon:'👢',tag:'Atributo',name:'Agilidade',desc:'+8% de velocidade e +32 de ímã de XP.',
    apply:()=>{P.speed*=1.08;P.magnet+=32;}});
  const picks=[];const copy=[...choices];
  while(picks.length<3&&copy.length)picks.push(copy.splice(irnd(0,copy.length-1),1)[0]);
  mode='levelup';
  showScreen('<h2>✦ NÍVEL '+P.lvl+' ✦</h2><p class="sub">Escolha uma pedra</p><div id="cards">'+
    picks.map((c,i)=>'<button class="card" data-act="levelchoice" data-id="'+i+'"><span class="icon">'+c.icon+'</span><span class="tag">'+esc(c.tag)+' · tecla '+(i+1)+'</span><h3>'+esc(c.name)+'</h3><p>'+esc(c.desc)+'</p></button>').join('')+'</div>');
  window._levelPicks=picks;
}
function addActiveToRun(name){
  if(!runFound.includes(name))runFound.push(name);
  if(groups.some(g=>g.active===name)){const g=groups.find(g=>g.active===name);g.level++;toast(name+' subiu de nível!');return;}
  groups.push(makeGroup(name,1,0,null,[]));
  save.shared.gemsSeen[name]=1;toast('💎 Nova ativa na run: '+name);
}
function socketSupport(name){
  save.shared.gemsSeen[name]=1;
  const ch=cur();
  const g=groups.find(g=>{
    if(!supportCompatible(name,g)||g.supports.length>=groupCapacityRun(g)-1)return false;
    if(!g.piece)return true; // ativa achada na run: grupo temporário
    const it=ch.gear[g.piece];if(!it)return true;
    const free=linkedSockets(it).slice(1+g.supports.length);
    return free.some(c=>socketFits(c,name));
  });
  if(g){g.supports.push(name);toast('◆ '+name+' → '+g.active);}
  else toast('◆ '+name+' ('+COLOR_PT[gemColor(name)]+') sem soquete ligado da cor livre agora');
  updateBuild();
}
function updateBuild(){
  $('build').innerHTML=groups.map(g=>{
    const cap=groupCapacityRun(g);let h='<div class="gemrow"><span class="socket skill">◆</span><span>'+esc(g.active)+' nv.'+g.level+(g.quality?' <span class="q-rare">q'+g.quality+'%</span>':'')+'</span>';
    for(let i=0;i<cap-1;i++){const sp=g.supports[i]?SUPPORT_MAP[g.supports[i]]:null;
      h+='<span class="link"></span><span class="socket '+(sp?'sup-'+sp.color:'empty')+'" title="'+esc(g.supports[i]||'soquete livre')+'">'+(sp?'◆':'·')+'</span>';}
    return h+'</div>';}).join('');
  $('skillsbar').innerHTML=groups.slice(0,6).map(g=>'<div class="skillslot">💎<small>'+esc(g.active)+'</small></div>').join('');
}
function updateFlasks(){
  const ch=cur();
  $('flasks').innerHTML=ch.flasks.map((f,i)=>'<div class="flask">'+f.icon+
    '<div class="fill" style="height:'+(f.charges/f.max*100)+'%;background:'+f.color+'"></div><span class="key">'+(i+1)+' · '+f.charges+'</span></div>').join('');
}
function useFlask(i){
  const ch=cur();const f=ch.flasks[i];if(!f||f.charges<=0||mode!=='playing')return;
  f.charges--;
  if(/Vida/.test(f.name))P.hp=Math.min(P.maxhp,P.hp+P.maxhp*0.38);
  else if(/Mana/.test(f.name))P.mana=P.maxmana;
  else if(/Quicksilver/.test(f.name)){P.speed*=1.14;setTimeout(()=>{if(P)P.speed/=1.14;},4000);}
  else if(/Granito/.test(f.name)){P.armor+=14;setTimeout(()=>{if(P)P.armor-=14;},5000);}
  else if(/Jade/.test(f.name)){P.hurtCd=Math.max(P.hurtCd,1.2);}
  burst(P.x,P.y,f.color,12,130);updateFlasks();
}
function dash(){if(P&&P.dashCd<=0){P.dashT=0.16;P.dashCd=2.1;burst(P.x,P.y,'#a98fd6',10,120);}}

/* ---------- Atualização da run ---------- */
function update(dt){
  time+=dt;scoreFrac+=dt*2.2*scoreMul();if(scoreFrac>=1){runScore+=Math.floor(scoreFrac);scoreFrac%=1;}
  if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').style.opacity=0;}
  let mx=(keys['d']||keys['arrowright']?1:0)-(keys['a']||keys['arrowleft']?1:0);
  let my=(keys['s']||keys['arrowdown']?1:0)-(keys['w']||keys['arrowup']?1:0);
  if(joy){const dx=joy.x-joy.sx,dy=joy.y-joy.sy,d=Math.hypot(dx,dy);if(d>14){mx=dx/d;my=dy/d;}}
  const ml=Math.hypot(mx,my);P.dashCd-=dt;P.hurtCd-=dt;
  if(ml>0){mx/=ml;my/=ml;P.face=mx<0?-1:mx>0?1:P.face;
    const sp=P.speed*(P.dashT>0?3.1:1);P.x+=mx*sp*dt;P.y+=my*sp*dt;}
  if(P.dashT>0)P.dashT-=dt;
  P.mana=Math.min(P.maxmana*(1-P.reserve),P.mana+14*dt);
  spawnT-=dt;
  const interval=clamp(1.15-time/160-(runTier-1)*0.08,0.15,1.15);
  if(spawnT<=0&&enemies.length<290){spawnT=interval;
    const r=Math.random();spawnEnemy(r<0.1+time/900?'tank':r<0.3?'fast':'chaser');
    if(time>75&&Math.random()<0.45)spawnEnemy('chaser');}
  eliteT-=dt;if(eliteT<=0){eliteT=48;spawnEnemy('elite');toast('⚠ Um elite se aproxima — dropa equipamento, currency e gema!');}
  bossT-=dt;if(bossT<=0){bossT=150;spawnEnemy('boss');toast('☠ O CHEFE CHEGOU');shake=6;}
  for(const g of groups){g.cd-=dt;
    if(g.cd<=0){const cd=castGroup(g);g.cd=cd;
      const m=supportMods(g);if(m.repeat>0&&g.behavior!=='minion'&&g.behavior!=='aura')setTimeout(()=>{if(mode==='playing')castGroup(g);},160);}}
  // projéteis
  for(const pr of projs){pr.x+=pr.vx*dt;pr.y+=pr.vy*dt;pr.life-=dt;
    for(const e of enemies){if(e.hp<=0||pr.hit.has(e))continue;
      if(dist2(pr,e)<(pr.r+e.r)*(pr.r+e.r)){pr.hit.add(e);
        const crit=Math.random()*100<pr.critC;
        hurtEnemy(e,pr.dmg*(crit?1.8:1),crit,{dot:pr.dot,knock:pr.knock,leech:pr.leech});
        if(pr.chain>0){const nx=nearest(e.x,e.y,210,pr.hit);
          if(nx){lines.push({x1:e.x,y1:e.y,x2:nx.x,y2:nx.y,life:.14,color:pr.color});
            hurtEnemy(nx,pr.dmg*0.65,false,{dot:pr.dot});pr.hit.add(nx);}}
        if(pr.fork>0){for(let i=0;i<2;i++){const a=Math.atan2(pr.vy,pr.vx)+(i?0.55:-0.55);
          projs.push(Object.assign({},pr,{vx:Math.cos(a)*540,vy:Math.sin(a)*540,life:0.7,fork:0,hit:new Set(pr.hit)}));}}
        if(pr.pierce>0)pr.pierce--;else pr.life=0;
        break;}}}
  projs=projs.filter(p=>p.life>0);
  // minions
  minions.forEach((mn,i)=>{const g=mn.group;const m=supportMods(g);
    const t=nearest(mn.x,mn.y,480);
    const tx=t?t.x:P.x+Math.cos(time*1.4+i*2.1)*66,ty=t?t.y:P.y+Math.sin(time*1.4+i*2.1)*66;
    const dx=tx-mn.x,dy=ty-mn.y,d=Math.hypot(dx,dy)||1;
    if(d>(t?30:6)){mn.x+=dx/d*272*dt;mn.y+=dy/d*272*dt;}
    mn.cd-=dt;
    if(t&&d<46&&mn.cd<=0){mn.cd=0.55;const crit=Math.random()*100<(P.crit+m.crit);
      hurtEnemy(t,groupDamage(g,11)*P.minionMul*m.minionDmg*(crit?1.8:1),crit,{dot:m.dot});}});
  // totems e armadilhas e zonas
  for(const t of totems){t.life-=dt;t.cd-=dt;
    if(t.cd<=0){const e=nearest(t.x,t.y,520);if(e){t.cd=0.8;const a=Math.atan2(e.y-t.y,e.x-t.x);
      projs.push({x:t.x,y:t.y-14,vx:Math.cos(a)*540,vy:Math.sin(a)*540,r:6,life:1.1,color:t.color,
        dmg:groupDamage(t.group,15),critC:P.crit,pierce:0,chain:0,fork:0,dot:0,knock:0,leech:0,hit:new Set()});}}}
  totems=totems.filter(t=>t.life>0);
  for(const tr of traps){tr.life-=dt;const e=nearest(tr.x,tr.y,74);
    if(e){tr.life=0;const R=118*P.aoeMul;lines.push({nova:true,x:tr.x,y:tr.y,r:10,maxR:R,life:.3,color:tr.color});
      for(const en of enemies)if(dist2(tr,en)<R*R)hurtEnemy(en,groupDamage(tr.group,26),false,{});}}
  traps=traps.filter(t=>t.life>0);
  for(const z of zones){z.life-=dt;z.tick-=dt;
    if(z.tick<=0){z.tick=0.4;for(const e of enemies)if(dist2(z,e)<z.r*z.r)hurtEnemy(e,groupDamage(z.group,7),false,{});}}
  zones=zones.filter(z=>z.life>0);
  // inimigos
  const curseSlow=groups.some(g=>g.behavior==='curse')?0.82:1;
  for(const e of enemies){if(e.hp<=0)continue;e.flash-=dt;
    if(e.dot>0){e.hp-=e.dot*dt;if(e.hp<=0&&!e.dead){hurtEnemy(e,0.01,false,{});continue;}}
    const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;
    const sp=e.speed*curseSlow*(e.slow>0?0.55:1);e.slow-=dt;
    e.x+=dx/d*sp*dt;e.y+=dy/d*sp*dt;
    if(d<e.r+P.r&&P.hurtCd<=0&&P.dashT<=0){
      P.hurtCd=0.5;const dmg=Math.max(1,(e.dmg-P.armor*0.55)*(1-clamp(P.res,0,75)/160));
      P.hp-=dmg;shake=Math.max(shake,3.5);burst(P.x,P.y,'#d63a3a',8,140);
      floater(P.x,P.y-26,'-'+Math.round(dmg),'#ff7a7a');
      if(P.hp<=0)return endRun(false);}}
  enemies=enemies.filter(e=>!e.dead&&dist2(e,P)<1700*1700);
  for(const gm of gems){const d2=dist2(gm,P);
    if(d2<P.magnet*P.magnet){const d=Math.sqrt(d2)||1;gm.x+=(P.x-gm.x)/d*440*dt;gm.y+=(P.y-gm.y)/d*440*dt;}
    if(d2<30*30){gm.got=true;P.xp+=gm.v;}}
  gems=gems.filter(g=>!g.got);
  if(P.xp>=P.xpNext&&mode==='playing')levelUp();
  // loot
  for(const l of loots){l.bob+=dt*3;const ld=Math.sqrt(dist2(l,P))||1;
    if(ld<120){l.x+=(P.x-l.x)/ld*290*dt;l.y+=(P.y-l.y)/ld*290*dt;}
    if(dist2(l,P)<44*44){l.got=true;pickup(l);}}
  loots=loots.filter(l=>!l.got);
  for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=0.92;p.vy*=0.92;p.life-=dt;}
  parts=parts.filter(p=>p.life>0);
  for(const f of floaters){f.y-=42*dt;f.life-=dt;}floaters=floaters.filter(f=>f.life>0);
  for(const l of lines){l.life-=dt;if(l.nova)l.r+=(l.maxR-l.r)*dt*14;}
  lines=lines.filter(l=>l.life>0);
  shake*=0.88;
  // HUD
  $('hint').style.display=settings.hints?'':'none';$('xpwrap').style.display=settings.xpbar?'':'none';
  $('topbar').innerHTML=(settings.clock?'<span>⏱ <b>'+fmtT(time)+'</b></span>':'')+'<span>Nível <b>'+P.lvl+'</b></span><span>☠ <b>'+kills+'</b></span><span>Tier <b>'+runTier+(runDepth?' · prof. '+(runDepth+1):'')+'</b></span><span>⭐ Score/XP <b>'+runScore.toLocaleString('pt-BR')+'</b></span><span>'+esc(cur().name)+'</span>';
  $('xpbar').style.width=clamp(P.xp/P.xpNext*100,0,100)+'%';
  $('lifefill').style.height=clamp(P.hp/P.maxhp*100,0,100)+'%';
  $('lifetext').innerHTML='<small>VIDA</small>'+Math.ceil(Math.max(0,P.hp))+'/'+P.maxhp;
  $('manafill').style.height=clamp(P.mana/P.maxmana*100,0,100)+'%';
  $('manatext').innerHTML='<small>MANA'+(P.reserve?' ('+Math.round(P.reserve*100)+'% reservada)':'')+'</small>'+Math.floor(P.mana)+'/'+P.maxmana;
  updateFlasks();
}
function pickup(l){
  const ch=cur();
  if(l.kind==='quality'){
    const g=groups.filter(x=>(x.quality||0)<GEM_QUALITY_MAX).sort((a,b)=>(a.quality||0)-(b.quality||0))[0];
    if(g){const before=g.quality||0;g.quality=clamp(before+l.amount,0,GEM_QUALITY_MAX);
      const lo=ch.loadout.find(x=>x.active===g.active);if(lo)lo.quality=g.quality;
      toast(l.tier.icon+' Melhoria de quality '+l.tier.label+': '+g.active+' '+before+'% → '+g.quality+'%');
      burst(P.x,P.y,'#f3d27a',22,200);updateBuild();}
    else{addScore(150);toast(l.tier.icon+' Quality no máximo em tudo: virou +score');}
  }
  else if(l.kind==='currency'){addCurrency(l.name,1);toast('🪙 '+l.name+' (×'+curCount(l.name)+' no baú)');}
  else if(l.kind==='gem'){
    save.shared.gemsSeen[l.name]=1;
    if(l.gemKind==='active')addActiveToRun(l.name);else socketSupport(l.name);
  }else if(l.kind==='item'){
    const it=l.item;
    if(it.rarity==='unique'&&!save.shared.uniques.includes(it.name))save.shared.uniques.push(it.name);
    if(ch.inventory.length<60){ch.inventory.push(it);toast('⚔ '+(it.identified?it.name:'Item não identificado')+' → inventário (I)');}
    else{save.shared.stashItems.push(it);toast('⚔ Inventário cheio: item foi pro baú');}
  }
  persist();
}
function bossChoice(){
  mode='bosschoice';const ch=cur();const xp=xpProgress(ch);
  const penalty=xp.level>=MAX_LEVEL?0:Math.min(xp.into,Math.round(xp.span*0.10));
  showScreen('<h2>☠ CHEFE DERROTADO ☠</h2>'+
    '<p class="sub">Score da run até aqui: <b style="color:#f3d27a">⭐ '+runScore.toLocaleString('pt-BR')+' de XP</b><br>'+
    esc(ch.name)+' nível '+xp.level+' · XP '+xp.pct+'% pro próximo nível</p>'+
    '<div id="cards">'+
    '<button class="card" data-act="bossend"><span class="icon">🏠</span><span class="tag">encerrar a run</span><h3>Bancar 100%</h3><p>Leva os '+runScore.toLocaleString('pt-BR')+' de XP inteiros, escolhe 1 gema ativa e volta seguro pro esconderijo.</p></button>'+
    '<button class="card" data-act="bosscontinue"><span class="icon">🔥</span><span class="tag">continuar · profundidade '+(runDepth+2)+'</span><h3>Arriscar por mais</h3><p>Monstros bem mais fortes, score valendo +40% a mais e outro chefe em ~2 min. Mas se morrer: perde <b>50% do score</b> e ainda <b>'+penalty.toLocaleString('pt-BR')+' de XP</b> do nível atual (punição de 10%, sem descer de nível).</p></button>'+
    '</div><p class="small">No começo vale empurrar fundo pra farmar XP. Perto do nível 100, cada morte dói — aí parar na hora certa é a jogada.</p>');
}
function endRun(alive,reason){
  if(runEnded)return;runEnded=true;
  const ch=cur();const before=charLevelOf(ch);ch.level=before;
  reason=reason||(alive?'portal':'death');
  const bankPct=reason==='boss'?1:reason==='portal'?0.75:0.5;
  const banked=Math.round(runScore*bankPct);
  const lost=runScore-banked;
  let penalty=0;
  if(reason==='death'&&before<MAX_LEVEL){
    const xp=xpProgress(ch);
    penalty=Math.min(xp.into,Math.round(xp.span*0.10));
    ch.charXP=Math.max(xpForLevel(before),(ch.charXP||0)-penalty);
  }
  ch.charXP=Math.min(xpForLevel(MAX_LEVEL),(ch.charXP||0)+banked);
  ch.level=charLevelOf(ch);
  if(ch.level>before)ch.points+=ch.level-before;
  const ascBefore=ascPointsForLevel(before);ch.ascPoints=ascPointsForLevel(ch.level);
  const ascUnlocked=ch.ascPoints>ascBefore;
  ch.best=Math.max(ch.best,Math.floor(time));
  if(bossesKilled>0&&runTier>=ch.tierUnlocked)ch.tierUnlocked=runTier+1;
  for(const g of groups){const lo=ch.loadout.find(x=>x.active===g.active);
    if(lo){lo.level=Math.max(lo.level,g.level);lo.quality=Math.max(lo.quality,g.quality);}}
  persist();
  mode='carry';const xp=xpProgress(ch);
  const candidates=[...new Set(runFound)]; // só pode levar gema que pegou na run
  let h='<h2 style="color:'+(alive?'#f3d27a':'#d63a3a')+'">'+(alive?'VOCÊ VOLTOU AO ESCONDERIJO':'VOCÊ CAIU')+'</h2>';
  h+='<p class="sub">Sobreviveu <b style="color:#f3d27a">'+fmtT(time)+'</b> no tier '+runTier+(runDepth?' · profundidade '+(runDepth+1):'')+' · '+kills+' abates · '+bossesKilled+' chefe(s)<br>'+
     '⭐ Score da run: <b style="color:#f3d27a">'+runScore.toLocaleString('pt-BR')+' XP</b> → bancou <b style="color:#7fe0a8">+'+banked.toLocaleString('pt-BR')+' XP</b>'+
     (lost?' · perdeu <b style="color:#ff7a7a">'+lost.toLocaleString('pt-BR')+'</b>':'')+
     (penalty?'<br>☠ Punição por morte: <b style="color:#ff7a7a">−'+penalty.toLocaleString('pt-BR')+' XP</b> do nível atual (10%, sem descer de nível)':'')+
     '<br>'+esc(ch.name)+' nível '+ch.level+(ch.level>=MAX_LEVEL?' (MÁXIMO)':' · XP '+xp.into.toLocaleString('pt-BR')+'/'+xp.span.toLocaleString('pt-BR')+' ('+xp.pct+'%)')+
     (ch.level>before?' — <b style="color:#f3d27a">subiu '+(ch.level-before)+' nível(is), +'+(ch.level-before)+' ponto(s) de passiva!</b>':'')+
     (ascUnlocked?'<br>🏛️ <b style="color:#f3d27a">'+(ch.asc?'Novos pontos de ascendência: '+ch.ascPoints+'/8!':'Você liberou a ASCENDÊNCIA! Escolha sua especialização no menu.')+'</b>':'')+
     '<br>Equipamento, currencies e loot foram mantidos.</p>';
  h+='<h3 style="margin-top:12px">💎 Leve 1 gema ativa que você pegou nesta run</h3>'+
     '<p class="sub">Só vale gema pega na run. Ela vai pra sua bolsa — no inventário você arrasta ela pro soquete do item que quiser. '+
     'Soquetadas agora ('+ch.loadout.length+'/3): '+ch.loadout.map(g=>esc(g.active)).join(', ')+'</p>'+
     (candidates.length?'<div id="cards">':'<p class="sub">Você não pegou nenhuma ativa nova nesta run.</p><div id="cards">');
  for(const name of candidates){
    const g=groups.find(x=>x.active===name);const meta=ACTIVE_MAP[name];
    const already=ch.loadout.some(x=>x.active===name);
    h+='<button class="card" data-act="carry" data-id="'+esc(name)+'"><span class="icon">💎</span><span class="tag">'+esc(meta.tags.slice(0,3).join(', '))+'</span><h3>'+esc(name)+'</h3><p>nível '+g.level+(g.quality?' · quality '+g.quality+'%':'')+(already?' — já está soquetada; levar sobe o nível/quality dela.':' — vai pra bolsa de gemas; arraste pro soquete no inventário.')+'</p></button>';
  }
  h+='</div><button class="btn smallbtn" data-act="carrynone">Não levar nenhuma</button>';
  showScreen(h);
}
function doCarry(name){
  const ch=cur();
  if(!runFound.includes(name)){ui.msg='Só pode levar gema que você pegou na run.';return renderMenu();}
  const g=groups.find(x=>x.active===name);
  const existing=ch.loadout.find(x=>x.active===name);
  if(existing){
    existing.level=Math.max(existing.level,(g?g.level:1))+1;
    existing.quality=Math.max(existing.quality||0,g?g.quality||0:0);
    ui.msg=name+' subiu para o nível '+existing.level+' (quality '+existing.quality+'%) já soquetada em '+SLOT_LABEL[existing.piece]+'.';
    persist();return renderHideout();
  }
  addGemToBag(ch,name,g?g.level:1,g?g.quality||0:0);
  ui.msg='💎 '+name+' foi pra sua bolsa de gemas. Arraste ela pro soquete do item que quiser.';
  persist();return renderHideout();
}

/* ---------- Desenho ---------- */
function draw(){
  ctx.fillStyle='#0a0812';ctx.fillRect(0,0,W,H);
  if(!P||mode==='menu'||mode==='creation')return;
  const camX=P.x-W/2+(shake?rnd(-shake,shake):0),camY=P.y-H/2+(shake?rnd(-shake,shake):0);
  ctx.strokeStyle='rgba(120,95,180,.13)';ctx.lineWidth=1;
  const gs=72,ox=-((camX%gs)+gs)%gs,oy=-((camY%gs)+gs)%gs;
  ctx.beginPath();
  for(let x=ox;x<W;x+=gs){ctx.moveTo(x,0);ctx.lineTo(x,H);}
  for(let y=oy;y<H;y+=gs){ctx.moveTo(0,y);ctx.lineTo(W,y);}
  ctx.stroke();
  const S=o=>({x:o.x-camX,y:o.y-camY});
  for(const z of zones){const p=S(z);ctx.globalAlpha=0.16;ctx.fillStyle=z.color;
    ctx.beginPath();ctx.arc(p.x,p.y,z.r,0,6.29);ctx.fill();ctx.globalAlpha=1;}
  for(const l of loots){const p=S(l),bob=Math.sin(l.bob)*4;ctx.textAlign='center';
    if(l.kind==='item'){const col=l.item.rarity==='unique'?'#ff9a3c':l.item.rarity==='rare'?'#f3d27a':l.item.rarity==='magic'?'#7fb2ff':'#ccc';
      ctx.fillStyle=col;ctx.globalAlpha=.28;ctx.fillRect(p.x-2,p.y-64+bob,4,64);ctx.globalAlpha=1;
      ctx.font='21px serif';ctx.fillText(SLOT_ICON[l.item.slot],p.x,p.y+bob);
      ctx.font='11px Georgia';ctx.fillStyle=col;ctx.fillText(l.item.identified?l.item.name:'Item não identificado',p.x,p.y+16+bob);}
    else if(l.kind==='currency'){ctx.font='19px serif';ctx.fillText('🪙',p.x,p.y+bob);
      ctx.font='11px Georgia';ctx.fillStyle='#d8b98a';ctx.fillText(l.name,p.x,p.y+15+bob);}
    else{ctx.font='19px serif';ctx.fillText('💎',p.x,p.y+bob);
      ctx.font='11px Georgia';ctx.fillStyle='#7fe0c8';ctx.fillText(l.name,p.x,p.y+15+bob);}}
  for(const gm of gems){const p=S(gm);ctx.fillStyle='#b78bff';
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.PI/4);ctx.fillRect(-4,-4,8,8);ctx.restore();}
  for(const tr of traps){const p=S(tr);ctx.font='19px serif';ctx.textAlign='center';ctx.fillText('🪤',p.x,p.y+6);}
  for(const t of totems){const p=S(t);ctx.font='27px serif';ctx.textAlign='center';ctx.fillText('🗿',p.x,p.y+9);}
  for(const l of lines){ctx.strokeStyle=l.color;ctx.globalAlpha=clamp(l.life*3,0,1);ctx.lineWidth=l.width||3;
    ctx.beginPath();
    if(l.nova){const p=S(l);ctx.arc(p.x,p.y,l.r,0,6.29);}
    else if(l.arc){const p=S(l);ctx.arc(p.x,p.y,l.r,l.ang-1.25,l.ang+1.25);}
    else{ctx.moveTo(l.x1-camX,l.y1-camY);ctx.lineTo(l.x2-camX,l.y2-camY);}
    ctx.stroke();ctx.globalAlpha=1;}
  for(const e of enemies){const p=S(e);if(p.x<-70||p.y<-70||p.x>W+70||p.y>H+70)continue;
    ctx.fillStyle=e.flash>0?'#ffffff':e.color;
    ctx.beginPath();ctx.arc(p.x,p.y,e.r,0,6.29);ctx.fill();
    ctx.fillStyle='rgba(0,0,0,.55)';
    ctx.beginPath();ctx.arc(p.x-e.r*0.32,p.y-e.r*0.15,e.r*0.14,0,6.29);ctx.arc(p.x+e.r*0.32,p.y-e.r*0.15,e.r*0.14,0,6.29);ctx.fill();
    if(e.elite||e.boss){ctx.strokeStyle=e.boss?'#ff5a3c':'#ffb03c';ctx.lineWidth=3;
      ctx.beginPath();ctx.arc(p.x,p.y,e.r+5,0,6.29);ctx.stroke();
      ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(p.x-e.r,p.y-e.r-15,e.r*2,6);
      ctx.fillStyle='#d63a3a';ctx.fillRect(p.x-e.r,p.y-e.r-15,e.r*2*clamp(e.hp/e.maxhp,0,1),6);}}
  ctx.font='23px serif';ctx.textAlign='center';
  for(const mn of minions){const p=S(mn);ctx.fillText('💀',p.x,p.y+8);}
  for(const pr of projs){const p=S(pr);
    const gr=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,14);
    gr.addColorStop(0,'#fff');gr.addColorStop(.4,pr.color);gr.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=gr;ctx.beginPath();ctx.arc(p.x,p.y,14,0,6.29);ctx.fill();}
  const pp=S(P);
  ctx.fillStyle='rgba(150,90,255,.25)';ctx.beginPath();ctx.arc(pp.x,pp.y,30,0,6.29);ctx.fill();
  ctx.font='34px serif';ctx.fillText(CLASS_ICON[cur().cls]||'🧙',pp.x,pp.y+12);
  if(P.dashCd<=0){ctx.strokeStyle='rgba(243,210,122,.8)';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(pp.x,pp.y,24,0,6.29);ctx.stroke();}
  for(const p of parts){ctx.globalAlpha=clamp(p.life*2,0,1);ctx.fillStyle=p.color;
    ctx.beginPath();ctx.arc(p.x-camX,p.y-camY,p.r,0,6.29);ctx.fill();}
  ctx.globalAlpha=1;ctx.font='bold 14px Georgia';ctx.textAlign='center';
  for(const f of floaters){ctx.globalAlpha=clamp(f.life*1.6,0,1);ctx.fillStyle=f.color;
    ctx.fillText(f.text,f.x-camX,f.y-camY);}
  ctx.globalAlpha=1;
  if(joy){ctx.strokeStyle='rgba(243,210,122,.6)';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(joy.sx,joy.sy,44,0,6.29);ctx.stroke();
    ctx.fillStyle='rgba(243,210,122,.7)';ctx.beginPath();ctx.arc(joy.x,joy.y,18,0,6.29);ctx.fill();}
}
let last=performance.now();
function loop(now){
  const dt=Math.min(0.033,(now-last)/1000);last=now;
  if(mode==='playing')update(dt);
  if(mode==='playing'||mode==='levelup'||mode==='paused')draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* ---------- Entrada e ações ---------- */
addEventListener('keydown',e=>{
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();
  keys[e.key.toLowerCase()]=true;
  if(e.key===' '&&mode==='playing')dash();
  if(mode==='playing'&&['1','2','3','4','5'].includes(e.key))useFlask(+e.key-1);
  if((e.key==='p'||e.key==='P'||e.key==='Escape')){
    if(mode==='playing'){mode='paused';
      showScreen('<h2>PAUSADO</h2><button class="btn" data-act="resume">Continuar</button>'+
      '<div class="row"><button class="btn smallbtn" data-act="portal">🌀 Portal Scroll — voltar ao esconderijo (mantém o loot)</button></div>');}
    else if(mode==='paused'){mode='playing';hideScreen();$('hud').style.display='block';}}
  if((e.key==='i'||e.key==='I')&&mode==='playing'){mode='paused';ui.msg='';renderHideoutPause();}
  if(mode==='levelup'&&['1','2','3'].includes(e.key)){
    const picks=window._levelPicks;if(picks&&picks[+e.key-1])chooseLevel(picks[+e.key-1]);}
});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
cv.addEventListener('pointerdown',e=>{joy={id:e.pointerId,sx:e.clientX,sy:e.clientY,x:e.clientX,y:e.clientY};});
addEventListener('pointermove',e=>{if(joy&&e.pointerId===joy.id){joy.x=e.clientX;joy.y=e.clientY;}});
addEventListener('pointerup',e=>{if(joy&&e.pointerId===joy.id)joy=null;});
addEventListener('pointercancel',()=>joy=null);
$('dashbtn').addEventListener('pointerdown',e=>{e.preventDefault();if(mode==='playing')dash();});
function renderHideoutPause(){
  renderHideout();
  const s=$('screen');
  s.innerHTML+='<button class="btn" data-act="resume">▶ Voltar pra run</button>';
}
function chooseLevel(c){
  c.apply();mode='playing';hideScreen();$('hud').style.display='block';updateBuild();
  if(P.xp>=P.xpNext)levelUp();
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');if(!el)return;
  const act=el.dataset.act,id=el.dataset.id;const ch=cur();
  ui.msg='';
  switch(act){
    case 'menu': renderMenu();break;
    case 'select': renderSelect();break;
    case 'options': renderOptions();break;
    case 'opttab': optTab=id;renderOptions();break;
    case 'opttoggle': settings[id]=!settings[id];renderOptions();break;
    case 'optsave': localStorage.setItem('pos-settings',JSON.stringify(settings));ui.msg='Opções salvas.';renderMenu();break;
    case 'playchar': if(save.characters.length)renderMenu();else renderCreation();break;
    case 'dologin': doLogin(false);break;
    case 'docreateaccount': doLogin(true);break;
    case 'logincreate': loginMode='create';renderLogin();break;
    case 'loginback': loginMode='login';renderLogin();break;
    case 'guestlogin': setSession({email:'',name:'Convidado',provider:'guest'},true);renderSelect();break;
    case 'googlelogin': googleLogin();break;
    case 'credits': renderLogin('Path of Survivor — declaração de amor de um fã ao Path of Exile. Feito por Bruno (Chromick) + Muse. Sem afiliação com a Grinding Gear Games.');break;
    case 'exitgame': renderLogin('Não há saída, exilado. Só a horda. (feche a aba se precisar)');break;
    case 'logout': setSession(null,false);loginMode='login';renderLogin();break;
    case 'savetransfer': renderSaveTransfer();break;
    case 'copysave': {const t=$('saveexport');t.select();
      const done=()=>{ui.msg='Código copiado! Cola ele na tela de importar do outro lugar.';renderSaveTransfer();};
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t.value).then(done).catch(()=>{try{document.execCommand('copy');}catch(e){}done();});
      else{try{document.execCommand('copy');}catch(e){}done();}
      break;}
    case 'importsave': {const r=importSaveCode($('saveimport').value);ui.msg=r.msg;
      if(r.ok)renderMenu();else renderSaveTransfer();break;}
    case 'creation': renderCreation();break;
    case 'createcls': ui.createCls=id;renderCreation();break;
    case 'createasc': ui.createAsc=id;renderCreation();break;
    case 'docreate': {
      const name=(ui.createName||'').trim()||'Exilado';
      const nc=newCharacter(name,ui.createCls);
      save.characters.push(nc);save.currentId=nc.id;ui.tier=1;persist();
      ui.msg='Personagem criado: '+name+', '+nc.cls+'. Gema inicial: '+STARTER_GEM[nc.cls]+'. Ascendência só no nível 33.';
      renderMenu();break;}
    case 'selchar': save.currentId=id;persist();renderMenu();break;
    case 'tier': ui.tier=+id;renderMenu();break;
    case 'start': newRun(ui.tier);break;
    case 'hideout': renderHideout();break;
    case 'loadout': renderLoadout();break;
    case 'ascension': renderAscension();break;
    case 'chooseasc':
      if(ch.level<ASC_LEVELS[0]){ui.msg='Ascendência só a partir do nível 33.';renderAscension();break;}
      ch.asc=id;ch.ascPoints=ascPointsForLevel(ch.level);
      ui.msg='🏛️ '+ch.name+' ascendeu como '+id+' ('+ch.ascPoints+'/8 pontos)!';
      persist();renderAscension();break;
    case 'tree': renderTree();break;
    case 'respec': ch.passives=[];persist();ui.msg='Árvore resetada. Pontos de volta.';renderTree();break;
    case 'tab': ui.tab=id;renderHideout();break;
    case 'togglecurr': ui.showAllCurr=!ui.showAllCurr;renderHideout();break;
    case 'selitem': ui.selItem=id;renderHideout();if(mode==='paused')renderHideoutPause();break;
    case 'selcurr': ui.selCurrency=ui.selCurrency===id?null:id;renderHideout();break;
    case 'applycurr': {
      const name=ui.selCurrency;const sel=ui.selItem?findItem(ui.selItem):null;
      if(curCount(name)<=0){ui.msg='Você não tem '+name+'.';renderHideout();break;}
      const r=applyCurrency(name,sel?sel.item:null);
      if(r.ok){addCurrency(name,-1);persist();}
      ui.msg=r.msg;renderHideout();break;}
    case 'equip': {const sel=findItem(ui.selItem);if(!sel)break;
      const slot=sel.item.slot.startsWith('ring')?(ch.gear.ring1&&!ch.gear.ring2?'ring2':'ring1'):sel.item.slot;
      const old=ch.gear[slot];
      ch.inventory=ch.inventory.filter(i=>i.id!==sel.item.id);
      sel.item.slot=slot;ch.gear[slot]=sel.item;
      if(old)ch.inventory.push(old);
      persist();ui.msg='Equipado: '+itemTitle(sel.item);renderHideout();break;}
    case 'unequip': {const sel=findItem(ui.selItem);if(!sel)break;
      delete ch.gear[sel.item.slot];ch.inventory.push(sel.item);persist();renderHideout();break;}
    case 'tostash': {const sel=findItem(ui.selItem);if(!sel)break;
      ch.inventory=ch.inventory.filter(i=>i.id!==sel.item.id);
      save.shared.stashItems.push(sel.item);persist();renderHideout();break;}
    case 'toinv': {const sel=findItem(ui.selItem);if(!sel)break;
      save.shared.stashItems=save.shared.stashItems.filter(i=>i.id!==sel.item.id);
      ch.inventory.push(sel.item);persist();renderHideout();break;}
    case 'sell': {const sel=findItem(ui.selItem);if(!sel)break;
      const it=sel.item;
      ch.inventory=ch.inventory.filter(i=>i.id!==it.id);
      save.shared.stashItems=save.shared.stashItems.filter(i=>i.id!==it.id);
      if(ch.gear[it.slot]&&ch.gear[it.slot].id===it.id)delete ch.gear[it.slot];
      const gain=it.rarity==='unique'?'Chaos Orb':it.rarity==='rare'?'Orb of Alchemy':'Orb of Alteration';
      addCurrency(gain,it.rarity==='rare'?2:1);ui.selItem=null;persist();
      ui.msg='Vendido por '+gain+'.';renderHideout();break;}
    case 'buy': {const price=+el.dataset.price;
      if(curCount('Chaos Orb')<price){ui.msg='Chaos insuficiente.';}
      else{addCurrency('Chaos Orb',-price);addCurrency(id,1);persist();ui.msg='Comprou '+id+'.';}
      renderHideout();break;}
    case 'opencard': {
      if(save.shared.cards>0)save.shared.cards--;
      else if(curCount('Stacked Deck')>0)addCurrency('Stacked Deck',-1);
      else{ui.msg='Sem cartas nem Stacked Deck.';renderHideout();break;}
      const r=Math.random();
      if(r<0.55){const n=weightedDrop();addCurrency(n,irnd(1,3));ui.msg='A carta virou currency: '+n;}
      else if(r<0.8){save.shared.maps.push({tier:irnd(1,Math.max(1,ch.tierUnlocked))});ui.msg='A carta virou um mapa!';}
      else{const it=rollItem(6);ch.inventory.push(it);ui.msg='A carta virou equipamento: '+itemTitle(it);}
      persist();renderHideout();break;}
    case 'usemap': {const m=save.shared.maps.splice(+id,1)[0];persist();
      if(m)newRun(m.tier);break;}
    case 'removegem': {const g=ch.loadout.splice(+id,1)[0];if(g)addGemToBag(ch,g.active,g.level,g.quality);persist();renderLoadout();break;}
    case 'selgem': ui.selGem=ui.selGem===id?null:id;renderHideout();break;
    case 'gemsocket':
      if(ui.selGem){assignGemToPiece(ui.selGem,id);renderHideout();}
      else{const lo=ch.loadout.find(g=>g.piece===id);if(lo){ui.selGem=lo.active;ui.msg=lo.active+' selecionada — clique num soquete pra mover, ou arraste.';renderHideout();}}
      break;
    case 'prismgem': {const g=ch.loadout[+id];
      if(!g)break;
      if((g.quality||0)>=GEM_QUALITY_MAX){ui.msg=g.active+' já está com quality máxima ('+GEM_QUALITY_MAX+'%).';}
      else if(curCount("Gemcutter's Prism")<=0){ui.msg="Sem Gemcutter's Prism no baú — dropa na run e no Merchant's.";}
      else{addCurrency("Gemcutter's Prism",-1);g.quality=(g.quality||0)+1;ui.msg=g.active+' agora tem quality '+g.quality+'%.';}
      persist();renderLoadout();break;}
    case 'levelchoice': {const picks=window._levelPicks;if(picks&&picks[+id])chooseLevel(picks[+id]);break;}
    case 'carry': doCarry(id);break;
    case 'carryreplace': {const name=el.dataset.name;const g=groups.find(x=>x.active===name);
      ch.loadout[+id]={piece:ch.loadout[+id].piece,active:name,level:g?g.level:1,quality:g?g.quality:0};
      ui.msg=name+' entrou no seu início.';persist();renderMenu();break;}
    case 'carrynone': renderMenu();break;
    case 'resume': mode='playing';hideScreen();$('hud').style.display='block';break;
    case 'portal': endRun(true,'portal');break;
    case 'bossend': endRun(true,'boss');break;
    case 'bosscontinue': runDepth++;bossT=120;eliteT=Math.min(eliteT,25);
      P.hp=Math.min(P.maxhp,P.hp+P.maxhp*0.25);
      ch.flasks.forEach(f=>f.charges=Math.min(f.max,f.charges+1));
      mode='playing';hideScreen();$('hud').style.display='block';
      toast('🔥 Profundidade '+(runDepth+1)+' — score +40%, monstros mais fortes. Não morre!');
      break;
  }
});
if(session){setSession(session,true);renderSelect();}else renderLogin();
