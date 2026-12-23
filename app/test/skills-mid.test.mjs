// ETAPA 2 — ativas base req 9–16: identidade por skill (refs-ui/skills-ref-medio.md)
import {test} from 'node:test';import assert from 'node:assert';
import {MID_SPECS,midSpec,MID_SOUNDS} from '../src/engine/skills-mid.js';
import {IMPACT_SOUNDS} from '../src/engine/skills-low.js';
import {vfxFor} from '../src/engine/vfx.js';
import {entityKindForGem,entityStats,auraInfo,ACTIVE_MAP} from '../src/engine/engine.js';

const CATALOG104=['Blink Arrow','Bodyswap','Clarity','Enduring Cry','Flame Dash','Flicker Strike',
'Intimidating Cry','Leap Slam','Lightning Warp','Mirror Arrow','Portal','Precision','Siphoning Trap',
'Smoke Mine','Summon Skeletons','Unearth','Vitality','Whirling Blades','Wither','Withering Step',
'Absolution','Arc','Barrage','Blade Trap','Blade Vortex','Blazing Salvo','Bone Offering','Chain Hook',
'Creeping Frost','Earthshatter','Elemental Hit','Essence Drain','Exsanguinate','Fire Trap','Flame Surge',
'Flesh Offering','Holy Sweep','Ice Nova','Ice Spear','Icicle Mine','Incinerate','Infernal Blow',
'Kinetic Fusillade','Lacerate','Lightning Arrow','Lightning Strike','Lightning Trap','Manabond',
'Poisonous Concoction','Power Siphon','Rain of Arrows','Reave','Scorching Ray','Searing Bond',
'Shattering Steel','Siege Ballista','Spectral Helix','Spirit Offering','Static Strike','Storm Brand',
'Storm Burst','Storm Call','Sunder','Toxic Rain','Venom Gyre','Volatile Dead','Volcanic Fissure',
'Voltaxic Burst','Wintertide Brand','Ancestral Cry','Arcane Cloak','Arctic Armour',"Assassin's Mark",
'Blade Blast','Blood Rage','Brand Recall','Cold Snap','Corrupting Fever','Defiance Banner','Desecrate',
'Divine Retribution','Ensnaring Arrow','Eviscerate','Flesh and Stone','Forbidden Rite','Frenzy',
'Galvanic Field','Glacial Shield Swipe','Herald of Agony','Herald of Ash','Herald of Ice',
'Herald of Purity','Herald of Thunder','Molten Shell',"Poacher's Mark",'Righteous Fire','Seismic Cry',
'Shield of Light','Summon Skitterbots','Swordstorm','Tempest Shield','Wall of Force',"Warlord's Mark",
'Wave of Conviction'];

test('cobertura: as 104 do catálogo têm spec (nenhuma cai na tag genérica)',()=>{
  assert.equal(CATALOG104.length,104);
  assert.equal(Object.keys(MID_SPECS).length,104);
  for(const n of CATALOG104)assert.ok(midSpec(n),n+' sem spec');
});

test('críticas: Icicle Mine e Skitterbots não são aura inerte',()=>{
  assert.equal(midSpec('Icicle Mine').behavior,'trap');
  assert.ok(midSpec('Icicle Mine').mine&&midSpec('Icicle Mine').novaProjectiles>=6);
  assert.equal(midSpec('Summon Skitterbots').behavior,'minion');
  assert.deepEqual(midSpec('Summon Skitterbots').bots,['shock','chill']); // 2 bots, auras distintas
  assert.equal(entityKindForGem('Summon Skitterbots'),'skitterbot');
  assert.equal(entityStats('skitterbot',1,150,{}).cap,2);
});

test('utilidade/buff sem projétil indevido',()=>{
  assert.equal(midSpec('Portal').behavior,'portal');
  assert.equal(midSpec('Portal').ownDamage,0);
  for(const n of['Arcane Cloak','Arctic Armour','Molten Shell','Tempest Shield']){
    assert.equal(midSpec(n).behavior,'guard',n);
    assert.equal(midSpec(n).ownDamage,0,n);}
  assert.ok(midSpec('Molten Shell').explodeOnBreak);
  assert.ok(midSpec('Tempest Shield').zapOnBlock&&midSpec('Tempest Shield').blockBonus>0);
  assert.ok(midSpec('Arctic Armour').chilledTrail);
  assert.equal(midSpec('Brand Recall').behavior,'brand-recall');
  assert.equal(midSpec('Brand Recall').ownDamage,0);
  assert.equal(midSpec('Corrupting Fever').behavior,'buff');
  assert.ok(midSpec('Corrupting Fever').dotOnHit);
  assert.equal(midSpec('Wall of Force').behavior,'wall');
  assert.equal(midSpec('Wall of Force').wallKind,'force');
  assert.ok(midSpec('Wall of Force').chainsProjectiles);
  assert.equal(midSpec('Defiance Banner').behavior,'banner'); // não aura inerte
  assert.ok(midSpec('Defiance Banner').defensive);
  assert.equal(auraInfo('Defiance Banner').reserve,10); // reserva de verdade
  assert.equal(midSpec('Desecrate').ownDamage,0);
  assert.ok(midSpec('Desecrate').corpses>=3);
});

test('movement move o jogador; Mirror não move, Blink teleporta com clone',()=>{
  for(const n of['Bodyswap','Flame Dash','Flicker Strike','Leap Slam','Lightning Warp',
    'Whirling Blades','Withering Step','Chain Hook','Blink Arrow']){
    assert.equal(midSpec(n).behavior,'movement',n);
    assert.ok(midSpec(n).movePlayer,n);}
  assert.equal(midSpec('Mirror Arrow').movePlayer,false);
  assert.ok(midSpec('Blink Arrow').clone&&midSpec('Mirror Arrow').clone);
  assert.ok(midSpec('Lightning Warp').delay>0); // teleporte com atraso
  assert.ok(midSpec('Flicker Strike').chainTargets>=3&&midSpec('Flicker Strike').consumeFrenzy);
  assert.ok(midSpec('Flame Dash').trailZone); // rastro queimando
  assert.ok(midSpec('Bodyswap').swapCorpse);
  assert.ok(midSpec('Chain Hook').pullToEnemy&&midSpec('Chain Hook').rage);
  assert.ok(midSpec('Smoke Mine').teleportToMine&&midSpec('Smoke Mine').blind);
  assert.ok(midSpec('Smoke Mine').manualOnly); // não detona sozinha puxando o jogador
});

test('offerings buffam sem invocar; Absolution marca e invoca Sentinel; heralds têm minion',()=>{
  for(const n of['Bone Offering','Flesh Offering','Spirit Offering']){
    assert.equal(midSpec(n).behavior,'offering',n);
    assert.ok(midSpec(n).consumeCorpse,n);}
  assert.equal(midSpec('Absolution').behavior,'absolution');
  assert.equal(midSpec('Absolution').sentinelCap,3);
  assert.equal(entityKindForGem('Absolution'),'sentinel');
  assert.equal(entityKindForGem('Herald of Purity'),'sentinel');
  assert.equal(entityKindForGem('Herald of Agony'),'crawler');
  assert.equal(entityStats('sentinel',1,150,{}).cap,3);
  assert.equal(entityStats('crawler',1,150,{}).cap,1);
  for(const n of['Herald of Ash','Herald of Ice','Herald of Thunder','Herald of Purity','Herald of Agony']){
    assert.equal(midSpec(n).behavior,'aura',n);
    assert.ok(midSpec(n).herald,n);
    assert.equal(auraInfo(n).reserve,25,n);}
});

test('retaliações exigem block e têm cooldown próprio',()=>{
  for(const n of['Divine Retribution','Eviscerate','Glacial Shield Swipe','Shield of Light','Swordstorm']){
    assert.equal(midSpec(n).behavior,'retaliation',n);
    assert.ok(midSpec(n).gateBlock,n);
    assert.ok(midSpec(n).cd>=3&&midSpec(n).cd<=5,n+' cd '+midSpec(n).cd);}
  assert.ok(midSpec('Glacial Shield Swipe').freezeGuaranteed);
  assert.ok(midSpec('Shield of Light').allyWaves);
  assert.ok(midSpec('Swordstorm').hits>=3); // chuva de lâminas, não arco
});

test('brands anexam; traps/mines com identidade própria',()=>{
  assert.equal(midSpec('Storm Brand').behavior,'brand');
  assert.ok(midSpec('Storm Brand').chains>=1);
  assert.equal(midSpec('Wintertide Brand').behavior,'brand');
  assert.ok(midSpec('Wintertide Brand').stages&&midSpec('Wintertide Brand').spreadsOnKill);
  assert.equal(midSpec('Blade Trap').trapEffect,'blade');
  assert.ok(midSpec('Blade Trap').spinZoneT>0);
  assert.equal(midSpec('Fire Trap').trapEffect,'fire');
  assert.ok(midSpec('Fire Trap').burningGround);
  assert.equal(midSpec('Lightning Trap').trapEffect,'lightning');
  assert.ok(midSpec('Lightning Trap').novaProjectiles>=6);
  assert.equal(midSpec('Siphoning Trap').trapEffect,'siphoning');
  assert.ok(midSpec('Siphoning Trap').drainLife&&midSpec('Siphoning Trap').drainMana);
  const effects=['Blade Trap','Fire Trap','Lightning Trap','Siphoning Trap','Smoke Mine','Icicle Mine']
    .map(n=>midSpec(n).trapEffect);
  assert.equal(new Set(effects).size,6); // nenhuma igual à outra
});

test('canalizadas: cone/beam/orbes/debuff certos, Wither sem dano',()=>{
  assert.equal(midSpec('Incinerate').channel,'incinerate');
  assert.ok(midSpec('Incinerate').stages>1&&midSpec('Incinerate').finalWave);
  assert.equal(midSpec('Scorching Ray').channel,'scorching');
  assert.ok(midSpec('Scorching Ray').noHit); // DoT, não hit
  assert.equal(midSpec('Storm Burst').channel,'storm-burst');
  assert.ok(midSpec('Storm Burst').maxOrbs>=5);
  assert.equal(midSpec('Wither').channel,'wither');
  assert.equal(midSpec('Wither').ownDamage,0);
  assert.ok(midSpec('Wither').stacks);
});

test('Blade Vortex e Righteous Fire ao redor do jogador',()=>{
  assert.equal(midSpec('Blade Vortex').behavior,'player-aura');
  assert.equal(midSpec('Blade Vortex').maxStacks,10);
  assert.equal(midSpec('Righteous Fire').behavior,'player-aura');
  assert.ok(midSpec('Righteous Fire').selfDegen); // queima o jogador também
});

test('projéteis: chuva/rajada/espiral/teleguiado/instantâneo',()=>{
  assert.equal(midSpec('Rain of Arrows').behavior,'rain');
  assert.equal(midSpec('Toxic Rain').behavior,'rain');
  assert.ok(midSpec('Toxic Rain').pods);
  assert.ok(midSpec('Barrage').burst>=4); // rajada, não 1 flecha
  assert.ok(midSpec('Spectral Helix').spiral);
  assert.ok(midSpec('Power Siphon').homing&&midSpec('Power Siphon').autoTargets>=4);
  assert.ok(midSpec('Forbidden Rite').homing&&midSpec('Forbidden Rite').lifeCostFrac>0);
  assert.equal(midSpec('Arc').behavior,'instant-chain');
  assert.ok(midSpec('Arc').instant&&midSpec('Arc').chains>=4);
  assert.equal(midSpec('Exsanguinate').behavior,'instant-chain');
  assert.ok(midSpec('Exsanguinate').dot);
  assert.ok(midSpec('Venom Gyre').ricochetEnemy>=1&&midSpec('Venom Gyre').storesBlades);
  assert.ok(midSpec('Creeping Frost').trailZone&&midSpec('Creeping Frost').zoneMoves);
  assert.ok(midSpec('Unearth').corpsesOnHit>=2);
  assert.ok(midSpec('Essence Drain').essenceDot&&midSpec('Essence Drain').regenFromDot);
  assert.ok(midSpec('Blazing Salvo').lob&&midSpec('Blazing Salvo').count>=3);
  assert.ok(midSpec('Shattering Steel').count>=4&&midSpec('Shattering Steel').fragment>=1);
  assert.ok(midSpec('Poisonous Concoction').lob&&midSpec('Poisonous Concoction').flaskCost);
  assert.ok(midSpec('Ensnaring Arrow').tether);
  assert.ok(midSpec('Elemental Hit').randomElement);
  assert.ok(midSpec('Ice Spear').secondFormPierce);
  assert.equal(midSpec('Kinetic Fusillade').behavior,'kinetic');
  assert.equal(midSpec('Volatile Dead').behavior,'volatile');
  assert.ok(midSpec('Volatile Dead').homing);
  assert.ok(midSpec('Wave of Conviction').exposure&&midSpec('Wave of Conviction').pierce>10);
  assert.ok(midSpec('Lightning Arrow').secondaryHits>=2);
  assert.ok(midSpec('Frenzy').frenzyCharge);
  assert.ok(midSpec('Galvanic Field').fieldOnShock);
  assert.equal(midSpec('Galvanic Field').behavior,'buff'); // não orbe-projétil
});

test('melee: ângulo/forma por skill, Holy Sweep 360 + martelos',()=>{
  assert.equal(midSpec('Holy Sweep').mode,'holy-sweep');
  assert.ok(Math.abs(midSpec('Holy Sweep').arcHalf-Math.PI)<0.01); // 360°
  assert.ok(midSpec('Holy Sweep').hammers);
  assert.equal(midSpec('Earthshatter').mode,'earthshatter');
  assert.ok(midSpec('Earthshatter').spikes>=3&&midSpec('Earthshatter').detonatesSpikes);
  assert.ok(midSpec('Sunder').groundWave);
  assert.ok(midSpec('Lacerate').waves===2&&midSpec('Lacerate').bleedGuaranteed);
  assert.ok(midSpec('Reave').stacksArea);
  assert.ok(midSpec('Infernal Blow').chargesToExplode>=3);
  assert.equal(midSpec('Lightning Strike').behavior,'melee-projectile'); // golpe + projéteis
  assert.ok(midSpec('Static Strike').periodicZap);
  assert.ok(midSpec('Volcanic Fissure').magmaLobs>=3);
  assert.equal(midSpec('Flame Surge').behavior,'cone');
  assert.ok(midSpec('Flame Surge').bonusVsBurning>1);
  assert.equal(midSpec('Ice Nova').behavior,'nova');
  assert.ok(midSpec('Cold Snap').consumeFrenzySkipCd);
  assert.equal(midSpec('Manabond').shape,'x');
  assert.ok(midSpec('Manabond').scalesMissingMana);
  assert.ok(midSpec('Storm Call').delay>0&&midSpec('Storm Call').marks>=2);
  assert.ok(midSpec('Voltaxic Burst').delay>=2&&midSpec('Voltaxic Burst').deadExplode);
  assert.ok(midSpec('Blade Blast').detonatesBlades);
});

test('warcry/mark/aura: exert, alvo único, anel e reserva',()=>{
  for(const n of['Enduring Cry','Intimidating Cry','Seismic Cry','Ancestral Cry'])
    assert.equal(midSpec(n).behavior,'warcry',n);
  assert.ok(midSpec('Enduring Cry').chargesPerEnemy);
  assert.ok(midSpec('Intimidating Cry').exert>=1&&midSpec('Intimidating Cry').intimidate);
  assert.ok(midSpec('Seismic Cry').exert>=1);
  assert.ok(midSpec('Ancestral Cry').spirits>=1);
  assert.equal(entityKindForGem('Ancestral Cry'),'ancestral');
  for(const n of["Assassin's Mark","Poacher's Mark","Warlord's Mark"]){
    assert.equal(midSpec(n).behavior,'mark',n);
    assert.ok(midSpec(n).singleTarget,n);}
  assert.ok(midSpec("Assassin's Mark").critBonus>0); // efeito de crítico existe
  assert.ok(midSpec("Poacher's Mark").frenzyOnKill);
  assert.ok(midSpec("Warlord's Mark").enduranceOnKill);
  for(const n of['Clarity','Vitality','Precision','Flesh and Stone']){
    assert.equal(midSpec(n).behavior,'aura',n);
    assert.ok(midSpec(n).ring,n+' anel');
    assert.ok(auraInfo(n)&&auraInfo(n).reserve>0,n+' reserva');}
  assert.equal(midSpec('Blood Rage').behavior,'bloodrage');
  assert.ok(midSpec('Summon Skeletons').cap>=6);
});

test('Searing Bond feixe com cap próprio; Siege Ballista balista perfurante',()=>{
  assert.equal(midSpec('Searing Bond').behavior,'totem');
  assert.equal(midSpec('Searing Bond').attack,'beam');
  assert.ok(midSpec('Searing Bond').beamDot);
  assert.equal(midSpec('Searing Bond').totemCap,2);
  assert.equal(midSpec('Siege Ballista').totemKind,'siege');
  assert.ok(midSpec('Siege Ballista').pierce>10);
  assert.equal(entityKindForGem('Siege Ballista'),'ballista');
});

test('VFX: perfil explícito nas 104, Shield/Wall existem, raio azul-branco',()=>{
  for(const n of CATALOG104)assert.ok(vfxFor(n,ACTIVE_MAP[n]).explicit,n);
  assert.equal(vfxFor('Shield of Light').c1,'#ffd94d'); // dourado holy
  assert.equal(vfxFor('Wall of Force').c1,'#8a7aff'); // parede azul-roxa
  for(const n of['Arc','Lightning Arrow','Lightning Strike','Lightning Trap','Storm Brand',
    'Storm Burst','Storm Call','Static Strike','Galvanic Field','Tempest Shield',
    'Herald of Thunder','Summon Skitterbots','Lightning Warp'])
    assert.equal(vfxFor(n).c1,'#a8d8ff',n+' raio azul-branco, não amarelo');
  // formas/cores trocadas corrigidas (divergência 18)
  assert.equal(vfxFor('Siphoning Trap').c1,'#7fd8ff'); // dreno azul-gelo
  assert.equal(vfxFor('Unearth').trail,'dust'); // osso, não veneno
  assert.equal(vfxFor('Volatile Dead').shape,'fireball');
  assert.equal(vfxFor('Forbidden Rite').shape,'orb');
  assert.equal(vfxFor('Bodyswap').shape,'fireball');
  assert.equal(vfxFor('Corrupting Fever').c1,'#d63a3a'); // sangue
  assert.notEqual(vfxFor('Ensnaring Arrow').trail,'leaf');
  assert.notEqual(vfxFor('Frenzy').trail,'leaf');
  assert.equal(vfxFor('Rain of Arrows').zone,'none');
  assert.equal(vfxFor('Lacerate').zone,'none');
  assert.equal(vfxFor('Sunder').zone,'none');
  assert.notEqual(vfxFor('Elemental Hit').shape,'arrow');
});

test('som de impacto por família em toda spec',()=>{
  const allowed=[...IMPACT_SOUNDS,...MID_SOUNDS];
  for(const n of CATALOG104){
    const s=midSpec(n);
    assert.ok(allowed.includes(s.sound),n+' som: '+s.sound);}
  assert.equal(midSpec('Enduring Cry').sound,'warcry'); // grito grita
  assert.equal(midSpec('Portal').sound,'portal');
  assert.equal(midSpec('Holy Sweep').sound,'hammer'); // martelo bate
  assert.equal(midSpec("Assassin's Mark").sound,'mark');
  assert.equal(midSpec('Storm Brand').sound,'mark');
});
