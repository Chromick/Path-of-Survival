import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine/engine.js';
import {supportSpec} from '../src/engine/supports.js';
import {
  normalizeSearch,matchesSearch,filterSearch,
  currencySearchFields,gemSearchFields,itemSearchFields,mapSearchFields,
  benchSearchFields,vendorSearchFields,treeNodeSearchFields,
} from '../src/engine/search.js';

const gemFields=name=>{
  const active=E.ACTIVE_MAP[name],support=E.SUPPORT_MAP[name];
  return gemSearchFields({name,kind:support?'support':'active',tags:active?.tags||[],
    color:E.COLOR_PT[E.gemColor(name)],req:active?.req||support?.req,
    spec:support?supportSpec(name):null});
};
const currencyFields=c=>currencySearchFields(c,c[1]);

test('busca sem acento e PT/EN',()=>{
  assert.equal(normalizeSearch('Resistência a Fogo'),'resistencia a fogo');
  assert.ok(matchesSearch('resistencia fogo','+12% de resistência a fogo'));
  assert.ok(matchesSearch('fire resistance','+12% to Fire Resistance'));
  assert.ok(matchesSearch('fogo','Fire Damage'));
  assert.ok(matchesSearch('vida','maximum Life'));
  assert.ok(!matchesSearch('minion fogo','Minion Damage'));
});

test('minion acha ativa pela tag e suporte pelo efeito',()=>{
  const actives=filterSearch(E.ACTIVES,'minion',g=>gemFields(g[0]));
  assert.ok(actives.length>10);
  assert.ok(actives.some(g=>g[0]==='Summon Raging Spirit'));
  assert.ok(actives.every(g=>E.ACTIVE_MAP[g[0]].tags.includes('Minion')));

  const supports=filterSearch(E.SUPPORTS,'minion',g=>gemFields(g[0]));
  const names=supports.map(g=>g[0]);
  assert.ok(names.includes('Minion Damage Support'));
  assert.ok(names.includes('Feeding Frenzy Support')); // sem "minion" no nome
  assert.ok(names.includes('Meat Shield Support'));
  assert.ok(!names.includes('Added Fire Damage Support'));
});

test('item, bancada e mercador por tag/efeito',()=>{
  const item={name:'Manto Rasgado',slot:'armor',rarity:'rare',ilvl:20,identified:true,
    sockets:['blue','blue'],links:2,affixes:{minion:18,resFire:12},
    gems:[{name:'Summon Raging Spirit',gemKind:'active'}]};
  const fields=itemSearchFields(item,{slotLabel:'Armadura',desc:E.itemDesc(item),
    gemFields:[gemFields('Summon Raging Spirit')]});
  assert.ok(matchesSearch('minion',fields));
  assert.ok(matchesSearch('resistencia fogo',fields));
  assert.ok(matchesSearch('armadura raro',fields));

  const bench=filterSearch(E.BENCH_CRAFTS,'minion',c=>benchSearchFields(c,{
    slotLabels:(c.slots||[]).map(x=>E.SLOT_LABEL[x]),
    currencyFields:Object.keys(c.cost).map(n=>currencyFields(E.CURRENCIES.find(x=>x[0]===n))),
  }));
  assert.deepEqual(bench.map(c=>c.id),['minion']);
  assert.ok(filterSearch(E.BENCH_CRAFTS,'fogo',c=>benchSearchFields(c)).some(c=>c.id==='resFire'));

  const vendor=filterSearch(E.VENDOR_STOCK,'mapa',st=>vendorSearchFields(st,{
    currencyFields:[...Object.keys(st.cost),...Object.keys(st.give||{})]
      .map(n=>currencyFields(E.CURRENCIES.find(x=>x[0]===n))),
  }));
  assert.deepEqual(vendor.map(st=>st.id),['map1','map5']);
  assert.ok(filterSearch(E.VENDOR_STOCK,'chaos',st=>vendorSearchFields(st)).length>=2);
});

test('baú: currency e mapa por efeito',()=>{
  const gemcutter=filterSearch(E.CURRENCIES,'qualidade gema',currencyFields);
  assert.ok(gemcutter.some(c=>c[0]==="Gemcutter's Prism"));
  const map={name:'Mapa Tier 5',tier:5,rarity:'rare',mods:[],quantity:40};
  assert.ok(matchesSearch('mapa raro quantidade',mapSearchFields(map,['Monstros com +40% de vida'])));
  assert.ok(matchesSearch('vida monstros',mapSearchFields(map,['Monstros com +40% de vida'])));
});

test('passive tree por tag/efeito, incluindo maestria',()=>{
  const nodes=Object.values(E.TREE_NODES).filter(n=>n.kind!=='proxy');
  const fields=n=>treeNodeSearchFields(n,{kindLabel:n.kind});
  const minion=filterSearch(nodes,'minion',fields);
  assert.ok(minion.length>20);
  assert.ok(minion.some(n=>/minion/i.test(n.name+' '+n.effect)));
  const fire=filterSearch(nodes,'fogo',fields);
  assert.ok(fire.length>20);
  assert.ok(fire.some(n=>n.kind==='mastery'&&/fire/i.test(n.name)));
  const life=filterSearch(nodes,'vida',fields);
  assert.ok(life.length>20);
});
