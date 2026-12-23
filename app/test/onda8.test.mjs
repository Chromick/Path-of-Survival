// Onda 8: S8 afixos tier/tag/peso · S9 metamod/fossil/essence/eldritch ·
// S10 tattoo/runegraft/omen · S17 quests · S22 música · F5 gema por nível ·
// F8 minion defesa/ES/comportamento · F10 atlas/unmaking ·
// V6 estátua · V14 frame árvore · V2 retrato ascendência · V5 profundidade.
import {test} from 'node:test';import assert from 'node:assert';
import {readFileSync,existsSync} from 'node:fs';
import * as E from '../src/engine/engine.js';
import {AFFIX_POOL,affixSide,affixTiersFor,rollAffixPool,rollAffixValue,
  METAMODS,fossilBias,essenceSpec,eldritchSpec,rollEldritchImplicit,
  tattooSpec,runegraftSpec,omenSpec,ACT_QUESTS,questState,musicSpecFor,
  gemLevelCurve,gemDamageFactor,auraAtLevel,minionDefense,applyMinionDamage,
  atlasLayout,atlasRefundable,statueOrbSpec,treeFrameSpec,ascPortraitSpec,
  sceneDepthSpec} from '../src/engine/onda8.js';
import {skillDps,auraTotals} from '../src/engine/sheet.js';
const src=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
const seeded=seed=>()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
function fresh(cls='Witch'){const ch=E.newCharacter('Teste8',cls);
  const shared={currency:{},stashItems:[],maps:[],cards:0,divCards:{},
    uniques:[],gemsSeen:{},flaskStash:[],gemStash:[],jewelStash:[]};
  const save={v:2,characters:[ch],currentId:ch.id,shared};
  E.setSave(save);return{ch,save};}
const wallet=(bag={})=>({count:n=>bag[n]||0,
  spend:(n,v)=>{bag[n]-=v;},bag});

test('S8 pool: prefixo/sufixo, tier por ilvl, tag, peso e teto 3+3',()=>{
  assert.ok(AFFIX_POOL.length>=20);
  assert.equal(affixSide('life'),'prefix');assert.equal(affixSide('resFire'),'suffix');
  assert.ok(affixTiersFor('life',1).every(t=>t.tier>=4),'ilvl baixo sem T1/T2');
  assert.ok(affixTiersFor('life',50).some(t=>t.tier===1),'ilvl alto libera T1');
  const r=rollAffixPool(6,50,{rng:seeded(7),slot:'armor'});
  const sides=Object.values(r.meta).map(m=>m.side);
  assert.ok(sides.filter(x=>x==='prefix').length<=3);
  assert.ok(sides.filter(x=>x==='suffix').length<=3);
  for(const k in r.meta){assert.ok(r.meta[k].tier>=1&&r.meta[k].tier<=5);
    assert.ok(r.meta[k].tags.length);}
  const low=rollAffixValue('life',1,seeded(3));
  const high=rollAffixValue('life',50,seeded(3),{minTier:1});
  assert.ok(high.value>low.value&&high.tier===1);
  const locked=rollAffixPool(4,50,{rng:seeded(9),lockedSides:['prefix']});
  assert.ok(Object.values(locked.meta).every(m=>m.side==='suffix'));
  const {ch}=fresh();const it=E.rollItem(50,'armor','rare');it.identified=true;
  assert.ok(it.affixMeta&&Object.keys(it.affixMeta).length);
  assert.match(E.itemDesc(it,true),/\[T[1-5] · [\d.]+–[\d.]+\] (prefixo|sufixo)/);
});

test('S9 metamod: trava lado no Chaos/Annul, multimod 3 crafted, custo Divine',()=>{
  const {ch}=fresh();const it=E.rollItem(50,'armor','rare');it.identified=true;
  it.affixes={life:40,dmg:10,resFire:12,str:10};
  it.affixMeta={life:{tier:2,side:'prefix',tags:['life']}};
  const w=wallet({'Divine Orb':5});
  assert.equal(E.applyMetamod(it,'prefixes-locked',w).ok,true);
  assert.equal(w.bag['Divine Orb'],3);
  assert.equal(E.applyCurrency('Chaos Orb',it).ok,true);
  assert.equal(it.affixes.life,40,'prefixo travado sobrevive ao Chaos');
  assert.equal(it.affixes.dmg,10);
  for(let i=0;i<8;i++){E.applyCurrency('Orb of Annulment',it);
    assert.equal(it.affixes.life,40,'Annul não toca prefixo travado');}
  assert.match(E.itemDesc(it),/Metamod/);
  const it2=E.rollItem(50,'boots','rare');it2.identified=true;it2.affixes={};
  E.applyMetamod(it2,'multimod',wallet({'Divine Orb':2}));
  const w2=wallet({'Orb of Transmutation':9,'Orb of Alteration':9,'Orb of Alchemy':9});
  for(const id of['life','dmg','crit'])E.applyBenchCraft(it2,id,{},w2);
  assert.equal(it2.craftedAffixes.length,3,'multimod = 3 crafted');
  assert.equal(METAMODS.length,5);
  assert.match(src('screens/Hideout.jsx'),/METAMODS/);
});

test('S9 fossil viés de tag, essence por tier, eldritch dominante',()=>{
  assert.ok(fossilBias('Aberrant Fossil').more.includes('chaos'));
  assert.ok(fossilBias('Pristine Fossil').more.includes('life'));
  const sp=essenceSpec('Deafening Essence of Greed');
  assert.equal(sp.affix,'life');assert.equal(sp.minTier,1);
  assert.equal(essenceSpec('Whispering Essence of Greed').minTier,5);
  const {ch}=fresh();const it=E.rollItem(50,'armor','normal');it.identified=true;
  const r=E.applyCurrency('Deafening Essence of Greed',it);
  assert.equal(r.ok,true);assert.equal(it.rarity,'rare');
  assert.ok(it.affixes.life>=45,'Deafening garante vida alta: '+it.affixes.life);
  assert.equal(it.affixMeta.life.tier,1);
  const it2=E.rollItem(50,'armor','rare');it2.identified=true;
  assert.match(E.applyCurrency('Pristine Fossil',it2).msg,/vida\/regen/);
  assert.equal(it2.rarity,'rare');
  const it3=E.rollItem(50,'armor','rare');it3.identified=true;
  assert.equal(E.applyCurrency('Prime Chaotic Resonator',it3).ok,true);
  assert.equal(eldritchSpec('Exceptional Eldritch Ember').kind,'exarch');
  assert.equal(eldritchSpec('Lesser Eldritch Ichor').side,'suffix');
  assert.ok(rollEldritchImplicit('Grand Eldritch Ichor',50,seeded(5)));
  assert.equal(E.applyCurrency('Exceptional Eldritch Ember',it3).ok,true);
  assert.ok(it3.eldritchImplicit&&it3.eldritchImplicit.side==='prefix');
  const before={...it3.affixes};
  assert.equal(E.applyCurrency('Eldritch Chaos Orb',it3).ok,true);
  for(const k in before)if(affixSide(k)==='prefix')
    assert.equal(it3.affixes[k],before[k],'eldritch chaos preserva dominante');
  assert.equal(E.applyCurrency('Lesser Eldritch Ember',
    E.rollItem(50,'weapon','rare')).ok,false,'eldritch não é em arma');
});

test('S10 tattoo/runegraft permanentes com teto, omen pra próxima run',()=>{
  const {ch}=fresh();
  assert.ok(tattooSpec('Journey Tattoo of the Body').fx.life);
  assert.ok(runegraftSpec('Runegraft of Fury').fx.dmg);
  assert.ok(omenSpec('Omen of Fortune').fx.quantity);
  const life0=E.bonuses(ch).life;
  assert.equal(E.applyCurrency('Journey Tattoo of the Body',null).ok,true);
  assert.ok(E.bonuses(ch).life>life0,'tattoo entra no bonuses');
  assert.equal(E.applyCurrency('Runegraft of Fury',null).ok,true);
  assert.ok(E.bonuses(ch).dmg>=6);
  for(let i=0;i<7;i++)E.applyCurrency('Journey Tattoo of the Mind',null);
  assert.equal(E.applyCurrency('Journey Tattoo of the Soul',null).ok,false,'teto tattoo');
  assert.equal(E.applyCurrency('Omen of Fortune',null).ok,true);
  assert.equal(ch.omen,'Omen of Fortune');
  assert.match(src('engine/run.js'),/P\.omen/);
  const old={name:'Velho',cls:'Witch'};E.migrateChar(old);
  assert.deepEqual(old.tattoos,[]);assert.equal(old.omen,null);
});

test('S17 quests de ato: NPC, recompensa 1 vez, waypoint',()=>{
  const {ch}=fresh();
  assert.equal(ACT_QUESTS.length,10);
  assert.equal(questState(ch,1),'locked');
  assert.equal(E.claimActQuest(ch,1).ok,false);
  ch.actUnlocked=2;assert.equal(questState(ch,1),'claimable');
  const pts=ch.points;const r=E.claimActQuest(ch,1);
  assert.equal(r.ok,true);assert.equal(ch.points,pts+1);
  assert.ok(ch.waypoints.includes('Costa do Crepúsculo'));
  assert.equal(E.claimActQuest(ch,1).ok,false,'1 vez só');
  ch.actUnlocked=3;assert.equal(E.claimActQuest(ch,2).ok,true);
  assert.ok(ch.inventory.some(e=>e.kind==='gem'
    &&e.name==='Added Fire Damage Support'),'quest de gema entrega a gema');
  assert.match(src('screens/Menu.jsx'),/QUESTS DE ATO/);
});

test('S22 música leve por ato/mapa/lab, retuna sem empilhar',()=>{
  const a1=musicSpecFor({kind:'act',act:1}),a10=musicSpecFor({kind:'act',act:10});
  assert.notEqual(a1.root,a10.root);assert.ok(a1.scale.length>=4);
  assert.equal(musicSpecFor({kind:'lab'}).kind,'lab');
  assert.ok(musicSpecFor({kind:'map',tier:16}).tempo>musicSpecFor({kind:'map',tier:1}).tempo);
  const audio=src('engine/audio.js');
  assert.match(audio,/musicSpecFor/);assert.match(audio,/linearRampToValueAtTime/);
  assert.match(src('screens/Run.jsx'),/startAmbient\(sel\)/);
});

test('F5 valor de gema/aura por nível (sheet e run na mesma curva)',()=>{
  assert.equal(gemLevelCurve(1),1);
  assert.ok(gemLevelCurve(10)>gemLevelCurve(5));
  assert.ok(gemDamageFactor(20)>gemDamageFactor(10));
  const det=E.AURAS['Determination'];
  assert.ok(auraAtLevel(det,1).armorInc<det.armorInc,'nv.1 rende menos');
  assert.ok(auraAtLevel(det,20).armorInc>det.armorInc,'nv.20 rende mais');
  assert.equal(auraAtLevel(det,1).reserve,det.reserve,'reserva não muda');
  assert.equal(E.auraInfo('Determination').armorInc,det.armorInc,'catálogo = nv.16');
  const {ch}=fresh();
  const g=ch.loadout[0];
  assert.ok(skillDps(ch,g,{gemLevel:10}).dps>skillDps(ch,g,{gemLevel:1}).dps);
  assert.ok(auraTotals(ch).list.length>=0);
  assert.match(src('engine/run.js'),/gemDamageFactor/);
  assert.match(src('engine/run.js'),/auraInfo\(g\.active,g\.level/);
});

test('F8 minion: defesa/ES/resistência e comportamento por tipo',()=>{
  const spec=minionDefense('spectre',10),golem=minionDefense('golem',10);
  assert.equal(spec.behavior,'ranged');assert.ok(spec.esPct>0);
  assert.equal(golem.behavior,'guard');assert.ok(golem.armor>spec.armor);
  assert.equal(minionDefense('skitterbot').behavior,'kite');
  const st=E.entityStats('spectre',10,500);
  assert.ok(st.maxes>0&&st.defense&&st.behavior==='ranged');
  const ent={kind:'golem',hp:1000,maxhp:1000,es:100,maxes:100,
    defense:minionDefense('golem',10)};
  const hit=applyMinionDamage(ent,200,'fire',{type:'spell',rng:()=>0.99});
  assert.ok(hit.absorbed>0,'ES absorve antes da vida');
  assert.ok(ent.hp>900,'resistência+ES seguram o golpe');
  const chaos={kind:'spectre',hp:500,maxhp:500,es:200,maxes:200,
    defense:minionDefense('spectre',10)};
  const chit=applyMinionDamage(chaos,200,'chaos',{type:'spell',rng:()=>0.99});
  assert.equal(chit.absorbed,0,'caos ignora ES');
  const evasive={kind:'skitterbot',hp:100,maxhp:100,es:0,
    defense:minionDefense('skitterbot',20)};
  assert.equal(applyMinionDamage(evasive,100,'physical',{rng:()=>0}).evaded,true);
  assert.match(src('engine/run.js'),/applyMinionDamage\(target/);
  assert.match(src('engine/run.js'),/beh==='kite'/);
});

test('F10 atlas: layout SVG, pontos por tier, unmaking refunde folha',()=>{
  const layout=atlasLayout(E.ATLAS_NODES);
  assert.equal(layout.length,E.ATLAS_NODES.length);
  assert.ok(layout.every(n=>n.x>=0&&n.x<=100&&n.y>=0&&n.y<=100));
  const {ch}=fresh();ch.mapsUnlocked=true;
  ch.atlas={points:2,allocated:[],completedTiers:[1,2]};
  assert.equal(E.allocateAtlas(ch,'q1'),true);
  assert.equal(E.allocateAtlas(ch,'q2'),true);
  assert.equal(atlasRefundable(ch.atlas.allocated,E.ATLAS_NODES,'q1'),false,
    'q2 depende de q1');
  assert.equal(E.refundAtlasPoint(ch,'q1').ok,false);
  const r=E.applyCurrency('Orb of Unmaking',null);
  assert.equal(r.ok,true);assert.deepEqual(ch.atlas.allocated,['q1']);
  assert.match(src('screens/Menu.jsx'),/atlasGraph/); // Onda 9: gráfico completo substituiu o SVG simples
  assert.doesNotMatch(src('screens/Menu.jsx'),/Respec do Atlas \(grátis\)/);
});

test('V6/V14/V2/V5 specs visuais + assets existem + integração nas telas',()=>{
  assert.equal(statueOrbSpec('life').side,'left');
  assert.equal(statueOrbSpec('mana').side,'right');
  for(const k of['life','mana'])
    assert.ok(existsSync(new URL('../public/sprites/statue-'+k+'.webp',import.meta.url)),k);
  assert.match(src('components/ui.jsx'),/StatueOrb/);
  assert.match(src('screens/Run.jsx'),/StatueOrb kind="life"/);
  const frame=treeFrameSpec('notable','allocated');
  assert.equal(frame.ring,'#e8c877');assert.ok(frame.orbitRings.length===3);
  assert.match(src('screens/Tree.jsx'),/treeFrameSpec\('group'/);
  const asc=ascPortraitSpec('Necromancer','Witch');
  assert.equal(asc.src,'/sprites/asc-necromancer.webp');
  assert.ok(existsSync(new URL('../public/sprites/asc-necromancer.webp',import.meta.url)));
  assert.notEqual(ascPortraitSpec('Juggernaut').color,asc.color,'cor distinta por ascendência');
  assert.match(src('components/ui.jsx'),/ascPortraitSpec/);
  assert.match(src('screens/Tree.jsx'),/ASC_ART/);
  const depth=sceneDepthSpec({kind:'act',act:3},'alta');
  assert.ok(depth.parallax<1&&depth.edgeTiles>0&&depth.propShadow);
  assert.ok(sceneDepthSpec({kind:'act',act:3},'baixa').edgeTiles<depth.edgeTiles);
  assert.match(src('engine/run.js'),/sceneDepthSpec\(runSel,perf\.quality\)/);
});
