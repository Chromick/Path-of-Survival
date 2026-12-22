import React,{useState} from 'react';
import {PoeButton,ClassIcon,Toggle,Plaque} from '../components/ui.jsx';
import {PATCH_INFO,ACTIVES,SUPPORTS,CURRENCIES,NOTABLES,KEYSTONES,ASC_LEVELS,ascPointsForLevel} from '../engine/engine.js';
const fmtT=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
export function Select({save,account,onPlay,onCreate,onDelete,onLogout}){
  const [sel,setSel]=useState(save.currentId);
  const [confirm,setConfirm]=useState(false);
  const c=save.characters.find(x=>x.id===sel)||save.characters[0];
  const del=()=>{const rest=save.characters.filter(x=>x.id!==c.id);onDelete&&onDelete(c.id);setSel(rest[0]?.id);setConfirm(false);};
  return <div className="fixed inset-0 h-[100dvh] overflow-y-auto lg:overflow-hidden bg-[linear-gradient(rgba(4,5,9,.55),rgba(4,5,9,.88)),url(/login-bg.webp)] bg-cover bg-center">
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_58%_42%,transparent_30%,rgba(0,0,0,.72)_100%)]"/>
    <img src="logo.webp" alt="" className="relative mx-auto mt-1 h-[92px] lg:h-[104px] w-auto max-w-[72vw] object-contain mix-blend-screen"/>
    <button onClick={onLogout} className="absolute top-4 right-5 z-10 text-[#cbbd97] tracking-[.25em] text-sm hover:text-gold-200 [text-shadow:0_2px_4px_#000]">SAIR ✕</button>
    <div className="relative flex flex-col-reverse lg:flex-row items-center lg:items-stretch gap-4 px-4 lg:px-8 pb-4 lg:h-[calc(100dvh-112px)] lg:min-h-0">
      {/* lista de personagens — painel esquerdo */}
      <aside className="poe-panel w-[min(400px,96vw)] lg:w-[380px] shrink-0 flex flex-col max-h-[46dvh] lg:max-h-none lg:h-full lg:min-h-0">
        <div className="text-center py-2.5 border-b border-gold-800 bg-gradient-to-b from-[#3d2c12] to-[#1c1206]">
          <Plaque>PERSONAGENS</Plaque>
          <div className="text-muted text-xs mt-1 tracking-widest">[ Mostrar todos ] · {account||'Convidado'}</div>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
          {save.characters.map(x=>(
            <button key={x.id} onClick={()=>setSel(x.id)} onDoubleClick={()=>onPlay(x.id)}
              className={`relative w-full flex items-center gap-3 px-3 py-2 border text-left transition ${c&&x.id===c.id?'border-gold-400 bg-gradient-to-r from-[#4a3418]/90 to-[#241a0e]/80 shadow-glow':'border-gold-800/70 bg-black/45 hover:border-gold-600 hover:bg-black/60'}`}>
              {c&&x.id===c.id&&<span className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-gold-300 to-gold-600"/>}
              <ClassIcon cls={x.cls} asc={x.asc} size={52}/>
              <span className="min-w-0">
                <b className="block truncate text-gold-200 tracking-wide text-[17px] [text-shadow:0_2px_3px_#000]">{x.name}</b>
                <span className="block text-[#d8c9a3] text-sm">Nível {x.level} {x.asc||x.cls}</span>
                <span className="block text-muted text-xs">Liga Standard · recorde {fmtT(x.best||0)}</span>
              </span>
              <span className="ml-auto text-gold-500 text-lg">{c&&x.id===c.id?'◆':'◇'}</span>
            </button>))}
          {!save.characters.length&&<p className="text-muted text-center py-8">Nenhum exilado ainda.<br/>Crie o primeiro.</p>}
          {Array.from({length:Math.max(0,8-save.characters.length)}).map((_,i)=>(
            <div key={'empty'+i} className="w-full flex items-center gap-3 px-3 py-2 border border-gold-800/40 bg-black/30 opacity-60">
              <span className="w-[52px] h-[52px] shrink-0 border border-gold-800/50 bg-[radial-gradient(circle_at_50%_38%,#2a2013,#0d0906_72%)] flex items-center justify-center text-gold-700 text-xl">◇</span>
              <span><b className="block text-[#8a7a55] tracking-wide text-[15px]">Slot vazio</b>
              <span className="block text-muted text-xs">Crie um novo exilado</span></span>
            </div>))}
        </div>
        <div className="border-t border-gold-800 px-3 py-2 flex justify-between text-xs text-muted tracking-widest">
          <span>{save.characters.length} PERSONAGEM{save.characters.length===1?'':'S'}</span><span>LIGA STANDARD</span>
        </div>
      </aside>
      {/* personagem selecionado — centro */}
      <main className="flex-1 flex flex-col items-center justify-end min-w-0 min-h-0 w-full pb-1">
        {c?<>
          <div className="relative flex flex-col items-center shrink min-h-0">
            <div className="absolute top-[8%] w-[420px] max-w-[80vw] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(217,185,106,.20),transparent_65%)] pointer-events-none"/>
            <img key={c.id} src={`/sprites/player-${c.cls.toLowerCase()}.webp`} alt={c.cls}
              className="relative z-10 h-[34dvh] lg:h-[44dvh] object-contain drop-shadow-[0_24px_28px_rgba(0,0,0,.95)]"/>
            {/* plataforma de pedra: sombra de contato + disco com borda, anel interno e textura */}
            <div className="relative -mt-4 h-11 w-[min(480px,84vw)] shrink-0">
              <div className="absolute inset-x-6 -bottom-3 h-6 rounded-[50%] bg-black/80 blur-md"/>
              <div className="absolute inset-0 rounded-[50%] border-2 border-[#6b5322] shadow-[0_16px_34px_rgba(0,0,0,.95),inset_0_3px_8px_rgba(255,220,150,.28),inset_0_-10px_18px_rgba(0,0,0,.85)]"
                style={{background:'repeating-radial-gradient(ellipse at 50% 42%,rgba(255,225,160,.07) 0 2px,transparent 2px 9px),radial-gradient(ellipse at 50% 34%,#6a5636 0%,#45351d 38%,#241a0e 68%,#0d0906 100%)'}}/>
              <div className="absolute inset-x-[7%] top-[16%] bottom-[16%] rounded-[50%] border border-gold-600/45 shadow-[inset_0_2px_10px_rgba(0,0,0,.8)]"/>
              <div className="absolute left-1/2 top-[30%] -translate-x-1/2 w-[46%] h-[38%] rounded-[50%] bg-black/70 blur-[6px]"/>
            </div>
          </div>
          <h1 className="mt-2 shrink-0 text-4xl lg:text-5xl leading-tight text-gold-200 tracking-[.18em] text-center [text-shadow:0_3px_10px_#000,0_0_26px_rgba(217,185,106,.35)]">{c.name}</h1>
          <p className="mt-0.5 shrink-0 text-[#d8c9a3] tracking-[.25em] text-sm lg:text-base [text-shadow:0_2px_5px_#000]">NÍVEL {c.level} · {(c.asc||c.cls).toUpperCase()} · LIGA STANDARD</p>
        </>:<div className="text-center py-16">
          <p className="text-gold-300 tracking-[.3em] text-xl">NENHUM EXILADO</p>
          <p className="text-muted mt-2">Wraeclast espera o seu primeiro personagem.</p>
        </div>}
        <div className="mt-4 shrink-0 flex flex-wrap justify-center items-center gap-3">
          <PoeButton big disabled={!c} onClick={()=>c&&onPlay(c.id)}
            className="!px-14 !py-3.5 !text-xl !border-gold-400 bg-gradient-to-b from-[#a86a1e] via-[#7a4a10] to-[#3d2408] disabled:opacity-40">JOGAR</PoeButton>
          <PoeButton big onClick={onCreate} className="!px-8 !py-3">CRIAR PERSONAGEM</PoeButton>
          <PoeButton big disabled={!c} onClick={()=>setConfirm(true)}
            className="!px-8 !py-3 !text-[#e8a49a] disabled:opacity-40">EXCLUIR</PoeButton>
        </div>
      </main>
      <div className="hidden lg:block w-[120px] shrink-0"/>
    </div>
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
export function Menu({save,ch,onStart,onCreate,onSelectChar,onOptions,onLogout,onNav,msg}){
  const [tier,setTier]=useState(1);
  return <div className="fixed inset-0 overflow-y-auto bg-[linear-gradient(rgba(4,5,9,.78),rgba(4,5,9,.94)),url(/login-bg.webp)] bg-cover bg-center text-center py-4 lg:pl-[17vw]">
    {ch&&<img src={`/sprites/player-${ch.cls.toLowerCase()}.webp`} alt=""
      className="hidden lg:block fixed left-[1vw] bottom-0 h-[72vh] w-[15vw] object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,.95)] pointer-events-none"/>}
    <img src="logo.webp" alt="" className="mx-auto w-[min(235px,70vw)] mix-blend-screen"/>
    {msg&&<p className="text-gold-300 mt-1">{msg}</p>}
    <p className="text-muted max-w-[640px] mx-auto px-4">Sobreviva à horda. Equipamento e baú são permanentes — no fim da run, leve
      <b className="text-gold-300"> 1 gema ativa</b> pra próxima. Comece com no máximo <b className="text-gold-300">3 ativas</b> já soquetadas.</p>
    {ch&&<>
      <p className="mt-3">{ch.name} · {ch.cls}{ch.asc?' · '+ch.asc:''} · nível {ch.level}</p>
      <div className="flex gap-2 justify-center items-center mt-2">
        <img src="/sprites/maps/academy-map.png" alt="" className="h-9 object-contain"/><span className="text-muted text-sm">Tier da run:</span>
        {Array.from({length:Math.max(1,ch.tierUnlocked||1)},(_,i)=>i+1).map(t=>(
          <PoeButton key={t} onClick={()=>setTier(t)} className={tier===t?'!border-white':'opacity-65'}>Tier {t}</PoeButton>))}
      </div>
      <PoeButton big className="mt-3 text-xl px-10 py-3" onClick={()=>onStart(tier)}>▶ &nbsp;ENTRAR NA HORDA</PoeButton>
      <div className="flex gap-2 justify-center flex-wrap mt-3">
        <PoeButton onClick={()=>onNav('hideout')}><img src="/sprites/item-belt.webp" alt="" className="inline h-6 align-[-5px] mr-1"/>Baú e inventário</PoeButton>
        <PoeButton onClick={()=>onNav('loadout')}><img src="/sprites/orb-chromatic.webp" alt="" className="inline h-6 align-[-5px] mr-1"/>Gemas iniciais ({ch.loadout.length}/3)</PoeButton>
        <PoeButton onClick={()=>onNav('ascension')}><img src="/sprites/item-helmet.webp" alt="" className="inline h-6 align-[-5px] mr-1"/>{ch.asc?ch.asc+' ('+ch.ascPoints+'/8)':ch.level>=33?'Escolher ascendência!':'Ascendência (nível 33)'}</PoeButton>
        <PoeButton onClick={()=>onNav('tree')}><img src="/sprites/orb-vaal.webp" alt="" className="inline h-6 align-[-5px] mr-1"/>Árvore de passivas ({ch.points-ch.passives.length} pts)</PoeButton>
      </div>
    </>}
    <div className="flex gap-3 justify-center flex-wrap mt-5 px-4">
      {save.characters.map(c=>(
        <button key={c.id} onClick={()=>onSelectChar(c.id)}
          className={`w-[calc(50%-8px)] sm:w-[230px] border p-4 bg-gradient-to-b from-[#2a1d0e] to-[#14100a] ${ch&&c.id===ch.id?'border-gold-400 shadow-glow':'border-[#463a24]'}`}>
          <ClassIcon cls={c.cls} asc={c.asc} size={64}/><br/><b>{c.name}</b><br/>
          {c.cls}{c.asc?' · '+c.asc:''}<br/>
          <span className="text-muted text-sm">nível {c.level} · recorde {fmtT(c.best||0)}</span>
        </button>))}
      <button onClick={onCreate} className="w-[calc(50%-8px)] sm:w-[230px] border border-[#463a24] p-4 bg-gradient-to-b from-[#2a1d0e] to-[#14100a]">
        <span className="text-4xl text-gold-400">＋</span><br/><b>Novo personagem</b><br/>
        <span className="text-muted text-sm">7 classes · 21 ascendências</span></button>
    </div>
    <div className="flex gap-2 justify-center flex-wrap mt-5 px-4">
      <PoeButton onClick={onOptions}><img src="/sprites/orb-fusing.webp" alt="" className="inline h-6 align-[-5px] mr-1"/>Opções</PoeButton>
      <PoeButton onClick={onLogout}><img src="/sprites/item-boots.webp" alt="" className="inline h-6 align-[-5px] mr-1"/>Sair da conta</PoeButton>
    </div>
    <p className="text-muted text-xs mt-5 tracking-[.25em]">WRAECLAST ESPERA</p>
  </div>;
}
