// Onda 5: Harvest 10A · Delirium 15A · Metamorph 14A · Betrayal 11B ·
// Expedition 8C (Rog/Tujen/Gwennen/Dannig + artefatos).
import {test} from 'node:test';import assert from 'node:assert';
import {readFileSync} from 'node:fs';
import * as E from '../src/engine/engine.js';
import {eventEligible,EVENT_KINDS,EVENT_SCHEDULE,EVENT_META,
  HARVEST_PLOTS,HARVEST_CRAFTS,HARVEST_ALIVE_CAP,harvestPlan,harvestLifeforceFor,
  DELIRIUM_DURATION,DELIRIUM_ALIVE_CAP,deliriumTier,deliriumNextTierAt,
  deliriumRadius,deliriumReward,DELIRIUM_ORBS,
  METAMORPH_PARTS,METAMORPH_MIN_PARTS,METAMORPH_MAX_PARTS,metamorphPartChance,
  metamorphFx,metamorphReward,BETRAYAL_MEMBERS,rollBetrayalMember,betrayalReward,
  EXPEDITION_MERCHANTS,artifactName,artifactTierFor,expeditionDrop,
  expeditionDropChance} from '../src/engine/events.js';
import {evaluateLoot,currencyValue} from '../src/engine/lootfilter.js';

const lcg=seed=>()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
function freshSave(act=10){
  const ch=E.newCharacter('Teste','Witch');
  ch.actUnlocked=act;
  const shared={currency:{},stashItems:[],maps:[],cards:0,divCards:{},
    uniques:[],gemsSeen:{},flaskStash:[],gemStash:[],jewelStash:[]};
  E.setSave({v:2,characters:[ch],currentId:ch.id,shared});
  return{ch,shared};
}
const wallet=(shared,ch)=>({count:n=>E.currencyTotal(shared,ch,n),
  spend:(n,v)=>E.spendCurrency(shared,ch,n,v)});

/* ---------- elegibilidade / agenda ---------- */
test('Onda 5 elegibilidade: atos certos, mapas liberam, lab não',()=>{
  assert.equal(eventEligible('betrayal',{kind:'act',act:3}),false);
  assert.equal(eventEligible('betrayal',{kind:'act',act:4}),true);
  assert.equal(eventEligible('metamorph',{kind:'act',act:4}),false);
  assert.equal(eventEligible('metamorph',{kind:'act',act:5}),true);
  assert.equal(eventEligible('harvest',{kind:'act',act:5}),false);
  assert.equal(eventEligible('harvest',{kind:'act',act:6}),true);
  assert.equal(eventEligible('delirium',{kind:'act',act:7}),false);
  assert.equal(eventEligible('delirium',{kind:'act',act:8}),true);
  for(const k of['betrayal','metamorph','harvest','delirium']){
    assert.equal(eventEligible(k,{kind:'map',tier:1}),true,k+' em mapa');
    assert.equal(eventEligible(k,{kind:'lab',lab:0}),false,k+' fora do lab');
    assert.ok(EVENT_KINDS.includes(k));assert.ok(EVENT_META[k].icon);
    assert.ok(EVENT_SCHEDULE[k].first>=60,k+' não cai no colo cedo');
    assert.ok(EVENT_SCHEDULE[k].max>EVENT_SCHEDULE[k].min);
  }
});

/* ---------- 10A Harvest ---------- */
test('10A Harvest: 3 canteiros um de cada cor, lifeforce por kill, caps',()=>{
  const plan=harvestPlan({kind:'act',act:6},lcg(3));
  assert.equal(plan.plots.length,3);
  assert.deepEqual(new Set(plan.plots.map(p=>p.id)),
    new Set(['vivid','wild','primal']));
  for(const p of plan.plots)assert.ok(p.count>=10&&p.count<=14);
  assert.ok(harvestLifeforceFor({elite:true})>harvestLifeforceFor({kind:'tank'}));
  assert.ok(harvestLifeforceFor({kind:'tank'})>harvestLifeforceFor({kind:'chaser'}));
  assert.ok(HARVEST_ALIVE_CAP<=24,'teto de monstros do grove (perf)');
  for(const plot of HARVEST_PLOTS)
    assert.ok(E.CURRENCIES.some(c=>c[0]===plot.lifeforce),
      plot.lifeforce+' existe no catálogo de currency');
});
test('10A craft direcionado: gasta lifeforce, garante afixo do tema, recusa sem saldo/único',()=>{
  const{ch,shared}=freshSave();
  const it=E.rollItem(40,null,'rare');it.identified=true;
  const craft=HARVEST_CRAFTS.find(c=>c.id==='vivid-fire');
  let r=E.applyHarvestCraft(it,craft.id,wallet(shared,ch));
  assert.equal(r.ok,false,'sem lifeforce recusa');
  E.giveCurrency(shared,ch,craft.lifeforce,craft.cost);
  r=E.applyHarvestCraft(it,craft.id,wallet(shared,ch));
  assert.equal(r.ok,true,r.msg);
  assert.ok(craft.affixes.some(k=>k in it.affixes),
    'afixo garantido do tema: '+JSON.stringify(it.affixes));
  assert.equal(E.currencyTotal(shared,ch,craft.lifeforce),0,'lifeforce gasta');
  const uniq=E.rollItem(60,null,'unique');
  if(uniq.rarity==='unique'){
    E.giveCurrency(shared,ch,craft.lifeforce,99);
    assert.equal(E.applyHarvestCraft(uniq,craft.id,wallet(shared,ch)).ok,false);
  }
  const normal=E.rollItem(40,null,'normal');normal.identified=true;
  assert.equal(E.applyHarvestCraft(normal,craft.id,wallet(shared,ch)).ok,false);
});

/* ---------- 15A Delirium ---------- */
test('15A Delirium: névoa recua, contador vira nível, recompensa escala',()=>{
  assert.equal(DELIRIUM_DURATION,45);
  assert.ok(deliriumRadius(0)>deliriumRadius(DELIRIUM_DURATION),'névoa recua');
  assert.equal(deliriumTier(0),0);
  assert.equal(deliriumTier(15),1);
  assert.equal(deliriumTier(110),5);
  assert.equal(deliriumTier(999),5,'teto de nível');
  assert.equal(deliriumNextTierAt(0),15);
  assert.equal(deliriumNextTierAt(110),null);
  assert.ok(DELIRIUM_ALIVE_CAP<=20,'teto de monstros de delírio (perf)');
  const low=deliriumReward(16,lcg(5)),high=deliriumReward(120,lcg(5));
  const orbs=a=>a.filter(l=>DELIRIUM_ORBS.includes(l.name)).length;
  assert.equal(orbs(low),1);assert.equal(orbs(high),5);
  assert.ok(high.some(l=>l.name==='Simulacrum Splinter'&&l.count>=15));
  for(const name of DELIRIUM_ORBS)
    assert.ok(E.CURRENCIES.some(c=>c[0]===name),name+' no catálogo');
  assert.ok(currencyValue('Fine Delirium Orb')>=2,'filtro destaca orb');
  assert.ok(currencyValue('Vivid Crystallised Lifeforce')>=2);
});
test('15A Delirium Orb aplica implícito que soma nos bônus',()=>{
  const{ch,shared}=freshSave();
  const it=E.rollItem(40,'armor','rare');it.identified=true;
  ch.gear.armor=it;
  const before=JSON.stringify(E.bonuses(ch));
  const r=E.applyCurrency("Blacksmith's Delirium Orb",it);
  assert.equal(r.ok,true,r.msg);
  assert.ok(it.deliriumImplicit&&['dmg','crit'].includes(it.deliriumImplicit.affix));
  assert.notEqual(JSON.stringify(E.bonuses(ch)),before,'implícito conta');
});

/* ---------- 14A Metamorph ---------- */
test('14A partes: elite dropa (Ato 5+), fx soma mods, recompensa por parte',()=>{
  assert.equal(metamorphPartChance({elite:true},{kind:'act',act:4}),0);
  assert.ok(metamorphPartChance({elite:true},{kind:'act',act:5})>0);
  assert.equal(metamorphPartChance({boss:true},{kind:'map',tier:1}),1);
  assert.equal(metamorphPartChance({elite:true,metamorphBoss:true},{kind:'map',tier:1}),0,
    'o próprio Metamorph não dropa parte');
  const fx=metamorphFx(['heart','lung','liver','eye','brain']);
  assert.ok(fx.hpMul>4,'coração engorda: '+fx.hpMul);
  assert.ok(fx.speedMul>1&&fx.dmgMul>1.25);
  assert.ok(fx.regenPct>0&&fx.crit>0&&fx.shoots&&fx.telegraphs);
  const rw=metamorphReward(['heart','brain','eye'],{kind:'act',act:6},lcg(7));
  assert.equal(rw.length,3,'uma recompensa por parte');
  assert.ok(rw.some(l=>l.kind==='clusterjewel'),'cérebro paga cluster');
  const full=metamorphReward(METAMORPH_PARTS.map(p=>p.id),{kind:'map',tier:5},lcg(7));
  assert.equal(full.length,6,'5 partes = recompensa extra');
  assert.equal(METAMORPH_MIN_PARTS,3);assert.equal(METAMORPH_MAX_PARTS,5);
});
test('14A órgãos no inventário: pilha, contagem, gasto, save antigo ok',()=>{
  const{ch}=freshSave();
  E.addToInventory(ch,{kind:'organ',partId:'heart',name:'Coração',icon:'🫀',count:1});
  E.addToInventory(ch,{kind:'organ',partId:'heart',name:'Coração',icon:'🫀',count:1});
  E.addToInventory(ch,{kind:'organ',partId:'eye',name:'Olho',icon:'👁',count:1});
  assert.equal(E.organCounts(ch).heart,2,'pilha por parte');
  assert.equal(ch.inventory.filter(e=>e.kind==='organ').length,2);
  assert.equal(E.spendOrgan(ch,'heart',1),true);
  assert.equal(E.organCounts(ch).heart,1);
  const dep=E.depositEntry(E.getSave().shared,ch,
    ch.inventory.find(e=>e.kind==='organ'));
  assert.equal(dep.ok,false,'parte não vai pro baú');
  assert.ok(E.organCounts(ch).heart===1,'e não some do inventário');
  const ev=evaluateLoot({kind:'organ',partId:'heart'},'uber',{ilvl:60});
  assert.equal(ev.show,true);assert.equal(ev.highlight,true,'filtro nunca esconde parte');
  // save antigo sem expedition/organs migra sem quebrar
  const old=E.newCharacter('Antigo','Marauder');delete old.expedition;
  E.migrateChar(old);assert.ok(old.inventory);
});

/* ---------- 11B Betrayal ---------- */
test('11B membro nomeado com ramo/skill; veiled revela 1 de 3 na bancada',()=>{
  assert.ok(BETRAYAL_MEMBERS.length>=12);
  for(const m of BETRAYAL_MEMBERS)
    assert.ok(m.name&&m.branch&&m.skill&&m.element&&m.veiled.length>=3,m.name);
  const member=rollBetrayalMember(lcg(2));
  const rw=betrayalReward(member,lcg(2));
  assert.ok(rw.some(l=>l.kind==='veileditem'&&l.member===member.name));
  const it=E.rollItem(40,null,'rare');
  E.makeVeiled(it,member.name,lcg(4));
  assert.equal(it.veiled.options.length,3);
  assert.equal(it.veiled.member,member.name);
  assert.ok(E.itemDesc(it).includes('velado'),'tooltip mostra o velado');
  const ev=evaluateLoot({kind:'item',item:it},'uber',{ilvl:60});
  assert.equal(ev.highlight,true,'filtro destaca velado');
  const opt=it.veiled.options[1];
  const r=E.revealVeiled(it,1);
  assert.equal(r.ok,true,r.msg);
  assert.equal(it.affixes[opt.affix],opt.value,'afixo escolhido entra');
  assert.equal(it.veiled,undefined);
  assert.equal(E.revealVeiled(it,0).ok,false,'não revela duas vezes');
});

/* ---------- 8C Expedition ---------- */
test('8C artefatos: tier por ato/mapa, drop de elite alimenta os 4 balcões',()=>{
  assert.equal(artifactTierFor({kind:'act',act:5},lcg(1)),0);
  assert.equal(artifactTierFor({kind:'act',act:10},lcg(1)),2);
  assert.ok(artifactTierFor({kind:'map',tier:16},()=>0)>=2);
  assert.equal(artifactName('Broken Circle',0),'Lesser Broken Circle Artifact');
  assert.equal(expeditionDropChance({elite:true},{kind:'act',act:4}),0);
  assert.ok(expeditionDropChance({elite:true},{kind:'act',act:5})>0);
  assert.equal(expeditionDropChance({boss:true},{kind:'map',tier:1}),1);
  const rng=lcg(9),families=new Set();
  for(let i=0;i<200;i++){
    const drop=expeditionDrop({kind:'act',act:7},rng);
    assert.equal(drop.length,2,'artefato + moeda do comerciante');
    const art=drop.find(l=>/ Artifact$/.test(l.name));
    const coin=drop.find(l=>EXPEDITION_MERCHANTS.some(m=>m.currency===l.name));
    assert.ok(art&&coin,JSON.stringify(drop));
    families.add(art.name);
    for(const l of drop)
      assert.ok(E.CURRENCIES.some(c=>c[0]===l.name),l.name+' no catálogo');
  }
  assert.ok(families.size>=4,'as 4 famílias caem');
  assert.ok(currencyValue('Grand Sun Artifact')>=2,'filtro destaca artefato');
});
test('8C Rog: peça com escolha de craft, cobra Scrap + artefato (tier maior aceito)',()=>{
  const{ch,shared}=freshSave(7);
  const stock=E.ensureExpeditionStock(shared,ch,lcg(3));
  assert.equal(stock.rogOffers.length,3);
  const offer=stock.rogOffers[0];
  let r=E.buyRog(shared,ch,offer.id,'quality',lcg(3));
  assert.equal(r.ok,false,'sem Scrap/artefato recusa');
  E.giveCurrency(shared,ch,'Scrap Metal',20);
  // paga com artefato de tier MAIOR que o custo mínimo
  E.giveCurrency(shared,ch,'Grand Broken Circle Artifact',1);
  const q0=offer.item.quality||0;
  r=E.buyRog(shared,ch,offer.id,'quality',lcg(3));
  assert.equal(r.ok,true,r.msg);
  assert.equal(offer.sold,true);
  const got=ch.inventory.find(e=>e.id===offer.item.id);
  assert.ok(got,'peça foi pro inventário');
  assert.equal(got.quality,Math.min(20,q0+10),'escolha do Rog aplicada');
  assert.equal(E.buyRog(shared,ch,offer.id,'none',lcg(3)).ok,false,'não compra duas vezes');
});
test('8C Tujen: troca e pechincha (aceita 70% / recusa sobe preço)',()=>{
  const{ch,shared}=freshSave(7);
  const stock=E.ensureExpeditionStock(shared,ch,lcg(6));
  const offer=stock.tujenOffers[0];
  E.giveCurrency(shared,ch,'Exotic Coinage',50);
  E.giveCurrency(shared,ch,'Greater Black Scythe Artifact',2);
  // pechincha recusada: preço sobe, nada é gasto
  const before=E.currencyTotal(shared,ch,'Exotic Coinage');
  let r=E.buyTujen(shared,ch,offer.id,{haggle:true,rng:()=>0.99});
  assert.equal(r.ok,false);assert.ok(offer.priceMul>1);
  assert.equal(E.currencyTotal(shared,ch,'Exotic Coinage'),before);
  assert.equal(E.buyTujen(shared,ch,offer.id,{haggle:true,rng:()=>0}).ok,false,
    'só uma pechincha por troca');
  r=E.buyTujen(shared,ch,offer.id,{rng:lcg(1)});
  assert.equal(r.ok,true,r.msg);assert.equal(offer.sold,true);
  // pechincha aceita na próxima oferta: paga 70%
  const o2=stock.tujenOffers[1];
  const base=o2.cost['Exotic Coinage'];
  const before2=E.currencyTotal(shared,ch,'Exotic Coinage');
  r=E.buyTujen(shared,ch,o2.id,{haggle:true,rng:()=>0});
  assert.equal(r.ok,true,r.msg);
  assert.equal(before2-E.currencyTotal(shared,ch,'Exotic Coinage'),
    Math.max(1,Math.ceil(base*0.7)),'pagou 70%');
});
test('8C Gwennen gamble por categoria; Dannig logbook + refresh',()=>{
  const{ch,shared}=freshSave(8);
  let r=E.buyGwennen(shared,ch,'weapon',lcg(2));
  assert.equal(r.ok,false,'sem Astragali/artefato recusa');
  E.giveCurrency(shared,ch,'Astragali',4);
  E.giveCurrency(shared,ch,'Grand Order Artifact',1);
  r=E.buyGwennen(shared,ch,'weapon',lcg(2));
  assert.equal(r.ok,true,r.msg);
  const got=ch.inventory.find(e=>e.kind==='item'&&['weapon','offhand'].includes(e.slot));
  assert.ok(got,'gamble de arma sai arma/offhand');
  assert.equal(E.buyGwennen(shared,ch,'anel',lcg(2)).ok,false,'categoria inválida');
  // Dannig
  r=E.buyDannigLogbook(shared,ch,lcg(2));
  assert.equal(r.ok,false,'sem medalhão/artefato recusa');
  E.giveCurrency(shared,ch,'Burial Medallion',3);
  E.giveCurrency(shared,ch,'Grand Sun Artifact',2);
  r=E.buyDannigLogbook(shared,ch,lcg(2));
  assert.equal(r.ok,true,r.msg);
  const book=ch.inventory.find(e=>e.kind==='map'&&e.map.logbook);
  assert.ok(book,'logbook no inventário');
  const stockBefore=E.ensureExpeditionStock(shared,ch,lcg(2));
  const idsBefore=stockBefore.rogOffers.map(o=>o.id).join(',');
  r=E.refreshExpeditionStock(shared,ch,lcg(11));
  assert.equal(r.ok,true,r.msg);
  assert.notEqual(ch.expedition.rogOffers.map(o=>o.id).join(','),idsBefore,
    'refresh gira o estoque');
});

/* ---------- integração run/UI (fonte) ---------- */
test('Onda 5 ligada na run e nas telas (sem claim de navegador)',()=>{
  const run=readFileSync(new URL('../src/engine/run.js',import.meta.url),'utf8');
  for(const token of['activateHarvestPlot','activateDelirium','openMetamorphWindow',
    'metamorphBuild','spawnBetrayal','HARVEST_ALIVE_CAP','DELIRIUM_ALIVE_CAP',
    'expeditionDropChance','metamorphPartChance'])
    assert.ok(run.includes(token),'run.js: '+token);
  const hideout=readFileSync(new URL('../src/screens/Hideout.jsx',import.meta.url),'utf8');
  for(const token of['HARVEST_CRAFTS','revealVeiled','buyRog','buyTujen',
    'buyGwennen','buyDannigLogbook','EXPEDIÇÃO'])
    assert.ok(hideout.includes(token),'Hideout.jsx: '+token);
  const runUi=readFileSync(new URL('../src/screens/Run.jsx',import.meta.url),'utf8');
  for(const token of['metamorphToggle','metamorphBuild','events?.delirium',
    'events?.harvest','events?.betrayal'])
    assert.ok(runUi.includes(token),'Run.jsx: '+token);
});
