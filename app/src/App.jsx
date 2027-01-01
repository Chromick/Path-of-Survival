import React,{useState,useEffect} from 'react';
import {loadingTip} from './engine/events.js'; // V9 dica por ato
import Login from './screens/Login.jsx';
import Creation from './screens/Creation.jsx';
import {Select,Menu,Options,PhaseSelect} from './screens/Menu.jsx';
import Hideout from './screens/Hideout.jsx';
import Kingsmarch from './screens/Kingsmarch.jsx';
import Sheet from './screens/Sheet.jsx';
import Run from './screens/Run.jsx';
import Zone from './screens/Zone.jsx';
import {Ascendancy,Tree,Loadout} from './screens/Tree.jsx';
import * as E from './engine/engine.js';
import {BackButton} from './components/ui.jsx';
import Logo from './components/Logo.jsx';
export default function App(){
  const [screen,setScreen]=useState('login');
  const [runSel,setRunSel]=useState({kind:'act',act:1});const [menuMsg,setMenuMsg]=useState('');
  const [loading,setLoading]=useState(null); // V9: tela de loading da run
  useEffect(()=>{if(!loading)return;
    const t=setTimeout(()=>{setRunSel(loading);setLoading(null);setScreen('run');},1150);
    return ()=>clearTimeout(t);},[loading]);
  const [hideoutPanel,setHideoutPanel]=useState(null);
  const [account,setAccount]=useState(null);
  const [,force]=useState(0);
  const refresh=()=>force(x=>x+1);
  useEffect(()=>{E.loadSave();refresh();},[]);
  const enter=(email)=>{
    E.setSaveKey(email?'pos-save-'+email:'path-of-survival-v1');
    if(email&&!localStorage.getItem('pos-save-'+email)&&localStorage.getItem('path-of-survival-v1'))
      localStorage.setItem('pos-save-'+email,localStorage.getItem('path-of-survival-v1'));
    E.loadSave();setAccount(email);setScreen('select');refresh();
  };
  const onLogin=({email,pass,create,remember,guest})=>{
    if(guest)return enter(null);
    const accs=JSON.parse(localStorage.getItem('pos-accounts')||'{}');
    if(create){
      if(accs[email])return 'Essa conta já existe — use Log In.';
      accs[email]={pass:E.hashPass(pass),created:Date.now()};
    }else{
      if(!accs[email])return 'Conta não encontrada — use Create.';
      if(accs[email].pass!==E.hashPass(pass))return 'Senha incorreta.';
    }
    localStorage.setItem('pos-accounts',JSON.stringify(accs));
    if(remember)localStorage.setItem('pos-session',JSON.stringify({email}));
    enter(email);
  };
  const save=E.getSave();
  if(screen==='login'||!save)return <Login onLogin={onLogin}/>;
  if(screen==='creation')return <><BackButton onClick={()=>setScreen('select')}/><Creation onBack={()=>setScreen('select')}
    onCreate={(name,cls,opts)=>{const c=E.newCharacter(name,cls,opts);save.characters.push(c);save.currentId=c.id;E.persist();setScreen('menu');refresh();}}/></>;
  if(screen==='options')return <><BackButton onClick={()=>setScreen('menu')}/><Options onClose={()=>setScreen('menu')}/></>;
  if(screen==='sheet')return <><BackButton onClick={()=>setScreen('menu')}/><Sheet save={save} ch={E.cur()} refresh={refresh}/></>;
  if(screen==='kingsmarch')return <><BackButton onClick={()=>setScreen('menu')}/><Kingsmarch save={save} ch={E.cur()} onBack={()=>setScreen('menu')} refresh={refresh}/></>;
  if(screen==='hideout')return <><BackButton onClick={()=>setScreen('menu')}/><Hideout save={save} ch={E.cur()} onBack={()=>setScreen('menu')} refresh={refresh} initialPanel={hideoutPanel}/></>;
  if(screen==='phases')return <><BackButton onClick={()=>setScreen('menu')} title="Voltar pro personagem"/><PhaseSelect ch={E.cur()} refresh={refresh}
    onStart={sel=>setLoading(sel)}/></>;
  if(screen==='ascension')return <><BackButton onClick={()=>setScreen('menu')}/><Ascendancy ch={E.cur()} onBack={()=>setScreen('menu')} refresh={refresh}/></>;
  if(screen==='tree')return <><BackButton onClick={()=>setScreen('menu')}/><Tree ch={E.cur()} save={save} onBack={()=>setScreen('menu')} refresh={refresh}/></>;
  if(screen==='loadout')return <><BackButton onClick={()=>setScreen('menu')}/><Loadout ch={E.cur()} onBack={()=>setScreen('menu')} refresh={refresh}/></>;
  if(screen==='ascendancy')return <><BackButton onClick={()=>setScreen('menu')}/><Ascendancy ch={E.cur()} onBack={()=>{setScreen('menu');refresh();}}/></>;
  if(loading){const sel=loading;
    const art=sel.kind==='act'?'/ground-act'+sel.act+'.webp':sel.kind==='delve'?'/ground-act4.webp':sel.kind==='temple'?'/ground-act7.webp':sel.kind==='heistrun'?'/ground-act9.webp':sel.kind==='sanctum'?'/ground-act8.webp':'/ground-map.webp';
    const pin=sel.kind==='pinnacle'?E.PINNACLE_MAP[sel.pinnacleId]:null;
    const title=pin?pin.name:sel.kind==='map'?'Mapa Tier '+sel.tier:sel.kind==='delve'?'Mina de Azurita · prof. '+sel.depth:sel.kind==='invitation'?'Convite da Maven':sel.kind==='temple'?'Templo de Atzoatl':sel.kind==='heistrun'?'Heist — Rogue Harbour':sel.kind==='sanctum'?'Forbidden Sanctum':sel.kind==='lab'?'Labirinto':'Ato '+sel.act+' · '+E.actInfo(sel.act).name;
    const sub=pin?pin.arena+' · monstros nível '+pin.monsterLevel+' · degrau '+pin.rung+'/5 da escada pinnacle'
      :sel.kind==='act'?E.actInfo(sel.act).theme+' · chefe: '+E.actInfo(sel.act).boss
      :sel.kind==='map'?'Monstros nível '+(67+sel.tier)+' · o medidor Beyond enche com kills agrupadas'
      :sel.kind==='delve'?E.delveNodeForDepth(sel.depth).name+' · monstros nível '+E.delveMonsterLevel(sel.depth)+' · siga o carrinho e fique na luz'
      :sel.kind==='invitation'?'Os chefes testemunhados lutam juntos sob os olhos da Maven'
      :sel.kind==='temple'?'Salas moldadas pelas suas incursões, arquiteto em cada uma, Omnitector no fim'
      :sel.kind==='heistrun'?'Pegue o alvo, segure o alarme e fuja pro portal antes do lockdown'
      :sel.kind==='sanctum'?'Escolha o caminho, proteja o resolve e banque no checkpoint — Lycia espera no trono'
      :'Izaro, o Imperador, espera no altar';
    return <div className="fixed inset-0 bg-black overflow-hidden select-none">
      <img src={art} alt="" className="absolute inset-0 w-full h-full object-cover opacity-55"/>
      <div className="absolute inset-0" style={{background:'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,.92) 100%)'}}/>
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        <Logo className="text-[clamp(34px,7dvh,56px)]"/>
        <h2 className="text-gold-300 tracking-[.3em] text-2xl lg:text-3xl mt-4">{title.toUpperCase()}</h2>
        <p className="text-[#cbbd97] mt-2">{sub}</p>
        <div className="w-[min(420px,80vw)] h-[10px] mt-8 border border-gold-800 bg-black/70 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-gold-700 via-gold-400 to-gold-200"
            style={{animation:'pos-loading 1.1s ease-out forwards'}}/></div>
        <style>{'@keyframes pos-loading{from{width:4%}to{width:100%}}'}</style>
        <p className="text-muted text-sm mt-5 max-w-[560px]">💡 {loadingTip(sel)}</p>
        <p className="text-[12px] text-[#8a7a52] mt-2 tracking-[.25em]">CARREGANDO…</p>
      </div>
    </div>;}
  if(screen==='run'){const onExit=m=>{if(m==='__ascendancy__'){setScreen('ascension');}else{setMenuMsg(m||'');setScreen('menu');}refresh();};
    // ARPG: campanha e mapas são zonas exploráveis; modos especiais antigos ficam no motor dormente
    return (runSel.kind==='act'||runSel.kind==='map')?<Zone sel={runSel} onExit={onExit}/>:<Run sel={runSel} onExit={onExit}/> ;}
  if(screen==='menu')return <><BackButton onClick={()=>setScreen('select')} title="Voltar pra seleção de personagem"/><Menu ch={E.cur()} msg={menuMsg}
    onPlayPhase={()=>setScreen('phases')}
    onSwitchChar={()=>setScreen('select')} onOptions={()=>setScreen('options')}
    onNav={s=>{if(s==='merchant'){setHideoutPanel('vendor');setScreen('hideout');}
      else{if(s==='hideout')setHideoutPanel(null);setScreen(s);}}}
    onLogout={()=>{localStorage.removeItem('pos-session');setScreen('login');}}/></>;
  return <Select save={save} account={account}
    onPlay={id=>{save.currentId=id;E.persist();setScreen('menu');refresh();}}
    onCreate={()=>setScreen('creation')}
    onDelete={id=>{save.characters=save.characters.filter(x=>x.id!==id);if(save.currentId===id)save.currentId=save.characters[0]?.id;E.persist();refresh();}}
    onLogout={()=>{localStorage.removeItem('pos-session');setScreen('login');}}/>;
}