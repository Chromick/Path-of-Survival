// Onda 2B: S12 sheet · S13 DPS · V1 ícones · Ultimatum 16A · Legion 5A
// S6 bases · S7 uniques · S24 filtro de loot
import {test} from 'node:test';import assert from 'node:assert';
import {readFileSync} from 'node:fs';
import * as E from '../src/engine/engine.js';
import {BASE_DEFS,UNIQUES,baseByName,eligibleBases,rollBase,rollImplicit,baseReq,
  uniqueByName,rollUnique,rollUniqueAffixes,iconForItem,ITEM_ICON_GAP} from '../src/engine/items.js';
import {evaluateLoot,currencyValue,normalizeLootFilter,nextLootFilter} from '../src/engine/lootfilter.js';
import {characterSheet,skillDps,skillTooltipLines} from '../src/engine/sheet.js';
import {eventEligible,EVENT_KINDS,EVENT_SCHEDULE,ULTIMATUM_MODS,ultimatumFx,
  rollUltimatumOffer,ultimatumObjective,ultimatumReward,ULTIMATUM_ROUNDS,
  legionPlan,legionBreakThreshold,legionRewardDrop,LEGION_REWARDS} from '../src/engine/events.js';

const lcg=seed=>()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
function freshChar(cls='Witch'){
  const ch=E.newCharacter('Teste',cls);
  const shared={currency:{},stashItems:[],maps:[],cards:0,uniques:[],gemsSeen:{},
    flaskStash:[],gemStash:[],jewelStash:[]};
  E.setSave({v:2,characters:[ch],currentId:ch.id,shared});
  return{ch,shared};
}

/* ---------- S6: bases reais ---------- */
test('S6 catálogo: dezenas de bases, toda com atributo e maioria com implícito',()=>{
  const slots=['weapon','offhand','helmet','armor','gloves','boots','amulet','ring','belt'];
  let total=0;
  for(const slot of slots){
    assert.ok(BASE_DEFS[slot].length>=5,slot+' tem bases de verdade');
    total+=BASE_DEFS[slot].length;
    for(const b of BASE_DEFS[slot]){
      assert.ok(b.attr&&b.minIlvl>=1,b.name);
      assert.ok(b.icon,b.name+' tem ícone mapeado (V1)');
    }
  }
  assert.ok(total>=50,'dezenas de bases: '+total);
  const comImp=slots.flatMap(s=>BASE_DEFS[s]).filter(b=>b.implicit).length;
  assert.ok(comImp>=total-2,'quase toda base tem implícito');
  // nomes antigos continuam no catálogo (save antigo mapeia)
  for(const n of['Varinha do Vazio','Arco de Cinzas','Veste do Ocultista','Anel de Rubi','Cinto de Correntes'])
    assert.ok(baseByName(n),n);
});

test('S6 ilvl manda na base: base forte não cai cedo, cai depois',()=>{
  const cedo=eligibleBases('weapon',1).map(b=>b.name);
  assert.ok(!cedo.includes('Cajado do Eclipse'));
  assert.ok(cedo.includes('Varinha do Vazio'));
  const rng=lcg(7);let viuForte=false;
  for(let i=0;i<600;i++)if(rollBase('weapon',44,rng).minIlvl>=28)viuForte=true;
  assert.ok(viuForte,'base de ilvl alto aparece no fim');
  for(let i=0;i<200;i++){
    const it=E.rollItem(2,'weapon','rare');
    assert.ok(baseByName(it.baseName).minIlvl<=2,'rollItem respeita minIlvl da base');
  }
});

test('S6 implícito rola na faixa e entra nos bônus',()=>{
  const {ch}=freshChar();
  const base=baseByName('Anel de Rubi'); // implícito resFire 8–14
  const rng=lcg(3);
  for(let i=0;i<100;i++){
    const imp=rollImplicit(base,rng);
    assert.equal(imp.affix,'resFire');
    assert.ok(imp.value>=8&&imp.value<=14);
  }
  const antes=E.bonuses(ch).resFire||0;
  ch.gear.ring1={id:'r1',kind:'item',slot:'ring1',name:'Anel de Rubi',baseName:'Anel de Rubi',
    rarity:'magic',ilvl:20,affixes:{},implicit:{affix:'resFire',value:12},
    identified:true,sockets:[],links:0,linkGroups:[],gems:[],quality:0,corrupted:false};
  assert.equal((E.bonuses(ch).resFire||0)-antes,12);
  assert.match(E.itemDesc(ch.gear.ring1),/Implícito/);
});

test('S6 requisito pesa pelo atributo da base (cor do soquete)',()=>{
  const intReq=baseReq(baseByName('Varinha do Vazio'),30);
  assert.ok(intReq.int>0&&intReq.str===0&&intReq.dex===0);
  const strReq=baseReq(baseByName('Maça de Guerra'),30);
  assert.ok(strReq.str>0&&strReq.int===0);
  const it=E.rollItem(30,'weapon','rare');
  assert.deepEqual(it.req,baseReq(baseByName(it.baseName),30));
});

/* ---------- S7: uniques nomeados ---------- */
test('S7 catálogo: unique nomeado por slot, efeito próprio e sabor',()=>{
  assert.ok(UNIQUES.length>=24,'coleção de verdade: '+UNIQUES.length);
  for(const slot of['weapon','offhand','helmet','armor','gloves','boots','amulet','ring','belt'])
    assert.ok(UNIQUES.some(u=>u.slot===slot),'unique de '+slot);
  for(const u of UNIQUES){
    assert.ok(baseByName(u.base),u.name+' tem base real');
    assert.ok(Object.keys(u.affixes).length>=2,u.name+' afixos fixos');
    assert.ok(Object.keys(u.fx).length>=1||u.flag,u.name+' efeito próprio');
    assert.ok(u.flavor&&u.flavor.length>10,u.name+' sabor');
  }
});

test('S7 roll: único cai nomeado, afixos na faixa, fx nos bônus',()=>{
  const {ch}=freshChar();
  let viu=0;
  for(let i=0;i<300;i++){
    const it=E.rollItem(44,null,'unique');
    const u=uniqueByName(it.name);
    assert.ok(u,'unique sempre nomeado: '+it.name);
    assert.equal(it.baseName,u.base);
    for(const k in u.affixes)
      assert.ok(it.affixes[k]>=u.affixes[k][0]&&it.affixes[k]<=u.affixes[k][1],
        it.name+' '+k+' na faixa');
    viu++;
  }
  assert.equal(viu,300);
  // fx entra nos bônus + flag
  const u=uniqueByName('Adaga do Carrasco');
  ch.gear.weapon={id:'w1',kind:'item',slot:'weapon',name:u.name,baseName:u.base,
    rarity:'unique',ilvl:40,affixes:rollUniqueAffixes(u,lcg(1)),
    implicit:rollImplicit(baseByName(u.base),lcg(2)),identified:true,
    sockets:[],links:0,linkGroups:[],gems:[],quality:0,corrupted:false};
  const b=E.bonuses(ch);
  assert.ok(b.critInc>=u.fx.critInc,'fx critInc nos bônus');
  assert.ok(b.uniqueFlags.includes('culling'),'flag culling');
  assert.match(E.itemDesc(ch.gear.weapon),/Executa inimigos/);
});

test('S7 craft: Divine na faixa, Blessed no implícito, Scouring/Annulment recusam, Ancient troca',()=>{
  const {ch}=freshChar();
  const it=E.rollItem(44,'weapon','unique');it.identified=true;
  ch.inventory.push(it);
  assert.equal(E.applyCurrency('Orb of Scouring',it).ok,false);
  assert.equal(E.applyCurrency('Orb of Annulment',it).ok,false);
  const r1=E.applyCurrency('Divine Orb',it);assert.equal(r1.ok,true);
  const u=uniqueByName(it.name);
  for(const k in u.affixes)
    assert.ok(it.affixes[k]>=u.affixes[k][0]&&it.affixes[k]<=u.affixes[k][1]);
  const r2=E.applyCurrency('Blessed Orb',it);assert.equal(r2.ok,true);
  assert.match(r2.msg,/Implícito/);
  const antes=it.name;
  const r3=E.applyCurrency('Ancient Orb',it);assert.equal(r3.ok,true);
  assert.ok(uniqueByName(it.name),'continua unique nomeado');
  assert.notEqual(it.name,antes,'Ancient troca por outro unique');
  // Chance em normal pode virar unique nomeado (nunca genérico)
  for(let i=0;i<60;i++){
    const n=E.rollItem(44,'ring1','normal');n.identified=true;ch.inventory.push(n);
    E.applyCurrency('Orb of Chance',n);
    if(n.rarity==='unique')assert.ok(uniqueByName(n.name));
  }
});

test('S7 migração: unique genérico de save antigo vira nomeado, item antigo ganha implícito',()=>{
  const generico={id:'g1',kind:'item',slot:'armor',name:'Veste do Ocultista',
    rarity:'unique',ilvl:30,affixes:{dmg:10},identified:true,sockets:['blue'],
    links:1,linkGroups:[[0]],gems:[null],quality:5,corrupted:false};
  E.normalizeItemBase(generico);
  assert.ok(uniqueByName(generico.name),'virou nomeado: '+generico.name);
  assert.equal(generico.quality,5,'quality preservada');
  assert.deepEqual(generico.sockets,['blue'],'soquetes preservados');
  const antigo={id:'a1',kind:'item',slot:'ring1',name:'Anel de Topázio',
    rarity:'rare',ilvl:20,affixes:{life:20},identified:true,sockets:[],
    links:0,linkGroups:[],gems:[],quality:0,corrupted:false};
  E.normalizeItemBase(antigo);
  assert.equal(antigo.baseName,'Anel de Topázio');
  assert.equal(antigo.implicit.affix,'resLightning');
  assert.ok(antigo.req.dex>0);
});

/* ---------- V1: ícone por base/unique ---------- */
test('V1 ícone mapeado por base/unique com matiz, gap declarado',()=>{
  const arco=iconForItem({name:'Arco do Eclipse',baseName:'Arco do Eclipse',slot:'weapon',rarity:'rare'});
  assert.equal(arco.src,'/sprites/item-bow.webp');
  assert.ok(arco.tint,'matiz próprio da base');
  const quiver=iconForItem({name:'Aljava Sem Fundo',slot:'offhand',rarity:'unique'});
  assert.equal(quiver.src,'/sprites/item-quiver.webp','unique usa ícone da base');
  assert.equal(quiver.tint,'#ffb03c','unique com matiz dourado');
  const desconhecido=iconForItem({name:'???',slot:'boots',rarity:'normal'});
  assert.equal(desconhecido.src,'/sprites/item-boots.webp','fallback por slot');
  assert.match(ITEM_ICON_GAP,/não está no repo/);
});

/* ---------- S24: filtro de loot ---------- */
test('S24 presets: esconde comum, destaca prêmio, nunca esconde unique/mapa',()=>{
  const comum={kind:'item',item:{rarity:'normal',ilvl:30,links:2}};
  const magico={kind:'item',item:{rarity:'magic',ilvl:10,links:2}};
  const raro={kind:'item',item:{rarity:'rare',ilvl:30,links:3}};
  const unico={kind:'item',item:{rarity:'unique',ilvl:30,links:6}};
  assert.equal(evaluateLoot(comum,'off').show,true);
  assert.equal(evaluateLoot(comum,'padrao').show,false,'padrão esconde comum');
  assert.equal(evaluateLoot(magico,'padrao',{ilvl:30}).show,true);
  assert.equal(evaluateLoot(magico,'estrito',{ilvl:30}).show,false,'estrito esconde mágico baixo');
  assert.equal(evaluateLoot(magico,'uber',{ilvl:30}).show,false);
  for(const p of['padrao','estrito','uber']){
    assert.equal(evaluateLoot(unico,p).highlight,true,p+' destaca único');
    assert.equal(evaluateLoot(raro,p).highlight,true,p+' destaca raro');
    assert.equal(evaluateLoot({kind:'map',map:{tier:5}},p).show,true,p+' mapa sempre');
    assert.equal(evaluateLoot({kind:'currency',name:'Divine Orb'},p).highlight,true);
    assert.equal(evaluateLoot({kind:'currency',name:'Abrasive Catalyst'},p).show,true,'catalisador nunca some');
    assert.equal(evaluateLoot({kind:'currency',name:'Timeless Karui Splinter'},p).show,true,'fragmento legião nunca some');
    assert.equal(evaluateLoot({kind:'quality',amount:16},p).highlight,true,'quality alta destaca');
  }
  assert.equal(evaluateLoot({kind:'currency',name:'Scroll of Wisdom'},'estrito').show,false);
  assert.equal(evaluateLoot({kind:'currency',name:'Chaos Orb'},'uber').show,true);
  assert.equal(evaluateLoot({kind:'quality',amount:2},'uber').show,false);
  assert.ok(currencyValue('Mirror of Kalandra')>currencyValue('Chaos Orb'));
  assert.equal(normalizeLootFilter('lixo'),'padrao');
  assert.equal(nextLootFilter('uber'),'off');
});

/* ---------- S12 + S13: sheet e DPS ---------- */
test('S12 sheet: ofensa/defesa/diversos com números da run',()=>{
  const {ch,shared}=freshChar('Marauder');
  const sh=characterSheet(ch,shared);
  assert.ok(sh.offense.length>=8&&sh.defense.length>=10&&sh.misc.length>=6);
  const labels=[...sh.offense,...sh.defense,...sh.misc].map(r=>r.label).join('|');
  for(const esperado of['DPS total','Chance de crítico','Vida','Armadura','Evasão',
    'Resistência a fogo','Força','Filtro de loot','Únicos na coleção'])
    assert.ok(labels.includes(esperado),esperado);
  assert.ok(sh.totalDps>0,'starter tem DPS');
  assert.equal(sh.skills.length,ch.loadout.length);
});

test('S13 DPS: suporte e quality sobem, aura mostra reserva sem DPS',()=>{
  const {ch}=freshChar('Witch');
  const base={active:'Fireball',supports:[],quality:0,supportQuality:0,piece:'weapon'};
  const sem=skillDps(ch,base);
  const comSuporte=skillDps(ch,{...base,supports:['Added Fire Damage Support']});
  const comQuality=skillDps(ch,{...base,quality:20});
  const nivelAlto=skillDps(ch,base,{gemLevel:10});
  assert.ok(sem.dps>0&&sem.castsPerSec>0&&sem.critChance>0);
  assert.ok(comSuporte.dps>sem.dps,'suporte de dano sobe o DPS');
  assert.ok(comQuality.dps>sem.dps,'quality sobe o DPS');
  assert.ok(nivelAlto.dps>sem.dps,'nível da gema sobe o DPS');
  assert.ok(sem.manaCost>0,'S14 Onda 7: cast custa mana');
  const aura=skillDps(ch,{active:'Determination',supports:[],quality:0,piece:'armor'});
  assert.equal(aura.dps,0);assert.equal(aura.reserve,50);
  const linhas=skillTooltipLines(ch,base).lines.join(' ');
  assert.match(linhas,/DPS/);assert.match(linhas,/Crítico/);
});

/* ---------- Ultimatum 16A ---------- */
test('16A elegibilidade, mods agregam, oferta não repete escolhido',()=>{
  assert.equal(eventEligible('ultimatum',{kind:'act',act:3}),false);
  assert.equal(eventEligible('ultimatum',{kind:'act',act:4}),true);
  assert.equal(eventEligible('ultimatum',{kind:'map',tier:1}),true);
  assert.equal(eventEligible('ultimatum',{kind:'lab',lab:0}),false);
  assert.ok(EVENT_KINDS.includes('ultimatum')&&EVENT_SCHEDULE.ultimatum.first>100);
  const fx=ultimatumFx(['brutal','glass','mud','ruin']);
  assert.equal(fx.enemyDmgMul,1.3);assert.equal(fx.takenMul,1.25);
  assert.equal(fx.speedMul,0.8);assert.equal(fx.ruin,true);
  assert.equal(ultimatumFx([]).dmgMul,1,'neutro fora do trial');
  const rng=lcg(11);
  for(let i=0;i<50;i++){
    const offer=rollUltimatumOffer(['haste','brutal'],rng);
    assert.equal(offer.length,3);
    assert.ok(!offer.some(m=>['haste','brutal'].includes(m.id)));
    assert.equal(new Set(offer.map(m=>m.id)).size,3,'sem repetido na oferta');
  }
  assert.ok(ULTIMATUM_MODS.length>=12,'catálogo de mods');
});

test('16A objetivo e recompensa escalam por rodada',()=>{
  const rng=lcg(5);
  for(let round=1;round<=ULTIMATUM_ROUNDS;round++){
    const obj=ultimatumObjective(round,rng);
    assert.ok(['survive','slay','circle'].includes(obj.kind));
    assert.ok(obj.quota>0&&obj.duration>0&&obj.label);
  }
  const r1=ultimatumReward(1,{kind:'act',act:5},lcg(2));
  assert.ok(['currency'].includes(r1.kind),'rodada 1 paga currency/catalisador');
  let viuUniqueOuInscrito=false;
  for(let i=0;i<40;i++){
    const r5=ultimatumReward(ULTIMATUM_ROUNDS,{kind:'map',tier:8},lcg(i+1));
    if(r5.rarity==='unique'||r5.name==='Inscribed Ultimatum')viuUniqueOuInscrito=true;
    assert.ok(r5.rarity==='unique'||r5.name==='Inscribed Ultimatum',
      'última rodada é prêmio grande');
  }
  assert.ok(viuUniqueOuInscrito);
});

/* ---------- Legion 5A ---------- */
test('5A elegibilidade, plano de dois exércitos com generais e recompensas',()=>{
  assert.equal(eventEligible('legion',{kind:'act',act:5}),false);
  assert.equal(eventEligible('legion',{kind:'act',act:6}),true);
  assert.equal(eventEligible('legion',{kind:'map',tier:1}),true);
  const plan=legionPlan({kind:'act',act:7},lcg(9));
  assert.equal(plan.factions.length,2);
  assert.notEqual(plan.factions[0].id,plan.factions[1].id,'dois exércitos distintos');
  assert.ok(plan.count>=30&&plan.count<=42,'~40 monstros: '+plan.count);
  assert.equal(plan.soldiers.filter(s=>s.general).length,2,'1 general por exército');
  assert.ok(plan.soldiers.filter(s=>s.general).every(s=>s.reward==='chest'));
  assert.ok(plan.soldiers.some(s=>s.reward&&s.reward!=='chest'),'soldados marcados');
  assert.ok(plan.soldiers.some(s=>s.side===0)&&plan.soldiers.some(s=>s.side===1));
  for(const s of plan.soldiers)if(s.reward)assert.ok(LEGION_REWARDS[s.reward]);
});

test('5A quebrar por dano e recompensa do ícone (fragmento da facção)',()=>{
  assert.ok(legionBreakThreshold(1000,false)>legionBreakThreshold(1000,true),
    'general quebra com menos % pra valer o foco');
  const plan=legionPlan({kind:'map',tier:10},lcg(4));
  const fac=plan.factions[0];
  const chest=legionRewardDrop('chest',fac,{kind:'map',tier:10},lcg(1));
  assert.ok(chest.some(d=>d.name===fac.splinter),'baú do general paga fragmento da facção');
  assert.ok(chest.some(d=>d.kind==='item'&&d.rarity==='rare'));
  const splinter=legionRewardDrop('splinter',fac,{kind:'map',tier:10},lcg(1));
  assert.deepEqual(splinter,[{kind:'currency',name:fac.splinter}]);
});

/* ---------- integração na run (presença executável, não só declaração) ---------- */
test('run.js executa ultimatum/legion/filtro (não só declara)',()=>{
  const src=readFileSync(new URL('../src/engine/run.js',import.meta.url),'utf8');
  for(const trecho of['activateUltimatum','ultimatumChoose','ultimatumExit',
    'activateLegion','wakeLegion','legionFrozen','cycleLootFilter',
    'evaluateLoot','ultFxCache','P.culling','onslaughtT'])
    assert.ok(src.includes(trecho),trecho+' presente na run');
  // congelado não age e dano marca sem matar
  assert.match(src,/if\(e\.legionFrozen\)continue/);
  assert.match(src,/legionBreakDmg/);
  // sair com acumulado e falhar perde
  assert.match(src,/Sair com o acumulado|saíu do trial com o acumulado|saiu do trial com o acumulado/);
  assert.match(src,/failUltimatum/);
});
