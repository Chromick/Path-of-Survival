// Trilha e efeitos sintetizados (WebAudio) — sem arquivos
import {musicSpecFor} from './onda8.js'; // S22 música leve por ato
let ctx=null,master=null,drone=null;
function ensure(){if(ctx)return ctx;
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  master=ctx.createGain();master.gain.value=.5;master.connect(ctx.destination);return ctx;}
function settings(){try{return JSON.parse(localStorage.getItem('pos-settings'))||{};}catch{return{};}}
/* S22: drone afina por ato/mapa/lab (raiz, escala, onda, tempo do LFO).
   Trocar de ato retuna os osciladores existentes, sem empilhar nós. */
let _musicKey='';
export function startAmbient(sel){const s=settings();if(s.music===false)return;ensure();ctx.resume();
  const spec=musicSpecFor(sel||{kind:'act',act:1});
  const freqs=spec.scale.map(n=>spec.root*Math.pow(2,n/12));
  const key=spec.kind+':'+spec.root+':'+spec.wave;
  if(drone){if(key!==_musicKey){_musicKey=key;
      drone.oscs.forEach((o,i)=>{o.type=i<2?'sine':spec.wave;
        o.frequency.linearRampToValueAtTime(freqs[i%freqs.length]*(i>1?2:1),ctx.currentTime+1.2);});
      drone.lfo.frequency.linearRampToValueAtTime(spec.tempo/840,ctx.currentTime+1.2);}
    return;}
  _musicKey=key;
  const g=ctx.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(.06,ctx.currentTime+3);g.connect(master);
  const oscs=freqs.map((f,i)=>{const o=ctx.createOscillator();o.type=i<2?'sine':spec.wave;
    o.frequency.value=f*(i>1?2:1);o.detune.value=(i-1.5)*4;o.connect(g);o.start();return o;});
  const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=spec.tempo/840;lg.gain.value=.025;
  lfo.connect(lg);lg.connect(g.gain);lfo.start();
  drone={g,oscs,lfo,spec};}
export function ambientSpec(){return drone?drone.spec:null;}
const _lastSfx={};
export function sfx(kind){const s=settings();if(s.sfx===false)return;
  const now=performance.now(); // throttle: cast automático não vira metralhadora
  if(kind.startsWith('cast-')&&now-(_lastSfx[kind]||0)<140)return;
  if(kind.startsWith('impact-')&&now-(_lastSfx[kind]||0)<95)return; // impacto por família, sem metralhadora
  _lastSfx[kind]=now;ensure();ctx.resume();
  const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.connect(g);g.connect(master);
  const conf={hit:[220,90,.08,'square',.05],levelup:[523,1046,.5,'sine',.12],loot:[880,1320,.18,'sine',.08],'loot-rare':[1046,1568,.28,'sine',.1],'loot-unique':[784,1568,.5,'triangle',.13],'loot-card':[659,1318,.4,'sine',.11],death:[220,40,1.1,'sawtooth',.14],
    hurt:[140,60,.15,'sawtooth',.1],dash:[300,700,.12,'sine',.05],boss:[80,40,1,'sawtooth',.14],
    'cast-fire':[320,90,.16,'sawtooth',.035],'cast-cold':[1150,1700,.13,'sine',.03],
    'cast-lightning':[1500,240,.09,'square',.028],'cast-chaos':[210,70,.2,'triangle',.04],
    'cast-physical':[180,70,.1,'square',.04],
    /* impacto por família (divergência 19): explosão/estilhaço/trovão/corte/
       estrondo/mandíbula/sino/whoosh/respingo — disparado no acerto */
    'impact-explosion':[150,38,.34,'sawtooth',.11],'impact-shatter':[2100,3200,.14,'sine',.05],
    'impact-thunder':[1900,90,.2,'square',.06],'impact-cut':[900,300,.07,'sawtooth',.04],
    'impact-slam':[110,42,.26,'square',.1],'impact-jaw':[1400,500,.06,'square',.07],
    'impact-bell':[1560,1560,.4,'sine',.05],'impact-blink':[420,980,.13,'sine',.045],
    'impact-splash':[520,180,.16,'triangle',.05],
    /* faixa média: grito não é cast, armadilha estala, portal hum, marca sussurra */
    'impact-warcry':[150,70,.42,'sawtooth',.13],'impact-trap':[1700,420,.07,'square',.08],
    'impact-portal':[240,720,.55,'sine',.07],'impact-mark':[880,1320,.22,'sine',.045],
    'impact-drain':[640,180,.3,'triangle',.055],'impact-hammer':[320,60,.22,'square',.11],
    /* faixa alta: gatilho clica, link hum, fenda temporal reversa */
    'impact-trigger':[980,640,.09,'square',.05],'impact-link':[520,780,.34,'sine',.05],
    'impact-rift':[1400,180,.5,'sine',.07]}[kind]||[440,440,.1,'sine',.05];
  o.type=conf[3];o.frequency.setValueAtTime(conf[0],t);
  o.frequency.exponentialRampToValueAtTime(Math.max(30,conf[1]),t+conf[2]);
  g.gain.setValueAtTime(conf[4],t);g.gain.exponentialRampToValueAtTime(.0001,t+conf[2]);
  o.start(t);o.stop(t+conf[2]+.05);
  if(kind==='impact-explosion'||kind==='impact-slam'||kind==='impact-thunder'||kind==='impact-warcry'||kind==='impact-hammer'){
    const len=Math.floor(ctx.sampleRate*conf[2]),buf=ctx.createBuffer(1,len,ctx.sampleRate),
      d=buf.getChannelData(0);
    let ns=22222;for(let i=0;i<len;i++){ns=(ns*48271)%2147483647;d[i]=((ns/2147483647)*2-1)*(1-i/len);} // ruído determinístico: não consome RNG do gameplay
    const src=ctx.createBufferSource();src.buffer=buf;
    const f=ctx.createBiquadFilter();f.type='lowpass';
    f.frequency.value=kind==='impact-thunder'?3200:520;
    const ng=ctx.createGain();ng.gain.setValueAtTime(conf[4]*0.9,t);
    ng.gain.exponentialRampToValueAtTime(.0001,t+conf[2]);
    src.connect(f);f.connect(ng);ng.connect(master);src.start(t);}}
