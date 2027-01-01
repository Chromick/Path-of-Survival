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
export const classArt=id=>startClassOf(id)?.art||`/sprites/player-${String(id).toLowerCase()}-v5.webp`;
export const classIcon=id=>startClassOf(id)?.iconArt||`/icon-${String(id).toLowerCase()}.webp`;
