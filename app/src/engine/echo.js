/* Eco de Assinatura — sistema autoral do Path of Survival (2027-01-01).
   Inspirado no pipeline do vídeo "Crea efectos visuales y de sonido para tu
   juego con Claude" (conceito -> identidade -> efeito em camadas -> som
   sincronizado segundo a segundo), mas sem copiar PoE nem o vídeo:
   cada classe tem uma ASSINATURA própria (motivo visual + motivo sonoro),
   a Ressonância enche lutando e o jogador dispara o Eco com R.
   Três camadas sempre juntas, como no método do vídeo:
     1) antecipação — o motivo contrai sobre o herói + nota subindo;
     2) impacto — o motivo explode em área + acorde + hitstop/shake leve;
     3) resíduo — o motivo fica gravado no chão desvanecendo + nota caindo.
   Lógica pura e testável; run.js executa, audio.js sintetiza. */

export const ECHO_MAX=100;
export const ECHO_RADIUS=230;
export const ECHO_ANTICIPATION=0.28; // s de "carga" antes do impacto
export const ECHO_RESIDUE=2.6;       // s do motivo gravado no chão
export const ECHO_HITSTOP=0.055;     // s de congelamento no impacto
export const ECHO_FX_CAP=6;          // teto de ecos desenhados ao mesmo tempo

/* Assinatura por classe: motivo (forma), cor, raiz e notas do motivo
   sonoro (semitons a partir da raiz). Identidade vem da classe que o
   Bruno já aprovou (tatuagem espiral do Marauder, chama azul da Scion…),
   não de asset externo. */
export const SIGNATURES={
  marauder:{name:'Espiral da Fúria', motif:'spiral', color:'#ff5a3c', root:98,  notes:[0,3,7,12],  wave:'sawtooth'},
  duelist: {name:'Corte em X',       motif:'cross',  color:'#e8c987', root:147, notes:[0,4,7,12],  wave:'square'},
  ranger:  {name:'Folha em Voo',     motif:'leaf',   color:'#9fe870', root:196, notes:[0,2,7,9,12],wave:'triangle'},
  shadow:  {name:'Zigue-zague',      motif:'zigzag', color:'#7fb2ff', root:165, notes:[0,3,6,12],  wave:'square'},
  witch:   {name:'Lua Rachada',      motif:'crescent',color:'#c9a0ff',root:131, notes:[0,1,7,13],  wave:'sine'},
  templar: {name:'Sol Partido',      motif:'sun',    color:'#ffd94d', root:110, notes:[0,4,9,12],  wave:'triangle'},
  scion:   {name:'Chama Azul',       motif:'flame',  color:'#5ec8ff', root:175, notes:[0,2,5,9,12],wave:'sine'},
};
export function signatureFor(cls){
  return SIGNATURES[String(cls||'').toLowerCase()]||SIGNATURES.witch;
}

/* O elemento dominante da build tinge o Eco e muda o timbre — a assinatura
   continua sendo da classe, o elemento é o "sotaque" (igual ao vídeo, onde
   o mesmo efeito muda de cor/estilo conforme o personagem). */
export const ECHO_ELEMENTS={
  fire:     {color:'#ff8a3c', wave:'sawtooth', shift:0,  noise:520},
  cold:     {color:'#7fd8ff', wave:'sine',     shift:12, noise:2400},
  lightning:{color:'#a8d8ff', wave:'square',   shift:7,  noise:3200},
  chaos:    {color:'#b78bff', wave:'triangle', shift:-5, noise:700},
  physical: {color:'#e8dfc9', wave:'square',   shift:-12,noise:420},
};
export function echoElement(el){return ECHO_ELEMENTS[el]||ECHO_ELEMENTS.physical;}

/* ---------- Ressonância (recurso do Eco) ---------- */
export function newResonance(){return{value:0,lastGain:-99,critT:-99};}
export const ECHO_GAIN={kill:3,crit:1,elite:20,boss:60};
export function resonanceGain(res,kind,now){
  if(!res)return res;
  if(kind==='crit'){ // crit em horda não enche sozinho: no máx 4/s
    if(now-res.critT<0.25)return res;
    res.critT=now;
  }
  const g=ECHO_GAIN[kind]||0;
  if(g>0){res.value=Math.min(ECHO_MAX,res.value+g);res.lastGain=now;}
  return res;
}
export function resonanceDecay(res,now,dt){
  if(res&&res.value<ECHO_MAX&&now-res.lastGain>5)
    res.value=Math.max(0,res.value-1.5*dt); // cheio não decai: espera o R
  return res;
}
export function resonanceReady(res){return !!res&&res.value>=ECHO_MAX;}
export function resonanceSpend(res){
  if(!resonanceReady(res))return false;
  res.value=0;res.lastGain=-99;return true;
}

/* Dano do impacto: escala com a skill mais forte da build (groupDamage de
   quem chama), então o Eco acompanha o gear sem virar botão de apagar boss. */
export const ECHO_BASE_DAMAGE=34;

/* ---------- Motivo visual (canvas, sem asset) ----------
   Desenha a assinatura centrada em (0,0) com raio r. phase:
   'anticipation' contrai e gira devagar; 'impact' expande rápido;
   'residue' fica achatado no chão (escala y menor) desvanecendo.
   alpha já vem multiplicado pela transparência de VFX das Opções. */
export function drawMotif(ctx,motif,r,alpha,t,phase){
  if(r<=0||alpha<=0)return;
  ctx.save();
  ctx.globalAlpha=Math.max(0,Math.min(1,alpha));
  ctx.lineCap='round';ctx.lineJoin='round';
  if(phase==='residue')ctx.scale(1,0.42); // gravado no chão, vista de cima
  const spin=phase==='anticipation'?t*2.2:phase==='impact'?t*5:t*0.35;
  ctx.rotate(spin);
  ctx.lineWidth=Math.max(1.6,r*0.055);
  const P=(a,d)=>[Math.cos(a)*d,Math.sin(a)*d];
  ctx.beginPath();
  if(motif==='spiral'){
    for(let i=0;i<=64;i++){const f=i/64,a=f*Math.PI*4.4,d=r*(0.12+0.88*f);
      const[x,y]=P(a,d);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
  }else if(motif==='cross'){
    for(const s of[1,-1]){ctx.moveTo(-r*0.85,s*r*0.85);ctx.lineTo(r*0.85,-s*r*0.85);}
    ctx.moveTo(0,-r);ctx.lineTo(0,r); // lâmina vertical do segundo corte
  }else if(motif==='leaf'){
    for(let k=0;k<3;k++){const a=k*Math.PI*2/3;
      const[tx,ty]=P(a,r),[lx,ly]=P(a+0.55,r*0.45),[rx,ry]=P(a-0.55,r*0.45);
      ctx.moveTo(0,0);ctx.quadraticCurveTo(lx,ly,tx,ty);
      ctx.quadraticCurveTo(rx,ry,0,0);}
  }else if(motif==='zigzag'){
    const n=7;for(let i=0;i<=n;i++){const f=i/n;
      const x=-r+2*r*f,y=(i%2?1:-1)*r*0.42*(1-Math.abs(f-0.5));
      i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
    ctx.moveTo(-r,r*0.55);ctx.lineTo(r,r*0.55);
  }else if(motif==='crescent'){
    ctx.arc(0,0,r,Math.PI*0.32,Math.PI*1.68);
    ctx.arc(r*0.42,0,r*0.78,Math.PI*1.55,Math.PI*0.45,true);
    ctx.closePath();
  }else if(motif==='sun'){
    ctx.arc(0,0,r*0.42,0,Math.PI*2);
    for(let k=0;k<8;k++){const a=k*Math.PI/4+(k%2?0.2:0);
      const[x1,y1]=P(a,r*0.55),[x2,y2]=P(a,r*(k%2?0.78:1));
      ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);}
  }else{ // flame
    for(let k=0;k<3;k++){const a=-Math.PI/2+(k-1)*0.7,s=1-Math.abs(k-1)*0.3;
      const[tx,ty]=P(a,r*s);
      ctx.moveTo(0,r*0.7);
      ctx.quadraticCurveTo(tx-r*0.3,ty+r*0.55,tx,ty);
      ctx.quadraticCurveTo(tx+r*0.3,ty+r*0.55,0,r*0.7);}
  }
  ctx.stroke();
  // núcleo branco: o centro do efeito é sempre o ponto mais quente
  ctx.globalAlpha*=0.85;ctx.fillStyle='#ffffff';
  ctx.beginPath();ctx.arc(0,0,Math.max(1.5,r*0.09),0,Math.PI*2);ctx.fill();
  ctx.restore();
}

/* Raio/alpha de cada camada ao longo do tempo — puro, pra teste travar a
   coreografia (antecipação contrai, impacto expande, resíduo desvanece). */
export function echoLayerFx(phase,f){ // f: 0..1 progresso da camada
  f=Math.max(0,Math.min(1,f));
  if(phase==='anticipation')return{r:ECHO_RADIUS*(1.05-0.55*f),alpha:0.25+0.65*f};
  if(phase==='impact')return{r:ECHO_RADIUS*(0.35+0.85*f),alpha:0.95*(1-f)};
  return{r:ECHO_RADIUS*0.92,alpha:0.5*(1-f)}; // residue
}
