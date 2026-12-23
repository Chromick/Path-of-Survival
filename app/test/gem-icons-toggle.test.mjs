import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as E from '../src/engine/engine.js';

const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');

test('freeSocketCount conta soquete livre no gear equipado',()=>{
  const ch=E.newCharacter('Teste','Witch');
  const before=E.freeSocketCount(ch);
  // starter: arma 2 soquetes ocupados (ativa+suporte); resto do gear livre
  assert.ok(before>=0);
  const slot=Object.keys(ch.gear).find(s=>ch.gear[s]?.sockets?.length
    &&ch.gear[s].sockets.some((_,i)=>!ch.gear[s].gems?.[i]));
  if(slot){
    const it=ch.gear[slot];const i=it.sockets.findIndex((_,j)=>!it.gems?.[j]);
    it.gems[i]={name:'Fireball',gemKind:'active',level:1,quality:0};
    assert.equal(E.freeSocketCount(ch),before-1);
  }
  const full={gear:{weapon:{sockets:['blue','blue'],gems:[{name:'Fireball'},{name:'X'}]}}};
  assert.equal(E.freeSocketCount(full),0);
});

test('noGemLevelUp nasce desligado e persiste na migração',()=>{
  const ch=E.newCharacter('Teste','Marauder');
  assert.equal(ch.noGemLevelUp,false);
  ch.noGemLevelUp=true;
  E.migrateChar(ch);
  assert.equal(ch.noGemLevelUp,true);
  const old=E.newCharacter('Velho','Ranger');delete old.noGemLevelUp;
  E.migrateChar(old);
  assert.equal(old.noGemLevelUp,false);
});

test('level-up sem gemas só oferece melhorias (código da run)',()=>{
  const run=src('../src/engine/run.js');
  assert.match(run,/if\(ch\.noGemLevelUp\)/);
  assert.match(run,/choices\.filter\(c=>!c\.gemKind\)/);
  assert.match(run,/export function setNoGemLevelUp/);
  assert.match(run,/ch\.noGemLevelUp=!!v;persist\(\)/);
  const ui=src('../src/screens/Run.jsx');
  assert.match(ui,/Sem gemas no level-up/);
  assert.match(ui,/freeSockets===0/);
});

test('desenho do ataque só no HUD inferior direito; resto é imagem da gema',()=>{
  const runUi=src('../src/screens/Run.jsx');
  assert.equal((runUi.match(/skillImg\(/g)||[]).length,1);
  assert.match(runUi,/gemImg\(g\.active,'active'\)/);
  for(const p of ['../src/screens/Hideout.jsx','../src/screens/Tree.jsx']){
    assert.ok(!src(p).includes('/sprites/skill-'),p);
    assert.match(src(p),/gemImg\(/);
  }
  const run=src('../src/engine/run.js');
  assert.ok(!run.includes("'/sprites/skill-'"));
  assert.match(run,/\/sprites\/gem\/'\+slug\(newActive\)/);
  const ui=src('../src/components/ui.jsx');
  assert.match(ui,/sprites\/gem\/\$\{gemSlug\(name\)\}/);
});

test('aba Gemas do baú dividida em Ativas e Suportes',()=>{
  const h=src('../src/screens/Hideout.jsx');
  assert.match(h,/\[\['active','◆ Ativas'\],\['support','✦ Suportes'\]\]/);
  assert.match(h,/e\.gemKind===kind/);
  assert.match(h,/g\.gemKind===kind/);
});

import {gemInfo} from '../src/engine/geminfo.js';
test('gemInfo: nome/tipo/tags/req/quality/efeito/cor',()=>{
  const a=gemInfo({name:'Fireball',gemKind:'active',quality:12});
  assert.equal(a.kindLabel,'Gema ativa');assert.equal(a.quality,12);
  assert.ok(a.req>=1);assert.ok(a.tags.length);assert.ok(a.desc.length>5);
  assert.ok(a.colorPt.length);
  const s=gemInfo({name:'Minion Damage Support',gemKind:'support',quality:0});
  assert.equal(s.kindLabel,'Gema de suporte');assert.match(s.desc,/minion/i);
  const vaal=gemInfo('Vaal Fireball','active',0);
  assert.match(vaal.desc,/Vaal/);
});
test('quadro de hover da gema em todo lugar',()=>{
  for(const p of ['../src/screens/Hideout.jsx','../src/screens/Tree.jsx',
    '../src/screens/Run.jsx','../src/screens/Creation.jsx']){
    const s=src(p);assert.match(s,/GemTooltip/,p);assert.match(s,/setGemTip/,p);}
  const ui=src('../src/components/ui.jsx');
  assert.match(ui,/export const GemTooltip/);
  assert.match(ui,/Requer nível/);assert.match(ui,/quality/);
});
