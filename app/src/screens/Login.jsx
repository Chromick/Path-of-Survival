import React,{useState} from 'react';

// Tela de login fiel ao PoE1: bandeiras no canto superior esquerdo, logo grande
// no topo centro, painel escuro embaixo centro com Email/Senha/Gateway à
// esquerda e coluna de botões à direita, log de conexão no canto inferior.
const FLAGS=[
  ['GB','linear-gradient(180deg,#012169 33%,#fff 33% 66%,#C8102E 66%)'],
  ['FR','linear-gradient(90deg,#0055A4 33%,#fff 33% 66%,#EF4135 66%)'],
  ['DE','linear-gradient(180deg,#000 33%,#DD0000 33% 66%,#FFCE00 66%)'],
  ['BR','linear-gradient(180deg,#009739 55%,#FEDD00 55% 78%,#012169 78%)'],
  ['RU','linear-gradient(180deg,#fff 33%,#0039A6 33% 66%,#D52B1E 66%)'],
  ['TH','linear-gradient(180deg,#A51931 20%,#F4F5F8 20% 40%,#2D2A4A 40% 60%,#F4F5F8 60% 80%,#A51931 80%)'],
  ['ES','linear-gradient(180deg,#AA151B 25%,#F1BF00 25% 75%,#AA151B 75%)'],
  ['KR','linear-gradient(180deg,#fff 50%,#CD2E3A 50% 75%,#0047A0 75%)'],
  ['JP','radial-gradient(circle at 50% 50%,#BC002D 26%,#fff 27%)'],
];
const btn="w-full border border-[#6b5626] bg-gradient-to-b from-[#5a4322] via-[#3d2c14] to-[#1e1508] text-gold-200 tracking-[.14em] uppercase shadow-[inset_0_1px_0_rgba(255,220,150,.35),inset_0_-8px_14px_rgba(0,0,0,.55),0_3px_8px_rgba(0,0,0,.7)] [text-shadow:0_2px_3px_#000] hover:border-gold-400 hover:brightness-125 active:translate-y-px transition py-1.5 text-sm";
const Corner=({className})=>(
  <span aria-hidden className={`pointer-events-none absolute w-3.5 h-3.5 rotate-45 border border-gold-500 bg-gradient-to-br from-bronze-500 to-bronze-900 shadow-[0_0_6px_rgba(0,0,0,.9)] ${className}`}/>);

export default function Login({onLogin}){
  const [mode,setMode]=useState('login');
  const [email,setEmail]=useState('');const [pass,setPass]=useState('');
  const [saveLogin,setSaveLogin]=useState(true);const [msg,setMsg]=useState('');
  const [lang,setLang]=useState('BR');
  const submit=()=>{
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return setMsg('Digite um email válido, exilado.');
    if(pass.length<4)return setMsg('A senha precisa de pelo menos 4 caracteres.');
    const err=onLogin({email:email.trim().toLowerCase(),pass,create:mode==='create',remember:saveLogin});
    if(err)setMsg(err);
  };
  const field=(label,node)=>(
    <div className="flex items-center gap-3">
      <label className="hidden sm:block w-[86px] shrink-0 text-right text-gold-300 tracking-[.12em] uppercase text-[13px] [text-shadow:0_2px_3px_#000]">{label}</label>
      {node}
    </div>);
  const inputCls="flex-1 min-w-0 bg-gradient-to-b from-[#04060a] to-[#0b0e15] border border-[#6b5626] text-parchment px-3 py-1.5 text-sm shadow-[inset_0_3px_10px_#000,inset_0_0_0_1px_rgba(0,0,0,.8)] focus:border-gold-400 focus:outline-none focus:shadow-[inset_0_3px_10px_#000,0_0_10px_rgba(217,185,106,.35)] placeholder:text-[#6f6248]";
  return <div className="fixed inset-0 h-[100dvh] overflow-hidden flex flex-col items-center justify-center gap-[2.5dvh] py-[2.5dvh] px-3 bg-[linear-gradient(180deg,rgba(6,8,14,.18),rgba(4,5,9,.38)_55%,rgba(2,3,5,.88)),url(/login-bg-v3.webp)] bg-cover bg-center">
    {/* bandeiras de idioma — canto superior esquerdo, como no PoE */}
    <div className="absolute top-3 left-3.5 flex gap-1">
      {FLAGS.map(([code,bg])=>(
        <button key={code} title={code} onClick={()=>setLang(code)}
          className={`w-[26px] h-[17px] border shadow-[0_2px_5px_rgba(0,0,0,.8)] transition ${lang===code?'border-gold-300 brightness-110 scale-110':'border-black/70 opacity-75 hover:opacity-100'}`}
          style={{background:bg}}/>))}
    </div>
    {/* logo grande no topo, sem retângulo */}
    <img src="logo.webp" alt="Path of Survivor"
      className="shrink min-h-0 h-[clamp(84px,23dvh,185px)] w-auto max-w-[min(380px,82vw)] object-contain mix-blend-screen drop-shadow-[0_14px_30px_rgba(0,0,0,.9)] pointer-events-none select-none"/>
    {/* painel de login */}
    <div className="shrink-0 w-[min(640px,96vw)]">
      <div className="relative border border-[#8a743f] bg-[linear-gradient(rgba(26,19,11,.92),rgba(13,9,6,.96)),url(/login-bg-v3.webp)] bg-[length:cover,900px] shadow-[inset_0_0_0_1px_#000,inset_0_0_40px_rgba(0,0,0,.9),0_24px_60px_rgba(0,0,0,.75)] outline outline-1 outline-[#2a1f0e] outline-offset-[5px] px-4 py-3.5 sm:px-6">
        <Corner className="-top-[7px] -left-[7px]"/><Corner className="-top-[7px] -right-[7px]"/>
        <Corner className="-bottom-[7px] -left-[7px]"/><Corner className="-bottom-[7px] -right-[7px]"/>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 space-y-2.5">
            {field('Email',<input className={inputCls} value={email} onChange={e=>setEmail(e.target.value)} placeholder="seu@email.com" autoComplete="email"/>)}
            {field('Senha',<input type="password" className={inputCls} value={pass} onChange={e=>setPass(e.target.value)}
              onKeyDown={e=>e.key==='Enter'&&submit()} placeholder={mode==='create'?'crie uma senha':'sua senha'} autoComplete={mode==='create'?'new-password':'current-password'}/>)}
            {field('Gateway',<span className="relative flex-1 min-w-0">
              <select className={`${inputCls} w-full appearance-none pr-8 cursor-pointer`}>
                <option>São Paulo (BR)</option><option>Frankfurt (EU)</option><option>Washington (US)</option>
              </select>
              <span aria-hidden className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gold-400 text-xs">▼</span>
            </span>)}
            <div className="flex items-center gap-4 sm:pl-[98px] pt-0.5">
              <button type="button" onClick={()=>setSaveLogin(v=>!v)} className="flex items-center gap-2 text-[#cbbd97] text-sm hover:text-gold-200">
                <span className={`w-[17px] h-[17px] shrink-0 border border-[#8a743f] bg-black/70 shadow-[inset_0_2px_5px_#000] flex items-center justify-center text-gold-300 text-[13px] leading-none ${saveLogin?'':'text-transparent'}`}>✓</span>
                Salvar login
              </button>
              <button type="button" onClick={()=>setMsg('Conta local: crie uma nova com o mesmo email ou entre como convidado.')}
                className="text-[#9a8a68] text-sm underline-offset-2 hover:text-gold-300 hover:underline">Esqueci a senha</button>
            </div>
            <div className="sm:pl-[98px]">
              <button type="button" onClick={()=>setMsg('Login com Google em breve — por enquanto use email ou convidado.')}
                className="w-full border border-[#4d3d1e] bg-gradient-to-b from-[#241a0d] to-[#120c05] text-[#cbbd97] py-1.5 text-sm tracking-wide shadow-[inset_0_1px_0_rgba(255,220,150,.18),0_3px_8px_rgba(0,0,0,.6)] hover:border-gold-500 hover:text-gold-200 transition">
                <b className="text-gold-400">G</b>&nbsp; Entrar com Google</button>
            </div>
          </div>
          {/* coluna de botões à direita, como no PoE */}
          <div className="flex flex-row flex-wrap sm:flex-col gap-2 sm:w-[164px] shrink-0">
            <button className={`${btn} !py-2 text-base font-bold`} onClick={submit}>{mode==='login'?'Entrar':'Criar conta'}</button>
            <button className={btn} onClick={()=>setMode(mode==='login'?'create':'login')}>{mode==='login'?'Criar conta':'Entrar'}</button>
            <button className={btn} onClick={()=>onLogin({guest:true})}>Convidado</button>
            <button className={btn} onClick={()=>setMsg('Liga Standard — sobreviva à horda, equipamento e baú permanentes.')}>Liga</button>
            <button className={btn} onClick={()=>setMsg('Path of Survivor — jogo de fã de Bruno (Chromick). Arte original gerada; dados da wiki/Path of Building.')}>Créditos</button>
          </div>
        </div>
        {msg&&<p className="text-center text-gold-300 mt-3 [text-shadow:0_2px_4px_#000]">{msg}</p>}
      </div>
    </div>
    {/* log de conexão + versão, cantos inferiores como no PoE */}
    <div className="absolute left-3.5 bottom-2.5 text-[11px] leading-tight text-[#8d7c58] [text-shadow:0_1px_3px_#000] hidden sm:block">
      Conectando ao servidor de login...<br/>Conectado ao servidor de login.
    </div>
    <div className="absolute right-3.5 bottom-2.5 text-[#9a8a68] text-xs [text-shadow:0_1px_3px_#000]">v0.8 · arte de fã</div>
  </div>;
}
