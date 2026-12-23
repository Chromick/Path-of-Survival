// ETAPA 3 — ativas base req 17+ (refs-ui/skills-ref-alto.md, 122)
import {test} from 'node:test';import assert from 'node:assert';
import {HIGH_SPECS,highSpec,HIGH_SOUNDS,resolveSpec,baseNameOf,VAAL_NOTES} from '../src/engine/skills-high.js';
import {IMPACT_SOUNDS} from '../src/engine/skills-low.js';
import {MID_SOUNDS} from '../src/engine/skills-mid.js';
import {vfxFor} from '../src/engine/vfx.js';
import {entityKindForGem,entityStats,auraInfo,ACTIVE_MAP,ACTIVES} from '../src/engine/engine.js';

const CATALOG122=["Alchemist's Mark",'Anger','Autoexertion','Automation','Bane',"Battlemage's Cry",
'Conductivity','Convocation','Despair','Determination','Discipline','Dread Banner',
'Elemental Weakness','Energy Blade','Enfeeble','Flammability','Frostbite',"General's Cry",'Grace',
'Haste','Hatred','Infernal Cry','Malevolence','Petrified Blood','Plague Bearer','Pride','Punishment',
'Purity of Elements','Purity of Fire','Purity of Ice','Purity of Lightning','Rallying Cry',
'Spellslinger','Temporal Chains','Vengeful Cry','Vulnerability','Wrath','Zealotry',
'Animate Guardian','Armageddon Brand','Artillery Ballista','Ball Lightning','Blade Flurry',
'Bladefall','Bladestorm','Blast Rain','Boneshatter','Charged Dash','Conflagration',
'Consecrated Path','Crackling Lance','Cremation','Cyclone','Dark Pact','Discharge','Divine Blast',
'Divine Ire','Dominating Blow','Earthquake','Explosive Arrow','Explosive Concoction',
'Eye of Winter','Firestorm','Flameblast','Flamethrower Trap','Glacial Cascade','Hexblast',
'Holy Hammers','Ice Crash','Ice Trap','Kinetic Blast','Kinetic Rain','Lancing Steel',
'Lightning Conduit','Lightning Spire Trap','Penance Brand','Pestilent Strike','Pyroclast Mine',
'Rage Vortex','Raise Spectre','Reap','Scourge Arrow','Seismic Trap','Shock Nova',
'Shockwave Totem','Somatic Shell','Soulrend','Spectral Shield Throw','Storm Rain','Stormbind',
'Summon Reaper','Tectonic Slam','Thunderstorm','Tornado Shot','Vortex','Wild Strike','Winter Orb',
'Ambush','Berserk','Destructive Link','Flame Link','Frost Shield','Frozen Legion','Hydrosphere',
'Immortal Call','Intuitive Link','Phase Run','Protective Link','Sigil of Power','Snipe','Soul Link',
'Summon Carrion Golem','Summon Chaos Golem','Summon Flame Golem','Summon Ice Golem',
'Summon Lightning Golem','Summon Stone Golem','Temporal Rift','Tornado','Vampiric Link',
'Void Sphere','Arcanist Brand'];

test('cobertura: as 122 do catálogo têm spec e são base req>=17 nos dados',()=>{
  assert.equal(CATALOG122.length,122);
  assert.equal(Object.keys(HIGH_SPECS).length,122);
  for(const n of CATALOG122){
    assert.ok(highSpec(n),n+' sem spec');
    assert.ok(ACTIVE_MAP[n]&&ACTIVE_MAP[n].req>=17,n+' req');
    assert.equal(baseNameOf(n),null,n+' é base, não variante');}
  // nenhuma base req>=17 fora do catálogo (prefixo mais longo, como o doc)
  const names=new Set(ACTIVES.map(a=>a[0]));
  for(const [n,tags,req] of ACTIVES){
    if(req<17||tags.split('|').includes('Vaal'))continue;
    let isVariant=false;
    for(const b of names)if(b!==n&&n.startsWith(b+' of '))isVariant=true;
    if(!isVariant)assert.ok(CATALOG122.includes(n),n+' base alta fora do catálogo');}
});

test('família errada/inertes corrigidas',()=>{
  assert.equal(highSpec('Pyroclast Mine').behavior,'trap'); // não aura morta
  assert.ok(highSpec('Pyroclast Mine').mine&&highSpec('Pyroclast Mine').critAura);
  for(const n of ['Automation','Spellslinger','Autoexertion']){
    assert.equal(highSpec(n).behavior,'trigger',n);
    assert.equal(highSpec(n).ownDamage,0,n);
    assert.ok(auraInfo(n)&&auraInfo(n).reserve>0,n+' reserva');}
  assert.equal(highSpec('Autoexertion').triggerKind,'warcry');
  for(const n of ['Energy Blade','Petrified Blood','Berserk'])
    assert.equal(highSpec(n).behavior,'buff',n);
  assert.ok(highSpec('Berserk').consumeRage);
  assert.equal(highSpec('Immortal Call').behavior,'guard');
  assert.ok(highSpec('Immortal Call').consumeEndurance);
  assert.equal(highSpec('Temporal Rift').behavior,'temporal-rift');
  assert.ok(highSpec('Temporal Rift').rewind);
  for(const n of ['Destructive Link','Flame Link','Intuitive Link','Protective Link',
      'Soul Link','Vampiric Link']){
    assert.equal(highSpec(n).behavior,'link',n);
    assert.equal(highSpec(n).ownDamage,0,n);}
  assert.equal(highSpec('Convocation').behavior,'convocation'); // recolhe, não invoca
  assert.ok(highSpec('Convocation').recallMinions);
  assert.equal(highSpec('Dark Pact').behavior,'dark-pact');
  assert.ok(highSpec('Dark Pact').sacrificeMinion);
  assert.equal(highSpec('Dominating Blow').mode,'dominating'); // strike, não invocação
  assert.ok(highSpec('Dominating Blow').sentinelOnKill);
  assert.equal(highSpec('Bane').behavior,'bane');
  assert.ok(highSpec('Bane').appliesLinkedCurses&&highSpec('Bane').spreadsOnKill);
  assert.equal(highSpec('Hexblast').behavior,'hexblast');
  assert.ok(highSpec('Hexblast').consumesCurse&&highSpec('Hexblast').cursedMul>1.5);
  assert.equal(highSpec("Alchemist's Mark").behavior,'mark'); // alvo único
  assert.ok(highSpec("Alchemist's Mark").singleTarget&&highSpec("Alchemist's Mark").accumulate);
  assert.equal(highSpec('Plague Bearer').behavior,'player-aura'); // no jogador, não meteoro
  assert.equal(highSpec('Frost Shield').behavior,'guard');
  assert.ok(highSpec('Frost Shield').dome&&highSpec('Frost Shield').explodeOnExpire);
  assert.equal(highSpec('Sigil of Power').behavior,'sigil');
  for(const n of ['Arcanist Brand','Armageddon Brand','Penance Brand'])
    assert.equal(highSpec(n).behavior,'brand',n); // gruda no alvo
  assert.ok(highSpec('Arcanist Brand').triggersLinked);
  assert.ok(highSpec('Armageddon Brand').meteor);
  assert.ok(highSpec('Penance Brand').explodeOnExpire);
  assert.equal(highSpec('Frozen Legion').behavior,'frozen-legion'); // soldados, não arco
  assert.ok(highSpec('Frozen Legion').soldiers>=4);
  assert.equal(entityStats('ice-soldier',1,150,{}).cap,6);
});

test('movement move o jogador',()=>{
  for(const n of ['Cyclone','Charged Dash','Consecrated Path','Ambush','Phase Run']){
    assert.equal(highSpec(n).behavior,'movement',n);
    assert.ok(highSpec(n).movePlayer,n+' move o jogador');}
  assert.ok(highSpec('Cyclone').channelMove); // gira se movendo
  assert.ok(highSpec('Ambush').behindTarget&&highSpec('Ambush').critBuff);
  assert.ok(highSpec('Phase Run').phasing&&highSpec('Phase Run').consumeFrenzy);
  assert.ok(highSpec('Consecrated Path').consecratedGround);
});

test('canalizadas com identidade (não um feixe só)',()=>{
  const kinds={};
  for(const n of ['Flameblast','Divine Ire','Winter Orb','Stormbind','Blade Flurry',
      'Scourge Arrow','Snipe']){
    assert.equal(highSpec(n).behavior,'channel',n);
    kinds[n]=highSpec(n).channel;}
  assert.equal(new Set(Object.values(kinds)).size,7); // 7 canalizações distintas
  assert.ok(highSpec('Flameblast').growingCircle);
  assert.ok(highSpec('Divine Ire').releaseWave);
  assert.ok(highSpec('Winter Orb').orbital&&highSpec('Winter Orb').stageDecay);
  assert.ok(highSpec('Stormbind').runes>=4&&highSpec('Stormbind').chainRunes);
  assert.ok(highSpec('Blade Flurry').releaseBlades);
  assert.ok(highSpec('Scourge Arrow').thornPods);
  assert.ok(highSpec('Snipe').pierce&&highSpec('Snipe').critStages);
});

test('projéteis: chuva/orbe/espiral/ricochete/teleguiado',()=>{
  for(const n of ['Blast Rain','Storm Rain','Conflagration','Kinetic Rain','Firestorm','Bladefall'])
    assert.equal(highSpec(n).behavior,'rain',n); // cai do céu, não voa na horizontal
  assert.ok(highSpec('Conflagration').stuckChain);
  assert.ok(highSpec('Kinetic Rain').markers);
  assert.ok(highSpec('Storm Rain').stormZone);
  assert.ok(highSpec('Bladefall').bladesGround);
  assert.ok(highSpec('Ball Lightning').orbZap); // orbe que zapa ao passar
  assert.ok(highSpec('Eye of Winter').spiralShards);
  assert.ok(highSpec('Explosive Arrow').fuse); // finca e acumula
  assert.ok(highSpec('Cremation').geyser);
  assert.ok(highSpec('Spectral Shield Throw').shieldThrow&&highSpec('Spectral Shield Throw').returns);
  assert.ok(highSpec('Soulrend').homing&&highSpec('Soulrend').soulrendDot);
  assert.ok(highSpec('Kinetic Blast').aoe>0&&highSpec('Kinetic Blast').explodeOnEnd);
  assert.ok(highSpec('Somatic Shell').somaticBarrier&&highSpec('Somatic Shell').chainOnBreak);
  assert.ok(highSpec('Tornado Shot').splitOnHit);
  assert.ok(highSpec('Lancing Steel').impale);
  assert.ok(highSpec('Explosive Concoction').triElement&&highSpec('Explosive Concoction').flaskCost);
  assert.equal(highSpec('Wild Strike').mode,'wild'); // melee + secundário, não projétil puro
  assert.ok(highSpec('Wild Strike').randomSecondary);
});

test('segundo tempo: zona/aftershock/charges/DoT',()=>{
  assert.ok(highSpec('Bladestorm').stormZoneT>0);
  assert.ok(highSpec('Earthquake').aftershock);
  assert.ok(highSpec('Tectonic Slam').fissures>=3&&highSpec('Tectonic Slam').consumeEndurance);
  assert.ok(highSpec('Ice Crash').stagedRings>=3);
  assert.ok(highSpec('Boneshatter').trauma);
  assert.ok(highSpec('Pestilent Strike').poisonSpread);
  assert.ok(highSpec('Holy Hammers').cascade);
  assert.equal(highSpec('Discharge').behavior,'discharge');
  assert.ok(highSpec('Discharge').consumeCharges);
  assert.equal(highSpec('Vortex').behavior,'vortex');
  assert.ok(highSpec('Vortex').dotZone);
  assert.ok(highSpec('Shock Nova').ringBonus);
  assert.equal(highSpec('Crackling Lance').behavior,'lance');
  assert.ok(highSpec('Crackling Lance').intensify);
  assert.equal(highSpec('Glacial Cascade').behavior,'cascade');
  assert.equal(highSpec('Reap').behavior,'reap');
  assert.ok(highSpec('Reap').bloodCharges);
  assert.equal(highSpec('Divine Blast').behavior,'divine-blast');
  assert.ok(highSpec('Divine Blast').delayedOrb);
  assert.equal(highSpec('Lightning Conduit').behavior,'conduit');
  assert.ok(highSpec('Lightning Conduit').shockedOnly&&highSpec('Lightning Conduit').removesShock);
  for(const n of ['Hydrosphere','Void Sphere','Tornado'])
    assert.equal(highSpec(n).behavior,'sphere',n); // entidade móvel, não zona parada
  assert.ok(highSpec('Void Sphere').pull);
  assert.ok(highSpec('Tornado').reflectProjectiles);
  assert.ok(highSpec('Rage Vortex').movingZone&&highSpec('Rage Vortex').consumeRage);
  assert.ok(highSpec('Thunderstorm').blind&&highSpec('Thunderstorm').thunderburst);
});

test('totem/trap com disparo próprio',()=>{
  assert.equal(highSpec('Artillery Ballista').totemKind,'artillery');
  assert.equal(highSpec('Artillery Ballista').attack,'rain'); // chuva, não tiro reto
  assert.equal(highSpec('Shockwave Totem').totemKind,'shockwave');
  assert.equal(entityKindForGem('Artillery Ballista'),'ballista');
  const effs=['Flamethrower Trap','Ice Trap','Seismic Trap','Lightning Spire Trap','Pyroclast Mine']
    .map(n=>highSpec(n).trapEffect);
  assert.equal(new Set(effs).size,5); // nenhuma explode igual à outra
  assert.ok(highSpec('Flamethrower Trap').cone);
  assert.ok(highSpec('Seismic Trap').waves>=4);
  assert.ok(highSpec('Lightning Spire Trap').spireT>0);
});

test('minions e golems: cap, buff, ranged',()=>{
  assert.equal(highSpec('Animate Guardian').cap,1);
  assert.equal(entityStats('guardian',1,150,{}).cap,1); // PoE: 1 guardião
  assert.ok(highSpec('Animate Guardian').equipped);
  assert.ok(highSpec('Raise Spectre').fromCorpse&&highSpec('Raise Spectre').inheritsCorpse);
  assert.ok(highSpec('Summon Reaper').consumesMinions);
  const buffs={};
  for(const n of ['Summon Carrion Golem','Summon Chaos Golem','Summon Flame Golem',
      'Summon Ice Golem','Summon Lightning Golem','Summon Stone Golem']){
    assert.equal(highSpec(n).kind,'golem',n);
    assert.equal(highSpec(n).cap,1,n);
    buffs[n]=highSpec(n).golemBuff;}
  assert.equal(new Set(Object.values(buffs)).size,6); // buff próprio por golem
  assert.ok(highSpec('Summon Flame Golem').ranged);
  assert.ok(highSpec('Summon Lightning Golem').ranged);
});

test('auras com reserva/anel e Dread Banner vivo; maldições e warcries próprios',()=>{
  const auras=CATALOG122.filter(n=>highSpec(n).behavior==='aura');
  assert.equal(auras.length,14);
  for(const n of auras){
    assert.ok(auraInfo(n),n+' na tabela de auras');
    assert.equal(highSpec(n).reserve,auraInfo(n).reserve,n+' reserva bate');
    assert.ok(highSpec(n).ring,n+' anel colorido');}
  assert.equal(highSpec('Dread Banner').behavior,'banner'); // não gema morta
  assert.ok(highSpec('Dread Banner').impale);
  assert.equal(auraInfo('Dread Banner').reserve,10);
  const curses=CATALOG122.filter(n=>highSpec(n).behavior==='curse');
  assert.equal(curses.length,9);
  assert.equal(new Set(curses.map(n=>highSpec(n).icon)).size,9); // ícone próprio, não 🔮 p/ todas
  assert.equal(new Set(curses.map(n=>highSpec(n).color)).size,9);
  assert.ok(highSpec('Punishment').lowLifeBonus);
  assert.ok(highSpec('Enfeeble').lessDamageDealt<1);
  const cries=['Battlemage\'s Cry',"General's Cry",'Infernal Cry','Rallying Cry','Vengeful Cry'];
  assert.equal(new Set(cries.map(n=>highSpec(n).cry)).size,5);
  assert.ok(highSpec("General's Cry").fromCorpses); // Mirage Warriors
  assert.equal(entityStats('mirage',1,150,{}).cap,5);
  assert.ok(highSpec('Infernal Cry').combust);
  assert.ok(highSpec('Rallying Cry').buffByPower);
  assert.ok(highSpec('Vengeful Cry').gateSavage); // retaliação travada
  assert.ok(highSpec("Battlemage's Cry").spellTriggerOnMelee);
});

test('herança Vaal/transfigurada da base, diferença anotada',()=>{
  // prefixo mais longo: Eye of Winter, não "Eye"
  assert.equal(baseNameOf('Eye of Winter of Finality'),'Eye of Winter');
  assert.equal(baseNameOf('Eye of Winter of Transience'),'Eye of Winter');
  const eow=resolveSpec('Eye of Winter of Finality');
  assert.ok(eow.transfigured&&eow.spiralShards&&eow.variantNote.includes('Eye of Winter'));
  // bases com "of" no nome não são variantes
  for(const n of ['Purity of Fire','Purity of Ice','Purity of Lightning','Purity of Elements','Sigil of Power']){
    assert.equal(baseNameOf(n),null,n);
    assert.ok(!resolveSpec(n).transfigured,n);}
  const bol=resolveSpec('Ball Lightning of Orbiting');
  assert.ok(bol.transfigured&&bol.orbZap&&/gira ao redor/.test(bol.variantNote));
  for(const [vaal,base] of [['Vaal Cyclone','Cyclone'],['Vaal Earthquake','Earthquake'],
      ['Vaal Discipline','Discipline'],['Vaal Grace','Grace'],['Vaal Haste','Haste'],
      ['Vaal Flameblast','Flameblast'],['Vaal Firestorm','Firestorm'],
      ['Vaal Blade Flurry','Blade Flurry'],['Vaal Immortal Call','Immortal Call'],
      ['Vaal Reap','Reap']]){
    const s=resolveSpec(vaal);
    assert.ok(s&&s.vaal,vaal);
    assert.equal(s.behavior,highSpec(base).behavior,vaal+' herda comportamento');
    assert.ok(s.variantNote&&s.variantNote.length>10,vaal+' diferença anotada');
    assert.ok(VAAL_NOTES[vaal],vaal+' nota própria');}
  // toda transfigurada de base alta resolve pra spec da base
  const names=new Set(ACTIVES.map(a=>a[0]));
  for(const n of names){
    const b=baseNameOf(n);
    if(b&&CATALOG122.includes(b)){
      const s=resolveSpec(n);
      assert.ok(s&&s.transfigured&&s.baseName===b,n);
      assert.ok(s.variantNote,n+' nota');}}
});

test('VFX: perfil explícito nas 122, cores corrigidas, herança visual',()=>{
  for(const n of CATALOG122)assert.ok(vfxFor(n,ACTIVE_MAP[n]).explicit,n);
  assert.equal(vfxFor('Somatic Shell').c1,'#5a8aff'); // barreira azul, não bege/pedra
  assert.equal(vfxFor('Energy Blade').c1,'#5ac8ff'); // azul elétrico, não roxo
  assert.equal(vfxFor('Discharge').c2,'#7fd8ff'); // azul do gelo presente
  assert.equal(vfxFor('Explosive Concoction').c2,'#7fd8ff'); // tri-elemental
  assert.equal(vfxFor('Wild Strike').c2,'#ffe94d'); // amarelo do raio
  const eow=vfxFor('Eye of Winter of Finality');
  assert.equal(eow.baseName,'Eye of Winter'); // herda, não cai no fallback
  assert.equal(eow.shape,'eye');
  assert.equal(eow.c2,vfxFor('Eye of Winter').c1);
  const bol=vfxFor('Ball Lightning of Orbiting');
  assert.equal(bol.baseName,'Ball Lightning');
  assert.notEqual(bol.c1,vfxFor('Ball Lightning').c1); // torção visível (matiz)
  const vc=vfxFor('Vaal Cyclone');
  assert.ok(vc.vaal&&vc.c1==='#ff3c3c'&&vc.size>vfxFor('Cyclone').size);
});

test('som de impacto por família em toda spec',()=>{
  const allowed=[...IMPACT_SOUNDS,...MID_SOUNDS,...HIGH_SOUNDS];
  for(const n of CATALOG122){
    const s=highSpec(n);
    assert.ok(allowed.includes(s.sound),n+' som: '+s.sound);}
  assert.equal(highSpec('Automation').sound,'trigger');
  assert.equal(highSpec('Flame Link').sound,'link');
  assert.equal(highSpec('Temporal Rift').sound,'rift');
  assert.equal(highSpec('Infernal Cry').sound,'warcry');
});
