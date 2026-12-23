import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {BASE_DEFS,UNIQUES,iconForItem} from '../src/engine/items.js';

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
