// VITRAL NEGRO — identidade própria (imagens aprovadas por Bruno,
// refs-ui/identidade/vitral-negro/). Inspiração nas mecânicas profundas,
// visual/nomes nossos: nada idêntico ao PoE.
//
// Criação nova começa com SOMENTE 3 classes (força/destreza/inteligência).
// Por baixo, cada uma usa a base mecânica existente (árvore/gemas/save
// intactos); personagens antigos de outras classes continuam jogáveis.
export const START_CLASSES=[
  {id:'Marauder',name:'Quebra-Vitral',art:'/vitral/quebra-vitral.webp',iconArt:'/vitral/icon-quebra-vitral.webp',attr:'Força',color:'#c1273a',glow:'rgba(193,39,58,.55)',
   title:'O punho que racha o sol',subtitle:'Força bruta',icon:'⚒',
   traits:[['⚒','Martelo'],['⛨','Pesado'],['✦','Perto']],weapon:'Martelo de Caco',armor:'Placa Rachada',eco:'Espiral da Fúria',
   lore:['Quando o sino rachou, ele não rezou: pegou o maior caco do chão e fez dele uma arma.',
         'Cada golpe abre uma fenda nova no vitral — e a luz que vaza queima quem estiver perto.']},
  {id:'Ranger',name:'Vigia da Luz',art:'/vitral/vigia-da-luz.webp',iconArt:'/vitral/icon-vigia-da-luz.webp',attr:'Destreza',color:'#d4af37',glow:'rgba(212,175,55,.55)',
   title:'O olho na rosácea',subtitle:'Precisão letal',icon:'◎',
   traits:[['➶','Arco'],['♟','Ligeiro'],['◎','Distância']],weapon:'Arco Longo',armor:'Couro Leve',eco:'Folha em Voo',
   lore:['Ela mora onde a luz entra: no alto da rosácea, contando sombras no chão da nave.',
         'Nenhuma horda atravessa o feixe sem ser vista. Nenhuma flecha dela erra o caco certo.']},
  {id:'Witch',name:'Tecelã de Cacos',art:'/vitral/tecela-de-cacos.webp',iconArt:'/vitral/icon-tecela-de-cacos.webp',attr:'Inteligência',color:'#1b7a6e',glow:'rgba(27,122,110,.6)',
   title:'A mão que costura vidro',subtitle:'Magia dos fragmentos',icon:'✦',
   traits:[['✦','Cacos'],['☾','Oculto'],['◆','Área']],weapon:'Adaga de Vidro',armor:'Manto de Chumbo',eco:'Lua Rachada',
   lore:['Ela recolhe os mortos do vitral e os costura de volta com fio de chumbo e reza torta.',
         'O que ela tece não volta a viver — volta a servir.']},
];
export const START_CLASS_IDS=START_CLASSES.map(c=>c.id);
export const startClassOf=id=>START_CLASSES.find(c=>c.id===id)||null;
// Nome de exibição: classe inicial ganha nome próprio; personagem antigo
// de outra classe mantém o nome dele (preservado, sem renomear save).
export const displayClassName=id=>startClassOf(id)?.name||id;
export const VITRAL={lead:'#0a0a0f',gold:'#d4af37',goldLight:'#ffe9a8',
  ruby:'#c1273a',teal:'#1b7a6e',tealLight:'#7fe0c8',stone:'#23202a'};

// Arte do personagem: 3 classes novas usam os personagens aprovados do
// Vitral Negro (canvas 800x960, pés na mesma base); classes antigas
// preservadas mantêm o sprite delas.
//
// Progressão visual por nível (Bruno, 2027-01-01): começa mais normal,
// sem tanta armadura, e o vitral vai se fechando sobre o personagem —
// estágio 1 nv.1–9, estágio 2 nv.10–29, estágio 3 (armadura completa,
// arte aprovada) nv.30+. Futuro: peças de equipamento compõem o visual
// (muitos assets; por enquanto a progressão é por nível).
export const visualStage=level=>level>=30?3:level>=10?2:1;
const stageSuffix=level=>{const st=visualStage(level);return st===3?'':'-e'+st;};
export const classArt=(id,level=30)=>{
  const sc=startClassOf(id);
  if(!sc)return `/sprites/player-${String(id).toLowerCase()}-v5.webp`;
  return sc.art.replace(/\.webp$/,stageSuffix(level)+'.webp');};
export const classIcon=(id,level=30)=>{
  const sc=startClassOf(id);
  if(!sc)return `/icon-${String(id).toLowerCase()}.webp`;
  return sc.iconArt.replace(/\.webp$/,stageSuffix(level)+'.webp');};

// NPCs da história (base cristã, esboço do amigo do Bruno adaptado):
// Padre é o fio condutor no refúgio; Destino é presença/teaser por
// enquanto — ainda não é chefe jogável.
export const NPC_ART={
  padre:{name:'Padre',art:'/vitral/padre.webp',icon:'/vitral/icon-padre.webp'},
  destino:{name:'Destino',art:'/vitral/destino.webp',icon:'/vitral/icon-destino.webp'},
  mercador:{name:'Mercador',art:'/vitral/mercador.webp',icon:'/vitral/icon-mercador.webp'},
  sacerdote:{name:'Sacerdote de Sangue',art:'/vitral/sacerdote-sangue.webp',icon:'/vitral/icon-sacerdote-sangue.webp'},
};
export const ENEMY_ART={demonio:'/vitral/inimigo-demonio-cacos.webp',acolito:'/vitral/inimigo-acolito-sangue.webp',elite:'/vitral/inimigo-elite-imbuido.webp',espectro:'/vitral/inimigo-espectro-fios.webp'};
export const BOSS_ART={odio:'/vitral/chefe-odio.webp',paixao:'/vitral/chefe-paixao.webp',equilibrio:'/vitral/chefe-equilibrio.webp'};
export const PROP_ART={bau:'/vitral/prop-bau.webp',bancada:'/vitral/prop-bancada.webp',waypoint:'/vitral/prop-waypoint.webp'};
export const BANNER_ART={quebra:'/vitral/banner-quebra-vitral.webp',vigia:'/vitral/banner-vigia-da-luz.webp',tecela:'/vitral/banner-tecela-de-cacos.webp'};
export const ICON_ART={gemaRubi:'/vitral/gema-rubi.webp',gemaOuro:'/vitral/gema-ouro.webp',gemaTeal:'/vitral/gema-teal.webp',frascoVida:'/vitral/frasco-vida.webp',frascoEssencia:'/vitral/frasco-essencia.webp',moedaCaco:'/vitral/moeda-caco.webp',amuleto:'/vitral/amuleto-sol-partido.webp'};
export const enemyArtFor=e=>e?.elite?ENEMY_ART.elite:e?.spec?.behavior==='caster'?ENEMY_ART.acolito:e?.spec?.behavior==='fast'||e?.kind==='fast'?ENEMY_ART.espectro:ENEMY_ART.demonio;
export const bossArtForAct=act=>BOSS_ART[['odio','paixao','equilibrio'][(Math.max(1,act||1)-1)%3]];
export const PRIEST_DIALOGUE=[
  'Eu vi o vitral da igreja rachar e a chuva cair vermelha. Cem anos depois, ainda ouço o vidro chorar.',
  'O vitral era um véu: protegia este mundo, mas também nos ensinava a adorar reflexos.',
  'Chamamos de amor o que muitas vezes é só paixão — desejo que consome e possui. Amor de verdade entrega, corrige e permanece.',
  'O Destino não quer acabar com a fé. Ele quer administrá-la: possuir influentes, converter massas pelo medo e herdar as orações.',
  'Nem toda revelação que recebo vem limpa. Parte é verdade, parte é eco dele. Discerne, filho. E quando lutares, não te tornes aquilo que combates.',
];
