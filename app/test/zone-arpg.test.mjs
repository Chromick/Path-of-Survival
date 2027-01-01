import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine/engine.js';
import * as Z from '../src/engine/zone.js';

const witch=()=>E.newCharacter('Tecela','Witch');
const zone=(sel={kind:'act',act:1},ch=witch())=>Z.createZone(sel,ch,{rng:()=>0.5});

test('zona finita: packs posicionados, elite, chefe, portal, sem spawn contínuo',()=>{
  const st=zone();const total=st.enemies.length;
  assert.ok(total>20&&total<60);
  assert.ok(st.elite&&st.boss&&st.portal&&st.waypoint);
  assert.equal(st.doorOpen,false);
  for(let i=0;i<600;i++)Z.updateZone(st,{},1/60,{});
  assert.equal(st.enemies.length,total); // tempo não cria horda
  assert.equal(st.ended,null);
});
test('layout conectado: elite alcançável com porta fechada, chefe só depois dela',()=>{
  const reach=doorOpen=>{
    const seen=new Set(),q=[[3,3]];
    while(q.length){const[x,y]=q.pop(),k=x+','+y;if(seen.has(k))continue;seen.add(k);
      for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
        const nx=x+dx,ny=y+dy;
        if(!Z.isWallTile(nx,ny,doorOpen))q.push([nx,ny]);}}
    return seen;};
  const closed=reach(false),open=reach(true);
  const tileOf=o=>[Math.floor(o.x/Z.TILE),Math.floor(o.y/Z.TILE)].join(',');
  const st=zone();
  assert.ok(closed.has(tileOf(st.elite)));
  assert.ok(!closed.has(tileOf(st.boss)));
  assert.ok(open.has(tileOf(st.boss))&&open.has(tileOf(st.portal)));
});
test('combate manual: skill só com clique/tecla, gasta mana e tem cooldown',()=>{
  const st=zone();const mana=st.player.mana;
  for(let i=0;i<120;i++)Z.updateZone(st,{},1/60,{});
  assert.equal(st.projectiles.length,0); // nada automático
  const aim={x:st.player.x+300,y:st.player.y};
  assert.equal(Z.castSkill(st,0,aim,{}).ok,true);
  assert.ok(st.player.mana<mana);assert.equal(st.projectiles.length,1);
  assert.equal(Z.castSkill(st,0,aim,{}).reason,'cooldown');
  st.skills[0].cd=0;st.player.mana=0;
  assert.equal(Z.castSkill(st,0,aim,{}).reason,'mana');
});
test('WASD move em direção de tela e parede bloqueia',()=>{
  const st=zone();const x0=st.player.x,y0=st.player.y;
  for(let i=0;i<30;i++)Z.updateZone(st,{up:true},1/60,{});
  assert.ok(st.player.y<y0||st.player.x!==x0);
  st.player.x=Z.TILE*1.4;st.player.y=Z.TILE*3.5;
  for(let i=0;i<240;i++)Z.updateZone(st,{left:true},1/60,{});
  assert.ok(st.player.x>Z.TILE); // não atravessa a parede oeste
});
test('elite abre a porta, chefe abre portal, loot pega com E',()=>{
  const st=zone();let loot=null;
  const cb={charLevel:1,onLoot:l=>loot=l};
  for(const e of st.enemies)if(e!==st.elite&&e!==st.boss)e.dead=true;
  st.elite.hp=1;Z.castSkill(st,0,{x:st.elite.x,y:st.elite.y},cb);
  st.player.x=st.elite.x-120;st.player.y=st.elite.y;
  st.skills[0].cd=0;Z.castSkill(st,0,{x:st.elite.x,y:st.elite.y},cb);
  for(let i=0;i<60&&!st.eliteDead;i++)Z.updateZone(st,{},1/60,cb);
  assert.equal(st.eliteDead,true);assert.equal(st.doorOpen,true);
  assert.ok(st.loot.length>=2);
  st.player.x=st.loot[0].x;st.player.y=st.loot[0].y;
  assert.equal(Z.interact(st,cb).ok,true);assert.ok(loot);
  st.boss.hp=1;st.player.x=st.boss.x-120;st.player.y=st.boss.y;st.skills[0].cd=0;st.player.mana=99;
  Z.castSkill(st,0,{x:st.boss.x,y:st.boss.y},cb);
  for(let i=0;i<60&&!st.bossDead;i++)Z.updateZone(st,{},1/60,cb);
  assert.equal(st.bossDead,true);
  st.player.x=st.portal.x;st.player.y=st.portal.y;
  assert.equal(Z.interact(st,cb).type,'portal');assert.equal(st.ended,'complete');
});
test('morte encerra, penalidade é 10% do nível sem deslevelar',()=>{
  const ch=witch();ch.level=5;ch.charXP=E.xpForLevel(5)+1000;
  const pen=Z.deathPenaltyXP(ch,E.xpForLevel);
  assert.ok(pen>0&&pen<=1000);
  const st=zone({kind:'act',act:1},ch);st.player.hp=1;
  const e=st.enemies[0];e.x=st.player.x+30;e.y=st.player.y;e.aggro=true;e.atkT=0;e.kind='tank';
  Z.updateZone(st,{},1/60,{});
  assert.equal(st.ended,'death');
});
test('mapa reusa a zona com tier e modificadores, frasco e Eco funcionam',()=>{
  const ch=witch();
  const st=Z.createZone({kind:'map',tier:8},ch,{rng:()=>0.5,mapMods:['pack','life']});
  assert.match(st.title,/Mapa Tier 8/);assert.ok(st.fx.enemyLife>0);
  assert.ok(st.enemies.some(e=>e.pack==='extra'));
  st.player.hp=10;assert.equal(Z.useFlaskZone(st,ch,0).ok,true);assert.ok(st.player.hp>10);
  assert.equal(Z.unleashEchoZone(st,{}).ok,false);
  st.resonance.value=100;assert.equal(Z.unleashEchoZone(st,{}).ok,true);
});
test('skills vêm das gemas equipadas com suportes ligados',()=>{
  const st=zone();
  assert.equal(st.skills[0].name,'Fireball');
  assert.deepEqual(st.skills[0].supports,['Elemental Proliferation Support']);
  assert.equal(st.skills[0].key,'Clique');
});
