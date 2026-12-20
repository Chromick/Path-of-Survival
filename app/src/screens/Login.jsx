import React,{useState} from 'react';
import {PoeButton} from '../components/ui.jsx';
export default function Login({onLogin}){
  const [mode,setMode]=useState('login');
  const [email,setEmail]=useState('');const [pass,setPass]=useState('');
  const [saveLogin,setSaveLogin]=useState(true);const [msg,setMsg]=useState('');
  const submit=()=>{
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return setMsg('Digite um email válido, exilado.');
    if(pass.length<4)return setMsg('A senha precisa de pelo menos 4 caracteres.');
    const err=onLogin({email:email.trim().toLowerCase(),pass,create:mode==='create',remember:saveLogin});
    if(err)setMsg(err);
  };
  return <div className="fixed inset-0 overflow-hidden bg-[linear-gradient(180deg,rgba(6,8,14,.25),rgba(4,5,9,.55)_62%,rgba(2,3,5,.92)),url(/login-bg.webp)] bg-cover bg-center">
    <div className="absolute top-3.5 left-4 flex gap-1.5">
      {['GB','BR','ES','DE'].map(f=><span key={f} className={`border px-2 py-0.5 text-xs tracking-wide2 ${f==='BR'?'border-gold-400 text-gold-200 bg-bronze-900/80':'border-gold-800 text-gold-400 bg-black/60'}`}>{f}</span>)}
    </div>
    <img src="logo.webp" alt="Path of Survivor"
      className="absolute left-1/2 top-[2vh] -translate-x-1/2 w-[min(370px,74vw,46vh)] mix-blend-screen drop-shadow-[0_10px_26px_rgba(0,0,0,.85)]"/>
    <div className="poe-panel absolute left-1/2 bottom-[4.5vh] -translate-x-1/2 w-[min(640px,94vw)] px-5 py-4 outline outline-[3px] outline-black/60 outline-offset-[3px]">
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-5">
        <div className="flex-1 space-y-2.5">
          {[['Email',<input key="e" className="poe-input flex-1" value={email} onChange={e=>setEmail(e.target.value)} placeholder="seu@email.com"/>],
            ['Senha',<input key="p" type="password" className="poe-input flex-1" value={pass} onChange={e=>setPass(e.target.value)}
              onKeyDown={e=>e.key==='Enter'&&submit()} placeholder={mode==='create'?'crie uma senha':'sua senha'}/>],
            ['Gateway',<select key="g" className="poe-input flex-1 appearance-none"><option>São Paulo (BR)</option><option>Frankfurt (EU)</option><option>Washington (US)</option></select>]
          ].map(([label,field])=><div key={label} className="flex items-center gap-3"><label className="poe-label hidden lg:block">{label}</label>{field}</div>)}
          <label className="flex items-center gap-2 text-[#cbbd97] lg:pl-[86px]">
            <input type="checkbox" checked={saveLogin} onChange={e=>setSaveLogin(e.target.checked)} className="accent-gold-500 w-4 h-4"/>
            Salvar login neste navegador</label>
          <button className="lg:ml-[86px] w-full lg:w-[calc(100%-86px)] border border-gold-800 bg-gradient-to-b from-[#2c2418] to-[#171208] text-parchment py-1.5 hover:border-gold-500">
            <b className="text-gold-400">G</b>&nbsp; Entrar com Google</button>
        </div>
        <div className="flex flex-row flex-wrap lg:flex-col gap-2 lg:w-[168px]">
          <PoeButton big onClick={submit}>{mode==='login'?'Entrar':'Criar conta'}</PoeButton>
          <PoeButton onClick={()=>setMode(mode==='login'?'create':'login')}>{mode==='login'?'Criar conta':'Entrar'}</PoeButton>
          <PoeButton onClick={()=>onLogin({guest:true})}>Convidado</PoeButton>
          <PoeButton onClick={()=>setMsg('Path of Survivor — jogo de fã de Bruno (Chromick). Arte original gerada; dados da wiki/Path of Building.')}>Créditos</PoeButton>
          
        </div>
      </div>
      {msg&&<p className="text-center text-gold-300 mt-2">{msg}</p>}
    </div>
    <div className="absolute right-4 bottom-2.5 text-[#9a8a68] text-xs">v0.8 · arte de fã</div>
  </div>;
}
