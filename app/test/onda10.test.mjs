/* Onda 10 — 6A Templo de Atzoatl completo (incursões mudam salas,
   sequência de salas/arquitetos/recompensas) + 9A Heist completo
   (contrato/ladino/especialidade/alvo/alarme/fuga). */
import {test} from 'node:test';import assert from 'node:assert';
import {readFileSync,existsSync} from 'node:fs';
import * as E from '../src/engine/engine.js';
import {TEMPLE_UNLOCK_ACT,TEMPLE_SLOTS,TEMPLE_INCURSIONS_NEEDED,
  TEMPLE_ROOMS,TEMPLE_ROOM_MAP,templeUnlocked,defaultTempleRooms,
  defaultTempleState,normalizeTempleState,templeMonsterLevel,
  templeReady,gainIncursionCharge,templeSwapOffers,applyTempleChange,
  templePlan,templeRoomReward,templeFinalReward,resetTempleState,
  HEIST_UNLOCK_ACT,HEIST_MAX_CONTRACTS,SPECIALTIES,ROGUES,ROGUE_MAP,
  HEIST_TARGETS,HEIST_TARGET_MAP,heistUnlocked,rollContract,
  contractCost,normalizeHeistState,normalizeContract,rogueState,
  rogueXpNext,gainRogueXp,canRunContract,gainContract,heistRunPlan,
  addAlert,heistTargetReward,heistCacheReward} from '../src/engine/onda10.js';
import {eventEligible,loadingTip} from '../src/engine/events.js';
import {enemiesFor,bossKitFor} from '../src/engine/enemies.js';
const src=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
const seeded=seed=>()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
function fresh(cls='Witch'){const ch=E.newCharacter('Teste10',cls);
  const shared={currency:{},stashItems:[],maps:[],cards:0,divCards:{},
    uniques:[],gemsSeen:{},flaskStash:[],gemStash:[],jewelStash:[]};
  const save={v:2,characters:[ch],currentId:ch.id,shared};
  E.setSave(save);return{ch,save};}

test('6A catálogo: 12 salas com arquiteto/skill/recompensa próprios',()=>{
  assert.equal(TEMPLE_ROOMS.length,12);
  assert.equal(E.TEMPLE_ROOMS.length,12);
  const ids=new Set();
  for(const r of TEMPLE_ROOMS){
    assert.ok(!ids.has(r.id),'id único '+r.id);ids.add(r.id);
    assert.ok(r.name&&r.icon&&r.color&&r.element&&r.architect&&r.skill
      &&r.desc&&r.rewardLabel,r.id+' completo');}
  for(const id of['corruption','gem','currency','map','flask','unique'])
    assert.ok(TEMPLE_ROOM_MAP[id],id);
  assert.equal(TEMPLE_UNLOCK_ACT,5);
  assert.equal(TEMPLE_SLOTS,6);
  assert.equal(TEMPLE_INCURSIONS_NEEDED,4);
});

test('6A estado: salas iniciais distintas tier I, migração defensiva',()=>{
  const rooms=defaultTempleRooms(7);
  assert.equal(rooms.length,6);
  assert.equal(new Set(rooms.map(r=>r.id)).size,6,'tipos distintos');
  assert.ok(rooms.every(r=>r.tier===1));
  assert.deepEqual(defaultTempleRooms(7),rooms,'determinístico por seed');
  const norm=normalizeTempleState({rooms:[{id:'gem',tier:9},{id:'lixo',tier:2}],
    charges:99,changes:-3,levelSum:'x',templesCompleted:2});
  assert.equal(norm.rooms.length,6);
  assert.equal(norm.rooms[0].tier,3,'tier clampado');
  assert.ok(TEMPLE_ROOM_MAP[norm.rooms[1].id],'sala inválida substituída');
  assert.equal(norm.charges,8,'cargas clampadas');
  assert.equal(norm.changes,0);
  assert.equal(norm.templesCompleted,2);
  assert.equal(normalizeTempleState(null).rooms.length,6);
  assert.equal(normalizeTempleState('lixo').charges,0);
});

test('6A incursão: carga banca, nível entra na média, banco tem teto',()=>{
  const t=defaultTempleState(3);
  assert.equal(templeMonsterLevel(t),45,'sem incursão = piso');
  gainIncursionCharge(t,50);gainIncursionCharge(t,70);
  assert.equal(t.charges,2);
  assert.equal(templeMonsterLevel(t),60,'média das áreas');
  for(let i=0;i<20;i++)gainIncursionCharge(t,83);
  assert.equal(t.charges,8,'teto de cargas');
  assert.ok(templeMonsterLevel(t)<=83);
  assert.equal(templeUnlocked({actUnlocked:4}),false);
  assert.equal(templeUnlocked({actUnlocked:5}),true);
});

test('6A mudar sala: melhorar tier, trocar tipo volta tier I, 4 libera',()=>{
  const t=defaultTempleState(5);
  assert.equal(applyTempleChange(t,0,'upgrade').ok,false,'sem carga não muda');
  t.charges=6;
  const before=t.rooms[0].id;
  let r=applyTempleChange(t,0,'upgrade');
  assert.ok(r.ok);assert.equal(t.rooms[0].tier,2);
  assert.equal(t.rooms[0].id,before,'melhorar mantém o tipo');
  r=applyTempleChange(t,0,'upgrade');
  assert.equal(t.rooms[0].tier,3);
  assert.equal(applyTempleChange(t,0,'upgrade').ok,false,'tier III é o teto');
  const offers=templeSwapOffers(t,1);
  assert.equal(offers.length,2);
  assert.ok(!offers.includes(t.rooms[1].id),'oferta ≠ sala atual');
  assert.deepEqual(templeSwapOffers(t,1),offers,'ofertas determinísticas');
  assert.equal(applyTempleChange(t,1,'swap','currency').ok,
    offers.includes('currency'),'só troca pelo oferecido');
  t.rooms[1].tier=3;
  r=applyTempleChange(t,1,'swap',offers[0]);
  assert.ok(r.ok);assert.equal(t.rooms[1].id,offers[0]);
  assert.equal(t.rooms[1].tier,1,'trocar volta pro tier I');
  assert.equal(templeReady(t),t.changes>=4);
  while(t.changes<4){t.charges++;applyTempleChange(t,2,'upgrade');}
  assert.ok(templeReady(t),'4 mudanças liberam o templo');
  assert.ok(r.msg.includes('Incursões'));
});

test('6A plano: sequência de salas com quota/arquiteto escalando por tier',()=>{
  const t=defaultTempleState(9);
  t.rooms[0]={id:'corruption',tier:3};t.rooms[1]={id:'gem',tier:1};
  gainIncursionCharge(t,68);
  const plan=templePlan(t);
  assert.equal(plan.rooms.length,6);
  assert.equal(plan.monsterLevel,68);
  assert.equal(plan.rooms[0].name,'Câmara de Corrupção');
  assert.ok(plan.rooms[0].quota>plan.rooms[1].quota,'tier III pede mais kills');
  assert.ok(plan.rooms[0].architectHpMul>plan.rooms[1].architectHpMul);
  assert.ok(plan.rooms.every(r=>r.aliveCap<=16),'teto de vivos (perf)');
  assert.equal(plan.totalTier,plan.rooms.reduce((a,r)=>a+r.tier,0));
});

test('6A recompensas: baú por sala/tier e prêmio do Omnitector',()=>{
  const rng=seeded(42);
  for(const room of TEMPLE_ROOMS)for(const tier of[1,2,3]){
    const out=templeRoomReward(room.id,tier,rng);
    assert.ok(out.length>=1,room.id+' tier '+tier+' paga algo');
    for(const l of out)assert.ok(l.kind,room.id+' kind válido');}
  const corr3=templeRoomReward('corruption',3,seeded(1));
  assert.ok(corr3.some(l=>l.kind==='corrupteditem'&&l.double),
    'corrupção III = double-corrupt garantido');
  const uniq3=templeRoomReward('unique',3,seeded(2));
  assert.ok(uniq3.some(l=>l.kind==='item'&&l.rarity==='unique'),
    'relicário III = único garantido');
  const cur1=templeRoomReward('currency',1,seeded(3));
  const cur3=templeRoomReward('currency',3,seeded(3));
  assert.ok(cur3.length>cur1.length,'tier maior paga mais');
  const fin=templeFinalReward(18,seeded(4));
  assert.ok(fin.some(l=>l.kind==='corrupteditem'));
  assert.ok(fin.some(l=>l.kind==='currency'&&/Vial/.test(l.name)));
  assert.ok(fin.some(l=>['Exalted Orb','Divine Orb'].includes(l.name)),
    'templo todo tier III paga orbe alto');
});

test('6A consumo: reset gera salas novas e preserva cargas/contadores',()=>{
  const t=defaultTempleState(11);
  t.charges=3;t.changes=5;t.templesCompleted=2;t.roomsCleared=12;
  gainIncursionCharge(t,70);
  const next=resetTempleState(t);
  assert.equal(next.charges,4,'cargas bancadas ficam');
  assert.equal(next.changes,0,'mudanças zeram');
  assert.equal(next.templesCompleted,2);
  assert.equal(next.roomsCleared,12);
  assert.equal(next.rooms.length,6);
  assert.equal(templeMonsterLevel(next),45,'média zera pro próximo templo');
  assert.equal(templeReady(next),false);
});

test('9A catálogo: 8 ladinos, 8 especialidades, 6 alvos',()=>{
  assert.equal(ROGUES.length,8);
  assert.equal(Object.keys(SPECIALTIES).length,8);
  assert.equal(HEIST_TARGETS.length,6);
  assert.equal(new Set(ROGUES.map(r=>r.specialty)).size,8,
    'uma especialidade por ladino');
  for(const r of ROGUES){
    assert.ok(SPECIALTIES[r.specialty],r.id+' especialidade válida');
    assert.ok(r.name&&r.color&&r.desc,r.id+' completo');}
  for(const id of['karst','tibbs','isla','tullina','niles','vinderi','gianna','huck'])
    assert.ok(ROGUE_MAP[id],id);
  for(const t of HEIST_TARGETS)assert.ok(t.name&&t.icon&&t.desc,t.id);
  assert.equal(HEIST_UNLOCK_ACT,4);
  assert.equal(heistUnlocked({actUnlocked:3}),false);
  assert.equal(heistUnlocked({actUnlocked:4}),true);
});

test('9A contrato: rolagem válida, custo escala, migração + inicial grátis',()=>{
  const rng=seeded(7);
  for(let i=0;i<40;i++){
    const c=rollContract(rng,{monsterLevel:60});
    assert.ok(HEIST_TARGET_MAP[c.target],'alvo válido');
    assert.ok(SPECIALTIES[c.specialty],'especialidade válida');
    assert.ok(c.reqLevel>=1&&c.reqLevel<=3);
    assert.equal(c.monsterLevel,60);
    assert.ok(contractCost(c)>0);}
  assert.ok(contractCost({monsterLevel:83,reqLevel:3})
    >contractCost({monsterLevel:38,reqLevel:1}),'contrato maior custa mais');
  const norm=normalizeHeistState(null);
  assert.equal(norm.contracts.length,1,'primeiro contrato é grátis');
  assert.equal(norm.contracts[0].reqLevel,1,'inicial rodável');
  assert.ok(norm.starterClaimed);
  const empty=normalizeHeistState({contracts:[],starterClaimed:true,completed:1});
  assert.equal(empty.contracts.length,0,'sem contrato infinito');
  assert.equal(normalizeContract({target:'lixo',specialty:'brute'}),null);
  assert.equal(normalizeContract(null),null);
  const capped=normalizeHeistState({contracts:Array.from({length:12},
    ()=>rollContract(seeded(1),{}))});
  assert.ok(capped.contracts.length<=HEIST_MAX_CONTRACTS);
});

test('9A ladino: especialidade/nível gateiam, XP sobe nível com teto',()=>{
  const h=normalizeHeistState({contracts:[],starterClaimed:true});
  const contract={id:'c1',name:'Contrato X',target:'currency',
    specialty:'lockpicking',reqLevel:2,monsterLevel:50,alertMul:1,rewardTier:1};
  assert.equal(canRunContract(h,contract,'tibbs').ok,false,
    'especialidade errada não roda');
  assert.equal(canRunContract(h,contract,'karst').ok,false,
    'nível 1 não roda contrato nível 2');
  let g=gainRogueXp(h,'karst',rogueXpNext(1));
  assert.ok(g.leveled);assert.equal(g.level,2);
  assert.ok(canRunContract(h,contract,'karst').ok);
  g=gainRogueXp(h,'karst',99999);
  assert.equal(g.level,5,'teto de nível do ladino');
  assert.equal(rogueState(h,'karst').level,5);
  assert.equal(gainContract(h,contract),true);
  for(let i=0;i<10;i++)gainContract(h,{...contract,id:'c'+i});
  assert.equal(h.contracts.length,HEIST_MAX_CONTRACTS,'teto de contratos');
});

test('9A plano do corredor: perk da especialidade entra nos números',()=>{
  const contract={id:'c',name:'Contrato',target:'unique',
    specialty:'lockpicking',reqLevel:1,monsterLevel:60,alertMul:1,rewardTier:2};
  const karst=heistRunPlan(contract,'karst');
  const tibbs=heistRunPlan(contract,'tibbs');
  const tullina=heistRunPlan(contract,'tullina');
  const isla=heistRunPlan(contract,'isla');
  const niles=heistRunPlan(contract,'niles');
  const gianna=heistRunPlan(contract,'gianna');
  assert.equal(karst.doors.length,3);
  assert.ok(karst.caches>tibbs.caches,'lockpicking abre mais baús');
  assert.ok(karst.doorTime<tibbs.doorTime,'lockpicking abre porta mais rápido');
  assert.ok(tibbs.dmgMul>1,'brute force = dano');
  assert.ok(tullina.speedMul>1&&tullina.lockdownTime>karst.lockdownTime,
    'agilidade = velocidade + fuga');
  assert.equal(isla.trapsActive,false,'trap disarmament desliga armadilha');
  assert.ok(niles.alertPerKill<karst.alertPerKill,'deception = kill discreta');
  assert.ok(gianna.alertPerSec<karst.alertPerSec&&gianna.markersMul>1,
    'perception = alarme lento + markers');
  assert.ok(karst.aliveCap<=16,'teto de vivos (perf)');
  assert.equal(karst.targetX,karst.length);
});

test('9A alarme e recompensa: lockdown em 100, fantasma paga bônus',()=>{
  assert.deepEqual(addAlert(90,5),{alert:95,lockdown:false});
  assert.deepEqual(addAlert(98,5),{alert:100,lockdown:true});
  assert.equal(addAlert(0,-5).alert,0);
  const contract={target:'currency',rewardTier:2,monsterLevel:60};
  const ghost=heistTargetReward(contract,seeded(5),{alert:20});
  const loud=heistTargetReward(contract,seeded(5),{alert:100});
  const markers=out=>out.filter(l=>l.name==="Rogue's Marker")
    .reduce((a,l)=>a+(l.count||1),0);
  assert.ok(markers(ghost)>markers(loud),'alarme baixo paga mais markers');
  assert.ok(ghost.some(l=>['Exalted Orb','Divine Orb'].includes(l.name)));
  for(const target of HEIST_TARGETS){
    const out=heistTargetReward({target:target.id,rewardTier:3},seeded(9),{});
    assert.ok(out.length>=2,target.id+' paga alvo + markers');
    assert.ok(markers(out)>0,target.id+' paga markers');}
  const cache=heistCacheReward(seeded(3),true);
  assert.ok(cache.some(l=>l.kind==='item'),'baú rico paga item');
});

test('engine: personagem novo e migração ganham templo/heist; labels/níveis',()=>{
  const{ch}=fresh();
  assert.equal(ch.temple.rooms.length,6);
  assert.equal(ch.heist.contracts.length,1);
  const old={...ch};delete old.temple;delete old.heist;
  E.migrateChar(old);
  assert.equal(old.temple.rooms.length,6,'save antigo ganha templo');
  assert.equal(old.heist.contracts.length,1,'save antigo ganha contrato inicial');
  assert.equal(E.monsterLevelFor({kind:'temple',monsterLevel:66}),66);
  assert.equal(E.monsterLevelFor({kind:'heistrun',monsterLevel:70}),70);
  assert.ok(E.runLabel({kind:'temple',monsterLevel:66}).includes('Atzoatl'));
  assert.ok(E.runLabel({kind:'heistrun',monsterLevel:70,contractName:'Contrato X'})
    .includes('Contrato X'));
  assert.ok(E.ilvlCapFor({kind:'temple',monsterLevel:83})>E.ilvlCapFor({kind:'temple',monsterLevel:40}));
});

test('engine: comprar contrato com markers e mudar sala pela API',()=>{
  const{ch,save}=fresh();
  ch.actUnlocked=6;
  const broke=E.buyContract(save.shared,ch,seeded(1));
  assert.equal(broke.ok,false,'sem markers não compra');
  save.shared.currency["Rogue's Marker"]=5000;
  const before=ch.heist.contracts.length;
  const bought=E.buyContract(save.shared,ch,seeded(2));
  assert.ok(bought.ok,bought.msg);
  assert.equal(ch.heist.contracts.length,before+1);
  assert.ok(save.shared.currency["Rogue's Marker"]<5000,'markers gastos');
  assert.equal(E.changeTempleRoom(ch,0,'upgrade').ok,false,'sem carga');
  ch.temple.charges=1;
  const changed=E.changeTempleRoom(ch,0,'upgrade');
  assert.ok(changed.ok,changed.msg);
  assert.equal(ch.temple.rooms[0].tier,2);
});

test('integração run/Menu/Run/App: modos, consumo, HUD e overlay',()=>{
  const run=src('engine/run.js'),menu=src('screens/Menu.jsx'),
    runUi=src('screens/Run.jsx'),app=src('App.jsx');
  for(const token of['startTempleRun','updateTempleRun','completeTempleRoom',
    'completeTemple','templeBank','startHeistRun','updateHeistRun',
    'startHeistLockdown','completeHeist','heistBank','drawTempleRun',
    'drawHeistRun','gainIncursionCharge','modeComplete'])
    assert.ok(run.includes(token),'run.js: '+token);
  assert.ok(run.includes("runSel={kind:'temple'"),'templo selecionável');
  assert.ok(run.includes("runSel={kind:'heistrun'"),'heist selecionável');
  assert.ok(run.includes('resetTempleState(ch.temple)'),'templo consumido ao entrar');
  assert.ok(run.includes('ch.heist.contracts=ch.heist.contracts.filter'),
    'contrato consumido ao entrar');
  assert.ok(menu.includes('TEMPLO DE ATZOATL'),'seção do templo no Menu');
  assert.ok(menu.includes('ROGUE HARBOUR'),'seção do heist no Menu');
  assert.ok(menu.includes('changeTempleRoom'),'mudar sala pela tela de fases');
  assert.ok(menu.includes('buyContract'),'comprar contrato pela tela de fases');
  assert.ok(runUi.includes('events?.temple'),'HUD do templo');
  assert.ok(runUi.includes('events?.heistrun'),'HUD do heist/alarme');
  assert.ok(runUi.includes("type==='modeComplete'"),'overlay de conclusão');
  assert.ok(app.includes('Templo de Atzoatl'),'loading do templo');
  assert.ok(app.includes('Rogue Harbour'),'loading do heist');
  assert.equal(eventEligible('incursion',{kind:'temple'}),false,
    'sem evento solto dentro do templo');
  assert.equal(eventEligible('heist',{kind:'heistrun'}),false,
    'sem evento solto dentro do heist');
  assert.ok(loadingTip({kind:'temple'}).includes('Atzoatl'));
  assert.ok(loadingTip({kind:'heistrun'}).includes('lockdown'));
  assert.ok(enemiesFor({kind:'temple'}).length>0);
  assert.ok(enemiesFor({kind:'heistrun'}).length>0);
  assert.ok(bossKitFor({kind:'temple'}));
  for(const f of['ground-act7.webp','ground-act9.webp'])
    assert.ok(existsSync(new URL('../public/'+f,import.meta.url)),f+' existe');
});

/* ---------- integração: simulação real da run ---------- */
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
function strongChar(act){
  const ch=E.newCharacter('Teste10','Witch');
  ch.actUnlocked=act;ch.level=40;
  const shared={currency:{},stashItems:[],maps:[],cards:0,divCards:{},
    uniques:[],gemsSeen:{},flaskStash:[],gemStash:[],jewelStash:[]};
  E.setSave({v:2,characters:[ch],currentId:ch.id,shared});
  for(const slot of['offhand','helmet','armor','gloves','boots','amulet','ring1','ring2','belt']){
    const it=E.rollItem(44,slot.replace(/\d$/,''),'rare');
    if(it)ch.gear[slot]=it;}
  for(const slot in ch.gear)if(ch.gear[slot])ch.gear[slot].identified=true;
  ch.gear.armor.affixes={life:3200,dmg:650,speed:55};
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

test('6A simulação: templo consome, salas em sequência até o Omnitector',()=>{
  const restore=seedRandom(101010);toasts=[];events=[];
  try{
    const{ch}=strongChar(8);
    ch.temple.charges=2;ch.temple.changes=4;
    E.gainIncursionCharge(ch.temple,45);
    R.newRun({kind:'temple'});
    assert.equal(ch.temple.changes,0,'templo consumido ao entrar');
    assert.equal(ch.temple.charges,3,'cargas bancadas preservadas');
    let snap=R.snapshot();
    assert.ok(snap.events.temple,'HUD do templo presente');
    assert.equal(snap.events.temple.rooms,6);
    R.draw(); // salas/pilares/portal desenhando sem erro de canvas
    let t=0,maxRooms=0;
    while(t<900){
      if(handleLevelup())continue;
      if(R.getMode()!=='playing')break;
      snap=R.snapshot();
      const tp=snap.events.temple;
      if(!tp)break;
      maxRooms=Math.max(maxRooms,tp.roomsCleared);
      if(tp.phase==='loot')break;
      const mk=snap.events.markers.find(m=>
        m.kind==='temple-next'||m.kind==='temple-arch');
      if(mk&&mk.kind==='temple-arch'&&mk.dist<300)
        walkToward(-mk.dy,mk.dx); /* kitar em órbita, como jogador real */
      else if(mk)walkToward(mk.dx,mk.dy);else stopKeys();
      if(snap.P.hp<snap.P.maxhp*0.45)R.useFlask(0);
      R.update(1/30);t+=1/30;}
    stopKeys();
    assert.ok(maxRooms>=1,'pelo menos a 1ª sala limpa (quota+arquiteto), foram '+maxRooms);
    assert.ok(toasts.some(m=>m.includes('TEMPLO DE ATZOATL')),'toast de entrada');
    assert.ok(toasts.some(m=>m.includes('limpa')),'toast de sala limpa');
    if(snap.events.temple&&snap.events.temple.phase==='loot'){
      assert.equal(ch.temple.templesCompleted,1,'templo completo registrado');
      let guard=0;
      while(R.getMode()==='playing'&&guard++<700){
        if(handleLevelup())continue;R.update(1/30);}
      assert.ok(events.some(e=>e.type==='modeComplete'&&e.kind==='temple'),
        'overlay de conclusão do templo');
      R.templeBank();
      const end=events.filter(e=>e.type==='end').at(-1);
      assert.ok(end&&end.reason==='boss','bancou 100% como chefe');
      assert.ok(end.unlockMsg.includes('Atzoatl'),'mensagem de fim do templo');}
  }finally{restore();stopKeys();}
});

test('9A simulação: contrato consome, portas/alvo/alarme e fuga completa',()=>{
  const restore=seedRandom(202020);toasts=[];events=[];
  try{
    const{ch}=strongChar(8);
    const contract={id:'sim-contract',name:'Contrato do Cofre',
      target:'currency',specialty:'lockpicking',reqLevel:1,
      monsterLevel:38,alertMul:0.85,rewardTier:1};
    ch.heist.contracts=[contract];ch.heist.starterClaimed=true;
    R.newRun({kind:'heistrun',contractId:'sim-contract',rogueId:'karst'});
    assert.equal(ch.heist.contracts.length,0,'contrato consumido ao entrar');
    let snap=R.snapshot();
    assert.ok(snap.events.heistrun,'HUD do heist presente');
    assert.equal(snap.events.heistrun.rogueName,'Karst');
    R.draw(); // corredor/portas/alvo/ladino desenhando sem erro
    let t=0,sawAlert=false,sawGrab=false;
    while(t<420){
      if(handleLevelup())continue;
      if(R.getMode()!=='playing')break;
      snap=R.snapshot();
      const hr=snap.events.heistrun;
      if(!hr)break;
      if(hr.alert>0)sawAlert=true;
      if(hr.grabbed)sawGrab=true;
      if(hr.phase==='loot')break;
      const mk=snap.events.markers.find(m=>
        m.kind==='heist-target'||m.kind==='heist-portal'||m.kind==='heist-door');
      if(mk)walkToward(mk.dx,mk.dy);
      else if(hr.phase==='escape')walkToward(-1000,0);
      else stopKeys();
      if(snap.P.hp<snap.P.maxhp*0.45)R.useFlask(0);
      R.update(1/30);t+=1/30;}
    stopKeys();
    assert.ok(sawAlert,'alarme subiu durante o contrato');
    assert.ok(sawGrab,'alvo foi pego');
    snap=R.snapshot();
    assert.ok(snap.events.heistrun&&snap.events.heistrun.phase==='loot',
      'fuga completa chegou no loot (fase '+(snap.events.heistrun&&snap.events.heistrun.phase)+')');
    assert.equal(ch.heist.completed,1,'contrato completo registrado');
    assert.ok(E.rogueState(ch.heist,'karst').xp>0
      ||E.rogueState(ch.heist,'karst').level>1,'ladino ganhou XP');
    let guard=0;
    while(R.getMode()==='playing'&&guard++<700){
      if(handleLevelup())continue;R.update(1/30);}
    assert.ok(events.some(e=>e.type==='modeComplete'&&e.kind==='heistrun'),
      'overlay de conclusão do heist');
    R.heistBank();
    const end=events.filter(e=>e.type==='end').at(-1);
    assert.ok(end&&end.reason==='boss','bancou 100% como chefe');
    assert.ok(end.unlockMsg.includes('Heist completo'),'mensagem de fim do heist');
  }finally{restore();stopKeys();}
});
