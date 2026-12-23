import React,{useRef,useEffect,useState} from 'react';
import {Plaque,PoeButton} from '../components/ui.jsx';
import * as E from '../engine/engine.js';
export function Ascendancy({ch,onBack,refresh}){
  const cls=E.CLASSES.find(c=>c.name===ch.cls);
  const locked=(ch.ascPoints||0)<2;
  return <div className="fixed inset-0 overflow-y-auto bg-[linear-gradient(rgba(4,5,9,.82),rgba(4,5,9,.95)),url(/login-bg-v3.webp)] bg-cover text-center pt-20 pb-8 px-4">
    <Plaque>ASCENDÊNCIA</Plaque>
    <p className="text-muted mt-3">{locked
      ?`Complete o Labirinto Normal (liberado após o Ato 3) para ascender. Pontos: 2 por labirinto — Normal, Cruel (Ato 6), Impiedoso (Ato 9) e Eterno (Ato 10).`
      :`Escolha sua especialização. Pontos de ascendência: ${ch.ascPoints}/8 (2 por labirinto completo).`}</p>
    <div className="flex gap-4 justify-center flex-wrap mt-6">
      {cls.ascendancies.map((a,ai)=>(
        <div key={a.name} className={`poe-panel w-[280px] p-5 ${ch.asc===a.name?'!border-gold-400 shadow-glow':''} `}>
          <img src={`/sprites/asc-${a.name.toLowerCase()}.webp`} alt={a.name} className="h-44 w-44 mx-auto object-cover rounded-full border-2 border-gold-700 drop-shadow-[0_10px_16px_rgba(0,0,0,.9)]"/><h3 className="text-gold-300 tracking-[.18em] text-lg mt-2">{a.name}</h3>
          <p className="text-muted text-sm mt-2 min-h-[60px]">{a.theme||a.description||''}</p>
          <div className="flex justify-center gap-2 my-3">{[0,1,2,3].map(i=><span key={i} className="w-9 h-9 rounded-full border-2 border-gold-600 bg-black/60 flex items-center justify-center"><img src={`/sprites/node-${['flame','skull','star','heart'][(ai+i)%4]}.webp`} alt="" className="h-7"/></span>)}</div>
          <p className="text-[11px] text-muted mb-3">4 notáveis · 8 pontos (2 por labirinto)</p>
          <PoeButton big disabled={locked} onClick={()=>{ch.asc=a.name;E.persist();refresh();}}>
            {ch.asc===a.name?'★ Escolhida':locked?'Labirinto Normal':'Escolher'}</PoeButton>
        </div>))}
    </div>
  </div>;
}
/* Árvore de passivas — aparência PoE1: fundo escuro azul-esverdeado com as
   três regiões de atributo (vermelho Força / verde Destreza / azul
   Inteligência) e a arte da classe esmaecida, nós em medalhão de bronze
   (pequeno < notável < keystone, soquete de joia vazado), conexões finas
   apagadas e caminho alocado aceso em dourado, busca com destaque.
   Dados/alocação: exatos do patch 3.30, sem mudança de regra. */
const ATTR_COLOR={str:'#c0453a',dex:'#4fae5a',int:'#4a7fd6',center:'#c9b48a'};
const KIND_PT={small:'Passiva',notable:'Notável',keystone:'Keystone',jewel:'Soquete de joia',start:'Início da classe'};
export function Tree({ch,onBack,refresh}){
  const ref=useRef(null);
  const view=useRef(null);
  const drawRef=useRef(null);
  const [info,setInfo]=useState('Arraste pra navegar, roda do mouse pra zoom. Clique num nó conectado pra alocar.');
  const [tip,setTip]=useState(null);const [query,setQuery]=useState('');
  const [ascOpen,setAscOpen]=useState(false);
  const queryRef=useRef('');queryRef.current=query.trim().toLowerCase();
  useEffect(()=>{drawRef.current&&drawRef.current();},[query]);
  useEffect(()=>{
    const cv=ref.current,ctx=cv.getContext('2d');
    const fit=()=>{const dpr=Math.min(devicePixelRatio||1,1.5);
      cv.width=Math.round(innerWidth*dpr);cv.height=Math.round(innerHeight*dpr);};
    fit();
    const start=E.TREE_NODES[E.TREE_STARTS[ch.cls]];
    if(!view.current)view.current={x:start.x,y:start.y,scale:1.55};
    const NODE_ICONS=['sword','shield','flame','lightning','heart','skull','bow','star'].map(n=>{const i=new Image();i.onload=()=>draw();i.src='/sprites/node-'+n+'.webp';return i;});
    const CLASS_ART={};for(const c of['Marauder','Ranger','Witch','Duelist','Templar','Shadow','Scion']){
      const i=new Image();i.onload=()=>draw();i.src='/sprites/player-'+c.toLowerCase()+'-v5.webp';CLASS_ART[c]=i;}
    const allocSet=new Set(ch.passives);
    const canAlloc=new Set();
    if(ch.passives.length<ch.points)for(const id in E.TREE_NODES){
      const n=E.TREE_NODES[id];if(n.kind==='start'||allocSet.has(id))continue;
      if(n.adj.includes(E.TREE_STARTS[ch.cls])||n.adj.some(a=>allocSet.has(a)))canAlloc.add(id);}
    const draw=()=>{
      const v=view.current,W=cv.width,H=cv.height,q=queryRef.current;
      const px=n=>[W/2+(n.x-v.x)*v.scale,H/2+(n.y-v.y)*v.scale];
      // fundo: preto azul-esverdeado + vinheta
      ctx.fillStyle='#05090b';ctx.fillRect(0,0,W,H);
      const regionGlow=(wx,wy,r,color)=>{const[x,y]=px({x:wx,y:wy});
        const g=ctx.createRadialGradient(x,y,0,x,y,r*v.scale);
        g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=g;ctx.fillRect(0,0,W,H);};
      regionGlow(-560,260,760,'rgba(120,32,24,.20)');   // Força
      regionGlow(560,260,760,'rgba(28,96,40,.18)');     // Destreza
      regionGlow(0,-560,780,'rgba(30,52,130,.22)');     // Inteligência
      // arte das classes esmaecida nos inícios, como o fundo do jogo
      for(const c in E.TREE_STARTS){const n=E.TREE_NODES[E.TREE_STARTS[c]];const img=CLASS_ART[c];
        if(!img||!img.complete||!img.naturalWidth)continue;
        const[x,y]=px(n),h=430*v.scale,w=h*img.naturalWidth/img.naturalHeight;
        if(x<-w||x>W+w||y<-h||y>H+h)continue;
        ctx.save();ctx.globalAlpha=c===ch.cls?.16:.09;
        ctx.drawImage(img,x-w/2,y-h/2,w,h);ctx.restore();}
      // conexões: apagadas; meio-caminho mais claro; alocado aceso dourado
      const edgePass=(test,style,width)=>{ctx.strokeStyle=style;ctx.lineWidth=width;ctx.beginPath();
        for(const[a,b]of E.TREE_EDGES){const na=E.TREE_NODES[a],nb=E.TREE_NODES[b];if(!na||!nb)continue;
          const aOn=allocSet.has(a)||na.kind==='start',bOn=allocSet.has(b)||nb.kind==='start';
          if(!test(aOn,bOn))continue;
          const[x1,y1]=px(na),[x2,y2]=px(nb);
          if(x1<-60&&x2<-60||x1>W+60&&x2>W+60||y1<-60&&y2<-60||y1>H+60&&y2>H+60)continue;
          ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);}
        ctx.stroke();};
      const lw=Math.max(1,1.7*v.scale);
      edgePass((a,b)=>!a&&!b,'rgba(112,96,66,.42)',lw);
      edgePass((a,b)=>a!==b,'rgba(178,150,92,.75)',lw);
      edgePass((a,b)=>a&&b,'rgba(243,210,122,.28)',lw*3.2); // brilho do caminho
      edgePass((a,b)=>a&&b,'#f3d27a',lw*1.5);
      // nós
      const zs=Math.max(.34,Math.min(2.1,v.scale));
      for(const id in E.TREE_NODES){const n=E.TREE_NODES[id];const[x,y]=px(n);
        if(x<-50||x>W+50||y<-50||y>H+50)continue;
        const alloc=allocSet.has(id),isStart=n.kind==='start',can=canAlloc.has(id);
        const match=q&&(n.name+' '+n.effect).toLowerCase().includes(q);
        const dim=q&&!match;
        const r=(n.kind==='keystone'?21:n.kind==='notable'?13.5:n.kind==='jewel'?11.5:isStart?16:7)*zs;
        ctx.save();if(dim)ctx.globalAlpha=.28;
        if(match){ctx.beginPath();ctx.arc(x,y,r+7*zs,0,7);
          ctx.strokeStyle='#ffe9a8';ctx.lineWidth=2.4;ctx.stroke();
          ctx.beginPath();ctx.arc(x,y,r+11*zs,0,7);
          ctx.strokeStyle='rgba(255,233,168,.35)';ctx.lineWidth=5;ctx.stroke();}
        if(alloc||isStart){const g=ctx.createRadialGradient(x,y,0,x,y,r*2.1);
          g.addColorStop(0,'rgba(243,210,122,.34)');g.addColorStop(1,'rgba(243,210,122,0)');
          ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*2.1,0,7);ctx.fill();}
        // disco interno escuro
        ctx.beginPath();ctx.arc(x,y,r,0,7);
        const disc=ctx.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);
        disc.addColorStop(0,alloc||isStart?'#3d2f16':'#1c1a16');
        disc.addColorStop(1,'#070605');
        ctx.fillStyle=disc;ctx.fill();
        // ícone / cor do atributo
        if(n.kind==='notable'||n.kind==='keystone'){
          const ic=NODE_ICONS[Math.abs([...id].reduce((a,c)=>a+c.charCodeAt(0),0))%8];
          if(ic.complete&&ic.naturalWidth){ctx.save();
            ctx.beginPath();ctx.arc(x,y,r*.86,0,7);ctx.clip();
            if(!alloc)ctx.globalAlpha*=.55;
            ctx.drawImage(ic,x-r*.86,y-r*.86,r*1.72,r*1.72);ctx.restore();}}
        else if(isStart){const img=CLASS_ART[ch.cls];
          if(img&&img.complete&&img.naturalWidth){ctx.save();
            ctx.beginPath();ctx.arc(x,y,r*.9,0,7);ctx.clip();
            ctx.drawImage(img,x-r*.9,y-r*1.25,r*1.8,r*2.7);ctx.restore();}}
        else if(n.kind==='jewel'){ // soquete vazado com garras
          ctx.beginPath();ctx.arc(x,y,r*.52,0,7);ctx.fillStyle='#0a0d10';ctx.fill();
          ctx.strokeStyle=alloc?'#ffe9bb':'#7a6a44';ctx.lineWidth=Math.max(1,1.6*zs);ctx.stroke();
          ctx.fillStyle=alloc?'#f3d27a':'#8a743f';
          for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4;
            ctx.beginPath();ctx.arc(x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.8,Math.max(1.2,2*zs),0,7);ctx.fill();}}
        else{ctx.beginPath();ctx.arc(x,y,r*.46,0,7);
          ctx.fillStyle=ATTR_COLOR[n.attr]||ATTR_COLOR[n.region]||ATTR_COLOR.center;
          ctx.globalAlpha*=(alloc?1:.5);ctx.fill();ctx.globalAlpha=dim?.28:1;}
        // aro de bronze (medalhão): duplo em notável/keystone, espinhos na keystone
        const ring=(rr,width,style)=>{ctx.beginPath();ctx.arc(x,y,rr,0,7);
          ctx.strokeStyle=style;ctx.lineWidth=width;ctx.stroke();};
        const bronze=alloc||isStart?'#f0cf82':can?'#c9a44e':'#6e5a33';
        if(n.kind==='keystone'){
          ctx.fillStyle=bronze;
          for(let k=0;k<8;k++){const a=k*Math.PI/4;
            ctx.save();ctx.translate(x+Math.cos(a)*r*1.08,y+Math.sin(a)*r*1.08);ctx.rotate(a);
            ctx.beginPath();ctx.moveTo(0,-3.4*zs);ctx.lineTo(6*zs,0);ctx.lineTo(0,3.4*zs);ctx.closePath();ctx.fill();ctx.restore();}
          ring(r,Math.max(2,3.4*zs),bronze);ring(r*.84,Math.max(1,1.6*zs),alloc?'#ffe9bb':'#4a3a1e');}
        else if(n.kind==='notable'||isStart){
          ring(r,Math.max(1.6,2.8*zs),bronze);ring(r*.82,Math.max(1,1.3*zs),alloc||isStart?'#ffe9bb':'#4a3a1e');
          ctx.fillStyle=bronze;
          for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4;
            ctx.beginPath();ctx.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,Math.max(1.2,2*zs),0,7);ctx.fill();}}
        else ring(r,Math.max(1.2,2*zs),bronze);
        if(can&&!alloc)ring(r+3.2*zs,Math.max(1,1.4*zs),'rgba(255,233,168,.75)');
        ctx.restore();
        // rótulos como no jogo: keystone sempre, notável com zoom
        if(!dim&&(isStart||n.kind==='keystone'&&v.scale>0.42||n.kind==='notable'&&v.scale>1.05)){
          ctx.save();ctx.font=`${Math.round(12*Math.max(.8,Math.min(1.3,zs)))}px Georgia`;
          ctx.textAlign='center';ctx.shadowColor='#000';ctx.shadowBlur=5;
          ctx.fillStyle=alloc?'#ffe9bb':'#d8cdb2';
          ctx.fillText(isStart?ch.cls:n.name,x,y-r-6*zs);ctx.restore();}}
      // vinheta final
      const vg=ctx.createRadialGradient(W/2,H/2,H*.42,W/2,H/2,H*.98);
      vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.66)');
      ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
    };
    drawRef.current=draw;draw();
    const onResize=()=>{fit();draw();};addEventListener('resize',onResize);
    let drag=null,moved=false;
    const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height];};
    const nearestNode=(hx,hy)=>{const v=view.current;
      const wx=v.x+(hx-cv.width/2)/v.scale,wy=v.y+(hy-cv.height/2)/v.scale;
      let best=null,bd=1e18;
      for(const id in E.TREE_NODES){const n=E.TREE_NODES[id];const d=(n.x-wx)**2+(n.y-wy)**2;
        if(d<bd){bd=d;best=n;}}
      return{best,bd,v};};
    cv.onpointerdown=e=>{drag=pos(e);moved=false;cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);};
    cv.onpointermove=e=>{const[hx,hy]=pos(e);
      if(!drag){const{best,bd,v}=nearestNode(hx,hy);
        const hit=best&&bd<(30/v.scale)**2;
        setTip(hit?{x:e.clientX,y:e.clientY,name:best.kind==='start'?ch.cls:best.name,
          effect:best.effect,kind:best.kind,alloc:allocSet.has(best.id),can:canAlloc.has(best.id)}:null);
        cv.style.cursor=hit&&canAlloc.has(best.id)?'pointer':'grab';return;}
      const[x,y]=pos(e),v=view.current;
      if(Math.abs(x-drag[0])+Math.abs(y-drag[1])>3)moved=true;
      v.x-=(x-drag[0])/v.scale;v.y-=(y-drag[1])/v.scale;
      v.x=Math.max(-1150,Math.min(1150,v.x));v.y=Math.max(-1100,Math.min(1100,v.y));
      drag=[x,y];setTip(null);draw();};
    cv.onpointerup=e=>{const wasDrag=moved;drag=null;if(wasDrag)return;
      const[x,y]=pos(e);const{best,bd,v}=nearestNode(x,y);
      if(!best||bd>(26/v.scale)**2)return;
      if(E.canAllocate(ch,best.id)){ch.passives.push(best.id);E.persist();refresh();
        setInfo(`Alocado: ${best.name} — ${best.effect}`);}
      else setInfo(`${best.name} — ${best.effect}${allocSet.has(best.id)?' (alocado)':''}`);
      draw();};
    cv.onwheel=e=>{e.preventDefault();const v=view.current;
      const[hx,hy]=pos(e); // zoom no cursor, como no jogo
      const wx=v.x+(hx-cv.width/2)/v.scale,wy=v.y+(hy-cv.height/2)/v.scale;
      v.scale=Math.max(.28,Math.min(3.4,v.scale*(e.deltaY<0?1.13:0.885)));
      v.x=wx-(hx-cv.width/2)/v.scale;v.y=wy-(hy-cv.height/2)/v.scale;draw();};
    return ()=>removeEventListener('resize',onResize);
  },[ch,ch.passives.length]);
  const zoomBy=f=>{const v=view.current;if(!v)return;
    v.scale=Math.max(.28,Math.min(3.4,v.scale*f));drawRef.current&&drawRef.current();};
  const centerStart=()=>{const n=E.TREE_NODES[E.TREE_STARTS[ch.cls]];
    view.current={x:n.x,y:n.y,scale:1.55};drawRef.current&&drawRef.current();};
  const gotoMatch=()=>{const q=query.trim().toLowerCase();if(!q)return;
    const hit=Object.values(E.TREE_NODES).find(n=>(n.name+' '+n.effect).toLowerCase().includes(q));
    if(hit){view.current={x:hit.x,y:hit.y,scale:Math.max(view.current?.scale||1.55,1.4)};
      drawRef.current&&drawRef.current();setInfo(`${hit.name} — ${hit.effect}`);}
    else setInfo('Nenhum nó com "'+query+'".');};
  const matchCount=query.trim()?Object.values(E.TREE_NODES)
    .filter(n=>(n.name+' '+n.effect).toLowerCase().includes(query.trim().toLowerCase())).length:0;
  return <div className="fixed inset-0 overflow-hidden bg-[#05090b] text-center">
    <canvas ref={ref} className="absolute inset-0 w-full h-full cursor-grab touch-none"/>
    {/* painel superior esquerdo, como no jogo */}
    <div className="absolute top-[68px] left-3 z-10 text-left">
      <Plaque>ÁRVORE DE PASSIVAS</Plaque>
      <div className="poe-panel mt-2 px-3 py-2 w-[248px]">
        <p className="text-parchment text-sm">{ch.name} · {ch.asc||ch.cls} · nível {ch.level}</p>
        <p className="text-muted text-sm">Pontos de passiva: <b className="text-gold-300">{ch.points-ch.passives.length}</b> livres de {ch.points}
          {' '}· ascendência <b className="text-gold-300">{ch.ascPoints||0}/8</b></p>
        <input value={query} onChange={e=>setQuery(e.target.value)}
          onKeyDown={e=>{if(e.key==='Enter')gotoMatch();}}
          placeholder="Buscar nó… (Enter centraliza)" className="poe-input mt-2 w-full"/>
        {query.trim()&&<p className="text-[12px] text-muted mt-1">{matchCount} nó(s) destacado(s)
          <button className="text-gold-300 ml-2 underline" onClick={()=>setQuery('')}>limpar</button></p>}
        <div className="flex gap-1.5 mt-2">
          <PoeButton onClick={()=>zoomBy(1.25)}>＋ Zoom</PoeButton>
          <PoeButton onClick={()=>zoomBy(0.8)}>－</PoeButton>
          <PoeButton onClick={centerStart}>⌖ Início</PoeButton>
        </div>
      </div>
    </div>
    <p className="absolute bottom-16 left-1/2 -translate-x-1/2 z-10 text-gold-300 bg-black/60 px-3 max-w-[92vw]">{info}</p>
    {tip&&<div className="fixed z-50 pointer-events-none w-[290px] border border-gold-700 bg-[linear-gradient(180deg,#14100a,#05070b)] shadow-[0_10px_30px_rgba(0,0,0,.9)] text-left"
      style={{left:Math.min(tip.x+16,innerWidth-306),top:Math.min(tip.y+16,innerHeight-150)}}>
      <div className="px-3 py-1.5 border-b border-gold-900 bg-black/50 text-center">
        <div className="text-gold-200 tracking-[.12em]">{tip.name}</div>
        <div className="text-[11px] text-muted tracking-[.2em]">{(KIND_PT[tip.kind]||'Passiva').toUpperCase()}</div></div>
      <div className="px-3 py-2">
        {tip.effect&&<div className="text-sm text-[#a8c8ff]">{tip.effect}</div>}
        <div className="text-[12px] mt-1 text-muted">{tip.alloc?'Alocado':tip.can?'Clique para alocar (1 ponto)':tip.kind==='start'?'Seu ponto de partida':'Conecte um caminho até aqui'}</div>
      </div></div>}
    {/* medalhão de ascendência, como o painel redondo do jogo */}
    <button onClick={()=>setAscOpen(o=>!o)} title="Ascendência"
      className="absolute bottom-3 left-3 z-10 flex items-center gap-2 border border-gold-700 bg-black/70 rounded-full pl-1 pr-3 py-1 hover:border-gold-400">
      {ch.asc
        ?<img src={`/sprites/asc-${ch.asc.toLowerCase()}.webp`} alt="" className="h-10 w-10 rounded-full object-cover border border-gold-600"/>
        :<span className="h-10 w-10 rounded-full border border-gold-800 bg-black/60 flex items-center justify-center text-gold-500">✦</span>}
      <span className="text-left leading-tight"><span className="block text-gold-200 text-sm">{ch.asc||'Ascendência'}</span>
      <span className="block text-[11px] text-muted">{ch.ascPoints||0}/8 pontos · Labirinto</span></span>
    </button>
    {ascOpen&&<div className="absolute bottom-[74px] left-3 z-10 w-[270px] h-[270px] rounded-full border-2 border-gold-700 bg-[radial-gradient(circle_at_50%_42%,#1c160d,#05070b_72%)] shadow-[0_16px_44px_rgba(0,0,0,.95),inset_0_0_40px_#000] flex flex-col items-center justify-center p-7 text-center">
      {ch.asc&&<img src={`/sprites/asc-${ch.asc.toLowerCase()}.webp`} alt="" className="h-20 w-20 rounded-full object-cover border-2 border-gold-600"/>}
      <div className="text-gold-200 tracking-[.16em] mt-2">{(ch.asc||'SEM ASCENDÊNCIA').toUpperCase()}</div>
      <p className="text-[12px] text-muted mt-1">{ch.asc
        ?`Pontos ${ch.ascPoints||0}/8 — 2 por labirinto (Normal, Cruel, Impiedoso, Eterno).`
        :'Complete o Labirinto Normal (após o Ato 3) e escolha a especialização no hub.'}</p>
      <div className="flex gap-1.5 mt-2">{[0,1,2,3].map(i=>
        <span key={i} className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-[11px] ${(ch.ascPoints||0)>=(i+1)*2?'border-gold-400 text-gold-200 bg-[#2a1f0e]':'border-[#4a3a1e] text-muted bg-black/60'}`}>{(i+1)*2}</span>)}</div>
    </div>}
    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex gap-2.5 justify-center">
      <PoeButton onClick={()=>{ch.passives=[];E.persist();refresh();setInfo('Respec grátis feito — todos os pontos devolvidos.');}}>Respec grátis</PoeButton>
    </div>
  </div>;
}
export function Loadout({ch,onBack,refresh}){
  const [msg,setMsg]=useState('');const [catTab,setCatTab]=useState('active');
  const discovered=new Set(ch.discoveredGems||[]);
  return <div className="fixed inset-0 overflow-y-auto bg-[linear-gradient(rgba(4,5,9,.85),rgba(4,5,9,.96)),url(/login-bg-v3.webp)] bg-cover text-center pt-20 pb-6 px-4">
    <Plaque>GEMAS DO GEAR</Plaque>
    <p className="text-muted mt-3 max-w-[680px] mx-auto">Você entra na run com <b className="text-gold-300">todas as gemas soquetadas no gear equipado</b>, como no PoE — sem teto de ativas.
      Suporte só vale ligado à ativa no mesmo grupo de links; a cor do soquete precisa combinar com a gema
      (vermelho=Força, verde=Destreza, azul=Inteligência, branco=qualquer). Gema pega na run sem soquete/link livre vai pro inventário.</p>
    <div className="flex gap-4 justify-center flex-wrap mt-6">
      {(ch.loadout.length?ch.loadout:[null]).map((g,i)=>{const piece=g&&ch.gear[g.piece];return (
        <div key={i} className="poe-panel w-[300px] p-5">
          {g?<>
            <img src={`/sprites/skill-${g.active.toLowerCase().replace(/'/g,'').replace(/ /g,'-')}.png`} onError={e=>{e.currentTarget.src='/sprites/gem-blue.webp';}} alt="" className="h-20 mx-auto drop-shadow-[0_0_18px_rgba(150,90,255,.8)]"/><h3 className="text-gold-300 text-lg mt-1">{g.active}</h3>
            <p className="text-muted text-sm">nível {g.level} · qualidade {g.quality}% · em {E.SLOT_LABEL[g.piece]}</p>
            <p className="text-[12px] text-gold-200/80 mt-1">{(E.ACTIVE_MAP[g.active]?.tags||[]).join(' · ')} · req. nível {E.ACTIVE_MAP[g.active]?.req||1}</p>
            <div className="my-3">{piece&&<SocketGridBig item={piece} group={g} gemColorOf={x=>E.gemColor(x.name)}/>}</div>
            <div className="text-sm">Suportes: {g.supports?.length?<span className="inline-flex flex-wrap gap-2 justify-center align-middle">{g.supports.map(sp=><span key={sp} className="inline-flex items-center gap-1"><img src={`/sprites/support-${sp.toLowerCase().replace(/'/g,'').replace(/ /g,'-')}.png`} onError={e=>{e.currentTarget.style.display='none';}} alt="" className="h-6 w-6 object-contain"/>{sp}</span>)}</span>:'nenhum ainda — caem durante a run'}</div>
            <PoeButton className="mt-3" onClick={()=>{
              const r=piece?E.unsocketGem(ch,piece,g.socketIndex):{msg:'Gema não encontrada no item.'};
              E.persist();refresh();setMsg(r.msg);}}>Remover pro inventário</PoeButton>
          </>:<p className="text-muted">Nenhuma ativa soquetada.<br/>Pegue gemas na run (caem no inventário) e arraste pro soquete do item no Baú/Inventário.</p>}
        </div>);})}
    </div>
    <p className="mt-5 text-sm">Gemas no inventário: {(ch.inventory||[]).filter(e=>e.kind==='gem').length?(ch.inventory||[]).filter(e=>e.kind==='gem').map(g=>`${g.name} (nv.${g.level}, q${g.quality}%${g.count>1?' ×'+g.count:''})`).join(' · '):'nenhuma — arraste da grade do inventário pro soquete do item'}</p>
    {msg&&<p className="text-gold-300 mt-1">{msg}</p>}
    <div className="max-w-[980px] mx-auto mt-7 text-left">
      <h3 className="text-gold-300 tracking-[.2em] text-center">CATÁLOGO DE GEMAS</h3>
      <p className="text-muted text-sm text-center mt-1">Descobertas: <b className="text-gold-200">{discovered.size}</b> de {E.ACTIVES.length+E.SUPPORTS.length}.
        Gema só cai quando o ato alcança o nível requerido dela — <b>Vaal só do Ato 8</b>, <b>transfigurada só do Ato 9/mapas</b> — o resto fica <b>?</b> até você pegar uma.</p>
      <div className="flex gap-2 justify-center mt-3">
        <PoeButton onClick={()=>setCatTab('active')} className={catTab==='active'?'!border-white':'opacity-65'}>Ativas ({E.ACTIVES.filter(a=>discovered.has(a[0])).length}/{E.ACTIVES.length})</PoeButton>
        <PoeButton onClick={()=>setCatTab('support')} className={catTab==='support'?'!border-white':'opacity-65'}>Suportes ({E.SUPPORTS.filter(a=>discovered.has(a[0])).length}/{E.SUPPORTS.length})</PoeButton>
      </div>
      <div className="flex flex-wrap gap-1 justify-center mt-3 max-h-[320px] overflow-y-auto border border-gold-900 bg-black/40 p-2">
        {(catTab==='active'?E.ACTIVES:E.SUPPORTS).map(g=>{const name=g[0],req=catTab==='active'?g[2]:g[2],known=discovered.has(name);
          const slug=name.toLowerCase().replace(/'/g,'').replace(/ /g,'-');
          return known
            ?<span key={name} title={name+' · req. nível '+req} className="inline-flex items-center gap-1 border border-gold-800 bg-[#241a0e] px-1.5 py-0.5 text-[11px] text-gold-200">
              <img src={`/sprites/${catTab==='active'?'skill':'support'}-${slug}.png`} onError={e=>{e.currentTarget.style.display='none';}} alt="" className="h-4 w-4 object-contain"/>{name}</span>
            :<span key={name} title={'Não descoberta · req. nível '+req} className="inline-flex items-center justify-center w-7 h-6 border border-[#2a2114] bg-black/60 text-muted text-[11px]">?</span>;})}
      </div>
    </div>
  </div>;
}
import {SocketGrid as SocketGridBig} from '../components/ui.jsx';
