import React,{useState,useEffect} from 'react';
import Login from './screens/Login.jsx';
import Creation from './screens/Creation.jsx';
import {Select,Menu,Options} from './screens/Menu.jsx';
import Hideout from './screens/Hideout.jsx';
import Run from './screens/Run.jsx';
import {Ascendancy,Tree,Loadout} from './screens/Tree.jsx';
import * as E from './engine/engine.js';
export default function App(){
  const [screen,setScreen]=useState('login');
  const [runTier,setRunTier]=useState(1);const [menuMsg,setMenuMsg]=useState('');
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
  if(screen==='creation')return <Creation onBack={()=>setScreen('select')}
    onCreate={(name,cls)=>{const c=E.newCharacter(name,cls);save.characters.push(c);save.currentId=c.id;E.persist();setScreen('menu');refresh();}}/>;
  if(screen==='options')return <Options onClose={()=>setScreen('menu')}/>;
  if(screen==='hideout')return <Hideout save={save} ch={E.cur()} onBack={()=>setScreen('menu')} refresh={refresh}/>;
  if(screen==='ascension')return <Ascendancy ch={E.cur()} onBack={()=>setScreen('menu')} refresh={refresh}/>;
  if(screen==='tree')return <Tree ch={E.cur()} onBack={()=>setScreen('menu')} refresh={refresh}/>;
  if(screen==='loadout')return <Loadout ch={E.cur()} onBack={()=>setScreen('menu')} refresh={refresh}/>;
  if(screen==='ascendancy')return <Ascendancy ch={E.cur()} onBack={()=>{setScreen('menu');refresh();}}/>;
  if(screen==='run')return <Run tier={runTier} onExit={m=>{setMenuMsg(m||'');setScreen('menu');refresh();}}/>;
  if(screen==='menu')return <Menu save={save} ch={E.cur()} msg={menuMsg}
    onStart={t=>{setRunTier(t);setScreen('run');}}
    onCreate={()=>setScreen('creation')} onOptions={()=>setScreen('options')} onAscendancy={()=>setScreen('ascendancy')}
    onSelectChar={id=>{save.currentId=id;E.persist();refresh();}} onNav={setScreen}
    onLogout={()=>{localStorage.removeItem('pos-session');setScreen('login');}}/>;
  return <Select save={save} account={account}
    onPlay={id=>{save.currentId=id;E.persist();setScreen('menu');refresh();}}
    onCreate={()=>setScreen('creation')}
    onDelete={id=>{save.characters=save.characters.filter(x=>x.id!==id);if(save.currentId===id)save.currentId=save.characters[0]?.id;E.persist();refresh();}}
    onLogout={()=>{localStorage.removeItem('pos-session');setScreen('login');}}/>;
}
