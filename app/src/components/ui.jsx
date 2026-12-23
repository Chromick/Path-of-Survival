import React from 'react';
export const Plaque=({children,className=''})=>(
  <span className={`inline-block px-9 py-1.5 text-gold-200 tracking-plaque text-lg bg-gradient-to-b from-gold-700 via-bronze-700 to-bronze-900 border border-gold-500 [clip-path:polygon(4%_0,96%_0,100%_50%,96%_100%,4%_100%,0_50%)] [text-shadow:0_2px_4px_#000] ${className}`}>{children}</span>);
export const PoeButton=({big,children,className='',...p})=>(
  <button {...p} className={`border border-gold-700 text-gold-200 tracking-wide2 shadow-btn [text-shadow:0_2px_3px_#000] hover:border-gold-400 hover:brightness-125 transition px-5 ${big?'py-2.5 text-[17px] bg-gradient-to-b from-bronze-500 via-bronze-700 to-bronze-900':'py-1.5 bg-gradient-to-b from-[#4d3a1c] via-bronze-900 to-[#1a1206]'} ${className}`}>{children}</button>);
/* Voltar SEMPRE no topo, fixo e visível (pedido do Bruno): position fixed,
   z alto acima de qualquer painel, alvo grande, contraste forte. */
export const BackButton=({onClick,label='← Voltar',title})=>(
  <button onClick={onClick} title={title||label} aria-label={label}
    className="fixed top-3 left-3 z-[200] min-h-[48px] px-5 py-2.5 text-[16px] font-bold tracking-wide text-gold-100 bg-gradient-to-b from-bronze-500 via-bronze-700 to-bronze-900 border-2 border-gold-400 shadow-[0_6px_22px_rgba(0,0,0,.9),inset_0_1px_0_rgba(255,232,175,.5)] [text-shadow:0_2px_3px_#000] hover:border-white hover:brightness-125 active:brightness-90 cursor-pointer">
    {label}</button>);
export const Toggle=({on,onClick})=>(
  <button onClick={onClick} className={`w-[34px] h-[34px] rounded-full border-2 border-gold-700 text-white shrink-0 ${on?'bg-[radial-gradient(circle_at_38%_32%,#ffb27a,#8e3a12_72%)]':'bg-[radial-gradient(circle_at_38%_32%,#9a9aa2,#33333c_72%)] text-[#888]'}`}>{on?'✓':'✕'}</button>);
export const ClassIcon=({cls,asc,size=54})=>(
  <span className="relative inline-block">
    <img src={`icon-${cls.toLowerCase()}.webp`} alt={cls} style={{width:size,height:size}}
      className="object-cover border-2 border-gold-700 rounded shadow-[0_4px_14px_rgba(0,0,0,.7)] [image-rendering:pixelated]"/>
    {asc&&<span className="absolute -right-1.5 -bottom-1.5 bg-gradient-to-b from-bronze-500 to-bronze-900 border border-gold-500 text-gold-300 text-[10px] px-1.5 rounded-full">★ {asc.split(' ')[0]}</span>}
  </span>);
const RING={red:'#e04a3a',green:'#4ae06a',blue:'#4a9ae0',white:'#f2f2f2'};
export const SocketGrid=({item,group,zoom=1})=>{
  if(!item?.sockets?.length)return <span className="text-sm text-muted">sem soquetes</span>;
  const order=[0,1,3,2,4,5].filter(i=>i<item.sockets.length);
  return <span className="inline-grid grid-cols-[repeat(2,25px)] gap-x-[15px] gap-y-[9px] justify-center p-1" style={{zoom}}>
    {order.map((idx,pos)=>{
      const next=order[pos+1];
      const linked=next!==undefined&&idx<item.links&&next<item.links;
      const linkCls=linked?(pos%2===0?'after:content-[""] after:absolute after:-right-4 after:top-1/2 after:-translate-y-1/2 after:w-[15px] after:h-[6px] after:rounded after:bg-gradient-to-b after:from-gold-300 after:to-gold-600'
        :(pos===1||pos===3)?'after:content-[""] after:absolute after:left-1/2 after:-bottom-[11px] after:-translate-x-1/2 after:w-[6px] after:h-[10px] after:rounded after:bg-gold-500':''):'';
      const hasGem=group&&(idx===0||group.supports?.[idx-1]);
      return <span key={idx} title={`soquete ${item.sockets[idx]}`}
        className={`relative w-[27px] h-[27px] rounded-full flex items-center justify-center bg-cover bg-center drop-shadow-[0_2px_3px_rgba(0,0,0,.8)] ${linkCls}`}
        style={{backgroundImage:`url(/sprites/socket-${item.sockets[idx]}.png)`}}>
        {hasGem&&<span className="w-[15px] h-[15px] rounded-full bg-[radial-gradient(circle_at_38%_32%,#e6d4ff,#6a2fd6_72%)]"/>}
      </span>;})}
  </span>;};
export const Orb=({kind,value,max})=>(
  <div className="relative p-[7px] rounded-full bg-[conic-gradient(from_210deg,#6b5626,#d9b96a_18%,#3a2c12_36%,#a8843c_52%,#241a08_68%,#c9a44e_84%,#6b5626)] shadow-[0_0_0_2px_#120d05,0_10px_30px_rgba(0,0,0,.9)]">
  <div className={`relative w-24 h-24 lg:w-32 lg:h-32 rounded-full border-2 border-black/80 overflow-hidden shadow-[0_0_0_3px_#241a08,0_0_34px_rgba(0,0,0,.9),inset_0_0_26px_#000] ${kind==='life'?'bg-[radial-gradient(circle_at_38%_30%,#5e0f08,#1a0302_75%)]':'bg-[radial-gradient(circle_at_38%_30%,#16295e,#050a1e_75%)]'}`}>
    <div className={`absolute bottom-0 left-0 right-0 transition-all ${kind==='life'?'bg-[radial-gradient(circle_at_50%_0,#ff7a5e,#c22e1e_55%,#6e1408)]':'bg-[radial-gradient(circle_at_50%_0,#9ac4ff,#3a6ad6_55%,#16295e)]'}`}
      style={{height:`${max?Math.max(0,Math.min(100,value/max*100)):0}%`}}/>
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_32%_24%,rgba(255,255,255,.28),transparent_42%)]"/>
    <div className="absolute inset-0 flex items-center justify-center font-bold [text-shadow:0_2px_5px_#000]">{Math.ceil(value)}/{max}</div>
  </div></div>);
