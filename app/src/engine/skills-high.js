/* Identidade das ativas base req 17+ (refs-ui/skills-ref-alto.md, 122:
   req24×38 + req28×59 + req34×24 + req38×1). Spec pura e testável:
   run.js executa; aqui só o que torna cada skill ela mesma. Adaptação
   survivors (mira automática, loop por cooldown) continua no run.js —
   identidade não se adapta: gatilho não atira, movimento move o jogador,
   Convocation recolhe (não invoca), brand gruda, canalizada carrega. */
import {LOW_SPECS} from './skills-low.js';
import {MID_SPECS} from './skills-mid.js';
const S=(behavior,extra)=>Object.assign({behavior},extra||{});
export const HIGH_SPECS={
  /* ---------- req 24: auras, maldições, warcries, gatilhos ---------- */
  "Alchemist's Mark":S('mark',{markKind:'alchemist',duration:8,singleTarget:true,accumulate:true,explodeThreshold:0.18,sound:'splash',cd:3.5}),
  'Anger':S('aura',{reserve:50,ring:'#ff7a2a',sound:'bell'}),
  'Autoexertion':S('trigger',{triggerKind:'warcry',reserve:15,ring:'#ff8a3c',ownDamage:0,sound:'trigger',cd:2.4}),
  'Automation':S('trigger',{triggerKind:'spell',reserve:25,ring:'#7fe0c8',ownDamage:0,sound:'trigger',cd:1.7}),
  'Bane':S('bane',{r:215,dmg:22,dotDps:14,duration:5,appliesLinkedCurses:true,spreadsOnKill:true,sound:'drain',cd:1.6}),
  "Battlemage's Cry":S('warcry',{cry:'battlemage',r:230,exert:2,exertMul:1.5,spellTriggerOnMelee:true,sound:'warcry',cd:5}),
  'Conductivity':S('curse',{curseKind:'conductivity',element:'lightning',icon:'⚡',color:'#ffe94d',r:340,duration:7,sound:'mark',cd:3.5}),
  'Convocation':S('convocation',{ownDamage:0,recallMinions:true,minionRegenT:4,sound:'blink',cd:3.2}),
  'Despair':S('curse',{curseKind:'despair',element:'chaos',icon:'☠',color:'#b78bff',r:340,duration:7,sound:'mark',cd:3.5}),
  'Determination':S('aura',{reserve:50,ring:'#d8a05a',sound:'bell'}),
  'Discipline':S('aura',{reserve:50,ring:'#8a7aff',sound:'bell'}),
  'Dread Banner':S('banner',{reserve:10,r:260,life:8,dread:true,impale:true,sound:'bell',cd:5}),
  'Elemental Weakness':S('curse',{curseKind:'elemental-weakness',icon:'✦',color:'#ffb03c',r:340,duration:7,sound:'mark',cd:3.5}),
  'Energy Blade':S('buff',{buff:'energy-blade',life:8,ownDamage:0,esSacrifice:true,lightningBonus:true,sound:'thunder',cd:6}),
  'Enfeeble':S('curse',{curseKind:'enfeeble',icon:'◐',color:'#8a93a8',r:340,duration:7,lessDamageDealt:0.8,slow:true,sound:'mark',cd:3.5}),
  'Flammability':S('curse',{curseKind:'flammability',element:'fire',icon:'🔥',color:'#ff7a2a',r:340,duration:7,sound:'mark',cd:3.5}),
  'Frostbite':S('curse',{curseKind:'frostbite',element:'cold',icon:'❄',color:'#7fd8ff',r:340,duration:7,sound:'mark',cd:3.5}),
  "General's Cry":S('warcry',{cry:'general',r:230,mirageCap:5,fromCorpses:true,sound:'warcry',cd:5}),
  'Grace':S('aura',{reserve:50,ring:'#7fe0a8',sound:'bell'}),
  'Haste':S('aura',{reserve:50,ring:'#7fe0c8',sound:'bell'}),
  'Hatred':S('aura',{reserve:50,ring:'#7fd8ff',sound:'bell'}),
  'Infernal Cry':S('warcry',{cry:'infernal',r:230,exert:2,exertMul:1.5,combust:true,sound:'warcry',cd:5}),
  'Malevolence':S('aura',{reserve:50,ring:'#9fe870',sound:'bell'}),
  'Petrified Blood':S('buff',{buff:'petrified',life:10,ownDamage:0,lowLife:true,preventBelowHalf:true,sound:'splash',cd:8}),
  'Plague Bearer':S('player-aura',{kind:'plague',r:165,maxStacks:20,dotPerStack:4,irradiate:true,sound:'splash',cd:1.2}),
  'Pride':S('aura',{reserve:50,ring:'#ff8a3c',sound:'bell'}),
  'Punishment':S('curse',{curseKind:'punishment',icon:'⚔',color:'#ff5a3c',r:340,duration:7,lowLifeBonus:true,sound:'mark',cd:3.5}),
  'Purity of Elements':S('aura',{reserve:50,ring:'#ffb03c',sound:'bell'}),
  'Purity of Fire':S('aura',{reserve:35,ring:'#ff8a3c',sound:'bell'}),
  'Purity of Ice':S('aura',{reserve:35,ring:'#7fd8ff',sound:'bell'}),
  'Purity of Lightning':S('aura',{reserve:35,ring:'#ffe94d',sound:'bell'}),
  'Rallying Cry':S('warcry',{cry:'rallying',r:260,buffByPower:true,regenMana:true,sound:'warcry',cd:5}),
  'Spellslinger':S('trigger',{triggerKind:'spellslinger',reserve:25,ring:'#c9a0ff',ownDamage:0,sound:'trigger',cd:1.0}),
  'Temporal Chains':S('curse',{curseKind:'temporal-chains',icon:'⌛',color:'#c9a0ff',r:340,duration:7,slow:true,sound:'mark',cd:3.5}),
  'Vengeful Cry':S('warcry',{cry:'vengeful',r:230,gateSavage:true,rage:true,sound:'warcry',cd:5}),
  'Vulnerability':S('curse',{curseKind:'vulnerability',icon:'🩸',color:'#d63a3a',r:340,duration:7,sound:'mark',cd:3.5}),
  'Wrath':S('aura',{reserve:50,ring:'#ffe94d',sound:'bell'}),
  'Zealotry':S('aura',{reserve:50,ring:'#ffd94d',sound:'bell'}),
  /* ---------- req 28 ---------- */
  'Animate Guardian':S('minion',{kind:'guardian',cap:1,equipped:true,sound:'hammer'}),
  'Armageddon Brand':S('brand',{brand:'armageddon',cap:3,tick:0.95,meteor:true,sound:'mark',cd:1.4}),
  'Artillery Ballista':S('totem',{totemKind:'artillery',attack:'rain',totemCap:1,sound:'cut'}),
  'Ball Lightning':S('projectile',{count:1,speed:295,life:2.3,r:15,pierce:99,orbZap:true,zapR:165,zapInterval:0.42,sound:'thunder',cd:1.05}),
  'Blade Flurry':S('channel',{channel:'blade-flurry',range:150,dmg:11,stages:6,releaseBlades:true,sound:'cut',cd:0.24}),
  'Bladefall':S('rain',{rainKind:'bladefall',arrows:8,r:155,dmg:14,bladesGround:true,sound:'cut',cd:1.5}),
  'Bladestorm':S('melee',{mode:'bladestorm',range:155,dmg:26,stormZoneT:3.6,stormR:118,sound:'cut',cd:1.1}),
  'Blast Rain':S('rain',{rainKind:'blast',arrows:9,r:150,dmg:13,explode:true,sound:'explosion',cd:1.3}),
  'Boneshatter':S('melee',{mode:'boneshatter',range:145,dmg:28,trauma:true,aoePulse:true,sound:'slam',cd:0.95}),
  'Charged Dash':S('movement',{move:'charged-dash',movePlayer:true,delay:0.55,dmg:26,aoe:130,sound:'thunder',cd:2.8}),
  'Conflagration':S('rain',{rainKind:'conflagration',arrows:7,r:150,dmg:14,stuckChain:true,sound:'explosion',cd:1.5}),
  'Consecrated Path':S('movement',{move:'consecrated-path',movePlayer:true,aoe:145,dmg:27,consecratedGround:true,sound:'hammer',cd:2.6}),
  'Crackling Lance':S('lance',{range:560,dmg:24,intensify:true,sound:'thunder',cd:0.55}),
  'Cremation':S('projectile',{count:1,lob:true,lobAoe:92,geyser:true,geyserT:3.6,sound:'explosion',cd:1.6}),
  'Cyclone':S('movement',{move:'cyclone',movePlayer:true,channelMove:true,r:150,dmg:15,sound:'cut',cd:1.6}),
  'Dark Pact':S('dark-pact',{aoe:150,dmg:30,sacrificeMinion:true,chainsMinions:true,sound:'drain',cd:1.15}),
  'Discharge':S('discharge',{r:235,dmg:26,consumeCharges:true,triElement:true,sound:'thunder',cd:1.6}),
  'Divine Blast':S('divine-blast',{aoe:130,dmg:24,delayedOrb:true,delay:0.9,sound:'hammer',cd:1.5}),
  'Divine Ire':S('channel',{channel:'divine-ire',range:520,dmg:10,stages:10,releaseWave:true,sound:'hammer',cd:0.22}),
  'Dominating Blow':S('melee',{mode:'dominating',range:140,dmg:26,sentinelCap:5,sentinelOnKill:true,sound:'hammer',cd:0.85}),
  'Earthquake':S('melee',{mode:'earthquake',range:165,dmg:27,aftershock:true,aftershockDelay:0.85,sound:'slam',cd:1.2}),
  'Explosive Arrow':S('projectile',{count:3,spread:0.14,speed:640,fuse:true,fuseT:1.1,aoe:125,sound:'explosion',cd:0.95}),
  'Explosive Concoction':S('projectile',{count:1,lob:true,lobAoe:118,flaskCost:1,triElement:true,sound:'explosion',cd:0.95}),
  'Eye of Winter':S('projectile',{count:1,speed:320,life:2.1,r:13,pierce:99,spiralShards:true,shardInterval:0.3,sound:'shatter',cd:1.2}),
  'Firestorm':S('rain',{rainKind:'firestorm',arrows:9,r:160,dmg:13,burningGround:true,sound:'explosion',cd:1.6}),
  'Flameblast':S('channel',{channel:'flameblast',r:120,dmg:18,stages:6,growingCircle:true,sound:'explosion',cd:0.3}),
  'Flamethrower Trap':S('trap',{trapEffect:'flamethrower',cone:true,coneT:3.2,sound:'explosion'}),
  'Glacial Cascade':S('cascade',{range:430,dmg:22,spikes:6,sound:'shatter',cd:1.05}),
  'Hexblast':S('hexblast',{aoe:155,dmg:28,consumesCurse:true,cursedMul:2.1,sound:'drain',cd:1.1}),
  'Holy Hammers':S('melee',{mode:'holy-hammers',range:155,dmg:26,cascade:true,powerSideHammers:true,sound:'hammer',cd:1.05}),
  'Ice Crash':S('melee',{mode:'ice-crash',range:150,dmg:25,stagedRings:3,sound:'shatter',cd:1.05}),
  'Ice Trap':S('trap',{trapEffect:'ice',freeze:true,sound:'shatter'}),
  'Kinetic Blast':S('projectile',{count:3,spread:0.18,speed:600,aoe:95,aoeFrac:0.75,explodeOnEnd:true,sound:'thunder',cd:0.8}),
  'Kinetic Rain':S('rain',{rainKind:'kinetic',arrows:8,r:155,dmg:13,markers:true,homingRain:true,sound:'thunder',cd:1.4}),
  'Lancing Steel':S('projectile',{count:5,spread:0.15,speed:660,impale:true,steelShards:true,sound:'cut',cd:0.8}),
  'Lightning Conduit':S('conduit',{dmg:30,shockedOnly:true,removesShock:true,sound:'thunder',cd:1.2}),
  'Lightning Spire Trap':S('trap',{trapEffect:'spire',spireT:3.4,zapInterval:0.45,sound:'thunder'}),
  'Penance Brand':S('brand',{brand:'penance',cap:3,tick:0.55,explodeOnExpire:true,sound:'mark',cd:1.4}),
  'Pestilent Strike':S('melee',{mode:'pestilent',range:140,dmg:24,poisonSpread:true,sound:'splash',cd:0.85}),
  'Pyroclast Mine':S('trap',{trapEffect:'pyroclast',mine:true,novaProjectiles:9,critAura:true,sound:'explosion'}),
  'Rage Vortex':S('rage-vortex',{dmg:16,zoneT:3.4,r:118,consumeRage:true,movingZone:true,sound:'cut',cd:1.8}),
  'Raise Spectre':S('minion',{kind:'spectre',cap:3,fromCorpse:true,ranged:true,inheritsCorpse:true,sound:'bell'}),
  'Reap':S('reap',{range:230,arcHalf:1.05,dmg:26,dot:true,bloodCharges:true,sound:'cut',cd:0.95}),
  'Scourge Arrow':S('channel',{channel:'scourge',dmg:16,stages:5,thornPods:true,sound:'splash',cd:0.26}),
  'Seismic Trap':S('trap',{trapEffect:'seismic',waves:5,waveInterval:0.5,sound:'slam'}),
  'Shock Nova':S('shock-nova',{r:205,dmg:24,ringBonus:true,sound:'thunder',cd:1.35}),
  'Shockwave Totem':S('totem',{totemKind:'shockwave',attack:'nova',totemCap:1,sound:'slam'}),
  'Somatic Shell':S('projectile',{count:1,speed:580,somaticBarrier:true,chainOnBreak:true,sound:'bell',cd:1.1}),
  'Soulrend':S('projectile',{count:1,speed:500,homing:true,life:1.8,soulrendDot:true,sound:'drain',cd:0.95}),
  'Spectral Shield Throw':S('projectile',{count:1,speed:620,shieldThrow:true,bounces:3,returns:true,sound:'cut',cd:0.95}),
  'Storm Rain':S('rain',{rainKind:'storm',arrows:8,r:155,dmg:12,stormZone:true,sound:'thunder',cd:1.4}),
  'Stormbind':S('channel',{channel:'stormbind',dmg:20,runes:5,chainRunes:true,sound:'thunder',cd:0.3}),
  'Summon Reaper':S('minion',{kind:'reaper',cap:1,consumesMinions:true,bleed:true,sound:'cut'}),
  'Tectonic Slam':S('melee',{mode:'tectonic',range:160,dmg:27,fissures:3,consumeEndurance:true,sound:'slam',cd:1.05}),
  'Thunderstorm':S('thunderstorm',{r:185,dmg:15,zoneT:4.2,blind:true,thunderburst:true,sound:'thunder',cd:2.6}),
  'Tornado Shot':S('projectile',{count:1,speed:650,splitOnHit:true,secondary:8,sound:'cut',cd:0.85}),
  'Vortex':S('vortex',{r:175,dmg:24,dotZone:true,zoneT:3.4,sound:'shatter',cd:1.5}),
  'Wild Strike':S('melee-projectile',{mode:'wild',range:140,dmg:25,randomSecondary:true,triElement:true,projCount:1,sound:'cut',cd:0.85}),
  'Winter Orb':S('channel',{channel:'winter-orb',dmg:15,stages:6,orbital:true,stageDecay:true,sound:'shatter',cd:0.34}),
  /* ---------- req 34 + 38 ---------- */
  'Ambush':S('movement',{move:'ambush',movePlayer:true,behindTarget:true,critBuff:true,sound:'blink',cd:3.2}),
  'Berserk':S('buff',{buff:'berserk',ownDamage:0,consumeRage:true,sound:'warcry',cd:5}),
  'Destructive Link':S('link',{linkKind:'destructive',life:8,ownDamage:0,sound:'link',cd:4}),
  'Flame Link':S('link',{linkKind:'flame',life:8,ownDamage:0,sound:'link',cd:4}),
  'Frost Shield':S('guard',{guard:'frostshield',life:5,ownDamage:0,dome:true,explodeOnExpire:true,sound:'shatter',cd:5}),
  'Frozen Legion':S('frozen-legion',{soldiers:5,dmg:24,shatter:true,sound:'shatter',cd:2.2}),
  'Hydrosphere':S('sphere',{sphereKind:'hydro',r:145,dmg:14,zoneT:5,follows:true,pulse:true,sound:'splash',cd:3}),
  'Immortal Call':S('guard',{guard:'immortal',life:2.2,ownDamage:0,consumeEndurance:true,sound:'bell',cd:4.5}),
  'Intuitive Link':S('link',{linkKind:'intuitive',life:8,ownDamage:0,triggersLinked:true,sound:'link',cd:4}),
  'Phase Run':S('movement',{move:'phase-run',movePlayer:true,consumeFrenzy:true,phasing:true,speedBuff:true,sound:'blink',cd:3}),
  'Protective Link':S('link',{linkKind:'protective',life:8,ownDamage:0,absorbForAlly:true,sound:'link',cd:4}),
  'Sigil of Power':S('sigil',{r:175,zoneT:6,stages:4,buffSpells:true,ownDamage:0,sound:'bell',cd:4}),
  'Snipe':S('channel',{channel:'snipe',dmg:22,stages:5,pierce:true,critStages:true,sound:'cut',cd:0.3}),
  'Soul Link':S('link',{linkKind:'soul',life:8,ownDamage:0,esForAlly:true,sound:'link',cd:4}),
  'Summon Carrion Golem':S('minion',{kind:'golem',cap:1,golemKind:'carrion',golemBuff:'minion-damage',sound:'splash'}),
  'Summon Chaos Golem':S('minion',{kind:'golem',cap:1,golemKind:'chaos',golemBuff:'less-physical',sound:'drain'}),
  'Summon Flame Golem':S('minion',{kind:'golem',cap:1,golemKind:'flame',golemBuff:'damage',ranged:true,sound:'explosion'}),
  'Summon Ice Golem':S('minion',{kind:'golem',cap:1,golemKind:'ice',golemBuff:'crit',sound:'shatter'}),
  'Summon Lightning Golem':S('minion',{kind:'golem',cap:1,golemKind:'lightning',golemBuff:'speed',ranged:true,sound:'thunder'}),
  'Summon Stone Golem':S('minion',{kind:'golem',cap:1,golemKind:'stone',golemBuff:'regen',slam:true,sound:'slam'}),
  'Temporal Rift':S('temporal-rift',{ownDamage:0,rewind:true,rewindSeconds:4,sound:'rift',cd:6}),
  'Tornado':S('sphere',{sphereKind:'tornado',r:135,dmg:15,zoneT:4.5,movingZone:true,reflectProjectiles:true,sound:'splash',cd:3}),
  'Vampiric Link':S('link',{linkKind:'vampiric',life:8,ownDamage:0,leechAlly:true,sound:'link',cd:4}),
  'Void Sphere':S('sphere',{sphereKind:'void',r:160,dmg:15,zoneT:3.6,pull:true,dot:true,sound:'drain',cd:3}),
  'Arcanist Brand':S('brand',{brand:'arcanist',cap:1,tick:0.8,triggersLinked:true,sound:'mark',cd:1.6}),
};
export const HIGH_NAMES=Object.keys(HIGH_SPECS);
export function highSpec(name){return HIGH_SPECS[name]||null;}
/* Famílias de som novas da faixa alta (audio.js sintetiza) */
export const HIGH_SOUNDS=['trigger','link','rift'];

/* ---------- Herança Vaal / transfigurada (diferença anotada) ----------
   Vaal = comportamento da base + efeito Vaal próprio (souls: maior e
   diferente — aura Vaal é buff temporário, não reserva; Vaal Cyclone
   puxa; Vaal Earthquake repete). Transfigurada = variante da base com
   mecânica alterada. A base é o PREFIXO MAIS LONGO que é uma ativa com
   spec — é isso que faz 'Eye of Winter of Finality' herdar de
   'Eye of Winter' (e não de 'Eye'), e o match exato primeiro mantém
   'Purity of Fire'/'Sigil of Power' como base, não variante. */
export const VAAL_NOTES={
  'Vaal Blade Flurry':'Vaal: canalização maior, lâminas liberadas em nova ao redor',
  'Vaal Cyclone':'Vaal: redemoinho que puxa inimigos pra você (prende)',
  'Vaal Discipline':'Vaal: buff temporário de ES, não aura reservada',
  'Vaal Earthquake':'Vaal: terremoto que repete aftershocks em sequência',
  'Vaal Firestorm':'Vaal: chuva de fogo muito maior e mais longa',
  'Vaal Flameblast':'Vaal: círculo de carga máximo instantâneo, explosão enorme',
  'Vaal Grace':'Vaal: buff temporário de evasão/esquiva, não aura reservada',
  'Vaal Haste':'Vaal: buff temporário de velocidade, não aura reservada',
  'Vaal Immortal Call':'Vaal: imunidade breve sem consumir charges',
  'Vaal Reap':'Vaal: foice maior que deixa DoT mais forte e gera Blood Charges em dobro',
};
export const TRANSFIGURED_NOTES={
  'Ball Lightning of Orbiting':'Transfigurada: o orbe gira ao redor do conjurador em vez de viajar reto',
  'Ball Lightning of Static':'Transfigurada: orbe parado que zapa mais forte',
  'Eye of Winter of Finality':'Transfigurada: olho mais lento, shards mais fortes (herda de Eye of Winter)',
  'Eye of Winter of Transience':'Transfigurada: olho rápido e breve (herda de Eye of Winter)',
  'Cyclone of Tumult':'Transfigurada: giro maior e mais lento',
  'Discharge of Misery':'Transfigurada: consome charges com dano de caos somado',
};
const ALL_SPECS=Object.assign({},LOW_SPECS,MID_SPECS,HIGH_SPECS);
export function baseNameOf(name){
  if(!name||ALL_SPECS[name])return null; // base de verdade (Purity of Fire etc.)
  let best=null;
  for(const base in ALL_SPECS)
    if(name.startsWith(base+' of ')&&(!best||base.length>best.length))best=base;
  return best;
}
export function resolveSpec(name){
  if(!name)return null;
  if(ALL_SPECS[name])return ALL_SPECS[name];
  if(/^Vaal /.test(name)){
    const base=resolveSpec(name.slice(5));
    if(base)return Object.assign({},base,{vaal:true,baseName:name.slice(5),
      variantNote:VAAL_NOTES[name]||'Vaal: mesma base, efeito maior/diferente (souls)'});
    return null;
  }
  const base=baseNameOf(name);
  if(base)return Object.assign({},ALL_SPECS[base],{transfigured:true,baseName:base,
    variantNote:TRANSFIGURED_NOTES[name]||'Transfigurada: variante da base com mecânica alterada'});
  return null;
}
