/* Run engine — mecânicas da run (horda, gemas, drops, chefe, score/XP).
   UI/HUD vivem em React; aqui só callbacks. */
import {ACTIVES,SUPPORTS,cur,persist,getSave,bonuses,parseEffectBonus,ACTIVE_MAP,SUPPORT_MAP,COLOR_PT,
 GEM_QUALITY_MAX,addGemToBag,MAX_LEVEL,xpForLevel,charLevelOf,xpProgress,addCurrency,
 ascPointsForLevel,gemColor,socketFits,linkedSockets,curCount,rollItem,rollBlightedMap,SLOT_LABEL,addToInventory,syncLoadout,trySocketGemInRun,linkGroups,gemDestinations,freeSocketCount,charXpForKill,
 rnd,irnd,pick,clamp,dist2,fmtT,esc,groupCapacity,CLASS_ICON,SLOT_ICON,ACTS,actInfo,mapsUnlocked,gemCapFor,monsterLevelFor,ilvlCapFor,runLabel,discoverGem,gemMinAct,entityKindForGem,entityStats,rollMapItem,mapFx,mapModLabels,atlasBonuses,LABS,labUnlocked,ascPointsOf,pantheonFx,resistances,defenses,armorReduction,evadeChance,auraInfo,ENEMY_TUNING,enemyDamageMul,enemySpeedMul,enemyHpMul,createSpatialGrid,rollJewel,rollClusterJewel,rollFlask,gainFlaskCharges,useLabEnchant,normalizeFlasks,makeVeiled,organCounts,spendOrgan,applyCruciblePassive,applySynthImplicit,makeMirroredItem,corruptIncursionItem,activeProphecy,recordAtlasBossBank,gainSulphite,mapDropTier,recordWitness,invitationReady,invitationPlan,delveUnlocked,delveSulphiteCost,templeUnlocked,templeReady,templePlan,resetTempleState,normalizeTempleState,gainIncursionCharge,heistUnlocked,normalizeHeistState,canRunContract,gainRogueXp,gainContract,rollContract,contractMonsterLevelFor,normalizeKingsmarchState,goldForRun,shipTick,kingsmarchUnlocked,sanctumUnlocked,sanctumMonsterLevel,normalizeSanctumState,grantRelic,spendPinnacleInvitation,recordPinnacleBank,pinnacleCounts,rollNamedUnique,normalizePinnacleState} from './engine.js';
import {vfxFor,burstFx,trailFx,drawParticle,drawProjectileShape,drawLineFx,drawZoneFx,setVfxPerf} from './vfx.js';
import {PERF_PRESETS,normalizePerf} from './perf.js';
import {isoProject,isoAngle,isoDepth,sortByDepth,screenDirToWorld,visibleTiles,isoProps,ISO_TILE,ISO_TILE_HW,ISO_TILE_HH} from './iso.js'; // VITRAL NEGRO 2,5D
import {sfx,echoSfx} from './audio.js';
import {signatureFor,echoElement,newResonance,resonanceGain,resonanceDecay,resonanceReady,resonanceSpend,drawMotif,echoLayerFx,ECHO_MAX,ECHO_RADIUS,ECHO_ANTICIPATION,ECHO_RESIDUE,ECHO_HITSTOP,ECHO_FX_CAP,ECHO_BASE_DAMAGE} from './echo.js'; // Eco de Assinatura (autoral)
import {resolveSpec} from './skills-high.js';
import {supportMods as supportModsPure} from './supports.js'; // ETAPA 4: catálogo+mods
import {ACT_ENEMIES,LAB_ENEMIES,ELITE_AFFIXES,enemiesFor,bossKitFor,bossPhase} from './enemies.js'; // inimigos/bosses: referência primeiro
import {eventEligible,EVENT_KINDS,EVENT_SCHEDULE,EVENT_META,SHRINE_DURATION,shrineFx,rollShrine,
 rollStrongbox,strongboxInfo,strongboxCurrencyActions,applyStrongboxCurrency,strongboxLoot,
 rollEssence,TORMENT_NAMES,possessedStats,RITUAL_RADIUS,RITUAL_DURATION,ritualTributeFor,
 ritualRerollCost,rollRitualRewards,
 ULTIMATUM_RADIUS,ULTIMATUM_ROUNDS,ULTIMATUM_MODS,ultimatumFx,rollUltimatumOffer,
 ultimatumObjective,ultimatumReward,LEGION_BREAK_TIME,LEGION_REWARDS,legionPlan,
 legionBreakThreshold,legionRewardDrop,
 BLIGHT_PUMP_R,BLIGHT_VEIN_LEN,BLIGHT_ALIVE_CAP,BLIGHT_TOWER_MAX_LEVEL,BLIGHT_BUILD_RANGE,
 BLIGHT_TOWERS,BLIGHT_TOWER_MAP,blightTowerStats,blightBuildCost,blightUpgradeCost,
 blightResourceFor,blightPlan,blightMonsterKind,blightReward,CASSIA_LINES,
 BREACH_DURATION,rollBreach,breachRadius,breachReward,abyssPlan,abyssReward,
 HARBINGER_PACKS,harbingerReward,BEYOND_THRESHOLD,beyondGain,beyondPackPlan,
 beyondReward,rollRogue,rogueReward,rollDivinationCard,divinationDropChance,
 divinationByName,HARVEST_PLOT_MAP,HARVEST_ALIVE_CAP,harvestPlan,harvestLifeforceFor,
 DELIRIUM_DURATION,DELIRIUM_ALIVE_CAP,deliriumTier,deliriumNextTierAt,deliriumRadius,
 deliriumReward,METAMORPH_PARTS,METAMORPH_PART_MAP,METAMORPH_MIN_PARTS,METAMORPH_MAX_PARTS,
 rollMetamorphPart,metamorphPartChance,metamorphFx,metamorphReward,
 rollBetrayalMember,betrayalReward,expeditionDrop,expeditionDropChance,
 DELVE_ALIVE_CAP,delvePlan,delveReward,rollArchitect,incursionReward,
 HEIST_ALIVE_CAP,heistPlan,heistReward,NECROPOLIS_SOUL_MAP,ALLFLAME_EMBERS,
 NECROPOLIS_ALIVE_CAP,rollSoul,soulByEmber,necropolisPlan,hauntedDrop,
 BESTIARY_CAPTURE_PCT,BESTIARY_CAPTURE_TIME,rollBeast,captureReady,bestiaryReward,
 rollMercenary,mercenaryStats,AFFLICTION_DURATION,WISP_TYPES,wispLootFor,wispDropChance,
 KALANDRA_DURATION,KALANDRA_RADIUS,KALANDRA_ALIVE_CAP,kalandraReward,
 crucibleReward,synthesisReward,mapBossKitForTier,mapBossReward,vesselDropChance} from './events.js'; // Ondas 1+2B+3+4+5+6: eventos (lógica pura)
import {evaluateLoot,normalizeLootFilter,nextLootFilter,lootFilterLabel,LOOT_FILTERS} from './lootfilter.js'; // S24
import {manaCostFor,manaRegenFor,enemyDamageType,blockChanceFor,esRechargeAmount,tinctureBurnPerSec,trapCap,flaskChargesForKill,buffList,weatherFor,isHardcore,isSSF,leagueAfterDeath,leagueLabel} from './onda7.js'; // Onda 7
import {applyMinionDamage,gemDamageFactor,omenSpec,sceneDepthSpec} from './onda8.js'; // Onda 8
import {delveDepthPlan,delvePath,delvePathPoint,darknessTick,delveChestReward,invitationReward} from './onda9.js'; // Onda 9 S11/2A
import {templeRoomReward,templeFinalReward,heistRunPlan,addAlert,heistTargetReward,heistCacheReward,HEIST_TARGET_MAP,SPECIALTIES} from './onda10.js'; // Onda 10 6A/9A
import {SANCTUM_FLOORS,SANCTUM_ROOMS_PER_FLOOR,SANCTUM_TOTAL_ROOMS,SANCTUM_ROOM_MAP,relicFx,rollBoonOffers,rollAffliction,sanctumRoomOffers,sanctumRoomPlan,resolveMaxFor,resolveLossFor,sanctumRoomReward,lyciaReward,merchantOffers,pendingSummary,RELICS} from './onda11.js'; // Onda 11 19A/17A
import {PINNACLE_MAP,pinnaclePhaseName,pinnacleAttacksForPhase,fragmentDropPlan,pinnacleReward} from './onda12.js'; // Onda 12 pinnacles 27A
/* spec de qualquer faixa (baixo/médio/alto); Vaal e transfigurada herdam a
   base (prefixo mais longo: Eye of Winter of Finality -> Eye of Winter)
   com a diferença anotada em spec.variantNote */
const specOf=n=>resolveSpec(n);
const save=new Proxy({},{get:(_,k)=>getSave()[k],set:(_,k,v)=>{getSave()[k]=v;return true;}});
let mode='menu';let ctx=null,W=960,H=600;
let cb={};
export function initRun(canvas,callbacks){ctx=canvas.getContext('2d');W=canvas.width;H=canvas.height;cb=callbacks||{};}
export function setMode(m){mode=m;}
export function getMode(){return mode;}
export function snapshot(){const ch=cur();return{P:P&&{hp:P.hp,maxhp:P.maxhp,mana:P.mana,maxmana:P.maxmana,
  reserve:P.reserve,lvl:P.lvl,xp:P.xp,xpNext:P.xpNext,es:Math.ceil(P.es||0),maxes:P.maxes||0,resist:P.resist,resPenalty:P.resPenalty,
  armor:Math.round(P.armor+(P.flaskFx?.armorFlat||0)),evasion:Math.round(P.evasion*(1+(P.flaskFx?.evasionInc||0)/100)),block:P.block,spellBlock:P.spellBlock||0,buffs:buffList(P),weather:weatherFor(runSel),league:ch?leagueLabel(ch):'STANDARD',
  crit:P.crit,critMulti:P.critMulti,charges:P.charges,maxCharges:P.maxCharges,auras:P.auras,ailments:Object.keys(P.ailments).filter(k=>P.ailments[k].t>0)},
  time,kills,runTier,runDepth,runScore,runCharXP:Math.round(runCharXP),bossActive,runSel,blightedMap:!!(mapItem&&mapItem.blighted),runLabel:(mapItem&&mapItem.blighted)?'🍄 Mapa Blighted Tier '+runSel.tier:(mapItem&&mapItem.logbook)?'📖 Logbook de Dannig Tier '+runSel.tier:runLabel(runSel),mapMods:mapItem?mapModLabels(mapItem):[],mapQuantity:mapItem?(mapItem.quantity||0)+(atlasFx.quantity||0):0,bossName:runSel.kind==='map'?(mapBossKitRun?mapBossKitRun.name+' ('+mapBossKitRun.bandLabel+')':'Chefe do mapa'):runSel.kind==='invitation'?'Chefões testemunhados da Maven':runSel.kind==='delve'?'Guardião da Mina':runSel.kind==='temple'?'O Omnitector':runSel.kind==='heistrun'?'Alvo do contrato':runSel.kind==='lab'?'Izaro, o Imperador':actInfo(runSel.act).boss,monsterLevel:monsterLevelFor(runSel),name:ch?ch.name:'',
  noGemLevelUp:!!(ch&&ch.noGemLevelUp),freeSockets:ch?freeSocketCount(ch):0,groups:groups.map(g=>({active:g.active,level:g.level,quality:g.quality,supports:[...g.supports],piece:g.piece,socketIndex:g.socketIndex,cap:groupCapacityRun(g),manaCost:manaCostFor({req:g.meta.req,level:g.level,supports:g.supports.length,behavior:effectiveBehavior(g)})})),entities:{minions:minions.length,totems:totems.length,traps:traps.length,minionHp:minions.reduce((a,m)=>a+Math.max(0,m.hp),0),minionMaxHp:minions.reduce((a,m)=>a+m.maxhp,0)},
  events:eventSnapshot(),echo:(()=>{const sg=signatureFor(cur()&&cur().cls);return{pct:Math.round(echoRes.value),ready:resonanceReady(echoRes),name:sg.name,color:sg.color};})(),lootFilter:{id:lootFilterPreset,label:lootFilterLabel(lootFilterPreset)},flasks:ch?ch.flasks.map((f,i)=>({...f,charges:Math.floor(f.charges),active:P?Math.max(0,P.buffs[f.flaskKind]||0):0})):[],mini:P?enemies.slice(0,80).map(e=>[Math.round((e.x-P.x)/18),Math.round((e.y-P.y)/18),e.boss?2:e.elite?1:0]):[]};}
/* ---------- Comportamento das gemas (famílias adaptadas ao survivors) ---------- */
function gemElement(meta){const t=meta.tags;
  if(t.includes('Fire'))return{name:'fire',color:'#ff8a3c'};
  if(t.includes('Cold'))return{name:'cold',color:'#7fd8ff'};
  if(t.includes('Lightning'))return{name:'lightning',color:'#a8d8ff'}; // azul-branco do PoE
  if(t.includes('Chaos'))return{name:'chaos',color:'#b78bff'};
  return{name:'physical',color:'#e8dfc9'};}
function gemBehavior(meta){
  const t=meta.tags,n=meta.name;
  const spec=specOf(n);if(spec)return spec.behavior; // identidade do catálogo, não a tag (Pyroclast Mine não vira aura, Convocation não invoca)
  if(n==='Blood Rage')return'bloodrage';
  if(t.includes('Aura')||t.includes('Banner')||t.includes('Stance')||/^(Herald|Pride|Malevolence|Zealotry|Wrath|Hatred|Anger|Determination|Grace|Discipline|Vitality|Clarity|Precision|Haste|Purity|Envy)/.test(n))return'aura';
  if(t.includes('Warcry'))return'warcry';
  if(t.includes('Curse')||t.includes('Hex')||t.includes('Mark'))return'curse';
  if(t.includes('Minion'))return'minion';
  if(t.includes('Totem'))return'totem';
  if(t.includes('Trap')||t.includes('Mine'))return'trap';
  if(t.includes('Movement')||t.includes('Travel'))return'movement';
  if(t.includes('Nova')||/Nova$/.test(n))return'nova';
  if(t.includes('Channelling')||/Beam|Ray|Torrent/.test(n))return'beam';
  if(t.includes('Projectile')||t.includes('Bow')||t.includes('Chaining'))return'projectile';
  if(t.includes('Melee')||t.includes('Strike')||t.includes('Slam'))return'melee';
  if(t.includes('AoE'))return'meteor';
  return'projectile';
}
function supportMods(group){return supportModsPure(group.supports);} // ETAPA 4: spec pura em supports.js
const ELEM_COLOR={fire:'#ff8a3c',cold:'#7fd8ff',lightning:'#a8d8ff',chaos:'#b78bff',physical:'#d8d2c4'};
function elemOf(g,m){ // cor/elemento que o support impõe na ativa (Added/conversão/Brutality)
  if(m.noElement)return{name:'physical',color:ELEM_COLOR.physical};
  if(m.convertTo)return{name:m.convertTo,color:ELEM_COLOR[m.convertTo]};
  if(m.addElements.length&&g.element.name==='physical')
    return{name:m.addElements[0],color:m.tint||ELEM_COLOR[m.addElements[0]]};
  return{name:g.element.name,color:m.tint||g.element.color};}
function supportCompatible(spName,group){
  const meta=ACTIVE_MAP[group.active];if(!meta)return false;const t=meta.tags,n=spName;
  if(/Projectile|Volley|Barrage|Fork|Chain|Pierce|Arrow/.test(n)&&!(t.includes('Projectile')||t.includes('Bow')))return false;
  if(/Minion|Predator|Feeding Frenzy|Meat Shield/.test(n)&&!t.includes('Minion'))return false;
  if(/Melee|Multistrike|Ancestral Call|Close Combat|Fortify|Ruthless/.test(n)&&!t.includes('Melee'))return false;
  if(/Totem/.test(n)&&/Multiple Totems/.test(n)&&!t.includes('Totem')&&!group.supports.some(x=>/Spell Totem|Ballista Totem/.test(x)))return false;
  if(/Trap/.test(n)&&!/Trap Support/.test(n)&&!t.includes('Trap')&&!group.supports.some(x=>/Trap Support/.test(x)))return false;
  if(/Mine/.test(n)&&!t.includes('Mine'))return false;
  if(/Aura|Generosity|Arrogance|Eternal Blessing/.test(n)&&!['aura','banner','trigger'].includes(gemBehavior(meta)))return false;
  if(/Curse|Hex|Blasphemy|Hextouch/.test(n)&&!['curse','bane','hexblast','mark'].includes(gemBehavior(meta)))return false;
  if(/Warcry|Urgent Orders|Overexertion/.test(n)&&!t.includes('Warcry'))return false;
  if(/Spell/.test(n)&&!t.includes('Spell'))return false;
  if(/Attack|Bow/.test(n)&&!t.includes('Attack'))return false;
  return true;
}

/* ---------- Estado da run ---------- */
let P=null,enemies=[],projs=[],gems=[],loots=[],parts=[],floaters=[],minions=[],lines=[],totems=[],traps=[],zones=[],ghosts=[],dissolves=[],corpses=[],walls=[];
let eprojs=[],ezones=[]; // projéteis/telegraphs dos inimigos e bosses
let groups=[],runFound=[],time=0,kills=0,spawnT=0,eliteT=0,bossT=0,shake=0,toastT=0,runTier=1,runEnded=false;
let timers=[];function after(t,fn){timers.push({t,fn});} // efeitos atrasados (warp/storm call/voltaxic/martelos)
let runScore=0,runDepth=0,bossesKilled=0,scoreFrac=0,labTrapT=7;
let runCharXP=0,bossActive=false,bossAddT=0; // XP de personagem acumulado na run; boss em campo trava spawn comum
/* Onda 1: objetos de evento na arena (1 pendente por tipo), espírito do
   Torment, ritual ativo/janela de recompensas, elite da Essence em luta
   (pausa spawn comum, igual boss). Nada disso vai pro save, exceto a
   recompensa adiada do ritual (ch.ritualDeferred, campo novo opcional). */
let evObjects=[],evTimers={},spirit=null,ritual=null,ritualWindow=null,essenceFight=null;
let ultimatum=null,ultWindow=null,legion=null; // Onda 2B: 16A + 5A
let blight=null; // Onda 3: Blight 3A (evento) / 3B (mapa Blighted, run inteira)
let breach=null,abyss=null,harbinger=null,rogue=null; // Onda 4: 4A/12A/13A/22A
let beyond={meter:0,cooldown:0,portal:null,lastKill:-99}; // Onda 4: 24A (só mapas)
let harvest=null,delirium=null,metamorph=null,metamorphWindow=null,betrayal=null; // Onda 5: 10A/15A/14A/11B
let delve=null,incursion=null,heist=null,necropolis=null,bestiary=null,mercenary=null; // Onda 6
let affliction=null,kalandra=null,crucible=null,synthesis=null,mapBossKitRun=null,prophecyRun=null;
let mine=null,invitationRun=null; // Onda 9: Mina de Azurita (2A) · convite da Maven (S11)
let templeRun=null,heistRun=null; // Onda 10: Templo de Atzoatl (6A) · Heist completo (9A)
let sanctumRun=null; // Onda 11: Forbidden Sanctum (17A)
let pinnacleRun=null; // Onda 12: arena pinnacle (27A)
let ultFxCache=ultimatumFx([]); // fx agregados dos mods escolhidos (neutro fora do trial)
let lootFilterPreset='padrao'; // S24: preset do personagem, lido no newRun
let echoRes=newResonance(),echoFx=[],hitstopT=0; // Eco de Assinatura: ressonância + camadas desenhadas + hitstop do impacto
let runSel={kind:'act',act:1};let mapItem=null,mapFxNow=mapFx([]),atlasFx=atlasBonuses(null);
/* Performance: teto de inimigos simultâneos com fila de spawn (elite/boss
   furam a fila), grid espacial p/ colisão/AoE/nearest, HUD a 10Hz (antes:
   snapshot + re-render React a cada frame). */
let ENEMY_CAP=170,PROJ_CAP=220,PART_CAP=180,FLOATER_CAP=36;const GEM_CAP=240;
/* Desempenho (Opções > Gráficos): qualidade define tetos/glow; transparência
   e densidade de partículas são do jogador; números de dano lig/desl.
   Adaptativo: se o desenho passa do orçamento, escala partículas/floaters
   pra baixo sozinho e recupera quando folga — sem engasgar a horda. */
let perf={quality:'alta',vfxAlpha:1,particleDensity:1,damageNumbers:true};
let dynScale=1,drawEma=8;
export function applyPerfSettings(s){
  perf=normalizePerf(s);
  const p=PERF_PRESETS[perf.quality];
  ENEMY_CAP=p.enemy;PROJ_CAP=p.proj;PART_CAP=p.part;FLOATER_CAP=p.floater;
  setVfxPerf({particleScale:p.particleScale*perf.particleDensity*dynScale,
    glow:perf.glow,vfxAlpha:perf.vfxAlpha});
  return perf;}
export function perfState(){return{...perf,caps:{enemy:ENEMY_CAP,proj:PROJ_CAP,part:PART_CAP,floater:FLOATER_CAP},dynScale,drawEma:Math.round(drawEma*10)/10};}
function loadPerfSettings(){try{return JSON.parse(localStorage.getItem('pos-settings'))||{};}catch{return{};}}
let spawnQueue=0,hudT=0;const grid=createSpatialGrid(128);let allies=[];
function rebuildGrid(){grid.clear();for(const e of enemies)if(!e.dead&&e.hp>0)grid.insert(e);}
function runDiff(){return runSel.kind==='map'?10+runSel.tier*0.7:runSel.kind==='invitation'?10+(runSel.tier||14)*0.85:runSel.kind==='pinnacle'?10+(runSel.tier||14)*0.95:runSel.kind==='delve'?2.6+(runSel.depth||1)*0.16:runSel.kind==='temple'||runSel.kind==='heistrun'||runSel.kind==='sanctum'?0.4+(runSel.monsterLevel||45)*0.125:runSel.kind==='lab'?3+runSel.lab*3.2:runSel.act;}
function scoreMul(){return (1+(runDiff()-1)*0.55)*(1+runDepth*0.4);}
function addScore(n){runScore+=Math.round(n*scoreMul());}
const keys={};let joy=null;
const SPR={};for(const n of['zombie','skeleton','demon','boss']){const i=new Image();i.src='/sprites/enemy-'+n+'-v2.webp';SPR[n]=i;}
/* Identidade PoE por ato (v5 aprovado): inimigo comum/elite muda por ato */
const ENEMY_ACT={};for(let a=1;a<=10;a++){const i=new Image();i.src='/sprites/enemy-act'+a+'.webp';ENEMY_ACT[a]=i;}
const PROP_ACT={};for(let a=1;a<=10;a++){const i=new Image();i.src='/sprites/prop-act'+a+'.webp';PROP_ACT[a]=i;}
const ENEMY_SPR={};for(const pool of[...Object.values(ACT_ENEMIES),LAB_ENEMIES])for(const sp of pool){const i=new Image();i.src='/sprites/'+sp.sprite;ENEMY_SPR[sp.slug]=i;}
function enemySprite(e){const a=runSel.kind==='act'?runSel.act:runSel.kind==='lab'?3:runSel.kind==='delve'?4:runSel.kind==='temple'?7:runSel.kind==='heistrun'?9:runSel.kind==='sanctum'?8:(((runSel.tier||14)-1)%10)+1;
  const img=(e&&e.spec&&ENEMY_SPR[e.spec.slug])||ENEMY_ACT[a];
  return img&&img.complete&&img.naturalWidth?img:tintedSprite(e&&e.elite?'demon':'zombie');}
const ALLY={};for(const n of['zombie','skeleton','golem','totem','trap','spectre','spirit','reaper','guardian','skitterbot','relic','clone','minion']){const i=new Image();i.src='/sprites/ally-'+n+'.webp';ALLY[n]=i;}
/* Aliados identidade PoE v2: golem por elemento, totem ancestral */
for(const n of['raging-spirit','zombie-v2','skeleton-v2','golem-flame','golem-ice','golem-lightning','golem-stone','totem-v2','spectre-v2']){const i=new Image();i.src='/sprites/ally-'+n+'.webp';ALLY[n]=i;}
function allySprite(ent){let k=ent.kind;
  if(k==='spirit')k='raging-spirit'; // SRS: caveirinha flamejante voando, não fantasma
  else if(k==='phantasm'||k==='wisp')k='spirit'; // ETAPA 4: phantasm/wisp espectrais
  else if(k==='hextoad')k='skitterbot';
  else if(k==='zombie')k='zombie-v2';else if(k==='skeleton')k='skeleton-v2';
  else if(k==='spectre')k='spectre-v2';else if(k==='totem')k='totem-v2';
  else if(k==='golem'){const g=(ent.group&&ent.group.active)||'';
    k=/Flame|Fire/i.test(g)?'golem-flame':/Ice|Cold/i.test(g)?'golem-ice':/Lightning/i.test(g)?'golem-lightning':/Chaos|Carrion/i.test(g)?'golem':'golem-stone';}
  const img=ALLY[k]||ALLY[ent.kind]||ALLY.minion;
  return img&&img.complete&&img.naturalWidth?img:null;}
const BOSS_SPR={};for(const n of['brutus','vaal','dominus','malachai','kitava','tsoagoth','arakaali','solaris-lunaris','trindade','izaro']){const i=new Image();i.src='/sprites/boss-'+n+'-v2.webp';BOSS_SPR[n]=i;}
const BOSS_BY_ACT=['brutus','vaal','dominus','malachai','kitava','tsoagoth','arakaali','solaris-lunaris','trindade','kitava'];
function bossSprite(e){const n=(e&&e.kit&&e.kit.slug)||(runSel.kind==='lab'?'izaro':runSel.kind==='act'?BOSS_BY_ACT[runSel.act-1]:null);
  const img=n&&BOSS_SPR[n];return img&&img.complete&&img.naturalWidth?img:tintedSprite('boss');}
const GROUND=new Image();GROUND.src='/arena-ground.webp';
const GROUNDS={};for(let a=1;a<=10;a++){const i=new Image();i.src='/ground-act'+a+'.webp';GROUNDS['act'+a]=i;}
{const i=new Image();i.src='/ground-map.webp';GROUNDS.map=i;GROUNDS.lab=i;GROUNDS.invitation=i;
 const m=new Image();m.src='/ground-act4.webp';GROUNDS.delve=m;
 const t=new Image();t.src='/ground-act7.webp';GROUNDS.temple=t;
 const h=new Image();h.src='/ground-act9.webp';GROUNDS.heistrun=h;
 const sc=new Image();sc.src='/ground-act8.webp';GROUNDS.sanctum=sc;GROUNDS.pinnacle=i;}
const _groundPats={};
function groundImg(){const k=runSel.kind==='act'?'act'+runSel.act:runSel.kind;const im=GROUNDS[k];return im&&im.complete&&im.naturalWidth?im:GROUND;}
/* Chão infinito sem costura (reprovação do Bruno 2026-12-22: faixas verticais
   denunciavam o tile de 512 repetido). Solução em 3 camadas:
   1) asset seamless de verdade (blend toroidal, borda contínua);
   2) escala 1.35x no pattern (período ~691px, feição em tamanho natural);
   3) manchas suaves + props (pedra/osso/planta/poça) por hash de MUNDO,
      quebrando qualquer leitura de repetição/simetria do espelho. */
const GROUND_SCALE=0.92,GROUND_PERIOD=512*GROUND_SCALE;
function groundPattern(ctx,img){
  const k=img.src;if(_groundPats[k])return _groundPats[k];
  // tiles ground-*.webp já são seamless (blend toroidal sin²/cos² de 4 cópias
  // deslocadas de meio tile, processado no asset) — pattern direto, sem espelho
  // (espelho virava caleidoscópio, rejeitado no teste visual).
  const pat=ctx.createPattern(img,'repeat');
  if(pat.setTransform&&typeof DOMMatrix!=='undefined')
    pat.setTransform(new DOMMatrix().scale(GROUND_SCALE));
  return _groundPats[k]=pat;}
function hash2(x,y){let h=(x*374761393+y*668265263)|0;h=(h^(h>>13))*1274126177;return((h^(h>>16))>>>0)/4294967295;}
let _blotch=null;
function blotchSprite(){if(_blotch)return _blotch;
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
  const gr=g.createRadialGradient(128,128,10,128,128,128);
  gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=gr;g.fillRect(0,0,256,256);return _blotch=c;}
function drawGroundDetail(ctx,camX,camY,W,H,tint){
  // manchas grandes de luz/sombra por célula de mundo (640px)
  const bl=blotchSprite(),cell=640;
  for(let cy=Math.floor(camY/cell)-1;cy<Math.floor((camY+H)/cell)+1;cy++)
   for(let cx=Math.floor(camX/cell)-1;cx<Math.floor((camX+W)/cell)+1;cx++){
    const h1=hash2(cx,cy),h2=hash2(cy,cx+99);if(h1<.25)continue;
    const x=cx*cell+h2*cell-camX,y=cy*cell+h1*cell-camY,sz=420+h2*520;
    ctx.globalAlpha=.10+h1*.10;ctx.drawImage(bl,x-sz/2,y-sz/2,sz,sz);}
  ctx.globalAlpha=1;
  /* Estrutura do ato (navio/árvore/ruína/cristal/estátua...) esparsa por
     célula grande de mundo (900px), escura pra não competir com sprite. */
  {const a=runSel.kind==='act'?runSel.act:runSel.kind==='lab'?3:runSel.kind==='delve'?4:(((runSel.tier||14)-1)%10)+1;
   const prop=PROP_ACT[a];
   if(prop&&prop.complete&&prop.naturalWidth){const pc2=900;
    for(let cy=Math.floor(camY/pc2)-1;cy<Math.floor((camY+H)/pc2)+1;cy++)
     for(let cx=Math.floor(camX/pc2)-1;cx<Math.floor((camX+W)/pc2)+1;cx++){
      const h1=hash2(cx*11+3,cy*13+5);if(h1<.35)continue;
      const h2=hash2(cx+71,cy+37),h3=hash2(cx+91,cy+53);
      const x=cx*pc2+h2*pc2-camX,y=cy*pc2+h3*pc2-camY,sz=190+h2*90;
      if(x<-sz||y<-sz||x>W+sz||y>H+sz)continue;
      ctx.globalAlpha=.34;ctx.fillStyle='#000';ctx.beginPath();
      ctx.ellipse(x+16,y+sz*0.3,sz*0.42,sz*0.11,0.2,0,6.29);ctx.fill(); // V5 sombra do prop
      ctx.globalAlpha=.5;ctx.drawImage(prop,x-sz/2,y-sz*prop.height/prop.width/2,sz,sz*prop.height/prop.width);}}
   ctx.globalAlpha=1;}
  /* V5: profundidade leve — silhuetas em parallax (cam*0.35), tiles de
     borda/estrutura com sombra projetada. Sem colisão, teto por qualidade. */
  {const spec=sceneDepthSpec(runSel,perf.quality);
   const pcx=camX*spec.parallax,pcy=camY*spec.parallax,cellP=520;
   ctx.fillStyle='rgba(6,8,14,'+spec.silhouetteAlpha+')';
   for(let cy=Math.floor(pcy/cellP)-1;cy<Math.floor((pcy+H)/cellP)+1;cy++)
    for(let cx=Math.floor(pcx/cellP)-1;cx<Math.floor((pcx+W)/cellP)+1;cx++){
     const h1=hash2(cx*17+9,cy*19+4);if(h1<.45)continue;
     const x=cx*cellP+h1*cellP-pcx,y=cy*cellP+hash2(cy,cx+7)*cellP-pcy;
     const w=90+h1*150,h=46+h1*70;
     ctx.beginPath();ctx.moveTo(x-w/2,y+h/2);ctx.lineTo(x-w*0.28,y-h/2);
     ctx.lineTo(x+w*0.1,y-h*0.72);ctx.lineTo(x+w/2,y+h/2);ctx.closePath();ctx.fill();}
   const ec=360;let drawn=0;
   for(let cy=Math.floor(camY/ec)-1;cy<Math.floor((camY+H)/ec)+1&&drawn<spec.edgeTiles;cy++)
    for(let cx=Math.floor(camX/ec)-1;cx<Math.floor((camX+W)/ec)+1&&drawn<spec.edgeTiles;cx++){
     const h1=hash2(cx*23+1,cy*29+6);if(h1<.62)continue;drawn++;
     const x=cx*ec+hash2(cx+3,cy+8)*ec-camX,y=cy*ec+h1*ec-camY;
     const w=54+h1*46,h=26+h1*30;
     ctx.fillStyle='rgba(0,0,0,'+spec.shadowAlpha+')'; // sombra projetada
     ctx.beginPath();ctx.ellipse(x+14,y+h*0.52,w*0.62,h*0.3,0.25,0,6.29);ctx.fill();
     ctx.fillStyle='rgba(28,30,38,.72)'; // bloco de borda/estrutura
     ctx.beginPath();ctx.moveTo(x-w/2,y+h/2);ctx.lineTo(x-w*0.34,y-h/2);
     ctx.lineTo(x+w*0.3,y-h*0.66);ctx.lineTo(x+w/2,y+h/2);ctx.closePath();ctx.fill();
     ctx.strokeStyle=tint;ctx.globalAlpha=.22;ctx.lineWidth=1.6;
     ctx.beginPath();ctx.moveTo(x-w*0.34,y-h/2);ctx.lineTo(x+w*0.3,y-h*0.66);ctx.stroke();
     ctx.globalAlpha=1;}}
  // props espalhados por célula de mundo (240px): pedra, osso, planta, poça
  const pc=240;
  for(let cy=Math.floor(camY/pc)-1;cy<Math.floor((camY+H)/pc)+1;cy++)
   for(let cx=Math.floor(camX/pc)-1;cx<Math.floor((camX+W)/pc)+1;cx++){
    const h1=hash2(cx*3+7,cy*5+1);if(h1<.45)continue;
    const h2=hash2(cx+31,cy+17),h3=hash2(cx+57,cy+43);
    const x=cx*pc+h2*pc-camX,y=cy*pc+h3*pc-camY,kind=Math.floor(h1*10)%4;
    ctx.save();ctx.translate(x,y);ctx.rotate(h2*6.28);
    if(kind===0){ // pedra
      ctx.fillStyle='rgba(20,24,30,.55)';ctx.beginPath();
      ctx.ellipse(0,3,16+h3*14,7+h3*5,0,0,6.29);ctx.fill();
      ctx.fillStyle='rgba(120,135,150,.28)';ctx.beginPath();
      ctx.ellipse(-3,0,12+h3*10,6+h3*4,0,0,6.29);ctx.fill();}
    else if(kind===1){ // ossos
      ctx.strokeStyle='rgba(210,200,175,.3)';ctx.lineWidth=3;ctx.lineCap='round';
      for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-12+i*7,-6+i*5);
        ctx.lineTo(10-i*4,4-i*6);ctx.stroke();}
      ctx.fillStyle='rgba(210,200,175,.35)';ctx.beginPath();
      ctx.arc(14,-8,5,0,6.29);ctx.fill();}
    else if(kind===2){ // planta/alga na cor do ato
      ctx.strokeStyle=tint;ctx.globalAlpha=.3;ctx.lineWidth=2.5;ctx.lineCap='round';
      for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*4,8);
        ctx.quadraticCurveTo(i*7,-4,i*10,-14-Math.abs(i)*-2-h3*8);ctx.stroke();}
      ctx.globalAlpha=1;}
    else{ // poça com brilho
      ctx.fillStyle='rgba(90,130,170,.16)';ctx.beginPath();
      ctx.ellipse(0,0,26+h3*22,10+h3*8,0,0,6.29);ctx.fill();
      ctx.fillStyle='rgba(190,220,255,.13)';ctx.beginPath();
      ctx.ellipse(-6,-3,14+h3*10,4,0,0,6.29);ctx.fill();}
    ctx.restore();}}
const PORTRAIT={};for(const c of['templar','duelist','marauder','scion','ranger','shadow','witch']){const i=new Image();i.src={marauder:'/vitral/quebra-vitral.webp',ranger:'/vitral/vigia-da-luz.webp',witch:'/vitral/tecela-de-cacos.webp'}[c]||'/sprites/player-'+c+'-v5.webp';PORTRAIT[c]=i;}
const _tinted={},_glow={},_portraitFx={};let _groundPat=null,_vignette=null,_vigKey='';
function tintedSprite(name){const img=SPR[name];
  if(!img||!img.complete||!img.naturalWidth)return null;
  if(_tinted[name])return _tinted[name];
  const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
  const g=c.getContext('2d');g.filter='brightness(1.12) saturate(1.05)';g.drawImage(img,0,0);
  return _tinted[name]=c;}
function portraitFx(cls){const img=PORTRAIT[cls];
  if(!img||!img.complete||!img.naturalWidth)return null;
  if(_portraitFx[cls])return _portraitFx[cls];
  const mk=filter=>{const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
    const g=c.getContext('2d');g.filter=filter;g.drawImage(img,0,0);return c;};
  return _portraitFx[cls]={sil:mk('brightness(0)'),bright:mk('brightness(1.25) saturate(1.25)')};}
function glowSprite(color){if(_glow[color])return _glow[color];
  const c=document.createElement('canvas');c.width=c.height=44;const g=c.getContext('2d');
  const gr=g.createRadialGradient(22,22,0,22,22,22);
  gr.addColorStop(0,'#fff');gr.addColorStop(.4,color);gr.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=gr;g.fillRect(0,0,44,44);return _glow[color]=c;}
function vignette(){const k=W+'x'+H;
  if(_vignette&&_vigKey===k)return _vignette;_vigKey=k;
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  const vg=g.createRadialGradient(W/2,H/2,H*0.42,W/2,H/2,H*0.95);
  vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.62)');
  g.fillStyle=vg;g.fillRect(0,0,W,H);return _vignette=c;}
function makeGroup(active,level,quality,piece,supports,socketIndex,groupSize,supportQuality){ // gema SEMPRE começa nv.1 na run; quality é o bônus definitivo
  const meta=ACTIVE_MAP[active]||{name:active,tags:[],req:1};
  return{active,level:1,quality:quality||0,supportQuality:supportQuality||0,piece:piece||null,supports:supports||[],
    socketIndex:socketIndex??null,groupSize:groupSize||1,
    meta,behavior:gemBehavior(meta),element:gemElement(meta),vfx:vfxFor(active,meta),cd:rnd(0.1,0.5)};
}
function groupCapacityRun(g){return groupCapacity(cur(),g);} // grupo ligado da gema no gear
/* Re-deriva os grupos da run do gear equipado, preservando nível/cd dos
   grupos que já estavam rodando (identidade = peça + soquete). */
function refreshGroupsFromGear(){
  const ch=cur();syncLoadout(ch);
  const old=new Map(groups.map(g=>[g.piece+':'+g.socketIndex,g]));
  groups=ch.loadout.map(g=>{
    const prev=old.get(g.piece+':'+g.socketIndex);
    if(prev&&prev.active===g.active){prev.supports=[...g.supports];prev.supportQuality=g.supportQuality||0;prev.groupSize=g.groupSize;prev._mods=null;return prev;} // nível ganho NA run preservado só dentro dela
    return makeGroup(g.active,1,g.quality,g.piece,[...g.supports],g.socketIndex,g.groupSize,g.supportQuality);});
}
/* F2: aura liga/desliga NA HORA, inclusive soquetada no meio da run.
   computeAuraState agrega reserva/buffs dos grupos; applyAuraDelta
   aplica só a DIFERENÇA sobre o P atual (preserva level-up, frasco etc). */
function computeAuraState(grps,b){
  let reserve=0;const buff={dmg:0,armor:0,speed:0,life:0,res:0,resFire:0,resCold:0,resLightning:0,resChaos:0,cast:0,regen:0,critInc:0,dot:0,mana:0,manaRegen:0,armorInc:0,evasionFlat:0,esFlat:0};
  const auras=[];let herald=null;const heralds=[];let pride=0,lessTaken=0,arroganceLife=0;
  for(const g of grps){const ai=auraInfo(g.active,g.level||1);if(!ai)continue; // F5
    const sm=supportMods(g); // Enlighten/Eternal/Arrogance mudam a reserva
    if(sm.auraModes.includes('eternal')){/* sem reserva */}
    else if(sm.auraModes.includes('arrogance'))arroganceLife+=ai.reserve/100*0.55;
    else reserve+=ai.reserve/100/(1+(b.reserveEff||0)/100)*sm.reservationMul;
    auras.push({name:g.active,reserve:ai.reserve,desc:ai.desc});
    if(ai.herald){herald=ai.herald;heralds.push({kind:ai.herald,group:g});}
    if(ai.pride)pride=ai.pride;
    if(ai.lessTaken)lessTaken=ai.lessTaken;
    for(const k of['dmg','speed','cast','regen','critInc','dot','mana','manaRegen','res','resFire','resCold','resLightning','resChaos','life'])
      if(ai[k])buff[k]=(buff[k]||0)+ai[k];
    if(ai.armorInc)buff.armorInc+=ai.armorInc;
    if(ai.evasionFlat)buff.evasionFlat+=ai.evasionFlat;
    if(ai.esFlat)buff.esFlat+=ai.esFlat;}
  return{reserve:Math.min(0.95,reserve),buff,auras,herald,heralds,pride,
    lessTaken,arroganceLife,base:{dmg:b.dmg||0,speed:b.speed||0,cast:b.cast||0}};
}
function applyAuraDelta(next){
  if(!P||!P._aura)return{changed:false};
  const prev=P._aura,o=prev.buff,n=next.buff;
  const ratio=(base,nv,ov)=>(1+(base+nv)/100)/(1+(base+ov)/100);
  P.dmgMul*=ratio(prev.base.dmg,n.dmg,o.dmg);
  P.speed*=ratio(prev.base.speed,n.speed,o.speed);
  P.castMul*=ratio(prev.base.cast,n.cast,o.cast);
  P.crit*=(1+(n.critInc||0)/100)/(1+(o.critInc||0)/100);
  P.dotMul*=(1+(n.dot||0)/100)/(1+(o.dot||0)/100);
  P.armor+=Math.round((P._defArmor||0)*((n.armorInc||0)-(o.armorInc||0))/100);
  P.evasion+=(n.evasionFlat||0)-(o.evasionFlat||0);
  const esDelta=(n.esFlat||0)-(o.esFlat||0);
  P.maxes=Math.max(0,(P.maxes||0)+esDelta);P.es=clamp((P.es||0)+esDelta,0,P.maxes);
  const rawMax=P.maxhp/(1-Math.min(0.45,prev.arroganceLife||0))+(n.life||0)-(o.life||0);
  P.maxhp=Math.max(1,Math.round(rawMax*(1-Math.min(0.45,next.arroganceLife||0))));
  P.hp=Math.min(P.hp,P.maxhp);
  P.maxmana=Math.max(1,Math.round(P.maxmana+(n.mana||0)-(o.mana||0)));
  P.reserve=next.reserve;
  P.mana=Math.min(P.mana,P.maxmana*(1-P.reserve)); // reserva imediata morde a mana
  P.regen+=(n.regen||0)-(o.regen||0);
  P.manaRegen+=(n.manaRegen||0)-(o.manaRegen||0);
  const ch=cur();
  if(ch){const res=resistances(ch);P.resist={...res.eff};P.resPenalty=res.penalty;
    P.resist.fire=clamp(P.resist.fire+(n.res||0)+(n.resFire||0),-60,75);
    P.resist.cold=clamp(P.resist.cold+(n.res||0)+(n.resCold||0),-60,75);
    P.resist.lightning=clamp(P.resist.lightning+(n.res||0)+(n.resLightning||0),-60,75);
    P.resist.chaos=clamp(P.resist.chaos+(n.res||0)+(n.resChaos||0),-60,75);
    if(mapFxNow.minusRes)for(const k of['fire','cold','lightning','chaos'])
      P.resist[k]=clamp(P.resist[k]-mapFxNow.minusRes,-60,75);}
  P.auras=next.auras;P.herald=next.herald;P.heralds=next.heralds;
  P.pride=next.pride;P.lessTaken=(next.lessTaken||0)+(atlasFx.lessTaken||0);
  const changed=Math.abs(prev.reserve-next.reserve)>0.0001
    ||prev.auras.length!==next.auras.length;
  P._aura=next;
  return{changed,reserve:next.reserve,auras:next.auras};
}
/* Recalcula auras do gear atual e aplica na hora (soquetar aura/suporte
   de aura no meio da run). Exportado pro fluxo de soquetar e pros testes. */
export function refreshAuras(){
  if(!P)return{changed:false};
  refreshGroupsFromGear();
  const r=applyAuraDelta(computeAuraState(groups,bonuses(cur())));
  updateBuild();
  return r;
}
function newRun(sel){
  applyPerfSettings(loadPerfSettings());dynScale=1;
  const ch=cur();if(!ch)return;
  // Aceita seleção nova {kind,act|tier} e número antigo (tier) por compat.
  runSel=typeof sel==='number'?{kind:'map',tier:sel}:(sel&&sel.kind?sel:{kind:'act',act:1});
  if(runSel.kind==='act')runSel.act=clamp(runSel.act||1,1,Math.min(10,ch.actUnlocked||1));
  else if(runSel.kind==='map'){if(!mapsUnlocked(ch))runSel={kind:'act',act:Math.min(10,ch.actUnlocked||1)};
    else runSel.tier=clamp(runSel.tier||1,1,ch.mapTierUnlocked||1);}
  else if(runSel.kind==='lab'){runSel.lab=clamp(runSel.lab||0,0,3);
    if(!labUnlocked(ch,runSel.lab))runSel={kind:'act',act:Math.min(10,ch.actUnlocked||1)};}
  else if(runSel.kind==='delve'){ /* 2A: Niko libera no Ato 4; enxofre paga o nó */
    if(!delveUnlocked(ch))runSel={kind:'act',act:Math.min(10,ch.actUnlocked||1)};
    else{ch.delve=ch.delve||{depth:1,sulphite:300,upgrades:{}};
      runSel.depth=clamp(Math.round(runSel.depth)||ch.delve.depth||1,1,ch.delve.depth||1);
      const cost=delveSulphiteCost(runSel.depth);
      if((ch.delve.sulphite||0)<cost){
        toast('⛽ Enxofre insuficiente pra prof. '+runSel.depth+' (custa '+cost+', você tem '+(ch.delve.sulphite||0)+') — chefe/elite de mapa e a veia de azurita enchem o tanque. Entrando no Ato '+(Math.min(10,ch.actUnlocked||1))+'.');
        runSel={kind:'act',act:Math.min(10,ch.actUnlocked||1)};}
      else ch.delve.sulphite-=cost;}}
  else if(runSel.kind==='invitation'){ /* S11: consome as testemunhas */
    if(!invitationReady(ch.atlas))runSel={kind:'act',act:Math.min(10,ch.actUnlocked||1)};
    else{const plan=invitationPlan(ch.atlas);
      runSel={kind:'invitation',tier:plan.tier,bosses:plan.bosses};
      ch.atlas.witnesses=[];}}
  else if(runSel.kind==='temple'){ /* 6A: 4 incursões liberam; templo consumido ao entrar */
    ch.temple=normalizeTempleState(ch.temple);
    if(!templeUnlocked(ch)||!templeReady(ch.temple)){
      toast('🌀 Templo ainda não liberado: vença incursões da Alva (atos 5+/mapas) e gaste 4 cargas mudando salas na tela de fases. Entrando no Ato '+(Math.min(10,ch.actUnlocked||1))+'.');
      runSel={kind:'act',act:Math.min(10,ch.actUnlocked||1)};}
    else{const plan=templePlan(ch.temple);
      runSel={kind:'temple',monsterLevel:plan.monsterLevel,plan};
      ch.temple=resetTempleState(ch.temple);persist();}}
  else if(runSel.kind==='heistrun'){ /* 9A: contrato + ladino da especialidade; contrato consumido */
    ch.heist=normalizeHeistState(ch.heist);
    const contract=(ch.heist.contracts||[]).find(c=>c.id===runSel.contractId);
    const check=contract?canRunContract(ch.heist,contract,runSel.rogueId)
      :{ok:false,msg:'Contrato não encontrado.'};
    if(!heistUnlocked(ch)||!check.ok){
      toast('🔓 Heist não liberado: '+(!heistUnlocked(ch)?'Rogue Harbour abre no Ato 4.':check.msg)
        +' Entrando no Ato '+(Math.min(10,ch.actUnlocked||1))+'.');
      runSel={kind:'act',act:Math.min(10,ch.actUnlocked||1)};}
    else{ch.heist.contracts=ch.heist.contracts.filter(c=>c.id!==contract.id);
      runSel={kind:'heistrun',contractId:contract.id,contractName:contract.name,
        rogueId:runSel.rogueId,monsterLevel:contract.monsterLevel,contract};
      persist();}}
  else if(runSel.kind==='sanctum'){ /* 17A: Forbidden Tome paga a entrada (1ª grátis) */
    ch.sanctum=normalizeSanctumState(ch.sanctum);
    const tomes=curCount('Forbidden Tome');
    const firstFree=(ch.sanctum.entered||0)===0;
    if(!sanctumUnlocked(ch)||(!firstFree&&tomes<1)){
      toast('🏛 Sanctum não liberado: '+(!sanctumUnlocked(ch)
        ?'o Forbidden Sanctum abre no Ato 8 (vença o Ato 7).'
        :'precisa de 1 Forbidden Tome (dropa de elite/chefe Ato 8+/mapas).')
        +' Entrando no Ato '+(Math.min(10,ch.actUnlocked||1))+'.');
      runSel={kind:'act',act:Math.min(10,ch.actUnlocked||1)};}
    else{if(!firstFree)addCurrency('Forbidden Tome',-1);
      ch.sanctum.entered=(ch.sanctum.entered||0)+1;
      runSel={kind:'sanctum',monsterLevel:sanctumMonsterLevel(ch),firstFree};
      persist();}}
  else if(runSel.kind==='pinnacle'){ /* 27A: convite consome os fragmentos */
    const spend=spendPinnacleInvitation(save.shared,ch,runSel.pinnacleId);
    if(!spend.ok){
      toast('☠ Pinnacle não liberado: '+spend.msg
        +' Entrando no Ato '+(Math.min(10,ch.actUnlocked||1))+'.');
      runSel={kind:'act',act:Math.min(10,ch.actUnlocked||1)};}
    else{runSel={kind:'pinnacle',pinnacleId:spend.def.id,tier:spend.def.tier,
        monsterLevel:spend.def.monsterLevel};
      persist();}}
  else runSel={kind:'act',act:Math.min(10,ch.actUnlocked||1)};
  mapItem=null;mapFxNow=mapFx([]);atlasFx=atlasBonuses(ch);
  if(runSel.kind==='map'){
    const invIdx=(ch.inventory||[]).findIndex(e=>e.kind==='map'&&(runSel.mapId?e.map.id===runSel.mapId:e.map.tier===runSel.tier));
    const idx=isSSF(ch)?-1:(runSel.mapId?save.shared.maps.findIndex(m=>m.id===runSel.mapId):save.shared.maps.findIndex(m=>m.tier===runSel.tier)); // S20
    if(invIdx>=0){mapItem=ch.inventory.splice(invIdx,1)[0].map;runSel.tier=mapItem.tier;}
    else if(idx>=0){mapItem=save.shared.maps.splice(idx,1)[0];runSel.tier=mapItem.tier;}
    else{mapItem=rollMapItem(runSel.tier,'normal');toast('⚠ MAPA BRANCO Tier '+runSel.tier+': sem item no inventário/baú, entrou sem modificadores nem bônus de quantidade/raridade (dropa de elite/chefe de mapa, vende no mercador).');}
    mapFxNow=mapFx(mapItem.mods);
  }
  runTier=runSel.kind==='map'||runSel.kind==='invitation'||runSel.kind==='pinnacle'?runSel.tier:runSel.kind==='delve'?runSel.depth:runSel.kind==='temple'||runSel.kind==='heistrun'||runSel.kind==='sanctum'?runSel.monsterLevel:runSel.act;runEnded=false;
  const b=bonuses(ch);
  syncLoadout(ch);groups=ch.loadout.map(g=>makeGroup(g.active,1,g.quality,g.piece,[...(g.supports||[])],g.socketIndex,g.groupSize,g.supportQuality)); // build inteira do gear, sem teto; toda gema nv.1, quality fica
  runFound=[];
  const _auraState=computeAuraState(groups,b);
  const reserve=_auraState.reserve,auraBuff=_auraState.buff,
    aurasAtivas=_auraState.auras,herald=_auraState.herald,heralds=_auraState.heralds,
    pride=_auraState.pride,lessTaken=_auraState.lessTaken,arroganceLife=_auraState.arroganceLife;
  const def=defenses(ch);
  P={x:0,y:0,r:16,maxhp:Math.round(110+b.life+auraBuff.life),speed:235*(1+(b.speed+auraBuff.speed)/100),
    dmgMul:(1+(b.dmg+auraBuff.dmg)/100),armor:Math.round(def.armor*(1+(auraBuff.armorInc||0)/100)),evasion:def.evasion+(auraBuff.evasionFlat||0),block:def.block,
    es:def.es+(auraBuff.esFlat||0),maxes:def.es+(auraBuff.esFlat||0),spellBlock:def.spellBlock||0,tincture:null,lastHurt:-99,buffs:{},flaskBuffs:{},flaskFx:{},flaskRegen:{life:0,lifeT:0,mana:0,manaT:0},
    charges:{frenzy:0,power:0,endurance:0},chargeT:{frenzy:0,power:0,endurance:0},maxCharges:{frenzy:3+(b.maxFrenzy||0),power:3+(b.maxPower||0),endurance:3+(b.maxEndurance||0)},auras:aurasAtivas,herald,heralds,pride,lessTaken,bloodRage:0,ailments:{},
    pantheon:pantheonFx(ch),crit:def.critChance*(1+(auraBuff.critInc||0)/100),critMulti:def.critMulti,ailmentChance:def.ailmentChance,regen:def.regen+(auraBuff.regen||0),dotMul:1+(auraBuff.dot||0)/100,manaRegen:manaRegenFor(Math.round(80+b.mana+(auraBuff.mana||0)),(b.manaRegen||0)+(auraBuff.manaRegen||0)),chargeOnKill:{frenzy:b.frenzyOnKill||0,power:b.powerOnKill||0,endurance:b.enduranceOnKill||0},leechPool:0,leechManaPool:0,castMul:1+(b.cast+(auraBuff.cast||0))/100,
    minionMul:1+b.minion/100,res:b.res,leechMana:def.leechMana,resist:resistances(ch).eff,resPenalty:resistances(ch).penalty,leech:b.leech,aoeMul:1+b.aoe/100,extraProj:b.proj,
    lvl:1,xp:0,xpNext:6,magnet:175,dashCd:0,dashT:0,hurtCd:0,face:1,movePhase:0,moving:0,atkT:0,atkColor:'#fff',ghostT:0,
    maxmana:Math.round(80+b.mana+(auraBuff.mana||0)),reserve,
    stance:'blood',valor:0,guard:null,fortifyT:0,smiteT:0,bannerT:0,retaliation:false,retaliationT:0,
    exert:null,arcaneT:0,arcticT:0,tempestT:0,corruptingT:0,galvanicT:0,galvanicGroup:null,staticT:0,staticTick:0,
    bladeVortex:{stacks:0,t:0,tick:0,group:null},rfT:0,rfTick:0,rfGroup:null,elusiveT:0,regenBuffT:0,rage:0,
    defianceT:0,voltaxicT:0,gyre:{n:0,t:0,group:null},kinetic:{n:0,t:0,group:null},virulence:0,
    moveDir:{x:1,y:0},blinkQueue:[],relicCd:0,supportBuffs:{},inspiration:0,trinityT:0,
    /* faixa alta */ cycloneT:0,cycloneGroup:null,cycloneTick:0,winterOrb:null,plague:{stacks:0,t:0,active:false,group:null,tick:0},
    energyBladeT:0,petrifiedT:0,petrifiedPool:0,berserkT:0,immortalT:0,immortalLess:0,frostShieldT:0,frostShieldGroup:null,
    phaseT:0,ambushCritT:0,battlemageT:0,rallyT:0,rallyBonus:0,savageT:0,rageNoDecayT:0,link:null,linkTick:0,
    sigilStage:0,sigilT:0,trauma:0,traumaT:0,bloodCharges:0,impaleT:0,golemBuffs:{},history:[],histT:0,vaalBuffT:0,vaalBuffKind:null};
  if(arroganceLife>0){P.maxhp=Math.round(P.maxhp*(1-Math.min(0.45,arroganceLife)));} // Arrogance reserva vida
  P._aura=_auraState;P._defArmor=def.armor; // F2: base pra delta de aura no meio da run
  P.hp=P.maxhp;P.mana=P.maxmana*(1-reserve);
  {const om=ch.omen?omenSpec(ch.omen):null; // S10 omen vale nesta run e consome
   P.omen=om?{name:ch.omen,...om}:null;
   if(om){ch.omen=null;persist();
     if(om.fx.speed)P.speed*=1+om.fx.speed/100;
     if(om.fx.dmg)P.dmgMul*=1+om.fx.dmg/100;
     if(om.fx.crit)P.crit+=om.fx.crit;
     if(om.fx.leech)P.leech=(P.leech||0)+om.fx.leech;
     toast('🔮 '+P.omen.name+': '+om.label+'.');}}
  // Auras Purity somam resistência por cima (cap 75), já com a maldição aplicada
  P.resist.fire=clamp(P.resist.fire+(auraBuff.res||0)+(auraBuff.resFire||0),-60,75);
  P.resist.cold=clamp(P.resist.cold+(auraBuff.res||0)+(auraBuff.resCold||0),-60,75);
  P.resist.lightning=clamp(P.resist.lightning+(auraBuff.res||0)+(auraBuff.resLightning||0),-60,75);
  P.resist.chaos=clamp(P.resist.chaos+(auraBuff.res||0)+(auraBuff.resChaos||0),-60,75);
  if(mapFxNow.minusRes)for(const k of['fire','cold','lightning','chaos'])P.resist[k]=clamp(P.resist[k]-mapFxNow.minusRes,-60,75);
  if(atlasFx.lessTaken)P.lessTaken=(P.lessTaken||0)+atlasFx.lessTaken;
  normalizeFlasks(ch);ch.flasks.forEach(f=>f.charges=f.max); // equipados, cheios como ao sair da cidade
  enemies=[];projs=[];gems=[];loots=[];parts=[];floaters=[];minions=[];lines=[];totems=[];traps=[];zones=[];ghosts=[];dissolves=[];corpses=[];walls=[];eprojs=[];ezones=[];timers=[];spawnQueue=0;hudT=0;allies=[];grid.clear();
  evObjects=[];spirit=null;ritual=null;ritualWindow=null;essenceFight=null;P.shrine=null;
  ultimatum=null;ultWindow=null;legion=null;ultFxCache=ultimatumFx([]);blight=null;
  breach=null;abyss=null;harbinger=null;rogue=null;
  harvest=null;delirium=null;metamorph=null;metamorphWindow=null;betrayal=null;
  delve=null;incursion=null;heist=null;necropolis=null;bestiary=null;mercenary=null;
  affliction=null;kalandra=null;crucible=null;synthesis=null;
  templeRun=null;heistRun=null;sanctumRun=null;mine=null;invitationRun=null;prophecyRun=null;pinnacleRun=null;
  mine=null;invitationRun=null;mineNodesRun=0;templeRun=null;heistRun=null;sanctumRun=null;pinnacleRun=null;
  P.mercDmgMul=1;P.mercCrit=0;
  mapBossKitRun=runSel.kind==='map'||runSel.kind==='invitation'?mapBossKitForTier(runSel.tier):null; // 27B
  beyond={meter:0,cooldown:0,portal:null,lastKill:-99};
  lootFilterPreset=normalizeLootFilter(ch.lootFilter); // S24
  P.culling=(b.uniqueFlags||[]).includes('culling')?0.10:0; // S7: efeito de unique
  P.onslaughtCapable=(b.uniqueFlags||[]).includes('onslaught');P.onslaughtT=0;
  evTimers={};for(const k of EVENT_KINDS)evTimers[k]=eventEligible(k,runSel)?(EVENT_SCHEDULE[k].first+(runSel.kind==='lab'?25:0))/(1+(atlasFx.eventChance||0)/100):Infinity; // S11 nó Maven acelera eventos
  time=0;kills=0;spawnT=0;echoRes=newResonance();echoFx=[];hitstopT=0;eliteT=['delve','temple','heistrun','sanctum','pinnacle'].includes(runSel.kind)?99999:38;bossT=['delve','temple','heistrun','sanctum'].includes(runSel.kind)?99999:runSel.kind==='pinnacle'?10:runSel.kind==='invitation'?18:runSel.kind==='lab'?95:140;labTrapT=7;shake=0;runScore=0;runDepth=0;bossesKilled=0;scoreFrac=0;runCharXP=0;bossActive=false;bossAddT=0;
  ch.runs++;persist();
  if(runSel.kind==='delve')startMine(ch,runSel.depth);
  if(runSel.kind==='temple')startTempleRun(ch,runSel.plan);
  if(runSel.kind==='heistrun')startHeistRun(ch,runSel.contract,runSel.rogueId);
  if(runSel.kind==='sanctum')startSanctumRun(ch,runSel.monsterLevel);
  if(runSel.kind==='invitation')
    invitationRun={bosses:[...(runSel.bosses||[])],spawned:false,killed:0};
  if(runSel.kind==='pinnacle'){const def=PINNACLE_MAP[runSel.pinnacleId];
    pinnacleRun={id:def.id,def,spawned:false,killed:false,boss:null,phase:1};}
  mode='playing';
  if(sanctumRun&&sanctumRun.phase==='choice')mode='modechoice'; // 17A abre escolhendo o caminho
  updateBuild();
  toast(runSel.kind==='temple'
    ?'🌀 TEMPLO DE ATZOATL · monstros nível '+templeRun.plan.monsterLevel+' — '+templeRun.plan.rooms.length+' salas em sequência: mate a quota e o arquiteto de cada sala, cate o baú e avance. O Omnitector espera no fim.'
    :runSel.kind==='heistrun'
    ?'🔓 HEIST · '+heistRun.plan.contract.name+' com '+heistRun.plan.rogue.name+' ('+SPECIALTIES[heistRun.plan.specialty].label+') — atravesse as portas, pegue '+HEIST_TARGET_MAP[heistRun.plan.contract.target].name+' no fim e fuja pro portal. Kills e tempo sobem o alarme!'
    :runSel.kind==='sanctum'
    ?'🏛 FORBIDDEN SANCTUM · monstros nível '+sanctumRun.monsterLevel+' — '+SANCTUM_FLOORS+' andares × '+SANCTUM_ROOMS_PER_FLOOR+' salas + Lycia. Escolha o caminho, proteja o RESOLVE ('+sanctumRun.resolveMax+'): dano drena ele e ele não regenera. A recompensa acumula e só banca nos checkpoints — resolve zerado perde tudo.'
    :runSel.kind==='delve'
    ?'⛏ Mina de Azurita · profundidade '+mine.depth+' · '+mine.plan.node.name+' — siga o carrinho pelo trilho e fique na luz: a escuridão empilha dano (G = flare).'
    :runSel.kind==='pinnacle'
    ?pinnacleRun.def.icon+' '+pinnacleRun.def.name.toUpperCase()+' · '+pinnacleRun.def.arena+' · monstros nível '+pinnacleRun.def.monsterLevel+' — ele chega em ~10s. '+pinnacleRun.def.desc+' Fases em 66%/33%: leia os telegraphs e banque depois da kill.'
    :runSel.kind==='invitation'
    ?'☾ Convite da Maven: '+invitationRun.bosses.join(' · ')+' lutam JUNTOS em ~18s. Derrube todos e banque.'
    :runLabel(runSel)+(mapItem&&mapItem.mods.length?' · '+mapModLabels(mapItem).join(' · '):'')+' · monstros nível '+monsterLevelFor(runSel)+' — derrote '+(runSel.kind==='map'?'o chefe do mapa':runSel.kind==='lab'?'Izaro, o Imperador':actInfo(runSel.act).boss)+' e decida: parar ou arriscar.');
  if(mapItem&&mapItem.blighted){ // 3B: a run inteira é a defesa da bomba
    for(const k of EVENT_KINDS)evTimers[k]=Infinity; // sem outros eventos
    bossT=99999;eliteT=99999;
    startBlight({x:0,y:0},true);
  }else if(!['delve','invitation','temple','heistrun','sanctum','pinnacle'].includes(runSel.kind)){ // 28A Prophecy
    const prop=activeProphecy(ch);
    if(prop){prophecyRun=prop;ch.prophecy=null;persist();
      evTimers[prop.event]=18; // encontro prometido cedo, mesmo fora do ato
      setTimeout(()=>{if(mode==='playing')toast('🔮 Profecia cumprindo: '+prop.icon+' '
        +prop.name+' — '+prop.desc+'.');},600);}}
}
function toast(msg){cb.onToast&&cb.onToast(msg);}
/* RNG só visual (partículas/shake): contagem varia com dynScale/tempo real,
   então não pode consumir o Math.random do gameplay — senão simulação
   seedada e balanceamento mudam conforme o FPS. */
let _vSeed=(Date.now()%2147483646)+1;
const vrnd=(a,b)=>{_vSeed=(_vSeed*48271)%2147483647;return a+(_vSeed/2147483647)*(b-a);};
function burst(x,y,color,n,sp){n=Math.round(n*perf.particleDensity*dynScale);for(let i=0;i<n&&parts.length<PART_CAP;i++){const a=vrnd(0,6.28),v=vrnd(sp*0.3,sp);
  parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:vrnd(.25,.6),color,r:vrnd(1.5,3.5)});}}
function floater(x,y,text,color){
  if(!perf.damageNumbers&&/^-?[\d.,]+( ✦)?$/.test(String(text)))return; // números de dano desligados
  if(floaters.length<FLOATER_CAP*dynScale)floaters.push({x,y,text,color,life:.85});}
function nearest(x,y,maxD,exclude){let best=null,bd=maxD*maxD;
  grid.query(x,y,maxD,e=>{if(e.hp<=0||e.dead||e.converted>0||e.invuln||(exclude&&exclude.has(e)))return; // 13A: mira ignora invulnerável (packs primeiro)
    const d=(e.x-x)*(e.x-x)+(e.y-y)*(e.y-y);if(d<bd){bd=d;best=e;}});
  return best;}
function gainCharge(kind,n){if(!P)return;
  P.charges[kind]=Math.min(P.maxCharges[kind],P.charges[kind]+(n||1));P.chargeT[kind]=10;}
function shrineNow(){return P&&P.shrine&&P.shrine.t>0?shrineFx(P.shrine.id):shrineFx(null);}
function divineFloor(){if(P&&shrineNow().cannotDie&&P.hp<1)P.hp=1;
  if(P&&P.hp<1&&P.omen&&P.omen.fx.cheatDeath&&!P._omenSaved){P._omenSaved=true;P.hp=1;
    floater(P.x,P.y-52,"🔮 Omen of Death's Door!",'#c9a0ff');}} // S10
function refreshFlaskFx(){ // soma fx dos frascos ativos (cache; só muda ao usar/expirar)
  const fx={};for(const k in P.flaskBuffs){const b=P.flaskBuffs[k];if(b.t<=0)continue;
    for(const key in b.fx)fx[key]=(fx[key]||0)+b.fx[key];}
  P.flaskFx=fx;return fx;}
function critChanceNow(m){return clamp(P.crit*(1+((m?m.crit:0)+P.charges.power*40)/100)+shrineNow().critAdd+(P.flaskFx?.crit||0)+(P.mercCrit||0),0,100);} // 26A aura do mercenário
function groupDamage(g,base){
  const m=supportMods(g);
  return base*(1+(g.meta.req||1)*0.045)*gemDamageFactor((g.level||1)+(m.levelBonus||0))*(1+((g.quality||0)+(m.qualityBonus||0))*0.015)*(1+(g.supportQuality||0)*0.0075)*(time-(g._pulseT||-9)<0.3?(g._pulseMul||1):1)*P.dmgMul*m.dmg*(1+P.charges.frenzy*0.04)*(P.smiteT>0?1.15:1)*(P.bannerT>0?1.18:1)*(P.arcaneT>0?1.18:1)*(P.rfT>0?1.15:1)*(1+Math.min(30,P.rage||0)*0.01)
    *(P.energyBladeT>0?1.16:1)*(P.berserkT>0?1.25:1)*(P.rallyT>0?1+(P.rallyBonus||0):1)
    *(P.sigilT>0?1+(P.sigilStage||0)*0.09:1)*(P.petrifiedT>0&&P.hp<P.maxhp/2?1.18:1)
    *(P.golemBuffs&&P.golemBuffs.damage>0?1.14:1)*(1+(P.bloodCharges||0)*0.03)*shrineNow().dmgMul*(1+(P.flaskFx?.dmg||0)/100)*(P.onslaughtT>0?1.15:1)*ultFxCache.dmgMul*(P.blightEmpowerT>0?1.15:1)*(P.mercDmgMul||1); // S7 onslaught · 26A aura do mercenário · 16A dano amortecido · 3A aura de empoderamento // quality ativa +1,5%/pt, suporte +0,75%/pt — definitivo
}
function applyAilment(e,element,dmg,crit,chanceBonus){
  // PoE: crítico sempre aplica ignite/shock/freeze; senão rola a chance.
  e.ail=e.ail||{};const chance=20+(P.ailmentChance||0)+(chanceBonus||0);
  const roll=crit||Math.random()*100<chance;const bossMul=e.boss?0.35:e.elite?0.65:1;
  if(element==='fire'&&roll){const dps=dmg*0.45; // ignite: DoT de fogo 4s, fica o mais forte
    if(!e.ail.ignite||dps>e.ail.ignite.dps)e.ail.ignite={dps,t:4};}
  else if(element==='cold'&&roll){
    if(crit&&Math.random()<0.7*bossMul+0.3)e.ail.freeze=Math.max(e.ail.freeze||0,(e.boss?0.35:0.9));
    e.ail.chill=Math.max(e.ail.chill||0,2);} // chill: -20% velocidade
  else if(element==='lightning'&&roll)e.ail.shock={pct:15,t:4}; // shock: +15% dano recebido
  else if(element==='chaos'&&(crit||Math.random()*100<chance+10)){
    e.ail.poison=e.ail.poison||[];e.ail.poison.push({dps:dmg*0.30,t:2}); // poison empilha
    if(e.ail.poison.length>30)e.ail.poison.shift();}
  else if(element==='physical'&&Math.random()*100<chance){
    const dps=dmg*0.35;if(!e.ail.bleed||dps>e.ail.bleed.dps)e.ail.bleed={dps,t:5};} // bleed: pior andando
}
function hurtEnemy(e,dmg,crit,opts){
  opts=opts||{};
  if(e.converted>0&&!opts.allowConverted)return; // aliado temporário não apanha do jogador
  if(e.invuln){ // 13A: Harbinger invulnerável enquanto os packs vivem
    e.flash=0.08;
    if(time-(e._invulnFloater||-9)>1.2){e._invulnFloater=time;
      floater(e.x,e.y-e.r-36,'🛸 INVULNERÁVEL — mate os packs!','#7fd8ff');}
    return;}
  if(e.legionFrozen){ // 5A: dano quebra o gelo, não mata
    e.legionBreakDmg=(e.legionBreakDmg||0)+Math.max(0,dmg);e.flash=0.08;
    if(!e.legionBroken&&e.legionBreakDmg>=legionBreakThreshold(e.maxhp,e.legionGeneral)){
      e.legionBroken=true;if(legion)legion.broken++;
      burst(e.x,e.y,'#a8e6ff',26,220);
      floater(e.x,e.y-e.r-40,'🗿 QUEBRADO!','#a8e6ff');sfx('impact-shatter');
      if(legion&&legion.broken>=legion.total)wakeLegion();
    }else if(!e.legionBroken&&Math.random()<0.25)
      floater(e.x,e.y-e.r-24,'❄ rachando…','#a8d8ff');
    return;}
  if(e.ail&&e.ail.shock&&e.ail.shock.t>0)dmg*=1+e.ail.shock.pct/100;
  if(e.blightWeakenT>0)dmg*=1.20; // 3A: aura da Torre Enfraquecedora
  if(e.curse&&e.curse.t>0){const cn=e.curse.name;
    if(/Punishment/.test(cn))dmg*=e.hp<e.maxhp/2?1.55:1.06; // Punishment: low-life toma muito mais
    else if(/Vulnerability/.test(cn))dmg*=1.20;
    else if(/Elemental Weakness/.test(cn)&&opts.element&&opts.element!=='physical')dmg*=1.20;
    else if(/Flammability/.test(cn)&&opts.element==='fire')dmg*=1.25;
    else if(/Frostbite/.test(cn)&&opts.element==='cold')dmg*=1.25;
    else if(/Conductivity/.test(cn)&&opts.element==='lightning')dmg*=1.25;
    else if(/Despair/.test(cn)&&opts.element==='chaos')dmg*=1.25;
    else if(/Hextouch|Hex Bloom|Hexpass/.test(cn))dmg*=1.15;} // maldição via support
  if(P.pride&&opts.element==='physical')dmg*=1+P.pride/100;
  if(P.impaleT>0&&opts.element==='physical')dmg*=1.14; // Dread Banner plantado: impale
  if(e.impale&&e.impale.n>0&&opts.element==='physical'){dmg*=1+0.08*e.impale.n;} // Lancing Steel
  if(e.vuln&&e.vuln.t>0)dmg*=e.vuln.mul; // Bear Trap: dano recebido aumentado
  if(e.frostShred&&e.frostShred.t>0&&opts.element==='cold')dmg*=1.25; // Frost Bomb
  if(e.wither&&e.wither.t>0&&opts.element==='chaos')dmg*=1+0.06*e.wither.stacks; // Wither: +caos recebido
  if(e.exposure&&e.exposure.t>0&&opts.element===e.exposure.element)dmg*=1.18; // Wave of Conviction
  if(e.tether&&e.tether.t>0&&opts.proj)dmg*=1.25; // Ensnaring Arrow: +dano de projétil
  if(e.intimidated&&e.intimidated>0)dmg*=1.12; // Intimidating Cry
  if(e.mark&&e.mark.t>0&&Math.random()<0.3&&(e.mark.kind==='poacher'||!e.mark.kind)){const ch=cur(); // Poacher/Sniper: cargas de frasco
    if(ch)gainFlaskCharges(ch,1);}
  if(e.mark&&e.mark.kind==='warlord'&&e.mark.t>0)P.leechPool=Math.min(P.maxhp*0.35,P.leechPool+dmg*0.02); // Warlord: leech ao acertar
  if(!opts.noRelic&&P.relicCd<=0){const rel=minions.find(x=>x.kind==='relic'&&!x.dead);
    if(rel){P.relicCd=1.1;const R=150; // Summon Holy Relic: nova sagrada ao acertar
      lines.push({vfx:rel.group.vfx,nova:true,x:rel.x,y:rel.y,r:10,maxR:R,life:.3,color:'#ffd94d'});
      shapeLine(rel.group.vfx,rel.x,rel.y-14,1.3);
      grid.query(rel.x,rel.y,R+44,o=>{if(o!==e&&dist2(rel,o)<(R+o.r)*(R+o.r))
        hurtEnemy(o,groupDamage(rel.group,13),false,{element:'physical',noRelic:true});});}}
  if(crit&&opts.pcoc&&Math.random()*100<opts.pcoc)gainCharge('power');
  if(opts.enduranceStun&&Math.random()*100<opts.enduranceStun)gainCharge('endurance');
  if(opts.gem==='Frenzy'||opts.gem==='Frenzy of Onslaught')gainCharge('frenzy');
  if(e.somatic&&e.somatic.t>0&&dmg>0){const absorbed=Math.min(e.somatic.hp,dmg); // Somatic Shell
    e.somatic.hp-=absorbed;dmg-=absorbed;
    if(e.somatic.hp<=0){const sg=e.somatic.group;e.somatic=null;
      lines.push({vfx:sg.vfx,nova:true,x:e.x,y:e.y,r:10,maxR:120,life:.34,color:'#5a8aff'});
      shapeLine(sg.vfx,e.x,e.y-20,1.7);impactSfx({sound:'bell'},sg.vfx);
      grid.query(e.x,e.y,164,o=>{if(o!==e&&o.hp>0&&dist2(e,o)<(120+o.r)*(120+o.r))
        hurtEnemy(o,groupDamage(sg,22),false,{element:'physical',noChain:true});});
      const nx=nearest(e.x,e.y,340,new Set([e])); // encadeia outro projétil
      if(nx)projs.push({x:e.x,y:e.y-14,vx:(nx.x-e.x)*2.2,vy:(nx.y-e.y)*2.2,r:7,life:0.6,color:'#5a8aff',
        vfx:sg.vfx,born:time,dmg:groupDamage(sg,18),critC:P.crit,critMulti:P.critMulti,element:'physical',
        ailment:0,pierce:0,chain:0,fork:0,dot:0,knock:0,leech:0,spec:specOf('Somatic Shell'),group:sg,hit:new Set([e])});}}
  const _sm=opts.group?modsOf(opts.group):null; // ETAPA 4
  if(_sm&&_sm.vsBleed>1&&e.ail&&e.ail.bleed&&e.ail.bleed.t>0)dmg*=_sm.vsBleed; // Bloodlust
  const _exec=Math.max(_sm?_sm.execute:0,P.culling||0); // S7: unique executa
  if(_exec>0&&e.hp-dmg>0&&e.hp-dmg<=e.maxhp*_exec*(e.boss?0.5:1)){
    dmg=e.hp;floater(e.x,e.y-e.r-34,'⚔ EXECUÇÃO','#ffd94d');} // Culling/Behead/Cull the Weak
  if(e.shield>0){const ab=Math.min(e.shield,dmg);e.shield-=ab;dmg-=ab;
    if(ab>0)floater(e.x,e.y-e.r-30,'◆ escudo','#ffd94d');}
  if(e.bestiaryBeast&&bestiary&&bestiary.captureT<=0&&captureReady(e.hp-dmg,e.maxhp)){
    // 25B: enfraqueceu até o limiar — Einhar joga a rede, besta não morre
    e.hp=Math.max(1,Math.round(e.maxhp*BESTIARY_CAPTURE_PCT));e.flash=0.08;
    bestiary.captureT=BESTIARY_CAPTURE_TIME;e.invuln=true;
    burst(e.x,e.y,'#ff7a5c',44,300);
    lines.push({nova:true,x:e.x,y:e.y,r:12,maxR:170,life:.45,color:'#ff7a5c'});
    floater(e.x,e.y-e.r-48,'🕸 EINHAR JOGOU A REDE!','#ffb98a');
    toast('🕸 Einhar: “Segura ela aí… CAPTURANDO!” A besta está na rede — proteja a captura.');
    sfx('impact-warcry');updateBuild();return;}
  e.hp-=dmg;e.flash=0.08;
  if(crit&&dmg>0)resonanceGain(echoRes,'crit',time); // Eco: crit alimenta a ressonância (com teto/s)
  /* Alchemist's Mark: fogo/caos acumula no alvo único e explode no limiar */
  if(e.mark&&e.mark.kind==='alchemist'&&e.mark.t>0&&(opts.element==='fire'||opts.element==='chaos')&&!opts.alchExplode){
    e.alch=(e.alch||0)+dmg;const mg=e.mark.group;
    if(e.alch>Math.max(60,e.maxhp*0.18)){e.alch=0;const R=135;
      lines.push({vfx:mg.vfx,nova:true,x:e.x,y:e.y,r:10,maxR:R,life:.36,color:'#9fe870'});
      shapeLine(mg.vfx,e.x,e.y-24,1.9);impactSfx({sound:'splash'},mg.vfx);
      if(opts.element==='fire')addZone('burning',e.x,e.y,100,2.8,mg,mg.vfx); // ignite -> Burning Ground
      grid.query(e.x,e.y,R+48,o=>{if(o.hp>0&&dist2(e,o)<(R+o.r)*(R+o.r))
        hurtEnemy(o,groupDamage(mg,26),false,{element:'chaos',alchExplode:true,noChain:true});});}}
  floater(e.x+rnd(-8,8),e.y-e.r-4,Math.round(dmg)+(crit?' ✦':''),crit?'#ffd94d':'#fff');
  if(opts.element&&dmg>0)applyAilment(e,opts.element,dmg,crit,(opts.ailment||0)+
    (e.curse&&e.curse.t>0&&((/Flammability/.test(e.curse.name)&&opts.element==='fire')||
     (/Frostbite/.test(e.curse.name)&&opts.element==='cold')||
     (/Conductivity/.test(e.curse.name)&&opts.element==='lightning'))?35:0));
  if(opts.dot)e.dot=Math.max(e.dot||0,dmg*opts.dot);
  if(_sm&&e.hp>0)supportOnHit(e,opts.group,_sm,crit,opts); // ETAPA 4 on-hit/status/curse/mark
  if(opts.knock){const a=Math.atan2(e.y-P.y,e.x-P.x);e.x+=Math.cos(a)*14*opts.knock;e.y+=Math.sin(a)*14*opts.knock;}
  const leechPct=(opts.leech||0)+(P.leech||0); // % do dano vira pool, drena com teto/s
  if(leechPct>0)P.leechPool=Math.min(P.maxhp*0.35,P.leechPool+dmg*leechPct/100);
  const leechManaPct=(opts.leechMana||0)+(P.leechMana||0);
  if(leechManaPct>0)P.leechManaPool+=dmg*leechManaPct/100;
  if(e.hp<=0&&!e.dead){e.dead=true;kills++;cur().totalKills++;
    resonanceGain(echoRes,e.boss?'boss':e.elite?'elite':'kill',time); // Eco de Assinatura
    if(_sm)supportOnKill(e,opts.group,_sm,opts); // ETAPA 4 phantasm/on-kill/gatilho melee
    P.valor=Math.min(50,(P.valor||0)+1); // War Banner acumula Valor ao matar
    if(P.onslaughtCapable)P.onslaughtT=4; // S7: Onslaught ao matar
    if(corpses.length<40)corpses.push({x:e.x,y:e.y,maxhp:e.maxhp,r:e.r,life:14,seed:e.seed||0});
    if(e.contagion&&e.contagion.t>0){const cg=e.contagion;let spread=0; // Contagion pula do cadáver
      grid.query(e.x,e.y,230,o=>{if(o!==e&&o.hp>0&&!o.dead&&spread<3&&dist2(e,o)<230*230){
        o.contagion={dps:cg.dps,t:cg.tMax||5,tMax:cg.tMax||5,group:cg.group};spread++;
        lines.push({vfx:cg.group.vfx,seed:rnd(0,9),x1:e.x,y1:e.y-16,x2:o.x,y2:o.y-16,life:.25,color:'#b78bff'});}});}
    for(const k of['frenzy','power','endurance'])
      if(P.chargeOnKill[k]&&Math.random()*100<P.chargeOnKill[k])gainCharge(k);
    if(P.bloodRage>0&&Math.random()<0.25)gainCharge('frenzy');
    if(e.curse&&e.curse.t>0){if(/Poacher/.test(e.curse.name))gainCharge('frenzy');
      if(/Warlord/.test(e.curse.name))gainCharge('endurance');}
    if(!opts.heraldProc)for(const hd of(P.heralds||[])){const hg=hd.group;
      if(hd.kind==='ash'){const R=120; // overkill queima os vizinhos
        lines.push({vfx:hg.vfx,nova:true,x:e.x,y:e.y,r:8,maxR:R,life:.3,color:'#ff8a3c'});
        grid.query(e.x,e.y,R+44,o=>{if(o!==e&&o.hp>0&&dist2(e,o)<(R+o.r)*(R+o.r))
          hurtEnemy(o,groupDamage(hg,15),false,{element:'fire',heraldProc:true,ailment:60});});}
      else if(hd.kind==='ice'){const R=115; // estilhaça em gelo
        lines.push({vfx:hg.vfx,nova:true,x:e.x,y:e.y,r:8,maxR:R,life:.3,color:'#7fd8ff'});
        grid.query(e.x,e.y,R+44,o=>{if(o!==e&&o.hp>0&&dist2(e,o)<(R+o.r)*(R+o.r))
          hurtEnemy(o,groupDamage(hg,14),false,{element:'cold',heraldProc:true,ailment:55});});}
      else if(hd.kind==='thunder'){const hn=nearest(e.x,e.y,330,new Set([e])); // raio do céu
        if(hn){lines.push({vfx:hg.vfx,seed:rnd(0,9),x1:hn.x,y1:hn.y-210,x2:hn.x,y2:hn.y,life:.2,color:'#a8d8ff',width:5});
          hurtEnemy(hn,groupDamage(hg,17),false,{element:'lightning',heraldProc:true,ailment:50});}}
      else if(hd.kind==='purity'){ // Sentinel of Purity ao matar (raro garante)
        if(e.elite||e.boss||Math.random()<0.22)spawnSentinel(hg,e.x,e.y);}
      else if(hd.kind==='agony'){P.virulence=Math.min(40,(P.virulence||0)+4); // Virulence alimenta o Crawler
        ensureCrawler(hg);}}
    if(e.absolution&&e.absolution.t>0){const ag=e.absolution.group; // morte marcada vira Sentinel
      if(!e.elite&&!e.boss||Math.random()<0.6)spawnSentinel(ag,e.x,e.y);}
    if(e.mark&&e.mark.t>0){if(e.mark.kind==='poacher')gainCharge('frenzy');
      if(e.mark.kind==='warlord')gainCharge('endurance');
      if(e.mark.kind==='assassin'&&Math.random()<0.5)gainCharge('power');}
    if(e.siphonMark)gainCharge('power'); // Power Siphon
    if(e.brand&&e.brand.kind==='wintertide'){const bg=e.brand.group; // brand espalha ao matar
      const nx=nearest(e.x,e.y,300,new Set([e]));
      if(nx&&!nx.brand){nx.brand={kind:'wintertide',t:5,tick:0.2,stage:1,group:bg};
        lines.push({vfx:bg.vfx,seed:rnd(0,9),x1:e.x,y1:e.y-30,x2:nx.x,y2:nx.y-30,life:.25,color:'#7fd8ff'});}}
    if(e.essence&&e.essence.t>0&&e.contagion&&e.contagion.t>0){let n=0; // Essence Drain espalha via Contagion
      grid.query(e.x,e.y,240,o=>{if(o!==e&&o.hp>0&&n<2&&dist2(e,o)<240*240){n++;
        o.essence={dps:e.essence.dps,t:4,group:e.essence.group};}});}
    if(e.infernal&&e.infernal.n>0&&!opts.noChain)explodeInfernal(e); // Infernal Blow explode ao morrer
    if(e.combust&&e.combust.t>0&&!opts.noChain){const cg=e.combust.group,R=125; // Infernal Cry: Combust explode ao morrer
      lines.push({vfx:cg.vfx,nova:true,x:e.x,y:e.y,r:10,maxR:R,life:.34,color:'#ff7a2a'});
      shapeLine(cg.vfx,e.x,e.y-18,1.8);impactSfx({sound:'explosion'},cg.vfx);
      aoeHit(e.x,e.y,R,cg,22,{element:'fire',ailment:55,noChain:true});e.combust=null;}
    if(e.dominating&&e.dominating.t>0){const dg=e.dominating.group; // Dominating Blow: morte vira Sentinel
      if(minions.filter(x=>x.kind==='sentinel'&&x.group===dg&&!x.dead).length<5)spawnSentinel(dg,e.x,e.y);}
    if(e.bane&&e.bane.t>0){const bg=e.bane.group;let n=0; // Bane espalha ao matar amaldiçoado
      grid.query(e.x,e.y,260,o=>{if(o!==e&&o.hp>0&&n<3&&dist2(e,o)<260*260){n++;
        o.bane={dps:e.bane.dps,t:5,group:bg};
        if(e.curse)o.curse={name:e.curse.name,t:6,group:e.curse.group,icon:e.curse.icon,color:e.curse.color};
        lines.push({vfx:bg.vfx,seed:rnd(0,9),x1:e.x,y1:e.y-16,x2:o.x,y2:o.y-16,life:.25,color:'#b78bff'});}});}
    if(e.pestilent&&e.pestilent.t>0&&e.ail&&e.ail.poison&&e.ail.poison.length){const pg=e.pestilent.group; // Pestilent: veneno espalha
      lines.push({vfx:pg.vfx,nova:true,x:e.x,y:e.y,r:8,maxR:130,life:.32,color:'#9fe870'});
      grid.query(e.x,e.y,174,o=>{if(o!==e&&o.hp>0&&dist2(e,o)<(130+o.r)*(130+o.r)){
        o.ail=o.ail||{};o.ail.poison=o.ail.poison||[];
        o.ail.poison.push({dps:groupDamage(pg,10),t:4});}});}
    if(P.plague&&!P.plague.active&&e.ail&&e.ail.poison&&e.ail.poison.length) // Plague Bearer acumula envenenando
      P.plague.stacks=Math.min(20,P.plague.stacks+1);
    if(e.brand&&e.brand.kind==='penance'){const bg=e.brand.group,R=140; // Penance explode ao expirar/morrer
      lines.push({vfx:bg.vfx,nova:true,x:e.x,y:e.y,r:10,maxR:R,life:.36,color:'#ffd94d'});
      aoeHit(e.x,e.y,R,bg,20+(e.brand.stage||1)*6,{element:'lightning',ailment:40,noChain:true});}
    if(P.voltaxicT>0&&!opts.noChain){const R=105; // Voltaxic: mortos explodem
      lines.push({nova:true,x:e.x,y:e.y,r:8,maxR:R,life:.28,color:'#8a7aff'});
      grid.query(e.x,e.y,R+44,o=>{if(o!==e&&o.hp>0&&dist2(e,o)<(R+o.r)*(R+o.r))
        hurtEnemy(o,16,false,{element:'lightning',noChain:true,heraldProc:true});});}
    addScore((e.boss?320:e.elite?65:e.r>=24?5:2)*(e.boss&&runSel.kind==='map'?1+(atlasFx.bossScore||0)/100:1));
    // XP de personagem: fixa por monstro (base PoE/divisor de densidade), separada do score e do nível da run
    runCharXP+=charXpForKill(e.boss?'boss':e.elite?'elite':e.kind,monsterLevelFor(runSel),charLevelOf(cur()))*(1+runDepth*0.4)*(1+((P&&P.omen&&P.omen.fx.xp)||0)/100);
    if((e.spec&&e.spec.behavior==='exploder')||(e.affix&&e.affix.explode)){ // Retch/Magmático explode
      lines.push({nova:true,x:e.x,y:e.y,r:10,maxR:118,life:.34,color:'#ff7a2a'});
      if(dist2(e,P)<118*118)hurtPlayer(e.dmg*1.5,(e.affix&&e.affix.explode)||e.element,{type:'secondary'});}
    burst(e.x,e.y,e.color,e.elite||e.boss?44:12,e.boss?270:175);
    if(dissolves.length<40)dissolves.push({x:e.x,y:e.y,r:e.r,boss:e.boss,elite:e.elite,kind:e.kind,spec:e.spec,kit:e.kit,seed:e.seed||0,face:e.face||1,life:e.boss?0.9:0.45,lifeMax:e.boss?0.9:0.45,color:e.color});
    if(gems.length<GEM_CAP)gems.push({x:e.x+rnd(-14,14),y:e.y+rnd(-14,14),v:e.xp,r:5});else gems[0].v+=e.xp; // merge: sem teto de entidades
    const ch=cur();const fc=flaskChargesForKill(e)*(1+((P.pantheon&&P.pantheon.flaskGain)||0)/100);gainFlaskCharges(ch,fc); // F18
    dropRoll(e);eventOnKill(e); // Onda 1: tributo do ritual / essência / possuído
    if(e.boss){shake=8;bossesKilled++;spawnQueue=0;
      if(e.templeBoss){bossActive=false;completeTemple(e);updateBuild();return;} // 6A: sem bossChoice genérico
      if(e.sanctumBoss){bossActive=false;completeSanctum(e);updateBuild();return;} // 17A: Lycia banca tudo
      const remaining=invitationRun?enemies.filter(x=>x.invitationBoss&&x!==e&&!x.dead&&x.hp>0).length:0;
      if(invitationRun&&remaining>0){
        toast('☾ '+e.name+' caiu! Restam '+remaining+' testemunhado(s) da Maven.');
        updateBuild();
      }else{bossActive=false;
        /* timer de jogo (não setTimeout): se cair em level-up, espera
           voltar a jogar em vez de perder a escolha de bancar */
        const openChoice=()=>{if(runEnded)return;
          if(mode==='playing')bossChoice();else after(0.4,openChoice);};
        after(0.65,openChoice);}}
  }
}
const CURRENCY_DROPS=[['Scroll of Wisdom',16],['Portal Scroll',4],['Orb of Transmutation',10],['Orb of Augmentation',8],
  ['Orb of Alteration',8],['Orb of Alchemy',5],['Orb of Chance',4],['Chaos Orb',3],['Regal Orb',2],['Orb of Scouring',3],
  ["Jeweller's Orb",5],['Orb of Fusing',5],['Chromatic Orb',4],['Vaal Orb',2],['Orb of Regret',2],["Gemcutter's Prism",2],
  ["Blacksmith's Whetstone",4],["Armourer's Scrap",4],["Glassblower's Bauble",3],['Exalted Orb',0.5],['Divine Orb',0.35],
  ['Clear Oil',2.2],['Sepia Oil',1.8],['Amber Oil',1.4],['Verdant Oil',1.1],['Teal Oil',0.9],['Azure Oil',0.7],
  ['Indigo Oil',0.55],['Violet Oil',0.45],['Crimson Oil',0.35],['Black Oil',0.25],['Opalescent Oil',0.18],
  ['Silver Oil',0.12],['Golden Oil',0.07],
  ['Orb of Annulment',0.6],['Screaming Essence of Greed',1.2],['Screaming Essence of Wrath',1],['Stacked Deck',0.7]];
const CURRENCY_MIN_ACT={'Vaal Orb':2,"Gemcutter's Prism":2,'Regal Orb':3,'Chaos Orb':4,'Stacked Deck':5,'Clear Oil':3,'Sepia Oil':3,'Amber Oil':4,'Verdant Oil':5,'Teal Oil':6,'Azure Oil':7,'Indigo Oil':8,'Violet Oil':9,'Crimson Oil':10,'Black Oil':11,'Opalescent Oil':11,'Silver Oil':11,'Golden Oil':11,
  'Screaming Essence of Greed':4,'Screaming Essence of Wrath':4,'Exalted Orb':8,'Orb of Annulment':8,'Divine Orb':9};
function weightedDrop(){
  const act=runSel.kind==='act'?runSel.act:11; // mapa = depois da campanha: tudo liberado
  const pool=CURRENCY_DROPS.filter(d=>act>=(CURRENCY_MIN_ACT[d[0]]||1));
  if(runSel.kind==='map'&&runSel.tier>=11)pool.push(['Mirror of Kalandra',0.004]); // raríssimo, só mapa alto
  let total=0;for(const d of pool)total+=d[1];let r=Math.random()*total;
  for(const d of pool){r-=d[1];if(r<=0)return d[0];}return'Scroll of Wisdom';
}
const QUALITY_TIERS=[
  {id:'common',label:'Comum',icon:'⚪',min:1,max:3,w:62},
  {id:'magic',label:'Mágica',icon:'🔵',min:4,max:7,w:24},
  {id:'rare',label:'Rara',icon:'🟡',min:8,max:12,w:9},
  {id:'epic',label:'Épica',icon:'🟣',min:13,max:17,w:4},
  {id:'legendary',label:'Lendária',icon:'🟠',min:18,max:20,w:1}];
function rollQualityTier(minIdx){
  const pool=QUALITY_TIERS.slice(minIdx||0);
  let total=0;for(const t of pool)total+=t.w;let r=Math.random()*total;
  for(const t of pool){r-=t.w;if(r<=0)return t;}return pool[0];
}
function dropQuality(e,minIdx){
  const t=rollQualityTier(minIdx);
  loots.push({x:e.x+rnd(-26,26),y:e.y+rnd(-10,26),kind:'quality',tier:t,amount:irnd(t.min,t.max),bob:rnd(0,6)});
}
function mapDropTierNow(base){ /* S11: piso voidstone + favorito */
  const ch=cur();
  return mapDropTier({base,socketed:atlasFx.voidstones||0,
    favourites:ch&&ch.atlas?ch.atlas.favourites:[],
    favouriteChance:atlasFx.favouriteChance||0,
    unlocked:ch?ch.mapTierUnlocked||1:16});}
function sulphiteGain(base){
  const ch=cur();if(!ch)return 0;
  const gained=gainSulphite(ch,base*(1+(atlasFx.sulphite||0)/100));
  if(gained>0)floater(P.x,P.y-70,'⛽ +'+gained+' enxofre ('+(ch.delve.sulphite||0)+')','#e8c987');
  return gained;}
function dropRoll(e){
  const ilvl=Math.min(ilvlCapFor(runSel),(runSel.kind==='map'||runSel.kind==='invitation'||runSel.kind==='pinnacle'?44+(runSel.tier||14)*2:runSel.kind==='delve'?20+(runSel.depth||1)*0.7:runSel.kind==='temple'||runSel.kind==='heistrun'||runSel.kind==='sanctum'?14+(runSel.monsterLevel||45)*0.8:2+runSel.act*3)+Math.floor(time/60)+(e.boss?4:e.elite?2:0));
  if(e.elite||e.boss||Math.random()<0.005)
    loots.push({x:e.x,y:e.y,kind:'item',item:rollItem(ilvl,null,null,(mapFxNow.rarity||0)+(atlasFx.rarity||0)+groups.reduce((a,g)=>a+modsOf(g).rarity,0)),bob:rnd(0,6)}); // Item Rarity
  // S1/S4: joia e frasco dropam (elite/chefe garantem chance boa; normal, raro)
  if(e.boss||(e.elite&&Math.random()<0.35)||Math.random()<0.002)
    loots.push({x:e.x+rnd(-34,34),y:e.y+rnd(-18,18),kind:'jewel',jewel:rollJewel(ilvl,e.boss?'rare':null),bob:rnd(0,6)});
  if(e.boss||(e.elite&&Math.random()<0.45)||Math.random()<0.003)
    loots.push({x:e.x+rnd(-34,34),y:e.y+rnd(-18,18),kind:'flask',flask:rollFlask(ilvl),bob:rnd(0,6)});
  if(e.boss){if(runSel.kind==='map'){const up=Math.random()<0.35+(atlasFx.mapTierUp||0)/100;
      loots.push({x:e.x+52,y:e.y-30,kind:'map',map:rollMapItem(mapDropTierNow(Math.min(16,runSel.tier+(up?1:0)))),bob:0});
      if(Math.random()<0.08)loots.push({x:e.x-52,y:e.y-30,kind:'map',map:rollBlightedMap(runSel.tier),bob:0}); // 3B: chefe de mapa às vezes larga o Blighted
      if(atlasFx.bossCurrency)loots.push({x:e.x+52,y:e.y,kind:'currency',name:weightedDrop(),bob:0});}dropQuality(e,runSel.kind==='map'||runSel.kind==='invitation'||runSel.kind==='pinnacle'||runSel.kind==='delve'&&runSel.depth>=40||runSel.act>=8?2:1);
    loots.push({x:e.x+30,y:e.y,kind:'currency',name:weightedDrop(),bob:0});
    loots.push({x:e.x-30,y:e.y,kind:'currency',name:weightedDrop(),bob:0});} // gema NUNCA cai no chão: só escolha de level-up
  else if(e.elite){
    if(runSel.kind==='map'&&Math.random()<0.22*(1+(atlasFx.maps||0)/100))
      loots.push({x:e.x,y:e.y-34,kind:'map',map:rollMapItem(mapDropTierNow(clamp(runSel.tier+(Math.random()<0.3+(atlasFx.mapTierUp||0)/100?1:0),1,16))),bob:0});
    if(Math.random()<0.4)dropQuality(e,0);
    loots.push({x:e.x+24,y:e.y,kind:'currency',name:weightedDrop(),bob:0});
    if(Math.random()<0.65)loots.push({x:e.x-24,y:e.y,kind:'currency',name:weightedDrop(),bob:0});
  }
  else if(Math.random()<0.028*(1+((mapFxNow.quantity||0)+(atlasFx.quantity||0)+(mapFxNow.currency||0)+(atlasFx.currency||0)+((P&&P.omen&&P.omen.fx.quantity)||0)+groups.reduce((a,g)=>a+modsOf(g).quantity,0))/100))loots.push({x:e.x,y:e.y,kind:'currency',name:weightedDrop(),bob:rnd(0,6)});
  else if(Math.random()<0.006)dropQuality(e,0);
  else if(Math.random()<0.004*(1+((mapFxNow.gems||0)+(atlasFx.gems||0))/100))dropQuality(e,0); // bônus de gemas do Atlas/mapa vira quality no chão
}
function activePool(){
  const cap=gemCapFor(runSel); // teto do ato (mapa: sem teto)
  // Vaal só Ato 8+, transfigurada só Ato 9+ (mapa libera as duas)
  return ACTIVES.filter(a=>a[2]<=cap&&(runSel.kind!=='act'||runSel.act>=gemMinAct(a[0])));
}
function randomActiveName(){
  const pool=activePool().filter(a=>!groups.some(g=>g.active===a[0]));
  return pick(pool.length?pool:activePool())[0];
}
function supportPool(){
  const cap=gemCapFor(runSel);
  return SUPPORTS.filter(s=>{
    if(s[2]>cap)return false;
    if(/^Vaal /.test(s[0])&&runSel.kind==='act'&&runSel.act<8)return false;
    if(s[3]==='normal')return true;
    if(runSel.kind==='act'||runSel.kind==='delve'&&runSel.depth<25)return false; // awakened/exceptional só endgame
    const t=runSel.kind==='lab'?4+runSel.lab*4:runSel.kind==='delve'?Math.min(16,4+Math.floor(runSel.depth/6)):runSel.tier||14;
    return s[3]==='awakened'?t>=11:t>=6;});
}
function randomSupportName(){
  const all=supportPool();
  const ch=cur();
  const fits=s=>{ // soquete livre da cor num grupo ligado com ativa compatível
    for(const slot in ch.gear||{}){const it=ch.gear[slot];if(!it||!it.sockets)continue;
      for(const group of linkGroups(it)){
        const actives=group.filter(i=>it.gems&&it.gems[i]&&it.gems[i].gemKind==='active');
        if(!actives.length)continue;
        if(!actives.some(i=>supportCompatible(s[0],{active:it.gems[i].name,supports:[]})))continue;
        if(group.some(i=>!(it.gems&&it.gems[i])&&socketFits(it.sockets[i],s[0])))return true;}}
    return false;};
  const pool=all.filter(fits);
  return pick(pool.length?pool:all)[0];
}
/* Parcela elemental do dano dos monstros, por tema do ato — é o que faz
   resistência (e a maldição) importar. Elite +10pp, boss +15pp (teto 70%). */
const ACT_ELEMENT={1:['cold',0.25],2:['chaos',0.30],3:['fire',0.35],4:['fire',0.40],5:['fire',0.45],
  6:['cold',0.45],7:['chaos',0.45],8:['fire',0.50],9:['chaos',0.50],10:['fire',0.55]};
function enemyElement(kind){
  let el,share;
  if(runSel.kind==='delve'||runSel.kind==='temple'){el=Math.random()<0.6?'chaos':'physical';share=0.55;}
  else if(runSel.kind==='heistrun'){el=pick(['fire','cold','lightning','physical']);share=0.45;}
  else if(runSel.kind==='sanctum'){el=pick(['fire','cold']);share=0.55;} // Solaris/Lunaris
  else if(runSel.kind==='pinnacle'){const def=PINNACLE_MAP[runSel.pinnacleId];el=def?def.element:'chaos';share=0.60;}
  else if(runSel.kind==='map'||runSel.kind==='lab'||runSel.kind==='invitation'){el=pick(['fire','cold','lightning','chaos']);share=0.50;}
  else{[el,share]=ACT_ELEMENT[runSel.act]||['fire',0.3];
    if(runSel.act===8&&Math.random()<0.5)el='cold';} // Solaris (fogo) e Lunaris (gelo)
  if(kind==='elite')share+=0.10;if(kind==='boss')share+=0.15;
  return{element:el,elemShare:Math.min(0.70,share)};
}

/* Dano de projétil/telegraph inimigo: mesmas defesas do melee (evasão,
   bloqueio, armadura, resistência, ES, guard), sem duplicar o bloco inteiro. */
function hurtPlayer(raw,element,opts){
  if(!P||P.hp<=0||P.dashT>0||mode!=='playing')return;
  const type=(opts&&opts.type)||enemyDamageType({element,source:'projectile'}); // F16
  const acc=120+monsterLevelFor(runSel)*14;
  if(type==='attack'&&Math.random()<evadeChance(P.evasion*(1+(P.flaskFx?.evasionInc||0)/100),acc)){floater(P.x,P.y-26,'ESQUIVA','#a8e6ff');return;}
  const blockC=blockChanceFor(type,P.block+(P.tempestT>0?15:0),P.spellBlock); // F3: spell block vale
  if(Math.random()*100<blockC){floater(P.x,P.y-26,type==='spell'?'BLOQUEIO DE MAGIA':'BLOQUEIO','#ffe9a8');return;}
  const share=element==='physical'?0:0.65;
  const phys=raw*(1-share)*(1-armorReduction(P.armor+(P.flaskFx?.armorFlat||0),raw*(1-share)));
  const flaskRes=(P.flaskFx?.res||0)+({fire:P.flaskFx?.resFire,cold:P.flaskFx?.resCold,lightning:P.flaskFx?.resLightning,chaos:P.flaskFx?.resChaos}[element]||0);
  const elem=raw*share*(1-clamp((P.resist[element]||0)+flaskRes+P.charges.endurance*4+shrineNow().resAdd-ultFxCache.resMinus,-60,75)/100); // 16A resistências rachadas
  let dmg=Math.max(1,(phys+elem)*(1-P.charges.endurance*0.04)*(P.fortifyT>0?0.8:1)*(1-shrineNow().lessTaken/100)*(1-(P.flaskFx?.lessTaken||0)/100)*ultFxCache.takenMul); // 16A vidro quebrado
  if(ultFxCache.enemyCrit&&Math.random()*100<ultFxCache.enemyCrit){dmg*=1.6;floater(P.x,P.y-44,'🎯 CRÍTICO!','#ff5a3c');} // 16A monstros críticos
  P.lastHurt=time;
  if(P.es>0&&element!=='chaos'){const ab=Math.min(P.es,dmg);P.es-=ab;dmg-=ab;}
  if(P.guard&&dmg>0){const ab=Math.min(P.guard.amt,dmg);P.guard.amt-=ab;dmg-=ab;}
  P.hp-=dmg;divineFloor();shake=Math.max(shake,3.5);burst(P.x,P.y,ELEM_COLOR[element]||'#d63a3a',8,140);
  floater(P.x,P.y-26,'-'+Math.round(phys+elem),ELEM_COLOR[element]||'#ff7a7a');
  if(sanctumResolveHit(dmg))return; // 17A resolve zerado expulsa
  if(P.hp<=0)endRun(false);}
function enemyShoot(e,ang,spd,dmgMul=1,opts){
  if(eprojs.length>=140)return; // teto perf: bullet hell não explode entidades
  eprojs.push({x:e.x,y:e.y-18,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,
    r:(opts&&opts.r)||9,
    dmg:e.dmg*dmgMul,element:e.element,color:(opts&&opts.color)||ELEM_COLOR[e.element]||'#ff7a7a',life:(opts&&opts.life)||3.2,
    type:enemyDamageType({behavior:e.spec&&e.spec.behavior,element:e.element,boss:e.boss,source:'projectile'})});}
function telegraph(x,y,r,t,dmg,element,color,type){ // círculo no chão que enche e bate
  if(ezones.length>=40)return;
  ezones.push({x,y,r,t,tMax:t,dmg,element,color:color||ELEM_COLOR[element]||'#ff5a3c',
    type:type||enemyDamageType({element,source:'telegraph'})});}
/* Onda 12: mecânicas próprias de cada pinnacle, tudo telegrafado
   (círculo que enche / projétil visível / linha de telegraphs).
   Tetos perf reusados: ezones<=40, eprojs<=140; cada ataque usa
   <=12 telegraphs e <=28 projéteis. */
function pinnacleAttack(e){
  const def=PINNACLE_MAP[e.pinnacleId];if(!def)return null;
  const phase=bossPhase(e.hp,e.maxhp);
  const pool=pinnacleAttacksForPhase(def.id,phase);
  const atk=pool[Math.floor(Math.random()*pool.length)];
  const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1,ang=Math.atan2(dy,dx);
  const col=def.color,el=def.element;
  e.atkAnim=0.5;floater(e.x,e.y-e.r-40,'⚠ '+atk.name.toUpperCase(),col);
  const ring=(cx,cy,R,n,gapAng,t,r,dmg)=>{for(let i=0;i<n;i++){
    const a=i/n*6.283;let da=Math.abs(((a-gapAng)%6.283+9.42)%6.283-3.14);
    if(gapAng!=null&&da<0.55)continue; // abertura legível no anel
    telegraph(cx+Math.cos(a)*R,cy+Math.sin(a)*R,r,t,dmg,el,col);}};
  const line=(a,n,step,t0,dt,r,dmg)=>{for(let i=0;i<n;i++)
    telegraph(e.x+Math.cos(a)*(90+i*step),e.y+Math.sin(a)*(90+i*step),
      r,t0+i*dt,dmg,el,col);};
  switch(atk.id){
    case 'exarch-meteors':{const n=phase===3?10:7;
      for(let i=0;i<n;i++)telegraph(P.x+rnd(-260,260),P.y+rnd(-200,200),
        96,0.95,e.dmg*1.6,el,col);break;}
    case 'exarch-nova':{const n=phase===3?20:14;
      for(let i=0;i<n;i++)enemyShoot(e,i/n*6.283,275,1.1,{color:col});break;}
    case 'exarch-magma':
      enemyShoot(e,ang,150,2.3,{r:34,life:5.5,color:'#ff5a1a'});
      floater(e.x,e.y-e.r-62,'🌋 MAGMA ROLANTE — saia da linha!','#ffb03c');break;
    case 'exarch-purge':{
      for(let gx=-1;gx<=1;gx++)for(let gy=-1;gy<=1;gy++){
        if(gx===0&&gy===0)continue;
        telegraph(P.x+gx*230,P.y+gy*190,104,1.05,e.dmg*1.7,el,col);}
      for(let i=0;i<12;i++)enemyShoot(e,i/12*6.283,260,1.05,{color:col});break;}
    case 'eater-tentacles':{const n=phase===3?7:5;
      for(let i=0;i<n;i++)telegraph(P.x+rnd(-70,70),P.y+rnd(-55,55),
        88,0.65+i*0.22,e.dmg*1.55,el,col,'attack');break;}
    case 'eater-beam':case 'shaper-beam':
      line(ang,7,95,0.55,0.09,80,e.dmg*1.8);break;
    case 'eater-spawn':{const n=phase===3?5:3;
      for(let i=0;i<n&&enemies.length<ENEMY_CAP;i++){
        const a=i/n*6.283;const m=spawnEnemy('fast',
          {x:e.x+Math.cos(a)*190,y:e.y+Math.sin(a)*190});
        m.color=col;m.name='Filhote do Abismo';}
      toast('◉ O Devorador soltou filhotes famintos!');break;}
    case 'eater-maw':case 'elder-ring':
      ring(P.x,P.y,235,10,rnd(0,6.28),0.95,92,e.dmg*1.7);
      floater(P.x,P.y-70,'⚠ ANEL FECHANDO — saia pela abertura!',col);break;
    case 'elder-tentacle-line':
      line(ang,6,100,0.6,0.07,84,e.dmg*1.75);break;
    case 'elder-propagate':{const n=phase===3?6:4;
      for(let i=0;i<n;i++)telegraph(P.x+rnd(-200,200),P.y+rnd(-160,160),
        118,1.5,e.dmg*1.35,el,col);break;}
    case 'elder-siphon':
      telegraph(e.x,e.y,300,1.25,e.dmg*2.2,el,col);
      floater(e.x,e.y-e.r-62,'🦑 SIFÃO — AFASTE-SE DELE!',col);break;
    case 'shaper-spiral':case 'shaper-bullethell':{
      const arms=atk.id==='shaper-bullethell'?2:1;
      e._spiral=(e._spiral||0)+0.42;
      for(let k=0;k<arms;k++)for(let i=0;i<10;i++)
        enemyShoot(e,e._spiral+k*3.14+i/10*6.283,235,1.0,{color:col});
      break;}
    case 'shaper-vortex':{const n=phase===3?5:3;
      for(let i=0;i<n;i++)telegraph(P.x+rnd(-240,240),P.y+rnd(-185,185),
        135,1.7,e.dmg*1.5,el,col);break;}
    case 'maven-memory':case 'maven-memory-hard':{
      const hard=atk.id==='maven-memory-hard';
      const n=hard?6:phase===3?5:4;
      for(let i=0;i<n;i++){
        const a=i/n*6.283+rnd(-0.3,0.3),R=hard?210:185;
        const x=P.x+Math.cos(a)*R,y=P.y+Math.sin(a)*R*0.8;
        telegraph(x,y,104,(hard?0.95:1.15)+i*(hard?0.42:0.55),
          e.dmg*1.8,el,col);
        floater(x,y-16,String(i+1),col);}
      floater(P.x,P.y-76,'☾ MEMÓRIA: explodem na ordem 1→'+n+' — fique fora!',col);
      break;}
    case 'maven-nova':{const n=18,gap=rnd(0,6.28);
      for(let i=0;i<n;i++){const a=i/n*6.283;
        let da=Math.abs(((a-gap)%6.283+9.42)%6.283-3.14);
        if(da<0.5)continue;
        enemyShoot(e,a,285,1.1,{color:col});}break;}
    case 'maven-witness':{
      if(enemies.length<ENEMY_CAP){
        const m=spawnEnemy('elite',{x:e.x+260,y:e.y});
        m.hp=m.maxhp=Math.round(m.maxhp*2.6);m.dmg*=1.3;m.r+=8;
        m.color=col;m.name='Testemunhado da Maven';m.invitationBoss=false;}
      toast('☾ A Maven soltou um testemunhado pra lutar por ela!');break;}
    default:telegraph(P.x,P.y,140,0.9,e.dmg*1.8,el,col);}
  return atk.id;}
/* Ataques próprios do boss por kit (catálogo), telegrafados, fases 66/33%. */
function bossAttack(e){
  if(e.pinnacleId)return pinnacleAttack(e);
  const kit=e.kit||bossKitFor(runSel),phase=bossPhase(e.hp,e.maxhp);
  const pool=kit.attacks.slice(0,phase===1?Math.min(2,kit.attacks.length):kit.attacks.length);
  const atk=pool[Math.floor(Math.random()*pool.length)];
  const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1,ang=Math.atan2(dy,dx);
  e.atkAnim=0.45;floater(e.x,e.y-e.r-34,'⚠ '+atk.toUpperCase(),'#f3d27a');
  if(atk==='slam')telegraph(P.x,P.y,150,0.85,e.dmg*2.1,e.element,null,'attack');
  else if(atk==='mortar'||atk==='rain'){const n=atk==='rain'?7:4;
    for(let i=0;i<n;i++)telegraph(P.x+rnd(-230,230),P.y+rnd(-180,180),92,0.95,e.dmg*1.5,e.element);}
  else if(atk==='spikes')for(let i=0;i<5;i++)telegraph(e.x+dx/d*(90+i*95),e.y+dy/d*(90+i*95),74,0.7,e.dmg*1.6,e.element,null,'attack');
  else if(atk==='spread'){const n=phase===3?9:6;
    for(let i=0;i<n;i++)enemyShoot(e,ang+(i-(n-1)/2)*0.17,330,1.15);}
  else if(atk==='nova'){const n=phase===3?16:12;
    for(let i=0;i<n;i++)enemyShoot(e,i/n*6.283,265,1.05);}
  else if(atk==='laser'){lines.push({x1:e.x,y1:e.y-24,x2:e.x+Math.cos(ang)*620,y2:e.y-24+Math.sin(ang)*620,life:.4,color:ELEM_COLOR[e.element],width:7});
    const px=P.x-e.x,py=P.y-(e.y-24),proj=px*Math.cos(ang)+py*Math.sin(ang);
    if(proj>0&&proj<620&&Math.abs(-px*Math.sin(ang)+py*Math.cos(ang))<34)hurtPlayer(e.dmg*1.8,e.element,{type:'spell'});}
  else if(atk==='wave')for(let i=-2;i<=2;i++)enemyShoot(e,ang+i*0.13,300,1.25);
  else if(atk==='hooks'){enemyShoot(e,ang,430,0.8); // gancho puxa (Brutus)
    after(0.35,()=>{if(mode==='playing'&&dist2(e,P)<560*560){P.x+=(e.x-P.x)*0.38;P.y+=(e.y-P.y)*0.38;
      floater(P.x,P.y-40,'🪝 PUXADO!','#f3d27a');}});}
  else if(atk==='charge'){e.chargeT=0.62;e.chargeAng=ang;e.telegraphLine=0.5;}
  else if(atk==='summon'){for(let i=0;i<3;i++)spawnEnemy('chaser');toast('⚠ '+e.name+' invocou lacaios!');}
  return atk;}
function spawnEnemy(kind,at){ // at={x,y} opcional: pack do baú/ritual/essência nasce no lugar certo
  const a=rnd(0,6.28),d=Math.hypot(W,H)*0.52+rnd(0,120);
  const diff=runDiff();
  const hpScale=enemyHpMul(diff,runDepth,time)*(1+(mapFxNow.enemyLife||0)/100);
  const dmgMul=enemyDamageMul(diff,runDepth);
  const T=ENEMY_TUNING[kind]||ENEMY_TUNING.chaser;
  const base=Object.assign({x:at?at.x:P.x+Math.cos(a)*d,y:at?at.y:P.y+Math.sin(a)*d,flash:0,dead:false,boss:false,elite:false,dot:0,slow:0,
    kind,atkCd:rnd(0.1,0.5),atkInterval:T.atkCd,crit:T.crit||0,seed:rnd(0,6.28),face:1,walkPhase:rnd(0,6.28)},enemyElement(kind));
  const spd=Array.isArray(T.speed)?rnd(T.speed[0],T.speed[1]):T.speed;
  Object.assign(base,{r:kind==='boss'?44:kind==='elite'?27:kind==='tank'?24:kind==='fast'?12:15,
    hp:T.hp*hpScale,maxhp:T.hp*hpScale,speed:spd*enemySpeedMul(diff),dmg:T.dmg*dmgMul,
    xp:kind==='boss'?60:kind==='elite'?22:kind==='tank'?4:1,
    color:kind==='boss'?(runSel.kind==='map'||runSel.kind==='invitation'?'#ff5a3c':runSel.kind==='delve'?'#7fd8ff':runSel.kind==='temple'?'#ffb03c':runSel.kind==='lab'?'#c9a227':actInfo(runSel.act).color)
      :kind==='elite'?'#ffb03c':kind==='fast'?'#7fe0a8':kind==='tank'?'#8fb7ff':'#c65b7c',
    boss:kind==='boss',elite:kind==='elite',
    name:kind==='boss'?(runSel.kind==='map'?'Chefe do mapa':runSel.kind==='invitation'?'Testemunhado da Maven':runSel.kind==='delve'?'Guardião da Mina':runSel.kind==='lab'?'Izaro, o Imperador':actInfo(runSel.act).boss):undefined});
  {const pool=enemiesFor(runSel);
   const want={chaser:['melee','caster','exploder'],fast:['fast','charger'],tank:['tank','melee'],elite:null}[kind];
   const cand=want?pool.filter(x=>want.includes(x.behavior)):pool;
   base.spec=cand.length?cand[Math.floor(Math.random()*cand.length)]:pool[0];
   if(kind!=='boss'){base.name=base.spec.name;base.element=base.spec.element==='physical'?base.element:base.spec.element;
     base.hp*=base.spec.hp;base.maxhp=base.hp;base.speed*=base.spec.spd;base.dmg*=base.spec.dmg;
     base.r=base.spec.behavior==='tank'?Math.max(base.r,23):base.spec.behavior==='fast'?Math.min(base.r,14):base.r;}
   if(kind==='elite'){base.affix=ELITE_AFFIXES[Math.floor(Math.random()*ELITE_AFFIXES.length)];
     base.name=base.affix.name+' '+base.spec.name;base.color=base.affix.color;
     if(base.affix.hp){base.hp*=base.affix.hp;base.maxhp=base.hp;}
     if(base.affix.speed)base.speed*=base.affix.speed;
     if(base.affix.shield)base.shield=base.maxhp*base.affix.shield;
     base.affixT=rnd(2,4);}
   if(kind==='boss'){base.kit=bossKitFor(runSel);base.name=base.kit.name;base.bossAtkT=3.2;base.phase=1;
     if(runSel.kind==='pinnacle'){const def=PINNACLE_MAP[runSel.pinnacleId];
       base.kit={slug:def.slug,name:def.name,attacks:def.attacks.map(a=>a.id)};
       base.name=def.name;base.element=def.element;base.color=def.color;
       base.elemShare=0.65;base.r=54;base.pinnacleId=def.id;base.pinnacleBoss=true;
       base.hp*=def.hpMul;base.maxhp=base.hp;base.dmg*=def.dmgMul;
       base.speed*=0.92;base.bossAtkT=2.6;}
     if(runSel.kind==='map'||runSel.kind==='invitation'){ // 27B: boss nomeado, kit/elemento por faixa de tier
       const kit=mapBossKitRun||mapBossKitForTier(runSel.tier);mapBossKitRun=kit;
       base.kit=kit;base.name=kit.name;base.element=kit.element;
       base.elemShare=Math.max(base.elemShare||0.3,0.55);base.color=kit.color;
       base.hp*=kit.hpMul;base.maxhp=base.hp;base.dmg*=kit.dmgMul;}}}
  if(ultimatum){base.hp*=ultFxCache.enemyHpMul;base.maxhp=base.hp; // 16A mods nos spawns
    base.dmg*=ultFxCache.enemyDmgMul;base.speed*=ultFxCache.enemySpeedMul;}
  base.dmg*=1+((mapFxNow.enemyDmg||0)+(atlasFx.enemyDmg||0))/100;
  base.speed*=1+(mapFxNow.enemySpeed||0)/100;
  if(mapFxNow.extraElement&&Math.random()<0.5){base.element=mapFxNow.extraElement;base.elemShare=Math.min(0.75,(base.elemShare||0.3)+0.2);}
  enemies.push(base);grid.insert(base);return base;
}
/* ---------- Conjuração por comportamento ---------- */
function effectiveBehavior(g){ // ETAPA 4: support troca quem usa a skill
  const conv=modsOf(g).entityConvert;
  if(conv==='totem'||conv==='ballista')return'totem';
  if(conv==='trap')return'trap';
  return g.behavior;
}
function spawnEntity(list,g,kind,x,y,m){
  const st=entityStats(kind,g.level,P.maxhp,m);
  const e={x,y,cd:rnd(0,.3),group:g,color:g.element.color,kind,icon:st.icon,
    hp:st.maxhp,maxhp:st.maxhp,es:st.es||0,maxes:st.maxes||0,defense:st.defense,
    behavior:st.behavior,r:st.r,speed:st.speed,dmgMul:st.dmgMul,
    life:st.life,lifeMax:st.life,armT:kind==='trap'?0.45*(m.trapArmMul||1):0,flash:0,dead:false,seed:rnd(0,6.28),face:1,walkPhase:rnd(0,6.28),atkT:0,moving:0,
    supportFx:m.minionFx||[],entityFx:m.entityFx||[],mineMode:m.mineMode,trapMode:m.trapMode,bornAt:time}; // ETAPA 4
  list.push(e);if(g.vfx)burstFx(parts,PART_CAP,x,y,g.vfx,12,150);else burst(x,y,g.element.color,10,130);return e;
}
function modsOf(g){return g._mods||(g._mods=supportMods(g));} // suportes só mudam ao soquetar

/* ---------- ETAPA 4: efeitos visuais dos supports ---------- */
function triggerCast(g,label,color){ // gatilho dispara a própria ativa (survivors: sem 2ª gema)
  if(!g||g._triggering||mode!=='playing')return;
  if(time-(g._trigT||-9)<0.55)return;g._trigT=time;
  floater(P.x,P.y-58,'⚡ '+label,color||'#c9a0ff');
  ghosts.push({x:P.x,y:P.y,face:P.face,life:0.3,phase:P.movePhase});
  after(0.06,()=>{if(mode!=='playing')return;g._triggering=true;
    try{castGroup(g,null,{triggered:true});}finally{g._triggering=false;}});}
function applySupportBuffs(g,m){ // buff visível no jogador ao usar a skill
  for(const b of m.buffFx){P.supportBuffs[b]=4;
    if(b==='arcane')P.arcaneT=4;
    else if(b==='fortify')P.fortifyT=4;
    else if(b==='rage')P.rage=Math.min(30,(P.rage||0)+2);
    else if(b==='inspiration')P.inspiration=Math.min(5,(P.inspiration||0)+1);
    else if(b==='trinity'||b==='unholy')P.trinityT=4;
    else if(b==='lifetap')P.hp=Math.max(1,P.hp-P.maxhp*0.008); // custo em vida
    else if(b==='trauma'){P.trauma=Math.min(10,(P.trauma||0)+1);P.traumaT=4;}
    else if(b==='overexertion')P.exert={n:3,mul:1.45,t:8};
    else if(b==='momentum'&&P.moving>0.25)ghosts.push({x:P.x,y:P.y,face:P.face,life:0.28,phase:P.movePhase});}
  if(m.wisps){const mine=minions.filter(x=>x.kind==='wisp'&&x.group===g&&!x.dead);
    for(let i=mine.length;i<m.wisps;i++){const w=spawnEntity(minions,g,'wisp',P.x+rnd(-50,50),P.y-40,m);
      w.life=w.lifeMax=8;w.invuln=true;w.hp=w.maxhp=1e9;}}
  if(m.mirage&&!minions.some(x=>x.kind==='clone'&&x.group===g&&!x.dead)){
    const c=spawnEntity(minions,g,'clone',P.x+rnd(-60,60),P.y+rnd(-40,40),m);
    c.life=c.lifeMax=4.5;floater(c.x,c.y-48,'🏹 Mirage Archer','#a8e6ff');}
  if(m.entityFx.includes('hextoad')&&!minions.some(x=>x.kind==='hextoad'&&x.group===g&&!x.dead)){
    const t=spawnEntity(minions,g,'hextoad',P.x+rnd(-60,60),P.y+30,m);
    t.life=t.lifeMax=10;floater(t.x,t.y-40,'🐸 Hextoad','#9fe870');}}
function supportOnHit(e,g,m,crit,opts){ // on-hit/status/ailment/curse/mark do support
  if(!g||opts.supportProc)return;
  e.ail=e.ail||{};
  for(const k of m.ailmentKinds){if(Math.random()*100<45+m.ailment){
    if(k==='poison'){e.ail.poison=e.ail.poison||[];e.ail.poison.push({dps:groupDamage(g,9),t:2.5});}
    else if(k==='bleed')e.ail.bleed={dps:groupDamage(g,10),t:5};
    else if(k==='ignite')e.ail.ignite={dps:groupDamage(g,10),t:4};
    else if(k==='shock')e.ail.shock={pct:20,t:4};
    else if(k==='decay')e.decay={dps:groupDamage(g,11),t:4,group:g};}}
  for(const k of m.statusKinds){
    if(k==='blind')e.blindT=3;else if(k==='flee'){if(Math.random()<0.35)e.fleeT=1.6;}
    else if(k==='maim'){e.maimT=4;e.slow=Math.max(e.slow,1.2);}
    else if(k==='stun'){if(Math.random()<0.4)e.stunT=Math.max(e.stunT||0,e.boss?0.25:0.7);}
    else if(k==='chill')e.ail.chill=Math.max(e.ail.chill||0,2.2);
    else if(k==='impale'){e.impale=e.impale||{n:0,t:0};e.impale.n=Math.min(5,e.impale.n+1);e.impale.t=5;}
    else if(k==='wither')applyWither(e,2,g);
    else if(k==='grasp'){e.rootT=Math.max(e.rootT||0,e.boss?0.4:1.1);
      lines.push({vfx:g.vfx,seed:rnd(0,9),x1:e.x-26,y1:e.y+18,x2:e.x+20,y2:e.y-24,life:.3,color:'#9fe870',width:5});}
    else if(k==='corrupting')e.corrupting={stacks:Math.min(10,((e.corrupting&&e.corrupting.stacks)||0)+1),t:5,group:g};}
  if(m.curseOnHit&&!(e.curse&&e.curse.t>0)){ // Hextouch/Excommunicate: olho no alvo
    e.curse={name:'Maldição (Hextouch)',t:6,group:g,icon:'🔮',color:g.vfx.c1};
    shapeLine(g.vfx,e.x,e.y-e.r-34,1.05);}
  if(m.markOnHit){e.mark={t:5,group:g,kind:'predator'}; // Mark On Hit/Predator: 🎯 único
    shapeLine(g.vfx,e.x,e.y-e.r-38,1.1);}
  if(m.prolif&&(e.ail.ignite||e.ail.shock||e.ail.chill)){ // proliferação salta p/ vizinhos
    let n=0;grid.query(e.x,e.y,190,o=>{if(o!==e&&o.hp>0&&n<4&&dist2(e,o)<190*190){n++;
      o.ail=o.ail||{};
      if(m.prolif==='ignite'||e.ail.ignite)o.ail.ignite={dps:groupDamage(g,8),t:3.5};
      else if(e.ail.shock)o.ail.shock={pct:15,t:3};
      else o.ail.chill=Math.max(o.ail.chill||0,1.8);
      lines.push({vfx:g.vfx,seed:rnd(0,9),x1:e.x,y1:e.y-16,x2:o.x,y2:o.y-16,life:.2,color:g.vfx.c1});}});}
  if(crit&&m.buffFx.includes('elusive'))P.elusiveT=3; // Nightblade
  if(crit&&m.triggers.includes('coc'))triggerCast(g,'Cast on Crit','#ffe94d');
  if(!m.onHitFx.length)return;
  if(time-(g._onHitT||-9)<0.45)return; // on-hit visual com cadência, sem spam
  const fx=m.onHitFx.filter(f=>f!=='annihilate'||crit);
  if(!fx.length)return;g._onHitT=time;
  for(const f of fx){
    if(f==='annihilate'||f==='shockwave'||f==='void-shockwave'||f==='prismatic'||f==='overheat'||f==='windburst'){
      const el=f==='void-shockwave'?'chaos':f==='overheat'?'fire':f==='prismatic'?pick(['fire','cold','lightning']):g.element.name;
      const R=f==='annihilate'?130:105;
      lines.push({vfx:g.vfx,nova:true,x:e.x,y:e.y,r:10,maxR:R,life:.34,
        color:ELEM_COLOR[el]||g.vfx.c1});
      shapeLine(g.vfx,e.x,e.y-18,1.6);
      aoeHit(e.x,e.y,R,g,15,{element:el,ailment:45,supportProc:true,knock:f==='windburst'||f==='shockwave'?1.6:0});}
    else if(f==='bonespire'||f==='fissure'){
      for(let i=0;i<5;i++){const a=i/5*6.283;
        shapeLine(g.vfx,e.x+Math.cos(a)*44,e.y+Math.sin(a)*30-8,1.05,-Math.PI/2);}
      if(f==='fissure')addZone('fissure',e.x,e.y,95,2.6,g,g.vfx);
      aoeHit(e.x,e.y,95,g,14,{knock:0.8,supportProc:true});}
    else if(f==='hallow')addZone('consecrated',e.x,e.y,105,3,g,g.vfx);
    else if(f==='voidstorm')addZone('void',e.x,e.y,110,3.2,g,g.vfx,{tick:0.1});
    else if(f==='doom'){const ex=e.x,ey=e.y; // Doom explode com atraso
      floater(e.x,e.y-e.r-40,'☠ Doom','#c9a0ff');
      after(1.0,()=>{if(mode!=='playing')return;
        lines.push({vfx:g.vfx,nova:true,x:ex,y:ey,r:10,maxR:125,life:.36,color:'#b78bff'});
        aoeHit(ex,ey,125,g,22,{element:'chaos',ailment:40,supportProc:true});});}
    else if(f==='living-lightning')chainHitFrom(e,g,14,3,0.8,{element:'lightning',ailment:50});
    else if(f==='spellblade'){const t=nearest(e.x,e.y,420,new Set([e]));
      if(t&&projs.length<PROJ_CAP){const a=Math.atan2(t.y-e.y,t.x-e.x);
        projs.push({x:e.x,y:e.y-16,vx:Math.cos(a)*620,vy:Math.sin(a)*620,r:7,life:0.8,
          color:'#c9a0ff',vfx:g.vfx,born:time,dmg:groupDamage(g,15),critC:P.crit,
          critMulti:P.critMulti,element:'lightning',ailment:35,pierce:1,chain:0,fork:0,
          dot:0,knock:0,leech:0,spec:null,group:g,hit:new Set([e])});}}
    else if(f==='transfusion'){ // feixe do alvo para você: vida/mana de volta
      lines.push({vfx:g.vfx,seed:rnd(0,9),x1:e.x,y1:e.y-16,x2:P.x,y2:P.y-28,life:.3,color:'#ff8a7a',width:4});
      P.hp=Math.min(P.maxhp,P.hp+P.maxhp*0.01);
      P.mana=Math.min(P.maxmana*(1-P.reserve),P.mana+4);}}}
function supportOnKill(e,g,m,opts){
  if(!g)return;
  if(m.chargeOnKill)gainCharge(m.chargeOnKill); // Ice Bite: Frenzy
  if(m.buffFx.includes('onslaught')&&e.ail&&e.ail.shock)P.supportBuffs.onslaught=4; // Innervate
  if(m.phantasm){const mine=minions.filter(x=>x.kind==='phantasm'&&x.group===g&&!x.dead);
    if(mine.length<5){const ph=spawnEntity(minions,g,'phantasm',e.x,e.y-20,m);
      ph.life=ph.lifeMax=6;floater(ph.x,ph.y-42,'👻 Phantasm','#a8e6ff');}}
  if(opts.melee&&m.triggers.includes('melee-kill'))triggerCast(g,'Cast on Melee Kill','#ffb03c');
  for(const f of m.onKillFx){
    if(f==='sentinel')spawnSentinel(g,e.x,e.y);
    else if(f==='pyre')addZone('burning',e.x,e.y,105,3.4,g,g.vfx);
    else if(f==='hexbloom'||f==='scorn-herald'){
      lines.push({vfx:g.vfx,nova:true,x:e.x,y:e.y,r:10,maxR:125,life:.36,color:'#b78bff'});
      aoeHit(e.x,e.y,125,g,18,{element:'chaos',ailment:40,supportProc:true});
      if(f==='hexbloom')grid.query(e.x,e.y,190,o=>{if(o.hp>0&&dist2(e,o)<190*190)
        o.curse={name:'Maldição (Hex Bloom)',t:6,group:g,icon:'🌸',color:'#b78bff'};});}
    else if(f==='hexpass'){const nx=nearest(e.x,e.y,280,new Set([e]));
      if(nx){nx.curse={name:'Maldição (Hexpass)',t:6,group:g,icon:'🔮',color:'#b78bff'};
        lines.push({vfx:g.vfx,seed:rnd(0,9),x1:e.x,y1:e.y-16,x2:nx.x,y2:nx.y-16,life:.25,color:'#b78bff'});}}
    else if(f==='gluttony'||f==='vaal-sacrifice'){
      lines.push({vfx:g.vfx,seed:rnd(0,9),x1:e.x,y1:e.y-14,x2:P.x,y2:P.y-28,life:.32,
        color:f==='gluttony'?'#9fe870':'#ff5a3c',width:4});
      P.hp=Math.min(P.maxhp,P.hp+P.maxhp*0.012);P.supportBuffs[f]=4;}}}
/* Som de impacto por família + forma da skill fora do projétil */
const IMPACT_BY_VFX={burst:'explosion',shards:'shatter',zap:'thunder',splash:'splash',cracks:'slam',ring:'bell'};
function impactSfx(spec,vfx){const fam=(spec&&spec.sound)||(vfx&&IMPACT_BY_VFX[vfx.impact]);
  if(fam)sfx('impact-'+fam);}
function shapeLine(vfx,x,y,scale,ang){if(!vfx)return;
  lines.push({shapeFx:true,vfx,x,y,scale:scale||1.6,ang:ang||0,life:.3,born:time,glow:glowSprite,color:vfx.c1});}
function addZone(kind,x,y,r,life,g,vfx,extra){const z=Object.assign(
  {kind,x,y,r,life,lifeMax:life,tick:0,group:g,color:vfx?vfx.c1:'#fff',vfx},extra||{});
  zones.push(z);return z;}
function coneHit(O,ang,range,arcHalf,cb){grid.query(O.x,O.y,range+48,e=>{
  const d=Math.sqrt(dist2(O,e));if(d>range+e.r)return;
  let da=Math.abs(Math.atan2(e.y-O.y,e.x-O.x)-ang);if(da>Math.PI)da=2*Math.PI-da;
  if(da<arcHalf||d<54)cb(e,d);});}
function segDist(x,y,w){const dx=w.x2-w.x1,dy=w.y2-w.y1,L2=dx*dx+dy*dy||1;
  let t=((x-w.x1)*dx+(y-w.y1)*dy)/L2;t=clamp(t,0,1);
  return Math.hypot(x-(w.x1+dx*t),y-(w.y1+dy*t));}
function nearestCorpse(x,y,maxD){let best=null,bd=maxD*maxD;
  for(const c of corpses){const d=(c.x-x)*(c.x-x)+(c.y-y)*(c.y-y);if(d<bd){bd=d;best=c;}}return best;}
function blinkPlayer(dx,dy,dist,g,spec){ // movimento MOVE o jogador, com afterimage
  ghosts.push({x:P.x,y:P.y,face:P.face,life:0.34,phase:P.movePhase});
  P.x+=dx*dist;P.y+=dy*dist;P.face=dx<0?-1:dx>0?1:P.face;
  ghosts.push({x:P.x,y:P.y,face:P.face,life:0.3,phase:P.movePhase});
  if(g)burstFx(parts,PART_CAP,P.x,P.y-20,g.vfx,10,150);
  impactSfx(spec||{sound:'blink'},g&&g.vfx);}
function behavior0(g){return effectiveBehavior(g);}
/* ---------- helpers da faixa média ---------- */
function aoeHit(x,y,R,g,base,opts){opts=opts||{};let n=0;
  grid.query(x,y,R+48,e=>{if(e.hp>0&&dist2({x,y},e)<(R+e.r)*(R+e.r)){n++;
    const crit=Math.random()*100<P.crit;
    hurtEnemy(e,groupDamage(g,base)*(crit?P.critMulti/100:1)*(opts.mul||1),crit,
      {element:opts.element||elemOf(g,modsOf(g)).name,ailment:opts.ailment||0,knock:opts.knock||0,
       gem:g.active,group:g,supportProc:opts.supportProc,melee:opts.melee,
       noChain:opts.noChain,heraldProc:opts.heraldProc});}});
  return n;}
function chainHitFrom(start,g,base,n,frac,opts){ // Arc/Exsanguinate/brand: instantâneo, alvo a alvo
  opts=opts||{};const seen=new Set();let cur=start,dmg=base;
  for(let i=0;i<n&&cur;i++){seen.add(cur);
    hurtEnemy(cur,groupDamage(g,dmg),Math.random()*100<P.crit,
      {element:opts.element||elemOf(g,modsOf(g)).name,ailment:opts.ailment||35,gem:g.active,group:g});
    if(opts.dot){cur.ail=cur.ail||{};cur.ail.bleed={dps:groupDamage(g,8),t:4};}
    const nx=nearest(cur.x,cur.y,270,seen);
    if(nx)lines.push({vfx:g.vfx,seed:rnd(0,9),x1:cur.x,y1:cur.y-14,x2:nx.x,y2:nx.y-14,life:.18,color:g.vfx.c1,width:4});
    cur=nx;dmg*=frac;}}
function spawnSentinel(g,x,y){const cap=3;
  if(minions.filter(mn=>mn.kind==='sentinel'&&mn.group===g&&!mn.dead).length>=cap)return null;
  const m=spawnEntity(minions,g,'sentinel',x+rnd(-30,30),y+rnd(-30,30),modsOf(g));
  shapeLine(g.vfx,m.x,m.y-34,1.4);burstFx(parts,PART_CAP,m.x,m.y,g.vfx,14,170);
  floater(m.x,m.y-52,'🛡 Sentinel','#ffd94d');return m;}
function ensureCrawler(g){let c=minions.find(mn=>mn.kind==='crawler'&&mn.group===g&&!mn.dead);
  if(!c){c=spawnEntity(minions,g,'crawler',P.x+50,P.y+30,modsOf(g));
    floater(c.x,c.y-46,'🦂 Agony Crawler','#9fe870');}
  c.life=Math.max(c.life,6);return c;}
function explodeInfernal(e){const g=e.infernal.group,R=125;
  lines.push({vfx:g.vfx,nova:true,x:e.x,y:e.y,r:10,maxR:R,life:.34,color:'#ff7a2a'});
  shapeLine(g.vfx,e.x,e.y-18,1.9);impactSfx({sound:'explosion'},g.vfx);shake=Math.max(shake,2.5);
  aoeHit(e.x,e.y,R,g,24,{element:'fire',ailment:55,noChain:true});e.infernal=null;}
function detonateSpikes(g){let n=0; // Earthshatter: grito/slam detona os espinhos
  for(const z of zones)if(z.kind==='spikes'&&z.life>0){z.life=0;n++;
    lines.push({vfx:z.vfx,nova:true,x:z.x,y:z.y,r:8,maxR:z.r,life:.3,color:'#d8a05a'});
    aoeHit(z.x,z.y,z.r,z.group,20,{element:'physical',knock:1});}
  if(n)impactSfx({sound:'slam'},g&&g.vfx);return n;}
function applyWither(e,n,g){const w=e.wither=e.wither||{stacks:0,t:0,group:g};
  w.stacks=Math.min(15,w.stacks+n);w.t=3;w.group=g;}
/* grupos ligados ao grupo g: mesmo item (peça) — aproximação do link PoE
   p/ gatilhos (Automation/Spellslinger/Autoexertion), Bane e brands */
function linkedGroupsOf(g,filter){
  return groups.filter(x=>x!==g&&x.piece&&x.piece===g.piece&&(!filter||filter(x)));}
function castGroup(g,origin,opts){opts=opts||{};
  const O=origin||P;const fromEntity=!!origin;
  const spec=specOf(g.active);
  if(O&&g.behavior!=='aura'){O.atkT=0.18;O.atkColor=elemOf(g,modsOf(g)).color;}
  const m=Object.assign({},modsOf(g)); // cópia: intensify/pulse não sujam o cache
  const elem=elemOf(g,m); // Added/conversão/Brutality: cor e elemento da ativa mudam
  const vfxBase=g.vfx||vfxFor(g.active,g.meta);
  const vfx=m.tint?Object.assign({},vfxBase,{c1:m.tint}):vfxBase;const col=vfx.c1;
  if(!fromEntity){g._castN=(g._castN||0)+1;
    if(m.intensify){g._intensify=Math.min(4,(g._intensify||0)+1); // Intensify/Pinpoint: estágios
      m.aoe*=1+0.13*g._intensify*m.intensify;
      if(g._intensify>1)floater(P.x,P.y-62,'◉ Intensify ×'+g._intensify,col);}
    if(m.ruthless&&g._castN%3===0){g._pulseMul=1.85;g._pulseT=time; // Ruthless: 3º golpe
      floater(P.x,P.y-62,'⚔ RUTHLESS','#ffd94d');shake=Math.max(shake,3);}
    if(m.fistOfWar&&g._castN%4===0){g._pulseMul=1.9;g._pulseT=time; // Fist of War: slam gigante
      const t0=nearest(P.x,P.y,520);
      if(t0){shapeLine(vfx,t0.x,t0.y-34,3.2,-Math.PI/2);
        lines.push({vfx,nova:true,x:t0.x,y:t0.y,r:14,maxR:165*m.aoe,life:.4,color:col});
        aoeHit(t0.x,t0.y,165*m.aoe,g,24,{knock:2,supportProc:true,melee:true});}
      floater(P.x,P.y-62,'👊 Fist of War','#ffd94d');shake=Math.max(shake,4);}
    if(m.volatility)g._volSize=rnd(0.75,1.5); // Volatility: tamanho varia
    applySupportBuffs(g,m);}
  const behavior=fromEntity?g.behavior:effectiveBehavior(g);
  if(!fromEntity&&behavior!=='aura'&&time-(g._sfxT||0)>0.22){g._sfxT=time;sfx('cast-'+g.element.name);}
  if(!fromEntity&&behavior!=='aura')burstFx(parts,PART_CAP,O.x,O.y-24,vfx,5,90);
  // conjurar raio dentro do Orb of Storms dispara raio extra do orbe
  if(!fromEntity&&g.element.name==='lightning'&&behavior!=='orb')
    for(const z of zones)if(z.kind==='orb'&&dist2(z,P)<z.r*z.r)z.zapNow=true;
  const critC=critChanceNow(m)+((spec&&spec.critBonus&&!spec.secondFormPierce)||0); // Ice Spear: crit só na 2ª forma
  const hit=(e,base,opts)=>{opts=opts||{};
    const crit=P.ambushCritT>0||Math.random()*100<(critC+(e.mark&&e.mark.kind==='assassin'&&e.mark.t>0?45:0)
      +(P.golemBuffs&&P.golemBuffs.crit>0?25:0)+(P.pyroCritT>0?30:0)); // Assassin's Mark / Ambush / Ice Golem / Pyroclast
    if(P.ambushCritT>0)P.ambushCritT=0;
    if(P.corruptingT>0&&!fromEntity){e.corrupting={stacks:Math.min(10,((e.corrupting&&e.corrupting.stacks)||0)+1),t:5,group:g};
      P.hp=Math.max(1,P.hp-P.maxhp*0.004);} // Corrupting Fever: DoT físico ao custo de vida
    hurtEnemy(e,groupDamage(g,base)*(fromEntity?m.entityDmg*(O.dmgMul||1):1)*(crit?(P.critMulti+m.critMulti)/100:1)*(opts.mul||1),crit,
      Object.assign({dot:m.dot,knock:m.knock,leech:fromEntity?0:m.leech,leechMana:fromEntity?0:m.leechMana,
        ailment:m.noAilment?0:m.ailment+(spec&&spec.ailment||0),pcoc:m.pcoc,enduranceStun:m.enduranceStun,
        gem:g.active,group:g,element:opts.element||elem.name},opts));};
  const cdOf=base=>base/(P.castMul*m.speed);
  const fireProj=(x,y,ang,sp,extra)=>{if(projs.length>=PROJ_CAP)return;
    const psp=sp*m.projSpeed; // Faster/Slower/Vicious: velocidade visível
    projs.push(Object.assign({x,y,vx:Math.cos(ang)*psp,vy:Math.sin(ang)*psp,
      r:6*m.projSize*(g._volSize||1),life:1.15,color:col,vfx,born:time,
      dmg:groupDamage(g,17)*(fromEntity?m.entityDmg*(O.dmgMul||1):1),critC,critMulti:P.critMulti+m.critMulti,
      element:elem.name,ailment:m.noAilment?0:m.ailment+(spec&&spec.ailment||0),leechMana:fromEntity?0:m.leechMana,
      pierce:m.pierce,chain:m.chain,fork:m.fork,dot:m.dot,knock:m.knock,leech:fromEntity?0:m.leech,
      returning:m.returning,arrowNova:m.arrowNova,pcoc:m.pcoc,enduranceStun:m.enduranceStun,
      spec,group:g,hit:new Set(),
      homing:extra&&extra.homing||null,gyreLeft:(spec&&spec.ricochetEnemy)||0,
      bleedGuaranteed:!!(extra&&extra.bleedGuaranteed)},extra||{}));};
  switch(behavior){
    case 'bloodrage': P.bloodRage=10;return 9;
    case 'aura': {
      if(spec&&spec.vaal){ // Vaal aura: buff temporário (souls), sem reserva
        P.vaalBuffT=6;P.vaalBuffKind=g.baseName||g.active;
        if(/Discipline/.test(g.active))P.es=P.maxes;
        shapeLine(vfx,P.x,P.y-40,2.0);impactSfx({sound:'bell'},vfx);
        lines.push({vfx,nova:true,x:P.x,y:P.y,r:12,maxR:110,life:.4,color:'#ff5a3c'});
        floater(P.x,P.y-56,'🔴 '+g.active+' (buff Vaal)','#ff7a7a');
        return cdOf(9);}
      return 6;} // reserva/buff já aplicados; sem cast periódico nem som
    case 'stance': { // Blood and Sand: alterna postura (reserva em AURAS)
      P.stance=P.stance==='blood'?'sand':'blood';
      floater(P.x,P.y-44,P.stance==='blood'?'🩸 Blood: +área melee':'🏜 Sand: +velocidade',
        P.stance==='blood'?'#ff7a7a':'#e8d8a8');
      lines.push({vfx,nova:true,x:P.x,y:P.y,r:10,maxR:74,life:.35,color:P.stance==='blood'?'#ff5a3c':'#e8d8a8'});
      shapeLine(vfx,P.x,P.y-30,1.2);impactSfx(spec,vfx);
      return spec.cd;}
    case 'banner': { // War Banner (Valor, ofensiva) / Defiance Banner (defensiva)
      const valor=spec.defensive?0:(P.valor||0);if(!spec.defensive)P.valor=0;
      let b=totems.find(t=>t.kind==='banner'&&t.group===g&&!t.dead);
      if(!b)b=spawnEntity(totems,g,'banner',P.x,P.y,m);
      b.x=P.x;b.y=P.y;b.life=b.lifeMax=spec.life+Math.min(5,valor*0.12);
      b.auraR=spec.r*(1+Math.min(0.5,valor*0.012));b.hp=b.maxhp;b.defensive=!!spec.defensive;b.dread=!!spec.dread;
      lines.push({vfx,nova:true,x:P.x,y:P.y,r:12,maxR:b.auraR,life:.4,color:spec.defensive?'#ffb03c':'#ff5a3c'});
      shapeLine(vfx,P.x,P.y-46,1.5);impactSfx(spec,vfx);
      floater(P.x,P.y-52,(spec.dread?'🏴 Dread Banner (impale)':spec.defensive?'🛡 Defiance Banner':'🚩 War Banner'+(valor?' · Valor '+valor:'')),spec.dread?'#ff7a7a':spec.defensive?'#ffb03c':'#ffd94d');
      return cdOf(spec.cd);}
    case 'guard': { // Steelskin/Arcane Cloak/Molten Shell absorvem; Arctic/Tempest são buff — nenhum atira
      const kind=spec.guard||'steelskin';
      if(spec.absorbFrac)P.guard={amt:P.maxhp*spec.absorbFrac,t:spec.life,kind,group:g};
      if(kind==='immortal'){const n=P.charges.endurance; // consome Endurance Charges
        if(!spec.vaal)P.charges.endurance=0; // Vaal: sem consumir
        P.immortalT=spec.life+n*0.7;P.immortalLess=0.35+n*0.13;}
      if(kind==='frostshield'){P.frostShieldT=spec.life;P.frostShieldGroup=g;}
      if(kind==='arcane')P.arcaneT=spec.life;
      if(kind==='arctic')P.arcticT=spec.life;
      if(kind==='tempest')P.tempestT=spec.life;
      shapeLine(vfx,P.x,P.y-26,1.7);impactSfx(spec,vfx);
      floater(P.x,P.y-46,'🛡 '+g.active,col);
      lines.push({vfx,nova:true,x:P.x,y:P.y,r:10,maxR:78,life:.35,color:col});
      return cdOf(spec.cd);}
    case 'wall': { // Flame Wall (linha que queima) / Frost Wall (bloqueia)
      const t=nearest(P.x,P.y,560);
      const ang=t?Math.atan2(t.y-P.y,t.x-P.x):(P.face<0?Math.PI:0);
      const cx=P.x+Math.cos(ang)*135,cy=P.y+Math.sin(ang)*135;
      const px=Math.cos(ang+Math.PI/2)*spec.length/2,py=Math.sin(ang+Math.PI/2)*spec.length/2;
      walls.push({kind:spec.wallKind,x1:cx-px,y1:cy-py,x2:cx+px,y2:cy+py,cx,cy,ang, // force: translúcida, projétil encadeia dela
        life:spec.life*m.duration,lifeMax:spec.life*m.duration,group:g,vfx,tick:0,seed:rnd(0,9)});
      shapeLine(vfx,cx,cy-18,1.8,ang);impactSfx(spec,vfx);
      return cdOf(spec.cd);}
    case 'orb': { // Orb of Storms: orbe estacionário soltando raios
      const t=nearest(P.x,P.y,620);const x=t?t.x:P.x,y=t?t.y:P.y;
      addZone('orb',x,y,spec.r*m.aoe,spec.life*m.duration,g,vfx,{tick:0.1});
      shapeLine(vfx,x,y-20,1.9);impactSfx(spec,vfx);
      return cdOf(spec.cd);}
    case 'mark': { // mark é alvo ÚNICO (o mais forte), símbolo próprio na cabeça
      let t=null;grid.query(P.x,P.y,640,e=>{if(e.hp>0&&(!t||e.maxhp>t.maxhp))t=e;});
      if(!t)return 0.5;
      t.mark={t:spec.duration,group:g,kind:spec.markKind||null};
      shapeLine(vfx,t.x,t.y-t.r-34,1.3);impactSfx(spec,vfx);
      floater(t.x,t.y-t.r-52,'🎯 '+g.active,col);
      return cdOf(spec.cd);}
    case 'detonate-mines': { // só detona o que já está em campo, em sequência
      const armed=traps.filter(tr=>!tr.dead&&tr.armT<=0);
      if(!armed.length)return 0.5; // sem minas = sem efeito (e sem dano próprio)
      armed.forEach((tr,i)=>{tr.detonateAt=time+i*0.12;});
      impactSfx(spec,vfx);
      return cdOf(spec.cd);}
    case 'detonate-dead': { // cadáver é a munição
      const c=nearestCorpse(P.x,P.y,660);if(!c)return 0.45;
      corpses.splice(corpses.indexOf(c),1);
      const R=spec.aoe*P.aoeMul*m.aoe;
      lines.push({vfx,nova:true,x:c.x,y:c.y,r:10,maxR:R,life:.34,color:col});
      shapeLine(vfx,c.x,c.y-16,2.0);impactSfx(spec,vfx);shake=Math.max(shake,2.5);
      grid.query(c.x,c.y,R+48,e=>{if(dist2(c,e)<(R+e.r)*(R+e.r))
        hit(e,20,{mul:Math.min(4,1+c.maxhp*spec.corpseFrac/Math.max(20,groupDamage(g,20)))});});
      burstFx(parts,PART_CAP,c.x,c.y,vfx,18,240);
      return cdOf(spec.cd);}
    case 'contagion': { // DoT num alvo; espalha ao morrer (hook no hurtEnemy)
      const t=nearest(P.x,P.y,600);if(!t)return 0.5;
      t.contagion={dps:groupDamage(g,spec.dmg),t:spec.duration,tMax:spec.duration,group:g};
      shapeLine(vfx,t.x,t.y-t.r-26,1.25);impactSfx(spec,vfx);
      burstFx(parts,PART_CAP,t.x,t.y,vfx,10,140);
      return cdOf(spec.cd);}
    case 'frost-bomb': { // pulsa debuff, explode com atraso
      const t=nearest(P.x,P.y,620);if(!t)return 0.5;
      addZone('frostbomb',t.x,t.y,spec.r*P.aoeMul*m.aoe,spec.delay+0.1,g,vfx,
        {explodeT:spec.delay,dmg:spec.dmg});
      shapeLine(vfx,t.x,t.y-14,1.7);impactSfx(spec,vfx);
      return cdOf(spec.cd);}
    case 'crushing-fist': { // retaliação: só armado após bloquear/esquivar
      if(!P.retaliation)return 0.4;
      const t=nearest(P.x,P.y,460);if(!t)return 0.4;
      P.retaliation=false;
      const ang=Math.atan2(t.y-P.y,t.x-P.x),R=spec.range*P.aoeMul*m.aoe;
      lines.push({vfx,arc:true,x:P.x,y:P.y,r:R,ang,life:.26,color:col});
      shapeLine(vfx,t.x,t.y-30,3.4,Math.PI/2);impactSfx(spec,vfx);shake=Math.max(shake,5);
      coneHit(P,ang,R,1.0,e=>{hit(e,spec.dmg,{knock:2.5});e.stunT=Math.max(e.stunT||0,0.8);});
      burstFx(parts,PART_CAP,t.x,t.y,vfx,20,260);
      return cdOf(spec.cd);}
    case 'smite': { // golpe + raio cai num próximo + aura temporária
      const t=nearest(P.x,P.y,420);const ang=t?Math.atan2(t.y-P.y,t.x-P.x):0;
      const R=spec.range*P.aoeMul*m.aoe*(P.stance==='blood'?1.15:1);
      lines.push({vfx,arc:true,x:P.x,y:P.y,r:R,ang,life:.22,color:col});
      let landed=false;
      coneHit(P,ang,R,1.15,e=>{hit(e,spec.dmg);landed=true;});
      const boltT=nearest(P.x,P.y,480);
      if(boltT){lines.push({vfx,seed:rnd(0,9),x1:boltT.x,y1:boltT.y-190,x2:boltT.x,y2:boltT.y,life:.2,color:'#a8d8ff',width:6});
        lines.push({vfx,nova:true,x:boltT.x,y:boltT.y,r:8,maxR:spec.boltR,life:.3,color:col});
        shapeLine(vfx,boltT.x,boltT.y-24,1.6);
        grid.query(boltT.x,boltT.y,spec.boltR+44,e=>{if(dist2(boltT,e)<(spec.boltR+e.r)*(spec.boltR+e.r))
          hit(e,spec.boltDmg,{element:'lightning',ailment:45});});
        landed=true;}
      if(landed){P.smiteT=spec.auraT;impactSfx(spec,vfx);}
      return cdOf(spec.cd);}
    case 'holy-strike': { // golpe do jogador + Holy Armaments em formação
      const t=nearest(P.x,P.y,430);if(!t)return 0.35;
      const ang=Math.atan2(t.y-P.y,t.x-P.x);
      lines.push({vfx,arc:true,x:P.x,y:P.y,r:spec.range,ang,life:.2,color:col});
      if(Math.hypot(t.x-P.x,t.y-P.y)<=spec.range+t.r+26){
        hit(t,spec.dmg);impactSfx(spec,vfx);
        const arms=minions.filter(x=>x.kind==='armament'&&x.group===g&&!x.dead);
        if(arms.length<spec.armamentCap){
          const a=spawnEntity(minions,g,'armament',P.x,P.y-40,m);
          a.invuln=true;a.hp=a.maxhp=1e9;arms.push(a);}
        for(const a of arms){a.atkT=0.22;a.strikeX=t.x;a.strikeY=t.y;
          lines.push({vfx,seed:rnd(0,9),x1:a.x,y1:a.y,x2:t.x,y2:t.y,life:.16,color:'#ffd94d'});
          shapeLine(vfx,t.x,t.y-20,1.15);
          hurtEnemy(t,groupDamage(g,spec.dmg*spec.armamentFrac),false,
            {element:'lightning',gem:g.active,noRelic:true});}}
      return cdOf(spec.cd);}
    case 'cone-channel': { // Blight / Lightning Tendrils: cone contínuo à frente
      const t=nearest(P.x,P.y,560);if(!t)return 0.3;
      const ang=Math.atan2(t.y-P.y,t.x-P.x),R=spec.range*P.aoeMul*m.aoe;
      lines.push({vfx,cone:true,x:P.x,y:P.y-8,r:R,ang,arcHalf:spec.arcHalf,seed:rnd(0,9),life:spec.cd+0.06,color:col});
      let any=false;
      coneHit(P,ang,R,spec.arcHalf,e=>{any=true;hit(e,spec.dmg);
        if(spec.stacks){const b=e.blight=e.blight||{stacks:0,t:0,dps:0,group:g};
          b.stacks=Math.min(20,b.stacks+1);b.t=2.2;b.dps=groupDamage(g,2.2)*b.stacks;b.group=g;
          e.slow=Math.max(e.slow,0.5);}}); // hinder
      if(any)impactSfx(spec,vfx);
      return cdOf(spec.cd);}
    case 'curse': {const R=((spec&&spec.r)||340)*P.aoeMul*m.aoe;let n=0;
      if(m.cursedGround&&!fromEntity){ // Cursed Ground: zona roxa no chão
        const t0=nearest(P.x,P.y,620);
        addZone('cursed-ground',t0?t0.x:P.x,t0?t0.y:P.y,R*0.72,4.5*m.duration,g,vfx,{tick:0.1});
        shapeLine(vfx,t0?t0.x:P.x,(t0?t0.y:P.y)-18,1.7);impactSfx(spec||{sound:'mark'},vfx);
        floater(P.x,P.y-52,'☠ Cursed Ground','#c9a0ff');
        return cdOf((spec&&spec.cd)||3.5);}
      grid.query(O.x,O.y,R,e=>{if(e.hp>0&&dist2(O,e)<R*R){
        e.curse={name:g.active,t:(spec&&spec.duration)||6,group:g,
          icon:spec&&spec.icon,color:(spec&&spec.color)||col};n++;
        if(n<=4)shapeLine(vfx,e.x,e.y-e.r-36,1.05);}}); // olho da maldição na cabeça
      if(n){lines.push({vfx,nova:true,x:O.x,y:O.y,r:12,maxR:R,life:.3,color:col});
        impactSfx(spec||{sound:'mark'},vfx);}
      return cdOf(m.blasphemy?0.8:((spec&&spec.cd)||3.5));} // Blasphemy: aura reaplica sempre
    case 'warcry': { // grito NÃO causa dano nem cura genérica: exert/buff/charges/espíritos
      if(!fromEntity&&spec&&spec.cry==='vengeful'&&P.savageT<=0)return 0.4; // retaliação: só após Savage Hit
      const R=((spec&&spec.r)||230)*P.aoeMul*m.aoe;let nearby=0;
      lines.push({vfx,nova:true,x:O.x,y:O.y,r:12,maxR:R,life:.4,color:col});
      shapeLine(vfx,O.x,O.y-40,1.7);impactSfx(spec||{sound:'warcry'},vfx);shake=Math.max(shake,2);
      grid.query(O.x,O.y,R,e=>{if(e.hp>0&&dist2(O,e)<R*R){nearby++;
        if(spec&&spec.intimidate){e.intimidated=4;e.slow=Math.max(e.slow,1.2);}
        if(spec&&spec.cry==='infernal')e.combust={t:6,group:g};}}); // Combust: explode ao morrer
      detonateSpikes(g); // Earthshatter: grito detona os espinhos
      if(!fromEntity&&spec){
        if(spec.cry==='battlemage'){P.exert={n:spec.exert,mul:spec.exertMul,t:8};
          P.battlemageT=8;gainCharge('power',Math.min(2,Math.floor(nearby/5)));
          floater(P.x,P.y-48,'🔮 Battlemage: melee dispara magia','#c9a0ff');}
        else if(spec.cry==='general'){ // Mirage Warriors de cadáveres
          let made=0;const cap=spec.mirageCap||5;
          while(made<3&&minions.filter(x=>x.kind==='mirage'&&x.group===g&&!x.dead).length<cap){
            const c=nearestCorpse(P.x,P.y,620);if(!c)break;
            corpses.splice(corpses.indexOf(c),1);
            const mw=spawnEntity(minions,g,'mirage',c.x,c.y,m);mw.face=P.face;
            shapeLine(vfx,c.x,c.y-34,1.4);made++;}
          if(!made&&minions.filter(x=>x.kind==='mirage'&&x.group===g&&!x.dead).length<cap)
            spawnEntity(minions,g,'mirage',P.x+rnd(-60,60),P.y+rnd(-60,60),m); // sem cadáver: 1 miragem (survivors)
          floater(P.x,P.y-48,'⚔ Mirage Warriors','#ffd94d');}
        else if(spec.cry==='rallying'){ // buff escala com Power (inimigos perto)
          P.rallyBonus=Math.min(0.35,0.08+nearby*0.02);P.rallyT=6;
          P.mana=Math.min(P.maxmana*(1-P.reserve),P.mana+P.maxmana*0.12);
          floater(P.x,P.y-48,'📣 Rallying +'+Math.round(P.rallyBonus*100)+'% dano','#ffd94d');}
        else if(spec.cry==='vengeful'){P.savageT=0;P.rage=Math.min(30,(P.rage||0)+16);
          P.rageNoDecayT=6;floater(P.x,P.y-48,'😤 Rage '+P.rage+' (não decai)','#ff7a7a');}
        else if(spec.cry==='infernal'){P.exert={n:spec.exert,mul:spec.exertMul,t:8};
          floater(P.x,P.y-48,'🔥 Combust + Exert','#ff8a3c');}
        else if(spec.cry==='enduring'){gainCharge('endurance',Math.min(3,1+Math.floor(nearby/4)));
          P.regenBuffT=spec.regenT;floater(P.x,P.y-48,'🛡 Endurance ×'+P.charges.endurance,'#ffb03c');}
        else if(spec.exert){P.exert={n:spec.exert,mul:spec.exertMul,t:8,stun:!!spec.stunExert};
          floater(P.x,P.y-48,'⚔ Exert ×'+spec.exert,col);}
        if(spec.cry==='ancestral')for(let i=0;i<(spec.spirits||2);i++){ // espíritos ancestrais atacam
          if(minions.filter(x=>x.kind==='ancestral'&&x.group===g&&!x.dead).length>=(spec.spirits||2))break;
          spawnEntity(minions,g,'ancestral',P.x+rnd(-70,70),P.y+rnd(-70,70),m);}}
      return cdOf((spec&&spec.cd)||4.5);}
    case 'minion': {
      const kind=(spec&&spec.kind)||entityKindForGem(g.active);
      if(spec&&spec.bots){ // Summon Skitterbots: 2 robôs, um shock outro chill
        const mine=minions.filter(x=>x.group===g&&!x.dead);
        for(const bot of spec.bots)if(!mine.some(x=>x.bot===bot)){
          const e=spawnEntity(minions,g,'skitterbot',P.x+rnd(-60,60),P.y+rnd(-60,60),m);
          e.bot=bot;floater(e.x,e.y-40,bot==='shock'?'⚡ Skitterbot':'❄ Skitterbot',bot==='shock'?'#a8d8ff':'#7fd8ff');}
        impactSfx(spec,vfx);return cdOf(2.2);}
      const st=entityStats(kind,g.level,P.maxhp,m);
      const want=clamp((spec&&spec.cap||st.cap)+m.minionCount,1,12); // cap da skill, não fórmula comum
      const mine=minions.filter(x=>x.group===g&&!x.dead);
      if(mine.length<want){
        let x=P.x+rnd(-56,56),y=P.y+rnd(-56,56);let corpse=null;
        if(spec&&spec.fromCorpse){const c=nearestCorpse(P.x,P.y,520);
          if(c){x=c.x;y=c.y;corpse=c;corpses.splice(corpses.indexOf(c),1);}} // de um cadáver
        const ent=spawnEntity(minions,g,kind,x,y,m);impactSfx(spec,vfx);
        if(spec&&spec.golemKind){ent.golemKind=spec.golemKind;ent.golemBuff=spec.golemBuff;
          floater(ent.x,ent.y-52,'🗿 '+g.active,col);}
        if(spec&&spec.equipped){ent.equipped=true;ent.hp=ent.maxhp=Math.round(ent.maxhp*1.5);
          floater(ent.x,ent.y-52,'🛡 Animate Guardian (equipado)','#ffd94d');}
        if(spec&&spec.inheritsCorpse){ent.spectreTier=corpse&&corpse.maxhp>300?'elite':'normal';
          floater(ent.x,ent.y-48,'👻 Spectre'+(ent.spectreTier==='elite'?' (de elite)':''),'#a8e6ff');}
        if(spec&&spec.consumesMinions){ // Reaper consome outro minion e fica mais forte
          const prey=minions.find(x=>x!==ent&&!x.dead&&x.kind!=='reaper'&&!x.invuln);
          if(prey){prey.dead=true;ent.consumed=(ent.consumed||0)+1;
            ent.hp=ent.maxhp=Math.round(ent.maxhp*1.35);
            lines.push({vfx,seed:rnd(0,9),x1:prey.x,y1:prey.y-16,x2:ent.x,y2:ent.y-24,life:.35,color:'#b78bff'});
            floater(ent.x,ent.y-54,'☠ Reaper consumiu um minion','#c9a0ff');}}}
      else for(const mn of mine)if(!mn.invuln)mn.hp=Math.min(mn.maxhp,mn.hp+mn.maxhp*0.08);
      return cdOf(kind==='spirit'?0.5:1.15);}
    case 'totem': {
      if(fromEntity){const kind=spec&&spec.totemKind;
        if(kind==='decoy'){ // só provoca: pulso de taunt, sem dano
          lines.push({vfx,nova:true,x:O.x,y:O.y,r:10,maxR:190,life:.35,color:col});
          shapeLine(vfx,O.x,O.y-40,1.2);return 1.6;}
        if(kind==='rejuvenation'){ // aura de regen (antes inalcançável)
          const R=260;lines.push({vfx,nova:true,x:O.x,y:O.y,r:10,maxR:R,life:.4,color:'#7fe08a'});
          if(dist2(O,P)<R*R)P.hp=Math.min(P.maxhp,P.hp+P.maxhp*0.02);
          for(const mn of minions)if(!mn.dead&&dist2(O,mn)<R*R)
            mn.hp=Math.min(mn.maxhp,mn.hp+mn.maxhp*0.03);
          return 1;}
        if(kind==='devouring'){ // consome cadáveres, devolve vida/mana
          const c=nearestCorpse(O.x,O.y,340);if(!c)return 0.6;
          corpses.splice(corpses.indexOf(c),1);
          lines.push({vfx,seed:rnd(0,9),x1:c.x,y1:c.y,x2:O.x,y2:O.y-24,life:.3,color:'#b78bff'});
          shapeLine(vfx,O.x,O.y-34,1.3);impactSfx(spec,vfx);
          P.hp=Math.min(P.maxhp,P.hp+P.maxhp*0.035);
          P.mana=Math.min(P.maxmana*(1-P.reserve),P.mana+P.maxmana*0.05);
          floater(P.x,P.y-40,'+vida/mana','#7fe08a');
          return 0.9;}
        if(kind==='searing')return 1.2; // Searing Bond: o feixe é no update, sem projétil
        const t=nearest(O.x,O.y,560);if(!t)return 0.5;
        if(kind==='artillery'){ // Artillery Ballista: chuva de flechas na área
          const cx=t.x,cy=t.y;
          for(let i=0;i<7;i++)after(i*0.06,()=>{if(mode!=='playing')return;
            const x=cx+rnd(-120,120),y=cy+rnd(-85,85);
            lines.push({vfx,seed:rnd(0,9),x1:x-36,y1:y-190,x2:x,y2:y,life:.16,color:col,width:3});
            shapeLine(vfx,x,y-8,0.95,Math.PI/2);
            aoeHit(x,y,64,g,13,{element:'fire',ailment:30});});
          impactSfx(spec,vfx);return cdOf(1.5);}
        if(kind==='siege'){ // Siege Ballista: flecha perfurante
          const a=Math.atan2(t.y-O.y,t.x-O.x),n=1+m.proj;
          for(let i=0;i<n;i++)fireProj(O.x,O.y-24,a+(i-(n-1)/2)*0.12,640,
            {life:1.15,dmg:groupDamage(g,17)*m.entityDmg*(O.dmgMul||1),leech:0,pierce:99});
          impactSfx(spec,vfx);return cdOf(0.95);}
        if(kind==='ballista'){ // cone de flechas a curto alcance
          const a=Math.atan2(t.y-O.y,t.x-O.x),n=(spec.projCount||5)+m.proj;
          for(let i=0;i<n;i++)fireProj(O.x,O.y-18,a+(i-(n-1)/2)*0.17,600,
            {life:0.5,dmg:groupDamage(g,13)*m.entityDmg*(O.dmgMul||1),leech:0});
          impactSfx(spec,vfx);return cdOf(0.85);}
        if(kind==='holy-flame'){ // projéteis de fogo + consecrated ground
          if(!zones.some(z=>z.kind==='consecrated'&&z.totem===O))
            addZone('consecrated',O.x,O.y,120,2.2,g,vfx,{totem:O});
          const a=Math.atan2(t.y-O.y,t.x-O.x),n=1+m.proj;
          for(let i=0;i<n;i++)fireProj(O.x,O.y-20,a+(i-(n-1)/2)*0.14,540,
            {life:1.05,dmg:groupDamage(g,14)*m.entityDmg*(O.dmgMul||1),leech:0});
          return cdOf(0.7);}
        if(/Shockwave/.test(g.active)){const R=150*P.aoeMul*m.aoe;
          lines.push({vfx,nova:true,x:O.x,y:O.y,r:12,maxR:R,life:.3,color:col});
          grid.query(O.x,O.y,R,e=>{if(dist2(O,e)<R*R){hit(e,16);e.slow=Math.max(e.slow,0.4);}});
          return cdOf(1.15);}
        const a=Math.atan2(t.y-O.y,t.x-O.x),n=1+m.proj;
        for(let i=0;i<n;i++)fireProj(O.x,O.y-16,a+(i-(n-1)/2)*0.14,560,
          {life:1.1,dmg:groupDamage(g,15)*m.entityDmg*(O.dmgMul||1),leech:0});
        return cdOf(0.8);}
      const kind=(m.entityConvert==='ballista'||(spec&&['ballista','siege','artillery'].includes(spec.totemKind)))?'ballista':'totem';
      const st=entityStats(kind,g.level,P.maxhp,m);
      const cap=((spec&&spec.totemCap)||(m.entityConvert?1:st.cap))+m.totemCount; // Multiple Totems: +2
      const mine=totems.filter(t=>t.group===g&&!t.dead);
      if(mine.length<cap){const want=Math.min(cap-mine.length,1+m.totemCount); // invoca vários de uma vez
        for(let i=0;i<want;i++){const e=spawnEntity(totems,g,kind,P.x+rnd(-95,95),P.y+rnd(-95,95),m);
          e.subtype=(spec&&spec.totemKind)||(m.entityConvert==='ballista'?'ballista':null);}
        impactSfx(spec,vfx);}
      else{const old=mine[0];old.life=old.lifeMax;old.hp=Math.min(old.maxhp,old.hp+old.maxhp*0.25);}
      return cdOf(2.4);}
    case 'trap': {
      if(fromEntity){const eff=spec&&spec.trapEffect;
        impactSfx(spec,vfx);shapeLine(vfx,O.x,O.y-14,1.7);
        if(eff==='bear'){ // prende um alvo: imobiliza, sangra, +dano recebido
          const e=nearest(O.x,O.y,150);if(!e)return 0;
          e.rootT=Math.max(e.rootT||0,spec.root);e.vuln={mul:spec.vuln,t:spec.root+1};
          e.ail=e.ail||{};e.ail.bleed={dps:groupDamage(g,11),t:5};
          hit(e,22);floater(e.x,e.y-e.r-30,'🪤 preso!','#ffd94d');
          return 0;}
        if(eff==='convert'){ // converte o inimigo em aliado temporário
          let e=null;grid.query(O.x,O.y,170,o=>{if(o.hp>0&&!o.boss&&!o.converted&&
            (!e||dist2(O,o)<dist2(O,e)))e=o;});
          if(!e)return 0;
          e.converted=spec.convertT;e.curse=null;
          floater(e.x,e.y-e.r-30,'✦ convertido','#7fe0c8');
          lines.push({vfx,nova:true,x:e.x,y:e.y,r:8,maxR:70,life:.35,color:'#7fe0c8'});
          return 0;}
        if(eff==='blade'){ // Blade Trap: lâmina girando no lugar por duração
          addZone('bladeTrap',O.x,O.y,105,spec.spinZoneT,g,vfx,{tick:0.1});
          return 0;}
        if(eff==='fire'){ // Fire Trap: explode + chão queimando
          const R=118*P.aoeMul*m.aoe;
          lines.push({vfx,nova:true,x:O.x,y:O.y,r:10,maxR:R,life:.32,color:col});
          aoeHit(O.x,O.y,R,g,26,{element:'fire',ailment:55});
          addZone('burning',O.x,O.y,105,3.4,g,vfx);
          return 0;}
        if(eff==='lightning'||eff==='icicle'){ // nova de projéteis (raio/gelo)
          const n=(spec.novaProjectiles||8)+m.proj;
          for(let i=0;i<n;i++)fireProj(O.x,O.y-10,i/n*6.283+rnd(-0.1,0.1),560,
            {life:0.75,dmg:groupDamage(g,15)*m.entityDmg*(O.dmgMul||1),leech:0,pierce:eff==='icicle'?1:0});
          lines.push({vfx,nova:true,x:O.x,y:O.y,r:8,maxR:80,life:.28,color:col});
          return 0;}
        if(eff==='siphoning'){ // dreno contínuo: feixes ligando inimigos à armadilha
          addZone('siphon',O.x,O.y,175,spec.drainT,g,vfx,{tick:0.1});
          return 0;}
        if(eff==='flamethrower'){ // cone de fogo contínuo girando
          addZone('flamethrower',O.x,O.y,235,spec.coneT,g,vfx,{tick:0.1,ang:rnd(0,6.28)});
          return 0;}
        if(eff==='ice'){const R=130*P.aoeMul*m.aoe; // explosão de gelo que congela
          lines.push({vfx,nova:true,x:O.x,y:O.y,r:10,maxR:R,life:.34,color:col});
          grid.query(O.x,O.y,R+48,e=>{if(e.hp>0&&dist2(O,e)<(R+e.r)*(R+e.r)){
            hit(e,26,{element:'cold',ailment:80});
            e.ail=e.ail||{};e.ail.freeze=Math.max(e.ail.freeze||0,e.boss?0.35:0.95);}});
          addZone('frostground',O.x,O.y,105,2.6,g,vfx);
          return 0;}
        if(eff==='seismic'){ // ondas sísmicas repetidas
          addZone('seismic',O.x,O.y,165,(spec.waves||5)*(spec.waveInterval||0.5),g,vfx,
            {tick:0.05,waveT:0,waves:spec.waves||5});
          return 0;}
        if(eff==='spire'){ // espira que dispara raios repetidos
          addZone('spire',O.x,O.y,300,spec.spireT,g,vfx,{tick:0.1});
          return 0;}
        if(eff==='pyroclast'){ // mina: nova de projéteis de fogo em leque
          const n=(spec.novaProjectiles||9)+m.proj;
          for(let i=0;i<n;i++)fireProj(O.x,O.y-10,i/n*6.283+rnd(-0.08,0.08),560,
            {life:0.8,dmg:groupDamage(g,16)*m.entityDmg*(O.dmgMul||1),leech:0,element:'fire'});
          lines.push({vfx,nova:true,x:O.x,y:O.y,r:10,maxR:95,life:.32,color:'#ff7a2a'});
          return 0;}
        if(eff==='smoke'){ // Smoke Mine: teleporta o jogador até ela + fumaça que cega
          blinkPlayer(0,0,0,g,spec);P.x=O.x;P.y=O.y;
          addZone('smoke',O.x,O.y,190,3.2,g,vfx,{tick:0.1});
          lines.push({vfx,nova:true,x:O.x,y:O.y,r:10,maxR:190,life:.4,color:'#8a93a8'});
          floater(P.x,P.y-48,'💨 Smoke Mine','#c8d0dc');
          return 0;}
        const R=(118+8*g.level)*P.aoeMul*m.aoe; // explode / stormblast
        lines.push({vfx,nova:true,x:O.x,y:O.y,r:10,maxR:R,life:.32,color:col});
        grid.query(O.x,O.y,R+44,e=>{if(dist2(O,e)<(R+e.r)*(R+e.r)){
          hit(e,27,eff==='stormblast'?{element:'lightning',ailment:60}:{});}});
        return 0;}
      if(spec&&spec.trapEffect==='smoke'){const armed=traps.find(tr=>tr.group===g&&!tr.dead&&tr.armT<=0);
        if(armed){castGroup(g,armed);armed.dead=true;return cdOf(2.8);} // 2º cast detona: teleporte+fumaça
        const e=spawnEntity(traps,g,'trap',P.x+rnd(-40,40),P.y+rnd(-40,40),m);
        e.subtype='smoke';e.mine=true;e.manualOnly=true;impactSfx(spec,vfx);return cdOf(1.2);}
      const st=entityStats('trap',g.level,P.maxhp,m);
      const n=1+m.trapCount+Math.min(2,m.minionCount); // Cluster/Multiple Traps/Minefield
      const t=nearest(P.x,P.y,620); // mira no aglomerado, não aleatório ao redor
      for(let i=0;i<n;i++){const bx=t?t.x:P.x+rnd(-120,120),by=t?t.y:P.y+rnd(-120,120);
        const e=spawnEntity(traps,g,'trap',bx+rnd(-46,46),by+rnd(-46,46),m);
        e.subtype=spec&&spec.trapEffect;e.mine=!!(spec&&spec.mine);e.manualOnly=!!(spec&&spec.manualOnly);}
      const mine=traps.filter(t2=>t2.group===g&&!t2.dead);
      while(mine.length>trapCap(m)){const old=mine.shift();old.dead=true;} // F9: cap fino (5 + supports de trap)
      return cdOf(1.35);}
    case 'movement': { // move o JOGADOR (antes: linha até o inimigo, parado)
      if(spec&&spec.move){const mv=spec.move;
        const t=nearest(P.x,P.y,680);
        const dirTo=()=>{const moving=Math.hypot(P.moveDir.x,P.moveDir.y)>0.1&&P.moving>0.25;
          if(moving)return{x:P.moveDir.x,y:P.moveDir.y};
          if(t){const d=Math.hypot(t.x-P.x,t.y-P.y)||1;return{x:(t.x-P.x)/d,y:(t.y-P.y)/d};}
          return{x:P.face,y:0};};
        if(mv==='cyclone'){ // canaliza girando E se movendo: dano ao redor enquanto anda
          P.cycloneT=2.2;P.cycloneGroup=g;P.cycloneTick=Math.min(P.cycloneTick||0,0.1);
          P.cycloneVaal=!!spec.vaal; // Vaal Cyclone puxa (prende)
          lines.push({vfx,arc:true,x:P.x,y:P.y,r:spec.r,ang:0,life:.4,color:col});
          shapeLine(vfx,P.x,P.y-30,1.6);impactSfx(spec,vfx);
          return cdOf(spec.cd);}
        if(mv==='charged-dash'){if(!t)return 0.6; // miragem avança, você dash até ela explodindo
          const dx=t.x,dy=t.y,ox=P.x,oy=P.y;
          ghosts.push({x:dx,y:dy,face:P.face,life:spec.delay,phase:P.movePhase}); // miragem elétrica
          lines.push({vfx,seed:rnd(0,9),x1:ox,y1:oy-24,x2:dx,y2:dy-14,life:spec.delay,color:'#ffe94d',width:4});
          shapeLine(vfx,dx,dy-24,1.4);impactSfx(spec,vfx);
          after(spec.delay,()=>{if(mode!=='playing')return;
            grid.query((ox+dx)/2,(oy+dy)/2,Math.hypot(dx-ox,dy-oy)/2+80,e=>{
              if(e.hp>0&&segDist(e.x,e.y,{x1:ox,y1:oy,x2:dx,y2:dy})<66+e.r)
                hurtEnemy(e,groupDamage(g,spec.dmg),false,{element:'lightning',ailment:50});});
            ghosts.push({x:P.x,y:P.y,face:P.face,life:0.34,phase:P.movePhase});
            P.x=dx;P.y=dy;lines.push({vfx,nova:true,x:P.x,y:P.y,r:12,maxR:spec.aoe,life:.36,color:col});
            aoeHit(P.x,P.y,spec.aoe,g,spec.dmg,{element:'lightning',ailment:55});
            impactSfx(spec,vfx);shake=Math.max(shake,2.5);});
          return cdOf(spec.cd);}
        if(mv==='consecrated-path'){if(!t)return 0.6; // teleporta até o inimigo e slam sagrado
          ghosts.push({x:P.x,y:P.y,face:P.face,life:0.34,phase:P.movePhase});
          P.x=t.x-(t.x>=P.x?34:-34);P.y=t.y; // chega do lado do alvo
          lines.push({vfx,nova:true,x:P.x,y:P.y,r:12,maxR:spec.aoe,life:.38,color:'#ffd94d'});
          shapeLine(vfx,P.x,P.y-18,1.9);impactSfx(spec,vfx);shake=Math.max(shake,3);
          aoeHit(P.x,P.y,spec.aoe,g,spec.dmg,{element:'fire',ailment:40,knock:1.5});
          addZone('consecrated',P.x,P.y,125,3.4,g,vfx); // Consecrated Ground
          return cdOf(spec.cd);}
        if(mv==='ambush'){if(!t)return 0.6; // teleporta ATRÁS do inimigo, crit garantido
          ghosts.push({x:P.x,y:P.y,face:P.face,life:0.34,phase:P.movePhase});
          P.x=t.x+(t.face||1)*44;P.y=t.y+6;P.face=t.x<P.x?-1:1;
          P.ambushCritT=3; // próximo ataque crita (janela curta)
          lines.push({vfx,nova:true,x:P.x,y:P.y,r:8,maxR:80,life:.3,color:'#b78bff'});
          shapeLine(vfx,t.x,t.y-26,1.5);impactSfx(spec,vfx);
          floater(P.x,P.y-52,'🗡 Ambush: crit garantido','#c9a0ff');
          return cdOf(spec.cd);}
        if(mv==='phase-run'){const d=dirTo(); // velocidade + phasing, consome Frenzy
          if(P.charges.frenzy>0)P.charges.frenzy--;
          P.phaseT=4;blinkPlayer(d.x,d.y,190,g,spec);
          floater(P.x,P.y-48,'👻 Phase Run','#c9a0ff');
          return cdOf(spec.cd);}
        if(mv==='blink-arrow'||mv==='mirror-arrow'){ // flecha até o destino, clone lá; Blink teleporta junto
          if(!t)return 0.6;
          const a=Math.atan2(t.y-P.y,t.x-P.x),dx=t.x+Math.cos(a+1.9)*120,dy=t.y+Math.sin(a+1.9)*120;
          fireProj(P.x,P.y-10,Math.atan2(dy-P.y,dx-P.x),720,{life:Math.hypot(dx-P.x,dy-P.y)/720,
            dmg:groupDamage(g,15),leech:0});
          const clones=minions.filter(x=>x.kind==='clone'&&x.group===g&&!x.dead);
          if(clones.length>=(spec.cloneCap||2))clones[0].dead=true;
          const c=spawnEntity(minions,g,'clone',dx,dy,m);c.face=t.x<dx?-1:1;
          shapeLine(vfx,dx,dy-30,1.4);impactSfx(spec,vfx);
          if(mv==='blink-arrow'){ghosts.push({x:P.x,y:P.y,face:P.face,life:0.34,phase:P.movePhase});
            P.x=dx;P.y=dy;burstFx(parts,PART_CAP,P.x,P.y-20,vfx,12,160);}
          return cdOf(spec.cd);}
        if(mv==='bodyswap'){ // troca com cadáver: explosão nos dois pontos
          const c=nearestCorpse(P.x,P.y,620);if(!c)return 0.6;
          corpses.splice(corpses.indexOf(c),1);
          const ox=P.x,oy=P.y;
          for(const[ex,ey]of[[ox,oy],[c.x,c.y]]){
            lines.push({vfx,nova:true,x:ex,y:ey,r:10,maxR:spec.aoe,life:.34,color:'#ff7a2a'});
            shapeLine(vfx,ex,ey-16,1.8);aoeHit(ex,ey,spec.aoe,g,spec.dmg,{element:'fire',ailment:50});}
          ghosts.push({x:ox,y:oy,face:P.face,life:0.34,phase:P.movePhase});
          P.x=c.x;P.y=c.y;impactSfx(spec,vfx);shake=Math.max(shake,2.5);
          return cdOf(spec.cd);}
        if(mv==='flame-dash'){const d=dirTo(),ox=P.x,oy=P.y; // blink + rastro queimando
          blinkPlayer(d.x,d.y,spec.blinkDist,g,spec);
          for(let i=0;i<=3;i++)addZone('burning',ox+(P.x-ox)*i/3,oy+(P.y-oy)*i/3,72,2.6,g,vfx);
          return cdOf(spec.cd);}
        if(mv==='withering-step'){const d=dirTo(); // blink sombrio + Wither ao redor + Elusive
          blinkPlayer(d.x,d.y,spec.blinkDist,g,spec);P.elusiveT=spec.elusiveT;
          lines.push({vfx,nova:true,x:P.x,y:P.y,r:10,maxR:spec.witherAoE,life:.35,color:'#b78bff'});
          grid.query(P.x,P.y,spec.witherAoE,e=>{if(e.hp>0&&dist2(P,e)<spec.witherAoE*spec.witherAoE)applyWither(e,4,g);});
          return cdOf(spec.cd);}
        if(mv==='whirling'){const d=dirTo(),ox=P.x,oy=P.y; // dash girando atravessando inimigos
          blinkPlayer(d.x,d.y,spec.blinkDist,g,spec);
          lines.push({vfx,arc:true,x:P.x,y:P.y,r:95,ang:Math.atan2(d.y,d.x),life:.26,color:col});
          grid.query((ox+P.x)/2,(oy+P.y)/2,spec.blinkDist/2+70,e=>{
            if(e.hp>0&&segDist(e.x,e.y,{x1:ox,y1:oy,x2:P.x,y2:P.y})<62+e.r)hit(e,spec.dmg);});
          if(P.gyre.n>0){const n=P.gyre.n,gg=P.gyre.group||g;P.gyre.n=0; // lâminas guardadas retornam
            for(let i=0;i<n;i++){const a=i/n*6.283;
              fireProj(P.x,P.y-10,a,600,{life:0.7,dmg:groupDamage(gg,15),leech:0,pierce:99});}
            floater(P.x,P.y-48,'🌀 Venom Gyre ×'+n,'#7fe08a');}
          return cdOf(spec.cd);}
        if(mv==='leap'){if(!t)return 0.6; // salta até o alvo e bate no chão
          const d=Math.hypot(t.x-P.x,t.y-P.y)||1,a=Math.atan2(t.y-P.y,t.x-P.x);
          blinkPlayer(Math.cos(a),Math.sin(a),Math.max(0,d-40),g,spec);
          lines.push({vfx,nova:true,x:P.x,y:P.y,r:12,maxR:spec.aoe,life:.36,color:col});
          shapeLine(vfx,P.x,P.y-14,1.9);impactSfx(spec,vfx);shake=Math.max(shake,3.5);
          aoeHit(P.x,P.y,spec.aoe,g,spec.dmg,{knock:spec.knock});
          return cdOf(spec.cd);}
        if(mv==='warp'){if(!t)return 0.6; // marca destino, teleporta com atraso, raio nos dois pontos
          const dx=t.x,dy=t.y,ox=P.x,oy=P.y;
          lines.push({vfx,nova:true,x:dx,y:dy,r:8,maxR:spec.aoe,life:spec.delay,color:col});
          shapeLine(vfx,dx,dy-14,1.5);impactSfx(spec,vfx);
          after(spec.delay,()=>{if(mode!=='playing')return;
            for(const[ex,ey]of[[ox,oy],[dx,dy]]){
              lines.push({vfx,seed:rnd(0,9),x1:ex,y1:ey-200,x2:ex,y2:ey,life:.22,color:'#a8d8ff',width:6});
              lines.push({vfx,nova:true,x:ex,y:ey,r:10,maxR:spec.aoe,life:.34,color:col});
              aoeHit(ex,ey,spec.aoe,g,spec.dmg,{element:'lightning',ailment:50});}
            ghosts.push({x:P.x,y:P.y,face:P.face,life:0.34,phase:P.movePhase});
            P.x=dx;P.y=dy;impactSfx(spec,vfx);});
          return cdOf(spec.cd);}
        if(mv==='flicker'){if(!t)return 0.6; // teleporta entre inimigos golpeando
          let cur=t;const seen=new Set();
          for(let i=0;i<(spec.chainTargets||4)&&cur;i++){seen.add(cur);
            const cx=cur.x,cy=cur.y;
            after(i*0.13,()=>{if(mode!=='playing')return;
              ghosts.push({x:P.x,y:P.y,face:P.face,life:0.3,phase:P.movePhase});
              P.x=cx+rnd(-34,34);P.y=cy+rnd(-34,34);P.face=cx<P.x?-1:1;
              lines.push({vfx,arc:true,x:P.x,y:P.y,r:105,ang:Math.atan2(cy-P.y,cx-P.x),life:.2,color:col});
              shapeLine(vfx,cx,cy-16,1.3);impactSfx(spec,vfx);
              grid.query(P.x,P.y,150,e=>{if(e.hp>0&&dist2(P,e)<(105+e.r)*(105+e.r))hit(e,spec.dmg);});});
            cur=nearest(cx,cy,340,seen);}
          let cd=spec.cd;
          if(P.charges.frenzy>0){P.charges.frenzy--;cd=0.9;} // consome Frenzy p/ ignorar cooldown
          return cdOf(cd);}
        if(mv==='chain-hook'){if(!t)return 0.6; // corrente puxa o jogador até o inimigo, gera Rage
          lines.push({vfx,seed:rnd(0,9),x1:P.x,y1:P.y-24,x2:t.x,y2:t.y-14,life:.3,color:'#d8dee8',width:4});
          shapeLine(vfx,t.x,t.y-20,1.4);impactSfx(spec,vfx);hit(t,spec.dmg);
          const d=Math.hypot(t.x-P.x,t.y-P.y)||1,a=Math.atan2(t.y-P.y,t.x-P.x);
          blinkPlayer(Math.cos(a),Math.sin(a),Math.max(0,d-t.r-34),g,spec);
          P.rage=Math.min(30,(P.rage||0)+8);
          floater(P.x,P.y-48,'⛓ Rage '+P.rage,'#ff8a3c');
          return cdOf(spec.cd);}
      }
      if(spec&&spec.charge){ // Shield Charge: investida até o alvo
        const t=nearest(P.x,P.y,620);if(!t)return 0.6;
        const d=Math.hypot(t.x-P.x,t.y-P.y)||1,ang=Math.atan2(t.y-P.y,t.x-P.x);
        blinkPlayer(Math.cos(ang),Math.sin(ang),Math.max(0,d-t.r-30),g,spec);
        lines.push({vfx,arc:true,x:P.x,y:P.y,r:110,ang,life:.24,color:col});
        shapeLine(vfx,P.x+Math.cos(ang)*40,P.y-16,1.6,ang);
        coneHit(P,ang,125,1.1,e=>{hit(e,spec.damage,{knock:spec.knock});
          e.stunT=Math.max(e.stunT||0,spec.stun);});
        shake=Math.max(shake,2.5);
        return cdOf(spec.cd);}
      if(!spec&&(g.meta.tags.includes('AoE')||g.meta.tags.includes('Melee'))){
        const t=nearest(P.x,P.y,620);if(!t)return 0.6;
        const d=Math.hypot(t.x-P.x,t.y-P.y)||1,ang=Math.atan2(t.y-P.y,t.x-P.x);
        blinkPlayer(Math.cos(ang),Math.sin(ang),Math.max(0,d-t.r-26),g,spec);
        lines.push({vfx,nova:true,x:P.x,y:P.y,r:10,maxR:125,life:.32,color:col});
        shapeLine(vfx,P.x,P.y-16,1.6);
        grid.query(P.x,P.y,169,e=>{if(dist2(P,e)<(125+e.r)*(125+e.r))hit(e,24);});
        return cdOf(2.8);}
      const moving=Math.hypot(P.moveDir.x,P.moveDir.y)>0.1&&P.moving>0.25;
      let dx,dy;
      if(moving){dx=P.moveDir.x;dy=P.moveDir.y;}
      else{const t=nearest(P.x,P.y,700); // parado: escapa do mais próximo
        if(t){const d=Math.hypot(P.x-t.x,P.y-t.y)||1;dx=(P.x-t.x)/d;dy=(P.y-t.y)/d;}
        else{dx=P.face;dy=0;}}
      const blinks=(spec&&spec.blinks)||1,dist=(spec&&spec.blinkDist)||230;
      const novaAt=(x,y)=>{if(!(spec&&spec.novaBoth))return;
        lines.push({vfx,nova:true,x,y,r:10,maxR:120,life:.32,color:col});
        shapeLine(vfx,x,y-14,1.5);
        grid.query(x,y,164,e=>{if(dist2({x,y},e)<(120+e.r)*(120+e.r))
          hit(e,spec.damage,{element:'cold',ailment:50});});};
      novaAt(P.x,P.y); // Frostblink: gelo na saída...
      if(blinks>1){for(let i=0;i<blinks;i++) // Quickstep: série de teleportes curtos
          P.blinkQueue.push({t:i*0.14,dx,dy,dist,g,spec});}
      else blinkPlayer(dx,dy,dist,g,spec);
      if(blinks===1)novaAt(P.x,P.y); // ...e na chegada
      return cdOf((spec&&spec.cd)||2.8);}
    case 'nova': {const R=((spec&&spec.r)||112+10*g.level)*P.aoeMul*m.aoe; // Ice Nova ao redor do jogador
      lines.push({vfx,nova:true,x:O.x,y:O.y,r:12,maxR:R,life:.34,color:col});
      shapeLine(vfx,O.x,O.y-16,1.8);impactSfx(spec,vfx);
      grid.query(O.x,O.y,R+44,e=>{if(dist2(O,e)<(R+e.r)*(R+e.r))hit(e,(spec&&spec.dmg)||17);});
      for(let i=0;i<m.cascade;i++){const a=i/Math.max(1,m.cascade)*6.283+0.6; // Spell Cascade: áreas deslocadas
        const cx=O.x+Math.cos(a)*R*1.15,cy=O.y+Math.sin(a)*R*1.15;
        lines.push({vfx,nova:true,x:cx,y:cy,r:10,maxR:R*0.85,life:.34,color:col});
        shapeLine(vfx,cx,cy-14,1.5);
        grid.query(cx,cy,R+44,e=>{if(dist2({x:cx,y:cy},e)<(R*0.85+e.r)*(R*0.85+e.r))hit(e,((spec&&spec.dmg)||17)*0.8);});}
      burstFx(parts,PART_CAP,O.x,O.y,vfx,14,210);shake=Math.max(shake,2);
      return cdOf((spec&&spec.cd)||2.3);}
    case 'melee': case 'melee-projectile': {
      const t=nearest(O.x,O.y,520);
      const range=((spec&&spec.range)||128+8*g.level)*P.aoeMul*m.aoe*
        (P.stance==='blood'?1.12:P.stance==='sand'?0.94:1);
      if(spec&&spec.mode==='single'&&(!t||Math.hypot(t.x-O.x,t.y-O.y)>range+t.r+30))
        return 0.3; // golpe de alvo único não bate no ar
      const ang=t?Math.atan2(t.y-O.y,t.x-O.x):0;
      let baseDmg=(spec&&spec.dmg)||25;
      if(!fromEntity&&P.exert&&P.exert.n>0){baseDmg*=P.exert.mul; // exert do grito potencializa o golpe
        if(P.exert.stun&&t)t.stunT=Math.max(t.stunT||0,0.7);
        P.exert.n--;if(P.exert.n<=0)P.exert=null;}
      const strike=(e,mul)=>{let d=baseDmg*(mul||1);
        if(spec&&spec.shieldDmg)d+=(P.armor+P.maxes)*0.02; // Shield Crush: defesa do escudo
        hit(e,d,{knock:(spec&&spec.knock)||m.knock,melee:true});
        if(spec&&spec.stun)e.stunT=Math.max(e.stunT||0,spec.stun);
        if(spec&&spec.bleedChance&&Math.random()*100<spec.bleedChance){
          e.ail=e.ail||{};e.ail.bleed={dps:groupDamage(g,9),t:5};}
        if(spec&&spec.poisonLong){e.ail=e.ail||{};e.ail.poison=e.ail.poison||[];
          e.ail.poison.push({dps:groupDamage(g,10),t:8}); // Viper: poison longo empilhável
          if(e.ail.poison.length>30)e.ail.poison.shift();}
        if(spec&&spec.shatter&&(e.hp<=0||(e.ail&&e.ail.freeze>0))){ // Glacial Hammer estilhaça congelado/morto: gelo voa nos vizinhos
          if(e.ail)e.ail.freeze=0;if(e.hp>0)hit(e,baseDmg*0.9,{element:'cold'});
          lines.push({vfx,nova:true,x:e.x,y:e.y,r:8,maxR:105,life:.3,color:col});
          grid.query(e.x,e.y,149,o=>{if(o!==e&&o.hp>0&&dist2(e,o)<105*105)hit(o,baseDmg*0.55,{element:'cold',ailment:30});});}};
      if(spec&&spec.mode==='holy-sweep'){ // giro 360° + martelos sagrados caindo nos atingidos
        lines.push({vfx,nova:true,x:O.x,y:O.y,r:14,maxR:range,life:.34,color:col});
        lines.push({vfx,arc:true,x:O.x,y:O.y,r:range,ang,life:.3,color:col});
        const hitPos=[];
        grid.query(O.x,O.y,range+48,e=>{if(e.hp>0&&dist2(O,e)<(range+e.r)*(range+e.r)){
          strike(e);if(hitPos.length<5)hitPos.push({x:e.x,y:e.y});}});
        hitPos.forEach((hp,i)=>after(0.18+i*0.09,()=>{if(mode!=='playing')return;
          shapeLine(vfx,hp.x,hp.y-26,1.7,-Math.PI/2);impactSfx(spec,vfx);
          lines.push({vfx,nova:true,x:hp.x,y:hp.y,r:8,maxR:72,life:.28,color:'#ffd94d'});
          aoeHit(hp.x,hp.y,72,g,16,{element:'lightning',ailment:35});}));
        shapeLine(vfx,O.x,O.y-30,1.8);
      }else if(spec&&spec.mode==='earthshatter'){ // slam + espinhos que grito/slam detona
        detonateSpikes(g);
        lines.push({vfx,nova:true,x:O.x,y:O.y,r:12,maxR:range,life:.36,color:col});
        coneHit(O,ang,range,2.6,e=>strike(e));
        for(let i=0;i<(spec.spikes||5);i++){const a=ang+(i-2)*0.42,d=range*0.75;
          addZone('spikes',O.x+Math.cos(a)*d,O.y+Math.sin(a)*d,78,spec.spikeT,g,vfx);}
        shapeLine(vfx,O.x+Math.cos(ang)*60,O.y+Math.sin(ang)*60-14,1.9,ang);shake=Math.max(shake,3);
      }else if(spec&&spec.mode==='sunder'){ // slam + onda pelo chão à frente
        lines.push({vfx,arc:true,x:O.x,y:O.y,r:range,ang,life:.24,color:col});
        coneHit(O,ang,range,1.1,e=>strike(e));
        fireProj(O.x,O.y,ang,430,{life:0.85,r:30,dmg:groupDamage(g,20),leech:0,pierce:99});
        shapeLine(vfx,O.x+Math.cos(ang)*70,O.y+Math.sin(ang)*70-12,1.7,ang);shake=Math.max(shake,3);
      }else if(spec&&spec.mode==='lacerate'){ // dois cortes + ondas cruzadas + bleed garantido
        for(const da of[-0.35,0.35])lines.push({vfx,arc:true,x:O.x,y:O.y,r:range,ang:ang+da,life:.22,color:col});
        coneHit(O,ang,range,1.2,e=>{strike(e);e.ail=e.ail||{};
          e.ail.bleed={dps:groupDamage(g,11),t:5};});
        for(const da of[-0.2,0.2])fireProj(O.x,O.y-8,ang+da,520,
          {life:0.8,r:16,dmg:groupDamage(g,16),leech:0,pierce:99,bleedGuaranteed:true});
      }else if(spec&&spec.mode==='reave'){ // arco que cresce com stacks
        g._reave=Math.min(spec.maxStacks||4,(g._reave||0)+1);g._reaveT=2.5;
        const rr=range*(1+g._reave*0.14),ah=(spec.arcHalf||1.15)+g._reave*0.09;
        lines.push({vfx,arc:true,x:O.x,y:O.y,r:rr,ang,life:.24,color:col});
        coneHit(O,ang,rr,ah,e=>strike(e));
        shapeLine(vfx,O.x+Math.cos(ang)*rr*0.7,O.y+Math.sin(ang)*rr*0.7-10,1.4,ang);
      }else if(spec&&spec.mode==='infernal'){ // marca cargas; explode ao encher/morrer
        lines.push({vfx,arc:true,x:O.x,y:O.y,r:range,ang,life:.22,color:col});
        coneHit(O,ang,range,1.05,e=>{strike(e);
          const inf=e.infernal=e.infernal||{n:0,t:4,group:g};inf.n++;inf.t=4;inf.group=g;
          if(inf.n>=(spec.chargesToExplode||4))explodeInfernal(e);});
        if(t)shapeLine(vfx,t.x,t.y-18,1.3,ang);
      }else if(spec&&spec.mode==='static'){ // golpe marca o jogador: zaps periódicos ao redor
        lines.push({vfx,arc:true,x:O.x,y:O.y,r:range,ang,life:.22,color:col});
        coneHit(O,ang,range,1.1,e=>strike(e));
        if(!fromEntity){P.staticT=spec.buffT;P.staticGroup=g;P.staticTick=0.2;
          floater(P.x,P.y-48,'⚡ Static Strike','#a8d8ff');}
      }else if(spec&&spec.mode==='volcanic'){ // slam abre fissura, magma cai em área
        lines.push({vfx,nova:true,x:O.x,y:O.y,r:12,maxR:range,life:.36,color:col});
        coneHit(O,ang,range,1.5,e=>strike(e));
        addZone('burning',O.x+Math.cos(ang)*90,O.y+Math.sin(ang)*90,95,2.8,g,vfx);
        for(let i=0;i<(spec.magmaLobs||4);i++){const a=rnd(0,6.28),d=rnd(50,190);
          const lx=O.x+Math.cos(ang)*110+Math.cos(a)*d,ly=O.y+Math.sin(ang)*110+Math.sin(a)*d;
          const dd=Math.hypot(lx-O.x,ly-O.y)||1;
          fireProj(O.x,O.y-26,Math.atan2(ly-O.y,lx-O.x),460,
            {life:dd/460,dmg:groupDamage(g,16),lobAoe:76,leech:0});}
        shake=Math.max(shake,3.5);
      }else if(spec&&spec.mode==='spikes'){ // Perforate: estacas em fileira (+stance)
        const n=spec.spikes+(P.stance==='blood'?2:0);
        for(let i=1;i<=n;i++){const sx=O.x+Math.cos(ang)*range*i/n,sy=O.y+Math.sin(ang)*range*i/n;
          shapeLine(vfx,sx,sy-8,1.05,-Math.PI/2);
          grid.query(sx,sy,74,e=>{if(dist2({x:sx,y:sy},e)<(58+e.r)*(58+e.r)&&!e._perf){
            e._perf=time;strike(e);}});}
        for(const e of enemies)if(e._perf===time)e._perf=0;
      }else if(spec&&spec.mode==='single'){
        const hitsN=spec.hits||1; // Double Strike: dois golpes
        for(let i=0;i<hitsN;i++){
          lines.push({vfx,arc:true,x:O.x,y:O.y,r:range,ang:ang+(i?0.35:-0.1),life:.18,color:col});
          strike(t);}
        shapeLine(vfx,t.x,t.y-16,1.25,ang);
      }else if(spec&&spec.mode==='bladestorm'){ // golpe + tempestade de lâminas que FICA
        lines.push({vfx,arc:true,x:O.x,y:O.y,r:range,ang,life:.26,color:col});
        coneHit(O,ang,range,1.25,e=>strike(e));
        const zx=t?t.x:O.x+Math.cos(ang)*90,zy=t?t.y:O.y+Math.sin(ang)*90;
        addZone('bladestorm',zx,zy,spec.stormR,spec.stormZoneT,g,vfx,{tick:0.1});
        shapeLine(vfx,zx,zy-24,1.7);
      }else if(spec&&spec.mode==='earthquake'){ // slam + fissura + aftershock atrasado
        detonateSpikes(g);
        lines.push({vfx,nova:true,x:O.x,y:O.y,r:12,maxR:range,life:.38,color:col});
        coneHit(O,ang,range,2.4,e=>strike(e));
        const zx=O.x+Math.cos(ang)*70,zy=O.y+Math.sin(ang)*70;
        addZone('fissure',zx,zy,range*0.95,spec.aftershockDelay+0.15,g,vfx);
        shapeLine(vfx,zx,zy-14,2.0,ang);shake=Math.max(shake,3.5);
        const vaal=!!spec.vaal;
        const shock=(delay,mul)=>after(delay,()=>{if(mode!=='playing')return;
          lines.push({vfx,nova:true,x:zx,y:zy,r:14,maxR:range*1.15,life:.4,color:'#ff8a3c'});
          shapeLine(vfx,zx,zy-18,2.2);impactSfx(spec,vfx);shake=Math.max(shake,4);
          aoeHit(zx,zy,range*1.15,g,spec.dmg*1.5*mul,{knock:2});});
        shock(spec.aftershockDelay,1);
        if(vaal){shock(spec.aftershockDelay+0.7,0.9);shock(spec.aftershockDelay+1.4,0.8);} // Vaal repete
      }else if(spec&&spec.mode==='tectonic'){ // fissuras de fogo; Endurance = fissura extra
        lines.push({vfx,nova:true,x:O.x,y:O.y,r:12,maxR:range,life:.38,color:col});
        coneHit(O,ang,range,1.6,e=>strike(e));
        let n=spec.fissures||3;
        if(P.charges.endurance>0){P.charges.endurance--;n+=2;
          floater(P.x,P.y-48,'🌋 Endurance consumida: +fissuras','#ff8a3c');}
        for(let i=0;i<n;i++){const a=ang+(i-(n-1)/2)*0.45,d=range*(0.65+i*0.22);
          const fx=O.x+Math.cos(a)*d,fy=O.y+Math.sin(a)*d;
          addZone('burning',fx,fy,88,2.6,g,vfx);
          after(0.12*i,()=>{if(mode!=='playing')return;
            lines.push({vfx,nova:true,x:fx,y:fy,r:8,maxR:92,life:.3,color:'#ff7a2a'});
            aoeHit(fx,fy,92,g,18,{element:'fire',ailment:45});});}
        shake=Math.max(shake,3.5);
      }else if(spec&&spec.mode==='ice-crash'){ // anéis de gelo em estágios crescentes
        for(let i=0;i<(spec.stagedRings||3);i++)after(i*0.16,()=>{if(mode!=='playing')return;
          const R=range*(0.62+i*0.34);
          lines.push({vfx,nova:true,x:O.x,y:O.y,r:12,maxR:R,life:.34,color:col});
          shapeLine(vfx,O.x,O.y-18,1.6+i*0.3);impactSfx(spec,vfx);
          aoeHit(O.x,O.y,R,g,spec.dmg*(1-i*0.18),{element:'cold',ailment:60});});
      }else if(spec&&spec.mode==='boneshatter'){ // Trauma em você: mais dano, você apanha
        lines.push({vfx,arc:true,x:O.x,y:O.y,r:range,ang,life:.24,color:col});
        let landed=false;
        coneHit(O,ang,range,1.15,e=>{strike(e,1+P.trauma*0.09);landed=true;});
        if(landed){P.trauma=Math.min(10,P.trauma+1);P.traumaT=4;
          P.hp=Math.max(1,P.hp-P.maxhp*0.006*P.trauma); // o custo do Trauma
          lines.push({vfx,nova:true,x:O.x,y:O.y,r:10,maxR:120+P.trauma*8,life:.32,color:col});
          aoeHit(O.x,O.y,120+P.trauma*8,g,13+P.trauma*2,{knock:1.2});
          floater(P.x,P.y-50,'🦴 Trauma ×'+P.trauma,'#ff7a7a');}
        shake=Math.max(shake,3);
      }else if(spec&&spec.mode==='pestilent'){ // golpe venenoso; morte espalha o veneno
        lines.push({vfx,arc:true,x:O.x,y:O.y,r:range,ang,life:.22,color:col});
        coneHit(O,ang,range,1.1,e=>{strike(e);
          e.ail=e.ail||{};e.ail.poison=e.ail.poison||[];
          e.ail.poison.push({dps:groupDamage(g,11),t:4});
          e.pestilent={t:5,group:g};});
        if(t)shapeLine(vfx,t.x,t.y-18,1.3,ang);
      }else if(spec&&spec.mode==='dominating'){ // strike que gera Sentinel ao matar
        lines.push({vfx,arc:true,x:O.x,y:O.y,r:range,ang,life:.22,color:col});
        coneHit(O,ang,range,1.1,e=>{strike(e);e.dominating={t:4,group:g};});
        if(t)shapeLine(vfx,t.x,t.y-20,1.4,ang);
      }else if(spec&&spec.mode==='holy-hammers'){ // slam + martelo do céu cascateando adiante
        lines.push({vfx,nova:true,x:O.x,y:O.y,r:12,maxR:range,life:.36,color:col});
        coneHit(O,ang,range,1.7,e=>strike(e));
        let steps=3;const side=P.charges.power>0; // Power Charge: martelos dos lados
        if(side)P.charges.power--;
        for(let i=1;i<=steps;i++){const hx=O.x+Math.cos(ang)*(70+i*105),hy=O.y+Math.sin(ang)*(70+i*105);
          const drops=[[hx,hy]];
          if(side){drops.push([hx+Math.cos(ang+1.57)*95,hy+Math.sin(ang+1.57)*95]);
            drops.push([hx+Math.cos(ang-1.57)*95,hy+Math.sin(ang-1.57)*95]);}
          drops.forEach(([dx2,dy2],j)=>after(0.16*i+j*0.05,()=>{if(mode!=='playing')return;
            shapeLine(vfx,dx2,dy2-34,1.9,-Math.PI/2);impactSfx(spec,vfx);
            lines.push({vfx,nova:true,x:dx2,y:dy2,r:10,maxR:96,life:.32,color:'#ffd94d'});
            aoeHit(dx2,dy2,96,g,20,{element:'lightning',ailment:40,knock:1});}));}
        shake=Math.max(shake,3);
      }else if(spec&&spec.mode==='wild'){ // strike + secundário elemental ALEATÓRIO
        lines.push({vfx,arc:true,x:O.x,y:O.y,r:range,ang,life:.22,color:col});
        coneHit(O,ang,range,1.1,e=>strike(e));
        const el=pick(['fire','cold','lightning']);
        floater(O.x,O.y-52,'✦ Wild: '+({fire:'FOGO',cold:'GELO',lightning:'RAIO'})[el],
          {fire:'#ff8a3c',cold:'#7fd8ff',lightning:'#ffe94d'}[el]);
        if(t&&el==='fire'){lines.push({vfx,nova:true,x:t.x,y:t.y,r:10,maxR:125,life:.34,color:'#ff7a2a'});
          aoeHit(t.x,t.y,125,g,20,{element:'fire',ailment:60});}
        else if(t&&el==='cold')for(let i=0;i<3;i++)
          fireProj(t.x,t.y-12,ang+(i-1)*0.3,600,{life:0.8,dmg:groupDamage(g,15),leech:0,element:'cold',color:'#7fd8ff'});
        else if(t)chainHitFrom(t,g,17,4,0.8,{element:'lightning',ailment:50});
      }else{ // arco/cone (Cleave, Ground Slam, Shield Crush, legado)
        const arcHalf=(spec&&spec.arcHalf)||1.25;
        lines.push({vfx,arc:true,x:O.x,y:O.y,r:range,ang,life:.22,color:col});
        coneHit(O,ang,range,arcHalf,e=>strike(e));
        shapeLine(vfx,O.x+Math.cos(ang)*range*0.72,O.y+Math.sin(ang)*range*0.72-10,1.35,ang);}
      if(t&&m.ancestral){ // Ancestral Call: golpes extras saltam nos vizinhos
        const seen=new Set([t]);
        for(let i=0;i<m.ancestral;i++){const nx=nearest(t.x,t.y,300,seen);if(!nx)break;seen.add(nx);
          lines.push({vfx,arc:true,x:nx.x,y:nx.y,r:range*0.8,ang:Math.atan2(nx.y-O.y,nx.x-O.x),life:.2,color:col});
          shapeLine(vfx,nx.x,nx.y-18,1.25,ang);hit(nx,baseDmg*0.85,{melee:true});}}
      if(t&&m.splash){ // Melee Splash: respingo ao redor do alvo
        lines.push({vfx,nova:true,x:t.x,y:t.y,r:8,maxR:m.splash,life:.28,color:col});
        grid.query(t.x,t.y,m.splash+44,o=>{if(o!==t&&o.hp>0&&dist2(t,o)<(m.splash+o.r)*(m.splash+o.r))
          hit(o,baseDmg*0.65,{melee:true});});}
      if(spec&&spec.fortify)P.fortifyT=spec.fortify; // Vigilant Strike
      if(P.battlemageT>0&&t&&!fromEntity){ // Battlemage's Cry: melee dispara magia ligada
        const linked=linkedGroupsOf(groups.find(x=>/Battlemage/.test(x.active))||g,
          x=>x.meta.tags.includes('Spell')&&!['aura','trigger','warcry','curse'].includes(x.behavior));
        if(linked.length)castGroup(linked[0],null,{triggered:true});
        else fireProj(O.x,O.y-24,ang,620,{life:0.9,dmg:groupDamage(g,16),leech:0,element:'lightning',color:'#c9a0ff'});}
      impactSfx(spec,vfx);
      burstFx(parts,PART_CAP,O.x+Math.cos(ang)*range*0.7,O.y+Math.sin(ang)*range*0.7,vfx,10,190);
      if(behavior==='melee-projectile'&&t){
        if(spec.lobCount){for(let i=0;i<spec.lobCount;i++){ // Molten Strike: magma cai em AoE
          const a=rnd(0,6.28),d=rnd(30,130),lx=t.x+Math.cos(a)*d,ly=t.y+Math.sin(a)*d;
          const dd=Math.hypot(lx-O.x,ly-O.y)||1;
          fireProj(O.x,O.y-24,Math.atan2(ly-O.y,lx-O.x),430,
            {life:dd/430,dmg:groupDamage(g,15),lobAoe:spec.lobAoe,leech:0});}}
        else{const n=spec.projCount+m.proj; // Frost Blades do alvo; Lightning Strike do jogador
          const px=spec.projFromTarget?t.x:O.x,py=spec.projFromTarget?t.y-10:O.y-10;
          for(let i=0;i<n;i++)fireProj(px,py,ang+(i-(n-1)/2)*(spec.projSpread||0.3),560,
            {life:0.85,dmg:groupDamage(g,14),leech:0});}}
      return cdOf(((spec&&spec.cd)||0.85)*(P.stance==='sand'?0.88:1));}
    case 'meteor': {const t=nearest(O.x,O.y,640);if(!t)return 0.7;
      const R=(96+9*g.level)*P.aoeMul*m.aoe;
      addZone('meteor',t.x,t.y,R,1.6*m.duration,g,vfx);
      lines.push({vfx,nova:true,x:t.x,y:t.y,r:10,maxR:R,life:.3,color:col});
      shapeLine(vfx,t.x,t.y-16,1.8);impactSfx(spec,vfx);
      grid.query(t.x,t.y,R+44,e=>{if(dist2(t,e)<(R+e.r)*(R+e.r))hit(e,22);});
      for(let i=0;i<m.cascade;i++){const a=i/Math.max(1,m.cascade)*6.283+0.9; // Spell Cascade
        const cx=t.x+Math.cos(a)*R*1.3,cy=t.y+Math.sin(a)*R*1.3;
        addZone('meteor',cx,cy,R*0.85,1.6*m.duration,g,vfx);
        lines.push({vfx,nova:true,x:cx,y:cy,r:10,maxR:R*0.85,life:.3,color:col});
        grid.query(cx,cy,R+44,e=>{if(dist2({x:cx,y:cy},e)<(R*0.85+e.r)*(R*0.85+e.r))hit(e,18);});}
      burstFx(parts,PART_CAP,t.x,t.y,vfx,16,230);
      return cdOf(1.7);}
    case 'beam': {const t=nearest(O.x,O.y,560);if(!t)return 0.5;
      lines.push({vfx,seed:rnd(0,9),x1:O.x,y1:O.y-8,x2:t.x,y2:t.y,life:.16,color:col,width:5});
      hit(t,15);
      if(m.chain>0){const nx=nearest(t.x,t.y,220,new Set([t]));
        if(nx){lines.push({x1:t.x,y1:t.y,x2:nx.x,y2:nx.y,life:.16,color:col});hit(nx,10);}}
      return cdOf(0.42);}
    case 'portal': { // Portal: saída da run, sem dano — pisar nele banca 75%
      if(zones.some(z=>z.kind==='portal'))return 4;
      const x=P.x-P.face*190,y=P.y+40;
      addZone('portal',x,y,52,spec.life,g,vfx,{tick:0.1});
      shapeLine(vfx,x,y-46,2.4);impactSfx(spec,vfx);
      floater(x,y-96,'🌀 Portal — pise pra sair (banca 75%)','#7fe0c8');
      return cdOf(spec.cd);}
    case 'offering': { // consome cadáver e buffa minions existentes — NÃO invoca
      const mine=minions.filter(x=>!x.dead&&x.kind!=='armament');
      if(!mine.length)return 0.7;
      const c=nearestCorpse(P.x,P.y,640);if(!c)return 0.6;
      corpses.splice(corpses.indexOf(c),1);
      lines.push({vfx,seed:rnd(0,9),x1:c.x,y1:c.y,x2:P.x,y2:P.y-24,life:.35,color:col});
      shapeLine(vfx,c.x,c.y-16,1.7);impactSfx(spec,vfx);
      for(const mn of mine){mn.offerT=spec.buffT;mn.offerKind=spec.offering;
        mn.hp=Math.min(mn.maxhp,mn.hp+mn.maxhp*0.15);
        shapeLine(vfx,mn.x,mn.y-36,1.1);}
      floater(P.x,P.y-50,'✦ '+g.active+' ('+mine.length+' minions)',col);
      return cdOf(spec.cd);}
    case 'absolution': { // raio em área marca; morte da marca invoca Sentinel (máx 3)
      const t=nearest(P.x,P.y,620);if(!t)return 0.5;
      lines.push({vfx,seed:rnd(0,9),x1:t.x,y1:t.y-220,x2:t.x,y2:t.y,life:.24,color:'#ffd94d',width:7});
      lines.push({vfx,nova:true,x:t.x,y:t.y,r:10,maxR:spec.aoe,life:.34,color:col});
      shapeLine(vfx,t.x,t.y-24,1.8);impactSfx(spec,vfx);
      grid.query(t.x,t.y,spec.aoe+48,e=>{if(e.hp>0&&dist2(t,e)<(spec.aoe+e.r)*(spec.aoe+e.r)){
        hit(e,spec.dmg,{element:'lightning',ailment:40});
        if(e.hp>0)e.absolution={t:spec.markT,group:g};}});
      return cdOf(spec.cd);}
    case 'brand': { // brand ANEXA num inimigo e ticka nele
      const mine=[];for(const e of enemies)if(e.brand&&e.brand.group===g)mine.push(e);
      if(mine.length>=(spec.cap||3))return 0.8;
      let t=null;grid.query(P.x,P.y,640,e=>{if(e.hp>0&&!e.brand&&(!t||e.maxhp>t.maxhp))t=e;});
      if(!t)return 0.6;
      t.brand={kind:spec.brand,t:6,tick:0.25,stage:1,group:g};
      lines.push({vfx,seed:rnd(0,9),x1:P.x,y1:P.y-30,x2:t.x,y2:t.y-34,life:.25,color:col});
      shapeLine(vfx,t.x,t.y-t.r-40,1.35);impactSfx(spec,vfx);
      return cdOf(spec.cd);}
    case 'brand-recall': { // recupera as brands: voltam e reanexam perto do jogador, renovadas
      const branded=enemies.filter(e=>e.brand&&e.hp>0);
      if(!branded.length)return 0.8;
      for(const e of branded){const bg=e.brand.group;
        lines.push({vfx:bg.vfx,seed:rnd(0,9),x1:e.x,y1:e.y-34,x2:P.x,y2:P.y-30,life:.3,color:bg.vfx.c1});
        e.brand.t=6;e.brand.tick=0.15;}
      shapeLine(vfx,P.x,P.y-40,1.5);impactSfx(spec,vfx);
      floater(P.x,P.y-52,'↩ Brand Recall ×'+branded.length,'#c9a0ff');
      return cdOf(spec.cd);}
    case 'retaliation': { // só utilizável após bloquear/esquivar (janela de 2s), cd próprio 3-5s
      if(P.retaliationT<=0)return 0.35;
      const t=nearest(P.x,P.y,620);if(!t)return 0.35;
      const ang=Math.atan2(t.y-P.y,t.x-P.x);
      impactSfx(spec,vfx);shake=Math.max(shake,3);
      if(spec.retal==='divine'){ // ondas de explosões expandindo
        for(let w=0;w<(spec.waves||3);w++)after(w*0.22,()=>{if(mode!=='playing')return;
          const R=90+w*70;
          lines.push({vfx,nova:true,x:P.x,y:P.y,r:12,maxR:R,life:.34,color:'#ffd94d'});
          aoeHit(P.x,P.y,R,g,spec.dmg,{element:'lightning',ailment:40});});
        shapeLine(vfx,P.x,P.y-36,1.9);}
      else if(spec.retal==='eviscerate'){ // duas ondas de força à frente
        lines.push({vfx,arc:true,x:P.x,y:P.y,r:150,ang,life:.24,color:col});
        coneHit(P,ang,160,1.1,e=>hit(e,spec.dmg));
        for(const da of[-0.22,0.22])fireProj(P.x,P.y-10,ang+da,540,
          {life:0.75,r:18,dmg:groupDamage(g,20),leech:0,pierce:99,bleedGuaranteed:true});
        shapeLine(vfx,P.x+Math.cos(ang)*70,P.y+Math.sin(ang)*70-14,1.6,ang);}
      else if(spec.retal==='glacial'||spec.retal==='shield-light'){ // cone frontal (gelo congela / luz + aliados)
        lines.push({vfx,cone:true,x:P.x,y:P.y-8,r:spec.range,ang,arcHalf:spec.arcHalf,seed:rnd(0,9),life:.3,color:col});
        coneHit(P,ang,spec.range,spec.arcHalf,e=>{hit(e,spec.dmg);
          if(spec.freezeGuaranteed){e.ail=e.ail||{};e.ail.freeze=Math.max(e.ail.freeze||0,e.boss?0.4:1.1);}});
        if(spec.allyWaves)for(const mn of minions.filter(x=>!x.dead).slice(0,4)){
          lines.push({vfx,seed:rnd(0,9),x1:mn.x,y1:mn.y-24,x2:t.x,y2:t.y,life:.25,color:'#ffd94d',width:4});
          hurtEnemy(t,groupDamage(g,12),false,{element:'lightning',gem:g.active,noRelic:true});}
        shapeLine(vfx,P.x+Math.cos(ang)*80,P.y+Math.sin(ang)*80-16,1.7,ang);}
      else if(spec.retal==='swordstorm'){ // chuva de lâminas à frente, acertos repetidos
        const cx=P.x+Math.cos(ang)*170,cy=P.y+Math.sin(ang)*170;
        for(let i=0;i<(spec.hits||4);i++)after(i*0.16,()=>{if(mode!=='playing')return;
          const hx=cx+rnd(-70,70),hy=cy+rnd(-55,55);
          shapeLine(vfx,hx,hy-30,1.5,Math.PI/2);impactSfx(spec,vfx);
          lines.push({vfx,nova:true,x:hx,y:hy,r:8,maxR:88,life:.26,color:col});
          aoeHit(hx,hy,88,g,spec.dmg,{});});}
      return cdOf(spec.cd);}
    case 'channel': {const ch=spec.channel;
      if(ch==='incinerate'){ // cone de chamas que cresce em estágios + onda final
        const t=nearest(P.x,P.y,560);if(!t)return 0.3;
        g._stage=Math.min(spec.stages||8,(g._stage||0)+1);
        const ang=Math.atan2(t.y-P.y,t.x-P.x),R=spec.range*(0.7+g._stage*0.06)*P.aoeMul*m.aoe;
        lines.push({vfx,cone:true,x:P.x,y:P.y-8,r:R,ang,arcHalf:spec.arcHalf,seed:rnd(0,9),life:0.3,color:col});
        coneHit(P,ang,R,spec.arcHalf,e=>hit(e,spec.dmg+g._stage*1.6,{element:'fire',ailment:30}));
        if(g._stage>=(spec.stages||8)){g._stage=0; // onda final ao liberar
          lines.push({vfx,nova:true,x:P.x,y:P.y,r:14,maxR:210,life:.36,color:'#ff7a2a'});
          aoeHit(P.x,P.y,210,g,26,{element:'fire',ailment:55});shake=Math.max(shake,2.5);}
        impactSfx(spec,vfx);return cdOf(spec.cd);}
      if(ch==='scorching'){ // feixe de fogo: DoT com stacks, NÃO é hit
        const t=nearest(P.x,P.y,spec.range);if(!t)return 0.3;
        lines.push({vfx,x1:P.x,y1:P.y-24,x2:t.x,y2:t.y-10,life:0.28,color:col,width:6});
        const sc=t.scorch=t.scorch||{stacks:0,t:0,group:g};
        sc.stacks=Math.min(8,sc.stacks+1);sc.t=2;sc.group=g;
        return cdOf(spec.cd);}
      if(ch==='wither'){ // stacks de Wither em área, sem dano direto
        const t=nearest(P.x,P.y,620);if(!t)return 0.4;
        lines.push({vfx,nova:true,x:t.x,y:t.y,r:10,maxR:spec.r,life:.4,color:'#b78bff'});
        shapeLine(vfx,t.x,t.y-20,1.6);
        grid.query(t.x,t.y,spec.r,e=>{if(e.hp>0&&dist2(t,e)<spec.r*spec.r)applyWither(e,2,g);});
        return cdOf(spec.cd);}
      if(ch==='storm-burst'){ // orbes acumulam e explodem ao soltar
        g._orbs=(g._orbs||0)+1;
        if(g._orbs>=(spec.maxOrbs||7)){const n=g._orbs;g._orbs=0;
          const targets=[];grid.query(P.x,P.y,560,e=>{if(e.hp>0)targets.push(e);});
          targets.sort((a,b)=>dist2(P,a)-dist2(P,b));
          for(let i=0;i<n;i++){const e=targets[i%Math.max(1,targets.length)];
            const x=e?e.x:P.x+rnd(-160,160),y=e?e.y:P.y+rnd(-160,160);
            after(i*0.07,()=>{if(mode!=='playing')return;
              lines.push({vfx,nova:true,x,y,r:10,maxR:spec.aoe,life:.32,color:col});
              shapeLine(vfx,x,y-18,1.6);impactSfx(spec,vfx);
              aoeHit(x,y,spec.aoe,g,spec.dmg,{element:'lightning',ailment:45});});}}
        return cdOf(spec.cd);}
      if(ch==='flameblast'){ // círculo CRESCENTE no alvo; solta no estágio máximo
        const t=nearest(P.x,P.y,640);if(!t){g._stage=0;return 0.4;}
        g._stage=(g._stage||0)+1;
        const R=(spec.r+g._stage*26)*P.aoeMul*m.aoe*(spec.vaal?1.5:1);
        lines.push({vfx,nova:true,x:t.x,y:t.y,r:R*0.7,maxR:R,life:.32,color:col});
        shapeLine(vfx,t.x,t.y-20,1.2+g._stage*0.22);
        if(g._stage>=(spec.vaal?1:spec.stages)){g._stage=0; // descarga proporcional
          lines.push({vfx,nova:true,x:t.x,y:t.y,r:16,maxR:R,life:.44,color:'#ff5a2a'});
          burstFx(parts,PART_CAP,t.x,t.y,vfx,26,300);impactSfx(spec,vfx);shake=Math.max(shake,4);
          aoeHit(t.x,t.y,R,g,spec.dmg*2.6,{element:'fire',ailment:70});}
        return cdOf(spec.cd);}
      if(ch==='divine-ire'){ // feixe canalizado ganha stages e SOLTA onda
        const t=nearest(P.x,P.y,spec.range);if(!t){g._stage=0;return 0.35;}
        g._stage=Math.min(spec.stages,(g._stage||0)+1);
        lines.push({vfx,x1:P.x,y1:P.y-28,x2:t.x,y2:t.y-12,life:.24,color:col,width:4+g._stage*0.5});
        hit(t,spec.dmg,{element:'lightning',ailment:30});
        if(g._stage>=spec.stages){g._stage=0;const ang=Math.atan2(t.y-P.y,t.x-P.x);
          lines.push({vfx,cone:true,x:P.x,y:P.y-10,r:430,ang,arcHalf:0.5,seed:rnd(0,9),life:.36,color:'#ffd94d'});
          shapeLine(vfx,P.x+Math.cos(ang)*180,P.y+Math.sin(ang)*180-16,2.2,ang);
          impactSfx(spec,vfx);shake=Math.max(shake,3);
          coneHit(P,ang,430,0.5,e=>hurtEnemy(e,groupDamage(g,34),false,{element:'lightning',ailment:55}));}
        return cdOf(spec.cd);}
      if(ch==='winter-orb'){ // orbe orbital que ATIRA; stages decaem sem canalizar
        const wo=P.winterOrb=P.winterOrb||{stages:0,t:0,group:g,tick:0.2};
        wo.stages=Math.min(spec.stages,wo.stages+1);wo.t=4;wo.group=g;
        shapeLine(vfx,P.x,P.y-64,1.3+wo.stages*0.12);impactSfx(spec,vfx);
        return cdOf(spec.cd);}
      if(ch==='stormbind'){ // coloca runas; ao encher, raios caem em cadeia nelas
        const t=nearest(P.x,P.y,620);if(!t)return 0.4;
        g._runes=g._runes||[];
        const rx=t.x+rnd(-130,130),ry=t.y+rnd(-95,95);
        g._runes.push({x:rx,y:ry});
        addZone('rune',rx,ry,72,2.2,g,vfx);
        shapeLine(vfx,rx,ry-16,1.25);
        if(g._runes.length>=(spec.runes||5)){const runes=g._runes;g._runes=[];
          runes.forEach((rn,i)=>after(i*0.13,()=>{if(mode!=='playing')return;
            lines.push({vfx,seed:rnd(0,9),x1:rn.x,y1:rn.y-230,x2:rn.x,y2:rn.y,life:.22,color:'#ffe94d',width:7});
            lines.push({vfx,nova:true,x:rn.x,y:rn.y,r:10,maxR:118,life:.34,color:col});
            impactSfx(spec,vfx);
            aoeHit(rn.x,rn.y,118,g,spec.dmg,{element:'lightning',ailment:55});
            const nx=runes[i+1];
            if(nx)lines.push({vfx,seed:rnd(0,9),x1:rn.x,y1:rn.y-20,x2:nx.x,y2:nx.y-20,life:.2,color:'#a8d8ff',width:4});}));}
        return cdOf(spec.cd);}
      if(ch==='blade-flurry'){ // golpes rápidos canalizando; soltar = lâminas voam
        const t=nearest(P.x,P.y,460);if(!t){g._stage=0;return 0.35;}
        g._stage=(g._stage||0)+1;
        const ang=Math.atan2(t.y-P.y,t.x-P.x);
        lines.push({vfx,arc:true,x:P.x,y:P.y,r:spec.range,ang:ang+(g._stage%2?0.5:-0.5),life:.16,color:col});
        coneHit(P,ang,spec.range,1.15,e=>hit(e,spec.dmg));
        impactSfx(spec,vfx);
        if(g._stage>=(spec.vaal?3:spec.stages)){const n=g._stage;g._stage=0;
          for(let i=0;i<n;i++){const tt=nearest(P.x,P.y,620);
            fireProj(P.x,P.y-16,tt?Math.atan2(tt.y-P.y,tt.x-P.x)+(i-(n-1)/2)*0.16:ang,640,
              {life:0.85,dmg:groupDamage(g,15),leech:0});}}
        return cdOf(spec.cd);}
      if(ch==='scourge'||ch==='snipe'){ // carga em estágios -> flecha carregada
        const t=nearest(P.x,P.y,680);if(!t){g._stage=0;return 0.4;}
        g._stage=(g._stage||0)+1;
        shapeLine(vfx,P.x,P.y-44,0.9+g._stage*0.22,-Math.PI/2);
        if(g._stage>=spec.stages){const st=g._stage;g._stage=0;
          const ang=Math.atan2(t.y-P.y,t.x-P.x);
          impactSfx(spec,vfx);
          if(ch==='snipe')fireProj(P.x,P.y-14,ang,820,{life:1.1,r:8,pierce:99,
            dmg:groupDamage(g,spec.dmg*(1+st*0.35)),leech:0,critC:critC+st*18});
          else fireProj(P.x,P.y-14,ang,700,{life:1.05,r:9,pierce:99,
            dmg:groupDamage(g,spec.dmg*(1+st*0.25)),leech:0,element:'chaos',
            thornPods:true,podDmg:groupDamage(g,9+st*2)});}
        return cdOf(spec.cd);}
      return 0.5;}
    case 'player-aura': { // Blade Vortex orbita / Righteous Fire queima ao redor (e o jogador)
      if(spec.kind==='blade-vortex'){
        P.bladeVortex.stacks=Math.min(spec.maxStacks,P.bladeVortex.stacks+2);
        P.bladeVortex.t=4;P.bladeVortex.group=g;
        lines.push({vfx,arc:true,x:P.x,y:P.y,r:spec.r,ang:0,life:.3,color:col});
        impactSfx(spec,vfx);return cdOf(spec.cd);}
      if(spec.kind==='plague'){ // infecta VOCÊ: acumula e irradia ao reativar
        const pl=P.plague;pl.group=g;
        if(!pl.active){pl.active=true;pl.t=4;pl.tick=0.1;
          floater(P.x,P.y-54,'☣ Plague Bearer irradiando ('+pl.stacks+')','#9fe870');}
        else pl.t=4;
        lines.push({vfx,nova:true,x:P.x,y:P.y,r:14,maxR:spec.r,life:.4,color:'#9fe870'});
        shapeLine(vfx,P.x,P.y-36,1.8);impactSfx(spec,vfx);
        return cdOf(spec.cd);}
      P.rfT=5;P.rfGroup=g;
      lines.push({vfx,nova:true,x:P.x,y:P.y,r:14,maxR:spec.r,life:.4,color:'#ff5a2a'});
      shapeLine(vfx,P.x,P.y-34,1.9);impactSfx(spec,vfx);
      floater(P.x,P.y-52,'🔥 Righteous Fire','#ff8a3c');
      return cdOf(spec.cd);}
    case 'cone': { // Flame Surge: onda em leque, mais contra queimando
      const t=nearest(P.x,P.y,560);if(!t)return 0.4;
      const ang=Math.atan2(t.y-P.y,t.x-P.x),R=spec.range*P.aoeMul*m.aoe;
      lines.push({vfx,cone:true,x:P.x,y:P.y-8,r:R,ang,arcHalf:spec.arcHalf,seed:rnd(0,9),life:.3,color:col});
      coneHit(P,ang,R,spec.arcHalf,e=>hit(e,spec.dmg*
        (e.ail&&e.ail.ignite&&e.ail.ignite.t>0?(spec.bonusVsBurning||1.5):1),{element:'fire',ailment:45}));
      shapeLine(vfx,P.x+Math.cos(ang)*110,P.y+Math.sin(ang)*110-14,1.7,ang);
      impactSfx(spec,vfx);return cdOf(spec.cd);}
    case 'instant-chain': { // Arc/Exsanguinate: instantâneo encadeando, sem projétil
      const t=nearest(P.x,P.y,620);if(!t)return 0.45;
      lines.push({vfx,seed:rnd(0,9),x1:P.x,y1:P.y-28,x2:t.x,y2:t.y-14,life:.18,color:col,width:5});
      chainHitFrom(t,g,19,(spec.chains||4)+m.chain,spec.chainFrac||0.85,
        {dot:spec.dot,ailment:45});
      impactSfx(spec,vfx);return cdOf(spec.cd);}
    case 'rain': { // chuva do céu sobre a área (identidade por rainKind)
      const t=nearest(P.x,P.y,640);if(!t)return 0.5;
      const cx=t.x,cy=t.y,kind=spec.rainKind;
      const stuck=[]; // Conflagration: flechas fincadas explodem em cadeia
      for(let i=0;i<(spec.arrows||8);i++)after(i*0.07,()=>{if(mode!=='playing')return;
        let x=cx+rnd(-spec.r,spec.r)*0.8,y=cy+rnd(-spec.r,spec.r)*0.6;
        if(kind==='kinetic'){const tt=nearest(cx,cy,420); // mira inimigos, marcador antes
          if(tt){x=tt.x+rnd(-36,36);y=tt.y+rnd(-28,28);}
          lines.push({vfx,nova:true,x,y,r:6,maxR:46,life:.22,color:col});}
        lines.push({vfx,seed:rnd(0,9),x1:x-40,y1:y-190,x2:x,y2:y,life:.16,color:col,width:3});
        shapeLine(vfx,x,y-8,0.95,Math.PI/2);
        aoeHit(x,y,kind==='blast'?78:62,g,spec.dmg,
          {element:kind==='blast'||kind==='firestorm'||kind==='conflagration'?'fire':
            kind==='storm'||kind==='kinetic'?'lightning':g.element.name,
           ailment:spec.pods?40:kind?45:15});
        if(spec.pods&&i%2===0)addZone('toxic',x,y,74,spec.podT,g,vfx);
        if(kind==='firestorm'&&i%3===0)addZone('burning',x,y,86,2.8,g,vfx);
        if(kind==='bladefall')addZone('bladesGround',x,y,66,3.2,g,vfx); // lâminas p/ Blade Blast
        if(kind==='conflagration'){stuck.push({x,y});
          if(stuck.length>2){const prev=stuck[stuck.length-3]; // cadeia de explosões
            lines.push({vfx,nova:true,x:prev.x,y:prev.y,r:10,maxR:105,life:.34,color:'#ff5a2a'});
            aoeHit(prev.x,prev.y,105,g,17,{element:'fire',ailment:55});}}});
      if(kind==='storm')addZone('stormground',cx,cy,150,3.2,g,vfx,{tick:0.1}); // tempestade no chão
      if(spec.vaal)addZone('burning',cx,cy,190,4,g,vfx); // Vaal Firestorm
      impactSfx(spec,vfx);return cdOf(spec.cd);}
    case 'kinetic': { // projéteis cinéticos flutuantes disparam em sequência
      P.kinetic.n=Math.min(8,P.kinetic.n+(spec.orbs||5));P.kinetic.group=g;P.kinetic.t=0.1;
      shapeLine(vfx,P.x,P.y-44,1.5);impactSfx(spec,vfx);
      return cdOf(spec.cd);}
    case 'volatile': { // cadáveres viram orbes de fogo teleguiados
      let made=0;
      for(let i=0;i<(spec.corpses||3);i++){const c=nearestCorpse(P.x,P.y,640);if(!c)break;
        corpses.splice(corpses.indexOf(c),1);made++;
        const t=nearest(c.x,c.y,700);
        fireProj(c.x,c.y-14,t?Math.atan2(t.y-c.y,t.x-c.x):rnd(0,6.28),430,
          {life:2.2,dmg:groupDamage(g,spec.dmg),leech:0,homing:t,lobAoe:spec.aoe});
        shapeLine(vfx,c.x,c.y-20,1.4);}
      if(!made)return 0.6;
      impactSfx(spec,vfx);return cdOf(spec.cd);}
    case 'manabond': { // X elétrico: dano pela mana faltante, alcance pela restante
      const t=nearest(P.x,P.y,620);if(!t)return 0.5;
      const manaFrac=P.mana/Math.max(1,P.maxmana*(1-P.reserve));
      const arm=120+170*manaFrac,dmgMul=0.7+(1-manaFrac)*1.1;
      for(const a of[0.78,2.36,3.93,5.5])
        lines.push({vfx,seed:rnd(0,9),x1:t.x,y1:t.y,x2:t.x+Math.cos(a)*arm,y2:t.y+Math.sin(a)*arm,life:.3,color:col,width:6});
      shapeLine(vfx,t.x,t.y-20,1.9);impactSfx(spec,vfx);
      grid.query(t.x,t.y,arm,e=>{if(e.hp<=0)return;
        const dx=Math.abs(e.x-t.x),dy=Math.abs(e.y-t.y);
        if(Math.abs(dx-dy)<46&&Math.hypot(dx,dy)<arm)hit(e,spec.dmg*dmgMul,{element:'lightning',ailment:45});});
      return cdOf(spec.cd);}
    case 'storm-call': { // marcas no chão, relâmpagos caem com atraso (empilha)
      const t=nearest(P.x,P.y,640);if(!t)return 0.5;
      for(let i=0;i<(spec.marks||3);i++){const x=t.x+rnd(-120,120),y=t.y+rnd(-90,90);
        lines.push({vfx,nova:true,x,y,r:8,maxR:spec.aoe,life:spec.delay,color:col});
        after(spec.delay+i*0.12,()=>{if(mode!=='playing')return;
          lines.push({vfx,seed:rnd(0,9),x1:x,y1:y-230,x2:x,y2:y,life:.22,color:'#a8d8ff',width:7});
          lines.push({vfx,nova:true,x,y,r:10,maxR:spec.aoe,life:.34,color:col});
          shapeLine(vfx,x,y-18,1.8);impactSfx(spec,vfx);shake=Math.max(shake,2.5);
          aoeHit(x,y,spec.aoe,g,spec.dmg,{element:'lightning',ailment:50});});}
      return cdOf(spec.cd);}
    case 'voltaxic': { // carga espera e libera nova ao redor; mortos explodem na janela
      P.voltaxicT=spec.delay+0.6;
      shapeLine(vfx,P.x,P.y-40,1.5);impactSfx(spec,vfx);
      after(spec.delay,()=>{if(mode!=='playing')return;
        lines.push({vfx,nova:true,x:P.x,y:P.y,r:14,maxR:spec.r,life:.4,color:col});
        shapeLine(vfx,P.x,P.y-30,2.1);impactSfx(spec,vfx);shake=Math.max(shake,3);
        aoeHit(P.x,P.y,spec.r,g,spec.dmg,{element:'lightning',ailment:50});});
      return cdOf(spec.cd);}
    case 'blade-blast': { // detona lâminas: stacks do Vortex / zonas de Blade Trap
      let fuel=0;
      if(P.bladeVortex.stacks>0){fuel+=P.bladeVortex.stacks;P.bladeVortex.stacks=0;P.bladeVortex.t=0;}
      for(const z of zones)if((z.kind==='bladeTrap'||z.kind==='bladesGround')&&z.life>0){z.life=0;fuel+=4;
        lines.push({vfx:z.vfx,nova:true,x:z.x,y:z.y,r:10,maxR:z.r,life:.32,color:col});
        aoeHit(z.x,z.y,z.r,g,22,{});}
      const t=nearest(P.x,P.y,620);const x=fuel>0?P.x:(t?t.x:P.x),y=fuel>0?P.y:(t?t.y:P.y);
      lines.push({vfx,nova:true,x,y,r:12,maxR:spec.aoe,life:.36,color:col});
      shapeLine(vfx,x,y-20,2.0);impactSfx(spec,vfx);shake=Math.max(shake,3);
      aoeHit(x,y,spec.aoe,g,spec.dmg*(1+fuel*0.12),{knock:1});
      return cdOf(spec.cd);}
    case 'cold-snap': { // explosão de gelo + chão gelado; consome Frenzy p/ ignorar cd
      const t=nearest(P.x,P.y,620);if(!t)return 0.5;
      lines.push({vfx,nova:true,x:t.x,y:t.y,r:10,maxR:spec.aoe,life:.34,color:col});
      shapeLine(vfx,t.x,t.y-18,1.9);impactSfx(spec,vfx);
      aoeHit(t.x,t.y,spec.aoe,g,spec.dmg,{element:'cold',ailment:65});
      addZone('frostground',t.x,t.y,spec.aoe*0.85,spec.groundT,g,vfx);
      let cd=spec.cd;
      if(P.charges.frenzy>0){P.charges.frenzy--;cd=0.7;}
      return cdOf(cd);}
    case 'desecrate': { // cria cadáveres, sem dano direto
      const t=nearest(P.x,P.y,620);const cx=t?t.x:P.x+120,cy=t?t.y:P.y;
      for(let i=0;i<(spec.corpses||5);i++)
        if(corpses.length<44)corpses.push({x:cx+rnd(-110,110),y:cy+rnd(-80,80),
          maxhp:120,r:15,life:16,seed:rnd(0,6.28)});
      lines.push({vfx,nova:true,x:cx,y:cy,r:10,maxR:140,life:.4,color:col});
      shapeLine(vfx,cx,cy-18,1.8);impactSfx(spec,vfx);
      floater(cx,cy-60,'☠ cadáveres','#9fe870');
      return cdOf(spec.cd);}
    case 'buff': { // buff sem projétil (Corrupting/Galvanic/Energy Blade/Petrified/Berserk)
      if(spec.buff==='corrupting')P.corruptingT=spec.life;
      if(spec.buff==='galvanic'){P.galvanicT=spec.life;P.galvanicGroup=g;}
      if(spec.buff==='energy-blade'){P.energyBladeT=spec.life; // espadas viram lâminas de energia
        if(P.maxes>0)P.es=Math.max(0,P.es-P.maxes*0.25); // sacrifica ES
        floater(P.x,P.y-54,'⚡ Energy Blade','#5ac8ff');}
      if(spec.buff==='petrified'){P.petrifiedT=spec.life;
        floater(P.x,P.y-54,'🩸 Petrified Blood (low-life)','#ff7a7a');}
      if(spec.buff==='berserk'){ // consome Rage acelerando
        if((P.rage||0)<5)return 0.5; // sem Rage, sem Berserk
        P.berserkT=Math.min(8,2+P.rage*0.25);
        floater(P.x,P.y-54,'😤 BERSERK','#ff5a3c');}
      shapeLine(vfx,P.x,P.y-34,1.7);impactSfx(spec,vfx);
      lines.push({vfx,nova:true,x:P.x,y:P.y,r:10,maxR:80,life:.35,color:col});
      floater(P.x,P.y-50,'✦ '+g.active,col);
      return cdOf(spec.cd);}
    case 'trigger': { // Automation/Spellslinger/Autoexertion: dispara o LIGADO, sem projétil próprio
      if(opts.triggered)return 0.5;
      const wantWarcry=spec.triggerKind==='warcry';
      let linked=linkedGroupsOf(g,x=>wantWarcry?x.behavior==='warcry':
        x.meta.tags.includes('Spell')&&!['aura','trigger','warcry','curse','banner'].includes(x.behavior));
      if(!linked.length)linked=groups.filter(x=>x!==g&&(wantWarcry?x.behavior==='warcry':
        x.meta.tags.includes('Spell')&&!['aura','trigger','warcry','curse','banner'].includes(x.behavior)));
      shapeLine(vfx,P.x,P.y-42,1.4);impactSfx(spec,vfx);
      if(linked.length)for(const lg of linked.slice(0,3)){
        lines.push({vfx,seed:rnd(0,9),x1:P.x,y1:P.y-36,x2:P.x+rnd(-60,60),y2:P.y-70,life:.2,color:col,width:3});
        castGroup(lg,null,{triggered:true});}
      else if(wantWarcry){P.exert={n:2,mul:1.45,t:8}; // sem warcry ligado: exert (survivors)
        floater(P.x,P.y-52,'⚙ Autoexertion (sem warcry ligado)','#ff8a3c');}
      else{const t=nearest(P.x,P.y,620); // sem magia ligada: disparo da varinha
        if(t)fireProj(P.x,P.y-20,Math.atan2(t.y-P.y,t.x-P.x),640,
          {life:0.9,dmg:groupDamage(g,14),leech:0,color:col});}
      return cdOf(spec.cd);}
    case 'link': { // feixe num aliado (minion mais forte); sem aliado, efeito reduzido em você
      const ally=minions.filter(x=>!x.dead&&!x.invuln).sort((a,b)=>b.maxhp-a.maxhp)[0]||null;
      P.link={kind:spec.linkKind,t:spec.life,group:g,target:ally};P.linkTick=0.2;
      shapeLine(vfx,P.x,P.y-42,1.5);impactSfx(spec,vfx);
      if(ally){lines.push({vfx,x1:P.x,y1:P.y-30,x2:ally.x,y2:ally.y-24,life:.4,color:col,width:5});
        shapeLine(vfx,ally.x,ally.y-44,1.3);
        floater(ally.x,ally.y-62,'🔗 '+g.active,col);}
      else floater(P.x,P.y-54,'🔗 '+g.active+' (sem aliado: efeito em você)',col);
      return cdOf(spec.cd);}
    case 'convocation': { // recolhe minions existentes — NÃO invoca
      const mine=minions.filter(x=>!x.dead&&!x.invuln);
      if(!mine.length)return 0.7;
      mine.forEach((mn,i)=>{const a=i/Math.max(1,mine.length)*6.283;
        lines.push({vfx,seed:rnd(0,9),x1:mn.x,y1:mn.y-20,x2:P.x,y2:P.y-24,life:.3,color:col,width:3});
        mn.x=P.x+Math.cos(a)*72;mn.y=P.y+Math.sin(a)*56;mn.convT=spec.minionRegenT;
        shapeLine(vfx,mn.x,mn.y-36,1.1);});
      lines.push({vfx,nova:true,x:P.x,y:P.y,r:12,maxR:130,life:.38,color:col});
      shapeLine(vfx,P.x,P.y-40,1.7);impactSfx(spec,vfx);
      floater(P.x,P.y-56,'✦ Convocation ×'+mine.length,'#a8e6ff');
      return cdOf(spec.cd);}
    case 'dark-pact': { // sacrifica vida de um minion (ou sua) por explosão de caos em cadeia
      const mine=minions.filter(x=>!x.dead&&!x.invuln);
      const sources=mine.length?mine.slice(0,4):[P];
      for(const src of sources){
        if(src!==P)src.hp-=src.maxhp*0.14;else P.hp=Math.max(1,P.hp-P.maxhp*0.06);
        lines.push({vfx,nova:true,x:src.x,y:src.y,r:12,maxR:spec.aoe,life:.36,color:'#b78bff'});
        shapeLine(vfx,src.x,src.y-24,1.8);
        aoeHit(src.x,src.y,spec.aoe,g,spec.dmg,{element:'chaos',ailment:40});}
      impactSfx(spec,vfx);shake=Math.max(shake,2.5);
      return cdOf(spec.cd);}
    case 'bane': { // DoT de caos que aplica as maldições ligadas e espalha ao matar
      const t=nearest(P.x,P.y,640);if(!t)return 0.5;
      const curses=linkedGroupsOf(g,x=>x.behavior==='curse');
      const curseName=curses.length?curses[0].active:'Despair';
      const curseGroup=curses.length?curses[0]:g;
      lines.push({vfx,nova:true,x:t.x,y:t.y,r:12,maxR:spec.r,life:.38,color:'#b78bff'});
      shapeLine(vfx,t.x,t.y-24,1.9);impactSfx(spec,vfx);
      grid.query(t.x,t.y,spec.r+48,e=>{if(e.hp>0&&dist2(t,e)<(spec.r+e.r)*(spec.r+e.r)){
        hit(e,spec.dmg,{element:'chaos',ailment:35});
        e.bane={dps:groupDamage(g,spec.dotDps),t:spec.duration,group:g};
        e.curse={name:curseName,t:6,group:curseGroup,icon:'☠',color:'#b78bff'};}});
      return cdOf(spec.cd);}
    case 'hexblast': { // explode; em amaldiçoado REMOVE a maldição por dano muito maior
      let t=null;grid.query(P.x,P.y,660,e=>{if(e.hp>0&&e.curse&&e.curse.t>0&&(!t||e.maxhp>t.maxhp))t=e;});
      if(!t)t=nearest(P.x,P.y,640);if(!t)return 0.5;
      const cursed=!!(t.curse&&t.curse.t>0);
      if(cursed)t.curse=null; // consome a maldição
      const R=spec.aoe*(cursed?1.35:1);
      lines.push({vfx,nova:true,x:t.x,y:t.y,r:12,maxR:R,life:.4,color:'#b78bff'});
      shapeLine(vfx,t.x,t.y-26,cursed?2.3:1.7);impactSfx(spec,vfx);shake=Math.max(shake,cursed?4:2.5);
      aoeHit(t.x,t.y,R,g,spec.dmg*(cursed?spec.cursedMul:1),{element:'chaos',ailment:45});
      if(cursed)floater(t.x,t.y-t.r-44,'💥 Hexblast (maldição consumida)','#c9a0ff');
      return cdOf(spec.cd);}
    case 'lance': { // Crackling Lance: linha estreita; parado = Intensify
      const t=nearest(P.x,P.y,spec.range);if(!t)return 0.4;
      g._intensify=P.moving<0.25?Math.min(3,(g._intensify||0)+1):0;
      const ang=Math.atan2(t.y-P.y,t.x-P.x),R=spec.range*(1-g._intensify*0.12);
      lines.push({vfx,x1:P.x,y1:P.y-26,x2:P.x+Math.cos(ang)*R,y2:P.y+Math.sin(ang)*R,life:.2,color:col,width:5+g._intensify*2});
      shapeLine(vfx,t.x,t.y-18,1.4,ang);impactSfx(spec,vfx);
      coneHit(P,ang,R,0.16-g._intensify*0.03,e=>hit(e,spec.dmg*(1+g._intensify*0.35),
        {element:'lightning',ailment:50}));
      return cdOf(spec.cd);}
    case 'cascade': { // Glacial Cascade: espinhos de gelo emergindo em linha
      const t=nearest(P.x,P.y,620);if(!t)return 0.45;
      const ang=Math.atan2(t.y-P.y,t.x-P.x);
      for(let i=1;i<=(spec.spikes||6);i++){const sx=P.x+Math.cos(ang)*spec.range*i/spec.spikes,
          sy=P.y+Math.sin(ang)*spec.range*i/spec.spikes;
        after(i*0.07,()=>{if(mode!=='playing')return;
          shapeLine(vfx,sx,sy-14,1.5,-Math.PI/2);impactSfx(spec,vfx);
          lines.push({vfx,nova:true,x:sx,y:sy,r:8,maxR:88,life:.3,color:col});
          aoeHit(sx,sy,88,g,spec.dmg*(i===spec.spikes?1.5:1),{element:'cold',ailment:55});});}
      return cdOf(spec.cd);}
    case 'conduit': { // Lightning Conduit: raios só em shocked, removendo o shock
      const shocked=[];grid.query(P.x,P.y,560,e=>{
        if(e.hp>0&&e.ail&&e.ail.shock&&e.ail.shock.t>0)shocked.push(e);});
      if(!shocked.length)return 0.45; // sem shock, sem raio
      shocked.slice(0,6).forEach((e,i)=>after(i*0.08,()=>{if(mode!=='playing'||e.hp<=0)return;
        e.ail.shock=null; // remove o shock
        lines.push({vfx,seed:rnd(0,9),x1:e.x,y1:e.y-220,x2:e.x,y2:e.y,life:.22,color:'#ffe94d',width:6});
        shapeLine(vfx,e.x,e.y-22,1.6);impactSfx(spec,vfx);
        hurtEnemy(e,groupDamage(g,spec.dmg),false,{element:'lightning',ailment:40});}));
      return cdOf(spec.cd);}
    case 'divine-blast': { // implosão que fica e explode MAIOR depois
      const t=nearest(P.x,P.y,640);if(!t)return 0.5;
      lines.push({vfx,x1:P.x,y1:P.y-30,x2:t.x,y2:t.y-16,life:.25,color:'#ffd94d',width:6});
      shapeLine(vfx,t.x,t.y-24,1.7);impactSfx(spec,vfx);
      aoeHit(t.x,t.y,spec.aoe,g,spec.dmg,{element:'fire',ailment:35});
      const ox=t.x,oy=t.y;
      addZone('divineOrb',ox,oy,64,spec.delay+0.1,g,vfx,{explodeT:spec.delay});
      after(spec.delay,()=>{if(mode!=='playing')return;
        lines.push({vfx,nova:true,x:ox,y:oy,r:14,maxR:spec.aoe*1.6,life:.42,color:'#ffd94d'});
        shapeLine(vfx,ox,oy-26,2.3);impactSfx(spec,vfx);shake=Math.max(shake,3.5);
        aoeHit(ox,oy,spec.aoe*1.6,g,spec.dmg*1.8,{element:'fire',ailment:50});});
      return cdOf(spec.cd);}
    case 'rage-vortex': { // machado-vórtice que viaja; consome Rage p/ durar
      const t=nearest(P.x,P.y,640);if(!t)return 0.5;
      const rageUsed=Math.min(10,P.rage||0);P.rage=(P.rage||0)-rageUsed;
      const ang=Math.atan2(t.y-P.y,t.x-P.x);
      addZone('rageVortex',P.x+Math.cos(ang)*60,P.y+Math.sin(ang)*60,spec.r,
        spec.zoneT+rageUsed*0.18,g,vfx,{tick:0.1,vx:Math.cos(ang)*150,vy:Math.sin(ang)*150});
      shapeLine(vfx,P.x+Math.cos(ang)*70,P.y+Math.sin(ang)*70-20,1.8,ang);
      impactSfx(spec,vfx);
      return cdOf(spec.cd);}
    case 'reap': { // foice de sangue em arco + DoT + Blood Charges
      const t=nearest(P.x,P.y,560);if(!t)return 0.45;
      const ang=Math.atan2(t.y-P.y,t.x-P.x);
      lines.push({vfx,arc:true,x:P.x,y:P.y,r:spec.range,ang,life:.26,color:'#ff5a3c'});
      shapeLine(vfx,P.x+Math.cos(ang)*spec.range*0.75,P.y+Math.sin(ang)*spec.range*0.75-14,1.7,ang);
      impactSfx(spec,vfx);
      let landed=false;
      coneHit(P,ang,spec.range,spec.arcHalf,e=>{landed=true;hit(e,spec.dmg);
        e.ail=e.ail||{};e.ail.bleed={dps:groupDamage(g,11),t:5};});
      if(landed)P.bloodCharges=Math.min(5,(P.bloodCharges||0)+(spec.vaal?2:1));
      return cdOf(spec.cd);}
    case 'discharge': { // consome TODAS as charges, nova conforme os tipos
      const total=P.charges.frenzy+P.charges.power+P.charges.endurance;
      const kinds=[P.charges.frenzy?'cold':null,P.charges.power?'lightning':null,
        P.charges.endurance?'fire':null].filter(Boolean);
      P.charges.frenzy=P.charges.power=P.charges.endurance=0; // consome tudo
      const R=spec.r*(1+total*0.07)*P.aoeMul*m.aoe;
      lines.push({vfx,nova:true,x:P.x,y:P.y,r:16,maxR:R,life:.44,color:col});
      shapeLine(vfx,P.x,P.y-34,2.2);impactSfx(spec,vfx);shake=Math.max(shake,4);
      const els=kinds.length?kinds:['fire','cold','lightning'];
      els.forEach((el,i)=>after(i*0.09,()=>{if(mode!=='playing')return;
        lines.push({vfx,nova:true,x:P.x,y:P.y,r:14,maxR:R*(1-i*0.14),life:.38,
          color:{fire:'#ff7a2a',cold:'#7fd8ff',lightning:'#ffe94d'}[el]});
        aoeHit(P.x,P.y,R,g,spec.dmg*(0.7+total*0.22)/els.length*1.6,{element:el,ailment:60});}));
      floater(P.x,P.y-58,'⚡ Discharge ×'+total+' charges','#ffe94d');
      return cdOf(spec.cd);}
    case 'shock-nova': { // anel: centro fraco, anel forte
      const R=spec.r*P.aoeMul*m.aoe;
      lines.push({vfx,nova:true,x:P.x,y:P.y,r:14,maxR:R,life:.4,color:col});
      shapeLine(vfx,P.x,P.y-30,1.9);impactSfx(spec,vfx);
      grid.query(P.x,P.y,R+48,e=>{if(e.hp<=0)return;const d=Math.sqrt(dist2(P,e));
        if(d<R+e.r)hit(e,spec.dmg*(d>R*0.55?1.55:0.65),{element:'lightning',ailment:60});});
      return cdOf(spec.cd);}
    case 'vortex': { // nova instantânea + vórtice de DoT no chão
      const t=nearest(P.x,P.y,560);const x=t?t.x:P.x,y=t?t.y:P.y;
      const R=spec.r*P.aoeMul*m.aoe;
      lines.push({vfx,nova:true,x,y,r:14,maxR:R,life:.4,color:col});
      shapeLine(vfx,x,y-24,2.0);impactSfx(spec,vfx);
      aoeHit(x,y,R,g,spec.dmg,{element:'cold',ailment:65});
      addZone('vortexDot',x,y,R*0.82,spec.zoneT,g,vfx,{tick:0.1}); // o DoT que fica
      return cdOf(spec.cd);}
    case 'sphere': { // Hydrosphere/Void Sphere/Tornado: entidade móvel
      const t=nearest(P.x,P.y,620);
      const x=t?t.x:P.x+120,y=t?t.y:P.y;
      addZone(spec.sphereKind,x,y,spec.r,spec.zoneT,g,vfx,{tick:0.1,vx:0,vy:0});
      shapeLine(vfx,x,y-30,2.0);impactSfx(spec,vfx);
      return cdOf(spec.cd);}
    case 'thunderstorm': { // tempestade que cega e explode (Thunderburst) no fim
      const t=nearest(P.x,P.y,640);if(!t)return 0.5;
      addZone('thunderstorm',t.x,t.y,spec.r,spec.zoneT,g,vfx,{tick:0.1,stage:0});
      shapeLine(vfx,t.x,t.y-44,2.1);impactSfx(spec,vfx);
      return cdOf(spec.cd);}
    case 'sigil': { // círculo onde ficar carrega estágios que buffam magias
      addZone('sigil',P.x,P.y,spec.r,spec.zoneT,g,vfx,{tick:0.1,stage:0});
      shapeLine(vfx,P.x,P.y-30,1.9);impactSfx(spec,vfx);
      floater(P.x,P.y-54,'✦ Sigil of Power: fique dentro','#c9a0ff');
      return cdOf(spec.cd);}
    case 'frozen-legion': { // soldados de gelo golpeiam e se estilhaçam
      const t=nearest(P.x,P.y,640);if(!t)return 0.5;
      const ang=Math.atan2(t.y-P.y,t.x-P.x);
      for(let i=0;i<(spec.soldiers||5);i++){
        const a=ang+(i-2)*0.34,d=95+Math.abs(i-2)*22;
        const sx=P.x+Math.cos(a)*d,sy=P.y+Math.sin(a)*d;
        const sol=spawnEntity(minions,g,'ice-soldier',sx,sy,m);
        sol.face=t.x<sx?-1:1;sol.shatter=true;
        shapeLine(vfx,sx,sy-40,1.4);
        lines.push({vfx,arc:true,x:sx,y:sy,r:118,ang:a,life:.26,color:col});
        coneHit({x:sx,y:sy},a,118,1.05,e=>hurtEnemy(e,groupDamage(g,spec.dmg),false,
          {element:'cold',ailment:60}));}
      impactSfx(spec,vfx);shake=Math.max(shake,2.5);
      return cdOf(spec.cd);}
    case 'temporal-rift': { // volta no tempo: posição/vida/mana/ES de segundos atrás
      const past=P.history&&P.history[0];
      if(!past)return 0.6;
      ghosts.push({x:P.x,y:P.y,face:P.face,life:0.5,phase:P.movePhase});
      lines.push({vfx,seed:rnd(0,9),x1:P.x,y1:P.y-30,x2:past.x,y2:past.y-30,life:.45,color:'#c9a0ff',width:5});
      P.x=past.x;P.y=past.y;
      P.hp=Math.max(P.hp,past.hp);P.mana=Math.max(P.mana,past.mana);P.es=Math.max(P.es||0,past.es||0);
      P.history=[];
      lines.push({vfx,nova:true,x:P.x,y:P.y,r:12,maxR:105,life:.4,color:col});
      shapeLine(vfx,P.x,P.y-42,2.0);impactSfx(spec,vfx);
      floater(P.x,P.y-58,'⌛ Temporal Rift','#c9a0ff');
      return cdOf(spec.cd);}
    default: { // projétil: parâmetros NATIVOS da spec + suportes por cima
      const t=nearest(O.x,O.y,680);if(!t)return 0.5;
      const baseA=Math.atan2(t.y-O.y,t.x-O.x);
      if(spec&&spec.coneFront){ // Galvanic Arrow: cone de raio à frente
        const cf=spec.coneFront;
        lines.push({vfx,cone:true,x:O.x,y:O.y-8,r:cf.range,ang:baseA,arcHalf:cf.arcHalf,seed:rnd(0,9),life:.22,color:col});
        coneHit(O,baseA,cf.range,cf.arcHalf,e=>hit(e,cf.dmg,{element:'lightning',ailment:35}));
        impactSfx(spec,vfx);}
      if(spec&&spec.lifeCostFrac)P.hp=Math.max(1,P.hp-P.maxhp*spec.lifeCostFrac); // Forbidden Rite custa vida
      if(spec&&spec.flaskCost){const ch=cur();const f=ch&&ch.flasks.find(x=>x.charges>=1); // Poisonous Concoction consome flask
        if(f)f.charges-=1;}
      let elemOverride=null,elemColor=null;
      if(spec&&spec.triElement){elemOverride=pick(['fire','cold','lightning']);
        elemColor={fire:'#ff8a3c',cold:'#7fd8ff',lightning:'#ffe94d'}[elemOverride];}
      if(spec&&spec.randomElement){elemOverride=pick(['fire','cold','lightning']); // Elemental Hit sorteia
        elemColor={fire:'#ff8a3c',cold:'#7fd8ff',lightning:'#a8d8ff'}[elemOverride];
        floater(O.x,O.y-52,'✦ '+({fire:'FOGO',cold:'GELO',lightning:'RAIO'})[elemOverride],elemColor);}
      const n=((spec&&spec.count)||1)+m.proj+P.extraProj;
      const spread=(spec&&spec.spread)||0.15;
      const autoTargets=[];
      if(spec&&spec.autoTargets){const all=[]; // Power Siphon mira vários automaticamente
        grid.query(O.x,O.y,680,e=>{if(e.hp>0)all.push(e);});
        all.sort((a,b)=>dist2(O,a)-dist2(O,b));
        autoTargets.push(...all.slice(0,spec.autoTargets));}
      const shoot=(ang,target,ox,oy)=>fireProj(ox??O.x,(oy??O.y)-6,ang,(spec&&spec.speed)||580,{
          life:(spec&&spec.life)||1.15,r:((spec&&spec.r)||6)*m.projSize*(g._volSize||1),
          dmg:groupDamage(g,17*((spec&&spec.dmgFrac)||1))*(fromEntity?m.entityDmg*(O.dmgMul||1):1),
          pierce:m.pierce+((spec&&spec.pierce)||0),
          chain:m.chain+((spec&&spec.chain)||0)+(g.meta.tags.includes('Chaining')&&!spec?1:0),
          homing:(spec&&spec.homing)?(target||t):null,
          helix:g.active==='Ball Lightning of Orbiting'?{ang:baseA,r:95,fixed:true}:((spec&&spec.spiral)?{ang:baseA,r:26}:null),
          element:elemOverride||elem.name,color:elemColor||col,
          lobAoe:(spec&&spec.lob)?spec.lobAoe:undefined});
      if(autoTargets.length)for(const at of autoTargets)
        shoot(Math.atan2(at.y-O.y,at.x-O.x),at);
      else for(let i=0;i<n;i++){const a=m.volley?baseA:baseA+(i-(n-1)/2)*spread+(spec&&spec.ricochet?rnd(-0.25,0.25):0);
        const vo=m.volley?(i-(n-1)/2)*26:0; // Volley: fileira paralela, não leque
        if(spec&&spec.lob){const lx=t.x+rnd(-70,70),ly=t.y+rnd(-55,55); // arco que cai e explode
          const dd=Math.hypot(lx-O.x,ly-O.y)||1;
          fireProj(O.x,O.y-24,Math.atan2(ly-O.y,lx-O.x),470,
            {life:dd/470,dmg:groupDamage(g,17),leech:0,lobAoe:spec.lobAoe,
             element:elemOverride||elem.name,color:elemColor||col});}
        else shoot(a,null,O.x-Math.sin(baseA)*vo,O.y+Math.cos(baseA)*vo);}
      const burstN=((spec&&spec.burst)||1)+m.barrage; // Barrage Support: rajada sequencial
      for(let i=1;i<burstN;i++)
        after(i*((spec&&spec.burstInterval)||0.09),()=>{if(mode!=='playing')return;
          const tt=nearest(O.x,O.y,680);
          shoot(tt?Math.atan2(tt.y-O.y,tt.x-O.x):baseA,null);});
      return cdOf((spec&&spec.cd)||0.58);}
  }
}
/* ---------- Level up na run ---------- */
const slug=n=>n.toLowerCase().replace(/'/g,'').replace(/ /g,'-');
const TAG_PT={Spell:'magia',Attack:'ataque',Melee:'corpo a corpo',Projectile:'projétil',Bow:'arco',AoE:'área',
  Fire:'fogo',Cold:'gelo',Lightning:'raio',Chaos:'caos',Physical:'físico',Minion:'minion',Totem:'totem',
  Trap:'armadilha',Mine:'mina',Aura:'aura',Herald:'arauto',Curse:'maldição',Hex:'maldição',Mark:'marca',
  Warcry:'grito de guerra',Movement:'movimento',Travel:'movimento',Nova:'nova',Channelling:'canalizada',
  Duration:'duração',Strike:'golpe',Slam:'impacto',Chaining:'encadeia',Critical:'crítico',Guard:'guarda',
  Brand:'marca rúnica',Trigger:'gatilho',Stance:'postura',Banner:'estandarte'};
function activeDesc(name){
  const meta=ACTIVE_MAP[name];if(!meta)return'';
  const beh={projectile:'Dispara projéteis no inimigo mais próximo',melee:'Golpeia inimigos ao redor',
    nova:'Explode em nova ao redor de você',beam:'Feixe contínuo no alvo',meteor:'Chuva de impacto em área',
    minion:'Invoca aliados que lutam por você',totem:'Planta um totem que usa a habilidade',
    trap:'Arma armadilhas que disparam ao pisar',aura:'Aura permanente (reserva mana)',
    curse:'Amaldiçoa inimigos ao redor',warcry:'Grito que concede charges/buff',
    movement:'Move você (blink/investida)',bloodrage:'Buff de frenesi ao matar',
    'cone-channel':'Cone canalizado à frente',stance:'Postura com reserva (alterna Blood/Sand)',
    banner:'Planta estandarte de aura (Valor ao matar)',guard:'Camada que absorve dano',
    wall:'Parede em linha',orb:'Orbe estacionário que solta raios',
    mark:'Marca um alvo: projéteis dividem dele','detonate-mines':'Detona as minas em campo',
    'detonate-dead':'Explode um cadáver em área',contagion:'DoT que espalha ao matar',
    'frost-bomb':'Bomba que pulsa debuff e explode','crushing-fist':'Retaliação após bloquear/esquivar',
    smite:'Golpe + raio + aura temporária','holy-strike':'Golpe + armas sagradas flutuantes',
    'melee-projectile':'Golpe melee + projéteis',portal:'Abre portal de saída (pisar banca 75%)',
    offering:'Consome cadáver e buffa seus minions',absolution:'Raio que marca; morte invoca Sentinel',
    brand:'Runa anexada num inimigo, tickando nele','brand-recall':'Recupera e renova suas brands',
    retaliation:'Retaliação: só após bloquear/esquivar',channel:'Canalizada (cone/feixe/orbes/stacks)',
    'player-aura':'Efeito contínuo ao redor de você',cone:'Onda em leque à frente',
    'instant-chain':'Instantâneo que encadeia entre inimigos',rain:'Chuva sobre a área alvo',
    kinetic:'Orbes flutuantes que disparam em sequência',volatile:'Cadáveres viram orbes teleguiados',
    manabond:'X elétrico que escala com a mana','storm-call':'Marcas que chamam relâmpagos com atraso',
    voltaxic:'Nova retardada ao redor; mortos explodem','blade-blast':'Detona suas lâminas',
    'cold-snap':'Explosão de gelo + chão gelado',desecrate:'Cria cadáveres (sem dano)',
    buff:'Buff temporário',trigger:'Dispara repetidamente o que está ligado (reserva mana)',
    link:'Feixe num aliado com efeito próprio',convocation:'Recolhe seus minions pra perto de você',
    'dark-pact':'Sacrifica vida de minion por explosão de caos em cadeia',
    bane:'DoT de caos que aplica as maldições ligadas e espalha ao matar',
    hexblast:'Explode; em amaldiçoado consome a maldição por dano muito maior',
    lance:'Lança de raio em linha; parado ganha Intensify',
    cascade:'Onda de espinhos de gelo avançando em linha',
    conduit:'Raios caem em inimigos shocked, removendo o shock',
    'divine-blast':'Implosão que fica e explode maior depois',
    'rage-vortex':'Vórtice girando que viaja e consome Rage',
    reap:'Foice de sangue em arco: DoT e Blood Charges',
    discharge:'Consome todas as charges e explode em nova elemental',
    'shock-nova':'Nova de raio em anel (anel mais forte que o centro)',
    vortex:'Nova de gelo que deixa vórtice de DoT no chão',
    sphere:'Esfera móvel que pulsa dano ao redor',
    thunderstorm:'Tempestade que cega e explode no fim (Thunderburst)',
    sigil:'Círculo: ficar dentro carrega estágios que buffam magias',
    'frozen-legion':'Soldados de gelo golpeiam e se estilhaçam',
    'temporal-rift':'Volta no tempo pra posição/vida de segundos atrás'}[gemBehavior(meta)]||'Habilidade ativa';
  const tags=meta.tags.map(t=>TAG_PT[t]).filter(Boolean);
  return beh+(tags.length?' · '+[...new Set(tags)].join(', '):'')+' · requer nível '+meta.req+'.';}
function supportDesc(name){
  const sp=SUPPORT_MAP[name];const n=name;
  const fx=/Greater Multiple Projectiles|Multiple Projectiles|Volley/.test(n)?'Mais projéteis (dano um pouco menor)'
    :/Fork/.test(n)?'Projéteis bifurcam ao acertar':/Chain/.test(n)?'Projéteis encadeiam pra outro inimigo'
    :/Pierce/.test(n)?'Projéteis perfuram inimigos':/Spell Echo|Unleash|Multistrike/.test(n)?'Repete a habilidade'
    :/Faster|Swift|Momentum/.test(n)?'Mais velocidade de ataque/conjuração'
    :/Increased Area|Pulverise|Ancestral Call|Melee Splash|Spell Cascade/.test(n)?'Área de efeito maior'
    :/Concentrated/.test(n)?'Área menor, dano bem maior'
    :/Minion Damage|Predator|Feeding Frenzy/.test(n)?'Minions com muito mais dano'
    :/Minion Life|Meat Shield/.test(n)?'Minions bem mais resistentes'
    :/Minion Speed/.test(n)?'Minions mais rápidos'
    :/Multiple Totems|Cluster Traps|Multiple Traps|Minefield|Summon Phantasm/.test(n)?'Mais entidades invocadas'
    :/Trap|Totem/.test(n)?'Converte/fortalece a habilidade como entidade'
    :/Increased Critical Damage/.test(n)?'Críticos muito mais fortes'
    :/Critical/.test(n)?'Muito mais chance de crítico'
    :/Leech|Life Gain/.test(n)?'Rouba vida ao acertar'
    :/Chance to Poison|Chance to Bleed|Proliferation/.test(n)?'Aplica aflições (veneno/sangramento/queimadura)'
    :/Power Charge/.test(n)?'Gera Power Charges no crítico'
    :/Endurance Charge/.test(n)?'Gera Endurance Charges'
    :/Burning|Bleed|Poison|Deadly Ailments|Swift Affliction|Ignite|Corrupting/.test(n)?'Dano ao longo do tempo bem maior'
    :/Duration|Efficacy/.test(n)?'Efeitos duram mais'
    :/Penetration/.test(n)?'Penetra resistência elemental'
    :'Mais dano na habilidade ligada';
  return fx+(sp?' · requer nível '+sp.req+(sp.kind!=='normal'?' · '+sp.kind:''):'')+'.';}
function levelUp(){
  P.lvl++;P.xp-=P.xpNext;P.xpNext=Math.round(6+P.lvl*4.2);
  // V11: pilar de luz dourado + anéis + partículas (efeito do PoE)
  P.levelFxT=1.1;burst(P.x,P.y,'#ffd94d',46,300);burst(P.x,P.y,'#fff3c4',22,190);
  lines.push({nova:true,x:P.x,y:P.y,r:12,maxR:190,life:.55,color:'#ffd94d'});
  lines.push({nova:true,x:P.x,y:P.y,r:8,maxR:120,life:.4,color:'#fff3c4'});
  floater(P.x,P.y-78,'✦ NÍVEL '+P.lvl+' ✦','#ffd94d');sfx('levelup');
  const ch=cur();const choices=[];
  const newActive=randomActiveName();
  const destA=gemDestinations(ch,newActive,'active',null)
    .map(d=>({...d,slotLabel:SLOT_LABEL[d.slot]||d.slot}));
  choices.push({icon:'◆',img:'/sprites/gem/'+slug(newActive)+'.png',tag:'Gema ativa · '+COLOR_PT[gemColor(newActive)],
    name:newActive,desc:activeDesc(newActive),gemKind:'active',destinations:destA,
    apply:target=>{const r=addToInventory(cur(),{kind:'gem',name:newActive,gemKind:'active',level:1,quality:0,count:1});
      discoverGem(cur(),newActive);socketGemFromRun(r.entry,target);}});
  const supName=randomSupportName();const sp=SUPPORT_MAP[supName];
  const destS=gemDestinations(ch,supName,'support',a=>supportCompatible(supName,a))
    .map(d=>({...d,slotLabel:SLOT_LABEL[d.slot]||d.slot}));
  choices.push({icon:'◆',img:'/sprites/support-'+slug(supName)+'.png',
    tag:'Suporte '+({red:'vermelho (Força)',green:'verde (Destreza)',blue:'azul (Inteligência)'}[sp?.color]||''),
    name:supName,desc:supportDesc(supName),gemKind:'support',destinations:destS,
    apply:target=>{const r=addToInventory(cur(),{kind:'gem',name:supName,gemKind:'support',level:1,quality:0,count:1});
      discoverGem(cur(),supName);socketGemFromRun(r.entry,target);}});
  const g=pick(groups);
  if(g)choices.push({icon:'▲',img:'/sprites/gem/'+slug(g.active)+'.png',tag:'Subir gema',name:g.active+' → nível '+(g.level+1),
    desc:'Mais dano e efeito nessa ativa — só nesta run (nível reseta; quality é o que fica).',
    apply:()=>{g.level++;}}); // nível é da run, NÃO grava na instância da gema
  choices.push({icon:'♥',tag:'Atributo',name:'Vitalidade',desc:'+28 de vida máxima e cura 28.',
    apply:()=>{P.maxhp+=28;P.hp=Math.min(P.maxhp,P.hp+28);}});
  choices.push({icon:'◆',tag:'Atributo',name:'Agilidade',desc:'+8% de velocidade e +32 de ímã de XP.',
    apply:()=>{P.speed*=1.08;P.magnet+=32;}});
  choices.push({icon:'⚔',tag:'Melhoria',name:'Poder',desc:'+10% de dano nesta run.',
    apply:()=>{P.dmgMul*=1.10;}});
  choices.push({icon:'🛡',tag:'Melhoria',name:'Pele de Pedra',desc:'+180 de armadura e +60 de evasão nesta run.',
    apply:()=>{P.armor+=180;P.evasion+=60;}});
  choices.push({icon:'✦',tag:'Melhoria',name:'Fôlego',desc:'Cura 35% da vida e +25 de vida máxima.',
    apply:()=>{P.maxhp+=25;P.hp=Math.min(P.maxhp,P.hp+P.maxhp*0.35);}});
  let picks;
  if(ch.noGemLevelUp){
    // Sem soquete livre (ou preferência do jogador): level-up SÓ melhorias,
    // nenhuma gema nova — subir gema já soquetada continua valendo.
    const pool=choices.filter(c=>!c.gemKind);picks=[];
    while(picks.length<3&&pool.length)picks.push(pool.splice(irnd(0,pool.length-1),1)[0]);
  }else{
    // Gema sempre entre as 3 escolhas (é a única fonte de gema na run)
    const gemPicks=choices.filter(c=>c.gemKind);
    picks=[gemPicks[irnd(0,gemPicks.length-1)]];
    const copy=choices.filter(c=>c!==picks[0]);
    while(picks.length<3&&copy.length)picks.push(copy.splice(irnd(0,copy.length-1),1)[0]);
  }
  picks.sort(()=>Math.random()-0.5);
  mode='levelup';cb.onEvent&&cb.onEvent({type:'levelup',level:P.lvl,picks});
}
/* Gema pegada/escolhida na run: já caiu no inventário; só entra na build se
   couber no gear atual (soquete livre da cor; suporte exige link com ativa
   compatível). Sem lugar, fica no inventário — como no PoE. */
function socketGemFromRun(entry,target){
  if(!entry)return;
  if(!runFound.includes(entry.name))runFound.push(entry.name);
  save.shared.gemsSeen[entry.name]=1;discoverGem(cur(),entry.name);
  if(target==='inventory'){toast('◆ '+entry.name+' guardada no inventário.');persist();updateBuild();return;}
  const r=trySocketGemInRun(cur(),entry,
    entry.gemKind==='support'?a=>supportCompatible(entry.name,a):null,target);
  if(r.ok){const ar=refreshAuras(); // F2: aura/suporte de aura vale na hora
    toast('◆ '+r.msg+' — já valendo na run.'
      +(ar.changed?' ✦ Aura ligada na hora: reserva de mana agora '
        +Math.round(ar.reserve*100)+'% ('+ar.auras.map(a=>a.name).join(' · ')+').':''));}
  else toast('◆ '+entry.name+': '+r.msg);
  persist();updateBuild();
}
function updateBuild(){hudT=0.1;cb.onHud&&cb.onHud(snapshot());}
function updateFlasks(){cb.onHud&&cb.onHud(snapshot());}
function useFlask(i){
  const ch=cur();const f=ch.flasks[i];if(!f||mode!=='playing')return;
  if(f.charges<(f.useCost||1)){toast(f.name+': cargas insuficientes ('+Math.floor(f.charges)+'/'+f.useCost+')');return;}
  f.charges-=f.useCost;
  const mul=f.effectMul||1; // quality + afixo de efeito escalam tudo
  if(f.flaskKind==='life'){const inst=P.maxhp*0.18*mul;P.hp=Math.min(P.maxhp,P.hp+inst);
    P.flaskRegen.life=P.maxhp*0.22*mul/4;P.flaskRegen.lifeT=4;floater(P.x,P.y-30,'+'+Math.round(inst),'#7fe08a');}
  else if(f.flaskKind==='mana'){const inst=P.maxmana*0.22*mul;P.mana=Math.min(P.maxmana*(1-P.reserve),P.mana+inst);
    P.flaskRegen.mana=P.maxmana*0.26*mul/4;P.flaskRegen.manaT=4;}
  else if(f.flaskKind==='tincture'){ // S5: tintura de arma + mana burn
    const fx={};for(const k in f.fx||{})fx[k]=f.fx[k]*mul;
    P.flaskBuffs.tincture={t:f.duration||8,fx};P.buffs.tincture=f.duration||8;
    P.tincture={t:f.duration||8,stacks:0,tick:0};refreshFlaskFx();
    floater(P.x,P.y-30,'🌿 Tintura ativa — mana burn empilhando','#7fe08a');}
  else{ // utilitário: fx do tipo × efeito + afixos ativos (speed/crit/dmg)
    const fx={};for(const k in f.fx||{})fx[k]=f.fx[k]*mul;
    for(const k of['speed','crit','dmg'])if(f.affixes&&f.affixes[k])fx[k]=(fx[k]||0)+f.affixes[k];
    P.flaskBuffs[f.flaskKind]={t:f.duration||4,fx};
    P.buffs[f.flaskKind]=f.duration||4;refreshFlaskFx();
    floater(P.x,P.y-30,f.icon+' '+f.name.replace('Frasco de ',''),f.color);}
  burst(P.x,P.y,f.color,12,130);updateFlasks();
}
function labEnchantUse(slot){ // S3: altar no fim do lab (1 uso)
  const ch=cur();const it=ch&&ch.gear[slot];
  if(!it)return{ok:false,msg:'Nada equipado em '+slot+'.'};
  const r=useLabEnchant(ch,it);if(r.ok)persist();
  return r;}
function dash(){if(P&&P.dashCd<=0){P.dashT=0.16;P.dashCd=2.1;burst(P.x,P.y,'#a98fd6',10,120);}}

/* ---------- Atualização da run ---------- */
function update(dt){
  if(hitstopT>0){hitstopT-=dt;updateEchoFx(dt);return;} // hitstop do Eco: congela o mundo, não a coreografia
  time+=dt;resonanceDecay(echoRes,time,dt);updateEchoFx(dt);scoreFrac+=dt*2.2*scoreMul();if(scoreFrac>=1){runScore+=Math.floor(scoreFrac);scoreFrac%=1;}
  let mx=(keys['d']||keys['arrowright']?1:0)-(keys['a']||keys['arrowleft']?1:0);
  let my=(keys['s']||keys['arrowdown']?1:0)-(keys['w']||keys['arrowup']?1:0);
  if(joy){const dx=joy.x-joy.sx,dy=joy.y-joy.sy,d=Math.hypot(dx,dy);if(d>14){mx=dx/d;my=dy/d;}}
  const ml=Math.hypot(mx,my);P.dashCd-=dt;P.hurtCd-=dt;
  P.moving=ml>0?Math.min(1,P.moving+dt*8):Math.max(0,P.moving-dt*8);
  if(P.atkT>0)P.atkT-=dt;
  if(ml>0){mx/=ml;my/=ml;P.face=mx<0?-1:mx>0?1:P.face;
    const wd=screenDirToWorld(mx,my);P.moveDir=wd;mx=wd.x;my=wd.y; // iso: W=cima da tela
    const sp=P.speed*(P.stance==='sand'?1.12:1)*(1+P.charges.frenzy*0.04)*(P.phaseT>0?1.45:1)*(P.berserkT>0?1.2:1)
      *(P.golemBuffs&&P.golemBuffs.speed>0?1.14:1)*(P.vaalBuffT>0&&/Haste/.test(P.vaalBuffKind||'')?1.25:1)
      *(P.slowT>0?0.72:1)*shrineNow().speedMul*ultFxCache.speedMul*(P.onslaughtT>0?1.2:1)*(P.cycloneT>0?1.12:1)*(1+(P.flaskFx?.speed||0)/100)*(P.ailments.chill&&P.ailments.chill.t>0?1-0.2*(1-(((P.pantheon&&P.pantheon.chillLess)||0)/100)):1)*(P.dashT>0?3.1:1);P.x+=mx*sp*dt;P.y+=my*sp*dt; /* props iso visuais nesta fatia: sem colisão */
    P.movePhase+=dt*(P.dashT>0?22:11);
    if(P.dashT>0){P.ghostT-=dt;if(P.ghostT<=0){P.ghostT=0.03;if(ghosts.length<24)ghosts.push({x:P.x,y:P.y,face:P.face,life:0.32,phase:P.movePhase});}}}
  if(P.dashT>0)P.dashT-=dt;if(P.slowT>0)P.slowT-=dt;if(P.onslaughtT>0)P.onslaughtT-=dt;if(P.levelFxT>0)P.levelFxT-=dt;
  if(P.fortifyT>0)P.fortifyT-=dt;if(P.smiteT>0)P.smiteT-=dt;
  if(P.bannerT>0)P.bannerT-=dt;if(P.relicCd>0)P.relicCd-=dt;
  if(P.retaliationT>0){P.retaliationT-=dt;if(P.retaliationT<=0)P.retaliation=false;} // janela de retaliação
  for(const k of['arcaneT','arcticT','tempestT','corruptingT','galvanicT','elusiveT','defianceT','voltaxicT'])
    if(P[k]>0)P[k]-=dt;
  if(P.exert){P.exert.t-=dt;if(P.exert.t<=0)P.exert=null;}
  for(const k in P.supportBuffs)if(P.supportBuffs[k]>0)P.supportBuffs[k]-=dt; // ETAPA 4 buffs
  if(P.trinityT>0)P.trinityT-=dt;
  if(P.regenBuffT>0){P.regenBuffT-=dt;P.hp=Math.min(P.maxhp,P.hp+P.maxhp*0.03*dt);} // Enduring Cry
  if(P.rage>0&&P.rageNoDecayT<=0&&P.berserkT<=0)P.rage=Math.max(0,P.rage-dt*1.2);
  if(P.arcticT>0&&P.moving>0.4&&(P._arcticT=(P._arcticT||0)-dt)<=0){P._arcticT=0.5; // rastro gelado
    const gg=groups.find(x=>x.active==='Arctic Armour');
    if(gg)addZone('frostground',P.x,P.y,78,2.2,gg,gg.vfx);}
  if(P.bladeVortex.t>0){P.bladeVortex.t-=dt; // lâminas orbitando o jogador
    if(P.bladeVortex.t<=0)P.bladeVortex.stacks=0;
    P.bladeVortex.tick-=dt;
    if(P.bladeVortex.tick<=0&&P.bladeVortex.stacks>0){P.bladeVortex.tick=0.4;
      aoeHit(P.x,P.y,150,P.bladeVortex.group,4+P.bladeVortex.stacks*3.2,{});}}
  if(P.rfT>0){P.rfT-=dt;P.hp-=P.maxhp*0.012*dt; // RF queima o jogador também
    divineFloor();if(P.hp<=0)return endRun(false);
    P.rfTick-=dt;
    if(P.rfTick<=0){P.rfTick=0.4;aoeHit(P.x,P.y,155,P.rfGroup,13,{element:'fire',ailment:35});}}
  if(P.staticT>0){P.staticT-=dt;P.staticTick-=dt; // feixes periódicos ao redor
    if(P.staticTick<=0){P.staticTick=0.55;const e=nearest(P.x,P.y,300);
      if(e&&P.staticGroup){lines.push({vfx:P.staticGroup.vfx,seed:rnd(0,9),x1:P.x,y1:P.y-30,x2:e.x,y2:e.y,life:.16,color:'#a8d8ff',width:4});
        hurtEnemy(e,groupDamage(P.staticGroup,15),false,{element:'lightning',ailment:45});}}}
  if(P.kinetic.n>0){P.kinetic.t-=dt; // orbes flutuantes disparam em sequência encadeando
    if(P.kinetic.t<=0){P.kinetic.t=0.45;P.kinetic.n--;
      const e=nearest(P.x,P.y,620),gg=P.kinetic.group;
      if(e&&gg){lines.push({vfx:gg.vfx,seed:rnd(0,9),x1:P.x,y1:P.y-44,x2:e.x,y2:e.y,life:.16,color:'#c9a0ff',width:4});
        chainHitFrom(e,gg,15,3,0.8,{ailment:35});}}}
  if(P.gyre.n>0){P.gyre.t-=dt; // lâminas guardadas retornam sozinhas se não usar Whirling
    if(P.gyre.t<=0){const n=P.gyre.n,gg=P.gyre.group;P.gyre.n=0;
      if(gg)aoeHit(P.x,P.y,150,gg,10+n*3,{});}}
  for(const k of['cycloneT','energyBladeT','petrifiedT','berserkT','immortalT','frostShieldT','phaseT',
      'ambushCritT','battlemageT','rallyT','savageT','rageNoDecayT','sigilT','impaleT','vaalBuffT','traumaT','pyroCritT'])
    if(P[k]>0)P[k]-=dt;
  if(P.traumaT<=0)P.trauma=0;
  if(P.rallyT>0)P.hp=Math.min(P.maxhp,P.hp+P.maxhp*0.01*dt); // Rallying regen
  if(P.golemBuffs)for(const k in P.golemBuffs)if(P.golemBuffs[k]>0)P.golemBuffs[k]-=dt;
  if(P.petrifiedPool>0){const pay=Math.min(P.petrifiedPool,P.maxhp*0.02*dt); // paga o prevenido
    P.petrifiedPool-=pay;P.hp=Math.max(1,P.hp-pay);}
  if(P.berserkT>0)P.rage=Math.max(0,(P.rage||0)-dt*4); // Berserk consome Rage acelerando
  if(P.frostShieldT>0&&P.frostShieldT-dt<=0&&P.frostShieldGroup){const fg=P.frostShieldGroup;
    lines.push({vfx:fg.vfx,nova:true,x:P.x,y:P.y,r:14,maxR:165,life:.4,color:'#7fd8ff'});
    shapeLine(fg.vfx,P.x,P.y-30,2.1);impactSfx({sound:'shatter'},fg.vfx);
    aoeHit(P.x,P.y,165,fg,26,{element:'cold',ailment:70});P.frostShieldGroup=null;} // cúpula explode
  P.histT-=dt;if(P.histT<=0){P.histT=0.5; // Temporal Rift: histórico de 4s
    P.history.push({x:P.x,y:P.y,hp:P.hp,mana:P.mana,es:P.es||0});
    while(P.history.length>8)P.history.shift();}
  if(P.cycloneT>0){P.cycloneTick-=dt; // girando e se movendo, acerta ao redor
    if(P.cycloneTick<=0&&P.cycloneGroup){P.cycloneTick=0.32;
      lines.push({vfx:P.cycloneGroup.vfx,arc:true,x:P.x,y:P.y,r:150,ang:0,life:.3,color:P.cycloneGroup.vfx.c1});
      aoeHit(P.x,P.y,150,P.cycloneGroup,15,{knock:P.cycloneVaal?-1.6:0.4}); // Vaal puxa
      if(P.cycloneVaal)grid.query(P.x,P.y,300,e=>{if(e.hp>0&&!e.boss){
        const d=Math.hypot(P.x-e.x,P.y-e.y)||1;
        if(d>70){e.x+=(P.x-e.x)/d*46;e.y+=(P.y-e.y)/d*46;}}});}}
  if(P.winterOrb&&P.winterOrb.t>0){const wo=P.winterOrb;wo.t-=dt;wo.tick-=dt;
    if(wo.t<=0)wo.stages=Math.max(0,wo.stages-2); // stages decaem
    if(wo.tick<=0&&wo.stages>0&&wo.group){wo.tick=Math.max(0.22,0.62-wo.stages*0.06);
      const e=nearest(P.x,P.y,560);
      if(e&&projs.length<PROJ_CAP){const a=Math.atan2(e.y-P.y,e.x-P.x);
        projs.push({x:P.x+Math.cos(time*3.4)*62,y:P.y-54+Math.sin(time*3.4)*26,
          vx:Math.cos(a)*600,vy:Math.sin(a)*600,r:7,life:0.95,color:'#7fd8ff',vfx:wo.group.vfx,
          born:time,dmg:groupDamage(wo.group,13+wo.stages*2),critC:P.crit,critMulti:P.critMulti,
          element:'cold',ailment:50,pierce:1,chain:0,fork:0,dot:0,knock:0,leech:0,
          spec:null,group:wo.group,hit:new Set()});}}}
  if(P.plague&&P.plague.active){const pl=P.plague;pl.t-=dt;pl.tick-=dt;
    if(pl.t<=0){pl.active=false;pl.stacks=0;}
    else if(pl.tick<=0&&pl.group){pl.tick=0.4; // irradia DoT de caos ao redor
      aoeHit(P.x,P.y,165,pl.group,5+pl.stacks*1.6,{element:'chaos',ailment:30});}}
  if(P.link&&P.link.t>0){const lk=P.link;lk.t-=dt;P.linkTick-=dt;
    const ally=lk.target&&!lk.target.dead?lk.target:null;
    const ax=ally?ally.x:P.x,ay=ally?ally.y:P.y;
    if(P.linkTick<=0){P.linkTick=0.8;
      if(lk.kind==='destructive')aoeHit(ax,ay,135,lk.group,16,{element:'chaos'});
      else if(lk.kind==='flame'){aoeHit(ax,ay,125,lk.group,14,{element:'fire',ailment:50});
        if(ally)ally.offerT=1;}
      else if(lk.kind==='intuitive'&&ally){ // magias ligadas disparam DO aliado
        const linked=linkedGroupsOf(lk.group,x=>x.meta.tags.includes('Spell')&&
          !['aura','trigger','warcry','curse','link'].includes(x.behavior));
        if(linked.length)castGroup(linked[0],ally,{triggered:true});
        else aoeHit(ax,ay,120,lk.group,15,{element:'lightning',ailment:40});}
      else if(lk.kind==='soul'){P.es=Math.min(P.maxes||0,(P.es||0)+8);
        if(ally)ally.hp=Math.min(ally.maxhp,ally.hp+ally.maxhp*0.02);}
      else if(lk.kind==='vampiric'){P.hp=Math.min(P.maxhp,P.hp+P.maxhp*0.012);
        if(ally)ally.hp=Math.max(1,ally.hp-ally.maxhp*0.008);} // rouba vida do aliado
      else if(lk.kind==='protective'&&ally)ally.hp=Math.min(ally.maxhp,ally.hp+ally.maxhp*0.025);}
    if(lk.t<=0)P.link=null;}
  if(P.guard){P.guard.t-=dt;
    if(P.guard.t<=0||P.guard.amt<=0){const gd=P.guard;P.guard=null;
      if(gd.kind==='molten'&&gd.group){const R=150; // Molten Shell explode ao quebrar/expirar
        lines.push({vfx:gd.group.vfx,nova:true,x:P.x,y:P.y,r:12,maxR:R,life:.36,color:'#ff8a3c'});
        shapeLine(gd.group.vfx,P.x,P.y-26,2.0);impactSfx({sound:'explosion'},gd.group.vfx);
        aoeHit(P.x,P.y,R,gd.group,26,{element:'fire',ailment:55});}}}
  for(const tm of timers)tm.t-=dt;
  {const due=timers.filter(x=>x.t<=0);timers=timers.filter(x=>x.t>0);
   for(const tm of due)tm.fn();}
  for(const b of P.blinkQueue)b.t-=dt; // Quickstep: teleportes em série
  while(P.blinkQueue.length&&P.blinkQueue[0].t<=0){const b=P.blinkQueue.shift();
    blinkPlayer(b.dx,b.dy,b.dist,b.g,b.spec);}
  for(const k in P.buffs)if(P.buffs[k]>0)P.buffs[k]-=dt;
  {let expired=false;for(const k in P.flaskBuffs){P.flaskBuffs[k].t-=dt;
     if(P.flaskBuffs[k].t<=0){delete P.flaskBuffs[k];expired=true;}}
   if(expired)refreshFlaskFx();}
  for(const k of['frenzy','power','endurance'])if(P.charges[k]>0){P.chargeT[k]-=dt;if(P.chargeT[k]<=0)P.charges[k]=0;}
  if(P.bloodRage>0){P.bloodRage-=dt;P.hp-=P.maxhp*0.004*dt;divineFloor();if(P.hp<=0)return endRun(false);}
  if(P.flaskRegen.lifeT>0){P.flaskRegen.lifeT-=dt;P.hp=Math.min(P.maxhp,P.hp+P.flaskRegen.life*dt);}
  if(P.flaskRegen.manaT>0){P.flaskRegen.manaT-=dt;P.mana=Math.min(P.maxmana*(1-P.reserve),P.mana+P.flaskRegen.mana*dt);}
  if(P.maxes>0&&P.es<P.maxes)P.es=Math.min(P.maxes,P.es+esRechargeAmount(P.maxes,dt,time-P.lastHurt)); // F4: 2s sem dano, 33%/s
  if(P.tincture){P.tincture.t-=dt;P.tincture.tick+=dt; // S5 mana burn
    if(P.tincture.tick>=1){P.tincture.tick-=1;P.tincture.stacks++;}
    P.mana-=tinctureBurnPerSec(P.tincture.stacks,P.maxmana)*dt;
    if(P.mana<=0||P.tincture.t<=0){P.mana=Math.max(0,P.mana);P.tincture=null;
      delete P.flaskBuffs.tincture;delete P.buffs.tincture;refreshFlaskFx();
      floater(P.x,P.y-44,'🌿 Tintura caiu (mana/duração)','#a8e6a1');}}
  if(P.leechPool>0&&!ultFxCache.noLeech){const drain=Math.min(P.leechPool,P.maxhp*0.12*dt,Math.max(0,P.maxhp-P.hp)); // teto 12% vida/s
    P.hp+=drain;P.leechPool-=drain;if(P.hp>=P.maxhp)P.leechPool=0;}
  if(P.leechManaPool>0){const cap=P.maxmana*(1-P.reserve);
    const drain=Math.min(P.leechManaPool,P.maxmana*0.20*dt,Math.max(0,cap-P.mana));
    P.mana+=drain;P.leechManaPool-=drain;if(P.mana>=cap)P.leechManaPool=0;}
  if(P.regen>0)P.hp=Math.min(P.maxhp,P.hp+P.maxhp*Math.min(P.regen,8)/100*dt); // regen cap 8%/s
  {let dotDps=0;for(const k in P.ailments){const a=P.ailments[k];if(a.t<=0)continue;a.t-=dt;
     if(k==='ignite'||k==='poison')dotDps+=a.dps;
     if(k==='bleed')dotDps+=a.dps*(ml>0?1.7:1);}
   if(dotDps>0){dotDps*=1-(((P.pantheon&&P.pantheon.dotLess)||0)/100);P.hp-=dotDps*dt;P.lastHurt=time;divineFloor();if(P.hp<=0)return endRun(false);}}
  P.mana=Math.min(P.maxmana*(1-P.reserve),P.mana+(P.manaRegen||14)*dt);
  spawnT-=dt;
  const interval=clamp(0.95-time/140-(runDiff()-1)*0.04,0.12,0.95)/(1+((mapFxNow.pack||0)+(atlasFx.pack||0))/100);
  if(bossActive){spawnQueue=0; // boss final em campo: PARA spawn comum/elite, só adds raros do boss
    bossAddT-=dt;if(bossAddT<=0){bossAddT=18;spawnEnemy('chaser');spawnEnemy('fast');}}
  else if(mine||templeRun||heistRun||sanctumRun||essenceFight||ritual||legion||blight||breach||abyss||harbinger||harvest||metamorph||delve||incursion||heist||necropolis||kalandra||crucible||synthesis){spawnQueue=0;} // encontro grande: sem spawn comum junto, só o evento (Rogue/Beyond coexistem)
  else if(spawnT<=0){spawnT=interval;
    const want=1+(time>45&&Math.random()<0.5?1:0)+(time>150&&Math.random()<0.4?1:0);
    for(let i=0;i<want;i++){
      if(enemies.length<ENEMY_CAP){const r=Math.random();
        spawnEnemy(r<0.1+time/900?'tank':r<0.3?'fast':'chaser');}
      else spawnQueue=Math.min(140,spawnQueue+1);}} // fila: pressão sem explodir entidades
  if(!mine&&!templeRun&&!heistRun&&!sanctumRun&&!bossActive&&!essenceFight&&!ritual&&!legion&&!blight&&!breach&&!abyss&&!harbinger&&!harvest&&!metamorph&&!delve&&!incursion&&!heist&&!necropolis&&!kalandra&&!crucible&&!synthesis){let budget=3;while(spawnQueue>0&&enemies.length<ENEMY_CAP&&budget-->0){
     spawnQueue--;const r=Math.random();
     spawnEnemy(r<0.12?'tank':r<0.32?'fast':'chaser');}}
  rebuildGrid(); // posições atuais p/ casts/projéteis deste frame
  updateEvents(dt); // Onda 1
  if(mine){updateMine(dt);if(mode!=='playing')return;} // 2A mina
  if(templeRun){updateTempleRun(dt);if(mode!=='playing')return;} // 6A templo
  if(heistRun){updateHeistRun(dt);if(mode!=='playing')return;} // 9A heist
  if(sanctumRun){updateSanctumRun(dt);if(mode!=='playing')return;} // 17A sanctum
  if(runSel.kind==='lab'){labTrapT-=dt; // armadilhas do Labirinto: zona de serras/espinhos
    if(labTrapT<=0){labTrapT=9;const a=rnd(0,6.28),d=rnd(90,260);
      zones.push({x:P.x+Math.cos(a)*d,y:P.y+Math.sin(a)*d,r:105,life:3.2,tick:0,group:groups[0],color:'#c9a227',labTrap:true});
      toast('⚙ Armadilha do Labirinto! Saia da zona dourada.');}}
  eliteT-=dt;if(eliteT<=0&&!mine&&!templeRun&&!heistRun&&!sanctumRun&&!bossActive&&!essenceFight&&!ritual&&!legion&&!blight&&!breach&&!abyss&&!harbinger&&!harvest&&!metamorph&&!delve&&!incursion&&!heist&&!necropolis&&!kalandra&&!crucible&&!synthesis){eliteT=48/(1+(atlasFx.elites||0)/100);spawnEnemy('elite');toast('⚠ Um elite se aproxima — dropa equipamento e currency!');}
  bossT-=dt;if(bossT<=0&&(essenceFight||ritual||legion||blight||breach||abyss||harbinger||harvest||metamorph||delve||incursion||heist||necropolis||kalandra||crucible||synthesis||ultimatum||delirium||bestiary))bossT=5; // chefe espera o evento acabar
  if(bossT<=0&&!bossActive&&!mine&&!templeRun&&!heistRun&&!sanctumRun){bossT=150;bossActive=true;bossAddT=18;spawnQueue=0;
    if(runSel.kind==='invitation'&&invitationRun&&!invitationRun.spawned){
      invitationRun.spawned=true;
      invitationRun.bosses.forEach((name,i)=>{
        const a=i/invitationRun.bosses.length*6.28;
        const e=spawnEnemy('boss',{x:P.x+Math.cos(a)*430,y:P.y+Math.sin(a)*430});
        const kit=mapBossKitForTier(runSel.tier);
        e.kit={...kit,name};e.name=name;e.invitationBoss=true;
        e.hp=e.maxhp=Math.round(e.maxhp*0.82);});
      toast('☾ A MAVEN SOLTOU OS TESTEMUNHADOS: '+invitationRun.bosses.join(' · ')+' — todos juntos!');
    }else if(runSel.kind==='pinnacle'&&pinnacleRun&&!pinnacleRun.spawned){
      pinnacleRun.spawned=true;
      const e=spawnEnemy('boss',{x:P.x+430,y:P.y});
      pinnacleRun.boss=e;
      toast('⚠ '+pinnacleRun.def.icon+' '+pinnacleRun.def.name.toUpperCase()
        +' CHEGOU — fase 1: '+pinnaclePhaseName(pinnacleRun.id,1)+'.');
      sfx('boss');
    }else{spawnEnemy('boss');
      toast('⚠ '+(runSel.kind==='map'?(mapBossKitRun?mapBossKitRun.name.toUpperCase()+' ('+mapBossKitRun.bandLabel.toUpperCase()+') CHEGOU':'O CHEFE DO MAPA CHEGOU'):runSel.kind==='lab'?'IZARO, O IMPERADOR, CHEGOU':actInfo(runSel.act).boss.toUpperCase()+' CHEGOU'));}
    shake=6;}
  for(const g of groups){g.cd-=dt;if(g._reaveT>0){g._reaveT-=dt;if(g._reaveT<=0)g._reave=0;}
    const gm=modsOf(g);
    if(gm.triggers.includes('channel')&&['channel','cone-channel'].includes(effectiveBehavior(g))){
      g._chanTrigT=(g._chanTrigT||0)-dt; // Cast while Channelling
      if(g._chanTrigT<=0){g._chanTrigT=1.1;triggerCast(g,'Cast while Channelling','#7fd8ff');}}
    if(gm.triggers.includes('manaforged')){g._manaTrigT=(g._manaTrigT||0)-dt;
      if(g._manaTrigT<=0){g._manaTrigT=1.4;triggerCast(g,'Manaforged Arrows','#a8d8ff');}}
    if(g.cd<=0){const cost=manaCostFor({req:g.meta.req,level:g.level,supports:g.supports.length,behavior:effectiveBehavior(g)}); // S14
      if(cost>0&&P.mana<cost){g.cd=0.25; // sem mana: espera regen/frasco/leech
        if(time-(P._noManaT||-9)>2.5){P._noManaT=time;floater(P.x,P.y-58,'💧 sem mana pra '+g.active,'#9ac4ff');}
        continue;}
      P.mana-=cost;
      const cd=castGroup(g);g.cd=cd*gm.cooldownMul/shrineNow().castMul; // Cooldown Recovery/Second Wind/Urgent
      if(gm.repeat>0&&!['minion','aura','totem','trap','stance','banner','guard','wall','orb','mark','detonate-mines','movement','cone-channel','crushing-fist','portal','offering','absolution','brand','brand-recall','retaliation','channel','player-aura','rain','kinetic','volatile','manabond','storm-call','voltaxic','blade-blast','cold-snap','desecrate','buff','warcry','trigger','link','convocation','dark-pact','bane','hexblast','lance','cascade','conduit','divine-blast','rage-vortex','reap','discharge','shock-nova','vortex','sphere','thunderstorm','sigil','frozen-legion','temporal-rift','curse'].includes(effectiveBehavior(g)))
        for(let i=1;i<=gm.repeat;i++)after(i*0.17,()=>{if(mode!=='playing')return;
          // Multistrike repete a animação; Spell Echo/Unleash: eco translúcido + selos
          ghosts.push({x:P.x,y:P.y,face:P.face,life:0.3,phase:P.movePhase});
          lines.push({vfx:g.vfx,nova:true,x:P.x,y:P.y,r:8,maxR:64,life:.26,color:g.vfx.c1});
          if(gm.repeatKind!=='multistrike')floater(P.x,P.y-66,gm.repeatKind==='unleash'?'◉ Unleash':'◉ Echo',g.vfx.c1);
          castGroup(g,null,{repeat:i});});}}
  // projéteis (identidade nativa: retorno/ricochete/zigue-zague/AoE/cone/zona)
  for(const pr of projs){const spec=pr.spec;
    if(pr.returning&&!pr.returned&&pr.life<0.5){ // Returning Projectiles: volta pra você
      pr.returned=true;pr.hit.clear();
      const a=Math.atan2(P.y-pr.y,P.x-pr.x),sp=Math.hypot(pr.vx,pr.vy);
      pr.vx=Math.cos(a)*sp;pr.vy=Math.sin(a)*sp;pr.life=Math.max(pr.life,0.85);
      burstFx(parts,PART_CAP,pr.x,pr.y,pr.vfx,6,150);}
    if(spec&&spec.return&&!pr.returned&&(time-pr.born)>spec.returnAfter){
      pr.returned=true;pr.hit.clear(); // Spectral Throw volta atravessando de novo
      const a=Math.atan2(P.y-pr.y,P.x-pr.x),sp=Math.hypot(pr.vx,pr.vy);
      pr.vx=Math.cos(a)*sp;pr.vy=Math.sin(a)*sp;pr.life=Math.max(pr.life,0.8);}
    if(spec&&spec.zigzag){pr._zig=(pr._zig||0)-dt; // Kinetic Bolt muda de direção soltando secundário
      if(pr._zig<=0){pr._zig=spec.zigzag;pr._zigDir=-(pr._zigDir||1);
        const sp=Math.hypot(pr.vx,pr.vy),a=Math.atan2(pr.vy,pr.vx)+pr._zigDir*0.62;
        pr.vx=Math.cos(a)*sp;pr.vy=Math.sin(a)*sp;
        if(spec.secondary&&projs.length<PROJ_CAP)
          projs.push(Object.assign({},pr,{vx:Math.cos(a+pr._zigDir*1.2)*sp*0.85,
            vy:Math.sin(a+pr._zigDir*1.2)*sp*0.85,life:0.55,dmg:pr.dmg*0.55,
            spec:null,hit:new Set(pr.hit)}));}}
    if(pr.homing&&pr.homing.hp>0&&!pr.homing.dead){ // teleguiado persegue o alvo
      const sp=Math.hypot(pr.vx,pr.vy)||480,a=Math.atan2(pr.homing.y-pr.y,pr.homing.x-pr.x);
      const ca=Math.atan2(pr.vy,pr.vx);let da=a-ca;
      while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
      const na=ca+clamp(da,-4.6*dt,4.6*dt);
      pr.vx=Math.cos(na)*sp;pr.vy=Math.sin(na)*sp;}
    if(pr.helix){pr.helix.ang+=dt*(pr.helix.fixed?3.2:7.5);if(!pr.helix.fixed)pr.helix.r+=dt*150; // Spectral Helix espirala ao redor do jogador
      pr.x=P.x+Math.cos(pr.helix.ang)*pr.helix.r;pr.y=P.y+Math.sin(pr.helix.ang)*pr.helix.r*0.8;
      pr.vx=-Math.sin(pr.helix.ang)*300;pr.vy=Math.cos(pr.helix.ang)*300;pr.life-=dt;
      if(pr.vfx&&(pr._trailT=(pr._trailT||0)-dt)<=0){pr._trailT=0.035;trailFx(parts,PART_CAP,pr.x,pr.y,pr.vfx,pr.vx,pr.vy);}}
    if(spec&&spec.secondFormPierce&&!pr._second&&(time-pr.born)>0.34){pr._second=true; // Ice Spear muda de forma
      pr.pierce=99;pr.critC+=45;burstFx(parts,PART_CAP,pr.x,pr.y,pr.vfx,8,180);}
    if(spec&&spec.trailZone&&(pr._zoneT=(pr._zoneT||0)-dt)<=0){pr._zoneT=0.34; // Creeping Frost deixa geada que avança
      const sp=Math.hypot(pr.vx,pr.vy)||1;
      addZone(spec.trailZone,pr.x,pr.y,82,2.4,pr.group,pr.vfx,
        {vx:pr.vx/sp*55,vy:pr.vy/sp*55});}
    // Wall of Force: projétil aliado colide e encadeia a partir da parede
    if(!pr._forceChained)for(const w of walls)if(w.kind==='force'){
      if(segDist(pr.x,pr.y,w)<26){pr._forceChained=true;
        const nx=nearest(pr.x,pr.y,330,pr.hit);
        if(nx){lines.push({vfx:w.vfx,seed:rnd(0,9),x1:pr.x,y1:pr.y,x2:nx.x,y2:nx.y,life:.2,color:'#8a7aff',width:4});
          hurtEnemy(nx,pr.dmg*0.8,false,{element:pr.element,proj:true});pr.hit.add(nx);}
        break;}}
    // Flame Wall: projétil que atravessa ganha fogo
    if(!pr._flameBuffed)for(const w of walls)if(w.kind==='flame'){
      const d=segDist(pr.x,pr.y,w);if(d<26){pr._flameBuffed=true;pr.dmg*=1.3;
        if(pr.element==='physical')pr.element='fire';
        burstFx(parts,PART_CAP,pr.x,pr.y,w.vfx,6,140);break;}}
    if(spec&&spec.orbZap&&(pr._zapT=(pr._zapT||0)-dt)<=0){pr._zapT=spec.zapInterval||0.42;
      const zt=nearest(pr.x,pr.y,spec.zapR||165,pr._zapped); // orbe zapa ao passar
      if(zt){pr._zapped=pr._zapped||new Set();pr._zapped.add(zt);
        lines.push({vfx:pr.vfx,seed:rnd(0,9),x1:pr.x,y1:pr.y-10,x2:zt.x,y2:zt.y-12,life:.16,color:'#ffe94d',width:4});
        hurtEnemy(zt,pr.dmg*0.75,false,{element:'lightning',ailment:55,proj:true});
        impactSfx(spec,pr.vfx);}}
    if(spec&&spec.spiralShards&&(pr._shardT=(pr._shardT||0)-dt)<=0){pr._shardT=spec.shardInterval||0.3;
      pr._shardAng=(pr._shardAng||0)+2.4; // olho cospe shards em espiral
      if(projs.length<PROJ_CAP)projs.push({x:pr.x,y:pr.y-8,vx:Math.cos(pr._shardAng)*520,
        vy:Math.sin(pr._shardAng)*520,r:6,life:0.7,color:pr.color,vfx:pr.vfx,born:time,
        dmg:pr.dmg*0.6,critC:pr.critC,critMulti:pr.critMulti,element:'cold',ailment:45,
        pierce:1,chain:0,fork:0,dot:0,knock:0,leech:0,spec:null,group:pr.group,hit:new Set()});}
    if(pr.thornPods&&(pr._podT=(pr._podT||0)-dt)<=0){pr._podT=0.16; // Scourge Arrow solta espinhos
      addZone('thorn',pr.x,pr.y,72,2.2,pr.group,pr.vfx,{tick:0.1,podDmg:pr.podDmg});}
    for(const z of zones)if(z.kind==='tornado'&&!pr._tornadoBuffed&&dist2(z,pr)<z.r*z.r){
      pr._tornadoBuffed=true;pr.dmg*=1.45; // Tornado reflete/amplifica projétil aliado
      burstFx(parts,PART_CAP,pr.x,pr.y,z.vfx,8,170);break;}
    if(!pr.helix){pr.x+=pr.vx*dt;pr.y+=pr.vy*dt;pr.life-=dt;}
    if(spec&&spec.explodeOnEnd&&pr.life<=0&&!pr._exploded){pr._exploded=true; // Kinetic Blast explode no fim
      lines.push({vfx:pr.vfx,nova:true,x:pr.x,y:pr.y,r:8,maxR:spec.aoe||95,life:.3,color:pr.color});
      grid.query(pr.x,pr.y,(spec.aoe||95)+44,e=>{if(dist2(pr,e)<((spec.aoe||95)+e.r)**2)
        hurtEnemy(e,pr.dmg*0.75,false,{element:pr.element,proj:true});});}
    if(pr.lobAoe&&pr.life<=0){ // magma/frasco/orbe pousa e explode em área
      const R=pr.lobAoe;lines.push({vfx:pr.vfx,nova:true,x:pr.x,y:pr.y,r:8,maxR:R,life:.3,color:pr.color});
      shapeLine(pr.vfx,pr.x,pr.y-10,1.2);impactSfx(spec,pr.vfx);
      grid.query(pr.x,pr.y,R+44,e=>{if(dist2(pr,e)<(R+e.r)*(R+e.r)){
        hurtEnemy(e,pr.dmg,false,{element:pr.element,proj:true});
        if(spec&&spec.poison){e.ail=e.ail||{};e.ail.poison=e.ail.poison||[];
          e.ail.poison.push({dps:pr.dmg*0.4,t:3});}}});
      if(spec&&spec.poison)addZone('toxic',pr.x,pr.y,R*0.8,2.4,pr.group,pr.vfx);
      if(spec&&spec.geyser)addZone('geyser',pr.x,pr.y,105,spec.geyserT||3.6,pr.group,pr.vfx,{tick:0.1});}
    if(pr.vfx&&(pr._trailT=(pr._trailT||0)-dt)<=0){pr._trailT=0.035;trailFx(parts,PART_CAP,pr.x,pr.y,pr.vfx,pr.vx,pr.vy);}
    grid.query(pr.x,pr.y,pr.r+46,e=>{if(e.hp<=0||e.converted>0||pr.hit.has(e))return;
      if(dist2(pr,e)<(pr.r+e.r)*(pr.r+e.r)){pr.hit.add(e);
        const crit=Math.random()*100<(pr.critC+(e.mark&&e.mark.kind==='assassin'&&e.mark.t>0?45:0));
        let dmg=pr.dmg*(crit?(pr.critMulti||150)/100:1);
        if(P.corruptingT>0&&pr.group){e.corrupting={stacks:Math.min(10,((e.corrupting&&e.corrupting.stacks)||0)+1),t:5,group:pr.group};
          P.hp=Math.max(1,P.hp-P.maxhp*0.004);}
        if(spec&&spec.falloff)dmg*=0.35+0.65*clamp(pr.life/0.85,0,1); // Freezing Pulse cai com a distância
        const ail=spec&&spec.noAilment?0:pr.ailment;
        hurtEnemy(e,dmg,crit,{dot:pr.dot,knock:pr.knock,leech:pr.leech,leechMana:pr.leechMana,ailment:ail,element:pr.element,proj:true,group:pr.group,pcoc:pr.pcoc,enduranceStun:pr.enduranceStun,gem:pr.group&&pr.group.active});
        if(spec&&spec.essenceDot)e.essence={dps:pr.dmg*0.55,t:4,group:pr.group}; // Essence Drain: DoT que regenera
        if(spec&&spec.soulrendDot)e.soulrend={dps:pr.dmg*0.6,t:4,group:pr.group}; // Soulrend: DoT teleguiado
        if(spec&&spec.impale){e.impale=e.impale||{n:0,t:0};e.impale.n=Math.min(5,e.impale.n+1);e.impale.t=5;}
        if(spec&&spec.somaticBarrier&&!e.somatic){e.somatic={hp:pr.dmg*2.4,t:5,group:pr.group}; // barreira no alvo
          floater(e.x,e.y-e.r-34,'🛡 Somatic Shell','#5a8aff');}
        if(spec&&spec.fuse){const f=e.explosiveArrow=e.explosiveArrow||{n:0,t:spec.fuseT,group:pr.group};
          f.n=Math.min(8,f.n+1);f.t=spec.fuseT;f.group=pr.group; // finca e acumula
          floater(e.x,e.y-e.r-30,'🧨 ×'+f.n,'#ffb03c');}
        if(spec&&spec.splitOnHit&&!pr._split){pr._split=true; // Tornado Shot explode em secundários
          for(let i=0;i<(spec.secondary||8);i++){if(projs.length>=PROJ_CAP)break;
            const a=i/(spec.secondary||8)*6.283+rnd(-0.15,0.15);
            projs.push(Object.assign({},pr,{x:e.x,y:e.y-10,vx:Math.cos(a)*560,vy:Math.sin(a)*560,
              life:0.65,dmg:pr.dmg*0.6,spec:null,hit:new Set([e])}));}}
        if(spec&&spec.tether)e.tether={t:4}; // Ensnaring Arrow: corda prende
        if(spec&&spec.exposure)e.exposure={t:4,element:Math.random()<0.5?'fire':'lightning'}; // Wave of Conviction
        if(spec&&spec.powerChargeOnKill)e.siphonMark=true;
        if(pr.bleedGuaranteed){e.ail=e.ail||{};e.ail.bleed={dps:pr.dmg*0.5,t:5};}
        if(spec&&spec.corpsesOnHit)for(let i=0;i<spec.corpsesOnHit;i++) // Unearth cria cadáveres
          if(corpses.length<44)corpses.push({x:e.x+rnd(-60,60),y:e.y+rnd(-45,45),maxhp:120,r:15,life:16,seed:rnd(0,6.28)});
        if(spec&&spec.igniteMul&&e.ail&&e.ail.ignite)e.ail.ignite.dps*=spec.igniteMul;
        if(spec&&spec.bleedMul){e.ail=e.ail||{}; // Puncture: sangra muito mais andando
          e.ail.bleed={dps:pr.dmg*0.42*spec.bleedMul,t:5};}
        if(pr.vfx)burstFx(parts,PART_CAP,e.x,e.y,pr.vfx,pr.vfx.impact==='burst'?14:8,pr.vfx.impact==='cracks'?150:210);
        impactSfx(spec,pr.vfx);
        if(spec&&spec.aoe){const R=spec.aoe; // Fireball/Rolling Magma/Purifying Flame
          lines.push({vfx:pr.vfx,nova:true,x:e.x,y:e.y,r:8,maxR:R,life:.3,color:pr.color});
          shapeLine(pr.vfx,e.x,e.y-14,1.5);
          grid.query(e.x,e.y,R+44,o=>{if(o!==e&&dist2(e,o)<(R+o.r)*(R+o.r))
            hurtEnemy(o,pr.dmg*(spec.aoeFrac||0.7),false,{element:pr.element,ailment:ail});});}
        if(spec&&spec.coneBehind){const cb=spec.coneBehind,a=Math.atan2(pr.vy,pr.vx); // Ice Shot
          lines.push({vfx:pr.vfx,cone:true,x:e.x,y:e.y,r:cb.range,ang:a,arcHalf:cb.arcHalf,seed:rnd(0,9),life:.24,color:pr.color});
          coneHit(e,a,cb.range,cb.arcHalf,o=>{if(o!==e)
            hurtEnemy(o,pr.dmg*cb.dmgFrac,false,{element:'cold',ailment:50});});}
        if(spec&&spec.secondaryHits){let n=0; // Lightning Arrow: acertos nos vizinhos
          grid.query(e.x,e.y,spec.secondaryR,o=>{if(o!==e&&n<spec.secondaryHits&&
            dist2(e,o)<spec.secondaryR*spec.secondaryR){n++;
            lines.push({vfx:pr.vfx,seed:rnd(0,9),x1:e.x,y1:e.y,x2:o.x,y2:o.y,life:.15,color:pr.color});
            hurtEnemy(o,pr.dmg*0.6,false,{element:'lightning',ailment:35});}});}
        if(spec&&spec.zoneOnImpact){const zi=spec.zoneOnImpact; // Caustic poça / consecrated
          addZone(zi.kind,e.x,e.y,zi.r,zi.life,pr.group,pr.vfx);
          shapeLine(pr.vfx,e.x,e.y-12,1.3);}
        if(e.mark&&e.mark.t>0&&pr.group){ // Sniper's Mark: projétil divide do marcado
          let n=0;grid.query(e.x,e.y,300,o=>{if(o!==e&&n<2&&o.hp>0&&projs.length<PROJ_CAP){n++;
            const a=Math.atan2(o.y-e.y,o.x-e.x);
            projs.push(Object.assign({},pr,{x:e.x,y:e.y-8,vx:Math.cos(a)*560,vy:Math.sin(a)*560,
              life:0.7,dmg:pr.dmg*0.7,spec:null,hit:new Set([e])}));}});}
        if(spec&&spec.fragment){for(let i=0;i<spec.fragment;i++){ // Splitting Steel fragmenta
          if(projs.length>=PROJ_CAP)break;
          const a=Math.atan2(pr.vy,pr.vx)+(i-(spec.fragment-1)/2)*0.5;
          projs.push(Object.assign({},pr,{vx:Math.cos(a)*540,vy:Math.sin(a)*540,life:0.6,
            dmg:pr.dmg*0.55,spec:null,hit:new Set(pr.hit)}));}}
        if(pr.chain>0){let cur=e; // encadeia saltando (Cobra Lash chicoteia a matilha)
          while(pr.chain>0){const nx=nearest(cur.x,cur.y,250,pr.hit);if(!nx)break;
            lines.push({vfx:pr.vfx,seed:rnd(0,9),x1:cur.x,y1:cur.y,x2:nx.x,y2:nx.y,life:.16,color:pr.color});
            hurtEnemy(nx,pr.dmg*((spec&&spec.chainFrac)||0.65),false,{dot:pr.dot,element:pr.element,ailment:ail});
            if(spec&&spec.poison){nx.ail=nx.ail||{};nx.ail.poison=nx.ail.poison||[];
              nx.ail.poison.push({dps:pr.dmg*0.3,t:2.5});}
            pr.hit.add(nx);cur=nx;pr.chain--;}}
        if(spec&&spec.poison){e.ail=e.ail||{};e.ail.poison=e.ail.poison||[];
          e.ail.poison.push({dps:pr.dmg*0.3,t:2.5});}
        if(pr.arrowNova&&!pr._novaDone){pr._novaDone=true; // Arrow Nova: nova de flechas no impacto
          const nn=6+pr.arrowNova*2;
          for(let i=0;i<nn&&projs.length<PROJ_CAP;i++){const a=i/nn*6.283;
            projs.push(Object.assign({},pr,{x:e.x,y:e.y-10,vx:Math.cos(a)*560,vy:Math.sin(a)*560,
              life:0.65,dmg:pr.dmg*0.6,arrowNova:0,spec:null,hit:new Set([e])}));}
          lines.push({vfx:pr.vfx,nova:true,x:e.x,y:e.y,r:8,maxR:80,life:.28,color:pr.color});}
        if(pr.fork>0&&projs.length<PROJ_CAP){for(let i=0;i<2;i++){const a=Math.atan2(pr.vy,pr.vx)+(i?0.55:-0.55);
          projs.push(Object.assign({},pr,{vx:Math.cos(a)*540,vy:Math.sin(a)*540,life:0.7,fork:pr.fork-1,spec:null,hit:new Set(pr.hit)}));}} // Fork bifurca; Greater/Awakened bifurca de novo
        if(pr.gyreLeft>0){pr.gyreLeft--; // Venom Gyre ricocheteia e guarda lâminas
          P.gyre.n=Math.min(8,P.gyre.n+1);P.gyre.t=5;P.gyre.group=pr.group;
          const nx=nearest(e.x,e.y,320,pr.hit);
          if(nx){const sp=Math.hypot(pr.vx,pr.vy),a=Math.atan2(nx.y-pr.y,nx.x-pr.x);
            pr.vx=Math.cos(a)*sp;pr.vy=Math.sin(a)*sp;pr.homing=nx;
            if(pr.life<0.6)pr.life=0.6;}
          else pr.life=0;}
        else if(spec&&spec.ricochet>0){spec===pr.spec&&(pr._rico=(pr._rico||spec.ricochet)-1); // Spark ricocheteia
          if(pr._rico>=0){const sp=Math.hypot(pr.vx,pr.vy),a=rnd(0,6.28);
            pr.vx=Math.cos(a)*sp;pr.vy=Math.sin(a)*sp;pr.hit.delete(e);
            if(pr.life<0.4)pr.life=0.4;}
          else pr.life=0;}
        else if(spec&&spec.shieldThrow){pr._bounces=(pr._bounces===undefined?spec.bounces:pr._bounces)-1;
          if(pr._bounces>=0){const nx=nearest(e.x,e.y,340,pr.hit); // ricocheteia entre inimigos
            if(nx){const sp=Math.hypot(pr.vx,pr.vy),a=Math.atan2(nx.y-pr.y,nx.x-pr.x);
              pr.vx=Math.cos(a)*sp;pr.vy=Math.sin(a)*sp;pr.homing=nx;
              if(pr.life<0.7)pr.life=0.7;}
            else{const a=Math.atan2(P.y-pr.y,P.x-pr.x),sp=Math.hypot(pr.vx,pr.vy); // e volta pra você
              pr.vx=Math.cos(a)*sp;pr.vy=Math.sin(a)*sp;pr.homing=null;pr.hit.clear();
              if(pr.life<0.8)pr.life=0.8;}}
          else pr.life=0;}
        else if(pr.pierce>0)pr.pierce--;else pr.life=0;
        return false;}});}
  projs=projs.filter(p=>p.life>0);
  // minions
  // Entidades aliadas: vida própria, duração, morte e reinvocação pela gema
  for(const mn of minions){if(mn.dead)continue;mn.flash=Math.max(0,(mn.flash||0)-dt);if(mn.atkT>0)mn.atkT-=dt;mn.walkPhase=(mn.walkPhase||0)+dt*9;
    if(mn.life>0){mn.life-=dt;if(mn.life<=0){mn.dead=true;burst(mn.x,mn.y,mn.color,8,110);continue;}}
    const g=mn.group,m=modsOf(g);
    if(mn.kind==='armament'){ // Holy Armament: formação ao redor, invulnerável, golpeia junto
      const idx=minions.filter(x=>x.kind==='armament'&&x.group===g).indexOf(mn);
      const a=time*1.6+idx*2.1,tx=P.x+Math.cos(a)*58,ty=P.y-34+Math.sin(a)*22;
      mn.x+=(tx-mn.x)*Math.min(1,dt*7);mn.y+=(ty-mn.y)*Math.min(1,dt*7);continue;}
    if(mn.kind==='relic'){ // segue o jogador (não persegue); nova é no acerto dele
      const tx=P.x+Math.cos(time*1.3)*46,ty=P.y-52+Math.sin(time*2.1)*8;
      mn.x+=(tx-mn.x)*Math.min(1,dt*5);mn.y+=(ty-mn.y)*Math.min(1,dt*5);
      if(dist2(mn,P)<220*220)P.hp=Math.min(P.maxhp,P.hp+P.maxhp*0.004*dt);continue;}
    mn.hp=Math.min(mn.maxhp,mn.hp+mn.maxhp*0.006*dt); // regen leve de minion
    if(mn.maxes>0&&time-(mn.lastHurtAt??-99)>2) // F8: ES recarrega após 2s sem apanhar
      mn.es=Math.min(mn.maxes,(mn.es||0)+mn.maxes*0.33*dt);
    if(mn.kind==='golem'){const gk=mn.golemKind||(/Flame/.test(g.active)?'flame':/Ice/.test(g.active)?'ice':
        /Lightning/.test(g.active)?'lightning':/Chaos/.test(g.active)?'chaos':
        /Carrion/.test(g.active)?'carrion':'stone');
      mn.golemKind=gk;
      P.golemBuffs=P.golemBuffs||{};
      P.golemBuffs[{flame:'damage',ice:'crit',lightning:'speed',chaos:'lessPhysical',
        carrion:'minionDamage',stone:'regen'}[gk]]=0.6; // buff nomeado, lido de verdade
      if(gk==='stone')P.hp=Math.min(P.maxhp,P.hp+P.maxhp*0.005*dt);}
    if(mn.convT>0){mn.convT-=dt;mn.hp=Math.min(mn.maxhp,mn.hp+mn.maxhp*0.05*dt);} // Convocation regen
    if(mn.offerT>0)mn.offerT-=dt;
    if(mn.kind==='skitterbot'&&mn.bot){mn._auraT=(mn._auraT||0)-dt; // aura de shock/chill do bot
      if(mn._auraT<=0){mn._auraT=0.5;
        grid.query(mn.x,mn.y,165,e=>{if(e.hp>0&&dist2(mn,e)<165*165){e.ail=e.ail||{};
          if(mn.bot==='shock')e.ail.shock={pct:15,t:2};
          else e.ail.chill=Math.max(e.ail.chill||0,1.6);}});}}
    const beh=mn.defense?.behavior||mn.behavior||'aggressive'; // F8 comportamento por tipo
    const ranged=beh==='ranged'||beh==='kite'||['clone','spectre','skitterbot','sentinel','crawler','phantasm','wisp','hextoad'].includes(mn.kind)||
      (mn.supportFx&&mn.supportFx.includes('frostmage'))|| // Frostmage conjura gelo
      (mn.kind==='golem'&&(mn.golemKind==='flame'||mn.golemKind==='lightning')); // golems elementais atiram
    let t=nearest(mn.x,mn.y,mn.defense?.aggro||(ranged?560:520));
    if(mn.supportFx&&mn.supportFx.includes('predator')){ // Predator: minions focam a presa marcada
      let marked=null;grid.query(mn.x,mn.y,640,e=>{if(e.mark&&e.mark.t>0&&e.mark.kind==='predator')marked=e;});
      if(marked)t=marked;}
    const followD=Math.sqrt(dist2(mn,P));
    const tx=t?t.x:P.x+Math.cos(time*1.4+minions.indexOf(mn)*2.1)*66;
    const ty=t?t.y:P.y+Math.sin(time*1.4+minions.indexOf(mn)*2.1)*66;
    const dx=tx-mn.x,dy=ty-mn.y,d=Math.hypot(dx,dy)||1;
    const wantD=mn.defense?.wantDist??(ranged?230:34);
    const leash=beh==='guard'?260:620; // guardião não abandona o dono
    if(mn.speed>0&&(followD>leash||!t||d>wantD||(beh==='kite'&&t&&d<wantD*0.55))){
      const kiteBack=beh==='kite'&&t&&d<wantD*0.55&&followD<=leash;
      const gx=kiteBack?mn.x-(t.x-mn.x):followD>leash?P.x:tx;
      const gy=kiteBack?mn.y-(t.y-mn.y):followD>leash?P.y:ty;
      const gdx=gx-mn.x,gdy=gy-mn.y,gd=Math.hypot(gdx,gdy)||1;
      const sp=mn.speed*(followD>leash?1.8:1);
      if(kiteBack||gd>(t&&followD<=leash?wantD:8)){mn.x+=gdx/gd*sp*dt;mn.y+=gdy/gd*sp*dt;}}
    if(mn.supportFx&&mn.supportFx.length){mn._fxT=(mn._fxT||0)-dt; // ETAPA 4 aura/comportamento
      if(mn._fxT<=0){mn._fxT=0.55;const fx=mn.supportFx;
        if(fx.includes('infernal')){lines.push({vfx:g.vfx,nova:true,x:mn.x,y:mn.y,r:8,maxR:105,life:.3,color:'#ff7a2a'});
          aoeHit(mn.x,mn.y,105,g,11,{element:'fire',ailment:45,supportProc:true});mn.hp-=mn.maxhp*0.01;}
        if(fx.includes('army'))grid.query(mn.x,mn.y,170,e=>{if(dist2(mn,e)<170*170)
          e.exposure={t:2,element:elemOf(g,m).name==='physical'?'fire':elemOf(g,m).name};});
        if(fx.includes('devour')){const c=nearestCorpse(mn.x,mn.y,300);
          if(c){corpses.splice(corpses.indexOf(c),1);
            lines.push({vfx:g.vfx,seed:rnd(0,9),x1:c.x,y1:c.y,x2:mn.x,y2:mn.y-20,life:.3,color:'#9fe870'});
            mn.hp=Math.min(mn.maxhp,mn.hp+mn.maxhp*0.25);}}
        if(fx.includes('frigid')){lines.push({vfx:g.vfx,x1:P.x,y1:P.y-28,x2:mn.x,y2:mn.y-24,life:.55,color:'#7fd8ff',width:4});
          grid.query((P.x+mn.x)/2,(P.y+mn.y)/2,Math.hypot(mn.x-P.x,mn.y-P.y)/2+50,e=>{
            if(e.hp>0&&segDist(e.x,e.y,{x1:P.x,y1:P.y-28,x2:mn.x,y2:mn.y-24})<36+e.r){
              e.ail=e.ail||{};e.ail.chill=Math.max(e.ail.chill||0,1.6);
              hurtEnemy(e,groupDamage(g,8),false,{element:'cold',supportProc:true});}});}
        if(fx.includes('guardian')||fx.includes('companionship'))
          P.hp=Math.min(P.maxhp,P.hp+P.maxhp*0.004);
        if(fx.includes('pact')||fx.includes('sacrifice')){mn.hp-=mn.maxhp*0.02;
          P.supportBuffs.pact=2;}
        if(fx.includes('kinetic')&&mn.hp<mn.maxhp*0.3&&!mn.invuln){mn.dead=true; // explode instável
          lines.push({vfx:g.vfx,nova:true,x:mn.x,y:mn.y,r:10,maxR:125,life:.36,color:'#c9a0ff'});
          aoeHit(mn.x,mn.y,125,g,20,{supportProc:true});continue;}}}
    mn.cd-=dt;
    if(t&&mn.cd<=0&&d<(ranged?560:52)){
      mn.cd=ranged?0.85:0.55;mn.atkT=0.2;mn.face=t.x<mn.x?-1:1;const crit=Math.random()*100<critChanceNow(m);
      const dmg=groupDamage(g,ranged?13:12)*P.minionMul*m.minionDmg*(mn.dmgMul||1)*(mn.offerT>0?(mn.offerKind==='flesh'?1.3:mn.offerKind==='spirit'?1.25:1.12):1)*(crit?(P.critMulti+m.critMulti)/100:1); // offering buffa
      if(ranged){const a=Math.atan2(t.y-mn.y,t.x-mn.x);
        if(mn.kind==='hextoad'){t.curse={name:'Maldição (Hextoad)',t:5,group:g,icon:'🐸',color:'#9fe870'};
          shapeLine(g.vfx,t.x,t.y-t.r-34,1.05);}
        if(projs.length<PROJ_CAP)projs.push({x:mn.x,y:mn.y-8,vx:Math.cos(a)*560*m.projSpeed,vy:Math.sin(a)*560*m.projSpeed,r:6*m.projSize,life:1.1,color:m.tint||mn.color,vfx:g.vfx,born:time,
          dmg,critC:critChanceNow(m),critMulti:P.critMulti+m.critMulti,element:elemOf(g,m).name,ailment:m.ailment,pierce:m.pierce,chain:m.chain,fork:m.fork,returning:m.returning,arrowNova:m.arrowNova,dot:m.dot,knock:0,leech:0,group:g,hit:new Set()});}
      else{hurtEnemy(t,dmg*(P.golemBuffs&&P.golemBuffs.minionDamage>0&&mn.kind!=='golem'?1.18:1),
          crit,{dot:m.dot,element:elemOf(g,m).name,ailment:m.ailment,group:g,melee:true});
        if(mn.kind==='reaper'){t.ail=t.ail||{};t.ail.bleed={dps:dmg*0.45,t:5};} // foice com bleed
        if(mn.kind==='golem'&&mn.golemKind==='stone'&&Math.random()<0.3){ // slam do Stone Golem
          lines.push({vfx:g.vfx,nova:true,x:mn.x,y:mn.y,r:10,maxR:110,life:.32,color:'#d8a05a'});
          aoeHit(mn.x,mn.y,110,g,15,{knock:1.5});}
        if(mn.shatter){mn.dead=true; // soldado de gelo se estilhaça após golpear
          burstFx(parts,PART_CAP,mn.x,mn.y,g.vfx,14,220);
          aoeHit(mn.x,mn.y,92,g,13,{element:'cold',ailment:55});}
        if(g.vfx)burstFx(parts,PART_CAP,t.x,t.y,g.vfx,6,170);}}}
  minions=minions.filter(mn=>!mn.dead&&mn.hp>0);
  for(const t of totems){if(t.dead)continue;t.flash=Math.max(0,(t.flash||0)-dt);if(t.atkT>0)t.atkT-=dt;
    t.life-=dt;if(t.life<=0||t.hp<=0){t.dead=true;burst(t.x,t.y,t.color,14,150);continue;}
    if(t.kind==='banner'){ // aura do estandarte enquanto o jogador está perto
      if(dist2(t,P)<(t.auraR||250)*(t.auraR||250)){if(t.dread)P.impaleT=0.4;else if(t.defensive)P.defianceT=0.4;else P.bannerT=0.4;}
      continue;}
    if(t.subtype==='searing'){ // feixe ligando totem-jogador-totems: DoT em quem toca
      t._beamT=(t._beamT||0)-dt;
      const anchors=[P,...totems.filter(x=>x!==t&&!x.dead&&x.subtype==='searing')];
      if(t._beamT<=0){t._beamT=0.4;
        for(const a of anchors){
          lines.push({vfx:t.group.vfx,x1:t.x,y1:t.y-40,x2:a.x,y2:a.y-24,life:.42,color:'#ff8a3c',width:5});
          grid.query((t.x+a.x)/2,(t.y+a.y)/2,Math.hypot(a.x-t.x,a.y-t.y)/2+60,e=>{
            if(e.hp>0&&segDist(e.x,e.y,{x1:t.x,y1:t.y-40,x2:a.x,y2:a.y-24})<34+e.r)
              hurtEnemy(e,groupDamage(t.group,11),false,{element:'fire',ailment:40});});}}
      continue;}
    if(t.entityFx&&t.entityFx.includes('flamewood')){t._fwT=(t._fwT||0)-dt; // Flamewood cospe fogo
      if(t._fwT<=0){t._fwT=0.9;const ft=nearest(t.x,t.y,520);
        if(ft&&projs.length<PROJ_CAP){const a=Math.atan2(ft.y-t.y,ft.x-t.x);
          projs.push({x:t.x,y:t.y-40,vx:Math.cos(a)*540,vy:Math.sin(a)*540,r:7,life:0.95,
            color:'#ff7a2a',vfx:t.group.vfx,born:time,dmg:groupDamage(t.group,14),critC:P.crit,
            critMulti:P.critMulti,element:'fire',ailment:50,pierce:0,chain:0,fork:0,dot:0,
            knock:0,leech:0,spec:null,group:t.group,hit:new Set()});}}}
    if(t.entityFx&&t.entityFx.includes('focused')){const ft=nearest(t.x,t.y,560); // feixe de mira
      if(ft)lines.push({vfx:t.group.vfx,x1:t.x,y1:t.y-36,x2:ft.x,y2:ft.y-12,life:.1,color:'#ffd94d',width:2});}
    t.cd-=dt;
    if(t.cd<=0){const cd=castGroup(t.group,t);t.cd=Math.max(0.35,(cd||0.8)*modsOf(t.group).cooldownMul);}}
  totems=totems.filter(t=>!t.dead&&t.hp>0);
  for(const tr of traps){if(tr.dead)continue;tr.flash=Math.max(0,(tr.flash||0)-dt);
    tr.life-=dt;if(tr.armT>0)tr.armT-=dt;
    if(tr.life<=0||tr.hp<=0){tr.dead=true;continue;}
    if(tr.subtype==='pyroclast'&&tr.armT<=0&&dist2(tr,P)<260*260)P.pyroCritT=0.4; // aura de crit da mina
    if((tr.mineMode==='charged'||tr.mineMode==='high-impact')&&tr.armT<=0&&dist2(tr,P)<280*280)
      P.pyroCritT=0.4; // Charged/High-Impact Mine: aura de crit visível no draw
    if(tr.subtype==='stormblast'&&tr.armT<=0){tr._auraT=(tr._auraT||0)-dt; // aura de shock da mina
      if(tr._auraT<=0){tr._auraT=0.5;
        grid.query(tr.x,tr.y,150,e=>{if(dist2(tr,e)<150*150){
          e.ail=e.ail||{};e.ail.shock={pct:15,t:2};}});}}
    if(tr.detonateAt&&time>=tr.detonateAt){castGroup(tr.group,tr);tr.dead=true;continue;}
    if(tr.armT<=0&&!tr.mine&&!tr.manualOnly){const e=nearest(tr.x,tr.y,82);
      if(e&&!(e.converted>0)){castGroup(tr.group,tr);tr.dead=true;burst(tr.x,tr.y,tr.color,16,190);
        if(tr.mineMode==='blastchain')traps.filter(x=>x!==tr&&x.group===tr.group&&!x.dead)
          .forEach((x,i)=>{x.detonateAt=time+0.12*(i+1);});}} // Blastchain: detona em cadeia
    else if(tr.armT<=0&&tr.mine&&!tr.manualOnly){const e=nearest(tr.x,tr.y,64); // mina: detona de perto ou via Detonate Mines (Smoke só manual)
      if(e&&!(e.converted>0)){castGroup(tr.group,tr);tr.dead=true;burst(tr.x,tr.y,tr.color,16,190);}}}
  traps=traps.filter(t=>!t.dead&&t.hp>0);
  // paredes: Flame Wall queima quem cruza; Frost Wall bloqueia (no movimento)
  for(const w of walls){w.life-=dt;w.tick-=dt;
    if(w.kind==='flame'&&w.tick<=0){w.tick=0.4;
      grid.query(w.cx,w.cy,230,e=>{if(segDist(e.x,e.y,w)<34)
        hurtEnemy(e,groupDamage(w.group,9),false,{element:'fire',ailment:30});});}}
  walls=walls.filter(w=>w.life>0);
  for(const c of corpses)c.life-=dt;corpses=corpses.filter(c=>c.life>0);
  for(const z of zones){z.life-=dt;z.tick-=dt;
    if(z.kind==='orb'){ // raios periódicos + extra ao conjurar raio dentro
      if(z.zapNow||z.tick<=0){z.zapNow=false;z.tick=0.55;let n=0;
        const targets=[];grid.query(z.x,z.y,z.r,e=>{if(e.hp>0&&dist2(z,e)<z.r*z.r)targets.push(e);});
        targets.sort((a,b)=>dist2(z,a)-dist2(z,b));
        for(const e of targets.slice(0,3)){n++;
          lines.push({vfx:z.vfx,seed:rnd(0,9),x1:z.x,y1:z.y-26,x2:e.x,y2:e.y,life:.16,color:'#a8d8ff',width:4});
          hurtEnemy(e,groupDamage(z.group,16),false,{element:'lightning',ailment:40});}
        if(n)impactSfx({sound:'thunder'},z.vfx);}
      continue;}
    if(z.kind==='frostbomb'){z.explodeT-=dt;
      if(z.tick<=0){z.tick=0.4; // pulso: debuff de regen/resistência
        grid.query(z.x,z.y,z.r,e=>{if(dist2(z,e)<z.r*z.r){
          e.frostShred={t:2};e.slow=Math.max(e.slow,0.8);}});}
      if(z.explodeT<=0){z.life=0;
        lines.push({vfx:z.vfx,nova:true,x:z.x,y:z.y,r:10,maxR:z.r,life:.34,color:z.color});
        shapeLine(z.vfx,z.x,z.y-16,2.0);impactSfx({sound:'shatter'},z.vfx);
        grid.query(z.x,z.y,z.r+44,e=>{if(dist2(z,e)<(z.r+e.r)*(z.r+e.r))
          hurtEnemy(e,groupDamage(z.group,z.dmg||34),false,{element:'cold',ailment:55});});}
      continue;}
    if(z.kind==='portal'){if(dist2(z,P)<46*46)return endRun(true,'portal');continue;} // pisou: sai da run
    if(z.kind==='spikes'||z.kind==='fissure'||z.kind==='rune'||z.kind==='divineOrb')continue;
    if(z.kind==='bladestorm'||z.kind==='rageVortex'){ // tempestade/vórtice que fica e gira
      if(z.vx||z.vy){z.x+=z.vx*dt;z.y+=z.vy*dt;z.vx*=0.985;z.vy*=0.985;}
      if(z.tick<=0){z.tick=0.38;aoeHit(z.x,z.y,z.r,z.group,13,{knock:0.6});}
      continue;}
    if(z.kind==='flamethrower'){z.ang+=dt*1.5; // cone girando
      if(z.tick<=0){z.tick=0.3;
        lines.push({vfx:z.vfx,cone:true,x:z.x,y:z.y-10,r:z.r,ang:z.ang,arcHalf:0.52,seed:rnd(0,9),life:.32,color:'#ff7a2a'});
        coneHit(z,z.ang,z.r,0.52,e=>hurtEnemy(e,groupDamage(z.group,12),false,{element:'fire',ailment:50}));}
      continue;}
    if(z.kind==='seismic'){z.waveT-=dt; // ondas repetidas
      if(z.waveT<=0&&z.waves>0){z.waveT=0.5;z.waves--;
        lines.push({vfx:z.vfx,nova:true,x:z.x,y:z.y,r:12,maxR:z.r,life:.36,color:'#d8a05a'});
        shapeLine(z.vfx,z.x,z.y-16,1.7);impactSfx({sound:'slam'},z.vfx);
        aoeHit(z.x,z.y,z.r,z.group,17,{knock:1.2});}
      continue;}
    if(z.kind==='spire'){if(z.tick<=0){z.tick=0.45; // espira dispara raios repetidos
        const e=nearest(z.x,z.y,z.r);
        if(e){lines.push({vfx:z.vfx,seed:rnd(0,9),x1:z.x,y1:z.y-54,x2:e.x,y2:e.y-12,life:.18,color:'#ffe94d',width:4});
          hurtEnemy(e,groupDamage(z.group,16),false,{element:'lightning',ailment:50});}}
      continue;}
    if(z.kind==='geyser'){if(z.tick<=0){z.tick=0.55; // gêiser cospe bolas de fogo
        const e=nearest(z.x,z.y,460);
        if(e&&projs.length<PROJ_CAP){const a=Math.atan2(e.y-z.y,e.x-z.x);
          projs.push({x:z.x,y:z.y-26,vx:Math.cos(a)*480,vy:Math.sin(a)*480,r:8,life:0.85,
            color:'#ff7a2a',vfx:z.vfx,born:time,dmg:groupDamage(z.group,15),critC:P.crit,
            critMulti:P.critMulti,element:'fire',ailment:50,pierce:0,chain:0,fork:0,dot:0,
            knock:0,leech:0,spec:null,group:z.group,hit:new Set()});}}
      continue;}
    if(z.kind==='hydro'||z.kind==='void'||z.kind==='tornado'){ // entidade móvel
      const anchor=z.kind==='hydro'?P:nearest(z.x,z.y,700);
      if(anchor){const dx=anchor.x-z.x,dy=anchor.y-z.y,d=Math.hypot(dx,dy)||1;
        const sp=z.kind==='tornado'?135:105;
        if(d>(z.kind==='hydro'?120:36)){z.x+=dx/d*sp*dt;z.y+=dy/d*sp*dt;}}
      if(z.kind==='void')grid.query(z.x,z.y,z.r+60,e=>{if(e.hp>0&&!e.boss){ // puxa inimigos
        const d=Math.hypot(z.x-e.x,z.y-e.y)||1;
        if(d>44){e.x+=(z.x-e.x)/d*95*dt;e.y+=(z.y-e.y)/d*95*dt;}}});
      if(z.tick<=0){z.tick=0.45;
        aoeHit(z.x,z.y,z.r,z.group,z.kind==='hydro'?12:14,
          {element:z.kind==='hydro'?'cold':z.kind==='void'?'chaos':'physical',ailment:40});}
      continue;}
    if(z.kind==='thunderstorm'){z.stage=Math.min(4,(z.stage||0)+dt*0.8);
      if(z.tick<=0){z.tick=0.5; // cega e zapa quem está dentro
        grid.query(z.x,z.y,z.r,e=>{if(e.hp>0&&dist2(z,e)<z.r*z.r){
          e.slow=Math.max(e.slow,1.1);e.atkCd=Math.max(e.atkCd||0,0.8);
          hurtEnemy(e,groupDamage(z.group,12),false,{element:'lightning',ailment:50});}});}
      if(z.life-dt<=0){lines.push({vfx:z.vfx,nova:true,x:z.x,y:z.y,r:16,maxR:z.r*1.35,life:.44,color:'#ffe94d'});
        shapeLine(z.vfx,z.x,z.y-40,2.4);impactSfx({sound:'thunder'},z.vfx);shake=Math.max(shake,4);
        aoeHit(z.x,z.y,z.r*1.35,z.group,26,{element:'lightning',ailment:65});} // Thunderburst
      continue;}
    if(z.kind==='sigil'){ // ficar dentro carrega estágios
      if(dist2(z,P)<z.r*z.r){z.stage=Math.min(4,(z.stage||0)+dt*0.7);
        P.sigilStage=Math.floor(z.stage);P.sigilT=0.5;}
      continue;}
    if(z.kind==='vortexDot'){if(z.tick<=0){z.tick=0.4; // DoT do Vortex
        aoeHit(z.x,z.y,z.r,z.group,12,{element:'cold',ailment:45});}
      continue;}
    if(z.kind==='stormground'){if(z.tick<=0){z.tick=0.5;
        aoeHit(z.x,z.y,z.r,z.group,11,{element:'lightning',ailment:45});}
      continue;}
    if(z.kind==='thorn'){if(z.tick<=0){z.tick=0.45;
        grid.query(z.x,z.y,z.r,e=>{if(e.hp>0&&dist2(z,e)<z.r*z.r)
          hurtEnemy(e,z.podDmg||12,false,{element:'chaos'});});}
      continue;}
    if(z.kind==='bladesGround')continue; // lâminas do Bladefall esperam Blade Blast
    if(z.vx||z.vy){z.x+=z.vx*dt;z.y+=z.vy*dt;} // Creeping Frost avança
    if(z.tick<=0){z.tick=0.4;
      if(z.kind==='bladeTrap')aoeHit(z.x,z.y,z.r,z.group,12,{});
      else if(z.kind==='burning')aoeHit(z.x,z.y,z.r,z.group,10,{element:'fire',ailment:40});
      else if(z.kind==='frostground')grid.query(z.x,z.y,z.r,e=>{if(e.hp>0&&dist2(z,e)<z.r*z.r){
        e.ail=e.ail||{};e.ail.chill=Math.max(e.ail.chill||0,1.4);
        hurtEnemy(e,groupDamage(z.group,7),false,{element:'cold'});}});
      else if(z.kind==='toxic')grid.query(z.x,z.y,z.r,e=>{if(e.hp>0&&dist2(z,e)<z.r*z.r){
        e.slow=Math.max(e.slow,0.7);
        hurtEnemy(e,groupDamage(z.group,8),false,{element:'chaos'});}});
      else if(z.kind==='smoke')grid.query(z.x,z.y,z.r,e=>{if(e.hp>0&&dist2(z,e)<z.r*z.r){
        e.slow=Math.max(e.slow,1);e.atkCd=Math.max(e.atkCd||0,0.9);}}); // fumaça cega
      else if(z.kind==='siphon'){let drained=0; // feixes de dreno + vida/mana de volta
        grid.query(z.x,z.y,z.r,e=>{if(e.hp>0&&dist2(z,e)<z.r*z.r){drained++;
          lines.push({vfx:z.vfx,seed:rnd(0,9),x1:e.x,y1:e.y-14,x2:z.x,y2:z.y-10,life:.42,color:'#7fd8ff',width:3});
          hurtEnemy(e,groupDamage(z.group,9),false,{element:'cold',ailment:35});}});
        if(drained){P.hp=Math.min(P.maxhp,P.hp+drained*1.6);
          P.mana=Math.min(P.maxmana*(1-P.reserve),P.mana+drained*2.2);}}
      else if(z.labTrap){if(dist2(z,P)<z.r*z.r){P.hp-=Math.max(3,P.maxhp*0.035);P.lastHurt=time;floater(P.x,P.y-30,'⚙ armadilha','#f3d27a');divineFloor();if(P.hp<=0)return endRun(false);}}
      else if(z.kind==='consecrated'){ // cura aliados, fere inimigos
        if(dist2(z,P)<z.r*z.r)P.hp=Math.min(P.maxhp,P.hp+P.maxhp*0.012);
        grid.query(z.x,z.y,z.r,e=>{if(dist2(z,e)<z.r*z.r)
          hurtEnemy(e,groupDamage(z.group,6),false,{element:'fire'});});}
      else if(z.kind==='cursed-ground') // Cursed Ground: quem pisa é amaldiçoado
        grid.query(z.x,z.y,z.r,e=>{if(dist2(z,e)<z.r*z.r)
          e.curse={name:z.group.active,t:3,group:z.group,icon:'☠',color:'#b78bff'};});
      else if(z.kind==='caustic') // poça de caos: DoT em quem pisa
        grid.query(z.x,z.y,z.r,e=>{if(dist2(z,e)<z.r*z.r)
          hurtEnemy(e,groupDamage(z.group,8),false,{element:'chaos'});});
      else grid.query(z.x,z.y,z.r,e=>{if(dist2(z,e)<z.r*z.r)hurtEnemy(e,groupDamage(z.group,7),false,{element:z.group.element.name});});}}
  zones=zones.filter(z=>z.life>0);
  // inimigos — aliados combinados 1x/frame (antes: spread por inimigo)
  allies.length=0;for(const a of minions)if(!a.invuln&&a.kind!=='relic')allies.push(a);
  for(const a of totems)allies.push(a);for(const a of traps)allies.push(a);
  for(const a of enemies)if(a.converted>0&&!a.dead)allies.push(a);
  for(const pr of eprojs){pr.x+=pr.vx*dt;pr.y+=pr.vy*dt;pr.life-=dt;
    if(pr.life>0&&dist2(pr,P)<(pr.r+P.r)*(pr.r+P.r)){pr.life=0;hurtPlayer(pr.dmg,pr.element,{type:pr.type});}}
  eprojs=eprojs.filter(pr=>pr.life>0);
  for(const z of ezones){z.t-=dt;
    if(z.t<=0&&!z.done){z.done=true;burst(z.x,z.y,z.color,20,220);shake=Math.max(shake,2.5);
      lines.push({nova:true,x:z.x,y:z.y,r:12,maxR:z.r,life:.3,color:z.color});
      if(dist2(z,P)<z.r*z.r){hurtPlayer(z.dmg,z.element,{type:z.type});if(z.slowPlayer)P.slowT=Math.max(P.slowT||0,2.2);}}}
  ezones=ezones.filter(z=>!z.done);
  for(const e of enemies){if(e.hp<=0)continue;e.flash-=dt;if(e.legionFrozen)continue; // 5A: congelado não age
    if(e.atkAnim>0)e.atkAnim-=dt;if(mapFxNow.enemyRegen&&e.hp<e.maxhp)e.hp=Math.min(e.maxhp,e.hp+e.maxhp*mapFxNow.enemyRegen/100*dt);
    if(e.dot>0)e.hp-=e.dot*dt;
    if(e.ail){const a=e.ail;let dotDps=0;
      if(a.ignite&&a.ignite.t>0){a.ignite.t-=dt;dotDps+=a.ignite.dps;}
      if(a.poison){a.poison=a.poison.filter(x=>(x.t-=dt)>0);for(const x of a.poison)dotDps+=x.dps;}
      if(a.bleed&&a.bleed.t>0){a.bleed.t-=dt;dotDps+=a.bleed.dps*1.7;} // andando: bleed morde mais
      if(a.shock&&a.shock.t>0)a.shock.t-=dt;
      if(a.chill>0)a.chill-=dt;if(a.freeze>0)a.freeze-=dt;
      if(dotDps>0){e.hp-=dotDps*dt;e.dotTick=(e.dotTick||0)-dt;
        if(e.dotTick<=0){e.dotTick=0.5;floater(e.x,e.y-e.r-14,Math.round(dotDps/2),
          a.ignite&&a.ignite.t>0?'#ff9a5c':a.poison&&a.poison.length?'#7fe08a':'#ff7a7a');}}}
    if(e.blight&&e.blight.t>0){e.blight.t-=dt;e.hp-=e.blight.dps*dt;
      if(e.blight.t<=0)e.blight.stacks=0;}
    if(e.contagion&&e.contagion.t>0){e.contagion.t-=dt;e.hp-=e.contagion.dps*dt;}
    if(e.mark&&e.mark.t>0)e.mark.t-=dt;
    if(e.blindT>0)e.blindT-=dt;if(e.fleeT>0)e.fleeT-=dt;if(e.maimT>0)e.maimT-=dt; // ETAPA 4 status
    if(e.decay&&e.decay.t>0){e.decay.t-=dt;e.hp-=e.decay.dps*dt;} // Decay
    if(e.absolution&&e.absolution.t>0)e.absolution.t-=dt;
    if(e.tether&&e.tether.t>0){e.tether.t-=dt;e.slow=Math.max(e.slow,0.3);}
    if(e.intimidated>0)e.intimidated-=dt;
    if(e.exposure&&e.exposure.t>0)e.exposure.t-=dt;
    if(e.wither&&e.wither.t>0){e.wither.t-=dt;if(e.wither.t<=0)e.wither.stacks=0;}
    if(e.essence&&e.essence.t>0){e.essence.t-=dt;e.hp-=e.essence.dps*dt;
      P.hp=Math.min(P.maxhp,P.hp+e.essence.dps*0.35*dt);} // regenera o jogador
    if(e.scorch&&e.scorch.t>0){e.scorch.t-=dt;
      e.hp-=groupDamage(e.scorch.group,7)*e.scorch.stacks*dt; // burning sem hit
      if(e.scorch.t<=0)e.scorch.stacks=0;}
    if(e.corrupting&&e.corrupting.t>0){e.corrupting.t-=dt;
      e.hp-=groupDamage(e.corrupting.group,5)*e.corrupting.stacks*dt;}
    if(e.bane&&e.bane.t>0){e.bane.t-=dt;e.hp-=e.bane.dps*dt;}
    if(e.soulrend&&e.soulrend.t>0){e.soulrend.t-=dt;e.hp-=e.soulrend.dps*dt;}
    if(e.combust&&e.combust.t>0)e.combust.t-=dt;
    if(e.dominating&&e.dominating.t>0)e.dominating.t-=dt;
    if(e.pestilent&&e.pestilent.t>0)e.pestilent.t-=dt;
    if(e.somatic&&e.somatic.t>0)e.somatic.t-=dt;
    if(e.impale&&e.impale.t>0){e.impale.t-=dt;if(e.impale.t<=0)e.impale.n=0;}
    if(e.explosiveArrow&&e.explosiveArrow.n>0){const f=e.explosiveArrow;f.t-=dt;
      if(f.t<=0){const n=f.n;e.explosiveArrow=null;const R=95+n*14; // fuse: explode por stacks
        lines.push({vfx:f.group.vfx,nova:true,x:e.x,y:e.y,r:12,maxR:R,life:.4,color:'#ff7a2a'});
        shapeLine(f.group.vfx,e.x,e.y-24,1.6+n*0.15);impactSfx({sound:'explosion'},f.group.vfx);
        shake=Math.max(shake,3);
        aoeHit(e.x,e.y,R,f.group,16+n*7,{element:'fire',ailment:60});}}
    if(e.infernal&&e.infernal.n>0){e.infernal.t-=dt;
      if(e.infernal.t<=0)explodeInfernal(e);}
    if(e.brand&&e.brand.t>0){const b=e.brand;b.t-=dt;b.tick-=dt; // brand anexada ticka no alvo
      if(b.tick<=0){if(b.kind==='armageddon'){b.tick=0.95; // meteoro cai no grudado
          lines.push({vfx:b.group.vfx,seed:rnd(0,9),x1:e.x-70,y1:e.y-230,x2:e.x,y2:e.y,life:.22,color:'#ff7a2a',width:6});
          lines.push({vfx:b.group.vfx,nova:true,x:e.x,y:e.y,r:10,maxR:118,life:.36,color:'#ff5a2a'});
          shapeLine(b.group.vfx,e.x,e.y-26,1.8);impactSfx({sound:'explosion'},b.group.vfx);
          aoeHit(e.x,e.y,118,b.group,22,{element:'fire',ailment:55});}
        else if(b.kind==='penance'){b.tick=0.55;b.stage=Math.min(8,(b.stage||1)+1); // acumula energia
          hurtEnemy(e,groupDamage(b.group,7+b.stage*2),false,{element:'lightning',ailment:35});}
        else if(b.kind==='arcanist'){b.tick=0.8; // dispara magia ligada no alvo
          const linked=linkedGroupsOf(b.group,x=>x.meta.tags.includes('Spell')&&
            !['aura','trigger','warcry','curse','brand'].includes(x.behavior));
          lines.push({vfx:b.group.vfx,seed:rnd(0,9),x1:e.x,y1:e.y-64,x2:e.x,y2:e.y-14,life:.2,color:'#c9a0ff',width:4});
          if(linked.length)castGroup(linked[0],e,{triggered:true});
          else hurtEnemy(e,groupDamage(b.group,17),false,{element:'chaos',ailment:35});}
        else if(b.kind==='storm'){b.tick=0.55;
          lines.push({vfx:b.group.vfx,seed:rnd(0,9),x1:e.x,y1:e.y-70,x2:e.x,y2:e.y-16,life:.18,color:'#a8d8ff',width:4});
          chainHitFrom(e,b.group,15,3,0.75,{element:'lightning',ailment:45});}
        else{b.tick=0.5;b.stage=Math.min(6,(b.stage||1)+0.5); // Wintertide cresce em estágios
          e.ail=e.ail||{};e.ail.chill=Math.max(e.ail.chill||0,1.2);
          hurtEnemy(e,groupDamage(b.group,6+b.stage*3),false,{element:'cold',ailment:30});}}
      if(b.t<=0){if(b.kind==='penance'&&e.hp>0){const R=140; // Penance explode ao expirar
          lines.push({vfx:b.group.vfx,nova:true,x:e.x,y:e.y,r:12,maxR:R,life:.4,color:'#ffd94d'});
          shapeLine(b.group.vfx,e.x,e.y-26,2.1);impactSfx({sound:'explosion'},b.group.vfx);
          aoeHit(e.x,e.y,R,b.group,18+(b.stage||1)*7,{element:'lightning',ailment:50});}
        e.brand=null;}}
    if(P.galvanicT>0&&e.ail&&e.ail.shock&&e.ail.shock.t>0&&!e.galvanic)
      e.galvanic={t:3,group:P.galvanicGroup,tick:0.2}; // campo preso ao shockado
    if(e.galvanic&&e.galvanic.t>0){const gv=e.galvanic;gv.t-=dt;gv.tick-=dt;
      if(gv.tick<=0){gv.tick=0.55;const nx=nearest(e.x,e.y,260,new Set([e]));
        if(nx&&gv.group){lines.push({vfx:gv.group.vfx,seed:rnd(0,9),x1:e.x,y1:e.y-20,x2:nx.x,y2:nx.y,life:.16,color:'#a8d8ff',width:4});
          hurtEnemy(nx,groupDamage(gv.group,13),false,{element:'lightning',ailment:45});}}
      if(gv.t<=0)e.galvanic=null;}
    if(e.vuln&&e.vuln.t>0)e.vuln.t-=dt;
    if(e.frostShred&&e.frostShred.t>0)e.frostShred.t-=dt;
    if(e.rootT>0)e.rootT-=dt;if(e.stunT>0)e.stunT-=dt;
    if(e.hp<=0&&!e.dead){hurtEnemy(e,0.01,false,{});continue;}
    if(e.converted>0){ // Conversion Trap: luta pelos aliados
      e.converted-=dt;e.atkCd=Math.max(0,(e.atkCd||0)-dt);
      const t=nearest(e.x,e.y,560,new Set([e]));
      if(t&&!(t.converted>0)){const dx2=t.x-e.x,dy2=t.y-e.y,d2=Math.hypot(dx2,dy2)||1;
        e.face=dx2<0?-1:1;
        if(d2>e.r+t.r){e.x+=dx2/d2*e.speed*dt;e.y+=dy2/d2*e.speed*dt;
          e.walkPhase=(e.walkPhase||0)+dt*9;}
        else if(e.atkCd<=0){e.atkCd=e.atkInterval||1;
          hurtEnemy(t,e.dmg*1.6,false,{element:'physical',noRelic:true});}}
      continue;}

    if(e.blightMon&&blight){ // 3A: fila da praga marcha pra bomba de Cassia
      if(e.blightWeakenT>0)e.blightWeakenT-=dt;
      e.atkCd=Math.max(0,(e.atkCd||0)-dt);
      const ailSlowB=(e.ail&&e.ail.freeze>0?0:e.ail&&e.ail.chill>0?0.72:1)
        *(e.blightWeakenT>0?0.65:1);
      const spB=(e.rootT>0||e.stunT>0)?0:e.speed*(e.slow>0?0.5:1)*ailSlowB;
      // alvo que bloqueia: torre/minion fúngico colado, ou o jogador no caminho
      let block=null,bdB=86*86;
      for(const s of blight.spots)if(s.tower){
        const d=dist2(e,s);if(d<bdB){bdB=d;block={kind:'tower',spot:s,x:s.x,y:s.y,r:26};}}
      for(const m of blight.minions)if(!m.dead){
        const d=dist2(e,m);if(d<bdB){bdB=d;block={kind:'minion',m,x:m.x,y:m.y,r:m.r};}}
      const dPump=Math.hypot(blight.x-e.x,blight.y-e.y);
      const dPlayer=Math.hypot(P.x-e.x,P.y-e.y);
      let tx=blight.x,ty=blight.y,stopD=BLIGHT_PUMP_R+e.r-4,attack=null;
      if(block&&dPump>BLIGHT_PUMP_R+e.r+26){tx=block.x;ty=block.y;stopD=e.r+block.r-2;attack=block;}
      else if(dPlayer<e.r+P.r+16&&dPump>BLIGHT_PUMP_R+e.r+10){tx=P.x;ty=P.y;stopD=e.r+P.r-2;attack={kind:'player'};}
      const dxB=tx-e.x,dyB=ty-e.y,dB=Math.hypot(dxB,dyB)||1;
      e.face=dxB<0?-1:1;
      if(dB>stopD&&spB>0){
        // fila: não atravessa o da frente na mesma veia
        let queueSlow=1;
        for(const o of enemies){
          if(o===e||!o.blightMon||o.dead||o.vein!==e.vein)continue;
          const ahead=(o.x-e.x)*dxB/dB+(o.y-e.y)*dyB/dB;
          const side=Math.abs(-(o.x-e.x)*dyB/dB+(o.y-e.y)*dxB/dB);
          if(ahead>0&&ahead<e.r+o.r+10&&side<30){queueSlow=0.25;break;}
        }
        const wob=Math.sin(time*2.2+e.seed)*14; // serpenteia pela veia
        e.x+=(dxB/dB*spB*queueSlow+(-dyB/dB)*wob*0.35)*dt;
        e.y+=(dyB/dB*spB*queueSlow+(dxB/dB)*wob*0.35)*dt;
        e.walkPhase=(e.walkPhase||0)+dt*8;
      }else if(e.atkCd<=0){
        e.atkCd=(e.atkInterval||1)*rnd(0.9,1.1);e.atkAnim=0.35;
        if(attack&&attack.kind==='tower'){
          const tw=attack.spot.tower;
          tw.hp-=e.dmg*1.5;tw.flash=0.12;
          floater(attack.x,attack.y-84,'-'+Math.round(e.dmg*1.5),'#ffb0a3');
          if(tw.hp<=0){burst(attack.x,attack.y,BLIGHT_TOWER_MAP[tw.id].color,34,230);
            floater(attack.x,attack.y-90,'🍄 '+BLIGHT_TOWER_MAP[tw.id].name+' caiu!','#ff7a7a');
            toast('🍄 A '+BLIGHT_TOWER_MAP[tw.id].name+' foi destruída — o ponto ficou livre pra reconstruir.');
            attack.spot.tower=null;}
        }else if(attack&&attack.kind==='minion'){
          applyMinionDamage(attack.m,e.dmg*1.5,'physical',{now:time}); // F8
        }else if(attack&&attack.kind==='player'){
          hurtPlayer(e.dmg,e.element,{type:'attack'});
        }else{
          const bx=blight.x,by=blight.y;
          damagePump(e.dmg*1.25,e); // mordendo a bomba (apertado 23/12: deixar vazar custa caro)
          burst(bx+rnd(-26,26),by-30,'#9fe870',6,130);
        }
      }
      continue;
    }
    if(e.delveMon&&delve){ // 2B: horda foca a veia de azurita, não o jogador
      e.atkCd=Math.max(0,(e.atkCd||0)-dt);
      const dxV=delve.x-e.x,dyV=delve.y-e.y,dV=Math.hypot(dxV,dyV)||1;
      const ailSlowV=(e.ail&&e.ail.freeze>0?0:e.ail&&e.ail.chill>0?0.72:1);
      const spV=(e.rootT>0||e.stunT>0)?0:e.speed*(e.slow>0?0.5:1)*ailSlowV;
      e.face=dxV<0?-1:1;
      if(dV>e.r+34&&spV>0){e.x+=dxV/dV*spV*dt;e.y+=dyV/dV*spV*dt;
        e.walkPhase=(e.walkPhase||0)+dt*9;}
      else if(e.atkCd<=0){e.atkCd=(e.atkInterval||1)*rnd(0.9,1.1);e.atkAnim=0.35;
        delve.veinHp-=e.dmg*0.9;
        burst(delve.x+rnd(-24,24),delve.y-20,'#7fd8ff',5,130);
        if(Math.random()<0.3)floater(delve.x,delve.y-74,'⛏ veia '+Math.max(0,Math.round(delve.veinHp/delve.veinMax*100))+'%','#a8e6ff');}
      continue;
    }
    /* Comportamento por spec do catálogo (ranged/caster/charger/exploder),
       afixo de elite e ciclo de ataques do boss com fases. */
    {const dxp=P.x-e.x,dyp=P.y-e.y,dp=Math.hypot(dxp,dyp)||1;
     if(e.affix){if(e.affix.regen)e.hp=Math.min(e.maxhp,e.hp+e.maxhp*e.affix.regen*dt);
       if(e.affix.aura==='cold'&&dp<190)P.slowT=Math.max(P.slowT||0,0.4);
       e.affixT-=dt;
       if(e.affixT<=0){e.affixT=e.affix.zap?3.4:e.affix.summon?9:4;
         if(e.affix.zap&&dp<560){lines.push({x1:e.x,y1:e.y-30,x2:P.x,y2:P.y-20,life:.18,color:'#a8d8ff',width:4});
           hurtPlayer(e.dmg*0.9,'lightning',{type:'spell'});}
         if(e.affix.summon&&enemies.length<ENEMY_CAP)spawnEnemy('fast');}}
     if(e.boss){const ph=bossPhase(e.hp,e.maxhp);
       if(ph>e.phase){e.phase=ph;shake=6;burst(e.x,e.y,'#f3d27a',36,260);
         floater(e.x,e.y-e.r-48,'⚠ FASE '+ph+' — '+e.name,'#f3d27a');e.speed*=1.12;
         if(e.pinnacleId){if(pinnacleRun)pinnacleRun.phase=ph;
           const news=pinnacleAttacksForPhase(e.pinnacleId,ph)
             .filter(a=>a.phase===ph).map(a=>a.name).join(' · ');
           toast('⚠ FASE '+ph+' — '+pinnaclePhaseName(e.pinnacleId,ph)
             +(news?': nova mecânica — '+news+'.':'.'));}}
       e.bossAtkT-=dt;
       if(e.bossAtkT<=0&&dp<900){e.bossAtkT=ph===3?3.4:ph===2?4.2:5.2;bossAttack(e);}
       if(e.chargeT>0){e.chargeT-=dt;e.x+=Math.cos(e.chargeAng)*520*dt;e.y+=Math.sin(e.chargeAng)*520*dt;
         e.walkPhase=(e.walkPhase||0)+dt*14;
         if(dp<e.r+P.r+10&&!e.chargeHit){e.chargeHit=true;hurtPlayer(e.dmg*1.7,e.element,{type:'attack'});}
         if(e.chargeT<=0)e.chargeHit=false;continue;}}
     const beh=e.spec&&e.spec.behavior;
     if(e.rogue&&!(e.converted>0)){ // 22A: exilado com build — kite, skill, fuga
       const hurt=e.hp<e.maxhp*0.35;
       const want=hurt?520:340;
       e.rogueShootT-=dt;e.rogueDashT-=dt;
       if(dp<want-60){e.x-=dxp/dp*e.speed*(hurt?1.25:1)*dt;e.y-=dyp/dp*e.speed*(hurt?1.25:1)*dt;}
       else if(dp>want+110){e.x+=dxp/dp*e.speed*dt;e.y+=dyp/dp*e.speed*dt;}
       else{const strafe=Math.sin(time*1.7+e.seed); // orbita como jogador
         e.x+=-dyp/dp*e.speed*0.55*strafe*dt;e.y+=dxp/dp*e.speed*0.55*strafe*dt;}
       if(hurt&&dp<300&&e.rogueDashT<=0){e.rogueDashT=2.4; // dash de fuga
         const a=Math.atan2(e.y-P.y,e.x-P.x)+rnd(-0.6,0.6);
         ghosts.push({x:e.x,y:e.y,face:e.face,life:0.3,phase:e.walkPhase});
         e.x+=Math.cos(a)*190;e.y+=Math.sin(a)*190;
         floater(e.x,e.y-e.r-36,'🗡 fugindo!','#ff9a5c');burst(e.x,e.y,e.color,16,180);}
       e.face=dxp<0?-1:1;e.walkPhase=(e.walkPhase||0)+dt*10;
       if(e.rogueShootT<=0&&dp<680){e.rogueShootT=hurt?2.7:2.15;e.atkAnim=0.4;
         floater(e.x,e.y-e.r-40,'🗡 '+e.rogueDef.skill+'!',e.color);
         const baseAng=Math.atan2(dyp,dxp);
         if(e.rogueDef.skill==='Rain of Arrows'||e.rogueDef.skill==='Blade Vortex'){
           for(let i=-2;i<=2;i++)enemyShoot(e,baseAng+i*0.16,360,0.85);}
         else if(e.rogueDef.skill==='Cyclone'||e.rogueDef.skill==='Ground Slam'){
           telegraph(P.x,P.y,120,0.8,e.dmg*1.5,e.element,e.color);}
         else enemyShoot(e,baseAng,430,1.15); // Fireball/Arc/Ice Shot/Flameblast
         sfx('cast-'+(e.element==='physical'?'physical':e.element));}
       continue;}
     if((beh==='ranged'||beh==='caster')&&!e.boss&&!(e.converted>0)){
       e.shootT=(e.shootT??rnd(0.8,1.8))-dt;
       const want=beh==='caster'?360:320;
       if(dp<want-70){e.x-=dxp/dp*e.speed*dt;e.y-=dyp/dp*e.speed*dt;}
       else if(dp>want+90){e.x+=dxp/dp*e.speed*dt;e.y+=dyp/dp*e.speed*dt;}
       e.face=dxp<0?-1:1;e.walkPhase=(e.walkPhase||0)+dt*7;
       if(e.shootT<=0&&dp<640){e.shootT=beh==='caster'?2.6:2.1;e.atkAnim=0.35;
         if(beh==='caster')telegraph(P.x,P.y,86,0.9,e.dmg*1.35,e.element);
         else enemyShoot(e,Math.atan2(dyp,dxp),340,1);}
       continue;}
     if(beh==='charger'&&!e.boss&&!(e.converted>0)){
       e.chargeCd=(e.chargeCd??rnd(1,2.4))-dt;
       if(e.windupT>0){e.windupT-=dt;e.telegraphLine=Math.max(0,e.windupT);
         if(e.windupT<=0){e.chargeT=0.55;e.chargeAng=Math.atan2(dyp,dxp);e.chargeHit=false;}
         continue;}
       if(e.chargeT>0){e.chargeT-=dt;e.x+=Math.cos(e.chargeAng)*560*dt;e.y+=Math.sin(e.chargeAng)*560*dt;
         e.walkPhase=(e.walkPhase||0)+dt*15;
         if(dp<e.r+P.r+8&&!e.chargeHit){e.chargeHit=true;hurtPlayer(e.dmg*1.45,e.element,{type:'attack'});}
         continue;}
       if(e.chargeCd<=0&&dp>170&&dp<520){e.windupT=0.55;e.chargeCd=rnd(2.6,4);continue;}}
     if(beh==='exploder'&&!e.boss&&dp<86&&!(e.converted>0)&&!e.essenceDrop&&!e.possessed){
       e.fuseT=(e.fuseT??0.65)-dt;e.flash=0.06;
       if(e.fuseT<=0&&!e.dead){e.dead=true;lines.push({nova:true,x:e.x,y:e.y,r:10,maxR:118,life:.34,color:'#9fe870'});
         burst(e.x,e.y,'#9fe870',26,240);if(dp<118)hurtPlayer(e.dmg*1.6,e.element,{type:'secondary'});
         addScore(2);kills++;}
       continue;}}
    // Inimigo ataca entidade aliada próxima (minion/totem/trap) em vez do jogador
    e.atkCd=Math.max(0,(e.atkCd||0)-dt);
    let target=P;let td=dist2(e,P);
    for(const ent of allies){if(ent.dead||ent.hp<=0)continue;
      const ed=dist2(e,ent);const decoy=ent.subtype==='decoy'||(ent.group&&/Decoy/.test(ent.group.active))||(ent.supportFx&&ent.supportFx.includes('meatshield')); // Meat Shield provoca
      const aggro=decoy?560:300;
      if(ed<aggro*aggro&&(ed<td||decoy)){target=ent;td=ed;}} // Decoy provoca mesmo com jogador perto
    const dx=target.x-e.x,dy=target.y-e.y,d=Math.hypot(dx,dy)||1;
    if(e.curse&&e.curse.t>0)e.curse.t-=dt;
    const ailSlow=(e.ail&&e.ail.freeze>0?0:e.ail&&e.ail.chill>0?0.8:1)*(e.curse&&e.curse.t>0&&/Temporal Chains|Enfeeble/.test(e.curse.name)?0.75:1);
    const sp=(e.rootT>0||e.stunT>0)?0:e.speed*(e.slow>0?0.55:1)*(e.maimT>0?0.65:1)*ailSlow; // maim manca
    e.slow-=dt;e.face=dx<0?-1:1;
    const fleeing=e.fleeT>0&&!e.boss; // Chance to Flee: vira e foge
    if(fleeing){e.x-=dx/d*sp*1.15*dt;e.y-=dy/d*sp*1.15*dt;e.face=dx<0?1:-1;
      e.walkPhase=(e.walkPhase||0)+dt*11;}
    else if(d>e.r+(target.r||16)&&sp>0){const nx=e.x+dx/d*sp*dt,ny=e.y+dy/d*sp*dt;
      let blocked=false;
      for(const w of walls)if(w.kind==='frost'&&segDist(nx,ny,w)<e.r*0.7){blocked=true;
        e.ail=e.ail||{};e.ail.chill=Math.max(e.ail.chill||0,1.2);break;}
      if(!blocked){e.x=nx;e.y=ny;} // Frost Wall: muralha de verdade
      e.walkPhase=(e.walkPhase||0)+dt*(e.boss?5:e.elite?7:9);}
    if(target!==P&&d<e.r+target.r+4&&e.atkCd<=0){
      e.atkCd=(e.atkInterval||1)*rnd(0.9,1.1);
      const hit=applyMinionDamage(target,e.dmg*1.35,
        (e.elemShare||0)>0.5?e.element:'physical',
        {accuracy:120+monsterLevelFor(runSel)*14,now:time}); // F8 defesa/ES do minion
      floater(target.x,target.y-target.r-8,hit.evaded?'ESQUIVA':'-'+hit.taken,'#ffb0a3');
      if(target.hp<=0){target.dead=true;burst(target.x,target.y,target.color,18,180);
        floater(target.x,target.y-24,target.kind==='totem'?'Totem caiu!':target.kind==='trap'?'Trap destruída':'Minion morreu','#ff7a7a');}
      continue;}
    if(target===P&&d<e.r+P.r&&e.atkCd<=0&&P.dashT<=0&&!(e.blindT>0&&Math.random()<0.5)){ // Blind: erra
      if(e.blindT>0&&Math.random()<0.3)floater(e.x,e.y-e.r-26,'👁 cego','#c8d0dc');
      e.atkCd=(e.atkInterval||1)*rnd(0.9,1.1);
      const acc=120+monsterLevelFor(runSel)*14+(e.elite?180:e.boss?320:0);
      if(Math.random()<evadeChance(P.evasion*(1+(P.flaskFx?.evasionInc||0)/100)*(P.elusiveT>0?1.5:1)*(P.phaseT>0?1.6:1)*(P.vaalBuffT>0&&/Grace/.test(P.vaalBuffKind||'')?1.8:1),acc)){
        floater(P.x,P.y-26,'ESQUIVA','#a8e6ff');P.retaliation=true;P.retaliationT=2;continue;}
      if(Math.random()*100<P.block+(P.tempestT>0?15:0)){floater(P.x,P.y-26,'BLOQUEIO','#ffe9a8');burst(P.x,P.y,'#ffe9a8',6,120);
        P.retaliation=true;P.retaliationT=2; // retaliações utilizáveis por 2s
        if(P.tempestT>0){const tg=groups.find(x=>x.active==='Tempest Shield'); // raio encadeado ao blockar
          if(tg)chainHitFrom(e,tg,16,3,0.8,{element:'lightning',ailment:50});}
        continue;}
      const share=e.elemShare||0;
      const physRaw=e.dmg*(1-share);
      const armorNow=P.armor+(P.flaskFx?.armorFlat||0);
      const phys=physRaw*(1-armorReduction(armorNow,physRaw));
      const elem=e.dmg*share*(1-clamp((P.resist[e.element]||0)+P.charges.endurance*4+shrineNow().resAdd,-60,75)/100);
      let dmg=Math.max(1,(phys+elem)*(((mapFxNow.enemyCrit||0)+(e.crit||0))>0&&Math.random()*100<(mapFxNow.enemyCrit||0)+(e.crit||0)?1.6-0.6*(((P.pantheon&&P.pantheon.critLess)||0)/100):1)*(P.ailments.shock&&P.ailments.shock.t>0?1.15:1)*(1-P.charges.endurance*0.04)*(1-(P.lessTaken||0)/100)*(1-shrineNow().lessTaken/100));
      P.lastHurt=time;
      if(e.curse&&e.curse.t>0&&/Enfeeble/.test(e.curse.name))dmg*=0.8; // Enfeeble: causa menos dano
      if(P.immortalT>0)dmg*=1-(P.immortalLess||0.4); // Immortal Call
      if(P.frostShieldT>0)dmg*=0.72; // cúpula de gelo
      if(P.berserkT>0)dmg*=0.85;
      if(P.golemBuffs&&P.golemBuffs.lessPhysical>0)dmg*=0.9; // Chaos Golem
      if(P.link&&P.link.kind==='protective'&&P.link.target&&!P.link.target.dead){
        const absorbed=dmg*0.4;dmg-=absorbed;P.link.target.hp-=absorbed*0.6;}
      if(P.petrifiedT>0&&P.hp<P.maxhp/2){const prevented=dmg*0.4; // prevenido e pago depois
        dmg-=prevented;P.petrifiedPool=(P.petrifiedPool||0)+prevented;}
      if(dmg>P.maxhp*0.15)P.savageT=4; // Savage Hit arma o Vengeful Cry
      if(P.fortifyT>0)dmg*=0.8; // Fortify (Vigilant Strike)
      if(P.defianceT>0)dmg*=0.85; // Defiance Banner
      if(P.arcticT>0&&P.moving<0.25)dmg*=0.82; // Arctic Armour parado
      if(P.es>0&&e.element!=='chaos'){const absorbed=Math.min(P.es,dmg);P.es-=absorbed;dmg-=absorbed;} // caos ignora ES, como no PoE
      if(P.guard&&dmg>0){const absorbed=Math.min(P.guard.amt,dmg); // Steelskin
        P.guard.amt-=absorbed;dmg-=absorbed;
        floater(P.x,P.y-38,'🛡 -'+Math.round(absorbed),'#d8dee8');}
      P.hp-=dmg;divineFloor();shake=Math.max(shake,3.5);burst(P.x,P.y,'#d63a3a',8,140);
      if(sanctumResolveHit(dmg))return; // 17A resolve zerado expulsa
      {const ac=(e.elite?30:e.boss?42:14); // ailment no jogador pelo elemento do monstro
       if(Math.random()*100<ac){const el=e.element;
         if(el==='fire')P.ailments.ignite={dps:Math.max(2,e.dmg*0.22),t:4};
         else if(el==='cold'){if(!(P.pantheon&&P.pantheon.freezeImmune))P.ailments.chill={t:2};}
         else if(el==='lightning')P.ailments.shock={t:4};
         else if(el==='chaos')P.ailments.poison={dps:Math.max(2,e.dmg*0.18)*(1-(((P.pantheon&&P.pantheon.poisonLess)||0)/100)),t:2};}
       if(Math.random()*100<8)P.ailments.bleed={dps:Math.max(2,e.dmg*0.15),t:5};}
      floater(P.x,P.y-26,'-'+Math.round(phys+elem),{fire:'#ff9a5c',cold:'#9adcff',lightning:'#a8d8ff',chaos:'#c9a0ff'}[e.element]||'#ff7a7a');
      for(const gg of groups){const tm=modsOf(gg).triggers; // ETAPA 4 gatilhos ao apanhar
        if(tm.includes('cwdt'))triggerCast(gg,'Cast when Damage Taken','#ff7a7a');
        if(tm.includes('stunned')&&dmg>P.maxhp*0.10)triggerCast(gg,'Cast when Stunned','#ffd94d');
        if(tm.includes('ward')&&dmg>P.maxhp*0.15)triggerCast(gg,'Cast on Ward Break','#a8e6ff');}
      if(P.hp<=0){for(const gg of groups)if(modsOf(gg).triggers.includes('death'))
          castGroup(gg,null,{triggered:true}); // Cast on Death: explosão final
        return endRun(false);}}}
  enemies=enemies.filter(e=>!e.dead&&(e.blightMon||e.breachMon||e.abyssMon||e.harbingerBoss||e.harbingerMinion||e.rogue||e.beyondMon||e.harvestMon||e.deliriumMon||e.metamorphBoss||e.betrayal||e.delveMon||e.incursionBoss||e.incursionGuard||e.heistMon||e.templeMon||e.heistRunMon||e.sanctumMon||e.haunted||e.bestiaryBeast||e.kalandraMon||e.crucibleBoss||e.synthesisBoss||dist2(e,P)<1700*1700)); // monstros de evento não somem se você sair de perto
  for(const gm of gems){const d2=dist2(gm,P);
    if(d2<P.magnet*P.magnet){const d=Math.sqrt(d2)||1;gm.x+=(P.x-gm.x)/d*440*dt;gm.y+=(P.y-gm.y)/d*440*dt;}
    if(d2<30*30){gm.got=true;P.xp+=gm.v;}}
  gems=gems.filter(g=>!g.got);
  if(P.xp>=P.xpNext&&mode==='playing')levelUp();
  // loot (S24: filtro decide mostrar/esconder/destacar)
  const lootIlvl=ilvlNow();
  for(const l of loots){l.bob+=dt*3;
    l._filter=evaluateLoot(l,lootFilterPreset,{ilvl:lootIlvl});
    if(!l._filter.show)continue; // escondido: não atrai, não coleta
    if(l._filter.highlight&&!l._announced){l._announced=true;
      // V11: som sobe com o tier do drop (único > carta > raro > resto)
      sfx(l.kind==='item'&&l.item.rarity==='unique'?'loot-unique'
        :l.kind==='card'?'loot-card'
        :(l.kind==='item'&&l.item.rarity==='rare')||(l.kind==='jewel'&&l.jewel.rarity!=='magic')?'loot-rare':'loot');
      floater(l.x,l.y-34,'★','#ffd94d');}
    const ld=Math.sqrt(dist2(l,P))||1;
    if(ld<120){l.x+=(P.x-l.x)/ld*290*dt;l.y+=(P.y-l.y)/ld*290*dt;}
    if(dist2(l,P)<44*44){l.got=true;pickup(l);}}
  loots=loots.filter(l=>!l.got);
  for(const gh of ghosts)gh.life-=dt;ghosts=ghosts.filter(g=>g.life>0);
  for(const ds of dissolves)ds.life-=dt;dissolves=dissolves.filter(d=>d.life>0);
  for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=0.92;p.vy=p.vy*0.92+(p.grav||0)*dt;p.rot=(p.rot||0)+(p.vr||0)*dt;p.life-=dt;}
  parts=parts.filter(p=>p.life>0);
  for(const f of floaters){f.y-=42*dt;f.life-=dt;}floaters=floaters.filter(f=>f.life>0);
  for(const l of lines){l.life-=dt;if(l.nova)l.r+=(l.maxR-l.r)*dt*14;}
  lines=lines.filter(l=>l.life>0);
  shake*=0.88;
  hudT-=dt;if(hudT<=0){hudT=0.1;cb.onHud&&cb.onHud(snapshot());} // HUD 10Hz, não 60
}
function pickup(l){
  const ch=cur();const where=r=>r.where==='overflow'?'fila — grade cheia, entra ao liberar espaço':'inventário';
  if(l.kind==='quality'){
    const r=addToInventory(ch,{kind:'quality',amount:l.amount,tier:l.tier,count:1});
    toast(l.tier.icon+' Melhoria de quality +'+l.amount+'% → '+where(r)+' (clique nela no inventário pra usar)');
  }
  else if(l.kind==='currency'){const n=l.count||1;const r=addCurrency(l.name,n);
    toast(l.name+(n>1?' ×'+n:'')+' → '+where(r)+' (×'+curCount(l.name)+' no total; deposite no baú quando quiser)');}
  else if(l.kind==='organ'){const part=METAMORPH_PART_MAP[l.partId];
    const r=addToInventory(ch,{kind:'organ',partId:l.partId,name:part?part.name:l.partId,
      icon:part?part.icon:'🧪',color:part?part.color:'#7fe08a',count:1});
    const have=organCounts(ch);
    toast((part?part.icon:'🧪')+' Parte do Metamorph: '+(part?part.name:l.partId)+' → '+where(r)
      +' (partes: '+Object.values(have).reduce((a,v)=>a+v,0)+' — monte o boss no tanque de Tane, 3–5 partes)');}
  else if(l.kind==='map'){const r=addToInventory(ch,{kind:'map',map:l.map});
    toast((l.map.blighted?'🍄 ':'🗺 ')+(l.map.name||'Mapa Tier '+l.map.tier)+' → '+where(r)
      +(l.map.blighted?' — run inteira de defesa da bomba, recompensa ×3. Entre por ele na escolha de fase.':''));}
  else if(l.kind==='card'){const r=addToInventory(ch,{kind:'card',name:l.name,count:1});
    const card=divinationByName(l.name);
    toast('🃏 Carta de Divinação: '+l.name+' → '+where(r)
      +(card?' (conjunto de '+card.stack+': '+card.desc+' — troque no mercador)':''));}
  else if(l.kind==='jewel'){const r=addToInventory(ch,l.jewel);
    toast(l.jewel.icon+' '+l.jewel.name+' ('+l.jewel.rarity+') → '+where(r)+' — soquete na árvore de passivas');}
  else if(l.kind==='flask'){const r=addToInventory(ch,l.flask);
    toast(l.flask.icon+' '+l.flask.name+' ('+l.flask.rarity+(l.flask.quality?' q'+l.flask.quality+'%':'')+') → '+where(r)+' — troque nos slots de frasco');}
  else if(l.kind==='item'){
    const it=l.item;
    if(it.rarity==='unique'&&!save.shared.uniques.includes(it.name))save.shared.uniques.push(it.name);
    const r=addToInventory(ch,it);
    toast('⚔ '+(it.identified?it.name:'Item não identificado')
      +(it.veiled?' 🎭 com afixo VELADO — revele na bancada (1 de 3)':'')
      +(it.crucible?' 🔥 passiva de Crucible: '+it.crucible.label.replace('Passiva de Crucible: ',''):'')
      +(it.synthImplicit?' 🧩 implícito sintetizado':'')
      +(it.mirrored?' 🪩 espelhado (sem craft)':'')
      +(it.doubleCorrupted?' 🌀 DOUBLE-CORRUPT do templo!':it.corrupted?' corrompido':'')
      +' → '+where(r));
  }
  persist();
}

/* ---------- Onda 1: Shrine 21A · Strongbox 20A · Essence 1A · Torment 23A · Ritual 7A ----------
   Objetos surgem à frente do jogador com feixe de luz + seta na borda da
   tela (arena infinita: sem seta, evento se perde). Encostar ativa
   santuário/cristal/altar; baú pede E (abrir) / Q / F (currency antes),
   com painel no HUD mostrando nome, mods e custo — o "hover" do PoE
   adaptado ao survivors sem mouse. */
function scheduleEvent(kind,delay){
  const sc=EVENT_SCHEDULE[kind];
  evTimers[kind]=eventEligible(kind,runSel)?(delay??rnd(sc.min,sc.max)):Infinity;
}
function eventPos(dist){
  const md=P.moveDir||{x:1,y:0};
  const base=(P.moving>0.15)?Math.atan2(md.y,md.x):rnd(0,6.28);
  const a=base+rnd(-0.7,0.7),d=dist||rnd(440,600);
  return{x:P.x+Math.cos(a)*d,y:P.y+Math.sin(a)*d};
}
function spawnEvent(kind){
  evTimers[kind]=Infinity; // 1 pendente/ativo por tipo
  const pos=eventPos();
  if(kind==='torment'){
    spirit={x:pos.x,y:pos.y,vx:0,vy:0,r:18,life:32,name:pick(TORMENT_NAMES),
      seed:rnd(0,6.28),dashCd:0,trailT:0};
    toast('👻 '+spirit.name+' apareceu — ele foge de você e procura um monstro pra possuir! Não deixe.');
    return;
  }
  const obj={kind,x:pos.x,y:pos.y,seed:rnd(0,6.28),age:0};
  if(kind==='shrine'){obj.shrine=rollShrine();
    toast(obj.shrine.icon+' '+obj.shrine.name+' surgiu por perto — encoste pra receber: '+obj.shrine.desc);}
  else if(kind==='strongbox'){obj.box=rollStrongbox();const info=strongboxInfo(obj.box);
    toast('🧰 '+info.type.name+' ('+info.rarityLabel+') surgiu por perto'+
      (info.mods.length?' — mods: '+info.mods.map(m=>m.name).join(', '):'')+
      '. Chegue perto: E abre, currency antes aumenta o loot.');}
  else if(kind==='essence'){obj.essence=rollEssence(runSel);
    toast('💎 Cristal de essência por perto: '+obj.essence.name+' preso dentro. Encoste pra quebrar — o monstro sai buffado, sem horda junto.');}
  else if(kind==='ritual'){
    toast('🕯 Altar do Ritual surgiu por perto — encoste pra começar: mate dentro do círculo pra gerar tributo e trocar por recompensas.');}
  else if(kind==='legion'){
    toast('🗿 Monólito da Legião surgiu por perto — encoste pra congelar os dois exércitos: quebre o máximo em '+LEGION_BREAK_TIME+'s, só os quebrados acordam (e dropam a recompensa do ícone).');}
  else if(kind==='ultimatum'){
    toast('🔺 Círculo do Ultimato surgiu por perto — encoste pra começar o trial: '+ULTIMATUM_ROUNDS+' rodadas, modificador ruim a cada rodada por recompensa maior. Pode sair com o acumulado entre rodadas; falhar perde tudo.');}
  else if(kind==='blight'){
    toast('🍄 Cassia montou a bomba por perto — a praga vem pelas veias! Encoste pra começar a defesa: erga torres nos pontos marcados com o recurso dos monstros. Recompensa: óleos (anoint) + baú da praga.');}
  else if(kind==='breach'){obj.breachType=rollBreach(runSel);
    toast('🖐 Uma Mão da Fenda de '+obj.breachType.lord+' surgiu por perto — encoste pra abrir: o círculo expande por '+BREACH_DURATION+'s spawnando monstros; mate DENTRO pra render '+obj.breachType.splinter+'.');}
  else if(kind==='abyss'){
    toast('🕳 Uma fenda do Abismo abriu por perto — encoste pra acordar e SIGA a fenda rastejante: buracos abrem com monstros e o fim paga joia do abismo (ou Depths com lich).');}
  else if(kind==='harbinger'){spawnHarbinger(pos);return;}
  else if(kind==='rogue'){spawnRogue(pos);return;}
  else if(kind==='betrayal'){spawnBetrayal(pos);return;}
  else if(kind==='harvest'){const plan=harvestPlan(runSel);
    obj.plots=plan.plots.map((pl,i)=>{const a=i/3*6.283+rnd(-0.3,0.3);
      return{...pl,x:pos.x+Math.cos(a)*200,y:pos.y+Math.sin(a)*150,
        done:false,lifeforce:0,spawnLeft:0};});
    toast('🌱 Um Sacred Grove surgiu por perto — 3 canteiros (🌻 Vivid · 🪻 Wild · 🪷 Primal). Encoste num canteiro pra colher: matar gera lifeforce da cor, que paga craft direcionado na bancada.');}
  else if(kind==='delirium'){
    toast('🪞 Um Espelho de Delirium surgiu por perto — encoste pra cobrir a arena de névoa por '+DELIRIUM_DURATION+'s: mate DENTRO da névoa pra encher o contador de recompensa (orbs/cluster). A névoa recua!');}
  else if(kind==='delve'){
    toast('⛏ Uma veia de azurita brilha por perto — encoste pra expor: defenda ela por 30s da horda que foca a veia. Recompensa: fóssil + resonador + azurita.');}
  else if(kind==='incursion'){obj.architect=rollArchitect();
    toast('🌀 Um portal da Alva abriu por perto ('+obj.architect.room+') — encoste pra entrar no passado e matar o arquiteto: item corrompido + vial.');}
  else if(kind==='heist'){
    toast('🔓 Um baú de Heist trancado surgiu por perto — encoste pra destrancar: fique perto, cada etapa sobe o alarme e chama guardas.');}
  else if(kind==='necropolis'){obj.soul=rollSoul();
    toast('🏮 A Lanterna de Arimor apareceu — encoste pra chamar o pack assombrado: '+obj.soul.icon+' '+obj.soul.name+' ('+obj.soul.desc+'). Allflame Ember no inventário converte a alma.');}
  else if(kind==='bestiary'){spawnBestiary(pos);return;}
  else if(kind==='mercenary'){obj.mercenary=rollMercenary();
    toast('🤝 '+obj.mercenary.name+' ('+obj.mercenary.cls+' de '+obj.mercenary.skill+') oferece os serviços por perto — encoste pra recrutar: luta com você o resto da run, aura: '+obj.mercenary.auraDesc+'.');}
  else if(kind==='affliction'){
    toast('✨ Luzes da Wildwood por perto — encoste pra os wisps grudarem em você: kills rendem loot extra da cor do wisp por 45s.');}
  else if(kind==='kalandra'){
    toast('🪩 Um tile espelhado de Kalandra surgiu por perto — encoste pra abrir: matar DENTRO rende loot dobrado + item espelhado.');}
  else if(kind==='crucible'){
    toast('🔥 Uma forja do Crucible antiga surgiu por perto — encoste pra acordar o guardião: a arma que cai vem com passiva de Crucible.');}
  else if(kind==='synthesis'){
    toast('🧩 Um fragmento de memória (Synthesis) surgiu por perto — encoste pra sintetizar o guardião: item com implícito sintetizado.');}
  else if(kind==='metamorph'){obj.cooldown=0;
    const have=Object.values(organCounts(cur())).reduce((a,v)=>a+v,0);
    toast('🧪 O tanque de Tane surgiu por perto — monte seu Metamorph escolhendo 3–5 partes de elite (você tem '+have+'). Cada parte dá um mod de perigo e uma recompensa.');}
  evObjects.push(obj);
}
function ilvlNow(bonus){
  return Math.min(ilvlCapFor(runSel),
    (runSel.kind==='map'||runSel.kind==='invitation'||runSel.kind==='pinnacle'?44+(runSel.tier||14)*2:runSel.kind==='delve'?20+(runSel.depth||1)*0.7:runSel.kind==='temple'||runSel.kind==='heistrun'?14+(runSel.monsterLevel||45)*0.8:2+runSel.act*3)+Math.floor(time/60)+(bonus||0));
}
function dropEventLoot(plan,x,y){
  plan.forEach((l,i)=>{
    const a=i/Math.max(1,plan.length)*6.28+rnd(-0.3,0.3),d=rnd(26,74);
    const lx=x+Math.cos(a)*d,ly=y+Math.sin(a)*d;
    if(l.kind==='currency')loots.push({x:lx,y:ly,kind:'currency',name:l.name,count:l.count||1,bob:rnd(0,6)});
    else if(l.kind==='item')loots.push({x:lx,y:ly,kind:'item',
      item:rollItem(ilvlNow(2),l.slot||null,l.rarity||null),bob:rnd(0,6)});
    else if(l.kind==='map'){const tier=runSel.kind==='map'||runSel.kind==='invitation'||runSel.kind==='pinnacle'
        ?mapDropTierNow(clamp((runSel.tier||14)+(l.tierUp||0),1,16))
        :mapDropTierNow(clamp(Math.round(((runSel.monsterLevel||45)-62))+(l.tierUp||0),1,16));
      loots.push({x:lx,y:ly,kind:'map',map:rollMapItem(tier),bob:0});}
    else if(l.kind==='blightedmap'){const tier=runSel.kind==='map'
        ?clamp(runSel.tier+(l.tierUp||0),1,16):1;
      loots.push({x:lx,y:ly,kind:'map',map:rollBlightedMap(tier),bob:0});}
    else if(l.kind==='quality'){const tier=QUALITY_TIERS.find(t=>l.amount<=t.max)||QUALITY_TIERS[4];
      loots.push({x:lx,y:ly,kind:'quality',tier,amount:l.amount,bob:rnd(0,6)});}
    else if(l.kind==='abyssjewel'){const j=rollJewel(ilvlNow(2),'rare');
      j.name=l.eye||'Murderous Eye Jewel';j.icon='👁';j.color='#7fe08a';j.abyss=true;
      loots.push({x:lx,y:ly,kind:'jewel',jewel:j,bob:rnd(0,6)});}
    else if(l.kind==='flask')loots.push({x:lx,y:ly,kind:'flask',flask:rollFlask(ilvlNow(2),null,l.rarity||null),bob:rnd(0,6)});
    else if(l.kind==='card')loots.push({x:lx,y:ly,kind:'card',name:l.name,bob:rnd(0,6)});
    else if(l.kind==='clusterjewel'){const j=rollClusterJewel(ilvlNow(2));
      loots.push({x:lx,y:ly,kind:'jewel',jewel:j,bob:rnd(0,6)});}
    else if(l.kind==='veileditem'){const it=rollItem(ilvlNow(2),null,'rare');
      makeVeiled(it,l.member);
      loots.push({x:lx,y:ly,kind:'item',item:it,bob:rnd(0,6)});}
    else if(l.kind==='organ')loots.push({x:lx,y:ly,kind:'organ',partId:l.partId,bob:rnd(0,6)});
    else if(l.kind==='corrupteditem'){const it=rollItem(ilvlNow(3),null,'rare');
      corruptIncursionItem(it,!!l.double);
      loots.push({x:lx,y:ly,kind:'item',item:it,bob:rnd(0,6)});}
    else if(l.kind==='mirroreditem'){const it=rollItem(ilvlNow(3),null,'rare');
      makeMirroredItem(it);
      loots.push({x:lx,y:ly,kind:'item',item:it,bob:rnd(0,6)});}
    else if(l.kind==='crucibleweapon'){const it=rollItem(ilvlNow(3),'weapon','rare');
      applyCruciblePassive(it,l.passive);
      loots.push({x:lx,y:ly,kind:'item',item:it,bob:rnd(0,6)});}
    else if(l.kind==='synthitem'){const it=rollItem(ilvlNow(3),null,'rare');
      applySynthImplicit(it,l.implicit);
      loots.push({x:lx,y:ly,kind:'item',item:it,bob:rnd(0,6)});}
    else if(l.kind==='cardroll'){const card=rollDivinationCard(runSel,'chaos');
      if(card)loots.push({x:lx,y:ly,kind:'card',name:card.name,bob:rnd(0,6)});}
    else if(l.kind==='organroll'){const part=rollMetamorphPart();
      loots.push({x:lx,y:ly,kind:'organ',partId:part.id,bob:rnd(0,6)});}
    else if(l.kind==='expeditionroll')dropEventLoot(expeditionDrop(runSel),lx,ly);
    else if(l.kind==='uniqueitem'){const it=rollNamedUnique(l.name,ilvlNow(6))
        ||rollItem(ilvlNow(6),l.slot||null,'unique');
      loots.push({x:lx,y:ly,kind:'item',item:it,bob:rnd(0,6)});}
    else if(l.kind==='relic'){const chR=cur();
      if(chR){chR.sanctum=normalizeSanctumState(chR.sanctum);
        const relic=grantRelic(chR.sanctum);persist();
        if(relic){floater(lx,ly-40,relic.icon+' RELÍQUIA: '+relic.name,relic.color);
          toast(relic.icon+' Relíquia conquistada: '+relic.name+' — '+relic.desc
            +'. Equipe até 2 na seção Forbidden Sanctum da tela de fases.');}
        else{loots.push({x:lx,y:ly,kind:'currency',name:'Divine Orb',bob:rnd(0,6)});
          floater(lx,ly-40,'🏆 relíquias completas → Divine Orb','#ffd94d');}}}
  });
}
function activateShrine(obj){
  const sh=obj.shrine;
  P.shrine={id:sh.id,name:sh.name,icon:sh.icon,color:sh.color,desc:sh.desc,t:SHRINE_DURATION};
  burst(P.x,P.y,sh.color,34,240);lines.push({nova:true,x:P.x,y:P.y,r:10,maxR:150,life:.4,color:sh.color});
  floater(P.x,P.y-64,sh.icon+' '+sh.name+' '+SHRINE_DURATION+'s',sh.color);
  toast(sh.icon+' '+sh.name+': '+sh.desc);
  sfx('levelup');scheduleEvent('shrine');
}
function activateEssence(obj){
  const e=spawnEnemy('elite',{x:obj.x,y:obj.y});
  e.hp=e.maxhp=Math.round(e.maxhp*2.3);e.dmg*=1.35;e.speed*=1.12;e.r+=6;
  e.essenceDrop=obj.essence.name;e.essenceColor=obj.essence.color;e.color=obj.essence.color;
  e.name='Preso em '+obj.essence.name;
  essenceFight=e;shake=Math.max(shake,4);
  burst(obj.x,obj.y,obj.essence.color,44,300);
  lines.push({nova:true,x:obj.x,y:obj.y,r:12,maxR:190,life:.45,color:obj.essence.color});
  floater(obj.x,obj.y-70,'💎 CRISTAL QUEBRADO!',obj.essence.color);
  toast('💎 O cristal quebrou! Mate o monstro pra pegar '+obj.essence.name+' (craft com afixo garantido na bancada).');
  sfx('impact-shatter');
}
function activateRitual(obj){
  ritual={x:obj.x,y:obj.y,t:RITUAL_DURATION,tribute:0,kills:0,packT:0.4,eliteDone:false};
  burst(obj.x,obj.y,'#ff5a3c',40,260);
  lines.push({nova:true,x:obj.x,y:obj.y,r:14,maxR:RITUAL_RADIUS,life:.5,color:'#ff5a3c'});
  toast('🕯 Ritual começou! '+RITUAL_DURATION+'s — só morte DENTRO do círculo gera tributo. Não saia dele.');
  sfx('impact-warcry');
}
function nearestStrongbox(maxD){
  let best=null,bd=(maxD||130)*(maxD||130);
  for(const o of evObjects)if(o.kind==='strongbox'){
    const d=dist2(o,P);if(d<bd){bd=d;best=o;}}
  return best;
}
export function openStrongbox(){
  if(mode!=='playing'||!P)return;
  const obj=nearestStrongbox(150);if(!obj)return;
  evObjects=evObjects.filter(o=>o!==obj);
  const info=strongboxInfo(obj.box),mods=obj.box.mods;
  burst(obj.x,obj.y,info.type.color,36,260);shake=Math.max(shake,3);
  lines.push({nova:true,x:obj.x,y:obj.y,r:10,maxR:170,life:.4,color:info.type.color});
  sfx('loot');
  // mods perigosos telegrafam ANTES de bater: dá pra sair do círculo
  const dmgBase=13*enemyDamageMul(runDiff(),runDepth);
  if(mods.includes('frozen')){telegraph(obj.x,obj.y,165,0.95,dmgBase*1.5,'cold','#7fd8ff');
    ezones[ezones.length-1].slowPlayer=true;
    floater(obj.x,obj.y-76,'❄ CONGELADO — SAIA!','#7fd8ff');}
  if(mods.includes('explodes')){telegraph(obj.x,obj.y,165,0.95,dmgBase*1.8,'fire','#ff7a2a');
    floater(obj.x,obj.y-76,'💥 VAI EXPLODIR — SAIA!','#ff7a2a');}
  if(mods.includes('storm'))for(let i=0;i<3;i++)
    telegraph(P.x+rnd(-190,190),P.y+rnd(-150,150),92,1.0,dmgBase*1.4,'lightning','#a8d8ff');
  // pack guardião ao redor do baú (respeita o teto de inimigos)
  let n=8+mods.length*2+(obj.box.rarity==='rare'?4:obj.box.rarity==='magic'?2:0);
  if(mods.includes('guarded'))n+=5;
  for(let i=0;i<n&&enemies.length<ENEMY_CAP;i++){
    const a=i/n*6.28+rnd(-0.2,0.2),d=rnd(95,180);
    const r=Math.random();
    const e=spawnEnemy(r<0.14?'tank':r<0.4?'fast':'chaser',
      {x:obj.x+Math.cos(a)*d,y:obj.y+Math.sin(a)*d});
    if(mods.includes('swift'))e.speed*=1.35;
    if(mods.includes('bloody'))e.dmg*=1.3;
  }
  if(mods.includes('guarded')||obj.box.rarity==='rare')
    spawnEnemy('elite',{x:obj.x+rnd(-70,70),y:obj.y+rnd(-70,70)});
  dropEventLoot(strongboxLoot(obj.box),obj.x,obj.y);
  toast('🧰 '+info.type.name+' aberto! Guardiões saíram — o loot ('+info.type.desc.toLowerCase()+
    ') caiu no chão e vai pro seu inventário ao encostar.');
  scheduleEvent('strongbox');updateBuild();
}
export function strongboxCurrency(action){
  if(mode!=='playing'||!P)return;
  const obj=nearestStrongbox(150);if(!obj)return;
  const res=applyStrongboxCurrency(obj.box,action);
  if(!res){toast('Esse baú já é Raro — currency não melhora mais. E pra abrir.');return;}
  if(curCount(res.currency)<1){
    toast('Sem '+res.currency+' (inventário+baú). Abra com E ou volte depois com a currency.');return;}
  addCurrency(res.currency,-1);persist();
  obj.box=res.box;const info=strongboxInfo(obj.box);
  burst(obj.x,obj.y,info.type.color,22,200);sfx('loot');
  toast('🧰 '+res.currency+' usado: agora é '+info.type.name+' ('+info.rarityLabel+')'+
    (info.mods.length?' — mods: '+info.mods.map(m=>m.name).join(', '):'')+'. E pra abrir.');
  updateBuild();
}
function openRitualWindow(){
  const ch=cur();
  ritualWindow={tribute:ritual.tribute,kills:ritual.kills,rerolls:0,
    rewards:rollRitualRewards(runSel,Math.random,ch.ritualDeferred||null)};
  ritual=null;mode='ritual';sfx('levelup');
  emitRitual();
}
function emitRitual(){
  if(!ritualWindow)return;
  cb.onEvent&&cb.onEvent({type:'ritual',tribute:ritualWindow.tribute,
    kills:ritualWindow.kills,rerollCost:ritualRerollCost(ritualWindow.rerolls),
    rewards:ritualWindow.rewards.map(r=>({...r}))});
  updateBuild();
}
function grantRitualReward(r){
  const ch=cur();
  if(r.kind==='currency')addCurrency(r.name,r.count||1);
  else if(r.kind==='item'){const it=rollItem(ilvlNow(3),null,r.rarity||null);
    if(it.rarity==='unique'&&!save.shared.uniques.includes(it.name))save.shared.uniques.push(it.name);
    addToInventory(ch,it);r.grantedLabel=it.identified?it.name:'Item não identificado ('+it.rarity+')';}
  else if(r.kind==='map'){const tier=runSel.kind==='map'?clamp(runSel.tier+(r.tierUp||0),1,16):1;
    addToInventory(ch,{kind:'map',map:rollMapItem(tier)});}
  else if(r.kind==='quality')addToInventory(ch,{kind:'quality',amount:r.amount,count:1});
  persist();
}
export function ritualBuy(id){
  if(mode!=='ritual'||!ritualWindow)return;
  const r=ritualWindow.rewards.find(x=>x.id===id);
  if(!r||r.bought)return;
  if(ritualWindow.tribute<r.price){toast('Tributo insuficiente pra '+r.label+'.');return;}
  ritualWindow.tribute-=r.price;r.bought=true;
  grantRitualReward(r);
  const ch=cur();
  if((r.deferred||r.deferredNow)&&ch.ritualDeferred){delete ch.ritualDeferred;persist();}
  toast('🕯 '+(r.grantedLabel||r.label)+' → inventário.');
  sfx('loot');emitRitual();
}
export function ritualDefer(id){
  if(mode!=='ritual'||!ritualWindow)return;
  const r=ritualWindow.rewards.find(x=>x.id===id);
  if(!r||r.bought)return;
  const ch=cur();
  // adia pra próxima run (persiste no personagem; volta com desconto)
  ch.ritualDeferred={kind:r.kind,name:r.name,count:r.count,rarity:r.rarity,
    amount:r.amount,tierUp:r.tierUp,price:r.price,label:r.label,icon:r.icon};
  persist();r.deferredNow=true;
  toast('🕯 '+r.label+' adiado — aparece no próximo Ritual, mais barato.');
  emitRitual();
}
export function ritualReroll(){
  if(mode!=='ritual'||!ritualWindow)return;
  const cost=ritualRerollCost(ritualWindow.rerolls);
  if(ritualWindow.tribute<cost){toast('Tributo insuficiente pra rerrolar ('+cost+').');return;}
  ritualWindow.tribute-=cost;ritualWindow.rerolls++;
  if(ritualWindow.rewards.every(r=>r.bought||r.deferredNow)){
    toast('Nada pra rerrolar — tudo já comprado/adiado.');return;}
  const kept=ritualWindow.rewards.filter(r=>r.bought||r.deferredNow);
  const fresh=rollRitualRewards(runSel,Math.random,null)
    .filter(r=>!kept.some(k=>k.label===r.label));
  ritualWindow.rewards=[...kept,...fresh].slice(0,4);
  emitRitual();
}
export function ritualClose(){
  if(mode!=='ritual')return;
  const left=ritualWindow?ritualWindow.tribute:0;
  ritualWindow=null;mode='playing';
  scheduleEvent('ritual');
  toast('🕯 Ritual encerrado.'+(left>0?' Tributo não gasto ('+left+') se perdeu — como no PoE.':''));
  updateBuild();
}

/* ---------- Onda 2B: Ultimatum 16A ---------- */
function ultRadius(){return ULTIMATUM_RADIUS*ultFxCache.radiusMul;}
function activateUltimatum(obj){
  ultimatum={x:obj.x,y:obj.y,round:0,mods:[],accumulated:[],
    objective:null,t:0,progress:0,kills:0,packT:0.3,hazardT:2.6,
    bladeAng:0,bladeCd:0,outsideT:0,nextReward:null,pendingReward:null,
    flaskSnapshot:null};
  ultFxCache=ultimatumFx([]);
  burst(obj.x,obj.y,'#ff3c5a',44,280);
  lines.push({nova:true,x:obj.x,y:obj.y,r:14,maxR:ULTIMATUM_RADIUS,life:.5,color:'#ff3c5a'});
  toast('🔺 O trial começou! Fique no círculo. Entre rodadas você escolhe 1 modificador ruim por recompensa maior — ou sai com o acumulado. Falhar ou morrer perde o acumulado.');
  sfx('impact-warcry');
  startUltimatumRound(1,ultimatumReward(1,runSel));
}
function startUltimatumRound(round,reward){
  const u=ultimatum;u.round=round;u.nextReward=reward;u.pendingReward=null;
  u.objective=ultimatumObjective(round);
  u.t=u.objective.duration;u.progress=0;u.kills=0;u.packT=0.3;u.outsideT=0;
  for(const e of enemies)delete e.ultMarked;
  toast('🔺 Rodada '+round+'/'+ULTIMATUM_ROUNDS+': '+u.objective.label
    +(u.objective.kind==='slay'?' ('+u.objective.quota+' marcados)':'')
    +' — recompensa: '+reward.icon+' '+reward.label);
  floater(u.x,u.y-ULTIMATUM_RADIUS*0.78-30,'🔺 RODADA '+round,'#ff8aa0');
}
function ultimatumPack(){
  const u=ultimatum,R=ultRadius();
  const n=5+u.round+(u.objective.kind==='slay'?2:0);
  for(let i=0;i<n&&enemies.length<ENEMY_CAP;i++){
    const a=rnd(0,6.28),d=rnd(R*0.45,R*0.92);
    const r=Math.random();
    const e=spawnEnemy(r<0.14?'tank':r<0.42?'fast':'chaser',
      {x:u.x+Math.cos(a)*d,y:u.y+Math.sin(a)*d});
    if(u.objective.kind==='slay')e.ultMarked=true;
  }
}
function completeUltimatumRound(){
  const u=ultimatum;
  u.accumulated.push(u.nextReward);
  burst(u.x,u.y,'#ffd94d',40,260);sfx('levelup');
  if(u.round>=ULTIMATUM_ROUNDS){
    const labels=u.accumulated.map(r=>r.icon+' '+r.label).join(' · ');
    for(const r of u.accumulated)grantRitualReward(r);
    toast('🔺 TRIAL COMPLETO! Todas as recompensas no inventário: '+labels);
    endUltimatum(true);return;
  }
  u.pendingReward=ultimatumReward(u.round+1,runSel);
  ultWindow={round:u.round,accumulated:u.accumulated.map(r=>({...r})),
    nextReward:{...u.pendingReward},offers:rollUltimatumOffer(u.mods).map(m=>({...m,fx:undefined})),
    mods:[...u.mods]};
  mode='ultimatum';
  cb.onEvent&&cb.onEvent({type:'ultimatum',...ultWindow});
  updateBuild();
}
function failUltimatum(reason){
  const lost=ultimatum?ultimatum.accumulated.length:0;
  toast('🔺 Trial falhou ('+reason+'). '+(lost?'As '+lost+' recompensa(s) acumuladas se perderam — como no PoE.':'Nada acumulado ainda.'));
  sfx('impact-warcry');
  endUltimatum(false);
}
function endUltimatum(completed){
  ultimatum=null;ultWindow=null;ultFxCache=ultimatumFx([]);
  for(const e of enemies)delete e.ultMarked;
  if(mode==='ultimatum')mode='playing';
  scheduleEvent('ultimatum');updateBuild();
}
export function ultimatumChoose(modId){
  if(mode!=='ultimatum'||!ultimatum||!ultWindow)return;
  const offer=ultWindow.offers.find(m=>m.id===modId);
  if(!offer)return;
  const oldFx=ultFxCache;
  ultimatum.mods.push(modId);
  ultFxCache=ultimatumFx(ultimatum.mods);
  // mods de monstro valem pros que já estão em campo também
  for(const e of enemies){if(e.dead||e.boss)continue;
    e.speed*=ultFxCache.enemySpeedMul/oldFx.enemySpeedMul;
    e.dmg*=ultFxCache.enemyDmgMul/oldFx.enemyDmgMul;
    const hpMul=ultFxCache.enemyHpMul/oldFx.enemyHpMul;
    e.hp*=hpMul;e.maxhp*=hpMul;}
  if(ultFxCache.noLeech)P.leechPool=0;
  if(ultFxCache.noFlaskCharges){const ch=cur();
    ultimatum.flaskSnapshot=ch?ch.flasks.map(f=>f.charges):null;}
  const mod=ULTIMATUM_MODS.find(m=>m.id===modId);
  toast('🔺 Modificador aceito: '+mod.icon+' '+mod.name+' — '+mod.desc);
  ultWindow=null;mode='playing';
  startUltimatumRound(ultimatum.round+1,ultimatum.pendingReward);
  updateBuild();
}
export function ultimatumExit(){
  if(mode!=='ultimatum'||!ultimatum)return;
  const labels=ultimatum.accumulated.map(r=>r.icon+' '+r.label).join(' · ');
  for(const r of ultimatum.accumulated)grantRitualReward(r);
  toast('🔺 Você saiu do trial com o acumulado: '+labels+' → inventário.');
  sfx('loot');
  endUltimatum(false);
}
function updateUltimatum(dt){
  const u=ultimatum;if(!u)return;
  const R=ultRadius(),inside=dist2(P,u)<=R*R;
  u.t-=dt;u.packT-=dt;u.hazardT-=dt;u.bladeCd-=dt;
  if(u.packT<=0){u.packT=2.3;ultimatumPack();}
  // objetivo
  if(u.objective.kind==='circle'){
    if(inside)u.progress+=dt;
    if(u.progress>=u.objective.quota)return completeUltimatumRound();
    if(u.t<=0)return failUltimatum('tempo no círculo insuficiente');
  }else if(u.objective.kind==='slay'){
    if(u.kills>=u.objective.quota)return completeUltimatumRound();
    if(u.t<=0)return failUltimatum('marcados vivos demais');
  }else{ // survive
    u.progress=u.objective.duration-u.t;
    if(u.t<=0)return completeUltimatumRound();
  }
  // sair do círculo por muito tempo falha (graça de 5s)
  if(!inside&&u.objective.kind!=='circle'){
    u.outsideT+=dt;
    if(u.outsideT>2&&Math.random()<dt*2)floater(P.x,P.y-56,'🔺 VOLTE PRO CÍRCULO!','#ff5a3c');
    if(u.outsideT>=5)return failUltimatum('saiu do círculo');
  }else u.outsideT=0;
  // perigos dos mods
  const dmgBase=12*enemyDamageMul(runDiff(),runDepth);
  if((ultFxCache.ruin||ultFxCache.storm)&&u.hazardT<=0){
    u.hazardT=2.6;
    if(ultFxCache.ruin)telegraph(P.x,P.y,95,0.95,dmgBase*1.5,'fire','#ff7a2a');
    if(ultFxCache.storm)for(let i=0;i<3;i++)
      telegraph(P.x+rnd(-200,200),P.y+rnd(-160,160),88,1.0,dmgBase*1.4,'lightning','#a8d8ff');
  }
  if(ultFxCache.blades){
    u.bladeAng+=dt*1.15;
    if(u.bladeCd<=0)for(let i=0;i<3;i++){
      const a=u.bladeAng+i/3*6.283;
      const bx=u.x+Math.cos(a)*R*0.62,by=u.y+Math.sin(a)*R*0.62*0.78;
      if(dist2({x:bx,y:by},P)<38*38){u.bladeCd=0.8;
        hurtPlayer(dmgBase*1.3,'physical');
        floater(P.x,P.y-48,'🌀 lâmina!','#ff8aa0');break;}}
  }
  if(ultFxCache.enemyRegenPct>0)
    for(const e of enemies)if(!e.dead&&e.hp>0&&e.hp<e.maxhp)
      e.hp=Math.min(e.maxhp,e.hp+e.maxhp*ultFxCache.enemyRegenPct/100*dt);
  if(ultFxCache.noFlaskCharges&&u.flaskSnapshot){
    const ch=cur();
    if(ch)ch.flasks.forEach((f,i)=>{
      if(f.charges>u.flaskSnapshot[i])f.charges=u.flaskSnapshot[i];
      u.flaskSnapshot[i]=f.charges;});
  }
}

/* ---------- Onda 2B: Legion 5A ---------- */
function activateLegion(obj){
  const plan=legionPlan(runSel);
  const room=Math.max(16,Math.min(plan.count,175-enemies.length));
  const soldiers=plan.soldiers.slice(0,room);
  legion={x:obj.x,y:obj.y,t:LEGION_BREAK_TIME,factions:plan.factions,
    total:soldiers.length,broken:0,members:[]};
  const perSide=[0,0];
  for(const s of soldiers){
    const idx=perSide[s.side]++;
    const dir=s.side===0?-1:1;
    const col=idx%5,row=Math.floor(idx/5);
    const x=obj.x+dir*(105+col*48),y=obj.y+(row-1.6)*56+rnd(-6,6);
    const e=spawnEnemy(s.kind,{x,y});
    e.legionFrozen=true;e.legionBroken=false;e.legionBreakDmg=0;
    e.legionGeneral=s.general;e.legionReward=s.reward;
    e.legionFaction=plan.factions[s.side];
    e.color=plan.factions[s.side].color;e.face=-dir;
    if(s.general){e.hp=e.maxhp=Math.round(e.maxhp*2.1);e.dmg*=1.45;e.r+=7;
      e.name='General '+plan.factions[s.side].name;}
    legion.members.push(e);
  }
  burst(obj.x,obj.y,'#d8b13c',48,300);shake=Math.max(shake,4);
  lines.push({nova:true,x:obj.x,y:obj.y,r:14,maxR:340,life:.5,color:'#d8b13c'});
  toast('🗿 '+plan.factions[0].name+' × '+plan.factions[1].name+' congelados! '
    +LEGION_BREAK_TIME+'s pra quebrar o máximo — dano marca, não mata. '
    +'Ícone sobre o soldado = recompensa ao matar depois que acordar. Generais 👑 valem baú.');
  sfx('impact-shatter');
}
function wakeLegion(){
  if(!legion)return;
  const broken=legion.members.filter(e=>e.legionBroken&&!e.dead);
  for(const e of legion.members){
    if(e.dead)continue;
    if(e.legionBroken){e.legionFrozen=false;
      burst(e.x,e.y,e.legionFaction.color,18,200);}
    else{ // não quebrado volta pro tempo: some sem recompensa nem kill
      e.legionFrozen=false;e.dead=true;
      if(dissolves.length<40)dissolves.push({x:e.x,y:e.y,r:e.r,elite:e.elite,
        kind:e.kind,spec:e.spec,seed:e.seed||0,face:e.face||1,life:0.45,lifeMax:0.45,color:'#a8d8ff'});}
  }
  toast('🗿 O tempo voltou! '+broken.length+'/'+legion.total
    +' quebrados acordaram hostis — mate pra pegar a recompensa do ícone. Os outros voltaram pra história.');
  sfx('impact-warcry');shake=Math.max(shake,3);
  legion=null;scheduleEvent('legion');updateBuild();
}
function updateLegion(dt){
  if(!legion)return;
  legion.t-=dt;
  if(legion.t<=0)wakeLegion();
}

/* ---------- Onda 4: Breach 4A · Abyss 12A · Harbinger 13A ·
   Rogue Exile 22A · Beyond 24A (mapas) · Divination 28A ----------
   Encontros grandes pausam o spawn comum (como Ritual/Legion/Blight);
   Rogue é invasão (horda continua) e Beyond é sistema do mapa. */
function bigEventActive(){return !!(templeRun||heistRun||sanctumRun||essenceFight||ritual||legion||ultimatum||blight||breach||abyss||harbinger||harvest||metamorph||delve||incursion||heist||necropolis||kalandra||crucible||synthesis);}
function spawnPackAt(x,y,n,flag,opts){
  opts=opts||{};let spawned=0;
  for(let i=0;i<n&&enemies.length<ENEMY_CAP;i++){
    const a=rnd(0,6.28),d=rnd(opts.minD||40,opts.maxD||150);
    const r=Math.random();
    const e=spawnEnemy(opts.kind||(opts.kinds?opts.kinds[Math.floor(r*opts.kinds.length)]:(r<0.14?'tank':r<0.42?'fast':'chaser')),
      {x:x+Math.cos(a)*d,y:y+Math.sin(a)*d});
    if(flag)e[flag]=true;
    if(opts.element){e.element=opts.element;e.elemShare=Math.max(e.elemShare||0.3,0.5);}
    if(opts.color)e.color=opts.color;
    if(opts.hpMul){e.hp=e.maxhp=Math.round(e.maxhp*opts.hpMul);}
    if(opts.dmgMul)e.dmg*=opts.dmgMul;
    if(opts.name)e.name=opts.name;
    spawned++;}
  return spawned;
}
/* 4A Breach */
function activateBreach(obj){
  breach={x:obj.x,y:obj.y,type:obj.breachType,elapsed:0,spawnT:0.2,
    killsInside:0,spawned:0};
  burst(obj.x,obj.y,obj.breachType.color,52,320);shake=Math.max(shake,4);
  lines.push({nova:true,x:obj.x,y:obj.y,r:14,maxR:breachRadius(0),life:.5,color:obj.breachType.color});
  toast('🖐 A FENDA DE '+obj.breachType.lord.toUpperCase()+' ABRIU! '+BREACH_DURATION
    +'s — o círculo expande; mate DENTRO dele pra render '+obj.breachType.splinter
    +'. Fora do círculo é seguro, mas não rende.');
  sfx('impact-rift');
}
function endBreach(){
  const b=breach;breach=null;
  dropEventLoot(breachReward(b.type,b.killsInside),b.x,b.y);
  burst(b.x,b.y,b.type.color,60,340);
  lines.push({nova:true,x:b.x,y:b.y,r:16,maxR:breachRadius(7),life:.55,color:b.type.color});
  toast('🖐 A fenda de '+b.type.lord+' fechou — '+b.killsInside
    +' mortes dentro do círculo. Fragmentos e loot no chão, encoste pra pegar.');
  sfx('loot');scheduleEvent('breach');updateBuild();
}
function updateBreach(dt){
  const b=breach;if(!b)return;
  b.elapsed+=dt;b.spawnT-=dt;
  if(b.spawnT<=0&&b.elapsed<BREACH_DURATION-1){
    b.spawnT=1.55;
    const R=breachRadius(b.elapsed);
    const n=4+Math.floor(b.elapsed/6);
    b.spawned+=spawnPackAt(b.x,b.y,n,'breachMon',
      {minD:R*0.55,maxD:R*0.92,element:b.type.element,color:b.type.color,hpMul:1.15});
  }
  if(b.elapsed>=BREACH_DURATION)endBreach();
}
/* 12A Abyss */
function activateAbyss(obj){
  const plan=abyssPlan(runSel);
  abyss={x:obj.x,y:obj.y,angle:rnd(0,6.28),plan,holesLeft:plan.holes,
    holeT:5.5,trail:[{x:obj.x,y:obj.y}],trailT:0,t:80,kills:0,
    phase:'crawl',lich:null,warnedFar:false};
  burst(obj.x,obj.y,'#7fe08a',44,280);shake=Math.max(shake,3.5);
  toast('🕳 A fenda do Abismo acordou e está rastejando — SIGA de perto! '
    +plan.holes+' buraco(s) vão abrir com monstros; no fim, '
    +(plan.depths?'um portal pros Abyssal Depths (lich!)':'um baú do abismo')+'.');
  sfx('impact-rift');
}
function abyssHole(){
  const a=abyss;a.holesLeft--;a.holeT=6.5;
  burst(a.x,a.y,'#7fe08a',42,300);shake=Math.max(shake,3.5);
  lines.push({nova:true,x:a.x,y:a.y,r:12,maxR:170,life:.45,color:'#7fe08a'});
  const n=spawnPackAt(a.x,a.y,a.plan.packSize,'abyssMon',
    {minD:30,maxD:120,element:'chaos',color:'#4a7a34',hpMul:1.2});
  floater(a.x,a.y-64,'🕳 BURACO DO ABISMO! ('+n+' monstros)','#7fe08a');
  toast('🕳 Um buraco do Abismo abriu — mate o pack e continue seguindo a fenda'
    +(a.holesLeft>0?' ('+a.holesLeft+' buraco(s) restantes).':'. O fim está perto!'));
  sfx('impact-explosion');
}
function endAbyss(depths){
  const a=abyss;abyss=null;
  dropEventLoot(abyssReward(depths),a.x,a.y);
  burst(a.x,a.y,'#7fe08a',56,320);sfx('loot');
  toast(depths?'🕳 O lich dos Abyssal Depths caiu — joias do abismo e loot no chão!'
    :'🕳 A fenda parou e abriu o baú do abismo — joia do abismo e loot no chão, encoste pra pegar.');
  scheduleEvent('abyss');updateBuild();
}
function updateAbyss(dt){
  const a=abyss;if(!a)return;
  a.t-=dt;
  if(a.t<=0){toast('🕳 A fenda do Abismo se fechou sem recompensa — era pra seguir de perto.');
    abyss=null;scheduleEvent('abyss',60);updateBuild();return;}
  if(a.phase==='lich'){
    if(a.lich&&a.lich.dead)endAbyss(true);
    else if(a.lich&&!enemies.includes(a.lich)){abyss=null;scheduleEvent('abyss',60);
      toast('🕳 O lich escapou pra longe.');updateBuild();}
    return;}
  const dp=Math.hypot(P.x-a.x,P.y-a.y);
  const near=dp<460;
  if(!near&&!a.warnedFar){a.warnedFar=true;
    toast('🕳 A fenda parou de andar — chegue perto dela pra ela continuar e abrir os buracos.');}
  if(near){
    a.angle+=rnd(-0.55,0.55)*dt*2.2; // serpenteia
    // viés pra longe do jogador: seguir é o jogo
    const away=Math.atan2(a.y-P.y,a.x-P.x);
    let da=away-a.angle;while(da>Math.PI)da-=6.283;while(da<-Math.PI)da+=6.283;
    a.angle+=clamp(da,-1,1)*dt*0.55;
    a.x+=Math.cos(a.angle)*98*dt;a.y+=Math.sin(a.angle)*98*dt;
    a.trailT-=dt;
    if(a.trailT<=0){a.trailT=0.14;a.trail.push({x:a.x,y:a.y});
      if(a.trail.length>70)a.trail.shift();}
    a.holeT-=dt;
    if(a.holeT<=0){
      if(a.holesLeft>0)abyssHole();
      else if(a.plan.depths){a.phase='lich';
        const lich=spawnEnemy('elite',{x:a.x,y:a.y});
        lich.hp=lich.maxhp=Math.round(lich.maxhp*3.1);lich.dmg*=1.4;lich.r+=9;
        lich.abyssMon=true;lich.abyssLich=true;lich.element='chaos';
        lich.color='#7fe08a';lich.name='Lich dos Abyssal Depths';
        a.lich=lich;shake=Math.max(shake,5);
        burst(a.x,a.y,'#7fe08a',64,360);
        toast('🕳 ABYSSAL DEPTHS! O lich emergiu — mate ele pra pegar as joias do abismo.');
        sfx('boss');}
      else endAbyss(false);
    }
  }
}
/* 13A Harbinger */
function spawnHarbinger(pos){
  const e=spawnEnemy('elite',pos);
  e.hp=e.maxhp=Math.round(e.maxhp*3.4);e.dmg*=1.25;e.speed*=0.55;e.r+=10;
  e.harbingerBoss=true;e.invuln=true;e.element='lightning';e.color='#7fd8ff';
  e.name='Harbinger';
  harbinger={e,packsLeft:HARBINGER_PACKS,summonT:1.2,t:150,vulnerable:false};
  burst(pos.x,pos.y,'#7fd8ff',52,320);shake=Math.max(shake,4);
  toast('🛸 Um HARBINGER flutua por perto — INVULNERÁVEL enquanto os packs dele vivem. '
    +'Mate os '+HARBINGER_PACKS+' packs pra enfraquecer ele; dropa shards de currency.');
  sfx('impact-portal');
}
function updateHarbinger(dt){
  const h=harbinger;if(!h)return;
  h.t-=dt;
  if(h.e.dead){harbinger=null;scheduleEvent('harbinger');updateBuild();return;}
  if(h.t<=0&&!h.vulnerable){
    h.e.dead=true;burst(h.e.x,h.e.y,'#7fd8ff',40,260);
    toast('🛸 O Harbinger recuou pra outra dimensão sem dropar nada — demorou demais.');
    harbinger=null;scheduleEvent('harbinger',60);updateBuild();return;}
  if(h.vulnerable)return;
  const minionsAlive=enemies.some(e=>e.harbingerMinion&&!e.dead&&e.hp>0);
  if(minionsAlive)return;
  h.summonT-=dt;
  if(h.summonT>0)return;
  if(h.packsLeft>0){
    h.packsLeft--;h.summonT=1.4;
    const n=spawnPackAt(h.e.x,h.e.y,5+(HARBINGER_PACKS-h.packsLeft),'harbingerMinion',
      {minD:70,maxD:170,element:'lightning',color:'#5aaae0',hpMul:1.25,kinds:['chaser','fast','chaser']}); // pack sem tanque: é pra cair e abrir o Harbinger
    burst(h.e.x,h.e.y,'#7fd8ff',36,260);
    floater(h.e.x,h.e.y-h.e.r-44,'🛸 pack invocado ('+n+') · restam '+h.packsLeft,'#7fd8ff');
    sfx('impact-portal');
  }else{
    h.vulnerable=true;h.e.invuln=false;h.e.speed*=1.5;
    burst(h.e.x,h.e.y,'#ffd94d',56,340);shake=Math.max(shake,4);
    floater(h.e.x,h.e.y-h.e.r-48,'🛸 HARBINGER VULNERÁVEL!','#ffd94d');
    toast('🛸 Os packs caíram — o Harbinger está VULNERÁVEL! Mate ele pelos shards.');
    sfx('impact-shatter');updateBuild();
  }
}
/* 22A Rogue Exile */
function spawnRogue(pos){
  const def=rollRogue();
  const e=spawnEnemy('elite',pos);
  e.hp=e.maxhp=Math.round(e.maxhp*2.6);e.dmg*=1.18;e.speed*=1.35;e.r+=3;
  e.rogue=true;e.rogueDef=def;e.element=def.element;e.color=def.color;
  e.name=def.name+' ('+def.cls+')';e.rogueShootT=1.6;e.rogueDashT=0;
  rogue={e,t:100};
  burst(pos.x,pos.y,def.color,44,300);shake=Math.max(shake,4);
  toast('🗡 EXILADO RENEGADO: '+def.name+', '+def.cls+' de '+def.skill
    +' está te caçando! Ele mantém distância, atira a skill dele e foge quando apanha. '
    +'Mate antes que escape — dropa 2–3 itens.');
  sfx('boss');
}
function updateRogue(dt){
  if(!rogue)return;
  rogue.t-=dt;
  if(rogue.e.dead){rogue=null;scheduleEvent('rogue');updateBuild();return;}
  if(rogue.t<=0||!enemies.includes(rogue.e)){
    if(!rogue.e.dead){rogue.e.dead=true;
      burst(rogue.e.x,rogue.e.y,rogue.e.color,36,240);
      toast('🗡 '+rogue.e.rogueDef.name+' escapou — o exilado renegado sumiu com o loot.');}
    rogue=null;scheduleEvent('rogue',60);updateBuild();}
}
/* 24A Beyond (mapas): portal de demônios quando o medidor enche */
function openBeyondPortal(){
  const plan=beyondPackPlan(runSel);
  const a=rnd(0,6.28);
  const x=P.x+Math.cos(a)*330,y=P.y+Math.sin(a)*330;
  beyond.meter=0;beyond.cooldown=18;beyond.portal={x,y,t:2.6};
  const n=spawnPackAt(x,y,plan.count,'beyondMon',
    {minD:26,maxD:130,element:'chaos',color:'#ff5a3c',hpMul:1.3,dmgMul:1.12});
  let bossMsg='';
  if(plan.boss){
    const boss=spawnEnemy('elite',{x,y});
    boss.hp=boss.maxhp=Math.round(boss.maxhp*3.0);boss.dmg*=1.4;boss.r+=10;
    boss.beyondMon=true;boss.beyondBoss=true;boss.element='fire';
    boss.color='#d63a3a';boss.name='Demônio Beyond';
    bossMsg=' E um DEMÔNIO BEYOND veio junto!';
  }
  burst(x,y,'#ff5a3c',64,360);shake=Math.max(shake,5);
  lines.push({nova:true,x,y,r:16,maxR:220,life:.55,color:'#ff5a3c'});
  toast('👹 BEYOND! As kills agrupadas abriram um portal — '+n
    +' demônios atravessaram.'+bossMsg+' Dropam currency maculada (tainted).');
  sfx('impact-rift');updateBuild();
}
function updateBeyond(dt){
  if(runSel.kind!=='map')return;
  if(beyond.cooldown>0)beyond.cooldown-=dt;
  if(beyond.portal){beyond.portal.t-=dt;if(beyond.portal.t<=0)beyond.portal=null;}
  // medidor esfria se parar de matar junto (é kills AGRUPADAS)
  if(beyond.meter>0&&time-beyond.lastKill>6)
    beyond.meter=Math.max(0,beyond.meter-dt*7);
}

/* ---------- Onda 5: Harvest 10A · Delirium 15A · Metamorph 14A ·
   Betrayal 11B (Expedition 8C é comércio no mercador, sem evento) ---------- */
/* 10A Harvest */
function activateHarvestPlot(grove,plot){
  if(!harvest)harvest={x:grove.x,y:grove.y,plots:grove.plots,activePlot:null,t:180,spawnT:0};
  evObjects=evObjects.filter(o=>o!==grove);
  const def=HARVEST_PLOT_MAP[plot.id];
  harvest.activePlot=plot;plot.spawnLeft=plot.count;harvest.spawnT=0.2;
  burst(plot.x,plot.y,def.color,44,280);shake=Math.max(shake,3.5);
  lines.push({nova:true,x:plot.x,y:plot.y,r:12,maxR:190,life:.45,color:def.color});
  floater(plot.x,plot.y-70,def.icon+' COLHEITA '+def.name.toUpperCase()+'!',def.color);
  toast(def.icon+' '+def.name+' ativado — '+plot.count+' monstros da cor'
    +(plot.elite?' + elite da colheita':'')+'. Matar gera '+def.lifeforce
    +' (craft direcionado na bancada).');
  sfx('impact-warcry');updateBuild();
}
function harvestAliveCount(){
  let n=0;for(const e of enemies)if(e.harvestMon&&!e.dead&&e.hp>0)n++;
  return n;
}
function finishHarvestPlot(){
  const h=harvest,plot=h.activePlot,def=HARVEST_PLOT_MAP[plot.id];
  plot.done=true;h.activePlot=null;
  if(plot.lifeforce>0)dropEventLoot(
    [{kind:'currency',name:def.lifeforce,count:plot.lifeforce}],plot.x,plot.y);
  burst(plot.x,plot.y,def.color,40,260);sfx('loot');
  const left=h.plots.filter(pl=>!pl.done).length;
  toast(def.icon+' Canteiro colhido: '+plot.lifeforce+'× '+def.lifeforce
    +' no chão — encoste pra pegar.'
    +(left?' Restam '+left+' canteiro(s): encoste no próximo.':' Grove completo!'));
  if(!left){harvest=null;scheduleEvent('harvest');}
  updateBuild();
}
function updateHarvest(dt){
  const h=harvest;if(!h)return;
  h.t-=dt;
  if(h.t<=0){ // grove fecha: lifeforce já colhida do canteiro ativo cai mesmo assim
    if(h.activePlot&&h.activePlot.lifeforce>0)
      dropEventLoot([{kind:'currency',
        name:HARVEST_PLOT_MAP[h.activePlot.id].lifeforce,
        count:h.activePlot.lifeforce}],h.activePlot.x,h.activePlot.y);
    toast('🌱 O Sacred Grove se fechou — o que foi colhido caiu no chão.');
    harvest=null;scheduleEvent('harvest',60);updateBuild();return;}
  if(!h.activePlot){ // encostar no próximo canteiro ativa
    for(const plot of h.plots)if(!plot.done&&dist2(plot,P)<=66*66){
      activateHarvestPlot(h,plot);break;}
    return;}
  const plot=h.activePlot,def=HARVEST_PLOT_MAP[plot.id];
  h.spawnT-=dt;
  if(plot.spawnLeft>0&&h.spawnT<=0){
    if(harvestAliveCount()<HARVEST_ALIVE_CAP&&enemies.length<ENEMY_CAP){
      h.spawnT=0.55;
      const n=Math.min(3,plot.spawnLeft);
      for(let i=0;i<n;i++){
        const isElite=plot.elite&&plot.spawnLeft===1;
        const a=rnd(0,6.28),d=rnd(50,150);
        const e=spawnEnemy(isElite?'elite':(Math.random()<0.16?'tank':Math.random()<0.4?'fast':'chaser'),
          {x:plot.x+Math.cos(a)*d,y:plot.y+Math.sin(a)*d});
        e.harvestMon=true;e.harvestPlotId=plot.id;
        e.element=def.element;e.elemShare=Math.max(e.elemShare||0.3,0.5);
        e.color=def.color;e.hp=e.maxhp=Math.round(e.maxhp*1.15);
        if(isElite)e.name='Elite da Colheita '+def.name.replace('Canteiro ','');
        plot.spawnLeft--;}
    }else h.spawnT=0.25; // teto de entidades: fila espera no canteiro
  }
  if(plot.spawnLeft<=0&&harvestAliveCount()===0)finishHarvestPlot();
}
/* 15A Delirium */
function activateDelirium(obj){
  delirium={x:obj.x,y:obj.y,elapsed:0,killsInside:0,spawnT:0.4};
  burst(obj.x,obj.y,'#d8dee8',56,320);shake=Math.max(shake,4);
  lines.push({nova:true,x:obj.x,y:obj.y,r:16,maxR:deliriumRadius(0),life:.6,color:'#d8dee8'});
  toast('🪞 A NÉVOA DE DELIRIUM COBRIU A ARENA! '+DELIRIUM_DURATION
    +'s — mate DENTRO da névoa pra encher o contador; ela recua, acompanhe a borda. '
    +'Monstros de delírio escalam com o contador.');
  sfx('impact-rift');updateBuild();
}
function endDelirium(){
  const d=delirium;delirium=null;
  const tier=deliriumTier(d.killsInside);
  dropEventLoot(deliriumReward(d.killsInside),P.x,P.y);
  burst(P.x,P.y,'#d8dee8',52,300);sfx('loot');
  toast('🪞 A névoa recuou — '+d.killsInside+' mortes dentro, recompensa nível '
    +tier+'/5 caiu no chão (orbs de Delirium'
    +(tier>=3?', chance de cluster':'')+'). Encoste pra pegar.');
  scheduleEvent('delirium');updateBuild();
}
function updateDelirium(dt){
  const d=delirium;if(!d)return;
  d.elapsed+=dt;d.spawnT-=dt;
  const tier=deliriumTier(d.killsInside);
  if(d.spawnT<=0&&d.elapsed<DELIRIUM_DURATION-1){
    d.spawnT=2.2;
    const alive=enemies.filter(e=>e.deliriumMon&&!e.dead&&e.hp>0).length;
    const n=Math.min(3+tier,DELIRIUM_ALIVE_CAP-alive);
    if(n>0)spawnPackAt(d.x,d.y,n,'deliriumMon',
      {minD:deliriumRadius(d.elapsed)*0.55,maxD:deliriumRadius(d.elapsed)*0.9,
       element:'chaos',color:'#9aa4b5',hpMul:1+tier*0.18,dmgMul:1+tier*0.08,
       name:'Monstro de Delírio'});
  }
  if(d.elapsed>=DELIRIUM_DURATION)endDelirium();
}
/* 14A Metamorph: tanque abre janela de escolha (3–5 partes) */
function emitMetamorph(){
  if(!metamorphWindow)return;
  const have=organCounts(cur());
  const fx=metamorphFx(metamorphWindow.selected);
  cb.onEvent&&cb.onEvent({type:'metamorph',
    parts:METAMORPH_PARTS.map(p=>({id:p.id,name:p.name,icon:p.icon,color:p.color,
      desc:p.desc,rewardLabel:p.rewardLabel,have:have[p.id]||0})),
    selected:[...metamorphWindow.selected],
    min:METAMORPH_MIN_PARTS,max:METAMORPH_MAX_PARTS,
    fx:{hpMul:Math.round(fx.hpMul*10)/10,dmgMul:Math.round(fx.dmgMul*100)/100,
      speedMul:Math.round(fx.speedMul*100)/100,regenPct:fx.regenPct,crit:fx.crit}});
  updateBuild();
}
function openMetamorphWindow(obj){
  metamorphWindow={x:obj.x,y:obj.y,obj,selected:[]};
  mode='metamorph';sfx('impact-portal');emitMetamorph();
}
export function metamorphToggle(partId){
  if(mode!=='metamorph'||!metamorphWindow)return;
  const sel=metamorphWindow.selected;
  const i=sel.indexOf(partId);
  if(i>=0)sel.splice(i,1);
  else{
    if(sel.length>=METAMORPH_MAX_PARTS){toast('🧪 No máximo '+METAMORPH_MAX_PARTS+' partes por Metamorph.');return;}
    if(!(organCounts(cur())[partId]>0)){toast('🧪 Sem essa parte — elites dropam partes (Ato 5+).');return;}
    sel.push(partId);}
  emitMetamorph();
}
export function metamorphClose(){
  if(mode!=='metamorph')return;
  if(metamorphWindow&&metamorphWindow.obj)metamorphWindow.obj.cooldown=3;
  metamorphWindow=null;mode='playing';
  toast('🧪 Tanque fechado — as partes ficam no inventário.');
  updateBuild();
}
export function metamorphBuild(){
  if(mode!=='metamorph'||!metamorphWindow)return;
  const sel=[...metamorphWindow.selected];
  if(sel.length<METAMORPH_MIN_PARTS){
    toast('🧪 Escolha pelo menos '+METAMORPH_MIN_PARTS+' partes pra montar o Metamorph.');return;}
  const ch=cur();
  for(const id of sel)if(!(organCounts(ch)[id]>0)){
    toast('🧪 Parte faltando: '+(METAMORPH_PART_MAP[id]?.name||id));return;}
  for(const id of sel)spendOrgan(ch,id,1);
  persist();
  const {x,y,obj}=metamorphWindow;
  evObjects=evObjects.filter(o=>o!==obj);
  metamorphWindow=null;mode='playing';
  const fx=metamorphFx(sel);
  const e=spawnEnemy('elite',{x,y});
  e.hp=e.maxhp=Math.round(e.maxhp*fx.hpMul);e.dmg*=fx.dmgMul;e.speed*=fx.speedMul;
  e.r+=14;e.metamorphBoss=true;e.metamorphParts=sel;
  e.element=fx.element||'chaos';e.elemShare=Math.max(e.elemShare||0.3,0.55);
  e.color='#7fe08a';e.name='Metamorph de Tane';
  e.metaShootT=1.6;e.metaTeleT=3.2;
  metamorph={e,parts:sel,t:180,fx};
  burst(x,y,'#7fe08a',64,360);shake=Math.max(shake,6);
  lines.push({nova:true,x,y,r:16,maxR:230,life:.55,color:'#7fe08a'});
  toast('🧪 O METAMORPH DE TANE DESPERTOU com '+sel.length+' partes ('
    +sel.map(id=>METAMORPH_PART_MAP[id].icon+' '+METAMORPH_PART_MAP[id].name).join(' · ')
    +')! Mate ele pela recompensa de cada parte.');
  sfx('boss');updateBuild();
}
function updateMetamorph(dt){
  if(!metamorph)return;
  const m=metamorph;m.t-=dt;
  if(m.e.dead){metamorph=null;scheduleEvent('metamorph');updateBuild();return;}
  if(m.t<=0||!enemies.includes(m.e)){
    if(!m.e.dead){m.e.dead=true;burst(m.e.x,m.e.y,'#7fe08a',44,280);
      toast('🧪 O Metamorph se desfez no tanque — partes perdidas.');}
    metamorph=null;scheduleEvent('metamorph',60);updateBuild();return;}
  const e=m.e;
  if(m.fx.regenPct>0&&e.hp<e.maxhp)
    e.hp=Math.min(e.maxhp,e.hp+e.maxhp*m.fx.regenPct/100*dt);
  const dp=Math.hypot(P.x-e.x,P.y-e.y);
  if(m.fx.shoots){e.metaShootT-=dt;
    if(e.metaShootT<=0&&dp<680){e.metaShootT=2.4;e.atkAnim=0.4;
      const a=Math.atan2(P.y-e.y,P.x-e.x);
      for(let i=-1;i<=1;i++)enemyShoot(e,a+i*0.18,380,1.0);
      floater(e.x,e.y-e.r-36,'🧠 projéteis de caos','#c9a0ff');}}
  if(m.fx.telegraphs){e.metaTeleT-=dt;
    if(e.metaTeleT<=0&&dp<760){e.metaTeleT=3.6;
      telegraph(P.x,P.y,120,0.85,e.dmg*1.5,e.element,'#ffd94d');
      floater(e.x,e.y-e.r-36,'👁 ele te viu — SAIA!','#ffd94d');}}
}
/* 11B Betrayal: elite nomeado do sindicato + guardas */
function spawnBetrayal(pos){
  const member=rollBetrayalMember();
  const e=spawnEnemy('elite',pos);
  e.hp=e.maxhp=Math.round(e.maxhp*2.8);e.dmg*=1.2;e.speed*=1.15;e.r+=4;
  e.betrayal=true;e.betrayalMember=member;e.element=member.element;
  e.elemShare=Math.max(e.elemShare||0.3,0.5);e.color=member.color;
  e.name=member.name+' ('+member.branchPt+')';
  betrayal={e,member,t:110};
  spawnPackAt(pos.x,pos.y,4,'betrayalGuard',
    {minD:70,maxD:160,element:member.element,color:member.color});
  burst(pos.x,pos.y,member.color,48,310);shake=Math.max(shake,4);
  toast('🎭 SINDICATO: '+member.name+' ('+member.branchPt+', '+member.skill
    +') apareceu com guardas! Mate ele: dropa item com afixo VELADO pra revelar na bancada.');
  sfx('boss');
}
function updateBetrayal(dt){
  if(!betrayal)return;
  betrayal.t-=dt;
  if(betrayal.e.dead){betrayal=null;scheduleEvent('betrayal');updateBuild();return;}
  if(betrayal.t<=0||!enemies.includes(betrayal.e)){
    if(!betrayal.e.dead){betrayal.e.dead=true;
      burst(betrayal.e.x,betrayal.e.y,betrayal.member.color,36,240);
      toast('🎭 '+betrayal.member.name+' escapou pra safehouse — sem item velado dessa vez.');}
    betrayal=null;scheduleEvent('betrayal',60);updateBuild();}
}


/* ---------- Onda 6: Delve 2B · Incursion 6B · Heist 9B · Necropolis 18A ·
   Bestiary 25B · Mercenaries 26A · Affliction 26B · Kalandra 26B ·
   Crucible 26C · Synthesis 26B (Prophecy 28A/Pantheon/Endgame 27B nos
   hooks de newRun/boss/kill) ---------- */
function aliveFlag(flag){let n=0;for(const e of enemies)if(e[flag]&&!e.dead&&e.hp>0)n++;return n;}
/* 2B Delve: defender a veia de azurita por 30s, horda foca a veia */
function activateDelve(obj){
  const plan=delvePlan(runSel);
  const veinMax=Math.round(2200+runDiff()*650); // sem torres: veia aguenta como a bomba da Blight
  delve={x:obj.x,y:obj.y,plan,t:plan.duration,spawnT:0.3,kills:0,
    veinHp:veinMax,veinMax,warned:false};
  burst(obj.x,obj.y,'#7fd8ff',52,320);shake=Math.max(shake,4);
  lines.push({nova:true,x:obj.x,y:obj.y,r:14,maxR:210,life:.5,color:'#7fd8ff'});
  toast('⛏ A VEIA DE AZURITA (profundidade '+plan.depth+') está exposta por '
    +plan.duration+'s — a horda vai focar ELA, não você. Defenda a veia: '
    +'intacta paga 3 fósseis + resonador + azurita.');
  sfx('impact-portal');updateBuild();
}
function endDelve(survived){
  const d=delve;delve=null;
  if(survived){
    dropEventLoot(delveReward(runSel,Math.random,{veinPct:d.veinHp/d.veinMax,delveAzurite:atlasFx.delveAzurite}),d.x,d.y);
    sulphiteGain(50);
    burst(d.x,d.y,'#7fd8ff',60,340);sfx('loot');
    toast('⛏ Veia defendida ('+Math.max(0,Math.round(d.veinHp/d.veinMax*100))
      +'% intacta, '+d.kills+' mortos) — fósseis, resonador e azurita no chão!');
  }else{
    burst(d.x,d.y,'#5aaae0',44,280);
    toast('⛏ A veia de azurita foi destruída pela horda — sem fóssil dessa vez. Niko lamenta.');
  }
  scheduleEvent('delve');updateBuild();
}
function updateDelve(dt){
  const d=delve;if(!d)return;
  d.t-=dt;d.spawnT-=dt;
  if(d.veinHp<=0){endDelve(false);return;}
  if(!d.warned&&d.veinHp<d.veinMax*0.35){d.warned=true;
    floater(d.x,d.y-90,'⛏ VEIA QUASE CAINDO!','#ff7a7a');
    toast('⛏ A veia de azurita está quase destruída — tira a horda de cima dela!');}
  if(d.spawnT<=0&&d.t>1){
    d.spawnT=d.plan.packEvery;
    const n=Math.min(d.plan.packSize,DELVE_ALIVE_CAP-aliveFlag('delveMon'));
    if(n>0)spawnPackAt(d.x,d.y,n,'delveMon',
      {minD:330,maxD:460,color:'#5aaae0',hpMul:1.1,name:'Morador da Mina'});
  }
  if(d.t<=0)endDelve(true);
}

/* ---------- Onda 9 · 2A Delve completo: Mina de Azurita ----------
   Carrinho anda sozinho pelo trilho (espera se você ficar pra trás),
   luz do carrinho/flare segura a escuridão que empilha degeneração,
   nó no fim do trilho = encontro + baú (fósseis/resonadores/azurita).
   Profundidade persiste no personagem; enxofre paga cada nó. */
let mineNodesRun=0;
function startMine(ch,depth){
  const plan=delveDepthPlan(depth,{upgrades:ch.delve&&ch.delve.upgrades,atlasFx});
  const path=delvePath(depth);
  const end=path.points[path.points.length-1];
  mine={depth,plan,path,dist:0,cart:{x:0,y:0,ang:0},phase:'travel',
    spawnT:1.2,kills:0,quota:plan.quota,flares:[],
    flareCharges:plan.flareCharges,flareRegenT:0,
    dark:{stacks:0,timer:0},darkWarnT:0,lootT:0,
    guardian:null,guardianSpawned:false,chest:{x:end.x,y:end.y},
    waiting:false};
  if(P){P.x=0;P.y=64;}
  return mine;
}
export function useFlare(){
  if(!mine||mode!=='playing')return false;
  if(mine.flareCharges<1){
    floater(P.x,P.y-58,'✦ sem flare — recarrega com o tempo','#7fd8ff');
    return false;}
  mine.flareCharges--;
  mine.flares.push({x:P.x,y:P.y,t:mine.plan.flareDuration,
    r:mine.plan.flareRadius});
  burst(P.x,P.y,'#a8e6ff',26,220);
  floater(P.x,P.y-58,'✦ FLARE ('+mine.flareCharges+' restantes)','#a8e6ff');
  sfx('impact-portal');updateBuild();return true;
}
function mineInLight(){
  if(!mine||!P)return true;
  if(dist2(P,mine.cart)<=mine.plan.lightRadius*mine.plan.lightRadius)
    return true;
  return mine.flares.some(f=>dist2(P,f)<=f.r*f.r);
}
function completeMineNode(){
  const m=mine;if(!m||m.phase==='loot')return;
  m.phase='loot';m.lootT=14;mineNodesRun++;
  const ch=cur();
  if(ch){ch.delve=ch.delve||{depth:1,sulphite:300,upgrades:{}};
    ch.delve.bestDepth=Math.max(ch.delve.bestDepth||0,m.depth);
    ch.delve.depth=Math.max(ch.delve.depth||1,m.depth+1);
    ch.delve.nodesCompleted=(ch.delve.nodesCompleted||0)+1;
    gainSulphite(ch,20);persist();}
  dropEventLoot(delveChestReward(m.depth,m.plan.node.id,Math.random,
    {delveAzurite:atlasFx.delveAzurite}),m.chest.x,m.chest.y);
  burst(m.chest.x,m.chest.y,'#7fd8ff',70,360);shake=Math.max(shake,4);
  lines.push({nova:true,x:m.chest.x,y:m.chest.y,r:16,maxR:240,life:.55,color:'#7fd8ff'});
  sfx('loot');
  toast('⛏ Nó da prof. '+m.depth+' completo ('+m.plan.node.name+')! Baú aberto: fósseis, resonadores e azurita no chão — cate em '+m.lootT+'s e decida: descer mais ou bancar. Prof. '+(m.depth+1)+' desbloqueada.');
  updateBuild();
}
function mineChoice(){
  if(!mine)return;mode='minechoice';
  const ch=cur();const xp=xpProgress(ch);
  const nextCost=delveSulphiteCost(mine.depth+1);
  cb.onEvent&&cb.onEvent({type:'delveNode',depth:mine.depth,
    nodeName:mine.plan.node.name,runScore,
    runCharXP:Math.round(runCharXP),level:xp.level,pct:xp.pct,
    sulphite:ch&&ch.delve?ch.delve.sulphite||0:0,nextCost,
    canContinue:!!(ch&&ch.delve&&(ch.delve.sulphite||0)>=nextCost)});
}
export function mineContinue(){
  const ch=cur();if(!mine||!ch)return false;
  const next=mine.depth+1,cost=delveSulphiteCost(next);
  if((ch.delve.sulphite||0)<cost){
    toast('⛽ Enxofre insuficiente pra prof. '+next+' (custa '+cost+') — banque e encha o tanque em mapas.');
    return false;}
  ch.delve.sulphite-=cost;persist();
  enemies=[];projs=[];eprojs=[];ezones=[];loots=[];gems=[];grid.clear();
  runDepth++;runSel={kind:'delve',depth:next};runTier=next;
  startMine(ch,next);mode='playing';
  toast('⛏ Descendo pra profundidade '+next+' · '+mine.plan.node.name
    +' · monstros nível '+mine.plan.monsterLevel+'. Siga o carrinho!');
  updateBuild();return true;
}
export function mineBank(){if(mine)endRun(true,'boss');}
function updateMine(dt){
  const m=mine;if(!m||!P)return;
  for(const f of m.flares)f.t-=dt;
  m.flares=m.flares.filter(f=>f.t>0);
  if(m.flareCharges<m.plan.flareCharges){
    m.flareRegenT+=dt;
    if(m.flareRegenT>=18){m.flareRegenT=0;m.flareCharges++;
      floater(P.x,P.y-58,'✦ flare recarregado ('+m.flareCharges+')','#a8e6ff');}}
  /* escuridão: degeneração empilhando fora da luz */
  const tick=darknessTick(m.dark,dt,{inLight:mineInLight(),
    resist:m.plan.darknessResist,dpsPct:m.plan.darknessDpsPct});
  m.dark={stacks:tick.stacks,timer:tick.timer};
  if(tick.dpsPct>0){
    P.hp-=P.maxhp*tick.dpsPct/100*dt;P.lastHurt=time;divineFloor();
    m.darkWarnT-=dt;
    if(m.dark.stacks>=3&&m.darkWarnT<=0){m.darkWarnT=2.4;
      floater(P.x,P.y-64,'☾ ESCURIDÃO ×'+Math.floor(m.dark.stacks)
        +' — volte pra luz ou jogue flare (G)','#b78bff');}
    if(P.hp<=0){endRun(false);return;}}
  if(m.phase==='travel'){
    const dCart=Math.hypot(P.x-m.cart.x,P.y-m.cart.y);
    m.waiting=dCart>620;
    const speed=m.plan.cartSpeed*(m.waiting?0:dCart>430?0.45:1);
    m.dist=Math.min(m.path.length,m.dist+speed*dt);
    m.cart=delvePathPoint(m.path,m.dist);
    if(m.dist>=m.path.length){
      m.phase='encounter';m.spawnT=0.4;
      toast('⛏ O carrinho chegou: '+m.plan.node.name+' (prof. '+m.depth+')'
        +(m.plan.node.guardian?' — o GUARDIÃO DA MINA desperta!':'')
        +' Defenda o nó: mate '+m.quota+' moradores pra abrir o baú.');
      sfx('impact-portal');
      if(m.plan.node.guardian&&!m.guardianSpawned){
        m.guardianSpawned=true;
        const e=spawnEnemy('elite',{x:m.chest.x+180,y:m.chest.y-120});
        e.hp=e.maxhp=Math.round(e.maxhp*(3.4+m.depth*0.05));
        e.dmg*=1.3;e.r+=8;e.mineMon=true;e.mineGuardian=true;
        e.name='Guardião da Mina';e.color='#7fd8ff';e.element='chaos';
        e.elemShare=0.6;m.guardian=e;}}
  }else if(m.phase==='loot'){
    m.lootT-=dt;
    if(m.lootT<=0){mineChoice();return;}
  }
  /* packs saem da escuridão ao redor do carrinho/nó (teto próprio) */
  if(m.phase==='travel'||m.phase==='encounter'){
    m.spawnT-=dt;
    const quotaLeft=m.phase==='encounter'&&m.kills>=m.quota
      &&(!m.guardian||m.guardian.dead||m.guardian.hp<=0);
    if(quotaLeft){completeMineNode();return;}
    if(m.spawnT<=0){
      m.spawnT=m.phase==='encounter'?2.3:3.4;
      const alive=aliveFlag('mineMon');
      const n=Math.min(m.phase==='encounter'?5:4,m.plan.aliveCap-alive);
      if(n>0)spawnPackAt(m.cart.x,m.cart.y,n,'mineMon',
        {minD:520,maxD:680,color:'#5aaae0',hpMul:1.05+m.depth*0.012,
         element:Math.random()<0.5?'chaos':'physical',
         name:'Morador da Mina'});}}
}

/* 6B Incursion: portal da Alva, arquiteto elite + guardas */
function activateIncursion(obj){
  const arch=obj.architect;
  const e=spawnEnemy('elite',{x:obj.x,y:obj.y});
  e.hp=e.maxhp=Math.round(e.maxhp*3.0);e.dmg*=1.25;e.speed*=1.1;e.r+=6;
  e.incursionBoss=true;e.architect=arch;e.element=arch.element;
  e.elemShare=Math.max(e.elemShare||0.3,0.55);e.color=arch.color;
  e.name=arch.name;e.incurShootT=1.8;
  incursion={e,arch,t:110};
  spawnPackAt(obj.x,obj.y,5,'incursionGuard',
    {minD:80,maxD:170,element:arch.element,color:arch.color});
  burst(obj.x,obj.y,arch.color,56,330);shake=Math.max(shake,4.5);
  lines.push({nova:true,x:obj.x,y:obj.y,r:14,maxR:220,life:.5,color:arch.color});
  toast('🌀 Alva abriu o portal pra '+arch.room+' no passado! Mate o '
    +arch.name+' ('+arch.skill+') e os guardas — recompensa: item corrompido '
    +'(chance de double-corrupt) + vial do templo.');
  sfx('impact-portal');updateBuild();
}
function updateIncursion(dt){
  if(!incursion)return;
  const s=incursion;s.t-=dt;
  if(s.e.dead){incursion=null;scheduleEvent('incursion');updateBuild();return;}
  if(s.t<=0||!enemies.includes(s.e)){
    if(!s.e.dead){s.e.dead=true;burst(s.e.x,s.e.y,s.arch.color,40,260);
      toast('🌀 O portal da Alva fechou — o arquiteto ficou no passado.');}
    incursion=null;scheduleEvent('incursion',60);updateBuild();return;}
  const e=s.e,dp=Math.hypot(P.x-e.x,P.y-e.y);
  e.incurShootT-=dt;
  if(e.incurShootT<=0&&dp<680){e.incurShootT=2.5;e.atkAnim=0.4;
    floater(e.x,e.y-e.r-36,'🌀 '+s.arch.skill+'!',s.arch.color);
    const a=Math.atan2(P.y-e.y,P.x-e.x);
    if(s.arch.skill==='Cleave')telegraph(P.x,P.y,125,0.8,e.dmg*1.5,e.element,s.arch.color);
    else for(let i=-1;i<=1;i++)enemyShoot(e,a+i*0.16,390,1.0);}
}
/* 9B Heist: destrancar o baú sob alarme, onda por etapa */
function activateHeist(obj){
  const plan=heistPlan(runSel);
  heist={x:obj.x,y:obj.y,plan,wave:0,unlockT:plan.unlockTime,t:170,kills:0};
  burst(obj.x,obj.y,'#c9a0ff',48,310);shake=Math.max(shake,4);
  toast('🔓 Você começou a destrancar o baú de Heist — fique PERTO dele pra '
    +'progredir. Cada etapa sobe o alarme e chama uma onda de guardas. '
    +plan.waves+' etapas e o baú abre (Rogue\'s Markers + Tempering/Tailoring Orb).');
  sfx('impact-portal');startHeistWave();updateBuild();
}
function startHeistWave(){
  const h=heist;h.wave++;h.unlockT=h.plan.unlockTime;
  const n=spawnPackAt(h.x,h.y,h.plan.packSize,'heistMon',
    {minD:260,maxD:400,color:'#c9a0ff',hpMul:1.12,name:'Guarda do Heist'});
  floater(h.x,h.y-86,'🔓 ALARME '+h.wave+'/'+h.plan.waves+' — '+n+' guardas!','#e2d4ff');
  toast('🚨 Alarme nível '+h.wave+'/'+h.plan.waves+': guardas a caminho! '
    +'Destrancamento continua se você ficar perto do baú.');
  sfx('boss');
}
function updateHeist(dt){
  const h=heist;if(!h)return;
  h.t-=dt;
  if(h.t<=0){toast('🔓 O alarme travou o baú de Heist — ele se selou sem abrir.');
    heist=null;scheduleEvent('heist',60);updateBuild();return;}
  const near=dist2(P,h)<=280*280;
  if(near)h.unlockT-=dt;
  if(h.unlockT<=0){
    if(h.wave>=h.plan.waves){
      dropEventLoot(heistReward(runSel),h.x,h.y);
      const chC=cur(); /* 9A: baú aberto também rende contrato */
      if(chC){chC.heist=normalizeHeistState(chC.heist);
        const contract=rollContract(Math.random,
          {monsterLevel:contractMonsterLevelFor(chC)});
        if(gainContract(chC.heist,contract)){persist();
          toast('🔓 Dentro do baú tinha um CONTRATO: '+contract.name
            +' (alvo '+HEIST_TARGET_MAP[contract.target].name+', '
            +SPECIALTIES[contract.specialty].label+' nível '+contract.reqLevel
            +') — rode no Rogue Harbour da tela de fases.');}}
      burst(h.x,h.y,'#c9a0ff',64,350);sfx('loot');
      toast('🔓 BAÚ DE HEIST ABERTO! Rogue\'s Markers, orbe de Heist e loot no chão — cate e vaza!');
      heist=null;scheduleEvent('heist');updateBuild();
    }else startHeistWave();
  }
}

/* ---------- Onda 10 · 6A Templo de Atzoatl completo ----------
   Sequência de 6 salas moldadas pelas incursões (tier/tipo), arquiteto
   em cada sala, baú da sala ao limpar quota+arquiteto, Omnitector no
   fim. Templo consumido ao entrar; cargas bancadas ficam pro próximo. */
function templeRoomCenter(i){return{x:i*950,y:0};}
function startTempleRun(ch,plan){
  templeRun={plan,roomIdx:0,phase:'room',kills:0,spawnT:1.2,
    architect:null,roomsCleared:0,completed:false,lootT:0,choiceShown:false};
  if(P){P.x=-340;P.y=0;}
  spawnTempleRoom(0);
  return templeRun;
}
function spawnTempleRoom(i){
  const t=templeRun,room=t.plan.rooms[i],c=templeRoomCenter(i);
  t.roomIdx=i;t.phase='room';t.kills=0;t.spawnT=1.0;
  const e=spawnEnemy('elite',{x:c.x+190,y:c.y-90});
  e.hp=e.maxhp=Math.round(e.maxhp*room.architectHpMul);
  e.dmg*=room.architectDmgMul;e.speed*=1.08;e.r+=6;
  e.templeMon=true;e.templeArchitect=room;e.element=room.element;
  e.elemShare=Math.max(e.elemShare||0.3,0.55);e.color=room.color;
  e.name=room.architect+' (tier '+'I II III'.split(' ')[room.tier-1]+')';
  e.templeShootT=2.0;t.architect=e;
  spawnPackAt(c.x,c.y,3,'templeMon',
    {minD:120,maxD:260,element:room.element,color:room.color,
     name:'Guarda Vaal'});
  burst(c.x,c.y,room.color,56,330);shake=Math.max(shake,4);
  lines.push({nova:true,x:c.x,y:c.y,r:14,maxR:260,life:.5,color:room.color});
  toast(room.icon+' Sala '+(i+1)+'/'+t.plan.rooms.length+': '+room.name
    +' (tier '+'I II III'.split(' ')[room.tier-1]+') — mate '+room.quota
    +' vaal e o '+room.architect+' ('+room.skill+'). Baú: '+room.rewardLabel+'.');
  sfx('impact-portal');updateBuild();
}
function completeTempleRoom(){
  const t=templeRun,room=t.plan.rooms[t.roomIdx],c=templeRoomCenter(t.roomIdx);
  t.roomsCleared++;
  const ch=cur();
  if(ch){ch.temple=normalizeTempleState(ch.temple);
    ch.temple.roomsCleared=(ch.temple.roomsCleared||0)+1;persist();}
  dropEventLoot(templeRoomReward(room.id,room.tier),c.x,c.y);
  burst(c.x,c.y,room.color,70,360);shake=Math.max(shake,4);sfx('loot');
  lines.push({nova:true,x:c.x,y:c.y,r:16,maxR:250,life:.55,color:room.color});
  if(t.roomIdx>=t.plan.rooms.length-1){
    t.phase='omnitect';t.spawnT=2.5;
    const e=spawnEnemy('boss',{x:c.x+330,y:c.y});
    e.hp=e.maxhp=Math.round(e.maxhp*(1.15+t.plan.totalTier*0.05));
    e.dmg*=1.15;e.templeMon=true;e.templeBoss=true;
    e.name='O Omnitector';e.color='#ffb03c';e.element='chaos';
    e.elemShare=0.6;t.architect=e;bossActive=true;
    toast('🌀 '+room.name+' limpa ('+t.roomsCleared+'/'+t.plan.rooms.length
      +') — baú aberto! E o OMNITECTOR desperta no coração do templo!');
    sfx('boss');
  }else{
    t.phase='advance';
    const next=t.plan.rooms[t.roomIdx+1];
    toast('🌀 '+room.name+' limpa ('+t.roomsCleared+'/'+t.plan.rooms.length
      +') — baú aberto, cate o loot e avance pra sala seguinte: '
      +next.icon+' '+next.name+' (siga a seta).');}
  updateBuild();
}
function completeTemple(e){
  const t=templeRun;if(!t||t.completed)return;
  t.completed=true;t.phase='loot';t.lootT=14;
  enemies=enemies.filter(e=>!e.templeMon);grid.clear(); // vitória: sala segura pra catar
  const ch=cur();
  if(ch){ch.temple=normalizeTempleState(ch.temple);
    ch.temple.templesCompleted=(ch.temple.templesCompleted||0)+1;persist();}
  dropEventLoot(templeFinalReward(t.plan.totalTier),e.x,e.y);
  burst(e.x,e.y,'#ffb03c',90,420);shake=Math.max(shake,6);sfx('loot');
  lines.push({nova:true,x:e.x,y:e.y,r:18,maxR:320,life:.6,color:'#ffb03c'});
  toast('🏆 OMNITECTOR DERROTADO! Templo de Atzoatl completo — prêmio final '
    +'no chão. Cate tudo em '+t.lootT+'s e banque 100%.');
  updateBuild();
}
export function templeBank(){if(templeRun&&templeRun.completed)endRun(true,'boss');}
function updateTempleRun(dt){
  const t=templeRun;if(!t||!P)return;
  const room=t.plan.rooms[t.roomIdx],c=templeRoomCenter(t.roomIdx);
  /* arquiteto atira a skill da sala (como no 6B) */
  const arch=t.architect;
  if(arch&&!arch.dead&&arch.hp>0&&t.phase==='room'){
    arch.templeShootT-=dt;
    const dp=Math.hypot(P.x-arch.x,P.y-arch.y);
    if(arch.templeShootT<=0&&dp<700){arch.templeShootT=2.6;arch.atkAnim=0.4;
      floater(arch.x,arch.y-arch.r-36,room.icon+' '+room.skill+'!',room.color);
      const a=Math.atan2(P.y-arch.y,P.x-arch.x);
      if(room.skill==='Cleave')telegraph(P.x,P.y,130,0.8,arch.dmg*1.5,room.element,room.color);
      else for(let i=-1;i<=1;i++)enemyShoot(arch,a+i*0.16,390,1.0);}}
  if(t.phase==='room'){
    t.spawnT-=dt;
    if(t.kills>=room.quota&&(!arch||arch.dead||arch.hp<=0)){
      completeTempleRoom();return;}
    if(t.spawnT<=0){t.spawnT=2.6;
      const n=Math.min(3,room.aliveCap-aliveFlag('templeMon'));
      if(n>0)spawnPackAt(c.x,c.y,n,'templeMon',
        {minD:480,maxD:640,element:room.element,color:room.color,
         hpMul:1+room.tier*0.08,name:'Guarda Vaal'});}
  }else if(t.phase==='advance'){
    const next=templeRoomCenter(t.roomIdx+1);
    if(Math.hypot(P.x-next.x,P.y-next.y)<380)spawnTempleRoom(t.roomIdx+1);
  }else if(t.phase==='omnitect'){
    t.spawnT-=dt;
    if(t.spawnT<=0){t.spawnT=4.2;
      const n=Math.min(3,14-aliveFlag('templeMon'));
      if(n>0)spawnPackAt(c.x,c.y,n,'templeMon',
        {minD:520,maxD:680,element:'chaos',color:'#ffb03c',name:'Guarda Vaal'});}
  }else if(t.phase==='loot'){
    t.lootT-=dt;
    if(t.lootT<=0&&!t.choiceShown){t.choiceShown=true;
      modeChoice('temple','🌀 TEMPLO COMPLETO 🌀',
        'Omnitector derrotado e '+t.roomsCleared+' salas limpas. O loot já caiu no inventário ao catar.');}}
}
/* ---------- Onda 10 · 9A Heist completo ----------
   Corredor com 3 portas (o ladino abre), baús laterais, alvo no fim,
   alarme subindo com kills/tempo/portas e fuga cronometrada no
   lockdown. Contrato consumido ao entrar; ladino ganha XP. */
function startHeistRun(ch,contract,rogueId){
  const plan=heistRunPlan(contract,rogueId);
  const caches=[];
  for(let i=0;i<plan.caches;i++)
    caches.push({x:520+i*(1900/Math.max(1,plan.caches-1||1)),
      y:(i%2?1:-1)*265,open:false,t:0,rich:plan.cacheRich&&i===plan.caches-1});
  heistRun={plan,phase:'infiltrate',alert:0,doorIdx:0,doorT:plan.doorTime,
    doorsOpen:plan.doors.map(()=>false),grabT:plan.grabTime,grabbed:false,
    lockdownT:null,kills:0,spawnT:2.2,completed:false,lootT:0,
    choiceShown:false,caches,roguePos:{x:-70,y:56},rogueCd:1.2,
    trapT:3,alertWarnT:0};
  if(P){P.x=0;P.y=0;P.speed*=plan.speedMul;P.dmgMul*=plan.dmgMul;}
  return heistRun;
}
function heistAddAlert(amount){
  const h=heistRun;if(!h||h.lockdownT!=null||h.completed)return;
  const r=addAlert(h.alert,amount);h.alert=r.alert;
  if(r.lockdown)startHeistLockdown(false);
}
function startHeistLockdown(grabbed){
  const h=heistRun;if(!h||h.lockdownT!=null)return;
  h.alert=100;h.lockdownT=h.plan.lockdownTime;h.phase='escape';
  shake=Math.max(shake,5);sfx('boss');
  toast(grabbed
    ?'🚨 ALVO PEGO — LOCKDOWN! Fuja pro portal de entrada em '
      +Math.round(h.lockdownT)+'s. Reforços a caminho!'
    :'🚨 ALARME MÁXIMO — LOCKDOWN em '+Math.round(h.lockdownT)
      +'s! '+(h.grabbed?'Fuja pro portal!':'Pegue o alvo rápido e fuja pro portal, ou saia de mãos vazias pelo portal.'));
  updateBuild();
}
function failHeist(reason){
  const h=heistRun;if(!h)return;
  const ch=cur();
  if(ch){ch.heist=normalizeHeistState(ch.heist);
    ch.heist.failed=(ch.heist.failed||0)+1;
    gainRogueXp(ch.heist,h.plan.rogue.id,50);persist();}
  toast('🔓 '+reason+' Contrato perdido — '+h.plan.rogue.name
    +' ganhou um pouco de XP mesmo assim. Banca 75% pelo portal.');
  heistRun=null;endRun(true,'portal');
}
function completeHeist(){
  const h=heistRun;if(!h||h.completed)return;
  h.completed=true;h.phase='loot';h.lootT=14;
  enemies=enemies.filter(e=>!e.heistRunMon);grid.clear(); // fuga limpa: portal seguro pra catar
  const ch=cur();let xpMsg='';
  if(ch){ch.heist=normalizeHeistState(ch.heist);
    ch.heist.completed=(ch.heist.completed||0)+1;
    const g=gainRogueXp(ch.heist,h.plan.rogue.id,
      140+(h.plan.contract.reqLevel||1)*50);persist();
    xpMsg=' '+h.plan.rogue.name+' nível '+g.level+' de '
      +SPECIALTIES[h.plan.specialty].label+(g.leveled?' (SUBIU!)':'')+'.';}
  dropEventLoot(heistTargetReward(h.plan.contract,Math.random,
    {alert:h.alertAtGrab!=null?h.alertAtGrab:h.alert,
     markersMul:h.plan.markersMul}),P.x+60,P.y);
  burst(P.x,P.y,'#c9a0ff',80,380);shake=Math.max(shake,5);sfx('loot');
  lines.push({nova:true,x:P.x,y:P.y,r:16,maxR:280,life:.55,color:'#c9a0ff'});
  toast('🏆 HEIST COMPLETO! Alvo entregue no Rogue Harbour — prêmio no chão, '
    +'cate em '+h.lootT+'s e banque 100%.'+xpMsg);
  updateBuild();
}
export function heistBank(){if(heistRun&&heistRun.completed)endRun(true,'boss');}
function updateHeistRun(dt){
  const h=heistRun;if(!h||!P)return;
  const plan=h.plan;
  /* corredor: paredes laterais e fundo (não passa do alvo) */
  P.y=clamp(P.y,-340,340);
  P.x=clamp(P.x,-200,plan.targetX+240);
  /* ladino segue e ajuda no tiro */
  const tx=P.x-56,ty=P.y+52;
  h.roguePos.x+=(tx-h.roguePos.x)*Math.min(1,dt*4.2);
  h.roguePos.y+=(ty-h.roguePos.y)*Math.min(1,dt*4.2);
  h.rogueCd-=dt;
  if(h.rogueCd<=0){h.rogueCd=1.7;
    let best=null,bd=440*440;
    for(const e of enemies){if(e.dead||e.hp<=0)continue;
      const d=dist2(e,h.roguePos);if(d<bd){bd=d;best=e;}}
    if(best){lines.push({x1:h.roguePos.x,y1:h.roguePos.y-24,
        x2:best.x,y2:best.y-16,life:.16,color:plan.rogue.color,width:3});
      hurtEnemy(best,best.maxhp*0.055*plan.dmgMul,false,
        {element:'physical'});}}
  if(h.phase==='loot'){
    h.lootT-=dt;
    if(h.lootT<=0&&!h.choiceShown){h.choiceShown=true;
      modeChoice('heistrun','🔓 HEIST COMPLETO 🔓',
        'Alvo entregue com '+plan.rogue.name+'. O prêmio já caiu no inventário ao catar.');}
    return;}
  /* alarme passivo + lockdown */
  if(h.lockdownT==null)heistAddAlert(plan.alertPerSec*dt);
  else{h.lockdownT-=dt;
    if(h.lockdownT<=0){failHeist('O lockdown selou o lugar!');return;}}
  h.alertWarnT-=dt;
  if(h.lockdownT==null&&h.alert>=70&&h.alertWarnT<=0){h.alertWarnT=4;
    floater(P.x,P.y-66,'🚨 ALARME '+Math.round(h.alert)+'% — lockdown perto!','#ff8aa0');}
  /* portas: ladino abre ficando perto; fechada bloqueia o corredor */
  const doorX=plan.doors[h.doorIdx];
  if(doorX!=null&&!h.doorsOpen[h.doorIdx]){
    if(P.x>doorX+26)P.x=doorX+26;
    if(Math.hypot(P.x-doorX,P.y)<190){
      h.doorT-=dt;
      if(h.doorT<=0){h.doorsOpen[h.doorIdx]=true;h.doorIdx++;
        h.doorT=plan.doorTime;
        burst(doorX,0,plan.rogue.color,36,260);sfx('impact-portal');
        floater(doorX,-70,'🔓 '+plan.rogue.name+' abriu a porta '
          +h.doorIdx+'/'+plan.doors.length,plan.rogue.color);
        heistAddAlert(plan.alertPerDoor);
        spawnPackAt(doorX+240,0,4,'heistRunMon',
          {minD:60,maxD:200,color:'#c9a0ff',name:'Guarda do Heist'});
        updateBuild();}}}
  /* baús laterais */
  for(const cache of h.caches){
    if(cache.open)continue;
    if(Math.hypot(P.x-cache.x,P.y-cache.y)<105){
      cache.t+=dt;
      if(cache.t>=1.4){cache.open=true;
        dropEventLoot(heistCacheReward(Math.random,cache.rich),cache.x,cache.y);
        burst(cache.x,cache.y,'#ffd94d',44,300);sfx('loot');
        floater(cache.x,cache.y-56,cache.rich?'🧰 BAÚ RICO!':'🧰 baú de saque','#ffd94d');
        heistAddAlert(2.5);updateBuild();}}
    else cache.t=Math.max(0,cache.t-dt);}
  /* armadilhas do corredor (Trap Disarmament desliga) */
  if(plan.trapsActive&&(h.phase==='infiltrate'||h.phase==='escape')){
    h.trapT-=dt;
    if(h.trapT<=0){h.trapT=5.5;
      if(P.x>500&&P.x<plan.targetX-200){
        telegraph(P.x,P.y,105,0.85,16+plan.monsterLevel*0.55,'physical','#c9a0ff');
        floater(P.x,P.y-60,'🪤 armadilha!','#c9a0ff');}}}
  /* alvo */
  if(!h.grabbed){
    if(Math.hypot(P.x-plan.targetX,P.y)<165){
      h.phase='grab';h.grabT-=dt;
      if(h.grabT<=0){h.grabbed=true;h.alertAtGrab=h.alert;
        burst(plan.targetX,0,'#ffd94d',64,340);sfx('loot');
        startHeistLockdown(true);}}
    else if(h.phase==='grab'){h.phase='infiltrate';h.grabT=plan.grabTime;}
  }
  /* fuga: portal na entrada */
  if(h.phase==='escape'&&Math.hypot(P.x,P.y)<130){
    if(h.grabbed){completeHeist();return;}
    failHeist('Você fugiu de mãos vazias.');return;}
  /* guardas: patrulha na infiltração, reforço na fuga (teto próprio) */
  h.spawnT-=dt;
  if(h.spawnT<=0){
    h.spawnT=h.phase==='escape'?3.8:5.2;
    const n=Math.min(h.phase==='escape'?5:3,plan.aliveCap-aliveFlag('heistRunMon'));
    if(n>0)spawnPackAt(P.x+(h.phase==='escape'?-420:520),P.y,n,'heistRunMon',
      {minD:120,maxD:300,color:'#c9a0ff',hpMul:1.05,name:'Guarda do Heist'});}
}
/* ---------- Onda 11 · 17A Forbidden Sanctum ----------
   3 andares × 4 salas + Lycia. Escolha de caminho a cada sala
   (overlay), resolve como segundo HP que não regenera (dano que
   chega na vida drena), recompensa PENDENTE que só banca no
   checkpoint (fim de andar) ou matando Lycia. Resolve zerado,
   morte ou portal perde o pendente e o aureu. */
function sanctumRoomCenter(step){return{x:step*950,y:0};}
function sanctumFxNow(){
  const s=sanctumRun;if(!s)return{resolveMax:0,resolveLess:0,dmg:0,
    speed:0,aureuMul:0,healOnRoom:0,crit:0};
  const fx={...s.baseFx};
  for(const b of[...s.boons,...s.afflictions])
    for(const k in fx)fx[k]+=(b.fx[k]||0);
  fx.resolveLess=clamp(fx.resolveLess,-60,80);
  return fx;}
function sanctumApplyFx(){
  const s=sanctumRun;if(!s||!P)return;
  const fx=sanctumFxNow(),old=s.appliedFx||{dmg:0,speed:0,crit:0};
  P.dmgMul*=(1+fx.dmg/100)/(1+(old.dmg||0)/100);
  P.speed*=(1+fx.speed/100)/(1+(old.speed||0)/100);
  P.crit+=(fx.crit||0)-(old.crit||0);
  s.appliedFx=fx;s.fx=fx;
  const newMax=resolveMaxFor(fx);
  if(newMax>s.resolveMax)s.resolve+=newMax-s.resolveMax;
  s.resolveMax=newMax;
  s.resolve=clamp(s.resolve,0,s.resolveMax);}
function startSanctumRun(ch,monsterLevel){
  ch.sanctum=normalizeSanctumState(ch.sanctum);
  sanctumRun={monsterLevel,floor:1,roomIdx:0,plan:null,phase:'choice',
    kills:0,spawnT:1,guardian:null,pending:[],aureu:0,boons:[],
    afflictions:[],offers:[],canExit:false,nextPos:null,merchant:null,
    boonOffers:[],roomsCleared:0,completed:false,lootT:0,
    choiceShown:false,trapT:3,shootT:2.2,fountainT:0,visited:[],
    baseFx:relicFx(ch.sanctum),appliedFx:null,fx:null,
    resolve:0,resolveMax:0};
  sanctumRun.resolveMax=resolveMaxFor(sanctumRun.baseFx);
  sanctumRun.resolve=sanctumRun.resolveMax;
  sanctumApplyFx();
  if(P){P.x=-320;P.y=0;}
  sanctumEmitChoice(1,0,false);
  return sanctumRun;}
function sanctumEmitChoice(floor,roomIdx,canExit){
  const s=sanctumRun;if(!s)return;
  s.nextPos={floor,roomIdx};s.canExit=!!canExit;s.phase='choice';
  s.offers=sanctumRoomOffers(floor,roomIdx,Math.random,
    {resolvePct:s.resolveMax?s.resolve/s.resolveMax:1});
  mode='modechoice';
  cb.onEvent&&cb.onEvent({type:'sanctumChoice',floor,roomIdx,
    roomsPerFloor:SANCTUM_ROOMS_PER_FLOOR,floors:SANCTUM_FLOORS,
    canExit:s.canExit,checkpoint:!!canExit,
    resolve:Math.ceil(s.resolve),resolveMax:s.resolveMax,
    aureu:s.aureu,pending:pendingSummary(s.pending),
    pendingCount:s.pending.length,roomsCleared:s.roomsCleared,
    boons:s.boons.map(b=>b.icon+' '+b.name),
    afflictions:s.afflictions.map(a=>a.icon+' '+a.name),
    offers:s.offers.map(id=>{
      const plan=sanctumRoomPlan(id,floor,roomIdx,s.monsterLevel);
      return{id,name:plan.name,icon:plan.icon,color:plan.color,
        desc:plan.desc,rewardLabel:plan.rewardLabel,quota:plan.quota,
        aureu:plan.aureu};})});
  updateBuild();}
export function sanctumChoose(typeId){
  const s=sanctumRun;
  if(!s||s.phase!=='choice'||!s.offers.includes(typeId))return false;
  mode='playing';
  spawnSanctumRoom(typeId,s.nextPos.floor,s.nextPos.roomIdx);
  return true;}
/* Sair no checkpoint: banca o pendente no chão e encerra a visita. */
export function sanctumExit(){
  const s=sanctumRun;
  if(!s||s.phase!=='choice'||!s.canExit)return false;
  mode='playing';
  sanctumBankPending('checkpoint');
  return true;}
function spawnSanctumRoom(typeId,floor,roomIdx){
  const s=sanctumRun;
  const plan=sanctumRoomPlan(typeId,floor,roomIdx,s.monsterLevel);
  s.plan=plan;s.floor=floor;s.roomIdx=roomIdx;s.kills=0;s.spawnT=1.1;
  s.guardian=null;s.trapT=3;s.shootT=2.2;
  s.visited.push({floor,roomIdx,type:typeId,step:plan.step});
  enemies=enemies.filter(e=>!e.sanctumMon);grid.clear();
  const c=sanctumRoomCenter(plan.step);
  if(P){P.x=c.x-320;P.y=0;}
  burst(c.x,c.y,plan.color,52,320);shake=Math.max(shake,3.5);
  lines.push({nova:true,x:c.x,y:c.y,r:14,maxR:250,life:.5,color:plan.color});
  const ch=cur();
  if(ch){ch.sanctum=normalizeSanctumState(ch.sanctum);
    ch.sanctum.bestFloor=Math.max(ch.sanctum.bestFloor||0,floor);persist();}
  if(typeId==='fountain'){
    s.phase='fountain';s.fountainT=2.6;
    const healed=Math.min(50,s.resolveMax-s.resolve);
    s.resolve+=healed;
    toast('⛲ Fonte de Resolve: +'+Math.round(healed)+' de resolve ('
      +Math.ceil(s.resolve)+'/'+s.resolveMax+'). Respire — o caminho segue.');
    sfx('levelup');
  }else if(typeId==='merchant'){
    s.phase='merchant';
    const relicsComplete=ch&&normalizeSanctumState(ch.sanctum).relics.length>=RELICS.length;
    s.merchant=merchantOffers(floor,Math.random,{relicsComplete});
    sanctumEmitMerchant();
    toast('🪙 Mercador do Sanctum: gaste aureu (você tem '+s.aureu+').');
  }else if(typeId==='lycia'){
    s.phase='room';
    const e=spawnEnemy('boss',{x:c.x+300,y:c.y});
    e.hp=e.maxhp=Math.round(e.maxhp*1.35/(1+time/80));e.dmg*=0.85;e.r+=5; // sem escala de tempo: 12 salas já são longas
    e.sanctumMon=true;e.sanctumBoss=true;e.color='#ff5a8a';
    e.element='fire';e.elemShare=0.6;e.name='Lycia, Herald of the Scourge';
    s.guardian=e; // sem bossActive: adds são do sanctum, sem bossChoice genérico
    toast('👑 LYCIA, HERALD OF THE SCOURGE — mate ela e banque TUDO ('
      +pendingSummary(s.pending)+') + relíquia garantida. Resolve: '
      +Math.ceil(s.resolve)+'/'+s.resolveMax+'.');
    sfx('boss');
  }else{
    s.phase='room';
    if(typeId==='affliction'){
      const aff=rollAffliction();s.afflictions.push(aff);
      sanctumApplyFx();
      toast('☠ '+aff.name+': '+aff.desc+'. Em troca, a recompensa desta sala vem DOBRADA.');}
    if(typeId==='guardian'){
      const e=spawnEnemy('elite',{x:c.x+210,y:c.y-80});
      e.hp=e.maxhp=Math.round(e.maxhp*2.6*plan.hpMul/(1+time/80));
      e.dmg*=1.18*plan.dmgMul;e.r+=6;e.sanctumMon=true;
      e.sanctumGuardian=true;e.color=plan.color;
      e.name='Guardião do Sanctum (andar '+floor+')';
      s.guardian=e;}
    spawnPackAt(c.x,c.y,typeId==='treasure'?3:4,'sanctumMon',
      {minD:150,maxD:300,color:plan.color,hpMul:plan.hpMul/(1+time/80), // sem escala de tempo da run longa
       dmgMul:plan.dmgMul,name:'Cultista do Sanctum'});
    toast(plan.icon+' Andar '+floor+' · sala '+(roomIdx+1)+'/'
      +SANCTUM_ROOMS_PER_FLOOR+': '+plan.name+' — '
      +(plan.quota?'mate '+plan.quota+' cultistas':'limpe a sala')
      +(typeId==='guardian'?' e o guardião':'')
      +'. Pendente: '+pendingSummary(s.pending)
      +' · resolve '+Math.ceil(s.resolve)+'/'+s.resolveMax+'.');}
  updateBuild();}
function sanctumEmitMerchant(){
  const s=sanctumRun;if(!s)return;
  mode='modechoice';
  cb.onEvent&&cb.onEvent({type:'sanctumMerchant',aureu:s.aureu,
    resolve:Math.ceil(s.resolve),resolveMax:s.resolveMax,
    pending:pendingSummary(s.pending),
    offers:(s.merchant||[]).map(o=>({...o,afford:s.aureu>=o.price}))});
  updateBuild();}
export function sanctumMerchantBuy(offerId){
  const s=sanctumRun;
  if(!s||s.phase!=='merchant')return false;
  const offer=(s.merchant||[]).find(o=>o.id===offerId);
  if(!offer||s.aureu<offer.price)return false;
  s.aureu-=offer.price;
  s.merchant=s.merchant.filter(o=>o.id!==offerId);
  if(offer.kind==='resolve'){
    s.resolve=clamp(s.resolve+offer.amount,0,s.resolveMax);
    toast('⛲ +'+offer.amount+' de resolve ('+Math.ceil(s.resolve)
      +'/'+s.resolveMax+').');}
  else if(offer.kind==='boon'){
    const boon=rollBoonOffers(Math.random,1)[0];
    s.boons.push(boon);sanctumApplyFx();
    toast(boon.icon+' '+boon.name+': '+boon.desc+'.');}
  else if(offer.kind==='relic'){
    s.pending.push({kind:'relic'});
    toast('🏆 Relíquia comprada — fica PENDENTE até bancar no checkpoint ou na Lycia.');}
  else if(offer.kind==='cache'){
    s.pending.push(...sanctumRoomReward('treasure',s.floor));
    toast('🧰 Baú do mercador comprado — pendente até bancar.');}
  sfx('loot');
  sanctumEmitMerchant();
  return true;}
export function sanctumMerchantLeave(){
  const s=sanctumRun;
  if(!s||s.phase!=='merchant')return false;
  mode='playing';
  completeSanctumRoom();
  return true;}
export function sanctumBoonChoose(boonId){
  const s=sanctumRun;
  if(!s||s.phase!=='boon')return false;
  const boon=(s.boonOffers||[]).find(b=>b.id===boonId);
  if(!boon)return false;
  s.boons.push(boon);sanctumApplyFx();
  toast(boon.icon+' '+boon.name+': '+boon.desc+'.');
  sfx('levelup');
  sanctumEmitChoice(s.nextPos.floor,s.nextPos.roomIdx,s.canExit);
  return true;}
function completeSanctumRoom(){
  const s=sanctumRun,plan=s.plan;
  s.roomsCleared++;
  const ch=cur();
  if(ch){ch.sanctum=normalizeSanctumState(ch.sanctum);
    ch.sanctum.roomsCleared=(ch.sanctum.roomsCleared||0)+1;persist();}
  const fx=sanctumFxNow();
  let reward=sanctumRoomReward(plan.type,plan.floor);
  if(plan.type==='affliction')reward=[...reward,...reward]; // dobrada
  s.pending.push(...reward);
  const aureuGain=Math.round(plan.aureu*(1+(fx.aureuMul||0)));
  s.aureu+=aureuGain;
  if(fx.healOnRoom>0)s.resolve=clamp(s.resolve+fx.healOnRoom,0,s.resolveMax);
  const c=sanctumRoomCenter(plan.step);
  burst(c.x,c.y,plan.color,60,340);sfx('loot');
  lines.push({nova:true,x:c.x,y:c.y,r:14,maxR:240,life:.5,color:plan.color});
  const isCheckpoint=plan.checkpoint;
  const nextFloor=isCheckpoint?plan.floor+1:plan.floor;
  const nextIdx=isCheckpoint?0:plan.roomIdx+1;
  toast(plan.icon+' '+plan.name+' limpa ('+s.roomsCleared+'/'
    +SANCTUM_TOTAL_ROOMS+')'
    +(aureuGain?' · +'+aureuGain+' aureu':'')
    +' · pendente: '+pendingSummary(s.pending)
    +' · resolve '+Math.ceil(s.resolve)+'/'+s.resolveMax
    +(isCheckpoint?' · CHECKPOINT: pode sair bancando tudo ou seguir pro andar '+nextFloor+'.':'.'));
  if(plan.type==='shrine'){
    s.phase='boon';s.nextPos={floor:nextFloor,roomIdx:nextIdx};
    s.canExit=isCheckpoint;
    s.boonOffers=rollBoonOffers(Math.random,2);
    mode='modechoice';
    cb.onEvent&&cb.onEvent({type:'sanctumBoon',
      offers:s.boonOffers.map(b=>({id:b.id,name:b.name,icon:b.icon,
        color:b.color,desc:b.desc})),
      resolve:Math.ceil(s.resolve),resolveMax:s.resolveMax});
    updateBuild();return;}
  sanctumEmitChoice(nextFloor,nextIdx,isCheckpoint);}
/* Banca o pendente: cai no chão, aureu vira ouro de Kingsmarch. */
function sanctumBankPending(reason){
  const s=sanctumRun;if(!s||s.completed)return;
  s.completed=true;s.phase='loot';s.lootT=14;s.choiceShown=false;
  enemies=enemies.filter(e=>!e.sanctumMon);grid.clear();
  bossActive=false;
  const ch=cur();let goldMsg='';
  if(ch){ch.sanctum=normalizeSanctumState(ch.sanctum);
    ch.sanctum.completed=(ch.sanctum.completed||0)+1;
    if(s.aureu>0){ch.kingsmarch=normalizeKingsmarchState(ch.kingsmarch);
      const gold=s.aureu*2;ch.kingsmarch.gold+=gold;
      goldMsg=' Aureu restante virou +'+gold+' de ouro de Kingsmarch.';}
    persist();}
  dropEventLoot(s.pending,P.x+40,P.y);
  const summary=pendingSummary(s.pending);
  s.pending=[];s.aureu=0;
  burst(P.x,P.y,'#ffd94d',84,380);shake=Math.max(shake,5);sfx('loot');
  lines.push({nova:true,x:P.x,y:P.y,r:16,maxR:300,life:.6,color:'#ffd94d'});
  toast((reason==='lycia'
    ?'🏆 LYCIA DERROTADA! O Forbidden Sanctum é seu — '
    :'🏛 CHECKPOINT BANCADO — ')
    +'recompensa acumulada no chão ('+summary+'). Cate em '+s.lootT
    +'s e banque 100%.'+goldMsg);
  updateBuild();}
function completeSanctum(e){
  const s=sanctumRun;if(!s||s.completed)return;
  s.pending.push(...lyciaReward());
  const ch=cur();
  if(ch){ch.sanctum=normalizeSanctumState(ch.sanctum);
    ch.sanctum.lyciaKills=(ch.sanctum.lyciaKills||0)+1;persist();}
  sanctumBankPending('lycia');}
export function sanctumBank(){
  if(sanctumRun&&sanctumRun.completed)endRun(true,'boss');}
/* Dano na vida drena resolve; zerado = expulso e perde o pendente. */
function sanctumResolveHit(dmg){
  const s=sanctumRun;
  if(!s||s.completed||!P||mode!=='playing')return false;
  /* janela de imunidade: enxame encostado não derrete o resolve
     (no PoE a perda é por golpe marcante, não por tick de contato) */
  if(time-(s.lastResolveHit||-99)<0.4)return false;
  const loss=resolveLossFor(dmg,P.maxhp,sanctumFxNow());
  if(loss<=0)return false;
  s.lastResolveHit=time;
  s.resolve-=loss;
  if(loss>=4||s.resolve<s.resolveMax*0.3)
    floater(P.x,P.y-52,'🏛 resolve -'+loss+' ('+Math.max(0,Math.ceil(s.resolve))
      +'/'+s.resolveMax+')',s.resolve<s.resolveMax*0.3?'#ff5a8a':'#e8c9d8');
  if(s.resolve>0)return false;
  const lost=pendingSummary(s.pending),aureu=s.aureu;
  const ch=cur();
  if(ch){ch.sanctum=normalizeSanctumState(ch.sanctum);
    ch.sanctum.failed=(ch.sanctum.failed||0)+1;persist();}
  sanctumRun=null;
  toast('🏛 RESOLVE ZERADO — Lycia te expulsou do sanctum! Pendente perdido: '
    +lost+(aureu?' + '+aureu+' aureu':'')+'. Banca 75% pelo portal.');
  endRun(true,'portal');
  return true;}
function updateSanctumRun(dt){
  const s=sanctumRun;if(!s||!P)return;
  if(s.phase==='loot'){
    s.lootT-=dt;
    if(s.lootT<=0&&!s.choiceShown){s.choiceShown=true;
      modeChoice('sanctum','🏛 SANCTUM BANCADO 🏛',
        s.roomsCleared+' sala(s) limpas e a recompensa acumulada bancada. '
        +'O loot já caiu no inventário ao catar.');}
    return;}
  if(s.phase==='fountain'){
    s.fountainT-=dt;
    if(s.fountainT<=0)completeSanctumRoom();
    return;}
  if(s.phase!=='room')return;   // choice/boon/merchant: overlay manda
  const plan=s.plan,c=sanctumRoomCenter(plan.step);
  /* a sala é fechada (como no PoE): não sai do círculo até limpar */
  {const dx=P.x-c.x,dy=P.y-c.y,d=Math.hypot(dx,dy);
   if(d>450){P.x=c.x+dx/d*450;P.y=c.y+dy/d*450;}}
  /* guardião/Lycia atiram (telegraph + projéteis em leque) */
  const g=s.guardian;
  if(g&&!g.dead&&g.hp>0){
    s.shootT-=dt;
    const dp=Math.hypot(P.x-g.x,P.y-g.y);
    if(s.shootT<=0&&dp<720){s.shootT=g.sanctumBoss?2.3:2.8;g.atkAnim=0.4;
      const a=Math.atan2(P.y-g.y,P.x-g.x);
      if(g.sanctumBoss){
        floater(g.x,g.y-g.r-36,'👑 Lycia: Scourge!','#ff5a8a');
        for(let i=-2;i<=2;i++)enemyShoot(g,a+i*0.15,380,1.05);
        telegraph(P.x,P.y,120,0.85,g.dmg*1.1,'fire','#ff5a8a');}
      else{floater(g.x,g.y-g.r-32,'🛡 guardião atira!',plan.color);
        for(let i=-1;i<=1;i++)enemyShoot(g,a+i*0.16,380,1.0);}}}
  /* armadilhas da câmara do tesouro */
  if(plan.type==='treasure'){
    s.trapT-=dt;
    if(s.trapT<=0){s.trapT=3.4;
      telegraph(P.x,P.y,100,0.85,14+s.monsterLevel*0.5,'physical','#ffd94d');
      floater(P.x,P.y-58,'🪤 armadilha de Lycia!','#ffd94d');}}
  const guardianAlive=g&&!g.dead&&g.hp>0;
  if(plan.type!=='lycia'&&s.kills>=plan.quota&&!guardianAlive){
    completeSanctumRoom();return;}
  s.spawnT-=dt;
  if(s.spawnT<=0){s.spawnT=plan.type==='lycia'?6.0:2.7;
    const want=plan.type==='lycia'?3:3;
    const n=Math.min(want,plan.aliveCap-aliveFlag('sanctumMon'));
    if(n>0)spawnPackAt(c.x,c.y,n,'sanctumMon',
      {minD:380,maxD:540,color:plan.color,hpMul:plan.hpMul/(1+time/80), // sem escala de tempo da run longa
       dmgMul:plan.dmgMul,name:'Cultista do Sanctum'});}
}
function modeChoice(kind,title,sub){
  mode='modechoice';const xp=xpProgress(cur());
  cb.onEvent&&cb.onEvent({type:'modeComplete',kind,title,sub,
    runScore,runCharXP:Math.round(runCharXP),level:xp.level,pct:xp.pct});
}

/* 18A Necropolis: lanterna chama pack assombrado (alma muda o drop) */
function activateNecropolis(obj){
  let soul=obj.soul,converted=false;
  for(const ember of ALLFLAME_EMBERS){
    if(curCount(ember)>0){const s=soulByEmber(ember);
      if(s&&s.id!==soul.id){addCurrency(ember,-1);persist();
        soul=s;converted=true;}break;}}
  const plan=necropolisPlan(runSel);
  necropolis={x:obj.x,y:obj.y,soul,t:120,kills:0};
  const n=Math.min(plan.count,NECROPOLIS_ALIVE_CAP);
  for(let i=0;i<n;i++){
    const a=rnd(0,6.28),d=rnd(90,240);
    const e=spawnEnemy(i===0?'elite':(Math.random()<0.16?'tank':Math.random()<0.4?'fast':'chaser'),
      {x:obj.x+Math.cos(a)*d,y:obj.y+Math.sin(a)*d});
    e.haunted=true;e.soulId=soul.id;e.color=soul.color;
    e.hp=e.maxhp=Math.round(e.maxhp*soul.hpMul*(i===0?1.9:1.12));
    e.dmg*=soul.dmgMul;e.speed*=soul.speedMul;
    if(i===0)e.name=soul.icon+' Assombrado: '+soul.name;}
  burst(obj.x,obj.y,soul.color,54,320);shake=Math.max(shake,4);
  toast('🏮 A Lanterna de Arimor chamou um pack assombrado: '+soul.icon+' '
    +soul.name+' ('+soul.desc+')'
    +(converted?' — sua Allflame Ember converteu o pack pra essa alma!':'')
    +'. O elite assombrado larga Allflame Ember da alma.');
  sfx('impact-warcry');updateBuild();
}
function updateNecropolis(dt){
  const s=necropolis;if(!s)return;
  s.t-=dt;
  if(aliveFlag('haunted')===0){
    toast('🏮 Pack assombrado dissipado ('+s.kills+' almas libertadas).');
    necropolis=null;scheduleEvent('necropolis');updateBuild();return;}
  if(s.t<=0){toast('🏮 As almas se dispersaram na névoa da Necropolis.');
    necropolis=null;scheduleEvent('necropolis',60);updateBuild();}
}
/* 25B Bestiary: besta rara, enfraquecer -> rede do Einhar captura */
function spawnBestiary(pos){
  const beast=rollBeast();
  const e=spawnEnemy('elite',pos);
  e.hp=e.maxhp=Math.round(e.maxhp*4.2);e.dmg*=1.3;e.speed*=1.18;e.r+=9;
  e.bestiaryBeast=true;e.beast=beast;e.element=beast.element;
  e.elemShare=Math.max(e.elemShare||0.3,0.5);e.color=beast.color;
  e.name=beast.icon+' '+beast.name+' (rara)';
  bestiary={e,beast,t:110,captureT:0};
  spawnPackAt(pos.x,pos.y,4,'bestiaryPack',{minD:90,maxD:190,color:beast.color});
  burst(pos.x,pos.y,beast.color,50,320);shake=Math.max(shake,4);
  toast('🕸 Einhar: “Uma '+beast.name+' rara! ENFRAQUEÇA ela até '
    +Math.round(BESTIARY_CAPTURE_PCT*100)+'% da vida que eu jogo a rede — '
    +'capturada, a receita paga loot direto!”');
  sfx('boss');updateBuild();
}
function updateBestiary(dt){
  const s=bestiary;if(!s)return;
  s.t-=dt;
  if(s.e.dead&&!s.e.captured){bestiary=null;scheduleEvent('bestiary');updateBuild();return;}
  if(s.captureT>0){
    s.captureT-=dt;s.e.speed=0;
    if(s.captureT<=0){
      s.e.captured=true;s.e.dead=true;
      dropEventLoot(bestiaryReward(runSel),s.e.x,s.e.y);
      burst(s.e.x,s.e.y,s.beast.color,60,340);sfx('loot');
      toast('🕸 Einhar: “CAPTURADA! A '+s.beast.name+' vai pro Menagerie — '
        +'Bestiary Orb e a receita da captura caíram no chão!”');
      bestiary=null;scheduleEvent('bestiary');updateBuild();}
    return;}
  if(s.t<=0||!enemies.includes(s.e)){
    if(!s.e.dead){s.e.dead=true;burst(s.e.x,s.e.y,s.beast.color,38,250);
      toast('🕸 A besta rara fugiu pra mata — Einhar perdeu o rastro.');}
    bestiary=null;scheduleEvent('bestiary',60);updateBuild();}
}
/* 26A Mercenaries: recrutar encostando; luta a run toda (minion) + aura */
function recruitMercenary(obj){
  const def=obj.mercenary,st=mercenaryStats(runSel);
  const group={active:def.skill,meta:{req:20},level:12,quality:0,supports:[],
    supportQuality:0,element:{name:def.element,color:def.color},vfx:null,
    behavior:'minion',piece:'weapon',socketIndex:0};
  const mn={x:obj.x,y:obj.y,cd:0.2,group,color:def.color,
    kind:def.role==='ranged'?'sentinel':'guardian',icon:'🤝',
    hp:st.maxhp,maxhp:st.maxhp,r:st.r,speed:st.speed,dmgMul:st.dmgMul,
    life:0,lifeMax:0,flash:0,dead:false,seed:rnd(0,6.28),face:1,
    walkPhase:0,atkT:0,moving:0,supportFx:[],entityFx:[],
    mercenary:true,mercDef:def};
  minions.push(mn);
  mercenary={mn,def};
  P.mercDmgMul=def.aura.kind==='dmg'?1+def.aura.value/100:1;
  P.mercCrit=def.aura.kind==='crit'?def.aura.value:0;
  burst(obj.x,obj.y,def.color,50,320);shake=Math.max(shake,3.5);
  floater(obj.x,obj.y-76,'🤝 '+def.name+' recrutado!',def.color);
  toast('🤝 '+def.name+' ('+def.cls+' de '+def.skill+') entrou pra sua party '
    +'pelo resto da run — aura: '+def.auraDesc+'. Se ele cair, a aura cai junto.');
  sfx('levelup');updateBuild();
}
function updateMercenary(dt){
  if(!mercenary)return;
  const {mn,def}=mercenary;
  if(mn.dead||mn.hp<=0||!minions.includes(mn)){
    toast('🤝 '+def.name+' caiu em combate — a aura dele se foi. Outro mercenário pode aparecer depois.');
    mercenary=null;if(P){P.mercDmgMul=1;P.mercCrit=0;}
    scheduleEvent('mercenary',90);updateBuild();return;}
  if(def.aura.kind==='regen')
    P.hp=Math.min(P.maxhp,P.hp+P.maxhp*def.aura.value/100*dt);
}
/* 26B Affliction: wisps seguem você, kills rendem loot extra da cor */
function activateAffliction(obj){
  affliction={t:AFFLICTION_DURATION,kills:0,
    wisps:WISP_TYPES.map((w,i)=>({type:w,x:P.x+rnd(-60,60),y:P.y-40-i*22,seed:rnd(0,6.28)}))};
  burst(P.x,P.y,'#c9f2ff',52,320);
  toast('✨ Wisps da Wildwood grudaram em você por '+AFFLICTION_DURATION+'s '
    +'(🔵 primal=currency · 🟣 selvagem=item · 🟡 vivid=quality/carta) — '
    +'mate com eles por perto pra loot extra!');
  sfx('impact-portal');updateBuild();
}
function updateAffliction(dt){
  const s=affliction;if(!s)return;
  s.t-=dt;
  s.wisps.forEach((w,i)=>{
    const a=time*1.7+w.seed,tx=P.x+Math.cos(a)*62,ty=P.y-46+Math.sin(a*1.3)*20;
    w.x+=(tx-w.x)*Math.min(1,dt*4.5);w.y+=(ty-w.y)*Math.min(1,dt*4.5);});
  if(s.t<=0){toast('✨ Os wisps voltaram pra Wildwood ('+s.kills+' kills com eles).');
    affliction=null;scheduleEvent('affliction');updateBuild();}
}
/* 26B Kalandra: tile espelhado, matar dentro = loot dobrado */
function activateKalandra(obj){
  kalandra={x:obj.x,y:obj.y,elapsed:0,killsInside:0,spawnT:0.3};
  burst(obj.x,obj.y,'#a8e6ff',56,330);shake=Math.max(shake,4);
  lines.push({nova:true,x:obj.x,y:obj.y,r:14,maxR:KALANDRA_RADIUS,life:.5,color:'#a8e6ff'});
  toast('🪩 TILE ESPELHADO de Kalandra por '+KALANDRA_DURATION+'s — mate '
    +'DENTRO do tile: o loot do fim vem DOBRADO e cai um item espelhado.');
  sfx('impact-rift');updateBuild();
}
function updateKalandra(dt){
  const s=kalandra;if(!s)return;
  s.elapsed+=dt;s.spawnT-=dt;
  if(s.spawnT<=0&&s.elapsed<KALANDRA_DURATION-1){
    s.spawnT=2.4;
    const n=Math.min(5,KALANDRA_ALIVE_CAP-aliveFlag('kalandraMon'));
    if(n>0)spawnPackAt(s.x,s.y,n,'kalandraMon',
      {minD:KALANDRA_RADIUS*0.55,maxD:KALANDRA_RADIUS*0.92,color:'#a8e6ff',
       hpMul:1.18,name:'Reflexo de Kalandra'});}
  if(s.elapsed>=KALANDRA_DURATION){
    dropEventLoot(kalandraReward(s.killsInside),s.x,s.y);
    burst(s.x,s.y,'#a8e6ff',60,340);sfx('loot');
    toast('🪩 O tile espelhado se desfez — '+s.killsInside
      +' mortes dentro, loot DOBRADO e item espelhado no chão!');
    kalandra=null;scheduleEvent('kalandra');updateBuild();}
}
/* 26C Crucible / 26B Synthesis: guardião da forja/memória */
function activateGuardian(obj,kind){
  const isCru=kind==='crucible';
  const e=spawnEnemy('elite',{x:obj.x,y:obj.y});
  e.hp=e.maxhp=Math.round(e.maxhp*(isCru?3.4:3.1));e.dmg*=1.3;e.r+=8;
  e.element=isCru?'fire':'chaos';e.elemShare=Math.max(e.elemShare||0.3,0.55);
  e.color=isCru?'#ff7a2a':'#7fe0c8';
  e.name=isCru?'Guardião da Forja do Crucible':'Guardião Sintetizado';
  if(isCru){e.crucibleBoss=true;crucible={e,t:120,teleT:3};}
  else{e.synthesisBoss=true;synthesis={e,t:120,teleT:3};}
  spawnPackAt(obj.x,obj.y,4,isCru?'crucibleGuard':'synthesisGuard',
    {minD:80,maxD:170,element:e.element,color:e.color});
  burst(obj.x,obj.y,e.color,56,330);shake=Math.max(shake,4.5);
  toast(isCru
    ?'🔥 A forja do Crucible acordou o guardião! Mate ele: a arma rara que cai já vem com PASSIVA DE CRUCIBLE revelada.'
    :'🧩 O fragmento de memória sintetizou um guardião! Mate ele: o item que cai vem com IMPLÍCITO SINTETIZADO.');
  sfx('boss');updateBuild();
}
function updateGuardian(dt,state,kind){
  if(!state)return;
  state.t-=dt;
  const clear=()=>{if(kind==='crucible')crucible=null;else synthesis=null;
    scheduleEvent(kind,60);updateBuild();};
  if(state.e.dead){if(kind==='crucible')crucible=null;else synthesis=null;
    scheduleEvent(kind);updateBuild();return;}
  if(state.t<=0||!enemies.includes(state.e)){
    if(!state.e.dead){state.e.dead=true;burst(state.e.x,state.e.y,state.e.color,40,260);
      toast(kind==='crucible'?'🔥 A forja do Crucible esfriou sem revelar passiva.'
        :'🧩 A memória se dissolveu sem implícito sintetizado.');}
    clear();return;}
  state.teleT-=dt;
  const dp=Math.hypot(P.x-state.e.x,P.y-state.e.y);
  if(state.teleT<=0&&dp<760){state.teleT=3.8;
    telegraph(P.x,P.y,118,0.85,state.e.dmg*1.5,state.e.element,state.e.color);
    floater(state.e.x,state.e.y-state.e.r-36,
      kind==='crucible'?'🔥 a forja cospe fogo — SAIA!':'🧩 a memória racha — SAIA!',
      state.e.color);}
}

/* ---------- Onda 3: Blight 3A (defesa na run) + 3B (Mapa Blighted) ----------
   Bomba de Cassia no centro, veias de fungo com portais nas pontas,
   monstros em fila marchando pra bomba (ignoram o jogador, salvo quem
   bloqueia o caminho), pontos marcados ao longo das veias pra erguer/
   melhorar torres com o recurso colhido dos próprios monstros.
   Fases: build (construir, E começa) -> wave -> between -> ... -> vitória
   (óleos + baú da praga no chão) ou bomba destruída (sem baú).
   3B: mapa Blighted = 6 ondas, recompensa ×3, vitória banca 100% como
   chefe (com tempo pra catar o loot); bomba caída encerra bancando 75%. */
function blightSpots(plan,cx,cy){
  const spots=[];
  plan.veins.forEach((ang,vi)=>{
    const dx=Math.cos(ang),dy=Math.sin(ang),px=-dy,py=dx;
    [0.42,0.72].forEach((f,i)=>{
      const side=(vi+i)%2===0?1:-1;
      spots.push({x:cx+dx*BLIGHT_VEIN_LEN*f+px*78*side,
        y:cy+dy*BLIGHT_VEIN_LEN*f+py*78*side,vein:vi,tower:null});
    });
  });
  // dois pontos guardando a bomba
  spots.push({x:cx-118,y:cy+64,vein:-1,tower:null});
  spots.push({x:cx+118,y:cy+64,vein:-1,tower:null});
  return spots.slice(0,12);
}
function startBlight(pos,blightedMap){
  const plan=blightPlan(runSel,Math.random,!!blightedMap);
  const diff=runDiff();
  const pumpMax=Math.round(2850+diff*800); // bomba aguenta o aperto sem virar esponja
  blight={x:pos.x,y:pos.y,blighted:!!blightedMap,plan,
    pumpHp:pumpMax,pumpMax,resource:plan.startResource,
    spots:blightSpots(plan,pos.x,pos.y),minions:[],
    wave:0,phase:'build',t:blightedMap?20:14,spawnLeft:0,spawnT:0,spawnIdx:0,
    veinCursor:0,kills:0,alive:0,selSpot:0,cassiaT:0,warned50:false,warned25:false,
    scale:(1+(diff-1)*0.60)*(1+time/80), // dano de torre acompanha a vida dos monstros (apertado 23/12: torre não resolve sozinha)
    towerHp:Math.round(520+diff*130)};
  blight.selSpot=nearestBlightSpot();
  burst(pos.x,pos.y,'#9fe870',46,280);shake=Math.max(shake,4);
  lines.push({nova:true,x:pos.x,y:pos.y,r:14,maxR:BLIGHT_VEIN_LEN*0.6,life:.55,color:'#9fe870'});
  toast((blightedMap?'🍄 MAPA BLIGHTED — a run inteira é a defesa! ':'🍄 A PRAGA CHEGOU! ')
    +plan.veins.length+' veia(s), '+plan.waves.length+' ondas. '+CASSIA_LINES.start
    +' Recurso inicial: '+plan.startResource+' — painel embaixo (mouse) ou Tab + teclas 6–0/- pra construir, U melhora, E começa a onda.');
  sfx('impact-warcry');updateBuild();
}
function nearestBlightSpot(){
  if(!blight||!P)return 0;
  let best=0,bd=Infinity;
  blight.spots.forEach((s,i)=>{const d=dist2(s,P);if(d<bd){bd=d;best=i;}});
  return best;
}
export function blightCycleSpot(dir){
  if(!blight)return;
  blight.selSpot=(blight.selSpot+(dir||1)+blight.spots.length)%blight.spots.length;
  const s=blight.spots[blight.selSpot];
  floater(s.x,s.y-56,'🍄 ponto '+(blight.selSpot+1)+'/'+blight.spots.length
    +(s.tower?' · '+BLIGHT_TOWER_MAP[s.tower.id].icon+' nv.'+s.tower.level:' · vazio'),'#9fe870');
  updateBuild();
}
export function blightSelectSpot(i){
  if(!blight||i<0||i>=blight.spots.length)return;
  blight.selSpot=i;updateBuild();
}
/* Clique no canvas (mouse): seleciona o ponto marcado mais perto do clique. */
export function blightClick(sx,sy){
  if(!blight||!P||mode!=='playing')return false;
  const wx=P.x+(sx-W/2),wy=P.y+(sy-H/2);
  let best=-1,bd=110*110;
  blight.spots.forEach((s,i)=>{const d=(s.x-wx)*(s.x-wx)+(s.y-wy)*(s.y-wy);
    if(d<bd){bd=d;best=i;}});
  if(best<0)return false;
  blight.selSpot=best;updateBuild();return true;
}
function blightSpotInRange(s){return P&&dist2(s,P)<=BLIGHT_BUILD_RANGE*BLIGHT_BUILD_RANGE;}
export function blightBuild(towerId){
  if(!blight||mode!=='playing'||!P)return;
  const s=blight.spots[blight.selSpot];if(!s)return;
  const def=BLIGHT_TOWER_MAP[towerId];if(!def)return;
  if(s.tower){toast('🍄 Esse ponto já tem '+BLIGHT_TOWER_MAP[s.tower.id].name+' nv.'+s.tower.level+' — U melhora (ou Tab pra outro ponto).');return;}
  if(!blightSpotInRange(s)){toast('🍄 Longe demais do ponto marcado — chegue perto (siga o anel verde) pra construir.');return;}
  if(blight.resource<def.cost){toast('🍄 Recurso insuficiente: '+def.name+' custa '+def.cost+', você tem '+Math.floor(blight.resource)+'. Mate monstros da praga pra colher.');return;}
  blight.resource-=def.cost;
  s.tower={id:towerId,level:1,cd:0.3,hp:blight.towerHp,maxhp:blight.towerHp,flash:0,seed:rnd(0,6.28)};
  burst(s.x,s.y,def.color,30,220);
  lines.push({nova:true,x:s.x,y:s.y,r:10,maxR:90,life:.4,color:def.color});
  floater(s.x,s.y-74,def.icon+' '+def.name+' erguida!','#9fe870');
  sfx('loot');updateBuild();
}
export function blightUpgrade(){
  if(!blight||mode!=='playing'||!P)return;
  const s=blight.spots[blight.selSpot];if(!s||!s.tower){
    toast('🍄 Ponto vazio — construa uma torre primeiro (painel ou teclas 6–0/-).');return;}
  const def=BLIGHT_TOWER_MAP[s.tower.id];
  if(s.tower.level>=BLIGHT_TOWER_MAX_LEVEL){toast('🍄 '+def.name+' já está no nível máximo ('+BLIGHT_TOWER_MAX_LEVEL+').');return;}
  if(!blightSpotInRange(s)){toast('🍄 Longe demais da torre — chegue perto pra melhorar.');return;}
  const cost=blightUpgradeCost(s.tower.id,s.tower.level);
  if(blight.resource<cost){toast('🍄 Recurso insuficiente pra melhorar: custa '+cost+', você tem '+Math.floor(blight.resource)+'.');return;}
  blight.resource-=cost;s.tower.level++;
  s.tower.maxhp=Math.round(blight.towerHp*(1+0.45*(s.tower.level-1)));
  s.tower.hp=s.tower.maxhp; // melhorar também repara, como reconstruir
  burst(s.x,s.y,def.color,36,240);
  floater(s.x,s.y-80,def.icon+' '+def.name+' nv.'+s.tower.level+'!','#ffd94d');
  sfx('levelup');updateBuild();
}
export function blightStartWave(){
  if(!blight||mode!=='playing')return false;
  if(blight.phase==='loot'){finishBlightedWin();return true;}
  if(blight.phase!=='build'&&blight.phase!=='between')return false;
  beginBlightWave();return true;
}
function beginBlightWave(){
  const b=blight;b.wave++;
  const wp=b.plan.waves[b.wave-1];
  b.phase='wave';b.spawnLeft=wp.count;b.spawnIdx=0;b.spawnT=0.4;b.veinCursor=0;
  toast('🍄 Onda '+b.wave+'/'+b.plan.waves.length+' — '+wp.count+' monstros pelas veias! '+CASSIA_LINES.wave);
  floater(b.x,b.y-150,'🍄 ONDA '+b.wave+'/'+b.plan.waves.length,'#9fe870');
  sfx('impact-warcry');updateBuild();
}
function spawnBlightMonster(){
  const b=blight,wp=b.plan.waves[b.wave-1];
  const kind=blightMonsterKind(wp,b.spawnIdx);
  const vi=b.veinCursor%b.plan.veins.length;b.veinCursor++;
  const ang=b.plan.veins[vi];
  const px=b.x+Math.cos(ang)*BLIGHT_VEIN_LEN,py=b.y+Math.sin(ang)*BLIGHT_VEIN_LEN;
  const e=spawnEnemy(kind,{x:px+rnd(-16,16),y:py+rnd(-16,16)});
  e.blightMon=true;e.vein=vi;e.atkCd=rnd(0.2,0.6);
  e.hp=e.maxhp=Math.round(e.maxhp*1.12); // fila da praga é cascuda (apertado 23/12: era 1.05, fácil demais)
  e.speed*=0.82; // marcha em fila, não corre — mas chega antes (era 0.78)
  e.color=kind==='elite'?'#c9f27a':'#7ac74f';
  e.name=kind==='elite'?'Devorador da Praga':'Praga: '+(e.spec?e.spec.name:'monstro');
  if(kind==='elite'){e.hp=e.maxhp=Math.round(e.maxhp*1.85);e.dmg*=1.42;e.r+=8;} // devorador fecha a defesa de verdade
  burst(px,py,'#9fe870',14,170);
  b.spawnIdx++;b.spawnLeft--;
}
function blightAliveCount(){
  let n=0;for(const e of enemies)if(e.blightMon&&!e.dead&&e.hp>0)n++;
  return n;
}
function damagePump(amount,from){
  const b=blight;if(!b||b.phase==='loot')return;
  b.pumpHp-=amount;b.pumpFlash=0.15;
  if(from&&Math.random()<0.3)floater(b.x+rnd(-30,30),b.y-96,'🍄 -'+Math.round(amount),'#ff9a7a');
  const pct=b.pumpHp/b.pumpMax;
  if(pct<0.5&&!b.warned50){b.warned50=true;toast(CASSIA_LINES.pumpHurt);sfx('impact-warcry');}
  if(pct<0.25&&!b.warned25){b.warned25=true;toast(CASSIA_LINES.pumpLow);shake=Math.max(shake,5);}
  if(b.pumpHp<=0){b.pumpHp=0;failBlight();}
}
function clearBlightMonsters(){
  for(const e of enemies)if(e.blightMon&&!e.dead){
    e.dead=true;burst(e.x,e.y,'#7ac74f',16,190);}
  if(blight)blight.minions=[];
}
function failBlight(){
  const b=blight;if(!b)return;
  burst(b.x,b.y,'#ff7a2a',70,340);burst(b.x,b.y,'#9fe870',50,260);
  lines.push({nova:true,x:b.x,y:b.y,r:16,maxR:280,life:.6,color:'#ff7a2a'});
  shake=Math.max(shake,8);sfx('impact-warcry');
  clearBlightMonsters();
  const wasBlighted=b.blighted;blight=null;
  toast('🍄 A BOMBA DE CASSIA CAIU na onda '+b.wave+'/'+b.plan.waves.length+'. '+CASSIA_LINES.fail
    +(wasBlighted?' O mapa Blighted se perdeu — bancando 75% do XP, loot já pego fica com você.':' A run continua, sem baú da praga.'));
  if(wasBlighted){endRun(true,'portal');return;}
  scheduleEvent('blight');updateBuild();
}
function winBlight(){
  const b=blight;if(!b)return;
  const pumpPct=b.pumpHp/b.pumpMax;
  const plan=blightReward(runSel,Math.random,{blighted:b.blighted,pumpPct});
  dropEventLoot(plan,b.x,b.y+30);
  const oils=plan.filter(l=>l.kind==='currency'&&/Oil$/.test(l.name)).length;
  const hasBlightedMap=plan.some(l=>l.kind==='blightedmap');
  burst(b.x,b.y,'#ffd94d',60,300);sfx('levelup');
  addScore(b.blighted?900:320);
  runCharXP+=Math.round((b.blighted?260:90)*scoreMul());
  toast('🍄 DEFESA VENCIDA! Bomba com '+Math.round(pumpPct*100)+'% de vida. '
    +CASSIA_LINES.victory+' Caíram '+oils+' óleo(s) + baú(s) da praga no chão — encoste pra pegar (vai pro inventário).'
    +(hasBlightedMap?' E um 🍄 Mapa Blighted'+(b.blighted?' novo':'')+'!':''));
  if(b.blighted){
    b.phase='loot';b.t=25;b.minions=[];
    toast('🍄 Cate o loot! E (ou o botão) encerra bancando 100% como chefe — ou espere o tempo acabar.');
  }else{
    blight=null;scheduleEvent('blight');
  }
  updateBuild();
}
function finishBlightedWin(){
  if(!blight||!blight.blighted)return;
  blight=null;
  bossesKilled=Math.max(1,bossesKilled); // defesa vencida = chefe do mapa vencido (atlas/tier)
  endRun(true,'boss');
}
function updateBlight(dt){
  const b=blight;if(!b)return;
  if(b.pumpFlash>0)b.pumpFlash-=dt;
  // fases de construção / loot: relógio corre, E antecipa
  if(b.phase==='build'||b.phase==='between'){
    b.t-=dt;
    if(b.t<=0)beginBlightWave();
  }else if(b.phase==='loot'){
    b.t-=dt;
    if(b.t<=0)finishBlightedWin();
    return;
  }else if(b.phase==='wave'){
    const wp=b.plan.waves[b.wave-1];
    b.spawnT-=dt;
    if(b.spawnLeft>0&&b.spawnT<=0){
      if(blightAliveCount()<BLIGHT_ALIVE_CAP&&enemies.length<ENEMY_CAP){
        spawnBlightMonster();b.spawnT=wp.interval;
      }else b.spawnT=0.25; // teto de entidades: fila espera no portal
    }
    if(b.spawnLeft<=0&&blightAliveCount()===0){
      if(b.wave>=b.plan.waves.length){winBlight();return;}
      b.resource+=wp.bonus;b.phase='between';b.t=11;
      b.selSpot=nearestBlightSpot();
      toast('🍄 Onda '+b.wave+' limpa! +'+wp.bonus+' de recurso (total '+Math.floor(b.resource)+'). '
        +CASSIA_LINES.between);
      sfx('loot');updateBuild();
    }
  }
  // auras primeiro: empoderamento/enfraquecimento valem neste frame
  let empower=false;
  for(const s of b.spots){
    if(!s.tower)continue;
    const st=blightTowerStats(s.tower.id,s.tower.level);
    s.tower.empowered=false;
    if(s.tower.id==='buff'){
      if(dist2(s,P)<=st.range*st.range)empower=true;
      for(const o of b.spots)if(o.tower&&o!==s&&dist2(s,o)<=st.range*st.range)
        o.tower.empowered=true;
    }else if(s.tower.id==='debuff'){
      grid.query(s.x,s.y,st.range,e=>{
        if(e.hp>0&&!e.dead&&dist2(s,e)<=st.range*st.range)e.blightWeakenT=0.35;});
    }
  }
  if(empower)P.blightEmpowerT=0.35;
  else if(P.blightEmpowerT>0)P.blightEmpowerT-=dt;
  // torres que atiram / invocam
  for(const s of b.spots){
    if(!s.tower)continue;
    const tw=s.tower,st=blightTowerStats(tw.id,tw.level);
    if(tw.flash>0)tw.flash-=dt;
    tw.cd-=dt*(tw.empowered?1.2:1);
    if(tw.cd>0)continue;
    const dmgMul=b.scale*(tw.empowered?1.35:1);
    if(tw.id==='minion'){
      const mine=b.minions.filter(m=>m.spot===s&&!m.dead);
      if(mine.length<st.minions){
        tw.cd=st.cd;
        const hp=Math.round((240+b.scale*60)*(1+0.4*(tw.level-1)));
        b.minions.push({x:s.x+rnd(-26,26),y:s.y+rnd(-10,26),spot:s,r:15,
          hp,maxhp:hp,dmg:st.dmg*dmgMul,speed:128,cd:0,flash:0,dead:false,
          seed:rnd(0,6.28),face:1,walkPhase:rnd(0,6.28),atkT:0,level:tw.level});
        burst(s.x,s.y-30,'#9fe870',16,170);
      }else tw.cd=0.8;
      continue;
    }
    if(!st.dmg)continue; // buff/debuff não atiram
    // alvo: monstro da praga mais perto da bomba dentro do alcance
    let target=null,bd=Infinity;
    grid.query(s.x,s.y,st.range,e=>{
      if(e.hp<=0||e.dead||e.converted>0)return;
      if(dist2(s,e)>st.range*st.range)return;
      const d=dist2(e,b);if(d<bd){bd=d;target=e;}});
    if(!target){tw.cd=0.12;continue;}
    tw.cd=st.cd;tw.atkT=0.25;
    const dmg=st.dmg*dmgMul;
    if(tw.id==='flame'){
      lines.push({x1:s.x,y1:s.y-64,x2:target.x,y2:target.y-10,life:.22,color:'#ff7a2a',width:6});
      lines.push({nova:true,x:target.x,y:target.y,r:8,maxR:st.splash,life:.32,color:'#ff7a2a'});
      burst(target.x,target.y,'#ff9a3c',16,210);
      grid.query(target.x,target.y,st.splash+44,e=>{
        if(e.hp>0&&dist2(target,e)<=(st.splash+e.r)*(st.splash+e.r))
          hurtEnemy(e,dmg,false,{element:'fire',ailment:55});});
    }else if(tw.id==='ice'){
      lines.push({x1:s.x,y1:s.y-64,x2:target.x,y2:target.y-10,life:.2,color:'#7fd8ff',width:5});
      burst(target.x,target.y,'#a8e6ff',12,180);
      grid.query(target.x,target.y,st.splash+44,e=>{
        if(e.hp>0&&dist2(target,e)<=(st.splash+e.r)*(st.splash+e.r)){
          e.ail=e.ail||{};e.ail.chill=Math.max(e.ail.chill||0,2.2);
          e.slow=Math.max(e.slow,1.1);
          if(Math.random()<0.16+0.07*tw.level)e.ail.freeze=Math.max(e.ail.freeze||0,e.elite?0.35:0.8);
          hurtEnemy(e,dmg,false,{element:'cold',ailment:60});}});
    }else if(tw.id==='lightning'){
      let cur=target;const hit=new Set();let fx=s.x,fy=s.y-64,left=st.chain,curDmg=dmg;
      while(cur&&left-->0){
        lines.push({seed:rnd(0,9),x1:fx,y1:fy,x2:cur.x,y2:cur.y-12,life:.18,color:'#a8d8ff',width:4});
        burst(cur.x,cur.y-12,'#c9e8ff',8,160);
        hit.add(cur);fx=cur.x;fy=cur.y-12;
        hurtEnemy(cur,curDmg,false,{element:'lightning',ailment:50});
        curDmg*=0.78;
        let nx=null,nd=230*230;
        grid.query(fx,fy,230,e=>{
          if(e.hp<=0||e.dead||hit.has(e))return;
          const d=dist2({x:fx,y:fy},e);if(d<nd){nd=d;nx=e;}});
        cur=nx;
      }
    }
  }
  // minions fúngicos: seguram a veia perto da torre que os invocou
  for(const m of b.minions){
    if(m.dead)continue;
    if(m.flash>0)m.flash-=dt;if(m.atkT>0)m.atkT-=dt;
    m.walkPhase+=dt*9;m.cd-=dt;
    let t=null,bd=420*420;
    grid.query(m.x,m.y,420,e=>{
      if(e.hp<=0||e.dead||!e.blightMon)return;
      const d=dist2(m,e);if(d<bd){bd=d;t=e;}});
    const anchor=m.spot;
    const tx=t?t.x:anchor.x+Math.cos(time*1.3+m.seed)*54;
    const ty=t?t.y:anchor.y+34+Math.sin(time*1.7+m.seed)*20;
    const dx=tx-m.x,dy=ty-m.y,d=Math.hypot(dx,dy)||1;
    m.face=dx<0?-1:1;
    if(d>(t?m.r+t.r-2:8)){m.x+=dx/d*m.speed*dt;m.y+=dy/d*m.speed*dt;}
    else if(t&&m.cd<=0){m.cd=0.7;m.atkT=0.22;
      hurtEnemy(t,m.dmg,false,{element:'physical'});
      burst(t.x,t.y-8,'#9fe870',6,140);}
    if(m.hp<=0&&!m.dead){m.dead=true;burst(m.x,m.y,'#7ac74f',18,180);
      floater(m.x,m.y-36,'🧟 minion caiu','#9fe870');}
  }
  b.minions=b.minions.filter(m=>!m.dead);
}
function blightSnapshot(){
  const b=blight;if(!b)return null;
  const s=b.spots[b.selSpot];
  const sel=s?{index:b.selSpot,total:b.spots.length,
    dist:Math.round(Math.hypot(s.x-P.x,s.y-P.y)),
    inRange:blightSpotInRange(s),
    tower:s.tower?{id:s.tower.id,level:s.tower.level,
      name:BLIGHT_TOWER_MAP[s.tower.id].name,icon:BLIGHT_TOWER_MAP[s.tower.id].icon,
      hpPct:Math.max(0,Math.round(s.tower.hp/s.tower.maxhp*100)),
      upgradeCost:s.tower.level>=BLIGHT_TOWER_MAX_LEVEL?null
        :blightUpgradeCost(s.tower.id,s.tower.level)}:null}:null;
  return{blighted:b.blighted,phase:b.phase,t:Math.ceil(Math.max(0,b.t)),
    wave:b.wave,waves:b.plan.waves.length,veins:b.plan.veins.length,
    resource:Math.floor(b.resource),pumpPct:Math.max(0,Math.round(b.pumpHp/b.pumpMax*100)),
    pumpHp:Math.ceil(b.pumpHp),pumpMax:b.pumpMax,
    alive:blightAliveCount(),spawnLeft:b.spawnLeft,kills:b.kills,
    dist:Math.round(Math.hypot(b.x-P.x,b.y-P.y)),
    towers:b.spots.filter(x=>x.tower).length,spots:b.spots.length,
    sel,options:BLIGHT_TOWERS.map(t=>({id:t.id,name:t.name,icon:t.icon,
      color:t.color,cost:t.cost,desc:t.desc,afford:b.resource>=t.cost}))};
}

/* ---------- S24: alternar filtro de loot na run (tecla Z) ---------- */
export function cycleLootFilter(){
  lootFilterPreset=nextLootFilter(lootFilterPreset);
  const ch=cur();if(ch){ch.lootFilter=lootFilterPreset;persist();}
  const f=LOOT_FILTERS.find(x=>x.id===lootFilterPreset);
  toast('🔍 Filtro de loot: '+f.label+' — '+f.desc);
  updateBuild();
  return lootFilterPreset;
}
export function getLootFilter(){return lootFilterPreset;}

function eventOnKill(e){
  // Onda 6: contadores/recompensas dos eventos novos
  if(delve&&e.delveMon)delve.kills++;
  if(mine&&e.mineMon)mine.kills++; // 2A quota do nó
  if(templeRun&&e.templeMon)templeRun.kills++; // 6A quota da sala
  if(sanctumRun&&e.sanctumMon)sanctumRun.kills++; // 17A quota da sala
  if(heistRun&&e.heistRunMon){heistRun.kills++; // 9A kill sobe o alarme
    if(heistRun.phase==='infiltrate'||heistRun.phase==='grab')
      heistAddAlert(heistRun.plan.alertPerKill);}
  if(heist&&e.heistMon)heist.kills++;
  if(necropolis&&e.haunted){necropolis.kills++;
    const soul=NECROPOLIS_SOUL_MAP[e.soulId];
    const drop=hauntedDrop(soul,e);
    if(drop.length){dropEventLoot(drop,e.x,e.y);
      if(e.elite)floater(e.x,e.y-e.r-40,'🏮 Allflame Ember!',soul.color);}}
  if(kalandra&&e.kalandraMon&&dist2(e,kalandra)<=KALANDRA_RADIUS*KALANDRA_RADIUS)
    kalandra.killsInside++;
  if(e.incursionBoss){
    dropEventLoot(incursionReward(runSel),e.x,e.y);
    burst(e.x,e.y,e.color,60,340);sfx('loot');
    const chT=cur();let chargeMsg='';
    if(chT){chT.temple=normalizeTempleState(chT.temple);
      const g=gainIncursionCharge(chT.temple,monsterLevelFor(runSel));persist();
      chargeMsg=' +1 carga de incursão ('+g.charges+' bancada(s)) — mude uma sala do templo na tela de fases'
        +(g.full?' (banco cheio!)':'')+'.';}
    toast('🌀 '+e.architect.name+' caiu no passado! Item corrompido e vial do templo no chão — Alva agradece.'+chargeMsg);
    incursion=null;scheduleEvent('incursion');}
  if(e.crucibleBoss){
    dropEventLoot(crucibleReward(),e.x,e.y);
    burst(e.x,e.y,'#ff7a2a',60,340);sfx('loot');
    toast('🔥 Guardião da forja destruído — arma rara com PASSIVA DE CRUCIBLE no chão!');
    crucible=null;scheduleEvent('crucible');}
  if(e.synthesisBoss){
    dropEventLoot(synthesisReward(),e.x,e.y);
    burst(e.x,e.y,'#7fe0c8',60,340);sfx('loot');
    toast('🧩 Guardião sintetizado destruído — item com IMPLÍCITO SINTETIZADO no chão!');
    synthesis=null;scheduleEvent('synthesis');}
  if(affliction&&Math.random()<wispDropChance(e)){
    affliction.kills++;
    const w=affliction.wisps[Math.floor(Math.random()*affliction.wisps.length)];
    dropEventLoot([wispLootFor(w.type.id)],e.x,e.y);
    floater(e.x,e.y-e.r-38,w.type.icon+' wisp: loot extra',w.type.color);}
  // 28A Silver Coin (Navali) + 27B boss de mapa nomeado + Divine Vessel
  if(e.boss||(e.elite&&Math.random()<0.16))
    loots.push({x:e.x+rnd(-30,30),y:e.y-24,kind:'currency',name:'Silver Coin',bob:rnd(0,6)});
  /* 9A: contrato de Heist dropa de elite/chefe (atos 4+/mapas) */
  /* hash determinístico (não consome o RNG do gameplay/sims seedadas) */
  const contractRoll=((kills*2654435761+Math.floor(time)*97)>>>0)%1000/1000;
  if(!(mapItem&&mapItem.blighted)
     &&(runSel.kind==='map'||(runSel.kind==='act'&&runSel.act>=4))
     &&(e.boss?contractRoll<0.35:e.elite&&contractRoll<0.06)){
    const chH=cur();
    if(chH){chH.heist=normalizeHeistState(chH.heist);
      let cSeed=(kills*1103515245+Math.floor(time)*12345+67890)%2147483648;
      const contract=rollContract(
        ()=>{cSeed=(cSeed*1103515245+12345)%2147483648;return cSeed/2147483648;},
        {monsterLevel:contractMonsterLevelFor(chH)});
      if(gainContract(chH.heist,contract)){persist();
        floater(e.x,e.y-e.r-48,'🔓 CONTRATO DE HEIST!','#c9a0ff');
        toast('🔓 Contrato de Heist caiu: '+contract.name+' — alvo '
          +HEIST_TARGET_MAP[contract.target].name+', pede '
          +SPECIALTIES[contract.specialty].label+' nível '+contract.reqLevel
          +'. Rode no Rogue Harbour (tela de fases).');}}}
  /* 17A: Forbidden Tome dropa de elite/chefe (atos 8+/mapas) */
  const tomeRoll=((kills*2246822519+Math.floor(time)*131+777)>>>0)%1000/1000;
  if((runSel.kind==='map'||(runSel.kind==='act'&&runSel.act>=8))
     &&(e.boss?tomeRoll<0.4:e.elite&&tomeRoll<0.07)){
    loots.push({x:e.x+rnd(-26,26),y:e.y-30,kind:'currency',
      name:'Forbidden Tome',bob:rnd(0,6)});
    floater(e.x,e.y-e.r-52,'📕 FORBIDDEN TOME!','#ff8aa0');
    toast('📕 Forbidden Tome caiu — é a entrada do Forbidden Sanctum (seção na tela de fases, Ato 8+).');}
  if(e.elite&&runSel.kind==='map')sulphiteGain(6);
  if(e.boss&&runSel.kind==='act')sulphiteGain(30);
  if(e.invitationBoss&&invitationRun){
    invitationRun.killed++;
    const remaining=enemies.filter(x=>x.invitationBoss&&x!==e&&!x.dead&&x.hp>0).length;
    if(remaining===0){
      dropEventLoot(invitationReward(Math.random,{splinter:atlasFx.splinter}),e.x,e.y);
      burst(e.x,e.y,'#c9a0ff',80,380);sfx('loot');
      toast('☾ CONVITE DA MAVEN COMPLETO! Crescent Splinters e prêmio no chão — banque pra conquistar a Ceremonial Voidstone.');}}
  if(e.pinnacleBoss&&pinnacleRun){
    pinnacleRun.killed=true;
    const chP=cur();
    const firstKill=chP?!(normalizePinnacleState(chP.pinnacles,chP.atlas)
      .kills[pinnacleRun.id]>0):false;
    dropEventLoot(pinnacleReward(pinnacleRun.id,Math.random,{firstKill}),e.x,e.y);
    burst(e.x,e.y,pinnacleRun.def.color,90,420);sfx('loot');
    toast(pinnacleRun.def.icon+' '+pinnacleRun.def.name.toUpperCase()
      +' DERROTADO! Unique '+pinnacleRun.def.unique.name
      +' e currency no chão — cate e BANQUE'
      +(firstKill&&pinnacleRun.def.voidstone
        ?' pra conquistar a voidstone do degrau.':'.'));}
  /* 27A: fragmento do próximo degrau cai do chefe de mapa (garantido
     no tier do degrau, tipo que falta) e raro de elite. Hash
     determinístico, sem consumir o RNG do gameplay. */
  if(runSel.kind==='map'&&(e.boss||e.elite)){
    const chF=cur();
    if(chF){chF.pinnacles=normalizePinnacleState(chF.pinnacles,chF.atlas);
      const fragRoll=((kills*1597334677+Math.floor(time)*389+31)>>>0)%1000/1000;
      const plan=fragmentDropPlan({tier:runSel.tier,boss:e.boss,elite:e.elite,
        state:chF.pinnacles,counts:pinnacleCounts(save.shared,chF),roll:fragRoll});
      if(plan){loots.push({x:e.x+rnd(-30,30),y:e.y-52,kind:'currency',
          name:plan.name,count:plan.count||1,bob:0});
        const def=PINNACLE_MAP[plan.pinnacleId];
        floater(e.x,e.y-e.r-58,def.icon+' '+plan.name+(plan.count>1?' ×'+plan.count:''),def.color);
        if(e.boss)toast(def.icon+' Fragmento do convite: '+plan.name
          +' ('+plan.guardian+') — junte os fragmentos de '+def.name
          +' e abra o convite na seção Pinnacles da tela de fases.');}}}
  if(e.boss&&runSel.kind==='map'){
    dropEventLoot(mapBossReward(runSel.tier),e.x,e.y);
    sulphiteGain(40+runSel.tier*8); // 2A tanque do Niko
    {const ch=cur(); /* S11 Maven testemunha o chefe (nome único) */
     if(ch&&ch.atlas){const w=recordWitness(ch.atlas,e.name,runSel.tier);
       if(w.added){persist();
         toast('☾ A Maven testemunhou '+e.name+' ('+w.count+'/3)'
           +(w.ready?' — CONVITE PRONTO na seção Atlas da tela de fases!':'.'));}}}
    if(Math.random()<(atlasFx.splinter||0)/100){
      loots.push({x:e.x-40,y:e.y-44,kind:'currency',name:'Crescent Splinter',bob:0});
      floater(e.x,e.y-e.r-52,'☾ Crescent Splinter extra (Atlas)','#c9a0ff');}
    if(Math.random()<vesselDropChance(runSel)){
      loots.push({x:e.x,y:e.y-44,kind:'currency',name:'Divine Vessel',bob:0});
      floater(e.x,e.y-e.r-52,'🏺 DIVINE VESSEL — alma do panteão!','#f3d27a');
      toast('🏺 Divine Vessel caiu do boss do mapa — capture a alma do deus escolhido na seção Panteão da escolha de fase.');}}
  // Onda 5: Harvest lifeforce · Delirium contador · Metamorph/Betrayal
  if(harvest&&e.harvestMon&&harvest.activePlot&&e.harvestPlotId===harvest.activePlot.id){
    const gain=harvestLifeforceFor(e);
    harvest.activePlot.lifeforce+=gain;
    if(e.elite)floater(e.x,e.y-e.r-36,'🌱 +'+gain+' lifeforce','#ffd94d');}
  if(delirium&&dist2(e,delirium)<=deliriumRadius(delirium.elapsed)**2){
    const before=deliriumTier(delirium.killsInside);
    delirium.killsInside++;
    const after=deliriumTier(delirium.killsInside);
    if(after>before){floater(P.x,P.y-72,'🪞 DELIRIUM nível '+after+'/5!','#d8dee8');
      sfx('loot');updateBuild();}}
  if(e.metamorphBoss){
    dropEventLoot(metamorphReward(e.metamorphParts||[],runSel),e.x,e.y);
    burst(e.x,e.y,'#7fe08a',64,360);sfx('loot');
    toast('🧪 Metamorph destruído — recompensa das '+(e.metamorphParts||[]).length
      +' partes no chão, encoste pra pegar.');
    metamorph=null;scheduleEvent('metamorph');}
  if(e.betrayal){
    dropEventLoot(betrayalReward(e.betrayalMember),e.x,e.y);
    burst(e.x,e.y,e.color,56,320);sfx('loot');
    toast('🎭 '+e.betrayalMember.name+' caiu! Item com afixo VELADO no chão — '
      +'revele na bancada escolhendo 1 de 3.');
    betrayal=null;scheduleEvent('betrayal');}
  // 14A parte de elite + 8C artefato/moeda de comerciante (Ato 5+).
  // Mapa Blighted tem loot próprio (óleos): sem parte/artefato aqui.
  if(!(mapItem&&mapItem.blighted)){
    const partChance=metamorphPartChance(e,runSel);
    if(partChance>0&&Math.random()<partChance){
      const part=rollMetamorphPart();
      loots.push({x:e.x+rnd(-26,26),y:e.y-18,kind:'organ',partId:part.id,bob:0});
      floater(e.x,e.y-e.r-40,part.icon+' parte: '+part.name,part.color);}
    const expChance=(mapItem&&mapItem.logbook&&(e.elite||e.boss))?1
      :expeditionDropChance(e,runSel);
    if(expChance>0&&Math.random()<expChance)
      dropEventLoot(expeditionDrop(runSel),e.x,e.y);}
  // Onda 4: contadores/recompensas dos encontros novos
  if(breach&&e.breachMon&&dist2(e,breach)<=breachRadius(breach.elapsed)**2)
    breach.killsInside++;
  if(abyss&&e.abyssMon)abyss.kills++;
  if(e.harbingerBoss){
    dropEventLoot(harbingerReward(),e.x,e.y);
    burst(e.x,e.y,'#7fd8ff',60,340);sfx('loot');
    toast('🛸 Harbinger destruído — shards de currency no chão (20 shards juntam 1 orbe).');
    harbinger=null;scheduleEvent('harbinger');}
  if(e.rogue){
    dropEventLoot(rogueReward(),e.x,e.y);
    burst(e.x,e.y,e.color,56,320);sfx('loot');
    toast('🗡 '+e.rogueDef.name+' caiu! O exilado renegado dropou o gear dele — cate no chão.');
    rogue=null;scheduleEvent('rogue');}
  if(e.beyondMon&&(e.beyondBoss||Math.random()<0.14))
    dropEventLoot(beyondReward(!!e.beyondBoss),e.x,e.y);
  if(runSel.kind==='map'&&beyond.cooldown<=0){ // 24A: medidor Beyond
    const gain=beyondGain(e);
    if(gain>0){beyond.meter+=gain;beyond.lastKill=time;
      if(beyond.meter>=BEYOND_THRESHOLD)openBeyondPortal();}}
  // 28A: carta de Divinação temática (elemento do monstro)
  if(Math.random()<divinationDropChance(e)){
    const card=rollDivinationCard(runSel,e.element);
    if(card){loots.push({x:e.x+rnd(-20,20),y:e.y-16,kind:'card',name:card.name,bob:0});
      floater(e.x,e.y-e.r-40,'🃏 '+card.name,card.color);}}
  if(blight&&e.blightMon){ // 3A: recurso da mecânica sai do monstro da praga
    const gain=blightResourceFor(e);
    blight.resource+=gain;blight.kills++;
    if(e.elite||e.kind==='tank')floater(e.x,e.y-e.r-36,'🍄 +'+gain+' recurso','#9fe870');
  }
  if(e.legionReward){ // 5A: recompensa do ícone cai ao matar o acordado
    dropEventLoot(legionRewardDrop(e.legionReward,e.legionFaction,runSel),e.x,e.y);
    const rw=LEGION_REWARDS[e.legionReward];
    floater(e.x,e.y-e.r-36,rw.icon+' '+rw.label,rw.color);
    burst(e.x,e.y,rw.color,30,240);}
  if(ultimatum&&e.ultMarked){ // 16A: objetivo matar marcados
    ultimatum.kills++;
    floater(e.x,e.y-e.r-36,'🔺 marcado '+ultimatum.kills+'/'+ultimatum.objective.quota,'#ff8aa0');}
  if(ritual&&dist2(e,ritual)<=RITUAL_RADIUS*RITUAL_RADIUS){
    const gain=ritualTributeFor(e,true);
    ritual.tribute+=gain;ritual.kills++;
    if(e.elite||e.possessed)floater(e.x,e.y-e.r-36,'🕯 +'+gain+' tributo','#ff9a7a');
  }
  if(e.essenceDrop){
    loots.push({x:e.x,y:e.y,kind:'currency',name:e.essenceDrop,bob:0});
    burst(e.x,e.y,e.essenceColor||'#7fe0c8',40,280);
    toast('💎 '+e.essenceDrop+' caiu — encoste pra pegar (vai pro inventário; craft na bancada).');
    if(essenceFight===e){essenceFight=null;scheduleEvent('essence');}
  }
  if(e.possessed){
    loots.push({x:e.x+24,y:e.y,kind:'currency',name:weightedDrop(),bob:0});
    loots.push({x:e.x-24,y:e.y,kind:'currency',name:weightedDrop(),bob:0});
    if(Math.random()<0.4)loots.push({x:e.x,y:e.y-30,kind:'item',
      item:rollItem(ilvlNow(2),null,null),bob:0});
    burst(e.x,e.y,'#ffd94d',40,280);
    toast('👻 Possuído morto! O espírito se dissipou e deixou currency'+
      (Math.random()<0.5?'':'')+' no chão.');
  }
}
function updateEvents(dt){
  // agenda (não nasce evento novo em cima de chefe/essência/ritual, exceto
  // santuário/baú, que são ajuda/objeto parado)
  for(const kind of EVENT_KINDS){
    if(evTimers[kind]===Infinity)continue;
    evTimers[kind]-=dt;
    if(evTimers[kind]>0)continue;
    if(bossActive&&kind!=='shrine'&&kind!=='strongbox'){evTimers[kind]=6;continue;}
    if((essenceFight||ritual||legion||ultimatum||blight||breach||abyss||harbinger||harvest||metamorph||delirium||delve||incursion||heist||necropolis||kalandra||crucible||synthesis)&&kind!=='shrine'&&kind!=='mercenary'&&kind!=='affliction'){evTimers[kind]=6;continue;}
    if(kind==='rogue'&&rogue){evTimers[kind]=20;continue;}
    if(kind==='betrayal'&&betrayal){evTimers[kind]=20;continue;}
    if(kind==='bestiary'&&bestiary){evTimers[kind]=20;continue;}
    if(kind==='mercenary'&&mercenary){evTimers[kind]=60;continue;}
    if(kind==='affliction'&&affliction){evTimers[kind]=30;continue;}
    spawnEvent(kind);
  }
  // santuário ativo
  if(P.shrine&&P.shrine.t>0){
    P.shrine.t-=dt;
    const fx=shrineFx(P.shrine.id);
    if(fx.regenPct>0){P.hp=Math.min(P.maxhp,P.hp+P.maxhp*fx.regenPct/100*dt);
      P.mana=Math.min(P.maxmana*(1-P.reserve),P.mana+10*dt);
      const ch=cur();if(ch)gainFlaskCharges(ch,dt*0.9);}
    divineFloor();
    if(P.shrine.t<=0){floater(P.x,P.y-64,P.shrine.icon+' santuário acabou',P.shrine.color);P.shrine=null;}
  }
  // objetos parados: encostar ativa (baú não — espera E/currency)
  for(const obj of[...evObjects]){
    obj.age+=dt;
    if(obj.age>170){evObjects=evObjects.filter(o=>o!==obj);scheduleEvent(obj.kind,40);
      toast(EVENT_META[obj.kind].icon+' '+EVENT_META[obj.kind].label+' sumiu sem ser usado.');continue;}
    if(obj.kind==='harvest'){ // toque é no canteiro, não no centro do grove
      if(!bossActive&&!bigEventActive()&&!delirium){
        const plot=obj.plots.find(pl=>!pl.done&&dist2(pl,P)<=66*66);
        if(plot)activateHarvestPlot(obj,plot);}
      continue;}
    if(obj.kind==='metamorph'&&obj.cooldown>0)obj.cooldown-=dt;
    if(dist2(obj,P)>62*62)continue;
    if(obj.kind==='shrine'){evObjects=evObjects.filter(o=>o!==obj);activateShrine(obj);}
    else if(obj.kind==='essence'&&!bossActive&&!ritual&&!legion&&!ultimatum&&!blight){
      evObjects=evObjects.filter(o=>o!==obj);activateEssence(obj);}
    else if(obj.kind==='ritual'&&!bossActive&&!essenceFight&&!legion&&!ultimatum&&!blight){
      evObjects=evObjects.filter(o=>o!==obj);activateRitual(obj);}
    else if(obj.kind==='legion'&&!bossActive&&!essenceFight&&!ritual&&!ultimatum&&!legion&&!blight){
      evObjects=evObjects.filter(o=>o!==obj);activateLegion(obj);}
    else if(obj.kind==='ultimatum'&&!bossActive&&!essenceFight&&!ritual&&!legion&&!ultimatum&&!blight){
      evObjects=evObjects.filter(o=>o!==obj);activateUltimatum(obj);}
    else if(obj.kind==='blight'&&!bossActive&&!essenceFight&&!ritual&&!legion&&!ultimatum&&!blight&&!breach&&!abyss&&!harbinger){
      evObjects=evObjects.filter(o=>o!==obj);startBlight(obj,false);}
    else if(obj.kind==='breach'&&!bossActive&&!bigEventActive()){
      evObjects=evObjects.filter(o=>o!==obj);activateBreach(obj);}
    else if(obj.kind==='abyss'&&!bossActive&&!bigEventActive()){
      evObjects=evObjects.filter(o=>o!==obj);activateAbyss(obj);}
    else if(obj.kind==='delirium'&&!bossActive&&!bigEventActive()&&!delirium){
      evObjects=evObjects.filter(o=>o!==obj);activateDelirium(obj);}
    else if(obj.kind==='delve'&&!bossActive&&!bigEventActive()){
      evObjects=evObjects.filter(o=>o!==obj);activateDelve(obj);}
    else if(obj.kind==='incursion'&&!bossActive&&!bigEventActive()){
      evObjects=evObjects.filter(o=>o!==obj);activateIncursion(obj);}
    else if(obj.kind==='heist'&&!bossActive&&!bigEventActive()){
      evObjects=evObjects.filter(o=>o!==obj);activateHeist(obj);}
    else if(obj.kind==='necropolis'&&!bossActive&&!bigEventActive()){
      evObjects=evObjects.filter(o=>o!==obj);activateNecropolis(obj);}
    else if(obj.kind==='mercenary'&&!mercenary){
      evObjects=evObjects.filter(o=>o!==obj);recruitMercenary(obj);}
    else if(obj.kind==='affliction'&&!affliction){
      evObjects=evObjects.filter(o=>o!==obj);activateAffliction(obj);}
    else if(obj.kind==='kalandra'&&!bossActive&&!bigEventActive()){
      evObjects=evObjects.filter(o=>o!==obj);activateKalandra(obj);}
    else if(obj.kind==='crucible'&&!bossActive&&!bigEventActive()){
      evObjects=evObjects.filter(o=>o!==obj);activateGuardian(obj,'crucible');}
    else if(obj.kind==='synthesis'&&!bossActive&&!bigEventActive()){
      evObjects=evObjects.filter(o=>o!==obj);activateGuardian(obj,'synthesis');}
    else if(obj.kind==='metamorph'&&!bossActive&&!bigEventActive()){
      if(obj.cooldown>0)continue;
      const have=Object.values(organCounts(cur())).reduce((a,v)=>a+v,0);
      if(have<METAMORPH_MIN_PARTS){
        obj.cooldown=4;
        toast('🧪 Tanque de Tane: faltam partes — você tem '+have+'/'+METAMORPH_MIN_PARTS
          +' mínimas. Elites dropam partes (Ato 5+); volte com 3–5.');}
      else openMetamorphWindow(obj);}
  }
  // essência: se o monstro sumiu sem morrer (fugiu pra longe), libera o spawn
  if(essenceFight&&!essenceFight.dead&&!enemies.includes(essenceFight)){
    essenceFight=null;scheduleEvent('essence',45);
    toast('💎 O monstro da essência escapou pra longe.');}
  // espírito atormentado: foge do jogador, caça monstro pra possuir
  if(spirit){
    const sp=spirit;sp.life-=dt;sp.dashCd-=dt;
    if(sp.life<=0){burst(sp.x,sp.y,'#ffd94d',18,160);spirit=null;scheduleEvent('torment');
      toast('👻 O espírito se dissipou sem possuir ninguém.');}
    else{
      let target=null,bd=760*760;
      for(const e of enemies){if(e.dead||e.hp<=0||e.boss||e.essenceDrop||e.converted>0)continue;
        const d=dist2(sp,e);if(d<bd){bd=d;target=e;}}
      const dp=Math.hypot(sp.x-P.x,sp.y-P.y)||1;
      let mx=0,my=0;
      if(target){const d=Math.hypot(target.x-sp.x,target.y-sp.y)||1;
        mx=(target.x-sp.x)/d;my=(target.y-sp.y)/d;}
      if(dp<300){mx+=(sp.x-P.x)/dp*1.6;my+=(sp.y-P.y)/dp*1.6;} // foge de você
      const ml=Math.hypot(mx,my)||1,spd=target?252:215;
      sp.x+=mx/ml*spd*dt;sp.y+=my/ml*spd*dt;
      sp.trailT-=dt;
      if(sp.trailT<=0&&parts.length<PART_CAP){sp.trailT=0.07;
        parts.push({x:sp.x+rnd(-8,8),y:sp.y+rnd(-6,10),vx:rnd(-14,14),vy:rnd(-34,-12),
          life:rnd(.3,.6),color:'#ffd94d',r:rnd(1.6,3.2)});}
      if(dp<34&&sp.dashCd<=0){sp.dashCd=1.6; // encurralado: dispara pro lado
        const a=Math.atan2(sp.y-P.y,sp.x-P.x)+ (Math.random()<0.5?1.5:-1.5);
        sp.x+=Math.cos(a)*150;sp.y+=Math.sin(a)*150;
        floater(sp.x,sp.y-40,'👻 escapou!','#ffd94d');burst(sp.x,sp.y,'#ffd94d',14,180);}
      else if(target&&dist2(sp,target)<42*42){
        const st=possessedStats(target);
        Object.assign(target,st);target.possessed=true;target.color='#ffd94d';
        target.name='Possuído: '+(target.name||'monstro');
        burst(target.x,target.y,'#ffd94d',42,280);
        lines.push({nova:true,x:target.x,y:target.y,r:10,maxR:160,life:.4,color:'#ffd94d'});
        floater(target.x,target.y-target.r-40,'👻 POSSUÍDO!','#ffd94d');
        toast('👻 O espírito possuiu '+(target.spec?target.spec.name:'um monstro')+
          ' — maior, rápido e forte, mas dropa currency extra ao morrer.');
        sfx('impact-warcry');spirit=null;scheduleEvent('torment');
      }
    }
  }
  // ritual ativo: horda entra pelo círculo, tributo vem das mortes dentro
  if(ritual){
    ritual.t-=dt;ritual.packT-=dt;
    if(ritual.packT<=0){ritual.packT=2.4;
      const n=6+runDepth*2;
      for(let i=0;i<n&&enemies.length<ENEMY_CAP;i++){
        const a=rnd(0,6.28);
        const r=Math.random();
        spawnEnemy(r<0.14?'tank':r<0.4?'fast':'chaser',
          {x:ritual.x+Math.cos(a)*RITUAL_RADIUS*0.92,
           y:ritual.y+Math.sin(a)*RITUAL_RADIUS*0.92});}
    }
    if(!ritual.eliteDone&&ritual.t<RITUAL_DURATION-18){ritual.eliteDone=true;
      const a=rnd(0,6.28);
      spawnEnemy('elite',{x:ritual.x+Math.cos(a)*RITUAL_RADIUS*0.8,
        y:ritual.y+Math.sin(a)*RITUAL_RADIUS*0.8});
      toast('🕯 Um elite entrou no círculo do Ritual — vale muito tributo!');}
    if(ritual.t<=0)openRitualWindow();
  }
  updateUltimatum(dt); // 16A
  updateLegion(dt);    // 5A
  updateBlight(dt);    // 3A/3B
  updateBreach(dt);    // 4A
  updateAbyss(dt);     // 12A
  updateHarbinger(dt); // 13A
  updateRogue(dt);     // 22A
  updateBeyond(dt);    // 24A (mapas)
  updateHarvest(dt);   // 10A
  updateDelirium(dt);  // 15A
  updateMetamorph(dt); // 14A
  updateBetrayal(dt);  // 11B
  updateDelve(dt);     // 2B
  updateIncursion(dt); // 6B
  updateHeist(dt);     // 9B
  updateNecropolis(dt);// 18A
  updateBestiary(dt);  // 25B
  updateMercenary(dt); // 26A
  updateAffliction(dt);// 26B wisps
  updateKalandra(dt);  // 26B tile
  updateGuardian(dt,crucible,'crucible');   // 26C
  updateGuardian(dt,synthesis,'synthesis'); // 26B
}
function eventSnapshot(){
  if(!P)return null;
  const box=nearestStrongbox(150);
  let prompt=null;
  if(box){const info=strongboxInfo(box.box);
    prompt={name:info.type.name,icon:info.type.icon,color:info.type.color,
      rarity:info.rarityLabel,desc:info.type.desc,
      mods:info.mods.map(m=>({name:m.name,desc:m.desc})),
      actions:strongboxCurrencyActions(box.box).map(a=>({...a,owned:curCount(a.currency)}))};}
  const markers=[];
  for(const o of evObjects)markers.push({kind:o.kind,
    icon:o.kind==='shrine'?o.shrine.icon:EVENT_META[o.kind].icon,
    color:o.kind==='shrine'?o.shrine.color:o.kind==='essence'?o.essence.color:EVENT_META[o.kind].color,
    label:o.kind==='shrine'?o.shrine.name:o.kind==='strongbox'?strongboxInfo(o.box).type.name
      :o.kind==='essence'?o.essence.name:EVENT_META[o.kind].label,
    dx:Math.round(o.x-P.x),dy:Math.round(o.y-P.y),
    dist:Math.round(Math.hypot(o.x-P.x,o.y-P.y))});
  if(spirit)markers.push({kind:'torment',icon:'👻',color:'#ffd94d',label:spirit.name,
    dx:Math.round(spirit.x-P.x),dy:Math.round(spirit.y-P.y),
    dist:Math.round(Math.hypot(spirit.x-P.x,spirit.y-P.y))});
  if(ritual)markers.push({kind:'ritual',icon:'🕯',color:'#ff5a3c',label:'Ritual ativo',
    dx:Math.round(ritual.x-P.x),dy:Math.round(ritual.y-P.y),
    dist:Math.round(Math.hypot(ritual.x-P.x,ritual.y-P.y))});
  if(ultimatum)markers.push({kind:'ultimatum',icon:'🔺',color:'#ff3c5a',label:'Trial ativo',
    dx:Math.round(ultimatum.x-P.x),dy:Math.round(ultimatum.y-P.y),
    dist:Math.round(Math.hypot(ultimatum.x-P.x,ultimatum.y-P.y))});
  if(legion)markers.push({kind:'legion',icon:'🗿',color:'#d8b13c',label:'Legião congelada',
    dx:Math.round(legion.x-P.x),dy:Math.round(legion.y-P.y),
    dist:Math.round(Math.hypot(legion.x-P.x,legion.y-P.y))});
  if(blight)markers.push({kind:'blight',icon:'🍄',color:'#9fe870',
    label:'Bomba de Cassia ('+Math.max(0,Math.round(blight.pumpHp/blight.pumpMax*100))+'%)',
    dx:Math.round(blight.x-P.x),dy:Math.round(blight.y-P.y),
    dist:Math.round(Math.hypot(blight.x-P.x,blight.y-P.y))});
  const mk=(kind,icon,color,label,o)=>markers.push({kind,icon,color,label,
    dx:Math.round(o.x-P.x),dy:Math.round(o.y-P.y),
    dist:Math.round(Math.hypot(o.x-P.x,o.y-P.y))});
  if(breach)mk('breach','🖐',breach.type.color,'Fenda de '+breach.type.lord,breach);
  if(abyss)mk('abyss','🕳','#7fe08a',abyss.phase==='lich'?'Lich dos Depths':'Fenda do Abismo',abyss);
  if(harbinger)mk('harbinger','🛸','#7fd8ff','Harbinger',harbinger.e);
  if(harbinger&&!harbinger.vulnerable){ // seta pro pack: é ele que abre o Harbinger
    let bm=null,bd=Infinity;
    for(const e of enemies)if(e.harbingerMinion&&!e.dead&&e.hp>0){
      const d=dist2(e,P);if(d<bd){bd=d;bm=e;}}
    if(bm)mk('harbinger-minion','👾','#5aaae0','Pack do Harbinger',bm);}
  if(rogue)mk('rogue','🗡',rogue.e.color,rogue.e.name,rogue.e);
  if(beyond.portal)mk('beyond','👹','#ff5a3c','Portal Beyond',beyond.portal);
  if(harvest)mk('harvest','🌱','#ffd94d','Sacred Grove',harvest);
  if(delirium)mk('delirium','🪞','#d8dee8','Névoa de Delirium',delirium);
  if(metamorph)mk('metamorph','🧪','#7fe08a','Metamorph de Tane',metamorph.e);
  if(betrayal)mk('betrayal','🎭',betrayal.member.color,betrayal.e.name,betrayal.e);
  if(delve)mk('delve','⛏','#7fd8ff','Veia de Azurita ('+Math.max(0,Math.round(delve.veinHp/delve.veinMax*100))+'%)',delve);
  if(mine)mk('mine-cart','🛒','#7fd8ff','Carrinho da mina (prof. '+mine.depth+')',mine.cart);
  if(mine&&mine.phase!=='travel')mk('mine-node',mine.plan.node.icon,mine.plan.node.color,mine.plan.node.name,mine.chest);
  if(incursion)mk('incursion','🌀',incursion.arch.color,incursion.e.name,incursion.e);
  if(templeRun){const tr=templeRun,room=tr.plan.rooms[tr.roomIdx];
    if(tr.phase==='advance'){const nx=tr.plan.rooms[tr.roomIdx+1];
      mk('temple-next',nx.icon,nx.color,'Próxima sala: '+nx.name,templeRoomCenter(tr.roomIdx+1));}
    else if(tr.architect&&!tr.architect.dead)
      mk('temple-arch',room.icon,room.color,tr.architect.name,tr.architect);}
  if(heistRun){const hr=heistRun;
    if(hr.phase==='escape')mk('heist-portal','🌀','#7fe0c8','Portal de fuga',{x:0,y:0});
    else if(!hr.grabbed)mk('heist-target',HEIST_TARGET_MAP[hr.plan.contract.target].icon,
      '#ffd94d','Alvo: '+HEIST_TARGET_MAP[hr.plan.contract.target].name,{x:hr.plan.targetX,y:0});
    const dx=hr.plan.doors[hr.doorIdx];
    if(dx!=null&&!hr.doorsOpen[hr.doorIdx])
      mk('heist-door','🚪','#c9a0ff','Porta '+(hr.doorIdx+1)+' (fique perto)',{x:dx,y:0});}
  if(heist)mk('heist','🔓','#c9a0ff','Baú de Heist (alarme '+heist.wave+'/'+heist.plan.waves+')',heist);
  if(sanctumRun&&sanctumRun.guardian&&!sanctumRun.guardian.dead)
    mk('sanctum-boss',sanctumRun.plan.icon,sanctumRun.plan.color,
      sanctumRun.guardian.name,sanctumRun.guardian);
  if(pinnacleRun&&pinnacleRun.boss&&!pinnacleRun.boss.dead)
    mk('pinnacle-boss',pinnacleRun.def.icon,pinnacleRun.def.color,
      pinnacleRun.def.name,pinnacleRun.boss);
  if(necropolis)mk('necropolis','🏮',necropolis.soul.color,'Pack assombrado',necropolis);
  if(bestiary)mk('bestiary','🕸',bestiary.beast.color,bestiary.e.name,bestiary.e);
  if(mercenary)mk('mercenary','🤝',mercenary.def.color,mercenary.def.name,mercenary.mn);
  if(kalandra)mk('kalandra','🪩','#a8e6ff','Tile espelhado',kalandra);
  if(crucible)mk('crucible','🔥','#ff7a2a','Guardião do Crucible',crucible.e);
  if(synthesis)mk('synthesis','🧩','#7fe0c8','Guardião Sintetizado',synthesis.e);
  return{
    shrine:P.shrine&&P.shrine.t>0?{name:P.shrine.name,icon:P.shrine.icon,
      color:P.shrine.color,desc:P.shrine.desc,t:Math.ceil(P.shrine.t)}:null,
    ritual:ritual?{tribute:ritual.tribute,kills:ritual.kills,t:Math.ceil(ritual.t),
      inside:dist2(P,ritual)<=RITUAL_RADIUS*RITUAL_RADIUS}:null,
    essence:essenceFight?{name:essenceFight.essenceDrop,
      hpPct:Math.max(0,Math.round(essenceFight.hp/essenceFight.maxhp*100))}:null,
    ultimatum:ultimatum?{round:ultimatum.round,rounds:ULTIMATUM_ROUNDS,
      objective:ultimatum.objective.label,kind:ultimatum.objective.kind,
      t:Math.ceil(ultimatum.t),inside:dist2(P,ultimatum)<=ultRadius()*ultRadius(),
      progress:ultimatum.objective.kind==='slay'?ultimatum.kills:Math.floor(ultimatum.progress),
      quota:ultimatum.objective.quota,accumulated:ultimatum.accumulated.length,
      reward:ultimatum.nextReward?ultimatum.nextReward.icon+' '+ultimatum.nextReward.label:'',
      mods:ultimatum.mods.map(id=>{const m=ULTIMATUM_MODS.find(x=>x.id===id);
        return m?m.icon+' '+m.name:id;})}:null,
    legion:legion?{t:Math.ceil(legion.t),broken:legion.broken,total:legion.total,
      factions:legion.factions.map(f=>f.name).join(' × ')}:null,
    blight:blightSnapshot(),
    breach:breach?{lord:breach.type.lord,color:breach.type.color,
      t:Math.ceil(BREACH_DURATION-breach.elapsed),killsInside:breach.killsInside,
      inside:dist2(P,breach)<=breachRadius(breach.elapsed)**2,
      splinter:breach.type.splinter}:null,
    abyss:abyss?{holesLeft:abyss.holesLeft,phase:abyss.phase,kills:abyss.kills,
      dist:Math.round(Math.hypot(abyss.x-P.x,abyss.y-P.y)),
      lichHpPct:abyss.lich?Math.max(0,Math.round(abyss.lich.hp/abyss.lich.maxhp*100)):null}:null,
    harbinger:harbinger?{packsLeft:harbinger.packsLeft,vulnerable:harbinger.vulnerable,
      hpPct:Math.max(0,Math.round(harbinger.e.hp/harbinger.e.maxhp*100)),
      minions:enemies.filter(e=>e.harbingerMinion&&!e.dead).length,
      minionDetail:enemies.filter(e=>e.harbingerMinion&&!e.dead).slice(0,8)
        .map(e=>({name:e.name,hpPct:Math.round(e.hp/e.maxhp*100),
          dist:Math.round(Math.hypot(e.x-P.x,e.y-P.y))}))}:null,
    rogue:rogue?{name:rogue.e.name,skill:rogue.e.rogueDef.skill,
      hpPct:Math.max(0,Math.round(rogue.e.hp/rogue.e.maxhp*100)),
      dist:Math.round(Math.hypot(rogue.e.x-P.x,rogue.e.y-P.y))}:null,
    harvest:harvest?{plots:harvest.plots.map(pl=>({id:pl.id,
        name:HARVEST_PLOT_MAP[pl.id].name,icon:HARVEST_PLOT_MAP[pl.id].icon,
        color:HARVEST_PLOT_MAP[pl.id].color,done:pl.done,
        active:harvest.activePlot===pl,lifeforce:pl.lifeforce,
        dist:Math.round(Math.hypot(pl.x-P.x,pl.y-P.y))})),
      t:Math.ceil(harvest.t)}:null,
    delirium:delirium?{t:Math.ceil(DELIRIUM_DURATION-delirium.elapsed),
      killsInside:delirium.killsInside,tier:deliriumTier(delirium.killsInside),
      nextAt:deliriumNextTierAt(delirium.killsInside),
      inside:dist2(P,delirium)<=deliriumRadius(delirium.elapsed)**2}:null,
    metamorph:metamorph?{hpPct:Math.max(0,Math.round(metamorph.e.hp/metamorph.e.maxhp*100)),
      parts:metamorph.parts.map(id=>METAMORPH_PART_MAP[id].icon+' '+METAMORPH_PART_MAP[id].name),
      dist:Math.round(Math.hypot(metamorph.e.x-P.x,metamorph.e.y-P.y))}:null,
    organs:Object.values(organCounts(cur())).reduce((a,v)=>a+v,0),
    betrayal:betrayal?{name:betrayal.e.name,skill:betrayal.member.skill,
      branch:betrayal.member.branchPt,color:betrayal.member.color,
      hpPct:Math.max(0,Math.round(betrayal.e.hp/betrayal.e.maxhp*100)),
      dist:Math.round(Math.hypot(betrayal.e.x-P.x,betrayal.e.y-P.y))}:null,
    delve:delve?{t:Math.ceil(delve.t),veinPct:Math.max(0,Math.round(delve.veinHp/delve.veinMax*100)),
      kills:delve.kills,depth:delve.plan.depth,
      dist:Math.round(Math.hypot(delve.x-P.x,delve.y-P.y))}:null,
    incursion:incursion?{name:incursion.e.name,room:incursion.arch.room,
      skill:incursion.arch.skill,color:incursion.arch.color,
      hpPct:Math.max(0,Math.round(incursion.e.hp/incursion.e.maxhp*100)),
      dist:Math.round(Math.hypot(incursion.e.x-P.x,incursion.e.y-P.y))}:null,
    heist:heist?{wave:heist.wave,waves:heist.plan.waves,
      unlockPct:Math.round((1-heist.unlockT/heist.plan.unlockTime)*100),
      near:dist2(P,heist)<=280*280,kills:heist.kills,
      dist:Math.round(Math.hypot(heist.x-P.x,heist.y-P.y))}:null,
    necropolis:necropolis?{soul:necropolis.soul.name,icon:necropolis.soul.icon,
      color:necropolis.soul.color,desc:necropolis.soul.desc,
      alive:aliveFlag('haunted'),kills:necropolis.kills}:null,
    bestiary:bestiary?{name:bestiary.e.name,icon:bestiary.beast.icon,
      color:bestiary.beast.color,
      hpPct:Math.max(0,Math.round(bestiary.e.hp/bestiary.e.maxhp*100)),
      capturePct:Math.round(BESTIARY_CAPTURE_PCT*100),
      capturing:bestiary.captureT>0,
      dist:Math.round(Math.hypot(bestiary.e.x-P.x,bestiary.e.y-P.y))}:null,
    mercenary:mercenary?{name:mercenary.def.name,skill:mercenary.def.skill,
      color:mercenary.def.color,aura:mercenary.def.auraDesc,
      hpPct:Math.max(0,Math.round(mercenary.mn.hp/mercenary.mn.maxhp*100))}:null,
    affliction:affliction?{t:Math.ceil(affliction.t),kills:affliction.kills}:null,
    kalandra:kalandra?{t:Math.ceil(KALANDRA_DURATION-kalandra.elapsed),
      killsInside:kalandra.killsInside,
      inside:dist2(P,kalandra)<=KALANDRA_RADIUS*KALANDRA_RADIUS}:null,
    crucible:crucible?{hpPct:Math.max(0,Math.round(crucible.e.hp/crucible.e.maxhp*100)),
      dist:Math.round(Math.hypot(crucible.e.x-P.x,crucible.e.y-P.y))}:null,
    synthesis:synthesis?{hpPct:Math.max(0,Math.round(synthesis.e.hp/synthesis.e.maxhp*100)),
      dist:Math.round(Math.hypot(synthesis.e.x-P.x,synthesis.e.y-P.y))}:null,
    prophecy:prophecyRun?{name:prophecyRun.name,icon:prophecyRun.icon,
      color:prophecyRun.color,desc:prophecyRun.desc}:null,
    mine:mine?{depth:mine.depth,phase:mine.phase,nodeName:mine.plan.node.name,
      nodeIcon:mine.plan.node.icon,nodeColor:mine.plan.node.color,
      monsterLevel:mine.plan.monsterLevel,
      progress:Math.round(mine.dist/mine.path.length*100),
      kills:mine.kills,quota:mine.quota,waiting:mine.waiting,
      cartDist:Math.round(Math.hypot(mine.cart.x-P.x,mine.cart.y-P.y)),
      inLight:mineInLight(),darkStacks:Math.floor(mine.dark.stacks),
      flareCharges:mine.flareCharges,flareMax:mine.plan.flareCharges,
      lootT:mine.phase==='loot'?Math.ceil(mine.lootT):0,
      guardian:!!(mine.guardian&&!mine.guardian.dead&&mine.guardian.hp>0),
      guardianHpPct:mine.guardian?Math.max(0,Math.round(mine.guardian.hp/mine.guardian.maxhp*100)):null}:null,
    temple:templeRun?(()=>{const tr=templeRun,room=tr.plan.rooms[tr.roomIdx];
      return{roomIdx:tr.roomIdx,rooms:tr.plan.rooms.length,
        roomName:room.name,roomIcon:room.icon,roomColor:room.color,
        tier:room.tier,phase:tr.phase,kills:tr.kills,quota:room.quota,
        architectName:tr.architect?tr.architect.name:room.architect,
        architectHpPct:tr.architect?Math.max(0,Math.round(tr.architect.hp/tr.architect.maxhp*100)):null,
        roomsCleared:tr.roomsCleared,monsterLevel:tr.plan.monsterLevel,
        nextRoom:tr.phase==='advance'&&tr.plan.rooms[tr.roomIdx+1]
          ?tr.plan.rooms[tr.roomIdx+1].name:null,
        lootT:tr.phase==='loot'?Math.ceil(tr.lootT):0};})():null,
    heistrun:heistRun?(()=>{const hr=heistRun;
      return{phase:hr.phase,alert:Math.round(hr.alert),
        lockdownT:hr.lockdownT!=null?Math.ceil(Math.max(0,hr.lockdownT)):null,
        rogueName:hr.plan.rogue.name,rogueColor:hr.plan.rogue.color,
        specialty:SPECIALTIES[hr.plan.specialty].label,
        targetName:HEIST_TARGET_MAP[hr.plan.contract.target].name,
        targetIcon:HEIST_TARGET_MAP[hr.plan.contract.target].icon,
        doorsOpen:hr.doorsOpen.filter(Boolean).length,
        doors:hr.plan.doors.length,grabbed:hr.grabbed,
        grabPct:hr.phase==='grab'?Math.round((1-hr.grabT/hr.plan.grabTime)*100):0,
        cachesOpen:hr.caches.filter(c=>c.open).length,caches:hr.caches.length,
        kills:hr.kills,monsterLevel:hr.plan.monsterLevel,
        lootT:hr.phase==='loot'?Math.ceil(hr.lootT):0};})():null,
    sanctum:sanctumRun?(()=>{const sr=sanctumRun,plan=sr.plan;
      return{floor:sr.floor,roomIdx:sr.roomIdx,
        roomsPerFloor:SANCTUM_ROOMS_PER_FLOOR,floors:SANCTUM_FLOORS,
        phase:sr.phase,resolve:Math.max(0,Math.ceil(sr.resolve)),
        resolveMax:sr.resolveMax,
        resolvePct:sr.resolveMax?Math.round(sr.resolve/sr.resolveMax*100):0,
        aureu:sr.aureu,pending:pendingSummary(sr.pending),
        pendingCount:sr.pending.length,roomsCleared:sr.roomsCleared,
        roomName:plan?plan.name:'Escolha o caminho',
        roomIcon:plan?plan.icon:'🏛',roomColor:plan?plan.color:'#e8c9d8',
        kills:sr.kills,quota:plan?plan.quota:0,
        guardianName:sr.guardian?sr.guardian.name:null,
        guardianHpPct:sr.guardian?Math.max(0,Math.round(sr.guardian.hp/sr.guardian.maxhp*100)):null,
        boons:sr.boons.map(b=>b.icon+' '+b.name),
        afflictions:sr.afflictions.map(a=>a.icon+' '+a.name),
        monsterLevel:sr.monsterLevel,
        lootT:sr.phase==='loot'?Math.ceil(sr.lootT):0};})():null,
    pinnacle:pinnacleRun?{id:pinnacleRun.id,name:pinnacleRun.def.name,
      icon:pinnacleRun.def.icon,color:pinnacleRun.def.color,
      arena:pinnacleRun.def.arena,spawned:pinnacleRun.spawned,
      killed:pinnacleRun.killed,monsterLevel:pinnacleRun.def.monsterLevel,
      phase:pinnacleRun.boss?bossPhase(pinnacleRun.boss.hp,pinnacleRun.boss.maxhp):1,
      phaseName:pinnaclePhaseName(pinnacleRun.id,
        pinnacleRun.boss?bossPhase(pinnacleRun.boss.hp,pinnacleRun.boss.maxhp):1),
      hpPct:pinnacleRun.boss?Math.max(0,Math.round(pinnacleRun.boss.hp/pinnacleRun.boss.maxhp*100)):100,
      voidstone:pinnacleRun.def.voidstone}:null,
    invitation:invitationRun?{bosses:invitationRun.bosses,
      killed:invitationRun.killed,spawned:invitationRun.spawned,
      alive:enemies.filter(e=>e.invitationBoss&&!e.dead&&e.hp>0).length}:null,
    beyond:runSel.kind==='map'?{meter:Math.round(beyond.meter),
      pct:Math.min(100,Math.round(beyond.meter/BEYOND_THRESHOLD*100)),
      cooldown:Math.ceil(Math.max(0,beyond.cooldown))}:null,
    prompt,markers};
}
/* 3A/3B desenho: veias fúngicas pulsando até a bomba, portais nas pontas,
   pontos marcados, torres com silhueta própria por tipo, Cassia ao lado. */
function drawBlight(S,label){
  const b=blight;if(!b)return;
  const c=S(b);
  // veias (embaixo de tudo): faixa escura + núcleo verde + esporos andando
  for(const ang of b.plan.veins){
    const ex=c.x+Math.cos(ang)*BLIGHT_VEIN_LEN,ey=c.y+Math.sin(ang)*BLIGHT_VEIN_LEN;
    ctx.strokeStyle='rgba(24,44,20,.92)';ctx.lineWidth=52;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(ex,ey);ctx.lineTo(c.x,c.y);ctx.stroke();
    ctx.strokeStyle='rgba(74,140,52,.85)';ctx.lineWidth=30;
    ctx.beginPath();ctx.moveTo(ex,ey);ctx.lineTo(c.x,c.y);ctx.stroke();
    ctx.strokeStyle='rgba(159,232,112,.5)';ctx.lineWidth=7;
    ctx.beginPath();ctx.moveTo(ex,ey);ctx.lineTo(c.x,c.y);ctx.stroke();
    // setas/esporos fluindo pra bomba (telegraph da direção da fila)
    ctx.fillStyle='rgba(201,242,122,.95)';
    for(let i=0;i<5;i++){
      const f=((time*0.14+i/5)%1);
      const x=ex+(c.x-ex)*f,y=ey+(c.y-ey)*f;
      const a=Math.atan2(c.y-ey,c.x-ex);
      ctx.save();ctx.translate(x,y);ctx.rotate(a);
      ctx.beginPath();ctx.moveTo(11,0);ctx.lineTo(-6,-7);ctx.lineTo(-6,7);
      ctx.closePath();ctx.fill();ctx.restore();
    }
    // portal fúngico na ponta da veia
    const pulse=1+Math.sin(time*3.4+ang*3)*0.08;
    if(perf.glow!==false){ctx.globalCompositeOperation='lighter';
      ctx.drawImage(glowSprite('#9fe870'),ex-58*pulse,ey-58*pulse,116*pulse,116*pulse);
      ctx.globalCompositeOperation='source-over';}
    ctx.fillStyle='#1d3316';ctx.strokeStyle='#9fe870';ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(ex,ey,40*pulse,30*pulse,ang,0,6.29);ctx.fill();ctx.stroke();
    ctx.fillStyle='#0c1a08';
    ctx.beginPath();ctx.ellipse(ex,ey,24*pulse,17*pulse,ang,0,6.29);ctx.fill();
    ctx.font='26px serif';ctx.textAlign='center';ctx.fillText('🍄',ex,ey-34);
    if(b.phase==='wave'&&b.spawnLeft>0)
      label(ex,ey+52,'🍄 fila vindo ('+b.spawnLeft+')','#c9f27a');
  }
  // pontos marcados + torres
  b.spots.forEach((s,i)=>{
    const p=S(s);if(p.x<-160||p.y<-200||p.x>W+160||p.y>H+160)return;
    const sel=i===b.selSpot;
    ctx.fillStyle='rgba(16,26,14,.9)';ctx.strokeStyle=sel?'#ffd94d':'rgba(159,232,112,.75)';
    ctx.lineWidth=sel?3.4:2.2;
    ctx.beginPath();ctx.ellipse(p.x,p.y+8,40,17,0,0,6.29);ctx.fill();ctx.stroke();
    if(sel){ // anel de alcance da torre (ou do ponto) + marcador pulsante
      const st=s.tower?blightTowerStats(s.tower.id,s.tower.level):null;
      const R=st&&st.range?st.range:120;
      ctx.strokeStyle='rgba(255,217,77,.4)';ctx.lineWidth=2;ctx.setLineDash([8,8]);
      ctx.beginPath();ctx.ellipse(p.x,p.y,R,R*0.8,0,0,6.29);ctx.stroke();ctx.setLineDash([]);
      ctx.strokeStyle='#ffd94d';ctx.lineWidth=2.6;
      ctx.beginPath();ctx.ellipse(p.x,p.y+8,48+Math.sin(time*5)*4,20+Math.sin(time*5)*2,0,0,6.29);ctx.stroke();
    }
    if(!s.tower){
      ctx.font='24px serif';ctx.textAlign='center';ctx.globalAlpha=.85;
      ctx.fillText('🍄',p.x,p.y-8+Math.sin(time*3+i)*3);ctx.globalAlpha=1;
      if(sel)label(p.x,p.y+34,'ponto '+(i+1)+' — construa (painel/6–0/-)','#c9f27a');
      return;
    }
    const tw=s.tower,def=BLIGHT_TOWER_MAP[tw.id],st=blightTowerStats(tw.id,tw.level);
    const h=64+tw.level*13;
    if(perf.glow!==false){ctx.globalCompositeOperation='lighter';
      ctx.drawImage(glowSprite(def.color),p.x-46,p.y-h-36,92,92);
      ctx.globalCompositeOperation='source-over';}
    // corpo de pedra/madeira com topo do tipo
    ctx.fillStyle=tw.flash>0?'#5a4a3a':'#33291d';ctx.strokeStyle=def.color;ctx.lineWidth=2.4;
    ctx.beginPath();ctx.moveTo(p.x-24,p.y+10);ctx.lineTo(p.x-15,p.y-h);
    ctx.lineTo(p.x+15,p.y-h);ctx.lineTo(p.x+24,p.y+10);ctx.closePath();
    ctx.fill();ctx.stroke();
    ctx.fillStyle='#241a10';ctx.fillRect(p.x-19,p.y-h-12,38,14);ctx.strokeRect(p.x-19,p.y-h-12,38,14);
    const bob=Math.sin(time*4+tw.seed)*3;
    ctx.font=(26+tw.level*3)+'px serif';ctx.textAlign='center';
    ctx.fillText(def.icon,p.x,p.y-h-16+bob-(tw.atkT>0?4:0));
    if(tw.atkT>0)tw.atkT-=1/60;
    if(tw.empowered){ctx.font='15px serif';ctx.fillText('✨',p.x+24,p.y-h-24+bob);}
    // pips de nível + vida
    for(let k=0;k<BLIGHT_TOWER_MAX_LEVEL;k++){
      ctx.fillStyle=k<tw.level?'#ffd94d':'rgba(255,255,255,.22)';
      ctx.beginPath();ctx.arc(p.x-13+k*13,p.y+22,4.4,0,6.29);ctx.fill();}
    if(tw.hp<tw.maxhp){
      ctx.fillStyle='rgba(0,0,0,.72)';ctx.fillRect(p.x-27,p.y-h-46,54,7);
      ctx.fillStyle='#9fe870';ctx.fillRect(p.x-26,p.y-h-45,52*Math.max(0,tw.hp/tw.maxhp),5);}
    if(sel)label(p.x,p.y+40,def.icon+' '+def.name+' nv.'+tw.level
      +(tw.level<BLIGHT_TOWER_MAX_LEVEL?' · U melhora ('+blightUpgradeCost(tw.id,tw.level)+')':' · MÁX'),def.color);
    else if(st.range){/* alcance só no selecionado: tela limpa */}
  });
  // minions fúngicos
  for(const m of b.minions){
    const p=S(m);if(p.x<-80||p.y<-80||p.x>W+80||p.y>H+80)continue;
    ctx.fillStyle='rgba(0,0,0,.5)';
    ctx.beginPath();ctx.ellipse(p.x,p.y+12,16,6,0,0,6.29);ctx.fill();
    ctx.save();ctx.translate(p.x,p.y+12);ctx.scale(m.face,1);
    ctx.fillStyle=m.flash>0?'#d8ffc9':'#4a7a34';ctx.strokeStyle='#9fe870';ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(0,-18,14,19,0,0,6.29);ctx.fill();ctx.stroke();
    ctx.fillStyle='#7ac74f';ctx.beginPath();ctx.ellipse(0,-38,19,10,0,0,6.29);ctx.fill();ctx.stroke();
    ctx.fillStyle='#eaffd8';ctx.beginPath();ctx.arc(5,-24,3,0,6.29);ctx.fill();
    ctx.restore();
    if(m.hp<m.maxhp){ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(p.x-16,p.y-58,32,5);
      ctx.fillStyle='#9fe870';ctx.fillRect(p.x-15,p.y-57,30*Math.max(0,m.hp/m.maxhp),3);}
  }
  // bomba de Cassia: tanque verde + tubulação + medidor
  const hurt=b.pumpFlash>0;
  if(perf.glow!==false){ctx.globalCompositeOperation='lighter';
    ctx.drawImage(glowSprite(hurt?'#ff7a2a':'#9fe870'),c.x-84,c.y-140,168,168);
    ctx.globalCompositeOperation='source-over';}
  ctx.fillStyle='rgba(0,0,0,.55)';
  ctx.beginPath();ctx.ellipse(c.x,c.y+16,58,18,0,0,6.29);ctx.fill();
  ctx.fillStyle=hurt?'#6e3a22':'#3a2f1c';ctx.strokeStyle='#c9a227';ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(c.x-42,c.y+14);ctx.lineTo(c.x-34,c.y-58);
  ctx.lineTo(c.x+34,c.y-58);ctx.lineTo(c.x+42,c.y+14);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#2c5a1e';ctx.strokeStyle='#9fe870';ctx.lineWidth=2.6;
  ctx.beginPath();ctx.ellipse(c.x,c.y-76,30,34,0,0,6.29);ctx.fill();ctx.stroke();
  const fill=Math.max(0,b.pumpHp/b.pumpMax);
  ctx.save();ctx.beginPath();ctx.ellipse(c.x,c.y-76,26,30,0,0,6.29);ctx.clip();
  ctx.fillStyle=fill<0.25?'#ff5a3c':fill<0.5?'#ffb03c':'#7ac74f';
  ctx.fillRect(c.x-26,c.y-76+30-60*fill,52,60*fill);ctx.restore();
  ctx.strokeStyle='#8a743f';ctx.lineWidth=6;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(c.x-34,c.y-44);ctx.lineTo(c.x-56,c.y-16);ctx.stroke();
  ctx.beginPath();ctx.moveTo(c.x+34,c.y-44);ctx.lineTo(c.x+56,c.y-16);ctx.stroke();
  ctx.font='30px serif';ctx.textAlign='center';ctx.fillText('🍄',c.x,c.y-118+Math.sin(time*3)*3);
  // Cassia ao lado da bomba
  const cxp=c.x+74,cyp=c.y+6+Math.sin(time*2.6)*2;
  ctx.fillStyle='rgba(0,0,0,.5)';
  ctx.beginPath();ctx.ellipse(cxp,cyp+14,17,6,0,0,6.29);ctx.fill();
  ctx.font='38px serif';ctx.fillText('🧕',cxp,cyp+8);
  label(cxp,cyp+32,'Cassia','#c9f27a');
  const phaseTxt=b.phase==='build'?'construa! onda em '+Math.ceil(b.t)+'s (E começa)'
    :b.phase==='between'?'onda limpa! próxima em '+Math.ceil(b.t)+'s (E começa)'
    :b.phase==='loot'?'VITÓRIA — cate o loot! '+Math.ceil(b.t)+'s (E banca 100%)'
    :'onda '+b.wave+'/'+b.plan.waves.length+' · fila '+b.spawnLeft+' · vivos '+blightAliveCount();
  label(c.x,c.y-146,'🍄 BOMBA '+Math.round(fill*100)+'% · recurso '+Math.floor(b.resource)+' · '+phaseTxt,
    fill<0.25?'#ff7a7a':'#c9f27a');
  // barra de vida da bomba
  ctx.fillStyle='rgba(0,0,0,.78)';ctx.fillRect(c.x-76,c.y-138,152,10);
  ctx.fillStyle=fill<0.25?'#ff5a3c':fill<0.5?'#ffb03c':'#7ac74f';
  ctx.fillRect(c.x-74,c.y-136,148*fill,6);
  ctx.strokeStyle='#c9a227';ctx.lineWidth=1.4;ctx.strokeRect(c.x-76,c.y-138,152,10);
}
/* Onda 4 desenho: círculo expandindo da fenda, fenda rastejante com
   rastro, portal Beyond. Harbinger/Rogue são inimigos (desenho normal
   + anel/ícone aqui pra leitura). */
function drawOnda4(S,label,beam){
  if(breach){const p=S(breach),R=breachRadius(breach.elapsed),col=breach.type.color;
    ctx.fillStyle=col;ctx.globalAlpha=.08;
    ctx.beginPath();ctx.ellipse(p.x,p.y,R,R*0.78,0,0,6.29);ctx.fill();ctx.globalAlpha=1;
    ctx.strokeStyle=col;ctx.lineWidth=3.6;ctx.globalAlpha=.92;
    ctx.beginPath();ctx.ellipse(p.x,p.y,R,R*0.78,0,0,6.29);ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=1.8;
    ctx.beginPath();ctx.ellipse(p.x,p.y,R*0.93,R*0.72,0,0,6.29);ctx.stroke();ctx.globalAlpha=1;
    ctx.font='17px serif';ctx.textAlign='center';
    for(let i=0;i<10;i++){const a=-time*0.5+i/10*6.28;
      ctx.fillText('🖐',p.x+Math.cos(a)*R,p.y+Math.sin(a)*R*0.78);}
    ctx.font='40px serif';ctx.fillText('🖐',p.x,p.y-14+Math.sin(time*3)*5);
    const inside=dist2(P,breach)<=R*R;
    label(p.x,p.y-R*0.78-16,'🖐 FENDA DE '+breach.type.lord.toUpperCase()+' · '
      +Math.ceil(BREACH_DURATION-breach.elapsed)+'s · '+breach.killsInside
      +' mortes dentro'+(inside?'':' · ENTRE NO CÍRCULO!'),col);}
  if(abyss){const a=abyss;
    // rastro da fenda (cap 70 pontos: perf)
    if(a.trail.length>1){
      ctx.strokeStyle='rgba(20,40,18,.9)';ctx.lineWidth=30;ctx.lineCap='round';ctx.lineJoin='round';
      ctx.beginPath();
      a.trail.forEach((pt,i)=>{const p=S(pt);i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);});
      ctx.stroke();
      ctx.strokeStyle='rgba(127,224,138,.55)';ctx.lineWidth=7;
      ctx.beginPath();
      a.trail.forEach((pt,i)=>{const p=S(pt);i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);});
      ctx.stroke();}
    const p=S(a),pulse=1+Math.sin(time*4)*0.1;
    if(perf.glow!==false){ctx.globalCompositeOperation='lighter';
      ctx.drawImage(glowSprite('#7fe08a'),p.x-56*pulse,p.y-56*pulse,112*pulse,112*pulse);
      ctx.globalCompositeOperation='source-over';}
    ctx.fillStyle='#0c1a08';ctx.strokeStyle='#7fe08a';ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(p.x,p.y,42*pulse,26*pulse,a.angle,0,6.29);ctx.fill();ctx.stroke();
    ctx.font='26px serif';ctx.textAlign='center';ctx.fillText('🕳',p.x,p.y-36);
    label(p.x,p.y+44,a.phase==='lich'?'🕳 LICH DOS ABYSSAL DEPTHS'
      :'🕳 FENDA DO ABISMO · siga de perto · buracos restantes '+a.holesLeft,'#7fe08a');}
  if(beyond.portal){const p=S(beyond.portal);
    if(perf.glow!==false){ctx.globalCompositeOperation='lighter';
      ctx.drawImage(glowSprite('#ff5a3c'),p.x-90,p.y-120,180,180);
      ctx.globalCompositeOperation='source-over';}
    ctx.strokeStyle='#ff5a3c';ctx.lineWidth=4;ctx.globalAlpha=.9;
    ctx.beginPath();ctx.ellipse(p.x,p.y-40,46,72,0,0,6.29);ctx.stroke();
    ctx.strokeStyle='rgba(255,154,122,.6)';ctx.lineWidth=2.4;
    ctx.beginPath();ctx.ellipse(p.x,p.y-40,34,58,time*1.4%(6.28)*0.05,0,6.29);ctx.stroke();
    ctx.globalAlpha=1;ctx.font='34px serif';ctx.textAlign='center';
    ctx.fillText('👹',p.x,p.y-96+Math.sin(time*4)*4);
    label(p.x,p.y+52,'👹 PORTAL BEYOND','#ff9a7a');}
  if(harbinger){const p=S(harbinger.e);
    ctx.strokeStyle=harbinger.vulnerable?'#ffd94d':'#7fd8ff';ctx.lineWidth=2.6;
    ctx.setLineDash(harbinger.vulnerable?[]:[7,7]);
    ctx.beginPath();ctx.ellipse(p.x,p.y+8,52,18,0,0,6.29);ctx.stroke();ctx.setLineDash([]);
    ctx.font='24px serif';ctx.textAlign='center';
    ctx.fillText('🛸',p.x,p.y-harbinger.e.r-52+Math.sin(time*2.6)*4);
    label(p.x,p.y+40,harbinger.vulnerable?'🛸 HARBINGER VULNERÁVEL!'
      :'🛸 HARBINGER INVULNERÁVEL · packs restantes '+harbinger.packsLeft,
      harbinger.vulnerable?'#ffd94d':'#7fd8ff');}
  if(rogue){const p=S(rogue.e);
    ctx.strokeStyle=rogue.e.color;ctx.lineWidth=2.4;
    ctx.beginPath();ctx.ellipse(p.x,p.y+8,40,14,0,0,6.29);ctx.stroke();
    ctx.font='22px serif';ctx.textAlign='center';
    ctx.fillText('🗡',p.x,p.y-rogue.e.r-46+Math.sin(time*3.4)*3);
    label(p.x,p.y+36,'🗡 '+rogue.e.name+' · '+rogue.e.rogueDef.skill,rogue.e.color);}
}
/* Onda 5 desenho: canteiros do grove, névoa que recua, tanque/espelho. */
function drawHarvestPlots(S,label,plots){
  for(const plot of plots){
    const p=S(plot);if(p.x<-180||p.y<-180||p.x>W+180||p.y>H+180)continue;
    const def=HARVEST_PLOT_MAP[plot.id];
    const active=harvest&&harvest.activePlot===plot;
    ctx.fillStyle=plot.done?'rgba(40,40,36,.85)':'rgba(24,36,18,.92)';
    ctx.strokeStyle=plot.done?'#6a6a5a':def.color;ctx.lineWidth=active?4:2.6;
    ctx.beginPath();ctx.ellipse(p.x,p.y,92,64,0,0,6.29);ctx.fill();ctx.stroke();
    ctx.strokeStyle=def.color;ctx.globalAlpha=plot.done?0.25:0.55;ctx.lineWidth=2;
    for(let i=0;i<3;i++){ctx.beginPath();
      ctx.ellipse(p.x,p.y-14+i*16,70-i*8,10,0,0,6.29);ctx.stroke();}
    ctx.globalAlpha=1;
    ctx.font='34px serif';ctx.textAlign='center';
    ctx.globalAlpha=plot.done?0.4:1;
    ctx.fillText(def.icon,p.x,p.y-18+Math.sin(time*3+plot.x)*3);
    ctx.globalAlpha=1;
    label(p.x,p.y+52,plot.done?def.icon+' '+def.name+' colhido'
      :active?def.icon+' '+def.name+' · lifeforce '+plot.lifeforce
      :def.icon+' '+def.name+' — encoste pra colher',def.color);
  }
}
function drawOnda5(S,label,beam){
  // grove pendente (objeto) ou ativo (estado)
  for(const obj of evObjects)if(obj.kind==='harvest')drawHarvestPlots(S,label,obj.plots);
  if(harvest)drawHarvestPlots(S,label,harvest.plots);
  if(delirium){const p=S(delirium),R=deliriumRadius(delirium.elapsed);
    ctx.fillStyle='rgba(190,200,215,.10)';
    ctx.beginPath();ctx.ellipse(p.x,p.y,R,R*0.78,0,0,6.29);ctx.fill();
    ctx.strokeStyle='rgba(216,222,232,.9)';ctx.lineWidth=3.4;
    ctx.setLineDash([16,10]);ctx.lineDashOffset=-time*30;
    ctx.beginPath();ctx.ellipse(p.x,p.y,R,R*0.78,0,0,6.29);ctx.stroke();
    ctx.setLineDash([]);
    // baforadas de névoa girando na borda (cap fixo: perf)
    ctx.font='30px serif';ctx.textAlign='center';ctx.globalAlpha=.75;
    for(let i=0;i<14;i++){const a=time*0.16+i/14*6.28;
      ctx.fillText('🌫',p.x+Math.cos(a)*R*0.92,p.y+Math.sin(a)*R*0.72);}
    ctx.globalAlpha=1;
    const inside=dist2(P,delirium)<=R*R;
    label(p.x,p.y-R*0.78-16,'🪞 DELIRIUM nível '+deliriumTier(delirium.killsInside)
      +'/5 · '+delirium.killsInside+' mortes dentro · '
      +Math.ceil(DELIRIUM_DURATION-delirium.elapsed)+'s'
      +(inside?'':' · VOLTE PRA NÉVOA!'),'#d8dee8');}
  if(metamorph){const p=S(metamorph.e);
    ctx.strokeStyle='#7fe08a';ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(p.x,p.y+10,58,20,0,0,6.29);ctx.stroke();
    ctx.font='26px serif';ctx.textAlign='center';
    ctx.fillText('🧪',p.x,p.y-metamorph.e.r-52+Math.sin(time*2.6)*4);
    label(p.x,p.y+44,'🧪 METAMORPH · '+Math.max(0,Math.round(metamorph.e.hp/metamorph.e.maxhp*100))+'%','#a8e6a1');}
  if(betrayal){const p=S(betrayal.e);
    ctx.strokeStyle=betrayal.member.color;ctx.lineWidth=2.6;
    ctx.beginPath();ctx.ellipse(p.x,p.y+8,44,15,0,0,6.29);ctx.stroke();
    ctx.font='22px serif';ctx.textAlign='center';
    ctx.fillText('🎭',p.x,p.y-betrayal.e.r-46+Math.sin(time*3.4)*3);
    label(p.x,p.y+38,'🎭 '+betrayal.e.name+' · '+betrayal.member.skill,betrayal.member.color);}
}

function drawOnda6(S,label,beam){
  if(delve){const p=S(delve);
    beam(p,'#7fd8ff',120);
    ctx.fillStyle='#16303e';ctx.strokeStyle='#7fd8ff';ctx.lineWidth=2.8;
    ctx.beginPath();ctx.moveTo(p.x,p.y-86);ctx.lineTo(p.x+38,p.y-18);
    ctx.lineTo(p.x+24,p.y+14);ctx.lineTo(p.x-24,p.y+14);ctx.lineTo(p.x-38,p.y-18);
    ctx.closePath();ctx.fill();ctx.stroke();
    ctx.font='34px serif';ctx.textAlign='center';
    ctx.fillText('💠',p.x,p.y-30+Math.sin(time*3.2)*4);
    const pct=Math.max(0,Math.round(delve.veinHp/delve.veinMax*100));
    ctx.fillStyle='rgba(0,0,0,.75)';ctx.fillRect(p.x-52,p.y+20,104,9);
    ctx.fillStyle=pct<35?'#ff5a3c':'#7fd8ff';ctx.fillRect(p.x-51,p.y+21,102*pct/100,7);
    label(p.x,p.y+48,'⛏ VEIA DE AZURITA '+pct+'% · '+Math.ceil(delve.t)+'s','#a8e6ff');}
  if(heist){const p=S(heist);
    beam(p,'#c9a0ff',115);
    ctx.fillStyle='#2a1e3a';ctx.strokeStyle='#c9a0ff';ctx.lineWidth=2.8;
    ctx.fillRect(p.x-36,p.y-32,72,42);ctx.strokeRect(p.x-36,p.y-32,72,42);
    ctx.fillStyle='#c9a0ff';ctx.fillRect(p.x-6,p.y-36,12,18);
    ctx.font='26px serif';ctx.textAlign='center';
    ctx.fillText('🔓',p.x,p.y-48+Math.sin(time*4)*3);
    const pct=Math.round((1-heist.unlockT/heist.plan.unlockTime)*100);
    ctx.fillStyle='rgba(0,0,0,.75)';ctx.fillRect(p.x-52,p.y+16,104,9);
    ctx.fillStyle='#c9a0ff';ctx.fillRect(p.x-51,p.y+17,102*pct/100,7);
    label(p.x,p.y+44,'🔓 HEIST alarme '+heist.wave+'/'+heist.plan.waves
      +' · destrancando '+pct+'%'+(dist2(P,heist)<=280*280?'':' · CHEGUE PERTO!'),'#e2d4ff');}
  if(kalandra){const p=S(kalandra),R=KALANDRA_RADIUS;
    ctx.fillStyle='rgba(120,200,255,.08)';
    ctx.beginPath();ctx.ellipse(p.x,p.y,R,R*0.78,0,0,6.29);ctx.fill();
    ctx.strokeStyle='rgba(168,230,255,.92)';ctx.lineWidth=3.4;
    ctx.setLineDash([18,10]);ctx.lineDashOffset=time*36;
    ctx.beginPath();ctx.ellipse(p.x,p.y,R,R*0.78,0,0,6.29);ctx.stroke();
    ctx.setLineDash([]);
    ctx.font='30px serif';ctx.textAlign='center';ctx.globalAlpha=.85;
    for(let i=0;i<10;i++){const a=-time*0.22+i/10*6.28;
      ctx.fillText('🪩',p.x+Math.cos(a)*R*0.92,p.y+Math.sin(a)*R*0.72);}
    ctx.globalAlpha=1;
    label(p.x,p.y-R*0.78-16,'🪩 TILE ESPELHADO · '+kalandra.killsInside
      +' mortes dentro · '+Math.ceil(KALANDRA_DURATION-kalandra.elapsed)+'s · loot dobrado','#c9f2ff');}
  if(affliction)for(const w of affliction.wisps){const p=S(w);
    if(perf.glow!==false){ctx.globalCompositeOperation='lighter';
      ctx.drawImage(glowSprite(w.type.color),p.x-30,p.y-30,60,60);
      ctx.globalCompositeOperation='source-over';}
    ctx.font='24px serif';ctx.textAlign='center';
    ctx.fillText(w.type.icon,p.x,p.y+8+Math.sin(time*5+w.seed)*3);}
  const named=(state,icon,text,color)=>{
    if(!state)return;const p=S(state.e);
    ctx.strokeStyle=color;ctx.lineWidth=2.8;
    ctx.beginPath();ctx.ellipse(p.x,p.y+10,52,17,0,0,6.29);ctx.stroke();
    ctx.font='26px serif';ctx.textAlign='center';
    ctx.fillText(icon,p.x,p.y-state.e.r-50+Math.sin(time*3.2)*4);
    label(p.x,p.y+42,text,color);};
  if(incursion)named(incursion,'🌀','🌀 '+incursion.e.name+' · '
    +Math.max(0,Math.round(incursion.e.hp/incursion.e.maxhp*100))+'%',incursion.arch.color);
  if(bestiary)named(bestiary,bestiary.captureT>0?'🕸':'🐾',
    (bestiary.captureT>0?'🕸 CAPTURANDO ':'🕸 enfraqueça até '
      +Math.round(BESTIARY_CAPTURE_PCT*100)+'%: ')+bestiary.e.name+' · '
    +Math.max(0,Math.round(bestiary.e.hp/bestiary.e.maxhp*100))+'%',bestiary.beast.color);
  if(crucible)named(crucible,'🔥','🔥 Guardião do Crucible · '
    +Math.max(0,Math.round(crucible.e.hp/crucible.e.maxhp*100))+'%','#ff9a5c');
  if(synthesis)named(synthesis,'🧩','🧩 Guardião Sintetizado · '
    +Math.max(0,Math.round(synthesis.e.hp/synthesis.e.maxhp*100))+'%','#7fe0c8');
  if(mercenary){const p=S(mercenary.mn);
    ctx.strokeStyle=mercenary.def.color;ctx.lineWidth=2.4;
    ctx.beginPath();ctx.ellipse(p.x,p.y+8,34,12,0,0,6.29);ctx.stroke();
    label(p.x,p.y+34,'🤝 '+mercenary.def.name+' · '
      +Math.max(0,Math.round(mercenary.mn.hp/mercenary.mn.maxhp*100))+'%',
      mercenary.def.color);}
}

/* 2A desenho da mina: trilho com dormentes, carrinho com cristal de
   azurita, nó/baú no fim, flares. Escuridão é overlay separado. */
let _darkCv=null;
function drawMine(S,label){
  if(!mine)return;const m=mine;
  const pts=m.path.points;
  /* dormentes + trilhos (só segmentos na tela) */
  ctx.lineCap='round';
  for(let i=1;i<pts.length;i++){
    const a=S(pts[i-1]),b=S(pts[i]);
    if(Math.max(a.x,b.x)<-90||Math.min(a.x,b.x)>W+90
      ||Math.max(a.y,b.y)<-90||Math.min(a.y,b.y)>H+90)continue;
    const ang=Math.atan2(b.y-a.y,b.x-a.x);
    const px=Math.cos(ang+Math.PI/2),py=Math.sin(ang+Math.PI/2);
    ctx.strokeStyle='rgba(58,42,26,.95)';ctx.lineWidth=30;
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
    for(const off of[-11,11]){
      ctx.strokeStyle=off<0?'#8a93a3':'#6e7684';ctx.lineWidth=3.4;
      ctx.beginPath();ctx.moveTo(a.x+px*off,a.y+py*off);
      ctx.lineTo(b.x+px*off,b.y+py*off);ctx.stroke();}}
  for(let d=22;d<m.path.length;d+=46){
    const pt=delvePathPoint(m.path,d),p=S(pt);
    if(p.x<-70||p.y<-70||p.x>W+70||p.y>H+70)continue;
    const px=Math.cos(pt.ang+Math.PI/2),py=Math.sin(pt.ang+Math.PI/2);
    ctx.strokeStyle='#4a3520';ctx.lineWidth=7;
    ctx.beginPath();ctx.moveTo(p.x-px*21,p.y-py*21);
    ctx.lineTo(p.x+px*21,p.y+py*21);ctx.stroke();}
  /* nó / baú no fim do trilho */
  {const p=S(m.chest),node=m.plan.node;
   if(p.x>-180&&p.y>-220&&p.x<W+180&&p.y<H+180){
     if(perf.glow!==false){ctx.globalCompositeOperation='lighter';
       ctx.drawImage(glowSprite(node.color),p.x-95,p.y-150,190,190);
       ctx.globalCompositeOperation='source-over';}
     for(let i=-2;i<=2;i++){const h=64-Math.abs(i)*13+Math.sin(time*2.4+i)*3;
       ctx.fillStyle=i===0?'#a8e6ff':node.color;ctx.globalAlpha=.88;
       ctx.beginPath();ctx.moveTo(p.x+i*24-11,p.y+14);
       ctx.lineTo(p.x+i*24,p.y+14-h);ctx.lineTo(p.x+i*24+11,p.y+14);
       ctx.closePath();ctx.fill();}
     ctx.globalAlpha=1;
     ctx.font='30px serif';ctx.textAlign='center';
     ctx.fillText(m.phase==='loot'?'🧰':node.icon,p.x,p.y-58);
     label(p.x,p.y+38,node.icon+' '+node.name+' · prof. '+m.depth
       +(m.phase==='encounter'?' · '+m.kills+'/'+m.quota
         :m.phase==='loot'?' · cate o baú '+Math.ceil(m.lootT)+'s':''),node.color);}}
  /* flares acesos */
  for(const f of m.flares){const p=S(f);
    if(p.x<-f.r||p.y<-f.r||p.x>W+f.r||p.y>H+f.r)continue;
    if(perf.glow!==false){ctx.globalCompositeOperation='lighter';
      ctx.drawImage(glowSprite('#a8e6ff'),p.x-f.r,p.y-f.r,f.r*2,f.r*2);
      ctx.globalCompositeOperation='source-over';}
    ctx.font='22px serif';ctx.textAlign='center';
    ctx.fillText('✦',p.x,p.y-8+Math.sin(time*7+f.x)*2);}
  /* carrinho */
  {const p=S(m.cart);
   ctx.save();ctx.translate(p.x,p.y);ctx.rotate(m.cart.ang);
   ctx.fillStyle='rgba(0,0,0,.55)';ctx.beginPath();
   ctx.ellipse(0,20,52,13,0,0,6.29);ctx.fill();
   ctx.fillStyle='#3d2c18';ctx.strokeStyle='#8a6a3a';ctx.lineWidth=2.4;
   ctx.beginPath();ctx.moveTo(-42,-16);ctx.lineTo(42,-16);
   ctx.lineTo(32,16);ctx.lineTo(-32,16);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.strokeStyle='rgba(217,185,106,.55)';ctx.lineWidth=1.6;
   for(const x of[-24,0,24]){ctx.beginPath();ctx.moveTo(x,-15);ctx.lineTo(x*0.8,15);ctx.stroke();}
   for(const x of[-26,26]){ctx.fillStyle='#22262e';
     ctx.beginPath();ctx.arc(x,19,10,0,6.29);ctx.fill();
     ctx.strokeStyle='#9aa3b3';ctx.lineWidth=2.4;ctx.stroke();
     ctx.beginPath();ctx.moveTo(x-8,19);ctx.lineTo(x+8,19);ctx.stroke();}
   ctx.restore();
   if(perf.glow!==false){ctx.globalCompositeOperation='lighter';
     ctx.drawImage(glowSprite('#7fd8ff'),p.x-70,p.y-105,140,140);
     ctx.globalCompositeOperation='source-over';}
   for(let i=-1;i<=1;i++){const h=44-Math.abs(i)*10+Math.sin(time*3+i*2)*2;
     ctx.fillStyle=i===0?'#c9f2ff':'#7fd8ff';ctx.globalAlpha=.95;
     ctx.beginPath();ctx.moveTo(p.x+i*17-9,p.y-14);
     ctx.lineTo(p.x+i*17,p.y-14-h);ctx.lineTo(p.x+i*17+9,p.y-14);
     ctx.closePath();ctx.fill();}
   ctx.globalAlpha=1;
   label(p.x,p.y+52,m.waiting?'🛒 CARRINHO ESPERANDO VOCÊ'
     :'🛒 carrinho · prof. '+m.depth+' · '+Math.round(m.dist/m.path.length*100)+'%',
     m.waiting?'#ffb03c':'#a8e6ff');}
}
function drawMineDarkness(S){
  if(!mine||!P)return;
  if(!_darkCv)_darkCv=document.createElement('canvas');
  if(_darkCv.width!==W||_darkCv.height!==H){_darkCv.width=W;_darkCv.height=H;}
  const g=_darkCv.getContext('2d');
  g.globalCompositeOperation='source-over';
  g.clearRect(0,0,W,H);
  g.fillStyle=perf.quality==='baixa'?'rgba(2,3,10,.86)':'rgba(2,3,10,.91)';
  g.fillRect(0,0,W,H);
  g.globalCompositeOperation='destination-out';
  const hole=(x,y,r,alpha)=>{
    const gr=g.createRadialGradient(x,y,r*0.25,x,y,r);
    gr.addColorStop(0,'rgba(0,0,0,'+alpha+')');
    gr.addColorStop(0.72,'rgba(0,0,0,'+(alpha*0.82)+')');
    gr.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,6.29);g.fill();};
  {const q=S(mine.cart);hole(q.x,q.y,mine.plan.lightRadius,1);}
  for(const f of mine.flares){const q=S(f);hole(q.x,q.y,f.r,0.96);}
  {const q=S(P);hole(q.x,q.y,118,0.5);} /* luz pessoal fraca, não segura o stack */
  ctx.drawImage(_darkCv,0,0);
}


/* 6A desenho: sala atual (círculo + pilares), salas vizinhas apagadas,
   baú no centro e portal da Alva na entrada. */
function drawTempleRun(S,label){
  if(!templeRun)return;const t=templeRun;
  t.plan.rooms.forEach((room,i)=>{
    const c=templeRoomCenter(i),p=S(c);
    if(p.x<-620||p.y<-620||p.x>W+620||p.y>H+620)return;
    const active=i===t.roomIdx,cleared=i<t.roomsCleared;
    ctx.fillStyle=active?'rgba(30,20,8,.55)':'rgba(10,8,14,.5)';
    ctx.strokeStyle=active?room.color:cleared?'rgba(127,224,138,.6)':'rgba(120,100,70,.45)';
    ctx.lineWidth=active?3.4:2;
    ctx.beginPath();ctx.ellipse(p.x,p.y,430,330,0,0,6.29);ctx.fill();ctx.stroke();
    ctx.strokeStyle=active?room.color:'rgba(120,100,70,.3)';
    ctx.lineWidth=1.4;ctx.globalAlpha=.6;
    ctx.beginPath();ctx.ellipse(p.x,p.y,392,298,0,0,6.29);ctx.stroke();
    ctx.globalAlpha=1;
    for(let k=0;k<8;k++){const a=k/8*6.283;
      const px=p.x+Math.cos(a)*430,py=p.y+Math.sin(a)*330;
      ctx.fillStyle='#2a2114';ctx.strokeStyle=active?room.color:'#5a4a2a';
      ctx.lineWidth=2;ctx.fillRect(px-11,py-52,22,62);ctx.strokeRect(px-11,py-52,22,62);
      ctx.fillStyle=active?room.color:'#8a7a5a';
      ctx.beginPath();ctx.arc(px,py-58,5+Math.sin(time*4+k)*1.4,0,6.29);ctx.fill();}
    if(perf.glow!==false&&active){ctx.globalCompositeOperation='lighter';
      ctx.drawImage(glowSprite(room.color),p.x-110,p.y-150,220,220);
      ctx.globalCompositeOperation='source-over';}
    ctx.font='34px serif';ctx.textAlign='center';
    ctx.globalAlpha=active?1:.55;
    ctx.fillText(cleared?'🧰':room.icon,p.x,p.y-64+Math.sin(time*2.6+i)*3);
    ctx.globalAlpha=1;
    label(p.x,p.y+292,(cleared?'✓ ':'')+room.icon+' '+room.name
      +' · tier '+'I II III'.split(' ')[room.tier-1]
      +(active&&t.phase==='room'?' · '+t.kills+'/'+room.quota+' + arquiteto'
        :active&&t.phase==='omnitect'?' · OMNITECTOR'
        :active&&t.phase==='advance'?' · avance →':''),
      active?room.color:cleared?'#7fe08a':'#9a8a68');});
  const start=S({x:-340,y:0});
  if(start.x>-160&&start.x<W+160&&start.y>-200&&start.y<H+200){
    ctx.strokeStyle='#ffb03c';ctx.lineWidth=4;ctx.globalAlpha=.9;
    ctx.beginPath();ctx.ellipse(start.x,start.y-40,30,48,Math.sin(time*2)*0.15,0,6.29);ctx.stroke();
    ctx.globalAlpha=1;label(start.x,start.y+34,'🌀 portal da Alva','#ffb03c');}
}
/* 9A desenho: corredor, portas, baús, alvo, portal e o ladino. */
function drawHeistRun(S,label){
  if(!heistRun)return;const h=heistRun,plan=h.plan;
  const a=S({x:-260,y:-340}),b=S({x:plan.targetX+320,y:340});
  if(b.x>-80&&a.x<W+80){
    ctx.fillStyle='rgba(16,10,26,.62)';
    ctx.fillRect(a.x,a.y,b.x-a.x,b.y-a.y);
    ctx.strokeStyle=h.lockdownT!=null?'rgba(255,60,90,.85)':'rgba(201,160,255,.55)';
    ctx.lineWidth=3.4;
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,a.y);
    ctx.moveTo(a.x,b.y);ctx.lineTo(b.x,b.y);ctx.stroke();
    ctx.strokeStyle='rgba(201,160,255,.18)';ctx.lineWidth=2;ctx.setLineDash([26,20]);
    ctx.beginPath();const mid=S({x:-260,y:0});
    ctx.moveTo(a.x,mid.y);ctx.lineTo(b.x,mid.y);ctx.stroke();ctx.setLineDash([]);}
  /* portal de fuga */
  {const p=S({x:0,y:0});
   if(p.x>-180&&p.x<W+180&&p.y>-220&&p.y<H+220){
     const col=h.phase==='escape'?'#7fe0c8':'#5a7a72';
     if(perf.glow!==false){ctx.globalCompositeOperation='lighter';
       ctx.drawImage(glowSprite(col),p.x-80,p.y-120,160,160);
       ctx.globalCompositeOperation='source-over';}
     ctx.strokeStyle=col;ctx.lineWidth=5;
     ctx.beginPath();ctx.ellipse(p.x,p.y-44,34,54,Math.sin(time*2.2)*0.16,0,6.29);ctx.stroke();
     label(p.x,p.y+38,h.phase==='escape'?'🌀 FUJA POR AQUI!':'🌀 portal de fuga',col);}}
  /* portas */
  plan.doors.forEach((dx,i)=>{
    const p=S({x:dx,y:0});
    if(p.x<-120||p.x>W+120)return;
    const open=h.doorsOpen[i],current=i===h.doorIdx&&!open;
    ctx.fillStyle=open?'rgba(40,60,40,.35)':'#241a33';
    ctx.strokeStyle=open?'rgba(127,224,138,.6)':current?'#c9a0ff':'#5a4a7a';
    ctx.lineWidth=current?3.4:2.2;
    if(!open){ctx.fillRect(p.x-13,p.y-340,26,680);ctx.strokeRect(p.x-13,p.y-340,26,680);
      ctx.font='26px serif';ctx.textAlign='center';ctx.fillText('🚪',p.x,p.y-64);
      if(current){const pct=Math.round((1-h.doorT/plan.doorTime)*100);
        label(p.x,p.y+70,'🔓 '+plan.rogue.name+' abrindo… '+pct+'% (fique perto)','#e2d4ff');}}
    else label(p.x,p.y-356,'✓ porta '+(i+1)+' aberta','rgba(127,224,138,.85)');});
  /* baús laterais */
  for(const cache of h.caches){
    const p=S(cache);
    if(p.x<-100||p.x>W+100||p.y<-140||p.y>H+140)continue;
    if(perf.glow!==false&&!cache.open){ctx.globalCompositeOperation='lighter';
      ctx.drawImage(glowSprite('#ffd94d'),p.x-44,p.y-70,88,88);
      ctx.globalCompositeOperation='source-over';}
    ctx.font='28px serif';ctx.textAlign='center';ctx.globalAlpha=cache.open?.45:1;
    ctx.fillText(cache.open?'📭':'🧰',p.x,p.y+Math.sin(time*3+cache.x)*2);
    ctx.globalAlpha=1;
    if(!cache.open)label(p.x,p.y+30,cache.rich?'baú rico (fique perto)':'baú de saque','#ffd94d');}
  /* alvo */
  if(!h.grabbed){const p=S({x:plan.targetX,y:0});
    if(p.x>-200&&p.x<W+200&&p.y>-240&&p.y<H+240){
      const target=HEIST_TARGET_MAP[plan.contract.target];
      if(perf.glow!==false){ctx.globalCompositeOperation='lighter';
        ctx.drawImage(glowSprite('#ffd94d'),p.x-105,p.y-150,210,210);
        ctx.globalCompositeOperation='source-over';}
      ctx.fillStyle='#2a2114';ctx.strokeStyle='#ffd94d';ctx.lineWidth=2.6;
      ctx.fillRect(p.x-42,p.y-16,84,30);ctx.strokeRect(p.x-42,p.y-16,84,30);
      ctx.font='40px serif';ctx.textAlign='center';
      ctx.fillText(target.icon,p.x,p.y-34+Math.sin(time*3)*4);
      label(p.x,p.y+42,'🎯 '+target.name
        +(h.phase==='grab'?' · pegando '+Math.round((1-h.grabT/plan.grabTime)*100)+'%':' (fique perto)'),
        '#ffd94d');}}
  /* ladino */
  {const p=S(h.roguePos);
   ctx.fillStyle='rgba(0,0,0,.5)';
   ctx.beginPath();ctx.ellipse(p.x,p.y+16,24,8,0,0,6.29);ctx.fill();
   ctx.fillStyle='#1c1428';ctx.strokeStyle=plan.rogue.color;ctx.lineWidth=2.4;
   ctx.beginPath();ctx.arc(p.x,p.y-18,17,0,6.29);ctx.fill();ctx.stroke();
   ctx.font='22px serif';ctx.textAlign='center';
   ctx.fillText(SPECIALTIES[plan.specialty].icon,p.x,p.y-10);
   label(p.x,p.y+34,plan.rogue.name,plan.rogue.color);}
}

/* 17A desenho: salas visitadas/atual em sequência, fonte/mercador/
   trono com ícone próprio e o baú do pendente no centro da sala. */
function drawSanctumRun(S,label){
  if(!sanctumRun)return;const s=sanctumRun;
  for(const v of s.visited){
    const def=SANCTUM_ROOM_MAP[v.type];
    const c=sanctumRoomCenter(v.step),p=S(c);
    if(p.x<-620||p.y<-620||p.x>W+620||p.y>H+620)continue;
    const active=s.plan&&v.step===s.plan.step&&s.phase!=='loot';
    ctx.fillStyle=active?'rgba(34,16,26,.55)':'rgba(10,8,14,.5)';
    ctx.strokeStyle=active?def.color:'rgba(140,110,130,.45)';
    ctx.lineWidth=active?3.4:2;
    ctx.beginPath();ctx.ellipse(p.x,p.y,430,330,0,0,6.29);ctx.fill();ctx.stroke();
    ctx.strokeStyle=active?def.color:'rgba(140,110,130,.3)';
    ctx.lineWidth=1.4;ctx.globalAlpha=.6;
    ctx.beginPath();ctx.ellipse(p.x,p.y,392,298,0,0,6.29);ctx.stroke();
    ctx.globalAlpha=1;
    for(let k=0;k<8;k++){const a=k/8*6.283;
      const px=p.x+Math.cos(a)*430,py=p.y+Math.sin(a)*330;
      ctx.fillStyle='#22141e';ctx.strokeStyle=active?def.color:'#5a3a4a';
      ctx.lineWidth=2;ctx.fillRect(px-11,py-52,22,62);ctx.strokeRect(px-11,py-52,22,62);
      ctx.fillStyle=active?def.color:'#8a6a7a';
      ctx.beginPath();ctx.arc(px,py-58,5+Math.sin(time*4+k)*1.4,0,6.29);ctx.fill();}
    if(perf.glow!==false&&active){ctx.globalCompositeOperation='lighter';
      ctx.drawImage(glowSprite(def.color),p.x-110,p.y-150,220,220);
      ctx.globalCompositeOperation='source-over';}
    ctx.font='34px serif';ctx.textAlign='center';
    ctx.globalAlpha=active?1:.55;
    ctx.fillText(active?def.icon:'✓',p.x,p.y-64+Math.sin(time*2.6+v.step)*3);
    ctx.globalAlpha=1;
    label(p.x,p.y+292,def.icon+' '+def.name+' · andar '+v.floor
      +' sala '+(v.roomIdx+1)
      +(active&&s.plan&&s.plan.quota?' · '+s.kills+'/'+s.plan.quota:'')
      +(active&&s.phase==='fountain'?' · restaurando resolve…':''),
      active?def.color:'#9a8a94');}
  /* baú do pendente flutuando perto do jogador */
  if(s.pending.length&&P){const p=S({x:P.x+64,y:P.y-72});
    if(perf.glow!==false){ctx.globalCompositeOperation='lighter';
      ctx.drawImage(glowSprite('#ffd94d'),p.x-40,p.y-40,80,80);
      ctx.globalCompositeOperation='source-over';}
    ctx.font='26px serif';ctx.textAlign='center';
    ctx.fillText('🧰',p.x,p.y+Math.sin(time*3)*3);
    label(p.x,p.y+26,'pendente ×'+s.pending.length,'#ffd94d');}
}
function drawEvents(S){
  const label=(x,y,text,color)=>{
    ctx.font='bold 13px Georgia';ctx.textAlign='center';
    const w=ctx.measureText(text).width+16;
    ctx.fillStyle='rgba(5,5,8,.82)';ctx.fillRect(x-w/2,y-11,w,19);
    ctx.strokeStyle=color;ctx.lineWidth=1.4;ctx.strokeRect(x-w/2,y-11,w,19);
    ctx.fillStyle=color;ctx.fillText(text,x,y+3);};
  const beam=(p,color,h)=>{
    if(perf.glow!==false){ctx.globalCompositeOperation='lighter';
      ctx.drawImage(glowSprite(color),p.x-52,p.y-h-30,104,104);
      ctx.globalCompositeOperation='source-over';}
    ctx.fillStyle=color;ctx.globalAlpha=.20;
    ctx.fillRect(p.x-3,p.y-h,6,h);ctx.globalAlpha=1;
    ctx.strokeStyle=color;ctx.lineWidth=2.4;ctx.globalAlpha=.85;
    ctx.beginPath();ctx.ellipse(p.x,p.y+8,44+Math.sin(time*4)*4,15,0,0,6.29);
    ctx.stroke();ctx.globalAlpha=1;};
  drawBlight(S,label); // 3A/3B veias/bomba/torres (embaixo)
  drawOnda4(S,label,beam); // 4A círculo · 12A fenda · 24A portal
  drawOnda5(S,label,beam); // 10A grove · 15A névoa · 14A/11B nomeados
  drawOnda6(S,label,beam); // 2B veia · 9B baú · 26B tile/wisps · nomeados
  drawMine(S,label); // 2A trilho/carrinho/nó/flares
  drawTempleRun(S,label); // 6A salas/arquitetos
  drawHeistRun(S,label); // 9A corredor/portas/alvo/portal
  drawSanctumRun(S,label); // 17A salas/resolve/pendente
  // círculo do ritual (embaixo de tudo do evento)
  if(ritual){const p=S(ritual);
    ctx.fillStyle='rgba(255,60,30,.07)';
    ctx.beginPath();ctx.ellipse(p.x,p.y,RITUAL_RADIUS,RITUAL_RADIUS*0.78,0,0,6.29);ctx.fill();
    ctx.strokeStyle='#ff5a3c';ctx.lineWidth=3.4;ctx.globalAlpha=.9;
    ctx.beginPath();ctx.ellipse(p.x,p.y,RITUAL_RADIUS,RITUAL_RADIUS*0.78,0,0,6.29);ctx.stroke();
    ctx.strokeStyle='rgba(255,154,122,.6)';ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(p.x,p.y,RITUAL_RADIUS*0.94,RITUAL_RADIUS*0.73,0,0,6.29);ctx.stroke();
    ctx.globalAlpha=1;ctx.fillStyle='#ff9a7a';ctx.font='15px serif';ctx.textAlign='center';
    for(let i=0;i<12;i++){const a=time*0.35+i/12*6.28; // runas girando na borda
      ctx.fillText('🕯',p.x+Math.cos(a)*RITUAL_RADIUS,p.y+Math.sin(a)*RITUAL_RADIUS*0.78);}
    label(p.x,p.y-RITUAL_RADIUS*0.78-16,
      '🕯 RITUAL · tributo '+ritual.tribute+' · '+Math.ceil(ritual.t)+'s','#ff9a7a');}
  if(ultimatum){const p=S(ultimatum),R=ultRadius();
    ctx.fillStyle='rgba(255,60,90,.07)';
    ctx.beginPath();ctx.ellipse(p.x,p.y,R,R*0.78,0,0,6.29);ctx.fill();
    ctx.strokeStyle='#ff3c5a';ctx.lineWidth=3.4;ctx.globalAlpha=.92;
    ctx.beginPath();ctx.ellipse(p.x,p.y,R,R*0.78,0,0,6.29);ctx.stroke();
    ctx.strokeStyle='rgba(255,138,160,.55)';ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(p.x,p.y,R*0.94,R*0.73,0,0,6.29);ctx.stroke();
    ctx.globalAlpha=1;ctx.font='15px serif';ctx.textAlign='center';
    for(let i=0;i<10;i++){const a=-time*0.3+i/10*6.28;
      ctx.fillText('🔺',p.x+Math.cos(a)*R,p.y+Math.sin(a)*R*0.78);}
    if(ultFxCache.blades)for(let i=0;i<3;i++){const a=ultimatum.bladeAng+i/3*6.283;
      const bx=p.x+Math.cos(a)*R*0.62,by=p.y+Math.sin(a)*R*0.62*0.78;
      ctx.save();ctx.translate(bx,by);ctx.rotate(time*14+i);
      ctx.fillStyle='#d8dee8';ctx.beginPath();
      for(let k=0;k<4;k++){ctx.rotate(1.57);ctx.moveTo(0,0);ctx.lineTo(22,-5);ctx.lineTo(22,5);}
      ctx.fill();ctx.restore();}
    const obj=ultimatum.objective;
    const prog=obj.kind==='slay'?ultimatum.kills+'/'+obj.quota+' marcados'
      :obj.kind==='circle'?Math.floor(ultimatum.progress)+'/'+obj.quota+'s dentro'
      :Math.ceil(ultimatum.t)+'s';
    label(p.x,p.y-R*0.78-16,'🔺 TRIAL rodada '+ultimatum.round+'/'+ULTIMATUM_ROUNDS
      +' · '+obj.label+' · '+prog+' · acumulado '+ultimatum.accumulated.length,'#ff8aa0');}
  if(legion){const p=S(legion);
    beam(p,'#d8b13c',150);
    ctx.fillStyle='#3a3428';ctx.strokeStyle='#d8b13c';ctx.lineWidth=2.6;
    ctx.beginPath();ctx.moveTo(p.x-20,p.y+10);ctx.lineTo(p.x-12,p.y-92);
    ctx.lineTo(p.x+12,p.y-92);ctx.lineTo(p.x+20,p.y+10);ctx.closePath();
    ctx.fill();ctx.stroke();
    ctx.font='26px serif';ctx.textAlign='center';ctx.fillText('🗿',p.x,p.y-46);
    label(p.x,p.y+30,'🗿 LEGIÃO · quebre! '+Math.ceil(legion.t)+'s · '
      +legion.broken+'/'+legion.total+' quebrados','#f3d27a');}
  for(const obj of evObjects){const p=S(obj);
    if(p.x<-140||p.y<-160||p.x>W+140||p.y>H+140)continue;
    const bob=Math.sin(time*3+obj.seed)*4;
    if(obj.kind==='shrine'){const sh=obj.shrine;beam(p,sh.color,120);
      ctx.fillStyle='#2a2438';ctx.strokeStyle=sh.color;ctx.lineWidth=2;
      ctx.fillRect(p.x-30,p.y-8,60,16);ctx.strokeRect(p.x-30,p.y-8,60,16);
      ctx.fillRect(p.x-24,p.y-62,10,54);ctx.fillRect(p.x+14,p.y-62,10,54);
      ctx.fillRect(p.x-32,p.y-74,64,12);ctx.strokeRect(p.x-32,p.y-74,64,12);
      ctx.font='30px serif';ctx.textAlign='center';ctx.fillText(sh.icon,p.x,p.y-30+bob);
      label(p.x,p.y+26,sh.name+' — encoste',sh.color);}
    else if(obj.kind==='strongbox'){const info=strongboxInfo(obj.box);
      const rc=obj.box.rarity==='rare'?'#f3d27a':obj.box.rarity==='magic'?'#7fb2ff':'#c8bfa8';
      beam(p,rc,105);
      ctx.fillStyle='#3a2a18';ctx.strokeStyle=rc;ctx.lineWidth=2.6;
      ctx.fillRect(p.x-34,p.y-30,68,38);ctx.strokeRect(p.x-34,p.y-30,68,38);
      ctx.fillStyle='#543d20';ctx.beginPath(); // tampa abaulada
      ctx.moveTo(p.x-34,p.y-30);ctx.quadraticCurveTo(p.x,p.y-58,p.x+34,p.y-30);
      ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle=rc;ctx.fillRect(p.x-5,p.y-34,10,16); // fechadura
      ctx.font='20px serif';ctx.textAlign='center';ctx.fillText(info.type.icon,p.x,p.y-44+bob);
      label(p.x,p.y+26,info.type.name+' ('+info.rarityLabel+')',rc);
      if(info.mods.length)label(p.x,p.y+48,info.mods.map(m=>m.name).join(' · '),'#e8a49a');}
    else if(obj.kind==='essence'){const col=obj.essence.color;beam(p,col,130);
      ctx.globalAlpha=.88;ctx.fillStyle=col;ctx.strokeStyle='#eafff8';ctx.lineWidth=1.8;
      ctx.beginPath(); // cristal pontudo com monstro dentro
      ctx.moveTo(p.x,p.y-96+bob);ctx.lineTo(p.x+30,p.y-40);ctx.lineTo(p.x+20,p.y+8);
      ctx.lineTo(p.x-20,p.y+8);ctx.lineTo(p.x-30,p.y-40);ctx.closePath();
      ctx.fill();ctx.stroke();ctx.globalAlpha=1;
      ctx.font='30px serif';ctx.textAlign='center';ctx.fillText('👹',p.x,p.y-26+bob*0.5);
      label(p.x,p.y+28,'💎 '+obj.essence.name+' — encoste pra quebrar',col);}
    else if(obj.kind==='legion'){beam(p,'#d8b13c',140);
      ctx.fillStyle='#3a3428';ctx.strokeStyle='#d8b13c';ctx.lineWidth=2.6;
      ctx.beginPath();ctx.moveTo(p.x-20,p.y+10);ctx.lineTo(p.x-12,p.y-92);
      ctx.lineTo(p.x+12,p.y-92);ctx.lineTo(p.x+20,p.y+10);ctx.closePath();
      ctx.fill();ctx.stroke();
      ctx.font='26px serif';ctx.textAlign='center';ctx.fillText('🗿',p.x,p.y-46+bob);
      label(p.x,p.y+28,'Monólito da Legião — encoste pra congelar os exércitos','#f3d27a');}
    else if(obj.kind==='ultimatum'){beam(p,'#ff3c5a',125);
      ctx.strokeStyle='#ff3c5a';ctx.lineWidth=3;ctx.globalAlpha=.85;
      ctx.beginPath();ctx.ellipse(p.x,p.y,120,94,0,0,6.29);ctx.stroke();ctx.globalAlpha=1;
      ctx.fillStyle='#33202a';ctx.strokeStyle='#ff3c5a';ctx.lineWidth=2.2;
      ctx.beginPath();ctx.moveTo(p.x,p.y-72+bob);ctx.lineTo(p.x+30,p.y-14);
      ctx.lineTo(p.x-30,p.y-14);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.font='24px serif';ctx.textAlign='center';ctx.fillText('🔺',p.x,p.y-30+bob);
      label(p.x,p.y+28,'Círculo do Ultimato — encoste pra começar o trial','#ff8aa0');}
    else if(obj.kind==='blight'){beam(p,'#9fe870',130);
      ctx.fillStyle='#3a2f1c';ctx.strokeStyle='#c9a227';ctx.lineWidth=2.6;
      ctx.beginPath();ctx.moveTo(p.x-34,p.y+12);ctx.lineTo(p.x-27,p.y-46);
      ctx.lineTo(p.x+27,p.y-46);ctx.lineTo(p.x+34,p.y+12);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='#2c5a1e';ctx.strokeStyle='#9fe870';ctx.lineWidth=2.4;
      ctx.beginPath();ctx.ellipse(p.x,p.y-62,24,27,0,0,6.29);ctx.fill();ctx.stroke();
      ctx.font='28px serif';ctx.textAlign='center';ctx.fillText('🍄',p.x,p.y-96+bob);
      ctx.font='32px serif';ctx.fillText('🧕',p.x+58,p.y+8);
      label(p.x,p.y+28,'Bomba de Cassia — encoste pra defender das veias da praga','#c9f27a');}
    else if(obj.kind==='breach'){const col=obj.breachType.color;beam(p,col,135);
      ctx.strokeStyle=col;ctx.lineWidth=3;ctx.globalAlpha=.85;
      ctx.beginPath();ctx.ellipse(p.x,p.y,105,82,0,0,6.29);ctx.stroke();ctx.globalAlpha=1;
      ctx.font='44px serif';ctx.textAlign='center';
      ctx.fillText('🖐',p.x,p.y-18+bob);
      label(p.x,p.y+28,'Mão da Fenda de '+obj.breachType.lord+' — encoste pra abrir o círculo',col);}
    else if(obj.kind==='abyss'){beam(p,'#7fe08a',120);
      ctx.fillStyle='#0c1a08';ctx.strokeStyle='#7fe08a';ctx.lineWidth=3;
      ctx.beginPath();ctx.ellipse(p.x,p.y,52,30,obj.seed,0,6.29);ctx.fill();ctx.stroke();
      ctx.font='30px serif';ctx.textAlign='center';ctx.fillText('🕳',p.x,p.y-30+bob);
      label(p.x,p.y+36,'Fenda do Abismo — encoste pra acordar e seguir','#7fe08a');}
    else if(obj.kind==='harvest'){beam(p,'#ffd94d',120);
      ctx.font='36px serif';ctx.textAlign='center';
      ctx.fillText('🌱',p.x,p.y-24+bob);
      label(p.x,p.y+28,'Sacred Grove — encoste num canteiro pra colher','#ffd94d');}
    else if(obj.kind==='delirium'){beam(p,'#d8dee8',135);
      ctx.strokeStyle='#d8dee8';ctx.lineWidth=3;ctx.globalAlpha=.85;
      ctx.beginPath();ctx.ellipse(p.x,p.y,105,82,0,0,6.29);ctx.stroke();ctx.globalAlpha=1;
      ctx.fillStyle='#232a36';ctx.strokeStyle='#d8dee8';ctx.lineWidth=2.6;
      ctx.beginPath();ctx.ellipse(p.x,p.y-46+bob,30,44,0,0,6.29);ctx.fill();ctx.stroke();
      ctx.fillStyle='rgba(216,222,232,.5)';
      ctx.beginPath();ctx.ellipse(p.x-8,p.y-58+bob,12,24,-0.4,0,6.29);ctx.fill();
      ctx.font='26px serif';ctx.textAlign='center';ctx.fillText('🪞',p.x,p.y-104+bob);
      label(p.x,p.y+28,'Espelho de Delirium — encoste pra entrar na névoa','#d8dee8');}
    else if(obj.kind==='metamorph'){beam(p,'#7fe08a',130);
      ctx.fillStyle='#14261a';ctx.strokeStyle='#7fe08a';ctx.lineWidth=2.8;
      ctx.fillRect(p.x-30,p.y-84+bob*0.4,60,92);ctx.strokeRect(p.x-30,p.y-84+bob*0.4,60,92);
      ctx.fillStyle='rgba(127,224,138,.4)';
      ctx.fillRect(p.x-24,p.y-52+bob*0.4,48,54);
      ctx.font='30px serif';ctx.textAlign='center';ctx.fillText('🧪',p.x,p.y-96+bob);
      const have=Object.values(organCounts(cur())).reduce((a,v)=>a+v,0);
      label(p.x,p.y+28,'Tanque de Tane — monte o Metamorph (partes: '+have+')','#a8e6a1');}
    else if(obj.kind==='delve'){beam(p,'#7fd8ff',125);
      ctx.fillStyle='#16303e';ctx.strokeStyle='#7fd8ff';ctx.lineWidth=2.6;
      ctx.beginPath();ctx.moveTo(p.x,p.y-82+bob);ctx.lineTo(p.x+34,p.y-16);
      ctx.lineTo(p.x+22,p.y+12);ctx.lineTo(p.x-22,p.y+12);ctx.lineTo(p.x-34,p.y-16);
      ctx.closePath();ctx.fill();ctx.stroke();
      ctx.font='32px serif';ctx.textAlign='center';ctx.fillText('💠',p.x,p.y-28+bob);
      label(p.x,p.y+28,'Veia de Azurita — encoste pra expor e defender','#a8e6ff');}
    else if(obj.kind==='incursion'){const col=obj.architect.color;beam(p,col,130);
      ctx.strokeStyle=col;ctx.lineWidth=3.4;ctx.globalAlpha=.9;
      ctx.beginPath();ctx.ellipse(p.x,p.y-44+bob,34,52,0,0,6.29);ctx.stroke();
      ctx.globalAlpha=.45;ctx.beginPath();ctx.ellipse(p.x,p.y-44+bob,20,38,0,0,6.29);ctx.stroke();
      ctx.globalAlpha=1;ctx.font='30px serif';ctx.textAlign='center';
      ctx.fillText('🌀',p.x,p.y-104+bob);
      label(p.x,p.y+28,'Portal da Alva: '+obj.architect.room+' — encoste pra entrar',col);}
    else if(obj.kind==='heist'){beam(p,'#c9a0ff',115);
      ctx.fillStyle='#2a1e3a';ctx.strokeStyle='#c9a0ff';ctx.lineWidth=2.8;
      ctx.fillRect(p.x-36,p.y-32,72,42);ctx.strokeRect(p.x-36,p.y-32,72,42);
      ctx.fillStyle='#c9a0ff';ctx.fillRect(p.x-6,p.y-36,12,18);
      ctx.font='28px serif';ctx.textAlign='center';ctx.fillText('🔐',p.x,p.y-50+bob);
      label(p.x,p.y+28,'Baú de Heist — encoste pra destrancar (alarme!)','#e2d4ff');}
    else if(obj.kind==='necropolis'){const col=obj.soul.color;beam(p,col,120);
      ctx.font='42px serif';ctx.textAlign='center';ctx.fillText('🏮',p.x,p.y-30+bob);
      ctx.font='24px serif';ctx.fillText(obj.soul.icon,p.x,p.y-78+bob);
      label(p.x,p.y+28,'Lanterna de Arimor: '+obj.soul.name+' — encoste',col);}
    else if(obj.kind==='mercenary'){const col=obj.mercenary.color;beam(p,col,115);
      ctx.font='44px serif';ctx.textAlign='center';ctx.fillText('🧍',p.x,p.y-16+bob);
      ctx.font='26px serif';ctx.fillText('🤝',p.x,p.y-84+bob);
      label(p.x,p.y+28,obj.mercenary.name+' ('+obj.mercenary.skill+') — encoste pra recrutar',col);}
    else if(obj.kind==='affliction'){beam(p,'#c9f2ff',120);
      ctx.font='30px serif';ctx.textAlign='center';
      WISP_TYPES.forEach((w,i)=>ctx.fillText(w.icon,
        p.x+(i-1)*38,p.y-40+bob*(i%2?1:-1)));
      label(p.x,p.y+28,'Wisps da Wildwood — encoste pra eles te seguirem','#c9f2ff');}
    else if(obj.kind==='kalandra'){beam(p,'#a8e6ff',130);
      ctx.strokeStyle='#a8e6ff';ctx.lineWidth=3;ctx.globalAlpha=.85;
      ctx.beginPath();ctx.ellipse(p.x,p.y,110,86,0,0,6.29);ctx.stroke();ctx.globalAlpha=1;
      ctx.font='42px serif';ctx.textAlign='center';ctx.fillText('🪩',p.x,p.y-22+bob);
      label(p.x,p.y+28,'Tile Espelhado de Kalandra — loot dobrado dentro','#c9f2ff');}
    else if(obj.kind==='crucible'){beam(p,'#ff7a2a',125);
      ctx.fillStyle='#332016';ctx.strokeStyle='#ff7a2a';ctx.lineWidth=2.8;
      ctx.fillRect(p.x-34,p.y-44,68,54);ctx.strokeRect(p.x-34,p.y-44,68,54);
      ctx.font='36px serif';ctx.textAlign='center';ctx.fillText('🔥',p.x,p.y-58+bob);
      label(p.x,p.y+28,'Forja do Crucible — encoste pra acordar o guardião','#ff9a5c');}
    else if(obj.kind==='synthesis'){beam(p,'#7fe0c8',125);
      ctx.strokeStyle='#7fe0c8';ctx.lineWidth=2.8;
      ctx.beginPath();ctx.moveTo(p.x,p.y-88+bob);ctx.lineTo(p.x+36,p.y-24);
      ctx.lineTo(p.x,p.y+12);ctx.lineTo(p.x-36,p.y-24);ctx.closePath();ctx.stroke();
      ctx.font='32px serif';ctx.textAlign='center';ctx.fillText('🧩',p.x,p.y-36+bob);
      label(p.x,p.y+28,'Fragmento de Memória — encoste pra sintetizar','#7fe0c8');}
    else if(obj.kind==='ritual'){beam(p,'#ff5a3c',115);
      ctx.fillStyle='#33202a';ctx.strokeStyle='#ff5a3c';ctx.lineWidth=2.2;
      ctx.fillRect(p.x-26,p.y-34,52,42);ctx.strokeRect(p.x-26,p.y-34,52,42);
      ctx.font='30px serif';ctx.textAlign='center';
      ctx.fillText('🕯',p.x-16,p.y-40+bob);ctx.fillText('🕯',p.x+16,p.y-40-bob);
      ctx.fillStyle='#ff9a7a';ctx.font='bold 17px Georgia';ctx.fillText('☠',p.x,p.y-8);
      label(p.x,p.y+28,'Altar do Ritual — encoste pra começar','#ff9a7a');}
  }
  if(spirit){const p=S(spirit);
    if(p.x>-120&&p.y>-140&&p.x<W+120&&p.y<H+120){
      const bob=Math.sin(time*5+spirit.seed)*6;
      if(perf.glow!==false){ctx.globalCompositeOperation='lighter';
        ctx.drawImage(glowSprite('#ffd94d'),p.x-46,p.y-86+bob,92,92);
        ctx.globalCompositeOperation='source-over';}
      ctx.font='44px serif';ctx.textAlign='center';
      ctx.globalAlpha=.92;ctx.fillText('👻',p.x,p.y-26+bob);ctx.globalAlpha=1;
      label(p.x,p.y+22,spirit.name+' ('+Math.ceil(spirit.life)+'s)','#ffd94d');}}
  // setas na borda pros eventos fora da tela
  const arrows=[];
  for(const o of evObjects)arrows.push({x:o.x,y:o.y,
    icon:o.kind==='shrine'?o.shrine.icon:EVENT_META[o.kind].icon,
    color:o.kind==='shrine'?o.shrine.color:o.kind==='essence'?o.essence.color:EVENT_META[o.kind].color});
  if(spirit)arrows.push({x:spirit.x,y:spirit.y,icon:'👻',color:'#ffd94d'});
  if(ritual)arrows.push({x:ritual.x,y:ritual.y,icon:'🕯',color:'#ff5a3c'});
  if(ultimatum)arrows.push({x:ultimatum.x,y:ultimatum.y,icon:'🔺',color:'#ff3c5a'});
  if(legion)arrows.push({x:legion.x,y:legion.y,icon:'🗿',color:'#d8b13c'});
  if(blight)arrows.push({x:blight.x,y:blight.y,icon:'🍄',color:'#9fe870'});
  if(breach)arrows.push({x:breach.x,y:breach.y,icon:'🖐',color:breach.type.color});
  if(abyss)arrows.push({x:abyss.x,y:abyss.y,icon:'🕳',color:'#7fe08a'});
  if(harbinger)arrows.push({x:harbinger.e.x,y:harbinger.e.y,icon:'🛸',color:'#7fd8ff'});
  if(rogue)arrows.push({x:rogue.e.x,y:rogue.e.y,icon:'🗡',color:rogue.e.color});
  if(beyond.portal)arrows.push({x:beyond.portal.x,y:beyond.portal.y,icon:'👹',color:'#ff5a3c'});
  if(harvest)arrows.push({x:harvest.x,y:harvest.y,icon:'🌱',color:'#ffd94d'});
  if(delirium)arrows.push({x:delirium.x,y:delirium.y,icon:'🪞',color:'#d8dee8'});
  if(metamorph)arrows.push({x:metamorph.e.x,y:metamorph.e.y,icon:'🧪',color:'#7fe08a'});
  if(betrayal)arrows.push({x:betrayal.e.x,y:betrayal.e.y,icon:'🎭',color:betrayal.member.color});
  if(delve)arrows.push({x:delve.x,y:delve.y,icon:'⛏',color:'#7fd8ff'});
  if(incursion)arrows.push({x:incursion.e.x,y:incursion.e.y,icon:'🌀',color:incursion.arch.color});
  if(heist)arrows.push({x:heist.x,y:heist.y,icon:'🔓',color:'#c9a0ff'});
  if(bestiary)arrows.push({x:bestiary.e.x,y:bestiary.e.y,icon:'🕸',color:bestiary.beast.color});
  if(kalandra)arrows.push({x:kalandra.x,y:kalandra.y,icon:'🪩',color:'#a8e6ff'});
  if(crucible)arrows.push({x:crucible.e.x,y:crucible.e.y,icon:'🔥',color:'#ff7a2a'});
  if(synthesis)arrows.push({x:synthesis.e.x,y:synthesis.e.y,icon:'🧩',color:'#7fe0c8'});
  if(templeRun&&templeRun.phase==='advance')
    arrows.push({...templeRoomCenter(templeRun.roomIdx+1),
      icon:templeRun.plan.rooms[templeRun.roomIdx+1].icon,
      color:templeRun.plan.rooms[templeRun.roomIdx+1].color});
  if(heistRun&&heistRun.phase==='escape')
    arrows.push({x:0,y:0,icon:'🌀',color:'#7fe0c8'});
  else if(heistRun&&!heistRun.grabbed)
    arrows.push({x:heistRun.plan.targetX,y:0,icon:'🎯',color:'#ffd94d'});
  for(const a of arrows){const p=S(a);
    if(p.x>50&&p.x<W-50&&p.y>50&&p.y<H-50)continue;
    const cx=clamp(p.x,44,W-44),cy=clamp(p.y,64,H-64);
    const ang=Math.atan2(p.y-H/2,p.x-W/2);
    ctx.save();ctx.translate(cx,cy);ctx.rotate(ang);
    ctx.fillStyle=a.color;ctx.beginPath();
    ctx.moveTo(20,0);ctx.lineTo(4,-9);ctx.lineTo(4,9);ctx.closePath();ctx.fill();
    ctx.restore();
    ctx.font='19px serif';ctx.textAlign='center';ctx.fillText(a.icon,cx,cy+22);}
}

function bossChoice(){
  mode='bosschoice';const ch=cur();const xp=xpProgress(ch);
  const penalty=xp.level>=MAX_LEVEL?0:Math.min(xp.into,Math.round(xp.span*0.10));
  const curse=runSel.kind==='act'&&runSel.act===5&&!ch.kitava1?'☠ Ao bancar, a Maldição de Kitava cai: −30% em todas as resistências (fogo/gelo/raio/caos), como no PoE.'
    :runSel.kind==='act'&&runSel.act>=10&&!ch.kitava2?'☠ Ao bancar, a Maldição de Kitava aperta: −60% em todas as resistências no total, como no PoE.':'';
  cb.onEvent&&cb.onEvent({type:'boss',runScore,runCharXP:Math.round(runCharXP),penalty,depth:runDepth,level:xp.level,pct:xp.pct,runSel,runLabel:runLabel(runSel),mapMods:mapItem?mapModLabels(mapItem):[],mapQuantity:mapItem?(mapItem.quantity||0)+(atlasFx.quantity||0):0,curse,bossName:runSel.kind==='pinnacle'&&pinnacleRun?pinnacleRun.def.name:runSel.kind==='map'?(mapBossKitRun?mapBossKitRun.name:'Chefe do mapa'):runSel.kind==='invitation'?'Testemunhados da Maven':runSel.kind==='lab'?'Izaro, o Imperador':actInfo(runSel.act).boss});
}
function endRun(alive,reason){
  if(runEnded)return;runEnded=true;
  evObjects=[];spirit=null;ritual=null;ritualWindow=null;essenceFight=null;if(P)P.shrine=null;
  delve=null;incursion=null;heist=null;necropolis=null;bestiary=null;mercenary=null;
  affliction=null;kalandra=null;crucible=null;synthesis=null;
  const templeDone=templeRun&&templeRun.completed?templeRun:null;
  const heistDone=heistRun&&heistRun.completed?heistRun:null;
  const sanctumDone=sanctumRun&&sanctumRun.completed?sanctumRun:null;
  const sanctumLost=sanctumRun&&!sanctumRun.completed?sanctumRun:null;
  templeRun=null;heistRun=null;sanctumRun=null;
  if(P){P.mercDmgMul=1;P.mercCrit=0;}
  if(ultimatum&&ultimatum.accumulated.length&&(reason==='death'||(!alive&&!reason)))
    toast('🔺 O trial cobrou o preço: '+ultimatum.accumulated.length+' recompensa(s) acumuladas se perderam.');
  ultimatum=null;ultWindow=null;ultFxCache=ultimatumFx([]);
  if(legion){for(const e of legion.members)e.legionFrozen=false;legion=null;}
  if(blight){if(!alive)toast('🍄 Você caiu durante a defesa — a bomba de Cassia ficou pra trás.');blight=null;}
  breach=null;abyss=null;harbinger=null;rogue=null;beyond.portal=null; // Onda 4
  const ch=cur();const before=charLevelOf(ch);ch.level=before;
  let hardcoreMsg='';
  if(reason==='death'||!alive){if(isHardcore(ch)){ch.league=leagueAfterDeath(ch);ch.hardcoreDead=true;
    hardcoreMsg='☠ HARDCORE: '+ch.name+' morreu e virou '+leagueLabel(ch)+' (personagem preservado, como no PoE).';}}
  reason=reason||(alive?'portal':'death');
  let sanctumMsg='';
  if(sanctumLost&&(sanctumLost.pending.length||sanctumLost.aureu)){
    ch.sanctum=normalizeSanctumState(ch.sanctum);
    ch.sanctum.failed=(ch.sanctum.failed||0)+1;
    sanctumMsg='🏛 Sanctum abandonado: pendente perdido ('+pendingSummary(sanctumLost.pending)
      +(sanctumLost.aureu?' + '+sanctumLost.aureu+' aureu':'')
      +') — só banca no checkpoint ou na Lycia.';}
  const bankPct=reason==='boss'?1:reason==='portal'?((P&&P.omen&&P.omen.fx.portalBank)?P.omen.fx.portalBank/100:0.75):0.5; // S10 omen
  const banked=Math.round(runCharXP*bankPct); // banca XP de personagem (score é só placar)
  const lost=Math.round(runCharXP)-banked;
  let penalty=0;
  if(reason==='death'&&P&&P.omen&&P.omen.fx.noXpLoss){penalty=0;}
  else if(reason==='death'&&before<MAX_LEVEL){
    const xp=xpProgress(ch);
    penalty=Math.min(xp.into,Math.round(xp.span*0.10));
    ch.charXP=Math.max(xpForLevel(before),(ch.charXP||0)-penalty);
  }
  ch.charXP=Math.min(xpForLevel(MAX_LEVEL),(ch.charXP||0)+banked);
  ch.level=charLevelOf(ch);
  if(ch.level>before)ch.points+=ch.level-before;
  const ascBefore=ascPointsOf(ch);ch.ascPoints=ascBefore;
  let ascUnlocked=false;
  ch.best=Math.max(ch.best,Math.floor(time));
  let unlockMsg='';
  if(reason==='boss'&&(bossesKilled>0||mineNodesRun>0||templeDone||heistDone||sanctumDone)){ // só vencer e bancar desbloqueia; morte/portal não
    if(runSel.kind==='lab'){
      ch.labDone=ch.labDone||[false,false,false,false];
      ch.ascAltar=true; // altar de Izaro: escolher (1ª vez) ou trocar de ascendência
      if(!ch.labDone[runSel.lab]){ch.labDone[runSel.lab]=true;ascUnlocked=true;
        unlockMsg='🏛 Labirinto '+LABS[runSel.lab].name+' completo! +2 pontos de ascendência ('+ascPointsOf(ch)+'/8)'+(!ch.asc&&ascPointsOf(ch)>=2?' — o altar de Izaro espera: escolha sua ascendência!':'');}
      else unlockMsg='🏛 Labirinto '+LABS[runSel.lab].name+' completo de novo (pontos já concedidos) — altar de Izaro liberado pra trocar de ascendência.';
      ch.labEnchant={tier:runSel.lab,pending:true}; // S3: 1 encantamento (elmo/luvas/botas)
      unlockMsg+=' ✦ Altar de encantamento: escolha elmo, luvas ou botas pra encantar.';
      ch.ascPoints=ascPointsOf(ch);
      addCurrency('Orb of Regret',1);
    }else if(runSel.kind==='act'){
      const next=Math.min(11,runSel.act+1);
      if(next>(ch.actUnlocked||1)){ch.actUnlocked=next;
        unlockMsg=next>10?'🏆 Campanha completa! Mapas Tier 1-16 liberados.':'🔓 Ato '+next+' · '+actInfo(next).name+' desbloqueado!';}
      if(runSel.act>=10)ch.mapsUnlocked=true;
      // Maldição de Kitava (PoE): -30% todas as resistências após Ato 5, -60% total após Ato 10
      let curseMsg='';
      if(runSel.act>=5&&!ch.kitava1){ch.kitava1=true;
        curseMsg='☠ Maldição de Kitava: −30% em todas as resistências (fogo/gelo/raio/caos). Empilhe resistência nos itens e na árvore!';}
      if(runSel.act>=10&&!ch.kitava2){ch.kitava1=true;ch.kitava2=true;
        curseMsg='☠ Maldição de Kitava II: −60% em todas as resistências no total (fogo/gelo/raio/caos). Cap de 75% só com muita resistência!';}
      if(curseMsg)unlockMsg=[unlockMsg,curseMsg].filter(Boolean).join(' ');
    }else if(runSel.kind==='temple'){
      unlockMsg='🌀 Templo de Atzoatl completo: '+templeDone.roomsCleared+' salas + Omnitector · templos completos '+(ch.temple?ch.temple.templesCompleted:0)+'. Novas incursões da Alva moldam o próximo templo (cargas bancadas ficam).';
    }else if(runSel.kind==='heistrun'){
      unlockMsg='🔓 Heist completo: alvo roubado e fuga limpa com '+heistDone.plan.rogue.name+' (alarme final '+Math.round(heistDone.alert)+'%) · contratos completos '+(ch.heist?ch.heist.completed:0)+'. '+heistDone.plan.rogue.name+' ganhou XP de '+SPECIALTIES[heistDone.plan.specialty].label+'.';
    }else if(runSel.kind==='sanctum'){
      unlockMsg='🏛 Forbidden Sanctum bancado: '+sanctumDone.roomsCleared+' sala(s) limpas · resolve final '
        +Math.ceil(sanctumDone.resolve)+'/'+sanctumDone.resolveMax
        +' · visitas completas '+(ch.sanctum?ch.sanctum.completed:0)
        +' · Lycia morta '+(ch.sanctum?ch.sanctum.lyciaKills:0)+'×. Relíquias equipam na tela de fases.';
    }else if(runSel.kind==='delve'){
      unlockMsg='⛏ Mina de Azurita: '+mineNodesRun+' nó(s) completado(s) nesta descida · melhor profundidade '+(ch.delve?ch.delve.bestDepth:0)+' · próxima prof. '+(ch.delve?ch.delve.depth:1)+' · enxofre '+(ch.delve?ch.delve.sulphite:0)+'. Azurita paga upgrades do Niko na tela de fases.';
    }else if(runSel.kind==='pinnacle'){
      unlockMsg=recordPinnacleBank(ch,runSel.pinnacleId).join(' ');
    }else{ /* mapa ou convite da Maven (S11) */
      const msgs=recordAtlasBossBank(ch,{tier:runSel.tier,
        rarity:mapItem?mapItem.rarity:null,
        danger:mapFxNow?mapFxNow.danger:0,
        invitation:runSel.kind==='invitation'});
      unlockMsg=msgs.join(' ');
      if(runSel.kind==='invitation')
        unlockMsg=['☾ Convite da Maven completo ('+(ch.atlas.invitationsCompleted||0)+' no total).',unlockMsg].filter(Boolean).join(' ');
      if(runSel.kind==='map'&&runSel.tier>=(ch.mapTierUnlocked||1)&&runSel.tier<16){
        ch.mapTierUnlocked=runSel.tier+1;ch.tierUnlocked=ch.mapTierUnlocked;
        unlockMsg=[unlockMsg,'🔓 Mapa Tier '+ch.mapTierUnlocked+' desbloqueado!'].filter(Boolean).join(' ');}}}
  /* 19A: ouro da run + barco de Kingsmarch anda 1 run */
  let goldEarned=0,shipReady=false;
  if(kingsmarchUnlocked(ch)){
    ch.kingsmarch=normalizeKingsmarchState(ch.kingsmarch);
    goldEarned=goldForRun({kills,bosses:bossesKilled,
      monsterLevel:monsterLevelFor(runSel),reason});
    ch.kingsmarch.gold=Math.min(9999999,ch.kingsmarch.gold+goldEarned);
    shipReady=!!shipTick(ch);
    const goldMsg='🪙 +'+goldEarned.toLocaleString('pt-BR')+' de ouro de Kingsmarch (total '
      +ch.kingsmarch.gold.toLocaleString('pt-BR')+')'
      +(shipReady?' · ⛵ O BARCO ATRACOU — colete em Kingsmarch!':'')+'.';
    unlockMsg=[unlockMsg,sanctumMsg,goldMsg].filter(Boolean).join(' ');
  }else if(sanctumMsg)unlockMsg=[unlockMsg,sanctumMsg].filter(Boolean).join(' ');
  for(const g of groups){const it=ch.gear[g.piece];const gem=it&&it.gems&&it.gems[g.socketIndex];
    if(gem&&gem.name===g.active){gem.level=1;gem.quality=Math.max(gem.quality||0,g.quality);}} // fim da run: nível reseta, quality fica
  syncLoadout(ch);
  persist();
  mode='carry';const xp=xpProgress(ch);
  const candidates=[...new Set(runFound)].filter(name=>ACTIVE_MAP[name]).map(name=>{const g=groups.find(x=>x.active===name); // suporte escolhido não é candidata a carregar
    return{name,tags:ACTIVE_MAP[name].tags.slice(0,3),level:g?g.level:1,quality:g?g.quality||0:0,
      already:ch.loadout.some(x=>x.active===name)};});
  cb.onEvent&&cb.onEvent({type:'end',alive,reason,time,runTier,runSel,runLabel:runLabel(runSel),mapMods:mapItem?mapModLabels(mapItem):[],mapQuantity:mapItem?(mapItem.quantity||0)+(atlasFx.quantity||0):0,unlockMsg:[unlockMsg,hardcoreMsg].filter(Boolean).join(' '),hardcoreMsg,goldEarned,shipReady,runDepth,kills,bossesKilled,
    runScore,runCharXP:Math.round(runCharXP),banked,lost,penalty,level:ch.level,before,ascUnlocked,ascPoints:ch.ascPoints,
    xpInto:xp.into,xpSpan:xp.span,xpPct:xp.pct,candidates,ascChoice:!ch.asc&&ascPointsOf(ch)>=2,ascChange:!!ch.asc&&!!ch.ascAltar&&!(ch.ascNodes||[]).length,
    labEnchant:ch.labEnchant&&ch.labEnchant.pending?{tier:ch.labEnchant.tier,
      targets:['helmet','gloves','boots'].map(slot=>({slot,label:SLOT_LABEL[slot],
        name:ch.gear[slot]?ch.gear[slot].name:null,
        current:ch.gear[slot]&&ch.gear[slot].enchant?ch.gear[slot].enchant.label:null}))}:null,
    loadout:ch.loadout.map(g=>g.active)});
}
function doCarry(name){
  const ch=cur();
  if(!runFound.includes(name))return 'Só pode levar gema que você pegou na run.';
  // A gema já está onde o gear mandou: soquetada (valendo) ou no inventário.
  const socketed=ch.loadout.find(x=>x.active===name);
  persist();
  return socketed?name+' já está soquetada em '+SLOT_LABEL[socketed.piece]+' e entra na próxima run.'
    :name+' está no seu inventário. Arraste ela pro soquete do item que quiser.';
}

/* ---------- Desenho ---------- */
/* ---------- VITRAL NEGRO: chão losango + props com altura ---------- */
function hash2i(a,b){let h=Math.sin(a*127.1+b*311.7)*43758.5453;return h-Math.floor(h);}
function drawIsoGround(S){
  const tint=runSel.kind==='pinnacle'&&pinnacleRun?pinnacleRun.def.color
    :runSel.kind==='map'||runSel.kind==='invitation'?'#3a2a5a'
    :runSel.kind==='delve'?'#12303f':actInfo(runSel.act).color;
  const t=visibleTiles(W,H,P.x,P.y,1);
  for(let i=t.i0;i<=t.i1;i++)for(let j=t.j0;j<=t.j1;j++){
    const c=S({x:i*ISO_TILE,y:j*ISO_TILE});
    if(c.x<-ISO_TILE_HW-4||c.x>W+ISO_TILE_HW+4||c.y<-ISO_TILE_HH-4||c.y>H+ISO_TILE_HH+4)continue;
    const h=hash2i(i,j),checker=((i+j)%2+2)%2;
    ctx.beginPath();
    ctx.moveTo(c.x,c.y-ISO_TILE_HH);ctx.lineTo(c.x+ISO_TILE_HW,c.y);
    ctx.lineTo(c.x,c.y+ISO_TILE_HH);ctx.lineTo(c.x-ISO_TILE_HW,c.y);
    ctx.closePath();
    ctx.fillStyle=checker?'#23202a':'#1b1822';ctx.fill();
    ctx.globalAlpha=.10+h*.08;ctx.fillStyle=tint;ctx.fill();ctx.globalAlpha=1;
    /* luz de vitral: faixas diagonais rubi/teal/ouro sobre o losango */
    const band=((i-j)%9+9)%9;
    if(band<2){ctx.globalAlpha=.30;
      ctx.fillStyle=band===0?'#c1273a':'#1b7a6e';ctx.fill();ctx.globalAlpha=1;}
    else if(band===5){ctx.globalAlpha=.22;ctx.fillStyle='#d4af37';ctx.fill();ctx.globalAlpha=1;}
    ctx.strokeStyle='rgba(6,6,10,.9)';ctx.lineWidth=2;ctx.stroke();
    ctx.strokeStyle='rgba(212,175,55,.14)';ctx.lineWidth=1;ctx.stroke();
    if(h>.86){ctx.fillStyle='rgba(0,0,0,.35)'; /* rachadura/caco solto */
      ctx.beginPath();ctx.ellipse(c.x+(h-.9)*160,c.y+(h-.88)*60,10+h*14,4+h*5,h*3,0,6.29);ctx.fill();}
  }
}
function drawIsoProp(S,pr,front){
  const c=S(pr);if(c.x<-220||c.x>W+220||c.y<-320||c.y>H+160)return;
  ctx.save();
  if(front)ctx.globalAlpha=.88;
  ctx.fillStyle='rgba(0,0,0,.5)';ctx.beginPath();
  ctx.ellipse(c.x,c.y+8,pr.kind==='platform'?120:44,pr.kind==='platform'?34:13,0,0,6.29);ctx.fill();
  if(pr.kind==='pillar'){ /* pilar de catedral com janela de vitral */
    const hgt=264,w=32;
    ctx.fillStyle='#17141f';ctx.fillRect(c.x-w,c.y-hgt,w*2,hgt);
    ctx.fillStyle='#2c2738';ctx.fillRect(c.x-w,c.y-hgt,w,hgt);
    ctx.strokeStyle='rgba(212,175,55,.5)';ctx.lineWidth=1.6;
    ctx.strokeRect(c.x-w,c.y-hgt,w*2,hgt);
    const cols=['#c1273a','#d4af37','#1b7a6e'];
    for(let k=0;k<3;k++){ctx.globalAlpha=(front?.88:1)*.75;ctx.fillStyle=cols[k];
      ctx.beginPath();
      ctx.moveTo(c.x-13+k*13,c.y-hgt+34);ctx.lineTo(c.x-6.5+k*13,c.y-hgt+18);
      ctx.lineTo(c.x+k*13,c.y-hgt+34);ctx.lineTo(c.x+k*13,c.y-hgt+92);
      ctx.lineTo(c.x-13+k*13,c.y-hgt+92);ctx.closePath();ctx.fill();}
    ctx.globalAlpha=(front?.88:1)*.20;ctx.fillStyle='#d4af37';ctx.beginPath();
    ctx.moveTo(c.x-20,c.y-hgt+90);ctx.lineTo(c.x+20,c.y-hgt+90);
    ctx.lineTo(c.x+120,c.y+16);ctx.lineTo(c.x+30,c.y+22);ctx.closePath();ctx.fill();
    ctx.globalAlpha=front?.88:1;
    ctx.fillStyle='#3a3548';ctx.beginPath(); /* capitel losango */
    ctx.moveTo(c.x,c.y-hgt-16);ctx.lineTo(c.x+44,c.y-hgt);ctx.lineTo(c.x,c.y-hgt+16);
    ctx.lineTo(c.x-44,c.y-hgt);ctx.closePath();ctx.fill();
    ctx.strokeStyle='rgba(212,175,55,.65)';ctx.stroke();
    ctx.fillStyle='#241f30';ctx.beginPath(); /* base */
    ctx.moveTo(c.x,c.y-18);ctx.lineTo(c.x+46,c.y+2);ctx.lineTo(c.x,c.y+22);
    ctx.lineTo(c.x-46,c.y+2);ctx.closePath();ctx.fill();ctx.stroke();
  }else{ /* plataforma elevada com escada (faces laterais = altura) */
    const hw=ISO_TILE_HW*1.35,hh=ISO_TILE_HH*1.35,lift=54;
    ctx.fillStyle='#14111c';ctx.beginPath(); /* face esquerda */
    ctx.moveTo(c.x-hw,c.y-lift);ctx.lineTo(c.x,c.y+hh-lift);
    ctx.lineTo(c.x,c.y+hh);ctx.lineTo(c.x-hw,c.y);ctx.closePath();ctx.fill();
    ctx.fillStyle='#1e1a29';ctx.beginPath(); /* face direita */
    ctx.moveTo(c.x+hw,c.y-lift);ctx.lineTo(c.x,c.y+hh-lift);
    ctx.lineTo(c.x,c.y+hh);ctx.lineTo(c.x+hw,c.y);ctx.closePath();ctx.fill();
    ctx.fillStyle='#2e293d';ctx.beginPath(); /* topo */
    ctx.moveTo(c.x,c.y-hh-lift);ctx.lineTo(c.x+hw,c.y-lift);
    ctx.lineTo(c.x,c.y+hh-lift);ctx.lineTo(c.x-hw,c.y-lift);ctx.closePath();ctx.fill();
    ctx.strokeStyle='rgba(212,175,55,.55)';ctx.lineWidth=1.8;ctx.stroke();
    ctx.globalAlpha=(front?.88:1)*.18;ctx.fillStyle='#c1273a';ctx.fill();ctx.globalAlpha=front?.88:1;
    for(let k=0;k<4;k++){ /* degraus descendo pra frente */
      const sy=c.y+hh-lift+k*(lift/4),sw=54-k*7;
      ctx.fillStyle=k%2?'#241f30':'#2c2738';
      ctx.beginPath();ctx.moveTo(c.x-sw,sy);ctx.lineTo(c.x+sw,sy);
      ctx.lineTo(c.x+sw-12,sy+lift/4);ctx.lineTo(c.x-sw+12,sy+lift/4);
      ctx.closePath();ctx.fill();
      ctx.strokeStyle='rgba(212,175,55,.35)';ctx.lineWidth=1;ctx.stroke();}
  }
  ctx.restore();ctx.globalAlpha=1;
}

function drawVitralBackdrop(){ /* janelas ogivais ao fundo, parallax lento */
  const off=((P.x-P.y)*0.03)%260;
  ctx.save();ctx.globalAlpha=.5;
  for(let k=-1;k<W/260+1;k++){const x=k*260-off,y=-30;
    ctx.fillStyle='#12101a';ctx.beginPath();
    ctx.moveTo(x,y+300);ctx.lineTo(x,y+90);ctx.quadraticCurveTo(x+70,y-40,x+140,y+90);
    ctx.lineTo(x+140,y+300);ctx.closePath();ctx.fill();
    const cols=['rgba(193,39,58,.5)','rgba(212,175,55,.45)','rgba(27,122,110,.5)'];
    for(let c=0;c<3;c++){ctx.fillStyle=cols[c];ctx.beginPath();
      ctx.moveTo(x+14+c*42,y+290);ctx.lineTo(x+14+c*42,y+105);
      ctx.quadraticCurveTo(x+35+c*42,y+30,x+56+c*42,y+105);
      ctx.lineTo(x+56+c*42,y+290);ctx.closePath();ctx.fill();}
    ctx.strokeStyle='rgba(10,10,15,.95)';ctx.lineWidth=5;ctx.stroke();
    ctx.strokeStyle='rgba(212,175,55,.35)';ctx.lineWidth=1.4;ctx.stroke();}
  const grd=ctx.createLinearGradient(0,0,0,330);
  grd.addColorStop(0,'rgba(10,8,18,0)');grd.addColorStop(1,'rgba(10,8,18,.92)');
  ctx.globalAlpha=1;ctx.fillStyle=grd;ctx.fillRect(0,0,W,330);ctx.restore();}
function drawRosaceaPools(S){ /* poças grandes de luz da rosácea no chão */
  const t=visibleTiles(W,H,P.x,P.y,6);
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(let i=t.i0;i<=t.i1;i++)for(let j=t.j0;j<=t.j1;j++){
    if(((i%8)+8)%8!==4||((j%8)+8)%8!==4)continue;
    const c=S({x:i*ISO_TILE,y:j*ISO_TILE});
    if(c.x<-340||c.x>W+340||c.y<-220||c.y>H+220)continue;
    const col=['193,39,58','27,122,110','212,175,55'][Math.abs(i/8+j/8)%3];
    const g=ctx.createRadialGradient(c.x,c.y,10,c.x,c.y,300);
    g.addColorStop(0,`rgba(${col},.34)`);g.addColorStop(.55,`rgba(${col},.16)`);
    g.addColorStop(1,`rgba(${col},0)`);
    ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(c.x,c.y,300,150,0,0,6.29);ctx.fill();
    ctx.strokeStyle=`rgba(${col},.35)`;ctx.lineWidth=2;
    for(let rI=1;rI<=3;rI++){ctx.beginPath();
      ctx.ellipse(c.x,c.y,rI*82,rI*41,0,0,6.29);ctx.stroke();}}
  ctx.restore();}
function draw(){
  const _t0=performance.now();
  ctx.fillStyle='#0a0812';ctx.fillRect(0,0,W,H);
  if(!P||mode==='menu'||mode==='creation')return;
  const shX=shake?vrnd(-shake,shake):0,shY=shake?vrnd(-shake,shake):0;
  const S=o=>{const q=isoProject(o.x-P.x,o.y-P.y);
    return{x:W/2+q.x+shX,y:H/2+q.y+shY};}; // VITRAL NEGRO: mundo->tela iso
  drawVitralBackdrop();
  drawIsoGround(S);
  drawRosaceaPools(S);
  const _props=isoProps(W,H,P.x,P.y);
  for(const pr of _props)if(pr.depth<=isoDepth(P))drawIsoProp(S,pr,false);
  for(const c of corpses){const p=S(c);if(p.x<-60||p.y<-60||p.x>W+60||p.y>H+60)continue;
    ctx.globalAlpha=clamp(c.life/3,0.25,0.8);ctx.fillStyle='rgba(30,26,34,.9)';
    ctx.beginPath();ctx.ellipse(p.x,p.y+6,c.r*1.15,c.r*0.5,0.4,0,6.29);ctx.fill();
    ctx.fillStyle='rgba(210,200,175,.5)';ctx.font='13px serif';ctx.textAlign='center';
    ctx.fillText('☠',p.x,p.y+2);ctx.globalAlpha=1;}
  for(const w of walls){const a=S({x:w.x1,y:w.y1}),b=S({x:w.x2,y:w.y2});
    if(Math.max(a.x,b.x)<-80||Math.min(a.x,b.x)>W+80||Math.max(a.y,b.y)<-80||Math.min(a.y,b.y)>H+80)continue;
    const n=Math.max(4,Math.floor(Math.hypot(b.x-a.x,b.y-a.y)/30));
    for(let i=0;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;
      const flick=Math.sin(time*9+i*2.1+(w.seed||0))*4;
      if(w.kind==='flame'){ctx.globalCompositeOperation='lighter';
        ctx.drawImage(glowSprite('#ff7a2a'),x-26,y-58+flick,52,64);
        ctx.globalCompositeOperation='source-over';
        ctx.fillStyle=i%2?'#ff7a2a':'#ffb03c';ctx.beginPath();
        ctx.moveTo(x-11,y+8);ctx.quadraticCurveTo(x,y-46+flick,x+11,y+8);
        ctx.quadraticCurveTo(x,y-8,x-11,y+8);ctx.fill();}
      else if(w.kind==='force'){ctx.globalAlpha=.5;ctx.fillStyle=i%2?'rgba(138,122,255,.8)':'rgba(168,216,255,.85)';
        ctx.strokeStyle='rgba(90,70,200,.9)';ctx.lineWidth=1.6;
        ctx.fillRect(x-13,y-64,26,74);ctx.strokeRect(x-13,y-64,26,74);ctx.globalAlpha=1;}
      else{ctx.fillStyle=i%2?'rgba(127,216,255,.85)':'rgba(180,235,255,.9)';
        ctx.strokeStyle='rgba(40,90,130,.8)';ctx.lineWidth=1.6;ctx.beginPath();
        ctx.moveTo(x-13,y+10);ctx.lineTo(x-5,y-38-(i%3)*7);ctx.lineTo(x+4,y-52-(i%2)*9);
        ctx.lineTo(x+13,y+10);ctx.closePath();ctx.fill();ctx.stroke();}}}
  for(const z of zones){const p=S(z);if(p.x<-z.r-40||p.y<-z.r-40||p.x>W+z.r+40||p.y>H+z.r+40)continue;
    drawZoneFx(ctx,z,S,time);
    if(z.kind==='portal'){ctx.save();ctx.translate(p.x,p.y-52); // portal oval giratório
      ctx.strokeStyle='#7fe0c8';ctx.lineWidth=5;ctx.globalAlpha=.9;
      ctx.beginPath();ctx.ellipse(0,0,34,52,Math.sin(time*2)*0.18,0,6.29);ctx.stroke();
      ctx.strokeStyle='rgba(127,224,200,.45)';ctx.lineWidth=10;
      ctx.beginPath();ctx.ellipse(0,0,24,42,-Math.sin(time*2.6)*0.22,0,6.29);ctx.stroke();
      ctx.fillStyle='rgba(20,60,70,.55)';ctx.beginPath();ctx.ellipse(0,0,26,44,0,0,6.29);ctx.fill();
      ctx.restore();ctx.globalAlpha=1;}
    if(z.kind==='spikes'){ctx.fillStyle='#8a6238';ctx.strokeStyle='rgba(0,0,0,.6)'; // espinhos de pedra
      for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(p.x+i*26-13,p.y+12);
        ctx.lineTo(p.x+i*26,p.y-42-Math.abs(i)*-8);ctx.lineTo(p.x+i*26+13,p.y+12);
        ctx.closePath();ctx.fill();ctx.stroke();}}
    if(z.kind==='bladeTrap'&&z.vfx)drawProjectileShape(ctx,p.x,p.y-18,time*9,
      Object.assign({},z.vfx,{size:2.0}),time,glowSprite);
    if(z.kind==='orb')drawProjectileShape(ctx,p.x,p.y-26+Math.sin(time*3)*4,0,
      Object.assign({},z.vfx,{size:1.9}),time,glowSprite);
    if(z.kind==='frostbomb')drawProjectileShape(ctx,p.x,p.y-12,0,
      Object.assign({},z.vfx,{size:1.5+Math.sin(time*10)*0.18}),time,glowSprite);}
  drawEvents(S); // Onda 1: objetos/círculo/espírito/setas
  drawEchoFx(S); // Eco de Assinatura: resíduo no chão, antecipação/impacto por cima
  for(const l of loots){const p=S(l);if(p.x<-80||p.y<-80||p.x>W+80||p.y>H+80)continue;
    if(l._filter&&!l._filter.show)continue; // S24: escondido não desenha
    const bob=Math.sin(l.bob)*4;ctx.textAlign='center';
    if(l._filter&&l._filter.highlight){ // V11: feixe por raridade (cor+altura)
      const beamCol=l.kind==='item'?(l.item.rarity==='unique'?'#ff9a3c':l.item.rarity==='rare'?'#f3d27a':'#7fb2ff')
        :l.kind==='card'?'#c9a0ff':l.kind==='map'?'#d8b13c':'#ffd94d';
      const beamH=l.kind==='item'&&l.item.rarity==='unique'?190:l.kind==='card'?165:135;
      ctx.fillStyle=beamCol;ctx.globalAlpha=.32;
      ctx.fillRect(p.x-3,p.y-beamH+bob,6,beamH);ctx.globalAlpha=.16;
      ctx.fillRect(p.x-9,p.y-beamH*0.8+bob,18,beamH*0.8);ctx.globalAlpha=1;
      ctx.strokeStyle=beamCol;ctx.lineWidth=2.2;
      ctx.beginPath();ctx.ellipse(p.x,p.y+6,30+Math.sin(time*5)*5,11,0,0,6.29);ctx.stroke();}
    if(l.kind==='item'){const col=l.item.rarity==='unique'?'#ff9a3c':l.item.rarity==='rare'?'#f3d27a':l.item.rarity==='magic'?'#7fb2ff':'#ccc';
      ctx.fillStyle=col;ctx.globalAlpha=.28;ctx.fillRect(p.x-2,p.y-64+bob,4,64);ctx.globalAlpha=1;
      ctx.font='21px serif';ctx.fillText(SLOT_ICON[l.item.slot],p.x,p.y+bob);
      ctx.font='11px Georgia';const label=l.item.identified?l.item.name:'Item não identificado';
      const lw=ctx.measureText(label).width+12; // etiqueta com borda da raridade
      ctx.fillStyle='rgba(5,5,8,.82)';ctx.fillRect(p.x-lw/2,p.y+5+bob,lw,16);
      ctx.strokeStyle=col;ctx.lineWidth=1.5;ctx.strokeRect(p.x-lw/2,p.y+5+bob,lw,16);
      ctx.fillStyle=col;ctx.fillText(label,p.x,p.y+16.5+bob);}
    else if(l.kind==='currency'){ctx.globalCompositeOperation='lighter';ctx.drawImage(glowSprite('#e8c987'),p.x-16,p.y-16+bob,32,32);ctx.globalCompositeOperation='source-over';
      ctx.fillStyle='#e8c987';ctx.globalAlpha=.22;ctx.fillRect(p.x-1.5,p.y-46+bob,3,46);ctx.globalAlpha=1;
      ctx.font='19px serif';ctx.fillStyle='#e8c987';ctx.fillText('◆',p.x,p.y+bob);
      ctx.font='11px Georgia';ctx.fillStyle='#d8b98a';ctx.fillText(l.name+((l.count||1)>1?' ×'+l.count:''),p.x,p.y+15+bob);}
    else if(l.kind==='organ'){const part=METAMORPH_PART_MAP[l.partId];
      const col=part?part.color:'#7fe08a';
      ctx.fillStyle=col;ctx.globalAlpha=.3;ctx.fillRect(p.x-2.5,p.y-96+bob,5,96);ctx.globalAlpha=1;
      ctx.font='24px serif';ctx.fillText(part?part.icon:'🧪',p.x,p.y+bob);
      ctx.font='11px Georgia';const label='Parte: '+(part?part.name:l.partId);
      const lw=ctx.measureText(label).width+12;
      ctx.fillStyle='rgba(5,5,8,.85)';ctx.fillRect(p.x-lw/2,p.y+6+bob,lw,16);
      ctx.strokeStyle=col;ctx.lineWidth=1.5;ctx.strokeRect(p.x-lw/2,p.y+6+bob,lw,16);
      ctx.fillStyle=col;ctx.fillText(label,p.x,p.y+17.5+bob);}
    else if(l.kind==='jewel'||l.kind==='flask'){const e=l.jewel||l.flask;
      const col=e.rarity==='unique'?'#ff9a3c':e.rarity==='rare'?'#f3d27a':e.rarity==='magic'?'#7fb2ff':(e.color||'#ccc');
      ctx.fillStyle=col;ctx.globalAlpha=.28;ctx.fillRect(p.x-2,p.y-64+bob,4,64);ctx.globalAlpha=1;
      ctx.font='21px serif';ctx.fillText(e.icon||'◆',p.x,p.y+bob);
      ctx.font='11px Georgia';const label=e.name+(e.quality?' q'+e.quality+'%':'');
      const lw=ctx.measureText(label).width+12;
      ctx.fillStyle='rgba(5,5,8,.82)';ctx.fillRect(p.x-lw/2,p.y+5+bob,lw,16);
      ctx.strokeStyle=col;ctx.lineWidth=1.5;ctx.strokeRect(p.x-lw/2,p.y+5+bob,lw,16);
      ctx.fillStyle=col;ctx.fillText(label,p.x,p.y+16.5+bob);}
    else if(l.kind==='card'){const card=divinationByName(l.name);
      const col=card?card.color:'#c9a0ff';
      ctx.fillStyle=col;ctx.globalAlpha=.3;ctx.fillRect(p.x-2.5,p.y-110+bob,5,110);ctx.globalAlpha=1;
      ctx.fillStyle='#171126';ctx.strokeStyle=col;ctx.lineWidth=2;
      ctx.fillRect(p.x-13,p.y-24+bob,26,36);ctx.strokeRect(p.x-13,p.y-24+bob,26,36);
      ctx.font='17px serif';ctx.fillText(card?card.icon:'🃏',p.x,p.y-2+bob);
      ctx.font='11px Georgia';const label='🃏 '+l.name;
      const lw=ctx.measureText(label).width+12;
      ctx.fillStyle='rgba(5,5,8,.85)';ctx.fillRect(p.x-lw/2,p.y+14+bob,lw,16);
      ctx.strokeStyle=col;ctx.lineWidth=1.4;ctx.strokeRect(p.x-lw/2,p.y+14+bob,lw,16);
      ctx.fillStyle=col;ctx.fillText(label,p.x,p.y+25.5+bob);}
    else{ctx.globalCompositeOperation='lighter';ctx.drawImage(glowSprite('#7fe0c8'),p.x-16,p.y-16+bob,32,32);ctx.globalCompositeOperation='source-over';
      ctx.fillStyle='#7fe0c8';ctx.globalAlpha=.22;ctx.fillRect(p.x-1.5,p.y-46+bob,3,46);ctx.globalAlpha=1;
      ctx.font='19px serif';ctx.fillStyle='#7fe0c8';ctx.fillText('◆',p.x,p.y+bob);
      ctx.font='11px Georgia';const label2=l.kind==='map'?('🗺 '+(l.map.name||'Mapa Tier '+l.map.tier)):l.name||('Qualidade +'+l.amount+'%');
      if(l.kind==='map'){const mc=l.map.rarity==='rare'?'#d8b13c':l.map.rarity==='magic'?'#4a7fd6':'#8f8a7d';
        const lw2=ctx.measureText(label2).width+12;
        ctx.fillStyle='rgba(5,5,8,.82)';ctx.fillRect(p.x-lw2/2,p.y+4+bob,lw2,16);
        ctx.strokeStyle=mc;ctx.lineWidth=1.5;ctx.strokeRect(p.x-lw2/2,p.y+4+bob,lw2,16);ctx.fillStyle=mc;}
      else ctx.fillStyle='#7fe0c8';
      ctx.fillText(label2,p.x,p.y+15.5+bob);}}
  ctx.fillStyle='#b78bff';
  for(const gm of gems){const p=S(gm);if(p.x<-20||p.y<-20||p.x>W+20||p.y>H+20)continue;
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.PI/4);ctx.fillRect(-4,-4,8,8);ctx.restore();}
  /* Corpo próprio por entidade da faixa baixa (totem/balista/banner/arma/
     armamento/relíquia não dividem mais o mesmo sprite) */
  const drawProcedural=(ent,p)=>{
    const vfx=ent.group&&ent.group.vfx,t=time+(ent.seed||0);
    ctx.save();ctx.translate(p.x,p.y);
    const wood='#6b4a2f',wood2='#8a6238';
    if(ent.kind==='banner'){ // estandarte vermelho tremulando + anel de aura
      ctx.globalAlpha=.16;ctx.strokeStyle=ent.defensive?'#ffb03c':'#ff5a3c';ctx.lineWidth=2;
      ctx.beginPath();ctx.ellipse(0,6,ent.auraR||250,(ent.auraR||250)*0.72,0,0,6.29);ctx.stroke();
      ctx.globalAlpha=1;ctx.strokeStyle='#3a2a1a';ctx.lineWidth=5;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(0,16);ctx.lineTo(0,-84);ctx.stroke();
      const wave=Math.sin(t*6)*5;
      ctx.fillStyle=ent.dread?'#3a3f4a':ent.defensive?'#d88a2a':'#c22e2e';ctx.beginPath();ctx.moveTo(0,-84);
      ctx.quadraticCurveTo(26,-80+wave,44,-72+wave);
      ctx.quadraticCurveTo(26,-64+wave,0,-58);ctx.closePath();ctx.fill();
      ctx.fillStyle='#ffd94d';ctx.font='bold 15px Georgia';ctx.textAlign='center';
      ctx.fillText('★',17,-68+wave*0.6);
      ctx.fillStyle='#ffd94d';ctx.beginPath();ctx.arc(0,-88,5,0,6.29);ctx.fill();
    }else if(ent.kind==='ballista'){ // balista de madeira com arco
      ctx.strokeStyle=wood;ctx.lineWidth=6;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(-20,16);ctx.lineTo(0,-16);ctx.lineTo(20,16);ctx.stroke();
      ctx.strokeStyle=wood2;ctx.lineWidth=5;
      ctx.beginPath();ctx.moveTo(-30,-34);ctx.quadraticCurveTo(0,-16,30,-34);ctx.stroke();
      ctx.strokeStyle='#e8dfc9';ctx.lineWidth=1.6;
      ctx.beginPath();ctx.moveTo(-30,-34);ctx.lineTo(0,-22);ctx.lineTo(30,-34);ctx.stroke();
      ctx.fillStyle='#d8dee8';ctx.beginPath();
      ctx.moveTo(0,-46);ctx.lineTo(4,-26);ctx.lineTo(-4,-26);ctx.closePath();ctx.fill();
      ctx.fillStyle=wood;ctx.fillRect(-14,-8,28,10);
    }else if(ent.kind==='weapon'){ // Animate Weapon: lâmina espectral flutuante
      const bobY=Math.sin(t*3.4)*5;
      if(vfx)drawProjectileShape(ctx,0,-30+bobY,-0.7+Math.sin(t*2)*0.25,
        Object.assign({},vfx,{size:1.7}),t,glowSprite);
    }else if(ent.kind==='armament'){ // Holy Armament: maça dourada flutuante
      const bobY=Math.sin(t*3)*4,swing=ent.atkT>0?0.9:0;
      if(vfx)drawProjectileShape(ctx,0,-8+bobY,0.8+swing,
        Object.assign({},vfx,{size:1.55}),t,glowSprite);
    }else if(ent.kind==='relic'){ // relíquia dourada com halo
      const bobY=Math.sin(t*2.6)*4;
      ctx.strokeStyle='rgba(255,217,77,.8)';ctx.lineWidth=2.4;
      ctx.beginPath();ctx.ellipse(0,-34+bobY,17,6,0,0,6.29);ctx.stroke();
      if(vfx)drawProjectileShape(ctx,0,-14+bobY,0,
        Object.assign({},vfx,{size:1.5}),t,glowSprite);
    }else if(ent.kind==='totem'){const sub=ent.subtype;
      const body=sub==='devouring'?'#3a2440':sub==='rejuvenation'?'#2f4a34':
        sub==='holy-flame'?'#5a4420':'#5a4030';
      ctx.fillStyle=body;ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(-17,16);ctx.lineTo(-13,-52);ctx.lineTo(13,-52);
      ctx.lineTo(17,16);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(-13,-30,26,5);ctx.fillRect(-14,-8,28,5);
      if(sub==='decoy'){ // rosto entalhado que provoca
        ctx.fillStyle='#ffd94d';
        ctx.beginPath();ctx.arc(-6,-42,3.4,0,6.29);ctx.arc(6,-42,3.4,0,6.29);ctx.fill();
        ctx.strokeStyle='#ffd94d';ctx.lineWidth=2.4;ctx.beginPath();
        ctx.arc(0,-30,7,0.15*Math.PI,0.85*Math.PI);ctx.stroke();}
      else if(sub==='devouring'){ // boca aberta sombria
        ctx.fillStyle='#12081a';ctx.beginPath();ctx.ellipse(0,-38,10,13,0,0,6.29);ctx.fill();
        ctx.fillStyle='#e8dfc9';
        for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(i*6-2.4,-49);
          ctx.lineTo(i*6+2.4,-49);ctx.lineTo(i*6,-41);ctx.closePath();ctx.fill();}
        ctx.fillStyle='#ff7a7a';
        ctx.beginPath();ctx.arc(-6,-56,2.6,0,6.29);ctx.arc(6,-56,2.6,0,6.29);ctx.fill();}
      else if(sub==='rejuvenation'){ // orbe verde restaurador + anel
        ctx.globalAlpha=.2;ctx.strokeStyle='#7fe08a';ctx.lineWidth=2;
        ctx.beginPath();ctx.ellipse(0,8,150,108,0,0,6.29);ctx.stroke();ctx.globalAlpha=1;
        if(vfx)drawProjectileShape(ctx,0,-64+Math.sin(t*2.4)*3,0,
          Object.assign({},vfx,{size:1.35}),t,glowSprite);}
      else if(sub==='holy-flame'){ // chama sagrada no topo
        if(vfx)drawProjectileShape(ctx,0,-66+Math.sin(t*5)*2,-Math.PI/2,
          Object.assign({},vfx,{size:1.5}),t,glowSprite);
        ctx.fillStyle='#ffd94d';ctx.font='13px serif';ctx.textAlign='center';
        ctx.fillText('✦',0,-36);}
      else if(vfx)drawProjectileShape(ctx,0,-64,0,
        Object.assign({},vfx,{size:1.2}),t,glowSprite);
    }else if(ent.kind==='sentinel'){ // sentinela dourada flutuante
      const bobY=Math.sin(t*2.8)*4;
      ctx.strokeStyle='rgba(255,217,77,.85)';ctx.lineWidth=2.4;
      ctx.beginPath();ctx.ellipse(0,-52+bobY,16,5.5,0,0,6.29);ctx.stroke();
      if(vfx)drawProjectileShape(ctx,0,-22+bobY,0,Object.assign({},vfx,{size:1.9}),t,glowSprite);
    }else if(ent.kind==='crawler'){ // escorpião espectral verde
      ctx.strokeStyle='#5a8a3a';ctx.lineWidth=5;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(-16,8);ctx.quadraticCurveTo(-26,-16,-8,-30);ctx.stroke();
      ctx.fillStyle='#7fe08a';ctx.beginPath();ctx.ellipse(0,-4,20,11,0,0,6.29);ctx.fill();
      ctx.fillStyle='#3a5a24';ctx.beginPath();ctx.arc(18,-8,8,0,6.29);ctx.fill();
      ctx.strokeStyle='#5a8a3a';ctx.lineWidth=3.4;
      for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-10+i*10,4);
        ctx.lineTo(-16+i*12,16);ctx.stroke();}
      ctx.fillStyle='#d8ffd0';ctx.beginPath();ctx.arc(-8,-32,4.5,0,6.29);ctx.fill();
    }else if(ent.kind==='mirage'||ent.kind==='ice-soldier'){ // guerreiro espectral / soldado de gelo
      const bobY=Math.sin(t*3.4)*3;ctx.globalAlpha=ent.kind==='mirage'?0.82:0.95;
      if(vfx)drawProjectileShape(ctx,0,-30+bobY,ent.face<0?Math.PI:0,
        Object.assign({},vfx,{size:2.1}),t,glowSprite);
      ctx.strokeStyle=ent.kind==='mirage'?'rgba(255,217,77,.8)':'rgba(180,235,255,.9)';
      ctx.lineWidth=2.4;ctx.beginPath();ctx.ellipse(0,10,24,8,0,0,6.29);ctx.stroke();
      ctx.globalAlpha=1;
    }else if(ent.kind==='golem'&&(ent.golemKind==='chaos'||ent.golemKind==='carrion')){
      const chaos=ent.golemKind==='chaos'; // sem sprite: corpo procedural próprio
      ctx.fillStyle=chaos?'#3a2448':'#3d4426';ctx.strokeStyle='rgba(0,0,0,.65)';ctx.lineWidth=2.4;
      ctx.beginPath();ctx.moveTo(-24,16);ctx.lineTo(-30,-34);ctx.lineTo(-12,-58);
      ctx.lineTo(14,-58);ctx.lineTo(30,-32);ctx.lineTo(24,16);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle=chaos?'#b78bff':'#9fe870';
      ctx.beginPath();ctx.arc(-8,-46,4,0,6.29);ctx.arc(9,-46,4,0,6.29);ctx.fill();
      if(vfx)drawProjectileShape(ctx,0,-18+Math.sin(t*3)*3,0,
        Object.assign({},vfx,{size:1.35}),t,glowSprite);
      ctx.strokeStyle=chaos?'rgba(183,139,255,.75)':'rgba(159,232,112,.75)';ctx.lineWidth=2;
      ctx.beginPath();ctx.ellipse(0,12,44,15,0,0,6.29);ctx.stroke();
    }else if(ent.kind==='ancestral'){ // espírito ancestral translúcido
      const bobY=Math.sin(t*3.2)*5;ctx.globalAlpha=.8;
      if(vfx)drawProjectileShape(ctx,0,-26+bobY,0,Object.assign({},vfx,{size:2.0}),t,glowSprite);
      ctx.globalAlpha=1;
    }else if(ent.kind==='trap'){const sub=ent.subtype;
      if(sub==='bear'){ // mandíbula de aço
        ctx.strokeStyle='#9aa4b2';ctx.lineWidth=4;ctx.lineCap='round';
        for(const sgn of[-1,1]){ctx.beginPath();ctx.arc(0,2,17,sgn>0?0.2:Math.PI-1.1,sgn>0?1.1:Math.PI-0.2);ctx.stroke();
          for(let i=0;i<4;i++){const a=(sgn>0?0.35:Math.PI-0.95)+i*0.22;
            ctx.beginPath();ctx.moveTo(Math.cos(a)*17,2+Math.sin(a)*17);
            ctx.lineTo(Math.cos(a)*10,2+Math.sin(a)*10);ctx.stroke();}}
        ctx.fillStyle='#6b4a2f';ctx.beginPath();ctx.arc(0,2,6,0,6.29);ctx.fill();}
      else if(sub==='stormblast'){ // mina com anel elétrico
        ctx.strokeStyle='rgba(255,226,122,.75)';ctx.lineWidth=2;
        ctx.beginPath();ctx.ellipse(0,4,64,46,0,0,6.29);ctx.stroke();
        if(vfx)drawProjectileShape(ctx,0,-6,0,Object.assign({},vfx,{size:1.25}),t,glowSprite);}
      else if(sub==='blade'){if(vfx)drawProjectileShape(ctx,0,-10,t*10,Object.assign({},vfx,{size:1.5}),t,glowSprite);}
      else if(sub==='fire'||sub==='lightning'||sub==='icicle'||sub==='siphoning'||sub==='smoke'||sub==='ice'||sub==='seismic'||sub==='spire'||sub==='flamethrower'||sub==='pyroclast'){
        if(vfx)drawProjectileShape(ctx,0,-8,sub==='smoke'?0:t*2,Object.assign({},vfx,{size:1.3}),t,glowSprite);
        ctx.strokeStyle=vfx?vfx.c1:'#fff';ctx.globalAlpha=.55;ctx.lineWidth=2;
        ctx.beginPath();ctx.ellipse(0,6,44,30,0,0,6.29);ctx.stroke();ctx.globalAlpha=1;}
      else if(sub==='convert'){
        if(vfx)drawProjectileShape(ctx,0,-8,0,Object.assign({},vfx,{size:1.3}),t,glowSprite);
        ctx.strokeStyle='rgba(127,224,200,.8)';ctx.lineWidth=2;
        ctx.beginPath();ctx.arc(0,-8,20+Math.sin(t*5)*3,0,6.29);ctx.stroke();}
      else if(vfx)drawProjectileShape(ctx,0,-6,0,
        Object.assign({},vfx,{size:1.25}),t,glowSprite);
    }
    ctx.restore();};
  const drawEntity=(ent,size)=>{const p=S(ent);if(p.x<-90||p.y<-90||p.x>W+90||p.y>H+90)return;ctx.textAlign='center';
    if(ent.kind!=='spirit'){ctx.fillStyle='rgba(0,0,0,.5)';ctx.beginPath();ctx.ellipse(p.x,p.y+ent.r*.85,ent.r*.95,ent.r*.3,0,0,6.29);ctx.fill();} // SRS voa: sem sombra no chão
    const procedural=ent.kind==='banner'||ent.kind==='ballista'||ent.kind==='weapon'||
      ent.kind==='armament'||ent.kind==='relic'||ent.kind==='sentinel'||ent.kind==='crawler'||
      ent.kind==='ancestral'||ent.kind==='mirage'||ent.kind==='ice-soldier'||
      (ent.kind==='golem'&&(ent.golemKind==='chaos'||ent.golemKind==='carrion'))||
      (ent.kind==='totem'&&ent.subtype)||
      (ent.kind==='trap'&&ent.subtype);
    if(procedural)drawProcedural(ent,p);
    const img=procedural?null:allySprite(ent);
    if(img&&img.complete&&img.naturalWidth){
      const isTrap=ent.kind==='trap';
      const h=isTrap?44:ent.kind==='totem'?92:ent.kind==='golem'||ent.kind==='guardian'?84:ent.kind==='spirit'?58:72;
      const w=h*img.naturalWidth/img.naturalHeight;
      const bob=isTrap?Math.sin(time*3+(ent.seed||0))*1.5:ent.kind==='spirit'?16+Math.sin(time*6+(ent.seed||0))*5:Math.abs(Math.sin(ent.walkPhase||0))*3.5; // SRS flutua voando
      const lean=isTrap?0:Math.sin(ent.walkPhase||0)*0.045+(ent.atkT>0?(ent.face||1)*0.14:0);
      const pulse=isTrap&&ent.armT<=0?1+Math.sin(time*7)*0.05:1;
      ctx.save();ctx.translate(p.x,p.y+ent.r*.85-bob);ctx.rotate(lean);ctx.scale((ent.face||1)*pulse,pulse);
      if(ent.flash>0)ctx.globalAlpha=.55;
      if(ent.kind==='spectre'||ent.kind==='reaper')ctx.globalAlpha*=.88; // SRS é sólido: caveira de fogo
      ctx.drawImage(img,-w/2,-h,w,h);ctx.restore();ctx.globalAlpha=1;
      if(ent.atkT>0){ctx.globalCompositeOperation='lighter';ctx.drawImage(glowSprite(ent.color),p.x-26,p.y-52,52,52);ctx.globalCompositeOperation='source-over';}
    }else if(!procedural){ctx.font=size+'px serif';ctx.fillText(ent.icon||'👹',p.x,p.y+size*.35);}
    {const fxRing=(ent.supportFx&&ent.supportFx.length)?ent.supportFx[0]:
        ent.mineMode||ent.trapMode||(ent.entityFx&&ent.entityFx[0]); // ETAPA 4: aura do support na entidade
     if(fxRing){const rc={infernal:'#ff7a2a',frenzy:'#ff5a3c',meatshield:'#5a8aff',army:'#ffd94d',
        frigid:'#7fd8ff',frostmage:'#7fd8ff',guardian:'#ffd94d',companionship:'#7fe08a',
        exemplar:'#ffe9a8',pact:'#b78bff',sacrifice:'#ff5a4d',kinetic:'#c9a0ff',hive:'#c9e870',
        speed:'#a8e6ff',fresh:'#ffe94d',devour:'#9fe870',predator:'#ff5a3c',
        charged:'#ffe94d','high-impact':'#ffe94d',blastchain:'#ffb03c',locus:'#c9a0ff',
        flamewood:'#ff7a2a',focused:'#ffd94d',hextoad:'#9fe870'}[fxRing]||'#c9a0ff';
       ctx.strokeStyle=rc;ctx.globalAlpha=.8;ctx.lineWidth=2.4;ctx.beginPath();
       ctx.ellipse(p.x,p.y+ent.r*.85,ent.r+13+Math.sin(time*6)*2,(ent.r+13)*0.4,0,0,6.29);
       ctx.stroke();ctx.globalAlpha=1;}}
    if(ent.invuln)return;
    const w=Math.max(30,ent.r*2.2);
    ctx.fillStyle='rgba(0,0,0,.75)';ctx.fillRect(p.x-w/2,p.y-ent.r-16,w,5);
    ctx.fillStyle='#3ecf5a';ctx.fillRect(p.x-w/2,p.y-ent.r-16,w*clamp(ent.hp/ent.maxhp,0,1),5);
    if(ent.lifeMax>0){ctx.fillStyle='rgba(0,0,0,.75)';ctx.fillRect(p.x-w/2,p.y-ent.r-9,w,3);
      ctx.fillStyle='#f3d27a';ctx.fillRect(p.x-w/2,p.y-ent.r-9,w*clamp(ent.life/ent.lifeMax,0,1),3);}
    if(ent.kind==='trap'&&ent.armT>0){ctx.font='11px Georgia';ctx.fillStyle='#ffe9a8';ctx.fillText('armando…',p.x,p.y-ent.r-20);}};
  for(const tr of sortByDepth(traps))drawEntity(tr,22);
  for(const t of sortByDepth(totems))drawEntity(t,34);
  for(const l of lines)drawLineFx(ctx,l,S,time);
  for(const ds of dissolves){const p=S(ds);if(p.x<-90||p.y<-90||p.x>W+90||p.y>H+90)continue;
    const spr=ds.boss?bossSprite(ds):enemySprite(ds);
    if(spr){const k=ds.life/ds.lifeMax,sz=ds.r*(ds.boss?5.2:ds.elite?4.4:3.9)*(1+(1-k)*0.12),sw=sz*spr.width/spr.height;
      ctx.save();ctx.translate(p.x,p.y+ds.r*0.9);ctx.scale(ds.face,1);ctx.globalAlpha=k*0.75;
      ctx.drawImage(spr,-sw/2,-sz*0.92-(1-k)*16,sw,sz);ctx.restore();ctx.globalAlpha=1;}
    ctx.globalCompositeOperation='lighter';ctx.drawImage(glowSprite(ds.color),p.x-30,p.y-44,60,60);ctx.globalCompositeOperation='source-over';}
  for(const z of ezones){const p=S(z);if(p.x<-z.r||p.y<-z.r||p.x>W+z.r||p.y>H+z.r)continue;
    const k=1-clamp(z.t/z.tMax,0,1);
    ctx.fillStyle='rgba(255,60,40,.13)';ctx.beginPath();ctx.ellipse(p.x,p.y,z.r,z.r*0.5,0,0,6.29);ctx.fill();
    ctx.fillStyle='rgba(255,60,40,.30)';ctx.beginPath();ctx.ellipse(p.x,p.y,z.r*k,z.r*0.5*k,0,0,6.29);ctx.fill();
    ctx.strokeStyle=z.color;ctx.lineWidth=2.4;ctx.beginPath();ctx.ellipse(p.x,p.y,z.r,z.r*0.5,0,0,6.29);ctx.stroke();}
  const drawEnemy=e=>{const p=S(e);if(p.x<-90||p.y<-90||p.x>W+90||p.y>H+90)return;
    if(e.telegraphLine>0){ctx.strokeStyle='rgba(255,80,50,.55)';ctx.lineWidth=e.r*1.5;ctx.lineCap='round';
      const ta=e.chargeAng??Math.atan2(P.y-e.y,P.x-e.x);
      const _te=S({x:e.x+Math.cos(ta)*430,y:e.y+Math.sin(ta)*430});
      ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(_te.x,_te.y);ctx.stroke();}
    const spr=e.boss?bossSprite(e):enemySprite(e);
    const sz=e.r*(e.boss?5.2:e.elite?4.4:3.9);const sw=spr?sz*spr.width/spr.height:sz;
    ctx.fillStyle='rgba(0,0,0,.5)';ctx.beginPath();ctx.ellipse(p.x,p.y+e.r*0.9,e.r*0.9,e.r*0.32,0,0,6.29);ctx.fill();
    if(spr){const bobE=Math.abs(Math.sin(e.walkPhase||0))*(e.boss?2.5:4);
      ctx.save();ctx.translate(p.x,p.y+e.r*0.9-bobE);ctx.rotate(Math.sin(e.walkPhase||0)*(e.boss?0.02:0.05)+(e.atkAnim>0?(e.face||1)*0.16:0));ctx.scale((e.face||1)*(e.atkAnim>0?1.07:1),e.atkAnim>0?1.07:1);
      if(e.flash>0)ctx.globalAlpha=.55;
      ctx.drawImage(spr,-sw/2,-sz*0.92,sw,sz);ctx.restore();ctx.globalAlpha=1;
      {const shard=['#c1273a','#1b7a6e','#d4af37'][Math.abs(Math.floor(e.seed||0))%3];
       const sy=p.y-sz*0.52,sr=(e.boss?15:e.elite?11:8);
       ctx.fillStyle=shard;ctx.strokeStyle='#0a0a0f';ctx.lineWidth=2;
       ctx.beginPath();ctx.moveTo(p.x,sy-sr);ctx.lineTo(p.x+sr*.7,sy);
       ctx.lineTo(p.x,sy+sr);ctx.lineTo(p.x-sr*.7,sy);ctx.closePath();
       ctx.globalAlpha=.92;ctx.fill();ctx.globalAlpha=1;ctx.stroke();
       ctx.strokeStyle='rgba(255,233,168,.8)';ctx.lineWidth=1;
       ctx.beginPath();ctx.moveTo(p.x,sy-sr);ctx.lineTo(p.x,sy+sr);ctx.stroke();}
      if(e.hp<e.maxhp){ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(p.x-e.r-1,p.y-sz*0.82-1,e.r*2+2,6);ctx.fillStyle='#d63a3a';ctx.fillRect(p.x-e.r,p.y-sz*0.82,e.r*2*clamp(e.hp/e.maxhp,0,1),4);}}
    else{ctx.fillStyle=e.flash>0?'#ffffff':e.color;ctx.beginPath();ctx.arc(p.x,p.y,e.r,0,6.29);ctx.fill();}
    if(e.legionFrozen){ // 5A: gelo + ícone da recompensa + rachadura
      ctx.fillStyle=e.legionBroken?'rgba(168,230,255,.28)':'rgba(140,190,230,.42)';
      ctx.beginPath();ctx.ellipse(p.x,p.y-e.r*0.7,e.r*1.05,e.r*1.5,0,0,6.29);ctx.fill();
      ctx.strokeStyle=e.legionFaction?e.legionFaction.color:'#a8d8ff';ctx.lineWidth=2;
      ctx.beginPath();ctx.ellipse(p.x,p.y-e.r*0.7,e.r*1.05,e.r*1.5,0,0,6.29);ctx.stroke();
      if(e.legionBroken){ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=1.6;
        ctx.beginPath();ctx.moveTo(p.x-e.r*0.6,p.y-e.r*1.9);ctx.lineTo(p.x,p.y-e.r*0.9);
        ctx.lineTo(p.x+e.r*0.5,p.y-e.r*1.6);ctx.moveTo(p.x,p.y-e.r*0.9);
        ctx.lineTo(p.x-e.r*0.3,p.y);ctx.stroke();}
      ctx.font=(e.legionGeneral?'22px':'17px')+' serif';ctx.textAlign='center';
      ctx.fillText(e.legionGeneral?'👑':(e.legionReward?LEGION_REWARDS[e.legionReward].icon:'❄'),
        p.x,p.y-e.r*2.35+Math.sin(time*3+e.seed)*3);}
    if(e.blightMon){ctx.strokeStyle='rgba(159,232,112,.9)';ctx.lineWidth=2.4;
      ctx.beginPath();ctx.ellipse(p.x,p.y+e.r*0.85,e.r+7,(e.r+7)*0.4,0,0,6.29);ctx.stroke();
      ctx.font=(e.elite?'20px':'15px')+' serif';ctx.textAlign='center';
      ctx.fillText(e.elite?'👑🍄':'🍄',p.x,p.y-e.r-24);}
    if(e.ultMarked){ctx.strokeStyle='rgba(255,60,90,.95)';ctx.lineWidth=2.6;
      ctx.beginPath();ctx.ellipse(p.x,p.y+e.r*0.85,e.r+8,(e.r+8)*0.4,0,0,6.29);ctx.stroke();
      ctx.font='16px serif';ctx.textAlign='center';ctx.fillText('🔺',p.x,p.y-e.r-26);}
    if(e.ail){const icons=[e.ail.ignite&&e.ail.ignite.t>0?'🔥':'',e.ail.freeze>0?'🧊':e.ail.chill>0?'❄':'',
      e.ail.shock&&e.ail.shock.t>0?'⚡':'',e.ail.poison&&e.ail.poison.length?'☠':'',e.ail.bleed&&e.ail.bleed.t>0?'🩸':''].join('');
      if(icons){ctx.font='13px serif';ctx.textAlign='center';ctx.fillText(icons,p.x,p.y-e.r-24);}}
    if(e.curse&&e.curse.t>0){const cv=e.curse.group&&e.curse.group.vfx; // olho da maldição, cor própria
      if(cv)drawProjectileShape(ctx,p.x+18,p.y-e.r-34+Math.sin(time*4)*2,0,
        Object.assign({},cv,{size:1.0}),time,glowSprite);
      else{ctx.font='13px serif';ctx.textAlign='center';ctx.fillText(e.curse.icon||'🔮',p.x+16,p.y-e.r-24);}}
    if(e.brand&&e.brand.t>0){const bv=e.brand.group&&e.brand.group.vfx; // runa anexada
      if(bv)drawProjectileShape(ctx,p.x,p.y-e.r-46+Math.sin(time*5)*3,time*2,
        Object.assign({},bv,{size:1.2}),time,glowSprite);}
    if(e.absolution&&e.absolution.t>0){ctx.font='14px serif';ctx.textAlign='center';
      ctx.fillStyle='#ffd94d';ctx.fillText('✦',p.x+18,p.y-e.r-40);}
    if(e.wither&&e.wither.stacks>0){ctx.font='bold 11px Georgia';ctx.textAlign='center';
      ctx.fillStyle='#c9a0ff';ctx.fillText('☠×'+e.wither.stacks,p.x+20,p.y-e.r-24);}
    if(e.tether&&e.tether.t>0){ctx.strokeStyle='rgba(168,184,120,.9)';ctx.lineWidth=2.4;
      const _pp0=S(P);ctx.beginPath();ctx.moveTo(_pp0.x,_pp0.y-24);ctx.lineTo(p.x,p.y-10);ctx.stroke();}
    if(e.galvanic&&e.galvanic.t>0){ctx.strokeStyle='rgba(168,216,255,.85)';ctx.lineWidth=2.4;
      ctx.beginPath();ctx.arc(p.x,p.y-14,e.r+16+Math.sin(time*9)*3,0,6.29);ctx.stroke();}
    if(e.somatic&&e.somatic.t>0){ctx.strokeStyle='rgba(90,138,255,.9)';ctx.lineWidth=2.6;
      ctx.beginPath();ctx.arc(p.x,p.y-14,e.r+13+Math.sin(time*6)*2,0,6.29);ctx.stroke();}
    if(e.bane&&e.bane.t>0){ctx.font='13px serif';ctx.textAlign='center';
      ctx.fillStyle='#c9a0ff';ctx.fillText('☠',p.x-18,p.y-e.r-30);}
    if(e.mark&&e.mark.t>0){const mv=e.mark.group&&e.mark.group.vfx;
      if(mv)drawProjectileShape(ctx,p.x,p.y-e.r-38,0,Object.assign({},mv,{size:1.15}),time,glowSprite);
      ctx.strokeStyle='rgba(255,90,60,.85)';ctx.lineWidth=2;ctx.beginPath();
      ctx.ellipse(p.x,p.y+e.r*0.85,e.r+7,(e.r+7)*0.4,0,0,6.29);ctx.stroke();}
    if(e.contagion&&e.contagion.t>0){const cv=e.contagion.group&&e.contagion.group.vfx;
      if(cv)drawProjectileShape(ctx,p.x+14,p.y-e.r-30+Math.sin(time*4)*3,0,
        Object.assign({},cv,{size:0.95}),time,glowSprite);}
    if(e.blight&&e.blight.stacks>0){ctx.font='bold 11px Georgia';ctx.textAlign='center';
      ctx.fillStyle='#c9a0ff';ctx.fillText('☠×'+e.blight.stacks,p.x-18,p.y-e.r-24);}
    if(e.rootT>0){ctx.font='15px serif';ctx.textAlign='center';ctx.fillText('🪤',p.x,p.y+e.r+8);}
    {const st=[e.blindT>0?'👁':'' ,e.fleeT>0?'💨':'',e.maimT>0?'🦵':'',
      e.stunT>0?'💫':'',e.impale&&e.impale.n>0?'📌×'+e.impale.n:'',
      e.decay&&e.decay.t>0?'☠':''].join(''); // ETAPA 4 status do support
     if(st){ctx.font='12px serif';ctx.textAlign='center';ctx.fillText(st,p.x-20,p.y-e.r-24);}}
    if(e.converted>0){ctx.strokeStyle='rgba(127,224,200,.9)';ctx.lineWidth=2.4;ctx.beginPath();
      ctx.ellipse(p.x,p.y+e.r*0.85,e.r+6,(e.r+6)*0.4,0,0,6.29);ctx.stroke();
      ctx.font='13px serif';ctx.textAlign='center';ctx.fillText('✦',p.x,p.y-e.r-26);}
    if(e.possessed||e.essenceDrop){const ec=e.possessed?'#ffd94d':(e.essenceColor||'#7fe0c8');
      if(perf.glow!==false){ctx.globalCompositeOperation='lighter';
        ctx.drawImage(glowSprite(ec),p.x-44,p.y-e.r-64,88,88);ctx.globalCompositeOperation='source-over';}
      ctx.strokeStyle=ec;ctx.lineWidth=3;ctx.globalAlpha=.9;
      ctx.beginPath();ctx.ellipse(p.x,p.y+e.r*0.9,e.r+16+Math.sin(time*6)*3,(e.r+16)*0.42,0,0,6.29);
      ctx.stroke();ctx.globalAlpha=1;
      ctx.font='bold 12px Georgia';ctx.textAlign='center';ctx.fillStyle=ec;
      ctx.fillText(e.possessed?'👻 POSSUÍDO':'💎 '+e.essenceDrop,p.x,p.y-e.r-44);}
    if(e.boss&&e.name){ctx.font='bold 15px Georgia';ctx.textAlign='center';ctx.fillStyle='#f3d27a';ctx.fillText(e.name+'  '+'◆'.repeat(e.phase||1),p.x,p.y-e.r-16);}
    if(e.elite&&e.affix){ctx.strokeStyle=e.affix.color;ctx.lineWidth=2.6;ctx.globalAlpha=.85;
      ctx.beginPath();ctx.ellipse(p.x,p.y+e.r*0.9,e.r+12+Math.sin(time*6)*2,(e.r+12)*0.42,0,0,6.29);ctx.stroke();ctx.globalAlpha=1;
      ctx.font='bold 12px Georgia';ctx.textAlign='center';ctx.fillStyle=e.affix.color;
      ctx.fillText(e.affix.icon+' '+e.affix.name,p.x,p.y-e.r-30);
      if(e.shield>0){ctx.fillStyle='rgba(255,217,77,.35)';ctx.beginPath();ctx.arc(p.x,p.y-14,e.r+16,0,6.29);ctx.fill();}}
    if(e.elite||e.boss){ctx.strokeStyle=e.boss?'#c084ff':'rgba(255,120,60,.0)';ctx.lineWidth=3;
      ctx.beginPath();ctx.arc(p.x,p.y,e.r+5,0,6.29);ctx.stroke();
      ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(p.x-e.r,p.y-e.r-15,e.r*2,6);
      ctx.fillStyle='#d63a3a';ctx.fillRect(p.x-e.r,p.y-e.r-15,e.r*2*clamp(e.hp/e.maxhp,0,1),6);}  };
  for(const e of sortByDepth(enemies))if(isoDepth(e)<=isoDepth(P))drawEnemy(e);
  for(const mn of sortByDepth(minions))drawEntity(mn,27);
  for(const pr of projs){const p=S(pr);if(p.x<-50||p.y<-50||p.x>W+50||p.y>H+50)continue;
    const ang=isoAngle(pr.vx,pr.vy);
    if(pr.vfx){
      ctx.strokeStyle=pr.vfx.c1;ctx.globalAlpha=.5;ctx.lineWidth=3.4*pr.vfx.size;ctx.lineCap='round';
      {const _tp=S({x:pr.x-pr.vx*.055,y:pr.y-pr.vy*.055});ctx.beginPath();ctx.moveTo(_tp.x,_tp.y);ctx.lineTo(p.x,p.y);ctx.stroke();}ctx.globalAlpha=1;
      const wob=pr.vfx.wobble?Math.sin((time-(pr.born||0))*11)*pr.vfx.wobble:0;
      drawProjectileShape(ctx,p.x-Math.sin(ang)*wob,p.y+Math.cos(ang)*wob,ang,pr.vfx,time-(pr.born||0),glowSprite);
    }else{ctx.globalCompositeOperation='lighter';ctx.drawImage(glowSprite(pr.color),p.x-30,p.y-30,60,60);ctx.globalCompositeOperation='source-over';}}
  for(const pr of eprojs){const p=S(pr);if(p.x<-50||p.y<-50||p.x>W+50||p.y>H+50)continue;
    ctx.globalCompositeOperation='lighter';ctx.drawImage(glowSprite(pr.color),p.x-24,p.y-24,48,48);
    ctx.globalCompositeOperation='source-over';ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p.x,p.y,4,0,6.29);ctx.fill();}
  const drawPlayer=()=>{
  const pp=S(P);
  const port=portraitFx((cur().cls||'witch').toLowerCase());
  if(port){const ph=100,pw=ph*port.bright.width/port.bright.height;
    for(const gh of ghosts){const gp=S(gh);ctx.save();ctx.translate(gp.x,gp.y+22);ctx.scale(gh.face,1);
      ctx.globalAlpha=clamp(gh.life*1.5,0,.5);ctx.drawImage(port.sil,-pw/2,-100,pw,ph);ctx.restore();}
    ctx.globalAlpha=1;}
  const walkBob=Math.abs(Math.sin(P.movePhase))*4.5*P.moving;
  const bobY=Math.sin(performance.now()/180)*1.2-walkBob;
  ctx.fillStyle='rgba(0,0,0,.55)';ctx.beginPath();ctx.ellipse(pp.x,pp.y+20,20,7,0,0,6.29);ctx.fill();
  if(port){const ph=100,pw=ph*port.bright.width/port.bright.height;
    const lean=Math.sin(P.movePhase)*0.055*P.moving+(P.atkT>0?P.face*0.13:0);
    const squash=1+Math.sin(P.movePhase*2)*0.018*P.moving;
    ctx.save();ctx.translate(pp.x,pp.y+22+bobY);ctx.rotate(lean);ctx.scale(P.face,squash);
    ctx.globalAlpha=.85;
    for(const[ox,oy]of[[-2,0],[2,0],[0,-2],[0,2]])ctx.drawImage(port.sil,-pw/2+ox,-100+oy,pw,ph);
    ctx.globalAlpha=1;ctx.drawImage(port.bright,-pw/2,-100,pw,ph);
    if(P.atkT>0){ctx.globalAlpha=clamp(P.atkT*4,0,.75);ctx.drawImage(port.sil,-pw/2,-100,pw,ph);}
    ctx.restore();ctx.globalAlpha=1;
    if(P.atkT>0){ctx.globalCompositeOperation='lighter';
      ctx.drawImage(glowSprite(P.atkColor||'#fff'),pp.x+P.face*18-34,pp.y-72+bobY,68,68);
      ctx.globalCompositeOperation='source-over';}}
  ctx.strokeStyle='rgba(243,210,122,.75)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(pp.x,pp.y+27,36,11,0,0,6.29);ctx.stroke();
  if(P.levelFxT>0){const lf=P.levelFxT/1.1; // V11 pilar de luz do level-up
    ctx.globalCompositeOperation='lighter';
    ctx.drawImage(glowSprite('#ffd94d'),pp.x-70,pp.y-190,140,190);
    ctx.fillStyle='#ffd94d';ctx.globalAlpha=.38*lf;
    ctx.fillRect(pp.x-7,pp.y-230,14,240);ctx.globalAlpha=.2*lf;
    ctx.fillRect(pp.x-20,pp.y-200,40,210);ctx.globalAlpha=1;
    ctx.globalCompositeOperation='source-over';
    ctx.strokeStyle='#ffd94d';ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(pp.x,pp.y+27,44+(1-lf)*46,14+(1-lf)*12,0,0,6.29);ctx.stroke();}
  if(P.shrine&&P.shrine.t>0){ctx.strokeStyle=P.shrine.color;ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(pp.x,pp.y+27,48+Math.sin(time*5)*3,15,0,0,6.29);ctx.stroke();
    ctx.font='19px serif';ctx.textAlign='center';ctx.fillText(P.shrine.icon,pp.x,pp.y-96+bobY);}
  {let ai=0;for(const g of groups)if(g.behavior==='aura'||g.behavior==='trigger'){ // anel colorido por aura ativa
     const spec=specOf(g.active),ring=(spec&&spec.ring)||g.vfx.c1;
     const flesh=g.active==='Flesh and Stone';
     ctx.strokeStyle=flesh?(Math.sin(time*1.4)>0?'rgba(255,122,122,.85)':'rgba(232,216,168,.85)'):ring;
     ctx.globalAlpha=.75;ctx.lineWidth=2.4;ctx.beginPath();
     ctx.ellipse(pp.x,pp.y+27,46+ai*9,(46+ai*9)*0.32,time*1.1+ai,0,6.29);ctx.stroke();
     ctx.globalAlpha=1;
     const oa=time*1.6+ai*1.7; // forma da aura orbitando o jogador
     drawProjectileShape(ctx,pp.x+Math.cos(oa)*(52+ai*9),pp.y+8+Math.sin(oa)*(20+ai*3),0,
       Object.assign({},g.vfx,{size:0.85}),time,glowSprite);
     ai++;}
   if(P.bladeVortex.stacks>0&&P.bladeVortex.group){const bv=P.bladeVortex.group.vfx; // lâminas orbitando
     for(let i=0;i<Math.min(10,P.bladeVortex.stacks);i++){const a=time*5.2+i*6.283/Math.max(1,P.bladeVortex.stacks);
       drawProjectileShape(ctx,pp.x+Math.cos(a)*118,pp.y-16+Math.sin(a)*74,a+1.57,
         Object.assign({},bv,{size:1.25}),time,glowSprite);}}
   if(P.rfT>0){ctx.strokeStyle='rgba(255,90,42,.8)';ctx.lineWidth=4; // anel de chamas do RF
     ctx.beginPath();ctx.ellipse(pp.x,pp.y+16,150,102,0,0,6.29);ctx.stroke();
     ctx.strokeStyle='rgba(255,176,60,.55)';ctx.lineWidth=2.4;
     ctx.beginPath();ctx.ellipse(pp.x,pp.y+16,132,90,time,0,6.29);ctx.stroke();}
   if(P.kinetic.n>0){const kg=P.kinetic.group; // orbes cinéticos flutuantes
     for(let i=0;i<P.kinetic.n;i++){const a=time*2.6+i*6.283/Math.max(1,P.kinetic.n);
       if(kg)drawProjectileShape(ctx,pp.x+Math.cos(a)*58,pp.y-52+Math.sin(a)*24,0,
         Object.assign({},kg.vfx,{size:1.0}),time,glowSprite);}}
   if(P.cycloneT>0){ctx.strokeStyle='rgba(232,223,201,.85)';ctx.lineWidth=4; // redemoinho
     for(let k=0;k<3;k++){ctx.beginPath();
       ctx.ellipse(pp.x,pp.y+10,132-k*22,(132-k*22)*0.62,time*9+k*2.1,time*9+k*2.1+3.8);ctx.stroke();}}
   if(P.winterOrb&&P.winterOrb.stages>0&&P.winterOrb.group){const wo=P.winterOrb;
     drawProjectileShape(ctx,pp.x+Math.cos(time*3.4)*62,pp.y-54+Math.sin(time*3.4)*26,0,
       Object.assign({},wo.group.vfx,{size:1.1+wo.stages*0.14}),time,glowSprite);}
   if(P.plague&&P.plague.active){ctx.strokeStyle='rgba(159,232,112,.8)';ctx.lineWidth=3.4;
     ctx.beginPath();ctx.ellipse(pp.x,pp.y+14,150,100,time,0,6.29);ctx.stroke();
     ctx.fillStyle='rgba(120,200,80,.14)';ctx.beginPath();
     ctx.ellipse(pp.x,pp.y+14,150,100,0,0,6.29);ctx.fill();}
   if(P.energyBladeT>0)for(const sgn of[-1,1]) // lâminas de energia nas mãos
     drawProjectileShape(ctx,pp.x+sgn*40,pp.y-46+Math.sin(time*6+sgn)*4,sgn*0.7,
       {shape:'blade',c1:'#5ac8ff',c2:'#ffffff',size:1.5,spin:0},time,glowSprite);
   if(P.berserkT>0){ctx.strokeStyle='rgba(255,60,40,.85)';ctx.lineWidth=4;
     ctx.beginPath();ctx.arc(pp.x,pp.y-36,52+Math.sin(time*10)*4,0,6.29);ctx.stroke();}
   if(P.frostShieldT>0){ctx.strokeStyle='rgba(127,216,255,.8)';ctx.lineWidth=3.4; // cúpula
     ctx.beginPath();ctx.arc(pp.x,pp.y-8,86,Math.PI,0);ctx.stroke();
     ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=1.8;
     ctx.beginPath();ctx.arc(pp.x,pp.y-8,74,Math.PI,0);ctx.stroke();}
   if(P.link&&P.link.t>0&&P.link.target&&!P.link.target.dead){const lk=P.link; // feixe do link
     ctx.strokeStyle=lk.group.vfx.c1;ctx.globalAlpha=.85;ctx.lineWidth=4;ctx.lineCap='round';
     ctx.beginPath();ctx.moveTo(pp.x,pp.y-36);
     const _lt=S(lk.target);
     ctx.quadraticCurveTo((pp.x+_lt.x)/2,(pp.y+_lt.y)/2-70,
       _lt.x,_lt.y-28);ctx.stroke();ctx.globalAlpha=1;
     drawProjectileShape(ctx,_lt.x,_lt.y-52,0,
       Object.assign({},lk.group.vfx,{size:1.0}),time,glowSprite);}
   for(const g of groups)if(g._orbs>0)for(let i=0;i<g._orbs;i++){ // orbes do Storm Burst acumulando
     const a=time*3.4+i*6.283/Math.max(1,g._orbs);
     drawProjectileShape(ctx,pp.x+Math.cos(a)*52,pp.y-46+Math.sin(a)*20,0,
       Object.assign({},g.vfx,{size:1.05}),time,glowSprite);}}
  {const rings=[];
   if(groups.some(g=>g.active==='Blood and Sand'))
     rings.push([P.stance==='blood'?'rgba(255,90,60,.8)':'rgba(232,216,168,.8)',44]);
   if(P.smiteT>0)rings.push(['rgba(255,217,77,.9)',52]);
   if(P.fortifyT>0)rings.push(['rgba(255,233,168,.85)',60]);
   if(P.bannerT>0)rings.push(['rgba(255,90,60,.65)',68]);
   rings.forEach(([c,r],i)=>{ctx.strokeStyle=c;ctx.lineWidth=2.2;ctx.beginPath();
     ctx.ellipse(pp.x,pp.y+27,r,r*0.32,time*1.4+i,0,6.29);ctx.stroke();});
   if(P.guard){ctx.strokeStyle='rgba(216,222,232,.9)';ctx.lineWidth=3;
     ctx.beginPath();ctx.arc(pp.x,pp.y-34,44,0,6.29);ctx.stroke();
     ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1.6;
     ctx.beginPath();ctx.arc(pp.x,pp.y-34,38,0,6.29);ctx.stroke();}
   if(P.retaliation){ctx.font='bold 13px Georgia';ctx.textAlign='center';
     ctx.fillStyle='#ffd94d';ctx.fillText('⚔ Retaliação pronta',pp.x,pp.y-96+bobY);}
   {const SB={arcane:'🔮Arcane Surge',fortify:'🛡Fortify',rage:'😤Rage',inspiration:'✦Inspiration',
      trinity:'◉Trinity',unholy:'◉Unholy Trinity',lifetap:'🩸Lifetap',trauma:'🦴Trauma',
      momentum:'💨Momentum',onslaught:'⚡Onslaught',cruelty:'☠Cruelty',eclipse:'🌑Eclipse',
      pacifism:'🕊Pacifism',secondwind:'↻Second Wind',urgent:'📣Urgent',infused:'◉Infused',
      archmage:'🔮Archmage',bloodthirst:'🩸Bloodthirst','vaal-temptation':'🔴Vaal Temptation',
      transfusion:'🩸Transfusion',unleash:'◉Unleash',overexertion:'⚔Overexertion'};
    const buffs=[P.exert?'⚔Exert':null,P.tempestT>0?'⚡Tempest':null,
      P.arcticT>0?'❄Arctic':null,P.corruptingT>0?'🩸Corrupting':null,P.galvanicT>0?'⚡Galvanic':null,
      P.staticT>0?'⚡Static':null,P.elusiveT>0?'👻Elusive':null,
      ...Object.keys(P.supportBuffs||{}).filter(k=>P.supportBuffs[k]>0&&SB[k]).map(k=>SB[k])].filter(Boolean);
    // ETAPA 4: anéis de aura-mode/blasphemy + orbes de Inspiration/Trinity
    let ai2=0;for(const g of groups){const gm=modsOf(g);
      const mode=gm.blasphemy?'blasphemy':gm.auraModes[0];
      if(!mode)continue;
      ctx.strokeStyle={blasphemy:'rgba(183,139,255,.85)',arrogance:'rgba(255,60,50,.9)',
        generosity:'rgba(127,224,138,.85)',eternal:'rgba(255,217,77,.9)',
        bloodbanner:'rgba(255,40,40,.9)'}[mode]||'#c9a0ff';
      ctx.globalAlpha=.8;ctx.lineWidth=2.6;ctx.beginPath();
      const rr=(mode==='blasphemy'?150:82)+ai2*12;
      ctx.ellipse(pp.x,pp.y+24,rr,rr*0.55,time*1.3+ai2,0,6.29);ctx.stroke();ctx.globalAlpha=1;ai2++;}
    if(P.inspiration>0)for(let i=0;i<P.inspiration;i++){const a=time*3+i*6.283/Math.max(1,P.inspiration);
      ctx.fillStyle='#c9a0ff';ctx.beginPath();
      ctx.arc(pp.x+Math.cos(a)*46,pp.y-58+Math.sin(a)*16,4,0,6.29);ctx.fill();}
    if(P.trinityT>0)['#ff8a3c','#7fd8ff','#ffe94d'].forEach((c,i)=>{const a=time*3.4+i*2.09;
      ctx.fillStyle=c;ctx.beginPath();
      ctx.arc(pp.x+Math.cos(a)*56,pp.y-46+Math.sin(a)*20,5,0,6.29);ctx.fill();});
    if(buffs.length){ctx.font='bold 11px Georgia';ctx.textAlign='center';ctx.fillStyle='#e8dfc9';
      ctx.fillText(buffs.join(' · '),pp.x,pp.y-108+bobY);}}}
  ctx.fillStyle='rgba(0,0,0,.85)';ctx.fillRect(pp.x-27,pp.y-84+bobY,54,8);
  ctx.fillStyle='#3ecf5a';ctx.fillRect(pp.x-26,pp.y-83+bobY,52*clamp(P.hp/P.maxhp,0,1),6);
  if(P.maxes>0){ctx.fillStyle='rgba(140,220,255,.85)';ctx.fillRect(pp.x-26,pp.y-83+bobY,52*clamp(P.es/P.maxes,0,1),3);}
  };
  drawPlayer();
  for(const e of sortByDepth(enemies))if(isoDepth(e)>isoDepth(P))drawEnemy(e);
  for(const pr of _props)if(pr.depth>isoDepth(P))drawIsoProp(S,pr,true);
  ctx.globalCompositeOperation='lighter';
  for(const p of parts){const _q=S(p),px=_q.x,py=_q.y;
    if(px<-20||py<-20||px>W+20||py>H+20)continue;
    if(p.shape)drawParticle(ctx,Object.assign({},p,{x:px,y:py}));
    else{ctx.globalAlpha=clamp(p.life*2,0,1);ctx.fillStyle=p.color;
      ctx.beginPath();ctx.arc(px,py,p.r,0,6.29);ctx.fill();}}
  ctx.globalCompositeOperation='source-over';
  ctx.globalAlpha=1;ctx.font='bold 14px Georgia';ctx.textAlign='center';
  for(const f of floaters){const _q=S(f),fx=_q.x,fy=_q.y;
    if(fx<-60||fy<-30||fx>W+60||fy>H+30)continue;
    ctx.globalAlpha=clamp(f.life*1.6,0,1);ctx.fillStyle=f.color;
    ctx.fillText(f.text,fx,fy);}
  drawMineDarkness(S); // 2A escuridão com furos de luz
  {const wth=weatherFor(runSel); // V12: clima leve por ato (sem estado, teto por qualidade)
   const wn=perf.quality==='baixa'?18:perf.quality==='media'?40:wth.n;
   ctx.strokeStyle=wth.color;ctx.fillStyle=wth.color;ctx.lineWidth=1.4;
   for(let i=0;i<wn;i++){const seed=i*127.1;
     const fall=wth.kind==='rain'?420:wth.kind==='sand'?90:55;
     const x=((seed*7+time*(wth.kind==='sand'?160:26))%(W+60))-30;
     const y=((seed*13+time*fall)%(H+40))-20;
     if(wth.kind==='rain'){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-4,y+13);ctx.stroke();}
     else{ctx.beginPath();ctx.arc(x+Math.sin(time*2+seed)*8,y,wth.kind==='embers'?2.2:2.8,0,6.29);ctx.fill();}}}
  ctx.globalAlpha=1;ctx.drawImage(vignette(),0,0);
  /* adaptativo: orçamento de desenho ~11ms; acima, corta partículas/
     floaters (dynScale), abaixo recupera — horda não engasga */
  drawEma=drawEma*0.92+(performance.now()-_t0)*0.08;
  const want=drawEma>13?0.45:drawEma>11?0.65:drawEma>9?0.85:1;
  if(Math.abs(want-dynScale)>0.01){dynScale=want;applyPerfSettings(loadPerfSettings());}
  if(joy){ctx.strokeStyle='rgba(243,210,122,.6)';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(joy.sx,joy.sy,44,0,6.29);ctx.stroke();
    ctx.fillStyle='rgba(243,210,122,.7)';ctx.beginPath();ctx.arc(joy.x,joy.y,18,0,6.29);ctx.fill();}
}

/* ---------- Eco de Assinatura (autoral, refs-ui/VFX-SFX-AUTORAL.md) ----------
   Ressonância cheia + tecla R: antecipação (motivo contrai + nota subindo)
   -> impacto em área (motivo explode + acorde + hitstop/shake leve)
   -> resíduo gravado no chão. Dano escala com a skill mais forte da build;
   elemento dominante tinge cor/timbre. Caps e Opções respeitados. */
function echoDominantGroup(){
  let best=null,bd=-1;
  for(const g of groups){if(g.behavior==='aura')continue;
    const d=groupDamage(g,ECHO_BASE_DAMAGE);if(d>bd){bd=d;best=g;}}
  return best;}
export function unleashEcho(){
  if(mode!=='playing'||!P)return false;
  const sig=signatureFor(cur()&&cur().cls);
  if(!resonanceReady(echoRes)){
    floater(P.x,P.y-62,'◉ Eco '+Math.round(echoRes.value)+'% — mate e crit pra encher',sig.color);
    return false;}
  resonanceSpend(echoRes);
  const g=echoDominantGroup();
  const element=g?elemOf(g,modsOf(g)).name:'physical';
  if(echoFx.length>=ECHO_FX_CAP)echoFx.shift();
  echoFx.push({x:P.x,y:P.y,phase:'anticipation',t:0,dur:ECHO_ANTICIPATION,
    sig,element,group:g});
  echoSfx(sig,element,'anticipation');
  floater(P.x,P.y-66,'◉ '+sig.name+'!',sig.color);
  updateBuild();return true;}
function updateEchoFx(dt){
  for(const fx of echoFx){fx.t+=dt;
    if(fx.phase==='anticipation'&&fx.t>=fx.dur){ // impacto
      fx.phase='impact';fx.t=0;fx.dur=0.34;fx.x=P?P.x:fx.x;fx.y=P?P.y:fx.y;
      hitstopT=ECHO_HITSTOP;
      if(perf.shake!==false)shake=Math.max(shake,5);
      echoSfx(fx.sig,fx.element,'impact');
      burst(fx.x,fx.y,echoElement(fx.element).color,26,300);
      burst(fx.x,fx.y,fx.sig.color,18,210);
      const g=fx.group;
      grid.query(fx.x,fx.y,ECHO_RADIUS+48,o=>{
        if(o.hp>0&&!o.dead&&dist2(fx,o)<(ECHO_RADIUS+o.r)*(ECHO_RADIUS+o.r))
          hurtEnemy(o,g?groupDamage(g,ECHO_BASE_DAMAGE):ECHO_BASE_DAMAGE*2,false,
            {element:fx.element,knock:1.4,noChain:true});});
    }else if(fx.phase==='impact'&&fx.t>=fx.dur){
      fx.phase='residue';fx.t=0;fx.dur=ECHO_RESIDUE;
      echoSfx(fx.sig,fx.element,'residue');
    }}
  echoFx=echoFx.filter(fx=>fx.t<fx.dur);}
function drawEchoFx(S){
  for(const fx of echoFx){const p=S(fx);
    if(p.x<-ECHO_RADIUS-60||p.y<-ECHO_RADIUS-60||p.x>W+ECHO_RADIUS+60||p.y>H+ECHO_RADIUS+60)continue;
    const{ r,alpha }=echoLayerFx(fx.phase,fx.t/fx.dur);
    ctx.save();ctx.translate(p.x,p.y);ctx.scale(1,.5); /* eco no chão iso */
    ctx.strokeStyle=fx.phase==='residue'?fx.sig.color:echoElement(fx.element).color;
    if(perf.quality!=='baixa'){ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=14;}
    drawMotif(ctx,fx.sig.motif,r,alpha*perf.vfxAlpha,time,fx.phase);
    ctx.restore();}}
export {newRun,update,draw,useFlask,dash,doCarry,endRun,keys,labEnchantUse};
export function chooseLevel(c,target){c.apply(target);mode='playing';updateBuild();}
/* Toggle "sem gemas no level-up": persiste no personagem (vale nas próximas
   runs até desligar). Ligado = level-up só oferece melhorias. */
export function setNoGemLevelUp(v){const ch=cur();if(!ch)return;ch.noGemLevelUp=!!v;persist();updateBuild();
  toast(ch.noGemLevelUp?'Level-up sem gemas: só melhorias.':'Gemas voltaram ao level-up.');}
export function bossContinue(){runDepth++;bossT=120;bossActive=false;mode='playing';toast('Profundidade '+(runDepth+1)+' — score +40%, monstros mais fortes. Sobreviva!');}
export function bossEnd(){endRun(true,'boss');}
export function portal(){if(mode==='playing')endRun(true,'portal');}
export function setJoy(j){joy=j;}
