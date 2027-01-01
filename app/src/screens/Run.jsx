import React,{useRef,useEffect,useState,useCallback} from 'react';
import {PoeButton,Orb,StatueOrb,BackButton,SocketOverlay,rarityBorder,RARITY_HEX,gemBorder,gemImg,skillImg,GemTooltip,ItemIcon,drawnIconUri} from '../components/ui.jsx';
import {gemColor,cur} from '../engine/engine.js';
import {skillTooltipLines} from '../engine/sheet.js'; // S13: DPS no hover
import * as R from '../engine/run.js';
import {startAmbient,sfx} from '../engine/audio.js';
const fmtT=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
export default function Run({sel,onExit}){
  const canvasRef=useRef(null);
  const [hud,setHud]=useState(null);
  const [toast,setToast]=useState('');
  const [event,setEvent]=useState(null);
  const [paused,setPaused]=useState(false);
  const [pickDest,setPickDest]=useState(null); // gema escolhida aguardando destino
  const [gemTip,setGemTip]=useState(null);
  const [showHelp,setShowHelp]=useState(false);
  const pausedRef=useRef(false);const joyOrigin=useRef(null);const hudRef=useRef(null);
  useEffect(()=>{
    startAmbient(sel); // S22 trilha do ato/mapa
    const cv=canvasRef.current;
    const ar=window.innerWidth/window.innerHeight;
    if(ar<1){cv.width=720;cv.height=Math.round(720/ar);}else{cv.width=1280;cv.height=720;}
    R.initRun(cv,{
      onHud:h=>{hudRef.current=h;setHud(h);},
      onToast:m=>{setToast(m);setTimeout(()=>setToast(''),3400);},
      onEvent:e=>{setEvent(e);if(e?.type==='levelup')sfx('levelup');if(e?.type==='boss')sfx('boss');if(e?.type==='end'&&!e.alive)sfx('death');},
    });
    R.newRun(sel);
    let raf,last=performance.now(),acc=0;
    const STEP=1/60; // timestep fixo com teto: frame lento não vira espiral
    const loop=now=>{
      raf=requestAnimationFrame(loop);
      acc+=Math.max(0,Math.min(.1,(now-last)/1000));last=now;
      try{
        let steps=0;
        while(acc>=STEP&&steps<3){
          if(R.getMode()==='playing'&&!pausedRef.current)R.update(STEP);
          acc-=STEP;steps++;}
        if(steps===3)acc=0; // descarta backlog: desacelera em vez de travar
        R.draw();
      }catch(e){console.error(e);}
    };
    raf=requestAnimationFrame(loop);
    const down=e=>{
      R.keys[e.key.toLowerCase()]=true;
      if(e.key===' '){e.preventDefault();R.dash();}
      if(['1','2','3','4','5'].includes(e.key))R.useFlask(+e.key-1);
      if(e.key.toLowerCase()==='v')R.portal();
      if(e.key.toLowerCase()==='e'){
        const bl=hudRef.current?.events?.blight;
        if(bl&&bl.phase!=='wave')R.blightStartWave(); // 3A: E começa onda / banca vitória 3B
        else R.openStrongbox();}
      // 3A Blight: Tab troca ponto marcado, 6–0/- constroem, U melhora
      if(e.key==='Tab'){e.preventDefault();R.blightCycleSpot(e.shiftKey?-1:1);}
      const towerKeys={'6':'flame','7':'ice','8':'lightning','9':'minion','0':'buff','-':'debuff'};
      if(towerKeys[e.key]&&hudRef.current?.events?.blight)R.blightBuild(towerKeys[e.key]);
      if(e.key.toLowerCase()==='u'&&hudRef.current?.events?.blight)R.blightUpgrade();
      if(e.key.toLowerCase()==='z')R.cycleLootFilter(); // S24
      if(e.key.toLowerCase()==='r')R.unleashEcho(); // Eco de Assinatura
      if(e.key.toLowerCase()==='g')R.useFlare(); // 2A flare da mina
      if(e.key.toLowerCase()==='q')R.strongboxCurrency('reroll');
      if(e.key.toLowerCase()==='f')R.strongboxCurrency('upgrade');
      if(e.key.toLowerCase()==='p'||e.key==='Escape'){pausedRef.current=!pausedRef.current;setPaused(pausedRef.current);}
    };
    const up=e=>{R.keys[e.key.toLowerCase()]=false;};
    window.addEventListener('keydown',down);window.addEventListener('keyup',up);
    return ()=>{cancelAnimationFrame(raf);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);};
  },[JSON.stringify(sel)]);
  const P=hud?.P;
  return <div className="fixed inset-0 bg-ink-950 overflow-hidden select-none">
    <canvas ref={canvasRef} width={1280} height={720} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 touch-none" style={{width:"100vw",height:"100dvh"}}
      onPointerDown={e=>{const r0=e.currentTarget.getBoundingClientRect();
        if(e.pointerType==='mouse'){ // 3A: clique seleciona ponto marcado de torre
          R.blightClick((e.clientX-r0.left)*e.currentTarget.width/r0.width,
            (e.clientY-r0.top)*e.currentTarget.height/r0.height);return;}
        const r=r0;
        const x=(e.clientX-r.left)*e.currentTarget.width/r.width,y=(e.clientY-r.top)*e.currentTarget.height/r.height;
        if(x<e.currentTarget.width/2){joyOrigin.current=[x,y];R.setJoy({sx:x,sy:y,x,y});}}}
      onPointerMove={e=>{if(e.pointerType==='mouse')return;const r=e.currentTarget.getBoundingClientRect();
        const x=(e.clientX-r.left)*e.currentTarget.width/r.width,y=(e.clientY-r.top)*e.currentTarget.height/r.height;
        if(e.buttons&&joyOrigin.current)R.setJoy({sx:joyOrigin.current[0],sy:joyOrigin.current[1],x,y});}}
      onPointerUp={()=>R.setJoy(null)} onPointerCancel={()=>R.setJoy(null)}/>
    <BackButton compact onClick={()=>R.portal()} title="Voltar pro esconderijo pelo portal (banca 75% do score)"/>
    {/* topo */}
    <div className="absolute top-1.5 left-1/2 -translate-x-1/2 flex gap-3 text-[11px] lg:text-[12px] bg-black/45 border border-gold-900/80 px-3 py-1 flex-wrap justify-center max-w-[96vw] text-center text-[#cbbd97]">
      <span><b className="text-parchment">{fmtT(hud?.time||0)}</b></span><span>nv.<b className="text-parchment">{P?.lvl||1}</b></span>
      <span title="Abates">☠ <b className="text-parchment">{hud?.kills||0}</b></span><span><b className="text-gold-200">{hud?.runLabel||''}</b>{hud?.runDepth?` · prof. ${hud.runDepth+1}`:''}</span>
      <span title="XP de personagem acumulada na run (banca no fim)">XP <b className="text-parchment">{(hud?.runCharXP||0).toLocaleString('pt-BR')}</b></span><span title="Placar da run">Score <b className="text-parchment">{(hud?.runScore||0).toLocaleString('pt-BR')}</b></span>
    </div>
    <button onClick={()=>setShowHelp(v=>!v)} title="Ajuda / teclas" aria-label="Ajuda"
      className="absolute right-2 top-[118px] lg:top-[124px] w-6 h-6 rounded-full border border-gold-800 bg-black/55 text-gold-200 text-[12px] leading-none z-10">?</button>
    {showHelp&&<div className="absolute right-2 top-[148px] lg:top-[154px] text-right text-[11px] leading-relaxed text-[#cbbd97] bg-black/75 border border-gold-900 px-2.5 py-2 z-10">
      WASD mover · Espaço dash<br/>1–5 frascos · V portal · P pausar (build/stats)<br/>Z filtro de loot · E interagir · R Eco<br/>⛏ Mina: G flare · 🍄 Blight: Tab/6–0/U/E<br/>Baú: E abrir · Q/F currency</div>}
    {hud?.mapMods?.length>0&&<div className="absolute top-[38px] left-1/2 -translate-x-1/2 text-[11px] text-[#e8a49a] bg-black/55 border border-[#6e2434] px-3 py-1 max-w-[92vw] text-center hidden lg:block" title="Modificadores do mapa (item consumido)">🗺 {hud.mapMods.join(' · ')} · quantidade +{hud.mapQuantity||0}%</div>}
    {toast&&<div className="absolute top-[11%] left-1/2 -translate-x-1/2 bg-black/70 border border-gold-800 text-gold-200 px-3 py-1.5 text-[13px] text-center max-w-[72vw]">{toast}</div>}
    {/* Onda 1: santuário ativo / ritual / essência / marcadores */}
    <div className="absolute left-2 top-[52px] space-y-1 text-[11px] leading-snug max-w-[300px] pointer-events-none">
      {hud?.events?.shrine&&<div className="bg-black/60 border px-2 py-1" style={{borderColor:hud.events.shrine.color,color:hud.events.shrine.color}}
        title={hud.events.shrine.desc}>{hud.events.shrine.icon} {hud.events.shrine.name} · {hud.events.shrine.t}s</div>}
      {hud?.events?.ritual&&<div className={`bg-black/60 border px-2 py-1 ${hud.events.ritual.inside?'border-[#ff5a3c] text-[#ff9a7a]':'border-red-500 text-red-300 animate-pulse'}`}>
        🕯 Ritual · tributo <b>{hud.events.ritual.tribute}</b> · {hud.events.ritual.t}s{hud.events.ritual.inside?'':' · VOLTE PRO CÍRCULO!'}</div>}
      {hud?.events?.essence&&<div className="bg-black/60 border border-[#7fe0c8] text-[#7fe0c8] px-2 py-1">
        💎 {hud.events.essence.name} · monstro {hud.events.essence.hpPct}%</div>}
      {hud?.events?.ultimatum&&<div className={`bg-black/60 border px-2 py-1 ${hud.events.ultimatum.inside?'border-[#ff3c5a] text-[#ff8aa0]':'border-red-500 text-red-300 animate-pulse'}`}
        title={'Modificadores: '+(hud.events.ultimatum.mods.join(' · ')||'nenhum ainda')}>
        🔺 Trial {hud.events.ultimatum.round}/{hud.events.ultimatum.rounds} · {hud.events.ultimatum.objective}
        {' '}· {hud.events.ultimatum.kind==='slay'?hud.events.ultimatum.progress+'/'+hud.events.ultimatum.quota+' marcados · ':''}
        {hud.events.ultimatum.t}s · recompensa {hud.events.ultimatum.reward}
        {' '}· acumulado {hud.events.ultimatum.accumulated}
        {hud.events.ultimatum.inside?'':' · VOLTE PRO CÍRCULO!'}</div>}
      {hud?.events?.legion&&<div className="bg-black/60 border border-[#d8b13c] text-[#f3d27a] px-2 py-1">
        🗿 Legião {hud.events.legion.factions} · quebre! {hud.events.legion.t}s
        {' '}· {hud.events.legion.broken}/{hud.events.legion.total} quebrados</div>}
      {hud?.events?.blight&&<div className={`bg-black/60 border px-2 py-1 ${hud.events.blight.pumpPct<25?'border-red-500 text-red-300 animate-pulse':'border-[#9fe870] text-[#c9f27a]'}`}>
        🍄 {hud.events.blight.blighted?'Mapa Blighted':'Praga'} · bomba {hud.events.blight.pumpPct}%
        {' '}· onda {Math.max(1,hud.events.blight.wave)}/{hud.events.blight.waves}
        {' '}· recurso {hud.events.blight.resource}
        {hud.events.blight.dist>520?' · VOLTE PRA BOMBA ('+hud.events.blight.dist+'m)!':''}</div>}
      {hud?.events?.breach&&<div className={`bg-black/60 border px-2 py-1 ${hud.events.breach.inside?'text-parchment':'border-red-500 text-red-300 animate-pulse'}`}
        style={hud.events.breach.inside?{borderColor:hud.events.breach.color,color:hud.events.breach.color}:{}}
        title={'Mate dentro do círculo pra render '+hud.events.breach.splinter}>
        🖐 Fenda de {hud.events.breach.lord} · {hud.events.breach.t}s · {hud.events.breach.killsInside} mortes dentro{hud.events.breach.inside?'':' · ENTRE NO CÍRCULO!'}</div>}
      {hud?.events?.abyss&&<div className="bg-black/60 border border-[#7fe08a] text-[#a8e6a1] px-2 py-1">
        🕳 {hud.events.abyss.phase==='lich'?`Lich dos Depths · ${hud.events.abyss.lichHpPct}%`:`Abismo · siga a fenda (${hud.events.abyss.dist}m) · buracos restantes ${hud.events.abyss.holesLeft}`}</div>}
      {hud?.events?.harbinger&&<div className={`bg-black/60 border px-2 py-1 ${hud.events.harbinger.vulnerable?'border-[#ffd94d] text-[#ffe9a8]':'border-[#7fd8ff] text-[#a8e6ff]'}`}>
        🛸 Harbinger {hud.events.harbinger.vulnerable?`VULNERÁVEL · ${hud.events.harbinger.hpPct}%`:`invulnerável · mate os packs (${hud.events.harbinger.minions} vivos, ${hud.events.harbinger.packsLeft} por vir)`}</div>}
      {hud?.events?.rogue&&<div className="bg-black/60 border border-[#ff9a5c] text-[#ffb98a] px-2 py-1">
        🗡 {hud.events.rogue.name} · {hud.events.rogue.skill} · {hud.events.rogue.hpPct}% · {hud.events.rogue.dist}m{hud.events.rogue.hpPct<35?' · fugindo!':''}</div>}
      {hud?.events?.beyond&&<div className="bg-black/60 border border-[#6e2434] px-2 py-1 w-[230px]"
        title="Beyond: kills agrupadas enchem o medidor e abrem portal de demônios (só em mapas). Parar de matar esfria o medidor.">
        <span className="text-[#ff9a7a]">👹 Beyond</span>
        <span className="block h-[9px] mt-1 bg-black/80 border border-[#6e2434] relative">
          <span className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#8a1f1f] to-[#ff5a3c] transition-all"
            style={{width:hud.events.beyond.pct+'%'}}/></span>
        <span className="text-[11px] text-muted">{hud.events.beyond.cooldown>0?`portal recente · recarrega em ${hud.events.beyond.cooldown}s`:`${hud.events.beyond.pct}% — mate junto pra abrir o portal`}</span></div>}
      {hud?.events?.harvest&&<div className="bg-black/60 border border-[#ffd94d] text-[#ffe9a8] px-2 py-1">
        🌱 Sacred Grove · {hud.events.harvest.plots.map(pl=>pl.done?pl.icon+'✓':pl.active?pl.icon+' '+pl.lifeforce+' lifeforce':pl.icon+' '+pl.dist+'m').join(' · ')} · {hud.events.harvest.t}s</div>}
      {hud?.events?.delirium&&<div className={`bg-black/60 border px-2 py-1 ${hud.events.delirium.inside?'border-[#d8dee8] text-[#e8edf5]':'border-red-500 text-red-300 animate-pulse'}`}>
        🪞 Delirium nível <b>{hud.events.delirium.tier}/5</b> · {hud.events.delirium.killsInside} mortes dentro
        {hud.events.delirium.nextAt?' · próximo nível em '+hud.events.delirium.nextAt:''} · {hud.events.delirium.t}s{hud.events.delirium.inside?'':' · VOLTE PRA NÉVOA!'}</div>}
      {hud?.events?.metamorph&&<div className="bg-black/60 border border-[#7fe08a] text-[#a8e6a1] px-2 py-1">
        🧪 Metamorph · {hud.events.metamorph.hpPct}% · {hud.events.metamorph.parts.join(' · ')}</div>}
      {hud?.events?.betrayal&&<div className="bg-black/60 border px-2 py-1" style={{borderColor:hud.events.betrayal.color,color:hud.events.betrayal.color}}>
        🎭 {hud.events.betrayal.name} · {hud.events.betrayal.skill} · {hud.events.betrayal.hpPct}% · dropa item velado</div>}
      {hud?.events?.prophecy&&<div className="bg-black/60 border px-2 py-1" style={{borderColor:hud.events.prophecy.color,color:hud.events.prophecy.color}}
        title={hud.events.prophecy.desc}>🔮 Profecia: {hud.events.prophecy.icon} {hud.events.prophecy.name}</div>}
      {hud?.events?.delve&&<div className={`bg-black/60 border px-2 py-1 ${hud.events.delve.veinPct<35?'border-red-500 text-red-300 animate-pulse':'border-[#7fd8ff] text-[#a8e6ff]'}`}>
        ⛏ Veia de Azurita (prof. {hud.events.delve.depth}) · <b>{hud.events.delve.veinPct}%</b> · {hud.events.delve.t}s · defenda a veia!</div>}
      {hud?.events?.mine&&<div className={`bg-black/70 border px-2 py-1.5 pointer-events-auto ${hud.events.mine.darkStacks>=3?'border-[#b78bff] text-[#e2d4ff] animate-pulse':hud.events.mine.waiting?'border-[#ffb03c] text-[#ffd9a8]':'border-[#2a6a8a] text-[#a8e6ff]'}`}>
        <span>⛏ <b>Mina prof. {hud.events.mine.depth}</b> · {hud.events.mine.nodeIcon} {hud.events.mine.nodeName} · nv.{hud.events.mine.monsterLevel}</span>
        <span className="block text-[12px]">{hud.events.mine.phase==='travel'
          ?`🛒 trilho ${hud.events.mine.progress}% · carrinho a ${hud.events.mine.cartDist}m${hud.events.mine.waiting?' · ESPERANDO VOCÊ':''}`
          :hud.events.mine.phase==='encounter'
          ?`⚔ defenda o nó: ${hud.events.mine.kills}/${hud.events.mine.quota} mortos${hud.events.mine.guardian?' · GUARDIÃO '+hud.events.mine.guardianHpPct+'%':''}`
          :`🧰 baú aberto — cate o loot (${hud.events.mine.lootT}s)`}</span>
        <span className="block text-[12px]">{hud.events.mine.inLight
          ?'🔦 na luz do carrinho/flare'
          :`☾ ESCURIDÃO ×${hud.events.mine.darkStacks} — volte pra luz!`}</span>
        <button onClick={()=>R.useFlare()} disabled={hud.events.mine.flareCharges<1}
          title="Jogar flare nos seus pés (tecla G): cria um círculo de luz temporário"
          className={`mt-1 border px-2 py-1 text-[12px] ${hud.events.mine.flareCharges>0?'border-[#7fd8ff] text-[#c9f2ff] bg-black/60 hover:!border-white':'border-gold-900 text-muted opacity-55'}`}>
          ✦ Flare (G) · {hud.events.mine.flareCharges}/{hud.events.mine.flareMax}</button>
      </div>}
      {hud?.events?.temple&&<div className="bg-black/70 border px-2 py-1.5" style={{borderColor:hud.events.temple.roomColor,color:hud.events.temple.roomColor}}>
        <span>🌀 <b>Templo de Atzoatl</b> · sala {hud.events.temple.roomIdx+1}/{hud.events.temple.rooms} · {hud.events.temple.roomIcon} {hud.events.temple.roomName} {'I II III'.split(' ')[hud.events.temple.tier-1]} · nv.{hud.events.temple.monsterLevel}</span>
        <span className="block text-[12px]">{hud.events.temple.phase==='room'
          ?`⚔ ${hud.events.temple.kills}/${hud.events.temple.quota} vaal mortos · ${hud.events.temple.architectName} ${hud.events.temple.architectHpPct}%`
          :hud.events.temple.phase==='advance'
          ?`🧰 sala limpa (${hud.events.temple.roomsCleared}/${hud.events.temple.rooms}) — avance pra ${hud.events.temple.nextRoom} (siga a seta)`
          :hud.events.temple.phase==='omnitect'
          ?`☠ O OMNITECTOR · ${hud.events.temple.architectHpPct}%`
          :`🏆 templo completo — cate o prêmio (${hud.events.temple.lootT}s)`}</span>
      </div>}
      {hud?.events?.heistrun&&<div className={`bg-black/70 border px-2 py-1.5 ${hud.events.heistrun.lockdownT!=null?'border-red-500 text-red-200 animate-pulse':hud.events.heistrun.alert>=70?'border-[#ff8aa0] text-[#ffd0da]':'border-[#5a4a7a] text-[#e2d4ff]'}`}>
        <span>🔓 <b>Heist</b> · {hud.events.heistrun.targetIcon} {hud.events.heistrun.targetName} · com <span style={{color:hud.events.heistrun.rogueColor}}>{hud.events.heistrun.rogueName}</span> ({hud.events.heistrun.specialty}) · nv.{hud.events.heistrun.monsterLevel}</span>
        <span className="block h-[10px] mt-1 bg-black/80 border border-[#5a4a7a] relative max-w-[340px]" title="Alarme: kills, tempo e portas sobem; em 100% começa o lockdown">
          <span className="absolute inset-y-0 left-0" style={{width:hud.events.heistrun.alert+'%',background:hud.events.heistrun.alert>=70?'#ff3c5a':hud.events.heistrun.alert>=40?'#ffb03c':'#c9a0ff'}}/>
          <span className="absolute inset-0 text-center text-[10px] leading-[10px] text-white [text-shadow:0_1px_2px_#000]">🚨 alarme {hud.events.heistrun.alert}%</span></span>
        <span className="block text-[12px]">{hud.events.heistrun.phase==='loot'
          ?`🏆 alvo entregue — cate o prêmio (${hud.events.heistrun.lootT}s)`
          :hud.events.heistrun.lockdownT!=null
          ?`🚨 LOCKDOWN ${hud.events.heistrun.lockdownT}s — ${hud.events.heistrun.grabbed?'FUJA PRO PORTAL (seta)!':'pegue o alvo e fuja, ou saia pelo portal!'}`
          :hud.events.heistrun.phase==='grab'
          ?`🎯 pegando o alvo… ${hud.events.heistrun.grabPct}% (não saia de perto!)`
          :`🚪 portas ${hud.events.heistrun.doorsOpen}/${hud.events.heistrun.doors} · 🧰 baús ${hud.events.heistrun.cachesOpen}/${hud.events.heistrun.caches} · alvo no fim do corredor (seta)`}</span>
      </div>}
      {hud?.events?.sanctum&&<div className={`bg-black/70 border px-2 py-1.5 ${hud.events.sanctum.resolvePct<30?'border-red-500 text-red-200 animate-pulse':'border-[#7a3a5a] text-[#f2d8e4]'}`}>
        <span>🏛 <b>Forbidden Sanctum</b> · andar {hud.events.sanctum.floor}/{hud.events.sanctum.floors} · sala {hud.events.sanctum.roomIdx+1}/{hud.events.sanctum.roomsPerFloor} · {hud.events.sanctum.roomIcon} {hud.events.sanctum.roomName} · nv.{hud.events.sanctum.monsterLevel}</span>
        <span className="block h-[10px] mt-1 bg-black/80 border border-[#7a3a5a] relative max-w-[340px]" title="Resolve: segundo HP que não regenera — dano drena ele; zerado, Lycia te expulsa e o pendente se perde">
          <span className="absolute inset-y-0 left-0" style={{width:hud.events.sanctum.resolvePct+'%',background:hud.events.sanctum.resolvePct<30?'#ff3c5a':hud.events.sanctum.resolvePct<60?'#ffb03c':'#e8c9d8'}}/>
          <span className="absolute inset-0 text-center text-[10px] leading-[10px] text-white [text-shadow:0_1px_2px_#000]">🏛 resolve {hud.events.sanctum.resolve}/{hud.events.sanctum.resolveMax}</span></span>
        <span className="block text-[12px]">{hud.events.sanctum.phase==='loot'
          ?`🏆 bancado — cate a recompensa (${hud.events.sanctum.lootT}s)`
          :hud.events.sanctum.phase==='choice'
          ?'🗺 escolha o caminho da próxima sala'
          :hud.events.sanctum.phase==='merchant'
          ?'🪙 mercador: gaste aureu ou siga'
          :hud.events.sanctum.phase==='boon'
          ?'✦ escolha sua bênção'
          :hud.events.sanctum.phase==='fountain'
          ?'⛲ restaurando resolve…'
          :`⚔ ${hud.events.sanctum.kills}/${hud.events.sanctum.quota} cultistas${hud.events.sanctum.guardianName?' · '+hud.events.sanctum.guardianName+' '+hud.events.sanctum.guardianHpPct+'%':''}`}</span>
        <span className="block text-[12px]">🧰 pendente: {hud.events.sanctum.pending} · 🪙 aureu {hud.events.sanctum.aureu}
          {hud.events.sanctum.boons.length?' · ✦ '+hud.events.sanctum.boons.join(', '):''}
          {hud.events.sanctum.afflictions.length?' · ☠ '+hud.events.sanctum.afflictions.join(', '):''}</span>
      </div>}
      {hud?.events?.pinnacle&&<div className="bg-black/70 border px-2 py-1.5"
        style={{borderColor:hud.events.pinnacle.color,color:hud.events.pinnacle.color}}>
        <span>{hud.events.pinnacle.icon} <b>{hud.events.pinnacle.name}</b> · {hud.events.pinnacle.arena} · nv.{hud.events.pinnacle.monsterLevel}</span>
        <span className="block h-[10px] mt-1 bg-black/80 border relative max-w-[340px]"
          style={{borderColor:hud.events.pinnacle.color}}
          title="Fases em 66% e 33% — mecânica nova a cada fase, tudo telegrafado">
          <span className="absolute inset-y-0 left-0" style={{width:hud.events.pinnacle.hpPct+'%',background:hud.events.pinnacle.color}}/>
          <span className="absolute inset-0 text-center text-[10px] leading-[10px] text-white [text-shadow:0_1px_2px_#000]">
            {hud.events.pinnacle.killed?'🏆 DERROTADO — cate o unique e banque'
              :!hud.events.pinnacle.spawned?'ele chega em segundos…'
              :'fase '+hud.events.pinnacle.phase+'/3 · '+hud.events.pinnacle.phaseName+' · '+hud.events.pinnacle.hpPct+'%'}</span></span>
      </div>}
      {hud?.events?.invitation&&<div className="bg-black/70 border border-[#c9a0ff] text-[#e2d4ff] px-2 py-1">
        ☾ Convite da Maven · {hud.events.invitation.spawned
          ?`${hud.events.invitation.killed}/${hud.events.invitation.bosses.length} chefes caídos · ${hud.events.invitation.alive} vivos`
          :'os testemunhados chegam juntos…'}</div>}
      {hud?.events?.incursion&&<div className="bg-black/60 border px-2 py-1" style={{borderColor:hud.events.incursion.color,color:hud.events.incursion.color}}>
        🌀 {hud.events.incursion.name} · {hud.events.incursion.skill} · {hud.events.incursion.hpPct}%</div>}
      {hud?.events?.heist&&<div className={`bg-black/60 border px-2 py-1 ${hud.events.heist.near?'border-[#c9a0ff] text-[#e2d4ff]':'border-red-500 text-red-300 animate-pulse'}`}>
        🔓 Heist · alarme {hud.events.heist.wave}/{hud.events.heist.waves} · destrancando {hud.events.heist.unlockPct}%{hud.events.heist.near?'':' · CHEGUE PERTO DO BAÚ!'}</div>}
      {hud?.events?.necropolis&&<div className="bg-black/60 border px-2 py-1" style={{borderColor:hud.events.necropolis.color,color:hud.events.necropolis.color}}
        title={hud.events.necropolis.desc}>
        🏮 {hud.events.necropolis.icon} {hud.events.necropolis.soul} · {hud.events.necropolis.alive} assombrados · {hud.events.necropolis.desc}</div>}
      {hud?.events?.bestiary&&<div className="bg-black/60 border px-2 py-1" style={{borderColor:hud.events.bestiary.color,color:hud.events.bestiary.color}}>
        🕸 {hud.events.bestiary.capturing?'EINHAR CAPTURANDO!':`Enfraqueça até ${hud.events.bestiary.capturePct}% pra rede`} · {hud.events.bestiary.name} · {hud.events.bestiary.hpPct}%</div>}
      {hud?.events?.mercenary&&<div className="bg-black/60 border px-2 py-1" style={{borderColor:hud.events.mercenary.color,color:hud.events.mercenary.color}}
        title={'Aura: '+hud.events.mercenary.aura}>
        🤝 {hud.events.mercenary.name} · {hud.events.mercenary.skill} · {hud.events.mercenary.hpPct}% · {hud.events.mercenary.aura}</div>}
      {hud?.events?.affliction&&<div className="bg-black/60 border border-[#c9f2ff] text-[#e2f6ff] px-2 py-1">
        ✨ Wisps da Wildwood · {hud.events.affliction.t}s · {hud.events.affliction.kills} kills com loot extra</div>}
      {hud?.events?.kalandra&&<div className={`bg-black/60 border px-2 py-1 ${hud.events.kalandra.inside?'border-[#a8e6ff] text-[#c9f2ff]':'border-red-500 text-red-300 animate-pulse'}`}>
        🪩 Tile espelhado · {hud.events.kalandra.killsInside} mortes dentro · {hud.events.kalandra.t}s · loot dobrado{hud.events.kalandra.inside?'':' · ENTRE NO TILE!'}</div>}
      {hud?.events?.crucible&&<div className="bg-black/60 border border-[#ff7a2a] text-[#ffb98a] px-2 py-1">
        🔥 Guardião do Crucible · {hud.events.crucible.hpPct}% · arma com passiva</div>}
      {hud?.events?.synthesis&&<div className="bg-black/60 border border-[#7fe0c8] text-[#a8f0dc] px-2 py-1">
        🧩 Guardião Sintetizado · {hud.events.synthesis.hpPct}% · implícito sintetizado</div>}
      {hud?.events?.organs>0&&<div className="bg-black/45 border border-[#3f6e5a] px-2 py-0.5 text-[#a8e6a1]" title="Partes do Metamorph no inventário — monte o boss no tanque de Tane">
        🧪 Partes do Metamorph: {hud.events.organs}</div>}
      {hud?.buffs?.length>0&&<div className="absolute top-[40px] left-1/2 -translate-x-1/2 flex flex-wrap justify-center gap-1 max-w-[70vw] pointer-events-none z-10">
        {hud.buffs.map((b,i)=><span key={i} title={b.label+(b.t?' · '+b.t+'s':'')}
          className={`text-[12px] px-1.5 py-0.5 border bg-black/65 ${b.kind==='debuff'?'border-[#a33] text-[#ffb0a0]':'border-gold-800 text-gold-100'}`}>
          {b.icon}{b.t?' '+b.t+'s':''}</span>)}
      </div>}
      {hud?.events?.markers?.filter(m=>m.dist>520).map((m,i)=>(
        <div key={i} className="bg-black/45 border border-white/15 px-2 py-0.5 text-[#cbbd97]">
          <span style={{color:m.color}}>{m.icon} {m.label}</span> · {m.dist}m — siga a seta</div>))}
    </div>
    {/* Onda 3: painel da defesa Blight — construir/melhorar com mouse ou teclas */}
    {hud?.events?.blight&&!event&&(()=>{const bl=hud.events.blight;const sel=bl.sel;
      const keyOf={flame:'6',ice:'7',lightning:'8',minion:'9',buff:'0',debuff:'-'};
      return <div className="absolute bottom-[150px] lg:bottom-[76px] left-1/2 -translate-x-1/2 bg-black/88 border-2 border-[#5a8a3a] px-3 py-2 z-10 w-[min(720px,97vw)]">
      <div className="flex items-center gap-2 flex-wrap justify-center text-[13px]">
        <b className="text-[#c9f27a]">🍄 {bl.blighted?'MAPA BLIGHTED':'PRAGA'} · bomba de Cassia</b>
        <span className="flex-1 min-w-[110px] h-[12px] bg-black/80 border border-[#5a8a3a] relative" title={`Vida da bomba ${bl.pumpHp}/${bl.pumpMax}`}>
          <span className="absolute inset-y-0 left-0" style={{width:bl.pumpPct+'%',background:bl.pumpPct<25?'#ff5a3c':bl.pumpPct<50?'#ffb03c':'#7ac74f'}}/>
          <span className="absolute inset-0 text-center text-[10px] leading-[12px] text-white [text-shadow:0_1px_2px_#000]">{bl.pumpPct}%</span></span>
        <span title="Recurso da mecânica: sai dos monstros da praga mortos">🍄 recurso <b className="text-[#c9f27a]">{bl.resource}</b></span>
        <span>onda <b>{Math.max(1,bl.wave)}/{bl.waves}</b>{bl.phase==='wave'?` · fila ${bl.spawnLeft} · vivos ${bl.alive}`:bl.phase==='loot'?` · VITÓRIA, cate o loot (${bl.t}s)`:` · começa em ${bl.t}s`}</span>
        <span className="text-muted">{bl.veins} veia(s) · {bl.towers}/{bl.spots} torres</span>
      </div>
      <div className="flex items-center gap-1.5 mt-1.5 flex-wrap justify-center">
        <button onClick={()=>R.blightCycleSpot(1)} title="Trocar ponto marcado (Tab; Shift+Tab volta). Clique no ponto no mapa também seleciona."
          className="border border-[#9fe870] text-[#c9f27a] bg-black/60 px-2 py-1.5 text-[12px]">
          📍 Ponto {sel?sel.index+1:'-'}/{bl.spots}{sel?(sel.tower?` · ${sel.tower.icon} ${sel.tower.name} nv.${sel.tower.level} (${sel.tower.hpPct}%)`:' · vazio')+` · ${sel.dist}m${sel.inRange?'':' · LONGE'}`:''} (Tab)</button>
        {bl.options.map(o=>(
          <button key={o.id} onClick={()=>R.blightBuild(o.id)} disabled={!!sel?.tower||!o.afford||!sel?.inRange}
            title={`${o.name} — ${o.desc} · custo ${o.cost} de recurso · tecla ${keyOf[o.id]}${sel?.tower?' · ponto ocupado (U melhora)':!sel?.inRange?' · chegue perto do ponto':!o.afford?' · recurso insuficiente':''}`}
            className={`border px-2 py-1.5 text-[12px] ${sel?.tower||!o.afford||!sel?.inRange?'border-gold-900 text-muted opacity-55':'bg-black/60 text-parchment hover:!border-white'}`}
            style={sel?.tower||!o.afford||!sel?.inRange?{}:{borderColor:o.color}}>
            {o.icon} {o.name.replace('Torre ','')} <span className="text-[#c9f27a]">{o.cost}</span> <span className="text-muted">[{keyOf[o.id]}]</span></button>))}
        <button onClick={()=>R.blightUpgrade()} disabled={!sel?.tower||sel.tower.upgradeCost==null||bl.resource<(sel.tower.upgradeCost||0)||!sel?.inRange}
          title={sel?.tower?(sel.tower.upgradeCost==null?'Torre no nível máximo':'Melhorar pra nv.'+(sel.tower.level+1)+' e reparar · tecla U'):'Ponto vazio — construa primeiro'}
          className={`border px-2 py-1.5 text-[12px] ${!sel?.tower||sel.tower.upgradeCost==null||bl.resource<(sel.tower.upgradeCost||0)||!sel?.inRange?'border-gold-900 text-muted opacity-55':'border-[#ffd94d] text-[#ffe9a8] bg-black/60'}`}>
          ⬆ Melhorar{sel?.tower?.upgradeCost!=null?` (${sel.tower.upgradeCost})`:''} [U]</button>
        {bl.phase!=='wave'&&<button onClick={()=>R.blightStartWave()}
          title={bl.phase==='loot'?'Encerrar bancando 100% como chefe (E)':'Começar a onda agora (E)'}
          className="border-2 border-[#9fe870] text-black bg-[#9fe870] px-3 py-1.5 text-[13px] font-bold">
          {bl.phase==='loot'?'🏆 Bancar 100% (E)':`▶ Onda ${bl.wave+1} agora (E)`}</button>}
      </div>
      <div className="text-center text-[11px] text-muted mt-1">
        {bl.phase==='loot'?'Loot no chão vai pro inventário ao encostar — óleos ungem amuleto na bancada (aba Praga).'
          :'Monstros marcham pelas veias pra bomba — torre/minion/jogador no caminho bloqueia. P pause pra pensar.'}
      </div>
    </div>;})()}
    {hud?.events?.prompt&&!event&&<div className="absolute bottom-[150px] lg:bottom-[76px] left-1/2 -translate-x-1/2 bg-black/85 border-2 px-4 py-3 text-center max-w-[92vw] z-10"
      style={{borderColor:hud.events.prompt.color}}>
      <div className="text-gold-200 font-bold">{hud.events.prompt.icon} {hud.events.prompt.name} <span className="text-muted text-sm">({hud.events.prompt.rarity} · {hud.events.prompt.desc})</span></div>
      {hud.events.prompt.mods.length>0
        ?<div className="text-[13px] text-[#e8a49a]">{hud.events.prompt.mods.map(m=><div key={m.name} title={m.desc}>• {m.name} — {m.desc}</div>)}</div>
        :<div className="text-[13px] text-muted">Sem mods — currency antes de abrir aumenta o loot (e o perigo).</div>}
      <div className="flex gap-2 justify-center mt-2 flex-wrap">
        <button onClick={()=>R.openStrongbox()} className="border border-gold-400 bg-bronze-900/80 text-gold-100 px-3 py-1.5 text-sm">🧰 Abrir (E) — sai o pack guardião</button>
        {hud.events.prompt.actions.map(a=>(
          <button key={a.id} onClick={()=>R.strongboxCurrency(a.id)}
            disabled={a.owned<1}
            title={a.owned<1?`Você não tem ${a.currency} (inventário+baú)`:`Usa 1 ${a.currency} antes de abrir, como no PoE`}
            className={`border px-3 py-1.5 text-sm ${a.owned<1?'border-gold-900 text-muted opacity-55':'border-[#7fe0c8] text-[#bff5e4] bg-black/60'}`}>
            {a.id==='reroll'?'Q':'F'} · {a.label} <span className="text-muted">({a.currency} ×{a.owned})</span></button>))}
      </div>
    </div>}
    {/* vida + frascos: só essencial — ES, resistências, charges/aflições em linha discreta */}
    <div className="absolute left-2 bottom-[104px] lg:bottom-[108px] text-[11px] leading-tight [text-shadow:0_1px_3px_#000] pointer-events-none">
      {P?.maxes>0&&<div className="w-[92px] h-[7px] bg-black/70 border border-[#2a5a7a] relative mb-1" title={`Escudo de energia ${P.es}/${P.maxes}`}>
        <span className="absolute inset-y-0 left-0 bg-[#5ec8ff]" style={{width:Math.min(100,P.es/P.maxes*100)+'%'}}/></div>}
      <div className="flex gap-1.5 items-center">
        {P?.resist&&<span title={P.resPenalty?`Maldição de Kitava −${P.resPenalty}% já aplicada`:'Resistências (cap 75%)'}>
          <span style={{color:'#ff8a3c'}}>🔥{P.resist.fire}</span>{' '}
          <span style={{color:'#7fd8ff'}}>❄{P.resist.cold}</span>{' '}
          <span style={{color:'#a8d8ff'}}>⚡{P.resist.lightning}</span>{' '}
          <span style={{color:'#b78bff'}}>☠{P.resist.chaos}</span></span>}
        {P?.charges&&(P.charges.frenzy+P.charges.power+P.charges.endurance)>0&&<span title="Charges: Frenzy/Power/Endurance">
          {P.charges.frenzy>0&&<span className="text-green-400">🟢{P.charges.frenzy} </span>}
          {P.charges.power>0&&<span className="text-blue-300">🔵{P.charges.power} </span>}
          {P.charges.endurance>0&&<span className="text-red-400">🔴{P.charges.endurance}</span>}</span>}
        {P?.ailments?.length>0&&<span title="Aflições em você">{P.ailments.map(k=>({ignite:'🔥',chill:'❄',shock:'⚡',poison:'☠',bleed:'🩸'}[k]||k)).join(' ')}</span>}
        {hud?.entities&&(hud.entities.minions+hud.entities.totems+hud.entities.traps)>0&&<span className="text-[#a8e6a1]" title={`Entidades aliadas · vida minions ${Math.ceil(hud.entities.minionHp)}/${hud.entities.minionMaxHp}`}>🧟{hud.entities.minions} 🗿{hud.entities.totems} 🪤{hud.entities.traps}</span>}
      </div>
    </div>
    <div className="absolute left-2 bottom-2.5"><StatueOrb kind="life" value={P?Math.max(0,P.hp):0} max={P?.maxhp||1}/></div>
    <div className="absolute left-2 lg:left-[104px] bottom-[122px] lg:bottom-2.5 flex gap-1 p-1 bg-gradient-to-b from-[#241a0e]/92 to-black/92 border border-gold-800 shadow-[inset_0_0_0_1px_#000,0_8px_24px_rgba(0,0,0,.8)]">
      {hud?.flasks.map((f,i)=>(
        <button key={i} onClick={()=>R.useFlask(i)} title={`${f.name}${f.quality?` q${f.quality}%`:''} — ${f.desc||''} · tecla ${i+1} · ${f.charges}/${f.max} cargas (uso: ${f.useCost})${f.active>0?` · ativo ${f.active.toFixed(1)}s`:''}`}
          className={`relative w-9 h-[52px] border-2 rounded-b-[14px] bg-gradient-to-b from-[#1e1810]/90 to-black/95 overflow-hidden ${f.active>0?'border-white shadow-[0_0_10px_#f3d27a]':f.charges<f.useCost?'border-gold-900 opacity-55 grayscale':'border-gold-700'}`}>
          <span className="absolute bottom-0 left-0 right-0 opacity-70" style={{height:`${f.charges/f.max*100}%`,background:f.color}}/>
          <img src={`/sprites/flask-${f.sprite||'life'}.webp`} alt="" className="relative h-7 mx-auto object-contain"/>
          <span className="relative block text-[9px] leading-tight text-parchment">{i+1}·{f.charges}</span>
        </button>))}
    </div>
    {/* mana + habilidades: só ícone, nome no tooltip */}
    {(P?.reserve>0||P?.auras?.length>0)&&<div className="absolute right-2 bottom-[104px] lg:bottom-[108px] text-[11px] text-right text-gold-200 [text-shadow:0_1px_3px_#000] pointer-events-none"
      title={P?.auras?.map(a=>`${a.name}: ${a.desc} (reserva ${a.reserve}%)`).join('\n')}>
      ✦ {Math.round((P?.reserve||0)*100)}% reservada{P?.auras?.length?` · ${P.auras.length} aura(s)`:''}</div>}
    <div className="absolute right-2 bottom-2.5"><StatueOrb kind="mana" value={P?.mana||0} max={P?.maxmana||1}/></div>
    <div className="absolute right-2 lg:right-[104px] bottom-[122px] lg:bottom-2.5 flex flex-row-reverse flex-wrap-reverse gap-1 p-1 bg-gradient-to-b from-[#241a0e]/85 to-black/85 border border-gold-900 shadow-[inset_0_0_0_1px_#000,0_8px_24px_rgba(0,0,0,.8)] max-w-[46vw]">
      {hud?.groups.map(g=>(
        <div key={g.active+g.piece+g.socketIndex} onMouseMove={e=>{const ch=cur();
          const dps=ch?skillTooltipLines(ch,{active:g.active,supports:g.supports,quality:g.quality,piece:g.piece},{gemLevel:g.level}).lines.join(' · '):'';
          setGemTip({x:e.clientX,y:e.clientY,gem:{name:g.active,gemKind:'active',quality:g.quality},extra:'Na build · nv.'+g.level+' nesta run'+(g.supports.length?' · suportes: '+g.supports.join(', '):'')+(dps?' · '+dps:'')});}} onMouseLeave={()=>setGemTip(null)} className="relative w-10 h-10 border border-gold-800 cursor-help bg-gradient-to-b from-ink-600 to-ink-900">
          {/* desenho do ataque: SÓ aqui, quadro inferior direito do HUD */}<img src={skillImg(g.active)} onError={e=>{e.currentTarget.src=drawnIconUri(g.active);}} alt={g.active} className="h-full w-full object-contain"/>
          <span className="absolute bottom-0 right-0 text-[9px] leading-none bg-black/75 text-gold-200 px-0.5">{g.level}</span>
          {g.supports.length>0&&<span className="absolute top-0 left-0 flex gap-[2px] p-[2px]">{g.supports.map((_,i)=><span key={i} className="w-[5px] h-[5px] rounded-full bg-gold-400 border border-black"/>)}</span>}
        </div>))}
    </div>
    {!event&&<button onPointerDown={e=>{e.preventDefault();R.dash();}}
      className="lg:hidden absolute right-3 bottom-[190px] w-16 h-16 rounded-full border-2 border-gold-500 bg-bronze-900/80 text-gold-200 text-sm z-10">DASH</button>}
    {!event&&<button onPointerDown={e=>{e.preventDefault();R.portal();}}
      className="lg:hidden absolute right-3 top-[40px] border border-gold-700 bg-black/60 text-gold-200 px-3 py-2 z-10">Portal</button>}
    {hud?.mini&&<div className="absolute right-2 top-9 w-[104px] h-[104px] rounded-full border-2 border-gold-700 bg-black/55 overflow-hidden hidden lg:block">
      <span className="absolute left-1/2 top-1/2 w-2 h-2 -ml-1 -mt-1 rounded-full bg-gold-300"/>
      {hud.mini.map(([x,y,k],i)=><span key={i} className={`absolute w-[5px] h-[5px] rounded-full ${k===2?'bg-purple-400 w-2 h-2':k===1?'bg-orange-400':'bg-red-500'}`}
        style={{left:50+Math.max(-42,Math.min(42,x*0.75)),top:50+Math.max(-42,Math.min(42,y*0.75))}}/>)}
      {(hud.events?.markers||[]).slice(0,12).map((m,i)=>{const x=Math.max(-44,Math.min(44,(m.dx||0)/24)),y=Math.max(-44,Math.min(44,(m.dy||0)/24));
        return <span key={'mk'+i} title={m.label} className="absolute text-[11px] leading-none -translate-x-1/2 -translate-y-1/2 [text-shadow:0_1px_3px_#000]"
          style={{left:52+x,top:52+y,color:m.color||'#ffe9a8'}}>{m.icon||'◆'}</span>;})}
    </div>}
    {/* Eco de Assinatura: ressonância discreta sobre a barra de XP */}
    {hud?.echo&&(hud.echo.pct>0||hud.echo.ready)&&<button onClick={()=>R.unleashEcho()}
      title={hud.echo.ready?`Eco pronto: ${hud.echo.name} — aperte R`:`Ressonância do Eco (${hud.echo.name}): mate e crit pra encher, R dispara`}
      className={`absolute left-1/2 -translate-x-1/2 bottom-[14px] w-44 h-[14px] bg-black/75 border z-10 ${hud.echo.ready?'animate-pulse':''}`}
      style={{borderColor:hud.echo.color}}>
      <span className="absolute inset-y-0 left-0" style={{width:hud.echo.pct+'%',background:hud.echo.color,opacity:.75}}/>
      <span className="absolute inset-0 text-center text-[10px] leading-[14px] text-white [text-shadow:0_1px_2px_#000]">
        ◉ {hud.echo.ready?hud.echo.name+' — R!':'Eco '+hud.echo.pct+'%'}</span></button>}
    {/* barra de XP */}
    <div className="absolute left-0 right-0 bottom-0 h-[8px] bg-black/80 border-t border-gold-900"><div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0_9.7%,rgba(0,0,0,.85)_9.7%_10%)] z-10 pointer-events-none"/>
      <div className="h-full bg-gradient-to-r from-gold-600 to-gold-300 transition-all"
        style={{width:`${P?Math.min(100,P.xp/P.xpNext*100):0}%`}}/>
    </div>
    {paused&&!event&&<Overlay title="PAUSADO" sub={hud?`Tempo ${fmtT(hud.time)} · ${hud.kills} abates · Experiência ${hud.runScore}`:''}>
      <PoeButton big onClick={()=>{pausedRef.current=false;setPaused(false);}}>Continuar</PoeButton>
      <button onClick={()=>R.setNoGemLevelUp(!hud?.noGemLevelUp)} className={`flex items-center gap-2 border px-3 py-2 text-sm ${hud?.noGemLevelUp?'border-gold-300 text-gold-100':'border-gold-800 text-[#cbbd97]'}`}>
        <span className={`inline-flex items-center justify-center w-4 h-4 border text-[11px] ${hud?.noGemLevelUp?'bg-gold-400 border-gold-200 text-black':'border-gold-600'}`}>{hud?.noGemLevelUp?'✓':''}</span>
        Sem gemas no level-up — só melhorias{hud?.freeSockets===0?' (sem soquete livre)':''}</button>
      <div className="w-full text-left text-[13px] space-y-1">
        <div className="text-gold-300 tracking-widest text-center">BUILD</div>
        {hud?.groups.map(g=>(
          <div key={g.active+g.piece+g.socketIndex} className="flex items-center gap-1.5 bg-black/40 border border-gold-900 px-2 py-1">
            <img src={gemImg(g.active,'active')} alt="" onError={e=>{e.currentTarget.style.display='none';}} className="h-5 w-5 object-contain"/>
            <span>{g.active} nv.{g.level}{g.quality?` q${g.quality}%`:''}</span>
            {g.supports.map(sp=><span key={sp} className="flex items-center gap-1 text-muted">—<img src={gemImg(sp,'support')} alt="" onError={e=>{e.currentTarget.style.display='none';}} className="h-5 w-5 object-contain"/>{sp}</span>)}
          </div>))}
        {P&&<p className="text-muted text-center pt-1" title="Armadura (fórmula PoE) · Evasão · Bloqueio ataque/magia · Crítico">
          Vida {Math.ceil(Math.max(0,P.hp))}/{P.maxhp}{P.maxes>0?` · Escudo ${P.es}/${P.maxes}`:''} · Mana {Math.floor(P.mana)}/{P.maxmana}{P.reserve?` (${Math.round(P.reserve*100)}% reservada)`:''}<br/>
          🛡{P.armor} · 💨{P.evasion} · ⛨{P.block}%/{P.spellBlock||0}% · ✦{P.crit?.toFixed(0)}%/{P.critMulti}%
          {P.resist&&<> · <span style={{color:'#ff8a3c'}}>🔥{P.resist.fire}%</span> <span style={{color:'#7fd8ff'}}>❄{P.resist.cold}%</span> <span style={{color:'#a8d8ff'}}>⚡{P.resist.lightning}%</span> <span style={{color:'#b78bff'}}>☠{P.resist.chaos}%</span></>}
          {P.auras?.length>0&&<><br/>✦ {P.auras.map(a=>a.name).join(' · ')}</>}
        </p>}
        {hud?.lootFilter&&<div className="text-center pt-1">
          <button onClick={()=>R.cycleLootFilter()} title="Filtro de loot (tecla Z alterna)"
            className="border border-gold-800 text-[#cbbd97] px-2.5 py-1 text-[12px] bg-black/50">
            🔍 Filtro de loot: <b className="text-gold-200">{hud.lootFilter.label}</b> (Z)</button></div>}
        <p className="text-muted text-center text-[12px] pt-1">WASD mover · Espaço dash · 1–5 frascos · R Eco de Assinatura (ressonância cheia) · V portal · E interagir · G flare · Blight Tab/6–0/U</p>
      </div>
      <PoeButton onClick={()=>R.portal()}>Portal (banca 75%)</PoeButton>
    </Overlay>}
    {event?.type==='levelup'&&!pickDest&&<Overlay title={`✦ NÍVEL ${event.level} ✦`} sub={hud?.noGemLevelUp?'Sem gemas no level-up ligado — só melhorias (desligue no pause ou no painel da build)':hud?.freeSockets===0?'Sem soquete livre no gear — gema escolhida vai pro inventário, ou ligue “Sem gemas no level-up” no pause':'Escolha uma pedra — gema só vem daqui, não cai no chão'}>
      {event.picks.map((c,i)=>(
        <button key={i} onMouseMove={e=>c.gemKind&&setGemTip({x:e.clientX,y:e.clientY,gem:{name:c.name,gemKind:c.gemKind,quality:0},extra:'Escolha de level-up · clique pra escolher o destino'})} onMouseLeave={()=>setGemTip(null)}
          onClick={()=>{setGemTip(null);if(c.gemKind){setPickDest(c);}else{R.chooseLevel(c);setEvent(null);}}}
          className={`poe-panel w-[260px] p-5 text-center hover:!border-gold-400 ${c.gemKind?gemBorder(gemColor(c.name)):''}`}>
          {c.img?<img src={c.img} alt="" onError={e=>{e.currentTarget.style.display='none';}} className="h-16 w-16 mx-auto object-contain"/>:<div className="text-4xl">{c.icon}</div>}
          <div className="text-muted text-xs mt-1">{c.tag}</div>
          <h3 className="text-gold-300 mt-1">{c.name}</h3><p className="text-sm text-muted mt-1">{c.desc}</p>
          {c.gemKind&&<p className="text-xs mt-2 text-gold-200">{c.destinations?.length
            ?(c.gemKind==='support'
              ?([...new Set(c.destinations.flatMap(d=>d.affected))].length
                ?'Tem efeito em: '+[...new Set(c.destinations.flatMap(d=>d.affected))].join(', ')+' — clique pra escolher onde linkar (ou soquetar sozinho, inerte)'
                :c.destinations.length+' soquete(s) livre(s) — pode soquetar sozinho (inerte até linkar com ativa)')
              :c.destinations.length+' soquete(s) livre(s) da cor no gear — clique pra escolher onde colocar')
            :'Sem soquete válido no gear — vai pro inventário'}</p>}
        </button>))}
    </Overlay>}
    {event?.type==='levelup'&&pickDest&&<Overlay title={pickDest.name}
      sub={pickDest.gemKind==='support'
        ?'Escolha onde colocar — afeta as ativas ligadas; sem ativa no grupo fica inerte (só pra melhorar quality), igual ao PoE'
        :'Escolha em qual item/soquete colocar — suporte já ligado no grupo passa a afetá-la'}>
      <div className="w-full flex items-center justify-center gap-3">
{pickDest.img&&<img src={pickDest.img} alt="" onMouseMove={e=>setGemTip({x:e.clientX,y:e.clientY,gem:{name:pickDest.name,gemKind:pickDest.gemKind,quality:0}})} onMouseLeave={()=>setGemTip(null)} onError={e=>{e.currentTarget.style.display='none';}} className="h-14 w-14 object-contain cursor-help"/>}
        <p className="text-sm text-muted max-w-[520px] text-left">{pickDest.desc}</p></div>
      {(()=>{ // agrupado por ITEM: arte + overlay soquetes/gemas/links, destino clicável no soquete
        const byItem=new Map();
        for(const d of pickDest.destinations||[]){
          if(!byItem.has(d.slot))byItem.set(d.slot,[]);
          byItem.get(d.slot).push(d);}
        return [...byItem.values()].map(ds=>{const d0=ds[0];return (
        <div key={d0.slot} className="poe-panel w-[300px] p-4 text-left">
          <h3 style={{color:RARITY_HEX[d0.item.rarity]||'#f3d9a4'}}>{d0.itemName} <span className="text-muted text-xs">({d0.slotLabel})</span></h3>
          <div className={`relative mx-auto my-2 w-[150px] h-[150px] border-2 ${rarityBorder(d0.item.rarity)} bg-[radial-gradient(ellipse_at_50%_40%,#161b24,#05070b_80%)]`}>
            <ItemIcon item={d0.item} className="absolute inset-0 opacity-90 pointer-events-none"/>
            <span className="absolute inset-0 flex items-center justify-center">
              <SocketOverlay item={d0.item} size={38} gemColorOf={g=>gemColor(g.name)}
                renderSocket={(idx,visual,style)=>{
                  const dest=ds.find(d=>d.socketIndex===idx);
                  const gem=d0.item.gems[idx];
                  if(!dest)return <span key={idx} style={style}
                    title={gem?gem.name+(gem.quality?` q${gem.quality}%`:''):'soquete '+d0.item.sockets[idx]+' (não serve pra esta gema)'}
                    className="opacity-80">{visual}</span>;
                  return <button key={idx} style={style}
                    title={`Colocar ${pickDest.name} aqui — soquete ${idx+1} ${dest.socketColor}, grupo de ${dest.groupSize} ligado(s)`}
                    onClick={()=>{R.chooseLevel(pickDest,{slot:dest.slot,socketIndex:dest.socketIndex});setPickDest(null);setEvent(null);}}
                    className="rounded-full cursor-pointer animate-pulse hover:scale-110 transition-transform outline outline-2 outline-gold-300 outline-offset-1 shadow-[0_0_14px_rgba(243,210,122,.85)]">
                    {visual}</button>;}}/>
            </span>
          </div>
          <p className="text-xs text-center text-gold-200">Clique no soquete dourado pulsante pra colocar aqui</p>
          {ds.map((d,i)=>(<div key={i} className="text-sm mt-2 border-t border-white/5 pt-1.5">
            <p className="text-muted"><span className="inline-block w-3 h-3 rounded-full border border-gold-500 align-middle mr-1"
              style={{background:{red:'#c0392b',green:'#27ae60',blue:'#2471a3',white:'#ecf0f1'}[d.socketColor]||'#888'}}/>
            Soquete {d.socketIndex+1} · grupo de {d.groupSize} ligado(s)</p>
            <p>Ativas no grupo: <b className="text-parchment">{d.groupActives.join(', ')||'nenhuma ainda'}</b></p>
            {d.groupSupports.length>0&&<p className="text-muted">Suportes no grupo: {d.groupSupports.join(', ')}</p>}
            {pickDest.gemKind==='support'&&<p className="text-gold-200">{d.affected.length?'Vai afetar: '+d.affected.join(', '):'Inerte aqui por enquanto — sem ativa ligada (pode, igual ao PoE)'}</p>}
            {pickDest.gemKind==='active'&&d.groupSupports.length>0&&<p className="text-gold-200">Recebe o efeito de: {d.groupSupports.join(', ')}</p>}
          </div>))}
        </div>);});})()}
      {!pickDest.destinations?.length&&<p className="text-muted w-full text-center">Nenhum destino válido no gear atual.</p>}
      <div className="w-full flex gap-3 justify-center">
        <PoeButton onClick={()=>{R.chooseLevel(pickDest,'inventory');setPickDest(null);setEvent(null);}}>Guardar no inventário</PoeButton>
        <PoeButton onClick={()=>setPickDest(null)}>← Voltar às escolhas</PoeButton>
      </div>
    </Overlay>}
    {event?.type==='boss'&&<Overlay title="CHEFE DERROTADO ☠"
      sub={`${event.bossName||'Chefe'} caiu! XP de personagem até aqui: ${(event.runCharXP||0).toLocaleString('pt-BR')} · score ${event.runScore.toLocaleString('pt-BR')} · nível ${event.level} (${event.pct}% pro próximo)${event.curse?' · '+event.curse:''}`}>
      <button onClick={()=>{setEvent(null);R.bossEnd();}} className="poe-panel w-[280px] p-5 text-center hover:!border-gold-400">
        <div className="text-4xl">🏠</div><h3 className="text-gold-300 mt-1">Bancar 100%</h3>
        <p className="text-sm text-muted mt-1">Leva o XP inteiro e volta seguro — o loot já caiu no seu inventário.</p></button>
      <button onClick={()=>{setEvent(null);R.bossContinue();}} className="poe-panel w-[280px] p-5 text-center hover:!border-gold-400">
        <div className="text-4xl">🔥</div><h3 className="text-gold-300 mt-1">Arriscar por mais</h3>
        <p className="text-sm text-muted mt-1">Profundidade {event.depth+2}: score +40%, outro chefe em ~2 min. Morrer perde 50% da XP da run e {event.penalty.toLocaleString('pt-BR')} de XP (10%, sem descer de nível).</p></button>
    </Overlay>}
    {event?.type==='delveNode'&&<Overlay title="⛏ NÓ COMPLETO ⛏"
      sub={`${event.nodeName} da profundidade ${event.depth} aberto! XP de personagem até aqui: ${(event.runCharXP||0).toLocaleString('pt-BR')} · score ${event.runScore.toLocaleString('pt-BR')} · nível ${event.level} (${event.pct}% pro próximo). O loot do baú já caiu no inventário ao catar.`}>
      <button onClick={()=>{setEvent(null);R.mineBank();}} className="poe-panel w-[280px] p-5 text-center hover:!border-[#7fd8ff]">
        <div className="text-4xl">🏠</div><h3 className="text-gold-300 mt-1">Bancar 100% e subir</h3>
        <p className="text-sm text-muted mt-1">Volta seguro com o XP inteiro. A prof. {event.depth+1} fica desbloqueada.</p></button>
      <button disabled={!event.canContinue}
        onClick={()=>{if(R.mineContinue())setEvent(null);}}
        className={`poe-panel w-[280px] p-5 text-center ${event.canContinue?'hover:!border-[#7fd8ff]':'opacity-55'}`}>
        <div className="text-4xl">⛏</div><h3 className="text-gold-300 mt-1">Descer pra prof. {event.depth+1}</h3>
        <p className="text-sm text-muted mt-1">Custa {event.nextCost} enxofre (você tem {event.sulphite}). Monstros mais fortes, baú melhor — morrer perde 50% da XP da run. Loot não catado fica pra trás.</p></button>
    </Overlay>}
    {event?.type==='sanctumChoice'&&<Overlay title={event.checkpoint?'🏛 CHECKPOINT — ANDAR '+(event.floor-1)+' LIMPO 🏛':'🏛 ESCOLHA O CAMINHO 🏛'}
      sub={`Andar ${event.floor}/${event.floors} · próxima sala ${event.roomIdx+1}/${event.roomsPerFloor} · resolve ${event.resolve}/${event.resolveMax} · aureu ${event.aureu} · pendente: ${event.pending}. ${event.canExit?'Você pode SAIR bancando tudo agora, ou arriscar o próximo andar por mais.':'A recompensa só banca no checkpoint (fim do andar) ou matando Lycia — resolve zerado perde o pendente.'}`}>
      {event.offers.map(o=>(
        <button key={o.id} onClick={()=>{if(R.sanctumChoose(o.id))setEvent(null);}}
          className="poe-panel w-[260px] p-5 text-center hover:!border-white"
          style={{borderColor:o.color}}>
          <div className="text-4xl">{o.icon}</div>
          <h3 className="mt-1" style={{color:o.color}}>{o.name}</h3>
          <p className="text-sm text-muted mt-1">{o.desc}</p>
          <p className="text-xs text-gold-200 mt-2">Recompensa pendente: {o.rewardLabel}
            {o.quota?' · quota '+o.quota:''}{o.aureu?' · +'+o.aureu+' aureu':''}</p>
        </button>))}
      {event.canExit&&<div className="w-full flex gap-3 justify-center">
        <PoeButton big onClick={()=>{if(R.sanctumExit())setEvent(null);}}>
          🏠 Sair no checkpoint e bancar ({event.pending})</PoeButton>
      </div>}
    </Overlay>}
    {event?.type==='sanctumBoon'&&<Overlay title="✦ ALTAR DE BÊNÇÃO ✦"
      sub={`Escolha 1 bênção pra esta visita ao sanctum. Resolve ${event.resolve}/${event.resolveMax}.`}>
      {event.offers.map(b=>(
        <button key={b.id} onClick={()=>{if(R.sanctumBoonChoose(b.id))setEvent(null);}}
          className="poe-panel w-[260px] p-5 text-center hover:!border-white"
          style={{borderColor:b.color}}>
          <div className="text-4xl">{b.icon}</div>
          <h3 className="mt-1" style={{color:b.color}}>{b.name}</h3>
          <p className="text-sm text-muted mt-1">{b.desc}</p>
        </button>))}
    </Overlay>}
    {event?.type==='sanctumMerchant'&&<Overlay title="🪙 MERCADOR DO SANCTUM 🪙"
      sub={`Aureu: ${event.aureu} · resolve ${event.resolve}/${event.resolveMax} · pendente: ${event.pending}. Relíquia e baú comprados ficam pendentes até bancar.`}>
      {event.offers.map(o=>(
        <div key={o.id} className="poe-panel w-[250px] p-4 text-center">
          <div className="text-4xl">{o.icon}</div>
          <h3 className="text-gold-300 mt-1">{o.label}</h3>
          <button disabled={!o.afford} onClick={()=>R.sanctumMerchantBuy(o.id)}
            className={`mt-3 border px-3 py-1.5 text-sm ${o.afford?'border-gold-400 text-gold-100 bg-bronze-900/80 hover:!border-white':'border-gold-900 text-muted opacity-55'}`}>
            🪙 {o.price} aureu</button>
        </div>))}
      <div className="w-full flex gap-3 justify-center">
        <PoeButton big onClick={()=>{if(R.sanctumMerchantLeave())setEvent(null);}}>
          Seguir o caminho →</PoeButton>
      </div>
    </Overlay>}
    {event?.type==='modeComplete'&&<Overlay title={event.title}
      sub={`${event.sub} XP de personagem até aqui: ${(event.runCharXP||0).toLocaleString('pt-BR')} · score ${event.runScore.toLocaleString('pt-BR')} · nível ${event.level} (${event.pct}% pro próximo).`}>
      <button onClick={()=>{setEvent(null);if(event.kind==='temple')R.templeBank();else if(event.kind==='sanctum')R.sanctumBank();else R.heistBank();}}
        className="poe-panel w-[300px] p-5 text-center hover:!border-gold-400">
        <div className="text-4xl">🏠</div><h3 className="text-gold-300 mt-1">Bancar 100% e voltar</h3>
        <p className="text-sm text-muted mt-1">Leva o XP inteiro e volta seguro — o loot já caiu no seu inventário.</p></button>
    </Overlay>}
    {event?.type==='ritual'&&<Overlay title="🕯 RECOMPENSAS DO RITUAL 🕯"
      sub={`Tributo: ${event.tribute} · ${event.kills} mortes dentro do círculo. Compre quantas couberem — tributo não gasto se perde ao fechar. Adiar guarda a recompensa pro próximo Ritual, mais barata (persiste entre runs).`}>
      {event.rewards.map(r=>(
        <div key={r.id} className={`poe-panel w-[250px] p-4 text-center ${r.bought?'opacity-45':''} ${r.deferred?'!border-[#ff9a7a]':''}`}>
          <div className="text-4xl">{r.icon}</div>
          {r.deferred&&<div className="text-[11px] text-[#ff9a7a] mt-1">ADIADA da run anterior — desconto aplicado</div>}
          <h3 className="text-gold-300 mt-1">{r.label}</h3>
          <p className="text-sm text-muted mt-1">{r.bought?'Comprada — já está no inventário.':r.deferredNow?'Adiada pro próximo Ritual.':'Vai pro inventário ao comprar.'}</p>
          {!r.bought&&<div className="flex gap-2 justify-center mt-3">
            <button disabled={event.tribute<r.price} onClick={()=>R.ritualBuy(r.id)}
              className={`border px-3 py-1.5 text-sm ${event.tribute<r.price?'border-gold-900 text-muted opacity-55':'border-gold-400 text-gold-100 bg-bronze-900/80'}`}>
              🕯 {r.price} tributo</button>
            {!r.deferredNow&&<button onClick={()=>R.ritualDefer(r.id)}
              title="Guarda esta recompensa pro próximo Ritual (volta mais barata), como no PoE"
              className="border border-[#ff9a7a] text-[#ff9a7a] px-3 py-1.5 text-sm bg-black/50">Adiar</button>}
          </div>}
        </div>))}
      <div className="w-full flex gap-3 justify-center flex-wrap">
        <button disabled={event.tribute<event.rerollCost} onClick={()=>R.ritualReroll()}
          className={`border px-4 py-2 text-sm ${event.tribute<event.rerollCost?'border-gold-900 text-muted opacity-55':'border-gold-500 text-gold-200 bg-black/60'}`}>
          🎲 Rerrolar recompensas ({event.rerollCost} tributo)</button>
        <PoeButton big onClick={()=>{setEvent(null);R.ritualClose();}}>Fechar e voltar pra luta</PoeButton>
      </div>
    </Overlay>}
    {event?.type==='metamorph'&&<Overlay title="🧪 TANQUE DE TANE — MONTE O METAMORPH 🧪"
      sub={`Escolha ${event.min}–${event.max} partes (cada uma é consumida). Cada parte dá um mod de perigo e uma recompensa ao matar. Selecionadas: ${event.selected.length} · vida ×${event.fx.hpMul} · dano ×${event.fx.dmgMul} · velocidade ×${event.fx.speedMul}${event.fx.regenPct?' · regenera '+event.fx.regenPct+'%/s':''}${event.fx.crit?' · crítico '+event.fx.crit+'%':''}`}>
      {event.parts.map(p=>{const on=event.selected.includes(p.id);
        return <button key={p.id} disabled={!on&&p.have<1} onClick={()=>R.metamorphToggle(p.id)}
          className={`poe-panel w-[210px] p-4 text-center ${on?'!border-[#7fe08a] brightness-125':p.have<1?'opacity-45':''}`}>
          <div className="text-4xl">{p.icon}</div>
          <h3 className="mt-1" style={{color:p.color}}>{p.name} <span className="text-muted text-xs">×{p.have}</span></h3>
          <p className="text-sm text-muted mt-1">{p.desc}</p>
          <p className="text-xs text-gold-200 mt-2">Recompensa: {p.rewardLabel}</p>
          <p className="text-xs mt-1" style={{color:on?'#a8e6a1':'#9a8a68'}}>{on?'✓ no tanque — clique pra tirar':p.have<1?'sem parte (elite dropa)':'clique pra colocar'}</p>
        </button>;})}
      <div className="w-full flex gap-3 justify-center flex-wrap">
        <PoeButton big disabled={event.selected.length<event.min}
          onClick={()=>{setEvent(null);R.metamorphBuild();}}>
          🧪 Despertar o Metamorph ({event.selected.length}/{event.max} partes)</PoeButton>
        <PoeButton onClick={()=>{setEvent(null);R.metamorphClose();}}>Fechar tanque</PoeButton>
      </div>
    </Overlay>}
    {event?.type==='ultimatum'&&<Overlay title="🔺 ULTIMATO 🔺"
      sub={`Rodada ${event.round} completa! Acumulado: ${event.accumulated.map(r=>r.icon+' '+r.label).join(' · ')}. Escolha 1 modificador ruim pra rodada ${event.round+1} (recompensa: ${event.nextReward.icon} ${event.nextReward.label}) — ou saia agora com o acumulado. Falhar ou morrer perde tudo.`}>
      {event.offers.map(m=>(
        <button key={m.id} onClick={()=>{setEvent(null);R.ultimatumChoose(m.id);}}
          className="poe-panel w-[250px] p-5 text-center hover:!border-[#ff3c5a]">
          <div className="text-4xl">{m.icon}</div>
          <h3 className="text-[#ff8aa0] mt-1">{m.name}</h3>
          <p className="text-sm text-muted mt-1">{m.desc}</p>
          <p className="text-xs text-gold-200 mt-2">Aceitar e lutar a rodada {event.round+1}</p>
        </button>))}
      <div className="w-full flex gap-3 justify-center">
        <PoeButton big onClick={()=>{setEvent(null);R.ultimatumExit();}}>
          🏃 Sair com o acumulado ({event.accumulated.length} recompensa(s))</PoeButton>
      </div>
    </Overlay>}
    {event?.type==='end'&&!event.alive&&<div className="absolute inset-0 z-30 pointer-events-none"
      style={{background:'radial-gradient(ellipse at center, rgba(60,0,0,.25) 0%, rgba(20,0,0,.88) 78%, #000 100%)'}}>
      <div className="absolute top-[13%] left-0 right-0 text-center">
        <div className="text-[13px] tracking-[.55em] text-[#a8905e]">PATH OF SURVIVOR</div>
        <h2 className="text-[#c0392b] text-6xl lg:text-7xl font-bold tracking-[.18em] mt-2"
          style={{textShadow:'0 0 34px rgba(192,57,43,.75), 0 4px 0 #2a0505'}}>VOCÊ MORREU</h2>
        <p className="text-[#cbbd97] mt-3 text-sm">“You have died” — {event.runLabel||''} · sobreviveu {fmtT(event.time)} · {event.kills} abates</p>
        <p className="text-[#e8a49a] mt-1 text-sm">Bancou +{event.banked.toLocaleString('pt-BR')} XP (50%){event.lost?` · perdeu ${event.lost.toLocaleString('pt-BR')}`:''}{event.penalty?` · punição −${event.penalty.toLocaleString('pt-BR')} XP (10%, sem descer de nível)`:''}</p>
      </div>
    </div>}
    {event?.type==='end'&&<div className={event.alive?'':'mt-[190px]'}><Overlay title={event.alive?'VOCÊ VOLTOU AO ESCONDERIJO':'VOCÊ CAIU'}
      sub={`Sobreviveu ${fmtT(event.time)} · ${event.runLabel||('tier '+event.runTier)} · ${event.kills} abates · ${event.bossesKilled} chefe(s) — ${(event.runCharXP||0).toLocaleString('pt-BR')} XP de personagem (score ${event.runScore.toLocaleString('pt-BR')}) → bancou +${event.banked.toLocaleString('pt-BR')}${event.lost?` · perdeu ${event.lost.toLocaleString('pt-BR')}`:''}${event.penalty?` · punição −${event.penalty.toLocaleString('pt-BR')} XP`:''} · nível ${event.level}${event.unlockMsg?' · '+event.unlockMsg:''}`}>
      <div className="w-full text-center">
        <h3 className="text-gold-300">Gemas pegas na run já estão no seu inventário</h3>
        <p className="text-muted text-sm">Arraste pro soquete do item no inventário. Soquetadas no gear ({event.loadout.length}): {event.loadout.join(', ')||'nenhuma'}</p>
      </div>
      {event.candidates.map(c=>(
        <button key={c.name} onClick={()=>{const m=R.doCarry(c.name);onExit(m);}}
          className="poe-panel w-[240px] p-5 text-center hover:!border-gold-400">
          <img src="/sprites/orb-chromatic.webp" alt="" className="h-12 mx-auto"/><div className="text-muted text-xs">{c.tags.join(', ')}</div>
          <h3 className="text-gold-300">{c.name}</h3>
          <p className="text-sm text-muted">nível {c.level}{c.quality?` · quality ${c.quality}%`:''}{c.already?' — já soquetada.':' — no inventário.'}</p>
        </button>))}
      {!event.candidates.length&&<p className="text-muted w-full text-center">Você não pegou nenhuma ativa nova nesta run.</p>}
      {event.labEnchant&&<div className="w-full text-center border border-gold-700 bg-black/50 p-3">
        <h3 className="text-gold-300">✦ ALTAR DE ENCANTAMENTO DO LABIRINTO</h3>
        <p className="text-muted text-sm mt-1">1 uso: encante o elmo, as luvas ou as botas equipadas (substitui o encantamento anterior da peça). Se sair sem usar, fica pendente no inventário.</p>
        <div className="flex gap-2 justify-center flex-wrap mt-2">
          {event.labEnchant.targets.map(t=>(
            <PoeButton key={t.slot} disabled={!t.name} onClick={e=>{
              const r=R.labEnchantUse(t.slot);
              e.currentTarget.textContent=r.msg;
              if(r.ok)setEvent({...event,labEnchant:null,enchantMsg:r.msg});}}>
              {t.label}: {t.name||'(vazio)'}{t.current?` · atual: ${t.current}`:''}</PoeButton>))}
        </div></div>}
      {event.enchantMsg&&<p className="w-full text-center text-[#7fd8ff]">{event.enchantMsg}</p>}
      {(event.ascChoice||event.ascChange)&&<div className="w-full text-center">
        <PoeButton big className="!border-gold-300 shadow-glow" onClick={()=>onExit('__ascendancy__')}>
          ✦ {event.ascChoice?'ALTAR DE IZARO — ESCOLHER ASCENDÊNCIA':'ALTAR DE IZARO — TROCAR ASCENDÊNCIA'}</PoeButton>
        <p className="text-muted text-sm mt-1">Como no jogo: a escolha é no altar, ao fim do labirinto. Depois, aloque pelo medalhão no centro da árvore de passivas.</p></div>}
      <div className="w-full text-center"><PoeButton onClick={()=>onExit()}>Voltar ao esconderijo</PoeButton></div>
    </Overlay></div>}
    <GemTooltip tip={gemTip}/>
  </div>;
}
function Overlay({title,sub,children}){
  return <div className="absolute inset-0 bg-black/80 flex p-4 overflow-y-auto z-20">
    <div className="poe-panel m-auto px-8 py-6 flex flex-col items-center gap-4 max-w-[940px]">
    <h2 className="text-gold-300 tracking-[.2em] text-2xl text-center">{title}</h2>
    {sub&&<p className="text-muted text-center max-w-[720px]">{sub}</p>}
    <div className="flex gap-4 justify-center flex-wrap">{children}</div>
    </div>
  </div>;
}
