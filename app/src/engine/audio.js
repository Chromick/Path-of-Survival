// Trilha e efeitos sintetizados (WebAudio) — sem arquivos
let ctx=null,master=null,drone=null;
function ensure(){if(ctx)return ctx;
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  master=ctx.createGain();master.gain.value=.5;master.connect(ctx.destination);return ctx;}
function settings(){try{return JSON.parse(localStorage.getItem('pos-settings'))||{};}catch{return{};}}
export function startAmbient(){const s=settings();if(s.music===false||drone)return;ensure();ctx.resume();
  const g=ctx.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(.06,ctx.currentTime+3);g.connect(master);
  const oscs=[55,82.4,110,164.8].map((f,i)=>{const o=ctx.createOscillator();o.type=i<2?'sine':'triangle';
    o.frequency.value=f;o.detune.value=(i-1.5)*4;o.connect(g);o.start();return o;});
  const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=.07;lg.gain.value=.025;
  lfo.connect(lg);lg.connect(g.gain);lfo.start();
  drone={g,oscs,lfo};}
const _lastSfx={};
export function sfx(kind){const s=settings();if(s.sfx===false)return;
  const now=performance.now(); // throttle: cast automático não vira metralhadora
  if(kind.startsWith('cast-')&&now-(_lastSfx[kind]||0)<140)return;
  _lastSfx[kind]=now;ensure();ctx.resume();
  const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.connect(g);g.connect(master);
  const conf={hit:[220,90,.08,'square',.05],levelup:[523,1046,.5,'sine',.12],loot:[880,1320,.18,'sine',.08],
    hurt:[140,60,.15,'sawtooth',.1],dash:[300,700,.12,'sine',.05],boss:[80,40,1,'sawtooth',.14],
    'cast-fire':[320,90,.16,'sawtooth',.035],'cast-cold':[1150,1700,.13,'sine',.03],
    'cast-lightning':[1500,240,.09,'square',.028],'cast-chaos':[210,70,.2,'triangle',.04],
    'cast-physical':[180,70,.1,'square',.04]}[kind]||[440,440,.1,'sine',.05];
  o.type=conf[3];o.frequency.setValueAtTime(conf[0],t);
  o.frequency.exponentialRampToValueAtTime(Math.max(30,conf[1]),t+conf[2]);
  g.gain.setValueAtTime(conf[4],t);g.gain.exponentialRampToValueAtTime(.0001,t+conf[2]);
  o.start(t);o.stop(t+conf[2]+.05);}
