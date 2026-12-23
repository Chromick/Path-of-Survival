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
  const buy=buyVendor(shared,{actUnlocked:11,inventory:[]},'map1');
  assert.ok(buy.ok&&shared.maps.length===1&&shared.currency['Chaos Orb']===1);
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
