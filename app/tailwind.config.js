/** Design tokens do Path of Survival — fonte única de cores/fontes/sombras. */
export default {
  content:['./index.html','./src/**/*.{js,jsx}'],
  theme:{extend:{
    colors:{
      ink:{950:'#07080d',900:'#0d0a16',800:'#14101e',700:'#1c1430',600:'#241c30'},
      gold:{100:'#fff3d6',200:'#ffe9bb',300:'#f3d9a4',400:'#e8c987',500:'#c9a227',600:'#a8842a',700:'#8a743f',800:'#6b5320',900:'#3a2a10'},
      bronze:{500:'#7a4a1c',700:'#4a2a0e',900:'#2c1806'},
      blood:{400:'#ff5a4a',600:'#c22e1e',800:'#6e1408'},
      mana:{300:'#9ac4ff',500:'#3a6ad6',800:'#16295e'},
      socket:{red:'#e04a3a',green:'#4ae06a',blue:'#4a9ae0',white:'#f2f2f2'},
      rarity:{normal:'#e8e2d4',magic:'#8aa8ff',rare:'#f3d27a',unique:'#ff9a4a'},
      parchment:'#e8dfc9',muted:'#b8a888'
    },
    fontFamily:{display:['Fontin','"Palatino Linotype"','Book Antiqua','Georgia','"Times New Roman"','serif']},
    boxShadow:{panel:'0 0 0 1px #2c1e0c,0 26px 70px rgba(0,0,0,.9),inset 0 0 46px rgba(0,0,0,.75)',
      btn:'0 4px 12px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,233,187,.25)',
      glow:'0 0 18px rgba(201,162,39,.35)'},
    letterSpacing:{plaque:'.3em',wide2:'.14em'}
  }},
  plugins:[]
};
