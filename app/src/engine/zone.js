// VITRAL NEGRO — ARPG isométrico campanha+mapas (refatoração 2027-01-01).
// Zona finita explorável: packs posicionados, elite guarda a porta, chefe
// no fim, portal de saída. Sem horda infinita, sem skill automática, sem
// level-up 1-de-3, sem score/banking. Lógica pura/testável; Zone.jsx renderiza.
import {actInfo,monsterLevelFor,ilvlCapFor,mapFx,ACTIVE_MAP,syncLoadout,bonuses,
  charXpForKill,ENEMY_TUNING,enemyHpMul,enemyDamageMul,enemySpeedMul,clamp} from './engine.js';
import {screenDirToWorld} from './iso.js';
import {newResonance,resonanceGain,resonanceDecay,resonanceReady,resonanceSpend,signatureFor} from './echo.js';

export const TILE=72;
// Layout finito da fatia (campanha e mapas reusam com escala/modificadores).
// # parede · S entrada/waypoint · a-g packs · E elite · D porta do chefe
// B chefe · P portal de saída (atrás do chefe)
export const ZONE_LAYOUT=[
'##########################################',
'#........#..........#..........#.........#',
'#........#..........#..........#.........#',
'#..S.....d....a.....d....c.....D....B....#',
'#........#..........#..........#.........#',
'#........#....b.....#....d.....#....P....#',
'####.########.##########.#################',
'#..........#............#................#',
'#....e.....#.....f......#.......g........#',
'#..........d............d........E.......#',
'#..........#............#................#',
'##########################################',
];
export const ZONE_W=ZONE_LAYOUT[0].length, ZONE_H=ZONE_LAYOUT.length;
const PACKS={a:['chaser','chaser','fast'],b:['chaser','tank','fast'],c:['fast','fast','chaser','tank'],
  d:['chaser','chaser','tank'],e:['fast','chaser','chaser'],f:['tank','fast','fast'],g:['chaser','tank','fast','chaser']};
export function tileAt(tx,ty){return (ZONE_LAYOUT[ty]&&ZONE_LAYOUT[ty][tx])||'#';}
export function isWallTile(tx,ty,doorOpen){
  const t=tileAt(tx,ty); if(t==='#')return true;
  if(t==='D'&&!doorOpen)return true; return false;}
export function collides(x,y,r,doorOpen){
  const x0=Math.floor((x-r)/TILE),x1=Math.floor((x+r)/TILE);
  const y0=Math.floor((y-r)/TILE),y1=Math.floor((y+r)/TILE);
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){
    if(!isWallTile(tx,ty,doorOpen))continue;
    const nx=clamp(x,tx*TILE,tx*TILE+TILE),ny=clamp(y,ty*TILE,ty*TILE+TILE);
    if((x-nx)**2+(y-ny)**2<r*r)return true;}
  return false;}
function moveCircle(o,dx,dy,r,doorOpen){
  if(!collides(o.x+dx,o.y,r,doorOpen))o.x+=dx;
  if(!collides(o.x,o.y+dy,r,doorOpen))o.y+=dy;}

export function skillKindFor(name){
  const tags=(ACTIVE_MAP[name]?.tags)||[];
  if(tags.includes('Projectile'))return'projectile';
  if(tags.includes('Nova')||tags.includes('Slam'))return'nova';
  if(tags.includes('Melee')||tags.includes('Strike'))return'cone';
  if(tags.includes('AoE'))return'nova';
  return'bolt';}
export function skillElementFor(name){
  const tags=(ACTIVE_MAP[name]?.tags)||[];
  for(const e of['Fire','Cold','Lightning','Chaos'])if(tags.includes(e))return e.toLowerCase();
  return'physical';}
export const ELEMENT_COLOR={fire:'#ff8a3c',cold:'#7fd8ff',lightning:'#a8d8ff',chaos:'#b78bff',physical:'#e8dfc9'};
// Skills manuais a partir das gemas equipadas: suporte ligado aumenta dano
// e custo. Barra: clique (principal) + Q/R/T (W é movimento WASD).
export const SKILL_KEYS=['Clique','Q','R','T'];
export function buildSkills(ch){
  const b=bonuses(ch);
  return syncLoadout(ch).slice(0,4).map((g,i)=>{
    const kind=skillKindFor(g.active);
    return{index:i,name:g.active,supports:g.supports,kind,element:skillElementFor(g.active),
      color:ELEMENT_COLOR[skillElementFor(g.active)],key:SKILL_KEYS[i],
      damage:Math.round((16+(ch.level||1)*2.2+b.dmg*0.55)*(1+g.supports.length*0.22+g.quality*0.015)),
      manaCost:5+g.supports.length*2,cooldown:kind==='nova'?0.85:kind==='cone'?0.5:0.42,cd:0};});}

export function createZone(sel,ch,opts={}){
  const rng=opts.rng||Math.random;
  const isMap=sel?.kind==='map';
  const diff=isMap?10+clamp(sel.tier||1,1,16)*0.7:clamp(sel?.act||1,1,10);
  const fx=mapFx(opts.mapMods||sel?.mapMods||[]);
  const b=bonuses(ch);
  const maxHp=Math.round(130+(ch.level||1)*9+b.life);
  const maxMana=Math.round(70+(ch.level||1)*3+b.mana);
  const st={sel,isMap,diff,monsterLevel:monsterLevelFor(sel),ilvl:ilvlCapFor(sel),fx,
    title:isMap?'Mapa Tier '+(sel.tier||1):'Ato '+actInfo(sel?.act).act+' · '+actInfo(sel?.act).name,
    bossName:isMap?'Guardião do Mapa':actInfo(sel?.act).boss,
    time:0,doorOpen:false,bossDead:false,eliteDead:false,ended:null,kills:0,xpGain:0,
    resonance:newResonance(),signature:signatureFor(ch.cls),echoFx:[],
    player:{x:0,y:0,r:20,hp:maxHp,maxHp,mana:maxMana,maxMana,face:1,
      speed:245*(1+(b.speed||0)/100),dashCd:0,flaskFx:{},hurtT:0},
    skills:buildSkills(ch),enemies:[],projectiles:[],loot:[],floaters:[],events:[],
    start:null,waypoint:null,portal:null,boss:null,elite:null,rng};
  const hpMul=enemyHpMul(diff,0,0)*(1+fx.enemyLife/100);
  const dmgMul=enemyDamageMul(diff,0)*(1+fx.enemyDmg/100);
  const spdMul=enemySpeedMul(diff)*(1+fx.enemySpeed/100);
  let id=1;
  const mk=(kind,x,y,extra={})=>{
    const t=ENEMY_TUNING[kind];
    const e={id:id++,kind,x,y,r:kind==='boss'?34:kind==='elite'?27:kind==='tank'?24:19,
      hp:Math.round((kind==='boss'?620*(1+(diff-1)*0.55):kind==='elite'?240*(1+(diff-1)*0.5):t.hp*hpMul)*(kind==='boss'?1+fx.bossLife/100:1)),
      dmg:t.dmg*dmgMul*(kind==='boss'?1+fx.bossDmg/100:1),
      speed:(Array.isArray(t.speed)?(t.speed[0]+t.speed[1])/2:t.speed)*spdMul,
      atkCd:t.atkCd,atkT:0,aggro:false,dead:false,homeX:x,homeY:y,...extra};
    e.maxHp=e.hp;st.enemies.push(e);return e;};
  for(let ty=0;ty<ZONE_H;ty++)for(let tx=0;tx<ZONE_W;tx++){
    const c=ZONE_LAYOUT[ty][tx],x=tx*TILE+TILE/2,y=ty*TILE+TILE/2;
    if(c==='S'){st.player.x=x;st.player.y=y;st.start={x,y};st.waypoint={x,y:y-40};}
    else if(c==='P')st.portal={x,y};
    else if(c==='E')st.elite=mk('elite',x,y,{name:'Cavaleiro do Vitral Partido'});
    else if(c==='B')st.boss=mk('boss',x,y,{name:st.bossName});
    else if(PACKS[c])PACKS[c].forEach((kind,i)=>{
      const a=i/PACKS[c].length*Math.PI*2;
      mk(kind,x+Math.cos(a)*46,y+Math.sin(a)*40,{pack:c});});}
  if(fx.pack>0){ // modificador de mapa: pack extra posicionado, não spawn contínuo
    const c=st.enemies.find(e=>e.pack==='c');
    if(c)for(let i=0;i<Math.min(6,fx.pack);i++)mk('chaser',c.homeX+((i%3)-1)*52,c.homeY+(Math.floor(i/3)-0.5)*52,{pack:'extra'});}
  st.objective=objectiveText(st);
  return st;}
export function objectiveText(st){
  if(st.ended==='death')return'Você caiu — volte ao refúgio.';
  if(st.bossDead)return'Chefe derrotado — cate o loot e saia pelo portal.';
  if(st.eliteDead)return'Porta aberta — derrote '+st.bossName+'.';
  return'Atravesse a catedral: derrote o elite pra abrir a porta do chefe.';}

function dropLoot(st,e){
  const r=st.rng(),q=1+st.fx.quantity/100;
  if(e.kind==='boss'){
    st.loot.push({x:e.x-30,y:e.y+24,kind:'item',label:'Item do chefe',rarity:'rare'});
    st.loot.push({x:e.x+30,y:e.y+24,kind:'currency',name:'Chaos Orb',count:2,label:'Chaos Orb ×2',rarity:'currency'});
    if(st.isMap)st.loot.push({x:e.x,y:e.y+52,kind:'map',label:'Mapa Tier '+Math.min(16,(st.sel.tier||1)+1),tier:Math.min(16,(st.sel.tier||1)+1),rarity:'currency'});
  }else if(e.kind==='elite'){
    st.loot.push({x:e.x,y:e.y+30,kind:'item',label:'Item do elite',rarity:'magic'});
    st.loot.push({x:e.x+34,y:e.y+18,kind:'currency',name:'Orb of Alchemy',count:1,label:'Orb of Alchemy',rarity:'currency'});
  }else if(r<0.16*q)st.loot.push({x:e.x,y:e.y+18,kind:'currency',name:'Orb of Transmutation',count:1,label:'Orb of Transmutation',rarity:'currency'});
  else if(r<0.22*q)st.loot.push({x:e.x,y:e.y+18,kind:'item',label:'Item',rarity:st.rng()<0.25?'rare':'magic'});}
function killEnemy(st,e,cb){
  if(e.dead)return;e.dead=true;e.hp=0;st.kills++;
  const xp=charXpForKill(e.kind,st.monsterLevel,cb?.charLevel||1)*8; // zona finita: XP por kill maior que horda
  st.xpGain+=xp;resonanceGain(st.resonance,e.kind==='boss'?'boss':e.kind==='elite'?'elite':'kill',st.time);
  dropLoot(st,e);cb?.onKill?.(e,xp);
  if(e===st.elite){st.eliteDead=true;st.doorOpen=true;st.events.push('O elite caiu — a porta do chefe se abriu.');}
  if(e===st.boss){st.bossDead=true;st.events.push(st.bossName+' derrotado — portal aberto atrás dele.');}
  st.objective=objectiveText(st);}
function damageEnemy(st,e,dmg,cb){
  if(e.dead)return;e.hp-=dmg;e.aggro=true;
  st.floaters.push({x:e.x,y:e.y-34,text:Math.round(dmg),t:0.8,color:'#ffe9a8'});
  if(e.hp<=0)killEnemy(st,e,cb);}
export function castSkill(st,index,aim,cb){
  const sk=st.skills[index];if(!sk||st.ended)return{ok:false,reason:'sem-skill'};
  if(sk.cd>0)return{ok:false,reason:'cooldown'};
  if(st.player.mana<sk.manaCost)return{ok:false,reason:'mana'};
  st.player.mana-=sk.manaCost;sk.cd=sk.cooldown;
  const dx=aim.x-st.player.x,dy=aim.y-st.player.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
  st.player.face=ux>=0?1:-1;
  if(sk.kind==='projectile'||sk.kind==='bolt'){
    st.projectiles.push({x:st.player.x+ux*26,y:st.player.y+uy*26,vx:ux*620,vy:uy*620,
      dmg:sk.damage,color:sk.color,r:9,t:1.1,from:'player'});}
  else{
    const radius=sk.kind==='nova'?150:125;
    st.echoFx.push({x:st.player.x,y:st.player.y,r:radius,t:0.28,color:sk.color,kind:sk.kind,ux,uy});
    for(const e of st.enemies){if(e.dead)continue;
      const ex=e.x-st.player.x,ey=e.y-st.player.y,ed=Math.hypot(ex,ey);
      if(ed>radius+e.r)continue;
      if(sk.kind==='cone'&&ed>1&&(ex/ed)*ux+(ey/ed)*uy<0.35)continue;
      damageEnemy(st,e,sk.damage,cb);}}
  return{ok:true,skill:sk};}
export function unleashEchoZone(st,cb){
  if(st.ended||!resonanceReady(st.resonance))return{ok:false,reason:'ressonancia'};
  resonanceSpend(st.resonance);
  const dmg=60+Math.max(0,...st.skills.map(s=>s.damage))*1.6;
  st.echoFx.push({x:st.player.x,y:st.player.y,r:230,t:0.6,color:st.signature.color,kind:'echo'});
  for(const e of st.enemies)if(!e.dead&&Math.hypot(e.x-st.player.x,e.y-st.player.y)<230+e.r)
    damageEnemy(st,e,dmg,cb);
  st.events.push('Eco: '+st.signature.name);
  return{ok:true,damage:dmg};}
export function useFlaskZone(st,ch,index){
  const f=ch.flasks?.[index];if(!f||st.ended)return{ok:false,reason:'sem-frasco'};
  if((f.charges||0)<(f.useCost||10))return{ok:false,reason:'cargas'};
  f.charges-=f.useCost;const p=st.player;
  if(f.flaskKind==='life')p.hp=Math.min(p.maxHp,p.hp+p.maxHp*0.4*(f.effectMul||1));
  else if(f.flaskKind==='mana')p.mana=Math.min(p.maxMana,p.mana+p.maxMana*0.45*(f.effectMul||1));
  else p.flaskFx[f.flaskKind]=f.duration||4;
  return{ok:true,flask:f};}
export function nearestInteract(st){
  const p=st.player;let best=null,bd=95;
  for(const l of st.loot){const d=Math.hypot(l.x-p.x,l.y-p.y);if(d<bd){bd=d;best={type:'loot',loot:l,label:'Pegar '+l.label};}}
  if(st.portal&&st.bossDead&&Math.hypot(st.portal.x-p.x,st.portal.y-p.y)<95)
    best={type:'portal',label:'Sair pelo portal'};
  if(st.waypoint&&Math.hypot(st.waypoint.x-p.x,st.waypoint.y-p.y)<80)
    best={type:'waypoint',label:'Waypoint — voltar ao refúgio'};
  return best;}
export function interact(st,cb){
  const it=nearestInteract(st);if(!it)return{ok:false};
  if(it.type==='loot'){st.loot.splice(st.loot.indexOf(it.loot),1);cb?.onLoot?.(it.loot);
    return{ok:true,...it};}
  st.ended=it.type==='portal'?'complete':'waypoint';
  return{ok:true,...it};}
export function deathPenaltyXP(ch,xpForLevelFn){
  const lvl=ch.level||1;if(lvl<=1)return 0;
  const base=xpForLevelFn(lvl),next=xpForLevelFn(Math.min(100,lvl+1));
  return Math.min(Math.max(0,(ch.charXP||0)-base),Math.round((next-base)*0.10));}

export function updateZone(st,input,dt,cb){
  if(st.ended)return st;
  st.time+=dt;const p=st.player;
  resonanceDecay(st.resonance,st.time,dt);
  for(const sk of st.skills)sk.cd=Math.max(0,sk.cd-dt);
  p.dashCd=Math.max(0,p.dashCd-dt);p.hurtT=Math.max(0,p.hurtT-dt);
  for(const k in p.flaskFx){p.flaskFx[k]-=dt;if(p.flaskFx[k]<=0)delete p.flaskFx[k];}
  p.mana=Math.min(p.maxMana,p.mana+dt*(5+p.maxMana*0.035));
  // movimento WASD = direção de tela, convertida pra mundo iso
  const mx=(input.right?1:0)-(input.left?1:0),my=(input.down?1:0)-(input.up?1:0);
  if(mx||my){const w=screenDirToWorld(mx,my);
    const sp=p.speed*(p.flaskFx.quicksilver?1.4:1)*(input.dash&&p.dashCd<=0?2.1:1);
    if(input.dash&&p.dashCd<=0)p.dashCd=1.6;
    moveCircle(p,w.x*sp*dt,w.y*sp*dt,p.r,st.doorOpen);p.face=mx>=0?1:-1;p.moving=true;}
  else p.moving=false;
  // projéteis
  for(const pr of st.projectiles){pr.t-=dt;pr.x+=pr.vx*dt;pr.y+=pr.vy*dt;
    if(collides(pr.x,pr.y,4,st.doorOpen))pr.t=0;
    if(pr.from==='player'){for(const e of st.enemies){
      if(!e.dead&&Math.hypot(e.x-pr.x,e.y-pr.y)<e.r+pr.r){damageEnemy(st,e,pr.dmg,cb);pr.t=0;break;}}}
    else if(Math.hypot(p.x-pr.x,p.y-pr.y)<p.r+pr.r){hurtPlayer(st,pr.dmg,cb);pr.t=0;}}
  st.projectiles=st.projectiles.filter(pr=>pr.t>0);
  // inimigos: packs posicionados, aggro por proximidade — sem spawn contínuo
  for(const e of st.enemies){if(e.dead)continue;
    const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy);
    if(!e.aggro&&d<330)e.aggro=true;
    e.atkT-=dt;
    if(!e.aggro)continue;
    const ranged=e.kind==='fast';
    const want=ranged?230:e.r+p.r+8;
    if(d>want)moveCircle(e,dx/d*e.speed*dt,dy/d*e.speed*dt,e.r,st.doorOpen);
    else if(e.atkT<=0){e.atkT=e.atkCd;
      if(ranged)st.projectiles.push({x:e.x,y:e.y,vx:dx/d*360,vy:dy/d*360,dmg:e.dmg*0.7,color:'#c1273a',r:7,t:1.4,from:'enemy'});
      else hurtPlayer(st,e.dmg,cb);}}
  for(const f of st.floaters)f.t-=dt;
  st.floaters=st.floaters.filter(f=>f.t>0);
  for(const f of st.echoFx)f.t-=dt;
  st.echoFx=st.echoFx.filter(f=>f.t>0);
  return st;}
function hurtPlayer(st,dmg,cb){
  const p=st.player;if(st.ended)return;
  const mitigated=dmg*(p.flaskFx.granite?0.55:1)*(p.flaskFx.jade&&st.rng()<0.3?0:1);
  p.hp-=mitigated;p.hurtT=0.25;
  st.floaters.push({x:p.x,y:p.y-44,text:Math.round(mitigated),t:0.8,color:'#ff8a7a'});
  if(p.hp<=0){p.hp=0;st.ended='death';st.objective=objectiveText(st);cb?.onDeath?.();}}
export function zoneSnapshot(st){
  return{title:st.title,objective:st.objective,kills:st.kills,total:st.enemies.length,
    alive:st.enemies.filter(e=>!e.dead).length,doorOpen:st.doorOpen,bossDead:st.bossDead,
    ended:st.ended,hp:Math.ceil(st.player.hp),maxHp:st.player.maxHp,
    mana:Math.floor(st.player.mana),maxMana:st.player.maxMana,
    resonance:Math.floor(st.resonance.value),echoReady:resonanceReady(st.resonance),
    signature:st.signature.name,skills:st.skills.map(s=>({name:s.name,key:s.key,cd:s.cd,manaCost:s.manaCost,supports:s.supports}))};}
