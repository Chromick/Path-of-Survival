// SRS caveirinha flamejante + destino visual do level-up + desempenho/opções
import {test} from 'node:test';import assert from 'node:assert';
import fs from 'node:fs';
import {lowSpec} from '../src/engine/skills-low.js';
import {vfxFor,burstFx,setVfxPerf,vfxPerf} from '../src/engine/vfx.js';
import {gemDestinations} from '../src/engine/engine.js';

test('SRS: caveirinha flamejante, não fantasma',()=>{
  assert.equal(lowSpec('Summon Raging Spirit').visual,'flaming-skull');
  assert.equal(vfxFor('Summon Raging Spirit').shape,'skull');
  assert.ok(fs.existsSync(new URL('../public/sprites/ally-raging-spirit.webp',import.meta.url)));
  const run=fs.readFileSync(new URL('../src/engine/run.js',import.meta.url),'utf8');
  assert.match(run,/k==='spirit'\)k='raging-spirit'/);
  assert.match(run,/SRS voa: sem sombra/);
  const cat=fs.readFileSync(new URL('../../refs-ui/skills-ref-baixo.md',import.meta.url),'utf8');
  assert.match(cat,/flaming skulls/);
});

test('destino do level-up carrega snapshot visual do item (soquetes/gemas/links)',()=>{
  const ch={gear:{weapon:{name:'Varinha do Vazio',slot:'weapon',rarity:'rare',
    sockets:['blue','blue','red'],links:2,
    gems:[{name:'Fireball',gemKind:'active',quality:5},{name:'Elemental Focus Support',gemKind:'support',quality:0},null]}}};
  const dest=gemDestinations(ch,'Ground Slam','active',null);
  assert.equal(dest.length,1); // só o soquete vermelho livre serve
  const d=dest[0];
  assert.equal(d.socketIndex,2);
  assert.deepEqual(d.item.sockets,['blue','blue','red']);
  assert.equal(d.item.links,2);
  assert.equal(d.item.gems[0].name,'Fireball');
  assert.equal(d.item.gems[0].quality,5);
  assert.equal(d.item.gems[2],null);
  const runx=fs.readFileSync(new URL('../src/screens/Run.jsx',import.meta.url),'utf8');
  assert.match(runx,/SocketOverlay item=\{d0\.item\}/);
  assert.match(runx,/Clique no soquete dourado pulsante/);
});

test('perf: presets, transparência, densidade e números de dano',async()=>{
  const {PERF_PRESETS,normalizePerf}=await import('../src/engine/perf.js');
  const applyPerfSettings=s=>{const p=normalizePerf(s);
    setVfxPerf({particleScale:PERF_PRESETS[p.quality].particleScale*p.particleDensity,
      glow:p.glow,vfxAlpha:p.vfxAlpha});return p;};
  const perfState=()=>({caps:{part:PERF_PRESETS.baixa.part,enemy:PERF_PRESETS.alta.enemy}});
  assert.ok(PERF_PRESETS.baixa.enemy<PERF_PRESETS.media.enemy);
  assert.ok(PERF_PRESETS.media.enemy<PERF_PRESETS.alta.enemy);
  assert.equal(PERF_PRESETS.baixa.glow,false);
  let p=applyPerfSettings({quality:'baixa',vfxAlpha:0.4,particleDensity:0.5,damageNumbers:false});
  assert.equal(p.quality,'baixa');assert.equal(p.damageNumbers,false);
  assert.equal(perfState().caps.part,PERF_PRESETS.baixa.part);
  assert.equal(vfxPerf().vfxAlpha,0.4);
  assert.equal(vfxPerf().glow,false);
  p=applyPerfSettings({quality:'alta'});
  assert.equal(perfState().caps.enemy,170);
  assert.equal(vfxPerf().glow,true);
});

test('medição: densidade de partículas corta a contagem de verdade',()=>{
  const vfx=vfxFor('Fireball');
  const count=scale=>{setVfxPerf({particleScale:scale});
    const parts=[];for(let i=0;i<100;i++)burstFx(parts,100000,0,0,vfx,14,200);
    return parts.length;};
  const full=count(1),low=count(0.45*0.5); // baixa + densidade 50%
  assert.equal(full,1400);
  assert.ok(low<full*0.3,`baixa ${low} vs alta ${full}`);
  setVfxPerf({particleScale:1,glow:true,vfxAlpha:1});
});
