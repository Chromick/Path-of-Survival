/* VITRAL NEGRO iso 2,5D: projeção, movimento de tela, profundidade,
   identidade aplicada e save preservado. */
import {test} from 'node:test';import assert from 'node:assert';
import {readFileSync,existsSync} from 'node:fs';
import {isoProject,isoUnproject,isoAngle,sortByDepth,screenDirToWorld,
  visibleTiles,isoProps,ISO_TILE_HW,ISO_TILE_HH} from '../src/engine/iso.js';
const src=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
const near=(a,b)=>Math.abs(a-b)<1e-9;

test('projeção dimétrica 2:1 e inversa exata',()=>{
  assert.ok(near(ISO_TILE_HW,2*ISO_TILE_HH),'losango 2:1');
  const e=isoProject(100,0);assert.ok(e.x>0&&e.y>0,'leste do mundo = baixo-direita');
  const n=isoProject(0,-100);assert.ok(n.x>0&&n.y<0,'norte do mundo = cima-direita');
  for(const[x,y]of[[0,0],[300,-120],[-999,555]]){
    const s=isoProject(x,y),w=isoUnproject(s.x,s.y);
    assert.ok(near(w.x,x)&&near(w.y,y),'ida e volta '+x+','+y);}
  assert.ok(near(isoAngle(1,0),Math.atan2(.5,1)),'ângulo leste projetado');
});

test('WASD é direção de tela (W sobe na tela)',()=>{
  const up=screenDirToWorld(0,-1),s=isoProject(up.x,up.y);
  assert.ok(near(s.x,0)&&s.y<0,'W projeta reto pra cima');
  const right=screenDirToWorld(1,0),s2=isoProject(right.x,right.y);
  assert.ok(s2.x>0&&near(s2.y,0),'D projeta reto pra direita');
  assert.ok(near(Math.hypot(up.x,up.y),1),'normalizado');
});

test('profundidade por x+y e props determinísticos',()=>{
  const sorted=sortByDepth([{x:10,y:10},{x:-50,y:0},{x:0,y:100}]);
  assert.deepEqual(sorted.map(o=>o.x+o.y),[-50,20,100]);
  const a=isoProps(1280,720,0,0),b=isoProps(1280,720,0,0);
  assert.deepEqual(a,b,'mesma célula, mesmo prop (sem estado)');
  assert.ok(a.some(p=>p.kind==='pillar'),'tem pilar visível');
  const t=visibleTiles(1280,720,0,0);
  assert.ok((t.i1-t.i0)*(t.j1-t.j0)<900,'tiles visíveis com teto de performance');
});

test('identidade Vitral Negro aplicada, sem Survivor nas telas',()=>{
  for(const f of['screens/Login.jsx','screens/Menu.jsx','App.jsx'])
    assert.match(src(f),/Logo/,'logo em '+f);
  assert.doesNotMatch(src('screens/Login.jsx')+src('screens/Menu.jsx')+src('App.jsx'),
    /logo\.webp|PATH OF SURVIVOR/,'sem logo/nome antigo');
  assert.match(src('screens/Run.jsx'),/VITRAL NEGRO/,'morte/loading com nome novo');
  assert.match(src('index.css'),/vitral-frame/,'moldura vitral no CSS');
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  assert.match(html,/<title>Vitral Negro<\/title>/);
  assert.match(html,/favicon\.svg/);
  assert.ok(existsSync(new URL('../public/favicon.svg',import.meta.url)));
});

test('run projeta iso e save antigo preservado',()=>{
  const run=src('engine/run.js');
  assert.match(run,/isoProject\(o\.x-P\.x,o\.y-P\.y\)/,'projetor mundo->tela');
  assert.match(run,/drawIsoGround\(S\)/,'chão losango');
  assert.match(run,/screenDirToWorld\(mx,my\)/,'movimento de tela');
  assert.match(run,/isoDepth\(e\)>isoDepth\(P\)/,'inimigo da frente cobre jogador');
  assert.match(src('App.jsx'),/path-of-survival-v1/,'chave de save antiga mantida');
});
