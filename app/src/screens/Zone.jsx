import React,{useRef,useEffect,useState} from 'react';
import * as E from '../engine/engine.js';
import * as Z from '../engine/zone.js';
import {isoProject,isoUnproject,sortByDepth} from '../engine/iso.js';
import {displayClassName,classArt,visualStage} from '../engine/vitral.js';
import {startAmbient,sfx} from '../engine/audio.js';
import {skillImg,gemImg} from '../components/ui.jsx';

// VITRAL NEGRO — zona ARPG isométrica (campanha/mapas). Combate manual:
// WASD move, mouse mira, clique skill principal, Q/R/T outras, F Eco,
// E interagir/pegar, Espaço dash, 1-5 frascos. Sem horda/tempo/score.
const BOSS_SPRITE={1:'brutus',2:'vaal',3:'dominus',4:'malachai',5:'kitava',6:'tsoagoth',7:'arakaali',8:'solaris-lunaris',9:'trindade',10:'kitava'};
export default function Zone({sel,onExit}){
  const canvasRef=useRef(null),stRef=useRef(null),keysRef=useRef({}),mouseRef=useRef({x:640,y:300,down:false});
  const [hud,setHud]=useState(null),[toast,setToast]=useState(''),[ended,setEnded]=useState(null);
  const finishedRef=useRef(false);
  useEffect(()=>{
    startAmbient(sel);
    const ch=E.cur(),save=E.getSave();
    // mapa: consome o item escolhido (mods/tier viram a zona); sem item = branco
    let mapMods=[];
    if(sel.kind==='map'&&sel.mapId&&save?.shared?.maps){
      const i=save.shared.maps.findIndex(m=>m.id===sel.mapId);
      if(i>=0){mapMods=save.shared.maps[i].mods||[];save.shared.maps.splice(i,1);E.persist();}}
    const st=Z.createZone(sel,ch,{mapMods});stRef.current=st;
    const before=E.charLevelOf(ch);ch.level=before;
    const imgs={};
    const load=(k,src)=>{const im=new Image();im.src=src;imgs[k]=im;};
    load('player',classArt(ch.cls,ch.level));
    let stage=visualStage(ch.level);
    load('enemy','/sprites/enemy-act'+(sel.kind==='map'?10:sel.act||1)+'.webp');
    load('boss','/sprites/boss-'+(sel.kind==='map'?'kitava':BOSS_SPRITE[sel.act||1])+'-v2.webp');
    load('bg','/vitral/bg-catedral.webp');
    const cb={charLevel:ch.level,
      onKill:(e,xp)=>{ch.charXP=Math.min(E.xpForLevel(E.MAX_LEVEL),(ch.charXP||0)+xp);
        ch.totalKills=(ch.totalKills||0)+1;E.gainFlaskCharges(ch,e.kind==='boss'?10:e.kind==='elite'?3:0.5);
        // progressão visual: cruzou nv.10/30, troca o sprite na hora + aviso
        const lvl=E.charLevelOf(ch),st2=visualStage(lvl);
        if(st2>stage){stage=st2;load('player',classArt(ch.cls,lvl));
          setToast('✦ O vitral se fecha sobre você — nível '+lvl+', nova armadura!');
          setTimeout(()=>setToast(''),4200);sfx('loot');}},
      onLoot:l=>{
        if(l.kind==='currency')E.addToInventory(ch,{kind:'currency',name:l.name,count:l.count||1});
        else if(l.kind==='map')E.addToInventory(ch,{kind:'map',map:E.rollMapItem(l.tier)});
        else E.addToInventory(ch,E.rollItem(st.ilvl,['weapon','armor','helmet','gloves','boots','amulet','belt'][Math.floor(Math.random()*7)],l.rarity||'magic'));
        E.persist();setToast('Pegou: '+l.label);setTimeout(()=>setToast(''),2200);sfx('loot');},
      onDeath:()=>{}};
    const finish=reason=>{
      if(finishedRef.current)return;finishedRef.current=true;
      let msg='';
      if(reason==='death'){
        const penalty=Z.deathPenaltyXP(ch,E.xpForLevel);
        ch.charXP=Math.max(E.xpForLevel(before),(ch.charXP||0)-penalty);
        if(E.isHardcore(ch)){ch.league=E.leagueAfterDeath(ch);ch.hardcoreDead=true;}
        msg='Você caiu em '+st.title+'. Loot mantido; penalidade de '+Math.round(penalty)+' XP.';
      }else if(reason==='complete'&&st.bossDead){
        if(sel.kind==='act'){
          const next=Math.min(11,(sel.act||1)+1);
          if(next>(ch.actUnlocked||1))ch.actUnlocked=next;
          if(sel.act>=10)ch.mapsUnlocked=true;
          if(sel.act>=5&&!ch.kitava1)ch.kitava1=true;
          if(sel.act>=10&&!ch.kitava2){ch.kitava1=true;ch.kitava2=true;}
          msg=next>10?'Campanha completa — mapas liberados!':'Zona completa — Ato '+next+' desbloqueado.';
        }else{
          const msgs=E.recordAtlasBossBank(ch,{tier:sel.tier,rarity:mapMods.length?'rare':'normal',danger:E.mapFx(mapMods).danger});
          if(sel.tier>=(ch.mapTierUnlocked||1)&&sel.tier<16){ch.mapTierUnlocked=sel.tier+1;ch.tierUnlocked=ch.mapTierUnlocked;}
          msg='Mapa completo. '+msgs.join(' ');}
      }else msg='Você voltou ao refúgio pelo waypoint. Loot e XP mantidos.';
      ch.level=E.charLevelOf(ch);
      if(ch.level>before){ch.points=(ch.points||0)+(ch.level-before);msg+=' Nível '+ch.level+'!';}
      ch.runs=(ch.runs||0)+1;E.syncLoadout(ch);E.persist();
      setEnded({reason,msg,kills:st.kills,xp:Math.round(st.xpGain)});};
    const cv=canvasRef.current,ctx=cv.getContext('2d');
    let raf,last=performance.now(),hudT=0;
    const aimWorld=()=>{
      const r=cv.getBoundingClientRect();
      const sx=(mouseRef.current.x-r.left)*cv.width/r.width-cv.width/2;
      const sy=(mouseRef.current.y-r.top)*cv.height/r.height-cv.height/2;
      const w=isoUnproject(sx,sy);
      return{x:st.player.x+w.x,y:st.player.y+w.y};};
    const loop=now=>{
      raf=requestAnimationFrame(loop);
      const dt=Math.min(0.05,(now-last)/1000);last=now;
      const k=keysRef.current;
      if(!st.ended){
        Z.updateZone(st,{up:k.w,down:k.s,left:k.a,right:k.d,dash:k[' ']},dt,cb);
        if(mouseRef.current.down)Z.castSkill(st,0,aimWorld(),cb);
        if(st.events.length){setToast(st.events.shift());setTimeout(()=>setToast(''),3200);}
        if(st.ended)finish(st.ended);
      }
      draw(ctx,cv,st,imgs,ch,aimWorld());
      hudT+=dt;if(hudT>0.1){hudT=0;setHud({...Z.zoneSnapshot(st),interact:Z.nearestInteract(st)?.label||null,
        flasks:ch.flasks.map(f=>({name:f.name,charges:Math.floor(f.charges),max:f.max,cost:f.useCost,sprite:f.sprite}))});}
    };
    raf=requestAnimationFrame(loop);
    const down=e=>{
      const key=e.key.toLowerCase();keysRef.current[key]=true;
      if(key===' ')e.preventDefault();
      if(st.ended)return;
      if(['1','2','3','4','5'].includes(key))Z.useFlaskZone(st,ch,+key-1);
      if(key==='q')Z.castSkill(st,1,aimWorld(),cb);
      if(key==='r')Z.castSkill(st,2,aimWorld(),cb);
      if(key==='t')Z.castSkill(st,3,aimWorld(),cb);
      if(key==='f'){const r=Z.unleashEchoZone(st,cb);if(r.ok)sfx('boss');}
      if(key==='e'){const r=Z.interact(st,cb);if(r.ok&&(r.type==='portal'||r.type==='waypoint'))finish(st.ended);}
      if(key==='v'){st.ended='waypoint';finish('waypoint');}};
    const up=e=>{keysRef.current[e.key.toLowerCase()]=false;};
    window.addEventListener('keydown',down);window.addEventListener('keyup',up);
    return()=>{cancelAnimationFrame(raf);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);};
  },[JSON.stringify(sel)]);
  const ch=E.cur();
  return <div className="fixed inset-0 bg-black overflow-hidden select-none">
    <canvas ref={canvasRef} width={1280} height={720} className="absolute inset-0 w-full h-full touch-none"
      onMouseMove={e=>{mouseRef.current.x=e.clientX;mouseRef.current.y=e.clientY;}}
      onMouseDown={e=>{mouseRef.current.down=true;mouseRef.current.x=e.clientX;mouseRef.current.y=e.clientY;}}
      onMouseUp={()=>mouseRef.current.down=false} onMouseLeave={()=>mouseRef.current.down=false}/>
    {/* objetivo */}
    <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-black/65 border border-[#d4af37]/60 px-4 py-1.5 text-center pointer-events-none">
      <div className="text-[#ffe9a8] tracking-[.25em] text-[13px]">{(hud?.title||'').toUpperCase()}</div>
      <div className="text-[#e8dfc9] text-[13px]">{hud?.objective} <span className="text-[#9a8a5f]">· {hud?.alive}/{hud?.total} vivos</span></div>
    </div>
    {toast&&<div className="absolute top-[13%] left-1/2 -translate-x-1/2 bg-black/75 border border-[#d4af37] text-[#ffe9a8] px-4 py-1.5 text-sm pointer-events-none">{toast}</div>}
    {hud?.interact&&!ended&&<div className="absolute bottom-[24%] left-1/2 -translate-x-1/2 bg-black/70 border border-[#7fe0c8]/70 text-[#c9f2ff] px-3 py-1 text-sm pointer-events-none">E — {hud.interact}</div>}
    {/* orbes + frascos + skills */}
    <div className="absolute bottom-3 left-3 flex items-end gap-2 pointer-events-none">
      <Orb label="Vida" value={hud?.hp} max={hud?.maxHp} color="#c1273a"/>
      <div className="flex gap-1">{(hud?.flasks||[]).map((f,i)=>(
        <div key={i} title={f.name+' · tecla '+(i+1)} className="w-9 h-12 border border-[#d4af37]/50 bg-black/65 relative overflow-hidden">
          <img src={'/sprites/flask-'+f.sprite+'.webp'} alt="" className="absolute inset-0 w-full h-full object-contain"/>
          <span className="absolute bottom-0 inset-x-0 h-1 bg-black/70"><span className="block h-full bg-[#ffe9a8]" style={{width:Math.min(100,f.charges/f.max*100)+'%'}}/></span>
          <span className="absolute top-0 left-0.5 text-[10px] text-[#ffe9a8]">{i+1}</span></div>))}</div>
    </div>
    <div className="absolute bottom-3 right-3 flex items-end gap-2">
      <div className="flex gap-1.5">{(hud?.skills||[]).map((s,i)=>(
        <button key={i} title={s.name+(s.supports.length?' + '+s.supports.join(', '):'')+' · '+s.manaCost+' mana'}
          onClick={()=>{const st=stRef.current;if(st)Z.castSkill(st,i,{x:st.player.x+200,y:st.player.y},{});}}
          className="w-12 h-12 border border-[#d4af37]/70 bg-black/70 relative">
          <img src={skillImg(s.name)} alt={s.name} className="absolute inset-0 w-full h-full object-contain p-1"
            onError={e=>{e.currentTarget.src=gemImg(s.name);}}/>
          {s.cd>0&&<span className="absolute inset-0 bg-black/65 flex items-center justify-center text-[#ffe9a8] text-xs">{s.cd.toFixed(1)}</span>}
          <span className="absolute -top-2 -left-1 text-[10px] bg-black border border-[#d4af37]/60 text-[#ffe9a8] px-1">{s.key}</span>
        </button>))}
        <div title={'Eco de Assinatura: '+hud?.signature+' · tecla F'}
          className={`w-12 h-12 border bg-black/70 relative flex items-center justify-center text-lg ${hud?.echoReady?'border-[#ffe9a8] text-[#ffe9a8] animate-pulse':'border-[#d4af37]/40 text-[#8a7a52]'}`}>
          ◉<span className="absolute -top-2 -left-1 text-[10px] bg-black border border-[#d4af37]/60 text-[#ffe9a8] px-1">F</span>
          <span className="absolute bottom-0 inset-x-0 h-1 bg-black/70"><span className="block h-full bg-[#c9a0ff]" style={{width:(hud?.resonance||0)+'%'}}/></span></div>
      </div>
      <Orb label="Mana" value={hud?.mana} max={hud?.maxMana} color="#1b7a6e"/>
    </div>
    <div className="absolute top-2 left-2 bg-black/55 border border-[#d4af37]/40 text-[#cbbd97] text-[11px] px-2 py-1 pointer-events-none">
      {ch?.name} · {displayClassName(ch?.cls)} nv.{ch?.level}<br/>WASD mover · mouse mirar · clique skill<br/>Q/R/T skills · F Eco · E pegar/sair · 1–5 frascos
    </div>
    <button onClick={()=>{const st=stRef.current;if(st&&!st.ended){st.ended='waypoint';}}}
      className="absolute top-2 right-2 border border-[#d4af37]/60 bg-black/65 text-[#ffe9a8] px-3 py-1.5 text-sm">← Refúgio (V)</button>
    {ended&&<div className="absolute inset-0 bg-black/70 flex items-center justify-center">
      <div className="bg-[#0d0b12]/95 border-2 border-[#d4af37] px-8 py-6 text-center max-w-[520px] mx-4">
        <h2 className="text-[#ffe9a8] tracking-[.3em] text-2xl">{ended.reason==='death'?'VOCÊ CAIU':ended.reason==='complete'?'ZONA COMPLETA':'REFÚGIO'}</h2>
        <p className="text-[#e8dfc9] mt-3">{ended.msg}</p>
        <p className="text-[#9a8a5f] text-sm mt-2">{ended.kills} abates · +{ended.xp} XP de personagem</p>
        <button onClick={()=>onExit(ended.msg)} className="mt-5 bg-[#d4af37] text-black font-bold px-6 py-2.5 tracking-widest">VOLTAR AO REFÚGIO</button>
      </div></div>}
  </div>;
}
function Orb({label,value,max,color}){
  const pct=max?Math.max(0,Math.min(100,(value||0)/max*100)):0;
  return <div title={label+' '+(value||0)+'/'+(max||0)} className="w-[92px] h-[92px] rounded-full border-2 border-[#d4af37]/80 bg-black/70 relative overflow-hidden">
    <div className="absolute bottom-0 inset-x-0 transition-all" style={{height:pct+'%',background:'radial-gradient(circle at 35% 25%, '+color+'cc, '+color+' 55%, #00000088)'}}/>
    <div className="absolute inset-0 flex flex-col items-center justify-center text-[#fff7dd] [text-shadow:0_1px_3px_#000]">
      <b className="text-lg leading-none">{value??'—'}</b><span className="text-[10px] tracking-widest">{label.toUpperCase()}</span></div>
  </div>;}
function draw(ctx,cv,st,imgs,ch,aim){
  const W=cv.width,H=cv.height,p=st.player;
  ctx.fillStyle='#07060a';ctx.fillRect(0,0,W,H);
  if(imgs.bg?.complete)ctx.drawImage(imgs.bg,0,0,W,H);
  ctx.fillStyle='rgba(5,4,10,.62)';ctx.fillRect(0,0,W,H);
  const toScreen=(x,y)=>{const q=isoProject(x-p.x,y-p.y);return{x:W/2+q.x,y:H/2+q.y};};
  // chão em losangos com luz de vitral
  const light=['rgba(193,39,58,.20)','rgba(27,122,110,.20)','rgba(212,175,55,.16)'];
  for(let ty=0;ty<Z.ZONE_H;ty++)for(let tx=0;tx<Z.ZONE_W;tx++){
    const c=toScreen(tx*Z.TILE+Z.TILE/2,ty*Z.TILE+Z.TILE/2);
    if(c.x<-120||c.x>W+120||c.y<-90||c.y>H+90)continue;
    const hw=Z.TILE/Math.SQRT2,hh=hw/2,wall=Z.tileAt(tx,ty)==='#';
    ctx.beginPath();ctx.moveTo(c.x,c.y-hh);ctx.lineTo(c.x+hw,c.y);ctx.lineTo(c.x,c.y+hh);ctx.lineTo(c.x-hw,c.y);ctx.closePath();
    ctx.fillStyle=wall?'#17141f':((tx+ty)%2?'#262233':'#201c2b');ctx.fill();
    ctx.strokeStyle='rgba(10,10,15,.9)';ctx.lineWidth=2;ctx.stroke();
    if(!wall&&(tx*7+ty*13)%9===0){ctx.fillStyle=light[(tx+ty)%3];ctx.fill();}
    if(wall){ // parede com altura 2,5D
      const hgt=54;ctx.beginPath();
      ctx.moveTo(c.x-hw,c.y);ctx.lineTo(c.x,c.y+hh);ctx.lineTo(c.x,c.y+hh-hgt);ctx.lineTo(c.x-hw,c.y-hgt);ctx.closePath();
      ctx.fillStyle='#100e18';ctx.fill();ctx.strokeStyle='rgba(212,175,55,.18)';ctx.stroke();
      ctx.beginPath();ctx.moveTo(c.x+hw,c.y);ctx.lineTo(c.x,c.y+hh);ctx.lineTo(c.x,c.y+hh-hgt);ctx.lineTo(c.x+hw,c.y-hgt);ctx.closePath();
      ctx.fillStyle='#191624';ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(c.x,c.y-hh-hgt);ctx.lineTo(c.x+hw,c.y-hgt);ctx.lineTo(c.x,c.y+hh-hgt);ctx.lineTo(c.x-hw,c.y-hgt);ctx.closePath();
      ctx.fillStyle='#2b2538';ctx.fill();ctx.strokeStyle='rgba(212,175,55,.35)';ctx.stroke();}
    if(Z.tileAt(tx,ty)==='D'&&!st.doorOpen){
      ctx.fillStyle='rgba(193,39,58,.35)';ctx.fill();
      ctx.fillStyle='#ffe9a8';ctx.font='bold 20px serif';ctx.textAlign='center';ctx.fillText('✦',c.x,c.y-18);}}
  // poças de rosácea + pilares (biblioteca vitral, imagem aprovada)
  for(let ty=1;ty<Z.ZONE_H-1;ty++)for(let tx=1;tx<Z.ZONE_W-1;tx++){
    if(Z.tileAt(tx,ty)==='#')continue;
    const c=toScreen(tx*Z.TILE+Z.TILE/2,ty*Z.TILE+Z.TILE/2);
    if(c.x<-160||c.x>W+160||c.y<-120||c.y>H+120)continue;
    if((tx*5+ty*11)%17===0){ctx.save();ctx.globalAlpha=0.5;
      for(let k=0;k<6;k++){ctx.fillStyle=['#c1273a','#1b7a6e','#d4af37'][k%3];
        ctx.beginPath();ctx.moveTo(c.x,c.y);
        ctx.ellipse(c.x,c.y,86,43,0,k*Math.PI/3,(k+1)*Math.PI/3);ctx.closePath();ctx.fill();}
      ctx.restore();}
    if((tx%6===0&&ty%5===0)){ctx.fillStyle='#14111d';ctx.strokeStyle='rgba(212,175,55,.55)';
      ctx.fillRect(c.x-13,c.y-118,26,118);ctx.strokeRect(c.x-13,c.y-118,26,118);
      ctx.fillStyle='rgba(193,39,58,.65)';ctx.fillRect(c.x-8,c.y-104,16,52);
      ctx.fillStyle='rgba(27,122,110,.65)';ctx.fillRect(c.x-8,c.y-48,16,34);}}
  // waypoint / portal
  const marker=(pt,color,label,active=true)=>{if(!pt)return;const c=toScreen(pt.x,pt.y);
    ctx.save();ctx.globalAlpha=active?1:0.35;ctx.strokeStyle=color;ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(c.x,c.y,42,21,0,0,Math.PI*2);ctx.stroke();
    ctx.beginPath();ctx.ellipse(c.x,c.y-46,24,38,0,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle=color;ctx.font='bold 12px serif';ctx.textAlign='center';ctx.fillText(label,c.x,c.y-96);ctx.restore();};
  marker(st.waypoint,'#7fe0c8','WAYPOINT');
  marker(st.portal,'#d4af37',st.bossDead?'PORTAL':'PORTAL (chefe)',st.bossDead);
  // loot
  for(const l of st.loot){const c=toScreen(l.x,l.y);
    ctx.fillStyle=l.rarity==='rare'?'#d8b13c':l.rarity==='currency'?'#7fe0c8':'#7fb2ff';
    ctx.beginPath();ctx.moveTo(c.x,c.y-16);ctx.lineTo(c.x+8,c.y);ctx.lineTo(c.x,c.y+8);ctx.lineTo(c.x-8,c.y);ctx.closePath();ctx.fill();
    ctx.font='11px sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff7dd';
    ctx.fillText(l.label,c.x,c.y-22);}
  // entidades por profundidade
  const ents=[...st.enemies.filter(e=>!e.dead).map(e=>({x:e.x,y:e.y,e})),
    {x:p.x,y:p.y,player:true}];
  for(const o of sortByDepth(ents)){const c=toScreen(o.x,o.y);
    ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.ellipse(c.x,c.y+4,o.player?30:26,11,0,0,Math.PI*2);ctx.fill();
    if(o.player){
      if(imgs.player?.complete){const h=118,w=h*(imgs.player.naturalWidth/imgs.player.naturalHeight||240/360);
        ctx.save();if(p.face<0){ctx.translate(c.x,c.y);ctx.scale(-1,1);ctx.translate(-c.x,-c.y);}
        if(p.hurtT>0)ctx.globalAlpha=0.65;
        ctx.drawImage(imgs.player,c.x-w/2,c.y-h+8,w,h);ctx.restore();}
      ctx.strokeStyle='rgba(212,175,55,.8)';ctx.beginPath();ctx.ellipse(c.x,c.y+4,34,14,0,0,Math.PI*2);ctx.stroke();
    }else{const e=o.e,img=e.kind==='boss'?imgs.boss:imgs.enemy,h=e.kind==='boss'?150:e.kind==='elite'?118:92,w=h*0.72;
      if(img?.complete)ctx.drawImage(img,c.x-w/2,c.y-h+8,w,h);
      else{ctx.fillStyle='#c1273a';ctx.fillRect(c.x-16,c.y-56,32,56);}
      if(e.kind==='elite'||e.kind==='boss'||e.hp<e.maxHp){
        ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(c.x-34,c.y-h-8,68,7);
        ctx.fillStyle=e.kind==='boss'?'#d4af37':'#c1273a';
        ctx.fillRect(c.x-33,c.y-h-7,66*Math.max(0,e.hp/e.maxHp),5);
        if(e.name){ctx.fillStyle='#ffe9a8';ctx.font='bold 12px serif';ctx.textAlign='center';ctx.fillText(e.name,c.x,c.y-h-14);}}}}
  // efeitos/projéteis/mira
  for(const f of st.echoFx){const c=toScreen(f.x,f.y);
    ctx.save();ctx.globalAlpha=Math.min(1,f.t*2.4);ctx.strokeStyle=f.color;ctx.lineWidth=4;
    ctx.beginPath();ctx.ellipse(c.x,c.y,f.r*0.72,f.r*0.36,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
  for(const pr of st.projectiles){const c=toScreen(pr.x,pr.y);
    ctx.save();ctx.shadowColor=pr.color;ctx.shadowBlur=16;ctx.fillStyle='#fff7dd';
    ctx.beginPath();ctx.arc(c.x,c.y,pr.r*0.62,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=pr.color;ctx.beginPath();ctx.arc(c.x,c.y,pr.r,0,Math.PI*2);ctx.globalAlpha=0.55;ctx.fill();ctx.restore();}
  const a=toScreen(aim.x,aim.y);
  ctx.strokeStyle='rgba(255,233,168,.85)';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.arc(a.x,a.y,10,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.moveTo(a.x-15,a.y);ctx.lineTo(a.x+15,a.y);ctx.moveTo(a.x,a.y-15);ctx.lineTo(a.x,a.y+15);ctx.stroke();
  for(const f of st.floaters){const c=toScreen(f.x,f.y-(0.8-f.t)*36);
    ctx.fillStyle=f.color;ctx.font='bold 15px sans-serif';ctx.textAlign='center';ctx.fillText(f.text,c.x,c.y);}
  // minimapa em losango
  const mm={x:W-118,y:64,w:104,h:62};
  ctx.save();ctx.fillStyle='rgba(0,0,0,.62)';ctx.strokeStyle='rgba(212,175,55,.65)';
  ctx.beginPath();ctx.moveTo(mm.x+mm.w/2,mm.y);ctx.lineTo(mm.x+mm.w,mm.y+mm.h/2);
  ctx.lineTo(mm.x+mm.w/2,mm.y+mm.h);ctx.lineTo(mm.x,mm.y+mm.h/2);ctx.closePath();ctx.fill();ctx.stroke();ctx.clip();
  const dot=(x,y,color,r=2.5)=>{const q=isoProject(x/(Z.ZONE_W*Z.TILE)-0.5,y/(Z.ZONE_H*Z.TILE)-0.5);
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(mm.x+mm.w/2+q.x*mm.w*0.72,mm.y+mm.h/2+q.y*mm.h*1.15,r,0,Math.PI*2);ctx.fill();};
  for(const e of st.enemies)if(!e.dead)dot(e.x,e.y,e.kind==='boss'?'#d4af37':e.kind==='elite'?'#ff8a3c':'#c1273a',e.kind==='boss'?4:2.5);
  if(st.portal)dot(st.portal.x,st.portal.y,'#7fe0c8',3.5);
  dot(p.x,p.y,'#ffffff',3.5);ctx.restore();
}
