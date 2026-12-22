import React,{useState} from 'react';
import {PoeButton,ClassIcon,Toggle,Plaque} from '../components/ui.jsx';
import {PATCH_INFO,ACTIVES,SUPPORTS,CURRENCIES,NOTABLES,KEYSTONES,ASC_LEVELS,ascPointsForLevel} from '../engine/engine.js';
const fmtT=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
export function Select({save,account,onPlay,onCreate,onLogout}){
  const [sel,setSel]=useState(save.currentId);
  return <div className="fixed inset-0 overflow-y-auto bg-[linear-gradient(rgba(4,5,9,.72),rgba(4,5,9,.9)),url(/login-bg.webp)] bg-cover bg-center text-center py-6">
    <img src="logo.webp" alt="" className="mx-auto w-[min(340px,80vw)] mix-blend-screen"/>
    <h2 className="tracking-[.3em] text-gold-300 mt-2">SELECIONE SEU EXILADO</h2>
    <p className="text-muted text-sm mb-4">{account||'Convidado'}</p>
    <div className="flex flex-wrap justify-center items-start gap-5 px-4">
    {(()=>{const c=save.characters.find(x=>x.id===sel)||save.characters[0];return c?
      <div className="text-center"><img src={`/sprites/player-${c.cls.toLowerCase()}.webp`} alt=""
        className="h-[46vh] object-contain drop-shadow-[0_18px_24px_rgba(0,0,0,.9)]"/>
        <div className="text-gold-200 text-xl tracking-widest">{c.name}</div>
        <div className="text-muted">{c.cls}{c.asc?' · '+c.asc:''} · nível {c.level}</div></div>:null;})()}
    <div className="poe-panel w-[min(560px,94vw)] p-4 space-y-2">
      {save.characters.map(c=>(
        <button key={c.id} onClick={()=>setSel(c.id)}
          className={`w-full flex items-center gap-4 px-4 py-2.5 border text-left ${sel===c.id?'border-gold-400 bg-bronze-900/60':'border-gold-800 bg-black/40'}`}>
          <ClassIcon cls={c.cls} asc={c.asc} size={48}/>
          <span><b className="text-gold-200">{c.name}</b><br/>
          <span className="text-muted text-sm">{c.cls}{c.asc?' · '+c.asc:''} · nível {c.level} · recorde {fmtT(c.best||0)}</span></span>
        </button>))}
      {!save.characters.length&&<p className="text-muted">Nenhum exilado ainda. Crie o primeiro.</p>}
      <div className="flex gap-2.5 justify-center pt-2">
        <PoeButton big disabled={!sel} onClick={()=>onPlay(sel)}>Jogar</PoeButton>
        <PoeButton onClick={onCreate}>Criar</PoeButton>
        <PoeButton onClick={onLogout}>Sair</PoeButton>
      </div>
    </div>
    </div>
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
