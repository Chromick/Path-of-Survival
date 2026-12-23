/* Onda 9 — S11 Atlas gráfico + voidstones + Maven + favoritos ·
   2A Delve completo (Mina de Azurita). */
import {test} from 'node:test';import assert from 'node:assert';
import {readFileSync,existsSync} from 'node:fs';
import * as E from '../src/engine/engine.js';
import {ATLAS_NODES,atlasGraph,atlasPointsTotal,VOIDSTONES,
  voidstoneFloor,favouriteSlots,mapDropTier,voidstoneForBossKill,
  recordWitness,invitationReady,invitationPlan,invitationReward,
  delveUnlocked,delveMonsterLevel,delveSulphiteCost,delveSulphiteCap,
  delveNodeForDepth,delveDepthPlan,delvePath,delvePathPoint,
  darknessTick,delveChestReward,DELVE_UPGRADES,delveUpgradeCost,
  normalizeDelveState,normalizeAtlasState} from '../src/engine/onda9.js';
import {eventEligible,loadingTip} from '../src/engine/events.js';
import {musicSpecFor} from '../src/engine/onda8.js';
import {weatherFor} from '../src/engine/onda7.js';
import {enemiesFor} from '../src/engine/enemies.js';
const src=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
const seeded=seed=>()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
function fresh(cls='Witch'){const ch=E.newCharacter('Teste9',cls);
  const shared={currency:{},stashItems:[],maps:[],cards:0,divCards:{},
    uniques:[],gemsSeen:{},flaskStash:[],gemStash:[],jewelStash:[]};
  const save={v:2,characters:[ch],currentId:ch.id,shared};
  E.setSave(save);return{ch,save};}

test('S11 árvore: 36 nós, 10 ramos, ids antigos preservados, layout sem sobrepor centro',()=>{
  assert.equal(ATLAS_NODES.length,36);
  assert.equal(E.ATLAS_NODES.length,36);
  for(const id of['q1','q2','x1','r1','r2','c1','c2','g1','g2','m1','m2','b1','b2','e1','s1','s2'])
    assert.ok(E.ATLAS_MAP[id],'id antigo '+id);
  const g=atlasGraph();
  assert.equal(g.branches.length,10);
  assert.equal(g.edges.length,ATLAS_NODES.filter(n=>n.req).length);
  for(const n of g.nodes){
    assert.ok(n.x>30&&n.x<970&&n.y>25&&n.y<675,n.id+' dentro do viewBox');
    assert.ok(Math.hypot(n.x-500,n.y-350)>120,n.id+' fora do núcleo/voidstones');
    if(n.req)assert.ok(E.ATLAS_MAP[n.req],'req válido '+n.id);}
  assert.ok(ATLAS_NODES.some(n=>n.kind==='keystone'));
  assert.ok(ATLAS_NODES.some(n=>n.branch==='delve'));
  assert.ok(ATLAS_NODES.some(n=>n.branch==='maven'));
  /* toda cadeia termina numa raiz (sem ciclo) */
  for(const n of ATLAS_NODES){let cur=n,steps=0;
    while(cur.req&&steps++<10)cur=E.ATLAS_MAP[cur.req];
    assert.ok(!cur.req,'cadeia de '+n.id+' termina');}
});

test('S11 pontos: tier + tier raro + voidstone, teto 36; alocação/refund seguem valendo',()=>{
  const {ch}=fresh();ch.mapsUnlocked=true;
  ch.atlas=normalizeAtlasState({completedTiers:[1,2,3],
    completedRareTiers:[1,2],voidstones:['blazing']});
  assert.equal(atlasPointsTotal(ch.atlas),6);
  assert.equal(ch.atlas.points,6);
  assert.equal(E.allocateAtlas(ch,'d1'),true,'raiz do ramo Delve');
  assert.equal(E.allocateAtlas(ch,'d3'),false,'d3 requer d2');
  assert.equal(E.allocateAtlas(ch,'d2'),true);
  assert.equal(E.atlasBonuses(ch).delveAzurite,70);
  assert.equal(E.atlasBonuses(ch).flareRadius,70);
  const r=E.refundAtlasPoint(ch,'d1');
  assert.equal(r.ok,false,'d2 depende de d1');
  assert.equal(E.refundAtlasPoint(ch,'d2').ok,true);
  const msgs=E.recordAtlasBossBank(ch,{tier:4,rarity:'rare',danger:3});
  assert.ok(msgs.some(m=>/\+1 ponto/.test(m)));
  assert.ok(ch.atlas.completedTiers.includes(4));
  assert.ok(ch.atlas.completedRareTiers.includes(4));
  assert.equal(ch.atlas.points,8,'tier novo + raro novo');
  const again=E.recordAtlasBossBank(ch,{tier:4,rarity:'rare',danger:3});
  assert.equal(again.length,0,'repetir não paga de novo');
});

test('S11 voidstones: conquista por feito, socket, piso de tier e bônus',()=>{
  assert.equal(VOIDSTONES.length,4);
  assert.deepEqual([0,1,2,3,4].map(voidstoneFloor),[1,5,9,13,16]);
  const {ch}=fresh();
  assert.equal(voidstoneForBossKill(ch.atlas,{tier:14,rarity:'rare',danger:2}),'blazing');
  assert.equal(voidstoneForBossKill(ch.atlas,{tier:14,rarity:'magic',danger:9}),'crystallised');
  assert.equal(voidstoneForBossKill(ch.atlas,{tier:16,rarity:'normal',danger:0}),'decayed');
  assert.equal(voidstoneForBossKill(ch.atlas,{invitation:true}),'ceremonial');
  assert.equal(voidstoneForBossKill(ch.atlas,{tier:10,rarity:'rare',danger:9}),null);
  const msgs=E.recordAtlasBossBank(ch,{tier:16,rarity:'rare',danger:9});
  assert.ok(msgs.some(m=>/Decayed Voidstone/.test(m)),msgs.join(' '));
  assert.deepEqual(ch.atlas.socketedVoidstones,['decayed'],'auto-soquetada');
  assert.equal(E.atlasBonuses(ch).mapFloor,5,'1 soquetada = piso T5');
  assert.equal(E.atlasBonuses(ch).quantity,2);
  assert.equal(E.toggleVoidstone(ch,'ceremonial').ok,false,'não conquistada');
  assert.equal(E.toggleVoidstone(ch,'decayed').ok,true);
  assert.equal(E.atlasBonuses(ch).mapFloor,1,'dessocketar baixa o piso');
  assert.equal(E.toggleVoidstone(ch,'decayed').ok,true);
  /* drop respeita piso e teto desbloqueado */
  assert.equal(mapDropTier({base:2,socketed:4,unlocked:16,rng:seeded(1)}),16);
  assert.equal(mapDropTier({base:2,socketed:4,unlocked:10,rng:seeded(1)}),10);
  assert.equal(mapDropTier({base:7,socketed:0,unlocked:16,rng:()=>0.99}),7);
});

test('S11 favoritos: slots por voidstone, chance no drop, dessocketar corta excedente',()=>{
  const {ch}=fresh();ch.mapTierUnlocked=16;
  assert.equal(favouriteSlots(ch.atlas),1);
  assert.equal(E.toggleFavouriteMap(ch,14).ok,true);
  assert.equal(E.toggleFavouriteMap(ch,15).ok,false,'sem slot');
  ch.atlas.voidstones=['blazing','decayed'];
  ch.atlas.socketedVoidstones=['blazing','decayed'];
  assert.equal(favouriteSlots(ch.atlas),3);
  assert.equal(E.toggleFavouriteMap(ch,15).ok,true);
  assert.equal(E.toggleFavouriteMap(ch,16).ok,true);
  /* rng baixo = favorito; rng alto = tier base/piso */
  assert.equal(mapDropTier({base:3,socketed:2,favourites:[14,15,16],
    favouriteChance:0,unlocked:16,rng:()=>0.01})>=14,true);
  assert.equal(mapDropTier({base:3,socketed:2,favourites:[14],
    unlocked:16,rng:()=>0.99}),9,'piso de 2 voidstones');
  E.toggleVoidstone(ch,'decayed');E.toggleVoidstone(ch,'blazing');
  assert.equal(ch.atlas.favourites.length,1,'excedente cortado');
  assert.equal(E.toggleFavouriteMap(ch,99).ok,false,'tier clamp/fora');
});

test('S11 Maven: testemunha nome único, convite com 3, recompensa e Ceremonial',()=>{
  const {ch}=fresh();
  assert.equal(recordWitness(ch.atlas,'Tecelã das Sombras',11).added,true);
  assert.equal(recordWitness(ch.atlas,'Tecelã das Sombras',12).added,false,'nome repetido não conta');
  recordWitness(ch.atlas,'Rei da Salmoura',12);
  assert.equal(invitationReady(ch.atlas),false);
  const w=recordWitness(ch.atlas,'Pesadelo de Malachai',13);
  assert.equal(w.ready,true);
  const plan=invitationPlan(ch.atlas);
  assert.equal(plan.bosses.length,3);
  assert.equal(plan.tier,13);
  assert.equal(plan.monsterLevel,80);
  const reward=invitationReward(seeded(4),{splinter:60});
  assert.ok(reward.some(r=>r.name==='Crescent Splinter'&&r.count===3));
  const msgs=E.recordAtlasBossBank(ch,{tier:13,invitation:true});
  assert.ok(msgs.some(m=>/Ceremonial Voidstone/.test(m)));
  assert.equal(ch.atlas.invitationsCompleted,1);
  assert.ok(ch.atlas.socketedVoidstones.includes('ceremonial'));
});

test('2A Delve: desbloqueio Ato 4, profundidade escala nível/custo/quota',()=>{
  const {ch}=fresh();
  assert.equal(delveUnlocked(ch),false);
  ch.actUnlocked=4;assert.equal(delveUnlocked(ch),true);
  assert.ok(delveMonsterLevel(1)>=39&&delveMonsterLevel(1)<=42);
  assert.equal(delveMonsterLevel(300),83,'teto de nível');
  assert.ok(delveSulphiteCost(50)>delveSulphiteCost(1));
  const p1=delveDepthPlan(1),p60=delveDepthPlan(60,
    {upgrades:{light:5,flare:4,darkness:5,capacity:2},
     atlasFx:{flareRadius:70,darknessResist:35,delveAzurite:70}});
  assert.ok(p60.monsterLevel>p1.monsterLevel);
  assert.ok(p60.lightRadius>p1.lightRadius);
  assert.ok(p60.flareCharges>p1.flareCharges);
  assert.ok(p60.darknessResist>=70);
  assert.ok(p60.quota>p1.quota);
  assert.equal(p1.aliveCap,18,'teto de vivos (perf)');
  assert.equal(delveNodeForDepth(5).guardian,true,'guardião a cada 5');
  assert.equal(delveNodeForDepth(7).guardian,false);
  assert.deepEqual(delveNodeForDepth(12),delveNodeForDepth(12),
    'prévia da tela = nó da run (determinístico)');
  assert.equal(E.monsterLevelFor({kind:'delve',depth:60}),delveMonsterLevel(60));
  assert.match(E.runLabel({kind:'delve',depth:12}),/Mina de Azurita · prof\. 12/);
  assert.equal(eventEligible('delve',{kind:'delve',depth:3}),false,
    'modo próprio sem evento solto');
  assert.match(loadingTip({kind:'delve',depth:3}),/flare/);
  assert.equal(musicSpecFor({kind:'delve',depth:3}).kind,'delve');
  assert.equal(weatherFor({kind:'delve',depth:3}).n,0,'sem clima na mina');
  assert.ok(enemiesFor({kind:'delve',depth:3}).length>0);
});

test('2A trilho: caminho determinístico, ponto interpolado e fim no nó',()=>{
  const path=delvePath(9);
  assert.deepEqual(path,delvePath(9));
  assert.ok(path.length>2200&&path.length<2900,'trilho ~2,6k px: '+path.length);
  const start=delvePathPoint(path,0),end=delvePathPoint(path,path.length);
  assert.deepEqual([start.x,start.y],[0,0]);
  assert.equal(end.x,path.points[path.points.length-1].x);
  const mid=delvePathPoint(path,path.length/2);
  assert.ok(Number.isFinite(mid.x)&&Number.isFinite(mid.ang));
  assert.deepEqual(delvePathPoint(path,99999),end,'clamp no fim');
});

test('2A escuridão: stack fora da luz, resistência reduz, luz dissipa',()=>{
  let s={stacks:0,timer:0};
  for(let i=0;i<20;i++)s=darknessTick(s,0.5,{inLight:false,dpsPct:2,resist:0});
  assert.equal(s.stacks,10,'teto de stacks');
  assert.equal(s.dpsPct,20);
  const resisted=darknessTick({stacks:10,timer:0},0.1,
    {inLight:false,dpsPct:2,resist:50});
  assert.equal(resisted.dpsPct,10,'resistência corta metade');
  let lit={stacks:10,timer:0};
  for(let i=0;i<10;i++)lit=darknessTick(lit,0.5,{inLight:true,dpsPct:2});
  assert.equal(lit.stacks,0,'luz dissipa');
  assert.equal(lit.dpsPct,0);
});

test('2A baú do nó: fósseis/resonadores/azurita sempre, profundidade e tipo pesam',()=>{
  for(const node of['azurite','fossil','resonator','currency','city']){
    const r=delveChestReward(10,node,seeded(11));
    assert.ok(r.some(x=>/Fossil$/.test(x.name||'')),node+' fóssil');
    assert.ok(r.some(x=>/Resonator$/.test(x.name||'')),node+' resonador');
    assert.ok(r.some(x=>x.name==='Azurite'&&x.count>0),node+' azurita');}
  const shallow=delveChestReward(2,'azurite',seeded(3));
  const deep=delveChestReward(90,'azurite',seeded(3));
  const az=r=>r.find(x=>x.name==='Azurite').count;
  assert.ok(az(deep)>az(shallow)*3,'azurita escala com profundidade');
  assert.ok(deep.some(x=>/Prime .* Resonator/.test(x.name||'')),
    'profundo paga Prime');
  const bonus=delveChestReward(20,'fossil',seeded(5),{delveAzurite:100});
  const plain=delveChestReward(20,'fossil',seeded(5));
  assert.ok(az(bonus)>az(plain),'nó do Atlas aumenta azurita');
  /* todo fóssil/resonador do baú existe no catálogo de currency */
  const catalog=new Set(E.CURRENCIES.map(c=>c[0]));
  for(let d=1;d<=100;d+=7)
    for(const r of delveChestReward(d,'city',seeded(d)))
      if(r.kind==='currency')assert.ok(catalog.has(r.name),r.name);
});

test('2A upgrades do Niko: custo em azurita, teto, tanque de enxofre',()=>{
  const {ch,save}=fresh();
  assert.equal(DELVE_UPGRADES.length,4);
  assert.ok(delveUpgradeCost(5)>delveUpgradeCost(0));
  assert.equal(E.buyDelveUpgrade(save.shared,ch,'light').ok,false,'sem azurita');
  save.shared.currency.Azurite=5000;
  const r=E.buyDelveUpgrade(save.shared,ch,'light');
  assert.equal(r.ok,true);
  assert.equal(ch.delve.upgrades.light,1);
  assert.ok(save.shared.currency.Azurite<5000,'gastou azurita');
  assert.equal(E.buyDelveUpgrade(save.shared,ch,'nada').ok,false);
  ch.delve.upgrades.capacity=10;
  assert.equal(delveSulphiteCap(ch.delve.upgrades),3600);
  E.gainSulphite(ch,99999); /* enxofre respeita o tanque */
  assert.equal(ch.delve.sulphite,3600);
});

test('migração save: atlas/delve antigos ganham estado novo sem perder alocação',()=>{
  const old={name:'Velho',cls:'Witch',mapTierUnlocked:16,
    atlas:{points:15,allocated:['q1','q2','x1','nope'],
      completedTiers:[16]}};
  E.migrateChar(old);
  assert.deepEqual(old.atlas.allocated,['q1','q2','x1'],'nó inválido sai, resto fica');
  assert.ok(old.atlas.voidstones.includes('decayed'),'T16 bancado = Decayed');
  assert.ok(old.atlas.voidstones.includes('blazing'),'T14+ = Blazing (migração)');
  assert.equal(old.atlas.socketedVoidstones.length,2);
  assert.ok(old.atlas.points>=18);
  assert.equal(old.delve.depth,1);
  assert.equal(old.delve.sulphite,300,'tanque inicial pra primeira descida');
  const corrupt=normalizeAtlasState({allocated:'x',voidstones:['nope'],
    favourites:[99,3,3],witnesses:[{name:'A',tier:99},null]});
  assert.deepEqual(corrupt.allocated,[]);
  assert.deepEqual(corrupt.voidstones,[]);
  assert.deepEqual(corrupt.favourites,[3]);
  assert.equal(corrupt.witnesses[0].tier,16);
  const d=normalizeDelveState({depth:-5,sulphite:99999,
    upgrades:{light:99,flare:-1}});
  assert.equal(d.depth,1);assert.equal(d.upgrades.light,10);
  assert.equal(d.upgrades.flare,0);
  assert.ok(d.sulphite<=delveSulphiteCap(d.upgrades));
  const {ch}=fresh();
  assert.equal(ch.delve.sulphite,300);
  assert.deepEqual(ch.atlas.witnesses,[]);
});

test('integração: run/menu/HUD executam mina, convite e atlas gráfico',()=>{
  const run=src('engine/run.js'),menu=src('screens/Menu.jsx'),
    hud=src('screens/Run.jsx'),app=src('App.jsx');
  for(const token of['startMine','updateMine','useFlare','mineContinue',
    'mineBank','drawMine','drawMineDarkness','darknessTick',
    'delveChestReward','recordWitness','invitationReward',
    'mapDropTierNow','recordAtlasBossBank','sulphiteGain'])
    assert.ok(run.includes(token),'run.js: '+token);
  for(const token of['atlasGraph','VOIDSTONES','toggleVoidstone',
    'toggleFavouriteMap','invitationReady','MINA DE AZURITA',
    'buyDelveUpgrade','delveNodeForDepth','DESCER PRA MINA'])
    assert.ok(menu.includes(token),'Menu.jsx: '+token);
  for(const token of['events?.mine','useFlare','delveNode','mineContinue',
    'events?.invitation'])
    assert.ok(hud.includes(token),'Run.jsx: '+token);
  assert.ok(app.includes("sel.kind==='delve'"),'loading da mina');
  /* assets referenciados existem (chão da mina = Ato 4) */
  assert.ok(existsSync(new URL('../public/ground-act4.webp',import.meta.url)));
  assert.ok(existsSync(new URL('../public/sprites/cur/aberrant-fossil.png',import.meta.url)));
  assert.ok(existsSync(new URL('../public/sprites/cur/prime-chaotic-resonator.png',import.meta.url)));
  /* perf: tetos declarados da mina e overlay único */
  assert.match(run,/aliveCap:18|plan\.aliveCap/);
  assert.match(run,/_darkCv/);
});
