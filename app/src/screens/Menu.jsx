import React,{useState} from 'react';
import {PoeButton,ClassIcon,Toggle,Plaque,rarityBorder} from '../components/ui.jsx';
import * as E from '../engine/engine.js';
import {whiteMapWarning} from '../engine/onda7.js'; // F15
import {PATCH_INFO,ACTIVES,SUPPORTS,CURRENCIES,NOTABLES,KEYSTONES,ASC_LEVELS,ascPointsForLevel,ACTS,actInfo,mapsUnlocked,resistances,defenses,auraInfo,mapModLabels,ATLAS_NODES,canAllocateAtlas,PANTHEON,pantheonUnlocked,LABS,labUnlocked} from '../engine/engine.js';
const fmtT=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
export function Select({save,account,onPlay,onCreate,onDelete,onLogout}){
  const [sel,setSel]=useState(save.currentId);
  const [confirm,setConfirm]=useState(false);
  const c=save.characters.find(x=>x.id===sel)||save.characters[0];
  const del=()=>{const rest=save.characters.filter(x=>x.id!==c.id);onDelete&&onDelete(c.id);setSel(rest[0]?.id);setConfirm(false);};
  return <div className="fixed inset-0 h-[100dvh] overflow-hidden flex flex-col lg:flex-row bg-[linear-gradient(rgba(4,5,9,.55),rgba(4,5,9,.88)),url(/login-bg-v3.webp)] bg-cover bg-center">
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_42%_42%,transparent_30%,rgba(0,0,0,.72)_100%)]"/>
    {/* personagem selecionado — centro-esquerda (lista fica à direita, como no PoE) */}
    <main className="relative order-1 flex-1 flex flex-col items-center min-w-0 min-h-0 w-full px-3">
      <img src="logo.webp" alt="" className="shrink-0 mt-1 h-[clamp(52px,11dvh,96px)] w-auto max-w-[70vw] object-contain mix-blend-screen pointer-events-none"/>
      <div className="flex-1 min-h-0 w-full flex flex-col items-center justify-end">
      {c?<>
          <div className="relative flex flex-col items-center justify-end flex-1 min-h-0 w-full">
            <div className="absolute top-[4%] w-[380px] max-w-[80vw] h-[380px] max-h-[44dvh] rounded-full bg-[radial-gradient(circle,rgba(217,185,106,.20),transparent_65%)] pointer-events-none"/>
            <img key={c.id} src={`/sprites/player-${c.cls.toLowerCase()}-v5.webp`} alt={c.cls}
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
          <p className="mt-0.5 shrink-0 text-[#d8c9a3] tracking-[.25em] text-[clamp(11px,1.8dvh,15px)] [text-shadow:0_2px_5px_#000]">NÍVEL {c.level} · {(c.asc||c.cls).toUpperCase()} · LIGA {E.leagueLabel(c)}</p>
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
          <span>{save.characters.length} PERSONAGEM{save.characters.length===1?'':'S'}</span><span>LIGA {c?E.leagueLabel(c):'STANDARD'}</span>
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
  const [settings,setSettings]=useState(()=>{try{return{clock:true,hints:true,xpbar:true,shake:true,quality:'alta',vfxAlpha:1,particleDensity:1,damageNumbers:true,...JSON.parse(localStorage.getItem('pos-settings'))};}catch{return{clock:true,hints:true,xpbar:true,shake:true,quality:'alta',vfxAlpha:1,particleDensity:1,damageNumbers:true};}});
  const rows={'Gráficos':[['shake','Tremor de tela ao tomar dano'],['glow','Brilho dos efeitos de habilidade'],['vignette','Vinheta escura nas bordas']],
    'Jogo':[['hints','Dicas de controle na tela']],
    'UI':[['clock','Exibir relógio da run'],['hints','Dicas de controle'],['xpbar','Barra de XP']],
    'Som':[],'Atalhos':[],'Notificações':[['hints','Avisos de gema e saque']]};
  return <div className="fixed inset-0 overflow-y-auto bg-[linear-gradient(rgba(4,5,9,.8),rgba(4,5,9,.94)),url(/login-bg-v3.webp)] bg-cover pt-[76px] pb-[3vh] px-2">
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
        :<>{tab==='Gráficos'&&<div className="border-b border-white/5 pb-3 mb-1">
          <div className="flex justify-between items-center py-2"><span>Qualidade / desempenho</span>
            <span className="flex gap-1">{[['baixa','Baixa'],['media','Média'],['alta','Alta']].map(([q,l])=>(
              <button key={q} onClick={()=>setSettings(s=>({...s,quality:q}))}
                className={`px-3 py-1 border ${settings.quality===q?'border-gold-300 bg-[#4a3418] text-gold-100':'border-gold-800 text-[#cbbd97]'}`}>{l}</button>))}</span></div>
          <p className="text-muted text-xs">Baixa: menos inimigos/partículas na tela e sem glow. Alta: tudo no máximo. Se engasgar, o jogo reduz partículas sozinho.</p>
          <div className="flex justify-between items-center py-2"><span>Transparência dos efeitos (VFX)</span>
            <span className="flex items-center gap-2"><input type="range" min="15" max="100" value={Math.round((settings.vfxAlpha??1)*100)}
              onChange={e=>setSettings(s=>({...s,vfxAlpha:+e.target.value/100}))} className="w-36 accent-[#c9a44e]"/>
            <b className="text-gold-300 w-10 text-right">{Math.round((settings.vfxAlpha??1)*100)}%</b></span></div>
          <div className="flex justify-between items-center py-2"><span>Densidade de partículas</span>
            <span className="flex items-center gap-2"><input type="range" min="10" max="150" value={Math.round((settings.particleDensity??1)*100)}
              onChange={e=>setSettings(s=>({...s,particleDensity:+e.target.value/100}))} className="w-36 accent-[#c9a44e]"/>
            <b className="text-gold-300 w-10 text-right">{Math.round((settings.particleDensity??1)*100)}%</b></span></div>
          <div className="flex justify-between items-center py-2"><span>Números de dano</span>
            <Toggle on={settings.damageNumbers!==false} onClick={()=>setSettings(s=>({...s,damageNumbers:s.damageNumbers===false}))}/></div>
        </div>}
          <div className="flex justify-between py-2 border-b border-white/5"><span>Idioma</span><b className="text-gold-300">Português (Brasil)</b></div>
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
/* ===== HUB: personagem no centro, ações ao redor, JOGAR embaixo.
   Campanha/mapas/labirinto/panteão/atlas moram na tela de fases. ===== */
const NavBtn=({icon,label,sub,onClick,accent})=>(
  <button onClick={onClick}
    className={`w-full min-w-0 flex items-center gap-2 lg:gap-3 px-2 lg:px-4 py-2 lg:py-3 border text-left transition hover:border-gold-300 hover:brightness-125 shadow-btn [text-shadow:0_2px_3px_#000] ${accent?'border-gold-400 bg-gradient-to-b from-[#6b4a16]/95 to-[#2a1c08]/95':'border-gold-800 bg-gradient-to-b from-[#3d2c12]/92 to-[#170f05]/92'}`}>
    <img src={icon} alt="" className="h-7 w-7 lg:h-9 lg:w-9 shrink-0 object-contain"/>
    <span className="min-w-0">
      <span className="block truncate text-gold-100 tracking-wide text-[13px] lg:text-[16px] leading-tight">{label}</span>
      {sub&&<span className="block truncate text-muted text-[11px] lg:text-xs leading-tight">{sub}</span>}
    </span>
  </button>);
export function Menu({ch,onPlayPhase,onSwitchChar,onOptions,onLogout,onNav,msg}){
  const res=ch?resistances(ch):null;const def=ch?defenses(ch):null;
  const auras=ch?(ch.loadout||[]).filter(g=>auraInfo(g.active)):[];
  return <div className="fixed inset-0 h-[100dvh] overflow-hidden flex flex-col bg-[linear-gradient(rgba(4,5,9,.72),rgba(4,5,9,.93)),url(/login-bg-v3.webp)] bg-cover bg-center">
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,transparent_26%,rgba(0,0,0,.74)_100%)]"/>
    <header className="relative shrink-0 flex flex-col items-center pt-2 px-16">
      <img src="logo.webp" alt="" className="h-[clamp(44px,9dvh,84px)] w-auto max-w-[60vw] object-contain mix-blend-screen pointer-events-none"/>
      {msg&&<p className="text-gold-300 text-sm text-center max-w-[720px]">{msg}</p>}
    </header>
    <main className="relative flex-1 min-h-0 grid grid-cols-[104px_minmax(0,1fr)_104px] sm:grid-cols-[168px_minmax(0,1fr)_168px] lg:grid-cols-[264px_minmax(0,1fr)_264px] gap-2 lg:gap-5 px-2 lg:px-6 pb-3">
      {/* esquerda */}
      <nav className="min-w-0 flex flex-col justify-center gap-2 lg:gap-3 py-1">
        <NavBtn icon="/sprites/item-belt.webp" label="Baú e inventário" sub="equipamento e loot" onClick={()=>onNav('hideout')}/>
        <NavBtn icon="/sprites/orb-vaal.webp" label="Árvore de passivas" sub={ch?`${E.pointsFree(ch)} pts livres`:''} onClick={()=>onNav('tree')}/>
        <NavBtn icon="/sprites/orb-chromatic.webp" label="Gemas" sub={ch?`${ch.loadout.length} ativas no gear`:''} onClick={()=>onNav('loadout')}/>
        <NavBtn icon="/sprites/item-amulet.webp" label="Personagem" sub="ofensa, defesa e DPS por skill" onClick={()=>onNav('sheet')}/>
        <NavBtn icon="/sprites/item-helmet.webp" accent={!!ch&&!ch.asc&&(ch.ascPoints||0)>=2}
          label={ch?.asc?ch.asc:'Ascendência'}
          sub={ch?(ch.asc?`${E.ascPointsFree(ch)} pts livres · ${ch.ascPoints}/8`:(ch.ascPoints||0)>=2?'escolher no altar!':'pelo Labirinto'):''}
          onClick={()=>onNav('ascension')}/>
      </nav>
      {/* centro: personagem */}
      <section className="min-w-0 min-h-0 flex flex-col items-center">
        {ch?<>
          <h1 className="shrink-0 max-w-full truncate text-[clamp(22px,4.2dvh,40px)] leading-tight text-gold-200 tracking-[.14em] text-center [text-shadow:0_3px_10px_#000,0_0_26px_rgba(217,185,106,.35)]">{ch.name}</h1>
          <p className="shrink-0 text-[#d8c9a3] tracking-[.22em] text-[clamp(10px,1.7dvh,15px)] text-center [text-shadow:0_2px_5px_#000]">
            NÍVEL {ch.level} · {(ch.asc||ch.cls).toUpperCase()}{ch.asc?' · '+ch.cls.toUpperCase():''} · LIGA {E.leagueLabel(ch)}</p>
          <div className="relative flex-1 min-h-0 w-full flex items-end justify-center">
            <div className="absolute bottom-[6%] w-[420px] max-w-[86%] h-[420px] max-h-[52dvh] rounded-full bg-[radial-gradient(circle,rgba(217,185,106,.18),transparent_65%)] pointer-events-none"/>
            <img src={`/sprites/player-${ch.cls.toLowerCase()}-v5.webp`} alt={ch.cls}
              className="relative z-10 max-h-full max-w-full object-contain drop-shadow-[0_24px_28px_rgba(0,0,0,.95)]"/>
            <div className="absolute bottom-0 w-[min(380px,80%)] h-[26px] rounded-[50%] bg-[radial-gradient(ellipse,rgba(0,0,0,.88),transparent_70%)] pointer-events-none"/>
          </div>
          <div className="shrink-0 w-full max-w-[680px] px-1 text-center">
            {res&&<p className="text-[12px] lg:text-sm leading-snug" title={`Bruta: fogo ${res.raw.fire}% · gelo ${res.raw.cold}% · raio ${res.raw.lightning}% · caos ${res.raw.chaos}%${res.penalty?` — Maldição de Kitava −${res.penalty}%`:''} · cap ${res.cap}%`}>
              <span className="text-muted tracking-[.15em] text-[10px] lg:text-xs mr-1.5">RESISTÊNCIAS</span>
              {[['🔥 Fogo',res.eff.fire,'#ff8a3c'],['❄ Gelo',res.eff.cold,'#7fd8ff'],['⚡ Raio',res.eff.lightning,'#a8d8ff'],['☠ Caos',res.eff.chaos,'#b78bff']].map(([label,v,color])=>(
                <span key={label} className="mx-1 whitespace-nowrap" style={{color}}>{label} <b className={v<0?'text-red-400':v>=75?'text-gold-300':''}>{v}%</b></span>))}
              {res.penalty>0&&<span className="block text-red-400 text-[11px] lg:text-xs">☠ Maldição de Kitava −{res.penalty}% em todas as resistências (já aplicada acima)</span>}
            </p>}
            {def&&<p className="mt-0.5 text-[12px] lg:text-sm leading-snug text-muted" title="Armadura: redução = armadura/(armadura+5×dano físico), cap 90% · Evasão vs precisão · Bloqueio cap 75% · ES absorve antes da vida (caos ignora)">
              <span className="tracking-[.15em] text-[10px] lg:text-xs mr-1.5">DEFESAS</span>
              <span className="whitespace-nowrap">🛡 Armadura <b className="text-parchment">{def.armor}</b></span> ·{' '}
              <span className="whitespace-nowrap">💨 Evasão <b className="text-parchment">{def.evasion}</b></span> ·{' '}
              <span className="whitespace-nowrap">⛨ Bloqueio <b className="text-parchment">{def.block}%</b></span>
              {def.es>0&&<> · <span className="whitespace-nowrap text-[#8cdcff]">Escudo de Energia <b>{def.es}</b></span></>}
              {' '}· <span className="whitespace-nowrap">✦ Crítico <b className="text-parchment">{def.critChance.toFixed(1)}%</b> ×{def.critMulti}%</span>
            </p>}
            {auras.length>0&&<p className="mt-0.5 text-[11px] lg:text-[13px] text-gold-200 truncate" title="Auras soquetadas reservam mana na run">
              ✦ Auras: {auras.map(g=>`${g.active} (${auraInfo(g.active).reserve}%)`).join(' · ')}</p>}
          </div>
          <PoeButton big onClick={onPlayPhase}
            className="shrink-0 mt-2 !h-14 !px-12 lg:!px-20 !py-0 !text-xl lg:!text-2xl !border-gold-300 bg-gradient-to-b from-[#b97a24] via-[#7a4a10] to-[#3d2408] shadow-glow">
            ▶ &nbsp;JOGAR</PoeButton>
          <p className="shrink-0 mt-1 text-muted text-[11px] lg:text-xs tracking-[.2em]">ESCOLHER A FASE</p>
        </>:<p className="text-muted mt-10">Nenhum personagem selecionado.</p>}
      </section>
      {/* direita */}
      <nav className="min-w-0 flex flex-col justify-center gap-2 lg:gap-3 py-1">
        <NavBtn icon="/sprites/maps/academy-map.png" label="Atlas" sub={ch&&mapsUnlocked(ch)?`${ch.atlas?.allocated?.length||0}/${ch.atlas?.points||0} pontos · ◆ ${ch.atlas?.socketedVoidstones?.length||0}/4 voidstones`:'após o Ato 10'} onClick={onPlayPhase}/>
        <NavBtn icon="/sprites/orb-chaos.webp" label="Mercador" sub="vender e comprar" onClick={()=>onNav('merchant')}/>
        <NavBtn icon="/sprites/item-weapon.webp" label="Kingsmarch" accent={!!ch?.kingsmarch?.ship&&ch.kingsmarch.ship.runsLeft===0}
          sub={ch&&E.kingsmarchUnlocked(ch)?`🪙 ${(ch.kingsmarch?.gold||0).toLocaleString('pt-BR')} ouro${ch.kingsmarch?.ship?(ch.kingsmarch.ship.runsLeft>0?' · ⛵ volta em '+ch.kingsmarch.ship.runsLeft+' run(s)':' · ⛵ BARCO ATRACOU!'):''}`:'cidade dos settlers · Ato 4'}
          onClick={()=>onNav('kingsmarch')}/>
        <NavBtn icon="/sprites/orb-fusing.webp" label="Opções" sub="gráficos, som, atalhos" onClick={onOptions}/>
        <NavBtn icon="/sprites/item-boots.webp" label="Trocar personagem" sub="voltar à seleção" onClick={onSwitchChar}/>
        <button onClick={onLogout} className="text-muted hover:text-gold-200 text-xs lg:text-sm tracking-widest py-1">SAIR DA CONTA</button>
      </nav>
    </main>
  </div>;
}
/* ===== ESCOLHER FASE: atos, mapas, labirinto, panteão e atlas ===== */
const PhaseSection=({title,children})=>(
  <section className="min-w-0 border border-gold-900 bg-black/50 p-3 lg:p-4">
    <h2 className="text-gold-300 tracking-[.2em] text-sm lg:text-base text-center">{title}</h2>
    {children}
  </section>);
export function PhaseSelect({ch,onStart,refresh}){
  const [,forceMenu]=useState(0);const [pantheonMsg,setPantheonMsg]=useState('');const save=E.getSave();
  const [sel,setSel]=useState(()=>mapsUnlocked(ch)?{kind:'map',tier:1}:{kind:'act',act:Math.min(10,ch?.actUnlocked||1)});
  const [atlasView,setAtlasView]=useState({x:0,y:0,k:1});
  const [atlasDrag,setAtlasDrag]=useState(null);
  const [atlasSel,setAtlasSel]=useState(null);
  const [atlasSearch,setAtlasSearch]=useState('');
  const [delveDepth,setDelveDepth]=useState(()=>ch?.delve?.depth||1);
  if(!ch)return null;
  const summary=sel.kind==='act'?`Ato ${sel.act} — ${actInfo(sel.act).name} · boss ${actInfo(sel.act).boss}`
    :sel.kind==='map'?`Mapa Tier ${sel.tier} · monstros nível ${67+sel.tier}`
    :sel.kind==='delve'?`⛏ Mina de Azurita · prof. ${sel.depth} · ${E.delveNodeForDepth(sel.depth).name} · monstros nível ${E.delveMonsterLevel(sel.depth)} · custo ${E.delveSulphiteCost(sel.depth)} enxofre`
    :sel.kind==='invitation'?`☾ Convite da Maven · ${(ch.atlas?.witnesses||[]).map(w=>w.name).join(' · ')}`
    :sel.kind==='temple'?`🌀 Templo de Atzoatl · ${E.templePlan(ch.temple).rooms.map(r=>r.icon+' '+r.name+' '+'I II III'.split(' ')[r.tier-1]).join(' → ')} → Omnitector · monstros nível ${E.templeMonsterLevel(ch.temple)}`
    :sel.kind==='heistrun'?(()=>{const c=(ch.heist?.contracts||[]).find(x=>x.id===sel.contractId);
        const r=E.ROGUE_MAP[sel.rogueId];
        return c?`🔓 ${c.name} com ${r?r.name:'?'} (${E.SPECIALTIES[c.specialty].label}) · alvo ${E.HEIST_TARGET_MAP[c.target].icon} ${E.HEIST_TARGET_MAP[c.target].name} · monstros nível ${c.monsterLevel}`:'🔓 Contrato de Heist';})()
    :sel.kind==='pinnacle'?(()=>{const d=E.PINNACLE_MAP[sel.pinnacleId];return d?`${d.icon} ${d.name} · degrau ${d.rung}/5 · ${d.arena} · monstros nível ${d.monsterLevel} · convite consome os fragmentos ao entrar`:'☠ Pinnacle';})()
    :sel.kind==='sanctum'?`🏛 Forbidden Sanctum · ${E.SANCTUM_FLOORS} andares × ${E.SANCTUM_ROOMS_PER_FLOOR} salas + Lycia · monstros nível ${E.sanctumMonsterLevel(ch)} · resolve ${E.resolveMaxFor(E.relicFx(ch.sanctum))}`
    :`Labirinto ${LABS[sel.lab].name} · Izaro`;
  const startBlocked=(sel.kind==='delve'&&(ch.delve?.sulphite||0)<E.delveSulphiteCost(sel.depth))
    ||(sel.kind==='invitation'&&!E.invitationReady(ch.atlas))
    ||(sel.kind==='temple'&&!E.templeReady(ch.temple))
    ||(sel.kind==='heistrun'&&(()=>{const c=(ch.heist?.contracts||[]).find(x=>x.id===sel.contractId);
        return !c||!E.canRunContract(ch.heist,c,sel.rogueId).ok;})())
    ||(sel.kind==='pinnacle'&&!E.pinnacleStatus(save.shared,ch,sel.pinnacleId).ok)
    ||(sel.kind==='sanctum'&&(!E.sanctumUnlocked(ch)
        ||((ch.sanctum?.entered||0)>0&&E.currencyTotal(save.shared,ch,'Forbidden Tome')<1)));
  return <div className="fixed inset-0 h-[100dvh] overflow-y-auto bg-[linear-gradient(rgba(4,5,9,.78),rgba(4,5,9,.94)),url(/login-bg-v3.webp)] bg-cover bg-center">
    <div className="mx-auto w-full max-w-[1240px] px-3 lg:px-6 pt-[76px] pb-28">
      <header className="text-center">
        <Plaque>ESCOLHER FASE</Plaque>
        <p className="mt-2 text-muted text-sm max-w-[680px] mx-auto">Sobreviva à horda. Todo o loot cai no <b className="text-gold-300">inventário</b> — você decide depositar no baú ou vender. Você entra com <b className="text-gold-300">todas as gemas soquetadas no gear</b> — quem manda é soquete e link, como no PoE.</p>
        <p className="mt-1 text-[#d8c9a3]">{ch.name} · {ch.asc||ch.cls} · nível {ch.level}</p>
      </header>
      <div className="mt-4 grid lg:grid-cols-2 gap-3 lg:gap-4 items-start">
        <div className="min-w-0 flex flex-col gap-3 lg:gap-4">
          <PhaseSection title="CAMPANHA — ATOS">
            <div className="flex gap-1.5 justify-center flex-wrap mt-2.5">
              {ACTS.map(a=>{const locked=a.act>(ch.actUnlocked||1);const on=sel.kind==='act'&&sel.act===a.act;
                return <PoeButton key={a.act} disabled={locked} onClick={()=>setSel({kind:'act',act:a.act})}
                  title={locked?'Vença o boss do Ato '+(a.act-1)+' pra liberar':a.name+' · boss '+a.boss}
                  className={locked?'opacity-35 grayscale':on?'!border-white':'opacity-70'}>
                  {locked?'🔒 ':''}Ato {a.act}</PoeButton>;})}
            </div>
            {sel.kind==='act'&&<p className="text-muted text-sm mt-2 text-center break-words"><b className="text-gold-200">{actInfo(sel.act).name}</b> — {actInfo(sel.act).theme} · monstros nível {actInfo(sel.act).monsterLevel} · gemas até req. {actInfo(sel.act).gemCap}{sel.act>=9?' · Vaal e transfiguradas possíveis':sel.act===8?' · gemas Vaal possíveis':''} · boss: <b className="text-gold-200">{actInfo(sel.act).boss}</b></p>}
          </PhaseSection>
          <PhaseSection title="📜 QUESTS DE ATO — NPC, recompensa, waypoint">
            <div className="grid sm:grid-cols-2 gap-1.5 mt-2.5">
              {E.ACT_QUESTS.map(q=>{const st=E.questState(ch,q.act);
                return <button key={q.act} disabled={st!=='claimable'}
                  title={st==='done'?'Recompensa coletada · waypoint '+q.waypoint:st==='claimable'?'Coletar com '+q.npc:'Vença o boss do Ato '+q.act}
                  onClick={()=>{const r=E.claimActQuest(ch,q.act);setPantheonMsg(r.msg);E.persist();forceMenu(x=>x+1);refresh&&refresh();}}
                  className={`min-w-0 border px-2.5 py-2 text-left text-[13px] ${st==='claimable'?'border-gold-400 text-parchment bg-[#3a2a10] hover:border-white':st==='done'?'border-[#3a5a3a] text-[#a8d8a8] opacity-80':'border-[#2a2114] text-muted opacity-50'}`}>
                  {st==='done'?'✓ ':st==='claimable'?'📜 ':'🔒 '}<b>{q.npc}</b> — {q.name} (Ato {q.act})
                  <span className="block text-[12px] text-muted break-words">{q.label} · waypoint {q.waypoint}</span></button>;})}
            </div>
            {(ch.waypoints||[]).length>0&&<p className="text-center text-[12px] text-muted mt-2">Waypoints abertos: {ch.waypoints.join(' · ')}</p>}
          </PhaseSection>
          <PhaseSection title="⚔ BANDITS — Ato 2">
            {(ch.actUnlocked||1)<2?<p className="text-muted text-sm mt-2 text-center">🔒 Vença o Ato 1: no Ato 2 você escolhe ajudar Alira, Kraityn ou Oak — ou matar todos. Escolha permanente.</p>
            :ch.bandit?<p className="text-center text-sm mt-2" style={{color:E.BANDIT_MAP[ch.bandit]?.color}}>{E.BANDIT_MAP[ch.bandit]?.icon} <b>{E.BANDIT_MAP[ch.bandit]?.name}</b> — {E.BANDIT_MAP[ch.bandit]?.desc} <span className="text-muted">(permanente)</span></p>
            :<div className="grid sm:grid-cols-2 gap-1.5 mt-2.5">{E.BANDITS.map(b=>(
              <button key={b.id} title="Escolha permanente"
                onClick={()=>{const r=E.chooseBandit(ch,b.id);setPantheonMsg(r.msg);E.persist();forceMenu(x=>x+1);refresh&&refresh();}}
                className="min-w-0 border border-gold-900 bg-black/55 px-2.5 py-2 text-left hover:border-gold-400">
                <span style={{color:b.color}}>{b.icon} <b>{b.name}</b></span>
                <span className="block text-[12px] text-muted break-words">{b.desc}</span></button>))}</div>}
            {pantheonMsg&&<p className="text-center text-sm text-gold-200 mt-1.5">{pantheonMsg}</p>}
          </PhaseSection>
          <PhaseSection title="MAPAS">
            {mapsUnlocked(ch)?<>
              <div className="flex gap-1.5 justify-center flex-wrap mt-2.5">
                {Array.from({length:16},(_,i)=>i+1).map(t=>{const locked=t>(ch.mapTierUnlocked||1);const on=sel.kind==='map'&&sel.tier===t;
                  const count=(save.shared.maps||[]).filter(m=>m.tier===t).length+(ch.inventory||[]).filter(e=>e.kind==='map'&&e.map.tier===t).length;
                  return <PoeButton key={t} disabled={locked} onClick={()=>setSel({kind:'map',tier:t})}
                    title={locked?'Vença o chefe do mapa Tier '+(t-1)+' pra liberar':`Mapa Tier ${t} · monstros nível ${67+t} · ${count} item(ns) no inventário/baú`}
                    className={locked?'opacity-35 grayscale':on?'!border-white':'opacity-70'}>{locked?'🔒 ':''}T{t}{count?` ×${count}`:''}</PoeButton>;})}
              </div>
              {sel.kind==='map'&&<div className="mt-2 min-w-0">
                <p className="text-muted text-sm text-center"><img src="/sprites/maps/academy-map.png" alt="" className="inline h-6 align-[-4px] mr-1"/><b className="text-gold-200">Mapa Tier {sel.tier}</b> · monstros nível {67+sel.tier} · o item de mapa é <b>consumido</b> ao entrar</p>
                <div className="flex flex-col gap-1.5 mt-2 max-h-[220px] overflow-y-auto">
                  {[...(ch.inventory||[]).filter(e=>e.kind==='map').map(e=>e.map),...(save.shared.maps||[])]
                    .filter((m,i,a)=>m.tier===sel.tier&&a.findIndex(x=>x.id===m.id)===i).map(m=>(
                    <button key={m.id} onClick={()=>setSel({kind:'map',tier:m.tier,mapId:m.id})}
                      className={`min-w-0 border-2 px-3 py-2 text-left bg-black/55 ${m.blighted?'!border-[#9fe870]':rarityBorder(m.rarity)} ${sel.mapId===m.id?'!border-white':'hover:!border-gold-600'}`}>
                      <span className={m.blighted?'text-[#c9f27a]':m.rarity==='rare'?'text-[#f3d27a]':m.rarity==='magic'?'text-[#7fb2ff]':'text-parchment'}>{m.blighted?'🍄 ':''}{m.name} ({m.rarity})</span>
                      <span className="text-muted text-sm"> · quantidade +{m.quantity||0}% · raridade +{m.rarityBonus||0}%</span>
                      {m.blighted&&<span className="block text-[13px] text-[#c9f27a] break-words">Defesa da bomba de Cassia: 6 ondas pelas veias, torres com recurso da praga, recompensa ×3 (óleos + baús). Vencer banca 100% como chefe; bomba caída banca 75%.</span>}
                      {mapModLabels(m).length?<span className="block text-[13px] text-[#e8a49a] break-words">{mapModLabels(m).join(' · ')}</span>
                        :<span className="block text-[13px] text-muted">Sem modificadores (mapa branco)</span>}
                    </button>))}
                  {!([...(ch.inventory||[]).filter(e=>e.kind==='map').map(e=>e.map),...(save.shared.maps||[])]).some(m=>m.tier===sel.tier)&&
                    <p className="text-muted text-sm text-center">Nenhum item de mapa Tier {sel.tier} no inventário/baú — dropa de elite/chefe de mapa e vende no mercador. Sem item, entra mapa branco.</p>}
                </div>
              </div>}
            </>:<p className="text-muted text-sm mt-2 text-center">🔒 Mapas Tier 1–16 liberam após vencer o Ato 10 ({actInfo(10).boss}).</p>}
          </PhaseSection>
        </div>
        <div className="min-w-0 flex flex-col gap-3 lg:gap-4">
          <PhaseSection title="⛏ MINA DE AZURITA — Delve do Niko">
            {E.delveUnlocked(ch)?(()=>{const d=ch.delve||{depth:1,bestDepth:0,sulphite:0,upgrades:{}};
              const depth=Math.min(Math.max(1,delveDepth),d.depth||1);
              const node=E.delveNodeForDepth(depth);
              const cost=E.delveSulphiteCost(depth);
              const cap=E.delveSulphiteCap(d.upgrades);
              const azurite=E.currencyTotal(save.shared,ch,'Azurite');
              const refreshAll=()=>{E.persist();forceMenu(x=>x+1);refresh&&refresh();};
              return <>
              <p className="text-muted text-sm mt-1 text-center break-words">
                O carrinho segue o trilho no escuro — fique na luz dele (a escuridão empilha degeneração),
                jogue <b className="text-[#a8e6ff]">flare com G</b> e abra o baú do nó:
                fósseis, resonadores e azurita. Enxofre paga cada descida e enche em chefe/elite de mapa e na veia de azurita.</p>
              <div className="flex items-center justify-center gap-2 mt-2.5 flex-wrap">
                <PoeButton disabled={depth<=1} onClick={()=>setDelveDepth(depth-1)}>− prof.</PoeButton>
                <span className="text-center min-w-[190px]">
                  <b className="text-[#a8e6ff] text-lg">Profundidade {depth}</b>
                  <span className="block text-[12px] text-muted">melhor {d.bestDepth||0} · próxima desbloqueada {d.depth||1} · {d.nodesCompleted||0} nós completos</span>
                </span>
                <PoeButton disabled={depth>=(d.depth||1)} onClick={()=>setDelveDepth(depth+1)}>＋ prof.</PoeButton>
              </div>
              <div className="border border-[#2a4a5a] bg-black/50 px-3 py-2 mt-2 text-center">
                <span style={{color:node.color}}>{node.icon} <b>{node.name}</b></span>
                <span className="text-muted text-sm"> · {node.desc} · monstros nível {node.monsterLevel}
                {node.guardian?' · ⚠ GUARDIÃO DA MINA neste nó':''}</span>
                <span className="block text-sm mt-1">⛽ Enxofre <b className={(d.sulphite||0)>=cost?'text-gold-200':'text-red-300'}>{d.sulphite||0}/{cap}</b>
                  <span className="text-muted"> · custo desta descida {cost}</span>
                  <span className="text-muted"> · ⛏ azurita {azurite}</span></span>
                <span className="block h-[9px] mt-1.5 bg-black/80 border border-[#2a4a5a] relative max-w-[420px] mx-auto">
                  <span className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#2a6a8a] to-[#7fd8ff]"
                    style={{width:Math.min(100,(d.sulphite||0)/cap*100)+'%'}}/></span>
              </div>
              <div className="text-center mt-2">
                <PoeButton disabled={(d.sulphite||0)<cost}
                  title={(d.sulphite||0)<cost?'Enxofre insuficiente — chefe/elite de mapa e veia de azurita enchem o tanque':'Selecionar a mina na barra de baixo'}
                  onClick={()=>setSel({kind:'delve',depth})}
                  className={sel.kind==='delve'&&sel.depth===depth?'!border-white':''}>
                  ⛏ Descer à prof. {depth} ({cost} enxofre)
                </PoeButton>
                {sel.kind==='delve'&&<p className="text-[12px] text-[#a8e6ff] mt-1">Selecionado na barra de baixo — o enxofre é gasto ao entrar.</p>}
              </div>
              <h3 className="text-gold-300 text-sm tracking-widest text-center mt-3">UPGRADES DO NIKO (azurita)</h3>
              <div className="grid sm:grid-cols-2 gap-1.5 mt-1.5">
                {E.DELVE_UPGRADES.map(u=>{const level=(d.upgrades&&d.upgrades[u.id])||0;
                  const price=E.delveUpgradeCost(level);
                  const maxed=level>=u.max;
                  return <button key={u.id} disabled={maxed||azurite<price}
                    title={u.desc}
                    onClick={()=>{const r=E.buyDelveUpgrade(save.shared,ch,u.id);
                      setPantheonMsg(r.msg);refreshAll();}}
                    className={`min-w-0 border px-2.5 py-2 text-left text-[13px] ${maxed?'border-[#3a5a3a] text-[#a8d8a8]':azurite>=price?'border-[#2a6a8a] text-parchment bg-black/50 hover:border-[#7fd8ff]':'border-[#2a2114] text-muted opacity-55'}`}>
                    {u.icon} <b>{u.name}</b> <span className="text-muted">nv.{level}/{u.max}</span>
                    <span className="block text-[12px] text-muted break-words">{u.desc}</span>
                    <span className="block text-[12px] text-[#a8e6ff]">{maxed?'nível máximo':'⛏ '+price+' azurita'}</span>
                  </button>;})}
              </div>
              </>;})()
            :<p className="text-muted text-sm mt-2 text-center">🔒 Niko libera a Mina de Azurita no Ato 4 (vença o Ato 3). A veia de azurita dos atos/mapas já alimenta o tanque de enxofre.</p>}
          </PhaseSection>
          <PhaseSection title="🏛 LABIRINTO — ascendência">
            <div className="flex gap-1.5 justify-center flex-wrap mt-2.5">
              {LABS.map((l,i)=>{const locked=!labUnlocked(ch,i);const done=(ch.labDone||[])[i];
                const on=sel.kind==='lab'&&sel.lab===i;
                return <PoeButton key={l.id} disabled={locked} onClick={()=>setSel({kind:'lab',lab:i})}
                  title={locked?l.desc:`${l.desc} · monstros nível ${l.monsterLevel} · boss Izaro`}
                  className={locked?'opacity-35 grayscale':on?'!border-white':'opacity-80'}>
                  {locked?'🔒 ':done?'✓ ':''}{l.name}</PoeButton>;})}
            </div>
            {sel.kind==='lab'&&<p className="text-muted text-sm mt-2 text-center break-words"><b className="text-gold-200">Labirinto {LABS[sel.lab].name}</b> — {LABS[sel.lab].desc} · monstros nível {LABS[sel.lab].monsterLevel} · armadilhas ⚙ e Izaro no fim · pontos atuais {ch.ascPoints||0}/8</p>}
          </PhaseSection>
          {E.activeProphecy(ch)&&<p className="text-center text-sm mt-2" style={{color:E.activeProphecy(ch).color}}>
            🔮 Profecia selada: {E.activeProphecy(ch).icon} <b>{E.activeProphecy(ch).name}</b> — {E.activeProphecy(ch).desc} (vale pra próxima run)</p>}
          <PhaseSection title="✦ PANTEÃO">
            {pantheonMsg&&<p className="text-center text-sm text-gold-200 mt-1">{pantheonMsg}</p>}
            <div className="grid sm:grid-cols-2 gap-2 mt-2.5 text-left">
              {[['major','Deus maior'],['minor','Deus menor']].map(([kind,label])=>(
                <div key={kind} className="min-w-0 border border-gold-900 bg-black/45 p-2">
                  <p className="text-[12px] tracking-[.18em] text-muted text-center">{label.toUpperCase()}</p>
                  <div className="flex flex-col gap-1 mt-1">
                    {PANTHEON.filter(g=>g.kind===kind).map(g=>{const un=pantheonUnlocked(ch,g);
                      const on=ch.pantheon?.[kind]===g.id;
                      const up=E.pantheonUpgradeOf(g.id),upgraded=E.pantheonUpgraded(ch,g.id);
                      const vessels=E.currencyTotal(save.shared,ch,'Divine Vessel');
                      return <div key={g.id} className="min-w-0">
                      <button disabled={!un} title={un?g.desc:g.unlock}
                        onClick={()=>{ch.pantheon=ch.pantheon||{};ch.pantheon[kind]=on?null:g.id;E.persist();forceMenu(x=>x+1);refresh&&refresh();}}
                        className={`w-full min-w-0 border px-2 py-1 text-left text-[13px] ${on?'border-gold-300 text-gold-200 bg-[#4a3418]':un?'border-gold-900 text-parchment hover:border-gold-500':'border-[#2a2114] text-muted opacity-45'}`}>
                        {un?(on?'◆ ':'◇ '):'🔒 '}<b>{g.name}</b>{upgraded?' 🏺':''}<span className="block text-[12px] text-muted break-words">{un?g.desc:g.unlock}</span>
                        {un&&up&&<span className="block text-[11px] break-words" style={{color:upgraded?'#f3d27a':'#8a7a5a'}}>{upgraded?'🏺 alma capturada — ':''}{up.desc}</span>}
                      </button>
                      {un&&!upgraded&&<button disabled={vessels<1} title="Divine Vessel cai do boss de mapa"
                        onClick={()=>{const r=E.upgradePantheon(save.shared,ch,g.id);setPantheonMsg(r.msg);E.persist();forceMenu(x=>x+1);refresh&&refresh();}}
                        className={`w-full border px-2 py-0.5 text-[11px] ${vessels>=1?'border-gold-500 text-gold-100 bg-black/60':'border-gold-900 text-muted opacity-55'}`}>
                        🏺 Capturar alma · Divine Vessel ×1 (você tem {vessels})</button>}
                      </div>;})}
                  </div>
                </div>))}
            </div>
          </PhaseSection>
        </div>
      </div>
      <div className="mt-3 lg:mt-4 grid lg:grid-cols-2 gap-3 lg:gap-4 items-start">
          <PhaseSection title="🌀 TEMPLO DE ATZOATL — Incursion da Alva">
            {E.templeUnlocked(ch)?(()=>{const t=E.normalizeTempleState(ch.temple);
              const plan=E.templePlan(t);
              const refreshAll=()=>{E.persist();forceMenu(x=>x+1);refresh&&refresh();};
              return <>
              <p className="text-muted text-sm mt-1 text-center break-words">
                Mate o arquiteto do <b className="text-[#ffb03c]">portal da Alva</b> (atos 5+/mapas) pra bancar
                <b className="text-[#ffb03c]"> carga de incursão</b> e gaste aqui: <b>melhorar</b> a sala (tier I→III,
                recompensa e arquiteto maiores) ou <b>trocar</b> o tipo dela (volta pro tier I).
                Com <b className="text-gold-200">{E.TEMPLE_INCURSIONS_NEEDED} mudanças</b>, o templo libera:
                6 salas em sequência + o Omnitector. O templo é consumido ao entrar.</p>
              <p className="text-center text-sm mt-2">
                <span className="text-[#ffb03c]">🌀 Cargas bancadas: <b>{t.charges}</b></span>
                <span className="text-muted"> · mudanças {Math.min(t.changes,E.TEMPLE_INCURSIONS_NEEDED)}/{E.TEMPLE_INCURSIONS_NEEDED}</span>
                <span className="text-muted"> · monstros nível {plan.monsterLevel} (média das incursões)</span>
                <span className="text-muted"> · templos completos {t.templesCompleted}</span></p>
              <span className="block h-[9px] mt-1.5 bg-black/80 border border-[#5a3a14] relative max-w-[420px] mx-auto">
                <span className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#8a5a14] to-[#ffb03c]"
                  style={{width:Math.min(100,t.changes/E.TEMPLE_INCURSIONS_NEEDED*100)+'%'}}/></span>
              <div className="grid sm:grid-cols-2 gap-1.5 mt-2.5">
                {plan.rooms.map((room,i)=>{const offers=E.templeSwapOffers(t,i);
                  return <div key={i} className="min-w-0 border bg-black/50 px-2.5 py-2"
                    style={{borderColor:room.color}}>
                    <span style={{color:room.color}}>{room.icon} <b>{i+1}. {room.name}</b>
                      <span className="text-gold-200"> {'I II III'.split(' ')[room.tier-1]}</span></span>
                    <span className="block text-[12px] text-muted break-words">{room.desc} · arquiteto: {room.architect} ({room.skill})</span>
                    <span className="flex gap-1 flex-wrap mt-1.5">
                      <button disabled={t.charges<1||room.tier>=3}
                        title={room.tier>=3?'Tier máximo':t.charges<1?'Sem carga de incursão':'Gastar 1 carga: tier '+(room.tier+1)}
                        onClick={()=>{const r=E.changeTempleRoom(ch,i,'upgrade');setPantheonMsg(r.msg);refreshAll();}}
                        className={`border px-2 py-1 text-[12px] ${t.charges>=1&&room.tier<3?'border-[#ffb03c] text-[#ffd9a8] bg-black/60 hover:!border-white':'border-gold-900 text-muted opacity-50'}`}>
                        ⬆ Melhorar{room.tier<3?' pra '+'I II III'.split(' ')[room.tier]:' (máx)'}</button>
                      {offers.map(id=>{const o=E.TEMPLE_ROOM_MAP[id];
                        return <button key={id} disabled={t.charges<1}
                          title={t.charges<1?'Sem carga de incursão':o.desc+' (trocar volta pro tier I)'}
                          onClick={()=>{const r=E.changeTempleRoom(ch,i,'swap',id);setPantheonMsg(r.msg);refreshAll();}}
                          className={`border px-2 py-1 text-[12px] ${t.charges>=1?'bg-black/60 text-parchment hover:!border-white':'border-gold-900 text-muted opacity-50'}`}
                          style={t.charges>=1?{borderColor:o.color}:{}}>
                          ⇄ {o.icon} {o.name}</button>;})}
                    </span>
                  </div>;})}
              </div>
              <div className="text-center mt-2.5">
                <PoeButton disabled={!E.templeReady(t)}
                  title={E.templeReady(t)?'Selecionar o templo na barra de baixo (consumido ao entrar)':'Faltam '+(E.TEMPLE_INCURSIONS_NEEDED-t.changes)+' mudança(s) de sala'}
                  onClick={()=>setSel({kind:'temple'})}
                  className={sel.kind==='temple'?'!border-white':''}>
                  🌀 Entrar no Templo {E.templeReady(t)?'(pronto!)':'('+Math.min(t.changes,E.TEMPLE_INCURSIONS_NEEDED)+'/'+E.TEMPLE_INCURSIONS_NEEDED+')'}
                </PoeButton>
                {sel.kind==='temple'&&<p className="text-[12px] text-[#ffb03c] mt-1">Selecionado na barra de baixo — salas na ordem acima, Omnitector no fim.</p>}
              </div>
              </>;})()
            :<p className="text-muted text-sm mt-2 text-center">🔒 Alva libera as incursões no Ato 5 (vença o Ato 4). O portal dela nas runs banca cargas pra moldar o templo.</p>}
          </PhaseSection>
          <PhaseSection title="🔓 ROGUE HARBOUR — Heist">
            {E.heistUnlocked(ch)?(()=>{const h=E.normalizeHeistState(ch.heist);
              const markers=E.currencyTotal(save.shared,ch,"Rogue's Marker");
              const refreshAll=()=>{E.persist();forceMenu(x=>x+1);refresh&&refresh();};
              const selContract=sel.kind==='heistrun'
                ?h.contracts.find(c=>c.id===sel.contractId):null;
              return <>
              <p className="text-muted text-sm mt-1 text-center break-words">
                Contrato + ladino da <b className="text-[#c9a0ff]">especialidade certa</b>: atravesse as portas
                (ele abre), pegue o <b className="text-gold-200">alvo</b> no fim do corredor e fuja pro portal.
                Kills, tempo e portas sobem o <b className="text-[#ff8aa0]">alarme</b> — em 100% (ou ao pegar o alvo)
                o lockdown cronometra a fuga. Contratos dropam de elite/chefe e do baú de Heist, ou compram com markers.</p>
              <p className="text-center text-sm mt-2">
                <span className="text-[#c9a0ff]">◎ Rogue's Markers: <b>{markers}</b></span>
                <span className="text-muted"> · contratos {h.contracts.length}/{E.HEIST_MAX_CONTRACTS}</span>
                <span className="text-muted"> · completos {h.completed} · falhos {h.failed}</span></p>
              <div className="flex flex-col gap-1.5 mt-2.5">
                {h.contracts.map(c=>{const target=E.HEIST_TARGET_MAP[c.target];
                  const spec=E.SPECIALTIES[c.specialty];
                  const on=sel.kind==='heistrun'&&sel.contractId===c.id;
                  const rogue=E.ROGUES.find(r=>r.specialty===c.specialty);
                  const can=rogue&&E.canRunContract(h,c,rogue.id).ok;
                  return <button key={c.id}
                    title={can?'Selecionar contrato + '+rogue.name:'Precisa de '+spec.label+' nível '+c.reqLevel}
                    onClick={()=>setSel({kind:'heistrun',contractId:c.id,rogueId:rogue?rogue.id:null})}
                    className={`min-w-0 border-2 px-3 py-2 text-left bg-black/55 ${on?'!border-white':can?'border-[#5a4a7a] hover:!border-[#c9a0ff]':'border-[#2a2114] opacity-70'}`}>
                    <span className="text-parchment">🔓 <b>{c.name}</b></span>
                    <span className="block text-[13px] break-words">
                      <span style={{color:target.color}}>{target.icon} {target.name}</span>
                      <span className="text-muted"> · {target.desc}</span></span>
                    <span className="block text-[12px] text-muted break-words">
                      pede <span style={{color:spec.color}}>{spec.icon} {spec.label} nível {c.reqLevel}</span>
                      {rogue?' ('+rogue.name+' nv.'+(h.rogues[rogue.id]?.level||1)+')':''}
                      {' '}· monstros nível {c.monsterLevel} · alarme ×{c.alertMul}
                      {can?'':' · 🔒 ladino ainda não alcança'}</span>
                  </button>;})}
                {!h.contracts.length&&<p className="text-muted text-sm text-center">Nenhum contrato — compre um abaixo ou cace elite/chefe (atos 4+/mapas).</p>}
              </div>
              <div className="text-center mt-2">
                <PoeButton disabled={h.contracts.length>=E.HEIST_MAX_CONTRACTS}
                  title="Contrato aleatório do seu nível de progresso, pago em Rogue's Markers"
                  onClick={()=>{const r=E.buyContract(save.shared,ch);setPantheonMsg(r.msg);refreshAll();}}>
                  🔓 Comprar contrato (markers)
                </PoeButton>
              </div>
              <h3 className="text-gold-300 text-sm tracking-widest text-center mt-3">LADINOS — especialidade e nível</h3>
              <div className="grid sm:grid-cols-2 gap-1.5 mt-1.5">
                {E.ROGUES.map(r=>{const st=h.rogues[r.id]||{level:1,xp:0};
                  const spec=E.SPECIALTIES[r.specialty];
                  const on=sel.kind==='heistrun'&&sel.rogueId===r.id;
                  const fits=selContract&&selContract.specialty===r.specialty;
                  return <button key={r.id}
                    title={spec.perk+(selContract?(fits?' · encaixa no contrato selecionado':' · não encaixa no contrato selecionado'):' · selecione um contrato primeiro')}
                    onClick={()=>{if(selContract)setSel({kind:'heistrun',contractId:selContract.id,rogueId:r.id});}}
                    className={`min-w-0 border px-2.5 py-2 text-left text-[13px] bg-black/50 ${on?'!border-white':fits?'border-[#c9a0ff]':'border-gold-900'}`}>
                    <span style={{color:r.color}}>{spec.icon} <b>{r.name}</b></span>
                    <span className="text-muted"> · {spec.label} nv.{st.level}</span>
                    <span className="block text-[12px] text-muted break-words">{r.desc} {spec.perk}.</span>
                    <span className="block h-[6px] mt-1 bg-black/80 border border-[#3a2a4a] relative">
                      <span className="absolute inset-y-0 left-0" style={{width:Math.min(100,st.xp/E.rogueXpNext(st.level)*100)+'%',background:r.color}}/></span>
                    <span className="block text-[11px] text-muted">XP {st.xp}/{E.rogueXpNext(st.level)}{on?' · selecionado':''}</span>
                  </button>;})}
              </div>
              {sel.kind==='heistrun'&&<p className="text-[12px] text-[#c9a0ff] mt-1.5 text-center">Selecionado na barra de baixo — o contrato é consumido ao entrar.</p>}
              </>;})()
            :<p className="text-muted text-sm mt-2 text-center">🔒 O Rogue Harbour abre no Ato 4 (vença o Ato 3). O baú de Heist das runs já paga markers.</p>}
          </PhaseSection>
      </div>
      <div className="mt-3 lg:mt-4">
          <PhaseSection title="🏛 FORBIDDEN SANCTUM — resolve, caminho e Lycia">
            {E.sanctumUnlocked(ch)?(()=>{const sc=E.normalizeSanctumState(ch.sanctum);
              const tomes=E.currencyTotal(save.shared,ch,'Forbidden Tome');
              const firstFree=(sc.entered||0)===0;
              const fx=E.relicFx(sc);
              const refreshAll=()=>{E.persist();forceMenu(x=>x+1);refresh&&refresh();};
              return <>
              <p className="text-muted text-sm mt-1 text-center break-words">
                Roguelike dentro do roguelike: <b className="text-gold-200">{E.SANCTUM_FLOORS} andares × {E.SANCTUM_ROOMS_PER_FLOOR} salas</b> com
                <b className="text-[#ff8aa0]"> escolha de caminho</b> a cada sala (combate, guardião, tesouro, fonte,
                altar, mercador, maldição) e <b className="text-[#ff5a8a]">Lycia</b> no trono.
                O <b className="text-[#e8c9d8]">resolve</b> é um segundo HP que não regenera — dano drena ele.
                A recompensa acumula <b>pendente</b> e só banca no <b className="text-gold-200">checkpoint</b> (fim de andar)
                ou matando Lycia; resolve zerado perde tudo.</p>
              <p className="text-center text-sm mt-2">
                <span className="text-[#ff8aa0]">📕 Forbidden Tome: <b>{tomes}</b>{firstFree?' · 1ª entrada GRÁTIS':''}</span>
                <span className="text-muted"> · monstros nível {E.sanctumMonsterLevel(ch)}</span>
                <span className="text-muted"> · resolve {E.resolveMaxFor(fx)}</span>
                <span className="text-muted"> · visitas {sc.entered} · bancadas {sc.completed} · falhas {sc.failed}</span>
                <span className="text-muted"> · Lycia morta {sc.lyciaKills}× · melhor andar {sc.bestFloor||'—'}</span></p>
              <div className="flex flex-wrap gap-1.5 justify-center mt-2.5">
                {E.SANCTUM_ROOM_TYPES.map(r=>(
                  <span key={r.id} title={r.desc+' Recompensa: '+r.rewardLabel}
                    className="border px-2 py-1 text-[12px] bg-black/50"
                    style={{borderColor:r.color,color:r.color}}>
                    {r.icon} {r.name}</span>))}
              </div>
              <h3 className="text-gold-300 text-sm tracking-widest text-center mt-3">
                RELÍQUIAS — equipe até {E.RELIC_SLOTS} ({sc.equipped.length}/{E.RELIC_SLOTS}) · coleção {sc.relics.length}/{E.RELICS.length}</h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-1.5 mt-1.5">
                {E.RELICS.map(r=>{
                  const owned=sc.relics.includes(r.id);
                  const on=sc.equipped.includes(r.id);
                  return <button key={r.id} disabled={!owned}
                    title={owned?(on?'Clique pra desequipar':'Clique pra equipar'):'Dropa da Lycia e do mercador do sanctum'}
                    onClick={()=>{const res=E.toggleRelicEquip(ch.sanctum,r.id);
                      setPantheonMsg(res.msg);refreshAll();}}
                    className={`min-w-0 border px-2.5 py-2 text-left text-[13px] bg-black/50 ${on?'!border-white brightness-125':owned?'hover:!border-gold-400':'border-gold-900 opacity-45'}`}
                    style={owned?{borderColor:r.color}:{}}>
                    <span style={{color:r.color}}>{r.icon} <b>{r.name}</b></span>
                    <span className="block text-[12px] text-muted break-words">
                      {owned?r.desc:'🔒 ainda não conquistada'}{on?' · equipada':''}</span>
                  </button>;})}
              </div>
              <div className="text-center mt-2.5">
                <PoeButton disabled={!firstFree&&tomes<1}
                  title={firstFree?'Primeira entrada grátis':'Consome 1 Forbidden Tome ao entrar'}
                  onClick={()=>setSel({kind:'sanctum'})}
                  className={sel.kind==='sanctum'?'!border-white':''}>
                  🏛 Entrar no Sanctum {firstFree?'(1ª grátis)':'(📕 1 tome)'}
                </PoeButton>
                {!firstFree&&tomes<1&&<p className="text-[12px] text-[#ff8aa0] mt-1">
                  Sem Forbidden Tome — dropa de elite/chefe (Ato 8+/mapas).</p>}
                {sel.kind==='sanctum'&&<p className="text-[12px] text-[#ff8aa0] mt-1">
                  Selecionado na barra de baixo — escolha o caminho sala a sala lá dentro.</p>}
              </div>
              </>;})()
            :<p className="text-muted text-sm mt-2 text-center">🔒 O Forbidden Sanctum abre no Ato {E.SANCTUM_UNLOCK_ACT} (vença o Ato 7). Forbidden Tome dropa de elite/chefe do Ato 8+ e de mapas.</p>}
          </PhaseSection>
      </div>
      <div className="mt-3 lg:mt-4">
          <PhaseSection title="☠ PINNACLES — escada de bosses, fragmentos e convites">
            {mapsUnlocked(ch)?<>
              <p className="text-muted text-sm mt-1 text-center break-words">
                Degrau a degrau: <b className="text-gold-200">Exarch → Eater → Elder → Shaper → Maven</b>.
                Fragmento cai garantido do <b className="text-gold-200">chefe de mapa</b> no tier do degrau
                (tipo que falta pro convite) e raro de elite. Os 4 fragmentos montam o convite
                (Maven: 10 Crescent Splinters) e são <b className="text-gold-200">consumidos ao entrar</b>.
                Cada boss tem kit, fases (66%/33%) e mecânicas telegrafadas próprias;
                a 1ª kill banca a <b className="text-gold-200">voidstone</b> do degrau
                (Shaper paga unique + currency melhores) e toda kill larga o unique nomeado dele.</p>
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-2 mt-2.5">
                {E.PINNACLES.map(def=>{const st=E.pinnacleStatus(save.shared,ch,def.id);
                  const kills=E.pinnacleKills(ch.pinnacles,def.id);
                  const on=sel.kind==='pinnacle'&&sel.pinnacleId===def.id;
                  const stone=def.voidstone?E.VOIDSTONE_MAP[def.voidstone]:null;
                  const stoneOwned=stone&&(ch.atlas?.voidstones||[]).includes(stone.id);
                  return <div key={def.id}
                    className={`min-w-0 border bg-black/50 p-2.5 ${on?'!border-white':''} ${st.unlocked?'':'opacity-60'}`}
                    style={{borderColor:on?undefined:def.color}}>
                    <p className="text-sm break-words" style={{color:def.color}}>
                      {st.unlocked?def.icon:'🔒'} <b>Degrau {def.rung} · {def.name}</b>
                      <span className="text-muted"> ({def.pt})</span></p>
                    <p className="text-[12px] text-muted break-words">{def.arena} · monstros nível {def.monsterLevel}
                      {' '}· kills <b className="text-gold-200">{kills}</b>
                      {stone?<> · {stoneOwned?'◆':'◇'} {stone.name}</>:' · sem voidstone'}</p>
                    <p className="text-[12px] text-muted break-words mt-1">{def.desc}</p>
                    <p className="text-[12px] break-words mt-1" style={{color:def.color}}>
                      Fases: {def.phases.join(' → ')}</p>
                    <p className="text-[12px] text-muted break-words">
                      Mecânicas: {def.attacks.map(a=>a.name+(a.phase>1?' (F'+a.phase+')':'')).join(' · ')}</p>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {st.have.map(c=>(
                        <span key={c.name} title={c.guardian}
                          className={`border px-1.5 py-0.5 text-[11px] ${c.have>=c.count?'border-[#3a5a3a] text-[#a8d8a8]':'border-gold-900 text-muted'}`}>
                          {c.have>=c.count?'✓ ':''}{c.name} {c.have}/{c.count}</span>))}
                    </div>
                    <p className="text-[12px] text-muted break-words mt-1">
                      Unique: <span className="text-[#ffb03c]">{def.unique.name}</span>
                      {' '}· fragmentos: chefe de mapa Tier {def.minTier}+</p>
                    {!st.unlocked&&<p className="text-[12px] text-[#ffb03c] break-words mt-1">{E.pinnacleLockReason(ch,def.id)}</p>}
                    <div className="mt-2">
                      <PoeButton disabled={!st.ok} title={st.msg}
                        onClick={()=>setSel({kind:'pinnacle',pinnacleId:def.id})}
                        className={on?'!border-white':''}>
                        {def.icon} {st.ok?(on?'Convite selecionado':'Selecionar convite')
                          :st.unlocked?'Fragmentos incompletos':'Degrau trancado'}
                      </PoeButton>
                    </div>
                  </div>;})}
              </div>
              {sel.kind==='pinnacle'&&<p className="text-[12px] text-gold-200 mt-2 text-center break-words">
                {E.pinnacleStatus(save.shared,ch,sel.pinnacleId).msg} Selecione e abra o convite na barra de baixo.</p>}
            </>:<p className="text-muted text-sm mt-2 text-center">🔒 A escada pinnacle abre com os mapas, após o Ato 10. Fragmentos caem do chefe de mapa Tier 11+.</p>}
          </PhaseSection>
      </div>
      <div className="mt-3 lg:mt-4">
          <PhaseSection title="🧭 ATLAS — árvore, voidstones, favoritos e Maven">
            {mapsUnlocked(ch)?(()=>{const graph=E.atlasGraph();
              const alloc=new Set(ch.atlas?.allocated||[]);
              const byId=Object.fromEntries(graph.nodes.map(n=>[n.id,n]));
              const q=atlasSearch.trim().toLowerCase();
              const selNode=atlasSel?byId[atlasSel]:null;
              const socketed=ch.atlas?.socketedVoidstones||[];
              const witnesses=ch.atlas?.witnesses||[];
              const refreshAll=()=>{E.persist();forceMenu(x=>x+1);refresh&&refresh();};
              return <>
              <p className="text-center text-sm text-muted mt-1">
                Pontos <b className="text-gold-200">{alloc.size}/{ch.atlas?.points||0}</b> usados
                <span> · 1 por tier completado ({ch.atlas?.completedTiers?.length||0}/16)
                + 1 por tier em mapa raro ({ch.atlas?.completedRareTiers?.length||0}/16)
                + 1 por voidstone ({ch.atlas?.voidstones?.length||0}/4)</span>
                <span className="block text-[12px]">Arraste pra mover · botões +/− zoom · clique num nó pra ver/alocar · refundir folha custa Orb of Unmaking ×1 (tem {E.currencyTotal(save.shared,ch,'Orb of Unmaking')})</span></p>
              <div className="flex items-center justify-center gap-1.5 mt-2 flex-wrap">
                <input value={atlasSearch} onChange={e=>setAtlasSearch(e.target.value)}
                  placeholder="Buscar nó (ex.: quantidade, delve, maven)"
                  className="bg-black/70 border border-gold-900 px-2.5 py-1.5 text-sm text-parchment w-[280px] max-w-[80vw]"/>
                <PoeButton onClick={()=>setAtlasView(v=>({...v,k:Math.min(2.6,v.k*1.25)}))}>＋ zoom</PoeButton>
                <PoeButton onClick={()=>setAtlasView(v=>({...v,k:Math.max(0.55,v.k/1.25)}))}>− zoom</PoeButton>
                <PoeButton onClick={()=>setAtlasView({x:0,y:0,k:1})}>Centralizar</PoeButton>
              </div>
              <svg viewBox="0 0 1000 700" role="img" aria-label="Árvore do Atlas"
                className="w-full max-w-[980px] mx-auto mt-2 border border-gold-900 bg-[radial-gradient(ellipse_at_50%_50%,#1a1430_0%,#070510_62%,#030208_100%)] touch-none select-none"
                style={{height:'clamp(320px,58dvh,560px)',cursor:atlasDrag?'grabbing':'grab'}}
                onPointerDown={e=>setAtlasDrag({x:e.clientX,y:e.clientY,vx:atlasView.x,vy:atlasView.y})}
                onPointerMove={e=>{if(atlasDrag)setAtlasView(v=>({...v,
                  x:atlasDrag.vx+(e.clientX-atlasDrag.x)*1.6/v.k,
                  y:atlasDrag.vy+(e.clientY-atlasDrag.y)*1.6/v.k}));}}
                onPointerUp={()=>setAtlasDrag(null)} onPointerLeave={()=>setAtlasDrag(null)}>
                <defs>
                  <radialGradient id="atlasCore" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#3a2a5a"/><stop offset="70%" stopColor="#17102a"/>
                    <stop offset="100%" stopColor="#070510"/>
                  </radialGradient>
                </defs>
                <g transform={`translate(${500+atlasView.x} ${350+atlasView.y}) scale(${atlasView.k}) translate(-500 -350)`}>
                  {[150,235,320,405].map(r=><ellipse key={r} cx="500" cy="350" rx={r} ry={r*0.8}
                    fill="none" stroke="#3a2f18" strokeWidth="1" strokeDasharray="3 7" opacity="0.65"/>)}
                  {graph.branches.map(b=><text key={b.id} x={b.x} y={b.y} textAnchor="middle"
                    fontSize="17" fill={b.color} opacity="0.85" style={{letterSpacing:2}}>
                    {b.icon} {b.label.toUpperCase()}</text>)}
                  {graph.edges.map(ed=>{const a=byId[ed.from],b=byId[ed.to];
                    const on=alloc.has(ed.to);
                    return <line key={ed.from+ed.to} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                      stroke={on?'#e8c877':'#4d3f24'} strokeWidth={on?4:2.2}
                      opacity={on?0.95:0.75}/>;})}
                  {graph.nodes.filter(n=>!n.req).map(n=><line key={'root'+n.id}
                    x1="500" y1="350" x2={n.x} y2={n.y} stroke={alloc.has(n.id)?'#e8c877':'#3a2f18'}
                    strokeWidth={alloc.has(n.id)?3.4:1.8} strokeDasharray={alloc.has(n.id)?'':'5 6'}/>)}
                  <circle cx="500" cy="350" r="76" fill="url(#atlasCore)" stroke="#8a6f34" strokeWidth="2.4"/>
                  <text x="500" y="330" textAnchor="middle" fontSize="19" fill="#f3d27a">🧭 ATLAS</text>
                  <text x="500" y="354" textAnchor="middle" fontSize="14" fill="#cbbd97">
                    {alloc.size}/{ch.atlas?.points||0} pontos</text>
                  <text x="500" y="376" textAnchor="middle" fontSize="13" fill="#9a8a68">
                    mapas dropados ≥ Tier {E.voidstoneFloor(socketed.length)}</text>
                  {E.VOIDSTONES.map((v,i)=>{const a=i/4*Math.PI*2-Math.PI/4;
                    const x=500+Math.cos(a)*58,y=350+Math.sin(a)*46;
                    const owned=(ch.atlas?.voidstones||[]).includes(v.id);
                    const on=socketed.includes(v.id);
                    return <g key={v.id} style={{cursor:owned?'pointer':'default'}}
                      onClick={e=>{e.stopPropagation();if(owned){
                        const r=E.toggleVoidstone(ch,v.id);setPantheonMsg(r.msg);refreshAll();}}}>
                      <title>{v.name} — {owned?v.desc:'🔒 '+v.unlock}</title>
                      <polygon points={`${x},${y-17} ${x+13},${y} ${x},${y+17} ${x-13},${y}`}
                        fill={on?v.color:owned?'#2a2114':'#120e08'}
                        stroke={owned?v.color:'#4d3f24'} strokeWidth={on?3:1.8}
                        opacity={owned?1:0.55}/>
                      <text x={x} y={y+5} textAnchor="middle" fontSize="14"
                        fill={on?'#120e08':'#9a8a68'}>{owned?'◆':'🔒'}</text></g>;})}
                  {graph.nodes.map(n=>{const on=alloc.has(n.id);
                    const can=canAllocateAtlas(ch,n.id);
                    const hit=!q||(n.name+' '+n.desc+' '+n.branch).toLowerCase().includes(q);
                    const r=n.kind==='keystone'?27:n.kind==='notable'?22:16;
                    return <g key={n.id} opacity={hit?1:0.22}
                      style={{cursor:'pointer'}}
                      onClick={e=>{e.stopPropagation();setAtlasSel(n.id);}}>
                      <title>{n.name} — {n.desc}{n.req?' · requer '+byId[n.req].name:''}</title>
                      {can&&<circle cx={n.x} cy={n.y} r={r+7} fill="none"
                        stroke="#ffe9b0" strokeWidth="1.6" opacity="0.75">
                        <animate attributeName="r" values={`${r+4};${r+10};${r+4}`} dur="1.6s" repeatCount="indefinite"/>
                        <animate attributeName="opacity" values="0.85;0.25;0.85" dur="1.6s" repeatCount="indefinite"/>
                      </circle>}
                      <circle cx={n.x} cy={n.y} r={r}
                        fill={on?n.color:can?'#4a3418':'#171208'}
                        stroke={atlasSel===n.id?'#ffffff':on?'#ffe9b0':can?'#c9a44e':'#4d3f24'}
                        strokeWidth={atlasSel===n.id?3.4:n.kind==='keystone'?3:2}/>
                      <text x={n.x} y={n.y+6} textAnchor="middle"
                        fontSize={n.kind==='small'?15:19}
                        fill={on?'#171208':'#e8dfc9'}>{on?'◆':n.icon}</text>
                      {(n.kind!=='small'||atlasSel===n.id)&&<text x={n.x} y={n.y<350?n.y-r-9:n.y+r+17}
                        textAnchor="middle" fontSize="13.5"
                        fill={on?'#f3d27a':'#cbbd97'}>{n.name}</text>}
                    </g>;})}
                </g>
              </svg>
              <div className="grid lg:grid-cols-3 gap-2 mt-2 text-left">
                <div className="min-w-0 border border-gold-900 bg-black/45 p-2.5">
                  <h3 className="text-gold-300 text-sm tracking-widest">NÓ SELECIONADO</h3>
                  {selNode?<>
                    <p className="mt-1" style={{color:selNode.color}}>{selNode.icon} <b>{selNode.name}</b>
                      <span className="text-muted text-[12px]"> · {selNode.kind==='keystone'?'keystone':selNode.kind==='notable'?'notável':'pequeno'}
                      {selNode.req?' · requer '+byId[selNode.req].name:' · raiz do ramo'}</span></p>
                    <p className="text-sm text-muted break-words">{selNode.desc}</p>
                    <div className="flex gap-1.5 mt-2 flex-wrap">
                      {alloc.has(selNode.id)
                        ?<PoeButton disabled={E.currencyTotal(save.shared,ch,'Orb of Unmaking')<1}
                            title="Refundir este nó folha (outro nó não pode depender dele)"
                            onClick={()=>{const r=E.refundAtlasPoint(ch,selNode.id);
                              if(r.ok)E.spendCurrency(save.shared,ch,'Orb of Unmaking',1);
                              setPantheonMsg(r.msg);refreshAll();}}>
                            🧭 Refundir · Unmaking ×1</PoeButton>
                        :<PoeButton disabled={!canAllocateAtlas(ch,selNode.id)}
                            onClick={()=>{if(E.allocateAtlas(ch,selNode.id))refreshAll();}}>
                            ◆ Alocar (1 ponto)</PoeButton>}
                    </div>
                    {!alloc.has(selNode.id)&&!canAllocateAtlas(ch,selNode.id)&&
                      <p className="text-[12px] text-muted mt-1">{alloc.size>=(ch.atlas?.points||0)
                        ?'Sem ponto livre — complete tier novo, tier em mapa raro ou conquiste voidstone.'
                        :'Aloque o nó anterior do ramo primeiro.'}</p>}
                  </>:<p className="text-sm text-muted mt-1">Clique num nó da árvore. Nós pulsantes podem ser alocados agora.</p>}
                </div>
                <div className="min-w-0 border border-gold-900 bg-black/45 p-2.5">
                  <h3 className="text-gold-300 text-sm tracking-widest">◆ VOIDSTONES ({socketed.length}/4 soquetadas)</h3>
                  <div className="flex flex-col gap-1.5 mt-1.5">
                    {E.VOIDSTONES.map(v=>{const owned=(ch.atlas?.voidstones||[]).includes(v.id);
                      const on=socketed.includes(v.id);
                      return <button key={v.id} disabled={!owned} title={owned?v.desc:v.unlock}
                        onClick={()=>{const r=E.toggleVoidstone(ch,v.id);setPantheonMsg(r.msg);refreshAll();}}
                        className={`min-w-0 border px-2 py-1.5 text-left text-[13px] ${on?'bg-[#2a2114]':owned?'border-gold-900 text-parchment hover:border-gold-500':'border-[#2a2114] text-muted opacity-55'}`}
                        style={on?{borderColor:v.color,color:v.color}:{}}>
                        {owned?(on?'◆ ':'◇ '):'🔒 '}<b>{v.name}</b> <span className="text-muted">({v.source})</span>
                        <span className="block text-[12px] text-muted break-words">{owned?v.desc:v.unlock}</span>
                      </button>;})}
                  </div>
                  <p className="text-[12px] text-muted mt-1.5">Piso atual dos mapas dropados: <b className="text-gold-200">Tier {E.voidstoneFloor(socketed.length)}</b> (0→T1 · 1→T5 · 2→T9 · 3→T13 · 4→T16).</p>
                </div>
                <div className="min-w-0 border border-gold-900 bg-black/45 p-2.5">
                  <h3 className="text-gold-300 text-sm tracking-widest">★ MAPAS FAVORITOS + ☾ MAVEN</h3>
                  <p className="text-[12px] text-muted mt-1">Slots {(ch.atlas?.favourites||[]).length}/{E.favouriteSlots(ch.atlas)} (1 + voidstones soquetadas). Drop de mapa pode virar favorito.</p>
                  <div className="flex gap-1 flex-wrap mt-1.5">
                    {Array.from({length:16},(_,i)=>i+1).map(t=>{const on=(ch.atlas?.favourites||[]).includes(t);
                      const locked=t>(ch.mapTierUnlocked||1);
                      return <button key={t} disabled={locked&&!on}
                        title={locked?'Tier não desbloqueado':'Alternar favorito Tier '+t}
                        onClick={()=>{const r=E.toggleFavouriteMap(ch,t);setPantheonMsg(r.msg);refreshAll();}}
                        className={`border px-1.5 py-1 text-[12px] ${on?'border-gold-300 text-gold-200 bg-[#4a3418]':locked?'border-[#2a2114] text-muted opacity-40':'border-gold-900 text-parchment hover:border-gold-500'}`}>
                        {on?'★':'☆'} T{t}</button>;})}
                  </div>
                  <p className="text-sm mt-2.5 text-[#c9a0ff]">☾ Testemunhas da Maven: <b>{witnesses.length}/3</b></p>
                  <p className="text-[12px] text-muted break-words">{witnesses.length
                    ?witnesses.map(w=>w.name+' (T'+w.tier+')').join(' · ')
                    :'Vença chefes de mapa com nomes diferentes — ela testemunha cada um.'}</p>
                  <div className="mt-1.5">
                    <PoeButton disabled={!E.invitationReady(ch.atlas)}
                      title="Os chefes testemunhados lutam juntos; as testemunhas são consumidas ao entrar"
                      onClick={()=>setSel({kind:'invitation'})}
                      className={sel.kind==='invitation'?'!border-white':''}>
                      ☾ Convite da Maven {E.invitationReady(ch.atlas)?'— selecionar':'('+witnesses.length+'/3)'}
                    </PoeButton>
                  </div>
                  {sel.kind==='invitation'&&<p className="text-[12px] text-[#c9a0ff] mt-1">Selecionado na barra de baixo: aceite o convite pra lutar. Bancar completa e concede a Ceremonial Voidstone (1ª vez).</p>}
                </div>
              </div>
              </>;})()
            :<p className="text-muted text-sm mt-2 text-center">🔒 O Atlas abre junto com os mapas, após o Ato 10.</p>}
          </PhaseSection>
      </div>
    </div>
    {/* barra fixa: fase escolhida + entrar */}
    <div className="fixed bottom-0 inset-x-0 z-[150] border-t border-gold-800 bg-[linear-gradient(rgba(23,15,5,.94),rgba(10,6,2,.97))] px-3 py-2.5">
      <div className="mx-auto max-w-[1240px] flex items-center justify-center gap-3 lg:gap-5 flex-wrap">
        <p className="min-w-0 text-center text-sm lg:text-base text-[#d8c9a3] break-words">{summary}
          {whiteMapWarning(sel,[...(ch.inventory||[]).filter(e=>e.kind==='map').map(e=>e.map),...(E.isSSF(ch)?[]:(save.shared.maps||[]))])&&
          <span className="block text-[13px] text-[#ffb03c]">{whiteMapWarning(sel,[...(ch.inventory||[]).filter(e=>e.kind==='map').map(e=>e.map),...(E.isSSF(ch)?[]:(save.shared.maps||[]))])}</span>}</p>
        <PoeButton big disabled={startBlocked} onClick={()=>onStart(sel)}
          title={startBlocked?'Enxofre/testemunhas insuficientes pra essa fase':''}
          className="!h-12 !px-10 lg:!px-14 !py-0 !text-lg lg:!text-xl !border-gold-300 bg-gradient-to-b from-[#b97a24] via-[#7a4a10] to-[#3d2408] shadow-glow">
          ▶ &nbsp;{sel.kind==='delve'?'DESCER PRA MINA':sel.kind==='invitation'?'ACEITAR O CONVITE':sel.kind==='temple'?'ENTRAR NO TEMPLO':sel.kind==='heistrun'?'RODAR O CONTRATO':sel.kind==='sanctum'?'ENTRAR NO SANCTUM':sel.kind==='pinnacle'?'ABRIR O CONVITE':'ENTRAR NA HORDA'}</PoeButton>
      </div>
    </div>
  </div>;
}
