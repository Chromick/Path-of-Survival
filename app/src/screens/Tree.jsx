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
export function Tree({ch,onBack,refresh}){
  const ref=useRef(null);
  const view=useRef(null);
  const [info,setInfo]=useState('Arraste pra navegar, roda do mouse pra zoom. Clique num nó conectado pra alocar.');
  const [tip,setTip]=useState(null);const [query,setQuery]=useState('');
  useEffect(()=>{
    const cv=ref.current,ctx=cv.getContext('2d');
    const start=E.TREE_NODES[E.TREE_STARTS[ch.cls]];
    if(!view.current)view.current={x:start.x,y:start.y,scale:2.6};
    const NODE_ICONS=['sword','shield','flame','lightning','heart','skull','bow','star'].map(n=>{const i=new Image();i.onload=()=>draw();i.src='/sprites/node-'+n+'.webp';return i;});
    const draw=()=>{
      const v=view.current,W=cv.width,H=cv.height;
      ctx.fillStyle='#0a0812';ctx.fillRect(0,0,W,H);
      const grd=ctx.createRadialGradient(W/2,H/2,80,W/2,H/2,W*0.7);
      grd.addColorStop(0,'rgba(90,70,140,.20)');grd.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=grd;ctx.fillRect(0,0,W,H);
      const px=n=>[W/2+(n.x-v.x)*v.scale,H/2+(n.y-v.y)*v.scale];
      ctx.lineWidth=1.4;
      for(const[a,b]of E.TREE_EDGES){const na=E.TREE_NODES[a],nb=E.TREE_NODES[b];if(!na||!nb)continue;
        const[x1,y1]=px(na),[x2,y2]=px(nb);
        if(x1<-40&&x2<-40||x1>W+40&&x2>W+40||y1<-40&&y2<-40||y1>H+40&&y2>H+40)continue;
        const on=ch.passives.includes(a)&&ch.passives.includes(b);
        ctx.strokeStyle=on?'#f3d27a':'rgba(150,130,90,.35)';
        ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
      for(const id in E.TREE_NODES){const n=E.TREE_NODES[id];const[x,y]=px(n);
        if(x<-30||x>W+30||y<-30||y>H+30)continue;
        const alloc=ch.passives.includes(id),isStart=n.kind==='start';
        const r=(n.kind==='keystone'?13:n.kind==='notable'?9:n.kind==='jewel'?8:5)*Math.max(.7,Math.min(1.6,v.scale*1.6));
        ctx.beginPath();ctx.arc(x,y,r,0,7);
        ctx.fillStyle=isStart?'#c9a227':alloc?'#f3d27a':n.kind==='keystone'?'#7a2a1c':n.kind==='notable'?'#4a3418':(n.x<-2500?'#4a2323':n.x>2500?'#234a2a':'#232a4a');
        ctx.fill();ctx.strokeStyle=alloc||isStart?'#ffe9bb':'#8a743f';ctx.lineWidth=1.6;ctx.stroke();
        if((n.kind==='notable'||n.kind==='keystone')&&v.scale>0.3){const ic=NODE_ICONS[Math.abs([...id].reduce((a,c)=>a+c.charCodeAt(0),0))%8];
          if(ic.complete&&ic.naturalWidth)ctx.drawImage(ic,x-r,y-r,r*2,r*2);}
        if(isStart||n.kind==='keystone'&&v.scale>0.42||n.kind==='notable'&&v.scale>0.85){
          ctx.fillStyle='#e8dfc9';ctx.font='11px Georgia';ctx.textAlign='center';
          ctx.fillText(n.name,x,y-r-4);}}
    };
    draw();
    let drag=null,moved=false;
    const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height];};
    cv.onpointerdown=e=>{drag=pos(e);moved=false;};
    cv.onpointermove=e=>{const[hx,hy]=pos(e),v0=view.current;
      const wx=v0.x+(hx-cv.width/2)/v0.scale,wy=v0.y+(hy-cv.height/2)/v0.scale;
      let best=null,bd=1e9;
      for(const id in E.TREE_NODES){const n=E.TREE_NODES[id];const d=(n.x-wx)**2+(n.y-wy)**2;if(d<bd){bd=d;best=n;}}
      setTip(best&&bd<(30/v0.scale)**2?{x:e.clientX,y:e.clientY,name:best.name,effect:best.effect,kind:best.kind}:null);
      if(!drag)return;const[x,y]=pos(e);const v=view.current;
      if(Math.abs(x-drag[0])+Math.abs(y-drag[1])>3)moved=true;
      v.x-=(x-drag[0])/v.scale;v.y-=(y-drag[1])/v.scale;drag=[x,y];draw();};
    cv.onpointerup=e=>{const wasDrag=moved;drag=null;if(wasDrag)return;
      const[x,y]=pos(e),v=view.current;
      const wx=v.x+(x-cv.width/2)/v.scale,wy=v.y+(y-cv.height/2)/v.scale;
      let best=null,bd=1e9;
      for(const id in E.TREE_NODES){const n=E.TREE_NODES[id];const d=(n.x-wx)**2+(n.y-wy)**2;if(d<bd){bd=d;best=n;}}
      if(!best||bd>(26/v.scale)**2)return;
      if(E.canAllocate(ch,best.id)){ch.passives.push(best.id);E.persist();refresh();
        setInfo(`Alocado: ${best.name} — ${best.effect}`);}
      else setInfo(`${best.name} — ${best.effect}${ch.passives.includes(best.id)?' (alocado)':''}`);
      draw();};
    cv.onwheel=e=>{e.preventDefault();const v=view.current;
      v.scale=Math.max(.35,Math.min(4,v.scale*(e.deltaY<0?1.12:0.89)));draw();};
  },[ch,ch.passives.length]);
  return <div className="fixed inset-0 overflow-hidden bg-ink-950 text-center">
    <div className="absolute top-[68px] left-3 z-10 scale-90 origin-top-left"><Plaque>ÁRVORE DE PASSIVAS</Plaque>
    <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar nó…"
      className="poe-input mt-2 w-[220px] block"/>
    <p className="text-muted mt-1 bg-black/60 px-3">pontos livres: <b className="text-gold-300">{ch.points-ch.passives.length}</b>/{ch.points}</p>
    </div>
    <canvas ref={ref} width={1600} height={860}
      className="absolute inset-0 w-full h-full bg-[#0a0812] cursor-grab touch-none"/>
    <p className="absolute bottom-16 left-1/2 -translate-x-1/2 z-10 text-gold-300 bg-black/60 px-3">{info}</p>
    {tip&&<div className="fixed z-50 pointer-events-none max-w-[280px] border border-gold-700 bg-black/92 px-3 py-2 text-left"
      style={{left:Math.min(tip.x+14,innerWidth-300),top:tip.y+14}}>
      <div className="text-gold-200 tracking-wide">{tip.name}</div>
      <div className="text-sm text-parchment">{tip.effect}</div></div>}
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
