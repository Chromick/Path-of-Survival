import React from 'react';
/* VITRAL NEGRO — biblioteca UI reutilizável (assets em public/vitral/,
   tokens/classes .vn-* em index.css, catálogo em
   refs-ui/identidade/vitral-negro/ASSETS.md). Usar em todas as telas. */
export const VN={lead:'#0a0a0f',gold:'#d4af37',goldLight:'#ffe9a8',goldDark:'#8a6d1f',
  ruby:'#c1273a',rubyLight:'#ff5a4e',teal:'#1b7a6e',tealLight:'#5ff2dd',parchment:'#e8dcc0'};

export const Emblema=({className='',style})=>
  <img src="/vitral/emblema-sol-partido.svg" alt="" aria-hidden className={className} style={style}/>;
export const Caco=({className='',style})=>
  <img src="/vitral/caco.svg" alt="" aria-hidden className={className} style={style}/>;
export const DivisorImg=({className='',style})=>
  <img src="/vitral/divisor.svg" alt="" aria-hidden className={className} style={style}/>;
export const Canto=({className='',style})=>
  <img src="/vitral/canto-moldura.svg" alt="" aria-hidden
    className={`pointer-events-none absolute w-9 h-9 ${className}`} style={style}/>;
export function Cantos(){
  return <>
    <Canto className="top-0 left-0"/>
    <Canto className="top-0 right-0" style={{transform:'scaleX(-1)'}}/>
    <Canto className="bottom-0 left-0" style={{transform:'scaleY(-1)'}}/>
    <Canto className="bottom-0 right-0" style={{transform:'scale(-1,-1)'}}/>
  </>;
}
/* Lettering da logo: VITRAL espaçado com emblema no centro sobre NEGRO
   grande em ouro, como na imagem alvo do login. */
export function VitralLogo({scale=1}){
  const u=n=>`calc(${n}px * ${scale})`;
  return <div className="relative flex flex-col items-center select-none pointer-events-none vn-font"
    role="img" aria-label="Vitral Negro">
    <div className="relative flex items-center justify-center" style={{height:u(76)}}>
      <span className="vn-gold-text font-bold" style={{fontSize:u(64),letterSpacing:'.42em',textIndent:'.42em',lineHeight:1}}>VITRAL</span>
      <Emblema className="absolute left-1/2 -translate-x-1/2" style={{height:u(142),top:u(-54),
        filter:'drop-shadow(0 0 18px rgba(212,175,55,.5)) drop-shadow(0 8px 16px rgba(0,0,0,.9))'}}/>
    </div>
    <div className="vn-gold-text font-bold" style={{fontSize:u(146),letterSpacing:'.06em',lineHeight:.98}}>NEGRO</div>
    <DivisorImg className="opacity-90" style={{width:u(620),marginTop:u(6)}}/>
    <div style={{fontSize:u(17),letterSpacing:'.52em',textIndent:'.52em',color:'#d8c9a3',
      textShadow:'0 2px 6px #000',marginTop:u(4)}}>DARK FANTASY&nbsp;&nbsp;•&nbsp;&nbsp;ACTION RPG</div>
  </div>;
}
export const VnPanel=({className='',children,style})=>
  <div className={`vn-panel ${className}`} style={style}><Cantos/>{children}</div>;
export const VnDivider=({children,className='',style})=>
  <div className={`vn-divider ${className}`} style={style}><span>{children}</span></div>;

/* ---- Seleção de personagem (imagem alvo aprovada) ---- */
/* Cor de vidro por classe: as 3 iniciais + antigas preservadas. */
export const VN_CLASS_COLOR={Marauder:'#c1273a',Ranger:'#d4af37',Witch:'#1b7a6e',
  Duelist:'#b3541e',Templar:'#c9a44e',Shadow:'#5b3a8a',Scion:'#2a6a8a'};
export const vnClassColor=cls=>VN_CLASS_COLOR[cls]||'#8a6d1f';
/* Logo empilhada da seleção/criação: emblema grande sobre VITRAL,
   NEGRO espaçado menor, divisor e subtítulo da tela. */
export function VitralLogoStacked({scale=1,subtitle='Selecione seu personagem'}){
  const u=n=>`calc(${n}px * ${scale})`;
  return <div className="relative flex flex-col items-start select-none pointer-events-none vn-font"
    role="img" aria-label="Vitral Negro">
    <Emblema style={{height:u(196),marginLeft:u(118),
      filter:'drop-shadow(0 0 22px rgba(212,175,55,.45)) drop-shadow(0 10px 18px rgba(0,0,0,.9))'}}/>
    <div className="vn-gold-text font-bold" style={{fontSize:u(104),letterSpacing:'.1em',lineHeight:.95,marginTop:u(-8)}}>VITRAL</div>
    <div className="flex items-center" style={{gap:u(16),marginTop:u(6),width:u(430)}}>
      <span className="flex-1" style={{height:1,background:'linear-gradient(90deg,transparent,rgba(212,175,55,.8))'}}/>
      <span style={{color:'#d4af37',fontSize:u(15)}}>◆</span>
      <span className="vn-gold-text font-bold" style={{fontSize:u(46),letterSpacing:'.62em',textIndent:'.1em',lineHeight:1}}>NEGRO</span>
      <span style={{color:'#d4af37',fontSize:u(15)}}>◆</span>
      <span className="flex-1" style={{height:1,background:'linear-gradient(90deg,rgba(212,175,55,.8),transparent)'}}/>
    </div>
    {subtitle&&<div style={{fontSize:u(21),letterSpacing:'.34em',color:'#e8dcc0',
      textShadow:'0 2px 8px #000',marginTop:u(16),textTransform:'uppercase'}}>{subtitle}</div>}
  </div>;
}
export const RosaceaPool=({className='',style})=>
  <img src="/vitral/poca-rosacea.svg" alt="" aria-hidden className={className} style={style}/>;
/* Retrato com moldura de cacos sobre o busto da classe. */
export function PortraitFrame({src,alt='',size,style}){
  return <span className="relative block shrink-0 overflow-hidden" style={{width:size,height:size,...style}}>
    <img src={src} alt={alt} className="absolute inset-0 w-full h-full object-cover object-top"
      onError={e=>{e.currentTarget.style.display='none';}}/>
    <img src="/vitral/moldura-retrato.svg" alt="" aria-hidden
      className="absolute inset-0 w-full h-full pointer-events-none"/>
  </span>;
}
/* Card-caco de personagem salvo: retrato, nome, classe colorida, chip de
   nível e barra de XP segmentada; selecionado acende na cor da classe. */
export function CharCard({scale=1,color,selected,portrait,name,classLabel,level,xpPct=0,onClick,onDoubleClick}){
  const u=n=>Math.round(n*scale);
  return <button type="button" data-selected={selected?'true':'false'} onClick={onClick}
    onDoubleClick={onDoubleClick} className="vn-card flex items-stretch overflow-hidden"
    style={{'--vn-card':color,height:u(152),padding:u(10),gap:u(20)}}>
    <PortraitFrame src={portrait} alt={classLabel} size={u(132)}/>
    <span className="min-w-0 flex-1 flex flex-col justify-center" style={{gap:u(5)}}>
      <span className="flex items-start justify-between" style={{gap:u(10)}}>
        <b className="truncate uppercase" style={{fontSize:u(35),lineHeight:1.05,letterSpacing:'.04em',
          color:'#f2e7c8',textShadow:'0 3px 8px #000'}}>{name}</b>
        {selected&&<span className="absolute uppercase" style={{top:u(8),right:u(10),fontSize:u(12),
          letterSpacing:'.2em',color:'#ffe9a8',background:'rgba(5,6,10,.82)',
          border:'1px solid rgba(212,175,55,.7)',padding:`${u(3)}px ${u(10)}px`}}>Selecionado</span>}
      </span>
      <span className="truncate" style={{fontSize:u(26),lineHeight:1.1,color,
        filter:'brightness(1.65)',textShadow:'0 2px 6px #000'}}>{classLabel}</span>
      <span className="flex items-center" style={{gap:u(14)}}>
        <span className="vn-chip" style={{fontSize:u(21)}}>Nv. {level}</span>
        <span className="vn-xpbar flex-1" style={{height:u(10)}}>
          {Array.from({length:10}).map((_,i)=>
            <i key={i} className={xpPct*10>i?'on':''}/>)}
        </span>
      </span>
    </span>
    <span aria-hidden className="self-center shrink-0" style={{color:'#d4af37',fontSize:u(26),
      opacity:selected?1:.45,textShadow:'0 0 12px rgba(212,175,55,.6)'}}>◆</span>
  </button>;
}
/* Botões grandes da seleção: JOGAR rubi, CRIAR teal, EXCLUIR escuro. */
export function ActionButton({scale=1,kind='play',icon,children,...props}){
  const u=n=>Math.round(n*scale);
  const h=kind==='delete'?74:88;
  return <button type="button" {...props} className={`vn-action vn-action-${kind} flex items-center`}
    style={{height:u(h),fontSize:u(kind==='play'?46:kind==='create'?38:34),whiteSpace:'nowrap',
      letterSpacing:kind==='play'?'.34em':'.2em',textIndent:kind==='play'?'.34em':'.2em',
      padding:`0 ${u(30)}px`,gap:u(16)}}>
    {icon&&<span aria-hidden className="shrink-0" style={{fontSize:u(38),textIndent:0,
      filter:'drop-shadow(0 3px 6px rgba(0,0,0,.85))'}}>{icon}</span>}
    <span className="flex-1 text-center">{children}</span>
    <span aria-hidden className="shrink-0" style={{fontSize:u(20),color:'rgba(255,233,168,.75)',textIndent:0}}>◆</span>
  </button>;
}
export function ResourceBar({scale=1,label,icon,value,max,color}){
  const u=n=>Math.round(n*scale);
  const pct=max>0?Math.min(100,Math.max(0,value/max*100)):0;
  return <div className="flex items-center" style={{gap:u(14)}}>
    <span aria-hidden style={{color,fontSize:u(24),width:u(28),textAlign:'center',
      textShadow:'0 2px 6px #000'}}>{icon}</span>
    <span className="uppercase" style={{fontSize:u(21),letterSpacing:'.18em',color:'#e8dcc0',
      width:u(128),textShadow:'0 2px 6px #000'}}>{label}</span>
    <span className="vn-bar flex-1" style={{height:u(24)}}>
      <i style={{width:pct+'%',background:`linear-gradient(180deg,${color},color-mix(in srgb,${color} 55%,#000))`,
        boxShadow:`0 0 14px ${color}`}}/>
      <b className="absolute inset-0 flex items-center justify-end" style={{fontSize:u(19),
        color:'#f2e7c8',paddingRight:u(12),textShadow:'0 1px 4px #000'}}>
        {value.toLocaleString('pt-BR')} / {max.toLocaleString('pt-BR')}</b>
    </span>
  </div>;
}
export function StatDiamond({scale=1,icon,color='#d4af37'}){
  const u=n=>Math.round(n*scale);
  return <span className="vn-diamond" style={{width:u(62),height:u(62)}}>
    <span aria-hidden style={{color,fontSize:u(30),textShadow:'0 2px 6px #000'}}>{icon}</span>
  </span>;
}
