// Onda 1: Shrine 21A, Strongbox 20A, Essence 1A, Torment 23A, Ritual 7A
import {test} from 'node:test';import assert from 'node:assert';
import {eventEligible,EVENT_SCHEDULE,SHRINES,SHRINE_DURATION,shrineFx,rollShrine,
  rollStrongbox,strongboxInfo,strongboxCurrencyActions,applyStrongboxCurrency,strongboxLoot,
  rollEssence,essenceTierRange,ESSENCE_TIERS,possessedStats,
  ritualTributeFor,ritualRerollCost,deferredPrice,rollRitualRewards} from '../src/engine/events.js';
// rng determinístico (LCG) pra rolagens reproduzíveis
const lcg=seed=>()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};

test('elegibilidade por ato/mapa/lab (doc: baú ato1, essência 2+, ritual 3+)',()=>{
  assert.ok(eventEligible('strongbox',{kind:'act',act:1}));
  assert.ok(eventEligible('shrine',{kind:'act',act:1}));
  assert.ok(!eventEligible('essence',{kind:'act',act:1}));
  assert.ok(eventEligible('essence',{kind:'act',act:2}));
  assert.ok(eventEligible('torment',{kind:'act',act:2}));
  assert.ok(!eventEligible('ritual',{kind:'act',act:2}));
  assert.ok(eventEligible('ritual',{kind:'act',act:3}));
  for(const k of['shrine','strongbox','essence','torment','ritual'])
    assert.ok(eventEligible(k,{kind:'map',tier:1}),k+' em mapa');
  assert.ok(eventEligible('shrine',{kind:'lab',lab:0}));
  assert.ok(!eventEligible('ritual',{kind:'lab',lab:0}));
  // agenda: primeiros escalonados, ritual o mais raro
  assert.ok(EVENT_SCHEDULE.strongbox.first<EVENT_SCHEDULE.shrine.first);
  assert.ok(EVENT_SCHEDULE.ritual.min>EVENT_SCHEDULE.shrine.min);
});

test('shrine: 7 buffs, 20-30s, fx neutro fora do escolhido',()=>{
  assert.ok(SHRINE_DURATION>=20&&SHRINE_DURATION<=30);
  assert.equal(SHRINES.length,7);
  assert.ok(shrineFx('brutal').dmgMul>1&&shrineFx('brutal').speedMul===1);
  assert.ok(shrineFx('acceleration').speedMul>1&&shrineFx('acceleration').castMul>1);
  assert.ok(shrineFx('divine').cannotDie);
  assert.equal(shrineFx('resistance').resAdd,20);
  assert.ok(shrineFx('replenishing').regenPct>0);
  assert.ok(shrineFx('diamond').critAdd>=50);
  assert.ok(shrineFx('impenetrable').lessTaken>0);
  assert.deepEqual(shrineFx(null),shrineFx('inexistente')); // neutro
  const rng=lcg(7);for(let i=0;i<50;i++)assert.ok(SHRINES.includes(rollShrine(rng)));
});

test('strongbox: raridade define mods, mod aumenta loot',()=>{
  const rng=lcg(42);let seen=new Set();
  for(let i=0;i<300;i++){const b=rollStrongbox(rng);seen.add(b.rarity);
    if(b.rarity==='normal')assert.equal(b.mods.length,0);
    if(b.rarity==='magic')assert.ok(b.mods.length>=1&&b.mods.length<=2);
    if(b.rarity==='rare')assert.ok(b.mods.length>=2&&b.mods.length<=3);
    assert.equal(new Set(b.mods).size,b.mods.length); // sem mod repetido
    assert.ok(strongboxLoot(b,rng).length>=1);
    assert.ok(!strongboxLoot(b,rng).some(l=>l.kind==='gem')); // gema nunca
  }
  assert.deepEqual([...seen].sort(),['magic','normal','rare']);
  const plain=strongboxInfo({type:'large',rarity:'normal',mods:[]}).lootMul;
  const juicy=strongboxInfo({type:'large',rarity:'rare',mods:['frozen','guarded','swift']}).lootMul;
  assert.ok(juicy>plain*2);
});

test('strongbox: currency antes de abrir (transmutar/alterar/alquimia)',()=>{
  const rng=lcg(3);
  const normal={type:'arcanist',rarity:'normal',mods:[]};
  assert.deepEqual(strongboxCurrencyActions(normal).map(a=>a.currency),['Orb of Transmutation']);
  const magic=applyStrongboxCurrency(normal,'upgrade',rng);
  assert.equal(magic.box.rarity,'magic');assert.equal(magic.box.mods.length,1);
  assert.equal(magic.currency,'Orb of Transmutation');
  assert.deepEqual(strongboxCurrencyActions(magic.box).map(a=>a.id),['reroll','upgrade']);
  const rerolled=applyStrongboxCurrency(magic.box,'reroll',rng);
  assert.equal(rerolled.box.rarity,'magic');assert.equal(rerolled.box.mods.length,1);
  const rare=applyStrongboxCurrency(magic.box,'upgrade',rng);
  assert.equal(rare.box.rarity,'rare');assert.equal(rare.box.mods.length,2);
  assert.equal(rare.currency,'Orb of Alchemy');
  assert.equal(strongboxCurrencyActions(rare.box).length,0); // teto
  assert.equal(applyStrongboxCurrency(rare.box,'upgrade',rng),null);
  assert.equal(normal.rarity,'normal'); // não muta o original
});

test('essence: nome existe no catálogo e tier sobe com ato/mapa',()=>{
  // pares tier+tipo que NÃO existem no engine (ex. Whispering of Fear)
  const minTier={Fear:1,Anger:1,Torment:1,Sorrow:1,Rage:2,Suffering:2,Wrath:2,Doubt:2,
    Loathing:3,Zeal:3,Anguish:3,Spite:3,Scorn:4,Envy:4,Misery:4,Dread:4};
  const rng=lcg(99);
  for(const sel of[{kind:'act',act:2},{kind:'act',act:5},{kind:'act',act:10},
                    {kind:'map',tier:3},{kind:'map',tier:16}]){
    for(let i=0;i<120;i++){const e=rollEssence(sel,rng);
      if(e.special){assert.ok(sel.tier>=11);continue;}
      const m=e.name.match(/^(\w+) Essence of (\w+)$/);assert.ok(m,e.name);
      const tier=ESSENCE_TIERS.indexOf(m[1]);assert.ok(tier>=0);
      assert.ok(tier>=(minTier[m[2]]||0),e.name+' não existe no catálogo');
    }
  }
  assert.deepEqual(essenceTierRange({kind:'act',act:10}),[6,6]); // Deafening
  assert.ok(essenceTierRange({kind:'act',act:2})[1]<=1);
  assert.ok(essenceTierRange({kind:'map',tier:16})[0]===6);
});

test('torment: possuído fica grande/rápido/forte e cura pro teto',()=>{
  const e={hp:10,maxhp:100,speed:100,dmg:10,r:15,xp:1};
  const p=possessedStats(e);
  assert.equal(p.maxhp,240);assert.equal(p.hp,240);
  assert.ok(p.speed>e.speed&&p.dmg>e.dmg&&p.r>e.r&&p.xp>e.xp);
});

test('ritual: tributo só dentro do círculo, elite vale mais',()=>{
  assert.equal(ritualTributeFor({r:15},false),0);
  assert.ok(ritualTributeFor({r:15},true)>0);
  assert.ok(ritualTributeFor({elite:true,r:27},true)>ritualTributeFor({r:15},true));
  assert.ok(ritualTributeFor({possessed:true,r:20},true)>ritualTributeFor({r:15},true));
  assert.ok(ritualRerollCost(1)>ritualRerollCost(0));
  assert.ok(deferredPrice(500)<500&&deferredPrice(10)>=40);
});

test('ritual: 4 recompensas com preço, uma barata, adiada volta com desconto',()=>{
  const rng=lcg(1234);
  for(let i=0;i<60;i++){
    const rw=rollRitualRewards({kind:'act',act:4},rng);
    assert.equal(rw.length,4);
    assert.ok(rw.every(r=>r.price>0&&r.label&&r.kind!=='gem')); // gema nunca
    assert.ok(Math.min(...rw.map(r=>r.price))<=300); // sempre algo comprável
  }
  const deferred={kind:'currency',name:'Chaos Orb',count:1,price:400,label:'Chaos Orb',icon:'◆'};
  const rw=rollRitualRewards({kind:'map',tier:5},rng,deferred);
  assert.equal(rw.length,4);
  assert.equal(rw[0].name,'Chaos Orb');assert.ok(rw[0].deferred);
  assert.ok(rw[0].price<400);
  // descritor serializável pro save (adiar entre runs)
  assert.deepEqual(JSON.parse(JSON.stringify(rw[0])),rw[0]);
});
