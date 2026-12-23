/* Onda 7 — correções/sistemas/visuais restantes (lógica pura, sem DOM).
   S5 tincture · S16 bandits · S20 hardcore/SSF · S23 build code (codec) ·
   S14 custo de mana · S15 requisito de atributo · F3/F16 tipo de dano ·
   F4 ES · F9 cap trap · F13 bancada soquete/cor/link · F15 mapa branco ·
   F18 cargas por raridade · F19 quality por tipo · F20 corrupção ·
   V7/V8/V10/V12/V13 helpers de HUD/clima/ícone desenhado.
   Quem tem estado (engine/run/telas) chama daqui — testável headless. */
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- S16: Bandits (Ato 2) ---------- */
export const BANDITS=[
 {id:'alira',name:'Alira',icon:'🗡',color:'#b78bff',
  desc:'+15% multiplicador de crítico · +5 de regeneração de mana/s',
  fx:{critMulti:15,manaRegen:5}},
 {id:'kraityn',name:'Kraityn',icon:'🏹',color:'#7fe08a',
  desc:'+8% velocidade de conjuração/ataque · +3% velocidade de movimento',
  fx:{cast:8,speed:3}},
 {id:'oak',name:'Oak',icon:'🌳',color:'#ffb03c',
  desc:'+1% regeneração de vida/s · +8% de dano',
  fx:{regen:1,dmg:8}},
 {id:'killall',name:'Matar todos',icon:'☠',color:'#ff5a4a',
  desc:'+1 ponto de passiva (permanente, na hora)',fx:{},points:1}];
export const BANDIT_MAP=Object.fromEntries(BANDITS.map(b=>[b.id,b]));
export function banditFx(id){return{...((BANDIT_MAP[id]||{}).fx||{})};}

/* ---------- S20: ligas Hardcore / SSF ---------- */
export const LEAGUES=['standard','hardcore','ssf','hardcore-ssf'];
export function normalizeLeague(l){return LEAGUES.includes(l)?l:'standard';}
export function leagueFromFlags(hardcore,ssf){
  return hardcore&&ssf?'hardcore-ssf':hardcore?'hardcore':ssf?'ssf':'standard';}
export function isHardcore(ch){return /hardcore/.test((ch&&ch.league)||'');}
export function isSSF(ch){return /ssf/.test((ch&&ch.league)||'');}
export function leagueLabel(ch){
  const l=normalizeLeague(ch&&ch.league);
  return l==='hardcore'?'HARDCORE':l==='ssf'?'SSF'
    :l==='hardcore-ssf'?'HARDCORE SSF':'STANDARD';}
/* Morreu no Hardcore: vira Standard (SSF continua SSF), como no PoE. */
export function leagueAfterDeath(ch){
  const l=normalizeLeague(ch&&ch.league);
  return l==='hardcore'?'standard':l==='hardcore-ssf'?'ssf':l;}

/* ---------- S14: custo de mana por cast ----------
   Aura reserva (custo 0 aqui); entidade (totem/trap/minion) paga na
   invocação, não por tiro. Suporte encarece como multiplicador de mana
   do PoE (~+12% cada). Trigger/repeat não pagam de novo (quem chama
   só cobra no cast principal do jogador). */
const BEHAVIOR_MANA={aura:0,stance:0,totem:1.6,trap:1.6,minion:1.4,
  movement:0.7,warcry:0.8,curse:1.1,mark:1.1,guard:1.2,banner:1.2};
export function manaCostFor({req=1,level=1,supports=0,behavior='projectile'}={}){
  const mul=BEHAVIOR_MANA[behavior];
  if(mul===0)return 0;
  const base=2.5+(req||1)*0.1+Math.max(0,(level||1)-1)*0.2;
  const cost=base*(mul||1)*Math.pow(1.12,Math.max(0,supports||0));
  return Math.round(cost*10)/10;}
/* Regen base: parte fixa + % da mana máxima (Int/pool importam). */
export function manaRegenFor(maxmana,bonus=0){
  return Math.round((10+Math.max(0,maxmana||0)*0.06+(bonus||0))*10)/10;}

/* ---------- S15: requisito de atributo (suave) ---------- */
export const ATTR_PT7={str:'Força',dex:'Destreza',int:'Inteligência'};
export function missingAttrs(attrs,req){
  const out=[];
  for(const k of['str','dex','int']){
    const need=(req&&req[k])||0,have=(attrs&&attrs[k])||0;
    if(have<need)out.push({attr:k,label:ATTR_PT7[k],need,have,missing:need-have});}
  return out;}
export function reqWarningText(missing){
  if(!missing||!missing.length)return'';
  return '⚠ Requisito não atendido: '+missing
    .map(m=>m.label+' '+m.have+'/'+m.need).join(' · ')
    +' — funciona, mas com efeito reduzido até atender.';}
/* Gema pede atributo da cor dela, escalando com o nível requerido. */
export function gemAttrReq(color,req){
  const attr={red:'str',green:'dex',blue:'int'}[color];
  if(!attr)return null;
  return{attr,[attr]:Math.round(10+(req||1)*1.2)};}

/* ---------- F3/F16: tipo do dano do monstro ----------
   attack: esquiva + bloqueio de ataque · spell: bloqueio de magia
   (sem esquiva) · secondary: nem esquiva nem bloqueio (explosão,
   armadilha de cenário). Caster/boss elemental = spell; ranged físico
   = attack; contato/investida = attack mesmo com elemento. */
export function enemyDamageType({behavior,element,boss,source}={}){
  if(source==='exploder'||source==='trap'||source==='secondary')return'secondary';
  if(source==='contact'||source==='charge')return'attack';
  if(behavior==='caster')return'spell';
  if(boss)return element&&element!=='physical'?'spell':'attack';
  if(source==='projectile'||source==='telegraph')
    return element&&element!=='physical'?'spell':'attack';
  return'attack';}
export function blockChanceFor(type,block,spellBlock){
  if(type==='spell')return clamp(spellBlock||0,0,75);
  if(type==='secondary')return 0;
  return clamp(block||0,0,75);}

/* ---------- F4: Energy Shield (fórmula do PoE) ----------
   Int: +1% de ES máximo a cada 5 de Inteligência (não flat).
   Recharge: começa 2s sem tomar dano, 33% do máximo/s. */
export function esIntBonusPct(int){return Math.floor(Math.max(0,int||0)/5);}
export const ES_RECHARGE_DELAY=2,ES_RECHARGE_RATE=0.33;
export function esRechargeAmount(maxes,dt,sinceHurt){
  if(!maxes||sinceHurt<ES_RECHARGE_DELAY)return 0;
  return maxes*ES_RECHARGE_RATE*Math.max(0,dt||0);}

/* ---------- S5: Tincture (frasco de arma dos Wardens) ----------
   Ativa: dano/crítico de arma; mana burn empilha a cada segundo e
   drena mana — acabou a mana (ou a duração), a tintura cai. */
export const TINCTURE={duration:8,fx:{dmg:25,crit:15}};
export function tinctureBurnPerSec(stacks,maxmana){
  return Math.round((2+Math.max(0,stacks||0)*1.5
    +Math.max(0,maxmana||0)*0.01*Math.max(0,stacks||0))*10)/10;}

/* ---------- F9: cap de traps/minas em campo ---------- */
export function trapCap(mods){
  return 5+Math.max(0,(mods&&mods.trapCount)||0);}

/* ---------- F13: bancada de soquete/cor/link (preço garantido) ---------- */
export const BENCH_SOCKET_CRAFTS=[
 ...[2,3,4,5,6].map(n=>({id:'sockets'+n,kind:'sockets',n,
   label:n+' soquetes',cost:{"Jeweller's Orb":[0,0,1,3,8,20,45][n]}})),
 ...[2,3,4,5,6].map(n=>({id:'links'+n,kind:'links',n,
   label:n+' links',cost:{'Orb of Fusing':[0,0,1,3,6,18,45][n]}})),
 {id:'color-red',kind:'color',color:'red',label:'Pelo menos 1 soquete vermelho',cost:{'Chromatic Orb':4}},
 {id:'color-green',kind:'color',color:'green',label:'Pelo menos 1 soquete verde',cost:{'Chromatic Orb':4}},
 {id:'color-blue',kind:'color',color:'blue',label:'Pelo menos 1 soquete azul',cost:{'Chromatic Orb':4}}];
export const BENCH_SOCKET_MAP=Object.fromEntries(
  BENCH_SOCKET_CRAFTS.map(c=>[c.id,c]));

/* ---------- F15: aviso de mapa branco ---------- */
export function whiteMapWarning(sel,items){
  if(!sel||sel.kind!=='map')return'';
  const mine=(items||[]).filter(m=>m&&m.tier===sel.tier);
  const chosen=sel.mapId?mine.find(m=>m.id===sel.mapId):mine[0];
  if(!chosen)return '⚠ Sem item de mapa Tier '+sel.tier
    +': você entra num MAPA BRANCO gerado — sem modificadores, sem '
    +'bônus de quantidade/raridade. Dropa de elite/chefe de mapa e '
    +'vende no mercador.';
  if(!(chosen.mods||[]).length&&!chosen.blighted)
    return '⚠ '+(chosen.name||'Mapa Tier '+sel.tier)
      +' é um mapa branco: sem modificadores nem bônus de '
      +'quantidade/raridade (use currency de mapa no baú pra rolar mods).';
  return'';}

/* ---------- F18: cargas de frasco por raridade do monstro ---------- */
export function flaskChargesForKill(e){
  if(!e)return 0.5;
  if(e.boss)return 12;
  if(e.elite)return 4;
  if(e.kind==='tank'||e.r>=24)return 1.5; // "mágico" da horda
  return 0.5;}

/* ---------- F19: quality por tipo de item ---------- */
export function qualityEffect(it){
  const q=(it&&it.quality)||0;
  if(!it||!q)return'';
  if(it.kind==='flask')return 'quality '+q+'%: +'+q+'% de efeito e +'
    +Math.floor(q/2)+' de cargas máximas';
  if(it.slot==='weapon')return 'quality '+q+'%: +'+q
    +'% de dano físico local da arma';
  if(['armor','helmet','gloves','boots','offhand'].includes(it.slot))
    return 'quality '+q+'%: +'+q+'% de defesa base da peça';
  if(['amulet','belt','ring1','ring2'].includes(it.slot))
    return 'quality '+q+'%: catalisador amplia os afixos da joia';
  return 'quality '+q+'%';}

/* ---------- F20: corrupção variada (Vaal) ---------- */
export const CORRUPT_OUTCOMES=[
 {id:'implicit',w:22,label:'implícito corrompido'},
 {id:'white-socket',w:18,label:'soquete branco'},
 {id:'affix',w:18,label:'novo afixo'},
 {id:'quality',w:12,label:'qualidade acima do teto'},
 {id:'brick',w:15,label:'brick (item refeito raro)'},
 {id:'nothing',w:15,label:'nada mudou'}];
export function rollCorruptOutcome(rng=Math.random,canWhiteSocket=true){
  const pool=CORRUPT_OUTCOMES.filter(o=>canWhiteSocket||o.id!=='white-socket');
  let total=0;for(const o of pool)total+=o.w;
  let r=rng()*total;
  for(const o of pool){r-=o.w;if(r<=0)return o.id;}
  return'nothing';}

/* ---------- S23: código de build (codec puro) ---------- */
export const BUILD_CODE_PREFIX='POSBUILD1.';
function b64encode(str){
  if(typeof Buffer!=='undefined')return Buffer.from(str,'utf8').toString('base64');
  return btoa(unescape(encodeURIComponent(str)));}
function b64decode(str){
  if(typeof Buffer!=='undefined')return Buffer.from(str,'base64').toString('utf8');
  return decodeURIComponent(escape(atob(str)));}
export function encodeBuildCode(build){
  return BUILD_CODE_PREFIX+b64encode(JSON.stringify(build))
    .replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
export function decodeBuildCode(code){
  const raw=String(code||'').trim();
  if(!raw.startsWith(BUILD_CODE_PREFIX))return null;
  try{
    const b64=raw.slice(BUILD_CODE_PREFIX.length)
      .replace(/-/g,'+').replace(/_/g,'/');
    const build=JSON.parse(b64decode(b64));
    if(!build||build.v!==1||!build.cls)return null;
    return build;
  }catch{return null;}}

/* ---------- V8: lista de buffs/debuffs pro HUD ---------- */
export function buffList(P){
  if(!P)return[];
  const out=[];
  const add=(icon,label,t,kind='buff',color)=>{if(t===undefined||t>0)
    out.push({icon,label,t:t===undefined?null:Math.ceil(t),kind,color});};
  for(const k in P.flaskBuffs||{})add('🧪',k,P.flaskBuffs[k].t);
  if(P.tincture)add('🌿','Tintura ×'+(P.tincture.stacks||0),P.tincture.t,'buff','#7fe08a');
  if(P.shrine&&P.shrine.t>0)add(P.shrine.icon||'⛩',P.shrine.name,P.shrine.t);
  if(P.bloodRage>0)add('🩸','Blood Rage',P.bloodRage);
  if(P.onslaughtT>0)add('⚡','Onslaught',P.onslaughtT);
  if(P.fortifyT>0)add('🛡','Fortify',P.fortifyT);
  if(P.elusiveT>0)add('👻','Elusive',P.elusiveT);
  if(P.vaalBuffT>0)add('🔴',P.vaalBuffKind||'Vaal',P.vaalBuffT);
  if(P.guard)add('⛨','Guard '+Math.ceil(P.guard.amt||0),P.guard.t);
  for(const k of['frenzy','power','endurance'])
    if(P.charges&&P.charges[k]>0)
      add({frenzy:'🟢',power:'🔵',endurance:'🔴'}[k],
        k+' ×'+P.charges[k],P.chargeT&&P.chargeT[k]);
  for(const k in P.supportBuffs||{})
    if(P.supportBuffs[k]>0)add('✦',k,P.supportBuffs[k]);
  const AIL={ignite:['🔥','Ignite'],chill:['❄','Chill'],shock:['⚡','Shock'],
    poison:['☠','Poison'],bleed:['🩸','Bleed']};
  for(const k in P.ailments||{}){const a=P.ailments[k];
    if(a&&a.t>0&&AIL[k])add(AIL[k][0],AIL[k][1],a.t,'debuff','#ff8a7a');}
  if(P.slowT>0)add('🐌','Lento',P.slowT,'debuff','#a8d8ff');
  return out.slice(0,14);}

/* ---------- V12: clima leve por ato ---------- */
const WEATHER={
 1:{kind:'rain',label:'chuva da costa',color:'rgba(150,190,230,.5)',n:60},
 2:{kind:'leaves',label:'folhas da floresta',color:'rgba(120,200,120,.55)',n:36},
 3:{kind:'ash',label:'cinzas de Sarn',color:'rgba(200,190,170,.5)',n:42},
 4:{kind:'embers',label:'brasas do pesadelo',color:'rgba(255,140,70,.6)',n:40},
 5:{kind:'ash',label:'cinzas de Oriath',color:'rgba(210,180,150,.5)',n:42},
 6:{kind:'rain',label:'chuva karui',color:'rgba(150,190,230,.5)',n:56},
 7:{kind:'spores',label:'esporos da floresta',color:'rgba(160,230,160,.5)',n:38},
 8:{kind:'dust',label:'poeira solar/lunar',color:'rgba(240,220,170,.45)',n:34},
 9:{kind:'sand',label:'areia do deserto',color:'rgba(230,200,140,.5)',n:48},
 10:{kind:'embers',label:'brasas de Kitava',color:'rgba(255,120,60,.65)',n:52},
 lab:{kind:'dust',label:'poeira do labirinto',color:'rgba(220,200,150,.4)',n:26}};
export function weatherFor(sel){
  if(!sel)return WEATHER[1];
  if(sel.kind==='delve'||sel.kind==='invitation')return{kind:'none',label:'escuridão da mina',color:'rgba(0,0,0,0)',n:0};
  if(sel.kind==='lab')return WEATHER.lab;
  const act=sel.kind==='map'?((sel.tier-1)%10)+1:clamp(sel.act||1,1,10);
  return WEATHER[act];}

/* ---------- V13: ícone desenhado (fallback sem arte) ----------
   SVG gerado na hora: orbe/tattoo/runegraft/gema com inicial e cor —
   nunca um orb genérico igual pra tudo que falta. */
export function drawnIconUri(name,color='#c9a44e'){
  const n=String(name||'?');
  const initial=n.replace(/^(Awakened|Vaal) /,'').charAt(0).toUpperCase()||'?';
  const shape=/tattoo/i.test(n)
    ?'<path d="M32 8 q20 14 0 24 q-20 10 0 24" fill="none" stroke="'+color+'" stroke-width="5" stroke-linecap="round"/>'
    :/runegraft|rune/i.test(n)
    ?'<polygon points="32,6 54,32 32,58 10,32" fill="none" stroke="'+color+'" stroke-width="4"/><path d="M32 18 v28 M22 28 l20 8" stroke="'+color+'" stroke-width="4"/>'
    :'<circle cx="32" cy="32" r="24" fill="'+color+'" fill-opacity=".28" stroke="'+color+'" stroke-width="3"/>'
      +'<ellipse cx="24" cy="22" rx="8" ry="5" fill="#fff" fill-opacity=".55"/>';
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
    +'<rect width="64" height="64" fill="#0a0c10"/>'+shape
    +'<text x="32" y="41" text-anchor="middle" font-family="Georgia,serif" '
    +'font-size="24" font-weight="bold" fill="#f3d9a4">'+initial+'</text></svg>';
  return 'data:image/svg+xml;utf8,'+encodeURIComponent(svg);}
