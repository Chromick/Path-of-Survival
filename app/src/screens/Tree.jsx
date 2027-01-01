import React,{useRef,useEffect,useState,useMemo} from 'react';
import {Plaque,PoeButton,SearchBox,RARITY_HEX,gemImg,GemTooltip} from '../components/ui.jsx';
import * as E from '../engine/engine.js';
import {skillTooltipLines} from '../engine/sheet.js'; // S13 DPS
import {matchesSearch,filterSearch,treeNodeSearchFields,gemSearchFields,jewelSearchFields} from '../engine/search.js';
import {supportSpec} from '../engine/supports.js';
import ASC_ICONS from '../data/asc-icons.json';
import {treeFrameSpec,ascPortraitSpec} from '../engine/onda8.js'; // V14/V2
import {classArt} from '../engine/vitral.js';
/* Mini-árvore de ascendência igual ao jogo: nós/posições/efeitos reais 3.30,
   ícone real (atlas asc-icons), caminho aceso, sem label (só tooltip). */
function AscMiniTree({tree,alloc,pending,canSet,onNode,onHover,size=520,query=''}){
  const nodes=Object.values(tree.nodes);
  const xs=nodes.map(n=>n.x),ys=nodes.map(n=>n.y);
  const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
  const pad=16,scale=size/Math.max(maxX-minX,maxY-minY,1);
  const W=(maxX-minX)*scale+pad*2,H=(maxY-minY)*scale+pad*2;
  const px=n=>[pad+(n.x-minX)*scale,pad+(n.y-minY)*scale];
  const allocSet=new Set(alloc||[]),pendSet=new Set(pending||[]);
  return <div className="relative mx-auto shrink-0" style={{width:W,height:H,maxWidth:'100%'}}>
    <svg className="absolute inset-0" width={W} height={H}>
      {tree.edges.map(([a,b])=>{const na=tree.nodes[a],nb=tree.nodes[b];
        const[x1,y1]=px(na),[x2,y2]=px(nb);
        const on=(allocSet.has(a)||a===tree.start)&&(allocSet.has(b)||b===tree.start);
        const half=on||allocSet.has(a)||allocSet.has(b)||a===tree.start||b===tree.start;
        return <line key={a+'-'+b} x1={x1} y1={y1} x2={x2} y2={y2}
          stroke={on?'#ecca7d':half?'rgba(168,138,80,.9)':'rgba(96,80,54,.55)'}
          strokeWidth={on?3:2}/>;})}
    </svg>
    {nodes.map(n=>{const[x,y]=px(n);
      const d=n.kind==='start'?size*.14:n.kind==='notable'?size*.09:size*.06;
      const isAlloc=allocSet.has(n.id)||n.kind==='start';
      const isMatch=!query.trim()||matchesSearch(query,treeNodeSearchFields(n,{kindLabel:n.kind==='notable'?'notavel ascendencia':'ascendencia'}));
      const isPend=pendSet.has(n.id),can=canSet&&canSet.has(n.id);
      const cell=ASC_ICONS.icons[n.icon];
      const sheet=(isAlloc||can||isPend)?'asc-icons':'asc-icons-dim';
      const bg=cell?{backgroundImage:`url(/sprites/${sheet}-${cell[0]}.webp)`,
        backgroundSize:`${2048*(d/ASC_ICONS.cell)}px ${2048*(d/ASC_ICONS.cell)}px`,
        backgroundPosition:`${-cell[1]*(d/ASC_ICONS.cell)}px ${-cell[2]*(d/ASC_ICONS.cell)}px`}:{};
      return <button key={n.id} disabled={!onNode}
        onClick={onNode?()=>onNode(n):undefined}
        onMouseEnter={onHover?e=>onHover(n,e):undefined}
        onMouseLeave={onHover?()=>onHover(null):undefined}
        title={onHover?undefined:`${n.name}${n.effect?' — '+n.effect:''}`}
        className={`absolute rounded-full ${onNode&&(can||isPend)?'cursor-pointer':'cursor-default'}`}
        style={{left:x-d/2,top:y-d/2,width:d,height:d,...bg,
          backgroundColor:'#0b0a09',
          border:`${n.kind==='notable'||n.kind==='start'?3:2}px solid ${isPend?'#ffffff':isAlloc?'#e8c877':can?'#c9a44e':'#5d4c2e'}`,
          boxShadow:query.trim()&&isMatch?'0 0 0 3px #ffe9a8,0 0 18px rgba(255,233,168,.9)'
            :isPend?'0 0 0 3px rgba(255,220,120,.9),0 0 18px rgba(255,233,168,.8)'
            :isAlloc?'0 0 16px rgba(243,210,122,.55)':can?'0 0 0 2px rgba(255,233,168,.55)':'inset 0 0 10px #000',
          opacity:query.trim()&&!isMatch?.22:isAlloc||can||isPend?1:.82}}>
        {!cell&&<span className="text-gold-400" style={{fontSize:d*.5,lineHeight:1}}>
          {n.kind==='start'?'✦':n.kind==='notable'?'◆':'·'}</span>}
      </button>;})}
  </div>;
}
/* Painel alocável da ascendência: clique marca pendente, CONFIRMAR fixo
   acima do Respec aplica todos de uma vez (igual à árvore de passivas). */
export function AscTreePanel({ch,refresh,onClose}){
  const [pending,setPending]=useState([]);
  const [info,setInfo]=useState('');
  const [tip,setTip]=useState(null);
  const [ascQuery,setAscQuery]=useState('');
  const tree=E.ascTreeOf(ch);
  if(!tree)return <div className="poe-panel p-6 text-center">
    <p className="text-muted">Sem ascendência ainda — complete o Labirinto Normal e escolha no altar de Izaro.</p>
    {onClose&&<PoeButton className="mt-3" onClick={onClose}>Fechar</PoeButton>}</div>;
  const free=E.ascPointsFree(ch);
  const canSet=new Set(Object.keys(tree.nodes).filter(id=>E.canAllocateAsc(ch,id,pending)));
  const clickNode=n=>{
    if(n.kind==='start'){setInfo(tree.name+' — seu ponto de partida.');return;}
    if(pending.includes(n.id)){
      const kept=[];for(const id of pending)
        if(id!==n.id&&E.canAllocateAsc(ch,id,kept))kept.push(id);
      setPending(kept);setInfo('Desmarcado: '+n.name);return;}
    if((ch.ascNodes||[]).includes(n.id)){setInfo(n.name+' (alocado)');return;}
    if(!E.canAllocateAsc(ch,n.id,pending)){setInfo(n.name+' — conecte um caminho até aqui.');return;}
    if(pending.length+1>free){setInfo('Sem ponto de ascendência livre — complete o próximo labirinto (+2).');return;}
    setPending([...pending,n.id]);
    setInfo('Marcado: '+n.name+' — CONFIRMAR aplica todos os pendentes.');};
  const confirm=()=>{if(!pending.length)return;
    const r=E.allocateAscPending(ch,pending);
    if(r.ok){E.persist();setPending([]);
      setInfo(`Confirmado: ${r.applied} ponto(s) de ascendência — restam ${E.ascPointsFree(ch)} livre(s).`);}
    else setInfo('Não deu pra confirmar — ponto ou caminho mudou. Pendentes mantidos.');
    refresh&&refresh();};
  return <div className="relative poe-panel w-full h-full flex flex-col overflow-hidden"
      onMouseMove={tip?e=>setTip(t=>t&&{...t,x:e.clientX,y:e.clientY}):undefined}>
    <div className="shrink-0 flex items-center gap-3 px-4 pt-3">
      <img src={`/sprites/asc-${ch.asc.toLowerCase()}.webp`} alt="" className="h-14 w-14 rounded-full object-cover border-2 border-gold-600"/>
      <div className="text-left min-w-0">
        <div className="text-gold-200 tracking-[.18em] text-lg leading-tight">{ch.asc.toUpperCase()}</div>
        <p className="text-[13px] text-muted">Pontos de ascendência: <b className="text-gold-300">{free-pending.length}</b> livres
          de {E.ascPointsOf(ch)}/8{pending.length>0&&<span className="text-gold-200"> · {pending.length} pendente(s)</span>}
          {' '}· 2 por labirinto</p>
      </div>
      {onClose&&<button onClick={onClose} title="Fechar e voltar pra árvore"
        className="ml-auto shrink-0 w-10 h-10 border border-gold-700 bg-black/60 text-gold-200 text-lg hover:border-gold-400">✕</button>}
    </div>
    <SearchBox className="shrink-0 px-4 pt-2" value={ascQuery} onChange={setAscQuery}
      placeholder="Buscar na ascendência por nome ou efeito… (ex.: minion, fogo)"
      count={filterSearch(Object.values(tree.nodes),ascQuery,n=>treeNodeSearchFields(n,{kindLabel:n.kind==='notable'?'notavel ascendencia':'ascendencia'})).length}
      total={Object.values(tree.nodes).length}/>
    <div className="flex-1 min-h-0 overflow-auto flex items-center justify-center py-2">
      <AscMiniTree tree={tree} alloc={ch.ascNodes} pending={pending} canSet={canSet} query={ascQuery}
        onNode={clickNode} size={Math.min(560,typeof innerWidth!=='undefined'?innerWidth*.86:560)}
        onHover={(n,e)=>setTip(n?{n,x:e.clientX,y:e.clientY}:null)}/>
    </div>
    {info&&<p className="shrink-0 text-center text-gold-300 text-sm px-3 pb-1">{info}</p>}
    <div className="shrink-0 flex flex-col items-end gap-1.5 px-3 pb-3">
      <div className="flex gap-1.5">
        <PoeButton big disabled={!pending.length} onClick={confirm}
          className={pending.length?'!border-gold-300 shadow-glow':'opacity-45'}>
          ✓ CONFIRMAR{pending.length?` (${pending.length})`:''}</PoeButton>
        <PoeButton big disabled={!pending.length}
          onClick={()=>{setPending([]);setInfo('Pendentes cancelados — nenhum ponto gasto.');}}
          className={pending.length?'':'opacity-45'}>✕ Cancelar</PoeButton>
      </div>
      <PoeButton onClick={()=>{E.respecAsc(ch);setPending([]);E.persist();refresh&&refresh();
        setInfo('Pontos de ascendência devolvidos. Pra trocar de ascendência: complete um labirinto e use o altar.');}}>
        Respec ascendência</PoeButton>
    </div>
    {tip&&<div className="fixed z-[60] pointer-events-none w-[300px] border border-[#6b5322] bg-[radial-gradient(180px_90px_at_0%_0%,rgba(193,39,58,.28),transparent_70%),radial-gradient(180px_90px_at_100%_0%,rgba(27,122,110,.28),transparent_70%),linear-gradient(180deg,rgba(16,14,22,.97),rgba(7,6,12,.97))] shadow-[0_10px_30px_rgba(0,0,0,.9)] text-left"
      style={{left:Math.min(tip.x+16,innerWidth-316),top:Math.min(tip.y+16,innerHeight-200)}}>
      <div className="px-3 py-1.5 border-b border-gold-900 bg-black/50 text-center">
        <div className="text-gold-200 tracking-[.1em]">{tip.n.kind==='start'?ch.asc:tip.n.name}</div>
        <div className="text-[10px] text-muted tracking-[.24em]">{(tip.n.kind==='start'?'INÍCIO':tip.n.kind==='notable'?'NOTÁVEL DE ASCENDÊNCIA':'ASCENDÊNCIA')}</div></div>
      <div className="px-3 py-2">
        {(tip.n.effect||'').split('; ').filter(Boolean).map((line,i)=>
          <div key={i} className="text-sm text-[#a8c8ff]">{line}</div>)}
        <div className="text-[12px] mt-1 text-muted">{tip.n.kind==='start'?'Seu ponto de partida'
          :(ch.ascNodes||[]).includes(tip.n.id)?'Alocado'
          :pending.includes(tip.n.id)?'Pendente — CONFIRMAR aplica'
          :canSet.has(tip.n.id)?'Clique pra marcar pendente — CONFIRMAR aplica'
          :'Conecte um caminho até aqui'}</div>
      </div></div>}
  </div>;
}
/* Tela de ascendência igual ao jogo: escolha no altar de Izaro ao fim do
   labirinto (3 opções com arte, flavour e mini-árvore); depois de escolhida,
   a mini-árvore alocável (também acessível pelo medalhão da passive tree). */
export function Ascendancy({ch,onBack,refresh}){
  const cls=E.CLASSES.find(c=>c.name===ch.cls);
  const [sel,setSel]=useState(ch.asc||cls.ascendancies[0].name);
  const [msg,setMsg]=useState('');
  const [showTree,setShowTree]=useState(false);
  const points=E.ascPointsOf(ch);
  const canChoose=E.canChooseAsc(ch);
  const chosen=!!ch.asc&&(showTree||!(canChoose&&ch.ascAltar));
  if(chosen)return <div className="fixed inset-0 overflow-y-auto bg-[linear-gradient(rgba(4,5,9,.86),rgba(4,5,9,.96)),url(/login-bg-v3.webp)] bg-cover text-center pt-[76px] pb-4 px-3 flex flex-col items-center">
    <Plaque>ASCENDÊNCIA</Plaque>
    <div className="w-[min(700px,97vw)] h-[min(720px,calc(100dvh-170px))] mt-3">
      <AscTreePanel ch={ch} refresh={refresh}/></div>
    <p className="text-muted text-sm mt-2 max-w-[640px]">Acesse também pelo <b className="text-gold-300">medalhão no centro da árvore de passivas</b>.
      Pra trocar de ascendência, como no jogo: devolva todos os pontos (Respec) e complete um labirinto — o altar libera a troca.</p>
    {msg&&<p className="text-gold-300 mt-1">{msg}</p>}
  </div>;
  const locked=points<2;
  return <div className="fixed inset-0 overflow-y-auto bg-[linear-gradient(rgba(4,5,9,.86),rgba(4,5,9,.96)),url(/login-bg-v3.webp)] bg-cover text-center pt-[76px] pb-8 px-4">
    <Plaque>{locked?'ASCENDÊNCIA':'ALTAR DE IZARO'}</Plaque>
    <p className="text-muted mt-3 max-w-[760px] mx-auto">{locked
      ?'Complete o Labirinto Normal (liberado após o Ato 3) e derrote Izaro para ascender. São 2 pontos por labirinto — Normal, Cruel (Ato 6), Impiedoso (Ato 9) e Eterno (Ato 10).'
      :ch.asc
        ?`O altar está liberado: troque de ascendência se quiser (pontos já devolvidos). Atual: ${ch.asc}.`
        :`Izaro caiu. Escolha sua especialização, ${ch.name} — ${points} ponto(s) pra alocar na mini-árvore pelo medalhão da árvore de passivas.`}</p>
    <div className="flex gap-4 justify-center flex-wrap mt-5 items-stretch">
      {cls.ascendancies.map(a=>{const tree=E.ASC_TREES[a.name];
        const notables=Object.values(tree.nodes).filter(n=>n.kind==='notable');
        const on=sel===a.name;
        return <div key={a.name} onClick={()=>!locked&&setSel(a.name)}
          className={`poe-panel w-[300px] p-4 flex flex-col ${locked?'opacity-55 grayscale-[.4]':'cursor-pointer'} ${on&&!locked?'!border-gold-300 shadow-glow':''}`}>
          <img src={`/sprites/asc-${a.name.toLowerCase()}.webp`} alt={a.name}
            className="h-36 w-36 mx-auto object-cover rounded-full border-2 border-gold-700 drop-shadow-[0_10px_16px_rgba(0,0,0,.9)]"/>
          <h3 className="text-gold-300 tracking-[.18em] text-lg mt-2">{a.name}{ch.asc===a.name?' ★':''}</h3>
          <p className="text-[#9ac3c9] italic text-sm mt-1 min-h-[40px]">{tree.flavour||a.theme}</p>
          <p className="text-muted text-[13px]">{a.theme}</p>
          <div className="my-2 pointer-events-none">
            <AscMiniTree tree={tree} alloc={ch.asc===a.name?ch.ascNodes:[]} size={210}/></div>
          <div className="text-left text-[12px] text-muted max-h-[96px] overflow-y-auto border border-gold-900/60 bg-black/40 px-2 py-1">
            {notables.map(n=><div key={n.id} title={n.effect}><span className="text-gold-300">◆</span> {n.name}</div>)}
          </div>
          <p className="text-[11px] text-muted mt-2">{notables.length} notáveis · 8 pontos (2 por labirinto)</p>
        </div>;})}
    </div>
    {msg&&<p className="text-gold-300 mt-3">{msg}</p>}
    {!locked&&<div className="mt-5 flex gap-3 justify-center flex-wrap">
      <PoeButton big onClick={()=>{const r=E.chooseAscendancy(ch,sel);
        if(r.ok){E.persist();setMsg(r.msg);setShowTree(false);}else setMsg(r.msg);
        refresh&&refresh();}}>
        {ch.asc===sel?'★ Manter '+sel:'✦ ASCENDER: '+sel}</PoeButton>
      {ch.asc&&<PoeButton big onClick={()=>setShowTree(true)}>Ver minha mini-árvore</PoeButton>}
    </div>}
    {locked&&<p className="text-gold-200 mt-4">🔒 Derrote Izaro no Labirinto Normal pra desbloquear a escolha.</p>}
  </div>;
}
/* Árvore de passivas renderizada como PoB/PoE de verdade:
   - posições orbitais exatas 3.30 (ângulos oficiais órbita 2/3), grupos com
     fundo PSGroupBackground, conectores em arco quando mesmo grupo+órbita
     e retos nos demais (como o BuildConnector do PoB);
   - ícone real de cada nó (atlas tree-icons, colorido alocado / apagado não),
     frame por tipo e estado, tamanhos small<notable<keystone, mastery grande
     no centro do cluster, proxy invisível, SEM label flutuante (só tooltip);
   - fundo escuro limpo, painel/busca discretos. Dados: tools/build-tree-data.py */
import TREE_ICONS from '../data/tree-icons.json';
const KIND_PT={small:'Passiva',notable:'Notável',keystone:'Keystone',jewel:'Soquete de joia',mastery:'Maestria',start:'Início da classe'};
const NODE_R={small:1.75,notable:2.9,keystone:4.3,jewel:2.6,mastery:6.2,start:6.5};
const BG_R={1:14,2:20,3:27};
const FALLBACK_ICON={str:'plusstrength',dex:'plusdexterity',int:'plusintelligence'};
export function Tree({ch,save,onBack,refresh}){
  const ref=useRef(null);
  const view=useRef(null);
  const drawRef=useRef(null);
  const [info,setInfo]=useState('');
  const [tip,setTip]=useState(null);const [query,setQuery]=useState('');
  const [ascOpen,setAscOpen]=useState(false);
  // cliques só MARCAM pendentes; CONFIRMAR fixo (acima do Respec) aplica todos
  const [pendingIds,setPendingIds]=useState([]);
  const [pendingMasteries,setPendingMasteries]=useState({}); // id->efeito | null=remover
  const [masteryPick,setMasteryPick]=useState(null); // {id} escolhendo efeito p/ marcar
  const [jewelPick,setJewelPick]=useState(null); // {id} soquete de joia alocado: escolher joia
  const pendingRef=useRef({ids:[],masteries:{}});
  pendingRef.current={ids:pendingIds,masteries:pendingMasteries};
  const pendingCount=pendingIds.length+Object.keys(pendingMasteries).length;
  const pendingCost=E.pendingPointCost(ch,pendingIds,pendingMasteries);
  const masteryKey=JSON.stringify(ch.masteries||{});
  const pendingKey=pendingIds.join(',')+'|'+JSON.stringify(pendingMasteries);
  const queryRef=useRef('');queryRef.current=query;
  useEffect(()=>{drawRef.current&&drawRef.current();},[query,pendingKey,masteryPick]);
  useEffect(()=>{
    // saves antigos podem ter proxy/maestria alocados: devolve o ponto
    const clean=ch.passives.filter(id=>{const n=E.TREE_NODES[id];return n&&n.kind!=='proxy'&&n.kind!=='mastery';});
    if(clean.length!==ch.passives.length){ch.passives=clean;E.persist();}
    const beforeM=JSON.stringify(ch.masteries||{});E.normalizeMasteries(ch);
    if(JSON.stringify(ch.masteries)!==beforeM)E.persist();
    const cv=ref.current,ctx=cv.getContext('2d');
    const fit=()=>{const dpr=Math.min(devicePixelRatio||1,1.5);
      cv.width=Math.round(innerWidth*dpr);cv.height=Math.round(innerHeight*dpr);};
    fit();
    const start=E.TREE_NODES[E.TREE_STARTS[ch.cls]];
    if(!view.current)view.current={x:start.x,y:start.y,scale:3.4};
    const sheets={color:[],dim:[]};
    for(const variant of['color','dim'])for(let s=0;s<2;s++){
      const i=new Image();i.onload=()=>draw();
      i.src='/sprites/tree-icons'+(variant==='dim'?'-dim':'')+'-'+s+'.webp';sheets[variant].push(i);}
    const CLASS_ART={};for(const c of['Marauder','Ranger','Witch','Duelist','Templar','Shadow','Scion']){
      const i=new Image();i.onload=()=>draw();i.src=classArt(c,c===ch.cls?ch.level:30);CLASS_ART[c]=i;}
    const ASC_ART=ch.asc?(()=>{const i=new Image();i.onload=()=>draw();
      i.src=ascPortraitSpec(ch.asc,ch.cls).src;return i;})():null; // V2 retrato da ascendência
    const allocSet=new Set([...ch.passives,...Object.keys(ch.masteries||{})]);
    const pend=pendingRef.current;
    const trialCh={...ch,passives:[...ch.passives,...pend.ids]};
    const canAlloc=new Set();
    for(const id in E.TREE_NODES)
      if(E.canAllocate(ch,id,pend.ids)
        ||(E.TREE_NODES[id].kind==='mastery'&&E.masteryUnlocked(trialCh,id)))canAlloc.add(id);
    // conectores pré-computados: arco (mesmo grupo+órbita) ou reta
    const connectors=E.TREE_EDGES.map(([a,b])=>{
      const na=E.TREE_NODES[a],nb=E.TREE_NODES[b];
      if(na.group===nb.group&&na.orbit===nb.orbit&&na.orbit>0){
        const[gx,gy]=E.TREE_GROUPS[na.group];
        const r=Math.hypot(na.x-gx,na.y-gy);
        let a1=Math.atan2(na.y-gy,na.x-gx),a2=Math.atan2(nb.y-gy,nb.x-gx);
        let d=a2-a1;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;
        return{a,b,arc:[gx,gy,r,a1,a1+d,d<0]};
      }
      return{a,b,line:[na.x,na.y,nb.x,nb.y]};
    });
    const draw=()=>{
      const v=view.current,W=cv.width,H=cv.height,q=queryRef.current,s=v.scale;
      const px=(x,y)=>[W/2+(x-v.x)*s,H/2+(y-v.y)*s];
      ctx.fillStyle='#07060c';ctx.fillRect(0,0,W,H);
      /* SOL PARTIDO: a árvore é um vitral — cunhas rubi/teal/ouro e anéis
         de chumbo atrás dos nós, centrados no medalhão (dados por baixo
         intactos; só o visual é nosso) */
      {const[sx,sy]=px(0,0),SR=1500*s;
       if(sx>-SR&&sx<W+SR&&sy>-SR&&sy<H+SR){
         const cols=['rgba(193,39,58,.10)','rgba(212,175,55,.08)','rgba(27,122,110,.10)'];
         for(let k=0;k<24;k++){const a0=k*Math.PI/12,a1=a0+Math.PI/12;
           ctx.fillStyle=cols[k%3];ctx.beginPath();ctx.moveTo(sx,sy);
           ctx.arc(sx,sy,SR,a0,a1);ctx.closePath();ctx.fill();}
         for(const f of[.18,.34,.52,.72,.94]){
           ctx.strokeStyle='rgba(10,10,15,.85)';ctx.lineWidth=Math.max(2,3.2*s);
           ctx.beginPath();ctx.arc(sx,sy,SR*f,0,7);ctx.stroke();
           ctx.strokeStyle='rgba(212,175,55,.28)';ctx.lineWidth=Math.max(1,1.1*s);
           ctx.beginPath();ctx.arc(sx,sy,SR*f,0,7);ctx.stroke();}
         ctx.strokeStyle='rgba(10,10,15,.8)';ctx.lineWidth=Math.max(1.6,2.4*s);
         for(let k=0;k<24;k++){const a=k*Math.PI/12;
           ctx.beginPath();ctx.moveTo(sx+Math.cos(a)*SR*.12,sy+Math.sin(a)*SR*.12);
           ctx.lineTo(sx+Math.cos(a)*SR,sy+Math.sin(a)*SR);ctx.stroke();}
         const cg=ctx.createRadialGradient(sx,sy,0,sx,sy,SR*.3);
         cg.addColorStop(0,'rgba(255,233,168,.20)');cg.addColorStop(1,'rgba(255,233,168,0)');
         ctx.fillStyle=cg;ctx.beginPath();ctx.arc(sx,sy,SR*.3,0,7);ctx.fill();}}
      // fundo dos grupos (PSGroupBackground): disco ornado bem escuro
      for(const[gx,gy,bg]of E.TREE_GROUPS){
        if(!bg)continue;const[x,y]=px(gx,gy),r=BG_R[bg]*s;
        if(x<-r||x>W+r||y<-r||y>H+r)continue;
        const g=ctx.createRadialGradient(x,y,r*.1,x,y,r);
        g.addColorStop(0,'rgba(52,44,30,.26)');g.addColorStop(.75,'rgba(30,26,20,.14)');
        g.addColorStop(1,'rgba(20,18,14,0)');
        ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
        /* V14 frame de grupo desenhado (PSGroupBackground): anéis de órbita,
           aro duplo ornado, rebites e raios curtos — sem sprite */
        const spec=treeFrameSpec('group','locked');
        for(const f of spec.orbitRings){
          ctx.strokeStyle=f===1?'rgba(160,132,78,.34)':'rgba(122,102,64,.18)';
          ctx.lineWidth=Math.max(1,(f===1?.3:.2)*s);
          ctx.beginPath();ctx.arc(x,y,r*f,0,7);ctx.stroke();}
        ctx.strokeStyle='rgba(232,200,119,.22)';ctx.lineWidth=Math.max(1,.16*s);
        ctx.beginPath();ctx.arc(x,y,r*.94,0,7);ctx.stroke();
        ctx.fillStyle='rgba(200,168,102,.5)';
        for(let k=0;k<8;k++){const a=k*Math.PI/4+Math.PI/8;
          ctx.beginPath();ctx.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,Math.max(1,.18*s),0,7);ctx.fill();
          ctx.strokeStyle='rgba(122,102,64,.28)';ctx.lineWidth=Math.max(1,.14*s);
          ctx.beginPath();ctx.moveTo(x+Math.cos(a)*r*.82,y+Math.sin(a)*r*.82);
          ctx.lineTo(x+Math.cos(a)*r*.97,y+Math.sin(a)*r*.97);ctx.stroke();}
      }
      // arte da classe bem esmaecida nos inícios, como o fundo do jogo
      for(const c in E.TREE_STARTS){const n=E.TREE_NODES[E.TREE_STARTS[c]];const img=CLASS_ART[c];
        if(!img||!img.complete||!img.naturalWidth)continue;
        const[x,y]=px(n.x,n.y),h=120*s,w=h*img.naturalWidth/img.naturalHeight;
        if(x<-w||x>W+w||y<-h||y>H+h)continue;
        ctx.save();ctx.globalAlpha=.07;ctx.drawImage(img,x-w/2,y-h/2,w,h);ctx.restore();}
      // conectores: apagado / meio-caminho / alocado aceso
      const edgePass=(test,style,width)=>{
        ctx.strokeStyle=style;ctx.lineWidth=width;ctx.beginPath();
        for(const c of connectors){
          const na=E.TREE_NODES[c.a],nb=E.TREE_NODES[c.b];
          const aOn=allocSet.has(c.a)||na.kind==='start',bOn=allocSet.has(c.b)||nb.kind==='start';
          if(!test(aOn,bOn))continue;
          if(c.arc){const[gx,gy,r,a1,a2,ccw]=c.arc;const[x,y]=px(gx,gy);
            if(x<-r*s||x>W+r*s||y<-r*s||y>H+r*s)continue;
            ctx.moveTo(x+Math.cos(a1)*r*s,y+Math.sin(a1)*r*s);
            ctx.arc(x,y,r*s,a1,a2,ccw);}
          else{const[x1,y1]=px(c.line[0],c.line[1]),[x2,y2]=px(c.line[2],c.line[3]);
            if(x1<-40&&x2<-40||x1>W+40&&x2>W+40||y1<-40&&y2<-40||y1>H+40&&y2>H+40)continue;
            ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);}
        }
        ctx.stroke();};
      const lw=Math.max(1,.34*s);
      edgePass((a,b)=>!a&&!b,'rgba(10,10,15,.9)',lw*2.1); /* chumbo */
      edgePass((a,b)=>!a&&!b,'rgba(96,110,104,.55)',lw);
      edgePass((a,b)=>a!==b,'rgba(168,138,80,.85)',lw);
      edgePass((a,b)=>a&&b,'rgba(243,210,122,.25)',lw*3);
      edgePass((a,b)=>a&&b,'#d4af37',lw*1.5); /* caminho de ouro */
      // maestrias primeiro (círculo grande atrás do cluster), depois o resto
      const drawNode=(id)=>{
        const n=E.TREE_NODES[id];if(n.kind==='proxy')return;
        const[x,y]=px(n.x,n.y),r=NODE_R[n.kind]*s;
        if(x<-r-8||x>W+r+8||y<-r-8||y>H+r+8)return;
        const alloc=allocSet.has(id),isStart=n.kind==='start',can=canAlloc.has(id);
        const match=q.trim()&&matchesSearch(q,treeNodeSearchFields(n,{kindLabel:KIND_PT[n.kind]||n.kind}));
        const dim=q.trim()&&!match;
        ctx.save();if(dim)ctx.globalAlpha=.22;
        if(match){ctx.beginPath();ctx.arc(x,y,r+4,0,7);
          ctx.strokeStyle='#ffe9a8';ctx.lineWidth=2;ctx.stroke();
          ctx.beginPath();ctx.arc(x,y,r+8,0,7);
          ctx.strokeStyle='rgba(255,233,168,.3)';ctx.lineWidth=4;ctx.stroke();}
        if(alloc||isStart){const g=ctx.createRadialGradient(x,y,0,x,y,r*1.9);
          g.addColorStop(0,'rgba(243,210,122,.30)');g.addColorStop(1,'rgba(243,210,122,0)');
          ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*1.9,0,7);ctx.fill();}
        // ícone real do nó, mascarado em círculo
        const slug=TREE_ICONS.icons[n.icon]?n.icon:(FALLBACK_ICON[n.attr]||'damage');
        const cell=TREE_ICONS.icons[slug];
        const variant=(alloc||can||isStart||n.kind==='mastery')?'color':'dim';
        const sheet=cell&&sheets[variant][cell[0]];
        const ir=n.kind==='mastery'?r*.96:r*.84;
        if(n.kind!=='mastery'){ /* caco de vidro: losango atrás do ícone */
          const shardCol=alloc||isStart?'rgba(212,175,55,.30)'
            :can?'rgba(127,224,200,.22)':'rgba(58,53,72,.35)';
          ctx.fillStyle=shardCol;ctx.strokeStyle='#0a0a0f';
          ctx.lineWidth=Math.max(1,.3*s);ctx.beginPath();
          ctx.moveTo(x,y-r*1.18);ctx.lineTo(x+r*.92,y);ctx.lineTo(x,y+r*1.18);
          ctx.lineTo(x-r*.92,y);ctx.closePath();ctx.fill();ctx.stroke();}
        ctx.beginPath();ctx.arc(x,y,ir,0,7);
        ctx.fillStyle='#0b0a09';ctx.fill();
        const startArt=isStart?CLASS_ART[ch.cls]:null;
        if(startArt&&startArt.complete&&startArt.naturalWidth){
          ctx.save();ctx.beginPath();ctx.arc(x,y,ir,0,7);ctx.clip();
          ctx.drawImage(startArt,x-ir,y-ir*1.45,ir*2,ir*3);ctx.restore();}
        else if(sheet&&sheet.complete&&sheet.naturalWidth){
          ctx.save();ctx.beginPath();ctx.arc(x,y,ir,0,7);ctx.clip();
          if(n.kind==='mastery')ctx.globalAlpha*=.75;
          else if(!alloc&&!isStart)ctx.globalAlpha*=.85;
          ctx.drawImage(sheet,cell[1],cell[2],TREE_ICONS.cell,TREE_ICONS.cell,
            x-ir,y-ir,ir*2,ir*2);ctx.restore();}
        // frame por tipo/estado, como PSSkillFrame/Allocated/Highlighted
        const frame=treeFrameSpec(n.kind,alloc||isStart?'allocated':can?'available':'locked').ring; // V14
        const ring=(rr,width,style)=>{ctx.beginPath();ctx.arc(x,y,rr,0,7);
          ctx.strokeStyle=style;ctx.lineWidth=width;ctx.stroke();};
        if(n.kind==='mastery'){
          ring(r,Math.max(1.4,.4*s),'rgba(160,132,78,.75)');
          ring(r*.9,Math.max(1,.22*s),'rgba(90,74,44,.8)');
          ctx.fillStyle='rgba(200,168,102,.8)';
          for(let k=0;k<12;k++){const a=k*Math.PI/6;
            ctx.beginPath();ctx.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,Math.max(1,.16*s),0,7);ctx.fill();}
        }else if(n.kind==='keystone'){
          ctx.fillStyle=frame;
          for(let k=0;k<12;k++){const a=k*Math.PI/6;
            ctx.save();ctx.translate(x+Math.cos(a)*r,y+Math.sin(a)*r);ctx.rotate(a);
            ctx.beginPath();ctx.moveTo(-.5*s,-.55*s);ctx.lineTo(.75*s,0);ctx.lineTo(-.5*s,.55*s);
            ctx.closePath();ctx.fill();ctx.restore();}
          ring(r*.94,Math.max(1.6,.5*s),frame);
          ring(r*.8,Math.max(1,.26*s),alloc?'#ffe9bb':'#3d3018');
        }else if(n.kind==='jewel'){
          ring(r,Math.max(1.4,.42*s),frame);
          const jewel=alloc&&ch.jewels?ch.jewels[id]:null;
          ctx.beginPath();ctx.arc(x,y,r*.42,0,7);
          ctx.fillStyle=jewel?(jewel.color||'#c9a44e'):'#05070a';ctx.fill();
          if(jewel){ctx.beginPath();ctx.arc(x-r*.14,y-r*.14,r*.16,0,7);
            ctx.fillStyle='rgba(255,255,255,.75)';ctx.fill();}
          ring(r*.42,Math.max(1,.26*s),alloc?'#ffe9bb':'#7a6a44');
          ctx.fillStyle=frame;
          for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4;
            ctx.beginPath();ctx.arc(x+Math.cos(a)*r*.78,y+Math.sin(a)*r*.78,Math.max(1.2,.3*s),0,7);ctx.fill();}
        }else if(n.kind==='notable'||isStart){
          ring(r,Math.max(1.4,.44*s),frame);
          ring(r*.86,Math.max(1,.24*s),alloc||isStart?'#ffe9bb':'#3d3018');
          ctx.fillStyle=frame;
          for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4;
            ctx.beginPath();ctx.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,Math.max(1.1,.26*s),0,7);ctx.fill();}
        }else{
          ring(r,Math.max(1.1,.36*s),frame);
        }
        if(can&&!alloc)ring(r+Math.max(2,.5*s),Math.max(1,.24*s),'rgba(255,233,168,.8)');
        if(pendingRef.current.ids.includes(id)||id in pendingRef.current.masteries){
          ring(r+Math.max(4,.8*s),Math.max(2,.45*s),'#ffffff');
          ring(r+Math.max(7,1.15*s),Math.max(1.5,.3*s),'rgba(255,220,120,.9)');}
        ctx.restore();
      };
      for(const id in E.TREE_NODES)if(E.TREE_NODES[id].kind==='mastery')drawNode(id);
      for(const id in E.TREE_NODES)if(E.TREE_NODES[id].kind!=='mastery')drawNode(id);
      // medalhão de ascendência no centro, como no jogo
      const[cx,cy]=px(0,0),cr=13*s;
      if(cx>-cr&&cx<W+cr&&cy>-cr&&cy<H+cr){
        const g=ctx.createRadialGradient(cx,cy,cr*.1,cx,cy,cr);
        g.addColorStop(0,'rgba(52,42,26,.9)');g.addColorStop(1,'rgba(12,10,8,.95)');
        ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,cr,0,7);ctx.fill();
        ctx.strokeStyle='#a8843e';ctx.lineWidth=Math.max(1.6,.5*s);
        ctx.beginPath();ctx.arc(cx,cy,cr,0,7);ctx.stroke();
        ctx.strokeStyle='rgba(232,200,119,.5)';ctx.lineWidth=Math.max(1,.26*s);
        ctx.beginPath();ctx.arc(cx,cy,cr*.82,0,7);ctx.stroke();
        const ascArt=ch.asc?(ASC_ART&&ASC_ART.complete&&ASC_ART.naturalWidth?ASC_ART:CLASS_ART[ch.cls]):null; // V2
        if(ascArt&&ascArt.complete&&ascArt.naturalWidth){
          ctx.save();ctx.beginPath();ctx.arc(cx,cy,cr*.8,0,7);ctx.clip();
          ctx.drawImage(ascArt,cx-cr*.8,cy-cr*1.15,cr*1.6,cr*2.4);ctx.restore();
          ctx.strokeStyle='#e8c877';ctx.lineWidth=Math.max(1.2,.34*s);
          ctx.beginPath();ctx.arc(cx,cy,cr*.8,0,7);ctx.stroke();}
        else{ctx.fillStyle='#e8c877';ctx.font=`${Math.round(cr*.9)}px Georgia`;
          ctx.textAlign='center';ctx.textBaseline='middle';
          ctx.fillText('✦',cx,cy+1);}
      }
      const vg=ctx.createRadialGradient(W/2,H/2,H*.45,W/2,H/2,H*1.05);
      vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');
      ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
    };
    drawRef.current=draw;draw();
    const onResize=()=>{fit();draw();};addEventListener('resize',onResize);
    let drag=null,moved=false;
    const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height];};
    const nearestNode=(hx,hy)=>{const v=view.current;
      const wx=v.x+(hx-cv.width/2)/v.scale,wy=v.y+(hy-cv.height/2)/v.scale;
      let best=null,bd=1e18;
      for(const id in E.TREE_NODES){const n=E.TREE_NODES[id];
        if(n.kind==='proxy')continue;
        const d=(n.x-wx)**2+(n.y-wy)**2;
        if(d<bd){bd=d;best=n;}}
      const hitR=best?Math.max(NODE_R[best.kind]+.7,14/v.scale):0;
      return{best,hit:best&&bd<hitR*hitR,v};};
    cv.onpointerdown=e=>{drag=pos(e);moved=false;setMasteryPick(null);cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);};
    cv.onpointermove=e=>{const[hx,hy]=pos(e);
      if(!drag){const{best,hit}=nearestNode(hx,hy);
        setTip(hit?{x:e.clientX,y:e.clientY,name:best.kind==='start'?ch.cls:best.name,
          effect:best.kind==='jewel'?((ch.jewels&&ch.jewels[best.id])
            ?'Soquetada: '+ch.jewels[best.id].name+' — clique pra trocar/remover'
            :allocSet.has(best.id)?'Soquete alocado e vazio — clique pra soquetar uma joia'
            :'Aloque este soquete (1 ponto) e clique pra soquetar uma joia'):best.effect,
          kind:best.kind,alloc:allocSet.has(best.id),can:canAlloc.has(best.id),
          masteryIdx:best.kind==='mastery'?(ch.masteries||{})[best.id]:undefined,
          masteryUnlocked:best.kind==='mastery'?E.masteryUnlocked(ch,best.id):undefined}:null);
        const v0=view.current,wx0=v0.x+(hx-cv.width/2)/v0.scale,wy0=v0.y+(hy-cv.height/2)/v0.scale;
        cv.style.cursor=Math.hypot(wx0,wy0)<15||(hit&&canAlloc.has(best.id))?'pointer':'grab';return;}
      const[x,y]=pos(e),v=view.current;
      if(Math.abs(x-drag[0])+Math.abs(y-drag[1])>3)moved=true;
      v.x-=(x-drag[0])/v.scale;v.y-=(y-drag[1])/v.scale;
      v.x=Math.max(-1250,Math.min(1250,v.x));v.y=Math.max(-1150,Math.min(1150,v.y));
      drag=[x,y];setTip(null);draw();};
    cv.onpointerup=e=>{const wasDrag=moved;drag=null;if(wasDrag)return;
      const[x,y]=pos(e);
      {const v=view.current,wx=v.x+(x-cv.width/2)/v.scale,wy=v.y+(y-cv.height/2)/v.scale;
       if(Math.hypot(wx,wy)<15){setAscOpen(true);setTip(null);return;}} // medalhão central = ascendência
      const{best,hit}=nearestNode(x,y);
      if(!hit)return;
      setTip(null);
      const pend=pendingRef.current;
      const costNow=E.pendingPointCost(ch,pend.ids,pend.masteries);
      if(best.kind==='jewel'&&allocSet.has(best.id)&&!pend.ids.includes(best.id)){
        setJewelPick({id:best.id});}
      else if(best.kind==='mastery'){
        const trial={...ch,passives:[...ch.passives,...pend.ids]};
        if(E.masteryUnlocked(trial,best.id)||allocSet.has(best.id))setMasteryPick({id:best.id});
        else setInfo(`${best.name}: marque/aloque um notável deste cluster pra liberar a maestria.`);
      }
      else if(pend.ids.includes(best.id)){
        // desmarcar: poda dependentes da cadeia e maestrias que perdem o notável
        const kept=[];for(const id of pend.ids)
          if(id!==best.id&&E.canAllocate(ch,id,kept))kept.push(id);
        const trial={...ch,passives:[...ch.passives,...kept]};
        const pm={};for(const id in pend.masteries)
          if(allocSet.has(id)||E.masteryUnlocked(trial,id))pm[id]=pend.masteries[id];
        setPendingIds(kept);setPendingMasteries(pm);
        setInfo(`Desmarcado: ${best.name}`);}
      else if(E.canAllocate(ch,best.id,pend.ids)){
        if(costNow+1>E.pointsFree(ch))setInfo('Sem ponto livre pra marcar mais nós — confirme ou cancele os pendentes.');
        else{setPendingIds([...pend.ids,best.id]);
          setInfo(`Marcado: ${best.name} — CONFIRMAR aplica todos os pendentes.`);}}
      else setInfo(`${best.name}${allocSet.has(best.id)?' (alocado)':' — conecte um caminho até aqui'}`);
      draw();};
    cv.onwheel=e=>{e.preventDefault();const v=view.current;
      const[hx,hy]=pos(e);
      const wx=v.x+(hx-cv.width/2)/v.scale,wy=v.y+(hy-cv.height/2)/v.scale;
      v.scale=Math.max(.32,Math.min(10,v.scale*(e.deltaY<0?1.13:0.885)));
      v.x=wx-(hx-cv.width/2)/v.scale;v.y=wy-(hy-cv.height/2)/v.scale;draw();};
    return ()=>removeEventListener('resize',onResize);
  },[ch,ch.passives.length,masteryKey,pendingKey]);
  const zoomBy=f=>{const v=view.current;if(!v)return;
    v.scale=Math.max(.32,Math.min(10,v.scale*f));drawRef.current&&drawRef.current();};
  const centerStart=()=>{const n=E.TREE_NODES[E.TREE_STARTS[ch.cls]];
    view.current={x:n.x,y:n.y,scale:3.4};drawRef.current&&drawRef.current();};
  const matchNodes=useMemo(()=>query.trim()?Object.values(E.TREE_NODES)
    .filter(n=>n.kind!=='proxy'&&(matchesSearch(query,treeNodeSearchFields(n,{kindLabel:KIND_PT[n.kind]||n.kind}))
      ||(n.kind==='jewel'&&ch.jewels&&ch.jewels[n.id]
        &&matchesSearch(query,jewelSearchFields(ch.jewels[n.id]))))):[],[query,ch.jewels]);
  const gotoRef=useRef({q:'',i:-1});
  const gotoMatch=()=>{if(!query.trim())return;
    if(!matchNodes.length){setInfo('Nenhum nó com "'+query+'" — tente tag/efeito: minion, fogo, vida…');return;}
    if(gotoRef.current.q!==query)gotoRef.current={q:query,i:-1};
    gotoRef.current.i=(gotoRef.current.i+1)%matchNodes.length;
    const hit=matchNodes[gotoRef.current.i];
    view.current={x:hit.x,y:hit.y,scale:Math.max(view.current?.scale||3.4,3.2)};
    drawRef.current&&drawRef.current();
    setInfo(`${hit.name} (${gotoRef.current.i+1}/${matchNodes.length}) — Enter vai pro próximo`);};
  const matchCount=matchNodes.length;
  const confirmAll=()=>{if(!pendingCount)return;
    const r=E.allocatePending(ch,pendingIds,pendingMasteries);
    if(r.ok){E.persist();
      setInfo(`Confirmado: ${r.applied} alocação(ões) aplicadas — restam ${E.pointsFree(ch)} ponto(s) livre(s).`);}
    else setInfo('Não deu pra confirmar — ponto ou caminho mudou. Pendentes mantidos.');
    if(r.ok){setPendingIds([]);setPendingMasteries({});setMasteryPick(null);}
    refresh();};
  const cancelAll=()=>{setPendingIds([]);setPendingMasteries({});setMasteryPick(null);
    setInfo('Pendentes cancelados — nenhum ponto gasto.');};
  const markMastery=(id,idx)=>{ // idx null = marcar remoção
    const pm={...pendingMasteries,[id]:idx};
    if(E.pendingPointCost(ch,pendingIds,pm)>E.pointsFree(ch)){
      setInfo('Sem ponto livre pra marcar essa maestria — confirme ou cancele os pendentes.');return;}
    setPendingMasteries(pm);setMasteryPick(null);
    setInfo(idx===null?'Remoção da maestria marcada — CONFIRMAR aplica.'
      :'Maestria marcada — CONFIRMAR aplica todos os pendentes.');};
  useEffect(()=>{const onKey=e=>{
      if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;
      if(e.key==='Enter')confirmAll();
      else if(e.key==='Escape'){if(masteryPick)setMasteryPick(null);else cancelAll();}};
    addEventListener('keydown',onKey);return ()=>removeEventListener('keydown',onKey);});
  return <div className="fixed inset-0 overflow-hidden bg-[#060809] text-center">
    <canvas ref={ref} className="absolute inset-0 w-full h-full cursor-grab touch-none"/>
    {/* painel discreto superior esquerdo */}
    <div className="absolute top-[68px] left-3 z-10 text-left bg-black/55 border border-gold-900/70 px-3 py-2 w-[230px]">
      <div className="text-gold-200 tracking-[.22em] text-[13px]">SOL PARTIDO · PASSIVAS</div>
      <p className="text-parchment text-[13px] mt-1">{ch.name} · {ch.asc||ch.cls} · nível {ch.level}</p>
      <p className="text-muted text-[13px]">Pontos: <b className="text-gold-300">{E.pointsFree(ch)-pendingCost}</b> livres de {ch.points}
        {pendingCount>0&&<span className="text-gold-200"> · {pendingCount} pendente(s)</span>}
        {' '}· ascendência <b className="text-gold-300">{ch.ascPoints||0}/8</b></p>
      <SearchBox className="mt-2" value={query} onChange={setQuery} onEnter={gotoMatch}
        placeholder="Buscar nó, tag ou efeito… (ex.: minion, fogo)"
        count={matchCount} total={Object.values(E.TREE_NODES).filter(n=>n.kind!=='proxy').length}/>
      <p className="text-[11px] text-muted mt-1.5">Arraste pra navegar · roda do mouse zoom · clique marca pendente(s) · CONFIRMAR (canto inferior) aplica todos de uma vez</p>
    </div>
    <div className="absolute bottom-3 right-3 z-10 flex flex-col items-end gap-1.5">
      <div className="flex gap-1.5">
        <PoeButton big disabled={!pendingCount} onClick={confirmAll}
          className={pendingCount?'!border-gold-300 shadow-glow':'opacity-45'}>
          ✓ CONFIRMAR{pendingCount?` (${pendingCount})`:''}</PoeButton>
        <PoeButton big disabled={!pendingCount} onClick={cancelAll}
          className={pendingCount?'':'opacity-45'}>✕ Cancelar</PoeButton>
      </div>
      <div className="flex gap-1.5">
        <PoeButton onClick={()=>zoomBy(1.3)}>＋</PoeButton>
        <PoeButton onClick={()=>zoomBy(0.77)}>－</PoeButton>
        <PoeButton onClick={centerStart}>⌖ Início</PoeButton>
        <PoeButton onClick={()=>{E.respecTree(ch);setPendingIds([]);setPendingMasteries({});setMasteryPick(null);E.persist();refresh();setInfo('Respec grátis feito — pontos devolvidos e joias de volta ao inventário.');}}>Respec grátis</PoeButton>
      </div>
    </div>
    {info&&<p className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 text-gold-300 bg-black/60 px-3 py-0.5 text-sm max-w-[92vw]">{info}</p>}
    {tip&&<div className="fixed z-50 pointer-events-none w-[300px] border border-[#6b5322] bg-[linear-gradient(180deg,rgba(20,16,10,.97),rgba(5,7,11,.97))] shadow-[0_10px_30px_rgba(0,0,0,.9)] text-left"
      style={{left:Math.min(tip.x+16,innerWidth-316),top:Math.min(tip.y+16,innerHeight-190)}}>
      <div className="px-3 py-1.5 border-b border-gold-900 bg-black/50 text-center">
        <div className="text-gold-200 tracking-[.1em]">{tip.name}</div>
        <div className="text-[10px] text-muted tracking-[.24em]">{(KIND_PT[tip.kind]||'Passiva').toUpperCase()}</div></div>
      <div className="px-3 py-2">
        {tip.effect&&tip.effect.split(tip.kind==='mastery'?' · ':'; ').slice(0,8).map((line,i)=>
          <div key={i} className={`text-sm ${tip.kind==='mastery'&&tip.masteryIdx===i?'text-gold-200 font-bold':'text-[#a8c8ff]'}`}>{tip.kind==='mastery'&&tip.masteryIdx===i?'★ ':''}{line}</div>)}
        <div className="text-[12px] mt-1 text-muted">{tip.kind==='mastery'?(tip.alloc?'Maestria alocada — clique pra trocar o efeito ou remover (devolve o ponto)':tip.masteryUnlocked?'Clique pra escolher 1 efeito e marcar (1 ponto no CONFIRMAR)':'Aloque um notável deste cluster pra liberar'):tip.alloc?'Alocado':tip.can?'Clique pra marcar pendente — CONFIRMAR aplica':tip.kind==='start'?'Seu ponto de partida':'Conecte um caminho até aqui'}</div>
      </div></div>}
{masteryPick&&<div className="fixed z-50 bottom-[86px] left-1/2 -translate-x-1/2 w-[min(420px,94vw)] max-h-[62dvh] overflow-y-auto border-2 border-gold-400 bg-[linear-gradient(180deg,rgba(26,20,12,.98),rgba(5,7,11,.98))] shadow-[0_14px_40px_rgba(0,0,0,.95)] text-left p-3">
      <div className="text-gold-200 tracking-[.08em]">{E.TREE_NODES[masteryPick.id].name}</div>
      <div className="text-[11px] text-muted tracking-[.2em]">MAESTRIA</div>
      <p className="text-[13px] text-parchment mt-1">{masteryPick.id in (ch.masteries||{})
        ?'Escolha o efeito pra marcar a troca (sem custo) — o CONFIRMAR fixo aplica.'
        :'Escolha 1 efeito pra marcar (1 ponto) — o CONFIRMAR fixo aplica todos os pendentes.'}</p>
      <div className="mt-2 flex flex-col gap-1.5">
        {E.masteryOptions(masteryPick.id).map((opt,i)=>{
          const marked=pendingMasteries[masteryPick.id]===i;
          const current=(ch.masteries||{})[masteryPick.id]===i;
          return <button key={i} onClick={()=>markMastery(masteryPick.id,i)}
            className={`text-left text-sm px-2 py-1.5 border ${marked?'border-white bg-[#2a1f0e] text-gold-100':current?'border-gold-300 bg-[#2a1f0e] text-gold-100':'border-[#4a3a1e] bg-black/50 text-[#a8c8ff] hover:border-gold-600'}`}>
            {marked?'◉ marcado · ':current?'★ atual · ':'○ '}{opt}</button>;})}
      </div>
      <div className="flex gap-2 mt-3 flex-wrap">
        {masteryPick.id in pendingMasteries&&<PoeButton onClick={()=>{
          const pm={...pendingMasteries};delete pm[masteryPick.id];
          setPendingMasteries(pm);setMasteryPick(null);setInfo('Maestria desmarcada.');}}>Desmarcar</PoeButton>}
        {masteryPick.id in (ch.masteries||{})&&<PoeButton onClick={()=>markMastery(masteryPick.id,null)}>
          Marcar remoção (+1 ponto)</PoeButton>}
        <PoeButton onClick={()=>setMasteryPick(null)}>Fechar</PoeButton>
      </div></div>}
    {jewelPick&&(()=>{const curJ=(ch.jewels||{})[jewelPick.id];
      const invJ=(ch.inventory||[]).filter(e=>e.kind==='jewel');
      const stashJ=(save?.shared?.jewelStash||[]);
      const all=[...invJ.map(j=>({j,src:'inventário'})),...stashJ.map(j=>({j,src:'baú'}))];
      return <div className="fixed z-50 bottom-[86px] left-1/2 -translate-x-1/2 w-[min(460px,94vw)] max-h-[62dvh] overflow-y-auto border-2 border-gold-400 bg-[linear-gradient(180deg,rgba(26,20,12,.98),rgba(5,7,11,.98))] shadow-[0_10px_30px_rgba(0,0,0,.9)] p-3 text-left">
      <div className="text-gold-200 tracking-[.08em]">⬢ Soquete de joia</div>
      <p className="text-[13px] text-parchment mt-1">{curJ
        ?<>Soquetada: <b style={{color:curJ.color}}>{curJ.icon} {curJ.name}</b> ({curJ.rarity}) — clique noutra pra trocar, ou remova.</>
        :'Soquete vazio — escolha uma joia do inventário/baú pra soquetar (bônus vale na hora).'}</p>
      <div className="mt-2 flex flex-col gap-1.5">
        {all.map(({j,src})=>(<button key={j.id}
          onClick={()=>{if(src==='baú'&&save){save.shared.jewelStash=save.shared.jewelStash.filter(x=>x!==j);
              E.addToInventory(ch,j);}
            const r=E.socketJewel(ch,j,jewelPick.id);E.persist();refresh();setInfo(r.msg);
            if(r.ok)setJewelPick(null);}}
          className="text-left text-sm px-2 py-1.5 border border-[#4a3a1e] bg-black/50 hover:border-gold-600">
          <span style={{color:j.color}}>{j.icon}</span> <b className="text-gold-200">{j.name}</b>
          <span className="text-muted"> ({j.rarity} · {src})</span>
          <span className="block text-[12px] text-[#a8c8ff]" dangerouslySetInnerHTML={{__html:E.jewelDesc(j)}}/>
        </button>))}
        {!all.length&&<p className="text-muted text-sm">Nenhuma joia no inventário/baú — joia dropa de elite/chefe na run.</p>}
      </div>
      <div className="flex gap-2 mt-3 flex-wrap">
        {curJ&&<PoeButton onClick={()=>{const r=E.unsocketJewel(ch,jewelPick.id);
          E.persist();refresh();setInfo(r.msg);setJewelPick(null);}}>Remover joia</PoeButton>}
        <PoeButton onClick={()=>setJewelPick(null)}>Fechar</PoeButton>
      </div></div>;})()}
    <button onClick={()=>setAscOpen(true)} title="Ascendência — também pelo medalhão no centro da árvore"
      className="absolute bottom-3 left-3 z-10 flex items-center gap-2 border border-gold-700 bg-black/70 rounded-full pl-1 pr-3 py-1 hover:border-gold-400">
      {ch.asc
        ?<img src={`/sprites/asc-${ch.asc.toLowerCase()}.webp`} alt="" className="h-10 w-10 rounded-full object-cover border border-gold-600"/>
        :<span className="h-10 w-10 rounded-full border border-gold-800 bg-black/60 flex items-center justify-center text-gold-500">✦</span>}
      <span className="text-left leading-tight"><span className="block text-gold-200 text-sm">{ch.asc||'Ascendência'}</span>
      <span className="block text-[11px] text-muted">{E.ascPointsOf(ch)}/8 pontos · {E.ascPointsFree(ch)} livres · medalhão central</span></span>
    </button>
    {ascOpen&&<div className="fixed inset-0 z-40 bg-black/75 flex items-center justify-center p-3"
        onClick={()=>setAscOpen(false)}>
      <div className="w-[min(700px,97vw)] h-[min(740px,94dvh)]" onClick={e=>e.stopPropagation()}>
        <AscTreePanel ch={ch} refresh={refresh} onClose={()=>setAscOpen(false)}/>
      </div></div>}
  </div>;
}
export function Loadout({ch,onBack,refresh}){
  const [msg,setMsg]=useState('');const [gemTip,setGemTip]=useState(null);const [catTab,setCatTab]=useState('active');const [catSearch,setCatSearch]=useState('');
  const discovered=new Set(ch.discoveredGems||[]);
  return <div className="fixed inset-0 overflow-y-auto bg-[linear-gradient(rgba(4,5,9,.85),rgba(4,5,9,.96)),url(/login-bg-v3.webp)] bg-cover text-center pt-20 pb-6 px-4">
    <Plaque>GEMAS DO GEAR</Plaque>
    <p className="text-muted mt-3 max-w-[680px] mx-auto">Você entra na run com <b className="text-gold-300">todas as gemas soquetadas no gear equipado</b>, como no PoE — sem teto de ativas.
      Suporte só vale ligado à ativa no mesmo grupo de links; a cor do soquete precisa combinar com a gema
      (vermelho=Força, verde=Destreza, azul=Inteligência, branco=qualquer). Gema pega na run sem soquete/link livre vai pro inventário.</p>
    <div className="flex gap-4 justify-center flex-wrap mt-6">
      {(ch.loadout.length?ch.loadout:[null]).map((g,i)=>{const piece=g&&ch.gear[g.piece];return (
        <div key={i} className="poe-panel w-[300px] p-5" style={piece?{borderColor:RARITY_HEX[piece.rarity]||undefined}:undefined}>
          {g?<>
            <img src={gemImg(g.active,'active')} onMouseMove={e=>setGemTip({x:e.clientX,y:e.clientY,gem:{name:g.active,gemKind:'active',quality:g.quality},extra:'Soquetada em '+E.SLOT_LABEL[g.piece]+' · '+skillTooltipLines(ch,g).lines.join(' · ')})} onMouseLeave={()=>setGemTip(null)} onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src='/sprites/gem-'+(E.gemColor(g.active)==='white'?'blue':E.gemColor(g.active))+'.webp';}} alt="" className="h-20 mx-auto drop-shadow-[0_0_18px_rgba(150,90,255,.8)]"/><h3 className="text-gold-300 text-lg mt-1">{g.active}</h3>
            <p className="text-muted text-sm">começa nv.1 na run · qualidade {g.quality}% (definitiva) · em {E.SLOT_LABEL[g.piece]}</p>
            <p className="text-[13px] text-gold-200 mt-1">{skillTooltipLines(ch,g).lines.join(' · ')}</p>
            <p className="text-[12px] text-gold-200/80 mt-1">{(E.ACTIVE_MAP[g.active]?.tags||[]).join(' · ')} · req. nível {E.ACTIVE_MAP[g.active]?.req||1}</p>
            <div className="my-3">{piece&&<SocketGridBig item={piece} group={g} gemColorOf={x=>E.gemColor(x.name)}/>}</div>
            <div className="text-sm">Suportes: {g.supports?.length?<span className="inline-flex flex-wrap gap-2 justify-center align-middle">{g.supports.map(sp=><span key={sp} className="inline-flex items-center gap-1 cursor-help" onMouseMove={e=>setGemTip({x:e.clientX,y:e.clientY,gem:{name:sp,gemKind:'support'},extra:'Ligada a '+g.active})} onMouseLeave={()=>setGemTip(null)}><img src={`/sprites/support-${sp.toLowerCase().replace(/'/g,'').replace(/ /g,'-')}.png`} onError={e=>{e.currentTarget.style.display='none';}} alt="" className="h-6 w-6 object-contain"/>{sp}</span>)}</span>:'nenhum ainda — caem durante a run'}</div>
            <PoeButton className="mt-3" onClick={()=>{
              const r=piece?E.unsocketGem(ch,piece,g.socketIndex):{msg:'Gema não encontrada no item.'};
              E.persist();refresh();setMsg(r.msg);}}>Remover pro inventário</PoeButton>
          </>:<p className="text-muted">Nenhuma ativa soquetada.<br/>Pegue gemas na run (caem no inventário) e arraste pro soquete do item no Baú/Inventário.</p>}
        </div>);})}
    </div>
    <div className="mt-5 text-sm flex flex-wrap gap-1.5 justify-center items-center"><span>Gemas no inventário:</span>{(ch.inventory||[]).filter(e=>e.kind==='gem').length?(ch.inventory||[]).filter(e=>e.kind==='gem').map(g=>(
      <span key={g.id} onMouseMove={e=>setGemTip({x:e.clientX,y:e.clientY,gem:g,extra:'No inventário · arraste pro soquete no Baú/Inventário'})} onMouseLeave={()=>setGemTip(null)}
        className="inline-flex items-center gap-1 border border-gold-800 bg-[#241a0e] px-1.5 py-0.5 text-[11px] text-gold-200 cursor-help">
        <img src={gemImg(g.name,g.gemKind)} alt="" onError={e=>{e.currentTarget.style.display='none';}} className="h-4 w-4 object-contain"/>{g.name} (q{g.quality}%{g.count>1?' ×'+g.count:''})</span>))
      :<span>nenhuma — arraste da grade do inventário pro soquete do item</span>}</div>
    {msg&&<p className="text-gold-300 mt-1">{msg}</p>}
    <div className="max-w-[980px] mx-auto mt-7 text-left">
      <h3 className="text-gold-300 tracking-[.2em] text-center">CATÁLOGO DE GEMAS</h3>
      <p className="text-muted text-sm text-center mt-1">Descobertas: <b className="text-gold-200">{discovered.size}</b> de {E.ACTIVES.length+E.SUPPORTS.length}.
        Gema só cai quando o ato alcança o nível requerido dela — <b>Vaal só do Ato 8</b>, <b>transfigurada só do Ato 9/mapas</b> — o resto fica <b>?</b> até você pegar uma.</p>
      <div className="flex gap-2 justify-center mt-3">
        <PoeButton onClick={()=>setCatTab('active')} className={catTab==='active'?'!border-white':'opacity-65'}>Ativas ({E.ACTIVES.filter(a=>discovered.has(a[0])).length}/{E.ACTIVES.length})</PoeButton>
        <PoeButton onClick={()=>setCatTab('support')} className={catTab==='support'?'!border-white':'opacity-65'}>Suportes ({E.SUPPORTS.filter(a=>discovered.has(a[0])).length}/{E.SUPPORTS.length})</PoeButton>
      </div>
      <SearchBox className="mt-3 max-w-[560px] mx-auto text-left" value={catSearch} onChange={setCatSearch}
        placeholder="Buscar gema por nome, tag ou efeito… (ex.: minion)"
        count={filterSearch(catTab==='active'?E.ACTIVES:E.SUPPORTS,catSearch,g=>gemSearchFields({name:g[0],kind:catTab,tags:catTab==='active'?String(g[1]).split('|'):[],color:E.COLOR_PT[E.gemColor(g[0])],req:g[2],spec:catTab==='support'?supportSpec(g[0]):null})).length}
        total={(catTab==='active'?E.ACTIVES:E.SUPPORTS).length}/>
      <div className="flex flex-wrap gap-1 justify-center mt-3 max-h-[320px] overflow-y-auto border border-gold-900 bg-black/40 p-2">
        {filterSearch(catTab==='active'?E.ACTIVES:E.SUPPORTS,catSearch,g=>gemSearchFields({name:g[0],kind:catTab,tags:catTab==='active'?String(g[1]).split('|'):[],color:E.COLOR_PT[E.gemColor(g[0])],req:g[2],spec:catTab==='support'?supportSpec(g[0]):null})).map(g=>{const name=g[0],req=catTab==='active'?g[2]:g[2],known=discovered.has(name);
          const slug=name.toLowerCase().replace(/'/g,'').replace(/ /g,'-');
          return known
            ?<span key={name} onMouseMove={e=>setGemTip({x:e.clientX,y:e.clientY,gem:{name,gemKind:catTab},extra:'Descoberta · catálogo de gemas'})} onMouseLeave={()=>setGemTip(null)} className="inline-flex items-center gap-1 border border-gold-800 bg-[#241a0e] px-1.5 py-0.5 text-[11px] text-gold-200 cursor-help">
              <img src={gemImg(name,catTab)} onError={e=>{e.currentTarget.style.display='none';}} alt="" className="h-4 w-4 object-contain"/>{name}</span>
            :<span key={name} title={'Não descoberta · req. nível '+req} className="inline-flex items-center justify-center w-7 h-6 border border-[#2a2114] bg-black/60 text-muted text-[11px]">?</span>;})}
      </div>
    </div>
    <GemTooltip tip={gemTip}/>
  </div>;
}
import {SocketGrid as SocketGridBig} from '../components/ui.jsx';
