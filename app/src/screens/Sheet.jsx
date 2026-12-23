import React,{useState} from 'react';
import {Plaque,PoeButton,gemImg,GemTooltip,ItemIcon} from '../components/ui.jsx';
import * as E from '../engine/engine.js';
import {characterSheet,skillTooltipLines} from '../engine/sheet.js';
import {LOOT_FILTERS,normalizeLootFilter} from '../engine/lootfilter.js';

/* S12: character sheet estilo PoE (tecla C no jogo original):
   Ofensa / Defesa / Diversos + DPS por skill soquetada (S13).
   Números da mesma fonte da run, no início dela (gema nv.1). */
const Section=({title,rows})=>(
  <section className="poe-panel p-4 text-left">
    <h3 className="text-gold-300 tracking-[.25em] text-sm border-b border-gold-900 pb-1.5 mb-2">{title}</h3>
    {rows.map(r=>(
      <div key={r.label} className="flex justify-between gap-3 py-[3px] border-b border-white/5 last:border-0"
        title={r.hint||undefined}>
        <span className="text-muted text-[13px]">{r.label}</span>
        <b className="text-parchment text-[13px] text-right">{r.value}</b>
      </div>))}
  </section>);

export default function Sheet({save,ch,refresh}){
  const [gemTip,setGemTip]=useState(null);const [buildCode,setBuildCode]=useState('');const [buildMsg,setBuildMsg]=useState(''); // S23
  if(!ch)return null;
  E.syncLoadout(ch);
  const sh=characterSheet(ch,save.shared);
  const filter=normalizeLootFilter(ch.lootFilter);
  const setFilter=id=>{ch.lootFilter=id;E.persist();refresh();};
  return <div className="fixed inset-0 overflow-y-auto bg-[linear-gradient(rgba(4,5,9,.86),rgba(4,5,9,.96)),url(/login-bg-v3.webp)] bg-cover text-center pt-20 pb-8 px-4">
    <Plaque>PERSONAGEM</Plaque>
    <h1 className="text-gold-200 text-3xl tracking-[.14em] mt-3">{ch.name}</h1>
    <p className="text-[#d8c9a3] tracking-[.2em] text-sm">
      NÍVEL {sh.level} · {(sh.asc||sh.cls).toUpperCase()}{sh.asc?' · '+sh.cls.toUpperCase():''}
      {' '}· XP {sh.xp.pct}% pro próximo nível · LIGA {E.leagueLabel(ch)}{ch.bandit?' · bandit: '+(E.BANDIT_MAP[ch.bandit]?.name||ch.bandit):''}</p>
    <p className="text-muted text-sm mt-1 max-w-[720px] mx-auto">
      Números do <b className="text-gold-300">início da run</b> (gema nv.1, quality definitiva,
      suportes ligados) — na run o nível da gema sobe e o DPS passa daqui.</p>

    <div className="max-w-[1180px] mx-auto mt-5 grid lg:grid-cols-3 gap-4 items-start">
      <Section title="⚔ OFENSA" rows={sh.offense}/>
      <Section title="🛡 DEFESA" rows={sh.defense}/>
      <div className="space-y-4">
        <Section title="✦ DIVERSOS" rows={sh.misc}/>
        <section className="poe-panel p-4 text-left">
          <h3 className="text-gold-300 tracking-[.25em] text-sm border-b border-gold-900 pb-1.5 mb-2">
            🔍 FILTRO DE LOOT</h3>
          <div className="flex flex-wrap gap-1.5">
            {LOOT_FILTERS.map(f=>(
              <PoeButton key={f.id} onClick={()=>setFilter(f.id)} title={f.desc}
                className={`!px-2.5 !py-1 text-[12px] ${filter===f.id?'!border-white':'opacity-65'}`}>
                {f.label}</PoeButton>))}
          </div>
          <p className="text-muted text-[12px] mt-2">
            {(LOOT_FILTERS.find(f=>f.id===filter)||{}).desc}
            {' '}Na run, a tecla <b className="text-gold-300">Z</b> alterna o preset.
            Escondido não desenha nem coleta; destacado ganha feixe alto e som.</p>
        </section>
      </div>
    </div>

    <div className="max-w-[1180px] mx-auto mt-4 poe-panel p-4 text-left">
      <h3 className="text-gold-300 tracking-[.25em] text-sm border-b border-gold-900 pb-1.5 mb-2">
        ◆ SKILLS SOQUETADAS — DPS POR SKILL</h3>
      {sh.skills.length?sh.skills.map((sk,i)=>{
        const group=ch.loadout[i];
        const tip=skillTooltipLines(ch,group);
        return <div key={sk.name+i} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0 flex-wrap">
          <img src={gemImg(sk.name,'active')} alt=""
            onMouseMove={e=>setGemTip({x:e.clientX,y:e.clientY,
              gem:{name:sk.name,gemKind:'active',quality:sk.quality},
              extra:tip.lines.join(' · ')})}
            onMouseLeave={()=>setGemTip(null)}
            onError={e=>{e.currentTarget.style.display='none';}}
            className="h-10 w-10 object-contain cursor-help"/>
          <div className="min-w-[180px] flex-1">
            <b className="text-gold-100">{sk.name}</b>
            <span className="text-muted text-[12px]"> · {sk.pieceLabel} · {sk.element}
              {sk.supports.length?' · '+sk.supports.length+' suporte(s)':''}</span>
            <div className="text-[12px] text-muted">{tip.lines.join(' · ')}</div>
          </div>
          <div className="text-right">
            <div className="text-gold-300 font-bold text-lg leading-none">
              {sk.dps>0?sk.dps.toLocaleString('pt-BR'):'—'}</div>
            <div className="text-[11px] text-muted">DPS</div>
          </div>
        </div>;})
      :<p className="text-muted text-sm">Nenhuma gema ativa soquetada no gear equipado.</p>}
      <p className="text-muted text-[12px] mt-2">
        DPS de alvo único (1 impacto por conjuração), com crítico médio.
        Conjuração automática cobra mana por cast (suporte encarece; aura reserva) — regen, leech e frasco decidem se a build sustenta.</p>
    </div>

    <div className="max-w-[1180px] mx-auto mt-4 poe-panel p-4 text-left">
      <h3 className="text-gold-300 tracking-[.25em] text-sm border-b border-gold-900 pb-1.5 mb-2">
        🎒 EQUIPAMENTO</h3>
      <div className="flex flex-wrap gap-2">
        {Object.entries(ch.gear||{}).filter(([,it])=>it).map(([slot,it])=>(
          <div key={slot} className="flex items-center gap-2 border border-gold-900 bg-black/40 px-2 py-1.5"
            title={E.itemTitle(it)}>
            <ItemIcon item={it} className="h-9 w-9 shrink-0"/>
            <div className="text-left">
              <div className={`text-[13px] leading-tight ${it.rarity==='unique'?'text-[#ff9a3c]':it.rarity==='rare'?'text-gold-200':it.rarity==='magic'?'text-[#7fb2ff]':'text-parchment'}`}>
                {it.identified?it.name:'Item não identificado'}</div>
              <div className="text-[11px] text-muted leading-tight">
                {E.SLOT_LABEL[slot]}{it.baseName&&it.baseName!==it.name?' · '+it.baseName:''}
                {it.implicit?' · implícito':''}</div>
            </div>
          </div>))}
      </div>
    </div>
    <div className="max-w-[1180px] mx-auto mt-4 poe-panel p-4 text-left">
      <h3 className="text-gold-300 tracking-[.25em] text-sm border-b border-gold-900 pb-1.5 mb-2">🧩 CÓDIGO DE BUILD (exportar/importar)</h3>
      <p className="text-muted text-[12px]">Exporta classe, passivas, bandit, gear com soquetes/links/gemas e frascos. Importar cria um personagem novo com a build (validado).</p>
      <textarea className="poe-input w-full mt-2 h-20 text-[12px]" value={buildCode}
        onChange={e=>setBuildCode(e.target.value)} placeholder="POSBUILD1.…"/>
      <div className="flex flex-wrap gap-1.5 mt-2">
        <PoeButton onClick={()=>{setBuildCode(E.exportBuildCode(ch));setBuildMsg('Código gerado — copie e compartilhe.');}}>Exportar esta build</PoeButton>
        <PoeButton onClick={()=>{const r=E.importBuildCode(buildCode);setBuildMsg(r.msg);
          if(r.ok){save.characters.push(r.ch);save.currentId=r.ch.id;E.persist();refresh();}}}>Importar como novo personagem</PoeButton>
      </div>
      {buildMsg&&<p className="text-gold-200 text-sm mt-2">{buildMsg}</p>}
    </div>
    <GemTooltip tip={gemTip}/>
  </div>;
}
