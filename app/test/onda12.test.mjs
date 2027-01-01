/* Onda 12 — 27A Pinnacles: escada Exarch→Eater→Elder→Shaper→Maven,
   fragmentos/convite, kit+fases+mecânicas próprias telegrafadas,
   recompensa voidstone/unique/currency, entrada consumindo convite. */
import {test} from 'node:test';import assert from 'node:assert';
import {readFileSync} from 'node:fs';
import * as E from '../src/engine/engine.js';
import {PINNACLES,PINNACLE_MAP,PINNACLE_LADDER,ALL_FRAGMENT_NAMES,
  pinnaclePhaseName,pinnacleAttacksForPhase,defaultPinnacleState,
  normalizePinnacleState,pinnacleKills,nextPinnacle,pinnacleUnlocked,
  pinnacleLockReason,invitationCost,invitationStatus,fragmentDropPlan,
  pinnacleReward,recordPinnacleKill} from '../src/engine/onda12.js';
import {eventEligible,loadingTip} from '../src/engine/events.js';
import {enemiesFor,bossKitFor} from '../src/engine/enemies.js';
const src=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
const seeded=seed=>()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
function fresh(){const ch=E.newCharacter('Teste12','Witch');
  const shared={currency:{},stashItems:[],maps:[],cards:0,divCards:{},
    uniques:[],gemsSeen:{},flaskStash:[],gemStash:[],jewelStash:[]};
  E.setSave({v:2,characters:[ch],currentId:ch.id,shared});
  return{ch,shared};}

test('27A catálogo: 5 degraus na ordem, kit/fases/mecânicas próprias',()=>{
  assert.deepEqual(PINNACLE_LADDER,['exarch','eater','elder','shaper','maven']);
  const attackIds=new Set();
  for(const [i,p] of PINNACLES.entries()){
    assert.equal(p.rung,i+1);
    assert.ok(p.name&&p.pt&&p.icon&&p.color&&p.element&&p.arena&&p.desc,p.id);
    assert.ok(p.monsterLevel>=82&&p.hpMul>=2&&p.dmgMul>1.2,p.id+' escala');
    assert.equal(p.phases.length,3,p.id+' 3 fases');
    assert.ok(p.attacks.length>=4,p.id+' kit próprio');
    assert.ok(p.attacks.some(a=>a.phase===1)&&p.attacks.some(a=>a.phase===2)
      &&p.attacks.some(a=>a.phase===3),p.id+' mecânica nova por fase');
    for(const a of p.attacks){
      assert.ok(!attackIds.has(a.id),'ataque único: '+a.id);attackIds.add(a.id);
      assert.ok(a.name&&a.desc.length>12,a.id+' descrito (telegraph legível)');}
    assert.ok(p.unique.name&&p.unique.slot,p.id+' unique nomeado');
    assert.ok(E.rollNamedUnique(p.unique.name,86),p.id+' unique existe no catálogo');
    assert.equal(E.rollNamedUnique(p.unique.name,86).name,p.unique.name);
    if(p.id!=='maven')assert.equal(p.fragments.length,4,p.id+' 4 fragmentos');
  }
  assert.equal(PINNACLE_MAP.exarch.voidstone,'blazing');
  assert.equal(PINNACLE_MAP.eater.voidstone,'crystallised');
  assert.equal(PINNACLE_MAP.elder.voidstone,'decayed');
  assert.equal(PINNACLE_MAP.shaper.voidstone,null,'Shaper sem voidstone, como no PoE');
  assert.equal(PINNACLE_MAP.maven.voidstone,'ceremonial');
  for(const p of PINNACLES)if(p.voidstone)
    assert.ok(E.VOIDSTONE_MAP[p.voidstone],p.id+' voidstone do Atlas (Onda 9)');
  assert.equal(pinnaclePhaseName('maven',2),'Jogo da Memória');
  assert.ok(pinnacleAttacksForPhase('maven',1).length
    <pinnacleAttacksForPhase('maven',3).length,'pool cresce com a fase');
  assert.equal(E.PINNACLES.length,5,'engine reexporta');
});

test('27A fragmentos são currency endgame (aba Fragmentos) sem duplicar',()=>{
  const names=E.CURRENCIES.map(c=>c[0]);
  for(const name of ALL_FRAGMENT_NAMES){
    assert.equal(names.filter(n=>n===name).length,1,name+' 1× no catálogo');
    const cat=E.CURRENCIES.find(c=>c[0]===name)[1];
    assert.ok(name==='Crescent Splinter'||cat==='endgame',name+' cat '+cat);}
  assert.deepEqual(invitationCost('maven'),
    [{name:'Crescent Splinter',count:10,guardian:'chefes de mapa testemunhados'}]);
  assert.equal(invitationCost('elder').length,4);
  assert.ok(invitationCost('shaper').every(c=>c.count===1&&c.guardian));
});

test('27A estado/migração: lixo clampado, voidstone antiga infere kill',()=>{
  assert.deepEqual(normalizePinnacleState(null,null),defaultPinnacleState());
  const junk=normalizePinnacleState({kills:{exarch:-3,maven:2,lixo:9},
    attempts:{eater:4.6}},null);
  assert.equal(junk.kills.maven,2);
  assert.equal(junk.kills.exarch,1,'kill alta implica degraus anteriores');
  assert.equal(junk.kills.shaper,1);
  assert.equal(junk.attempts.eater,5);
  const legacy=normalizePinnacleState(null,
    {voidstones:['blazing','ceremonial']});
  assert.equal(legacy.kills.exarch,1,'atalho antigo não é punido');
  assert.equal(legacy.kills.maven,1);
  assert.equal(nextPinnacle(legacy),null,'escada inferida completa');
  const{ch}=fresh();
  assert.deepEqual(ch.pinnacles,defaultPinnacleState(),'personagem novo nasce zerado');
  ch.actUnlocked=11;ch.mapsUnlocked=true;
  ch.atlas.voidstones=['crystallised'];
  delete ch.pinnacles;
  E.migrateChar(ch);
  assert.equal(ch.pinnacles.kills.eater,1,'migração do save antigo');
  assert.equal(ch.pinnacles.kills.exarch,1);
});

test('27A escada: degrau seguinte só abre com a kill do anterior',()=>{
  const ch={mapsUnlocked:false,actUnlocked:10,pinnacles:defaultPinnacleState()};
  assert.equal(pinnacleUnlocked(ch,'exarch'),false,'sem mapas, sem escada');
  assert.match(pinnacleLockReason(ch,'exarch'),/Ato 10/);
  ch.mapsUnlocked=true;
  assert.equal(pinnacleUnlocked(ch,'exarch'),true);
  assert.equal(pinnacleUnlocked(ch,'eater'),false);
  assert.match(pinnacleLockReason(ch,'eater'),/Searing Exarch/);
  assert.equal(nextPinnacle(ch.pinnacles).id,'exarch');
  const rec=recordPinnacleKill(ch.pinnacles,'exarch');
  assert.equal(rec.firstKill,true);assert.equal(rec.next.id,'eater');
  assert.equal(pinnacleUnlocked(ch,'eater'),true);
  assert.equal(pinnacleUnlocked(ch,'elder'),false);
  assert.equal(recordPinnacleKill(ch.pinnacles,'exarch').firstKill,false);
  assert.equal(pinnacleKills(ch.pinnacles,'exarch'),2);
});

test('27A convite: status conta fragmentos, gasto consome e registra tentativa',()=>{
  const{ch,shared}=fresh();
  ch.actUnlocked=11;ch.mapsUnlocked=true;E.migrateChar(ch);
  let st=E.pinnacleStatus(shared,ch,'exarch');
  assert.equal(st.unlocked,true);assert.equal(st.ok,false);
  assert.equal(st.missing.length,4);
  assert.match(st.msg,/Faltam fragmentos/);
  assert.equal(E.spendPinnacleInvitation(shared,ch,'exarch').ok,false,
    'sem fragmento não entra');
  for(const c of invitationCost('exarch'))
    E.giveCurrency(shared,ch,c.name,c.count);
  E.depositCurrency(shared,ch,'Fragment of Ash',1); // baú também conta
  st=E.pinnacleStatus(shared,ch,'exarch');
  assert.equal(st.ok,true,st.msg);
  const spend=E.spendPinnacleInvitation(shared,ch,'exarch');
  assert.equal(spend.ok,true);assert.equal(spend.def.id,'exarch');
  for(const c of invitationCost('exarch'))
    assert.equal(E.currencyTotal(shared,ch,c.name),0,c.name+' consumido');
  assert.equal(ch.pinnacles.attempts.exarch,1);
  /* Maven: 10 Crescent Splinters, mas degrau trancado sem as kills */
  E.giveCurrency(shared,ch,'Crescent Splinter',10);
  st=E.pinnacleStatus(shared,ch,'maven');
  assert.equal(st.unlocked,false);assert.equal(st.ok,false);
  assert.equal(E.currencyTotal(shared,ch,'Crescent Splinter'),10,
    'convite trancado não consome nada');
});

test('27A drop de fragmento: chefe garante o que falta, tier/elite gateiam',()=>{
  const state=defaultPinnacleState();
  assert.equal(fragmentDropPlan({tier:10,boss:true,state,counts:{},roll:0}),
    null,'abaixo do tier do degrau não cai');
  const counts={'Fragment of Ash':1,'Fragment of Ember':1};
  const plan=fragmentDropPlan({tier:11,boss:true,state,counts,roll:0});
  assert.equal(plan.pinnacleId,'exarch');
  assert.ok(['Fragment of Cinder','Fragment of Pyre'].includes(plan.name),
    'prefere o tipo que falta: '+plan.name);
  assert.equal(fragmentDropPlan({tier:16,elite:true,state,counts,roll:0.5}),
    null,'elite é raro');
  assert.ok(fragmentDropPlan({tier:16,elite:true,state,counts,roll:0.01}),
    'elite sortudo larga fragmento');
  recordPinnacleKill(state,'exarch');
  const eater=fragmentDropPlan({tier:14,boss:true,state,counts:{},roll:0});
  assert.equal(eater.pinnacleId,'eater','alvo anda com a escada');
  for(const id of['eater','elder','shaper'])recordPinnacleKill(state,id);
  const maven=fragmentDropPlan({tier:14,boss:true,state,counts:{},roll:0});
  assert.deepEqual([maven.name,maven.count],['Crescent Splinter',2],
    'degrau da Maven paga splinter dobrado');
  recordPinnacleKill(state,'maven');
  const farm=fragmentDropPlan({tier:16,boss:true,state,counts:{},roll:0.9});
  assert.ok(farm&&farm.pinnacleId!=='maven','escada completa volta a farmar fragmento');
});

test('27A recompensa: unique nomeado + currency + mapa sempre',()=>{
  for(const p of PINNACLES){
    const loot=pinnacleReward(p.id,seeded(7),{firstKill:true});
    const uniq=loot.find(l=>l.kind==='uniqueitem');
    assert.equal(uniq.name,p.unique.name,p.id+' unique garantido');
    assert.ok(loot.filter(l=>l.kind==='currency').length>=3,p.id+' currency');
    assert.ok(loot.some(l=>l.kind==='map'),p.id+' mapa');
    for(const l of loot)if(l.kind==='currency')
      assert.ok(E.CURRENCIES.some(c=>c[0]===l.name),
        p.id+' currency existe: '+l.name);}
});

test('27A banca: kill registra, voidstone soqueta, ponto de Atlas sobe',()=>{
  const{ch}=fresh();
  ch.actUnlocked=11;ch.mapsUnlocked=true;E.migrateChar(ch);
  const before=ch.atlas.points;
  const msgs=E.recordPinnacleBank(ch,'exarch');
  assert.ok(msgs.some(m=>m.includes('Blazing Voidstone')),msgs.join(' '));
  assert.ok(ch.atlas.voidstones.includes('blazing'));
  assert.ok(ch.atlas.socketedVoidstones.includes('blazing'),'soquetada na hora');
  assert.ok(ch.atlas.points>before,'+1 ponto de Atlas');
  assert.equal(ch.pinnacles.kills.exarch,1);
  const again=E.recordPinnacleBank(ch,'exarch');
  assert.ok(!again.some(m=>m.includes('conquistada')),'voidstone não duplica');
  assert.equal(ch.atlas.voidstones.filter(v=>v==='blazing').length,1);
  const shaper=E.recordPinnacleBank(ch,'shaper');
  assert.ok(!shaper.some(m=>m.includes('Voidstone')),'Shaper sem voidstone');
});

test('27A integração estática: entrada, HUD, escada na tela de fases',()=>{
  assert.equal(eventEligible('shrine',{kind:'pinnacle',pinnacleId:'maven'}),false,
    'arena pinnacle sem evento solto');
  assert.match(loadingTip({kind:'pinnacle',pinnacleId:'maven'}),/Pinnacle/);
  assert.ok(enemiesFor({kind:'pinnacle',pinnacleId:'elder'}).length>=4);
  assert.ok(bossKitFor({kind:'pinnacle',pinnacleId:'elder'}).name);
  assert.equal(E.monsterLevelFor({kind:'pinnacle',pinnacleId:'maven'}),83);
  assert.match(E.runLabel({kind:'pinnacle',pinnacleId:'maven'}),/The Maven/);
  const run=src('engine/run.js'),menu=src('screens/Menu.jsx'),
    hud=src('screens/Run.jsx');
  assert.match(run,/spendPinnacleInvitation/,'entrada consome o convite');
  assert.match(run,/function pinnacleAttack/,'mecânicas próprias executadas');
  assert.match(run,/fragmentDropPlan/,'fragmento cai na run de mapa');
  assert.match(run,/recordPinnacleBank/,'banca registra kill/voidstone');
  assert.match(menu,/PINNACLES — escada de bosses/,'seção da escada');
  assert.match(menu,/ABRIR O CONVITE/,'entrada na barra de fases');
  assert.match(hud,/events\.pinnacle/,'HUD da arena com fase/HP');
  for(const p of PINNACLES)for(const a of p.attacks)
    assert.ok(run.includes("'"+a.id+"'"),'ataque executado no run: '+a.id);
});

/* ---------- integração: simulação real da arena ---------- */
globalThis.Image=class{constructor(){this.complete=false;this.naturalWidth=0;this.width=10;this.height=10;}};
globalThis.localStorage={getItem:()=>'{"sfx":false,"music":false}',setItem:()=>{}};
const R=await import('../src/engine/run.js');
const ctxStub=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:50})
  :(k==='createRadialGradient'||k==='createLinearGradient')?()=>({addColorStop(){}})
  :(()=>{}),set:()=>true});
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctxStub})};
let toasts=[],events=[];
R.initRun({width:1280,height:720,getContext:()=>ctxStub},
  {onHud:()=>{},onToast:m=>toasts.push(m),onEvent:e=>events.push(e)});
const lcg=seed=>()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
function seedRandom(seed){const r=lcg(seed);const orig=Math.random;Math.random=r;
  return()=>{Math.random=orig;};}
function endgameChar(){
  const ch=E.newCharacter('Teste12','Witch');
  ch.actUnlocked=11;ch.mapsUnlocked=true;ch.mapTierUnlocked=16;ch.level=80;
  const shared={currency:{},stashItems:[],maps:[],cards:0,divCards:{},
    uniques:[],gemsSeen:{},flaskStash:[],gemStash:[],jewelStash:[]};
  E.setSave({v:2,characters:[ch],currentId:ch.id,shared});
  for(const slot of['offhand','helmet','armor','gloves','boots','amulet','ring1','ring2','belt']){
    const it=E.rollItem(80,slot.replace(/\d$/,''),'rare');
    if(it)ch.gear[slot]=it;}
  for(const slot in ch.gear)if(ch.gear[slot])ch.gear[slot].identified=true;
  ch.gear.armor.affixes={life:24000,dmg:5200,speed:85,armor:9000,res:72,evasion:6000,block:30,regen:2.5}; // build de endgame (proxy multi-gema)
  E.migrateChar(ch);
  /* sem o atalho legado: a simulação testa a 1ª kill de verdade */
  ch.atlas.voidstones=[];ch.atlas.socketedVoidstones=[];
  ch.atlas.completedTiers=[];ch.atlas.completedRareTiers=[];ch.atlas.points=0;
  ch.pinnacles=E.normalizePinnacleState(null,null);
  return{ch,shared};}
function handleLevelup(){
  if(R.getMode()!=='levelup')return false;
  const ev=events.filter(e=>e.type==='levelup').at(-1);
  const pick=ev.picks.find(p=>!p.gemKind)||ev.picks[0];
  R.chooseLevel(pick,pick.gemKind?'inventory':undefined);
  return true;}
const stopKeys=()=>{for(const k of['a','d','w','s'])R.keys[k]=false;R.setJoy(null);};
function walkToward(dx,dy){ // iso: joystick analógico na direção de tela exata
  const sx=(dx-dy)/Math.SQRT2,sy=(dx+dy)/(2*Math.SQRT2),d=Math.hypot(sx,sy)||1;
  R.setJoy({sx:0,sy:0,x:sx/d*100,y:sy/d*100});}

test('27A simulação: convite consumido, Exarch em fases, kill e banca da voidstone',()=>{
  const restore=seedRandom(424242);toasts=[];events=[];
  try{
    const{ch,shared}=endgameChar();
    /* sem fragmentos: não entra, cai no ato */
    R.newRun({kind:'pinnacle',pinnacleId:'exarch'});
    assert.equal(R.snapshot().events.pinnacle,null,'sem convite não entra');
    assert.ok(toasts.some(m=>m.includes('Pinnacle não liberado')));
    R.portal();
    for(const c of invitationCost('exarch'))
      E.giveCurrency(shared,ch,c.name,c.count);
    toasts=[];events=[];
    R.newRun({kind:'pinnacle',pinnacleId:'exarch'});
    let snap=R.snapshot();
    assert.ok(snap.events.pinnacle,'HUD da arena presente');
    assert.equal(snap.events.pinnacle.name,'The Searing Exarch');
    assert.equal(snap.events.pinnacle.spawned,false,'entrada: ele chega em ~10s');
    for(const c of invitationCost('exarch'))
      assert.equal(E.currencyTotal(shared,ch,c.name),0,'fragmento consumido: '+c.name);
    assert.ok(toasts.some(m=>m.includes('SEARING EXARCH')));
    R.draw(); // arena desenhando sem erro de canvas
    let t=0,sawBoss=false,sawPhaseToast=false;
    while(t<900){
      if(handleLevelup())continue;
      const mode=R.getMode();
      if(mode==='bosschoice')break;
      if(mode!=='playing')break;
      snap=R.snapshot();
      const pin=snap.events.pinnacle;
      if(!pin)break;
      if(pin.spawned)sawBoss=true;
      if(toasts.some(m=>m.includes('FASE 2')))sawPhaseToast=true;
      const mk=snap.events.markers.find(m=>m.kind==='pinnacle-boss');
      if(mk&&mk.dist<380)walkToward(-mk.dy,mk.dx); // orbita kiteando telegraph
      else walkToward(Math.cos(t*0.9)*420,Math.sin(t*0.9)*420);
      if(snap.P.hp<snap.P.maxhp*0.55)R.useFlask(0);
      R.update(1/30);t+=1/30;}
    stopKeys();
    assert.ok(sawBoss,'boss entrou na arena');
    assert.ok(sawPhaseToast,'fase 2 anunciou mecânica nova');
    assert.equal(R.getMode(),'bosschoice','kill abre a escolha de bancar');
    assert.ok(toasts.some(m=>m.includes('DERROTADO')),toasts.join(' | '));
    R.bossEnd();
    const end=events.filter(e=>e.type==='end').at(-1);
    assert.ok(end&&end.reason==='boss','bancou 100%');
    assert.match(end.unlockMsg,/Blazing Voidstone/);
    assert.equal(ch.pinnacles.kills.exarch,1);
    assert.ok(ch.atlas.socketedVoidstones.includes('blazing'));
    assert.equal(E.pinnacleStatus(shared,ch,'eater').unlocked,true,
      'degrau 2 abriu depois da kill');
    /* fragmento do próximo degrau cai do chefe de mapa */
    const plan=fragmentDropPlan({tier:14,boss:true,state:ch.pinnacles,
      counts:E.pinnacleCounts(shared,ch),roll:0});
    assert.equal(plan.pinnacleId,'eater');
  }finally{restore();stopKeys();}
});
