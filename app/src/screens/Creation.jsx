import React,{useEffect,useState} from 'react';
import {GemTooltip,gemImg} from '../components/ui.jsx';
import {VitralLogoInline,ClassPool,LightBeam,ClassPlate,AttrBar,CrossButton,
  BackChip,VnPanel,VnDivider,PortraitFrame,Caco} from '../components/vitral.jsx';
import {CLASS_MAP,STARTER_GEM,STARTER_SUPPORT} from '../engine/engine.js';
import {START_CLASSES,classArt,classIcon} from '../engine/vitral.js';

/* VITRAL NEGRO — criar personagem como na imagem aprovada
   (refs-ui/identidade/vitral-negro/...new-character-creatio...webp):
   logo central no topo, SOMENTE 3 classes sobre poças de luz rubi/ouro/
   teal com feixe na selecionada, placas de nome, painel direito com
   retrato/lore/atributos/habilidades iniciais/nome/ATRAVESSAR.
   Elementos da biblioteca reutilizável (components/vitral.jsx +
   public/vitral/ + classes .vn-*); medidas em ASSETS.md. */
function useVnScale(){
  const calc=()=>Math.min(1,window.innerHeight/1152,window.innerWidth/1900);
  const [s,setS]=useState(calc);
  useEffect(()=>{const f=()=>setS(calc());window.addEventListener('resize',f);
    return()=>window.removeEventListener('resize',f);},[]);
  return Math.max(.5,s);
}
const RANDOM_NAMES=['Dante Vesper','Lyra Nox','Brogan Thal','Isolde Mar','Caio Vidro',
  'Mira Rosácea','Tomas Caco','Vera Chumbo','Ivo Sino','Nara Fragmento'];
const validName=n=>/^[A-Za-zÀ-ÖØ-öø-ÿ0-9][A-Za-zÀ-ÖØ-öø-ÿ0-9 '\-]{1,23}$/.test(n.trim());
export default function Creation({onCreate,onBack}){
  const [cls,setCls]=useState('Ranger');const [name,setName]=useState('');
  const [gemTip,setGemTip]=useState(null);const [tried,setTried]=useState(false);
  const [hardcore,setHardcore]=useState(false);const [ssf,setSsf]=useState(false);
  const s=useVnScale();const u=n=>Math.round(n*s);
  const sel=START_CLASSES.find(c=>c.id===cls),c=CLASS_MAP[cls];
  const ok=validName(name);
  const create=()=>{if(!ok){setTried(true);return;}
    onCreate(name.trim(),cls,{hardcore,ssf});};
  useEffect(()=>{
    const f=e=>{
      if(e.key==='Escape')onBack&&onBack();
      else if(['1','2','3'].includes(e.key)&&!/INPUT|TEXTAREA/.test(e.target.tagName))
        setCls(START_CLASSES[+e.key-1].id);
    };
    window.addEventListener('keydown',f);
    return()=>window.removeEventListener('keydown',f);
  },[onBack]);
  /* atributos exibidos 1–10 derivados dos atributos reais de início */
  const disp=v=>Math.max(1,Math.min(10,Math.round(v/3.6)));
  const attrs=[['⚔','Força',disp(c.startStats.str)],['➶','Destreza',disp(c.startStats.dex)],
    ['♥','Vigor',disp((c.startStats.str+c.startStats.dex)/1.6)],
    ['✎','Inteligência',disp(c.startStats.int)],
    ['◎','Sorte',disp((c.startStats.dex+c.startStats.int)/1.7)]];
  const skills=[[STARTER_GEM[cls],'active','Gema inicial ligada'],
    [STARTER_SUPPORT[cls],'support','Suporte inicial ligado'],
    [null,null,'Eco · tecla F']];
  return <div className="fixed inset-0 h-[100dvh] overflow-hidden vn-font flex flex-col lg:flex-row"
    style={{background:'url(/vitral/bg-catedral.webp) center/cover no-repeat #05060a'}}>
    <div className="pointer-events-none absolute inset-0" style={{background:
      'radial-gradient(58% 62% at 36% 44%,transparent 30%,rgba(0,0,0,.66) 100%),linear-gradient(180deg,rgba(0,0,0,.42),transparent 24%,transparent 64%,rgba(0,0,0,.78))'}}/>
    {/* palco: voltar, logo, as 3 classes nas poças de luz */}
    <main className="relative flex-1 min-w-0 min-h-0 flex flex-col"
      style={{padding:`${u(22)}px ${u(36)}px 0`}}>
      <div className="relative shrink-0 flex items-start justify-between">
        <div>
          <BackChip scale={s} onClick={onBack}>Voltar</BackChip>
          <div className="uppercase" style={{marginTop:u(18),fontSize:u(19),letterSpacing:'.24em',
            color:'#e8dcc0',textShadow:'0 2px 8px #000'}}>
            <span style={{color:'#d4af37'}}>◆</span> Capítulo I
            <div style={{color:'#a99a78',marginTop:u(4)}}>A Catedral Partida</div>
          </div>
        </div>
        <div className="absolute left-1/2 -translate-x-1/2" style={{top:u(-6)}}>
          <VitralLogoInline scale={s}/>
        </div>
        <span aria-hidden style={{fontSize:u(24),color:'#a99a78',letterSpacing:'.4em',
          textShadow:'0 2px 8px #000'}}>⚙ ?</span>
      </div>
      <div className="relative flex-1 min-h-0 grid grid-cols-3" style={{marginTop:u(86)}}>
        {START_CLASSES.map(sc=>{const active=cls===sc.id;return (
          <div key={sc.id} className="relative min-w-0 flex flex-col items-center justify-end"
            style={{zIndex:active?3:1}}>
            {active&&<LightBeam color={sc.color} className="absolute"
              style={{position:'absolute',bottom:u(120),left:'50%',transform:'translateX(-50%)',
                width:u(340),height:u(560),maxHeight:'92%'}}/>}
            <button type="button" title={`${sc.name} — ${sc.attr}`} onClick={()=>setCls(sc.id)}
              className="relative flex flex-col items-center justify-end"
              style={{height:'100%',width:'100%'}}>
              <span aria-hidden className="absolute pointer-events-none" style={{bottom:u(118),left:'50%',
                transform:'translateX(-50%)',width:u(430),height:u(560),maxHeight:'92%',opacity:1,
                background:`radial-gradient(52% 58% at 50% 46%,rgba(0,0,0,.46),rgba(0,0,0,.2) 58%,transparent 78%)`}}/>
              <img src={classArt(sc.id,1)} alt={sc.name} data-stage="1"
                className="relative object-contain object-bottom pointer-events-none transition-all"
                style={{height:u(active?568:508),maxHeight:'calc(100% - '+u(150)+'px)',opacity:1,
                  filter:active
                    ?`brightness(1.24) contrast(1.1) saturate(1.14) drop-shadow(0 26px 30px rgba(0,0,0,.98)) drop-shadow(0 0 38px ${sc.glow})`
                    :`brightness(1.08) contrast(1.08) saturate(1.08) drop-shadow(0 22px 26px rgba(0,0,0,.98)) drop-shadow(0 0 22px ${sc.glow})`}}/>
              <ClassPool color={sc.color} selected={active}
                style={{width:u(566),maxWidth:'112%',marginTop:u(-96),
                  filter:`drop-shadow(0 0 ${u(active?42:20)}px ${sc.glow})`}}/>
            </button>
            <div className="relative shrink-0" style={{marginTop:u(-34),marginBottom:u(18)}}>
              <ClassPlate scale={s} color={sc.color} icon={sc.icon} name={sc.name}
                subtitle={sc.subtitle} selected={active} onClick={()=>setCls(sc.id)}/>
            </div>
          </div>);})}
      </div>
      <div className="relative shrink-0 flex items-center justify-between"
        style={{height:u(54),fontSize:u(19),color:'#cbbd97',textShadow:'0 2px 6px #000'}}>
        <span className="flex items-center" style={{gap:u(14)}}>
          <span className="vn-key" style={{fontSize:u(17)}}>ESC</span> Voltar
          <span className="vn-key" style={{fontSize:u(17),marginLeft:u(16)}}>1–3</span> Trocar classe
        </span>
        <span className="hidden xl:block" style={{color:'#a99a78'}}>
          <span style={{color:'#d4af37'}}>✦</span> O vitral se fecha sobre você: o visual evolui nos níveis 10 e 30.</span>
        <span className="hidden md:block" style={{color:'#a99a78'}}>Outras vozes ainda dormem no vitral.</span>
      </div>
    </main>
    {/* painel direito: lore, atributos, habilidades, nome, atravessar */}
    <aside className="relative shrink-0 flex flex-col min-h-0 w-full lg:w-auto">
      <VnPanel className="flex flex-col min-h-0 h-full"
        style={{width:u(620),maxWidth:'100vw',margin:`${u(14)}px ${u(16)}px ${u(14)}px 0`}}>
        <div className="relative flex flex-col min-h-0 h-full overflow-y-auto"
          style={{padding:`${u(20)}px ${u(34)}px ${u(14)}px`}}>
          <div className="flex shrink-0" style={{gap:u(26)}}>
            <PortraitFrame src={classIcon(cls,1)} alt={sel.name} size={u(116)}/>
            <div className="min-w-0 flex-1">
              <h2 className="uppercase" style={{fontSize:u(34),lineHeight:1.05,letterSpacing:'.05em',
                color:'#f2e7c8',textShadow:'0 3px 10px #000'}}>{sel.name}</h2>
              <p className="uppercase" style={{fontSize:u(20),lineHeight:1.25,letterSpacing:'.14em',
                color:sel.color,filter:'brightness(1.75)',marginTop:u(8),
                textShadow:'0 2px 6px #000'}}>{sel.title}</p>
              <div className="flex" style={{gap:u(30),marginTop:u(14)}}>
                {sel.traits.map(([icon,label])=>(
                  <span key={label} className="text-center">
                    <span aria-hidden className="block" style={{fontSize:u(25),color:'#d4af37',
                      textShadow:'0 2px 6px #000'}}>{icon}</span>
                    <span className="block" style={{fontSize:u(19),color:'#cbbd97',marginTop:u(4)}}>{label}</span>
                  </span>))}
              </div>
            </div>
          </div>
          <VnDivider style={{fontSize:u(20),margin:`${u(14)}px 0 ${u(10)}px`}}>História</VnDivider>
          {sel.lore.map((t,i)=><p key={i} className="shrink-0"
            style={{fontSize:u(19),lineHeight:1.38,color:'#e8dcc0',marginBottom:u(6),
              textShadow:'0 2px 6px #000'}}>{t}</p>)}
          <VnDivider style={{fontSize:u(20),margin:`${u(12)}px 0`}}>Atributos</VnDivider>
          <div className="flex flex-col shrink-0" style={{gap:u(8)}}>
            {attrs.map(([icon,label,v])=>
              <AttrBar key={label} scale={s} icon={icon} label={label} value={v}/>)}
          </div>
          <VnDivider style={{fontSize:u(20),margin:`${u(14)}px 0 ${u(10)}px`}}>Habilidades iniciais</VnDivider>
          <div className="grid grid-cols-3 shrink-0" style={{gap:u(16)}}>
            {skills.map(([n,k,extra],i)=>(
              <div key={i} className="text-center"
                onMouseMove={n?e=>setGemTip({x:e.clientX,y:e.clientY,
                  gem:{name:n,gemKind:k,quality:0},extra}):undefined}
                onMouseLeave={()=>setGemTip(null)}
                style={{cursor:n?'help':'default'}}>
                <span className="mx-auto flex items-center justify-center"
                  style={{width:u(58),height:u(58),border:'1px solid rgba(212,175,55,.65)',
                    background:'linear-gradient(180deg,rgba(30,24,14,.92),rgba(8,9,14,.95))',
                    boxShadow:'inset 0 0 0 3px rgba(0,0,0,.8),0 8px 18px rgba(0,0,0,.7)'}}>
                  {n?<img src={gemImg(n,k)} alt="" className="object-contain"
                      style={{width:u(44),height:u(44)}}
                      onError={e=>{e.currentTarget.style.display='none';}}/>
                    :<Caco style={{height:u(44),filter:`drop-shadow(0 0 12px ${sel.glow})`}}/>}
                </span>
                <span className="block" style={{fontSize:u(18),lineHeight:1.2,color:'#f2e7c8',
                  marginTop:u(10),textShadow:'0 2px 6px #000'}}>{n||sel.eco}</span>
                <span className="block" style={{fontSize:u(15),lineHeight:1.25,color:'#a99a78',
                  marginTop:u(3)}}>{extra}</span>
              </div>))}
          </div>
          <div className="flex shrink-0" style={{gap:u(16),marginTop:u(16)}}>
            <span className="vn-chip flex-1 justify-center" style={{fontSize:u(20),padding:`${u(10)}px ${u(8)}px`}}>
              ⚔ Arma: {sel.weapon}</span>
            <span className="vn-chip flex-1 justify-center" style={{fontSize:u(20),padding:`${u(10)}px ${u(8)}px`}}>
              ⛨ Armadura: {sel.armor}</span>
          </div>
          <div className="flex shrink-0 items-center" style={{gap:u(12),marginTop:u(14)}}>
            <span className="uppercase" style={{fontSize:u(18),letterSpacing:'.22em',color:'#a99a78'}}>Liga</span>
            {[['Standard',!hardcore&&!ssf,()=>{setHardcore(false);setSsf(false);}],
              ['HARDCORE',hardcore,()=>setHardcore(v=>!v)],
              ['SSF',ssf,()=>setSsf(v=>!v)]].map(([label,on,fn])=>(
              <button key={label} type="button" onClick={fn} aria-pressed={on}
                title={label==='HARDCORE'?'Morreu, vira Standard (personagem preservado)'
                  :label==='SSF'?'Solo Self-Found: sem baú compartilhado':undefined}
                className="uppercase" style={{fontSize:u(18),letterSpacing:'.16em',
                  padding:`${u(7)}px ${u(16)}px`,
                  color:on?'#ffe9a8':'#a99a78',
                  border:`1px solid ${on?'rgba(255,233,168,.85)':'rgba(212,175,55,.4)'}`,
                  background:on?'rgba(212,175,55,.18)':'rgba(5,6,10,.7)'}}>{label}</button>))}
          </div>
          <label className="uppercase shrink-0" htmlFor="vn-char-name"
            style={{fontSize:u(20),letterSpacing:'.24em',color:'#e8dcc0',
              marginTop:u(18),textShadow:'0 2px 6px #000'}}>Nome do personagem</label>
          <div className="flex shrink-0" style={{gap:u(12),marginTop:u(10)}}>
            <input id="vn-char-name" className="vn-nameinput" data-invalid={tried&&!ok?'true':'false'}
              value={name} maxLength={24} autoComplete="off"
              onChange={e=>{setName(e.target.value);setTried(false);}}
              placeholder="✎  Digite um nome..."
              style={{height:u(56),fontSize:u(23),padding:`0 ${u(22)}px`}}
              onKeyDown={e=>{if(e.key==='Enter')create();}}/>
            <button type="button" title="Nome aleatório" aria-label="Nome aleatório"
              className="vn-btn shrink-0"
              onClick={()=>{setName(RANDOM_NAMES[Math.floor(Math.random()*RANDOM_NAMES.length)]);
                setTried(false);}}
              style={{width:u(66),height:u(56),fontSize:u(30)}}>⚄</button>
          </div>
          <p className="shrink-0" style={{fontSize:u(19),minHeight:tried&&!ok?u(24):u(2),marginTop:u(4),
            color:tried&&!ok?'#ff8a7a':'#a99a78',textShadow:'0 2px 6px #000'}}>
            {tried&&!ok?'Dê um nome de 2 a 24 letras ao personagem.':''}</p>
          <div className="shrink-0" style={{marginTop:u(8)}}>
            <CrossButton scale={s} disabled={!ok} onClick={create}>Atravessar</CrossButton>
          </div>
          <p className="text-center shrink-0" style={{fontSize:u(17),color:'#a99a78',
            marginTop:u(8),textShadow:'0 2px 6px #000'}}>
            Entre na Catedral e enfrente o que restou.</p>
        </div>
      </VnPanel>
    </aside>
    <GemTooltip tip={gemTip}/>
  </div>;
}
