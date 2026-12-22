import React,{useState} from 'react';
import {PoeButton,ClassIcon,Toggle,Plaque} from '../components/ui.jsx';
import * as E from '../engine/engine.js';
import {PATCH_INFO,ACTIVES,SUPPORTS,CURRENCIES,NOTABLES,KEYSTONES,ASC_LEVELS,ascPointsForLevel,ACTS,actInfo,mapsUnlocked,resistances,defenses,auraInfo,mapModLabels,ATLAS_NODES,canAllocateAtlas,PANTHEON,pantheonUnlocked,LABS,labUnlocked} from '../engine/engine.js';
const fmtT=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
export function Select({save,account,onPlay,onCreate,onDelete,onLogout}){
  const [sel,setSel]=useState(save.currentId);
  const [confirm,setConfirm]=useState(false);
  const c=save.characters.find(x=>x.id===sel)||save.characters[0];
  const del=()=>{const rest=save.characters.filter(x=>x.id!==c.id);onDelete&&onDelete(c.id);setSel(rest[0]?.id);setConfirm(false);};
  return <div className="fixed inset-0 h-[100dvh] overflow-hidden flex flex-col lg:flex-row bg-[linear-gradient(rgba(4,5,9,.55),rgba(4,5,9,.88)),url(/login-bg.webp)] bg-cover bg-center">
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_42%_42%,transparent_30%,rgba(0,0,0,.72)_100%)]"/>
    <button onClick={onLogout} className="absolute top-3 left-4 z-10 text-[#cbbd97] tracking-[.25em] text-sm hover:text-gold-200 [text-shadow:0_2px_4px_#000]">SAIR ✕</button>
    {/* personagem selecionado — centro-esquerda (lista fica à direita, como no PoE) */}
    <main className="relative order-1 flex-1 flex flex-col items-center min-w-0 min-h-0 w-full px-3">
      <img src="logo.webp" alt="" className="shrink-0 mt-1 h-[clamp(52px,11dvh,96px)] w-auto max-w-[70vw] object-contain mix-blend-screen pointer-events-none"/>
      <div className="flex-1 min-h-0 w-full flex flex-col items-center justify-end">
      {c?<>
          <div className="relative flex flex-col items-center justify-end flex-1 min-h-0 w-full">
            <div className="absolute top-[4%] w-[380px] max-w-[80vw] h-[380px] max-h-[44dvh] rounded-full bg-[radial-gradient(circle,rgba(217,185,106,.20),transparent_65%)] pointer-events-none"/>
            <img key={c.id} src={`/sprites/player-${c.cls.toLowerCase()}.webp`} alt={c.cls}
              className="relative z-10 flex-1 min-h-0 max-h-[44dvh] object-contain drop-shadow-[0_24px_28px_rgba(0,0,0,.95)]"/>

            {/* plataforma de pedra com volume: degrau/base, parede lateral em blocos,
                topo em lajes e sombra de contato sob os pés (SVG em camadas) */}
            <div className="relative -mt-6 lg:-mt-8 w-[min(460px,84vw,60dvh)] shrink-0">
              <svg viewBox="0 0 560 136" className="block w-full h-auto" aria-hidden="true">
                <defs>
                  <radialGradient id="posTop" cx="50%" cy="35%" r="78%">
                    <stop offset="0%" stopColor="#9a7c42"/><stop offset="42%" stopColor="#66502a"/>
                    <stop offset="72%" stopColor="#3d2c15"/><stop offset="100%" stopColor="#211609"/>
                  </radialGradient>
                  <radialGradient id="posPlinthTop" cx="50%" cy="38%" r="78%">
                    <stop offset="0%" stopColor="#57431f"/><stop offset="60%" stopColor="#332612"/>
                    <stop offset="100%" stopColor="#1a1208"/>
                  </radialGradient>
                  <linearGradient id="posWall" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#140d06"/><stop offset="18%" stopColor="#4d3a1e"/>
                    <stop offset="50%" stopColor="#7d6234"/><stop offset="82%" stopColor="#453218"/>
                    <stop offset="100%" stopColor="#100a05"/>
                  </linearGradient>
                  <linearGradient id="posPlinthWall" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#0d0906"/><stop offset="25%" stopColor="#382a16"/>
                    <stop offset="50%" stopColor="#54401f"/><stop offset="80%" stopColor="#2e2110"/>
                    <stop offset="100%" stopColor="#0a0704"/>
                  </linearGradient>
                  <linearGradient id="posWallShade" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffe1a0" stopOpacity=".20"/>
                    <stop offset="32%" stopColor="#000000" stopOpacity="0"/>
                    <stop offset="100%" stopColor="#000000" stopOpacity=".74"/>
                  </linearGradient>
                  <filter id="posBlur" x="-40%" y="-160%" width="180%" height="420%">
                    <feGaussianBlur stdDeviation="5"/>
                  </filter>
                  <filter id="posBlurTight" x="-40%" y="-160%" width="180%" height="420%">
                    <feGaussianBlur stdDeviation="2.4"/>
                  </filter>
                  <clipPath id="posTopClip"><ellipse cx="280" cy="36" rx="228" ry="30"/></clipPath>
                  <clipPath id="posWallClip">
                    <path d="M52,36 A228,30 0 0 0 508,36 L508,64 A228,30 0 0 1 52,64 Z"/>
                  </clipPath>
                  <clipPath id="posPlinthWallClip">
                    <path d="M18,86 A262,31 0 0 0 542,86 L542,100 A262,31 0 0 1 18,100 Z"/>
                  </clipPath>
                </defs>
                {/* sombra no chão */}
                <ellipse cx="280" cy="126" rx="252" ry="12" fill="#000" opacity=".82" filter="url(#posBlur)"/>
                {/* degrau/base: parede + topo visível como anel ao redor do tambor */}
                <path d="M18,86 A262,31 0 0 0 542,86 L542,100 A262,31 0 0 1 18,100 Z" fill="url(#posPlinthWall)"/>
                <g clipPath="url(#posPlinthWallClip)" stroke="rgba(0,0,0,.5)" strokeWidth="2">
                  {[90,160,230,300,370,440,505].map(x=><line key={x} x1={x} y1="80" x2={x} y2="134"/>)}
                  <ellipse cx="280" cy="93" rx="262" ry="31" fill="none"/>
                </g>
                <path d="M18,86 A262,31 0 0 0 542,86 L542,100 A262,31 0 0 1 18,100 Z" fill="url(#posWallShade)"/>
                <ellipse cx="280" cy="86" rx="262" ry="31" fill="url(#posPlinthTop)" stroke="#5d4820" strokeWidth="2"/>
                {/* tambor principal: parede lateral em blocos de pedra */}
                <path d="M52,36 A228,30 0 0 0 508,36 L508,64 A228,30 0 0 1 52,64 Z" fill="url(#posWall)"/>
                <g clipPath="url(#posWallClip)">
                  <g stroke="rgba(0,0,0,.52)" strokeWidth="2">
                    {[112,170,228,286,344,402,458].map(x=><line key={x} x1={x} y1="28" x2={x} y2="98"/>)}
                    <ellipse cx="280" cy="50" rx="228" ry="30" fill="none"/>
                  </g>
                  <g stroke="rgba(255,228,170,.13)" strokeWidth="1.4">
                    {[115,173,231,289,347,405,461].map(x=><line key={x} x1={x} y1="30" x2={x} y2="96"/>)}
                  </g>
                  <polyline points="332,64 344,76 337,89" fill="none" stroke="rgba(8,5,2,.65)" strokeWidth="1.6"/>
                  <polyline points="196,72 206,82 200,92" fill="none" stroke="rgba(8,5,2,.55)" strokeWidth="1.4"/>
                </g>
                <path d="M52,36 A228,30 0 0 0 508,36 L508,64 A228,30 0 0 1 52,64 Z" fill="url(#posWallShade)"/>
                {/* topo em lajes: juntas radiais, anéis concêntricos e trincas */}
                <ellipse cx="280" cy="36" rx="228" ry="30" fill="url(#posTop)"/>
                <g clipPath="url(#posTopClip)">
                  <g stroke="rgba(10,6,2,.42)" strokeWidth="2">
                    {[[508,36],[477,51],[394,62],[280,66],[166,62],[83,51],[52,36],[83,21],[166,10],[280,6],[394,10],[477,21]]
                      .map(([x,y],i)=><line key={i} x1="280" y1="36" x2={x} y2={y}/>)}
                    <ellipse cx="280" cy="36" rx="170" ry="21" fill="none"/>
                    <ellipse cx="280" cy="36" rx="112" ry="13" fill="none"/>
                  </g>
                  <polyline points="148,52 178,47 197,54 226,50" fill="none" stroke="rgba(8,5,2,.55)" strokeWidth="1.5"/>
                  <polyline points="382,19 404,27 430,23" fill="none" stroke="rgba(8,5,2,.5)" strokeWidth="1.5"/>
                </g>
                <ellipse cx="280" cy="36" rx="228" ry="30" fill="none" stroke="#8a6a2f" strokeWidth="2.4"/>
                <ellipse cx="280" cy="36" rx="206" ry="24.5" fill="none" stroke="rgba(232,201,135,.34)" strokeWidth="1.6"/>
                {/* brilho na borda frontal do topo */}
                <path d="M52,36 A228,30 0 0 0 508,36" fill="none" stroke="rgba(255,224,160,.5)" strokeWidth="2"/>
                {/* sombra de contato forte sob os pés */}
                <ellipse cx="280" cy="41" rx="88" ry="12.5" fill="#000" opacity=".78" filter="url(#posBlur)"/>
                <ellipse cx="280" cy="40" rx="50" ry="7.5" fill="#000" opacity=".88" filter="url(#posBlurTight)"/>
              </svg>
            </div>
          </div>
          <h1 className="mt-1 shrink-0 text-[clamp(26px,5dvh,46px)] leading-tight text-gold-200 tracking-[.18em] text-center [text-shadow:0_3px_10px_#000,0_0_26px_rgba(217,185,106,.35)]">{c.name}</h1>
          <p className="mt-0.5 shrink-0 text-[#d8c9a3] tracking-[.25em] text-[clamp(11px,1.8dvh,15px)] [text-shadow:0_2px_5px_#000]">NÍVEL {c.level} · {(c.asc||c.cls).toUpperCase()} · LIGA STANDARD</p>
        </>:<div className="text-center py-8">
          <p className="text-gold-300 tracking-[.3em] text-xl">NENHUM EXILADO</p>
          <p className="text-muted mt-2">Wraeclast espera o seu primeiro personagem.</p>
        </div>}
        </div>
      <div className="mt-2 mb-[1.8dvh] shrink-0 flex flex-wrap justify-center items-stretch gap-2.5 px-1">
          <PoeButton big disabled={!c} onClick={()=>c&&onPlay(c.id)}
            className="!h-12 !px-10 sm:!px-14 !py-0 !text-lg sm:!text-xl !border-gold-400 bg-gradient-to-b from-[#a86a1e] via-[#7a4a10] to-[#3d2408] shadow-glow disabled:opacity-40">JOGAR</PoeButton>
          <PoeButton big onClick={onCreate} className="!h-12 !px-5 sm:!px-8 !py-0">CRIAR PERSONAGEM</PoeButton>
          <PoeButton big disabled={!c} onClick={()=>setConfirm(true)}
            className="!h-12 !px-5 sm:!px-8 !py-0 !text-[#e8a49a] disabled:opacity-40">EXCLUIR</PoeButton>
        </div>
      </main>
      {/* lista de personagens — painel à DIREITA, altura total, rolagem interna (como no PoE) */}
      <aside className="poe-panel relative order-2 w-full lg:w-[clamp(300px,22vw,380px)] shrink-0 flex flex-col h-[36dvh] lg:h-full min-h-0">
        <div className="shrink-0 text-center py-2.5 border-b border-gold-800 bg-gradient-to-b from-[#3d2c12] to-[#1c1206]">
          <Plaque>PERSONAGENS</Plaque>
          <div className="text-muted text-xs mt-1 tracking-widest">[ Mostrar todos ] · {account||'Convidado'}</div>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto p-2 flex flex-col gap-1.5">
          {save.characters.map(x=>(
            <button key={x.id} onClick={()=>setSel(x.id)} onDoubleClick={()=>onPlay(x.id)}
              className={`relative w-full min-h-[68px] shrink-0 flex items-center gap-3 px-3 py-2 border text-left transition ${c&&x.id===c.id?'border-gold-400 bg-gradient-to-r from-[#4a3418]/90 to-[#241a0e]/80 shadow-glow':'border-gold-800/70 bg-black/45 hover:border-gold-600 hover:bg-black/60'}`}>
              {c&&x.id===c.id&&<span className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-gold-300 to-gold-600"/>}
              <ClassIcon cls={x.cls} asc={x.asc} size={52}/>
              <span className="min-w-0">
                <b className="block truncate text-gold-200 tracking-wide text-[17px] [text-shadow:0_2px_3px_#000]">{x.name}</b>
                <span className="block text-[#d8c9a3] text-sm">Nível {x.level} {x.asc||x.cls}</span>
                <span className="block text-muted text-xs">Liga Standard · recorde {fmtT(x.best||0)}</span>
              </span>
              <span className="ml-auto text-gold-500 text-lg">{c&&x.id===c.id?'◆':'◇'}</span>
            </button>))}
          {!save.characters.length&&<p className="shrink-0 text-muted text-center py-3">Nenhum exilado ainda. Crie o primeiro.</p>}
          {Array.from({length:Math.max(0,8-save.characters.length)}).map((_,i)=>(
            <div key={'empty'+i} className="w-full min-h-[68px] shrink-0 flex items-center gap-3 px-3 py-2 border border-gold-700 bg-gradient-to-r from-[#2e2110]/90 to-black/55 shadow-[inset_0_1px_0_rgba(255,233,187,.14),inset_0_0_20px_rgba(0,0,0,.65)]">
              <span className="w-[52px] h-[52px] shrink-0 border-2 border-gold-600 bg-[radial-gradient(circle_at_50%_38%,#45351d,#140d06_74%)] shadow-[inset_0_2px_8px_rgba(0,0,0,.8)] flex items-center justify-center text-gold-400 text-xl">◇</span>
              <span><b className="block text-[#e3d3a8] tracking-wide text-[15px] [text-shadow:0_2px_3px_#000]">Slot vazio</b>
              <span className="block text-[#c4b28a] text-xs">Crie um novo exilado</span></span>
            </div>))}
        </div>
        <div className="shrink-0 border-t border-gold-800 px-3 py-2 flex justify-between text-xs text-muted tracking-widest">
          <span>{save.characters.length} PERSONAGEM{save.characters.length===1?'':'S'}</span><span>LIGA STANDARD</span>
        </div>
      </aside>
    {confirm&&c&&<div className="fixed inset-0 z-20 flex items-center justify-center bg-black/70 px-4">
      <div className="poe-panel w-[min(440px,94vw)] p-6 text-center">
        <Plaque>EXCLUIR PERSONAGEM</Plaque>
        <p className="mt-4 text-[#d8c9a3]">Excluir <b className="text-gold-200">{c.name}</b> (nível {c.level} {c.asc||c.cls})?</p>
        <p className="text-muted text-sm mt-1">O personagem e o equipamento dele somem para sempre.</p>
        <div className="flex gap-3 justify-center mt-5">
          <PoeButton big onClick={()=>setConfirm(false)}>Cancelar</PoeButton>
          <PoeButton big onClick={del} className="!text-[#ffb0a3] !border-[#8a3a2a]">Excluir</PoeButton>
        </div>
      </div>
    </div>}
  </div>;
}
export function Options({onClose}){
  const [tab,setTab]=useState('Gráficos');
  const [settings,setSettings]=useState(()=>{try{return{clock:true,hints:true,xpbar:true,shake:true,...JSON.parse(localStorage.getItem('pos-settings'))};}catch{return{clock:true,hints:true,xpbar:true,shake:true};}});
  const rows={'Gráficos':[['shake','Tremor de tela ao tomar dano'],['glow','Brilho dos efeitos de habilidade'],['vignette','Vinheta escura nas bordas']],
    'Jogo':[['hints','Dicas de controle na tela']],
    'UI':[['clock','Exibir relógio da run'],['hints','Dicas de controle'],['xpbar','Barra de XP']],
    'Som':[],'Atalhos':[],'Notificações':[['hints','Avisos de gema e saque']]};
  return <div className="fixed inset-0 overflow-y-auto bg-[linear-gradient(rgba(4,5,9,.8),rgba(4,5,9,.94)),url(/login-bg.webp)] bg-cover py-[3vh]">
    <div className="poe-panel mx-auto w-[min(680px,96vw)]">
      <div className="text-center py-3 border-b border-gold-800 bg-gradient-to-b from-[#3d2c12] to-[#1c1206]"><Plaque>OPÇÕES</Plaque></div>
      <div className="flex gap-1 px-3.5 pt-2.5 flex-wrap">
        {Object.keys(rows).map(t=><button key={t} onClick={()=>setTab(t)}
          className={`px-4 py-1.5 border border-gold-800 border-b-0 ${tab===t?'bg-[#4a3418] text-gold-100':'bg-[#241a0e] text-[#cbbd97]'}`}>{t}</button>)}
      </div>
      <div className="px-6 py-4 min-h-[300px]">
        <h3 className="tracking-[.2em] text-gold-300 mb-2">{tab.toUpperCase()}</h3>
        {tab==='Atalhos'?[['Mover','WASD / setas / joystick'],['Dash','Espaço / Shift'],['Frascos','1 a 5'],['Inventário na run','I'],['Pausa','P / Esc'],['Portal (banca 75%)','V']]
          .map(([a,b])=><div key={a} className="flex justify-between py-2 border-b border-white/5"><span>{a}</span><b className="text-gold-300">{b}</b></div>)
        :tab==='Som'?<div>{[['music','Música ambiente'],['sfx','Efeitos sonoros']].map(([k,l])=>(
            <div key={k} className="flex justify-between items-center py-2 border-b border-white/5"><span>{l}</span>
            <Toggle on={settings[k]!==false} onClick={()=>setSettings(s=>({...s,[k]:s[k]===false}))}/></div>))}
            <p className="text-muted text-sm mt-2">Trilha e efeitos sintetizados no navegador (WebAudio), sem download.</p></div>
        :<><div className="flex justify-between py-2 border-b border-white/5"><span>Idioma</span><b className="text-gold-300">Português (Brasil)</b></div>
          {rows[tab].map(([key,label])=>(
            <div key={key} className="flex justify-between items-center py-2 border-b border-white/5">
              <span>{label}</span><Toggle on={settings[key]} onClick={()=>setSettings(s=>({...s,[key]:!s[key]}))}/>
            </div>))}</>}
      </div>
      <div className="flex gap-3 justify-center py-3.5 border-t border-gold-800">
        <PoeButton big onClick={()=>{localStorage.setItem('pos-settings',JSON.stringify(settings));onClose();}}>Salvar</PoeButton>
        <PoeButton big onClick={onClose}>Fechar</PoeButton>
      </div>
    </div>
  </div>;
}
export function Menu({ch,onStart,onSwitchChar,onOptions,onLogout,onNav,msg,refresh}){
  const [,forceMenu]=useState(0);const save=E.getSave();
  const [sel,setSel]=useState(()=>mapsUnlocked(ch)?{kind:'map',tier:1}:{kind:'act',act:Math.min(10,ch?.actUnlocked||1)});
  const res=ch?resistances(ch):null;const def=ch?defenses(ch):null;
  return <div className="fixed inset-0 overflow-y-auto bg-[linear-gradient(rgba(4,5,9,.78),rgba(4,5,9,.94)),url(/login-bg.webp)] bg-cover bg-center text-center py-4 lg:pl-[17vw]">
    {ch&&<img src={`/sprites/player-${ch.cls.toLowerCase()}.webp`} alt=""
      className="hidden lg:block fixed left-[1vw] bottom-0 h-[72vh] w-[15vw] object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,.95)] pointer-events-none"/>}
    <img src="logo.webp" alt="" className="mx-auto w-[min(235px,70vw)] mix-blend-screen"/>
    {msg&&<p className="text-gold-300 mt-1">{msg}</p>}
    <p className="text-muted max-w-[640px] mx-auto px-4">Sobreviva à horda. Equipamento e baú são permanentes — no fim da run, leve
      <b className="text-gold-300"> 1 gema ativa</b> pra próxima. Comece com no máximo <b className="text-gold-300">3 ativas</b> já soquetadas.</p>
    {ch&&<>
      <p className="mt-3">{ch.name} · {ch.cls}{ch.asc?' · '+ch.asc:''} · nível {ch.level}</p>
      {res&&<div className="mt-1.5 text-sm" title={`Bruta (itens+árvore): fogo ${res.raw.fire}% · gelo ${res.raw.cold}% · raio ${res.raw.lightning}% · caos ${res.raw.chaos}%${res.penalty?` — Maldição de Kitava −${res.penalty}%`:''} · cap ${res.cap}%`}>
        <span className="text-muted tracking-[.15em] text-xs mr-2">RESISTÊNCIAS</span>
        {[['🔥 Fogo',res.eff.fire,'#ff8a3c'],['❄ Gelo',res.eff.cold,'#7fd8ff'],['⚡ Raio',res.eff.lightning,'#ffe27a'],['☠ Caos',res.eff.chaos,'#b78bff']].map(([label,v,color])=>(
          <span key={label} className="mx-1.5" style={{color}}>{label} <b className={v<0?'text-red-400':v>=75?'text-gold-300':''}>{v}%</b></span>))}
        {res.penalty>0&&<p className="text-red-400 mt-1">☠ Maldição de Kitava −{res.penalty}% em todas as resistências{res.penalty<60?' (outros −30% após o Ato 10)':''} — valores acima já com a penalidade.</p>}
      </div>}
      {def&&<div className="mt-1 text-sm text-muted" title="Armadura: redução = armadura/(armadura+5×dano físico), cap 90% · Evasão vs precisão · Bloqueio cap 75% · ES absorve antes da vida (caos ignora), recarga após 2s sem dano">
        <span className="tracking-[.15em] text-xs mr-2">DEFESAS</span>
        🛡 Armadura <b className="text-parchment">{def.armor}</b> · 💨 Evasão <b className="text-parchment">{def.evasion}</b> · ⛨ Bloqueio <b className="text-parchment">{def.block}%</b>
        {def.es>0&&<> · <span className="text-[#8cdcff]">Escudo de Energia <b>{def.es}</b></span></>}
        {' '}· ✦ Crítico <b className="text-parchment">{def.critChance.toFixed(1)}%</b> ×{def.critMulti}%
      </div>}
      {(()=>{const aus=(ch.loadout||[]).map(g=>auraInfo(g.active)).filter(Boolean);
        return aus.length?<p className="mt-1 text-sm text-gold-200" title="Auras soquetadas reservam mana na run">✦ Auras: {(ch.loadout||[]).filter(g=>auraInfo(g.active)).map(g=>`${g.active} (${auraInfo(g.active).reserve}% reserva)`).join(' · ')}</p>:null;})()}
      <div className="max-w-[760px] mx-auto mt-3 px-3">
        <p className="text-gold-300 tracking-[.2em] text-sm">CAMPANHA — ATOS</p>
        <div className="flex gap-1.5 justify-center flex-wrap mt-1.5">
          {ACTS.map(a=>{const locked=a.act>(ch.actUnlocked||1);const on=sel.kind==='act'&&sel.act===a.act;
            return <PoeButton key={a.act} disabled={locked} onClick={()=>setSel({kind:'act',act:a.act})}
              title={locked?'Vença o boss do Ato '+(a.act-1)+' pra liberar':a.name+' · boss '+a.boss}
              className={locked?'opacity-35 grayscale':on?'!border-white':'opacity-70'}>
              {locked?'🔒 ':''}Ato {a.act}</PoeButton>;})}
        </div>
        {sel.kind==='act'&&<p className="text-muted text-sm mt-1.5"><b className="text-gold-200">{actInfo(sel.act).name}</b> — {actInfo(sel.act).theme} · monstros nível {actInfo(sel.act).monsterLevel} · gemas até req. {actInfo(sel.act).gemCap}{sel.act>=9?' · Vaal e transfiguradas possíveis':sel.act===8?' · gemas Vaal possíveis':''} · boss: <b className="text-gold-200">{actInfo(sel.act).boss}</b></p>}
        <p className="text-gold-300 tracking-[.2em] text-sm mt-3">MAPAS</p>
        {mapsUnlocked(ch)?<>
          <div className="flex gap-1.5 justify-center flex-wrap mt-1.5">
            {Array.from({length:16},(_,i)=>i+1).map(t=>{const locked=t>(ch.mapTierUnlocked||1);const on=sel.kind==='map'&&sel.tier===t;
              const count=(save.shared.maps||[]).filter(m=>m.tier===t).length;
              return <PoeButton key={t} disabled={locked} onClick={()=>setSel({kind:'map',tier:t})}
                title={locked?'Vença o chefe do mapa Tier '+(t-1)+' pra liberar':`Mapa Tier ${t} · monstros nível ${67+t} · ${count} item(ns) no baú`}
                className={locked?'opacity-35 grayscale':on?'!border-white':'opacity-70'}>{locked?'🔒 ':''}T{t}{count?` ×${count}`:''}</PoeButton>;})}
          </div>
          {sel.kind==='map'&&<div className="text-left max-w-[680px] mx-auto mt-2">
            <p className="text-muted text-sm text-center"><img src="/sprites/maps/academy-map.png" alt="" className="inline h-6 align-[-4px] mr-1"/><b className="text-gold-200">Mapa Tier {sel.tier}</b> · monstros nível {67+sel.tier} · o item de mapa é <b>consumido</b> ao entrar</p>
            <div className="flex flex-col gap-1.5 mt-2 max-h-[220px] overflow-y-auto">
              {(save.shared.maps||[]).filter(m=>m.tier===sel.tier).map(m=>(
                <button key={m.id} onClick={()=>setSel({kind:'map',tier:m.tier,mapId:m.id})}
                  className={`border px-3 py-2 text-left bg-black/55 ${sel.mapId===m.id?'border-gold-300':'border-gold-900 hover:border-gold-600'}`}>
                  <span className={m.rarity==='rare'?'text-[#f3d27a]':m.rarity==='magic'?'text-[#7fb2ff]':'text-parchment'}>{m.name} ({m.rarity})</span>
                  <span className="text-muted text-sm"> · quantidade +{m.quantity||0}% · raridade +{m.rarityBonus||0}%</span>
                  {mapModLabels(m).length?<span className="block text-[13px] text-[#e8a49a]">{mapModLabels(m).join(' · ')}</span>
                    :<span className="block text-[13px] text-muted">Sem modificadores (mapa branco)</span>}
                </button>))}
              {!(save.shared.maps||[]).some(m=>m.tier===sel.tier)&&
                <p className="text-muted text-sm text-center">Nenhum item de mapa Tier {sel.tier} no baú — dropa de elite/chefe de mapa e vende no mercador. Sem item, entra mapa branco.</p>}
            </div>
            <div className="mt-3 border border-gold-900 bg-black/45 p-3">
              <p className="text-gold-300 tracking-[.18em] text-sm text-center">🧭 ATLAS — pontos {ch.atlas?.allocated?.length||0}/{ch.atlas?.points||0} usados
                <span className="text-muted normal-case tracking-normal"> (1 ponto ao vencer chefe de tier novo)</span></p>
              <div className="flex flex-wrap gap-1.5 justify-center mt-2">
                {ATLAS_NODES.map(n=>{const on=(ch.atlas?.allocated||[]).includes(n.id);const can=canAllocateAtlas(ch,n.id);
                  return <button key={n.id} disabled={!on&&!can} title={n.desc+(n.req?' · requer '+n.req:'')}
                    onClick={()=>{if(can){ch.atlas.allocated.push(n.id);E.persist();forceMenu(x=>x+1);refresh&&refresh();}}}
                    className={`border px-2 py-1 text-[12px] ${on?'border-gold-300 text-gold-200 bg-[#4a3418]':can?'border-gold-700 text-parchment hover:border-gold-400':'border-[#2a2114] text-muted opacity-45'}`}>{on?'◆ ':'◇ '}{n.name}</button>;})}
              </div>
              {(ch.atlas?.allocated?.length||0)>0&&<div className="text-center mt-2">
                <PoeButton onClick={()=>{ch.atlas.allocated=[];E.persist();forceMenu(x=>x+1);refresh&&refresh();}}>Respec do Atlas (grátis)</PoeButton></div>}
            </div>
          </div>}
        </>:<p className="text-muted text-sm mt-1.5">🔒 Mapas Tier 1–16 liberam após vencer o Ato 10 ({actInfo(10).boss}).</p>}
      </div>
      <div className="max-w-[760px] mx-auto mt-3 px-3">
        <p className="text-gold-300 tracking-[.2em] text-sm">🏛 LABIRINTO — ascendência</p>
        <div className="flex gap-1.5 justify-center flex-wrap mt-1.5">
          {LABS.map((l,i)=>{const locked=!labUnlocked(ch,i);const done=(ch.labDone||[])[i];
            const on=sel.kind==='lab'&&sel.lab===i;
            return <PoeButton key={l.id} disabled={locked} onClick={()=>setSel({kind:'lab',lab:i})}
              title={locked?l.desc:`${l.desc} · monstros nível ${l.monsterLevel} · boss Izaro`}
              className={locked?'opacity-35 grayscale':on?'!border-white':'opacity-80'}>
              {locked?'🔒 ':done?'✓ ':''}{l.name}</PoeButton>;})}
        </div>
        {sel.kind==='lab'&&<p className="text-muted text-sm mt-1.5"><b className="text-gold-200">Labirinto {LABS[sel.lab].name}</b> — {LABS[sel.lab].desc} · monstros nível {LABS[sel.lab].monsterLevel} · armadilhas ⚙ e Izaro no fim · pontos atuais {ch.ascPoints||0}/8</p>}
        <p className="text-gold-300 tracking-[.2em] text-sm mt-3">✦ PANTEÃO</p>
        <div className="grid sm:grid-cols-2 gap-2 mt-1.5 text-left">
          {[['major','Deus maior'],['minor','Deus menor']].map(([kind,label])=>(
            <div key={kind} className="border border-gold-900 bg-black/45 p-2">
              <p className="text-[12px] tracking-[.18em] text-muted text-center">{label.toUpperCase()}</p>
              <div className="flex flex-col gap-1 mt-1">
                {PANTHEON.filter(g=>g.kind===kind).map(g=>{const un=pantheonUnlocked(ch,g);
                  const on=ch.pantheon?.[kind]===g.id;
                  return <button key={g.id} disabled={!un} title={un?g.desc:g.unlock}
                    onClick={()=>{ch.pantheon=ch.pantheon||{};ch.pantheon[kind]=on?null:g.id;E.persist();forceMenu(x=>x+1);refresh&&refresh();}}
                    className={`border px-2 py-1 text-left text-[13px] ${on?'border-gold-300 text-gold-200 bg-[#4a3418]':un?'border-gold-900 text-parchment hover:border-gold-500':'border-[#2a2114] text-muted opacity-45'}`}>
                    {un?(on?'◆ ':'◇ '):'🔒 '}<b>{g.name}</b><span className="block text-[12px] text-muted">{un?g.desc:g.unlock}</span>
                  </button>;})}
              </div>
            </div>))}
        </div>
      </div>
      <PoeButton big className="mt-3 text-xl px-10 py-3" onClick={()=>onStart(sel)}>▶ &nbsp;ENTRAR NA HORDA</PoeButton>
      <div className="flex gap-2 justify-center flex-wrap mt-3">
        <PoeButton onClick={()=>onNav('hideout')}><img src="/sprites/item-belt.webp" alt="" className="inline h-6 align-[-5px] mr-1"/>Baú e inventário</PoeButton>
        <PoeButton onClick={()=>onNav('loadout')}><img src="/sprites/orb-chromatic.webp" alt="" className="inline h-6 align-[-5px] mr-1"/>Gemas iniciais ({ch.loadout.length}/3)</PoeButton>
        <PoeButton onClick={()=>onNav('ascension')}><img src="/sprites/item-helmet.webp" alt="" className="inline h-6 align-[-5px] mr-1"/>{ch.asc?ch.asc+' ('+ch.ascPoints+'/8)':(ch.ascPoints||0)>=2?'Escolher ascendência!':'Ascendência (Labirinto)'}</PoeButton>
        <PoeButton onClick={()=>onNav('tree')}><img src="/sprites/orb-vaal.webp" alt="" className="inline h-6 align-[-5px] mr-1"/>Árvore de passivas ({ch.points-ch.passives.length} pts)</PoeButton>
      </div>
    </>}
    <div className="flex gap-2 justify-center flex-wrap mt-5 px-4">
      <PoeButton onClick={onSwitchChar}>Trocar personagem</PoeButton>
      <PoeButton onClick={onOptions}><img src="/sprites/orb-fusing.webp" alt="" className="inline h-6 align-[-5px] mr-1"/>Opções</PoeButton>
      <PoeButton onClick={onLogout}><img src="/sprites/item-boots.webp" alt="" className="inline h-6 align-[-5px] mr-1"/>Sair da conta</PoeButton>
    </div>
    <p className="text-muted text-xs mt-5 tracking-[.25em]">WRAECLAST ESPERA</p>
  </div>;
}
