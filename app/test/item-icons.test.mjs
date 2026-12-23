import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {BASE_DEFS,UNIQUES,iconForItem,itemIconScale} from '../src/engine/items.js';

test('ícone de toda base/unique/slot existe em public/sprites',()=>{
  const items=[];
  for(const slot in BASE_DEFS)for(const b of BASE_DEFS[slot])
    items.push({name:b.name,baseName:b.name,slot,rarity:'rare'});
  for(const u of UNIQUES)items.push({name:u.name,baseName:u.base,slot:u.slot,rarity:'unique'});
  for(const slot of['weapon','offhand','helmet','armor','gloves','boots','amulet','ring1','ring2','belt','desconhecido'])
    items.push({name:'Item velho sem base',slot,rarity:'magic'});
  items.push(null,{});
  for(const it of items){
    const {src}=iconForItem(it);
    assert.ok(existsSync(new URL('../public'+src,import.meta.url)),src+' existe');
  }
});

test('ItemIcon não colide relative com absolute do chamador (ícone sumia)',()=>{
  const ui=readFileSync(new URL('../src/components/ui.jsx',import.meta.url),'utf8');
  assert.ok(!ui.includes('relative block ${className}'),'sem relative+absolute juntos');
  assert.ok(ui.includes("positioned?'':'relative'"),'relative só sem absolute');
  assert.ok(ui.includes("el.src='/sprites/item-weapon.webp'"),'fallback final garantido');
});

test('escala do ícone por slot igual PoE (arma preenche altura, grade ocupa célula)',()=>{
  // doll: arma/offhand maiores (slot alto), armadura grande, anel/amuleto menores
  assert.ok(itemIconScale('weapon','doll')>=1.9);
  assert.ok(itemIconScale('offhand','doll')>=1.8);
  assert.ok(itemIconScale('armor','doll')>itemIconScale('helmet','doll'));
  assert.ok(itemIconScale('helmet','doll')>1);
  assert.ok(itemIconScale('ring1','doll')===itemIconScale('ring2','doll'));
  assert.ok(itemIconScale('ring','doll')<itemIconScale('armor','doll'));
  assert.ok(itemIconScale('amulet','doll')>1&&itemIconScale('belt','doll')>1.5);
  // grade: todo item ocupa a célula (escala >1), arma >= anel
  for(const slot of['weapon','offhand','helmet','armor','gloves','boots','amulet','ring','belt'])
    assert.ok(itemIconScale(slot,'grid')>1.1,slot+' grade legível');
  assert.ok(itemIconScale('weapon','grid')>=itemIconScale('ring','grid'));
  // variantes ligadas nas telas
  const hide=readFileSync(new URL('../src/screens/Hideout.jsx',import.meta.url),'utf8');
  assert.ok(hide.includes('variant="doll"'),'doll usa escala doll');
  assert.ok((hide.match(/variant="grid"/g)||[]).length>=3,'grade/baú/mercador usam escala grid');
  const ui=readFileSync(new URL('../src/components/ui.jsx',import.meta.url),'utf8');
  assert.ok(ui.includes('scale(${scale})'),'ItemIcon aplica a escala');
});
