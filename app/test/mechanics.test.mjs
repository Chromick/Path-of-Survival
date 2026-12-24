// Testes das fórmulas de mecânica (node --test app/test/)
import {test} from 'node:test';import assert from 'node:assert';
import {armorReduction,evadeChance,defenses,FLASK_DEFS} from '../src/engine/engine.js';
test('armadura fórmula PoE cap 90%',()=>{
  assert.equal(armorReduction(0,100),0);
  assert.ok(Math.abs(armorReduction(500,100)-0.5)<1e-9); // 500/(500+500)
  assert.ok(armorReduction(100000,10)<=0.90);
  assert.ok(armorReduction(1000,10)>armorReduction(1000,500)); // golpe fraco reduz mais
});
test('evasão vs precisão cap 95%',()=>{
  assert.equal(evadeChance(0,500),0);
  assert.ok(evadeChance(5000,500)>evadeChance(5000,2000));
  assert.ok(evadeChance(1e9,100)<=0.95);
});
test('frascos: pool/custo/duração',()=>{
  assert.equal(FLASK_DEFS.length,5);
  for(const f of FLASK_DEFS){assert.ok(f.max>=f.useCost);assert.ok(f.useCost>0);}
  assert.ok(FLASK_DEFS[2].duration>0&&FLASK_DEFS[3].duration>0&&FLASK_DEFS[4].duration>0);
});
import {bonuses} from '../src/engine/engine.js';
test('crítico: chance/multiplicador calculados',()=>{
  const ch={cls:'Witch',gear:{weapon:{slot:'weapon',name:'Varinha do Vazio',identified:true,affixes:{crit:9,critMulti:25},ilvl:10}},passives:[],asc:null,ascPoints:0};
  const d=defenses(ch);
  assert.ok(d.critChance>7&&d.critChance<=100); // base varinha 7% aumentada pelo afixo
  assert.equal(d.critMulti,175); // 150 base + 25
});
import {auraInfo} from '../src/engine/engine.js';
test('auras: reserva e efeito',()=>{
  assert.equal(auraInfo('Determination').reserve,50);
  assert.equal(auraInfo('Herald of Ash').reserve,25);
  assert.ok(auraInfo('Purity of Elements').res>0);
  assert.equal(auraInfo('Fireball'),null);
});
import {entityKindForGem,entityStats} from '../src/engine/engine.js';
test('entidades: tipo por gema e stats com vida/cap',()=>{
  assert.equal(entityKindForGem('Raise Zombie'),'zombie');
  assert.equal(entityKindForGem('Summon Skeletons'),'skeleton');
  assert.equal(entityKindForGem('Summon Stone Golem'),'golem');
  assert.equal(entityKindForGem('Holy Flame Totem'),'totem');
  assert.equal(entityKindForGem('Fire Trap'),'trap');
  const z=entityStats('zombie',5,300,{}),sk=entityStats('skeleton',5,300,{});
  assert.ok(z.maxhp>sk.maxhp&&z.cap<sk.cap);
  assert.ok(entityStats('zombie',5,300,{minionLife:1.45}).maxhp>z.maxhp);
  assert.ok(entityStats('totem',1,200,{minionCount:1}).cap===2);
});
import {rollMapItem,mapFx,atlasBonuses,canAllocateAtlas} from '../src/engine/engine.js';
test('mapas: mods rolados e fx risco/recompensa',()=>{
  const white=rollMapItem(1,'normal');assert.equal(white.mods.length,0);
  const rare=rollMapItem(16,'rare');assert.ok(rare.mods.length>=3&&rare.mods.length<=5);
  const fx=mapFx(['life','dmg','minusres']);
  assert.equal(fx.enemyLife,40);assert.equal(fx.enemyDmg,30);assert.equal(fx.minusRes,15);
  assert.ok(fx.quantity>0);
});
test('atlas: pontos, requisito e bônus',()=>{
  const ch={atlas:{points:1,allocated:[],completedTiers:[1]}};
  assert.ok(canAllocateAtlas(ch,'q1'));assert.ok(!canAllocateAtlas(ch,'q2'));
  ch.atlas.allocated.push('q1');assert.equal(atlasBonuses(ch).quantity,8);
  assert.ok(!canAllocateAtlas(ch,'r1')); // sem ponto livre
});
import {PANTHEON,pantheonFx,pantheonUnlocked,LABS,labUnlocked,ascPointsOf,migrateChar} from '../src/engine/engine.js';
test('panteão: desbloqueio por ato e fx',()=>{
  const ch={actUnlocked:9,pantheon:{major:'solaris',minor:'tukohama'}};
  assert.ok(pantheonUnlocked(ch,PANTHEON.find(g=>g.id==='solaris')));
  assert.equal(pantheonFx(ch).resFire,20);
  assert.ok(!pantheonUnlocked({actUnlocked:3},PANTHEON.find(g=>g.id==='solaris')));
});
test('labirinto: pontos de ascendência e migração compatível',()=>{
  assert.ok(!labUnlocked({actUnlocked:3},0));assert.ok(labUnlocked({actUnlocked:4},0));
  assert.equal(ascPointsOf({labDone:[true,true,false,false]}),4);
  const old=migrateChar({cls:'Witch',charXP:0,level:1,ascPoints:4,loadout:[],gemBag:[],gear:{},passives:[],flasks:[]});
  assert.deepEqual(old.labDone,[true,true,false,false]);assert.equal(old.ascPoints,4);
  const fresh=migrateChar({cls:'Witch',charXP:0,level:1,loadout:[],gemBag:[],gear:{},passives:[],flasks:[],labDone:[false,false,false,false]});
  assert.equal(fresh.ascPoints,0);
});
import {applyBenchCraft,vendorRecipeReward,buyVendor} from '../src/engine/engine.js';
test('bancada: custo, 1 crafted por item, substitui',()=>{
  const cur={'Orb of Transmutation':5,'Orb of Alteration':5};
  const it={slot:'armor',name:'Cota de Ossos',rarity:'rare',ilvl:20,identified:true,affixes:{dmg:10},sockets:[],links:0};
  assert.ok(applyBenchCraft(it,'life',cur).ok);
  assert.ok(it.affixes.life>0&&it.craftedAffix==='life');
  assert.ok(applyBenchCraft(it,'resFire',cur).ok);
  assert.equal(it.affixes.life,undefined); // crafted anterior saiu
  assert.ok(it.affixes.resFire>0);
  assert.ok(!applyBenchCraft(it,'dmg',cur).ok); // já tem natural
  assert.ok(!applyBenchCraft({...it,corrupted:true},'life',cur).ok);
});
test('vendor: receitas RGB/qualidade/3 iguais/conjunto e compra',()=>{
  const rgb={slot:'weapon',name:'Arco de Cinzas',rarity:'magic',quality:20,sockets:['red','green','blue'],links:3,affixes:{}};
  const r=vendorRecipeReward([rgb,{...rgb},{...rgb}]);
  assert.equal(r.reward['Chromatic Orb'],3);
  assert.ok(r.reward["Blacksmith's Whetstone"]>=1); // 60% qualidade total
  assert.ok(r.reward['Orb of Alchemy']>=1); // 3 iguais mágicos
  const shared={currency:{'Chaos Orb':2},maps:[]};
  const buyer={actUnlocked:11,inventory:[],overflow:[]};
  const buy=buyVendor(shared,buyer,'map1');
  assert.ok(buy.ok&&shared.maps.length===0&&shared.currency['Chaos Orb']===1);
  assert.equal(buyer.inventory.filter(e=>e.kind==='map').length,1); // compra cai no inventário, não no baú
});

import {ENEMY_TUNING,enemyDamageMul,enemySpeedMul,timeToDieSurrounded,createSpatialGrid} from '../src/engine/engine.js';
test('dificuldade: dano escala com ato/mapa (antes não escalava)',()=>{
  assert.equal(enemyDamageMul(1,0),1); // Ato 1
  assert.ok(Math.abs(enemyDamageMul(5,0)-2.52)<1e-9); // Ato 5
  assert.ok(Math.abs(enemyDamageMul(10,0)-4.42)<1e-9); // Ato 10
  assert.ok(enemyDamageMul(17.7,0)>7); // Mapa T11
  assert.ok(ENEMY_TUNING.boss.dmg*enemyDamageMul(17.7,0)>280); // chefe T11 bate ~294 bruto
  assert.ok(enemySpeedMul(10)>enemySpeedMul(1));
});
test('cercado parado morre rápido (antes: gate global de 0,5s salvava)',()=>{
  // Ato 1, char novo: 130 HP, armadura 60, res 0, 8 chasers em contato
  const hit=(raw,share,armor,res)=>{const phys=raw*(1-share);
    return phys*(1-armorReduction(armor,phys))+raw*share*(1-res/100);};
  const antes=timeToDieSurrounded({hp:130,hitDamage:hit(9,0.25,60,0),attackers:8,atkCd:1,globalGate:0.5});
  const agora=timeToDieSurrounded({hp:130,hitDamage:hit(ENEMY_TUNING.chaser.dmg,0.25,60,0),attackers:8,atkCd:ENEMY_TUNING.chaser.atkCd});
  assert.ok(antes>10,`antes ${antes}s`); // tankava parado
  assert.ok(agora>1.5&&agora<4,`agora ${agora}s`); // desafiador, justo se mexer/matar
  // Ato 5 pós-Kitava, res baixa (10%): pune como no PoE
  const ato5=timeToDieSurrounded({hp:380,hitDamage:hit(ENEMY_TUNING.chaser.dmg*enemyDamageMul(5,0),0.45,300,10),attackers:8,atkCd:1});
  assert.ok(ato5<5,`ato5 ${ato5}s`);
});
test('spatial grid: query e nearest só no raio',()=>{
  const g=createSpatialGrid(128);
  const es=Array.from({length:290},(_,i)=>({x:(i%29)*90-1200,y:Math.floor(i/29)*110-500,r:15,hp:10}));
  es.forEach(e=>g.insert(e));
  let n=0;g.query(0,0,150,()=>n++);
  assert.ok(n>0&&n<40,`query visitou ${n} de 290`);
  const near=g.nearest(0,0,600);
  assert.ok(near&&Math.hypot(near.x,near.y)<200);
  g.clear();let m=0;g.query(0,0,5000,()=>m++);assert.equal(m,0);
});

import {INV_CAP,addToInventory,depositEntry,depositCurrency,withdrawCurrency,spendCurrency,currencyTotal,equipItem,unequipItem,socketGem,unsocketGem,syncLoadout,migrateChar as migrate2} from '../src/engine/engine.js';
test('inventário: loot empilha, grade cheia vai pra fila e volta ao liberar',()=>{
  const ch={inventory:[],overflow:[],gear:{}};
  addToInventory(ch,{kind:'currency',name:'Chaos Orb',count:2});
  addToInventory(ch,{kind:'currency',name:'Chaos Orb',count:3});
  assert.equal(ch.inventory.length,1);assert.equal(ch.inventory[0].count,5);
  // grade 12x5 = 60 CÉLULAS (encaixe PoE): anel 1x1 enche célula a célula
  for(let i=0;i<INV_CAP-1;i++)addToInventory(ch,{kind:'item',id:'i'+i,slot:'ring1',name:'Anel',sockets:[],gems:[]});
  assert.equal(ch.inventory.length,INV_CAP);
  const r=addToInventory(ch,{kind:'item',id:'extra',slot:'ring1',name:'Anel',sockets:[],gems:[]});
  assert.equal(r.where,'overflow');assert.equal(ch.overflow.length,1);
  addToInventory(ch,{kind:'currency',name:'Chaos Orb',count:1}); // stack existente recebe mesmo cheio
  assert.equal(ch.inventory[0].count,6);
  const shared={currency:{},maps:[],stashItems:[],gemStash:[]};
  assert.equal(depositCurrency(shared,ch,'Chaos Orb'),6);
  assert.equal(shared.currency['Chaos Orb'],6);
  assert.equal(ch.inventory.length,INV_CAP); // fila entrou sozinha
  assert.equal(ch.overflow.length,0);
  assert.equal(withdrawCurrency(shared,ch,'Chaos Orb',2),2);
  assert.equal(currencyTotal(shared,ch,'Chaos Orb'),6);
  assert.ok(spendCurrency(shared,ch,'Chaos Orb',3)); // gasta inventário primeiro
  assert.equal(currencyTotal(shared,ch,'Chaos Orb'),3);
});
test('equipar/desequipar e soquetar gema com cor, troca e remoção',()=>{
  const wand={kind:'item',id:'w1',slot:'weapon',name:'Varinha do Vazio',rarity:'magic',ilvl:5,identified:true,affixes:{},sockets:['blue','white'],links:2,gems:[null,null]};
  const ch={cls:'Witch',inventory:[wand],overflow:[],gear:{},loadout:[]};
  addToInventory(ch,{kind:'gem',name:'Fireball',gemKind:'active',level:3,quality:5,count:1});
  addToInventory(ch,{kind:'gem',name:'Added Fire Damage Support',gemKind:'support',level:1,quality:0,count:1});
  const fire=ch.inventory.find(e=>e.kind==='gem'&&e.name==='Fireball');
  assert.ok(socketGem(ch,fire,wand,0).ok); // azul combina
  const sup=ch.inventory.find(e=>e.kind==='gem');
  assert.ok(socketGem(ch,sup,wand,1).ok); // branco aceita suporte vermelho
  assert.ok(equipItem(ch,wand).ok);
  assert.equal(ch.loadout[0].active,'Fireball');
  assert.deepEqual(ch.loadout[0].supports,['Added Fire Damage Support']);
  // cor errada recusada
  addToInventory(ch,{kind:'gem',name:'Ground Slam',gemKind:'active',level:1,quality:0,count:1});
  const slam=ch.inventory.find(e=>e.name==='Ground Slam');
  assert.ok(!socketGem(ch,slam,wand,0).ok);
  // tirar gema volta pro inventário e loadout limpa
  assert.ok(unsocketGem(ch,wand,0).ok);
  assert.equal(ch.loadout.length,0);
  assert.ok(ch.inventory.some(e=>e.kind==='gem'&&e.name==='Fireball'));
  assert.ok(unequipItem(ch,'weapon').ok);
  assert.ok(ch.inventory.includes(wand));
});
test('depósito: item/mapa/gema só vão pro baú quando o jogador manda',()=>{
  const shared={currency:{},maps:[],stashItems:[],gemStash:[],cards:0};
  const ch={inventory:[],overflow:[],gear:{}};
  addToInventory(ch,{kind:'map',map:{id:'m1',tier:3,name:'Mapa Tier 3',mods:[]}});
  addToInventory(ch,{kind:'gem',name:'Arc',gemKind:'active',level:1,quality:0,count:1});
  assert.equal(shared.maps.length,0);assert.equal(shared.gemStash.length,0);
  assert.ok(depositEntry(shared,ch,ch.inventory.find(e=>e.kind==='map')).ok);
  assert.ok(depositEntry(shared,ch,ch.inventory.find(e=>e.kind==='gem')).ok);
  assert.equal(shared.maps.length,1);assert.equal(shared.gemStash.length,1);
  assert.equal(ch.inventory.length,0);
});
test('migração: bolsa antiga e loadout viram inventário/soquete',()=>{
  const ch=migrate2({cls:'Witch',charXP:0,level:1,passives:[],flasks:[],labDone:[false,false,false,false],
    gear:{weapon:{slot:'weapon',name:'Varinha do Vazio',rarity:'magic',ilvl:1,identified:true,affixes:{},sockets:['blue','white'],links:2}},
    loadout:[{piece:'weapon',active:'Fireball',level:4,quality:7,supports:[]}],
    gemBag:[{active:'Arc',level:2,quality:3}],inventory:[{slot:'boots',name:'Botas do Andarilho',rarity:'normal',ilvl:1,identified:true,affixes:{},sockets:[],links:0}]});
  assert.equal(ch.loadout[0].active,'Fireball');assert.equal(ch.loadout[0].level,1); // nível reseta
  assert.equal(ch.loadout[0].quality,7); // quality é definitiva
  assert.ok(ch.gear.weapon.gems[0].name==='Fireball');
  assert.ok(ch.inventory.some(e=>e.kind==='gem'&&e.name==='Arc'));
  assert.ok(ch.inventory.some(e=>e.kind==='item'&&e.slot==='boots'));
  assert.deepEqual(ch.gemBag,[]);
});
import {socketHitTest,socketDropState} from '../src/engine/engine.js';
test('hit-test soquete: círculo preciso, canto é do item',()=>{
  const r={left:100,top:100,width:24,height:24}; // centro 112,112 raio 12+2 tol
  assert.ok(socketHitTest(112,112,r));        // centro
  assert.ok(socketHitTest(112,98,r));         // borda + tolerância
  assert.ok(!socketHitTest(112,97,r));        // fora da tolerância
  assert.ok(!socketHitTest(101,101,r));       // canto do quadrado: item, não soquete
  assert.ok(!socketHitTest(123,123,r));       // canto oposto
  assert.ok(socketHitTest(120,104,r));        // dentro do círculo perto da borda
  assert.ok(!socketHitTest(112,112,null));
});
test('drop no soquete: compatível verde, incompatível vermelho, não-gema neutro',()=>{
  assert.equal(socketDropState({type:'gem',entry:{name:'Fireball'}},'blue'),'ok');
  assert.equal(socketDropState({type:'gem',entry:{name:'Fireball'}},'red'),'bad');
  assert.equal(socketDropState({type:'gem',entry:{name:'Fireball'}},'white'),'ok');
  assert.equal(socketDropState({type:'stashGem',entry:{name:'Ground Slam'}},'red'),'ok');
  assert.equal(socketDropState({type:'socketed',item:{gems:[{name:'Arc'}]},index:0},'green'),'bad');
  assert.equal(socketDropState({type:'entry',entry:{kind:'item'}},'blue'),null);
  assert.equal(socketDropState(null,'blue'),null);
});

import {newCharacter,STARTER_GEM,STARTER_SUPPORT,trySocketGemInRun,linkGroups} from '../src/engine/engine.js';
test('começo PoE: ativa+suporte da classe soquetados e ligados na arma',()=>{
  for(const cls of Object.keys(STARTER_GEM)){
    const ch=newCharacter('Teste',cls);
    assert.equal(ch.gear.weapon.gems[0].name,STARTER_GEM[cls]);
    assert.equal(ch.gear.weapon.gems[1].name,STARTER_SUPPORT[cls]);
    assert.equal(ch.gear.weapon.links,2);
    assert.equal(ch.loadout.length,1);
    assert.deepEqual(ch.loadout[0].supports,[STARTER_SUPPORT[cls]]);
    assert.equal(ch.flasks.length,5); // 5 frascos equipados são os da run
  }
});
test('build completa do gear: sem teto de ativas, suporte só no grupo ligado',()=>{
  const gem=(name,kind)=>({name,gemKind:kind,level:1,quality:0});
  const ch={cls:'Witch',inventory:[],overflow:[],discoveredGems:[],gear:{
    // 4L: 1 ativa + 2 suportes + 1 ativa (suportes valem pras duas, como no PoE)
    weapon:{slot:'weapon',name:'Cajado',sockets:['blue','red','green','blue'],links:4,
      gems:[gem('Fireball','active'),gem('Added Fire Damage Support','support'),gem('Added Cold Damage Support','support'),gem('Arc','active')]},
    // 2 soquetes soltos (links=1): ativa entra, suporte solto fica inerte
    armor:{slot:'armor',name:'Manto',sockets:['blue','red'],links:1,
      gems:[gem('Frostbolt','active'),gem('Added Fire Damage Support','support')]},
    helmet:{slot:'helmet',name:'Capuz',sockets:['green','green'],links:2,
      gems:[gem('Cobra Lash','active'),gem('Chance to Poison Support','support')]},
    gloves:{slot:'gloves',name:'Luvas',sockets:['red'],links:1,gems:[gem('Ground Slam','active')]},
  }};
  const lo=syncLoadout(ch);
  assert.equal(lo.length,5); // 5 ativas: teto de 3 removido
  assert.deepEqual(lo.find(g=>g.active==='Fireball').supports,
    ['Added Fire Damage Support','Added Cold Damage Support']);
  assert.deepEqual(lo.find(g=>g.active==='Arc').supports,lo.find(g=>g.active==='Fireball').supports);
  assert.deepEqual(lo.find(g=>g.active==='Frostbolt').supports,[]); // suporte solto não vale
  assert.deepEqual(lo.find(g=>g.active==='Cobra Lash').supports,['Chance to Poison Support']);
});
test('gema na run respeita soquete/cor/link; sem lugar fica no inventário',()=>{
  const gem=(name,kind)=>({name,gemKind:kind,level:1,quality:0});
  const ch={cls:'Witch',inventory:[],overflow:[],discoveredGems:[],gear:{
    weapon:{slot:'weapon',name:'Varinha',sockets:['blue','white'],links:2,
      gems:[gem('Fireball','active'),null]},
    armor:{slot:'armor',name:'Manto',sockets:['red'],links:1,gems:[null]}, // solto, sem ativa
  }};
  // suporte cabe no link da Fireball (branco)
  let e=addToInventory(ch,{kind:'gem',name:'Added Fire Damage Support',gemKind:'support',level:1,quality:0,count:1}).entry;
  let r=trySocketGemInRun(ch,e);assert.ok(r.ok);assert.equal(r.piece,'weapon');
  assert.deepEqual(syncLoadout(ch)[0].supports,['Added Fire Damage Support']);
  // suporte sem link livre: NÃO entra fantasma, fica no inventário
  e=addToInventory(ch,{kind:'gem',name:'Added Cold Damage Support',gemKind:'support',level:1,quality:0,count:1}).entry;
  r=trySocketGemInRun(ch,e);assert.ok(!r.ok);
  assert.ok(ch.inventory.some(x=>x.kind==='gem'&&x.name==='Added Cold Damage Support'));
  // ativa vermelha cabe no soquete solto vermelho da armadura
  e=addToInventory(ch,{kind:'gem',name:'Ground Slam',gemKind:'active',level:1,quality:0,count:1}).entry;
  r=trySocketGemInRun(ch,e);assert.ok(r.ok);assert.equal(r.piece,'armor');
  // ativa azul sem soquete azul/branco livre: inventário
  e=addToInventory(ch,{kind:'gem',name:'Arc',gemKind:'active',level:1,quality:0,count:1}).entry;
  r=trySocketGemInRun(ch,e);assert.ok(!r.ok);
  assert.ok(ch.inventory.some(x=>x.kind==='gem'&&x.name==='Arc'));
  assert.equal(syncLoadout(ch).length,2);
  assert.deepEqual(linkGroups({sockets:['red','red','red','red'],links:3}),[[0,1,2],[3]]);
});
import {TREE_NODES,TREE_STARTS,canAllocate} from '../src/engine/engine.js';
test('árvore 3.30: proxy/maestria não alocam, caminho atravessa proxy',()=>{
  const kinds={};for(const id in TREE_NODES)kinds[TREE_NODES[id].kind]=(kinds[TREE_NODES[id].kind]||0)+1;
  assert.equal(kinds.mastery,315);assert.equal(kinds.proxy,114);
  assert.equal(Object.keys(TREE_NODES).length-kinds.mastery,2156);
  const ch={cls:'Witch',passives:[],points:99};
  const proxy=Object.values(TREE_NODES).find(n=>n.kind==='proxy');
  const mastery=Object.values(TREE_NODES).find(n=>n.kind==='mastery');
  assert.ok(!canAllocate(ch,proxy.id));assert.ok(!canAllocate(ch,mastery.id));
  const start=TREE_STARTS.Witch;
  const first=TREE_NODES[start].adj.find(a=>TREE_NODES[a].kind!=='proxy');
  assert.ok(canAllocate(ch,first));
  // nó real além de um proxy conectado ao caminho aloca sem gastar ponto no proxy
  const beyond=Object.values(TREE_NODES).find(n=>n.kind!=='proxy'&&n.kind!=='mastery'&&n.kind!=='start'
    &&n.adj.some(a=>TREE_NODES[a].kind==='proxy'&&TREE_NODES[a].adj.includes(first)));
  if(beyond){ch.passives=[first];assert.ok(canAllocate(ch,beyond.id));}
});

import {allocatePassive,pointsFree,pointsSpent,
  masteryOptions,masteryUnlocked,canAllocateMastery,allocateMastery,removeMastery,
  normalizeMasteries,respecTree} from '../src/engine/engine.js';
function treeChar(points){return{cls:'Witch',name:'Teste',level:50,charXP:0,points,
  passives:[],masteries:{},gear:{},inventory:[],overflow:[],asc:null,ascPoints:0,runs:1};}
test('confirmação: canAllocate não gasta, allocatePassive gasta 1',()=>{
  const ch=treeChar(5);
  const start=TREE_NODES[TREE_STARTS.Witch];
  const next=start.adj.map(id=>TREE_NODES[id]).find(n=>n.kind!=='proxy'&&n.kind!=='start')
    ||start.adj.flatMap(id=>TREE_NODES[id].adj).map(id=>TREE_NODES[id])
      .find(n=>n.kind!=='proxy'&&n.kind!=='start'&&canAllocate(ch,n.id));
  assert.ok(next&&canAllocate(ch,next.id));
  assert.equal(pointsFree(ch),5); // só olhar/marcar não gasta
  assert.ok(allocatePassive(ch,next.id));
  assert.equal(pointsFree(ch),4);
  assert.ok(!allocatePassive(ch,next.id)); // já alocado não gasta de novo
  assert.equal(pointsFree(ch),4);
});
test('maestria: exige notável do cluster, custa 1, troca grátis, remover devolve',()=>{
  const mastery=Object.values(TREE_NODES).find(n=>n.kind==='mastery'
    &&masteryOptions(n.id).length>=4);
  const notable=Object.values(TREE_NODES).find(n=>n.group===mastery.group&&n.kind==='notable');
  assert.ok(mastery&&notable);
  const ch=treeChar(3);
  assert.ok(!masteryUnlocked(ch,mastery.id));
  assert.ok(!allocateMastery(ch,mastery.id,0)); // sem notável não aloca
  ch.passives.push(notable.id);
  assert.ok(masteryUnlocked(ch,mastery.id)&&canAllocateMastery(ch,mastery.id));
  assert.ok(allocateMastery(ch,mastery.id,1));
  assert.equal(pointsSpent(ch),2);assert.equal(pointsFree(ch),1);
  assert.ok(allocateMastery(ch,mastery.id,2)); // trocar efeito
  assert.equal(ch.masteries[mastery.id],2);assert.equal(pointsFree(ch),1);
  assert.ok(!allocateMastery(ch,mastery.id,99)); // efeito inválido
  assert.ok(removeMastery(ch,mastery.id));
  assert.equal(pointsFree(ch),2); // ponto devolvido
});
test('maestria aplica efeito nas stats e respec limpa tudo',()=>{
  const mastery=Object.values(TREE_NODES).find(n=>n.kind==='mastery'
    &&masteryOptions(n.id).some(o=>/increased maximum life/i.test(o)));
  const notable=Object.values(TREE_NODES).find(n=>n.group===mastery.group&&n.kind==='notable');
  const idx=masteryOptions(mastery.id).findIndex(o=>/increased maximum life/i.test(o));
  const ch=treeChar(5);ch.passives.push(notable.id);
  const before=bonuses(ch).life;
  assert.ok(allocateMastery(ch,mastery.id,idx));
  assert.ok(bonuses(ch).life>before);
  respecTree(ch);
  assert.deepEqual(ch.passives,[]);assert.deepEqual(ch.masteries,{});
  assert.equal(pointsFree(ch),5);
});
test('migração/normalização de maestrias inválidas',()=>{
  const ch=treeChar(5);delete ch.masteries;
  migrateChar(ch);assert.deepEqual(ch.masteries,{});
  ch.masteries={'999999999':0};
  const mastery=Object.values(TREE_NODES).find(n=>n.kind==='mastery');
  ch.masteries[mastery.id]=0; // sem notável do cluster: cai na normalização
  normalizeMasteries(ch);
  assert.deepEqual(ch.masteries,{});
});

import {pendingPointCost,allocatePending} from '../src/engine/engine.js';
test('pendentes: cadeia marca sem gastar, confirmar aplica todos, lote inválido não aplica',()=>{
  const ch=treeChar(2);
  const start=TREE_NODES[TREE_STARTS.Witch];
  const first=start.adj.map(id=>TREE_NODES[id]).find(n=>canAllocate(ch,n.id));
  const second=first.adj.map(id=>TREE_NODES[id])
    .find(n=>n.id!==first.id&&canAllocate(ch,n.id,[first.id])&&!canAllocate(ch,n.id));
  assert.ok(first&&second,'cadeia de 2 nós a partir do início');
  assert.equal(pendingPointCost(ch,[first.id,second.id],{}),2);
  assert.equal(pointsFree(ch),2); // marcar não gasta
  const bad=allocatePending(ch,[second.id,first.id],{}); // fora de ordem: inválido
  assert.equal(bad.ok,false);assert.deepEqual(ch.passives,[]); // nada aplicado
  const r=allocatePending(ch,[first.id,second.id],{});
  assert.equal(r.ok,true);assert.equal(r.applied,2);
  assert.equal(pointsFree(ch),0);
  assert.equal(allocatePending(ch,[first.id],{}).ok,false); // já alocado/sem ponto
});
test('pendentes: notável pendente libera maestria no mesmo lote, custo total trava',()=>{
  const mastery=Object.values(TREE_NODES).find(n=>n.kind==='mastery');
  const notable=Object.values(TREE_NODES).find(n=>n.group===mastery.group&&n.kind==='notable');
  // caminho real início->notável (BFS, proxy atravessa sem custar)
  const startId=TREE_STARTS.Witch,prev={[startId]:null},q=[startId];
  while(q.length){const id=q.shift();if(id===notable.id)break;
    for(const a of TREE_NODES[id].adj)if(!(a in prev)){prev[a]=id;q.push(a);}}
  const path=[];for(let id=notable.id;id&&id!==startId;id=prev[id])
    if(TREE_NODES[id].kind!=='proxy')path.unshift(id);
  assert.ok(path.includes(notable.id));
  const poor=treeChar(path.length); // falta 1 ponto pra maestria
  assert.equal(allocatePending(poor,path,{[mastery.id]:0}).ok,false);
  assert.deepEqual(poor.passives,[]);assert.deepEqual(poor.masteries,{});
  const ch=treeChar(path.length+1);
  const r=allocatePending(ch,path,{[mastery.id]:0});
  assert.equal(r.ok,true);assert.equal(ch.masteries[mastery.id],0);
  assert.equal(pointsFree(ch),0);
  // troca de efeito no lote custa 0; remoção devolve
  assert.equal(pendingPointCost(ch,[],{[mastery.id]:1}),0);
  assert.equal(pendingPointCost(ch,[],{[mastery.id]:null}),-1);
  assert.equal(allocatePending(ch,[],{[mastery.id]:null}).ok,true);
  assert.equal(pointsFree(ch),1);
});

import {ASC_TREES,ascPointsFree,canAllocateAsc,allocateAscPending,respecAsc,canChooseAsc,chooseAscendancy} from '../src/engine/engine.js';
test('ascendência: 21 mini-árvores reais, escolha só após labirinto',()=>{
  assert.equal(Object.keys(ASC_TREES).length,21);
  const necro=ASC_TREES.Necromancer;
  assert.ok(Object.values(necro.nodes).some(n=>n.name==='Plaguebringer'&&n.kind==='notable'));
  const ch={cls:'Witch',asc:null,ascNodes:[],labDone:[false,false,false,false],gear:{},passives:[],masteries:{}};
  assert.ok(!canChooseAsc(ch));
  assert.ok(!chooseAscendancy(ch,'Necromancer').ok); // sem labirinto não ascende
  ch.labDone=[true,false,false,false];
  assert.ok(canChooseAsc(ch));
  assert.ok(!chooseAscendancy(ch,'Juggernaut').ok); // não é da classe
  assert.ok(chooseAscendancy(ch,'Necromancer').ok);
  assert.equal(ascPointsFree(ch),2);
});
test('ascendência: caminho a partir do início, confirmar gasta, respec devolve',()=>{
  const ch={cls:'Witch',asc:'Necromancer',ascNodes:[],labDone:[true,false,false,false],gear:{},passives:[],masteries:{}};
  const t=ASC_TREES.Necromancer;
  const first=t.nodes[t.start].adj[0];
  const far=Object.values(t.nodes).find(n=>n.kind==='notable'&&!n.adj.includes(t.start));
  assert.ok(canAllocateAsc(ch,first));
  assert.ok(!canAllocateAsc(ch,far.id)); // sem caminho não aloca
  assert.ok(!allocateAscPending(ch,[far.id]).ok); // lote inválido não aplica
  assert.equal(ch.ascNodes.length,0);
  const second=t.nodes[first].adj.find(id=>id!==t.start);
  assert.ok(allocateAscPending(ch,[first,second]).ok); // cadeia no lote
  assert.equal(ascPointsFree(ch),0);
  const third=t.nodes[second].adj.find(id=>id!==t.start&&id!==first);
  if(third)assert.ok(!canAllocateAsc(ch,third)); // sem ponto
  respecAsc(ch);assert.equal(ascPointsFree(ch),2);
});
test('ascendência: efeito do nó alocado aplica nas stats; troca só via altar',()=>{
  const ch={cls:'Witch',asc:'Necromancer',ascNodes:[],labDone:[true,true,false,false],gear:{},passives:[],masteries:{}};
  const t=ASC_TREES.Necromancer;
  // aloca caminho até um notável (≤4 pontos)
  const alloc=[];let frontier=[t.start];
  while(alloc.length<4){const nxt=frontier.flatMap(id=>t.nodes[id].adj)
    .find(id=>id!==t.start&&!alloc.includes(id));if(!nxt)break;alloc.push(nxt);frontier=[nxt];}
  assert.ok(allocateAscPending(ch,alloc).ok);
  assert.ok(bonuses(ch).minion>0||bonuses(ch).dmg>0);
  // trocar com pontos alocados: não; respec + altar (lab de novo): sim
  ch.ascAltar=true;assert.ok(!canChooseAsc(ch));
  assert.ok(!chooseAscendancy(ch,'Occultist').ok);
  respecAsc(ch);assert.ok(canChooseAsc(ch));
  assert.ok(chooseAscendancy(ch,'Occultist').ok);
  assert.equal(ch.asc,'Occultist');assert.equal(ch.ascNodes.length,0);assert.equal(ch.ascAltar,false);
});
test('ascendência: migração save antigo ganha caminho até notável',()=>{
  const old=migrateChar({cls:'Witch',charXP:0,level:40,asc:'Necromancer',ascPoints:4,
    labDone:[true,true,false,false],loadout:[],gemBag:[],gear:{},passives:[],flasks:[]});
  assert.equal(old.asc,'Necromancer');
  assert.ok(old.ascNodes.length>0&&old.ascNodes.length<=4);
  assert.ok(old.ascNodes.some(id=>ASC_TREES.Necromancer.nodes[id].kind==='notable'));
  const bad=migrateChar({cls:'Witch',charXP:0,level:40,asc:'Necromancer',ascNodes:['999999'],
    labDone:[true,false,false,false],loadout:[],gemBag:[],gear:{},passives:[],flasks:[]});
  assert.deepEqual(bad.ascNodes,[]);
});

import {splitStack,itemDesc} from '../src/engine/engine.js';
test('atalhos: Shift divide pilha e Ctrl transfere só a parte',()=>{
  const ch={cls:'Witch',inventory:[{kind:'currency',name:'Chaos Orb',count:10}],overflow:[],gear:{},passives:[],masteries:{}};
  const r=splitStack(ch,ch.inventory[0]);
  assert.ok(r.ok);assert.equal(ch.inventory.length,2);
  assert.deepEqual(ch.inventory.map(e=>e.count).sort(),[5,5]);
  const shared={currency:{}};
  const part=ch.inventory.find(e=>e.splitId);
  assert.equal(depositCurrency(shared,ch,'Chaos Orb',part.count),5);
  assert.equal(shared.currency['Chaos Orb'],5);
  assert.equal(ch.inventory.reduce((a,e)=>a+e.count,0),5);
  assert.ok(!splitStack(ch,{kind:'currency',name:'Chaos Orb',count:1}).ok);
});
test('atalhos: Alt mostra tier e faixa do afixo',()=>{
  const it={name:'Cota',rarity:'rare',ilvl:20,identified:true,affixes:{life:44},sockets:[],links:0,slot:'armor'};
  assert.ok(!itemDesc(it).includes('T1'));
  assert.ok(itemDesc(it,true).includes('[T1 · 10–45]'));
});

import {monsterBaseXP,charXpForKill,charXpMultiplier,gemDestinations} from '../src/engine/engine.js';
test('XP personagem estilo PoE: base por nível do monstro, raridade, penalidade overlevel, taper',()=>{
  // tabela PoE (aprox. da fórmula): L13=297, L23=1013, L33=2235, L45=4415
  assert.ok(Math.abs(monsterBaseXP(13)-297)<20);
  assert.ok(Math.abs(monsterBaseXP(23)-1013)<20);
  assert.ok(Math.abs(monsterBaseXP(33)-2235)<20);
  assert.ok(Math.abs(monsterBaseXP(45)-4415)<20);
  // raridade: elite/boss rendem mais que comum no mesmo nível
  assert.ok(charXpForKill('elite',33,20)>charXpForKill('chaser',33,20)*3);
  assert.ok(charXpForKill('boss',33,20)>charXpForKill('elite',33,20)*3);
  // farmar ato baixo sendo nível alto quase não rende (penalidade PoE)
  assert.ok(charXpMultiplier(50,13)<0.05);
  assert.equal(charXpMultiplier(10,13),1); // dentro da zona segura / underlevel: cheio
  // taper endgame: mesmo monstro rende menos pra personagem 90 que pra 50
  assert.ok(charXpForKill('chaser',83,90)<charXpForKill('chaser',83,50)/5);
  // ritmo: Ato 1 inteiro (~400 kills ml13) não passa de ~400 XP (nível 2-3, não 6+)
  assert.ok(400*charXpForKill('chaser',13,1)<420);
});
test('destinos de gema no level-up: suporte mostra ativas afetadas, ativa mostra soquetes',()=>{
  const gem=(name,kind)=>({name,gemKind:kind,level:1,quality:0});
  const ch={cls:'Witch',inventory:[],overflow:[],discoveredGems:[],gear:{
    // 3L: 2 ativas + 1 soquete livre — suporte ali afeta as duas
    weapon:{slot:'weapon',name:'Cajado',sockets:['blue','blue','white'],links:3,
      gems:[gem('Fireball','active'),gem('Arc','active'),null]},
    // soquete solto azul: ativa cabe, suporte não (sem link com ativa)
    armor:{slot:'armor',name:'Manto',sockets:['blue'],links:1,gems:[null]},
  }};
  const sup=gemDestinations(ch,'Added Fire Damage Support','support',()=>true);
  assert.equal(sup.length,1);assert.equal(sup[0].slot,'weapon');
  assert.deepEqual(sup[0].affected,['Fireball','Arc']); // afeta as duas ativas do grupo
  const act=gemDestinations(ch,'Frostbolt','active',null);
  assert.deepEqual(act.map(d=>d.slot).sort(),['armor','weapon']);
  // destino escolhido pelo jogador é respeitado (armadura, não o primeiro que couber)
  const e=addToInventory(ch,{kind:'gem',name:'Frostbolt',gemKind:'active',level:1,quality:0,count:1}).entry;
  const r=trySocketGemInRun(ch,e,null,{slot:'armor',socketIndex:0});
  assert.ok(r.ok);assert.equal(r.piece,'armor');
  // destino ocupado recusa e gema fica no inventário (suporte sozinho em soquete livre PODE — teste abaixo)
  const e2=addToInventory(ch,{kind:'gem',name:'Added Cold Damage Support',gemKind:'support',level:1,quality:0,count:1}).entry;
  const r2=trySocketGemInRun(ch,e2,()=>true,{slot:'armor',socketIndex:0});
  assert.ok(!r2.ok);
  assert.ok(ch.inventory.some(x=>x.kind==='gem'&&x.name==='Added Cold Damage Support'));
  // suporte no grupo de 2 ativas entra no loadout das duas
  const e3=addToInventory(ch,{kind:'gem',name:'Added Fire Damage Support',gemKind:'support',level:1,quality:0,count:1}).entry;
  assert.ok(trySocketGemInRun(ch,e3,()=>true,{slot:'weapon',socketIndex:2}).ok);
  const lo=syncLoadout(ch);
  assert.deepEqual(lo.find(g=>g.active==='Fireball').supports,['Added Fire Damage Support']);
  assert.deepEqual(lo.find(g=>g.active==='Arc').supports,['Added Fire Damage Support']);
});

test('liberdade PoE: 6 soquetes = 6 ativas sem suporte; suporte sozinho inerte',()=>{
  const gem=(name,kind,q=0)=>({name,gemKind:kind,level:9,quality:q});
  const ch={inventory:[],overflow:[],discoveredGems:[],gear:{
    weapon:{slot:'weapon',name:'Seis Soquetes',sockets:['white','white','white','white','white','white'],links:6,
      gems:[gem('Fireball','active',20),gem('Arc','active'),gem('Frostbolt','active'),gem('Spark','active'),gem('Ice Nova','active'),gem('Storm Brand','active')]},
    armor:{slot:'armor',name:'Manto',sockets:['white','white'],links:2,gems:[null,null]}}};
  const lo=syncLoadout(ch);
  assert.equal(lo.length,6); // nenhuma trava de ativa por item/grupo
  assert.ok(lo.every(g=>g.level===1&&g.supports.length===0)); // nível reseta, sem suporte pode
  assert.equal(lo[0].quality,20); // quality fica
  // suporte sem ativa: destino existe e soqueta inerte
  const dest=gemDestinations(ch,'Added Fire Damage Support','support',()=>true);
  assert.ok(dest.some(d=>d.slot==='armor'&&d.affected.length===0));
  const e=addToInventory(ch,{kind:'gem',name:'Added Fire Damage Support',gemKind:'support',level:5,quality:12,count:1}).entry;
  assert.equal(e.level,1);assert.equal(e.quality,12); // instância: nível 1, quality definitiva
  const r=trySocketGemInRun(ch,e,()=>true,{slot:'armor',socketIndex:0});
  assert.ok(r.ok);assert.match(r.msg,/inerte/);
  assert.equal(ch.gear.armor.gems[0].quality,12);
  assert.equal(syncLoadout(ch).length,6); // suporte sozinho não vira ativa nem bloqueia
  // stack por nome+quality, nível ignorado
  addToInventory(ch,{kind:'gem',name:'Arc',gemKind:'active',level:7,quality:3,count:1});
  addToInventory(ch,{kind:'gem',name:'Arc',gemKind:'active',level:2,quality:3,count:1});
  const arcs=ch.inventory.filter(x=>x.kind==='gem'&&x.name==='Arc');
  assert.equal(arcs.length,1);assert.equal(arcs[0].count,2);assert.equal(arcs[0].level,1);
});

import {vfxFor,VFX_BANDS,VFX_EXPLICIT_COUNT} from '../src/engine/vfx.js';
import {ACTIVES,ACTIVE_MAP} from '../src/engine/engine.js';
test('VFX: starters e faixas com perfil explícito, todas as 542 com identidade',()=>{
  for(const n of['Ground Slam','Lightning Arrow','Fireball','Cleave','Glacial Hammer','Cobra Lash','Spectral Throw'])
    assert.ok(vfxFor(n,ACTIVE_MAP[n]).explicit,n);
  assert.ok(VFX_BANDS.low>=50&&VFX_BANDS.mid>=80&&VFX_BANDS.high>=90,JSON.stringify(VFX_BANDS));
  const shapes=new Set(),combos=new Set();
  for(const a of ACTIVES){const v=vfxFor(a[0],ACTIVE_MAP[a[0]]);
    assert.ok(v.shape&&v.c1&&v.trail&&v.impact,a[0]);
    shapes.add(v.shape);combos.add([v.shape,v.c1,v.trail,v.impact,v.arc,v.nova,v.beam,v.zone].join('|'));}
  assert.ok(shapes.size>=18,'formas: '+shapes.size);
  assert.ok(combos.size>=120,'combinações visuais: '+combos.size);
});
test('VFX: Vaal e transfigurada herdam base com torção própria',()=>{
  const base=vfxFor('Fireball',ACTIVE_MAP['Fireball']);
  const vaal=vfxFor('Vaal Fireball',ACTIVE_MAP['Vaal Fireball']);
  assert.equal(vaal.shape,base.shape);assert.ok(vaal.vaal&&vaal.size>base.size&&vaal.c1==='#ff3c3c');
  const trans=vfxFor('Fireball of Radiation',ACTIVE_MAP['Fireball of Radiation']);
  assert.equal(trans.shape,base.shape);assert.ok(trans.transfigured&&trans.size>base.size);
  const arc=vfxFor('Arc',ACTIVE_MAP['Arc']);
  assert.equal(arc.beam,'lightning');
});
