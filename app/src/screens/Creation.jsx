import React,{useState} from 'react';
import {Plaque,PoeButton,ClassIcon,GemTooltip,gemImg} from '../components/ui.jsx';
import {CLASS_MAP,CLASS_LORE,STARTER_GEM,STARTER_SUPPORT} from '../engine/engine.js';

const ORDER=['Templar','Duelist','Marauder','Scion','Ranger','Shadow','Witch'];

export default function Creation({onCreate,onBack}){
  const [cls,setCls]=useState('Witch');const [name,setName]=useState('');const [gemTip,setGemTip]=useState(null);
  const [hardcore,setHardcore]=useState(false);const [ssf,setSsf]=useState(false); // S20
  const c=CLASS_MAP[cls];
  return <div className="fixed inset-0 overflow-hidden bg-ink-950 flex flex-col">
    <div className="relative flex-1 min-h-0 flex">
      <div className="absolute inset-0 bg-[url(/creation-bg-v3.webp)] bg-cover bg-center brightness-[.45] saturate-[.65]"/>
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[4] pointer-events-none"><Plaque>CRIAÇÃO</Plaque></div>

      {/* fila dos 7 exilados: grade de 7 colunas, sem sobreposição */}
      <div className="relative z-[2] flex-1 min-w-0 grid grid-cols-7 items-end px-2 pt-16 pb-2">
        {ORDER.map(n=>(
          <button key={n} title={n} onClick={()=>setCls(n)}
            className={`relative h-full min-h-0 flex flex-col items-center justify-end rounded-t-full px-0.5 ${cls===n?'z-[3] bg-[radial-gradient(ellipse_at_50%_92%,rgba(255,232,175,.34),transparent_68%)] outline outline-2 outline-gold-400/70':'z-[1] outline outline-1 outline-transparent hover:outline-gold-800/60'}`}>
            {/* altura IGUAL pra todos (sprite normalizado 240x360, corpo 300px):
                largura proporcional livre, nunca espremida pela célula */}
            <img src={`/sprites/player-${n.toLowerCase()}-v5.webp`} alt={n}
              style={{height:'min(calc(100% - 36px),58dvh,34vw)'}}
              className={`w-auto max-w-none shrink-0 object-contain object-bottom pointer-events-none drop-shadow-[0_14px_18px_rgba(0,0,0,.95)] ${cls===n?'brightness-110':'brightness-[.62] saturate-[.75]'}`}/>
            <span className={`shrink-0 mt-1 mb-1 px-2 py-0.5 text-[11px] xl:text-sm tracking-[.18em] border ${cls===n?'text-gold-300 bg-black/70 border-gold-500':'text-gold-700 bg-black/40 border-gold-900'}`}>{n.toUpperCase()}</span>
          </button>))}
      </div>

      {/* lore à direita, fora da fila */}
      <aside className="relative z-[3] hidden md:block w-[260px] xl:w-[300px] shrink-0 overflow-y-auto bg-black/55 backdrop-blur-[2px] border-l border-gold-900 p-4 pt-16">
        <ClassIcon cls={cls} size={54}/>
        <h3 className="text-gold-400 tracking-[.28em] text-xl mt-2 mb-3">{cls}</h3>
        {CLASS_LORE[cls].slice(0,2).map((t,i)=><p key={i} className="text-[#d8b978] uppercase text-[11.5px] tracking-[.05em] leading-[1.55] mb-2.5">{t}</p>)}
        <p className="text-muted text-sm">For {c.startStats.str} · Des {c.startStats.dex} · Int {c.startStats.int}<br/>
          Gema inicial (ligadas na arma):</p>
        <div className="flex flex-col gap-1.5 my-1.5">
          {[[STARTER_GEM[cls],'active'],[STARTER_SUPPORT[cls],'support']].map(([n,k])=>(
            <span key={n} onMouseMove={e=>setGemTip({x:e.clientX,y:e.clientY,gem:{name:n,gemKind:k,quality:0},extra:'Gema inicial da classe · ligadas na arma'})}
              onMouseLeave={()=>setGemTip(null)}
              className="inline-flex items-center gap-2 border border-gold-900 bg-black/50 px-2 py-1 text-[12px] text-gold-200 cursor-help">
              <img src={gemImg(n,k)} alt="" onError={e=>{e.currentTarget.style.display='none';}} className="h-6 w-6 object-contain"/>{n}
            </span>))}
        </div>
        <p className="text-muted text-sm">Ascendência no altar de Izaro, após o Labirinto Normal</p>
      </aside>
    </div>

    {/* barra inferior separada, nunca sob os personagens */}
    <div className="relative z-[5] shrink-0 bg-black/90 border-t border-gold-800 px-4 py-2.5 flex flex-wrap gap-2.5 items-center">
      <div className="w-full text-parchment text-sm">{cls}, insira seu nome. Mude sua classe clicando em outro exilado.</div>
      <span className="text-gold-500 tracking-wide2 border border-gold-800 bg-[#241a0e] px-3.5 py-1.5">LIGA&nbsp;&nbsp;{hardcore&&ssf?'HARDCORE SSF':hardcore?'HARDCORE':ssf?'SSF':'STANDARD'}</span>
      <button title="Morreu, vira Standard (personagem preservado)" onClick={()=>setHardcore(v=>!v)}
        className={`tracking-wide2 border px-3.5 py-1.5 ${hardcore?'text-[#ff8a7a] border-[#a33] bg-[#2a0e0e]':'text-gold-700 border-gold-900 bg-black/50'}`}>{hardcore?'☠ ':''}HARDCORE</button>
      <button title="Solo Self-Found: sem baú compartilhado nem currency de outros personagens" onClick={()=>setSsf(v=>!v)}
        className={`tracking-wide2 border px-3.5 py-1.5 ${ssf?'text-[#9ac4ff] border-[#3a5a8a] bg-[#0e1626]':'text-gold-700 border-gold-900 bg-black/50'}`}>{ssf?'◆ ':''}SSF</button>
      <span className="text-gold-500 tracking-wide2 border border-gold-800 bg-[#241a0e] px-3.5 py-1.5">NOME</span>
      <input className="poe-input w-[min(420px,60vw)]" value={name} maxLength={24}
        onChange={e=>setName(e.target.value)} placeholder="Nome do personagem"/>
      <PoeButton big onClick={()=>name.trim()&&onCreate(name.trim(),cls,{hardcore,ssf})}>OK</PoeButton>
    </div>
    <GemTooltip tip={gemTip}/>
  </div>;
}
