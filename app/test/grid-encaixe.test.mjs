/* Encaixe real estilo PoE (Bruno: itens não encaixavam igual ao jogo):
   inventário 12x5, aba do baú 12x12, retângulo por tipo, sem sobrepor,
   arrastar move, migração de save antigo sem perder item. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {INV_COLS,INV_ROWS,STASH_COLS,STASH_ROWS,entrySize,canPlace,
  findSpot,placeEntries,moveEntry,usedCells,packSizes} from '../src/engine/grid.js';
import * as E from '../src/engine/engine.js';

const item=(slot,baseName,extra={})=>({kind:'item',id:slot+baseName+Math.random(),
  slot,name:baseName,baseName,rarity:'rare',ilvl:10,identified:true,
  affixes:{},sockets:[],gems:[],...extra});

test('tamanhos PoE por tipo: arma 2x4, varinha/adaga 1x4, armadura 2x3, frasco 1x2',()=>{
  assert.deepEqual([INV_COLS,INV_ROWS],[12,5]);
  assert.deepEqual([STASH_COLS,STASH_ROWS],[12,12]);
  assert.deepEqual(entrySize(item('weapon','Arco de Cinzas')),[2,4]); // arco
  assert.deepEqual(entrySize(item('weapon','Espada do Duelista')),[2,4]);
  assert.deepEqual(entrySize(item('weapon','Varinha do Vazio')),[1,4]);
  assert.deepEqual(entrySize(item('weapon','Adaga de Vidro')),[1,4]);
  assert.deepEqual(entrySize(item('offhand','Escudo de Tábuas')),[2,3]);
  assert.deepEqual(entrySize(item('offhand','Broquel de Ferro')),[2,2]);
  assert.deepEqual(entrySize(item('offhand','Aljava de Couro')),[2,3]);
  assert.deepEqual(entrySize(item('armor','Armadura de Placas')),[2,3]);
  for(const slot of['helmet','gloves','boots'])
    assert.deepEqual(entrySize(item(slot,'X')),[2,2],slot);
  assert.deepEqual(entrySize(item('belt','Cinto de Couro Grosso')),[2,1]);
  assert.deepEqual(entrySize(item('ring1','Anel de Rubi')),[1,1]);
  assert.deepEqual(entrySize(item('amulet','Amuleto de Jade')),[1,1]);
  assert.deepEqual(entrySize({kind:'flask',name:'Frasco'}),[1,2]);
  for(const kind of['currency','gem','map','card','jewel','quality','organ'])
    assert.deepEqual(entrySize({kind,name:'x'}),[1,1],kind);
});

test('ocupação: retângulo bloqueia células, sem sobrepor nem sair da grade',()=>{
  const bow=item('weapon','Arco de Cinzas');bow.gx=0;bow.gy=0;
  const ring=item('ring1','Anel de Rubi');
  assert.equal(canPlace([bow],ring,1,3,12,5),false); // dentro do arco 2x4
  assert.equal(canPlace([bow],ring,2,0,12,5),true);
  assert.equal(canPlace([bow],bow,11,0,12,5),false); // 2 de largura estoura
  assert.equal(canPlace([bow],bow,10,2,12,5),false); // 4 de altura estoura (5 linhas)
  assert.equal(canPlace([bow],bow,10,1,12,5),true);
  assert.equal(usedCells([bow]),8);
  assert.deepEqual(findSpot([bow],item('armor','Armadura de Placas'),12,5),{x:2,y:0});
});

test('inventário: loot pousa encaixado, sem encaixe vai pra fila e volta ao liberar',()=>{
  const ch={inventory:[],overflow:[],gear:{}};
  // 6 arcos 2x4 lado a lado = 48 células; o 7º não encaixa (sobra só a 5ª linha)
  for(let i=0;i<6;i++){
    const r=E.addToInventory(ch,item('weapon','Arco de Cinzas'));
    assert.equal(r.where,'inventory');
  }
  assert.equal(E.usedCells(ch.inventory),48);
  const r8=E.addToInventory(ch,item('weapon','Arco de Cinzas'));
  assert.equal(r8.where,'overflow');
  // anel 1x1 ainda cabe na sobra
  assert.equal(E.addToInventory(ch,item('ring1','Anel de Rubi')).where,'inventory');
  // liberar um arco traz o da fila de volta sozinho
  E.removeEntry(ch,ch.inventory[0]);
  assert.equal(ch.overflow.length,0);
  assert.equal(ch.inventory.filter(e=>e.slot==='weapon').length,6);
  // nenhuma sobreposição em momento nenhum
  const cells=new Set();
  for(const e of ch.inventory){const[w,h]=entrySize(e);
    for(let y=e.gy;y<e.gy+h;y++)for(let x=e.gx;x<e.gx+w;x++){
      assert.ok(!cells.has(x+','+y),'sobreposição em '+x+','+y);cells.add(x+','+y);}}
});

test('arrastar: move o retângulo inteiro e recusa sobreposição',()=>{
  const ch={inventory:[],overflow:[],gear:{}};
  const bow=E.addToInventory(ch,item('weapon','Arco de Cinzas')).entry;
  const armor=E.addToInventory(ch,item('armor','Armadura de Placas')).entry;
  assert.ok(E.moveInventoryEntry(ch,bow,10,1).ok);
  assert.deepEqual([bow.gx,bow.gy],[10,1]);
  assert.equal(E.moveInventoryEntry(ch,armor,10,1).ok,false); // em cima do arco
  assert.deepEqual([armor.gx,armor.gy],[2,0]); // não mexeu
  assert.ok(E.moveInventoryEntry(ch,armor,0,2).ok);
});

test('migração: save antigo sem posição encaixa tudo; excesso vai pra fila',()=>{
  const inv=[];
  for(let i=0;i<8;i++)inv.push(item('boots','Botas do Andarilho')); // 2x2 cada
  inv.push(item('weapon','Arco de Cinzas'));
  const ch={inventory:inv,overflow:[],gear:{}};
  E.normalizeInventory(ch);
  assert.equal(ch.inventory.length,9);
  assert.equal(ch.overflow.length,0);
  for(const e of ch.inventory)assert.ok(Number.isInteger(e.gx)&&Number.isInteger(e.gy));
  // posição sobreposta/corrompida é refeita, não mantida
  ch.inventory[1].gx=ch.inventory[0].gx;ch.inventory[1].gy=ch.inventory[0].gy;
  E.normalizeInventory(ch);
  assert.equal(E.usedCells(ch.inventory),8*4+8);
  // 20 botas 2x2 numa 12x5: cabem 12 (2 fileiras de 6; a 5ª linha sobra),
  // 8 vão pra fila — fragmentação igual ao PoE, nada some
  const ch2={inventory:Array.from({length:20},()=>item('boots','Botas do Andarilho')),
    overflow:[],gear:{}};
  E.normalizeInventory(ch2);
  assert.equal(ch2.inventory.length,12);
  assert.equal(ch2.overflow.length,8);
});

test('baú 12x12: deposita encaixado, aba cheia recusa sem tirar do inventário',()=>{
  const shared={currency:{},maps:[],stashItems:[],gemStash:[]};
  const ch={inventory:[],overflow:[],gear:{}};
  const bow=E.addToInventory(ch,item('weapon','Arco de Cinzas')).entry;
  assert.ok(E.depositEntry(shared,ch,bow,"Merchant's").ok);
  assert.equal(ch.inventory.length,0);
  assert.deepEqual([bow.gx,bow.gy],[0,0]);
  assert.ok(E.moveStashEntry(shared,bow,10,8).ok);
  assert.equal(E.moveStashEntry(shared,bow,11,8).ok,false);
  // enche a aba: 18 arcos 2x4 = 144 células
  for(let i=0;i<17;i++){
    const b=E.addToInventory(ch,item('weapon','Arco de Cinzas')).entry;
    assert.ok(E.depositEntry(shared,ch,b,"Merchant's").ok,'arco '+i);
  }
  assert.equal(E.usedCells(shared.stashItems),144);
  const extra=E.addToInventory(ch,item('ring1','Anel de Rubi')).entry;
  const dep=E.depositEntry(shared,ch,extra,"Merchant's");
  assert.equal(dep.ok,false);
  assert.ok(ch.inventory.includes(extra)); // continua no inventário
  // retirar volta encaixado
  const back=E.retrieveEntry(shared,ch,bow);
  assert.ok(back.ok);assert.equal(back.where,'inventory');
  assert.ok(Number.isInteger(bow.gx));
});

test('placeEntries/packSizes: first-fit sem sobreposição (mercador)',()=>{
  const{positions,rows}=packSizes([[2,3],[1,1],[1,1],[2,4],[1,2],[1,1]],6);
  assert.equal(positions.length,6);
  const cells=new Set();
  [[2,3],[1,1],[1,1],[2,4],[1,2],[1,1]].forEach(([w,h],i)=>{
    const{x,y}=positions[i];
    for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++){
      assert.ok(!cells.has(xx+','+yy));cells.add(xx+','+yy);}});
  assert.ok(rows>=4);
  const a=item('armor','Armadura de Placas');a.gx=0;a.gy=0;
  const b=item('armor','Armadura de Placas');b.gx=0;b.gy=0; // sobreposto
  const{placed,unfit}=placeEntries([a,b],12,5);
  assert.equal(placed.length,2);assert.equal(unfit.length,0);
  assert.notDeepEqual([b.gx,b.gy],[0,0]);
});
