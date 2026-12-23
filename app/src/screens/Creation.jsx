import React,{useState} from 'react';
import {Plaque,PoeButton,ClassIcon} from '../components/ui.jsx';
import {CLASS_MAP,CLASS_LORE,CLASS_ZONES,STARTER_GEM} from '../engine/engine.js';
export default function Creation({onCreate,onBack}){
  const [cls,setCls]=useState('Witch');const [name,setName]=useState('');
  const c=CLASS_MAP[cls];
  return <div className="fixed inset-0 overflow-hidden bg-ink-950">
    <div className="absolute top-0 left-0 w-full h-[49%] lg:inset-y-0 lg:h-auto lg:w-[calc(100%-310px)]">
    <div className="absolute inset-0 bg-[url(/creation-bg-v3.webp)] bg-[length:100%_100%] bg-center brightness-[.45] saturate-[.65]"/>
    <div className="absolute top-[3vh] left-1/2 -translate-x-1/2"><Plaque>CRIAÇÃO</Plaque></div>
    {CLASS_ZONES.map(([n,left,width])=>(
      <button key={n} title={n} onClick={()=>setCls(n)}
        className={`absolute bottom-[13vh] h-[56vh] z-[2] ${cls===n?'bg-[radial-gradient(ellipse_at_50%_88%,rgba(255,232,175,.34),transparent_68%)] outline outline-2 outline-gold-400/70 rounded-t-full':''}`}
        style={{left:`${left}%`,width:`${width}%`}}>
        <img src={`/sprites/player-${n.toLowerCase()}-v5.webp`} alt={n} className={`absolute left-1/2 bottom-[4vh] -translate-x-1/2 h-[50vh] max-w-none object-contain pointer-events-none drop-shadow-[0_14px_18px_rgba(0,0,0,.95)] transition ${cls===n?'scale-110 brightness-110':'brightness-[.62] saturate-[.75]'}`}/>
        {cls===n&&<span className="absolute left-1/2 bottom-2 -translate-x-1/2 text-gold-300 tracking-[.24em] text-sm bg-black/60 border border-gold-700 px-3 py-0.5">{n.toUpperCase()}</span>}
      </button>))}
    </div>
    <div className="absolute left-3 right-3 top-[46%] lg:left-auto lg:right-[1.2vw] lg:top-[6vh] lg:w-[min(300px,17vw)] max-h-[27%] lg:max-h-[76vh] overflow-y-auto pr-1 z-[3] bg-[#0d0a16] lg:bg-black/55 lg:backdrop-blur-[2px] lg:border lg:border-gold-900 lg:p-4 p-3 lg:p-0 border border-gold-800 lg:border-0">
      <ClassIcon cls={cls} size={54}/>
      <h3 className="text-gold-400 tracking-[.28em] text-xl mt-2 mb-3">{cls}</h3>
      {CLASS_LORE[cls].slice(0,2).map((t,i)=><p key={i} className="text-[#d8b978] uppercase text-[11.5px] tracking-[.05em] leading-[1.55] mb-2.5">{t}</p>)}
      <p className="text-muted text-sm">For {c.startStats.str} · Des {c.startStats.dex} · Int {c.startStats.int}<br/>
        Gema inicial: {STARTER_GEM[cls]}<br/>Ascendência no nível 33</p>
    </div>
    <div className="absolute left-[2vw] right-[2vw] bottom-[2vh] bg-black/90 border border-gold-800 px-4 py-2.5 flex flex-wrap gap-2.5 items-center">
      <div className="w-full text-parchment">{cls}, insira seu nome. Mude sua classe clicando em outro exilado.</div>
      <span className="text-gold-500 tracking-wide2 border border-gold-800 bg-[#241a0e] px-3.5 py-1.5">LIGA&nbsp;&nbsp;STANDARD</span>
      <span className="text-gold-500 tracking-wide2 border border-gold-800 bg-[#241a0e] px-3.5 py-1.5">NOME</span>
      <input className="poe-input w-[min(420px,60vw)]" value={name} maxLength={24}
        onChange={e=>setName(e.target.value)} placeholder="Nome do personagem"/>
      <PoeButton big onClick={()=>name.trim()&&onCreate(name.trim(),cls)}>OK</PoeButton>
    </div>
  </div>;
}
