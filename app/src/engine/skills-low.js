/* Identidade das ativas base req 1–8 (refs-ui/skills-ref-baixo.md) + starter
   Lightning Arrow (req 12 nos dados, mas é a gema inicial da Ranger).
   Spec pura e testável: run.js executa; aqui só o que torna cada skill ela
   mesma (contagem/leque/chain/pierce/retorno/AoE nativos, efeito-assinatura,
   entidade certa, som de impacto). Adaptação survivors (mira automática,
   loop por cooldown) continua no run.js — identidade não se adapta. */
const S=(behavior,extra)=>Object.assign({behavior},extra||{});
export const LOW_SPECS={
  /* ---------- starters (capricho individual) ---------- */
  'Ground Slam':S('melee',{mode:'cone',arcHalf:0.72,range:210,dmg:27,knock:2,stun:0.7,sound:'slam',cd:0.95}),
  'Lightning Arrow':S('projectile',{count:1,secondaryHits:3,secondaryR:150,ailment:25,sound:'thunder'}),
  'Fireball':S('projectile',{count:1,speed:520,aoe:98,aoeFrac:0.75,ailment:30,sound:'explosion'}),
  'Cleave':S('melee',{mode:'arc',arcHalf:1.45,range:150,dmg:26,sound:'cut',cd:0.8}),
  'Glacial Hammer':S('melee',{mode:'single',range:120,dmg:30,shatter:true,ailment:45,sound:'shatter',cd:0.85}),
  'Cobra Lash':S('projectile',{count:1,speed:640,chain:4,chainFrac:0.85,poison:true,sound:'cut'}),
  'Spectral Throw':S('projectile',{count:1,speed:560,pierce:99,return:true,returnAfter:0.55,life:1.6,sound:'cut'}),
  /* ---------- req 1: projéteis com identidade ---------- */
  'Burning Arrow':S('projectile',{count:1,ailment:70,igniteMul:1.8,sound:'explosion'}),
  'Caustic Arrow':S('projectile',{count:1,zoneOnImpact:{kind:'caustic',r:92,life:3.2},noAilment:true,sound:'splash'}),
  'Ethereal Knives':S('projectile',{count:7,spread:0.13,speed:620,life:0.75,dmgFrac:0.62,sound:'cut'}),
  'Freezing Pulse':S('projectile',{count:1,speed:470,life:0.85,pierce:99,falloff:true,r:15,ailment:35,sound:'shatter'}),
  'Frostbolt':S('projectile',{count:1,speed:335,life:1.7,r:10,ailment:50,dmgFrac:1.25,sound:'shatter'}),
  'Galvanic Arrow':S('projectile',{count:3,spread:0.16,speed:600,life:0.42,coneFront:{range:230,arcHalf:0.62,dmg:15},sound:'thunder'}),
  'Ice Shot':S('projectile',{count:1,coneBehind:{range:190,arcHalf:0.6,dmgFrac:0.8},ailment:45,sound:'shatter'}),
  'Kinetic Bolt':S('projectile',{count:1,speed:520,life:1.15,zigzag:0.24,secondary:true,sound:'thunder'}),
  'Purifying Flame':S('projectile',{count:1,speed:500,aoe:92,aoeFrac:0.7,zoneOnImpact:{kind:'consecrated',r:105,life:3},sound:'bell'}),
  'Rolling Magma':S('projectile',{count:1,speed:470,chain:3,chainFrac:0.8,aoe:56,aoeFrac:0.5,sound:'explosion'}),
  'Spark':S('projectile',{count:4,spread:0.5,speed:430,life:1.9,ricochet:3,dmgFrac:0.7,sound:'thunder'}),
  'Split Arrow':S('projectile',{count:5,spread:0.17,dmgFrac:0.72,sound:'cut'}),
  'Splitting Steel':S('projectile',{count:1,fragment:3,sound:'cut'}),
  'Puncture':S('projectile',{count:1,bleedMul:1.9,ailment:60,sound:'cut'}),
  /* melee + projétil (a parte melee não some) */
  'Frost Blades':S('melee-projectile',{mode:'single',range:130,dmg:24,projCount:3,projSpread:0.3,projFromTarget:true,sound:'shatter',cd:0.8}),
  'Molten Strike':S('melee-projectile',{mode:'single',range:130,dmg:24,lobCount:3,lobAoe:72,sound:'explosion',cd:0.9}),
  /* ---------- req 1: melee assinatura ---------- */
  'Double Strike':S('melee',{mode:'single',range:120,dmg:16,hits:2,bleedChance:35,sound:'cut',cd:0.7}),
  'Dual Strike':S('melee',{mode:'single',range:120,dmg:27,critBonus:35,sound:'cut',cd:0.8}),
  'Heavy Strike':S('melee',{mode:'single',range:125,dmg:34,knock:3,stun:0.8,sound:'slam',cd:0.95}),
  'Viper Strike':S('melee',{mode:'single',range:120,dmg:18,poisonLong:true,sound:'splash',cd:0.75}),
  'Vigilant Strike':S('melee',{mode:'single',range:125,dmg:26,fortify:4,sound:'bell',cd:0.9}),
  'Shield Crush':S('melee',{mode:'arc',arcHalf:1.1,range:145,dmg:20,shieldDmg:true,knock:1,sound:'slam',cd:0.95}),
  'Perforate':S('melee',{mode:'spikes',range:250,dmg:24,spikes:5,sound:'slam',cd:0.9}),
  'Smite':S('smite',{range:140,dmg:25,boltDmg:22,boltR:115,auraT:4,sound:'thunder',cd:0.95}),
  'Holy Strike':S('holy-strike',{range:135,dmg:24,armamentCap:3,armamentFrac:0.55,sound:'bell',cd:0.85}),
  /* canalizadas em cone */
  'Blight':S('cone-channel',{range:275,arcHalf:0.55,dmg:7,stacks:true,hinder:true,sound:'splash',cd:0.2}),
  'Lightning Tendrils':S('cone-channel',{range:245,arcHalf:0.6,dmg:13,critBonus:40,sound:'thunder',cd:0.34}),
  /* traps/minas/minions req 1 */
  'Explosive Trap':S('trap',{trapEffect:'explode',sound:'explosion'}),
  'Stormblast Mine':S('trap',{trapEffect:'stormblast',mine:true,auraShock:true,sound:'thunder'}),
  'Raise Zombie':S('minion',{kind:'zombie',cap:5,fromCorpse:true,sound:'splash'}),
  'Quickstep':S('movement',{movePlayer:true,blinks:3,blinkDist:125,damage:0,sound:'blink',cd:2.6}),
  /* ---------- req 4 ---------- */
  'Animate Weapon':S('minion',{kind:'weapon',cap:6,sound:'cut'}),
  'Bear Trap':S('trap',{trapEffect:'bear',root:2.2,vuln:1.25,sound:'jaw'}),
  'Conversion Trap':S('trap',{trapEffect:'convert',convertT:6,sound:'bell'}),
  'Blood and Sand':S('stance',{reserve:10,sound:'blink',cd:6}),
  'Contagion':S('contagion',{dmg:9,duration:5,spreadR:230,sound:'splash',cd:1.6}),
  'Crushing Fist':S('crushing-fist',{range:215,dmg:85,retaliation:true,sound:'slam',cd:4}),
  'Dash':S('movement',{movePlayer:true,blinks:1,blinkDist:235,damage:0,sound:'blink',cd:2.2}),
  'Decoy Totem':S('totem',{totemKind:'decoy',attack:'taunt',sound:'slam'}),
  'Detonate Dead':S('detonate-dead',{aoe:125,corpseFrac:0.09,sound:'explosion',cd:1.4}),
  'Devouring Totem':S('totem',{totemKind:'devouring',attack:'devour',sound:'splash'}),
  'Flame Wall':S('wall',{wallKind:'flame',length:280,life:4.5,sound:'explosion',cd:3.2}),
  'Frost Bomb':S('frost-bomb',{r:125,delay:1.6,dmg:34,sound:'shatter',cd:2.6}),
  'Frost Wall':S('wall',{wallKind:'frost',length:260,life:4,blocks:true,sound:'shatter',cd:4.5}),
  'Frostblink':S('movement',{movePlayer:true,blinks:1,blinkDist:245,damage:16,novaBoth:true,sound:'blink',cd:2.8}),
  'Holy Flame Totem':S('totem',{totemKind:'holy-flame',attack:'flame',consecrated:true,sound:'explosion'}),
  'Orb of Storms':S('orb',{r:235,life:5,zapDmg:16,zapTargets:3,sound:'thunder',cd:4.5}),
  'Rejuvenation Totem':S('totem',{totemKind:'rejuvenation',attack:'heal-aura',sound:'bell'}),
  'Shield Charge':S('movement',{movePlayer:true,charge:true,damage:26,knock:2.5,stun:0.7,sound:'slam',cd:3}),
  'Shrapnel Ballista':S('totem',{totemKind:'ballista',attack:'cone-arrows',projCount:5,sound:'cut'}),
  "Sniper's Mark":S('mark',{duration:7,split:2,sound:'jaw',cd:3.5}),
  'Steelskin':S('guard',{absorbFrac:0.32,life:3.2,sound:'bell',cd:4.5}),
  'Summon Holy Relic':S('minion',{kind:'relic',cap:1,followsPlayer:true,novaOnHit:true,sound:'bell'}),
  'Summon Raging Spirit':S('minion',{kind:'spirit',cap:8,visual:'flaming-skull',sound:'explosion'}), // caveirinhas flamejantes voando (PoE), não fantasmas
  'War Banner':S('banner',{reserve:10,r:250,life:7,sound:'bell',cd:5}),
  /* ---------- req 8 ---------- */
  'Detonate Mines':S('detonate-mines',{ownDamage:0,sound:'jaw',cd:1.2}),
};
export const LOW_NAMES=Object.keys(LOW_SPECS);
export function lowSpec(name){return LOW_SPECS[name]||null;}
/* Famílias de som de impacto (audio.js sintetiza; run.js dispara no acerto) */
export const IMPACT_SOUNDS=['explosion','shatter','thunder','cut','slam','jaw','bell','blink','splash'];
