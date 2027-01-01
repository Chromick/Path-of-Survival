import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
import {START_CLASSES,START_CLASS_IDS,displayClassName} from '../src/engine/vitral.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
test('criação: somente 3 classes iniciais for/des/int com nome próprio',()=>{
  assert.equal(START_CLASSES.length,3);
  assert.deepEqual(START_CLASSES.map(c=>c.attr),['Força','Destreza','Inteligência']);
  assert.deepEqual(START_CLASS_IDS,['Marauder','Ranger','Witch']);
  for(const c of START_CLASSES){assert.ok(c.name&&c.lore.length>=2&&c.color);}
  const src=read('../src/screens/Creation.jsx');
  assert.match(src,/START_CLASSES\.map/);assert.doesNotMatch(src,/grid-cols-7|ORDER=/);
  assert.match(src,/creation-vitral\.webp/);
  assert.ok(fs.existsSync(new URL('../public/creation-vitral.webp',import.meta.url)));
  for(const id of START_CLASS_IDS)
    assert.ok(fs.existsSync(new URL(`../public/sprites/player-${id.toLowerCase()}-v5.webp`,import.meta.url)),id);
});
test('personagem antigo de outra classe preservado (nome não renomeado)',()=>{
  assert.equal(displayClassName('Marauder'),'Quebra-Vitral');
  assert.equal(displayClassName('Templar'),'Templar');
  assert.equal(displayClassName('Scion'),'Scion');
});
test('gameplay iso catedral: janelas, rosácea, caco no inimigo, orbes rubi/teal',()=>{
  const run=read('../src/engine/run.js'),ui=read('../src/components/ui.jsx');
  for(const k of ['drawVitralBackdrop','drawRosaceaPools','caco','shard'])assert.ok(run.includes(k),k);
  assert.match(ui,/#c1273a/);assert.match(ui,/#1b7a6e/);
  assert.match(ui,/segmentos de chumbo/);
});
