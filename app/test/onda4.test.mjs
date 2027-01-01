// Onda 4: Breach 4A · Abyss 12A · Harbinger 13A · Beyond 24A (mapas) ·
// Rogue Exile 22A · Divination 28A + F2 aura na hora · F12 mercador
// vende gema/refresh · V9 loading · V11 level-up/feixe+som · V16 morte.
import {test} from 'node:test';import assert from 'node:assert';
import {readFileSync} from 'node:fs';
import * as E from '../src/engine/engine.js';
import {eventEligible,EVENT_KINDS,EVENT_SCHEDULE,EVENT_META,
  BREACH_DURATION,BREACH_TYPES,rollBreach,breachRadius,breachReward,
  abyssPlan,abyssReward,ABYSS_EYES,HARBINGER_PACKS,harbingerReward,
  BEYOND_THRESHOLD,beyondGain,beyondPackPlan,beyondReward,
  ROGUE_EXILES,rollRogue,rogueReward,DIVINATION_CARDS,divinationByName,
  rollDivinationCard,divinationDropChance,loadingTip} from '../src/engine/events.js';
import {evaluateLoot,currencyValue} from '../src/engine/lootfilter.js';

const lcg=seed=>()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};

/* ---------- elegibilidade / agenda ---------- */
test('Onda 4 elegibilidade: atos certos, mapas liberam, lab não',()=>{
  assert.equal(eventEligible('rogue',{kind:'act',act:2}),false);
  assert.equal(eventEligible('rogue',{kind:'act',act:3}),true);
  assert.equal(eventEligible('breach',{kind:'act',act:4}),false);
  assert.equal(eventEligible('breach',{kind:'act',act:5}),true);
  assert.equal(eventEligible('abyss',{kind:'act',act:5}),false);
  assert.equal(eventEligible('abyss',{kind:'act',act:6}),true);
  assert.equal(eventEligible('harbinger',{kind:'act',act:6}),true);
  for(const k of['rogue','breach','abyss','harbinger']){
    assert.equal(eventEligible(k,{kind:'map',tier:1}),true,k+' em mapa');
    assert.equal(eventEligible(k,{kind:'lab',lab:0}),false,k+' fora do lab');
    assert.ok(EVENT_KINDS.includes(k));assert.ok(EVENT_META[k].icon);
    assert.ok(EVENT_SCHEDULE[k].first>=60,k+' não cai no colo cedo');
  }
});

/* ---------- 4A Breach ---------- */
test('4A Breach: círculo expande/fecha, Chayula só endgame, splinters por kill dentro',()=>{
  assert.equal(BREACH_DURATION,20);
  assert.ok(breachRadius(0)<breachRadius(7),'expande');
  assert.ok(breachRadius(19.5)<breachRadius(7),'fecha no fim');
  const rng=lcg(3);
  for(let i=0;i<300;i++)
    assert.notEqual(rollBreach({kind:'act',act:5},rng).id,'chayula');
  let chayula=0;const rng2=lcg(9);
  for(let i=0;i<600;i++)if(rollBreach({kind:'map',tier:10},rng2).id==='chayula')chayula++;
  assert.ok(chayula>0,'Chayula aparece em mapa alto');
  const xoph=BREACH_TYPES[0];
  const few=breachReward(xoph,2,lcg(1)),many=breachReward(xoph,30,lcg(1));
  const spl=a=>a.filter(l=>l.name==='Splinter of Xoph').length;
  assert.ok(spl(many)>spl(few),'matar dentro rende mais fragmentos');
  assert.ok(many.some(l=>l.kind==='item'));
});

/* ---------- 12A Abyss / 13A Harbinger ---------- */
test('12A Abyss: 2–3 buracos, Depths paga joia extra; 13A shards',()=>{
  const rng=lcg(11);
  for(let i=0;i<100;i++){const p=abyssPlan({kind:'act',act:6},rng);
    assert.ok(p.holes===2||p.holes===3);assert.ok(p.packSize>=6);}
  const chest=abyssReward(false,lcg(2)),depths=abyssReward(true,lcg(2));
  assert.ok(chest.some(l=>l.kind==='abyssjewel'&&ABYSS_EYES.includes(l.eye)));
  assert.ok(depths.filter(l=>l.kind==='abyssjewel').length===2,'lich paga 2 joias');
  assert.equal(HARBINGER_PACKS,3);
  const hr=harbingerReward(lcg(4));
  assert.ok(hr.filter(l=>/Shard$/.test(l.name||'')).length>=3,'shards caem');
  assert.ok(hr.some(l=>l.kind==='item'&&l.rarity==='rare'));
});

/* ---------- 24A Beyond ---------- */
test('24A Beyond: medidor por kill agrupada, demônio não alimenta, tainted',()=>{
  assert.equal(beyondGain({kind:'chaser'}),2);
  assert.ok(beyondGain({elite:true})>beyondGain({kind:'tank'}));
  assert.equal(beyondGain({beyondMon:true,elite:true}),0);
  assert.equal(beyondGain({boss:true}),0);
  assert.ok(BEYOND_THRESHOLD>=80);
  const plan=beyondPackPlan({kind:'map',tier:16},lcg(5));
  assert.ok(plan.count>=9);
  const rw=beyondReward(true,lcg(6));
  assert.ok(rw.filter(l=>/^Tainted /.test(l.name||'')).length===2);
  assert.ok(currencyValue('Tainted Chaos Orb')>=2,'filtro destaca tainted');
  assert.ok(currencyValue("Harbinger's Shard")>=2,'filtro destaca shard');
});

/* ---------- 22A Rogue / 28A Divination (puro) ---------- */
test('22A Rogue nomeado com skill; 28A carta temática por elemento',()=>{
  assert.ok(ROGUE_EXILES.length>=6);
  for(const r of ROGUE_EXILES)assert.ok(r.name&&r.cls&&r.skill&&r.element);
  assert.ok(rogueReward(lcg(7)).filter(l=>l.kind==='item').length>=2,'dropa 2–3 itens');
  assert.ok(DIVINATION_CARDS.length>=12);
  for(const c of DIVINATION_CARDS){
    assert.ok(c.stack>=3&&c.reward&&c.desc,c.name);
    assert.equal(divinationByName(c.name),c);
  }
  const rng=lcg(13);
  for(let i=0;i<200;i++){
    const c=rollDivinationCard({kind:'act',act:6},'cold',rng);
    assert.ok(['cold','any'].includes(c.theme),'carta de gelo vem de monstro de gelo: '+c.name);
  }
  assert.equal(divinationDropChance({boss:true}),1,'chefe sempre larga carta');
  assert.ok(divinationDropChance({elite:true})>divinationDropChance({kind:'chaser'}));
  const ev=evaluateLoot({kind:'card',name:'The Doctor'},'uber',{ilvl:60});
  assert.equal(ev.show,true);assert.equal(ev.highlight,true,'filtro nunca esconde carta');
});

/* ---------- 28A troca no mercador + legado (engine) ---------- */
function freshSave(){
  const ch=E.newCharacter('Teste','Witch');
  const shared={currency:{},stashItems:[],maps:[],cards:0,divCards:{},
    uniques:[],gemsSeen:{},flaskStash:[],gemStash:[],jewelStash:[]};
  E.setSave({v:2,characters:[ch],currentId:ch.id,shared});
  return{ch,shared};
}
test('28A troca: conjunto completo no mercador, incompleto recusa, legado converte',()=>{
  const{ch,shared}=freshSave();
  // Rain of Chaos x8: 5 no baú + 3 no inventário
  shared.divCards['Rain of Chaos']=5;
  E.addToInventory(ch,{kind:'card',name:'Rain of Chaos',count:3});
  let col=E.divinationCollection(shared,ch).find(c=>c.id==='rain-of-chaos');
  assert.equal(col.have,8);assert.equal(col.complete,true);
  const before=E.curCount('Chaos Orb');
  const r=E.exchangeDivination(shared,ch,'rain-of-chaos');
  assert.equal(r.ok,true,r.msg);
  assert.equal(E.curCount('Chaos Orb'),before+3,'prêmio da carta caiu');
  col=E.divinationCollection(shared,ch).find(c=>c.id==='rain-of-chaos');
  assert.equal(col.have,0,'conjunto consumido (baú+inventário)');
  // incompleto recusa sem consumir
  shared.divCards['The Hoarder']=3;
  const r2=E.exchangeDivination(shared,ch,'the-hoarder');
  assert.equal(r2.ok,false);assert.match(r2.msg,/3\/12/);
  assert.equal(E.divinationCollection(shared,ch).find(c=>c.id==='the-hoarder').have,3);
  // depósito preserva identidade; legado converte
  E.addToInventory(ch,{kind:'card',name:'Humility',count:2});
  const entry=ch.inventory.find(e=>e.kind==='card');
  const dep=E.depositEntry(shared,ch,entry);
  assert.equal(dep.ok,true);assert.equal(shared.divCards['Humility'],2);
  shared.cards=4;
  const conv=E.convertLegacyCards(shared,ch,lcg(21));
  assert.equal(conv.ok,true);assert.equal(shared.cards,0);
  const total=Object.values(shared.divCards).reduce((a,n)=>a+n,0);
  assert.equal(total,3+2+4,'nenhuma carta se perdeu na conversão');
  // carta de gema/mapa/quality materializa
  shared.divCards['The Scholar']=3;
  assert.equal(E.exchangeDivination(shared,ch,'the-scholar').ok,true);
  assert.ok(ch.inventory.some(e=>e.kind==='gem'&&e.name==='Arc'));
});

/* ---------- F12 mercador vende gema + refresh ---------- */
test('F12: estoque de gemas do ato, compra sai do estoque, refresh gira',()=>{
  const{ch,shared}=freshSave();
  ch.actUnlocked=1;
  const stock=E.vendorGemStock(ch);
  assert.equal(stock.length,10,'6 ativas + 4 suportes');
  assert.ok(stock.every(g=>g.req<=E.actInfo(1).gemCap),'só gema do ato');
  assert.ok(stock.some(g=>g.gemKind==='support'));
  const g=stock[0],costName=Object.keys(g.cost)[0];
  // sem currency recusa
  assert.equal(E.buyVendorGem(shared,ch,g.name,g.gemKind).ok,false);
  E.giveCurrency(shared,ch,costName,3);
  const buy=E.buyVendorGem(shared,ch,g.name,g.gemKind);
  assert.equal(buy.ok,true,buy.msg);
  assert.ok(ch.inventory.some(e=>e.kind==='gem'&&e.name===g.name));
  assert.equal(E.vendorGemStock(ch).find(x=>x.name===g.name).sold,true);
  assert.equal(E.buyVendorGem(shared,ch,g.name,g.gemKind).ok,false,'não compra 2x');
  // refresh cobra Alteration e limpa vendidos
  assert.equal(E.refreshVendorStock(shared,ch).ok,false,'sem Alteration recusa');
  E.giveCurrency(shared,ch,'Orb of Alteration',1);
  assert.equal(E.refreshVendorStock(shared,ch).ok,true);
  assert.equal(ch.vendorRefresh,1);
  assert.ok(E.vendorGemStock(ch).every(x=>!x.sold));
  // ato maior libera requisito maior
  ch.actUnlocked=6;
  assert.ok(E.vendorGemStock(ch).some(x=>x.req>E.actInfo(1).gemCap),
    'estoque acompanha o ato desbloqueado');
});

/* ---------- V9 loading tip ---------- */
test('V9: dica por ato/mapa/lab',()=>{
  assert.match(loadingTip({kind:'act',act:5}),/Fenda/);
  assert.match(loadingTip({kind:'act',act:6}),/Abismo/);
  assert.match(loadingTip({kind:'map',tier:3}),/Beyond/);
  assert.match(loadingTip({kind:'lab',lab:0}),/Izaro/);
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
function strongChar(act,boost=1){
  const restore=seedRandom(424242); // gear determinístico: sim não pode depender do RNG real
  const{ch,shared}=freshSave();
  ch.actUnlocked=Math.max(act,1);ch.level=40;
  if(act>10){ch.mapsUnlocked=true;ch.mapTierUnlocked=16;ch.actUnlocked=11;}
  for(const slot of['offhand','helmet','armor','gloves','boots','amulet','ring1','ring2','belt']){
    const it=E.rollItem(40,slot.replace(/\d$/,''),'rare');
    if(it){it.identified=true;ch.gear[slot]=it;}
  }
  ch.gear.armor.affixes={life:900*boost,dmg:220*boost,speed:45};
  ch.gear.weapon.affixes={...(ch.gear.weapon.affixes||{}),dmg:160};
  restore();
  return{ch,shared};
}
function handleModes(){
  if(R.getMode()==='levelup'){
    const ev=events.filter(e=>e.type==='levelup').at(-1);
    const pick=ev.picks.find(p=>!p.gemKind)||ev.picks[0];
    R.chooseLevel(pick,pick.gemKind?'inventory':undefined);
    return true;}
  if(R.getMode()==='bosschoice'){R.bossContinue();return true;}
  if(R.getMode()==='ritual'){R.ritualClose();return true;}
  if(R.getMode()==='ultimatum'){R.ultimatumExit();return true;}
  return false;
}
function steerTo(marker,dead,t){
  if(!marker){const a=(t||0)*0.85; // orbita: horda/chefe ficam no alcance da build
    R.keys['d']=Math.cos(a)>0.3;R.keys['a']=Math.cos(a)<-0.3;
    R.keys['s']=Math.sin(a)>0.3;R.keys['w']=Math.sin(a)<-0.3;return;}
  const d=dead||26;
  {const sx=marker.dx-marker.dy,sy=(marker.dx+marker.dy)/2;
  R.keys['a']=sx<-d;R.keys['d']=sx>d;
  R.keys['w']=sy<-d;R.keys['s']=sy>d;}
}
function clearKeys(){for(const k of['a','d','w','s'])R.keys[k]=false;}
/* Roda a run perseguindo o marcador do evento até o toast de fim. */
function simulateEvent({sel,seed,kind,endRe,maxT,dead}){
  // run inteira é RNG: tenta seeds fixas até o evento completar (determinístico)
  let best=null;
  for(const sd of[seed,seed+111,seed+2222,seed+33333]){
    const r=simulateOnce({sel,seed:sd,kind,endRe,maxT,dead});
    if(r.toasts.some(m=>endRe.test(m)))return r;
    best=r;
  }
  return best;
}
function simulateOnce({sel,seed,kind,endRe,maxT,dead}){
  const restore=seedRandom(seed);toasts=[];events=[];
  try{
    R.newRun(sel);
    let t=0,seen=false;
    while(t<maxT){
      if(handleModes())continue;
      if(R.getMode()!=='playing')break;
      const snap=R.snapshot();
      if(snap.events[kind])seen=true;
      if(seen&&toasts.some(m=>endRe.test(m)))break;
      const mk=(kind==='harbinger'&&snap.events.markers.find(m=>m.kind==='harbinger-minion'))
        ||snap.events.markers.find(m=>m.kind===kind);
      steerTo(mk,dead,t);
      R.update(1/30);t+=1/30;
      if(Math.floor(t)%23===0)R.draw();
    }
    clearKeys();
    return{seen,t,toasts:[...toasts],snap:R.snapshot()};
  }finally{restore();}
}

test('22A simulação: exilado renegado caça, apanha e dropa gear (ato 3)',()=>{
  strongChar(3);
  const r=simulateEvent({sel:{kind:'act',act:3},seed:424242,kind:'rogue',
    endRe:/caiu! O exilado renegado dropou/,maxT:420,dead:60});
  assert.ok(r.toasts.some(m=>/EXILADO RENEGADO/.test(m)),'anunciou a caçada');
  assert.ok(r.seen,'snapshot expôs o rogue');
  assert.ok(r.toasts.some(m=>/caiu! O exilado renegado dropou/.test(m)),
    'morreu e dropou: '+r.toasts.filter(m=>m.includes('🗡')).at(-1));
});

test('4A simulação: mão abre círculo de 20s, mortes dentro rendem splinter (ato 5)',()=>{
  strongChar(5,3);
  const r=simulateEvent({sel:{kind:'act',act:5},seed:777001,kind:'breach',
    endRe:/fenda de .* fechou/,maxT:420,dead:20});
  assert.ok(r.toasts.some(m=>/Mão da Fenda/.test(m)));
  assert.ok(r.seen,'snapshot expôs a fenda');
  const end=r.toasts.find(m=>/fenda de .* fechou/.test(m));
  assert.ok(end,'fenda fechou com recompensa: '+r.toasts.filter(m=>m.includes('🖐')).at(-1));
  assert.match(end,/mortes dentro do círculo/);
});

test('12A simulação: seguir a fenda abre buracos e paga no fim (ato 6)',()=>{
  strongChar(6,3);
  const r=simulateEvent({sel:{kind:'act',act:6},seed:313131,kind:'abyss',
    endRe:/abriu o baú do abismo|lich dos Abyssal Depths caiu/,maxT:900,dead:30});
  assert.ok(r.toasts.some(m=>/fenda do Abismo/.test(m)));
  assert.ok(r.toasts.some(m=>/buraco do Abismo abriu/.test(m)),'buraco abriu seguindo de perto');
  assert.ok(r.toasts.some(m=>/abriu o baú do abismo|lich dos Abyssal Depths caiu/.test(m)),
    'fim pagou: '+r.toasts.filter(m=>m.includes('🕳')).at(-1));
});

test('13A simulação: invulnerável até os packs caírem, depois shards (ato 6)',()=>{
  strongChar(6,6);
  const r=simulateEvent({sel:{kind:'act',act:6},seed:909090,kind:'harbinger',
    endRe:/Harbinger destruído/,maxT:900,dead:70});
  assert.ok(r.toasts.some(m=>/HARbinger|HARBINGER/.test(m)));
  assert.ok(r.toasts.some(m=>/VULNERÁVEL/.test(m)),'packs caíram e ele abriu');
  assert.ok(r.toasts.some(m=>/Harbinger destruído/.test(m)),
    'morreu e dropou shards: '+r.toasts.filter(m=>m.includes('🛸')).at(-1));
});

test('24A simulação: medidor Beyond enche em mapa e portal abre',()=>{
  const{ch}=strongChar(11);
  const m=E.rollMapItem(1);ch.inventory.push({kind:'map',map:m});
  const restore=seedRandom(606060);toasts=[];events=[];
  try{
    R.newRun({kind:'map',tier:1,mapId:m.id});
    assert.ok(R.snapshot().events.beyond,'medidor visível no mapa');
    let t=0,opened=false;
    while(t<360){
      if(handleModes())continue;
      if(R.getMode()!=='playing')break;
      if(toasts.some(x=>/BEYOND!/.test(x))){opened=true;break;}
      const a=t*0.85; // orbita matando junto
      R.keys['d']=Math.cos(a)>0.25;R.keys['a']=Math.cos(a)<-0.25;
      R.keys['s']=Math.sin(a)>0.25;R.keys['w']=Math.sin(a)<-0.25;
      R.update(1/30);t+=1/30;
    }
    clearKeys();
    assert.ok(opened,'portal Beyond abriu (t='+t.toFixed(0)+'s)');
    R.draw();
  }finally{restore();}
});

test('F2 simulação: aura soquetada no meio da run reserva na hora',()=>{
  const{ch}=strongChar(1);
  const armor=E.rollItem(10,'armor','rare');armor.identified=true;
  armor.sockets=['blue','white'];armor.gems=[null,null];
  armor.linkGroups=[[0,1]];ch.gear.armor=armor;
  E.syncLoadout(ch);
  const restore=seedRandom(111);toasts=[];events=[];
  try{
    R.newRun({kind:'act',act:1});
    const before=R.snapshot();
    assert.equal(before.P.reserve,0,'sem aura, sem reserva');
    const entry=E.addToInventory(ch,{kind:'gem',name:'Discipline',
      gemKind:'active',level:1,quality:0,count:1}).entry;
    const sock=E.trySocketGemInRun(ch,entry,null,{slot:'armor',socketIndex:0});
    assert.equal(sock.ok,true,sock.msg);
    const r=R.refreshAuras();
    assert.equal(r.changed,true);
    const after=R.snapshot();
    assert.ok(after.P.reserve>0.4,'reserva imediata: '+after.P.reserve);
    assert.ok(after.P.auras.some(a=>a.name==='Discipline'));
    assert.ok(after.P.mana<=after.P.maxmana*(1-after.P.reserve)+0.01,
      'mana cortada pela reserva na hora');
    assert.ok(after.P.maxes>before.P.maxes,'ES da Discipline entrou na hora');
  }finally{restore();}
});

test('run.js/Run.jsx/Hideout/App executam Onda 4 + F2/F12/V9/V11/V16',()=>{
  const run=readFileSync(new URL('../src/engine/run.js',import.meta.url),'utf8');
  for(const trecho of['activateBreach','updateBreach','endBreach','activateAbyss',
    'abyssHole','updateAbyss','spawnHarbinger','updateHarbinger','spawnRogue',
    'openBeyondPortal','updateBeyond','divinationDropChance','refreshAuras',
    'applyAuraDelta','levelFxT','loot-unique','loot-card','drawOnda4'])
    assert.ok(run.includes(trecho),trecho+' presente na run');
  const jsx=readFileSync(new URL('../src/screens/Run.jsx',import.meta.url),'utf8');
  for(const trecho of['events.breach','events.abyss','events.harbinger',
    'events.rogue','events.beyond','VOCÊ MORREU','You have died'])
    assert.ok(jsx.includes(trecho),trecho+' no HUD/morte');
  const hide=readFileSync(new URL('../src/screens/Hideout.jsx',import.meta.url),'utf8');
  for(const trecho of['vendorGemStock','buyVendorGem','refreshVendorStock',
    'exchangeDivination','convertLegacyCards','divinationCollection'])
    assert.ok(hide.includes(trecho),trecho+' no mercador/baú');
  const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
  for(const trecho of['loadingTip','CARREGANDO','ground-act'])
    assert.ok(app.includes(trecho),trecho+' no loading V9');
});
