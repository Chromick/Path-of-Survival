import {drawnIconUri} from '../engine/onda7.js'; // V13 fallback desenhado
import {ascPortraitSpec,statueOrbSpec} from '../engine/onda8.js'; // V2/V6
export {drawnIconUri};
import React from 'react';
import {gemInfo} from '../engine/geminfo.js';
import {iconForItem,itemIconScale} from '../engine/items.js';
import {classIcon} from '../engine/vitral.js';
export {itemIconScale};
/* Borda de raridade estilo PoE (pedido do Bruno): item em qualquer tela
   mostra a raridade na borda — normal cinza, mágico azul, raro
   amarelo/dourado, único laranja/marrom. Gema usa a cor dela e currency
   um dourado discreto. Seleção/dragover continuam vencendo via
   !border-gold-300/!border-white nos chamadores. */
export const RARITY_BORDER={normal:'border-[#8f8a7d]',magic:'border-[#4a7fd6]',
  rare:'border-[#d8b13c]',unique:'border-[#c96a1e]'};
export const RARITY_HEX={normal:'#8f8a7d',magic:'#4a7fd6',rare:'#d8b13c',unique:'#c96a1e'};
export const rarityBorder=rarity=>RARITY_BORDER[rarity]||RARITY_BORDER.normal;
export const GEM_BORDER={red:'border-[#a83a30]',green:'border-[#2e8a4a]',
  blue:'border-[#3565a8]',white:'border-[#b8b8c4]'};
export const gemBorder=color=>GEM_BORDER[color]||GEM_BORDER.blue;
export const CURRENCY_BORDER='border-[#7a6234]';
/* Ícone de gema (pedido do Bruno): o DESENHO do ataque (skill-*.png) só
   aparece no quadro de habilidades do HUD inferior direito. Em todo o
   resto (baú, inventário, mercador, catálogo, level-up) é a imagem da
   GEMA de inventário: ativa em sprites/gem/<slug>.png, suporte em
   sprites/support-<slug>.png (que já é a gema). */
export const gemSlug=n=>String(n||'').toLowerCase().replace(/'/g,'').replace(/ /g,'-');
export const gemImg=(name,kind)=>kind==='support'
  ?`/sprites/support-${gemSlug(name)}.png`:`/sprites/gem/${gemSlug(name)}.png`;
export const skillImg=name=>`/sprites/skill-${gemSlug(name)}.png`; // só HUD
/* Quadro de informações da gema no hover — igual ao quadro do item,
   em todo lugar (inventário/baú/mercador/soquete/level-up/catálogo):
   nome, tipo ativa/suporte, tags, nível req, quality, efeito, cor/soquete.
   Uso: const [gt,setGt]=useState(null);
        onMouseMove={e=>setGt({x:e.clientX,y:e.clientY,gem,extra})}
        onMouseLeave={()=>setGt(null)}  +  <GemTooltip tip={gt}/> */
const GEM_HEAD={red:'#3a1410',green:'#0f2e1a',blue:'#101a3a',white:'#2a2a30',colorless:'#222'};
export const GemTooltip=({tip})=>{
  if(!tip?.gem)return null;
  const info=gemInfo(tip.gem,tip.kind,tip.quality);
  if(!info)return null;
  const x=Math.min(tip.x+16,innerWidth-320),y=Math.min(tip.y+16,innerHeight-300);
  return <div className="fixed z-[70] pointer-events-none w-[300px] poe-panel p-3 text-center"
    style={{left:Math.max(8,x),top:Math.max(8,y)}}>
    <div style={{background:GEM_HEAD[info.color]||'#222',margin:'-12px -12px 8px',padding:6}}>
      <b className="text-gold-200">{info.name}</b>
      <div className="text-[11px] text-muted">{info.kindLabel} · soquete {info.colorPt}</div>
    </div>
    <img src={gemImg(info.name,info.kind)} alt=""
      onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src='/sprites/gem-'+(info.color==='white'||info.color==='colorless'?'blue':info.color)+'.webp';}}
      className="h-14 w-14 mx-auto object-contain"/>
    {info.tags.length>0&&<div className="flex flex-wrap gap-1 justify-center mt-1">
      {info.tags.map(t=><span key={t} className="border border-gold-900 bg-black/50 px-1.5 py-[1px] text-[10px] text-[#cbbd97]">{t}</span>)}
    </div>}
    <p className="text-[12px] text-muted mt-1.5">
      Requer nível {info.req} · começa nv.1 na run
      {info.quality>0?<> · <span className="text-[#7fe0c8]">quality {info.quality}%</span> (definitiva)</>:' · quality 0%'}
      {tip.gem.count>1?` · ×${tip.gem.count}`:''}
    </p>
    <p className="text-[13px] text-parchment mt-1">{info.desc}</p>
    {tip.extra&&<p className="text-[11px] text-gold-200/90 mt-1.5 border-t border-white/10 pt-1.5">{tip.extra}</p>}
  </div>;};
/* V1: ícone do item pela base/unique. A biblioteca de ícones por base
   (12.114 arquivos do Bruno) ainda não está no repo — usa o ícone
   genérico existente do tipo com o matiz da base/unique por cima,
   pra bases diferentes não parecerem o mesmo item. */
export const ItemIcon=({item,className='',style,variant='box',rect=null})=>{
  const ic=iconForItem(item);
  /* variant doll/grid/box: escala por slot igual PoE (items.js) — arma
     preenche a altura do slot alto, grade ocupa a célula. Com rect=[w,h]
     (encaixe 12x5/12x12) a arte preenche o RETÂNGULO do item: escala pela
     proporção pra não sobrar faixa vazia em arma 2x4/armadura 2x3. */
  const scale=rect?Math.max(rect[0]/rect[1],rect[1]/rect[0])*0.96
    :itemIconScale(item?.slot,variant);
  /* NÃO juntar `relative` com `absolute` do chamador: as duas classes de
     posição colidem, o span colapsa pra altura 0 e o ícone some (bug do
     print do Bruno: só soquete/borda). Quem chama com absolute inset-0
     já posiciona; quem chama com tamanho fixo ganha relative aqui. */
  const positioned=/(^|\s)(absolute|fixed)(\s|$)/.test(className);
  const slot=(item?.slot||'weapon').replace(/\d$/,'');
  return <span className={`block overflow-hidden ${positioned?'':'relative'} ${className}`} style={style} title={ic.label||undefined}>
    <img src={ic.src} alt="" draggable={false}
      onError={e=>{const el=e.currentTarget;
        if(!el.dataset.fb){el.dataset.fb='1';el.src=`/sprites/item-${slot}.webp`;}
        else if(el.dataset.fb==='1'){el.dataset.fb='2';el.src='/sprites/item-weapon.webp';}}}
      className="absolute inset-0 h-full w-full object-contain p-[2%] pointer-events-none"
      style={{transform:`scale(${scale})`,transformOrigin:'50% 50%',
        filter:`brightness(1.45) contrast(1.08) saturate(1.2)${ic.tint?` drop-shadow(0 0 5px ${ic.tint})`:''}`}}/>
    {ic.tint&&<span className="absolute inset-0 pointer-events-none mix-blend-screen opacity-60"
      style={{background:`radial-gradient(ellipse at 50% 42%, ${ic.tint}33, transparent 72%)`}}/>}
  </span>;};
export const Plaque=({children,className=''})=>(
  <span className={`inline-block px-9 py-1.5 text-gold-200 tracking-plaque text-lg bg-gradient-to-b from-gold-700 via-bronze-700 to-bronze-900 border border-gold-500 [clip-path:polygon(4%_0,96%_0,100%_50%,96%_100%,4%_100%,0_50%)] [text-shadow:0_2px_4px_#000] ${className}`}>{children}</span>);
export const PoeButton=({big,children,className='',...p})=>(
  <button {...p} className={`border border-gold-700 text-gold-200 tracking-wide2 shadow-btn [text-shadow:0_2px_3px_#000] hover:border-gold-400 hover:brightness-125 transition px-5 ${big?'py-2.5 text-[17px] bg-gradient-to-b from-bronze-500 via-bronze-700 to-bronze-900':'py-1.5 bg-gradient-to-b from-[#4d3a1c] via-bronze-900 to-[#1a1206]'} ${className}`}>{children}</button>);
/* Voltar SEMPRE no topo, fixo e visível (pedido do Bruno): position fixed,
   z alto acima de qualquer painel, alvo grande, contraste forte. */
export const BackButton=({onClick,label='← Voltar',title,compact})=>(
  <button onClick={onClick} title={title||label} aria-label={label}
    className={`fixed z-[200] font-bold ${compact?'top-1.5 left-2 min-h-[34px] px-3 py-1 text-[13px]':'top-3 left-3 min-h-[48px] px-5 py-2.5 text-[16px]'} tracking-wide text-gold-100 bg-gradient-to-b from-bronze-500 via-bronze-700 to-bronze-900 border-2 border-gold-400 shadow-[0_6px_22px_rgba(0,0,0,.9),inset_0_1px_0_rgba(255,232,175,.5)] [text-shadow:0_2px_3px_#000] hover:border-white hover:brightness-125 active:brightness-90 cursor-pointer`}>
    {label}</button>);
/* Busca unificada (nome/tag/efeito) com contador e limpar — mesmo
   comportamento em baú, mercador, bancada e passive tree. */
export const SearchBox=({value,onChange,placeholder='Buscar por nome, tag ou efeito…',count=null,total=null,className='',onEnter})=>(
  <div className={`min-w-0 ${className}`}>
    <div className="flex items-center gap-1.5">
      <input value={value} onChange={e=>onChange(e.target.value)}
        onKeyDown={e=>{if(e.key==='Enter'&&onEnter)onEnter();if(e.key==='Escape')onChange('');}}
        placeholder={placeholder} aria-label={placeholder}
        className="flex-1 min-w-0 bg-[#0a0c10] border border-[#4a3a1c] text-parchment px-2.5 py-[3px] text-sm outline-none focus:border-gold-500"/>
      {value&&<button type="button" onClick={()=>onChange('')} title="Limpar busca"
        className="shrink-0 border border-gold-800 text-gold-200 px-2 py-[3px] text-[12px] hover:border-gold-400">limpar ✕</button>}
    </div>
    {value.trim()&&count!==null&&<p className="text-[12px] text-muted mt-1">
      {count} resultado(s){total!==null?` de ${total}`:''} para “{value.trim()}”</p>}
  </div>);
export const Toggle=({on,onClick})=>(
  <button onClick={onClick} className={`w-[34px] h-[34px] rounded-full border-2 border-gold-700 text-white shrink-0 ${on?'bg-[radial-gradient(circle_at_38%_32%,#ffb27a,#8e3a12_72%)]':'bg-[radial-gradient(circle_at_38%_32%,#9a9aa2,#33333c_72%)] text-[#888]'}`}>{on?'✓':'✕'}</button>);
/* V2: com ascendência, o retrato é o DELA (arte asc-*.webp + cor/sigilo
   programáticos por ascendência), não mais busto da classe + medalhão. */
export const ClassIcon=({cls,asc,size=54,level=30})=>{
  const spec=ascPortraitSpec(asc,cls);
  return <span className="relative inline-block" title={spec.label}>
    <img src={asc?spec.src:classIcon(cls,level)} alt={asc||cls}
      onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src=classIcon(cls,level);}}
      style={{width:size,height:size,filter:spec.filter,borderColor:asc?spec.color:undefined,
        boxShadow:asc?`0 4px 14px rgba(0,0,0,.7),0 0 10px ${spec.color}66`:undefined}}
      className="object-cover border-2 border-gold-700 rounded shadow-[0_4px_14px_rgba(0,0,0,.7)]"/>
    {asc&&<span className="absolute -right-1.5 -bottom-1.5 bg-gradient-to-b from-bronze-500 to-bronze-900 border text-[10px] px-1.5 rounded-full"
      style={{borderColor:spec.color,color:spec.color}}>{spec.sigil} {asc.split(' ')[0]}</span>}
  </span>;};
/* ===== Soquetes como OVERLAY (igual PoE, refs-ui/socket.png) =====
   A arte do item é limpa, sem soquete desenhado. Por cima dela:
   - soquete vazio: anel metálico dourado ornado + buraco escuro com aro
     interno da cor do soquete (vermelho/verde/azul/branco);
   - link: barra/corrente dourada curta com nós ligando soquetes ligados
     (sem link = soquete solto, nenhuma linha);
   - gema colocada: joia facetada brilhante da cor da gema preenchendo
     o buraco dentro do anel.
   Disposição 2 colunas em serpente: 0-1 / 3-2 / 4-5 (corrente contínua). */
const SOCK_POS=[[0,0],[1,0],[1,1],[0,1],[0,2],[1,2]]; // idx -> [col,row]
const GEM_COL={red:['#ffb0a0','#e5484d','#7a1408'],green:['#b8ffc8','#35c759','#0d5a24'],
  blue:['#a8d8ff','#2f7fe0','#0d2f6e'],white:['#ffffff','#e8e8f0','#8a8a9a']};
const SOCK_ARO={red:'#c23a2e',green:'#2ea84e',blue:'#2f6fd0',white:'#d8d8e2'};
export const SocketVisual=({color,gem,gemColor,size=26})=>{
  const uid=React.useId().replace(/[:]/g,'');
  const c=GEM_COL[gemColor||color]||GEM_COL.blue, aro=SOCK_ARO[color]||SOCK_ARO.white;
  const R=50; // viewBox 100
  return <svg width={size} height={size} viewBox="0 0 100 100" className="block pointer-events-none drop-shadow-[0_2px_3px_rgba(0,0,0,.85)]" aria-hidden="true">
    <defs>
      <radialGradient id={`g${uid}`} cx="38%" cy="32%" r="80%">
        <stop offset="0%" stopColor="#f0d492"/><stop offset="55%" stopColor="#a8843c"/><stop offset="100%" stopColor="#4a3410"/>
      </radialGradient>
      <radialGradient id={`j${uid}`} cx="36%" cy="30%" r="85%">
        <stop offset="0%" stopColor={c[0]}/><stop offset="45%" stopColor={c[1]}/><stop offset="100%" stopColor={c[2]}/>
      </radialGradient>
      <radialGradient id={`h${uid}`} cx="50%" cy="42%" r="70%">
        <stop offset="0%" stopColor="#1a1d24"/><stop offset="78%" stopColor="#05060a"/><stop offset="100%" stopColor="#000"/>
      </radialGradient>
    </defs>
    {/* anel metálico dourado ornado */}
    <circle cx={R} cy={R} r="47" fill={`url(#g${uid})`} stroke="#241a08" strokeWidth="3"/>
    <circle cx={R} cy={R} r="41" fill="none" stroke="#ffe9b0" strokeOpacity=".55" strokeWidth="2"/>
    {[45,135,225,315].map(a=>{const t=a*Math.PI/180;
      return <circle key={a} cx={R+43*Math.cos(t)} cy={R+43*Math.sin(t)} r="4.5" fill="#6a521f" stroke="#ffe9b0" strokeOpacity=".6"/>;})}
    {/* buraco escuro + aro interno da cor do soquete */}
    <circle cx={R} cy={R} r="36" fill={`url(#h${uid})`} stroke={aro} strokeWidth="6"/>
    <circle cx={R} cy={R} r="33" fill="none" stroke="#000" strokeOpacity=".65" strokeWidth="2"/>
    {gem&&<>
      {/* joia facetada preenchendo o soquete */}
      <polygon points="50,12 80,50 50,88 20,50" fill={`url(#j${uid})`} stroke="#0a0a0f" strokeWidth="4"/>
      <polygon points="50,12 80,50 50,50 20,50" fill="#fff" fillOpacity=".30"/>
      <polygon points="20,50 80,50 50,88" fill="#000" fillOpacity=".22"/>
      <polyline points="20,50 50,12 80,50" fill="none" stroke="#ffe9a8" strokeOpacity=".75" strokeWidth="2.5"/>
      <line x1="50" y1="12" x2="50" y2="88" stroke="#0a0a0f" strokeOpacity=".55" strokeWidth="2.5"/>
      <ellipse cx="38" cy="30" rx="9" ry="5.5" fill="#fff" fillOpacity=".85" transform="rotate(-24 38 30)"/>
    </>}
    {!gem&&<ellipse cx="38" cy="30" rx="11" ry="6" fill="#fff" fillOpacity=".10" transform="rotate(-24 38 30)"/>}
  </svg>;};
/* Overlay completo: links SVG atrás + soquetes posicionados.
   renderSocket(idx, visual, style) permite ao chamador pendurar
   hover/clique/drag com hit-test circular preciso em cada soquete. */
export const SocketOverlay=({item,size=26,gems,gemColorOf,renderSocket,className=''})=>{
  const n=item?.sockets?.length||0; if(!n)return null;
  const cols=n===1?1:2, rows=Math.ceil(n/2);
  const gapX=Math.round(size*.62), gapY=Math.round(size*.42);
  const W=cols*size+(cols-1)*gapX, H=rows*size+(rows-1)*gapY;
  const center=idx=>{const[col,row]=SOCK_POS[idx];
    return [col*(size+gapX)+size/2,row*(size+gapY)+size/2];};
  // F1: linha só entre vizinhos do MESMO grupo (3+3 desenha dois grupos)
  const groups=Array.isArray(item.linkGroups)&&item.linkGroups.length?item.linkGroups
    :[Array.from({length:Math.min(n,Math.max(1,item.links||1))},(_,i)=>i)];
  const links=[];for(const g of groups)for(let k=0;k+1<g.length;k++)
    if(Math.abs(g[k+1]-g[k])===1)links.push([g[k],g[k+1]]);
  const gemAt=idx=>gems?gems[idx]:(item.gems&&item.gems[idx]);
  return <span className={`relative inline-block ${className}`} style={{width:W,height:H}}>
    <svg className="absolute inset-0 pointer-events-none" width={W} height={H} aria-hidden="true">
      {links.map(([a,b])=>{const[x1,y1]=center(a),[x2,y2]=center(b);return <g key={a+'-'+b}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#0a0a0f" strokeWidth={Math.max(6,size*.34)} strokeLinecap="round"/>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#d4af37" strokeWidth={Math.max(3,size*.19)} strokeLinecap="round"/>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#ffe9b0" strokeWidth={Math.max(1,size*.06)} strokeLinecap="round" strokeOpacity=".8"/>
        <circle cx={(x1+x2)/2} cy={(y1+y2)/2} r={Math.max(2.5,size*.13)} fill="#a8843c" stroke="#ffe9b0" strokeOpacity=".7"/>
      </g>;})}
    </svg>
    {item.sockets.map((color,idx)=>{
      const g=gemAt(idx);
      const visual=<SocketVisual color={color} gem={g} size={size}
        gemColor={g?(gemColorOf?gemColorOf(g,idx):color):color}/>;
      const[col,row]=SOCK_POS[idx];
      const style={position:'absolute',left:col*(size+gapX),top:row*(size+gapY),width:size,height:size};
      return renderSocket?renderSocket(idx,visual,style)
        :<span key={idx} title={`soquete ${color}${g?' — '+g.name:''}`} style={style}>{visual}</span>;
    })}
  </span>;};
export const SocketGrid=({item,group,zoom=1,gemColorOf})=>{
  if(!item?.sockets?.length)return <span className="text-sm text-muted">sem soquetes</span>;
  const gems=item.gems&&item.gems.some(Boolean)?item.gems
    :item.sockets.map((_,i)=>i===0&&group?{name:group.active}
      :(group?.supports?.[i-1]?{name:group.supports[i-1]}:null));
  return <span className="inline-block p-1" style={{zoom}}>
    <SocketOverlay item={item} size={30} gems={gems} gemColorOf={gemColorOf}/></span>;};
export const Orb=({kind,value,max})=>(
  <div className="relative p-[5px] rounded-full bg-[conic-gradient(from_210deg,#6b5626,#d9b96a_18%,#3a2c12_36%,#a8843c_52%,#241a08_68%,#c9a44e_84%,#6b5626)] shadow-[0_0_0_2px_#120d05,0_10px_30px_rgba(0,0,0,.9)]">
  <div className={`relative w-[76px] h-[76px] lg:w-[92px] lg:h-[92px] rounded-full border-2 border-black/80 overflow-hidden shadow-[0_0_0_3px_#241a08,0_0_34px_rgba(0,0,0,.9),inset_0_0_26px_#000] ${kind==='life'?'bg-[radial-gradient(circle_at_38%_30%,#5e0f1c,#1a0308_75%)]':'bg-[radial-gradient(circle_at_38%_30%,#0d3d36,#03140f_75%)]'}`}>
    <div className={`absolute bottom-0 left-0 right-0 transition-all ${kind==='life'?'bg-[radial-gradient(circle_at_50%_0,#ff8a7a,#c1273a_55%,#5e0f1c)]':'bg-[radial-gradient(circle_at_50%_0,#7fe0c8,#1b7a6e_55%,#0d3d36)]'}`}
      style={{height:`${max?Math.max(0,Math.min(100,value/max*100)):0}%`}}/>
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_32%_24%,rgba(255,255,255,.28),transparent_42%)]"/>
    {/* segmentos de chumbo do vitral sobre o orbe */}
    <div aria-hidden className="absolute inset-0 rounded-full opacity-45"
      style={{background:'repeating-conic-gradient(from 0deg,transparent 0 28deg,rgba(10,10,15,.9) 28deg 31deg)'}}/>
    <div className="absolute inset-0 flex items-center justify-center font-bold text-[13px] [text-shadow:0_2px_5px_#000]">{Math.ceil(value)}/{max}</div>
  </div></div>);

/* V6: orbe segurado pela estátua (arte statue-*.webp integrada ao orbe:
   figura atrás, pedestal embaixo, brilho do orbe na pedra). */
export const StatueOrb=({kind,value,max})=>{
  const spec=statueOrbSpec(kind);
  return <div className="relative pointer-events-none" title={spec.label}>
    <img src={`/sprites/statue-${kind}.webp`} alt="" aria-hidden="true"
      className={`absolute bottom-4 ${kind==='life'?'left-0':'right-0'} h-[104px] lg:h-[128px] opacity-95 drop-shadow-[0_10px_18px_rgba(0,0,0,.9)]`}/>
    <div className="relative"><Orb kind={kind} value={value} max={max}/></div>
    <div className="mx-auto -mt-1 h-2.5 w-[86%] rounded-sm border border-gold-800 bg-gradient-to-b from-[#4a3a20] via-[#2a1e0e] to-black shadow-[0_6px_14px_rgba(0,0,0,.9)]"
      style={{boxShadow:`0 6px 14px rgba(0,0,0,.9),0 -2px 10px ${spec.accent}55`}}/>
  </div>;};
