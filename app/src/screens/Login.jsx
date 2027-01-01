import React,{useEffect,useState} from 'react';
import {VitralLogo,VnPanel,VnDivider,Caco} from '../components/vitral.jsx';

/* VITRAL NEGRO — login como na imagem aprovada
   (refs-ui/identidade/vitral-negro/...login-screen-concept...webp):
   catedral com sol partido, lettering VITRAL/NEGRO, painel ACESSO AO REINO.
   Elementos vêm da biblioteca reutilizável (components/vitral.jsx +
   public/vitral/ + classes .vn-*). Proporções medidas da imagem 2048×1152
   e escaladas pela altura da viewport (ver ASSETS.md). */
function useScale(){
  const calc=()=>Math.min(1,window.innerHeight/1152,window.innerWidth/1500);
  const [s,setS]=useState(calc);
  useEffect(()=>{const f=()=>setS(calc());window.addEventListener('resize',f);
    return()=>window.removeEventListener('resize',f);},[]);
  return Math.max(.52,s);
}
export default function Login({onLogin}){
  const [mode,setMode]=useState('login');
  const [email,setEmail]=useState('');const [pass,setPass]=useState('');
  const [saveLogin,setSaveLogin]=useState(true);const [msg,setMsg]=useState('');
  const [showPass,setShowPass]=useState(false);
  const s=useScale();const u=n=>Math.round(n*s);
  const submit=()=>{
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return setMsg('Digite um e-mail válido.');
    if(pass.length<4)return setMsg('A senha precisa de pelo menos 4 caracteres.');
    const err=onLogin({email:email.trim().toLowerCase(),pass,create:mode==='create',remember:saveLogin});
    if(err)setMsg(err);
  };
  const inputStyle={height:u(54),fontSize:u(21),paddingLeft:u(58),paddingRight:u(46)};
  const iconStyle={width:u(26),height:u(26),left:u(18)};
  return <div className="fixed inset-0 h-[100dvh] overflow-hidden vn-font"
    style={{background:'url(/vitral/bg-catedral.webp) center/cover no-repeat #05060a'}}>
    <div className="absolute inset-0" style={{background:
      'radial-gradient(60% 46% at 50% 30%,transparent 40%,rgba(0,0,0,.45) 100%),linear-gradient(180deg,rgba(0,0,0,.25),transparent 30%,transparent 62%,rgba(0,0,0,.55))'}}/>
    <div className="relative h-full flex flex-col items-center justify-center" style={{gap:u(34),padding:u(18)}}>
      <VitralLogo scale={s}/>
      <VnPanel style={{width:u(610),maxWidth:'94vw'}}>
        <Caco className="absolute left-1/2 -translate-x-1/2 z-10"
          style={{height:u(74),top:u(-40),filter:'drop-shadow(0 0 14px rgba(212,175,55,.55))'}}/>
        <div className="relative" style={{padding:`${u(34)}px ${u(58)}px ${u(26)}px`}}>
          <VnDivider style={{fontSize:u(19)}}>{mode==='login'?'Acesso ao Reino':'Novo Juramento'}</VnDivider>
          <div className="relative" style={{marginTop:u(26)}}>
            <svg viewBox="0 0 24 24" aria-hidden className="absolute top-1/2 -translate-y-1/2" style={iconStyle}
              fill="none" stroke="#d4af37" strokeWidth="1.6"><rect x="2.5" y="5" width="19" height="14" rx="1.5"/><path d="M3 6.5 L12 13 L21 6.5"/></svg>
            <input className="vn-input" style={inputStyle} value={email} autoComplete="email"
              onChange={e=>setEmail(e.target.value)} placeholder="Seu e-mail"/>
          </div>
          <div className="relative" style={{marginTop:u(18)}}>
            <svg viewBox="0 0 24 24" aria-hidden className="absolute top-1/2 -translate-y-1/2" style={iconStyle}
              fill="none" stroke="#d4af37" strokeWidth="1.6"><rect x="5" y="10.5" width="14" height="9.5" rx="1.5"/><path d="M8 10.5 V7.5 a4 4 0 0 1 8 0 v3"/><circle cx="12" cy="15.2" r="1.6" fill="#d4af37"/></svg>
            <input className="vn-input" style={inputStyle} type={showPass?'text':'password'} value={pass}
              autoComplete={mode==='create'?'new-password':'current-password'}
              onChange={e=>setPass(e.target.value)} onKeyDown={e=>e.key==='Enter'&&submit()}
              placeholder={mode==='create'?'Crie uma senha':'Senha'}/>
            <button type="button" aria-label={showPass?'Ocultar senha':'Mostrar senha'}
              onClick={()=>setShowPass(v=>!v)}
              className="absolute top-1/2 -translate-y-1/2 opacity-80 hover:opacity-100"
              style={{right:u(16),width:u(28),height:u(28)}}>
              <svg viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="1.6">
                <path d="M2.5 12 C6 5.5 18 5.5 21.5 12 C18 18.5 6 18.5 2.5 12 Z"/><circle cx="12" cy="12" r="3.2"/>
                {!showPass&&<path d="M4 20 L20 4"/>}</svg>
            </button>
          </div>
          <div className="flex items-center justify-between" style={{marginTop:u(16),fontSize:u(18)}}>
            <button type="button" onClick={()=>setSaveLogin(v=>!v)}
              className="flex items-center text-[#cbbd97] hover:text-[#ffe9a8]" style={{gap:u(10)}}>
              <span className="flex items-center justify-center border"
                style={{width:u(20),height:u(20),borderColor:'rgba(212,175,55,.7)',background:'rgba(0,0,0,.7)',
                  color:saveLogin?'#ffe9a8':'transparent',fontSize:u(15),lineHeight:1}}>✓</span>
              Lembrar de mim
            </button>
            <button type="button" className="text-[#7fd8c8] hover:underline underline-offset-4"
              onClick={()=>setMsg('Conta local: crie uma nova com o mesmo e-mail ou entre como convidado.')}>
              Esqueci minha senha</button>
          </div>
          <button className="vn-btn-primary w-full" onClick={submit}
            style={{height:u(62),fontSize:u(27),marginTop:u(24)}}>
            {mode==='login'?'Entrar':'Criar conta'}</button>
          <VnDivider style={{fontSize:u(16),marginTop:u(20),letterSpacing:'.2em'}}>ou</VnDivider>
          <div className="grid grid-cols-2" style={{gap:u(18),marginTop:u(18)}}>
            <button className="vn-btn flex items-center justify-center" style={{height:u(56),fontSize:u(20),gap:u(10)}}
              onClick={()=>{setMode(mode==='login'?'create':'login');setMsg('');}}>
              <span aria-hidden style={{color:'#d4af37'}}>✒</span>
              {mode==='login'?'Criar conta':'Já tenho conta'}</button>
            <button className="vn-btn flex items-center justify-center" style={{height:u(56),fontSize:u(20),gap:u(10)}}
              onClick={()=>onLogin({guest:true})}>
              <span aria-hidden style={{color:'#d4af37'}}>♟</span>Convidado</button>
          </div>
          <button type="button" className="w-full text-center text-[#a99a78] hover:text-[#ffe9a8]"
            style={{fontSize:u(16),marginTop:u(14)}}
            onClick={()=>setMsg('Login com Google em breve — por enquanto use e-mail ou convidado.')}>
            <b style={{color:'#d4af37'}}>G</b>&nbsp; Entrar com Google <span className="opacity-70">(em breve)</span>
          </button>
          {msg&&<p className="text-center" style={{color:'#ffe9a8',fontSize:u(18),marginTop:u(12),
            textShadow:'0 2px 6px #000'}}>{msg}</p>}
          <VnDivider style={{fontSize:u(15),marginTop:u(20)}}>Retorne à Catedral</VnDivider>
        </div>
      </VnPanel>
    </div>
    <div className="absolute text-[#cbbd97]" style={{left:u(34),bottom:u(26),fontSize:u(17),lineHeight:1.5,textShadow:'0 2px 6px #000'}}>
      © VITRAL NEGRO<br/><span className="opacity-80">Todos os direitos reservados.</span>
    </div>
    <div className="absolute text-right text-[#cbbd97]" style={{right:u(34),bottom:u(26),fontSize:u(17),lineHeight:1.5,textShadow:'0 2px 6px #000'}}>
      v0.1.0-alpha<br/>BUILD&nbsp; 0427
    </div>
  </div>;
}
