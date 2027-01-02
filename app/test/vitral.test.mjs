import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
import {START_CLASSES,START_CLASS_IDS,displayClassName,classArt,classIcon,visualStage,NPC_ART,PRIEST_DIALOGUE} from '../src/engine/vitral.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
test('criação: somente 3 classes iniciais for/des/int com nome próprio',()=>{
  assert.equal(START_CLASSES.length,3);
  assert.deepEqual(START_CLASSES.map(c=>c.attr),['Força','Destreza','Inteligência']);
  assert.deepEqual(START_CLASS_IDS,['Marauder','Ranger','Witch']);
  for(const c of START_CLASSES){assert.ok(c.name&&c.lore.length>=2&&c.color);}
  const src=read('../src/screens/Creation.jsx');
  assert.match(src,/START_CLASSES\.map/);assert.doesNotMatch(src,/grid-cols-7|ORDER=/);
  assert.match(src,/bg-catedral\.webp/);
  assert.ok(fs.existsSync(new URL('../public/vitral/bg-catedral.webp',import.meta.url)));
  for(const k of ['VitralLogoInline','ClassPool','LightBeam','ClassPlate','AttrBar',
    'CrossButton','BackChip','Atravessar','Nome do personagem','Habilidades iniciais'])
    assert.ok(src.includes(k),k);
  const lib=read('../src/components/vitral.jsx'),css=read('../src/index.css');
  for(const k of ['ClassPool','LightBeam','ClassPlate','AttrBar','CrossButton','BackChip','AttrSeal','selo-atributo.svg'])
    assert.ok(lib.includes(k),k);
  for(const k of ['.vn-plate','.vn-attrbar','.vn-cross','.vn-backchip','.vn-nameinput'])
    assert.ok(css.includes(k),k);
  for(const f of ['poca-luz.svg','selo-atributo.svg'])
    assert.ok(fs.existsSync(new URL('../public/vitral/'+f,import.meta.url)),f);
  assert.match(src,/validName/); // validação do nome
  assert.match(src,/Escape/); // ESC volta
  for(const id of START_CLASS_IDS)
    assert.ok(fs.existsSync(new URL(`../public/sprites/player-${id.toLowerCase()}-v5.webp`,import.meta.url)),id);
});
test('personagem antigo de outra classe preservado (nome não renomeado)',()=>{
  assert.equal(displayClassName('Marauder'),'Quebra-Vitral');
  assert.equal(displayClassName('Templar'),'Templar');
  assert.equal(displayClassName('Scion'),'Scion');
});
test('gameplay iso catedral: janelas, rosácea, caco no inimigo, orbes rubi/teal',()=>{
  const run=read('../src/engine/run.js'),ui=read('../src/components/ui.jsx');
  for(const k of ['drawVitralBackdrop','drawRosaceaPools','caco','shard'])assert.ok(run.includes(k),k);
  assert.match(ui,/#c1273a/);assert.match(ui,/#1b7a6e/);
  assert.match(ui,/segmentos de chumbo/);
});
test('inventário santo de vitral, abas-caco, soquete-joia, grade 12x5',()=>{
  const h=read('../src/screens/Hideout.jsx'),ui=read('../src/components/ui.jsx');
  assert.match(h,/saintRobe/);assert.match(h,/clip-path:polygon\(10px_0/);
  assert.match(h,/#c1273a','#1b7a6e','#d4af37/);
  assert.match(ui,/points="50,12 80,50 50,88 20,50"/);
  assert.match(h,/INV_COLS,E\.INV_ROWS/);
});
test('passivas sol partido: cunhas, chumbo, caminho ouro, nó-caco',()=>{
  const t=read('../src/screens/Tree.jsx');
  for(const k of ['SOL PARTIDO','caminho de ouro','caco de vidro','rgba(193,39,58,.10)'])
    assert.ok(t.includes(k),k);
  assert.match(t,/CONFIRMAR/); // alocação/confirmação mantidas
});
test('seleção Vitral Negro: biblioteca, cards reais, ações e comparação',()=>{
  const menu=read('../src/screens/Menu.jsx'),lib=read('../src/components/vitral.jsx'),
        css=read('../src/index.css'),app=read('../src/App.jsx');
  for(const k of ['VitralLogoStacked','RosaceaPool','CharCard','ActionButton',
    'ResourceBar','StatDiamond','Personagens salvos','displayClassName'])
    assert.ok(menu.includes(k),k);
  for(const k of ['CharCard','ActionButton','PortraitFrame','vnClassColor','poca-rosacea.svg','moldura-retrato.svg'])
    assert.ok(lib.includes(k),k);
  for(const k of ['.vn-card','.vn-action-play','.vn-action-create','.vn-action-delete','.vn-chip','.vn-xpbar'])
    assert.ok(css.includes(k),k);
  for(const f of ['poca-rosacea.svg','moldura-retrato.svg','card-caco.svg'])
    assert.ok(fs.existsSync(new URL('../public/vitral/'+f,import.meta.url)),f);
  assert.match(menu,/Enter.*onPlay|e\.key==='Enter'/); // ENTER confirma
  assert.match(menu,/Excluir personagem/); // confirmação de exclusão
  assert.doesNotMatch(app,/Voltar pro login.*<Select/); // sem Voltar sobre a logo
});

test('personagens aprovados: arte nova nas 3 classes, antigas preservadas',()=>{
  assert.equal(classArt('Marauder'),'/vitral/quebra-vitral.webp');
  assert.equal(classArt('Ranger'),'/vitral/vigia-da-luz.webp');
  assert.equal(classArt('Witch'),'/vitral/tecela-de-cacos.webp');
  assert.equal(classArt('Templar'),'/sprites/player-templar-v5.webp');
  for(const c of START_CLASSES)for(const f of [c.art,c.iconArt])
    assert.ok(fs.existsSync(new URL('../public'+f,import.meta.url)),f);
  assert.equal(classIcon('Scion'),'/icon-scion.webp');
  for(const f of ['../src/screens/Creation.jsx','../src/screens/Menu.jsx','../src/screens/Zone.jsx','../src/screens/Tree.jsx'])
    assert.ok(read(f).includes('classArt'),f);
});

test('progressão visual por nível: estágios 1/2/3 nos limiares 10 e 30',()=>{
  assert.equal(visualStage(1),1);assert.equal(visualStage(9),1);
  assert.equal(visualStage(10),2);assert.equal(visualStage(29),2);
  assert.equal(visualStage(30),3);assert.equal(visualStage(100),3);
  assert.equal(classArt('Marauder',1),'/vitral/quebra-vitral-e1.webp');
  assert.equal(classArt('Marauder',10),'/vitral/quebra-vitral-e2.webp');
  assert.equal(classArt('Marauder',30),'/vitral/quebra-vitral.webp');
  assert.equal(classArt('Ranger',5),'/vitral/vigia-da-luz-e1.webp');
  assert.equal(classArt('Witch',29),'/vitral/tecela-de-cacos-e2.webp');
  assert.equal(classIcon('Witch',1),'/vitral/icon-tecela-de-cacos-e1.webp');
  assert.equal(classIcon('Ranger',30),'/vitral/icon-vigia-da-luz.webp');
  // classes antigas não têm estágio: sprite delas em qualquer nível
  assert.equal(classArt('Templar',1),'/sprites/player-templar-v5.webp');
  assert.equal(classArt('Templar',50),'/sprites/player-templar-v5.webp');
  // todos os arquivos de estágio existem
  for(const c of START_CLASSES)for(const lvl of [1,10,30])
    for(const f of [classArt(c.id,lvl),classIcon(c.id,lvl)])
      assert.ok(fs.existsSync(new URL('../public'+f,import.meta.url)),f);
  // telas usam o nível real; criação mostra estágio 1 + dica
  assert.match(read('../src/screens/Creation.jsx'),/classArt\(sc\.id,1\)/);
  assert.match(read('../src/screens/Creation.jsx'),/visual evolui nos níveis 10 e 30/);
  assert.match(read('../src/screens/Menu.jsx'),/classArt\(c\.cls,c\.level\)/);
  assert.match(read('../src/screens/Menu.jsx'),/classArt\(ch\.cls,ch\.level\)/);
  assert.match(read('../src/screens/Zone.jsx'),/O vitral se fecha sobre você/);
});

test('NPCs Padre e Destino: sprites, diálogo no hub, Destino teaser',()=>{
  for(const npc of Object.values(NPC_ART))for(const f of [npc.art,npc.icon])
    assert.ok(fs.existsSync(new URL('../public'+f,import.meta.url)),f);
  assert.ok(PRIEST_DIALOGUE.length>=4);
  const all=PRIEST_DIALOGUE.join(' ');
  for(const k of ['véu','paixão','administr','Discerne'])assert.ok(all.includes(k),k);
  const menu=read('../src/screens/Menu.jsx');
  for(const k of ['NPC_ART.padre.art','NPC_ART.destino.art','PRIEST_DIALOGUE','Falar com o Padre'])
    assert.ok(menu.includes(k),k);
});
test('assets novos: inimigos chefes props banners icones tpose',()=>{
  const src=read('../src/engine/vitral.js'),run=read('../src/engine/run.js'),menu=read('../src/screens/Menu.jsx');
  for(const k of ['ENEMY_ART','BOSS_ART','PROP_ART','BANNER_ART','ICON_ART','enemyArtFor','bossArtForAct'])assert.ok(src.includes(k),k);
  for(const f of ['inimigo-demonio-cacos','inimigo-acolito-sangue','inimigo-elite-imbuido','inimigo-espectro-fios','chefe-odio','chefe-paixao','chefe-equilibrio','mercador','sacerdote-sangue','prop-bau','prop-bancada','prop-waypoint','banner-quebra-vitral','banner-vigia-da-luz','banner-tecela-de-cacos','gema-rubi','gema-ouro','gema-teal','frasco-vida','frasco-essencia','moeda-caco','amuleto-sol-partido'])
    assert.ok(fs.existsSync(new URL('../public/vitral/'+f+'.webp',import.meta.url)),f);
  assert.match(run,/enemyArtFor\(e\)/);assert.match(run,/bossArtForAct/);
  for(const k of ['NPC_ART.mercador.art','BANNER_ART.quebra','PROP_ART.waypoint'])assert.ok(menu.includes(k),k);
  for(const f of ['quebra-vitral','vigia-da-luz','tecela-de-cacos','padre','destino','inimigo-demonio-cacos','inimigo-acolito-sangue','inimigo-elite-imbuido','inimigo-espectro-fios'])
    assert.ok(fs.existsSync(new URL('../../refs-ui/identidade/vitral-negro/tpose/'+f+'-tpose-alpha.webp',import.meta.url)),f);
});
test('criação estágio 1 opaco: sem apagar não selecionados nem mostrar final',()=>{
  const c=read('../src/screens/Creation.jsx');
  assert.match(c,/classArt\(sc\.id,1\)/);assert.match(c,/classIcon\(cls,1\)/);
  assert.match(c,/opacity:1/);assert.doesNotMatch(c,/brightness\(\.62\)|saturate\(\.75\)|mixBlendMode/);
  assert.match(c,/brightness\(1\.08\)/);assert.match(c,/brightness\(1\.24\)/);
});
