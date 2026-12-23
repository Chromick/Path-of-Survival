// Onda 2A: S1 joias · S2 anoint · S3 enchant de lab · S4 frascos · F1 links 3+3
import {test} from 'node:test';import assert from 'node:assert';
import * as E from '../src/engine/engine.js';
import {matchesSearch,jewelSearchFields,flaskSearchFields,itemSearchFields} from '../src/engine/search.js';

const lcg=seed=>()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
function freshChar(cls='Witch'){
  const ch=E.newCharacter('Teste',cls);
  const shared={currency:{},stashItems:[],maps:[],cards:0,uniques:[],gemsSeen:{},
    flaskStash:[],gemStash:[],jewelStash:[]};
  E.setSave({v:2,characters:[ch],currentId:ch.id,shared});
  return{ch,shared};
}
const jewelNode=()=>Object.values(E.TREE_NODES).find(n=>n.kind==='jewel');
const notableNode=()=>Object.values(E.TREE_NODES).find(n=>n.kind==='notable'&&/increased maximum Life/.test(n.effect));

/* ---------- F1: dois grupos de link ---------- */
test('F1 migração: save antigo links=N vira primeiros N ligados + resto solto',()=>{
  const it={slot:'armor',name:'Veste do Ocultista',rarity:'rare',ilvl:20,affixes:{},
    sockets:['red','green','blue','red','green','blue'],links:3,identified:true,gems:[]};
  assert.deepEqual(E.linkGroups(it),[[0,1,2],[3],[4],[5]]);
  assert.equal(it.links,3);
  const it6={...it,links:6,linkGroups:undefined};
  assert.deepEqual(E.linkGroups(it6),[[0,1,2,3,4,5]]);
  // partição inválida (save corrompido) cai na migração, sem quebrar
  const bad={...it,links:2,linkGroups:[[0,0],[9]]};
  assert.deepEqual(E.linkGroups(bad),[[0,1],[2],[3],[4],[5]]);
});

test('F1 3+3: suporte só vale no grupo da ativa dele',()=>{
  const{ch}=freshChar();
  const armor={id:'a1',kind:'item',slot:'armor',name:'Veste do Ocultista',rarity:'rare',
    ilvl:30,affixes:{},identified:true,quality:0,corrupted:false,
    sockets:['blue','blue','blue','red','red','red'],links:3,linkGroups:[[0,1,2],[3,4,5]],
    gems:[{name:'Fireball',gemKind:'active',level:1,quality:0},
          {name:'Added Cold Damage Support',gemKind:'support',level:1,quality:0},null,
          {name:'Ground Slam',gemKind:'active',level:1,quality:0},
          {name:'Ruthless Support',gemKind:'support',level:1,quality:0},null]};
  ch.gear.armor=armor;E.syncLoadout(ch);
  const fb=ch.loadout.find(g=>g.active==='Fireball'&&g.piece==='armor');
  const gs=ch.loadout.find(g=>g.active==='Ground Slam');
  assert.deepEqual(fb.supports,['Added Cold Damage Support']); // não vaza Ruthless
  assert.deepEqual(gs.supports,['Ruthless Support']);          // não vaza Added Cold
  assert.equal(fb.groupSize,3);assert.equal(gs.groupSize,3);
  assert.equal(E.linkGroupLabel(armor),'3+3 (grupos 3 e 3)');
});

test('F1 roll: partição sempre cobre todos os soquetes, 3+3 acontece',()=>{
  const rng=lcg(99);let saw33=false;
  for(let i=0;i<2000;i++){
    const g=E.rollLinkGroups(6,rng);
    assert.deepEqual(g.flat(),[0,1,2,3,4,5]);
    if(g.length===2&&g[0].length===3&&g[1].length===3)saw33=true;
  }
  assert.ok(saw33,'3+3 deve sair no roll');
  for(let i=0;i<300;i++){
    const it=E.rollItem(40,'armor','rare');
    assert.deepEqual(E.linkGroups(it).flat(),it.sockets.map((_,j)=>j));
    assert.equal(it.links,Math.max(...it.linkGroups.map(g=>g.length)));
  }
});

test('F1 fusing refaz grupos e receita RGB vale em qualquer grupo',()=>{
  const{ch}=freshChar();
  const it={id:'w1',kind:'item',slot:'weapon',name:'Varinha do Vazio',rarity:'rare',ilvl:20,
    affixes:{},identified:true,sockets:['red','green','blue','red','green','blue'],
    links:3,linkGroups:[[0,1,2],[3,4,5]],gems:[null,null,null,null,null,null]};
  ch.gear.weapon=it;
  const r=E.vendorRecipeReward([it]);
  assert.equal(r.reward['Chromatic Orb'],1); // RGB ligado no 1º grupo
  const f=E.applyCurrency('Orb of Fusing',it);
  assert.ok(f.ok);assert.deepEqual(E.linkGroups(it).flat(),[0,1,2,3,4,5]);
});

/* ---------- S1: joias ---------- */
test('S1 joia dropa/rola com afixos; cluster simples tem passivas+notável',()=>{
  const rng=lcg(7);let cluster=null;
  for(let i=0;i<400&&!cluster;i++){
    const j=E.rollJewel(40,'rare',rng);
    assert.equal(j.kind,'jewel');assert.ok(Object.keys(j.affixes).length>=3);
    if(j.jewelType==='cluster')cluster=j;
  }
  assert.ok(cluster,'cluster deve sair em ilvl alto raro');
  assert.ok(cluster.cluster.passives>=3&&cluster.cluster.notable);
  assert.ok(E.jewelDesc(cluster).includes('Cluster'));
});

test('S1 soquetar exige soquete alocado, dá bônus, troca e remove',()=>{
  const{ch,shared}=freshChar();
  const node=jewelNode();
  const j=E.rollJewel(20,'rare',lcg(3));j.affixes={dmg:10,life:30};delete j.cluster;
  E.addToInventory(ch,j);
  assert.equal(E.socketJewel(ch,j,node.id).ok,false); // não alocado ainda
  ch.passives.push(node.id);
  const before=E.bonuses(ch);
  assert.ok(E.socketJewel(ch,j,node.id).ok);
  const after=E.bonuses(ch);
  assert.equal(after.dmg-before.dmg,10);
  assert.ok(Math.abs(after.life-before.life-30)<1e-9);
  assert.ok(!ch.inventory.includes(j));
  // troca: outra joia entra, a antiga volta pro inventário
  const j2=E.rollJewel(20,'magic',lcg(5));j2.affixes={speed:5};delete j2.cluster;
  E.addToInventory(ch,j2);
  assert.ok(E.socketJewel(ch,j2,node.id).ok);
  assert.ok(ch.inventory.includes(j));
  assert.equal(E.bonuses(ch).speed-before.speed,5);
  // remove + respec devolve
  assert.ok(E.unsocketJewel(ch,node.id).ok);
  assert.ok(ch.inventory.includes(j2));
  E.socketJewel(ch,j,node.id);E.respecTree(ch);
  assert.ok(ch.inventory.includes(j));assert.deepEqual(ch.jewels,{});
  // baú
  assert.ok(E.depositEntry(shared,ch,j).ok);
  assert.ok(shared.jewelStash.includes(j));
  assert.ok(matchesSearch('joia dano',jewelSearchFields(j)));
});

test('S1 cluster soquetada soma passivas pequenas + notável',()=>{
  const{ch}=freshChar();const node=jewelNode();ch.passives.push(node.id);
  const before=E.bonuses(ch);
  const j=E.normalizeJewel({id:'cj',kind:'jewel',jewelType:'cluster',name:'Joia Cluster',
    rarity:'rare',ilvl:40,affixes:{},
    cluster:{passives:4,perPassive:{dmg:2},perPassiveLabel:'+2% de dano',
      notable:{id:'x',name:'Teste',effect:'10% increased maximum Life'}}});
  E.addToInventory(ch,j);assert.ok(E.socketJewel(ch,j,node.id).ok);
  const after=E.bonuses(ch);
  assert.equal(after.dmg-before.dmg,8);      // 4 passivas × +2%
  assert.ok(after.life>before.life);          // notável de vida entrou
});

/* ---------- S2: anoint ---------- */
test('S2 receita fixa de 3 óleos, unge amuleto e bônus vale sem alocar',()=>{
  const{ch,shared}=freshChar();
  const node=notableNode();assert.ok(node);
  const recipe=E.anointRecipe(node.id);
  assert.equal(recipe.length,3);
  assert.deepEqual(E.anointRecipe(node.id),recipe); // determinística
  for(const o of recipe)assert.ok(E.OILS.includes(o));
  const amulet={id:'am1',kind:'item',slot:'amulet',name:'Amuleto de Ametista',
    rarity:'rare',ilvl:20,affixes:{},identified:true,sockets:[],links:0,gems:[]};
  ch.gear.amulet=amulet;
  assert.equal(E.anointAmulet(shared,ch,amulet,node.id).ok,false); // sem óleos
  for(const o of recipe)E.giveCurrency(shared,ch,o,1);
  const before=E.bonuses(ch);
  const r=E.anointAmulet(shared,ch,amulet,node.id);
  assert.ok(r.ok,r.msg);
  assert.equal(amulet.anoint.name,node.name);
  assert.ok(E.bonuses(ch).life>before.life);
  for(const o of recipe)assert.equal(E.currencyTotal(shared,ch,o),0); // consumiu
  assert.ok(E.itemDesc(amulet).includes('Ungido'));
  assert.ok(matchesSearch('anoint ungido',itemSearchFields(amulet,{desc:E.itemDesc(amulet)})));
  // óleo sozinho não dá mais ponto: orienta pra aba Praga, sem consumir
  const oil=E.applyCurrency('Clear Oil',amulet);
  assert.equal(oil.ok,false);assert.ok(/Praga/.test(oil.msg));
});

/* ---------- S3: enchant de lab ---------- */
test('S3 enchant só elmo/luvas/botas, 1 uso por lab, bônus e substituição',()=>{
  const{ch}=freshChar();
  const helmet={id:'h1',kind:'item',slot:'helmet',name:'Tiara de Ossos',rarity:'rare',
    ilvl:30,affixes:{},identified:true,sockets:[],links:0,gems:[]};
  const weapon={...helmet,id:'w2',slot:'weapon',name:'Varinha do Vazio'};
  ch.gear.helmet=helmet;
  assert.equal(E.useLabEnchant(ch,helmet).ok,false); // sem lab completo
  ch.labEnchant={tier:3,pending:true};
  assert.equal(E.useLabEnchant(ch,weapon).ok,false); // slot errado não consome
  assert.ok(ch.labEnchant.pending);
  const before=E.bonuses(ch);
  const r=E.useLabEnchant(ch,helmet,lcg(11));
  assert.ok(r.ok,r.msg);assert.equal(ch.labEnchant,null); // consumiu o uso
  assert.ok(helmet.enchant.label.includes('Labirinto'));
  const after=E.bonuses(ch);
  const k=Object.keys(helmet.enchant.affixes)[0];
  assert.ok(Math.abs((after[k]||0)-(before[k]||0)-helmet.enchant.affixes[k])<1e-9);
  assert.ok(E.itemDesc(helmet).includes('Encantamento do labirinto'));
  // lab de novo: substitui o enchant da peça
  ch.labEnchant={tier:0,pending:true};
  const r2=E.useLabEnchant(ch,helmet,lcg(23));
  assert.ok(r2.ok&&/substituiu/.test(r2.msg));
  for(const slot of['helmet','gloves','boots'])
    assert.ok(E.rollEnchant(slot,2,lcg(1)).affixes);
  assert.equal(E.rollEnchant('armor',2,lcg(1)),null);
});

/* ---------- S4: frascos ---------- */
test('S4 frasco dropa com tipo/afixo/quality além dos 5 fixos',()=>{
  const rng=lcg(42);const kinds=new Set();let magic=0,quality=0;
  for(let i=0;i<500;i++){
    const f=E.rollFlask(60,null,null,rng);
    kinds.add(f.flaskKind);
    assert.equal(f.kind,'flask');assert.ok(f.max>=f.useCost&&f.charges===f.max);
    assert.ok(f.quality>=0&&f.quality<=20);
    if(f.rarity==='magic'){magic++;assert.ok(Object.keys(f.affixes).length>=1);}
    if(f.quality>0)quality++;
  }
  assert.ok(kinds.size>8,'tipos além dos fixos: '+[...kinds].join(','));
  assert.ok(magic>100&&quality>50);
  const ruby=E.rollFlask(60,'ruby','magic',lcg(2));
  assert.equal(ruby.flaskKind,'ruby');assert.equal(ruby.fx.resFire,20);
  assert.ok(matchesSearch('fogo resistencia',flaskSearchFields(ruby)));
  assert.ok(E.flaskDesc(ruby).includes('Cargas'));
});

test('S4 quality/afixo escalam efeito, cargas e custo; bauble sobe quality',()=>{
  const{ch}=freshChar();
  const f=E.makeFlask('quicksilver',{rarity:'magic',quality:20,
    affixes:{flaskEffect:25,flaskMax:10,flaskCost:20,flaskDuration:35}});
  assert.equal(f.effectMul,1.45);            // 20% quality + 25% afixo
  assert.equal(f.max,50+10+10);              // base + afixo + quality/2
  assert.equal(f.useCost,16);                // -20%
  assert.ok(f.duration>4*1.4);
  const g=E.makeFlask('life');E.addToInventory(ch,g);
  const r=E.applyCurrency("Glassblower's Bauble",g);
  assert.ok(r.ok&&g.quality===5&&g.effectMul===1.05);
});

test('S4 trocar nos 5 slots: equipar troca e devolve o antigo; baú guarda',()=>{
  const{ch,shared}=freshChar();
  const ruby=E.rollFlask(40,'ruby','magic',lcg(4));
  E.addToInventory(ch,ruby);
  const old=ch.flasks[2];
  const r=E.equipFlask(ch,ruby,2);
  assert.ok(r.ok&&r.slot===2);
  assert.equal(ch.flasks[2],ruby);
  assert.ok(ch.inventory.includes(old));      // quicksilver antigo voltou
  assert.equal(ruby.charges,ruby.max);       // entra cheio
  // sem slot: vai pro slot do mesmo tipo
  const life2=E.makeFlask('life',{rarity:'magic',affixes:{flaskEffect:10}});
  E.addToInventory(ch,life2);
  assert.equal(E.equipFlask(ch,life2).slot,0);
  assert.equal(ch.flasks[0],life2);
  // baú
  const extra=E.makeFlask('jade');E.addToInventory(ch,extra);
  assert.ok(E.depositEntry(shared,ch,extra).ok);
  assert.ok(shared.flaskStash.includes(extra));
  // cargas ganhas respeitam afixo
  const f=E.makeFlask('granite',{affixes:{flaskCharges:100}});
  f.charges=0;ch.flasks[3]=f;E.gainFlaskCharges(ch,10);
  assert.equal(f.charges,20);
});

/* ---------- migração de save antigo completa ---------- */
test('migração: save antigo (links, frasco fixo, sem joia/enchant) não quebra',()=>{
  const{ch}=freshChar();
  delete ch.jewels;delete ch.labEnchant;
  ch.flasks=[{name:'Frasco de Vida',kind:'life',max:30,useCost:10,charges:15},
    {name:'Frasco de Mana',kind:'mana',max:30,useCost:10,charges:30},
    {name:'Frasco de Quicksilver',kind:'quicksilver',max:50,useCost:20,charges:50,duration:4},
    {name:'Frasco de Granito',kind:'granite',max:60,useCost:30,charges:0,duration:5},
    {name:'Frasco de Jade',kind:'jade',max:60,useCost:30,charges:60,duration:5}];
  ch.gear.armor={id:'old',kind:'item',slot:'armor',name:'Veste do Ocultista',rarity:'rare',
    ilvl:20,affixes:{life:20},identified:true,sockets:['white','white','white','white'],
    links:2,gems:[{name:'Fireball',gemKind:'active',level:1,quality:0},
                 {name:'Added Cold Damage Support',gemKind:'support',level:1,quality:0},null,null]};
  E.migrateChar(ch);
  assert.deepEqual(ch.gear.armor.linkGroups,[[0,1],[2],[3]]); // links antigos preservados
  assert.equal(ch.loadout.find(g=>g.active==='Fireball').supports.length,1);
  assert.equal(ch.flasks.length,5);
  assert.equal(ch.flasks[0].flaskKind,'life');
  assert.equal(ch.flasks[0].charges,15);     // pool proporcional preservado
  assert.deepEqual(ch.jewels,{});assert.equal(ch.labEnchant,null);
  assert.ok(E.bonuses(ch).life>0);
});
