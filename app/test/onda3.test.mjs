// Onda 3: Blight 3A (defesa na run) + 3B (Mapa Blighted)
// Lógica pura em events.js + simulação real da run (canvas/Image stubados).
import {test} from 'node:test';import assert from 'node:assert';
import {readFileSync} from 'node:fs';
import * as E from '../src/engine/engine.js';
import {eventEligible,EVENT_KINDS,EVENT_SCHEDULE,EVENT_META,
  BLIGHT_TOWERS,BLIGHT_TOWER_MAX_LEVEL,blightTowerStats,blightBuildCost,
  blightUpgradeCost,blightResourceFor,blightVeinCount,blightPlan,
  blightMonsterKind,blightOilRange,rollBlightOil,BLIGHT_OILS,blightReward,
  CASSIA_LINES} from '../src/engine/events.js';
import {evaluateLoot} from '../src/engine/lootfilter.js';
import {mapSearchFields} from '../src/engine/search.js';

const lcg=seed=>()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};

/* ---------- elegibilidade / agenda ---------- */
test('3A elegibilidade: atos 4+ e mapas, fora do labirinto',()=>{
  assert.equal(eventEligible('blight',{kind:'act',act:3}),false);
  assert.equal(eventEligible('blight',{kind:'act',act:4}),true);
  assert.equal(eventEligible('blight',{kind:'act',act:10}),true);
  assert.equal(eventEligible('blight',{kind:'map',tier:1}),true);
  assert.equal(eventEligible('blight',{kind:'lab',lab:0}),false);
  assert.ok(EVENT_KINDS.includes('blight'));
  assert.ok(EVENT_SCHEDULE.blight.first>=60,'defesa longa não cai no colo cedo demais');
  assert.equal(EVENT_META.blight.icon,'🍄');
});

/* ---------- torres ---------- */
test('3A catálogo: flame/ice/lightning/minion + buff/debuff, custos e níveis',()=>{
  assert.deepEqual(BLIGHT_TOWERS.map(t=>t.id),
    ['flame','ice','lightning','minion','buff','debuff']);
  for(const t of BLIGHT_TOWERS){
    assert.ok(t.cost>0&&t.name&&t.desc&&t.icon,t.id);
    assert.equal(blightBuildCost(t.id),t.cost);
    const s1=blightTowerStats(t.id,1),s3=blightTowerStats(t.id,3);
    if(t.dmg)assert.ok(s3.dmg>s1.dmg,t.id+' dano sobe com nível');
    if(t.range)assert.ok(s3.range>s1.range,t.id+' alcance sobe');
    assert.ok(blightUpgradeCost(t.id,1)>0);
    assert.ok(blightUpgradeCost(t.id,2)>blightUpgradeCost(t.id,1));
    assert.equal(blightUpgradeCost(t.id,BLIGHT_TOWER_MAX_LEVEL),Infinity);
  }
  assert.ok(blightTowerStats('minion',3).minions>blightTowerStats('minion',1).minions);
  assert.ok(blightTowerStats('lightning',3).chain>blightTowerStats('lightning',1).chain);
  assert.equal(blightTowerStats('inexistente',1),null);
});

/* ---------- plano de ondas / veias ---------- */
test('3A plano: 2–4 veias, 3 ondas crescentes, elite fecha; 3B: 6 ondas ×3',()=>{
  const rng=lcg(42);
  assert.equal(blightVeinCount({kind:'act',act:4},false,rng),2);
  assert.equal(blightVeinCount({kind:'act',act:7},false,rng),3);
  assert.ok([3,4].includes(blightVeinCount({kind:'act',act:10},false,rng)));
  assert.equal(blightVeinCount({kind:'map',tier:8},false,rng),4);
  assert.equal(blightVeinCount({kind:'map',tier:8},true,rng),5);
  const plan=blightPlan({kind:'act',act:4},lcg(7),false);
  assert.equal(plan.veins.length,2);
  assert.equal(plan.waves.length,3);
  assert.ok(plan.waves[2].count>plan.waves[0].count,'fila cresce');
  assert.equal(plan.waves[2].elite,true);
  assert.equal(plan.rewardMul,1);
  assert.ok(plan.startResource>=120,'dá pra erguer 2 torres de cara');
  // ângulos espalhados, sem veia em cima da outra
  for(let i=0;i<plan.veins.length;i++)for(let j=i+1;j<plan.veins.length;j++){
    let d=Math.abs(plan.veins[i]-plan.veins[j])%(Math.PI*2);
    if(d>Math.PI)d=Math.PI*2-d;
    assert.ok(d>0.9,'veias separadas: '+d);
  }
  const blighted=blightPlan({kind:'map',tier:5},lcg(7),true);
  assert.equal(blighted.waves.length,6);
  assert.equal(blighted.rewardMul,3);
  assert.ok(blighted.totalMonsters>plan.totalMonsters*2);
  assert.ok(blighted.startResource>plan.startResource);
  // último monstro da última onda é o elite; recurso por tipo
  assert.equal(blightMonsterKind(plan.waves[2],plan.waves[2].count-1,lcg(1)),'elite');
  assert.ok(blightResourceFor({elite:true})>blightResourceFor({kind:'tank'}));
  assert.ok(blightResourceFor({kind:'tank'})>blightResourceFor({kind:'chaser'}));
});

/* ---------- óleos / recompensa ---------- */
test('3A recompensa: óleos da faixa da fase + baú; bomba intacta paga mais; 3B ×3',()=>{
  assert.deepEqual(blightOilRange({kind:'act',act:4}),[0,3]);
  assert.deepEqual(blightOilRange({kind:'map',tier:12}),[8,12]);
  const rng=lcg(99);
  for(let i=0;i<200;i++){
    const oil=rollBlightOil({kind:'act',act:4},rng);
    assert.ok(BLIGHT_OILS.slice(0,4).includes(oil),oil+' dentro da faixa do ato 4');
  }
  const hurt=blightReward({kind:'act',act:6},lcg(5),{pumpPct:0.2});
  const intact=blightReward({kind:'act',act:6},lcg(5),{pumpPct:1});
  const oils=a=>a.filter(l=>/Oil$/.test(l.name||'')).length;
  assert.ok(oils(intact)>oils(hurt),'bomba intacta = óleo extra');
  assert.ok(hurt.some(l=>l.kind==='item'),'baú da praga tem item');
  assert.ok(hurt.some(l=>l.kind==='quality'));
  const blighted=blightReward({kind:'map',tier:5},lcg(5),{blighted:true,pumpPct:0.8});
  assert.ok(oils(blighted)>=oils(intact)*2,'3B multiplica óleos');
  assert.ok(blighted.some(l=>l.kind==='blightedmap'),'3B garante mapa Blighted novo');
  assert.ok(CASSIA_LINES.start.includes('Cassia'));
});

/* ---------- item de mapa Blighted ---------- */
test('3B item: rollBlightedMap, filtro destaca, busca acha por praga/cassia',()=>{
  const m=E.rollBlightedMap(7);
  assert.equal(m.blighted,true);
  assert.equal(m.tier,7);
  assert.match(m.name,/Blighted/);
  const ev=evaluateLoot({kind:'map',map:m},'uber',{ilvl:50});
  assert.equal(ev.show,true);assert.equal(ev.highlight,true);
  assert.match(ev.reason,/blighted/);
  const fields=mapSearchFields(m,[]).join(' ');
  assert.match(fields,/praga/);assert.match(fields,/cassia/);
  // mapa comum continua comum (save antigo sem o campo não quebra)
  const normal=E.rollMapItem(7);
  assert.ok(!normal.blighted);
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
function seedRandom(seed){const r=lcg(seed);const orig=Math.random;Math.random=r;
  return()=>{Math.random=orig;};}
function freshChar(){
  const ch=E.newCharacter('Teste','Witch');
  const shared={currency:{},stashItems:[],maps:[],cards:0,uniques:[],gemsSeen:{},
    flaskStash:[],gemStash:[],jewelStash:[]};
  E.setSave({v:2,characters:[ch],currentId:ch.id,shared});
  return{ch,shared};
}
function handleLevelup(){
  if(R.getMode()!=='levelup')return false;
  const ev=events.filter(e=>e.type==='levelup').at(-1);
  const pick=ev.picks.find(p=>!p.gemKind)||ev.picks[0];
  R.chooseLevel(pick,pick.gemKind?'inventory':undefined);
  return true;
}
/* Constrói/melhorar em todo ponto no alcance que o recurso pagar. */
function autoBuild(order){
  let built=R.snapshot().events.blight.towers,acted=true,guard=0;
  while(acted&&guard++<14){acted=false;
    const spots=R.snapshot().events.blight.spots;
    for(let i=0;i<spots;i++){R.blightSelectSpot(i);
      const s=R.snapshot().events.blight;
      if(!s.sel.tower&&s.sel.inRange){
        const opt=s.options.find(o=>o.id===order[built%order.length]&&o.afford)
          ||s.options.find(o=>o.afford);
        if(opt){const before=s.resource;R.blightBuild(opt.id);
          if(R.snapshot().events.blight.resource<before){built++;acted=true;break;}}}}
    if(!acted)for(let i=0;i<spots;i++){R.blightSelectSpot(i);
      const s=R.snapshot().events.blight;
      if(s.sel.tower&&s.sel.inRange&&s.sel.tower.upgradeCost!=null
        &&s.resource>=s.sel.tower.upgradeCost){R.blightUpgrade();acted=true;break;}}}
}

test('3B simulação: mapa Blighted defende 6 ondas, vitória banca 100% como chefe',()=>{
  const restore=seedRandom(1234567);toasts=[];events=[];
  try{
    const{ch}=freshChar();
    ch.mapsUnlocked=true;ch.mapTierUnlocked=16;ch.actUnlocked=11;ch.level=40;
    const m=E.rollBlightedMap(1);
    ch.inventory.push({kind:'map',map:m});
    R.newRun({kind:'map',tier:1,mapId:m.id});
    let snap=R.snapshot();
    assert.equal(snap.blightedMap,true);
    assert.equal(snap.events.blight.phase,'build');
    assert.equal(snap.events.blight.waves,6);
    assert.ok(snap.events.blight.veins>=3);
    assert.equal(ch.inventory.some(e=>e.kind==='map'),false,'item consumido ao entrar');
    R.draw(); // desenho da defesa (veias/bomba/torres) sem erro de canvas
    let t=0,won=false;
    // bot realista (aperto 23/12): kiteia ao redor da bomba e usa flask,
    // como jogador de verdade — parado no centro morre pra fila
    const kite=['d','s','a','w'];let kiteT=0,kiteI=0;
    while(t<420){
      if(handleLevelup())continue;
      snap=R.snapshot();const bl=snap.events.blight;
      if(!bl)break;
      if(bl.phase==='loot'){won=true;
        assert.ok(bl.pumpPct>0,'bomba sobreviveu');
        assert.ok(bl.kills>80,'fila morta rendeu recurso/kills: '+bl.kills);
        R.blightStartWave();break;}
      if(bl.phase==='build'||bl.phase==='between'){
        autoBuild(['flame','ice','lightning','minion','debuff','buff']);
        R.blightStartWave();
      }
      kiteT+=1/30;if(kiteT>0.55){kiteT=0;kiteI=(kiteI+1)%4;}
      for(const k of kite)R.keys[k]=false;
      R.keys[kite[kiteI]]=true;R.keys[kite[(kiteI+1)%4]]=true;
      if(snap.P&&snap.P.hp<snap.P.maxhp*0.45)R.useFlask(0);
      R.update(1/30);t+=1/30;
      if(Math.floor(t)%17===0)R.draw(); // torres/minions/fila desenhando no meio da onda
      if(R.getMode()!=='playing'&&R.getMode()!=='levelup')break;
    }
    assert.ok(won,'defesa vencida (t='+t.toFixed(0)+'s)');
    assert.equal(R.getMode(),'carry');
    const end=events.filter(e=>e.type==='end').at(-1);
    assert.equal(end.reason,'boss','vitória 3B banca como chefe');
    assert.ok(toasts.some(m=>/DEFESA VENCIDA/.test(m)));
  }finally{for(const k of['w','a','s','d'])R.keys[k]=false;restore();}
});

test('3B simulação: sem torres a bomba cai e encerra bancando 75% (portal)',()=>{
  const restore=seedRandom(1234567);toasts=[];events=[];
  try{
    const{ch}=freshChar();
    ch.mapsUnlocked=true;ch.mapTierUnlocked=16;ch.actUnlocked=11;ch.level=40;
    const m=E.rollBlightedMap(1);
    ch.inventory.push({kind:'map',map:m});
    R.newRun({kind:'map',tier:1,mapId:m.id});
    R.blightStartWave();
    R.keys['d']=true; // foge: ninguém bloqueia a fila
    let t=0;
    while(t<240&&R.getMode()!=='carry'){
      if(handleLevelup())continue;
      R.update(1/30);t+=1/30;
    }
    R.keys['d']=false;
    assert.equal(R.getMode(),'carry','bomba caída encerra a run 3B');
    const end=events.filter(e=>e.type==='end').at(-1);
    assert.equal(end.reason,'portal','falha 3B banca 75%');
    assert.ok(toasts.some(m=>/BOMBA DE CASSIA CAIU/.test(m)));
  }finally{restore();}
});

test('3A simulação: evento nasce no ato 4, encostar ativa, 3 ondas, óleos no chão',()=>{
  const restore=seedRandom(987654);toasts=[];events=[];
  try{
    const{ch}=freshChar();
    ch.actUnlocked=5;ch.level=30;
    for(const slot of['offhand','helmet','armor','gloves','boots','amulet','ring1','ring2','belt']){
      const it=E.rollItem(34,slot.replace(/\d$/,''),'rare');
      if(it)ch.gear[slot]=it;
    }
    for(const slot in ch.gear)if(ch.gear[slot])ch.gear[slot].identified=true;
    ch.gear.armor.affixes={life:650,dmg:150,speed:25}; // gear+árvore de ato 4
    R.newRun({kind:'act',act:4});
    let t=0,activated=false,finished=false;
    while(t<420){
      if(handleLevelup())continue;
      if(R.getMode()!=='playing')break;
      const snap=R.snapshot();const bl=snap.events.blight;
      if(!bl){
        if(activated){finished=true;break;}
        const mk=snap.events.markers.find(m=>m.kind==='blight');
        if(mk){{const sx=mk.dx-mk.dy,sy=(mk.dx+mk.dy)/2; // iso: tela
          R.keys['a']=sx<-24;R.keys['d']=sx>24;R.keys['w']=sy<-24;R.keys['s']=sy>24;}}
        else{const a=t*0.9; // kite enquanto o evento não nasce
          R.keys['d']=Math.cos(a)>0.3;R.keys['a']=Math.cos(a)<-0.3;
          R.keys['s']=Math.sin(a)>0.3;R.keys['w']=Math.sin(a)<-0.3;}
      }else{
        if(!activated){activated=true;
          assert.equal(bl.veins,2,'ato 4 = 2 veias');
          assert.equal(bl.waves,3);}
        const mk=snap.events.markers.find(m=>m.kind==='blight');
        if(mk){const d=Math.hypot(mk.dx,mk.dy)||1; // orbita a bomba bloqueando
          const vx=-mk.dy/d+(d>190?mk.dx/d*0.8:d<90?-mk.dx/d*0.8:0);
          const vy=mk.dx/d+(d>190?mk.dy/d*0.8:d<90?-mk.dy/d*0.8:0);
          {const sx=vx-vy,sy=(vx+vy)/2;
          R.keys['d']=sx>0.3;R.keys['a']=sx<-0.3;
          R.keys['s']=sy>0.3;R.keys['w']=sy<-0.3;}}
        if(bl.phase==='build'||bl.phase==='between'){
          autoBuild(['flame','ice','minion','debuff','lightning','buff']);
          R.blightStartWave();
        }
      }
      R.update(1/30);t+=1/30;
    }
    for(const k of['a','d','w','s'])R.keys[k]=false;
    assert.ok(activated,'evento ativou ao encostar');
    assert.ok(finished,'defesa terminou e a run continua');
    assert.equal(R.getMode(),'playing','3A não encerra a run');
    assert.ok(toasts.some(m=>/DEFESA VENCIDA/.test(m)&&/óleo/.test(m)),
      'vitória com óleos: '+toasts.filter(m=>m.includes('🍄')).at(-1));
  }finally{restore();}
});

test('run.js/Run.jsx executam Blight (não só declaram)',()=>{
  const run=readFileSync(new URL('../src/engine/run.js',import.meta.url),'utf8');
  for(const trecho of['startBlight','updateBlight','drawBlight','damagePump',
    'blightBuild','blightUpgrade','blightCycleSpot','blightClick','blightStartWave',
    'e.blightMon','CASSIA_LINES','rollBlightedMap','finishBlightedWin'])
    assert.ok(run.includes(trecho),trecho+' presente na run');
  const jsx=readFileSync(new URL('../src/screens/Run.jsx',import.meta.url),'utf8');
  for(const trecho of['blightBuild','blightUpgrade','blightCycleSpot','blightClick','blightStartWave'])
    assert.ok(jsx.includes(trecho),trecho+' ligado no HUD/teclas');
});
