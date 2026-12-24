/* Regressão tela preta ao jogar (Bruno, 23/12/2026): comentário na
   mesma linha engoliu `const cv=canvasRef.current` no useEffect do
   Run.jsx — cv undefined, ReferenceError, canvas nunca inicializa.
   Testes headless da engine não montam o React, então ninguém viu.
   Guarda estática + início de run em TODAS as fases/modos. */
import {test} from 'node:test';import assert from 'node:assert';
import {readFileSync,readdirSync} from 'node:fs';
import * as E from '../src/engine/engine.js';

test('nenhum comentário de linha engole declaração (tela preta)',()=>{
  const dirs=['screens','components','engine'];
  const bad=[];
  for(const d of dirs){
    for(const f of readdirSync(new URL('../src/'+d,import.meta.url))){
      if(!/\.(jsx|js)$/.test(f))continue;
      const lines=readFileSync(new URL('../src/'+d+'/'+f,import.meta.url),'utf8').split('\n');
      lines.forEach((line,i)=>{
        const m=line.match(/\/\/(.*)$/);
        if(m&&(/\b(const|let|var)\s+[\w$]+\s*=/.test(m[1])
          ||/[a-zà-ÿ](if|for|while)\(/.test(m[1])))
          bad.push(d+'/'+f+':'+(i+1)+' '+line.trim());});}}
  assert.deepEqual(bad,[],'declaração dentro de comentário: '+bad.join(' | '));
  const run=readFileSync(new URL('../src/screens/Run.jsx',import.meta.url),'utf8');
  assert.match(run,/^\s*const cv=canvasRef\.current;/m,
    'Run.jsx declara o canvas fora de comentário');
});

/* ---------- início de run em todas as fases/modos ---------- */
globalThis.Image=class{constructor(){this.complete=false;this.naturalWidth=0;this.width=10;this.height=10;}};
globalThis.localStorage={getItem:()=>'{"sfx":false,"music":false}',setItem:()=>{}};
const R=await import('../src/engine/run.js');
const ctxStub=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:50})
  :(k==='createRadialGradient'||k==='createLinearGradient')?()=>({addColorStop(){}})
  :(()=>{}),set:()=>true});
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctxStub})};
let events=[];
R.initRun({width:1280,height:720,getContext:()=>ctxStub},
  {onHud:()=>{},onToast:()=>{},onEvent:e=>events.push(e)});
function strongChar(){
  const ch=E.newCharacter('TesteStart','Witch');
  ch.actUnlocked=11;ch.mapsUnlocked=true;ch.mapTierUnlocked=16;ch.level=80;
  const shared={currency:{},stashItems:[],maps:[],cards:0,divCards:{},
    uniques:[],gemsSeen:{},flaskStash:[],gemStash:[],jewelStash:[]};
  E.setSave({v:2,characters:[ch],currentId:ch.id,shared});
  for(const slot of['offhand','helmet','armor','gloves','boots','amulet','ring1','ring2','belt']){
    const it=E.rollItem(80,slot.replace(/\d$/,''),'rare');
    if(it)ch.gear[slot]=it;}
  for(const slot in ch.gear)if(ch.gear[slot])ch.gear[slot].identified=true;
  ch.gear.armor.affixes={life:24000,dmg:5200,speed:85,armor:9000,res:72,evasion:6000,block:30,regen:2.5};
  E.migrateChar(ch);
  return{ch,shared};}
function startAndTick(label,sel,setup){
  const{ch,shared}=strongChar();events=[];
  if(setup)sel=setup(ch,shared)||sel;
  R.newRun(sel);
  assert.ok(['playing','modechoice'].includes(R.getMode()),
    label+': entra jogando (Sanctum abre na escolha de caminho), modo='+R.getMode());
  const snap=R.snapshot();
  assert.ok(snap.P&&snap.P.hp>0,label+': jogador vivo no snapshot');
  assert.ok(snap.runLabel,label+': rótulo da run presente');
  for(let i=0;i<120;i++){ // 2s de run: update + draw sem erro
    if(R.getMode()==='levelup'){
      const ev=events.filter(e=>e.type==='levelup').at(-1);
      const pick=ev.picks.find(p=>!p.gemKind)||ev.picks[0];
      R.chooseLevel(pick,pick.gemKind?'inventory':undefined);continue;}
    if(R.getMode()!=='playing')break;
    R.update(1/60);R.draw();}
  assert.ok(['playing','levelup','bosschoice','modechoice'].includes(R.getMode()),
    label+': segue rodando após 2s, modo='+R.getMode());
  return R.snapshot();}

test('run começa em todos os atos 1–10',()=>{
  for(let act=1;act<=10;act++)
    startAndTick('Ato '+act,{kind:'act',act});});

test('run começa em mapa, mapa Blighted e labirintos',()=>{
  startAndTick('Mapa T1',{kind:'map',tier:1});
  startAndTick('Mapa T16',{kind:'map',tier:16});
  const snap=startAndTick('Mapa Blighted',null,(ch)=>{
    const m=E.rollBlightedMap(1);
    ch.inventory.push({kind:'map',map:m});
    return{kind:'map',tier:1,mapId:m.id};});
  assert.equal(snap.blightedMap,true,'blighted reconhecido');
  for(let lab=0;lab<4;lab++)
    startAndTick('Labirinto '+lab,{kind:'lab',lab});});

test('run começa nos modos grandes: delve/templo/heist/sanctum',()=>{
  const delve=startAndTick('Delve',{kind:'delve',depth:1});
  assert.ok(delve.events.mine,'HUD da mina presente');
  const temple=startAndTick('Templo',{kind:'temple'},ch=>{
    ch.temple.charges=2;ch.temple.changes=4;
    E.gainIncursionCharge(ch.temple,45);});
  assert.ok(temple.events.temple,'HUD do templo presente');
  const heist=startAndTick('Heist',
    {kind:'heistrun',contractId:'sim-contract',rogueId:'karst'},ch=>{
      ch.heist.contracts=[{id:'sim-contract',name:'Contrato do Cofre',
        target:'currency',specialty:'lockpicking',reqLevel:1,
        monsterLevel:38,alertMul:0.85,rewardTier:1}];
      ch.heist.starterClaimed=true;});
  assert.ok(heist.events.heistrun,'HUD do heist presente');
  const sanctum=startAndTick('Sanctum',{kind:'sanctum'});
  assert.ok(sanctum.events.sanctum,'HUD do sanctum presente');});

test('run começa em pinnacle e convite da Maven',()=>{
  const pin=startAndTick('Pinnacle Exarch',
    {kind:'pinnacle',pinnacleId:'exarch'},(ch,shared)=>{
      for(const c of E.invitationCost('exarch'))
        E.giveCurrency(shared,ch,c.name,c.count);});
  assert.ok(pin.events.pinnacle,'HUD do pinnacle presente');
  const inv=startAndTick('Convite Maven',{kind:'invitation'},ch=>{
    ch.atlas.witnesses=[{name:'Chefe A',tier:14},
      {name:'Chefe B',tier:14},{name:'Chefe C',tier:14}];});
  assert.ok(inv.events.invitation,'HUD do convite presente');});
