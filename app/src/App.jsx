import React,{useState,useEffect} from 'react';
import Login from './screens/Login.jsx';
import Creation from './screens/Creation.jsx';
import {Select,Menu,Options,PhaseSelect} from './screens/Menu.jsx';
import Hideout from './screens/Hideout.jsx';
import Sheet from './screens/Sheet.jsx';
import Run from './screens/Run.jsx';
import {Ascendancy,Tree,Loadout} from './screens/Tree.jsx';
import * as E from './engine/engine.js';
import {BackButton} from './components/ui.jsx';
export default function App(){
  const [screen,setScreen]=useState('login');
  const [runSel,setRunSel]=useState({kind:'act',act:1});const [menuMsg,setMenuMsg]=useState('');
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
    onCreate={(name,cls)=>{const c=E.newCharacter(name,cls);save.characters.push(c);save.currentId=c.id;E.persist();setScreen('menu');refresh();}}/></>;
  if(screen==='options')return <><BackButton onClick={()=>setScreen('menu')}/><Options onClose={()=>setScreen('menu')}/></>;
  if(screen==='sheet')return <><BackButton onClick={()=>setScreen('menu')}/><Sheet save={save} ch={E.cur()} refresh={refresh}/></>;
  if(screen==='hideout')return <><BackButton onClick={()=>setScreen('menu')}/><Hideout save={save} ch={E.cur()} onBack={()=>setScreen('menu')} refresh={refresh} initialPanel={hideoutPanel}/></>;
  if(screen==='phases')return <><BackButton onClick={()=>setScreen('menu')} title="Voltar pro personagem"/><PhaseSelect ch={E.cur()} refresh={refresh}
    onStart={sel=>{setRunSel(sel);setScreen('run');}}/></>;
  if(screen==='ascension')return <><BackButton onClick={()=>setScreen('menu')}/><Ascendancy ch={E.cur()} onBack={()=>setScreen('menu')} refresh={refresh}/></>;
  if(screen==='tree')return <><BackButton onClick={()=>setScreen('menu')}/><Tree ch={E.cur()} save={save} onBack={()=>setScreen('menu')} refresh={refresh}/></>;
  if(screen==='loadout')return <><BackButton onClick={()=>setScreen('menu')}/><Loadout ch={E.cur()} onBack={()=>setScreen('menu')} refresh={refresh}/></>;
  if(screen==='ascendancy')return <><BackButton onClick={()=>setScreen('menu')}/><Ascendancy ch={E.cur()} onBack={()=>{setScreen('menu');refresh();}}/></>;
  if(screen==='run')return <Run sel={runSel} onExit={m=>{if(m==='__ascendancy__'){setScreen('ascension');}else{setMenuMsg(m||'');setScreen('menu');}refresh();}}/>;
  if(screen==='menu')return <><BackButton onClick={()=>setScreen('select')} title="Voltar pra seleção de personagem"/><Menu ch={E.cur()} msg={menuMsg}
    onPlayPhase={()=>setScreen('phases')}
    onSwitchChar={()=>setScreen('select')} onOptions={()=>setScreen('options')}
    onNav={s=>{if(s==='merchant'){setHideoutPanel('vendor');setScreen('hideout');}
      else{if(s==='hideout')setHideoutPanel(null);setScreen(s);}}}
    onLogout={()=>{localStorage.removeItem('pos-session');setScreen('login');}}/></>;
  return <><BackButton onClick={()=>{localStorage.removeItem('pos-session');setScreen('login');}} title="Voltar pro login"/><Select save={save} account={account}
    onPlay={id=>{save.currentId=id;E.persist();setScreen('menu');refresh();}}
    onCreate={()=>setScreen('creation')}
    onDelete={id=>{save.characters=save.characters.filter(x=>x.id!==id);if(save.currentId===id)save.currentId=save.characters[0]?.id;E.persist();refresh();}}
    onLogout={()=>{localStorage.removeItem('pos-session');setScreen('login');}}/></>;
}