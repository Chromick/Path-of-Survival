// Onda 6: Delve 2B · Incursion 6B · Heist 9B · Necropolis 18A ·
// Bestiary 25B · Mercenaries 26A · Affliction 26B · Kalandra 26B ·
// Crucible 26C · Synthesis 26B · Prophecy 28A · Pantheon vessel · Endgame 27B.
import {test} from 'node:test';import assert from 'node:assert';
import {readFileSync} from 'node:fs';
import * as E from '../src/engine/engine.js';
import {eventEligible,EVENT_KINDS,EVENT_SCHEDULE,EVENT_META,
  DELVE_DURATION,DELVE_ALIVE_CAP,delvePlan,delveReward,
  INCURSION_ARCHITECTS,rollArchitect,incursionReward,
  HEIST_WAVES,HEIST_ALIVE_CAP,heistPlan,heistReward,
  NECROPOLIS_SOULS,ALLFLAME_EMBERS,NECROPOLIS_ALIVE_CAP,rollSoul,soulByEmber,
  necropolisPlan,hauntedDrop,BESTIARY_BEASTS,BESTIARY_CAPTURE_PCT,rollBeast,
  captureReady,bestiaryReward,MERCENARIES,rollMercenary,mercenaryStats,
  AFFLICTION_DURATION,WISP_TYPES,wispLootFor,wispDropChance,
  KALANDRA_DURATION,KALANDRA_ALIVE_CAP,kalandraReward,
  CRUCIBLE_PASSIVES,rollCruciblePassive,crucibleReward,
  SYNTH_IMPLICITS,rollSynthImplicit,synthesisReward,
  PROPHECIES,PROPHECY_COST,rollProphecy,prophecyById,
  MAP_BOSS_TIERS,mapBossKitForTier,mapBossReward,vesselDropChance}
  from '../src/engine/events.js';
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
const ONDA6=['delve','incursion','heist','necropolis','bestiary','mercenary',
  'affliction','kalandra','crucible','synthesis'];

test('Onda 6 elegibilidade: atos certos, mapas liberam, lab não, agenda sem spam',()=>{
  const minAct={delve:4,incursion:5,heist:4,necropolis:6,bestiary:3,
    mercenary:4,affliction:6,kalandra:7,crucible:5,synthesis:7};
  for(const k of ONDA6){
    assert.equal(eventEligible(k,{kind:'act',act:minAct[k]-1}),false,k+' antes do ato');
    assert.equal(eventEligible(k,{kind:'act',act:minAct[k]}),true,k+' no ato');
    assert.equal(eventEligible(k,{kind:'map',tier:1}),true,k+' em mapa');
    assert.equal(eventEligible(k,{kind:'lab',lab:0}),false,k+' fora do lab');
    assert.ok(EVENT_KINDS.includes(k));assert.ok(EVENT_META[k].icon);
    assert.ok(EVENT_SCHEDULE[k].min>=300,k+' repetição longa (sem spam)');
    assert.ok(EVENT_SCHEDULE[k].max>EVENT_SCHEDULE[k].min);
  }
  // evento grande novo nasce depois do chefe (~140s): não compete com Blight/Ritual
  for(const k of['delve','incursion','heist','necropolis','kalandra','crucible','synthesis'])
    assert.ok(EVENT_SCHEDULE[k].first>140,k+' primeiro depois do chefe');
});

test('2B Delve: defender veia 30s, fóssil+resonador+azurita, intacta paga mais',()=>{
  assert.equal(DELVE_DURATION,30);
  assert.ok(DELVE_ALIVE_CAP<=24,'teto de vivos (perf)');
  const plan=delvePlan({kind:'map',tier:12},lcg(3));
  assert.ok(plan.depth>100,'profundidade sobe no mapa');
  const intact=delveReward({kind:'map',tier:12},lcg(5),{veinPct:1});
  const hurt=delveReward({kind:'map',tier:12},lcg(5),{veinPct:0.2});
  const fossils=a=>a.filter(l=>/ Fossil$/.test(l.name||'')).length;
  assert.equal(fossils(intact),3);assert.equal(fossils(hurt),1);
  assert.ok(intact.some(l=>/ Resonator$/.test(l.name)));
  const az=a=>a.find(l=>l.name==='Azurite').count;
  assert.ok(az(intact)>az(hurt),'azurita escala com a veia intacta');
  for(const l of intact)
    assert.ok(E.CURRENCIES.some(c=>c[0]===l.name),l.name+' no catálogo');
  assert.ok(currencyValue('Dense Fossil')>=2);
  assert.equal(currencyValue('Azurite'),1);
});

test('6B Incursion: arquiteto nomeado, item corrompido/double + vial',()=>{
  assert.ok(INCURSION_ARCHITECTS.length>=5);
  for(const a of INCURSION_ARCHITECTS)
    assert.ok(a.name&&a.room&&a.element&&a.skill,a.name);
  const arch=rollArchitect(lcg(2));assert.ok(arch.room);
  let doubles=0;
  for(let i=0;i<200;i++){
    const rw=incursionReward({kind:'map',tier:12},lcg(i+1));
    assert.ok(rw.some(l=>l.kind==='corrupteditem'));
    assert.ok(rw.some(l=>/^Vial of /.test(l.name||'')));
    assert.ok(rw.some(l=>l.name==='Vaal Orb'));
    if(rw[0].double)doubles++;
    for(const l of rw)if(l.kind==='currency')
      assert.ok(E.CURRENCIES.some(c=>c[0]===l.name),l.name);
  }
  assert.ok(doubles>10&&doubles<110,'double-corrupt é chance, não padrão: '+doubles);
  // engine: corrompe com bônus, double = 2 bônus + quality
  const it=E.rollItem(50,null,'rare');const before=Object.keys(it.affixes).length;
  E.corruptIncursionItem(it,true,lcg(4));
  assert.equal(it.corrupted,true);assert.equal(it.doubleCorrupted,true);
  assert.ok(it.quality>=10);
  assert.ok(Object.keys(it.affixes).length>=before);
  assert.match(E.itemDesc(it),/Corrompido/);
  const ev=evaluateLoot({kind:'item',item:it},'uber',{ilvl:60});
  assert.equal(ev.highlight,true,'filtro destaca double-corrupt');
});

test('9B Heist: 3 etapas de alarme, baú paga markers + orbe de Heist',()=>{
  assert.equal(HEIST_WAVES,3);
  assert.ok(HEIST_ALIVE_CAP<=24);
  const plan=heistPlan({kind:'act',act:6},lcg(3));
  assert.equal(plan.waves,3);assert.ok(plan.packSize>=6);
  const rw=heistReward({kind:'map',tier:8},lcg(7));
  assert.ok(rw.some(l=>l.name==="Rogue's Marker"&&l.count>=60));
  assert.ok(rw.some(l=>['Tempering Orb','Tailoring Orb'].includes(l.name)));
  assert.ok(rw.some(l=>l.kind==='item'));
  for(const l of rw)if(l.kind==='currency')
    assert.ok(E.CURRENCIES.some(c=>c[0]===l.name),l.name+' no catálogo');
  assert.ok(currencyValue('Tempering Orb')>=2);
});

test('18A Necropolis: almas mudam drop/perigo, elite larga Allflame, ember converte',()=>{
  assert.equal(NECROPOLIS_SOULS.length,5);
  assert.ok(NECROPOLIS_ALIVE_CAP<=20);
  for(const s of NECROPOLIS_SOULS){
    assert.ok(s.icon&&s.color&&s.desc&&s.ember,s.id);
    assert.ok(E.CURRENCIES.some(c=>c[0]===s.ember),s.ember+' no catálogo');
    assert.equal(soulByEmber(s.ember).id,s.id,'ember aponta pra alma');
    const eliteDrop=hauntedDrop(s,{elite:true},lcg(1));
    assert.ok(eliteDrop.some(l=>l.name===s.ember),'elite larga o ember da alma');
  }
  assert.deepEqual(ALLFLAME_EMBERS,NECROPOLIS_SOULS.map(s=>s.ember));
  const plan=necropolisPlan({kind:'act',act:7},lcg(2));
  assert.ok(plan.count>=9&&plan.elite);
  // drop temático por alma (rng baixo força o drop)
  assert.ok(hauntedDrop(NECROPOLIS_SOULS[0],{kind:'tank'},()=>0)
    .some(l=>l.kind==='currency'),'ganância = currency');
  assert.ok(hauntedDrop(NECROPOLIS_SOULS[1],{kind:'tank'},()=>0)
    .some(l=>l.kind==='item'),'fúria = item');
  assert.ok(hauntedDrop(NECROPOLIS_SOULS[2],{kind:'tank'},()=>0)
    .some(l=>l.kind==='quality'),'lamento = quality');
  assert.ok(hauntedDrop(NECROPOLIS_SOULS[3],{kind:'tank'},()=>0)
    .some(l=>l.kind==='cardroll'),'medo = carta');
  assert.equal(hauntedDrop(NECROPOLIS_SOULS[0],{kind:'chaser'},()=>0.99).length,0,
    'comum nem sempre dropa');
  assert.ok(rollSoul(lcg(1)).id);
  assert.ok(currencyValue('Allflame Ember of Greed')>=2);
});

test('25B Bestiary: enfraquecer até o limiar captura, receita paga loot',()=>{
  assert.ok(BESTIARY_BEASTS.length>=4);
  assert.equal(BESTIARY_CAPTURE_PCT,0.3);
  assert.equal(captureReady(31,100),false);
  assert.equal(captureReady(30,100),true);
  assert.equal(captureReady(0,0),false);
  const rw=bestiaryReward({kind:'act',act:5},lcg(6));
  assert.ok(rw.some(l=>l.name==='Bestiary Orb'));
  assert.ok(rw.some(l=>l.kind==='item'));
  assert.ok(E.CURRENCIES.some(c=>c[0]==='Bestiary Orb'));
  assert.ok(rollBeast(lcg(1)).name);
});

test('26A Mercenaries: roster com skill/aura, stats escalam com a fase',()=>{
  assert.ok(MERCENARIES.length>=5);
  for(const m of MERCENARIES){
    assert.ok(m.name&&m.cls&&m.skill&&m.element&&m.auraDesc,m.name);
    assert.ok(['melee','ranged'].includes(m.role));
    assert.ok(['dmg','crit','regen'].includes(m.aura.kind));
  }
  const low=mercenaryStats({kind:'act',act:4});
  const high=mercenaryStats({kind:'map',tier:16});
  assert.ok(high.maxhp>low.maxhp&&high.dmgMul>low.dmgMul,'acompanha a fase');
  assert.ok(rollMercenary(lcg(1)).name);
});

test('26B Affliction: wisps por cor rendem loot extra, chance por tipo',()=>{
  assert.equal(AFFLICTION_DURATION,45);
  assert.deepEqual(WISP_TYPES.map(w=>w.id),['primal','wild','vivid']);
  assert.equal(wispLootFor('primal',lcg(1)).kind,'currency');
  assert.equal(wispLootFor('wild',lcg(1)).kind,'item');
  assert.ok(['quality','cardroll'].includes(wispLootFor('vivid',lcg(1)).kind));
  assert.equal(wispDropChance({boss:true}),1);
  assert.ok(wispDropChance({elite:true})>wispDropChance({kind:'chaser'}));
  assert.ok(wispDropChance({kind:'chaser'})>0);
});

test('26B Kalandra: tile espelhado paga loot dobrado + item espelhado',()=>{
  assert.equal(KALANDRA_DURATION,25);
  assert.ok(KALANDRA_ALIVE_CAP<=20);
  const low=kalandraReward(2,lcg(4)),high=kalandraReward(30,lcg(4));
  assert.ok(low.some(l=>l.kind==='mirroreditem'));
  const pairs=a=>a.filter(l=>l.kind==='currency'&&l.count===2).length;
  assert.ok(pairs(high)>pairs(low),'mais kills dentro = mais pares dobrados');
  assert.ok(high.some(l=>l.name==='Reflecting Mist'),'tile cheio paga Reflecting Mist');
  // engine: espelhado amplifica e bloqueia craft
  const{ch}=freshSave();
  const it=E.rollItem(50,null,'rare');it.identified=true;
  const before={...it.affixes};
  E.makeMirroredItem(it);
  assert.equal(it.mirrored,true);
  for(const k in before)assert.ok(it.affixes[k]>=before[k]);
  assert.match(E.itemDesc(it),/Espelhado/);
  assert.equal(E.applyCurrency('Chaos Orb',it).ok,false,'espelhado sem craft');
  const ev=evaluateLoot({kind:'item',item:it},'uber',{ilvl:60});
  assert.equal(ev.highlight,true);
  assert.ok(ch);
});

test('26C Crucible + 26B Synthesis: passiva/implícito somam nos bônus',()=>{
  const{ch}=freshSave();
  assert.ok(CRUCIBLE_PASSIVES.length>=6&&SYNTH_IMPLICITS.length>=6);
  const passive=rollCruciblePassive(lcg(3));
  assert.ok(passive.affix&&passive.value>0&&/Crucible/.test(passive.label));
  const rw=crucibleReward(lcg(3));
  assert.ok(rw.some(l=>l.kind==='crucibleweapon'&&l.passive));
  const weapon=E.rollItem(50,'weapon','rare');weapon.identified=true;
  ch.gear.weapon=weapon;
  const before=JSON.stringify(E.bonuses(ch));
  assert.equal(E.applyCruciblePassive(weapon,passive).ok,true);
  assert.notEqual(JSON.stringify(E.bonuses(ch)),before,'passiva conta');
  assert.match(E.itemDesc(weapon),/Crucible/);
  assert.equal(E.applyCruciblePassive(E.rollItem(50,'armor','rare'),passive).ok,false,
    'passiva é de arma');
  const implicit=rollSynthImplicit(lcg(5));
  assert.ok(/sintetizado/.test(implicit.label));
  assert.ok(synthesisReward(lcg(5)).some(l=>l.kind==='synthitem'&&l.implicit));
  const armor=E.rollItem(50,'armor','rare');armor.identified=true;
  ch.gear.armor=armor;
  const before2=JSON.stringify(E.bonuses(ch));
  assert.equal(E.applySynthImplicit(armor,implicit).ok,true);
  assert.notEqual(JSON.stringify(E.bonuses(ch)),before2,'implícito sintetizado conta');
  assert.match(E.itemDesc(armor),/sintetizado/);
  for(const it of[weapon,armor]){
    const ev=evaluateLoot({kind:'item',item:it},'uber',{ilvl:60});
    assert.equal(ev.highlight,true,'filtro destaca item especial');
  }
});

test('28A Prophecy: selar custa Silver Coin, uma por vez, muda a próxima run',()=>{
  const{ch,shared}=freshSave();
  assert.ok(PROPHECIES.length>=8);
  for(const p of PROPHECIES){
    assert.ok(p.name&&p.desc&&p.icon,p.id);
    assert.ok(EVENT_KINDS.includes(p.event),p.id+' promete evento real: '+p.event);
    assert.equal(prophecyById(p.id).id,p.id);
  }
  let r=E.sealProphecy(shared,ch,lcg(1));
  assert.equal(r.ok,false,'sem Silver Coin recusa');
  E.giveCurrency(shared,ch,'Silver Coin',PROPHECY_COST['Silver Coin']);
  r=E.sealProphecy(shared,ch,()=>0.15); // índice 1 = veia
  assert.equal(r.ok,true,r.msg);
  assert.equal(E.activeProphecy(ch).event,'delve');
  assert.equal(E.currencyTotal(shared,ch,'Silver Coin'),0,'moedas gastas');
  E.giveCurrency(shared,ch,'Silver Coin',9);
  assert.equal(E.sealProphecy(shared,ch,lcg(1)).ok,false,'uma profecia por vez');
  assert.ok(rollProphecy(lcg(2)).id);
  assert.ok(currencyValue('Silver Coin')>=2);
  // save antigo sem prophecy/pantheonUpgrades migra; inválido limpa
  const old=E.newCharacter('Antigo','Marauder');
  delete old.prophecy;delete old.pantheonUpgrades;
  E.migrateChar(old);
  assert.equal(old.prophecy,null);assert.deepEqual(old.pantheonUpgrades,{});
  old.prophecy={id:'inexistente'};old.pantheonUpgrades={nope:true,solaris:true};
  E.migrateChar(old);
  assert.equal(old.prophecy,null);
  assert.deepEqual(old.pantheonUpgrades,{solaris:true});
});

test('Pantheon vessel: Divine Vessel libera upgrade do deus, uma vez',()=>{
  const{ch,shared}=freshSave(11);
  ch.pantheon={major:'solaris',minor:'abberath'};
  const before=E.pantheonFx(ch);
  let r=E.upgradePantheon(shared,ch,'solaris');
  assert.equal(r.ok,false,'sem vessel recusa');
  E.giveCurrency(shared,ch,'Divine Vessel',1);
  r=E.upgradePantheon(shared,ch,'solaris');
  assert.equal(r.ok,true,r.msg);
  assert.equal(E.pantheonUpgraded(ch,'solaris'),true);
  assert.equal(E.currencyTotal(shared,ch,'Divine Vessel'),0);
  const after=E.pantheonFx(ch);
  assert.ok(after.resFire>before.resFire,'upgrade soma no fx do panteão');
  E.giveCurrency(shared,ch,'Divine Vessel',1);
  assert.equal(E.upgradePantheon(shared,ch,'solaris').ok,false,'não repete');
  assert.equal(E.upgradePantheon(shared,ch,'inexistente').ok,false);
  for(const g of E.PANTHEON)
    assert.ok(E.pantheonUpgradeOf(g.id)?.desc,g.id+' tem upgrade');
  assert.ok(currencyValue('Divine Vessel')>=2);
  assert.equal(vesselDropChance({kind:'act',act:10}),0,'vessel é de boss de mapa');
  assert.ok(vesselDropChance({kind:'map',tier:16})>vesselDropChance({kind:'map',tier:1}));
});

test('27B Endgame: boss de mapa nomeado, kit/HP/dano por faixa de tier',()=>{
  assert.equal(MAP_BOSS_TIERS.length,4);
  const t1=mapBossKitForTier(1,()=>0),t8=mapBossKitForTier(8,()=>0),
    t13=mapBossKitForTier(13,()=>0),t16=mapBossKitForTier(16,()=>0);
  for(const k of[t1,t8,t13,t16]){
    assert.ok(k.name&&k.slug&&k.element&&k.attacks.length>=3,k.name);
    assert.ok(!/Chefe do Mapa/.test(k.name),'nomeado de verdade: '+k.name);
  }
  assert.ok(t16.hpMul>t13.hpMul&&t13.hpMul>t8.hpMul&&t8.hpMul>=t1.hpMul);
  assert.ok(t16.dmgMul>t1.dmgMul);
  assert.ok(t16.attacks.length>=4,'T16 kit maior');
  const slugs=new Set(['brutus','vaal','dominus','malachai','kitava','tsoagoth',
    'arakaali','solaris-lunaris','trindade','izaro']);
  for(const band of MAP_BOSS_TIERS)for(const b of band.bosses)
    assert.ok(slugs.has(b.slug),b.slug+' tem sprite existente');
  const rw1=mapBossReward(1,lcg(2)),rw16=mapBossReward(16,lcg(2));
  assert.ok(rw16.length>rw1.length,'tier alto paga mais');
  assert.ok(rw16.some(l=>l.kind==='quality'));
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
function strongChar(act){
  const ch=E.newCharacter('Teste','Witch');
  ch.actUnlocked=act;ch.level=40;
  const shared={currency:{},stashItems:[],maps:[],cards:0,divCards:{},
    uniques:[],gemsSeen:{},flaskStash:[],gemStash:[],jewelStash:[]};
  E.setSave({v:2,characters:[ch],currentId:ch.id,shared});
  for(const slot of['offhand','helmet','armor','gloves','boots','amulet','ring1','ring2','belt']){
    const it=E.rollItem(44,slot.replace(/\d$/,''),'rare');
    if(it)ch.gear[slot]=it;
  }
  for(const slot in ch.gear)if(ch.gear[slot])ch.gear[slot].identified=true;
  ch.gear.armor.affixes={life:900,dmg:220,speed:30};
  return{ch,shared};
}
function handleLevelup(){
  if(R.getMode()!=='levelup')return false;
  const ev=events.filter(e=>e.type==='levelup').at(-1);
  const pick=ev.picks.find(p=>!p.gemKind)||ev.picks[0];
  R.chooseLevel(pick,pick.gemKind?'inventory':undefined);
  return true;
}
function walkTo(kind,t){
  const mk=R.snapshot().events.markers.find(m=>m.kind===kind);
  if(mk){{const sx=mk.dx-mk.dy,sy=(mk.dx+mk.dy)/2; // iso: tela
    R.keys['a']=sx<-24;R.keys['d']=sx>24;R.keys['w']=sy<-24;R.keys['s']=sy>24;}return mk;}
  const a=t*0.9;
  R.keys['d']=Math.cos(a)>0.3;R.keys['a']=Math.cos(a)<-0.3;
  R.keys['s']=Math.sin(a)>0.3;R.keys['w']=Math.sin(a)<-0.3;
  return null;
}
const stopKeys=()=>{for(const k of['a','d','w','s'])R.keys[k]=false;R.setJoy(null);};

test('28A+26A simulação: profecia agenda mercenário cedo, recrutar luta e dá aura',()=>{
  const restore=seedRandom(424242);toasts=[];events=[];
  try{
    const{ch,shared}=strongChar(5);
    E.giveCurrency(shared,ch,'Silver Coin',3);
    const r=E.sealProphecy(shared,ch,()=>0.55); // índice 5 = mercenário
    assert.equal(r.prophecy.event,'mercenary');
    R.newRun({kind:'act',act:4});
    assert.equal(ch.prophecy,null,'profecia consumida ao entrar na run');
    assert.ok(R.snapshot().events.prophecy,'HUD mostra a profecia cumprindo');
    let t=0,recruited=false;
    while(t<240){
      if(handleLevelup())continue;
      if(R.getMode()!=='playing')break;
      if(R.snapshot().events.mercenary){recruited=true;break;}
      walkTo('mercenary',t);
      R.update(1/30);t+=1/30;
      if(Math.floor(t)%13===0)R.draw();
    }
    stopKeys();
    assert.ok(recruited,'mercenário recrutado ao encostar (t='+t.toFixed(0)+'s)');
    const merc=R.snapshot().events.mercenary;
    assert.ok(merc.name&&merc.aura&&merc.hpPct>0,JSON.stringify(merc));
    assert.ok(toasts.some(m=>/entrou pra sua party/.test(m)));
    R.draw();
  }finally{restore();}
});

test('2B simulação: profecia da veia, defender 30s paga fóssil',()=>{
  const restore=seedRandom(1357911);toasts=[];events=[];
  try{
    const{ch,shared}=strongChar(6);
    E.giveCurrency(shared,ch,'Silver Coin',3);
    const r=E.sealProphecy(shared,ch,()=>0.15); // veia
    assert.equal(r.prophecy.event,'delve');
    R.newRun({kind:'act',act:5});
    let t=0,activated=false,finished=false;
    while(t<360){
      if(handleLevelup())continue;
      if(R.getMode()!=='playing')break;
      const snap=R.snapshot(),dl=snap.events.delve;
      if(!dl){
        if(activated){finished=true;break;}
        walkTo('delve',t);
      }else{
        activated=true;
        const mk=snap.events.markers.find(m=>m.kind==='delve');
        if(mk){const d=Math.hypot(mk.dx,mk.dy)||1; // orbita a veia defendendo
          const vx=-mk.dy/d+(d>170?mk.dx/d*0.8:d<80?-mk.dx/d*0.8:0);
          const vy=mk.dx/d+(d>170?mk.dy/d*0.8:d<80?-mk.dy/d*0.8:0);
          {const sx=vx-vy,sy=(vx+vy)/2;
          R.keys['d']=sx>0.3;R.keys['a']=sx<-0.3;
          R.keys['s']=sy>0.3;R.keys['w']=sy<-0.3;}}
      }
      R.update(1/30);t+=1/30;
      if(Math.floor(t)%17===0)R.draw();
    }
    stopKeys();
    assert.ok(activated,'veia ativou ao encostar');
    assert.ok(finished,'defesa terminou (t='+t.toFixed(0)+'s)');
    assert.ok(toasts.some(m=>/Veia defendida/.test(m)&&/fósseis/.test(m)),
      'vitória com fóssil: '+toasts.filter(m=>m.includes('⛏')).at(-1));
  }finally{restore();}
});

test('Onda 6 ligada na run e nas telas (sem claim de navegador)',()=>{
  const run=readFileSync(new URL('../src/engine/run.js',import.meta.url),'utf8');
  for(const token of['activateDelve','activateIncursion','activateHeist',
    'activateNecropolis','spawnBestiary','recruitMercenary','activateAffliction',
    'activateKalandra','activateGuardian','drawOnda6','mapBossKitForTier',
    'activeProphecy','vesselDropChance','DELVE_ALIVE_CAP','HEIST_ALIVE_CAP',
    'NECROPOLIS_ALIVE_CAP','KALANDRA_ALIVE_CAP'])
    assert.ok(run.includes(token),'run.js: '+token);
  const runUi=readFileSync(new URL('../src/screens/Run.jsx',import.meta.url),'utf8');
  for(const token of['events?.delve','events?.heist','events?.bestiary',
    'events?.mercenary','events?.kalandra','events?.prophecy'])
    assert.ok(runUi.includes(token),'Run.jsx: '+token);
  const hideout=readFileSync(new URL('../src/screens/Hideout.jsx',import.meta.url),'utf8');
  for(const token of['NAVALI','sealProphecy','activeProphecy'])
    assert.ok(hideout.includes(token),'Hideout.jsx: '+token);
  const menu=readFileSync(new URL('../src/screens/Menu.jsx',import.meta.url),'utf8');
  for(const token of['upgradePantheon','pantheonUpgraded','Divine Vessel'])
    assert.ok(menu.includes(token),'Menu.jsx: '+token);
});
