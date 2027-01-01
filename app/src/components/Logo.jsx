import React from 'react';
/* VITRAL NEGRO — logo desenhada em código: sol partido em cacos de vitral
   (ouro/rubi/teal, linhas de chumbo) sobre o nome. Sem imagem, escala livre. */
export function BrokenSun({className=''}){
  const shards=[
    'M60 6 L74 34 L60 46 L46 34 Z','#d4af37',
    'M84 16 L92 46 L74 40 L74 34 Z','#c1273a',
    'M104 38 L92 62 L78 48 L92 46 Z','#1b7a6e',
    'M106 72 L82 84 L76 64 L92 62 Z','#d4af37',
    'M84 98 L62 92 L68 74 L82 84 Z','#c1273a',
    'M52 102 L44 80 L58 72 L62 92 Z','#1b7a6e',
    'M24 88 L38 66 L50 76 L44 80 Z','#d4af37',
    'M14 56 L36 50 L40 64 L38 66 Z','#c1273a',
    'M22 26 L44 36 L38 50 L36 50 Z','#1b7a6e',
    'M60 46 L74 40 L78 48 L68 74 L58 72 L50 76 L40 64 L38 50 L46 34 Z','#ffe9a8',
  ];
  const paths=[];for(let i=0;i<shards.length;i+=2)
    paths.push(<path key={i} d={shards[i]} fill={shards[i+1]} fillOpacity=".88"
      stroke="#0a0a0f" strokeWidth="3" strokeLinejoin="round"/>);
  return <svg viewBox="0 0 120 112" className={className} aria-hidden="true"
    style={{filter:'drop-shadow(0 0 18px rgba(212,175,55,.45)) drop-shadow(0 10px 22px rgba(0,0,0,.9))'}}>
    {paths}
    <path d="M46 34 L58 58 L50 76 M74 40 L62 58 L68 74 M38 50 L58 58 L78 48"
      fill="none" stroke="#0a0a0f" strokeWidth="2.4"/>
    <circle cx="60" cy="58" r="5" fill="#0a0a0f" stroke="#ffe9a8" strokeWidth="2"/>
  </svg>;
}
export default function Logo({className='',sunClass='h-[38%]'}){
  return <div className={`flex flex-col items-center pointer-events-none select-none ${className}`}
    role="img" aria-label="Vitral Negro">
    <BrokenSun className={`${sunClass} w-auto`}/>
    <div className="text-center leading-none mt-[0.08em]"
      style={{fontFamily:'Georgia,Palatino,serif'}}>
      <span className="block font-bold tracking-[.18em] text-[1em]"
        style={{background:'linear-gradient(180deg,#ffe9a8,#d4af37 55%,#8a6d1f)',
          WebkitBackgroundClip:'text',backgroundClip:'text',color:'transparent',
          textShadow:'none',filter:'drop-shadow(0 3px 6px rgba(0,0,0,.85))'}}>VITRAL</span>
      <span className="block tracking-[.62em] text-[.42em] mt-[.18em] ml-[.62em] text-[#e8dcc0]"
        style={{textShadow:'0 2px 5px #000'}}>NEGRO</span>
    </div>
  </div>;
}
