import React,{useState} from 'react';
import {Plaque,PoeButton,ClassIcon,GemTooltip,gemImg} from '../components/ui.jsx';
import {CLASS_MAP,STARTER_GEM,STARTER_SUPPORT} from '../engine/engine.js';
import {START_CLASSES} from '../engine/vitral.js';

/* VITRAL NEGRO — criação como na imagem aprovada: catedral negra, sol
   partido ao fundo e SOMENTE 3 classes iniciais (força/destreza/
   inteligência), cada uma sobre sua poça de luz de vitral. Nomes/lore
   próprios; por baixo a base mecânica existente (save/árvore intactos).
   Personagens antigos de outras classes continuam jogáveis. */
export default function Creation({onCreate,onBack}){
  const [cls,setCls]=useState('Marauder');const [name,setName]=useState('');const [gemTip,setGemTip]=useState(null);
  const [hardcore,setHardcore]=useState(false);const [ssf,setSsf]=useState(false);
  const sel=START_CLASSES.find(c=>c.id===cls),c=CLASS_MAP[cls];
  return <div className="fixed inset-0 overflow-hidden bg-ink-950 flex flex-col">
    <div className="relative flex-1 min-h-0 flex">
      <div className="absolute inset-0 bg-[url(/creation-vitral.webp)] bg-cover bg-center brightness-[.5] saturate-[.9]"/>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(212,175,55,.18),transparent_55%),linear-gradient(transparent_55%,rgba(0,0,0,.88))]"/>
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[4] pointer-events-none text-center">
        <Plaque>VITRAL NEGRO</Plaque>
        <div className="text-gold-200/90 tracking-[.3em] text-[11px] mt-1 [text-shadow:0_2px_4px_#000]">ESCOLHA QUEM ATRAVESSA A LUZ</div>
      </div>

      {/* as 3 classes sobre poças de luz de vitral */}
      <div className="relative z-[2] flex-1 min-w-0 grid grid-cols-3 items-end px-4 sm:px-10 pt-20 pb-2">
        {START_CLASSES.map(sc=>(
          <button key={sc.id} title={`${sc.name} — ${sc.attr}`} onClick={()=>setCls(sc.id)}
            className={`relative h-full min-h-0 flex flex-col items-center justify-end px-1 ${cls===sc.id?'z-[3]':'z-[1]'}`}>
            {/* feixe de luz do vitral caindo na poça */}
            <span aria-hidden className="absolute bottom-[8%] left-1/2 -translate-x-1/2 w-[130%] max-w-[340px] aspect-[2/1] rounded-[50%] pointer-events-none transition-opacity"
              style={{background:`radial-gradient(ellipse,${sc.glow},transparent 68%)`,opacity:cls===sc.id?1:.35}}/>
            <span aria-hidden className="absolute top-[6%] bottom-[10%] left-1/2 -translate-x-1/2 w-[46%] pointer-events-none transition-opacity"
              style={{background:`linear-gradient(${sc.glow},transparent 85%)`,clipPath:'polygon(38% 0,62% 0,100% 100%,0 100%)',opacity:cls===sc.id?.5:.14}}/>
            <img src={`/sprites/player-${sc.id.toLowerCase()}-v5.webp`} alt={sc.name}
              style={{height:'min(calc(100% - 64px),56dvh,30vw)'}}
              className={`relative w-auto max-w-none shrink-0 object-contain object-bottom pointer-events-none transition-all ${cls===sc.id?'brightness-115 scale-[1.04]':'brightness-[.55] saturate-[.7]'}`}
              />
            <span className={`relative shrink-0 mt-1 px-3 py-1 text-center border backdrop-blur-[2px] ${cls===sc.id?'text-gold-100 bg-black/75':'text-gold-700 bg-black/45 border-gold-900'}`}
              style={cls===sc.id?{borderColor:sc.color,boxShadow:`0 0 18px ${sc.glow}`}:undefined}>
              <span className="block text-[13px] xl:text-base tracking-[.22em]">{sc.name.toUpperCase()}</span>
              <span className="block text-[10px] tracking-[.3em] opacity-80">{sc.attr.toUpperCase()}</span>
            </span>
          </button>))}
      </div>

      {/* lore à direita, moldura de chumbo/ouro */}
      <aside className="relative z-[3] hidden md:block w-[270px] xl:w-[310px] shrink-0 overflow-y-auto bg-black/60 backdrop-blur-[2px] border-l-2 p-4 pt-20"
        style={{borderColor:'#0a0a0f',boxShadow:'inset 1px 0 0 rgba(212,175,55,.5)'}}>
        <ClassIcon cls={cls} size={54}/>
        <h3 className="tracking-[.24em] text-xl mt-2" style={{color:sel.color}}>{sel.name}</h3>
        <p className="text-gold-300/90 italic text-sm mb-3">{sel.title}</p>
        {sel.lore.map((t,i)=><p key={i} className="text-[#d8c9a3] text-[13px] leading-[1.6] mb-2.5">{t}</p>)}
        <p className="text-muted text-sm">For {c.startStats.str} · Des {c.startStats.dex} · Int {c.startStats.int}<br/>
          Gemas iniciais (ligadas na arma):</p>
        <div className="flex flex-col gap-1.5 my-1.5">
          {[[STARTER_GEM[cls],'active'],[STARTER_SUPPORT[cls],'support']].map(([n,k])=>(
            <span key={n} onMouseMove={e=>setGemTip({x:e.clientX,y:e.clientY,gem:{name:n,gemKind:k,quality:0},extra:'Gema inicial da classe · ligadas na arma'})}
              onMouseLeave={()=>setGemTip(null)}
              className="inline-flex items-center gap-2 border border-gold-900 bg-black/50 px-2 py-1 text-[12px] text-gold-200 cursor-help">
              <img src={gemImg(n,k)} alt="" onError={e=>{e.currentTarget.style.display='none';}} className="h-6 w-6 object-contain"/>{n}
            </span>))}
        </div>
        <p className="text-muted/80 text-[12px] mt-3">Outras vozes ainda dormem no vitral.</p>
      </aside>
    </div>

    <div className="relative z-[5] shrink-0 bg-black/90 border-t-2 px-4 py-2.5 flex flex-wrap gap-2.5 items-center"
      style={{borderColor:'#0a0a0f',boxShadow:'inset 0 1px 0 rgba(212,175,55,.55)'}}>
      <div className="w-full text-parchment text-sm">{sel.name}, insira seu nome. Troque de classe clicando em outra poça de luz.</div>
      <span className="text-gold-500 tracking-wide2 border border-gold-800 bg-[#171208] px-3.5 py-1.5">LIGA&nbsp;&nbsp;{hardcore&&ssf?'HARDCORE SSF':hardcore?'HARDCORE':ssf?'SSF':'STANDARD'}</span>
      <button title="Morreu, vira Standard (personagem preservado)" onClick={()=>setHardcore(v=>!v)}
        className={`tracking-wide2 border px-3.5 py-1.5 ${hardcore?'text-[#ff8a7a] border-[#a33] bg-[#2a0e0e]':'text-gold-700 border-gold-900 bg-black/50'}`}>{hardcore?'☠ ':''}HARDCORE</button>
      <button title="Solo Self-Found: sem baú compartilhado nem currency de outros personagens" onClick={()=>setSsf(v=>!v)}
        className={`tracking-wide2 border px-3.5 py-1.5 ${ssf?'text-[#9ac4ff] border-[#3a5a8a] bg-[#0e1626]':'text-gold-700 border-gold-900 bg-black/50'}`}>{ssf?'◆ ':''}SSF</button>
      <span className="text-gold-500 tracking-wide2 border border-gold-800 bg-[#171208] px-3.5 py-1.5">NOME</span>
      <input className="poe-input w-[min(420px,60vw)]" value={name} maxLength={24}
        onChange={e=>setName(e.target.value)} placeholder="Nome do personagem"
        onKeyDown={e=>{if(e.key==='Enter'&&name.trim())onCreate(name.trim(),cls,{hardcore,ssf});}}/>
      <PoeButton big onClick={()=>name.trim()&&onCreate(name.trim(),cls,{hardcore,ssf})}>ATRAVESSAR</PoeButton>
    </div>
    <GemTooltip tip={gemTip}/>
  </div>;
}
