/* Run engine — mecânicas da run (horda, gemas, drops, chefe, score/XP).
   UI/HUD vivem em React; aqui só callbacks. */
import {ACTIVES,SUPPORTS,cur,persist,getSave,bonuses,parseEffectBonus,ACTIVE_MAP,SUPPORT_MAP,COLOR_PT,
 GEM_QUALITY_MAX,addGemToBag,MAX_LEVEL,xpForLevel,charLevelOf,xpProgress,addCurrency,
 ascPointsForLevel,gemColor,socketFits,linkedSockets,curCount,rollItem,SLOT_LABEL,addToInventory,syncLoadout,trySocketGemInRun,linkGroups,gemDestinations,charXpForKill,
 rnd,irnd,pick,clamp,dist2,fmtT,esc,groupCapacity,CLASS_ICON,SLOT_ICON,ACTS,actInfo,mapsUnlocked,gemCapFor,monsterLevelFor,ilvlCapFor,runLabel,discoverGem,gemMinAct,entityKindForGem,entityStats,rollMapItem,mapFx,mapModLabels,atlasBonuses,LABS,labUnlocked,ascPointsOf,pantheonFx,resistances,defenses,armorReduction,evadeChance,auraInfo,ENEMY_TUNING,enemyDamageMul,enemySpeedMul,enemyHpMul,createSpatialGrid} from './engine.js';
import {vfxFor,burstFx,trailFx,drawParticle,drawProjectileShape,drawLineFx,drawZoneFx} from './vfx.js';
import {sfx} from './audio.js';
import {lowSpec} from './skills-low.js';
const save=new Proxy({},{get:(_,k)=>getSave()[k],set:(_,k,v)=>{getSave()[k]=v;return true;}});
let mode='menu';let ctx=null,W=960,H=600;
let cb={};
export function initRun(canvas,callbacks){ctx=canvas.getContext('2d');W=canvas.width;H=canvas.height;cb=callbacks||{};}
export function setMode(m){mode=m;}
export function getMode(){return mode;}
export function snapshot(){const ch=cur();return{P:P&&{hp:P.hp,maxhp:P.maxhp,mana:P.mana,maxmana:P.maxmana,
  reserve:P.reserve,lvl:P.lvl,xp:P.xp,xpNext:P.xpNext,es:Math.ceil(P.es||0),maxes:P.maxes||0,resist:P.resist,resPenalty:P.resPenalty,
  armor:Math.round(P.armor+(P.buffs.granite>0?900:0)),evasion:Math.round(P.evasion*(P.buffs.jade>0?1.45:1)),block:P.block,
  crit:P.crit,critMulti:P.critMulti,charges:P.charges,maxCharges:P.maxCharges,auras:P.auras,ailments:Object.keys(P.ailments).filter(k=>P.ailments[k].t>0)},
  time,kills,runTier,runDepth,runScore,runCharXP:Math.round(runCharXP),bossActive,runSel,runLabel:runLabel(runSel),mapMods:mapItem?mapModLabels(mapItem):[],mapQuantity:mapItem?(mapItem.quantity||0)+(atlasFx.quantity||0):0,bossName:runSel.kind==='map'?'Chefe do mapa':runSel.kind==='lab'?'Izaro, o Imperador':actInfo(runSel.act).boss,monsterLevel:monsterLevelFor(runSel),name:ch?ch.name:'',
  groups:groups.map(g=>({active:g.active,level:g.level,quality:g.quality,supports:[...g.supports],piece:g.piece,socketIndex:g.socketIndex,cap:groupCapacityRun(g)})),entities:{minions:minions.length,totems:totems.length,traps:traps.length,minionHp:minions.reduce((a,m)=>a+Math.max(0,m.hp),0),minionMaxHp:minions.reduce((a,m)=>a+m.maxhp,0)},
  flasks:ch?ch.flasks.map((f,i)=>({...f,charges:Math.floor(f.charges),active:P?Math.max(0,P.buffs[f.kind]||0):0})):[],mini:P?enemies.slice(0,80).map(e=>[Math.round((e.x-P.x)/18),Math.round((e.y-P.y)/18),e.boss?2:e.elite?1:0]):[]};}
/* ---------- Comportamento das gemas (famílias adaptadas ao survivors) ---------- */
function gemElement(meta){const t=meta.tags;
  if(t.includes('Fire'))return{name:'fire',color:'#ff8a3c'};
  if(t.includes('Cold'))return{name:'cold',color:'#7fd8ff'};
  if(t.includes('Lightning'))return{name:'lightning',color:'#ffe27a'};
  if(t.includes('Chaos'))return{name:'chaos',color:'#b78bff'};
  return{name:'physical',color:'#e8dfc9'};}
function gemBehavior(meta){
  const t=meta.tags,n=meta.name;
  const spec=lowSpec(n);if(spec)return spec.behavior; // req1-8: identidade do catálogo, não a tag
  if(n==='Blood Rage')return'bloodrage';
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
  const m={dmg:1,speed:1,aoe:1,proj:0,pierce:0,chain:0,fork:0,crit:0,critMulti:0,dot:0,leech:0,leechMana:0,ailment:0,pcoc:0,enduranceStun:0,knock:0,minionDmg:1,minionCount:0,repeat:0,duration:1,minionLife:1,minionSpeed:1,entityDmg:1};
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
    else if(/Minion Life|Meat Shield/.test(n)){m.minionLife*=1+0.45*k;m.minionDmg*=1+0.08*k;}
    else if(/Minion Speed/.test(n)){m.minionSpeed*=1+0.30*k;m.speed*=1+0.08*k;}
    else if(/Summon Phantasm|Multiple Totems|Cluster Traps|Multiple Traps|Minefield/.test(n)){m.minionCount+=/Cluster/.test(n)?2:1;m.entityDmg*=0.92;}
    else if(/Advanced Traps|Charged Traps|Trap and Mine Damage|Focused Ballista|Ballista Totem|Spell Totem|Trap Support/.test(n))m.entityDmg*=1+0.28*k;
    else if(/Increased Critical Damage/.test(n))m.critMulti+=40*k;
    else if(/Critical/.test(n))m.crit+=60*k;
    else if(/Mana Leech/.test(n))m.leechMana+=0.8*k;
    else if(/Leech|Life Gain/.test(n))m.leech+=1.2*k;
    else if(/Chance to Poison|Chance to Bleed|Ignite Proliferation|Elemental Proliferation/.test(n))m.ailment+=35*k;
    else if(/Power Charge On Critical/.test(n))m.pcoc+=45*k;
    else if(/Endurance Charge on Melee Stun/.test(n))m.enduranceStun+=35*k;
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
  if(/Totem/.test(n)&&/Multiple Totems/.test(n)&&!t.includes('Totem')&&!group.supports.some(x=>/Spell Totem|Ballista Totem/.test(x)))return false;
  if(/Trap/.test(n)&&!/Trap Support/.test(n)&&!t.includes('Trap')&&!group.supports.some(x=>/Trap Support/.test(x)))return false;
  if(/Mine/.test(n)&&!t.includes('Mine'))return false;
  if(/Aura|Generosity|Arrogance|Eternal Blessing/.test(n)&&gemBehavior(meta)!=='aura')return false;
  if(/Curse|Hex|Blasphemy|Hextouch/.test(n)&&gemBehavior(meta)!=='curse')return false;
  if(/Warcry|Urgent Orders|Overexertion/.test(n)&&!t.includes('Warcry'))return false;
  if(/Spell/.test(n)&&!t.includes('Spell'))return false;
  if(/Attack|Bow/.test(n)&&!t.includes('Attack'))return false;
  return true;
}

/* ---------- Estado da run ---------- */
let P=null,enemies=[],projs=[],gems=[],loots=[],parts=[],floaters=[],minions=[],lines=[],totems=[],traps=[],zones=[],ghosts=[],dissolves=[],corpses=[],walls=[];
let groups=[],runFound=[],time=0,kills=0,spawnT=0,eliteT=0,bossT=0,shake=0,toastT=0,runTier=1,runEnded=false;
let runScore=0,runDepth=0,bossesKilled=0,scoreFrac=0,labTrapT=7;
let runCharXP=0,bossActive=false,bossAddT=0; // XP de personagem acumulado na run; boss em campo trava spawn comum
let runSel={kind:'act',act:1};let mapItem=null,mapFxNow=mapFx([]),atlasFx=atlasBonuses(null);
/* Performance: teto de inimigos simultâneos com fila de spawn (elite/boss
   furam a fila), grid espacial p/ colisão/AoE/nearest, HUD a 10Hz (antes:
   snapshot + re-render React a cada frame). */
const ENEMY_CAP=170,PROJ_CAP=220,PART_CAP=180,FLOATER_CAP=36,GEM_CAP=240;
let spawnQueue=0,hudT=0;const grid=createSpatialGrid(128);let allies=[];
function rebuildGrid(){grid.clear();for(const e of enemies)if(!e.dead&&e.hp>0)grid.insert(e);}
function runDiff(){return runSel.kind==='map'?10+runSel.tier*0.7:runSel.kind==='lab'?3+runSel.lab*3.2:runSel.act;}
function scoreMul(){return (1+(runDiff()-1)*0.55)*(1+runDepth*0.4);}
function addScore(n){runScore+=Math.round(n*scoreMul());}
const keys={};let joy=null;
const SPR={};for(const n of['zombie','skeleton','demon','boss']){const i=new Image();i.src='/sprites/enemy-'+n+'-v2.webp';SPR[n]=i;}
/* Identidade PoE por ato (v5 aprovado): inimigo comum/elite muda por ato */
const ENEMY_ACT={};for(let a=1;a<=10;a++){const i=new Image();i.src='/sprites/enemy-act'+a+'.webp';ENEMY_ACT[a]=i;}
const PROP_ACT={};for(let a=1;a<=10;a++){const i=new Image();i.src='/sprites/prop-act'+a+'.webp';PROP_ACT[a]=i;}
function enemySprite(e){const a=runSel.kind==='act'?runSel.act:runSel.kind==='lab'?3:((runSel.tier-1)%10)+1;
  const img=e&&e.elite?ENEMY_ACT[a]:(e&&e.kind==='fast'?SPR.skeleton:ENEMY_ACT[a]);
  return img&&img.complete&&img.naturalWidth?img:tintedSprite(e&&e.elite?'demon':'zombie');}
const ALLY={};for(const n of['zombie','skeleton','golem','totem','trap','spectre','spirit','reaper','guardian','skitterbot','relic','clone','minion']){const i=new Image();i.src='/sprites/ally-'+n+'.webp';ALLY[n]=i;}
/* Aliados identidade PoE v2: golem por elemento, totem ancestral */
for(const n of['zombie-v2','skeleton-v2','golem-flame','golem-ice','golem-lightning','golem-stone','totem-v2','spectre-v2']){const i=new Image();i.src='/sprites/ally-'+n+'.webp';ALLY[n]=i;}
function allySprite(ent){let k=ent.kind;
  if(k==='zombie')k='zombie-v2';else if(k==='skeleton')k='skeleton-v2';
  else if(k==='spectre')k='spectre-v2';else if(k==='totem')k='totem-v2';
  else if(k==='golem'){const g=(ent.group&&ent.group.active)||'';
    k=/Flame|Fire/i.test(g)?'golem-flame':/Ice|Cold/i.test(g)?'golem-ice':/Lightning/i.test(g)?'golem-lightning':'golem-stone';}
  const img=ALLY[k]||ALLY[ent.kind]||ALLY.minion;
  return img&&img.complete&&img.naturalWidth?img:null;}
const BOSS_SPR={};for(const n of['brutus','vaal','dominus','malachai','kitava','tsoagoth','arakaali','solaris-lunaris','trindade','izaro']){const i=new Image();i.src='/sprites/boss-'+n+'-v2.webp';BOSS_SPR[n]=i;}
const BOSS_BY_ACT=['brutus','vaal','dominus','malachai','kitava','tsoagoth','arakaali','solaris-lunaris','trindade','kitava'];
function bossSprite(){const n=runSel.kind==='lab'?'izaro':runSel.kind==='act'?BOSS_BY_ACT[runSel.act-1]:null;
  const img=n&&BOSS_SPR[n];return img&&img.complete&&img.naturalWidth?img:tintedSprite('boss');}
const GROUND=new Image();GROUND.src='/arena-ground.webp';
const GROUNDS={};for(let a=1;a<=10;a++){const i=new Image();i.src='/ground-act'+a+'.webp';GROUNDS['act'+a]=i;}
{const i=new Image();i.src='/ground-map.webp';GROUNDS.map=i;GROUNDS.lab=i;}
const _groundPats={};
function groundImg(){const k=runSel.kind==='act'?'act'+runSel.act:runSel.kind;const im=GROUNDS[k];return im&&im.complete&&im.naturalWidth?im:GROUND;}
/* Chão infinito sem costura (reprovação do Bruno 2026-12-22: faixas verticais
   denunciavam o tile de 512 repetido). Solução em 3 camadas:
   1) asset seamless de verdade (blend toroidal, borda contínua);
   2) escala 1.35x no pattern (período ~691px, feição em tamanho natural);
   3) manchas suaves + props (pedra/osso/planta/poça) por hash de MUNDO,
      quebrando qualquer leitura de repetição/simetria do espelho. */
const GROUND_SCALE=0.92,GROUND_PERIOD=512*GROUND_SCALE;
function groundPattern(ctx,img){
  const k=img.src;if(_groundPats[k])return _groundPats[k];
  // tiles ground-*.webp já são seamless (blend toroidal sin²/cos² de 4 cópias
  // deslocadas de meio tile, processado no asset) — pattern direto, sem espelho
  // (espelho virava caleidoscópio, rejeitado no teste visual).
  const pat=ctx.createPattern(img,'repeat');
  if(pat.setTransform&&typeof DOMMatrix!=='undefined')
    pat.setTransform(new DOMMatrix().scale(GROUND_SCALE));
  return _groundPats[k]=pat;}
function hash2(x,y){let h=(x*374761393+y*668265263)|0;h=(h^(h>>13))*1274126177;return((h^(h>>16))>>>0)/4294967295;}
let _blotch=null;
function blotchSprite(){if(_blotch)return _blotch;
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
  const gr=g.createRadialGradient(128,128,10,128,128,128);
  gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=gr;g.fillRect(0,0,256,256);return _blotch=c;}
function drawGroundDetail(ctx,camX,camY,W,H,tint){
  // manchas grandes de luz/sombra por célula de mundo (640px)
  const bl=blotchSprite(),cell=640;
  for(let cy=Math.floor(camY/cell)-1;cy<Math.floor((camY+H)/cell)+1;cy++)
   for(let cx=Math.floor(camX/cell)-1;cx<Math.floor((camX+W)/cell)+1;cx++){
    const h1=hash2(cx,cy),h2=hash2(cy,cx+99);if(h1<.25)continue;
    const x=cx*cell+h2*cell-camX,y=cy*cell+h1*cell-camY,sz=420+h2*520;
    ctx.globalAlpha=.10+h1*.10;ctx.drawImage(bl,x-sz/2,y-sz/2,sz,sz);}
  ctx.globalAlpha=1;
  /* Estrutura do ato (navio/árvore/ruína/cristal/estátua...) esparsa por
     célula grande de mundo (900px), escura pra não competir com sprite. */
  {const a=runSel.kind==='act'?runSel.act:runSel.kind==='lab'?3:((runSel.tier-1)%10)+1;
   const prop=PROP_ACT[a];
   if(prop&&prop.complete&&prop.naturalWidth){const pc2=900;
    for(let cy=Math.floor(camY/pc2)-1;cy<Math.floor((camY+H)/pc2)+1;cy++)
     for(let cx=Math.floor(camX/pc2)-1;cx<Math.floor((camX+W)/pc2)+1;cx++){
      const h1=hash2(cx*11+3,cy*13+5);if(h1<.35)continue;
      const h2=hash2(cx+71,cy+37),h3=hash2(cx+91,cy+53);
      const x=cx*pc2+h2*pc2-camX,y=cy*pc2+h3*pc2-camY,sz=190+h2*90;
      if(x<-sz||y<-sz||x>W+sz||y>H+sz)continue;
      ctx.globalAlpha=.5;ctx.drawImage(prop,x-sz/2,y-sz*prop.height/prop.width/2,sz,sz*prop.height/prop.width);}}
   ctx.globalAlpha=1;}
  // props espalhados por célula de mundo (240px): pedra, osso, planta, poça
  const pc=240;
  for(let cy=Math.floor(camY/pc)-1;cy<Math.floor((camY+H)/pc)+1;cy++)
   for(let cx=Math.floor(camX/pc)-1;cx<Math.floor((camX+W)/pc)+1;cx++){
    const h1=hash2(cx*3+7,cy*5+1);if(h1<.45)continue;
    const h2=hash2(cx+31,cy+17),h3=hash2(cx+57,cy+43);
    const x=cx*pc+h2*pc-camX,y=cy*pc+h3*pc-camY,kind=Math.floor(h1*10)%4;
    ctx.save();ctx.translate(x,y);ctx.rotate(h2*6.28);
    if(kind===0){ // pedra
      ctx.fillStyle='rgba(20,24,30,.55)';ctx.beginPath();
      ctx.ellipse(0,3,16+h3*14,7+h3*5,0,0,6.29);ctx.fill();
      ctx.fillStyle='rgba(120,135,150,.28)';ctx.beginPath();
      ctx.ellipse(-3,0,12+h3*10,6+h3*4,0,0,6.29);ctx.fill();}
    else if(kind===1){ // ossos
      ctx.strokeStyle='rgba(210,200,175,.3)';ctx.lineWidth=3;ctx.lineCap='round';
      for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-12+i*7,-6+i*5);
        ctx.lineTo(10-i*4,4-i*6);ctx.stroke();}
      ctx.fillStyle='rgba(210,200,175,.35)';ctx.beginPath();
      ctx.arc(14,-8,5,0,6.29);ctx.fill();}
    else if(kind===2){ // planta/alga na cor do ato
      ctx.strokeStyle=tint;ctx.globalAlpha=.3;ctx.lineWidth=2.5;ctx.lineCap='round';
      for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*4,8);
        ctx.quadraticCurveTo(i*7,-4,i*10,-14-Math.abs(i)*-2-h3*8);ctx.stroke();}
      ctx.globalAlpha=1;}
    else{ // poça com brilho
      ctx.fillStyle='rgba(90,130,170,.16)';ctx.beginPath();
      ctx.ellipse(0,0,26+h3*22,10+h3*8,0,0,6.29);ctx.fill();
      ctx.fillStyle='rgba(190,220,255,.13)';ctx.beginPath();
      ctx.ellipse(-6,-3,14+h3*10,4,0,0,6.29);ctx.fill();}
    ctx.restore();}}
const PORTRAIT={};for(const c of['templar','duelist','marauder','scion','ranger','shadow','witch']){const i=new Image();i.src='/sprites/player-'+c+'-v5.webp';PORTRAIT[c]=i;}
const _tinted={},_glow={},_portraitFx={};let _groundPat=null,_vignette=null,_vigKey='';
function tintedSprite(name){const img=SPR[name];
  if(!img||!img.complete||!img.naturalWidth)return null;
  if(_tinted[name])return _tinted[name];
  const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
  const g=c.getContext('2d');g.filter='brightness(1.12) saturate(1.05)';g.drawImage(img,0,0);
  return _tinted[name]=c;}
function portraitFx(cls){const img=PORTRAIT[cls];
  if(!img||!img.complete||!img.naturalWidth)return null;
  if(_portraitFx[cls])return _portraitFx[cls];
  const mk=filter=>{const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
    const g=c.getContext('2d');g.filter=filter;g.drawImage(img,0,0);return c;};
  return _portraitFx[cls]={sil:mk('brightness(0)'),bright:mk('brightness(1.25) saturate(1.25)')};}
function glowSprite(color){if(_glow[color])return _glow[color];
  const c=document.createElement('canvas');c.width=c.height=44;const g=c.getContext('2d');
  const gr=g.createRadialGradient(22,22,0,22,22,22);
  gr.addColorStop(0,'#fff');gr.addColorStop(.4,color);gr.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=gr;g.fillRect(0,0,44,44);return _glow[color]=c;}
function vignette(){const k=W+'x'+H;
  if(_vignette&&_vigKey===k)return _vignette;_vigKey=k;
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  const vg=g.createRadialGradient(W/2,H/2,H*0.42,W/2,H/2,H*0.95);
  vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.62)');
  g.fillStyle=vg;g.fillRect(0,0,W,H);return _vignette=c;}
function makeGroup(active,level,quality,piece,supports,socketIndex,groupSize,supportQuality){ // gema SEMPRE começa nv.1 na run; quality é o bônus definitivo
  const meta=ACTIVE_MAP[active]||{name:active,tags:[],req:1};
  return{active,level:1,quality:quality||0,supportQuality:supportQuality||0,piece:piece||null,supports:supports||[],
    socketIndex:socketIndex??null,groupSize:groupSize||1,
    meta,behavior:gemBehavior(meta),element:gemElement(meta),vfx:vfxFor(active,meta),cd:rnd(0.1,0.5)};
}
function groupCapacityRun(g){return groupCapacity(cur(),g);} // grupo ligado da gema no gear
/* Re-deriva os grupos da run do gear equipado, preservando nível/cd dos
   grupos que já estavam rodando (identidade = peça + soquete). */
function refreshGroupsFromGear(){
  const ch=cur();syncLoadout(ch);
  const old=new Map(groups.map(g=>[g.piece+':'+g.socketIndex,g]));
  groups=ch.loadout.map(g=>{
    const prev=old.get(g.piece+':'+g.socketIndex);
    if(prev&&prev.active===g.active){prev.supports=[...g.supports];prev.supportQuality=g.supportQuality||0;prev.groupSize=g.groupSize;prev._mods=null;return prev;} // nível ganho NA run preservado só dentro dela
    return makeGroup(g.active,1,g.quality,g.piece,[...g.supports],g.socketIndex,g.groupSize,g.supportQuality);});
}
function newRun(sel){
  const ch=cur();if(!ch)return;
  // Aceita seleção nova {kind,act|tier} e número antigo (tier) por compat.
  runSel=typeof sel==='number'?{kind:'map',tier:sel}:(sel&&sel.kind?sel:{kind:'act',act:1});
  if(runSel.kind==='act')runSel.act=clamp(runSel.act||1,1,Math.min(10,ch.actUnlocked||1));
  else{if(!mapsUnlocked(ch))runSel={kind:'act',act:Math.min(10,ch.actUnlocked||1)};
    else runSel.tier=clamp(runSel.tier||1,1,ch.mapTierUnlocked||1);}
  // Mapa é item consumido ao entrar (como no PoE): sem item do tier, usa branco gerado só se vier mapId inválido? Não: exige item.
  if(runSel.kind==='lab'){runSel.lab=clamp(runSel.lab||0,0,3);
    if(!labUnlocked(ch,runSel.lab))runSel={kind:'act',act:Math.min(10,ch.actUnlocked||1)};}
  mapItem=null;mapFxNow=mapFx([]);atlasFx=atlasBonuses(ch);
  if(runSel.kind==='map'){
    const invIdx=(ch.inventory||[]).findIndex(e=>e.kind==='map'&&(runSel.mapId?e.map.id===runSel.mapId:e.map.tier===runSel.tier));
    const idx=runSel.mapId?save.shared.maps.findIndex(m=>m.id===runSel.mapId):save.shared.maps.findIndex(m=>m.tier===runSel.tier);
    if(invIdx>=0){mapItem=ch.inventory.splice(invIdx,1)[0].map;runSel.tier=mapItem.tier;}
    else if(idx>=0){mapItem=save.shared.maps.splice(idx,1)[0];runSel.tier=mapItem.tier;}
    else{mapItem=rollMapItem(runSel.tier,'normal');toast('Sem item de mapa Tier '+runSel.tier+' no inventário/baú — entrou num mapa branco (compre/drop).');}
    mapFxNow=mapFx(mapItem.mods);
  }
  runTier=runSel.kind==='map'?runSel.tier:runSel.act;runEnded=false;
  const b=bonuses(ch);
  syncLoadout(ch);groups=ch.loadout.map(g=>makeGroup(g.active,1,g.quality,g.piece,[...(g.supports||[])],g.socketIndex,g.groupSize,g.supportQuality)); // build inteira do gear, sem teto; toda gema nv.1, quality fica
  runFound=[];
  let reserve=0;const auraBuff={dmg:0,armor:0,speed:0,life:0,res:0,resFire:0,resCold:0,resLightning:0,resChaos:0,cast:0,regen:0,critInc:0,dot:0,mana:0,manaRegen:0};
  const aurasAtivas=[];let herald=null,pride=0,lessTaken=0;
  for(const g of groups){const ai=auraInfo(g.active);if(!ai)continue;
    reserve+=ai.reserve/100/(1+(b.reserveEff||0)/100); // eficiência de reserva da árvore
    aurasAtivas.push({name:g.active,reserve:ai.reserve,desc:ai.desc});
    if(ai.herald)herald=ai.herald;if(ai.pride)pride=ai.pride;if(ai.lessTaken)lessTaken=ai.lessTaken;
    for(const k of['dmg','speed','cast','regen','critInc','dot','mana','manaRegen','res','resFire','resCold','resLightning'])
      if(ai[k])auraBuff[k]=(auraBuff[k]||0)+ai[k];
    if(ai.armorInc)auraBuff.armorInc=(auraBuff.armorInc||0)+ai.armorInc;
    if(ai.evasionFlat)auraBuff.evasionFlat=(auraBuff.evasionFlat||0)+ai.evasionFlat;
    if(ai.esFlat)auraBuff.esFlat=(auraBuff.esFlat||0)+ai.esFlat;}
  reserve=Math.min(0.95,reserve);
  const def=defenses(ch);
  P={x:0,y:0,r:16,maxhp:Math.round(110+b.life+auraBuff.life),speed:235*(1+(b.speed+auraBuff.speed)/100),
    dmgMul:(1+(b.dmg+auraBuff.dmg)/100),armor:Math.round(def.armor*(1+(auraBuff.armorInc||0)/100)),evasion:def.evasion+(auraBuff.evasionFlat||0),block:def.block,
    es:def.es+(auraBuff.esFlat||0),maxes:def.es+(auraBuff.esFlat||0),lastHurt:-99,buffs:{quicksilver:0,granite:0,jade:0},flaskRegen:{life:0,lifeT:0,mana:0,manaT:0},
    charges:{frenzy:0,power:0,endurance:0},chargeT:{frenzy:0,power:0,endurance:0},maxCharges:{frenzy:3+(b.maxFrenzy||0),power:3+(b.maxPower||0),endurance:3+(b.maxEndurance||0)},auras:aurasAtivas,herald,pride,lessTaken,bloodRage:0,ailments:{},
    pantheon:pantheonFx(ch),crit:def.critChance*(1+(auraBuff.critInc||0)/100),critMulti:def.critMulti,ailmentChance:def.ailmentChance,regen:def.regen+(auraBuff.regen||0),dotMul:1+(auraBuff.dot||0)/100,manaRegen:14+(auraBuff.manaRegen||0),chargeOnKill:{frenzy:b.frenzyOnKill||0,power:b.powerOnKill||0,endurance:b.enduranceOnKill||0},leechPool:0,leechManaPool:0,castMul:1+(b.cast+(auraBuff.cast||0))/100,
    minionMul:1+b.minion/100,res:b.res,leechMana:def.leechMana,resist:resistances(ch).eff,resPenalty:resistances(ch).penalty,leech:b.leech,aoeMul:1+b.aoe/100,extraProj:b.proj,
    lvl:1,xp:0,xpNext:6,magnet:175,dashCd:0,dashT:0,hurtCd:0,face:1,movePhase:0,moving:0,atkT:0,atkColor:'#fff',ghostT:0,
    maxmana:Math.round(80+b.mana+(auraBuff.mana||0)),reserve,
    stance:'blood',valor:0,guard:null,fortifyT:0,smiteT:0,bannerT:0,retaliation:false,
    moveDir:{x:1,y:0},blinkQueue:[],relicCd:0};
  P.hp=P.maxhp;P.mana=P.maxmana*(1-reserve);
  // Auras Purity somam resistência por cima (cap 75), já com a maldição aplicada
  P.resist.fire=clamp(P.resist.fire+(auraBuff.res||0)+(auraBuff.resFire||0),-60,75);
  P.resist.cold=clamp(P.resist.cold+(auraBuff.res||0)+(auraBuff.resCold||0),-60,75);
  P.resist.lightning=clamp(P.resist.lightning+(auraBuff.res||0)+(auraBuff.resLightning||0),-60,75);
  P.resist.chaos=clamp(P.resist.chaos+(auraBuff.res||0)+(auraBuff.resChaos||0),-60,75);
  if(mapFxNow.minusRes)for(const k of['fire','cold','lightning','chaos'])P.resist[k]=clamp(P.resist[k]-mapFxNow.minusRes,-60,75);
  if(atlasFx.lessTaken)P.lessTaken=(P.lessTaken||0)+atlasFx.lessTaken;
  ch.flasks.forEach(f=>f.charges=f.max); // começa a run com frascos cheios, como ao sair da cidade
  enemies=[];projs=[];gems=[];loots=[];parts=[];floaters=[];minions=[];lines=[];totems=[];traps=[];zones=[];ghosts=[];dissolves=[];corpses=[];walls=[];spawnQueue=0;hudT=0;allies=[];grid.clear();
  time=0;kills=0;spawnT=0;eliteT=38;bossT=runSel.kind==='lab'?95:140;labTrapT=7;shake=0;runScore=0;runDepth=0;bossesKilled=0;scoreFrac=0;runCharXP=0;bossActive=false;bossAddT=0;
  ch.runs++;persist();
  mode='playing';updateBuild();toast(runLabel(runSel)+(mapItem&&mapItem.mods.length?' · '+mapModLabels(mapItem).join(' · '):'')+' · monstros nível '+monsterLevelFor(runSel)+' — derrote '+(runSel.kind==='map'?'o chefe do mapa':runSel.kind==='lab'?'Izaro, o Imperador':actInfo(runSel.act).boss)+' e decida: parar ou arriscar.');
}
function toast(msg){cb.onToast&&cb.onToast(msg);}
function burst(x,y,color,n,sp){for(let i=0;i<n&&parts.length<PART_CAP;i++){const a=rnd(0,6.28),v=rnd(sp*0.3,sp);
  parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.25,.6),color,r:rnd(1.5,3.5)});}}
function floater(x,y,text,color){if(floaters.length<FLOATER_CAP)floaters.push({x,y,text,color,life:.85});}
function nearest(x,y,maxD,exclude){let best=null,bd=maxD*maxD;
  grid.query(x,y,maxD,e=>{if(e.hp<=0||e.dead||e.converted>0||(exclude&&exclude.has(e)))return;
    const d=(e.x-x)*(e.x-x)+(e.y-y)*(e.y-y);if(d<bd){bd=d;best=e;}});
  return best;}
function gainCharge(kind,n){if(!P)return;
  P.charges[kind]=Math.min(P.maxCharges[kind],P.charges[kind]+(n||1));P.chargeT[kind]=10;}
function critChanceNow(m){return clamp(P.crit*(1+((m?m.crit:0)+P.charges.power*40)/100),0,100);}
function groupDamage(g,base){
  const m=supportMods(g);
  return base*(1+(g.meta.req||1)*0.045)*(1+(g.level-1)*0.16)*(1+(g.quality||0)*0.015)*(1+(g.supportQuality||0)*0.0075)*P.dmgMul*m.dmg*(1+P.charges.frenzy*0.04)*(P.smiteT>0?1.15:1)*(P.bannerT>0?1.18:1); // quality ativa +1,5%/pt, suporte +0,75%/pt — definitivo
}
function applyAilment(e,element,dmg,crit,chanceBonus){
  // PoE: crítico sempre aplica ignite/shock/freeze; senão rola a chance.
  e.ail=e.ail||{};const chance=20+(P.ailmentChance||0)+(chanceBonus||0);
  const roll=crit||Math.random()*100<chance;const bossMul=e.boss?0.35:e.elite?0.65:1;
  if(element==='fire'&&roll){const dps=dmg*0.45; // ignite: DoT de fogo 4s, fica o mais forte
    if(!e.ail.ignite||dps>e.ail.ignite.dps)e.ail.ignite={dps,t:4};}
  else if(element==='cold'&&roll){
    if(crit&&Math.random()<0.7*bossMul+0.3)e.ail.freeze=Math.max(e.ail.freeze||0,(e.boss?0.35:0.9));
    e.ail.chill=Math.max(e.ail.chill||0,2);} // chill: -20% velocidade
  else if(element==='lightning'&&roll)e.ail.shock={pct:15,t:4}; // shock: +15% dano recebido
  else if(element==='chaos'&&(crit||Math.random()*100<chance+10)){
    e.ail.poison=e.ail.poison||[];e.ail.poison.push({dps:dmg*0.30,t:2}); // poison empilha
    if(e.ail.poison.length>30)e.ail.poison.shift();}
  else if(element==='physical'&&Math.random()*100<chance){
    const dps=dmg*0.35;if(!e.ail.bleed||dps>e.ail.bleed.dps)e.ail.bleed={dps,t:5};} // bleed: pior andando
}
function hurtEnemy(e,dmg,crit,opts){
  opts=opts||{};
  if(e.converted>0&&!opts.allowConverted)return; // aliado temporário não apanha do jogador
  if(e.ail&&e.ail.shock&&e.ail.shock.t>0)dmg*=1+e.ail.shock.pct/100;
  if(e.curse&&e.curse.t>0){const cn=e.curse.name;
    if(/Vulnerability|Punishment/.test(cn))dmg*=1.20;
    else if(/Elemental Weakness/.test(cn)&&opts.element&&opts.element!=='physical')dmg*=1.20;
    else if(/Flammability/.test(cn)&&opts.element==='fire')dmg*=1.25;
    else if(/Frostbite/.test(cn)&&opts.element==='cold')dmg*=1.25;
    else if(/Conductivity/.test(cn)&&opts.element==='lightning')dmg*=1.25;
    else if(/Despair/.test(cn)&&opts.element==='chaos')dmg*=1.25;}
  if(P.pride&&opts.element==='physical')dmg*=1+P.pride/100;
  if(e.vuln&&e.vuln.t>0)dmg*=e.vuln.mul; // Bear Trap: dano recebido aumentado
  if(e.frostShred&&e.frostShred.t>0&&opts.element==='cold')dmg*=1.25; // Frost Bomb
  if(e.mark&&e.mark.t>0&&Math.random()<0.3){const ch=cur(); // Sniper's Mark: cargas de frasco
    if(ch)ch.flasks.forEach(f=>f.charges=Math.min(f.max,f.charges+1));}
  if(!opts.noRelic&&P.relicCd<=0){const rel=minions.find(x=>x.kind==='relic'&&!x.dead);
    if(rel){P.relicCd=1.1;const R=150; // Summon Holy Relic: nova sagrada ao acertar
      lines.push({vfx:rel.group.vfx,nova:true,x:rel.x,y:rel.y,r:10,maxR:R,life:.3,color:'#ffd94d'});
      shapeLine(rel.group.vfx,rel.x,rel.y-14,1.3);
      grid.query(rel.x,rel.y,R+44,o=>{if(o!==e&&dist2(rel,o)<(R+o.r)*(R+o.r))
        hurtEnemy(o,groupDamage(rel.group,13),false,{element:'physical',noRelic:true});});}}
  if(crit&&opts.pcoc&&Math.random()*100<opts.pcoc)gainCharge('power');
  if(opts.enduranceStun&&Math.random()*100<opts.enduranceStun)gainCharge('endurance');
  if(opts.gem==='Frenzy'||opts.gem==='Frenzy of Onslaught')gainCharge('frenzy');
  e.hp-=dmg;e.flash=0.08;
  floater(e.x+rnd(-8,8),e.y-e.r-4,Math.round(dmg)+(crit?' ✦':''),crit?'#ffd94d':'#fff');
  if(opts.element&&dmg>0)applyAilment(e,opts.element,dmg,crit,opts.ailment);
  if(opts.dot)e.dot=Math.max(e.dot||0,dmg*opts.dot);
  if(opts.knock){const a=Math.atan2(e.y-P.y,e.x-P.x);e.x+=Math.cos(a)*14*opts.knock;e.y+=Math.sin(a)*14*opts.knock;}
  const leechPct=(opts.leech||0)+(P.leech||0); // % do dano vira pool, drena com teto/s
  if(leechPct>0)P.leechPool=Math.min(P.maxhp*0.35,P.leechPool+dmg*leechPct/100);
  const leechManaPct=(opts.leechMana||0)+(P.leechMana||0);
  if(leechManaPct>0)P.leechManaPool+=dmg*leechManaPct/100;
  if(e.hp<=0&&!e.dead){e.dead=true;kills++;cur().totalKills++;
    P.valor=Math.min(50,(P.valor||0)+1); // War Banner acumula Valor ao matar
    if(corpses.length<40)corpses.push({x:e.x,y:e.y,maxhp:e.maxhp,r:e.r,life:14,seed:e.seed||0});
    if(e.contagion&&e.contagion.t>0){const cg=e.contagion;let spread=0; // Contagion pula do cadáver
      grid.query(e.x,e.y,230,o=>{if(o!==e&&o.hp>0&&!o.dead&&spread<3&&dist2(e,o)<230*230){
        o.contagion={dps:cg.dps,t:cg.tMax||5,tMax:cg.tMax||5,group:cg.group};spread++;
        lines.push({vfx:cg.group.vfx,seed:rnd(0,9),x1:e.x,y1:e.y-16,x2:o.x,y2:o.y-16,life:.25,color:'#b78bff'});}});}
    for(const k of['frenzy','power','endurance'])
      if(P.chargeOnKill[k]&&Math.random()*100<P.chargeOnKill[k])gainCharge(k);
    if(P.bloodRage>0&&Math.random()<0.25)gainCharge('frenzy');
    if(e.curse&&e.curse.t>0){if(/Poacher/.test(e.curse.name))gainCharge('frenzy');
      if(/Warlord/.test(e.curse.name))gainCharge('endurance');}
    if(P.herald){const hn=nearest(e.x,e.y,240,new Set([e]));
      if(hn&&P.herald!=='purity'&&P.herald!=='agony')hurtEnemy(hn,14*(1+kills*0.001),false,
        {element:{ash:'fire',ice:'cold',thunder:'lightning'}[P.herald]});}
    addScore((e.boss?320:e.elite?65:e.r>=24?5:2)*(e.boss&&runSel.kind==='map'?1+(atlasFx.bossScore||0)/100:1));
    // XP de personagem: fixa por monstro (base PoE/divisor de densidade), separada do score e do nível da run
    runCharXP+=charXpForKill(e.boss?'boss':e.elite?'elite':e.kind,monsterLevelFor(runSel),charLevelOf(cur()))*(1+runDepth*0.4);
    burst(e.x,e.y,e.color,e.elite||e.boss?44:12,e.boss?270:175);
    if(dissolves.length<40)dissolves.push({x:e.x,y:e.y,r:e.r,boss:e.boss,elite:e.elite,kind:e.kind,seed:e.seed||0,face:e.face||1,life:e.boss?0.9:0.45,lifeMax:e.boss?0.9:0.45,color:e.color});
    if(gems.length<GEM_CAP)gems.push({x:e.x+rnd(-14,14),y:e.y+rnd(-14,14),v:e.xp,r:5});else gems[0].v+=e.xp; // merge: sem teto de entidades
    const ch=cur();const fc=(e.boss?10:e.elite?3:0.5)*(1+((P.pantheon&&P.pantheon.flaskGain)||0)/100);ch.flasks.forEach(f=>f.charges=Math.min(f.max,f.charges+fc));
    dropRoll(e);
    if(e.boss){shake=8;bossesKilled++;bossActive=false;spawnQueue=0;setTimeout(()=>{if(mode==='playing'&&!runEnded)bossChoice();},650);}
  }
}
const CURRENCY_DROPS=[['Scroll of Wisdom',16],['Portal Scroll',4],['Orb of Transmutation',10],['Orb of Augmentation',8],
  ['Orb of Alteration',8],['Orb of Alchemy',5],['Orb of Chance',4],['Chaos Orb',3],['Regal Orb',2],['Orb of Scouring',3],
  ["Jeweller's Orb",5],['Orb of Fusing',5],['Chromatic Orb',4],['Vaal Orb',2],['Orb of Regret',2],["Gemcutter's Prism",2],
  ["Blacksmith's Whetstone",4],["Armourer's Scrap",4],["Glassblower's Bauble",2],['Exalted Orb',0.5],['Divine Orb',0.35],
  ['Orb of Annulment',0.6],['Screaming Essence of Greed',1.2],['Screaming Essence of Wrath',1],['Stacked Deck',0.7]];
const CURRENCY_MIN_ACT={'Vaal Orb':2,"Gemcutter's Prism":2,'Regal Orb':3,'Chaos Orb':4,'Stacked Deck':5,
  'Screaming Essence of Greed':4,'Screaming Essence of Wrath':4,'Exalted Orb':8,'Orb of Annulment':8,'Divine Orb':9};
function weightedDrop(){
  const act=runSel.kind==='act'?runSel.act:11; // mapa = depois da campanha: tudo liberado
  const pool=CURRENCY_DROPS.filter(d=>act>=(CURRENCY_MIN_ACT[d[0]]||1));
  if(runSel.kind==='map'&&runSel.tier>=11)pool.push(['Mirror of Kalandra',0.004]); // raríssimo, só mapa alto
  let total=0;for(const d of pool)total+=d[1];let r=Math.random()*total;
  for(const d of pool){r-=d[1];if(r<=0)return d[0];}return'Scroll of Wisdom';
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
  const ilvl=Math.min(ilvlCapFor(runSel),(runSel.kind==='map'?44+runSel.tier*2:2+runSel.act*3)+Math.floor(time/60)+(e.boss?4:e.elite?2:0));
  if(e.elite||e.boss||Math.random()<0.005)
    loots.push({x:e.x,y:e.y,kind:'item',item:rollItem(ilvl,null,null,(mapFxNow.rarity||0)+(atlasFx.rarity||0)),bob:rnd(0,6)});
  if(e.boss){if(runSel.kind==='map'){const up=Math.random()<0.35+(atlasFx.mapTierUp||0)/100;
      loots.push({x:e.x+52,y:e.y-30,kind:'map',map:rollMapItem(Math.min(16,runSel.tier+(up?1:0))),bob:0});
      if(atlasFx.bossCurrency)loots.push({x:e.x+52,y:e.y,kind:'currency',name:weightedDrop(),bob:0});}dropQuality(e,runSel.kind==='map'||runSel.act>=8?2:1);
    loots.push({x:e.x+30,y:e.y,kind:'currency',name:weightedDrop(),bob:0});
    loots.push({x:e.x-30,y:e.y,kind:'currency',name:weightedDrop(),bob:0});} // gema NUNCA cai no chão: só escolha de level-up
  else if(e.elite){
    if(runSel.kind==='map'&&Math.random()<0.22*(1+(atlasFx.maps||0)/100))
      loots.push({x:e.x,y:e.y-34,kind:'map',map:rollMapItem(clamp(runSel.tier+(Math.random()<0.3+(atlasFx.mapTierUp||0)/100?1:0),1,16)),bob:0});
    if(Math.random()<0.4)dropQuality(e,0);
    loots.push({x:e.x+24,y:e.y,kind:'currency',name:weightedDrop(),bob:0});
    if(Math.random()<0.65)loots.push({x:e.x-24,y:e.y,kind:'currency',name:weightedDrop(),bob:0});
  }
  else if(Math.random()<0.028*(1+((mapFxNow.quantity||0)+(atlasFx.quantity||0)+(mapFxNow.currency||0)+(atlasFx.currency||0))/100))loots.push({x:e.x,y:e.y,kind:'currency',name:weightedDrop(),bob:rnd(0,6)});
  else if(Math.random()<0.006)dropQuality(e,0);
  else if(Math.random()<0.004*(1+((mapFxNow.gems||0)+(atlasFx.gems||0))/100))dropQuality(e,0); // bônus de gemas do Atlas/mapa vira quality no chão
}
function activePool(){
  const cap=gemCapFor(runSel); // teto do ato (mapa: sem teto)
  // Vaal só Ato 8+, transfigurada só Ato 9+ (mapa libera as duas)
  return ACTIVES.filter(a=>a[2]<=cap&&(runSel.kind!=='act'||runSel.act>=gemMinAct(a[0])));
}
function randomActiveName(){
  const pool=activePool().filter(a=>!groups.some(g=>g.active===a[0]));
  return pick(pool.length?pool:activePool())[0];
}
function supportPool(){
  const cap=gemCapFor(runSel);
  return SUPPORTS.filter(s=>{
    if(s[2]>cap)return false;
    if(/^Vaal /.test(s[0])&&runSel.kind==='act'&&runSel.act<8)return false;
    if(s[3]==='normal')return true;
    if(runSel.kind==='act')return false; // awakened/exceptional só mapa/lab eterno
    const t=runSel.kind==='lab'?4+runSel.lab*4:runSel.tier;
    return s[3]==='awakened'?t>=11:t>=6;});
}
function randomSupportName(){
  const all=supportPool();
  const ch=cur();
  const fits=s=>{ // soquete livre da cor num grupo ligado com ativa compatível
    for(const slot in ch.gear||{}){const it=ch.gear[slot];if(!it||!it.sockets)continue;
      for(const group of linkGroups(it)){
        const actives=group.filter(i=>it.gems&&it.gems[i]&&it.gems[i].gemKind==='active');
        if(!actives.length)continue;
        if(!actives.some(i=>supportCompatible(s[0],{active:it.gems[i].name,supports:[]})))continue;
        if(group.some(i=>!(it.gems&&it.gems[i])&&socketFits(it.sockets[i],s[0])))return true;}}
    return false;};
  const pool=all.filter(fits);
  return pick(pool.length?pool:all)[0];
}
/* Parcela elemental do dano dos monstros, por tema do ato — é o que faz
   resistência (e a maldição) importar. Elite +10pp, boss +15pp (teto 70%). */
const ACT_ELEMENT={1:['cold',0.25],2:['chaos',0.30],3:['fire',0.35],4:['fire',0.40],5:['fire',0.45],
  6:['cold',0.45],7:['chaos',0.45],8:['fire',0.50],9:['chaos',0.50],10:['fire',0.55]};
function enemyElement(kind){
  let el,share;
  if(runSel.kind==='map'||runSel.kind==='lab'){el=pick(['fire','cold','lightning','chaos']);share=0.50;}
  else{[el,share]=ACT_ELEMENT[runSel.act]||['fire',0.3];
    if(runSel.act===8&&Math.random()<0.5)el='cold';} // Solaris (fogo) e Lunaris (gelo)
  if(kind==='elite')share+=0.10;if(kind==='boss')share+=0.15;
  return{element:el,elemShare:Math.min(0.70,share)};
}
function spawnEnemy(kind){
  const a=rnd(0,6.28),d=Math.hypot(W,H)*0.52+rnd(0,120);
  const diff=runDiff();
  const hpScale=enemyHpMul(diff,runDepth,time)*(1+(mapFxNow.enemyLife||0)/100);
  const dmgMul=enemyDamageMul(diff,runDepth);
  const T=ENEMY_TUNING[kind]||ENEMY_TUNING.chaser;
  const base=Object.assign({x:P.x+Math.cos(a)*d,y:P.y+Math.sin(a)*d,flash:0,dead:false,boss:false,elite:false,dot:0,slow:0,
    kind,atkCd:rnd(0.1,0.5),atkInterval:T.atkCd,crit:T.crit||0,seed:rnd(0,6.28),face:1,walkPhase:rnd(0,6.28)},enemyElement(kind));
  const spd=Array.isArray(T.speed)?rnd(T.speed[0],T.speed[1]):T.speed;
  Object.assign(base,{r:kind==='boss'?44:kind==='elite'?27:kind==='tank'?24:kind==='fast'?12:15,
    hp:T.hp*hpScale,maxhp:T.hp*hpScale,speed:spd*enemySpeedMul(diff),dmg:T.dmg*dmgMul,
    xp:kind==='boss'?60:kind==='elite'?22:kind==='tank'?4:1,
    color:kind==='boss'?(runSel.kind==='map'?'#ff5a3c':runSel.kind==='lab'?'#c9a227':actInfo(runSel.act).color)
      :kind==='elite'?'#ffb03c':kind==='fast'?'#7fe0a8':kind==='tank'?'#8fb7ff':'#c65b7c',
    boss:kind==='boss',elite:kind==='elite',
    name:kind==='boss'?(runSel.kind==='map'?'Chefe do mapa':runSel.kind==='lab'?'Izaro, o Imperador':actInfo(runSel.act).boss):undefined});
  base.dmg*=1+((mapFxNow.enemyDmg||0)+(atlasFx.enemyDmg||0))/100;
  base.speed*=1+(mapFxNow.enemySpeed||0)/100;
  if(mapFxNow.extraElement&&Math.random()<0.5){base.element=mapFxNow.extraElement;base.elemShare=Math.min(0.75,(base.elemShare||0.3)+0.2);}
  enemies.push(base);grid.insert(base);
}
/* ---------- Conjuração por comportamento ---------- */
function effectiveBehavior(g){
  if(g.supports.some(x=>/Spell Totem Support|Ballista Totem Support/.test(x)))return'totem';
  if(g.supports.some(x=>/Trap Support/.test(x)))return'trap';
  return g.behavior;
}
function spawnEntity(list,g,kind,x,y,m){
  const st=entityStats(kind,g.level,P.maxhp,m);
  const e={x,y,cd:rnd(0,.3),group:g,color:g.element.color,kind,icon:st.icon,
    hp:st.maxhp,maxhp:st.maxhp,r:st.r,speed:st.speed,dmgMul:st.dmgMul,
    life:st.life,lifeMax:st.life,armT:kind==='trap'?0.45:0,flash:0,dead:false,seed:rnd(0,6.28),face:1,walkPhase:rnd(0,6.28),atkT:0,moving:0};
  list.push(e);if(g.vfx)burstFx(parts,PART_CAP,x,y,g.vfx,12,150);else burst(x,y,g.element.color,10,130);return e;
}
function modsOf(g){return g._mods||(g._mods=supportMods(g));} // suportes só mudam ao soquetar
/* Som de impacto por família + forma da skill fora do projétil */
const IMPACT_BY_VFX={burst:'explosion',shards:'shatter',zap:'thunder',splash:'splash',cracks:'slam',ring:'bell'};
function impactSfx(spec,vfx){const fam=(spec&&spec.sound)||(vfx&&IMPACT_BY_VFX[vfx.impact]);
  if(fam)sfx('impact-'+fam);}
function shapeLine(vfx,x,y,scale,ang){if(!vfx)return;
  lines.push({shapeFx:true,vfx,x,y,scale:scale||1.6,ang:ang||0,life:.3,born:time,glow:glowSprite,color:vfx.c1});}
function addZone(kind,x,y,r,life,g,vfx,extra){const z=Object.assign(
  {kind,x,y,r,life,lifeMax:life,tick:0,group:g,color:vfx?vfx.c1:'#fff',vfx},extra||{});
  zones.push(z);return z;}
function coneHit(O,ang,range,arcHalf,cb){grid.query(O.x,O.y,range+48,e=>{
  const d=Math.sqrt(dist2(O,e));if(d>range+e.r)return;
  let da=Math.abs(Math.atan2(e.y-O.y,e.x-O.x)-ang);if(da>Math.PI)da=2*Math.PI-da;
  if(da<arcHalf||d<54)cb(e,d);});}
function segDist(x,y,w){const dx=w.x2-w.x1,dy=w.y2-w.y1,L2=dx*dx+dy*dy||1;
  let t=((x-w.x1)*dx+(y-w.y1)*dy)/L2;t=clamp(t,0,1);
  return Math.hypot(x-(w.x1+dx*t),y-(w.y1+dy*t));}
function nearestCorpse(x,y,maxD){let best=null,bd=maxD*maxD;
  for(const c of corpses){const d=(c.x-x)*(c.x-x)+(c.y-y)*(c.y-y);if(d<bd){bd=d;best=c;}}return best;}
function blinkPlayer(dx,dy,dist,g,spec){ // movimento MOVE o jogador, com afterimage
  ghosts.push({x:P.x,y:P.y,face:P.face,life:0.34,phase:P.movePhase});
  P.x+=dx*dist;P.y+=dy*dist;P.face=dx<0?-1:dx>0?1:P.face;
  ghosts.push({x:P.x,y:P.y,face:P.face,life:0.3,phase:P.movePhase});
  if(g)burstFx(parts,PART_CAP,P.x,P.y-20,g.vfx,10,150);
  impactSfx(spec||{sound:'blink'},g&&g.vfx);}
function behavior0(g){return effectiveBehavior(g);}
function castGroup(g,origin){
  const O=origin||P;const fromEntity=!!origin;
  const spec=lowSpec(g.active);
  if(O&&g.behavior!=='aura'){O.atkT=0.18;O.atkColor=g.element.color;}
  const m=modsOf(g);const vfx=g.vfx||vfxFor(g.active,g.meta);const col=vfx.c1;
  const behavior=fromEntity?g.behavior:effectiveBehavior(g);
  if(!fromEntity&&behavior!=='aura'&&time-(g._sfxT||0)>0.22){g._sfxT=time;sfx('cast-'+g.element.name);}
  if(!fromEntity&&behavior!=='aura')burstFx(parts,PART_CAP,O.x,O.y-24,vfx,5,90);
  // conjurar raio dentro do Orb of Storms dispara raio extra do orbe
  if(!fromEntity&&g.element.name==='lightning'&&behavior!=='orb')
    for(const z of zones)if(z.kind==='orb'&&dist2(z,P)<z.r*z.r)z.zapNow=true;
  const critC=critChanceNow(m)+(spec&&spec.critBonus||0);
  const hit=(e,base,opts)=>{opts=opts||{};const crit=Math.random()*100<critC;
    hurtEnemy(e,groupDamage(g,base)*(fromEntity?m.entityDmg*(O.dmgMul||1):1)*(crit?(P.critMulti+m.critMulti)/100:1)*(opts.mul||1),crit,
      Object.assign({dot:m.dot,knock:m.knock,leech:fromEntity?0:m.leech,leechMana:fromEntity?0:m.leechMana,
        ailment:m.ailment+(spec&&spec.ailment||0),pcoc:m.pcoc,enduranceStun:m.enduranceStun,
        gem:g.active,element:opts.element||g.element.name},opts));};
  const cdOf=base=>base/(P.castMul*m.speed);
  const fireProj=(x,y,ang,sp,extra)=>{if(projs.length>=PROJ_CAP)return;
    projs.push(Object.assign({x,y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,r:6,life:1.15,color:col,vfx,born:time,
      dmg:groupDamage(g,17)*(fromEntity?m.entityDmg*(O.dmgMul||1):1),critC,critMulti:P.critMulti+m.critMulti,
      element:g.element.name,ailment:m.ailment+(spec&&spec.ailment||0),leechMana:fromEntity?0:m.leechMana,
      pierce:m.pierce,chain:m.chain,fork:m.fork,dot:m.dot,knock:m.knock,leech:fromEntity?0:m.leech,
      spec,group:g,hit:new Set()},extra||{}));};
  switch(behavior){
    case 'bloodrage': P.bloodRage=10;return 9;
    case 'aura': return 3;
    case 'stance': { // Blood and Sand: alterna postura (reserva em AURAS)
      P.stance=P.stance==='blood'?'sand':'blood';
      floater(P.x,P.y-44,P.stance==='blood'?'🩸 Blood: +área melee':'🏜 Sand: +velocidade',
        P.stance==='blood'?'#ff7a7a':'#e8d8a8');
      lines.push({vfx,nova:true,x:P.x,y:P.y,r:10,maxR:74,life:.35,color:P.stance==='blood'?'#ff5a3c':'#e8d8a8'});
      shapeLine(vfx,P.x,P.y-30,1.2);impactSfx(spec,vfx);
      return spec.cd;}
    case 'banner': { // War Banner: planta estandarte, consome Valor
      const valor=P.valor||0;P.valor=0;
      let b=totems.find(t=>t.kind==='banner'&&t.group===g&&!t.dead);
      if(!b)b=spawnEntity(totems,g,'banner',P.x,P.y,m);
      b.x=P.x;b.y=P.y;b.life=b.lifeMax=spec.life+Math.min(5,valor*0.12);
      b.auraR=spec.r*(1+Math.min(0.5,valor*0.012));b.hp=b.maxhp;
      lines.push({vfx,nova:true,x:P.x,y:P.y,r:12,maxR:b.auraR,life:.4,color:'#ff5a3c'});
      shapeLine(vfx,P.x,P.y-46,1.5);impactSfx(spec,vfx);
      floater(P.x,P.y-52,'🚩 War Banner'+(valor?' · Valor '+valor:''),'#ffd94d');
      return cdOf(spec.cd);}
    case 'guard': { // Steelskin: camada que absorve dano
      P.guard={amt:P.maxhp*spec.absorbFrac,t:spec.life};
      shapeLine(vfx,P.x,P.y-26,1.7);impactSfx(spec,vfx);
      floater(P.x,P.y-46,'🛡 Steelskin','#d8dee8');
      return cdOf(spec.cd);}
    case 'wall': { // Flame Wall (linha que queima) / Frost Wall (bloqueia)
      const t=nearest(P.x,P.y,560);
      const ang=t?Math.atan2(t.y-P.y,t.x-P.x):(P.face<0?Math.PI:0);
      const cx=P.x+Math.cos(ang)*135,cy=P.y+Math.sin(ang)*135;
      const px=Math.cos(ang+Math.PI/2)*spec.length/2,py=Math.sin(ang+Math.PI/2)*spec.length/2;
      walls.push({kind:spec.wallKind,x1:cx-px,y1:cy-py,x2:cx+px,y2:cy+py,cx,cy,ang,
        life:spec.life*m.duration,lifeMax:spec.life*m.duration,group:g,vfx,tick:0,seed:rnd(0,9)});
      shapeLine(vfx,cx,cy-18,1.8,ang);impactSfx(spec,vfx);
      return cdOf(spec.cd);}
    case 'orb': { // Orb of Storms: orbe estacionário soltando raios
      const t=nearest(P.x,P.y,620);const x=t?t.x:P.x,y=t?t.y:P.y;
      addZone('orb',x,y,spec.r*m.aoe,spec.life*m.duration,g,vfx,{tick:0.1});
      shapeLine(vfx,x,y-20,1.9);impactSfx(spec,vfx);
      return cdOf(spec.cd);}
    case 'mark': { // Sniper's Mark: alvo único (o mais forte), marca na cabeça
      let t=null;grid.query(P.x,P.y,640,e=>{if(e.hp>0&&(!t||e.maxhp>t.maxhp))t=e;});
      if(!t)return 0.5;
      t.mark={t:spec.duration,group:g};
      shapeLine(vfx,t.x,t.y-t.r-34,1.3);impactSfx(spec,vfx);
      floater(t.x,t.y-t.r-52,"🎯 Sniper's Mark",'#ff7a7a');
      return cdOf(spec.cd);}
    case 'detonate-mines': { // só detona o que já está em campo, em sequência
      const armed=traps.filter(tr=>!tr.dead&&tr.armT<=0);
      if(!armed.length)return 0.5; // sem minas = sem efeito (e sem dano próprio)
      armed.forEach((tr,i)=>{tr.detonateAt=time+i*0.12;});
      impactSfx(spec,vfx);
      return cdOf(spec.cd);}
    case 'detonate-dead': { // cadáver é a munição
      const c=nearestCorpse(P.x,P.y,660);if(!c)return 0.45;
      corpses.splice(corpses.indexOf(c),1);
      const R=spec.aoe*P.aoeMul*m.aoe;
      lines.push({vfx,nova:true,x:c.x,y:c.y,r:10,maxR:R,life:.34,color:col});
      shapeLine(vfx,c.x,c.y-16,2.0);impactSfx(spec,vfx);shake=Math.max(shake,2.5);
      grid.query(c.x,c.y,R+48,e=>{if(dist2(c,e)<(R+e.r)*(R+e.r))
        hit(e,20,{mul:Math.min(4,1+c.maxhp*spec.corpseFrac/Math.max(20,groupDamage(g,20)))});});
      burstFx(parts,PART_CAP,c.x,c.y,vfx,18,240);
      return cdOf(spec.cd);}
    case 'contagion': { // DoT num alvo; espalha ao morrer (hook no hurtEnemy)
      const t=nearest(P.x,P.y,600);if(!t)return 0.5;
      t.contagion={dps:groupDamage(g,spec.dmg),t:spec.duration,tMax:spec.duration,group:g};
      shapeLine(vfx,t.x,t.y-t.r-26,1.25);impactSfx(spec,vfx);
      burstFx(parts,PART_CAP,t.x,t.y,vfx,10,140);
      return cdOf(spec.cd);}
    case 'frost-bomb': { // pulsa debuff, explode com atraso
      const t=nearest(P.x,P.y,620);if(!t)return 0.5;
      addZone('frostbomb',t.x,t.y,spec.r*P.aoeMul*m.aoe,spec.delay+0.1,g,vfx,
        {explodeT:spec.delay,dmg:spec.dmg});
      shapeLine(vfx,t.x,t.y-14,1.7);impactSfx(spec,vfx);
      return cdOf(spec.cd);}
    case 'crushing-fist': { // retaliação: só armado após bloquear/esquivar
      if(!P.retaliation)return 0.4;
      const t=nearest(P.x,P.y,460);if(!t)return 0.4;
      P.retaliation=false;
      const ang=Math.atan2(t.y-P.y,t.x-P.x),R=spec.range*P.aoeMul*m.aoe;
      lines.push({vfx,arc:true,x:P.x,y:P.y,r:R,ang,life:.26,color:col});
      shapeLine(vfx,t.x,t.y-30,3.4,Math.PI/2);impactSfx(spec,vfx);shake=Math.max(shake,5);
      coneHit(P,ang,R,1.0,e=>{hit(e,spec.dmg,{knock:2.5});e.stunT=Math.max(e.stunT||0,0.8);});
      burstFx(parts,PART_CAP,t.x,t.y,vfx,20,260);
      return cdOf(spec.cd);}
    case 'smite': { // golpe + raio cai num próximo + aura temporária
      const t=nearest(P.x,P.y,420);const ang=t?Math.atan2(t.y-P.y,t.x-P.x):0;
      const R=spec.range*P.aoeMul*m.aoe*(P.stance==='blood'?1.15:1);
      lines.push({vfx,arc:true,x:P.x,y:P.y,r:R,ang,life:.22,color:col});
      let landed=false;
      coneHit(P,ang,R,1.15,e=>{hit(e,spec.dmg);landed=true;});
      const boltT=nearest(P.x,P.y,480);
      if(boltT){lines.push({vfx,seed:rnd(0,9),x1:boltT.x,y1:boltT.y-190,x2:boltT.x,y2:boltT.y,life:.2,color:'#ffe27a',width:6});
        lines.push({vfx,nova:true,x:boltT.x,y:boltT.y,r:8,maxR:spec.boltR,life:.3,color:col});
        shapeLine(vfx,boltT.x,boltT.y-24,1.6);
        grid.query(boltT.x,boltT.y,spec.boltR+44,e=>{if(dist2(boltT,e)<(spec.boltR+e.r)*(spec.boltR+e.r))
          hit(e,spec.boltDmg,{element:'lightning',ailment:45});});
        landed=true;}
      if(landed){P.smiteT=spec.auraT;impactSfx(spec,vfx);}
      return cdOf(spec.cd);}
    case 'holy-strike': { // golpe do jogador + Holy Armaments em formação
      const t=nearest(P.x,P.y,430);if(!t)return 0.35;
      const ang=Math.atan2(t.y-P.y,t.x-P.x);
      lines.push({vfx,arc:true,x:P.x,y:P.y,r:spec.range,ang,life:.2,color:col});
      if(Math.hypot(t.x-P.x,t.y-P.y)<=spec.range+t.r+26){
        hit(t,spec.dmg);impactSfx(spec,vfx);
        const arms=minions.filter(x=>x.kind==='armament'&&x.group===g&&!x.dead);
        if(arms.length<spec.armamentCap){
          const a=spawnEntity(minions,g,'armament',P.x,P.y-40,m);
          a.invuln=true;a.hp=a.maxhp=1e9;arms.push(a);}
        for(const a of arms){a.atkT=0.22;a.strikeX=t.x;a.strikeY=t.y;
          lines.push({vfx,seed:rnd(0,9),x1:a.x,y1:a.y,x2:t.x,y2:t.y,life:.16,color:'#ffd94d'});
          shapeLine(vfx,t.x,t.y-20,1.15);
          hurtEnemy(t,groupDamage(g,spec.dmg*spec.armamentFrac),false,
            {element:'lightning',gem:g.active,noRelic:true});}}
      return cdOf(spec.cd);}
    case 'cone-channel': { // Blight / Lightning Tendrils: cone contínuo à frente
      const t=nearest(P.x,P.y,560);if(!t)return 0.3;
      const ang=Math.atan2(t.y-P.y,t.x-P.x),R=spec.range*P.aoeMul*m.aoe;
      lines.push({vfx,cone:true,x:P.x,y:P.y-8,r:R,ang,arcHalf:spec.arcHalf,seed:rnd(0,9),life:spec.cd+0.06,color:col});
      let any=false;
      coneHit(P,ang,R,spec.arcHalf,e=>{any=true;hit(e,spec.dmg);
        if(spec.stacks){const b=e.blight=e.blight||{stacks:0,t:0,dps:0,group:g};
          b.stacks=Math.min(20,b.stacks+1);b.t=2.2;b.dps=groupDamage(g,2.2)*b.stacks;b.group=g;
          e.slow=Math.max(e.slow,0.5);}}); // hinder
      if(any)impactSfx(spec,vfx);
      return cdOf(spec.cd);}
    case 'curse': {const R=340*P.aoeMul*m.aoe;let n=0;
      grid.query(O.x,O.y,R,e=>{if(dist2(O,e)<R*R){e.curse={name:g.active,t:6};n++;}});
      if(n)lines.push({vfx,nova:true,x:O.x,y:O.y,r:12,maxR:R,life:.3,color:col});
      return cdOf(3.5);}
    case 'warcry': {const R=190*P.aoeMul*m.aoe;
      lines.push({vfx,nova:true,x:O.x,y:O.y,r:12,maxR:R,life:.35,color:col});
      grid.query(O.x,O.y,R,e=>{if(dist2(O,e)<R*R){e.slow=Math.max(e.slow,1.6);hit(e,13);}});
      if(!fromEntity){P.hp=Math.min(P.maxhp,P.hp+6);if(/Enduring Cry/.test(g.active))gainCharge('endurance',2);}
      return cdOf(4.2);}
    case 'minion': {
      const kind=(spec&&spec.kind)||entityKindForGem(g.active);
      const st=entityStats(kind,g.level,P.maxhp,m);
      const want=clamp((spec&&spec.cap||st.cap)+m.minionCount,1,12); // cap da skill, não fórmula comum
      const mine=minions.filter(x=>x.group===g&&!x.dead);
      if(mine.length<want){
        let x=P.x+rnd(-56,56),y=P.y+rnd(-56,56);
        if(spec&&spec.fromCorpse){const c=nearestCorpse(P.x,P.y,520);
          if(c){x=c.x;y=c.y;corpses.splice(corpses.indexOf(c),1);}} // Raise Zombie de um cadáver
        spawnEntity(minions,g,kind,x,y,m);impactSfx(spec,vfx);}
      else for(const mn of mine)if(!mn.invuln)mn.hp=Math.min(mn.maxhp,mn.hp+mn.maxhp*0.08);
      return cdOf(kind==='spirit'?0.5:1.15);}
    case 'totem': {
      if(fromEntity){const kind=spec&&spec.totemKind;
        if(kind==='decoy'){ // só provoca: pulso de taunt, sem dano
          lines.push({vfx,nova:true,x:O.x,y:O.y,r:10,maxR:190,life:.35,color:col});
          shapeLine(vfx,O.x,O.y-40,1.2);return 1.6;}
        if(kind==='rejuvenation'){ // aura de regen (antes inalcançável)
          const R=260;lines.push({vfx,nova:true,x:O.x,y:O.y,r:10,maxR:R,life:.4,color:'#7fe08a'});
          if(dist2(O,P)<R*R)P.hp=Math.min(P.maxhp,P.hp+P.maxhp*0.02);
          for(const mn of minions)if(!mn.dead&&dist2(O,mn)<R*R)
            mn.hp=Math.min(mn.maxhp,mn.hp+mn.maxhp*0.03);
          return 1;}
        if(kind==='devouring'){ // consome cadáveres, devolve vida/mana
          const c=nearestCorpse(O.x,O.y,340);if(!c)return 0.6;
          corpses.splice(corpses.indexOf(c),1);
          lines.push({vfx,seed:rnd(0,9),x1:c.x,y1:c.y,x2:O.x,y2:O.y-24,life:.3,color:'#b78bff'});
          shapeLine(vfx,O.x,O.y-34,1.3);impactSfx(spec,vfx);
          P.hp=Math.min(P.maxhp,P.hp+P.maxhp*0.035);
          P.mana=Math.min(P.maxmana*(1-P.reserve),P.mana+P.maxmana*0.05);
          floater(P.x,P.y-40,'+vida/mana','#7fe08a');
          return 0.9;}
        const t=nearest(O.x,O.y,560);if(!t)return 0.5;
        if(kind==='ballista'){ // cone de flechas a curto alcance
          const a=Math.atan2(t.y-O.y,t.x-O.x),n=(spec.projCount||5)+m.proj;
          for(let i=0;i<n;i++)fireProj(O.x,O.y-18,a+(i-(n-1)/2)*0.17,600,
            {life:0.5,dmg:groupDamage(g,13)*m.entityDmg*(O.dmgMul||1),leech:0});
          impactSfx(spec,vfx);return cdOf(0.85);}
        if(kind==='holy-flame'){ // projéteis de fogo + consecrated ground
          if(!zones.some(z=>z.kind==='consecrated'&&z.totem===O))
            addZone('consecrated',O.x,O.y,120,2.2,g,vfx,{totem:O});
          const a=Math.atan2(t.y-O.y,t.x-O.x),n=1+m.proj;
          for(let i=0;i<n;i++)fireProj(O.x,O.y-20,a+(i-(n-1)/2)*0.14,540,
            {life:1.05,dmg:groupDamage(g,14)*m.entityDmg*(O.dmgMul||1),leech:0});
          return cdOf(0.7);}
        if(/Shockwave/.test(g.active)){const R=150*P.aoeMul*m.aoe;
          lines.push({vfx,nova:true,x:O.x,y:O.y,r:12,maxR:R,life:.3,color:col});
          grid.query(O.x,O.y,R,e=>{if(dist2(O,e)<R*R){hit(e,16);e.slow=Math.max(e.slow,0.4);}});
          return cdOf(1.15);}
        const a=Math.atan2(t.y-O.y,t.x-O.x),n=1+m.proj;
        for(let i=0;i<n;i++)fireProj(O.x,O.y-16,a+(i-(n-1)/2)*0.14,560,
          {life:1.1,dmg:groupDamage(g,15)*m.entityDmg*(O.dmgMul||1),leech:0});
        return cdOf(0.8);}
      const kind=(spec&&spec.totemKind==='ballista')?'ballista':'totem';
      const st=entityStats(kind,g.level,P.maxhp,m);
      const mine=totems.filter(t=>t.group===g&&!t.dead);
      if(mine.length<st.cap){const e=spawnEntity(totems,g,kind,P.x+rnd(-95,95),P.y+rnd(-95,95),m);
        e.subtype=spec&&spec.totemKind;impactSfx(spec,vfx);}
      else{const old=mine[0];old.life=old.lifeMax;old.hp=Math.min(old.maxhp,old.hp+old.maxhp*0.25);}
      return cdOf(2.4);}
    case 'trap': {
      if(fromEntity){const eff=spec&&spec.trapEffect;
        impactSfx(spec,vfx);shapeLine(vfx,O.x,O.y-14,1.7);
        if(eff==='bear'){ // prende um alvo: imobiliza, sangra, +dano recebido
          const e=nearest(O.x,O.y,150);if(!e)return 0;
          e.rootT=Math.max(e.rootT||0,spec.root);e.vuln={mul:spec.vuln,t:spec.root+1};
          e.ail=e.ail||{};e.ail.bleed={dps:groupDamage(g,11),t:5};
          hit(e,22);floater(e.x,e.y-e.r-30,'🪤 preso!','#ffd94d');
          return 0;}
        if(eff==='convert'){ // converte o inimigo em aliado temporário
          let e=null;grid.query(O.x,O.y,170,o=>{if(o.hp>0&&!o.boss&&!o.converted&&
            (!e||dist2(O,o)<dist2(O,e)))e=o;});
          if(!e)return 0;
          e.converted=spec.convertT;e.curse=null;
          floater(e.x,e.y-e.r-30,'✦ convertido','#7fe0c8');
          lines.push({vfx,nova:true,x:e.x,y:e.y,r:8,maxR:70,life:.35,color:'#7fe0c8'});
          return 0;}
        const R=(118+8*g.level)*P.aoeMul*m.aoe; // explode / stormblast
        lines.push({vfx,nova:true,x:O.x,y:O.y,r:10,maxR:R,life:.32,color:col});
        grid.query(O.x,O.y,R+44,e=>{if(dist2(O,e)<(R+e.r)*(R+e.r)){
          hit(e,27,eff==='stormblast'?{element:'lightning',ailment:60}:{});}});
        return 0;}
      const st=entityStats('trap',g.level,P.maxhp,m);
      const n=1+Math.min(2,m.minionCount);
      const t=nearest(P.x,P.y,620); // mira no aglomerado, não aleatório ao redor
      for(let i=0;i<n;i++){const bx=t?t.x:P.x+rnd(-120,120),by=t?t.y:P.y+rnd(-120,120);
        const e=spawnEntity(traps,g,'trap',bx+rnd(-46,46),by+rnd(-46,46),m);
        e.subtype=spec&&spec.trapEffect;e.mine=!!(spec&&spec.mine);}
      const mine=traps.filter(t2=>t2.group===g);
      while(mine.length>st.cap+2){const old=mine.shift();old.dead=true;}
      return cdOf(1.35);}
    case 'movement': { // move o JOGADOR (antes: linha até o inimigo, parado)
      if(spec&&spec.charge){ // Shield Charge: investida até o alvo
        const t=nearest(P.x,P.y,620);if(!t)return 0.6;
        const d=Math.hypot(t.x-P.x,t.y-P.y)||1,ang=Math.atan2(t.y-P.y,t.x-P.x);
        blinkPlayer(Math.cos(ang),Math.sin(ang),Math.max(0,d-t.r-30),g,spec);
        lines.push({vfx,arc:true,x:P.x,y:P.y,r:110,ang,life:.24,color:col});
        shapeLine(vfx,P.x+Math.cos(ang)*40,P.y-16,1.6,ang);
        coneHit(P,ang,125,1.1,e=>{hit(e,spec.damage,{knock:spec.knock});
          e.stunT=Math.max(e.stunT||0,spec.stun);});
        shake=Math.max(shake,2.5);
        return cdOf(spec.cd);}
      if(!spec&&(g.meta.tags.includes('AoE')||g.meta.tags.includes('Melee'))){
        const t=nearest(P.x,P.y,620);if(!t)return 0.6;
        const d=Math.hypot(t.x-P.x,t.y-P.y)||1,ang=Math.atan2(t.y-P.y,t.x-P.x);
        blinkPlayer(Math.cos(ang),Math.sin(ang),Math.max(0,d-t.r-26),g,spec);
        lines.push({vfx,nova:true,x:P.x,y:P.y,r:10,maxR:125,life:.32,color:col});
        shapeLine(vfx,P.x,P.y-16,1.6);
        grid.query(P.x,P.y,169,e=>{if(dist2(P,e)<(125+e.r)*(125+e.r))hit(e,24);});
        return cdOf(2.8);}
      const moving=Math.hypot(P.moveDir.x,P.moveDir.y)>0.1&&P.moving>0.25;
      let dx,dy;
      if(moving){dx=P.moveDir.x;dy=P.moveDir.y;}
      else{const t=nearest(P.x,P.y,700); // parado: escapa do mais próximo
        if(t){const d=Math.hypot(P.x-t.x,P.y-t.y)||1;dx=(P.x-t.x)/d;dy=(P.y-t.y)/d;}
        else{dx=P.face;dy=0;}}
      const blinks=(spec&&spec.blinks)||1,dist=(spec&&spec.blinkDist)||230;
      const novaAt=(x,y)=>{if(!(spec&&spec.novaBoth))return;
        lines.push({vfx,nova:true,x,y,r:10,maxR:120,life:.32,color:col});
        shapeLine(vfx,x,y-14,1.5);
        grid.query(x,y,164,e=>{if(dist2({x,y},e)<(120+e.r)*(120+e.r))
          hit(e,spec.damage,{element:'cold',ailment:50});});};
      novaAt(P.x,P.y); // Frostblink: gelo na saída...
      if(blinks>1){for(let i=0;i<blinks;i++) // Quickstep: série de teleportes curtos
          P.blinkQueue.push({t:i*0.14,dx,dy,dist,g,spec});}
      else blinkPlayer(dx,dy,dist,g,spec);
      if(blinks===1)novaAt(P.x,P.y); // ...e na chegada
      return cdOf((spec&&spec.cd)||2.8);}
    case 'nova': {const R=(112+10*g.level)*P.aoeMul*m.aoe;
      lines.push({vfx,nova:true,x:O.x,y:O.y,r:12,maxR:R,life:.34,color:col});
      shapeLine(vfx,O.x,O.y-16,1.8);impactSfx(spec,vfx);
      grid.query(O.x,O.y,R+44,e=>{if(dist2(O,e)<(R+e.r)*(R+e.r))hit(e,17);});
      burstFx(parts,PART_CAP,O.x,O.y,vfx,14,210);shake=Math.max(shake,2);return cdOf(2.3);}
    case 'melee': case 'melee-projectile': {
      const t=nearest(O.x,O.y,520);
      const range=((spec&&spec.range)||128+8*g.level)*P.aoeMul*m.aoe*
        (P.stance==='blood'?1.12:P.stance==='sand'?0.94:1);
      if(spec&&spec.mode==='single'&&(!t||Math.hypot(t.x-O.x,t.y-O.y)>range+t.r+30))
        return 0.3; // golpe de alvo único não bate no ar
      const ang=t?Math.atan2(t.y-O.y,t.x-O.x):0;
      const baseDmg=(spec&&spec.dmg)||25;
      const strike=(e,mul)=>{let d=baseDmg*(mul||1);
        if(spec&&spec.shieldDmg)d+=(P.armor+P.maxes)*0.02; // Shield Crush: defesa do escudo
        hit(e,d,{knock:(spec&&spec.knock)||m.knock});
        if(spec&&spec.stun)e.stunT=Math.max(e.stunT||0,spec.stun);
        if(spec&&spec.bleedChance&&Math.random()*100<spec.bleedChance){
          e.ail=e.ail||{};e.ail.bleed={dps:groupDamage(g,9),t:5};}
        if(spec&&spec.poisonLong){e.ail=e.ail||{};e.ail.poison=e.ail.poison||[];
          e.ail.poison.push({dps:groupDamage(g,10),t:8}); // Viper: poison longo empilhável
          if(e.ail.poison.length>30)e.ail.poison.shift();}
        if(spec&&spec.shatter&&e.ail&&e.ail.freeze>0){ // Glacial Hammer estilhaça congelado
          e.ail.freeze=0;hit(e,baseDmg*0.9,{element:'cold'});
          lines.push({vfx,nova:true,x:e.x,y:e.y,r:8,maxR:95,life:.3,color:col});
          grid.query(e.x,e.y,139,o=>{if(o!==e&&dist2(e,o)<95*95)hit(o,12,{element:'cold'});});}};
      if(spec&&spec.mode==='spikes'){ // Perforate: estacas em fileira (+stance)
        const n=spec.spikes+(P.stance==='blood'?2:0);
        for(let i=1;i<=n;i++){const sx=O.x+Math.cos(ang)*range*i/n,sy=O.y+Math.sin(ang)*range*i/n;
          shapeLine(vfx,sx,sy-8,1.05,-Math.PI/2);
          grid.query(sx,sy,74,e=>{if(dist2({x:sx,y:sy},e)<(58+e.r)*(58+e.r)&&!e._perf){
            e._perf=time;strike(e);}});}
        for(const e of enemies)if(e._perf===time)e._perf=0;
      }else if(spec&&spec.mode==='single'){
        const hitsN=spec.hits||1; // Double Strike: dois golpes
        for(let i=0;i<hitsN;i++){
          lines.push({vfx,arc:true,x:O.x,y:O.y,r:range,ang:ang+(i?0.35:-0.1),life:.18,color:col});
          strike(t);}
        shapeLine(vfx,t.x,t.y-16,1.25,ang);
      }else{ // arco/cone (Cleave, Ground Slam, Shield Crush, legado)
        const arcHalf=(spec&&spec.arcHalf)||1.25;
        lines.push({vfx,arc:true,x:O.x,y:O.y,r:range,ang,life:.22,color:col});
        coneHit(O,ang,range,arcHalf,e=>strike(e));
        shapeLine(vfx,O.x+Math.cos(ang)*range*0.72,O.y+Math.sin(ang)*range*0.72-10,1.35,ang);}
      if(spec&&spec.fortify)P.fortifyT=spec.fortify; // Vigilant Strike
      impactSfx(spec,vfx);
      burstFx(parts,PART_CAP,O.x+Math.cos(ang)*range*0.7,O.y+Math.sin(ang)*range*0.7,vfx,10,190);
      if(behavior==='melee-projectile'&&t){
        if(spec.lobCount){for(let i=0;i<spec.lobCount;i++){ // Molten Strike: magma cai em AoE
          const a=rnd(0,6.28),d=rnd(30,130),lx=t.x+Math.cos(a)*d,ly=t.y+Math.sin(a)*d;
          const dd=Math.hypot(lx-O.x,ly-O.y)||1;
          fireProj(O.x,O.y-24,Math.atan2(ly-O.y,lx-O.x),430,
            {life:dd/430,dmg:groupDamage(g,15),lobAoe:spec.lobAoe,leech:0});}}
        else{const n=spec.projCount+m.proj; // Frost Blades: projéteis a partir do alvo
          for(let i=0;i<n;i++)fireProj(t.x,t.y-10,ang+(i-(n-1)/2)*(spec.projSpread||0.3),560,
            {life:0.85,dmg:groupDamage(g,14),leech:0});}}
      return cdOf(((spec&&spec.cd)||0.85)*(P.stance==='sand'?0.88:1));}
    case 'meteor': {const t=nearest(O.x,O.y,640);if(!t)return 0.7;
      const R=(96+9*g.level)*P.aoeMul*m.aoe;
      addZone('meteor',t.x,t.y,R,1.6*m.duration,g,vfx);
      lines.push({vfx,nova:true,x:t.x,y:t.y,r:10,maxR:R,life:.3,color:col});
      shapeLine(vfx,t.x,t.y-16,1.8);impactSfx(spec,vfx);
      grid.query(t.x,t.y,R+44,e=>{if(dist2(t,e)<(R+e.r)*(R+e.r))hit(e,22);});
      burstFx(parts,PART_CAP,t.x,t.y,vfx,16,230);
      return cdOf(1.7);}
    case 'beam': {const t=nearest(O.x,O.y,560);if(!t)return 0.5;
      lines.push({vfx,seed:rnd(0,9),x1:O.x,y1:O.y-8,x2:t.x,y2:t.y,life:.16,color:col,width:5});
      hit(t,15);
      if(m.chain>0){const nx=nearest(t.x,t.y,220,new Set([t]));
        if(nx){lines.push({x1:t.x,y1:t.y,x2:nx.x,y2:nx.y,life:.16,color:col});hit(nx,10);}}
      return cdOf(0.42);}
    default: { // projétil: parâmetros NATIVOS da spec + suportes por cima
      const t=nearest(O.x,O.y,680);if(!t)return 0.5;
      const baseA=Math.atan2(t.y-O.y,t.x-O.x);
      if(spec&&spec.coneFront){ // Galvanic Arrow: cone de raio à frente
        const cf=spec.coneFront;
        lines.push({vfx,cone:true,x:O.x,y:O.y-8,r:cf.range,ang:baseA,arcHalf:cf.arcHalf,seed:rnd(0,9),life:.22,color:col});
        coneHit(O,baseA,cf.range,cf.arcHalf,e=>hit(e,cf.dmg,{element:'lightning',ailment:35}));
        impactSfx(spec,vfx);}
      const n=((spec&&spec.count)||1)+m.proj+P.extraProj;
      const spread=(spec&&spec.spread)||0.15;
      for(let i=0;i<n;i++){const a=baseA+(i-(n-1)/2)*spread+(spec&&spec.ricochet?rnd(-0.25,0.25):0);
        fireProj(O.x,O.y-6,a,(spec&&spec.speed)||580,{
          life:(spec&&spec.life)||1.15,r:(spec&&spec.r)||6,
          dmg:groupDamage(g,17*((spec&&spec.dmgFrac)||1))*(fromEntity?m.entityDmg*(O.dmgMul||1):1),
          pierce:m.pierce+((spec&&spec.pierce)||0),
          chain:m.chain+((spec&&spec.chain)||0)+(g.meta.tags.includes('Chaining')&&!spec?1:0)});}
      return cdOf(0.58);}
  }
}
/* ---------- Level up na run ---------- */
const slug=n=>n.toLowerCase().replace(/'/g,'').replace(/ /g,'-');
const TAG_PT={Spell:'magia',Attack:'ataque',Melee:'corpo a corpo',Projectile:'projétil',Bow:'arco',AoE:'área',
  Fire:'fogo',Cold:'gelo',Lightning:'raio',Chaos:'caos',Physical:'físico',Minion:'minion',Totem:'totem',
  Trap:'armadilha',Mine:'mina',Aura:'aura',Herald:'arauto',Curse:'maldição',Hex:'maldição',Mark:'marca',
  Warcry:'grito de guerra',Movement:'movimento',Travel:'movimento',Nova:'nova',Channelling:'canalizada',
  Duration:'duração',Strike:'golpe',Slam:'impacto',Chaining:'encadeia',Critical:'crítico',Guard:'guarda',
  Brand:'marca rúnica',Trigger:'gatilho',Stance:'postura',Banner:'estandarte'};
function activeDesc(name){
  const meta=ACTIVE_MAP[name];if(!meta)return'';
  const beh={projectile:'Dispara projéteis no inimigo mais próximo',melee:'Golpeia inimigos ao redor',
    nova:'Explode em nova ao redor de você',beam:'Feixe contínuo no alvo',meteor:'Chuva de impacto em área',
    minion:'Invoca aliados que lutam por você',totem:'Planta um totem que usa a habilidade',
    trap:'Arma armadilhas que disparam ao pisar',aura:'Aura permanente (reserva mana)',
    curse:'Amaldiçoa inimigos ao redor',warcry:'Grito que concede charges/buff',
    movement:'Move você (blink/investida)',bloodrage:'Buff de frenesi ao matar',
    'cone-channel':'Cone canalizado à frente',stance:'Postura com reserva (alterna Blood/Sand)',
    banner:'Planta estandarte de aura (Valor ao matar)',guard:'Camada que absorve dano',
    wall:'Parede em linha',orb:'Orbe estacionário que solta raios',
    mark:'Marca um alvo: projéteis dividem dele','detonate-mines':'Detona as minas em campo',
    'detonate-dead':'Explode um cadáver em área',contagion:'DoT que espalha ao matar',
    'frost-bomb':'Bomba que pulsa debuff e explode','crushing-fist':'Retaliação após bloquear/esquivar',
    smite:'Golpe + raio + aura temporária','holy-strike':'Golpe + armas sagradas flutuantes',
    'melee-projectile':'Golpe melee + projéteis'}[gemBehavior(meta)]||'Habilidade ativa';
  const tags=meta.tags.map(t=>TAG_PT[t]).filter(Boolean);
  return beh+(tags.length?' · '+[...new Set(tags)].join(', '):'')+' · requer nível '+meta.req+'.';}
function supportDesc(name){
  const sp=SUPPORT_MAP[name];const n=name;
  const fx=/Greater Multiple Projectiles|Multiple Projectiles|Volley/.test(n)?'Mais projéteis (dano um pouco menor)'
    :/Fork/.test(n)?'Projéteis bifurcam ao acertar':/Chain/.test(n)?'Projéteis encadeiam pra outro inimigo'
    :/Pierce/.test(n)?'Projéteis perfuram inimigos':/Spell Echo|Unleash|Multistrike/.test(n)?'Repete a habilidade'
    :/Faster|Swift|Momentum/.test(n)?'Mais velocidade de ataque/conjuração'
    :/Increased Area|Pulverise|Ancestral Call|Melee Splash|Spell Cascade/.test(n)?'Área de efeito maior'
    :/Concentrated/.test(n)?'Área menor, dano bem maior'
    :/Minion Damage|Predator|Feeding Frenzy/.test(n)?'Minions com muito mais dano'
    :/Minion Life|Meat Shield/.test(n)?'Minions bem mais resistentes'
    :/Minion Speed/.test(n)?'Minions mais rápidos'
    :/Multiple Totems|Cluster Traps|Multiple Traps|Minefield|Summon Phantasm/.test(n)?'Mais entidades invocadas'
    :/Trap|Totem/.test(n)?'Converte/fortalece a habilidade como entidade'
    :/Increased Critical Damage/.test(n)?'Críticos muito mais fortes'
    :/Critical/.test(n)?'Muito mais chance de crítico'
    :/Leech|Life Gain/.test(n)?'Rouba vida ao acertar'
    :/Chance to Poison|Chance to Bleed|Proliferation/.test(n)?'Aplica aflições (veneno/sangramento/queimadura)'
    :/Power Charge/.test(n)?'Gera Power Charges no crítico'
    :/Endurance Charge/.test(n)?'Gera Endurance Charges'
    :/Burning|Bleed|Poison|Deadly Ailments|Swift Affliction|Ignite|Corrupting/.test(n)?'Dano ao longo do tempo bem maior'
    :/Duration|Efficacy/.test(n)?'Efeitos duram mais'
    :/Penetration/.test(n)?'Penetra resistência elemental'
    :'Mais dano na habilidade ligada';
  return fx+(sp?' · requer nível '+sp.req+(sp.kind!=='normal'?' · '+sp.kind:''):'')+'.';}
function levelUp(){
  P.lvl++;P.xp-=P.xpNext;P.xpNext=Math.round(6+P.lvl*4.2);
  const ch=cur();const choices=[];
  const newActive=randomActiveName();
  const destA=gemDestinations(ch,newActive,'active',null)
    .map(d=>({...d,slotLabel:SLOT_LABEL[d.slot]||d.slot}));
  choices.push({icon:'◆',img:'/sprites/skill-'+slug(newActive)+'.png',tag:'Gema ativa · '+COLOR_PT[gemColor(newActive)],
    name:newActive,desc:activeDesc(newActive),gemKind:'active',destinations:destA,
    apply:target=>{const r=addToInventory(cur(),{kind:'gem',name:newActive,gemKind:'active',level:1,quality:0,count:1});
      discoverGem(cur(),newActive);socketGemFromRun(r.entry,target);}});
  const supName=randomSupportName();const sp=SUPPORT_MAP[supName];
  const destS=gemDestinations(ch,supName,'support',a=>supportCompatible(supName,a))
    .map(d=>({...d,slotLabel:SLOT_LABEL[d.slot]||d.slot}));
  choices.push({icon:'◆',img:'/sprites/support-'+slug(supName)+'.png',
    tag:'Suporte '+({red:'vermelho (Força)',green:'verde (Destreza)',blue:'azul (Inteligência)'}[sp?.color]||''),
    name:supName,desc:supportDesc(supName),gemKind:'support',destinations:destS,
    apply:target=>{const r=addToInventory(cur(),{kind:'gem',name:supName,gemKind:'support',level:1,quality:0,count:1});
      discoverGem(cur(),supName);socketGemFromRun(r.entry,target);}});
  const g=pick(groups);
  if(g)choices.push({icon:'▲',img:'/sprites/skill-'+slug(g.active)+'.png',tag:'Subir gema',name:g.active+' → nível '+(g.level+1),
    desc:'Mais dano e efeito nessa ativa — só nesta run (nível reseta; quality é o que fica).',
    apply:()=>{g.level++;}}); // nível é da run, NÃO grava na instância da gema
  choices.push({icon:'♥',tag:'Atributo',name:'Vitalidade',desc:'+28 de vida máxima e cura 28.',
    apply:()=>{P.maxhp+=28;P.hp=Math.min(P.maxhp,P.hp+28);}});
  choices.push({icon:'◆',tag:'Atributo',name:'Agilidade',desc:'+8% de velocidade e +32 de ímã de XP.',
    apply:()=>{P.speed*=1.08;P.magnet+=32;}});
  // Gema sempre entre as 3 escolhas (é a única fonte de gema na run)
  const gemPicks=choices.filter(c=>c.gemKind);
  const picks=[gemPicks[irnd(0,gemPicks.length-1)]];
  const copy=choices.filter(c=>c!==picks[0]);
  while(picks.length<3&&copy.length)picks.push(copy.splice(irnd(0,copy.length-1),1)[0]);
  picks.sort(()=>Math.random()-0.5);
  mode='levelup';cb.onEvent&&cb.onEvent({type:'levelup',level:P.lvl,picks});
}
/* Gema pegada/escolhida na run: já caiu no inventário; só entra na build se
   couber no gear atual (soquete livre da cor; suporte exige link com ativa
   compatível). Sem lugar, fica no inventário — como no PoE. */
function socketGemFromRun(entry,target){
  if(!entry)return;
  if(!runFound.includes(entry.name))runFound.push(entry.name);
  save.shared.gemsSeen[entry.name]=1;discoverGem(cur(),entry.name);
  if(target==='inventory'){toast('◆ '+entry.name+' guardada no inventário.');persist();updateBuild();return;}
  const r=trySocketGemInRun(cur(),entry,
    entry.gemKind==='support'?a=>supportCompatible(entry.name,a):null,target);
  if(r.ok){refreshGroupsFromGear();toast('◆ '+r.msg+' — já valendo na run.');}
  else toast('◆ '+entry.name+': '+r.msg);
  persist();updateBuild();
}
function updateBuild(){hudT=0.1;cb.onHud&&cb.onHud(snapshot());}
function updateFlasks(){cb.onHud&&cb.onHud(snapshot());}
function useFlask(i){
  const ch=cur();const f=ch.flasks[i];if(!f||mode!=='playing')return;
  if(f.charges<(f.useCost||1)){toast(f.name+': cargas insuficientes ('+f.charges+'/'+f.useCost+')');return;}
  f.charges-=f.useCost;
  if(f.kind==='life'){const inst=P.maxhp*0.18;P.hp=Math.min(P.maxhp,P.hp+inst);
    P.flaskRegen.life=P.maxhp*0.22/4;P.flaskRegen.lifeT=4;floater(P.x,P.y-30,'+'+Math.round(inst),'#7fe08a');}
  else if(f.kind==='mana'){const inst=P.maxmana*0.22;P.mana=Math.min(P.maxmana*(1-P.reserve),P.mana+inst);
    P.flaskRegen.mana=P.maxmana*0.26/4;P.flaskRegen.manaT=4;}
  else P.buffs[f.kind]=f.duration||4; // utilitário: efeito temporário (quicksilver/granito/jade)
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
  P.moving=ml>0?Math.min(1,P.moving+dt*8):Math.max(0,P.moving-dt*8);
  if(P.atkT>0)P.atkT-=dt;
  if(ml>0){mx/=ml;my/=ml;P.face=mx<0?-1:mx>0?1:P.face;P.moveDir={x:mx,y:my};
    const sp=P.speed*(P.stance==='sand'?1.12:1)*(1+P.charges.frenzy*0.04)*(P.buffs.quicksilver>0?1.4:1)*(P.ailments.chill&&P.ailments.chill.t>0?1-0.2*(1-(((P.pantheon&&P.pantheon.chillLess)||0)/100)):1)*(P.dashT>0?3.1:1);P.x+=mx*sp*dt;P.y+=my*sp*dt;
    P.movePhase+=dt*(P.dashT>0?22:11);
    if(P.dashT>0){P.ghostT-=dt;if(P.ghostT<=0){P.ghostT=0.03;if(ghosts.length<24)ghosts.push({x:P.x,y:P.y,face:P.face,life:0.32,phase:P.movePhase});}}}
  if(P.dashT>0)P.dashT-=dt;
  if(P.fortifyT>0)P.fortifyT-=dt;if(P.smiteT>0)P.smiteT-=dt;
  if(P.bannerT>0)P.bannerT-=dt;if(P.relicCd>0)P.relicCd-=dt;
  if(P.guard){P.guard.t-=dt;if(P.guard.t<=0||P.guard.amt<=0)P.guard=null;}
  for(const b of P.blinkQueue)b.t-=dt; // Quickstep: teleportes em série
  while(P.blinkQueue.length&&P.blinkQueue[0].t<=0){const b=P.blinkQueue.shift();
    blinkPlayer(b.dx,b.dy,b.dist,b.g,b.spec);}
  for(const k in P.buffs)if(P.buffs[k]>0)P.buffs[k]-=dt;
  for(const k of['frenzy','power','endurance'])if(P.charges[k]>0){P.chargeT[k]-=dt;if(P.chargeT[k]<=0)P.charges[k]=0;}
  if(P.bloodRage>0){P.bloodRage-=dt;P.hp-=P.maxhp*0.004*dt;if(P.hp<=0)return endRun(false);}
  if(P.flaskRegen.lifeT>0){P.flaskRegen.lifeT-=dt;P.hp=Math.min(P.maxhp,P.hp+P.flaskRegen.life*dt);}
  if(P.flaskRegen.manaT>0){P.flaskRegen.manaT-=dt;P.mana=Math.min(P.maxmana*(1-P.reserve),P.mana+P.flaskRegen.mana*dt);}
  if(P.maxes>0&&P.es<P.maxes&&time-P.lastHurt>3)P.es=Math.min(P.maxes,P.es+P.maxes*0.18*dt); // recarga após 3s sem dano
  if(P.leechPool>0){const drain=Math.min(P.leechPool,P.maxhp*0.12*dt,Math.max(0,P.maxhp-P.hp)); // teto 12% vida/s
    P.hp+=drain;P.leechPool-=drain;if(P.hp>=P.maxhp)P.leechPool=0;}
  if(P.leechManaPool>0){const cap=P.maxmana*(1-P.reserve);
    const drain=Math.min(P.leechManaPool,P.maxmana*0.20*dt,Math.max(0,cap-P.mana));
    P.mana+=drain;P.leechManaPool-=drain;if(P.mana>=cap)P.leechManaPool=0;}
  if(P.regen>0)P.hp=Math.min(P.maxhp,P.hp+P.maxhp*Math.min(P.regen,8)/100*dt); // regen cap 8%/s
  {let dotDps=0;for(const k in P.ailments){const a=P.ailments[k];if(a.t<=0)continue;a.t-=dt;
     if(k==='ignite'||k==='poison')dotDps+=a.dps;
     if(k==='bleed')dotDps+=a.dps*(ml>0?1.7:1);}
   if(dotDps>0){dotDps*=1-(((P.pantheon&&P.pantheon.dotLess)||0)/100);P.hp-=dotDps*dt;P.lastHurt=time;if(P.hp<=0)return endRun(false);}}
  P.mana=Math.min(P.maxmana*(1-P.reserve),P.mana+(P.manaRegen||14)*dt);
  spawnT-=dt;
  const interval=clamp(0.95-time/140-(runDiff()-1)*0.04,0.12,0.95)/(1+(mapFxNow.pack||0)/100);
  if(bossActive){spawnQueue=0; // boss final em campo: PARA spawn comum/elite, só adds raros do boss
    bossAddT-=dt;if(bossAddT<=0){bossAddT=18;spawnEnemy('chaser');spawnEnemy('fast');}}
  else if(spawnT<=0){spawnT=interval;
    const want=1+(time>45&&Math.random()<0.5?1:0)+(time>150&&Math.random()<0.4?1:0);
    for(let i=0;i<want;i++){
      if(enemies.length<ENEMY_CAP){const r=Math.random();
        spawnEnemy(r<0.1+time/900?'tank':r<0.3?'fast':'chaser');}
      else spawnQueue=Math.min(140,spawnQueue+1);}} // fila: pressão sem explodir entidades
  if(!bossActive){let budget=3;while(spawnQueue>0&&enemies.length<ENEMY_CAP&&budget-->0){
     spawnQueue--;const r=Math.random();
     spawnEnemy(r<0.12?'tank':r<0.32?'fast':'chaser');}}
  rebuildGrid(); // posições atuais p/ casts/projéteis deste frame
  if(runSel.kind==='lab'){labTrapT-=dt; // armadilhas do Labirinto: zona de serras/espinhos
    if(labTrapT<=0){labTrapT=9;const a=rnd(0,6.28),d=rnd(90,260);
      zones.push({x:P.x+Math.cos(a)*d,y:P.y+Math.sin(a)*d,r:105,life:3.2,tick:0,group:groups[0],color:'#c9a227',labTrap:true});
      toast('⚙ Armadilha do Labirinto! Saia da zona dourada.');}}
  eliteT-=dt;if(eliteT<=0&&!bossActive){eliteT=48/(1+(atlasFx.elites||0)/100);spawnEnemy('elite');toast('⚠ Um elite se aproxima — dropa equipamento e currency!');}
  bossT-=dt;if(bossT<=0&&!bossActive){bossT=150;bossActive=true;bossAddT=18;spawnQueue=0;spawnEnemy('boss');toast('⚠ '+(runSel.kind==='map'?'O CHEFE DO MAPA CHEGOU':runSel.kind==='lab'?'IZARO, O IMPERADOR, CHEGOU':actInfo(runSel.act).boss.toUpperCase()+' CHEGOU'));shake=6;}
  for(const g of groups){g.cd-=dt;
    if(g.cd<=0){const cd=castGroup(g);g.cd=cd;
      const m=modsOf(g);if(m.repeat>0&&!['minion','aura','totem','trap','stance','banner','guard','wall','orb','mark','detonate-mines','movement','cone-channel','crushing-fist'].includes(effectiveBehavior(g)))setTimeout(()=>{if(mode==='playing')castGroup(g);},160);}}
  // projéteis (identidade nativa: retorno/ricochete/zigue-zague/AoE/cone/zona)
  for(const pr of projs){const spec=pr.spec;
    if(spec&&spec.return&&!pr.returned&&(time-pr.born)>spec.returnAfter){
      pr.returned=true;pr.hit.clear(); // Spectral Throw volta atravessando de novo
      const a=Math.atan2(P.y-pr.y,P.x-pr.x),sp=Math.hypot(pr.vx,pr.vy);
      pr.vx=Math.cos(a)*sp;pr.vy=Math.sin(a)*sp;pr.life=Math.max(pr.life,0.8);}
    if(spec&&spec.zigzag){pr._zig=(pr._zig||0)-dt; // Kinetic Bolt muda de direção soltando secundário
      if(pr._zig<=0){pr._zig=spec.zigzag;pr._zigDir=-(pr._zigDir||1);
        const sp=Math.hypot(pr.vx,pr.vy),a=Math.atan2(pr.vy,pr.vx)+pr._zigDir*0.62;
        pr.vx=Math.cos(a)*sp;pr.vy=Math.sin(a)*sp;
        if(spec.secondary&&projs.length<PROJ_CAP)
          projs.push(Object.assign({},pr,{vx:Math.cos(a+pr._zigDir*1.2)*sp*0.85,
            vy:Math.sin(a+pr._zigDir*1.2)*sp*0.85,life:0.55,dmg:pr.dmg*0.55,
            spec:null,hit:new Set(pr.hit)}));}}
    // Flame Wall: projétil que atravessa ganha fogo
    if(!pr._flameBuffed)for(const w of walls)if(w.kind==='flame'){
      const d=segDist(pr.x,pr.y,w);if(d<26){pr._flameBuffed=true;pr.dmg*=1.3;
        if(pr.element==='physical')pr.element='fire';
        burstFx(parts,PART_CAP,pr.x,pr.y,w.vfx,6,140);break;}}
    pr.x+=pr.vx*dt;pr.y+=pr.vy*dt;pr.life-=dt;
    if(pr.lobAoe&&pr.life<=0){ // Molten Strike: magma pousa e explode
      const R=pr.lobAoe;lines.push({vfx:pr.vfx,nova:true,x:pr.x,y:pr.y,r:8,maxR:R,life:.3,color:pr.color});
      shapeLine(pr.vfx,pr.x,pr.y-10,1.2);impactSfx({sound:'explosion'},pr.vfx);
      grid.query(pr.x,pr.y,R+44,e=>{if(dist2(pr,e)<(R+e.r)*(R+e.r))
        hurtEnemy(e,pr.dmg,false,{element:'fire'});});}
    if(pr.vfx&&(pr._trailT=(pr._trailT||0)-dt)<=0){pr._trailT=0.035;trailFx(parts,PART_CAP,pr.x,pr.y,pr.vfx,pr.vx,pr.vy);}
    grid.query(pr.x,pr.y,pr.r+46,e=>{if(e.hp<=0||e.converted>0||pr.hit.has(e))return;
      if(dist2(pr,e)<(pr.r+e.r)*(pr.r+e.r)){pr.hit.add(e);
        const crit=Math.random()*100<pr.critC;
        let dmg=pr.dmg*(crit?(pr.critMulti||150)/100:1);
        if(spec&&spec.falloff)dmg*=0.35+0.65*clamp(pr.life/0.85,0,1); // Freezing Pulse cai com a distância
        const ail=spec&&spec.noAilment?0:pr.ailment;
        hurtEnemy(e,dmg,crit,{dot:pr.dot,knock:pr.knock,leech:pr.leech,leechMana:pr.leechMana,ailment:ail,element:pr.element});
        if(spec&&spec.igniteMul&&e.ail&&e.ail.ignite)e.ail.ignite.dps*=spec.igniteMul;
        if(spec&&spec.bleedMul){e.ail=e.ail||{}; // Puncture: sangra muito mais andando
          e.ail.bleed={dps:pr.dmg*0.42*spec.bleedMul,t:5};}
        if(pr.vfx)burstFx(parts,PART_CAP,e.x,e.y,pr.vfx,pr.vfx.impact==='burst'?14:8,pr.vfx.impact==='cracks'?150:210);
        impactSfx(spec,pr.vfx);
        if(spec&&spec.aoe){const R=spec.aoe; // Fireball/Rolling Magma/Purifying Flame
          lines.push({vfx:pr.vfx,nova:true,x:e.x,y:e.y,r:8,maxR:R,life:.3,color:pr.color});
          shapeLine(pr.vfx,e.x,e.y-14,1.5);
          grid.query(e.x,e.y,R+44,o=>{if(o!==e&&dist2(e,o)<(R+o.r)*(R+o.r))
            hurtEnemy(o,pr.dmg*(spec.aoeFrac||0.7),false,{element:pr.element,ailment:ail});});}
        if(spec&&spec.coneBehind){const cb=spec.coneBehind,a=Math.atan2(pr.vy,pr.vx); // Ice Shot
          lines.push({vfx:pr.vfx,cone:true,x:e.x,y:e.y,r:cb.range,ang:a,arcHalf:cb.arcHalf,seed:rnd(0,9),life:.24,color:pr.color});
          coneHit(e,a,cb.range,cb.arcHalf,o=>{if(o!==e)
            hurtEnemy(o,pr.dmg*cb.dmgFrac,false,{element:'cold',ailment:50});});}
        if(spec&&spec.secondaryHits){let n=0; // Lightning Arrow: acertos nos vizinhos
          grid.query(e.x,e.y,spec.secondaryR,o=>{if(o!==e&&n<spec.secondaryHits&&
            dist2(e,o)<spec.secondaryR*spec.secondaryR){n++;
            lines.push({vfx:pr.vfx,seed:rnd(0,9),x1:e.x,y1:e.y,x2:o.x,y2:o.y,life:.15,color:pr.color});
            hurtEnemy(o,pr.dmg*0.6,false,{element:'lightning',ailment:35});}});}
        if(spec&&spec.zoneOnImpact){const zi=spec.zoneOnImpact; // Caustic poça / consecrated
          addZone(zi.kind,e.x,e.y,zi.r,zi.life,pr.group,pr.vfx);
          shapeLine(pr.vfx,e.x,e.y-12,1.3);}
        if(e.mark&&e.mark.t>0&&pr.group){ // Sniper's Mark: projétil divide do marcado
          let n=0;grid.query(e.x,e.y,300,o=>{if(o!==e&&n<2&&o.hp>0&&projs.length<PROJ_CAP){n++;
            const a=Math.atan2(o.y-e.y,o.x-e.x);
            projs.push(Object.assign({},pr,{x:e.x,y:e.y-8,vx:Math.cos(a)*560,vy:Math.sin(a)*560,
              life:0.7,dmg:pr.dmg*0.7,spec:null,hit:new Set([e])}));}});}
        if(spec&&spec.fragment){for(let i=0;i<spec.fragment;i++){ // Splitting Steel fragmenta
          if(projs.length>=PROJ_CAP)break;
          const a=Math.atan2(pr.vy,pr.vx)+(i-(spec.fragment-1)/2)*0.5;
          projs.push(Object.assign({},pr,{vx:Math.cos(a)*540,vy:Math.sin(a)*540,life:0.6,
            dmg:pr.dmg*0.55,spec:null,hit:new Set(pr.hit)}));}}
        if(pr.chain>0){let cur=e; // encadeia saltando (Cobra Lash chicoteia a matilha)
          while(pr.chain>0){const nx=nearest(cur.x,cur.y,250,pr.hit);if(!nx)break;
            lines.push({vfx:pr.vfx,seed:rnd(0,9),x1:cur.x,y1:cur.y,x2:nx.x,y2:nx.y,life:.16,color:pr.color});
            hurtEnemy(nx,pr.dmg*((spec&&spec.chainFrac)||0.65),false,{dot:pr.dot,element:pr.element,ailment:ail});
            if(spec&&spec.poison){nx.ail=nx.ail||{};nx.ail.poison=nx.ail.poison||[];
              nx.ail.poison.push({dps:pr.dmg*0.3,t:2.5});}
            pr.hit.add(nx);cur=nx;pr.chain--;}}
        if(spec&&spec.poison){e.ail=e.ail||{};e.ail.poison=e.ail.poison||[];
          e.ail.poison.push({dps:pr.dmg*0.3,t:2.5});}
        if(pr.fork>0&&projs.length<PROJ_CAP){for(let i=0;i<2;i++){const a=Math.atan2(pr.vy,pr.vx)+(i?0.55:-0.55);
          projs.push(Object.assign({},pr,{vx:Math.cos(a)*540,vy:Math.sin(a)*540,life:0.7,fork:0,spec:null,hit:new Set(pr.hit)}));}}
        if(spec&&spec.ricochet>0){spec===pr.spec&&(pr._rico=(pr._rico||spec.ricochet)-1); // Spark ricocheteia
          if(pr._rico>=0){const sp=Math.hypot(pr.vx,pr.vy),a=rnd(0,6.28);
            pr.vx=Math.cos(a)*sp;pr.vy=Math.sin(a)*sp;pr.hit.delete(e);
            if(pr.life<0.4)pr.life=0.4;}
          else pr.life=0;}
        else if(pr.pierce>0)pr.pierce--;else pr.life=0;
        return false;}});}
  projs=projs.filter(p=>p.life>0);
  // minions
  // Entidades aliadas: vida própria, duração, morte e reinvocação pela gema
  for(const mn of minions){if(mn.dead)continue;mn.flash=Math.max(0,(mn.flash||0)-dt);if(mn.atkT>0)mn.atkT-=dt;mn.walkPhase=(mn.walkPhase||0)+dt*9;
    if(mn.life>0){mn.life-=dt;if(mn.life<=0){mn.dead=true;burst(mn.x,mn.y,mn.color,8,110);continue;}}
    const g=mn.group,m=modsOf(g);
    if(mn.kind==='armament'){ // Holy Armament: formação ao redor, invulnerável, golpeia junto
      const idx=minions.filter(x=>x.kind==='armament'&&x.group===g).indexOf(mn);
      const a=time*1.6+idx*2.1,tx=P.x+Math.cos(a)*58,ty=P.y-34+Math.sin(a)*22;
      mn.x+=(tx-mn.x)*Math.min(1,dt*7);mn.y+=(ty-mn.y)*Math.min(1,dt*7);continue;}
    if(mn.kind==='relic'){ // segue o jogador (não persegue); nova é no acerto dele
      const tx=P.x+Math.cos(time*1.3)*46,ty=P.y-52+Math.sin(time*2.1)*8;
      mn.x+=(tx-mn.x)*Math.min(1,dt*5);mn.y+=(ty-mn.y)*Math.min(1,dt*5);
      if(dist2(mn,P)<220*220)P.hp=Math.min(P.maxhp,P.hp+P.maxhp*0.004*dt);continue;}
    mn.hp=Math.min(mn.maxhp,mn.hp+mn.maxhp*0.006*dt); // regen leve de minion
    if(mn.kind==='golem'){
      if(/Stone/.test(g.active))P.hp=Math.min(P.maxhp,P.hp+P.maxhp*0.004*dt);
      if(/Chaos/.test(g.active))mn._chaosBuff=true;}
    const ranged=mn.kind==='clone'||mn.kind==='spectre'||mn.kind==='skitterbot';
    const t=nearest(mn.x,mn.y,ranged?560:520);
    const followD=Math.sqrt(dist2(mn,P));
    const tx=t?t.x:P.x+Math.cos(time*1.4+minions.indexOf(mn)*2.1)*66;
    const ty=t?t.y:P.y+Math.sin(time*1.4+minions.indexOf(mn)*2.1)*66;
    const dx=tx-mn.x,dy=ty-mn.y,d=Math.hypot(dx,dy)||1;
    const wantD=ranged?230:34;
    if(mn.speed>0&&(followD>620||!t||d>wantD)){
      const gx=followD>620?P.x:tx,gy=followD>620?P.y:ty;
      const gdx=gx-mn.x,gdy=gy-mn.y,gd=Math.hypot(gdx,gdy)||1;
      const sp=mn.speed*(followD>620?1.8:1);
      if(gd>(t&&followD<=620?wantD:8)){mn.x+=gdx/gd*sp*dt;mn.y+=gdy/gd*sp*dt;}}
    mn.cd-=dt;
    if(t&&mn.cd<=0&&d<(ranged?560:52)){
      mn.cd=ranged?0.85:0.55;mn.atkT=0.2;mn.face=t.x<mn.x?-1:1;const crit=Math.random()*100<critChanceNow(m);
      const dmg=groupDamage(g,ranged?13:12)*P.minionMul*m.minionDmg*(mn.dmgMul||1)*(crit?(P.critMulti+m.critMulti)/100:1);
      if(ranged){const a=Math.atan2(t.y-mn.y,t.x-mn.x);
        if(projs.length<PROJ_CAP)projs.push({x:mn.x,y:mn.y-8,vx:Math.cos(a)*560,vy:Math.sin(a)*560,r:6,life:1.1,color:mn.color,vfx:g.vfx,born:time,
          dmg,critC:critChanceNow(m),critMulti:P.critMulti+m.critMulti,element:g.element.name,ailment:m.ailment,pierce:m.pierce,chain:m.chain,fork:0,dot:m.dot,knock:0,leech:0,hit:new Set()});}
      else{hurtEnemy(t,dmg,crit,{dot:m.dot,element:g.element.name,ailment:m.ailment});
        if(g.vfx)burstFx(parts,PART_CAP,t.x,t.y,g.vfx,6,170);}}}
  minions=minions.filter(mn=>!mn.dead&&mn.hp>0);
  for(const t of totems){if(t.dead)continue;t.flash=Math.max(0,(t.flash||0)-dt);if(t.atkT>0)t.atkT-=dt;
    t.life-=dt;if(t.life<=0||t.hp<=0){t.dead=true;burst(t.x,t.y,t.color,14,150);continue;}
    if(t.kind==='banner'){ // aura do estandarte enquanto o jogador está perto
      if(dist2(t,P)<(t.auraR||250)*(t.auraR||250))P.bannerT=0.4;continue;}
    t.cd-=dt;
    if(t.cd<=0){const cd=castGroup(t.group,t);t.cd=Math.max(0.35,cd||0.8);}}
  totems=totems.filter(t=>!t.dead&&t.hp>0);
  for(const tr of traps){if(tr.dead)continue;tr.flash=Math.max(0,(tr.flash||0)-dt);
    tr.life-=dt;if(tr.armT>0)tr.armT-=dt;
    if(tr.life<=0||tr.hp<=0){tr.dead=true;continue;}
    if(tr.subtype==='stormblast'&&tr.armT<=0){tr._auraT=(tr._auraT||0)-dt; // aura de shock da mina
      if(tr._auraT<=0){tr._auraT=0.5;
        grid.query(tr.x,tr.y,150,e=>{if(dist2(tr,e)<150*150){
          e.ail=e.ail||{};e.ail.shock={pct:15,t:2};}});}}
    if(tr.detonateAt&&time>=tr.detonateAt){castGroup(tr.group,tr);tr.dead=true;continue;}
    if(tr.armT<=0&&!tr.mine){const e=nearest(tr.x,tr.y,82);
      if(e&&!(e.converted>0)){castGroup(tr.group,tr);tr.dead=true;burst(tr.x,tr.y,tr.color,16,190);}}
    else if(tr.armT<=0&&tr.mine){const e=nearest(tr.x,tr.y,64); // mina: detona de perto ou via Detonate Mines
      if(e&&!(e.converted>0)){castGroup(tr.group,tr);tr.dead=true;burst(tr.x,tr.y,tr.color,16,190);}}}
  traps=traps.filter(t=>!t.dead&&t.hp>0);
  // paredes: Flame Wall queima quem cruza; Frost Wall bloqueia (no movimento)
  for(const w of walls){w.life-=dt;w.tick-=dt;
    if(w.kind==='flame'&&w.tick<=0){w.tick=0.4;
      grid.query(w.cx,w.cy,230,e=>{if(segDist(e.x,e.y,w)<34)
        hurtEnemy(e,groupDamage(w.group,9),false,{element:'fire',ailment:30});});}}
  walls=walls.filter(w=>w.life>0);
  for(const c of corpses)c.life-=dt;corpses=corpses.filter(c=>c.life>0);
  for(const z of zones){z.life-=dt;z.tick-=dt;
    if(z.kind==='orb'){ // raios periódicos + extra ao conjurar raio dentro
      if(z.zapNow||z.tick<=0){z.zapNow=false;z.tick=0.55;let n=0;
        const targets=[];grid.query(z.x,z.y,z.r,e=>{if(e.hp>0&&dist2(z,e)<z.r*z.r)targets.push(e);});
        targets.sort((a,b)=>dist2(z,a)-dist2(z,b));
        for(const e of targets.slice(0,3)){n++;
          lines.push({vfx:z.vfx,seed:rnd(0,9),x1:z.x,y1:z.y-26,x2:e.x,y2:e.y,life:.16,color:'#ffe27a',width:4});
          hurtEnemy(e,groupDamage(z.group,16),false,{element:'lightning',ailment:40});}
        if(n)impactSfx({sound:'thunder'},z.vfx);}
      continue;}
    if(z.kind==='frostbomb'){z.explodeT-=dt;
      if(z.tick<=0){z.tick=0.4; // pulso: debuff de regen/resistência
        grid.query(z.x,z.y,z.r,e=>{if(dist2(z,e)<z.r*z.r){
          e.frostShred={t:2};e.slow=Math.max(e.slow,0.8);}});}
      if(z.explodeT<=0){z.life=0;
        lines.push({vfx:z.vfx,nova:true,x:z.x,y:z.y,r:10,maxR:z.r,life:.34,color:z.color});
        shapeLine(z.vfx,z.x,z.y-16,2.0);impactSfx({sound:'shatter'},z.vfx);
        grid.query(z.x,z.y,z.r+44,e=>{if(dist2(z,e)<(z.r+e.r)*(z.r+e.r))
          hurtEnemy(e,groupDamage(z.group,z.dmg||34),false,{element:'cold',ailment:55});});}
      continue;}
    if(z.tick<=0){z.tick=0.4;
      if(z.labTrap){if(dist2(z,P)<z.r*z.r){P.hp-=Math.max(3,P.maxhp*0.035);P.lastHurt=time;floater(P.x,P.y-30,'⚙ armadilha','#f3d27a');if(P.hp<=0)return endRun(false);}}
      else if(z.kind==='consecrated'){ // cura aliados, fere inimigos
        if(dist2(z,P)<z.r*z.r)P.hp=Math.min(P.maxhp,P.hp+P.maxhp*0.012);
        grid.query(z.x,z.y,z.r,e=>{if(dist2(z,e)<z.r*z.r)
          hurtEnemy(e,groupDamage(z.group,6),false,{element:'fire'});});}
      else if(z.kind==='caustic') // poça de caos: DoT em quem pisa
        grid.query(z.x,z.y,z.r,e=>{if(dist2(z,e)<z.r*z.r)
          hurtEnemy(e,groupDamage(z.group,8),false,{element:'chaos'});});
      else grid.query(z.x,z.y,z.r,e=>{if(dist2(z,e)<z.r*z.r)hurtEnemy(e,groupDamage(z.group,7),false,{element:z.group.element.name});});}}
  zones=zones.filter(z=>z.life>0);
  // inimigos — aliados combinados 1x/frame (antes: spread por inimigo)
  allies.length=0;for(const a of minions)if(!a.invuln&&a.kind!=='relic')allies.push(a);
  for(const a of totems)allies.push(a);for(const a of traps)allies.push(a);
  for(const a of enemies)if(a.converted>0&&!a.dead)allies.push(a);
  for(const e of enemies){if(e.hp<=0)continue;e.flash-=dt;if(mapFxNow.enemyRegen&&e.hp<e.maxhp)e.hp=Math.min(e.maxhp,e.hp+e.maxhp*mapFxNow.enemyRegen/100*dt);
    if(e.dot>0)e.hp-=e.dot*dt;
    if(e.ail){const a=e.ail;let dotDps=0;
      if(a.ignite&&a.ignite.t>0){a.ignite.t-=dt;dotDps+=a.ignite.dps;}
      if(a.poison){a.poison=a.poison.filter(x=>(x.t-=dt)>0);for(const x of a.poison)dotDps+=x.dps;}
      if(a.bleed&&a.bleed.t>0){a.bleed.t-=dt;dotDps+=a.bleed.dps*1.7;} // andando: bleed morde mais
      if(a.shock&&a.shock.t>0)a.shock.t-=dt;
      if(a.chill>0)a.chill-=dt;if(a.freeze>0)a.freeze-=dt;
      if(dotDps>0){e.hp-=dotDps*dt;e.dotTick=(e.dotTick||0)-dt;
        if(e.dotTick<=0){e.dotTick=0.5;floater(e.x,e.y-e.r-14,Math.round(dotDps/2),
          a.ignite&&a.ignite.t>0?'#ff9a5c':a.poison&&a.poison.length?'#7fe08a':'#ff7a7a');}}}
    if(e.blight&&e.blight.t>0){e.blight.t-=dt;e.hp-=e.blight.dps*dt;
      if(e.blight.t<=0)e.blight.stacks=0;}
    if(e.contagion&&e.contagion.t>0){e.contagion.t-=dt;e.hp-=e.contagion.dps*dt;}
    if(e.mark&&e.mark.t>0)e.mark.t-=dt;
    if(e.vuln&&e.vuln.t>0)e.vuln.t-=dt;
    if(e.frostShred&&e.frostShred.t>0)e.frostShred.t-=dt;
    if(e.rootT>0)e.rootT-=dt;if(e.stunT>0)e.stunT-=dt;
    if(e.hp<=0&&!e.dead){hurtEnemy(e,0.01,false,{});continue;}
    if(e.converted>0){ // Conversion Trap: luta pelos aliados
      e.converted-=dt;e.atkCd=Math.max(0,(e.atkCd||0)-dt);
      const t=nearest(e.x,e.y,560,new Set([e]));
      if(t&&!(t.converted>0)){const dx2=t.x-e.x,dy2=t.y-e.y,d2=Math.hypot(dx2,dy2)||1;
        e.face=dx2<0?-1:1;
        if(d2>e.r+t.r){e.x+=dx2/d2*e.speed*dt;e.y+=dy2/d2*e.speed*dt;
          e.walkPhase=(e.walkPhase||0)+dt*9;}
        else if(e.atkCd<=0){e.atkCd=e.atkInterval||1;
          hurtEnemy(t,e.dmg*1.6,false,{element:'physical',noRelic:true});}}
      continue;}
    // Inimigo ataca entidade aliada próxima (minion/totem/trap) em vez do jogador
    e.atkCd=Math.max(0,(e.atkCd||0)-dt);
    let target=P;let td=dist2(e,P);
    for(const ent of allies){if(ent.dead||ent.hp<=0)continue;
      const ed=dist2(e,ent);const decoy=ent.subtype==='decoy'||(ent.group&&/Decoy/.test(ent.group.active));
      const aggro=decoy?560:300;
      if(ed<aggro*aggro&&(ed<td||decoy)){target=ent;td=ed;}} // Decoy provoca mesmo com jogador perto
    const dx=target.x-e.x,dy=target.y-e.y,d=Math.hypot(dx,dy)||1;
    if(e.curse&&e.curse.t>0)e.curse.t-=dt;
    const ailSlow=(e.ail&&e.ail.freeze>0?0:e.ail&&e.ail.chill>0?0.8:1)*(e.curse&&e.curse.t>0&&/Temporal Chains|Enfeeble/.test(e.curse.name)?0.75:1);
    const sp=(e.rootT>0||e.stunT>0)?0:e.speed*(e.slow>0?0.55:1)*ailSlow; // Bear Trap prende / stun
    e.slow-=dt;e.face=dx<0?-1:1;
    if(d>e.r+(target.r||16)&&sp>0){const nx=e.x+dx/d*sp*dt,ny=e.y+dy/d*sp*dt;
      let blocked=false;
      for(const w of walls)if(w.kind==='frost'&&segDist(nx,ny,w)<e.r*0.7){blocked=true;
        e.ail=e.ail||{};e.ail.chill=Math.max(e.ail.chill||0,1.2);break;}
      if(!blocked){e.x=nx;e.y=ny;} // Frost Wall: muralha de verdade
      e.walkPhase=(e.walkPhase||0)+dt*(e.boss?5:e.elite?7:9);}
    if(target!==P&&d<e.r+target.r+4&&e.atkCd<=0){
      e.atkCd=(e.atkInterval||1)*rnd(0.9,1.1);target.hp-=e.dmg*1.35;target.flash=0.1;
      floater(target.x,target.y-target.r-8,'-'+Math.round(e.dmg*1.35),'#ffb0a3');
      if(target.hp<=0){target.dead=true;burst(target.x,target.y,target.color,18,180);
        floater(target.x,target.y-24,target.kind==='totem'?'Totem caiu!':target.kind==='trap'?'Trap destruída':'Minion morreu','#ff7a7a');}
      continue;}
    if(target===P&&d<e.r+P.r&&e.atkCd<=0&&P.dashT<=0){
      e.atkCd=(e.atkInterval||1)*rnd(0.9,1.1);
      const acc=120+monsterLevelFor(runSel)*14+(e.elite?180:e.boss?320:0);
      if(Math.random()<evadeChance(P.evasion*(P.buffs.jade>0?1.45:1),acc)){
        floater(P.x,P.y-26,'ESQUIVA','#a8e6ff');P.retaliation=true;continue;}
      if(Math.random()*100<P.block){floater(P.x,P.y-26,'BLOQUEIO','#ffe9a8');burst(P.x,P.y,'#ffe9a8',6,120);
        P.retaliation=true;continue;} // Crushing Fist armado
      const share=e.elemShare||0;
      const physRaw=e.dmg*(1-share);
      const armorNow=P.armor+(P.buffs.granite>0?900:0);
      const phys=physRaw*(1-armorReduction(armorNow,physRaw));
      const elem=e.dmg*share*(1-clamp((P.resist[e.element]||0)+P.charges.endurance*4,-60,75)/100);
      let dmg=Math.max(1,(phys+elem)*(((mapFxNow.enemyCrit||0)+(e.crit||0))>0&&Math.random()*100<(mapFxNow.enemyCrit||0)+(e.crit||0)?1.6-0.6*(((P.pantheon&&P.pantheon.critLess)||0)/100):1)*(P.ailments.shock&&P.ailments.shock.t>0?1.15:1)*(1-P.charges.endurance*0.04)*(1-(P.lessTaken||0)/100));
      P.lastHurt=time;
      if(P.fortifyT>0)dmg*=0.8; // Fortify (Vigilant Strike)
      if(P.es>0&&e.element!=='chaos'){const absorbed=Math.min(P.es,dmg);P.es-=absorbed;dmg-=absorbed;} // caos ignora ES, como no PoE
      if(P.guard&&dmg>0){const absorbed=Math.min(P.guard.amt,dmg); // Steelskin
        P.guard.amt-=absorbed;dmg-=absorbed;
        floater(P.x,P.y-38,'🛡 -'+Math.round(absorbed),'#d8dee8');}
      P.hp-=dmg;shake=Math.max(shake,3.5);burst(P.x,P.y,'#d63a3a',8,140);
      {const ac=(e.elite?30:e.boss?42:14); // ailment no jogador pelo elemento do monstro
       if(Math.random()*100<ac){const el=e.element;
         if(el==='fire')P.ailments.ignite={dps:Math.max(2,e.dmg*0.22),t:4};
         else if(el==='cold'){if(!(P.pantheon&&P.pantheon.freezeImmune))P.ailments.chill={t:2};}
         else if(el==='lightning')P.ailments.shock={t:4};
         else if(el==='chaos')P.ailments.poison={dps:Math.max(2,e.dmg*0.18)*(1-(((P.pantheon&&P.pantheon.poisonLess)||0)/100)),t:2};}
       if(Math.random()*100<8)P.ailments.bleed={dps:Math.max(2,e.dmg*0.15),t:5};}
      floater(P.x,P.y-26,'-'+Math.round(phys+elem),{fire:'#ff9a5c',cold:'#9adcff',lightning:'#ffe27a',chaos:'#c9a0ff'}[e.element]||'#ff7a7a');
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
  for(const gh of ghosts)gh.life-=dt;ghosts=ghosts.filter(g=>g.life>0);
  for(const ds of dissolves)ds.life-=dt;dissolves=dissolves.filter(d=>d.life>0);
  for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=0.92;p.vy=p.vy*0.92+(p.grav||0)*dt;p.rot=(p.rot||0)+(p.vr||0)*dt;p.life-=dt;}
  parts=parts.filter(p=>p.life>0);
  for(const f of floaters){f.y-=42*dt;f.life-=dt;}floaters=floaters.filter(f=>f.life>0);
  for(const l of lines){l.life-=dt;if(l.nova)l.r+=(l.maxR-l.r)*dt*14;}
  lines=lines.filter(l=>l.life>0);
  shake*=0.88;
  hudT-=dt;if(hudT<=0){hudT=0.1;cb.onHud&&cb.onHud(snapshot());} // HUD 10Hz, não 60
}
function pickup(l){
  const ch=cur();const where=r=>r.where==='overflow'?'fila — grade cheia, entra ao liberar espaço':'inventário';
  if(l.kind==='quality'){
    const r=addToInventory(ch,{kind:'quality',amount:l.amount,tier:l.tier,count:1});
    toast(l.tier.icon+' Melhoria de quality +'+l.amount+'% → '+where(r)+' (clique nela no inventário pra usar)');
  }
  else if(l.kind==='currency'){const r=addCurrency(l.name,1);
    toast(l.name+' → '+where(r)+' (×'+curCount(l.name)+' no total; deposite no baú quando quiser)');}
  else if(l.kind==='map'){const r=addToInventory(ch,{kind:'map',map:l.map});
    toast('🗺 '+(l.map.name||'Mapa Tier '+l.map.tier)+' → '+where(r));}
  else if(l.kind==='item'){
    const it=l.item;
    if(it.rarity==='unique'&&!save.shared.uniques.includes(it.name))save.shared.uniques.push(it.name);
    const r=addToInventory(ch,it);
    toast('⚔ '+(it.identified?it.name:'Item não identificado')+' → '+where(r));
  }
  persist();
}
function bossChoice(){
  mode='bosschoice';const ch=cur();const xp=xpProgress(ch);
  const penalty=xp.level>=MAX_LEVEL?0:Math.min(xp.into,Math.round(xp.span*0.10));
  const curse=runSel.kind==='act'&&runSel.act===5&&!ch.kitava1?'☠ Ao bancar, a Maldição de Kitava cai: −30% em todas as resistências (fogo/gelo/raio/caos), como no PoE.'
    :runSel.kind==='act'&&runSel.act>=10&&!ch.kitava2?'☠ Ao bancar, a Maldição de Kitava aperta: −60% em todas as resistências no total, como no PoE.':'';
  cb.onEvent&&cb.onEvent({type:'boss',runScore,runCharXP:Math.round(runCharXP),penalty,depth:runDepth,level:xp.level,pct:xp.pct,runSel,runLabel:runLabel(runSel),mapMods:mapItem?mapModLabels(mapItem):[],mapQuantity:mapItem?(mapItem.quantity||0)+(atlasFx.quantity||0):0,curse,bossName:runSel.kind==='map'?'Chefe do mapa':runSel.kind==='lab'?'Izaro, o Imperador':actInfo(runSel.act).boss});
}
function endRun(alive,reason){
  if(runEnded)return;runEnded=true;
  const ch=cur();const before=charLevelOf(ch);ch.level=before;
  reason=reason||(alive?'portal':'death');
  const bankPct=reason==='boss'?1:reason==='portal'?0.75:0.5;
  const banked=Math.round(runCharXP*bankPct); // banca XP de personagem (score é só placar)
  const lost=Math.round(runCharXP)-banked;
  let penalty=0;
  if(reason==='death'&&before<MAX_LEVEL){
    const xp=xpProgress(ch);
    penalty=Math.min(xp.into,Math.round(xp.span*0.10));
    ch.charXP=Math.max(xpForLevel(before),(ch.charXP||0)-penalty);
  }
  ch.charXP=Math.min(xpForLevel(MAX_LEVEL),(ch.charXP||0)+banked);
  ch.level=charLevelOf(ch);
  if(ch.level>before)ch.points+=ch.level-before;
  const ascBefore=ascPointsOf(ch);ch.ascPoints=ascBefore;
  let ascUnlocked=false;
  ch.best=Math.max(ch.best,Math.floor(time));
  let unlockMsg='';
  if(reason==='boss'&&bossesKilled>0){ // só vencer o boss e bancar desbloqueia; morte/portal não
    if(runSel.kind==='lab'){
      ch.labDone=ch.labDone||[false,false,false,false];
      ch.ascAltar=true; // altar de Izaro: escolher (1ª vez) ou trocar de ascendência
      if(!ch.labDone[runSel.lab]){ch.labDone[runSel.lab]=true;ascUnlocked=true;
        unlockMsg='🏛 Labirinto '+LABS[runSel.lab].name+' completo! +2 pontos de ascendência ('+ascPointsOf(ch)+'/8)'+(!ch.asc&&ascPointsOf(ch)>=2?' — o altar de Izaro espera: escolha sua ascendência!':'');}
      else unlockMsg='🏛 Labirinto '+LABS[runSel.lab].name+' completo de novo (pontos já concedidos) — altar de Izaro liberado pra trocar de ascendência.';
      ch.ascPoints=ascPointsOf(ch);
      addCurrency('Orb of Regret',1);
    }else if(runSel.kind==='act'){
      const next=Math.min(11,runSel.act+1);
      if(next>(ch.actUnlocked||1)){ch.actUnlocked=next;
        unlockMsg=next>10?'🏆 Campanha completa! Mapas Tier 1-16 liberados.':'🔓 Ato '+next+' · '+actInfo(next).name+' desbloqueado!';}
      if(runSel.act>=10)ch.mapsUnlocked=true;
      // Maldição de Kitava (PoE): -30% todas as resistências após Ato 5, -60% total após Ato 10
      let curseMsg='';
      if(runSel.act>=5&&!ch.kitava1){ch.kitava1=true;
        curseMsg='☠ Maldição de Kitava: −30% em todas as resistências (fogo/gelo/raio/caos). Empilhe resistência nos itens e na árvore!';}
      if(runSel.act>=10&&!ch.kitava2){ch.kitava1=true;ch.kitava2=true;
        curseMsg='☠ Maldição de Kitava II: −60% em todas as resistências no total (fogo/gelo/raio/caos). Cap de 75% só com muita resistência!';}
      if(curseMsg)unlockMsg=[unlockMsg,curseMsg].filter(Boolean).join(' ');
    }else{
      ch.atlas=ch.atlas||{points:0,allocated:[],completedTiers:[]};
      if(!ch.atlas.completedTiers.includes(runSel.tier)){
        ch.atlas.completedTiers.push(runSel.tier);ch.atlas.points++;
        unlockMsg='🧭 Atlas: +1 ponto (chefe do Tier '+runSel.tier+' vencido pela 1ª vez).';}
      if(runSel.tier>=(ch.mapTierUnlocked||1)&&runSel.tier<16){
        ch.mapTierUnlocked=runSel.tier+1;ch.tierUnlocked=ch.mapTierUnlocked;
        unlockMsg=[unlockMsg,'🔓 Mapa Tier '+ch.mapTierUnlocked+' desbloqueado!'].filter(Boolean).join(' ');}}}
  for(const g of groups){const it=ch.gear[g.piece];const gem=it&&it.gems&&it.gems[g.socketIndex];
    if(gem&&gem.name===g.active){gem.level=1;gem.quality=Math.max(gem.quality||0,g.quality);}} // fim da run: nível reseta, quality fica
  syncLoadout(ch);
  persist();
  mode='carry';const xp=xpProgress(ch);
  const candidates=[...new Set(runFound)].map(name=>{const g=groups.find(x=>x.active===name);
    return{name,tags:ACTIVE_MAP[name].tags.slice(0,3),level:g?g.level:1,quality:g?g.quality||0:0,
      already:ch.loadout.some(x=>x.active===name)};});
  cb.onEvent&&cb.onEvent({type:'end',alive,reason,time,runTier,runSel,runLabel:runLabel(runSel),mapMods:mapItem?mapModLabels(mapItem):[],mapQuantity:mapItem?(mapItem.quantity||0)+(atlasFx.quantity||0):0,unlockMsg,runDepth,kills,bossesKilled,
    runScore,runCharXP:Math.round(runCharXP),banked,lost,penalty,level:ch.level,before,ascUnlocked,ascPoints:ch.ascPoints,
    xpInto:xp.into,xpSpan:xp.span,xpPct:xp.pct,candidates,ascChoice:!ch.asc&&ascPointsOf(ch)>=2,ascChange:!!ch.asc&&!!ch.ascAltar&&!(ch.ascNodes||[]).length,
    loadout:ch.loadout.map(g=>g.active)});
}
function doCarry(name){
  const ch=cur();
  if(!runFound.includes(name))return 'Só pode levar gema que você pegou na run.';
  // A gema já está onde o gear mandou: soquetada (valendo) ou no inventário.
  const socketed=ch.loadout.find(x=>x.active===name);
  persist();
  return socketed?name+' já está soquetada em '+SLOT_LABEL[socketed.piece]+' e entra na próxima run.'
    :name+' está no seu inventário. Arraste ela pro soquete do item que quiser.';
}

/* ---------- Desenho ---------- */
function draw(){
  ctx.fillStyle='#0a0812';ctx.fillRect(0,0,W,H);
  if(!P||mode==='menu'||mode==='creation')return;
  const camX=P.x-W/2+(shake?rnd(-shake,shake):0),camY=P.y-H/2+(shake?rnd(-shake,shake):0);
  const _g=groundImg();
  if(_g.complete&&_g.naturalWidth){
    _groundPat=groundPattern(ctx,_g);
    const _ox=-(((camX%GROUND_PERIOD)+GROUND_PERIOD)%GROUND_PERIOD);
    const _oy=-(((camY%GROUND_PERIOD)+GROUND_PERIOD)%GROUND_PERIOD);
    ctx.save();ctx.translate(_ox,_oy);
    ctx.fillStyle=_groundPat;ctx.fillRect(0,0,W+GROUND_PERIOD,H+GROUND_PERIOD);ctx.restore();
    ctx.fillStyle='rgba(4,5,10,.44)';ctx.fillRect(0,0,W,H);
    ctx.globalAlpha=.08;ctx.fillStyle=runSel.kind==='map'?'#3a2a5a':actInfo(runSel.act).color;
    ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;
    drawGroundDetail(ctx,camX,camY,W,H,runSel.kind==='map'?'#7a5aaa':actInfo(runSel.act).color);}
  const S=o=>({x:o.x-camX,y:o.y-camY});
  for(const c of corpses){const p=S(c);if(p.x<-60||p.y<-60||p.x>W+60||p.y>H+60)continue;
    ctx.globalAlpha=clamp(c.life/3,0.25,0.8);ctx.fillStyle='rgba(30,26,34,.9)';
    ctx.beginPath();ctx.ellipse(p.x,p.y+6,c.r*1.15,c.r*0.5,0.4,0,6.29);ctx.fill();
    ctx.fillStyle='rgba(210,200,175,.5)';ctx.font='13px serif';ctx.textAlign='center';
    ctx.fillText('☠',p.x,p.y+2);ctx.globalAlpha=1;}
  for(const w of walls){const a=S({x:w.x1,y:w.y1}),b=S({x:w.x2,y:w.y2});
    if(Math.max(a.x,b.x)<-80||Math.min(a.x,b.x)>W+80||Math.max(a.y,b.y)<-80||Math.min(a.y,b.y)>H+80)continue;
    const n=Math.max(4,Math.floor(Math.hypot(b.x-a.x,b.y-a.y)/30));
    for(let i=0;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;
      const flick=Math.sin(time*9+i*2.1+(w.seed||0))*4;
      if(w.kind==='flame'){ctx.globalCompositeOperation='lighter';
        ctx.drawImage(glowSprite('#ff7a2a'),x-26,y-58+flick,52,64);
        ctx.globalCompositeOperation='source-over';
        ctx.fillStyle=i%2?'#ff7a2a':'#ffb03c';ctx.beginPath();
        ctx.moveTo(x-11,y+8);ctx.quadraticCurveTo(x,y-46+flick,x+11,y+8);
        ctx.quadraticCurveTo(x,y-8,x-11,y+8);ctx.fill();}
      else{ctx.fillStyle=i%2?'rgba(127,216,255,.85)':'rgba(180,235,255,.9)';
        ctx.strokeStyle='rgba(40,90,130,.8)';ctx.lineWidth=1.6;ctx.beginPath();
        ctx.moveTo(x-13,y+10);ctx.lineTo(x-5,y-38-(i%3)*7);ctx.lineTo(x+4,y-52-(i%2)*9);
        ctx.lineTo(x+13,y+10);ctx.closePath();ctx.fill();ctx.stroke();}}}
  for(const z of zones){const p=S(z);if(p.x<-z.r-40||p.y<-z.r-40||p.x>W+z.r+40||p.y>H+z.r+40)continue;
    drawZoneFx(ctx,z,camX,camY,time);
    if(z.kind==='orb')drawProjectileShape(ctx,p.x,p.y-26+Math.sin(time*3)*4,0,
      Object.assign({},z.vfx,{size:1.9}),time,glowSprite);
    if(z.kind==='frostbomb')drawProjectileShape(ctx,p.x,p.y-12,0,
      Object.assign({},z.vfx,{size:1.5+Math.sin(time*10)*0.18}),time,glowSprite);}
  for(const l of loots){const p=S(l);if(p.x<-80||p.y<-80||p.x>W+80||p.y>H+80)continue;const bob=Math.sin(l.bob)*4;ctx.textAlign='center';
    if(l.kind==='item'){const col=l.item.rarity==='unique'?'#ff9a3c':l.item.rarity==='rare'?'#f3d27a':l.item.rarity==='magic'?'#7fb2ff':'#ccc';
      ctx.fillStyle=col;ctx.globalAlpha=.28;ctx.fillRect(p.x-2,p.y-64+bob,4,64);ctx.globalAlpha=1;
      ctx.font='21px serif';ctx.fillText(SLOT_ICON[l.item.slot],p.x,p.y+bob);
      ctx.font='11px Georgia';ctx.fillStyle=col;ctx.fillText(l.item.identified?l.item.name:'Item não identificado',p.x,p.y+16+bob);}
    else if(l.kind==='currency'){ctx.globalCompositeOperation='lighter';ctx.drawImage(glowSprite('#e8c987'),p.x-16,p.y-16+bob,32,32);ctx.globalCompositeOperation='source-over';
      ctx.fillStyle='#e8c987';ctx.globalAlpha=.22;ctx.fillRect(p.x-1.5,p.y-46+bob,3,46);ctx.globalAlpha=1;
      ctx.font='19px serif';ctx.fillStyle='#e8c987';ctx.fillText('◆',p.x,p.y+bob);
      ctx.font='11px Georgia';ctx.fillStyle='#d8b98a';ctx.fillText(l.name,p.x,p.y+15+bob);}
    else{ctx.globalCompositeOperation='lighter';ctx.drawImage(glowSprite('#7fe0c8'),p.x-16,p.y-16+bob,32,32);ctx.globalCompositeOperation='source-over';
      ctx.fillStyle='#7fe0c8';ctx.globalAlpha=.22;ctx.fillRect(p.x-1.5,p.y-46+bob,3,46);ctx.globalAlpha=1;
      ctx.font='19px serif';ctx.fillStyle='#7fe0c8';ctx.fillText('◆',p.x,p.y+bob);
      ctx.font='11px Georgia';ctx.fillStyle='#7fe0c8';ctx.fillText(l.kind==='map'?('🗺 '+(l.map.name||'Mapa Tier '+l.map.tier)):l.name||('Qualidade +'+l.amount+'%'),p.x,p.y+15+bob);}}
  ctx.fillStyle='#b78bff';
  for(const gm of gems){const p=S(gm);if(p.x<-20||p.y<-20||p.x>W+20||p.y>H+20)continue;
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.PI/4);ctx.fillRect(-4,-4,8,8);ctx.restore();}
  /* Corpo próprio por entidade da faixa baixa (totem/balista/banner/arma/
     armamento/relíquia não dividem mais o mesmo sprite) */
  const drawProcedural=(ent,p)=>{
    const vfx=ent.group&&ent.group.vfx,t=time+(ent.seed||0);
    ctx.save();ctx.translate(p.x,p.y);
    const wood='#6b4a2f',wood2='#8a6238';
    if(ent.kind==='banner'){ // estandarte vermelho tremulando + anel de aura
      ctx.globalAlpha=.16;ctx.strokeStyle='#ff5a3c';ctx.lineWidth=2;
      ctx.beginPath();ctx.ellipse(0,6,ent.auraR||250,(ent.auraR||250)*0.72,0,0,6.29);ctx.stroke();
      ctx.globalAlpha=1;ctx.strokeStyle='#3a2a1a';ctx.lineWidth=5;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(0,16);ctx.lineTo(0,-84);ctx.stroke();
      const wave=Math.sin(t*6)*5;
      ctx.fillStyle='#c22e2e';ctx.beginPath();ctx.moveTo(0,-84);
      ctx.quadraticCurveTo(26,-80+wave,44,-72+wave);
      ctx.quadraticCurveTo(26,-64+wave,0,-58);ctx.closePath();ctx.fill();
      ctx.fillStyle='#ffd94d';ctx.font='bold 15px Georgia';ctx.textAlign='center';
      ctx.fillText('★',17,-68+wave*0.6);
      ctx.fillStyle='#ffd94d';ctx.beginPath();ctx.arc(0,-88,5,0,6.29);ctx.fill();
    }else if(ent.kind==='ballista'){ // balista de madeira com arco
      ctx.strokeStyle=wood;ctx.lineWidth=6;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(-20,16);ctx.lineTo(0,-16);ctx.lineTo(20,16);ctx.stroke();
      ctx.strokeStyle=wood2;ctx.lineWidth=5;
      ctx.beginPath();ctx.moveTo(-30,-34);ctx.quadraticCurveTo(0,-16,30,-34);ctx.stroke();
      ctx.strokeStyle='#e8dfc9';ctx.lineWidth=1.6;
      ctx.beginPath();ctx.moveTo(-30,-34);ctx.lineTo(0,-22);ctx.lineTo(30,-34);ctx.stroke();
      ctx.fillStyle='#d8dee8';ctx.beginPath();
      ctx.moveTo(0,-46);ctx.lineTo(4,-26);ctx.lineTo(-4,-26);ctx.closePath();ctx.fill();
      ctx.fillStyle=wood;ctx.fillRect(-14,-8,28,10);
    }else if(ent.kind==='weapon'){ // Animate Weapon: lâmina espectral flutuante
      const bobY=Math.sin(t*3.4)*5;
      if(vfx)drawProjectileShape(ctx,0,-30+bobY,-0.7+Math.sin(t*2)*0.25,
        Object.assign({},vfx,{size:1.7}),t,glowSprite);
    }else if(ent.kind==='armament'){ // Holy Armament: maça dourada flutuante
      const bobY=Math.sin(t*3)*4,swing=ent.atkT>0?0.9:0;
      if(vfx)drawProjectileShape(ctx,0,-8+bobY,0.8+swing,
        Object.assign({},vfx,{size:1.55}),t,glowSprite);
    }else if(ent.kind==='relic'){ // relíquia dourada com halo
      const bobY=Math.sin(t*2.6)*4;
      ctx.strokeStyle='rgba(255,217,77,.8)';ctx.lineWidth=2.4;
      ctx.beginPath();ctx.ellipse(0,-34+bobY,17,6,0,0,6.29);ctx.stroke();
      if(vfx)drawProjectileShape(ctx,0,-14+bobY,0,
        Object.assign({},vfx,{size:1.5}),t,glowSprite);
    }else if(ent.kind==='totem'){const sub=ent.subtype;
      const body=sub==='devouring'?'#3a2440':sub==='rejuvenation'?'#2f4a34':
        sub==='holy-flame'?'#5a4420':'#5a4030';
      ctx.fillStyle=body;ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(-17,16);ctx.lineTo(-13,-52);ctx.lineTo(13,-52);
      ctx.lineTo(17,16);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(-13,-30,26,5);ctx.fillRect(-14,-8,28,5);
      if(sub==='decoy'){ // rosto entalhado que provoca
        ctx.fillStyle='#ffd94d';
        ctx.beginPath();ctx.arc(-6,-42,3.4,0,6.29);ctx.arc(6,-42,3.4,0,6.29);ctx.fill();
        ctx.strokeStyle='#ffd94d';ctx.lineWidth=2.4;ctx.beginPath();
        ctx.arc(0,-30,7,0.15*Math.PI,0.85*Math.PI);ctx.stroke();}
      else if(sub==='devouring'){ // boca aberta sombria
        ctx.fillStyle='#12081a';ctx.beginPath();ctx.ellipse(0,-38,10,13,0,0,6.29);ctx.fill();
        ctx.fillStyle='#e8dfc9';
        for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(i*6-2.4,-49);
          ctx.lineTo(i*6+2.4,-49);ctx.lineTo(i*6,-41);ctx.closePath();ctx.fill();}
        ctx.fillStyle='#ff7a7a';
        ctx.beginPath();ctx.arc(-6,-56,2.6,0,6.29);ctx.arc(6,-56,2.6,0,6.29);ctx.fill();}
      else if(sub==='rejuvenation'){ // orbe verde restaurador + anel
        ctx.globalAlpha=.2;ctx.strokeStyle='#7fe08a';ctx.lineWidth=2;
        ctx.beginPath();ctx.ellipse(0,8,150,108,0,0,6.29);ctx.stroke();ctx.globalAlpha=1;
        if(vfx)drawProjectileShape(ctx,0,-64+Math.sin(t*2.4)*3,0,
          Object.assign({},vfx,{size:1.35}),t,glowSprite);}
      else if(sub==='holy-flame'){ // chama sagrada no topo
        if(vfx)drawProjectileShape(ctx,0,-66+Math.sin(t*5)*2,-Math.PI/2,
          Object.assign({},vfx,{size:1.5}),t,glowSprite);
        ctx.fillStyle='#ffd94d';ctx.font='13px serif';ctx.textAlign='center';
        ctx.fillText('✦',0,-36);}
      else if(vfx)drawProjectileShape(ctx,0,-64,0,
        Object.assign({},vfx,{size:1.2}),t,glowSprite);
    }else if(ent.kind==='trap'){const sub=ent.subtype;
      if(sub==='bear'){ // mandíbula de aço
        ctx.strokeStyle='#9aa4b2';ctx.lineWidth=4;ctx.lineCap='round';
        for(const sgn of[-1,1]){ctx.beginPath();ctx.arc(0,2,17,sgn>0?0.2:Math.PI-1.1,sgn>0?1.1:Math.PI-0.2);ctx.stroke();
          for(let i=0;i<4;i++){const a=(sgn>0?0.35:Math.PI-0.95)+i*0.22;
            ctx.beginPath();ctx.moveTo(Math.cos(a)*17,2+Math.sin(a)*17);
            ctx.lineTo(Math.cos(a)*10,2+Math.sin(a)*10);ctx.stroke();}}
        ctx.fillStyle='#6b4a2f';ctx.beginPath();ctx.arc(0,2,6,0,6.29);ctx.fill();}
      else if(sub==='stormblast'){ // mina com anel elétrico
        ctx.strokeStyle='rgba(255,226,122,.75)';ctx.lineWidth=2;
        ctx.beginPath();ctx.ellipse(0,4,64,46,0,0,6.29);ctx.stroke();
        if(vfx)drawProjectileShape(ctx,0,-6,0,Object.assign({},vfx,{size:1.25}),t,glowSprite);}
      else if(sub==='convert'){
        if(vfx)drawProjectileShape(ctx,0,-8,0,Object.assign({},vfx,{size:1.3}),t,glowSprite);
        ctx.strokeStyle='rgba(127,224,200,.8)';ctx.lineWidth=2;
        ctx.beginPath();ctx.arc(0,-8,20+Math.sin(t*5)*3,0,6.29);ctx.stroke();}
      else if(vfx)drawProjectileShape(ctx,0,-6,0,
        Object.assign({},vfx,{size:1.25}),t,glowSprite);
    }
    ctx.restore();};
  const drawEntity=(ent,size)=>{const p=S(ent);if(p.x<-90||p.y<-90||p.x>W+90||p.y>H+90)return;ctx.textAlign='center';
    ctx.fillStyle='rgba(0,0,0,.5)';ctx.beginPath();ctx.ellipse(p.x,p.y+ent.r*.85,ent.r*.95,ent.r*.3,0,0,6.29);ctx.fill();
    const procedural=ent.kind==='banner'||ent.kind==='ballista'||ent.kind==='weapon'||
      ent.kind==='armament'||ent.kind==='relic'||(ent.kind==='totem'&&ent.subtype)||
      (ent.kind==='trap'&&ent.subtype);
    if(procedural)drawProcedural(ent,p);
    const img=procedural?null:allySprite(ent);
    if(img&&img.complete&&img.naturalWidth){
      const isTrap=ent.kind==='trap';
      const h=isTrap?44:ent.kind==='totem'?92:ent.kind==='golem'||ent.kind==='guardian'?84:72;
      const w=h*img.naturalWidth/img.naturalHeight;
      const bob=isTrap?Math.sin(time*3+(ent.seed||0))*1.5:Math.abs(Math.sin(ent.walkPhase||0))*3.5;
      const lean=isTrap?0:Math.sin(ent.walkPhase||0)*0.045+(ent.atkT>0?(ent.face||1)*0.14:0);
      const pulse=isTrap&&ent.armT<=0?1+Math.sin(time*7)*0.05:1;
      ctx.save();ctx.translate(p.x,p.y+ent.r*.85-bob);ctx.rotate(lean);ctx.scale((ent.face||1)*pulse,pulse);
      if(ent.flash>0)ctx.globalAlpha=.55;
      if(ent.kind==='spectre'||ent.kind==='spirit'||ent.kind==='reaper')ctx.globalAlpha*=.88;
      ctx.drawImage(img,-w/2,-h,w,h);ctx.restore();ctx.globalAlpha=1;
      if(ent.atkT>0){ctx.globalCompositeOperation='lighter';ctx.drawImage(glowSprite(ent.color),p.x-26,p.y-52,52,52);ctx.globalCompositeOperation='source-over';}
    }else if(!procedural){ctx.font=size+'px serif';ctx.fillText(ent.icon||'👹',p.x,p.y+size*.35);}
    if(ent.invuln)return;
    const w=Math.max(30,ent.r*2.2);
    ctx.fillStyle='rgba(0,0,0,.75)';ctx.fillRect(p.x-w/2,p.y-ent.r-16,w,5);
    ctx.fillStyle='#3ecf5a';ctx.fillRect(p.x-w/2,p.y-ent.r-16,w*clamp(ent.hp/ent.maxhp,0,1),5);
    if(ent.lifeMax>0){ctx.fillStyle='rgba(0,0,0,.75)';ctx.fillRect(p.x-w/2,p.y-ent.r-9,w,3);
      ctx.fillStyle='#f3d27a';ctx.fillRect(p.x-w/2,p.y-ent.r-9,w*clamp(ent.life/ent.lifeMax,0,1),3);}
    if(ent.kind==='trap'&&ent.armT>0){ctx.font='11px Georgia';ctx.fillStyle='#ffe9a8';ctx.fillText('armando…',p.x,p.y-ent.r-20);}};
  for(const tr of traps)drawEntity(tr,22);
  for(const t of totems)drawEntity(t,34);
  for(const l of lines)drawLineFx(ctx,l,camX,camY,time);
  for(const ds of dissolves){const p=S(ds);if(p.x<-90||p.y<-90||p.x>W+90||p.y>H+90)continue;
    const spr=ds.boss?bossSprite():enemySprite(ds);
    if(spr){const k=ds.life/ds.lifeMax,sz=ds.r*(ds.boss?5.2:ds.elite?4.4:3.9)*(1+(1-k)*0.12),sw=sz*spr.width/spr.height;
      ctx.save();ctx.translate(p.x,p.y+ds.r*0.9);ctx.scale(ds.face,1);ctx.globalAlpha=k*0.75;
      ctx.drawImage(spr,-sw/2,-sz*0.92-(1-k)*16,sw,sz);ctx.restore();ctx.globalAlpha=1;}
    ctx.globalCompositeOperation='lighter';ctx.drawImage(glowSprite(ds.color),p.x-30,p.y-44,60,60);ctx.globalCompositeOperation='source-over';}
  for(const e of enemies){const p=S(e);if(p.x<-90||p.y<-90||p.x>W+90||p.y>H+90)continue;
    const spr=e.boss?bossSprite():enemySprite(e);
    const sz=e.r*(e.boss?5.2:e.elite?4.4:3.9);const sw=spr?sz*spr.width/spr.height:sz;
    ctx.fillStyle='rgba(0,0,0,.5)';ctx.beginPath();ctx.ellipse(p.x,p.y+e.r*0.9,e.r*0.9,e.r*0.32,0,0,6.29);ctx.fill();
    if(spr){const bobE=Math.abs(Math.sin(e.walkPhase||0))*(e.boss?2.5:4);
      ctx.save();ctx.translate(p.x,p.y+e.r*0.9-bobE);ctx.rotate(Math.sin(e.walkPhase||0)*(e.boss?0.02:0.05));ctx.scale(e.face||1,1);
      if(e.flash>0)ctx.globalAlpha=.55;
      ctx.drawImage(spr,-sw/2,-sz*0.92,sw,sz);ctx.restore();ctx.globalAlpha=1;
      if(e.hp<e.maxhp){ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(p.x-e.r-1,p.y-sz*0.82-1,e.r*2+2,6);ctx.fillStyle='#d63a3a';ctx.fillRect(p.x-e.r,p.y-sz*0.82,e.r*2*clamp(e.hp/e.maxhp,0,1),4);}}
    else{ctx.fillStyle=e.flash>0?'#ffffff':e.color;ctx.beginPath();ctx.arc(p.x,p.y,e.r,0,6.29);ctx.fill();}
    if(e.ail){const icons=[e.ail.ignite&&e.ail.ignite.t>0?'🔥':'',e.ail.freeze>0?'🧊':e.ail.chill>0?'❄':'',
      e.ail.shock&&e.ail.shock.t>0?'⚡':'',e.ail.poison&&e.ail.poison.length?'☠':'',e.ail.bleed&&e.ail.bleed.t>0?'🩸':''].join('');
      if(icons){ctx.font='13px serif';ctx.textAlign='center';ctx.fillText(icons,p.x,p.y-e.r-24);}}
    if(e.curse&&e.curse.t>0){ctx.font='13px serif';ctx.textAlign='center';ctx.fillText('🔮',p.x+16,p.y-e.r-24);}
    if(e.mark&&e.mark.t>0){const mv=e.mark.group&&e.mark.group.vfx;
      if(mv)drawProjectileShape(ctx,p.x,p.y-e.r-38,0,Object.assign({},mv,{size:1.15}),time,glowSprite);
      ctx.strokeStyle='rgba(255,90,60,.85)';ctx.lineWidth=2;ctx.beginPath();
      ctx.ellipse(p.x,p.y+e.r*0.85,e.r+7,(e.r+7)*0.4,0,0,6.29);ctx.stroke();}
    if(e.contagion&&e.contagion.t>0){const cv=e.contagion.group&&e.contagion.group.vfx;
      if(cv)drawProjectileShape(ctx,p.x+14,p.y-e.r-30+Math.sin(time*4)*3,0,
        Object.assign({},cv,{size:0.95}),time,glowSprite);}
    if(e.blight&&e.blight.stacks>0){ctx.font='bold 11px Georgia';ctx.textAlign='center';
      ctx.fillStyle='#c9a0ff';ctx.fillText('☠×'+e.blight.stacks,p.x-18,p.y-e.r-24);}
    if(e.rootT>0){ctx.font='15px serif';ctx.textAlign='center';ctx.fillText('🪤',p.x,p.y+e.r+8);}
    if(e.converted>0){ctx.strokeStyle='rgba(127,224,200,.9)';ctx.lineWidth=2.4;ctx.beginPath();
      ctx.ellipse(p.x,p.y+e.r*0.85,e.r+6,(e.r+6)*0.4,0,0,6.29);ctx.stroke();
      ctx.font='13px serif';ctx.textAlign='center';ctx.fillText('✦',p.x,p.y-e.r-26);}
    if(e.boss&&e.name){ctx.font='bold 15px Georgia';ctx.textAlign='center';ctx.fillStyle='#f3d27a';ctx.fillText(e.name,p.x,p.y-e.r-16);}
    if(e.elite||e.boss){ctx.strokeStyle=e.boss?'#c084ff':'rgba(255,120,60,.0)';ctx.lineWidth=3;
      ctx.beginPath();ctx.arc(p.x,p.y,e.r+5,0,6.29);ctx.stroke();
      ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(p.x-e.r,p.y-e.r-15,e.r*2,6);
      ctx.fillStyle='#d63a3a';ctx.fillRect(p.x-e.r,p.y-e.r-15,e.r*2*clamp(e.hp/e.maxhp,0,1),6);}}
  for(const mn of minions)drawEntity(mn,27);
  for(const pr of projs){const p=S(pr);if(p.x<-50||p.y<-50||p.x>W+50||p.y>H+50)continue;
    const ang=Math.atan2(pr.vy,pr.vx);
    if(pr.vfx){
      ctx.strokeStyle=pr.vfx.c1;ctx.globalAlpha=.5;ctx.lineWidth=3.4*pr.vfx.size;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(p.x-pr.vx*.055,p.y-pr.vy*.055);ctx.lineTo(p.x,p.y);ctx.stroke();ctx.globalAlpha=1;
      const wob=pr.vfx.wobble?Math.sin((time-(pr.born||0))*11)*pr.vfx.wobble:0;
      drawProjectileShape(ctx,p.x-Math.sin(ang)*wob,p.y+Math.cos(ang)*wob,ang,pr.vfx,time-(pr.born||0),glowSprite);
    }else{ctx.globalCompositeOperation='lighter';ctx.drawImage(glowSprite(pr.color),p.x-30,p.y-30,60,60);ctx.globalCompositeOperation='source-over';}}
  const pp=S(P);
  const port=portraitFx((cur().cls||'witch').toLowerCase());
  if(port){const ph=100,pw=ph*port.bright.width/port.bright.height;
    for(const gh of ghosts){const gp=S(gh);ctx.save();ctx.translate(gp.x,gp.y+22);ctx.scale(gh.face,1);
      ctx.globalAlpha=clamp(gh.life*1.5,0,.5);ctx.drawImage(port.sil,-pw/2,-100,pw,ph);ctx.restore();}
    ctx.globalAlpha=1;}
  const walkBob=Math.abs(Math.sin(P.movePhase))*4.5*P.moving;
  const bobY=Math.sin(performance.now()/180)*1.2-walkBob;
  ctx.fillStyle='rgba(0,0,0,.55)';ctx.beginPath();ctx.ellipse(pp.x,pp.y+20,20,7,0,0,6.29);ctx.fill();
  if(port){const ph=100,pw=ph*port.bright.width/port.bright.height;
    const lean=Math.sin(P.movePhase)*0.055*P.moving+(P.atkT>0?P.face*0.13:0);
    const squash=1+Math.sin(P.movePhase*2)*0.018*P.moving;
    ctx.save();ctx.translate(pp.x,pp.y+22+bobY);ctx.rotate(lean);ctx.scale(P.face,squash);
    ctx.globalAlpha=.85;
    for(const[ox,oy]of[[-2,0],[2,0],[0,-2],[0,2]])ctx.drawImage(port.sil,-pw/2+ox,-100+oy,pw,ph);
    ctx.globalAlpha=1;ctx.drawImage(port.bright,-pw/2,-100,pw,ph);
    if(P.atkT>0){ctx.globalAlpha=clamp(P.atkT*4,0,.75);ctx.drawImage(port.sil,-pw/2,-100,pw,ph);}
    ctx.restore();ctx.globalAlpha=1;
    if(P.atkT>0){ctx.globalCompositeOperation='lighter';
      ctx.drawImage(glowSprite(P.atkColor||'#fff'),pp.x+P.face*18-34,pp.y-72+bobY,68,68);
      ctx.globalCompositeOperation='source-over';}}
  ctx.strokeStyle='rgba(243,210,122,.75)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(pp.x,pp.y+27,36,11,0,0,6.29);ctx.stroke();
  {const rings=[];
   if(groups.some(g=>g.active==='Blood and Sand'))
     rings.push([P.stance==='blood'?'rgba(255,90,60,.8)':'rgba(232,216,168,.8)',44]);
   if(P.smiteT>0)rings.push(['rgba(255,217,77,.9)',52]);
   if(P.fortifyT>0)rings.push(['rgba(255,233,168,.85)',60]);
   if(P.bannerT>0)rings.push(['rgba(255,90,60,.65)',68]);
   rings.forEach(([c,r],i)=>{ctx.strokeStyle=c;ctx.lineWidth=2.2;ctx.beginPath();
     ctx.ellipse(pp.x,pp.y+27,r,r*0.32,time*1.4+i,0,6.29);ctx.stroke();});
   if(P.guard){ctx.strokeStyle='rgba(216,222,232,.9)';ctx.lineWidth=3;
     ctx.beginPath();ctx.arc(pp.x,pp.y-34,44,0,6.29);ctx.stroke();
     ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1.6;
     ctx.beginPath();ctx.arc(pp.x,pp.y-34,38,0,6.29);ctx.stroke();}
   if(P.retaliation){ctx.font='bold 13px Georgia';ctx.textAlign='center';
     ctx.fillStyle='#ffd94d';ctx.fillText('👊 Crushing Fist pronto',pp.x,pp.y-96+bobY);}}
  ctx.fillStyle='rgba(0,0,0,.85)';ctx.fillRect(pp.x-27,pp.y-84+bobY,54,8);
  ctx.fillStyle='#3ecf5a';ctx.fillRect(pp.x-26,pp.y-83+bobY,52*clamp(P.hp/P.maxhp,0,1),6);
  if(P.maxes>0){ctx.fillStyle='rgba(140,220,255,.85)';ctx.fillRect(pp.x-26,pp.y-83+bobY,52*clamp(P.es/P.maxes,0,1),3);}
  ctx.globalCompositeOperation='lighter';
  for(const p of parts){const px=p.x-camX,py=p.y-camY;
    if(px<-20||py<-20||px>W+20||py>H+20)continue;
    if(p.shape)drawParticle(ctx,Object.assign({},p,{x:px,y:py}));
    else{ctx.globalAlpha=clamp(p.life*2,0,1);ctx.fillStyle=p.color;
      ctx.beginPath();ctx.arc(px,py,p.r,0,6.29);ctx.fill();}}
  ctx.globalCompositeOperation='source-over';
  ctx.globalAlpha=1;ctx.font='bold 14px Georgia';ctx.textAlign='center';
  for(const f of floaters){const fx=f.x-camX,fy=f.y-camY;
    if(fx<-60||fy<-30||fx>W+60||fy>H+30)continue;
    ctx.globalAlpha=clamp(f.life*1.6,0,1);ctx.fillStyle=f.color;
    ctx.fillText(f.text,fx,fy);}
  ctx.globalAlpha=1;ctx.drawImage(vignette(),0,0);
  if(joy){ctx.strokeStyle='rgba(243,210,122,.6)';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(joy.sx,joy.sy,44,0,6.29);ctx.stroke();
    ctx.fillStyle='rgba(243,210,122,.7)';ctx.beginPath();ctx.arc(joy.x,joy.y,18,0,6.29);ctx.fill();}
}

export {newRun,update,draw,useFlask,dash,doCarry,endRun,keys};
export function chooseLevel(c,target){c.apply(target);mode='playing';updateBuild();}
export function bossContinue(){runDepth++;bossT=120;bossActive=false;mode='playing';toast('Profundidade '+(runDepth+1)+' — score +40%, monstros mais fortes. Sobreviva!');}
export function bossEnd(){endRun(true,'boss');}
export function portal(){if(mode==='playing')endRun(true,'portal');}
export function setJoy(j){joy=j;}
