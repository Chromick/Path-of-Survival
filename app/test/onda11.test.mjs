/* Onda 11 — 19A Kingsmarch (hub-cidade: ferreiro/disenchant/barco/
   runesmith melhoráveis) + 17A Sanctum (salas com escolha de caminho,
   resolve, relíquias, Lycia, recompensa banca nos checkpoints). */
import {test} from 'node:test';import assert from 'node:assert';
import {readFileSync,existsSync} from 'node:fs';
import * as E from '../src/engine/engine.js';
import {KINGSMARCH_UNLOCK_ACT,BUILDING_MAX_LEVEL,BUILDINGS,BUILDING_MAP,
  kingsmarchUnlocked,defaultKingsmarchState,normalizeKingsmarchState,
  gainGold,goldForRun,buildingUpgradeCost,buildingEffectText,
  smithQualityCap,smithCost,smithCanWork,disenchantDust,disenchantMul,
  SHIP_PORTS,SHIP_PORT_MAP,shipCargoCap,shipPlan,shipReward,
  RUNE_ENCHANTS,RUNE_MAP,runeTierUnlocked,runeEnchantCost,rollRuneEnchant,
  SANCTUM_UNLOCK_ACT,SANCTUM_FLOORS,SANCTUM_ROOMS_PER_FLOOR,
  SANCTUM_TOTAL_ROOMS,RELIC_SLOTS,SANCTUM_ROOM_TYPES,SANCTUM_ROOM_MAP,
  sanctumUnlocked,sanctumMonsterLevel,RELICS,RELIC_MAP,
  normalizeSanctumState,relicFx,grantRelic,toggleRelicEquip,
  SANCTUM_BOONS,SANCTUM_AFFLICTIONS,rollBoonOffers,rollAffliction,
  sanctumRoomOffers,sanctumRoomPlan,resolveMaxFor,resolveLossFor,
  sanctumRoomReward,lyciaReward,merchantOffers,pendingSummary}
  from '../src/engine/onda11.js';
import {eventEligible,loadingTip} from '../src/engine/events.js';
import {enemiesFor,bossKitFor} from '../src/engine/enemies.js';
const src=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
const seeded=seed=>()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
function fresh(cls='Witch'){const ch=E.newCharacter('Teste11',cls);
  const shared={currency:{},stashItems:[],maps:[],cards:0,divCards:{},
    uniques:[],gemsSeen:{},flaskStash:[],gemStash:[],jewelStash:[]};
  const save={v:2,characters:[ch],currentId:ch.id,shared};
  E.setSave(save);return{ch,save,shared};}

test('19A catálogo: 4 prédios melhoráveis com NPC e efeito por nível',()=>{
  assert.deepEqual(BUILDINGS.map(b=>b.id),
    ['smith','disenchant','ship','runesmith']);
  for(const b of BUILDINGS){
    assert.ok(b.name&&b.icon&&b.color&&b.desc&&b.npc,b.id+' completo');
    for(let lv=1;lv<=BUILDING_MAX_LEVEL;lv++)
      assert.ok(buildingEffectText(b.id,lv).length>8,b.id+' nv.'+lv);}
  assert.equal(KINGSMARCH_UNLOCK_ACT,4);
  assert.equal(kingsmarchUnlocked({actUnlocked:3}),false);
  assert.equal(kingsmarchUnlocked({actUnlocked:4}),true);
  assert.equal(E.BUILDINGS.length,4);
});

test('19A estado: migração defensiva de save antigo/lixo',()=>{
  const norm=normalizeKingsmarchState({gold:-50,
    buildings:{smith:99,ship:0,lixo:3},
    ship:{port:'ngakanu',cargo:5000,runsTotal:4,runsLeft:9},
    stats:{disenchanted:7}});
  assert.equal(norm.gold,0);
  assert.equal(norm.buildings.smith,5,'nível clampado no teto');
  assert.equal(norm.buildings.ship,1);
  assert.equal(norm.buildings.disenchant,1,'prédio ausente nasce nv.1');
  assert.equal(norm.ship.runsLeft,4,'runsLeft clampado no total');
  assert.equal(norm.stats.disenchanted,7);
  assert.equal(normalizeKingsmarchState({ship:{port:'lixo'}}).ship,null);
  assert.deepEqual(normalizeKingsmarchState(null),defaultKingsmarchState());
  const k=defaultKingsmarchState();
  assert.equal(gainGold(k,250),250);assert.equal(k.gold,250);
});

test('19A ouro da run: kills/chefes/nível escalam, morte paga menos',()=>{
  const base=goldForRun({kills:300,bosses:1,monsterLevel:45,reason:'boss'});
  assert.ok(base>400&&base<900,'faixa sã: '+base);
  assert.ok(goldForRun({kills:600,bosses:1,monsterLevel:45,reason:'boss'})>base);
  assert.ok(goldForRun({kills:300,bosses:3,monsterLevel:45,reason:'boss'})>base);
  assert.ok(goldForRun({kills:300,bosses:1,monsterLevel:80,reason:'boss'})>base);
  assert.ok(goldForRun({kills:300,bosses:1,monsterLevel:45,reason:'death'})<base);
  assert.equal(goldForRun({}),0);
});

test('19A melhorar prédio: custo sobe, poeira entra, teto no nv.5',()=>{
  assert.deepEqual(buildingUpgradeCost(1),{gold:600,dust:0});
  assert.ok(buildingUpgradeCost(2).dust>0);
  assert.ok(buildingUpgradeCost(4).gold>buildingUpgradeCost(3).gold);
  assert.equal(buildingUpgradeCost(5),null);
  const{ch,shared}=fresh();ch.actUnlocked=4;
  assert.equal(E.upgradeBuilding(shared,ch,'smith').ok,false,'sem ouro não melhora');
  ch.kingsmarch.gold=10000;
  let r=E.upgradeBuilding(shared,ch,'smith');
  assert.ok(r.ok);assert.equal(ch.kingsmarch.buildings.smith,2);
  assert.equal(ch.kingsmarch.gold,9400);
  r=E.upgradeBuilding(shared,ch,'smith');
  assert.equal(r.ok,false,'nv.3 pede poeira');
  E.giveCurrency(shared,ch,'Thaumaturgic Dust',5000);
  r=E.upgradeBuilding(shared,ch,'smith');
  assert.ok(r.ok);assert.equal(ch.kingsmarch.buildings.smith,3);
  assert.ok(E.currencyTotal(shared,ch,'Thaumaturgic Dust')<5000,'poeira gasta');
  ch.kingsmarch.buildings.smith=5;
  assert.equal(E.upgradeBuilding(shared,ch,'smith').ok,false,'nv.5 é o teto');
  const locked=fresh();locked.ch.actUnlocked=2;
  locked.ch.kingsmarch.gold=99999;
  assert.equal(E.upgradeBuilding(locked.shared,locked.ch,'ship').ok,false,
    'antes do Ato 4 a cidade não abre');
});

test('19A ferreiro: quality além de 20% até o teto do prédio, pago em ouro',()=>{
  assert.equal(smithQualityCap(1),22);
  assert.equal(smithQualityCap(5),30);
  assert.ok(smithCost({quality:20,ilvl:50},5)<smithCost({quality:20,ilvl:50},1),
    'prédio maior barateia');
  assert.ok(smithCanWork({kind:'item',slot:'weapon'}));
  assert.equal(smithCanWork({kind:'item',slot:'ring'}),false);
  const{ch}=fresh();ch.actUnlocked=4;ch.kingsmarch.gold=5000;
  const weapon=ch.gear.weapon;weapon.quality=20;
  const r=E.smithWork(ch,weapon);
  assert.ok(r.ok);assert.equal(weapon.quality,21,'passou dos 20% normais');
  assert.ok(ch.kingsmarch.gold<5000);
  weapon.quality=22;
  assert.equal(E.smithWork(ch,weapon).ok,false,'teto do nv.1 é 22%');
  ch.kingsmarch.buildings.smith=5;weapon.quality=29;
  assert.ok(E.smithWork(ch,weapon).ok);
  assert.equal(weapon.quality,30);
  ch.kingsmarch.gold=0;weapon.quality=10;
  assert.equal(E.smithWork(ch,weapon).ok,false,'sem ouro sem serviço');
});

test('19A disenchant: raridade/ilvl/quality/corrupção e nível mandam na poeira',()=>{
  const rng=()=>0.5;
  const normal=disenchantDust({kind:'item',rarity:'normal',ilvl:40},1,rng);
  const magic=disenchantDust({kind:'item',rarity:'magic',ilvl:40},1,rng);
  const rare=disenchantDust({kind:'item',rarity:'rare',ilvl:40},1,rng);
  const unique=disenchantDust({kind:'item',rarity:'unique',ilvl:40},1,rng);
  assert.ok(normal<magic&&magic<rare&&rare<unique,'raridade escala');
  assert.ok(unique>rare*5,'único rende muito mais');
  assert.ok(disenchantDust({kind:'item',rarity:'rare',ilvl:80},1,rng)>rare);
  assert.ok(disenchantDust({kind:'item',rarity:'rare',ilvl:40,quality:20},1,rng)>rare);
  assert.ok(disenchantDust({kind:'item',rarity:'rare',ilvl:40,corrupted:true},1,rng)>rare);
  assert.equal(disenchantMul(5),2);
  assert.ok(disenchantDust({kind:'item',rarity:'rare',ilvl:40},5,rng)>rare);
  assert.equal(disenchantDust({kind:'gem'},1,rng),0);
  const{ch,shared}=fresh();ch.actUnlocked=4;
  const item=E.rollItem(50,'armor','rare');ch.inventory.push(item);
  const before=ch.inventory.length;
  const r=E.disenchantItem(shared,ch,item,seeded(7));
  assert.ok(r.ok&&r.dust>0);
  assert.ok(!ch.inventory.includes(item),'item quebrado sai do inventário');
  assert.equal(E.currencyTotal(shared,ch,'Thaumaturgic Dust'),r.dust);
  assert.equal(E.disenchantItem(shared,ch,ch.gear.weapon).ok,false,
    'gear equipado está a salvo');
});

test('19A barco: porto/carga/risco, tick por run e coleta com loot',()=>{
  assert.equal(SHIP_PORTS.length,3);
  assert.equal(shipCargoCap(1),1000);
  assert.equal(shipCargoCap(5),20000);
  const plan=shipPlan('ngakanu',1000,1);
  assert.equal(plan.runs,4);
  assert.ok(plan.expectedGold>plan.cargo);
  assert.ok(shipPlan('ngakanu',1000,5).risk<plan.risk,'porto maior, menos risco');
  assert.equal(shipPlan('riben',1000,4).runs,1,'nv.4 encurta a viagem');
  const reward=shipReward({port:'pondium',cargo:2000},3,seeded(3));
  assert.ok(reward.gold>2000,'ouro multiplicado');
  assert.ok(reward.loot.length>=2);
  for(const l of reward.loot)assert.ok(l.kind,'kind válido '+l.kind);
  const{ch,shared}=fresh();ch.actUnlocked=4;ch.kingsmarch.gold=3000;
  assert.equal(E.shipSend(ch,'riben',5000).ok,false,'carga acima do porto nv.1');
  let r=E.shipSend(ch,'riben',1000);
  assert.ok(r.ok);assert.equal(ch.kingsmarch.gold,2000);
  assert.equal(E.shipSend(ch,'riben',100).ok,false,'um barco por vez');
  assert.equal(E.shipClaim(shared,ch).ok,false,'ainda no mar');
  assert.equal(E.shipTick(ch),null,'1ª run: ainda viajando');
  assert.ok(E.shipTick(ch),'2ª run: atracou');
  r=E.shipClaim(shared,ch,seeded(11));
  assert.ok(r.ok&&r.gold>0);
  assert.equal(ch.kingsmarch.ship,null);
  assert.ok(ch.kingsmarch.gold>2000,'ouro do retorno entrou');
  assert.equal(ch.kingsmarch.stats.shipsClaimed,1);
});

test('19A runesmith: tiers por nível, custo em poeira+ouro, efeito na build',()=>{
  assert.equal(runeTierUnlocked(1),1);
  assert.equal(runeTierUnlocked(3),2);
  assert.equal(runeTierUnlocked(5),3);
  assert.ok(runeEnchantCost(3).dust>runeEnchantCost(1).dust);
  const rolled=rollRuneEnchant('fire',2);
  assert.equal(rolled.affixes.dmg,14);
  assert.ok(rolled.label.includes('14'));
  assert.equal(rollRuneEnchant('lixo',1),null);
  const{ch,shared}=fresh();ch.actUnlocked=4;
  ch.kingsmarch.gold=5000;
  E.giveCurrency(shared,ch,'Thaumaturgic Dust',20000);
  assert.equal(E.runeEnchantWeapon(shared,ch,'fire',3).ok,false,
    'tier 3 pede runesmith nv.5');
  const dmgBefore=E.bonuses(ch).dmg;
  const r=E.runeEnchantWeapon(shared,ch,'fire',1);
  assert.ok(r.ok);
  assert.equal(ch.gear.weapon.runeEnchant.id,'fire');
  assert.equal(E.bonuses(ch).dmg,dmgBefore+8,'runa entra no bônus da build');
  ch.kingsmarch.buildings.runesmith=5;
  assert.ok(E.runeEnchantWeapon(shared,ch,'storm',3).ok);
  assert.equal(ch.gear.weapon.runeEnchant.id,'storm','re-encantar substitui');
  assert.ok(E.bonuses(ch).crit>=8);
});

test('17A catálogo: 8 salas, 3 andares × 4, Lycia no fim',()=>{
  assert.equal(SANCTUM_ROOM_TYPES.length,8);
  for(const id of['combat','guardian','treasure','fountain','shrine',
    'merchant','affliction','lycia'])
    assert.ok(SANCTUM_ROOM_MAP[id],id);
  for(const r of SANCTUM_ROOM_TYPES)
    assert.ok(r.name&&r.icon&&r.color&&r.desc&&r.rewardLabel,r.id);
  assert.equal(SANCTUM_FLOORS,3);
  assert.equal(SANCTUM_ROOMS_PER_FLOOR,4);
  assert.equal(SANCTUM_TOTAL_ROOMS,12);
  assert.equal(SANCTUM_UNLOCK_ACT,8);
  assert.equal(sanctumUnlocked({actUnlocked:7}),false);
  assert.equal(sanctumUnlocked({actUnlocked:8}),true);
  assert.ok(sanctumMonsterLevel({actUnlocked:8})>=58);
  assert.ok(sanctumMonsterLevel({actUnlocked:11,mapsUnlocked:true,
    mapTierUnlocked:16})<=83);
});

test('17A caminho: 3 ofertas distintas, fonte garantida com resolve baixo, Lycia fixa',()=>{
  for(let seed=1;seed<30;seed++){
    const offers=sanctumRoomOffers(1,1,seeded(seed));
    assert.equal(offers.length,3);
    assert.equal(new Set(offers).size,3,'distintas');
    assert.ok(!offers.includes('lycia'),'Lycia só no fim');}
  const low=sanctumRoomOffers(2,2,seeded(5),{resolvePct:0.2});
  assert.ok(low.includes('fountain'),'resolve baixo garante fonte');
  assert.deepEqual(sanctumRoomOffers(3,3,seeded(1)),['lycia']);
  assert.ok(!sanctumRoomOffers(1,0,seeded(2)).includes('merchant'),
    'mercador não abre o andar');
});

test('17A plano da sala: quota/aureu/escala sobem, checkpoint no fim do andar',()=>{
  const first=sanctumRoomPlan('combat',1,0,66);
  const late=sanctumRoomPlan('combat',3,2,66);
  assert.ok(late.quota>first.quota);
  assert.ok(late.aureu>first.aureu);
  assert.ok(late.hpMul>first.hpMul&&late.dmgMul>first.dmgMul);
  assert.ok(first.aliveCap<=15,'teto de vivos (perf)');
  assert.equal(sanctumRoomPlan('combat',1,3,66).checkpoint,true);
  assert.equal(sanctumRoomPlan('combat',1,2,66).checkpoint,false);
  assert.equal(sanctumRoomPlan('lycia',3,3,66).final,true);
  assert.equal(sanctumRoomPlan('lycia',3,3,66).checkpoint,false);
  assert.equal(sanctumRoomPlan('fountain',1,1,66).quota,0);
  assert.equal(sanctumRoomPlan('merchant',1,1,66).aureu,0);
});

test('17A resolve: dano drena proporcional, relíquia/bênção/maldição ajustam',()=>{
  assert.equal(resolveMaxFor({resolveMax:35}),135);
  assert.equal(resolveLossFor(0,1000,{}),0);
  const small=resolveLossFor(30,1000,{});
  const big=resolveLossFor(150,1000,{});
  assert.ok(big>small&&small>=1);
  assert.ok(resolveLossFor(10000,1000,{})<=18,'teto por golpe');
  assert.ok(resolveLossFor(150,1000,{resolveLess:30})<big,'véu protege');
  assert.ok(resolveLossFor(150,1000,{resolveLess:-30})>big,'maldição cobra');
});

test('17A relíquias: coleção, equipar até 2, efeito somado, migração',()=>{
  assert.equal(RELICS.length,8);
  const norm=normalizeSanctumState({relics:['chalice','lixo','veil'],
    equipped:['veil','chalice','tome'],entered:3});
  assert.deepEqual(norm.relics,['chalice','veil']);
  assert.deepEqual(norm.equipped,['veil','chalice']);
  assert.equal(norm.entered,3);
  const s=normalizeSanctumState(null);
  const r1=grantRelic(s,seeded(1));
  assert.ok(r1&&s.relics.includes(r1.id));
  assert.ok(s.equipped.includes(r1.id),'equipa sozinha se há vaga');
  grantRelic(s,seeded(2));grantRelic(s,seeded(3));
  assert.equal(s.equipped.length,RELIC_SLOTS,'teto de equipadas');
  const third=s.relics.find(id=>!s.equipped.includes(id));
  assert.equal(toggleRelicEquip(s,third).ok,false,'sem vaga não equipa');
  assert.ok(toggleRelicEquip(s,s.equipped[0]).ok,'desequipa');
  assert.ok(toggleRelicEquip(s,third).ok,'agora equipa');
  const fx=relicFx({relics:['chalice','veil'],equipped:['chalice','veil']});
  assert.equal(fx.resolveMax,35);
  assert.equal(fx.resolveLess,30);
  const full={relics:RELICS.map(r=>r.id),equipped:[]};
  assert.equal(grantRelic(full,seeded(1)),null,'coleção completa');
});

test('17A bênçãos/maldições e mercador de aureu',()=>{
  assert.ok(SANCTUM_BOONS.length>=5&&SANCTUM_AFFLICTIONS.length>=4);
  const offers=rollBoonOffers(seeded(4),2);
  assert.equal(offers.length,2);
  assert.notEqual(offers[0].id,offers[1].id);
  assert.ok(rollAffliction(seeded(4)).fx);
  const shop=merchantOffers(2,seeded(4));
  assert.ok(shop.some(o=>o.kind==='resolve'));
  assert.ok(shop.some(o=>o.kind==='relic'));
  assert.ok(shop.every(o=>o.price>0));
  const shopFull=merchantOffers(2,seeded(4),{relicsComplete:true});
  assert.ok(shopFull.some(o=>o.kind==='cache'),'coleção completa vira baú');
});

test('17A recompensa pendente por sala e prêmio da Lycia',()=>{
  for(const room of SANCTUM_ROOM_TYPES){
    const out=sanctumRoomReward(room.id,2,seeded(9));
    for(const l of out)assert.ok(l.kind,room.id+' kind válido');}
  assert.equal(sanctumRoomReward('fountain',1,seeded(1)).length,0,
    'fonte paga em resolve, não loot');
  assert.ok(sanctumRoomReward('guardian',3,seeded(2)).length>=2);
  const lycia=lyciaReward(seeded(6));
  assert.ok(lycia.some(l=>l.kind==='relic'),'relíquia garantida');
  assert.ok(lycia.length>=4);
  assert.equal(pendingSummary([]),'nada pendente');
  const summary=pendingSummary([{kind:'currency',name:'Chaos Orb',count:3},
    {kind:'relic'},{kind:'item',rarity:'unique'}]);
  assert.ok(summary.includes('Chaos Orb ×3'));
  assert.ok(summary.includes('relíquia'));
});

test('17A/19A integração: telas, HUD, overlays, loading e assets',()=>{
  const menu=src('screens/Menu.jsx'),runUi=src('screens/Run.jsx');
  const app=src('App.jsx'),km=src('screens/Kingsmarch.jsx');
  const engine=src('engine/engine.js');
  assert.ok(menu.includes('FORBIDDEN SANCTUM'),'seção do sanctum nas fases');
  assert.ok(menu.includes('toggleRelicEquip'),'equipar relíquia nas fases');
  assert.ok(menu.includes("onNav('kingsmarch')"),'botão Kingsmarch no menu');
  assert.ok(km.includes('BUILDINGS.map'),'prédios na tela da cidade');
  for(const fn of['upgradeBuilding','smithWork','disenchantItem',
    'shipSend','shipClaim','runeEnchantWeapon'])
    assert.ok(km.includes(fn),'Kingsmarch usa '+fn);
  assert.ok(app.includes('Forbidden Sanctum'),'loading do sanctum');
  assert.ok(app.includes("screen==='kingsmarch'"),'rota da cidade');
  assert.ok(runUi.includes('events?.sanctum'),'HUD do sanctum/resolve');
  assert.ok(runUi.includes("type==='sanctumChoice'"),'overlay de caminho');
  assert.ok(runUi.includes("type==='sanctumMerchant'"),'overlay do mercador');
  assert.ok(runUi.includes("type==='sanctumBoon'"),'overlay de bênção');
  assert.ok(runUi.includes('sanctumBank'),'banca do sanctum');
  assert.ok(engine.includes('normalizeKingsmarchState(c.kingsmarch)'),
    'migração da cidade');
  assert.ok(engine.includes('normalizeSanctumState(c.sanctum)'),
    'migração do sanctum');
  assert.ok(engine.includes("'Thaumaturgic Dust'"),'poeira no catálogo');
  assert.ok(engine.includes("'Forbidden Tome'"),'tomo no catálogo');
  assert.equal(eventEligible('ritual',{kind:'sanctum'}),false,
    'sem evento solto dentro do sanctum');
  assert.ok(loadingTip({kind:'sanctum'}).includes('resolve'));
  assert.ok(enemiesFor({kind:'sanctum'}).length>0);
  assert.ok(bossKitFor({kind:'sanctum'}));
  for(const f of['ground-act8.webp','ground-act4.webp'])
    assert.ok(existsSync(new URL('../public/'+f,import.meta.url)),f+' existe');
  const{ch}=fresh();
  assert.ok(ch.kingsmarch&&ch.sanctum,'personagem novo nasce com os dois estados');
});

/* ---------- integração: simulação real da run ---------- */
globalThis.Image=class{constructor(){this.complete=false;this.naturalWidth=0;this.width=10;this.height=10;}};
globalThis.localStorage={getItem:()=>'{"sfx":false,"music":false}',setItem:()=>{}};
const R=await import('../src/engine/run.js');
const ctxStub=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:50})
  :(k==='createRadialGradient'||k==='createLinearGradient')?()=>({addColorStop(){}})
  :(()=>{}),set:()=>true});
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctxStub})};
let toasts=[],events=[];
R.initRun({width:1280,height:720,getContext:()=>ctxStub},
  {onHud:()=>{},onToast:m=>toasts.push(m),onEvent:e=>events.push(e)});
const lcg=seed=>()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
function seedRandom(seed){const r=lcg(seed);const orig=Math.random;Math.random=r;
  return()=>{Math.random=orig;};}
function strongChar(act){
  const ch=E.newCharacter('Teste11','Witch');
  ch.actUnlocked=act;ch.level=40;
  const shared={currency:{},stashItems:[],maps:[],cards:0,divCards:{},
    uniques:[],gemsSeen:{},flaskStash:[],gemStash:[],jewelStash:[]};
  E.setSave({v:2,characters:[ch],currentId:ch.id,shared});
  for(const slot of['offhand','helmet','armor','gloves','boots','amulet','ring1','ring2','belt']){
    const it=E.rollItem(44,slot.replace(/\d$/,''),'rare');
    if(it)ch.gear[slot]=it;}
  for(const slot in ch.gear)if(ch.gear[slot])ch.gear[slot].identified=true;
  ch.gear.armor.affixes={life:3200,dmg:650,speed:55};
  return{ch,shared};}
function handleLevelup(){
  if(R.getMode()!=='levelup')return false;
  const ev=events.filter(e=>e.type==='levelup').at(-1);
  const pick=ev.picks.find(p=>!p.gemKind)||ev.picks[0];
  R.chooseLevel(pick,pick.gemKind?'inventory':undefined);
  return true;}
const stopKeys=()=>{for(const k of['a','d','w','s'])R.keys[k]=false;R.setJoy(null);};
function walkToward(dx,dy){ // iso: joystick analógico na direção de tela exata
  const sx=(dx-dy)/Math.SQRT2,sy=(dx+dy)/(2*Math.SQRT2),d=Math.hypot(sx,sy)||1;
  R.setJoy({sx:0,sy:0,x:sx/d*100,y:sy/d*100});}

test('17A simulação: caminho sala a sala até o checkpoint e banca',()=>{
  const restore=seedRandom(111111);toasts=[];events=[];
  try{
    const{ch}=strongChar(8);
    R.newRun({kind:'sanctum'});
    assert.equal(ch.sanctum.entered,1,'1ª entrada grátis registrada');
    let snap=R.snapshot();
    assert.ok(snap.events.sanctum,'HUD do sanctum presente');
    assert.equal(snap.events.sanctum.resolve,snap.events.sanctum.resolveMax);
    R.draw(); // salas/pendente desenhando sem erro de canvas
    let t=0,sawChoice=0,sawCheckpoint=false,exited=false;
    while(t<1500){
      if(handleLevelup())continue;
      const mode=R.getMode();
      if(mode==='modechoice'){
        const ev=events.at(-1);
        if(ev.type==='sanctumChoice'){
          sawChoice++;
          if(ev.canExit){sawCheckpoint=true;
            assert.ok(R.sanctumExit(),'sair no checkpoint banca');
            exited=true;}
          else{
            const snap2=R.snapshot().events.sanctum;
            const offer=ev.offers.find(o=>o.id==='fountain'
              &&snap2.resolvePct<55)
              ||ev.offers.find(o=>o.id==='combat')
              ||ev.offers.find(o=>o.id!=='affliction')
              ||ev.offers[0];
            assert.ok(R.sanctumChoose(offer.id),'escolheu '+offer.id);}}
        else if(ev.type==='sanctumMerchant')
          assert.ok(R.sanctumMerchantLeave(),'saiu do mercador');
        else if(ev.type==='sanctumBoon')
          assert.ok(R.sanctumBoonChoose(ev.offers[0].id),'pegou bênção');
        else if(ev.type==='modeComplete')break;
        else break;
        continue;}
      if(mode!=='playing')break;
      snap=R.snapshot();
      const sc=snap.events.sanctum;
      if(!sc)break;
      if(sc.phase==='loot')break;
      const mk=snap.events.markers.find(m=>m.kind==='sanctum-boss');
      if(mk&&mk.dist<320)walkToward(-mk.dy,mk.dx); // kitar em órbita
      else walkToward(Math.cos(t*0.9)*420,Math.sin(t*0.9)*420); // orbitar a sala
      if(snap.P.hp<snap.P.maxhp*0.45)R.useFlask(0);
      R.update(1/30);t+=1/30;}
    stopKeys();
    assert.ok(sawChoice>=4,'escolheu caminho sala a sala: '+sawChoice);
    assert.ok(sawCheckpoint&&exited,'chegou no checkpoint e saiu bancando');
    snap=R.snapshot();
    assert.ok(snap.events.sanctum&&snap.events.sanctum.phase==='loot',
      'pendente bancado caiu no chão (fase loot)');
    assert.equal(ch.sanctum.completed,1,'visita bancada registrada');
    assert.ok(ch.sanctum.roomsCleared>=4,'salas limpas registradas');
    assert.ok(toasts.some(m=>m.includes('FORBIDDEN SANCTUM')),'toast de entrada');
    assert.ok(toasts.some(m=>m.includes('CHECKPOINT BANCADO')),'toast de banca');
    let guard=0;
    while(R.getMode()!=='modechoice'&&guard++<2000){
      if(handleLevelup())continue;
      if(R.getMode()!=='playing')break;
      R.update(1/30);}
    assert.ok(events.some(e=>e.type==='modeComplete'&&e.kind==='sanctum'),
      'overlay de conclusão do sanctum');
    R.sanctumBank();
    const end=events.filter(e=>e.type==='end').at(-1);
    assert.ok(end&&end.reason==='boss','bancou 100% como chefe');
    assert.ok(end.unlockMsg.includes('Sanctum bancado'),'mensagem de fim');
    assert.ok(end.goldEarned>0,'ouro de Kingsmarch caiu no fim da run');
    assert.ok(ch.kingsmarch.gold>0,'ouro entrou na cidade');
    /* 2ª entrada pede Forbidden Tome */
    R.newRun({kind:'sanctum'});
    assert.equal(R.snapshot().events.sanctum,null,
      'sem tome, não entra de novo (cai no ato)');
    R.portal();
    E.giveCurrency(E.getSave().shared,ch,'Forbidden Tome',1);
    events=[];
    R.newRun({kind:'sanctum'});
    assert.ok(R.snapshot().events.sanctum,'com tome entra');
    assert.equal(E.currencyTotal(E.getSave().shared,ch,'Forbidden Tome'),0,
      'tome consumido ao entrar');
    const ev=events.filter(e=>e.type==='sanctumChoice').at(-1);
    assert.ok(R.sanctumChoose(ev.offers[0].id));
    R.portal(); // portal perde pendente (vazio aqui) e banca 75%
    const end2=events.filter(e=>e.type==='end').at(-1);
    assert.ok(end2&&end2.reason==='portal');
  }finally{restore();stopKeys();}
});

test('17A simulação: resolve zerado expulsa e perde o pendente',()=>{
  const restore=seedRandom(222222);toasts=[];events=[];
  try{
    const{ch}=strongChar(8);
    ch.gear.armor.affixes={life:24000,dmg:-90,speed:0}; // tanque sem dano
    R.newRun({kind:'sanctum'});
    const ev=events.filter(e=>e.type==='sanctumChoice').at(-1);
    const combat=ev.offers.find(o=>o.id==='guardian')
      ||ev.offers.find(o=>o.id==='combat')||ev.offers[0];
    assert.ok(R.sanctumChoose(combat.id));
    let t=0;
    while(t<600){
      if(handleLevelup())continue;
      if(R.getMode()!=='playing')break;
      const snap=R.snapshot();
      if(!snap.events.sanctum)break;
      walkToward(420,0); // entra no meio da sala e apanha
      R.update(1/30);t+=1/30;
      if(t>6)stopKeys();}
    stopKeys();
    assert.ok(toasts.some(m=>m.includes('RESOLVE ZERADO')),
      'resolve drenou até expulsar');
    assert.equal(ch.sanctum.failed,1,'falha registrada');
    const end=events.filter(e=>e.type==='end').at(-1);
    assert.ok(end&&end.reason==='portal','expulso banca 75% pelo portal');
  }finally{restore();stopKeys();}
});

test('17A simulação: 12 salas até Lycia, relíquia e banca total',()=>{
  const restore=seedRandom(333333);toasts=[];events=[];
  try{
    const{ch}=strongChar(10);
    ch.gear.armor.affixes={life:6000,dmg:900,speed:70,armor:5000,res:65,evasion:4000,block:25}; // build de endgame
    ch.kingsmarch.ship={port:'riben',cargo:500,runsTotal:2,runsLeft:1};
    R.newRun({kind:'sanctum'});
    let t=0,choices=0,sawLycia=false;
    while(t<2400){
      if(handleLevelup())continue;
      const mode=R.getMode();
      if(mode==='modechoice'){
        const ev=events.at(-1);
        if(ev.type==='sanctumChoice'){
          choices++;
          const sc=R.snapshot().events.sanctum;
          if(ev.offers.some(o=>o.id==='lycia'))sawLycia=true;
          const offer=(sc.resolvePct<75
              &&ev.offers.find(o=>o.id==='fountain'))
            ||(sc.resolvePct<85&&sc.aureu>=220
              &&ev.offers.find(o=>o.id==='merchant'))
            ||ev.offers.find(o=>o.id==='combat')
            ||ev.offers.find(o=>o.id==='guardian')
            ||ev.offers.find(o=>o.id!=='affliction')
            ||ev.offers[0];
          assert.ok(R.sanctumChoose(offer.id),'escolheu '+offer.id);}
        else if(ev.type==='sanctumMerchant'){
          const heal=ev.offers.find(o=>o.kind==='resolve'&&o.afford);
          if(heal)R.sanctumMerchantBuy(heal.id);
          assert.ok(R.sanctumMerchantLeave());}
        else if(ev.type==='sanctumBoon'){
          const boon=ev.offers.find(b=>b.id==='ward')||ev.offers[0];
          assert.ok(R.sanctumBoonChoose(boon.id));}
        else if(ev.type==='modeComplete')break;
        else break;
        continue;}
      if(mode!=='playing')break;
      const snap=R.snapshot(),sc=snap.events.sanctum;
      if(!sc)break;
      if(sc.phase==='loot')break;
      const mk=snap.events.markers.find(m=>m.kind==='sanctum-boss');
      if(mk&&mk.dist<340)walkToward(-mk.dy,mk.dx);
      else walkToward(Math.cos(t*0.9)*420,Math.sin(t*0.9)*420);
      if(snap.P.hp<snap.P.maxhp*0.65)R.useFlask(0);
      R.update(1/30);t+=1/30;}
    stopKeys();
    assert.ok(sawLycia,'chegou na sala da Lycia');
    assert.ok(choices>=12,'escolheu caminho nas 12 salas: '+choices);
    const snap=R.snapshot();
    assert.ok(snap.events.sanctum&&snap.events.sanctum.phase==='loot',
      'Lycia morta, banca total em loot');
    assert.equal(ch.sanctum.lyciaKills,1);
    assert.equal(ch.sanctum.completed,1);
    assert.ok(ch.sanctum.roomsCleared>=11,'salas limpas: '+ch.sanctum.roomsCleared);
    assert.ok(toasts.some(m=>m.includes('LYCIA DERROTADA')));
    let guard=0;
    while(R.getMode()!=='modechoice'&&guard++<2000){
      if(handleLevelup())continue;
      if(R.getMode()!=='playing')break;
      R.update(1/30);}
assert.ok(events.some(e=>e.type==='modeComplete'&&e.kind==='sanctum'));
    R.sanctumBank();
    const end=events.filter(e=>e.type==='end').at(-1);
    assert.ok(end&&end.reason==='boss');
    assert.equal(end.shipReady,true,'barco atracou com o fim da run');
    assert.ok(ch.sanctum.relics.length>=1,'relíquia da Lycia conquistada');
  }finally{restore();stopKeys();}
});

test('playtest: partícula visual não consome RNG do gameplay (flaky Sanctum)',async()=>{
  const {burstFx,trailFx,vfxFor}=await import('../src/engine/vfx.js');
  let calls=0;const orig=Math.random;
  Math.random=()=>{calls++;return orig();};
  try{
    const parts=[],vfx=vfxFor('Fireball',{tags:['Fire']});
    for(let i=0;i<50;i++){burstFx(parts,180,0,0,vfx,14,300);
      trailFx(parts,180,0,0,vfx,100,0);}
    assert.ok(parts.length>0,'partículas nasceram');
    assert.equal(calls,0,'burstFx/trailFx usam RNG visual próprio');
  }finally{Math.random=orig;}
  assert.ok(E.PATCH_INFO&&E.PATCH_INFO.includes('3.30'),'PATCH_INFO exportado');
  assert.match(src('App.jsx'),/PINNACLE_MAP\[sel\.pinnacleId\]/,
    'loading screen trata pinnacle (não mostra Ato undefined)');
});
