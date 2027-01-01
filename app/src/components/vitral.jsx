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
