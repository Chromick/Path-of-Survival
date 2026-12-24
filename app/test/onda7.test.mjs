// Onda 7: S5 tincture · S16 bandits · S20 hardcore/SSF · S23 build code ·
// S14 mana · S15 requisito · F3/F16 tipo de dano · F4 ES · F9 trap cap ·
// F13 bancada soquete/cor/link · F15 mapa branco · F18 cargas ·
// F19 quality por tipo · F20 corrupção · V7/V8/V10/V12/V13 helpers.
import {test} from 'node:test';import assert from 'node:assert';
import {readFileSync,existsSync} from 'node:fs';
import * as E from '../src/engine/engine.js';
import {BANDITS,banditFx,normalizeLeague,leagueFromFlags,isHardcore,isSSF,
  leagueLabel,leagueAfterDeath,manaCostFor,manaRegenFor,missingAttrs,
  gemAttrReq,enemyDamageType,blockChanceFor,esIntBonusPct,esRechargeAmount,
  tinctureBurnPerSec,trapCap,whiteMapWarning,flaskChargesForKill,
  qualityEffect,rollCorruptOutcome,CORRUPT_OUTCOMES,encodeBuildCode,
  decodeBuildCode,buffList,weatherFor,drawnIconUri} from '../src/engine/onda7.js';
import {skillDps} from '../src/engine/sheet.js';
const src=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
function fresh(cls='Witch',opts){const ch=E.newCharacter('Teste7',cls,opts);
  const shared={currency:{},stashItems:[],maps:[],cards:0,divCards:{},
    uniques:[],gemsSeen:{},flaskStash:[],gemStash:[],jewelStash:[]};
  const save={v:2,characters:[ch],currentId:ch.id,shared};
  E.setSave(save);return{ch,save};}

test('S16 bandits: gate Ato 2, escolha permanente, efeito no bonuses',()=>{
  const {ch}=fresh();
  assert.equal(E.chooseBandit(ch,'alira').ok,false,'Ato 1 não escolhe');
  ch.actUnlocked=2;
  const before=E.bonuses(ch).critMulti||0;
  assert.equal(E.chooseBandit(ch,'alira').ok,true);
  assert.equal(E.chooseBandit(ch,'oak').ok,false,'permanente');
  assert.equal((E.bonuses(ch).critMulti||0)-before,15);
  assert.ok((E.bonuses(ch).manaRegen||0)>=5);
  const {ch:ch2}=fresh();ch2.actUnlocked=2;const pts=ch2.points;
  E.chooseBandit(ch2,'killall');assert.equal(ch2.points,pts+1,'+1 passiva');
  assert.equal(BANDITS.length,4);assert.deepEqual(banditFx('nope'),{});
});

test('S20 hardcore/SSF: liga na criação, morte vira standard, SSF sem baú',()=>{
  assert.equal(leagueFromFlags(true,true),'hardcore-ssf');
  assert.equal(normalizeLeague('x'),'standard');
  const {ch,save}=fresh('Marauder',{hardcore:true,ssf:true});
  assert.equal(ch.league,'hardcore-ssf');assert.ok(isHardcore(ch)&&isSSF(ch));
  assert.equal(leagueLabel(ch),'HARDCORE SSF');
  assert.equal(leagueAfterDeath(ch),'ssf');
  save.shared.currency['Chaos Orb']=50;
  assert.equal(E.currencyTotal(save.shared,ch,'Chaos Orb'),
    E.invCurrencyCount(ch,'Chaos Orb'),'SSF não enxerga currency do baú');
  assert.equal(E.depositCurrency(save.shared,ch,'Chaos Orb',1),0);
  assert.equal(E.withdrawCurrency(save.shared,ch,'Chaos Orb',1),0);
  assert.equal(E.depositEntry(save.shared,ch,{kind:'gem',name:'Fireball'}).ok,false);
  const old={name:'Velho',cls:'Witch'};E.migrateChar(old);
  assert.equal(old.league,'standard','save antigo = standard');
  assert.match(src('screens/Creation.jsx'),/HARDCORE/);
  assert.match(src('engine/run.js'),/leagueAfterDeath/);
});

test('S23 build code: roundtrip gear/passivas/bandit, inválido rejeitado',()=>{
  const {ch}=fresh('Ranger');ch.actUnlocked=2;E.chooseBandit(ch,'kraityn');
  ch.passives=Object.keys(E.TREE_DATA?.nodes||{}).slice(0,2);
  const code=E.exportBuildCode(ch);
  assert.ok(code.startsWith('POSBUILD1.'));
  const r=E.importBuildCode(code);
  assert.equal(r.ok,true);assert.equal(r.ch.cls,'Ranger');
  assert.equal(r.ch.bandit,'kraityn');
  assert.ok(r.ch.loadout.length>=1,'gema inicial soquetada veio');
  assert.equal(E.importBuildCode('lixo').ok,false);
  assert.equal(decodeBuildCode(encodeBuildCode({v:1,cls:'Witch'})).cls,'Witch');
  const adulterado=encodeBuildCode({v:1,cls:'Witch',gear:{weapon:{
    name:'Hack',baseName:'Arco de Cinzas',rarity:'rare',ilvl:999,
    affixes:{dmg:99999,naoExiste:5},quality:99,sockets:['red','red','red','red','red','red','red'],
    gems:[{name:'Fireball',gemKind:'active',quality:99}]}}});
  const r2=E.importBuildCode(adulterado);
  assert.ok(r2.ch.gear.weapon.affixes.dmg<=200,'afixo clampado');
  assert.ok(r2.ch.gear.weapon.quality<=20);
  assert.ok(r2.ch.gear.weapon.sockets.length<=6);
});

test('S14 mana: custo por cast, suporte encarece, aura 0, regen por pool',()=>{
  const base=manaCostFor({req:10,level:1,supports:0,behavior:'projectile'});
  assert.ok(base>0);
  assert.ok(manaCostFor({req:10,level:1,supports:3,behavior:'projectile'})>base);
  assert.ok(manaCostFor({req:10,level:20,supports:0})>base,'nível encarece');
  assert.equal(manaCostFor({req:10,behavior:'aura'}),0);
  assert.ok(manaCostFor({req:10,behavior:'totem'})>base,'totem paga na invocação');
  assert.ok(manaRegenFor(400)>manaRegenFor(100),'pool maior, regen maior');
  const {ch}=fresh();
  const dps=skillDps(ch,{active:'Fireball',supports:[],quality:0,piece:'weapon'});
  assert.ok(dps.manaCost>0,'sheet mostra custo real');
  assert.match(src('engine/run.js'),/sem mana pra/,'run segura cast sem mana');
});

test('S15 requisito suave: aviso, metade do afixo, gema por cor',()=>{
  assert.deepEqual(missingAttrs({str:10},{str:30}),
    [{attr:'str',label:'Força',need:30,have:10,missing:20}]);
  assert.equal(gemAttrReq('red',10).attr,'str');
  assert.equal(gemAttrReq('blue',10).attr,'int');
  const {ch}=fresh('Witch');
  const item={id:'x',slot:'armor',name:'Placa Pesada',baseName:'Plate Vest',
    rarity:'rare',ilvl:60,affixes:{life:100},sockets:[],linkGroups:[],
    gems:[],quality:0,identified:true,req:{str:200}};
  const r=E.equipItem(ch,item);
  assert.equal(r.ok,true,'equipa mesmo sem requisito (compatível)');
  assert.match(r.msg,/Requisito não atendido/);
  const withItem=E.bonuses(ch).life;
  ch.gear.armor=null;const without=E.bonuses(ch).life;
  assert.ok(Math.abs((withItem-without)-50)<1e-6,'sem requisito: metade do afixo ('+(withItem-without)+')'); // float: % de vida do gear rolado
});

test('F3/F16 tipo de dano: caster spell, contato attack, explosão secondary',()=>{
  assert.equal(enemyDamageType({behavior:'caster',element:'fire',source:'projectile'}),'spell');
  assert.equal(enemyDamageType({behavior:'ranged',element:'physical',source:'projectile'}),'attack');
  assert.equal(enemyDamageType({element:'fire',source:'contact'}),'attack');
  assert.equal(enemyDamageType({source:'exploder'}),'secondary');
  assert.equal(blockChanceFor('spell',75,40),40,'spell usa spell block');
  assert.equal(blockChanceFor('attack',50,75),50);
  assert.equal(blockChanceFor('secondary',75,75),0);
  assert.match(src('engine/run.js'),/BLOQUEIO DE MAGIA/);
});

test('F4 ES: Int é % de ES, recharge 2s/33%',()=>{
  assert.equal(esIntBonusPct(100),20);
  assert.equal(esRechargeAmount(300,1,1.5),0,'antes de 2s não recarrega');
  assert.equal(esRechargeAmount(300,1,2.5),99);
  const {ch}=fresh('Witch');
  const es=E.defenses(ch).es;assert.ok(Number.isFinite(es)&&es>=0);
});

test('S5 tincture: tipo rolável ilvl alto, burn empilha',()=>{
  assert.ok(E.FLASK_TYPE_MAP.tincture,'tincture existe');
  assert.ok(tinctureBurnPerSec(5,200)>tinctureBurnPerSec(0,200));
  let saw=false;
  for(let i=0;i<300&&!saw;i++)saw=E.rollFlask(30).flaskKind==='tincture';
  assert.ok(saw,'dropa em ilvl alto');
  for(let i=0;i<100;i++)assert.notEqual(E.rollFlask(1).flaskKind,'tincture');
  assert.match(src('engine/run.js'),/mana burn/);
});

test('F9/F18 trap cap fino e cargas por raridade',()=>{
  assert.equal(trapCap({}),5);assert.equal(trapCap({trapCount:2}),7);
  assert.equal(flaskChargesForKill({}),0.5);
  assert.equal(flaskChargesForKill({elite:true}),4);
  assert.equal(flaskChargesForKill({boss:true}),12);
  assert.ok(flaskChargesForKill({kind:'tank',r:30})>0.5);
});

test('F13 bancada: soquetes/links/cor garantidos com custo',()=>{
  const {ch,save}=fresh('Marauder');
  save.shared.currency["Jeweller's Orb"]=100;
  save.shared.currency['Orb of Fusing']=100;
  save.shared.currency['Chromatic Orb']=100;
  const it={id:'y',slot:'weapon',name:'Espada',baseName:'Rusted Sword',
    rarity:'rare',ilvl:40,affixes:{dmg:10},sockets:['red'],linkGroups:[[0]],
    gems:[null],quality:0,identified:true};
  ch.gear.weapon=it;
  const wallet={count:n=>E.curCount(n),spend:(n,v)=>E.spendCurrency(save.shared,ch,n,v)};
  assert.equal(E.applyBenchSocketCraft(it,'sockets4',wallet).ok,true);
  assert.equal(it.sockets.length,4);
  assert.equal(E.applyBenchSocketCraft(it,'links4',wallet).ok,true);
  assert.deepEqual(it.linkGroups,[[0,1,2,3]]);
  const r=E.applyBenchSocketCraft(it,'color-blue',wallet);
  assert.equal(r.ok,true);assert.ok(it.sockets.includes('blue'));
  assert.equal(E.applyBenchSocketCraft(it,'links6',wallet).ok,false,
    'link maior que soquetes rejeita');
  assert.ok(E.curCount("Jeweller's Orb")<100,'cobrou');
});

test('F15 mapa branco: aviso sem item e com item branco, some com mods',()=>{
  assert.match(whiteMapWarning({kind:'map',tier:3},[]),/MAPA BRANCO/);
  assert.match(whiteMapWarning({kind:'map',tier:3},
    [{id:'m',tier:3,name:'Mapa',mods:[]}]),/branco/);
  assert.equal(whiteMapWarning({kind:'map',tier:3},
    [{id:'m',tier:3,name:'Mapa',mods:['x']}]),'');
  assert.equal(whiteMapWarning({kind:'act',act:1},[]),'');
  assert.match(src('screens/Menu.jsx'),/whiteMapWarning/);
});

test('F19 quality por tipo: arma dano, armadura defesa, joia catalisador',()=>{
  assert.match(qualityEffect({slot:'weapon',quality:20}),/dano físico local/);
  assert.match(qualityEffect({slot:'armor',quality:20}),/defesa base/);
  assert.match(qualityEffect({slot:'ring1',quality:20}),/catalisador/);
  const {ch}=fresh('Marauder');
  const mk=(slot)=>({id:slot,slot,name:'X',baseName:slot==='weapon'?'Rusted Sword':'Plate Vest',
    rarity:'rare',ilvl:20,affixes:{},sockets:[],linkGroups:[],gems:[],
    quality:20,identified:true});
  for(const s in ch.gear)ch.gear[s]=null; // isola do gear inicial aleatório
  const dmg0=E.bonuses(ch).dmg;
  ch.gear.armor=mk('armor');
  assert.equal(E.bonuses(ch).dmg,dmg0,'quality de armadura não dá dano');
  ch.gear.weapon=mk('weapon');
  assert.equal(E.bonuses(ch).dmg-dmg0,10,'quality de arma: +0.5% dano/%');
});

test('F20 corrupção variada: tabela, implícito entra no bônus, brick zera',()=>{
  assert.equal(CORRUPT_OUTCOMES.reduce((s,o)=>s+o.w,0),100);
  const seen=new Set();
  for(let i=0;i<200;i++)seen.add(rollCorruptOutcome(()=>i/200,true));
  assert.ok(seen.size>=5,'resultados variados: '+[...seen].join(','));
  const {ch}=fresh('Marauder');
  const mk=()=>({id:'z'+Math.random(),slot:'armor',name:'Placa',baseName:'Plate Vest',
    rarity:'rare',ilvl:40,affixes:{life:50},sockets:['red','red'],
    linkGroups:[[0,1]],gems:[null,null],quality:20,identified:true});
  // rng 0 = primeiro resultado (implícito)
  const it=mk();ch.gear.armor=it;
  const r=E.applyCurrency('Vaal Orb',it,()=>0);
  assert.equal(r.ok,true);assert.ok(it.corrupted&&it.corruptedImplicit);
  assert.match(E.itemDesc(it),/Implícito corrompido/);
  const it2=mk();ch.gear.armor=it2;
  E.applyCurrency('Vaal Orb',it2,()=>0.8); // faixa do brick
  assert.equal(it2.quality,0,'brick zera quality');
});

test('V7/V8/V12/V13: minimapa, buffs HUD, clima, ícone desenhado',()=>{
  assert.match(src('screens/Run.jsx'),/events\?\.markers/,'minimapa usa markers');
  const list=buffList({flaskBuffs:{granite:{t:3}},tincture:{t:5,stacks:2},
    charges:{frenzy:2},chargeT:{frenzy:9},
    ailments:{ignite:{t:2}},slowT:1});
  assert.ok(list.some(b=>b.kind==='debuff'&&/Ignite/.test(b.label)));
  assert.ok(list.some(b=>/Tintura/.test(b.label)));
  assert.ok(list.some(b=>/frenzy/.test(b.label)));
  assert.equal(weatherFor({kind:'act',act:1}).kind,'rain');
  assert.equal(weatherFor({kind:'act',act:10}).kind,'embers');
  assert.equal(weatherFor({kind:'lab'}).kind,'dust');
  const uri=drawnIconUri('Tattoo of the Ram');
  assert.ok(uri.startsWith('data:image/svg+xml'));
  assert.notEqual(drawnIconUri('Runegraft of the Fortress'),uri,
    'fallback desenhado varia por categoria');
  // toda currency: arte existe OU fallback desenhado cobre (nunca orb genérico)
  assert.match(src('screens/Hideout.jsx'),/drawnIconUri\(name\)/);
  const missing=E.CURRENCIES.map(c=>c[0]).filter(n=>
    !existsSync(new URL('../../public/sprites/cur/'
      +n.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.png',
      import.meta.url)));
  for(const n of missing)assert.ok(drawnIconUri(n).length>100,n);
});

test('V10 cursor/fonte locais, sem baixar fonte',()=>{
  const css=readFileSync(new URL('../src/index.css',import.meta.url),'utf8');
  assert.match(css,/cursor:url\("data:image\/svg\+xml/);
  const tw=readFileSync(new URL('../tailwind.config.js',import.meta.url),'utf8');
  assert.match(tw,/Fontin/);
});
