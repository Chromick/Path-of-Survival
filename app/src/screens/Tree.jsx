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
export function Tree({ch,onBack,refresh}){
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
  const pendingRef=useRef({ids:[],masteries:{}});
  pendingRef.current={ids:pendingIds,masteries:pendingMasteries};
  const pendingCount=pendingIds.length+Object.keys(pendingMasteries).length;
  const pendingCost=E.pendingPointCost(ch,pendingIds,pendingMasteries);
  const masteryKey=JSON.stringify(ch.masteries||{});
  const pendingKey=pendingIds.join(',')+'|'+JSON.stringify(pendingMasteries);
  const queryRef=useRef('');queryRef.current=query.trim().toLowerCase();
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
      const i=new Image();i.onload=()=>draw();i.src='/sprites/player-'+c.toLowerCase()+'-v5.webp';CLASS_ART[c]=i;}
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
      ctx.fillStyle='#060809';ctx.fillRect(0,0,W,H);
      // fundo dos grupos (PSGroupBackground): disco ornado bem escuro
      for(const[gx,gy,bg]of E.TREE_GROUPS){
        if(!bg)continue;const[x,y]=px(gx,gy),r=BG_R[bg]*s;
        if(x<-r||x>W+r||y<-r||y>H+r)continue;
        const g=ctx.createRadialGradient(x,y,r*.1,x,y,r);
        g.addColorStop(0,'rgba(46,40,30,.20)');g.addColorStop(.75,'rgba(30,26,20,.12)');
        g.addColorStop(1,'rgba(20,18,14,0)');
        ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
        ctx.strokeStyle='rgba(122,102,64,.16)';ctx.lineWidth=Math.max(1,.22*s);
        ctx.beginPath();ctx.arc(x,y,r*.82,0,7);ctx.stroke();
        ctx.strokeStyle='rgba(122,102,64,.12)';
        ctx.beginPath();ctx.arc(x,y,r*.55,0,7);ctx.stroke();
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
      edgePass((a,b)=>!a&&!b,'rgba(96,80,54,.55)',lw);
      edgePass((a,b)=>a!==b,'rgba(168,138,80,.85)',lw);
      edgePass((a,b)=>a&&b,'rgba(243,210,122,.25)',lw*3);
      edgePass((a,b)=>a&&b,'#ecca7d',lw*1.4);
      // maestrias primeiro (círculo grande atrás do cluster), depois o resto
      const drawNode=(id)=>{
        const n=E.TREE_NODES[id];if(n.kind==='proxy')return;
        const[x,y]=px(n.x,n.y),r=NODE_R[n.kind]*s;
        if(x<-r-8||x>W+r+8||y<-r-8||y>H+r+8)return;
        const alloc=allocSet.has(id),isStart=n.kind==='start',can=canAlloc.has(id);
        const match=q&&n.kind!=='mastery'&&(n.name+' '+n.effect).toLowerCase().includes(q);
        const dim=q&&!match&&n.kind!=='mastery';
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
        const frame=alloc||isStart?'#e8c877':can?'#c9a44e':'#5d4c2e';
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
          ctx.beginPath();ctx.arc(x,y,r*.42,0,7);ctx.fillStyle='#05070a';ctx.fill();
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
        ctx.fillStyle='#e8c877';ctx.font=`${Math.round(cr*.9)}px Georgia`;
        ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText('✦',cx,cy+1);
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
          effect:best.effect,kind:best.kind,alloc:allocSet.has(best.id),can:canAlloc.has(best.id),
          masteryIdx:best.kind==='mastery'?(ch.masteries||{})[best.id]:undefined,
          masteryUnlocked:best.kind==='mastery'?E.masteryUnlocked(ch,best.id):undefined}:null);
        cv.style.cursor=hit&&canAlloc.has(best.id)?'pointer':'grab';return;}
      const[x,y]=pos(e),v=view.current;
      if(Math.abs(x-drag[0])+Math.abs(y-drag[1])>3)moved=true;
      v.x-=(x-drag[0])/v.scale;v.y-=(y-drag[1])/v.scale;
      v.x=Math.max(-1250,Math.min(1250,v.x));v.y=Math.max(-1150,Math.min(1150,v.y));
      drag=[x,y];setTip(null);draw();};
    cv.onpointerup=e=>{const wasDrag=moved;drag=null;if(wasDrag)return;
      const[x,y]=pos(e);const{best,hit}=nearestNode(x,y);
      if(!hit)return;
      setTip(null);
      const pend=pendingRef.current;
      const costNow=E.pendingPointCost(ch,pend.ids,pend.masteries);
      if(best.kind==='mastery'){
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
  const gotoMatch=()=>{const q=query.trim().toLowerCase();if(!q)return;
    const hit=Object.values(E.TREE_NODES).find(n=>n.kind!=='proxy'&&n.kind!=='mastery'&&(n.name+' '+n.effect).toLowerCase().includes(q));
    if(hit){view.current={x:hit.x,y:hit.y,scale:Math.max(view.current?.scale||3.4,3.2)};
      drawRef.current&&drawRef.current();setInfo(hit.name);}
    else setInfo('Nenhum nó com "'+query+'".');};
  const matchCount=query.trim()?Object.values(E.TREE_NODES)
    .filter(n=>n.kind!=='proxy'&&n.kind!=='mastery'&&(n.name+' '+n.effect).toLowerCase().includes(query.trim().toLowerCase())).length:0;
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
      <div className="text-gold-200 tracking-[.22em] text-[13px]">ÁRVORE DE PASSIVAS</div>
      <p className="text-parchment text-[13px] mt-1">{ch.name} · {ch.asc||ch.cls} · nível {ch.level}</p>
      <p className="text-muted text-[13px]">Pontos: <b className="text-gold-300">{E.pointsFree(ch)-pendingCost}</b> livres de {ch.points}
        {pendingCount>0&&<span className="text-gold-200"> · {pendingCount} pendente(s)</span>}
        {' '}· ascendência <b className="text-gold-300">{ch.ascPoints||0}/8</b></p>
      <input value={query} onChange={e=>setQuery(e.target.value)}
        onKeyDown={e=>{if(e.key==='Enter')gotoMatch();}}
        placeholder="Buscar nó… (Enter centraliza)" className="poe-input mt-2 w-full text-sm"/>
      {query.trim()&&<p className="text-[12px] text-muted mt-1">{matchCount} nó(s) destacado(s)
        <button className="text-gold-300 ml-2 underline" onClick={()=>setQuery('')}>limpar</button></p>}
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
        <PoeButton onClick={()=>{E.respecTree(ch);setPendingIds([]);setPendingMasteries({});setMasteryPick(null);E.persist();refresh();setInfo('Respec grátis feito — todos os pontos devolvidos (passivas e maestrias).');}}>Respec grátis</PoeButton>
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
