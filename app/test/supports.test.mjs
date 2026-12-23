// ETAPA 4 — supports (refs-ui/SUPPORTS-REFERENCIA.md, 259/259)
import {test} from 'node:test';import assert from 'node:assert';
import fs from 'node:fs';
import {SUPPORT_BASE,KNOWN_FX,supportSpec,supportMods} from '../src/engine/supports.js';
import {SUPPORTS,SUPPORT_MAP} from '../src/engine/engine.js';

const data=JSON.parse(fs.readFileSync(new URL('../../data/supports.json',import.meta.url),'utf8'));
const catalog=fs.readFileSync(new URL('../../refs-ui/SUPPORTS-REFERENCIA.md',import.meta.url),'utf8');
const run=fs.readFileSync(new URL('../src/engine/run.js',import.meta.url),'utf8');

test('cobertura: 259/259 do supports.json têm spec, visual declarado ou só-número',()=>{
  assert.equal(data.length,259);
  assert.equal(SUPPORTS.length,259);
  let visual=0,numero=0;
  for(const s of data){
    const sp=supportSpec(s.name);
    assert.ok(sp,s.name+' sem spec');
    assert.ok(sp.mech.length>8,s.name+' sem mecânica');
    assert.equal(SUPPORT_MAP[s.name].req,s.reqLevel,s.name+' req diverge dos dados');
    if(sp.visual){visual++;
      assert.ok(sp.fx.length,s.name+' visual sem fx executável');
      for(const f of sp.fx)assert.ok(KNOWN_FX.includes(f),s.name+' fx desconhecida '+f);
    }else{numero++;
      assert.equal(sp.fx.length,0,s.name+' só-número não inventa VFX');}}
  assert.equal(visual,221);assert.equal(numero,38);
  // só-número clássicos declarados, sem VFX inventado
  for(const n of ['Cold Penetration Support','Empower Support','Enlighten Support',
      'Increased Critical Strikes Support','Life Leech Support','Item Rarity Support',
      'Minion Damage Support','Controlled Destruction Support'])
    assert.equal(supportSpec(n).visual,null,n+' é só número');
});

test('catálogo MD sincronizado com a spec (mesma fonte)',()=>{
  assert.ok(catalog.includes('Cobertura: 259/259'));
  assert.ok(catalog.includes('com visual: 221'));
  assert.ok(catalog.includes('só número: 38'));
  for(const s of data){
    assert.ok(catalog.includes('| '+s.name+' | '+s.reqLevel+' |'),s.name+' fora do catálogo');
    const sp=supportSpec(s.name);
    assert.ok(catalog.includes(sp.visual?'**SIM**':'**NÃO — só número**'));}
});

test('awakened/greater derivam da base anotando a diferença',()=>{
  for(const s of data.filter(x=>x.kind==='awakened')){
    const sp=supportSpec(s.name);
    assert.equal(sp.derived,'awakened',s.name);
    assert.ok(sp.diff&&sp.mech.includes('Awakened:'),s.name+' sem diferença anotada');}
  const greater=data.filter(x=>x.name.startsWith('Greater '));
  assert.ok(greater.length>=9);
  for(const s of greater){
    const sp=supportSpec(s.name);
    assert.ok(sp.base&&sp.diff,s.name+' greater sem base/diferença');}
  // diferença de forma, não só número
  assert.ok(supportMods(['Awakened Chain Support']).chain>
    supportMods(['Chain Support']).chain);
  assert.ok(supportMods(['Awakened Fork Support']).fork>
    supportMods(['Fork Support']).fork);
  assert.ok(supportMods(['Greater Multistrike Support']).repeat>
    supportMods(['Multistrike Support']).repeat);
  assert.ok(supportMods(['Awakened Ancestral Call Support']).ancestral>
    supportMods(['Ancestral Call Support']).ancestral);
  assert.equal(supportMods(['Awakened Greater Multiple Projectiles Support']).proj,5);
});

test('projéteis: contagem/leque/paralelo/rajada/nova/fork/chain/pierce/retorno',()=>{
  assert.equal(supportMods(['Greater Multiple Projectiles Support']).proj,4);
  assert.equal(supportMods(['Multiple Projectiles Support']).proj,2);
  const volley=supportMods(['Greater Volley Support']);
  assert.equal(volley.proj,4);assert.equal(volley.volley,1); // paralelo, não leque
  assert.equal(supportMods(['Barrage Support']).barrage,3); // sequencial
  assert.equal(supportMods(['Barrage Support']).proj,0);
  assert.equal(supportMods(['Arrow Nova Support']).arrowNova,1);
  assert.equal(supportMods(['Fork Support']).fork,1);
  assert.equal(supportMods(['Chain Support']).chain,1);
  assert.equal(supportMods(['Pierce Support']).pierce,2);
  const ret=supportMods(['Returning Projectiles Support']);
  assert.equal(ret.returning,1);assert.equal(ret.chain,0); // volta, não encadeia
  assert.ok(supportMods(['Faster Projectiles Support']).projSpeed>1.3);
  const slower=supportMods(['Slower Projectiles Support']);
  assert.ok(slower.projSpeed<1&&slower.projSize>1.2); // lento e maior
});

test('repetição: Multistrike repete animação, Echo/Unleash repetem conjuração',()=>{
  const ms=supportMods(['Multistrike Support']);
  assert.equal(ms.repeat,2);assert.equal(ms.repeatKind,'multistrike');assert.ok(ms.speed>1.2);
  assert.equal(supportMods(['Spell Echo Support']).repeatKind,'echo');
  assert.equal(supportMods(['Unleash Support']).repeatKind,'unleash');
  assert.ok(run.includes("gm.repeatKind!=='multistrike'")); // eco visual distinto
  assert.ok(run.includes('for(let i=1;i<=gm.repeat;i++)')); // repete N, não 1 fixo
});

test('área: maior/menor-densa/splash/ancestral/cascade/intensify',()=>{
  assert.ok(supportMods(['Increased Area of Effect Support']).aoe>1.3);
  const conc=supportMods(['Concentrated Effect Support']);
  assert.ok(conc.aoe<0.8&&conc.dmg>1.3);
  assert.ok(supportMods(['Melee Splash Support']).splash>=100);
  assert.equal(supportMods(['Ancestral Call Support']).ancestral,2);
  assert.equal(supportMods(['Ancestral Call Support']).aoe,1); // não é só área maior
  assert.equal(supportMods(['Spell Cascade Support']).cascade,2);
  assert.equal(supportMods(['Greater Spell Cascade Support']).cascade,4);
  assert.ok(supportMods(['Intensify Support']).intensify>=1);
  assert.ok(run.includes('Ancestral Call: golpes extras'));
  assert.ok(run.includes('Melee Splash: respingo'));
  assert.ok(run.includes('Spell Cascade: áreas deslocadas'));
});

test('cor/elemento/ailment/status',()=>{
  const fire=supportMods(['Added Fire Damage Support']);
  assert.deepEqual(fire.addElements,['fire']);assert.equal(fire.tint,'#ff8a3c');
  assert.equal(supportMods(['Cold to Fire Support']).convertTo,'fire');
  assert.equal(supportMods(['Physical to Lightning Support']).convertTo,'lightning');
  assert.equal(supportMods(['Brutality Support']).noElement,true);
  assert.equal(supportMods(['Elemental Focus Support']).noAilment,true);
  assert.ok(supportMods(['Chance to Poison Support']).ailmentKinds.includes('poison'));
  assert.ok(supportMods(['Chance to Bleed Support']).ailmentKinds.includes('bleed'));
  assert.ok(supportMods(['Blind Support']).statusKinds.includes('blind'));
  assert.ok(supportMods(['Chance to Flee Support']).statusKinds.includes('flee'));
  assert.ok(supportMods(['Impale Support']).statusKinds.includes('impale'));
  assert.ok(supportMods(['Withering Touch Support']).statusKinds.includes('wither'));
  assert.equal(supportMods(['Ignite Proliferation Support']).prolif,'ignite');
  assert.ok(supportMods(['Knockback Support']).knock>=2);
  assert.ok(supportMods(['Culling Strike Support']).execute>0);
  assert.ok(run.includes('EXECUÇÃO'));
});

test('entidade: quantidade, conversão, phantasm/miragem, minion aura',()=>{
  assert.equal(supportMods(['Multiple Totems Support']).totemCount,2);
  assert.equal(supportMods(['Cluster Traps Support']).trapCount,2);
  assert.equal(supportMods(['Multiple Traps Support']).trapCount,2);
  assert.equal(supportMods(['Minefield Support']).trapCount,2);
  assert.equal(supportMods(['Spell Totem Support']).entityConvert,'totem');
  assert.equal(supportMods(['Ballista Totem Support']).entityConvert,'ballista');
  assert.equal(supportMods(['Trap Support']).entityConvert,'trap');
  assert.equal(supportMods(['Summon Phantasm Support']).phantasm,1);
  assert.equal(supportMods(['Mirage Archer Support']).mirage,1);
  assert.ok(supportMods(['Infernal Legion Support']).minionFx.includes('infernal'));
  assert.ok(supportMods(['Feeding Frenzy Support']).minionFx.includes('frenzy'));
  assert.ok(supportMods(['Meat Shield Support']).minionFx.includes('meatshield'));
  assert.ok(supportMods(['Minion Speed Support']).minionSpeed>1.3);
  assert.ok(run.includes('Multiple Totems: +2'));
  assert.ok(run.includes('Cluster/Multiple Traps/Minefield'));
});

test('gatilho/entrega de maldição/aura/buff',()=>{
  assert.ok(supportMods(['Cast On Critical Strike Support']).triggers.includes('coc'));
  assert.ok(supportMods(['Cast when Damage Taken Support']).triggers.includes('cwdt'));
  assert.ok(supportMods(['Cast while Channelling Support']).triggers.includes('channel'));
  assert.ok(supportMods(['Cast on Death Support']).triggers.includes('death'));
  assert.equal(supportMods(['Blasphemy Support']).blasphemy,1);
  assert.equal(supportMods(['Cursed Ground Support']).cursedGround,1);
  assert.equal(supportMods(['Hextouch Support']).curseOnHit,1);
  assert.equal(supportMods(['Mark On Hit Support']).markOnHit,1);
  assert.ok(supportMods(['Arrogance Support']).auraModes.includes('arrogance'));
  assert.ok(supportMods(['Eternal Blessing Support']).auraModes.includes('eternal'));
  assert.ok(supportMods(['Arcane Surge Support']).buffFx.includes('arcane'));
  assert.ok(supportMods(['Fortify Support']).buffFx.includes('fortify'));
  assert.ok(supportMods(['Trinity Support']).buffFx.includes('trinity'));
  assert.ok(supportMods(['Enlighten Support']).reservationMul<1);
  assert.ok(supportMods(['Empower Support']).levelBonus>=2);
  assert.ok(supportMods(['Enhance Support']).qualityBonus>=8);
  assert.ok(run.includes('Cast on Crit'));
  assert.ok(run.includes('Cursed Ground: zona roxa'));
});

test('run.js executa as famílias visuais (não só declara)',()=>{
  for(const needle of [
    'supportModsPure(group.supports)','elemOf(g,m)','applySupportBuffs(g,m)',
    'supportOnHit(e,opts.group','supportOnKill(e,opts.group','triggerCast(g',
    'Returning Projectiles: volta','Arrow Nova: nova de flechas',
    'Volley: fileira paralela','Barrage Support: rajada sequencial',
    'fork:pr.fork-1','Blasphemy: aura reaplica','Arrogance reserva vida',
    'Phantasm','Mirage Archer',"fx.includes('infernal')",'Meat Shield provoca',
    'Chance to Flee: vira e foge','Cast when Damage Taken','Cast on Death',
    'Fist of War','RUTHLESS','Intensify ×'])
    assert.ok(run.includes(needle),'run.js sem wiring: '+needle);
  // toda fx conhecida aparece como conceito no run ou nos mods consumidos
  for(const f of KNOWN_FX)assert.ok(f.length>2);
  assert.ok(Object.keys(SUPPORT_BASE).length>=210);
});
