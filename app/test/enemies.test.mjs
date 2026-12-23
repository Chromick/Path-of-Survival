// Inimigos/bosses (refs-ui/INIMIGOS-REFERENCIA.md)
import {test} from 'node:test';import assert from 'node:assert';
import fs from 'node:fs';
import {ACT_ENEMIES,LAB_ENEMIES,ELITE_AFFIXES,BOSS_KITS,MAP_BOSS_KITS,enemiesFor,bossKitFor,bossPhase} from '../src/engine/enemies.js';
const catalog=fs.readFileSync(new URL('../../refs-ui/INIMIGOS-REFERENCIA.md',import.meta.url),'utf8');
const run=fs.readFileSync(new URL('../src/engine/run.js',import.meta.url),'utf8');
test('cobertura: 4 por ato x10 + lab, sprite existe, catálogo sincronizado',()=>{
  let n=0;const beh=new Set();
  for(let a=1;a<=10;a++){assert.equal(ACT_ENEMIES[a].length,4,'ato '+a);
    for(const e of ACT_ENEMIES[a]){n++;beh.add(e.behavior);
      assert.ok(catalog.includes(e.name),e.name+' fora do catálogo');
      assert.ok(fs.existsSync(new URL('../public/sprites/'+e.sprite,import.meta.url)),e.sprite+' faltando');}}
  assert.equal(n,40);assert.equal(LAB_ENEMIES.length,3);
  for(const e of LAB_ENEMIES)assert.ok(fs.existsSync(new URL('../public/sprites/'+e.sprite,import.meta.url)),e.sprite);
  for(const b of ['melee','fast','tank','ranged','caster','charger','exploder'])assert.ok(beh.has(b),'comportamento '+b);});
test('bosses: kit por ato/lab/mapa, ataques telegrafados, fases',()=>{
  for(let a=1;a<=10;a++){const k=bossKitFor({kind:'act',act:a});
    assert.ok(k.attacks.length>=3,k.name);assert.ok(catalog.includes(k.name));}
  assert.equal(bossKitFor({kind:'lab',lab:1}).slug,'izaro');
  assert.equal(MAP_BOSS_KITS.length,5);
  assert.equal(bossPhase(100,100),1);assert.equal(bossPhase(66,100),2);assert.equal(bossPhase(33,100),3);
  for(const atk of ['slam','mortar','spikes','spread','nova','laser','wave','hooks','charge','summon'])
    assert.ok(run.includes("atk==='"+atk+"'"),'ataque '+atk+' não executado');});
test('elites: 8 afixos visuais executados; spawn por ato/mapa/lab',()=>{
  assert.equal(ELITE_AFFIXES.length,8);
  for(const a of ELITE_AFFIXES){assert.ok(catalog.includes(a.name));assert.ok(a.color&&a.icon);}
  assert.equal(enemiesFor({kind:'act',act:7}),ACT_ENEMIES[7]);
  assert.equal(enemiesFor({kind:'map',tier:12}),ACT_ENEMIES[2]);
  assert.equal(enemiesFor({kind:'lab',lab:1}),LAB_ENEMIES);
  for(const frag of ['bossAttack(e)','telegraph(','enemyShoot(','hurtPlayer(','e.affix','beh===\'charger\'','beh===\'exploder\''])
    assert.ok(run.includes(frag),frag+' não ligado no run');});
