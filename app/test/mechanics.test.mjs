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
