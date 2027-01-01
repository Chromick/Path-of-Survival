import test from 'node:test';
import assert from 'node:assert/strict';
import {SIGNATURES,signatureFor,echoElement,newResonance,resonanceGain,
  resonanceDecay,resonanceReady,resonanceSpend,drawMotif,echoLayerFx,
  ECHO_MAX,ECHO_RADIUS} from '../src/engine/echo.js';
import {normalizePerf} from '../src/engine/perf.js';
import {readFileSync} from 'node:fs';

test('Eco: cada classe tem assinatura própria (motivo, cor, notas)',()=>{
  const motifs=new Set(),names=new Set();
  for(const cls of['marauder','duelist','ranger','shadow','witch','templar','scion']){
    const s=signatureFor(cls);
    assert.ok(s.name&&s.motif&&s.color&&s.notes.length>=4,cls);
    motifs.add(s.motif);names.add(s.name);
  }
  assert.equal(motifs.size,7);assert.equal(names.size,7);
  assert.equal(signatureFor('desconhecida').name,signatureFor('witch').name);
  assert.equal(signatureFor('WITCH').motif,'crescent');
});

test('Eco: ressonância enche com kill/crit/elite/boss e só gasta cheia',()=>{
  const r=newResonance();
  resonanceGain(r,'kill',0);assert.equal(r.value,3);
  resonanceGain(r,'crit',0);resonanceGain(r,'crit',0.1); // teto de crit/s
  assert.equal(r.value,4);
  resonanceGain(r,'crit',0.3);assert.equal(r.value,5);
  assert.equal(resonanceSpend(r),false);assert.equal(r.value,5);
  resonanceGain(r,'elite',1);resonanceGain(r,'boss',1);
  resonanceGain(r,'boss',1);assert.equal(r.value,ECHO_MAX); // trava no teto
  assert.ok(resonanceReady(r));
  resonanceDecay(r,999,10);assert.equal(r.value,ECHO_MAX); // cheio não decai
  assert.equal(resonanceSpend(r),true);assert.equal(r.value,0);
});

test('Eco: ressonância decai só depois de 5s sem ganhar',()=>{
  const r=newResonance();resonanceGain(r,'elite',0);
  resonanceDecay(r,4,1);assert.equal(r.value,20);
  resonanceDecay(r,6,2);assert.equal(r.value,17);
});

test('Eco: coreografia das 3 camadas (contrai, explode, desvanece)',()=>{
  const a0=echoLayerFx('anticipation',0),a1=echoLayerFx('anticipation',1);
  assert.ok(a1.r<a0.r&&a1.alpha>a0.alpha); // antecipação contrai e acende
  const i0=echoLayerFx('impact',0),i1=echoLayerFx('impact',1);
  assert.ok(i1.r>i0.r&&i1.alpha<i0.alpha); // impacto expande e apaga
  assert.ok(Math.abs(i1.r-ECHO_RADIUS*1.2)<1);
  const r0=echoLayerFx('residue',0),r1=echoLayerFx('residue',1);
  assert.equal(r0.r,r1.r);assert.ok(r1.alpha<r0.alpha); // resíduo fixo desvanecendo
});

test('Eco: motivo desenha em canvas falso sem asset, nas 3 fases',()=>{
  for(const s of Object.values(SIGNATURES))
    for(const phase of['anticipation','impact','residue']){
      let strokes=0;
      const ctx={save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},
        quadraticCurveTo(){},arc(){},closePath(){},scale(){},rotate(){},
        stroke(){strokes++;},fill(){}};
      drawMotif(ctx,s.motif,120,0.8,1.5,phase);
      assert.ok(strokes>=1,s.motif+'/'+phase);
    }
});

test('Eco: elemento tinge timbre/cor; shake das Opções é respeitado',()=>{
  assert.notEqual(echoElement('fire').wave,echoElement('cold').wave);
  assert.equal(echoElement('nada').color,echoElement('physical').color);
  assert.equal(normalizePerf({shake:false}).shake,false);
  assert.equal(normalizePerf({}).shake,true);
});

test('Eco: integração na run/HUD (R, snapshot, hitstop, caps)',()=>{
  const run=readFileSync(new URL('../src/engine/run.js',import.meta.url),'utf8');
  const hud=readFileSync(new URL('../src/screens/Run.jsx',import.meta.url),'utf8');
  const audio=readFileSync(new URL('../src/engine/audio.js',import.meta.url),'utf8');
  assert.match(run,/export function unleashEcho/);
  assert.match(run,/resonanceGain\(echoRes,e\.boss\?'boss'/);
  assert.match(run,/hitstopT=ECHO_HITSTOP/);
  assert.match(run,/alpha\*perf\.vfxAlpha/); // transparência das Opções
  assert.match(run,/echoFx\.length>=ECHO_FX_CAP/);
  assert.match(hud,/unleashEcho/);assert.match(hud,/hud\.echo/);
  assert.match(audio,/export function echoSfx/);
  assert.match(audio,/s\.sfx===false/); // Opções > Som
});
