// ETAPA 1 — ativas base req 1–8: identidade por skill (refs-ui/skills-ref-baixo.md)
import {test} from 'node:test';import assert from 'node:assert';
import {LOW_SPECS,lowSpec,IMPACT_SOUNDS} from '../src/engine/skills-low.js';
import {vfxFor} from '../src/engine/vfx.js';
import {entityKindForGem,entityStats,auraInfo,ACTIVE_MAP} from '../src/engine/engine.js';

const CATALOG62=['Blight','Burning Arrow','Caustic Arrow','Cleave','Cobra Lash','Double Strike',
'Dual Strike','Ethereal Knives','Explosive Trap','Fireball','Freezing Pulse','Frost Blades',
'Frostbolt','Galvanic Arrow','Glacial Hammer','Ground Slam','Heavy Strike','Holy Strike',
'Ice Shot','Kinetic Bolt','Lightning Tendrils','Molten Strike','Perforate','Purifying Flame',
'Quickstep','Raise Zombie','Rolling Magma','Shield Crush','Smite','Spark','Spectral Throw',
'Split Arrow','Splitting Steel','Stormblast Mine','Viper Strike','Animate Weapon','Bear Trap',
'Blood and Sand','Contagion','Conversion Trap','Crushing Fist','Dash','Decoy Totem',
'Detonate Dead','Devouring Totem','Flame Wall','Frost Bomb','Frost Wall','Frostblink',
'Holy Flame Totem','Orb of Storms','Puncture','Rejuvenation Totem','Shield Charge',
'Shrapnel Ballista',"Sniper's Mark",'Steelskin','Summon Holy Relic','Summon Raging Spirit',
'Vigilant Strike','War Banner','Detonate Mines'];

test('cobertura: as 62 do catálogo têm spec (nenhuma cai na tag genérica)',()=>{
  assert.equal(CATALOG62.length,62);
  for(const n of CATALOG62)assert.ok(lowSpec(n),n+' sem spec');
});

test('críticas: as 5 inertes de aura não são aura',()=>{
  assert.equal(lowSpec('Smite').behavior,'smite');
  assert.equal(lowSpec('Stormblast Mine').behavior,'trap');
  assert.ok(lowSpec('Stormblast Mine').auraShock);
  assert.equal(lowSpec('Blood and Sand').behavior,'stance');
  assert.equal(auraInfo('Blood and Sand').reserve,10); // reserva de verdade
  assert.equal(lowSpec('Rejuvenation Totem').behavior,'totem');
  assert.equal(lowSpec('Rejuvenation Totem').attack,'heal-aura');
  assert.equal(lowSpec('War Banner').behavior,'banner');
  assert.equal(auraInfo('War Banner').reserve,10);
  for(const n of CATALOG62)assert.notEqual(lowSpec(n).behavior,'aura',n);
});

test('movimento move o jogador; Dash/Quickstep sem dano',()=>{
  for(const n of['Dash','Quickstep','Frostblink','Shield Charge']){
    assert.equal(lowSpec(n).behavior,'movement',n);
    assert.ok(lowSpec(n).movePlayer,n);}
  assert.equal(lowSpec('Dash').damage,0);
  assert.equal(lowSpec('Quickstep').damage,0);
  assert.ok(lowSpec('Quickstep').blinks>=3); // série de teleportes curtos
  assert.ok(lowSpec('Frostblink').novaBoth); // gelo na saída e na chegada
  assert.ok(lowSpec('Shield Charge').charge&&lowSpec('Shield Charge').knock>0);
});

test('Frost Wall/Steelskin/Orb of Storms/Detonate Mines/Sniper/Holy Strike/Crushing Fist',()=>{
  assert.equal(lowSpec('Frost Wall').behavior,'wall');
  assert.ok(lowSpec('Frost Wall').blocks);
  assert.equal(lowSpec('Steelskin').behavior,'guard');
  assert.ok(lowSpec('Steelskin').absorbFrac>0);
  assert.equal(lowSpec('Orb of Storms').behavior,'orb'); // estacionário, não projétil
  assert.equal(lowSpec('Detonate Mines').behavior,'detonate-mines');
  assert.equal(lowSpec('Detonate Mines').ownDamage,0);
  assert.equal(lowSpec("Sniper's Mark").behavior,'mark'); // alvo único
  assert.ok(lowSpec("Sniper's Mark").split>=2);
  assert.equal(lowSpec('Holy Strike').behavior,'holy-strike'); // golpe + armamentos
  assert.ok(lowSpec('Holy Strike').armamentCap>=2);
  assert.ok(lowSpec('Crushing Fist').retaliation); // só após bloquear/esquivar
});

test('projéteis: cone/chain/pierce/retorno/AoE nativos onde o catálogo diz',()=>{
  assert.ok(lowSpec('Split Arrow').count>=4);
  assert.ok(lowSpec('Ethereal Knives').count>=6); // leque
  assert.equal(lowSpec('Galvanic Arrow').count,3);
  assert.ok(lowSpec('Galvanic Arrow').coneFront); // + cone de raio
  assert.ok(lowSpec('Fireball').aoe>0);
  assert.ok(lowSpec('Ice Shot').coneBehind);
  assert.equal(lowSpec('Caustic Arrow').zoneOnImpact.kind,'caustic');
  assert.ok(lowSpec('Cobra Lash').chain>=3&&lowSpec('Cobra Lash').poison);
  assert.ok(lowSpec('Rolling Magma').chain>=2&&lowSpec('Rolling Magma').aoe>0);
  assert.ok(lowSpec('Kinetic Bolt').zigzag&&lowSpec('Kinetic Bolt').secondary);
  assert.ok(lowSpec('Spark').count>=3&&lowSpec('Spark').ricochet>=2);
  assert.ok(lowSpec('Spectral Throw').return&&lowSpec('Spectral Throw').pierce>10);
  assert.ok(lowSpec('Splitting Steel').fragment>=2);
  assert.ok(lowSpec('Freezing Pulse').falloff&&lowSpec('Freezing Pulse').pierce>10);
  assert.equal(lowSpec('Purifying Flame').zoneOnImpact.kind,'consecrated');
  assert.ok(lowSpec('Frostbolt').speed<lowSpec('Fireball').speed); // lento
  assert.ok(lowSpec('Puncture').bleedMul>1);
  assert.ok(lowSpec('Burning Arrow').igniteMul>1);
  // melee+projétil não perde a parte melee
  assert.equal(lowSpec('Frost Blades').behavior,'melee-projectile');
  assert.ok(lowSpec('Frost Blades').projFromTarget);
  assert.equal(lowSpec('Molten Strike').behavior,'melee-projectile');
  assert.ok(lowSpec('Molten Strike').lobCount>=2&&lowSpec('Molten Strike').lobAoe>0);
});

test('starters 7: identidade individual',()=>{
  assert.equal(lowSpec('Ground Slam').mode,'cone');
  assert.ok(lowSpec('Ground Slam').knock>0&&lowSpec('Ground Slam').stun>0);
  assert.ok(lowSpec('Lightning Arrow').secondaryHits>=2); // acertos nos vizinhos
  assert.ok(lowSpec('Fireball').aoe>=90);
  assert.equal(lowSpec('Cleave').mode,'arc');
  assert.ok(lowSpec('Cleave').arcHalf>1.25); // arco largo
  assert.equal(lowSpec('Glacial Hammer').mode,'single');
  assert.ok(lowSpec('Glacial Hammer').shatter); // estilhaça congelado
  assert.ok(lowSpec('Cobra Lash').chain>=4);
  assert.ok(lowSpec('Spectral Throw').return);
});

test('melee: alvo único × arco + efeito-assinatura',()=>{
  for(const n of['Double Strike','Dual Strike','Heavy Strike','Viper Strike',
    'Vigilant Strike','Glacial Hammer'])assert.equal(lowSpec(n).mode,'single',n);
  assert.equal(lowSpec('Double Strike').hits,2);
  assert.ok(lowSpec('Dual Strike').critBonus>0);
  assert.ok(lowSpec('Heavy Strike').knock>=2&&lowSpec('Heavy Strike').stun>0);
  assert.ok(lowSpec('Viper Strike').poisonLong);
  assert.ok(lowSpec('Vigilant Strike').fortify>0);
  assert.ok(lowSpec('Shield Crush').shieldDmg); // dano pela defesa do escudo
  assert.equal(lowSpec('Perforate').mode,'spikes');
});

test('canalizadas em cone com stacks/crit',()=>{
  assert.equal(lowSpec('Blight').behavior,'cone-channel');
  assert.ok(lowSpec('Blight').stacks&&lowSpec('Blight').hinder);
  assert.equal(lowSpec('Lightning Tendrils').behavior,'cone-channel');
  assert.ok(lowSpec('Lightning Tendrils').critBonus>0);
});

test('família meteor/zonas: comportamento próprio por skill',()=>{
  assert.equal(lowSpec('Contagion').behavior,'contagion'); // espalha ao morrer
  assert.equal(lowSpec('Detonate Dead').behavior,'detonate-dead'); // cadáver é munição
  assert.ok(lowSpec('Detonate Dead').corpseFrac>0);
  assert.equal(lowSpec('Flame Wall').wallKind,'flame'); // parede em linha
  assert.equal(lowSpec('Frost Bomb').behavior,'frost-bomb');
  assert.ok(lowSpec('Frost Bomb').delay>0); // pulsa e explode com atraso
});

test('traps: prender/converter/explodir/mina são efeitos distintos',()=>{
  assert.equal(lowSpec('Explosive Trap').trapEffect,'explode');
  assert.equal(lowSpec('Bear Trap').trapEffect,'bear');
  assert.ok(lowSpec('Bear Trap').root>0&&lowSpec('Bear Trap').vuln>1);
  assert.equal(lowSpec('Conversion Trap').trapEffect,'convert');
  assert.ok(lowSpec('Conversion Trap').convertT>0);
  assert.equal(lowSpec('Stormblast Mine').trapEffect,'stormblast');
});

test('totems/minions: entidade e ataque certos, cap da skill',()=>{
  assert.equal(lowSpec('Decoy Totem').attack,'taunt');
  assert.equal(lowSpec('Devouring Totem').attack,'devour'); // sem projétil de caveira
  assert.equal(lowSpec('Shrapnel Ballista').attack,'cone-arrows');
  assert.ok(lowSpec('Shrapnel Ballista').projCount>=4);
  assert.equal(lowSpec('Holy Flame Totem').attack,'flame');
  assert.ok(lowSpec('Holy Flame Totem').consecrated);
  assert.equal(entityKindForGem('Animate Weapon'),'weapon'); // arma flutuante
  assert.equal(entityKindForGem('Shrapnel Ballista'),'ballista');
  assert.equal(entityKindForGem('Holy Strike'),'armament');
  assert.equal(lowSpec('Summon Raging Spirit').cap,8); // chega perto dos ~8
  assert.equal(entityStats('spirit',1,150,{}).cap,8);
  assert.ok(lowSpec('Raise Zombie').fromCorpse);
  assert.ok(lowSpec('Summon Holy Relic').followsPlayer);
  assert.ok(lowSpec('Summon Holy Relic').novaOnHit);
  assert.equal(lowSpec('Animate Weapon').cap,6);
});

test('VFX: cores e zonas corrigidas, perfil explícito nas 62',()=>{
  for(const n of CATALOG62)assert.ok(vfxFor(n,ACTIVE_MAP[n]).explicit,n);
  assert.equal(vfxFor('Quickstep').c1,'#e8e8e8'); // neutro, não verde-menta
  assert.equal(vfxFor('War Banner').c1,'#ff5a3c'); // vermelho do estandarte
  assert.equal(vfxFor('Puncture').c1,'#d63a3a'); // vermelho de sangue
  assert.equal(vfxFor('Contagion').zone,'poison');
  assert.equal(vfxFor('Detonate Dead').zone,'flame');
  assert.equal(vfxFor('Flame Wall').zone,'flame');
  assert.equal(vfxFor('Frost Bomb').zone,'frost');
  assert.equal(vfxFor('Orb of Storms').zone,'storm');
  assert.equal(vfxFor('Holy Strike').shape,'hammer'); // arma dourada, não punho
});

test('som de impacto por família em toda spec',()=>{
  for(const n of CATALOG62){
    const s=lowSpec(n);
    assert.ok(IMPACT_SOUNDS.includes(s.sound),n+' som: '+s.sound);}
  assert.equal(lowSpec('Bear Trap').sound,'jaw'); // mandíbula
  assert.equal(lowSpec('Dash').sound,'blink');
  assert.equal(lowSpec('Smite').sound,'thunder');
  assert.equal(lowSpec('Fireball').sound,'explosion');
  assert.equal(lowSpec('Glacial Hammer').sound,'shatter');
});
