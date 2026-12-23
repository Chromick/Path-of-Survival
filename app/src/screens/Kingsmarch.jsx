import React,{useState} from 'react';
import {PoeButton,Plaque,rarityBorder} from '../components/ui.jsx';
import * as E from '../engine/engine.js';

/* 19A Kingsmarch — hub-cidade leve: 4 prédios melhoráveis
   (ferreiro/disenchant/barco/runesmith), ouro das runs e poeira do
   disenchant. Sem trabalhadores: o prédio é o serviço. */
export default function Kingsmarch({save,ch,onBack,refresh}){
  const [,force]=useState(0);
  const [msg,setMsg]=useState('');
  const [confirmId,setConfirmId]=useState(null);
  const [cargo,setCargo]=useState(500);
  if(!ch)return null;
  const k=E.normalizeKingsmarchState(ch.kingsmarch);
  const dust=E.currencyTotal(save.shared,ch,'Thaumaturgic Dust');
  const act=r=>{setMsg(r.msg||'');E.persist();force(x=>x+1);refresh&&refresh();};
  const section=(title,children)=>(
    <section className="min-w-0 border border-gold-900 bg-black/55 p-3 lg:p-4">
      <h2 className="text-gold-300 tracking-[.18em] text-sm lg:text-base text-center">{title}</h2>
      {children}
    </section>);
  const gearItems=Object.entries(ch.gear||{})
    .filter(([,it])=>it).map(([slot,it])=>({slot,it,where:'equipado'}));
  const invItems=(ch.inventory||[]).filter(e=>E.entryKind(e)==='item')
    .map(it=>({slot:it.slot,it,where:'inventário'}));
  const smithItems=[...gearItems,...invItems].filter(x=>E.smithCanWork(x.it));
  const shipLevel=k.buildings.ship,shipCap=E.shipCargoCap(shipLevel);
  const cargoOptions=[250,500,1000,2500,5000,10000,20000]
    .filter(v=>v<=shipCap);
  const weapon=ch.gear&&ch.gear.weapon;
  return <div className="fixed inset-0 h-[100dvh] overflow-y-auto bg-[linear-gradient(rgba(4,5,9,.76),rgba(4,5,9,.94)),url(/ground-act4.webp)] bg-cover bg-center">
    <div className="mx-auto w-full max-w-[1240px] px-3 lg:px-6 pt-[76px] pb-16">
      <header className="text-center">
        <Plaque>🏘 KINGSMARCH</Plaque>
        <p className="mt-2 text-muted text-sm max-w-[720px] mx-auto">
          A cidade dos settlers: <b className="text-gold-300">ouro</b> cai no fim de cada run
          (kills e chefes), <b className="text-[#c9a0ff]">Thaumaturgic Dust</b> sai do disenchant.
          Melhore os 4 prédios e use os serviços — o barco volta depois de algumas runs.</p>
        <p className="mt-2 text-[15px]">
          <span className="text-gold-200">🪙 Ouro <b>{k.gold.toLocaleString('pt-BR')}</b></span>
          <span className="text-[#c9a0ff]"> · ✨ Poeira <b>{dust.toLocaleString('pt-BR')}</b></span>
          <span className="text-muted"> · {ch.name} · nível {ch.level}</span>
          {k.ship&&<span className="text-[#7fd8ff]"> · ⛵ barco pra {E.SHIP_PORT_MAP[k.ship.port].name}
            {k.ship.runsLeft>0?' volta em '+k.ship.runsLeft+' run(s)':' ATRACOU — colete abaixo!'}</span>}
        </p>
        {msg&&<p className="mt-2 text-gold-200 text-sm max-w-[760px] mx-auto">{msg}</p>}
      </header>
      {!E.kingsmarchUnlocked(ch)
        ?<p className="text-muted text-center mt-8">🔒 Kingsmarch abre no Ato {E.KINGSMARCH_UNLOCK_ACT} (vença o Ato 3) — Johan funda a cidade e o ouro começa a cair.</p>
        :<>
      <div className="mt-4 grid sm:grid-cols-2 gap-3 lg:gap-4 items-start">
        {E.BUILDINGS.map(b=>{
          const level=k.buildings[b.id];
          const cost=E.buildingUpgradeCost(level);
          const afford=cost&&k.gold>=cost.gold&&dust>=cost.dust;
          return <div key={b.id} className="min-w-0 border bg-black/55 p-3"
            style={{borderColor:b.color}}>
            <div className="flex items-baseline justify-between gap-2 flex-wrap">
              <span style={{color:b.color}} className="text-[16px]">{b.icon} <b>{b.name}</b>
                <span className="text-gold-200"> nv.{level}/{E.BUILDING_MAX_LEVEL}</span></span>
              <span className="text-[12px] text-muted">{b.npc}</span>
            </div>
            <span className="flex gap-1 mt-1.5">{[1,2,3,4,5].map(i=>(
              <span key={i} className="h-[7px] flex-1 border border-gold-900"
                style={{background:i<=level?b.color:'rgba(0,0,0,.7)'}}/>))}</span>
            <p className="text-[13px] text-muted mt-1.5 break-words">{b.desc}</p>
            <p className="text-[13px] mt-1" style={{color:b.color}}>
              Agora: {E.buildingEffectText(b.id,level)}</p>
            {cost
              ?<button disabled={!afford}
                  title={afford?'Melhorar o prédio':'Falta ouro e/ou poeira'}
                  onClick={()=>act(E.upgradeBuilding(save.shared,ch,b.id))}
                  className={`mt-2 border px-3 py-1.5 text-sm ${afford?'border-gold-400 text-gold-100 bg-black/60 hover:!border-white':'border-gold-900 text-muted opacity-55'}`}>
                  ⬆ Melhorar pra nv.{level+1} — 🪙 {cost.gold.toLocaleString('pt-BR')}
                  {cost.dust?' + ✨ '+cost.dust.toLocaleString('pt-BR'):''}
                  <span className="block text-[12px] text-muted">{E.buildingEffectText(b.id,level+1)}</span>
                </button>
              :<p className="mt-2 text-[13px] text-[#7fe08a]">✓ nível máximo</p>}
          </div>;})}
      </div>
      <div className="mt-3 lg:mt-4 grid lg:grid-cols-2 gap-3 lg:gap-4 items-start">
        {section('⚒ FERREIRO — quality além dos 20%',<>
          <p className="text-muted text-sm mt-1 text-center break-words">
            +1% de quality por serviço, teto <b className="text-gold-200">{E.smithQualityCap(k.buildings.smith)}%</b> no
            nível {k.buildings.smith}. Arma: quality vira dano. Armadura: vira defesa base.</p>
          <div className="flex flex-col gap-1.5 mt-2.5 max-h-[300px] overflow-y-auto">
            {smithItems.map(({it,where},i)=>{
              const cap=E.smithQualityCap(k.buildings.smith);
              const q=Math.round(it.quality)||0;
              const cost=E.smithCost(it,k.buildings.smith);
              const can=q<cap&&k.gold>=cost;
              return <button key={(it.id||it.name)+i} disabled={!can}
                title={q>=cap?'No teto do ferreiro':'Serviço do ferreiro'}
                onClick={()=>act(E.smithWork(ch,it))}
                className={`min-w-0 border-2 px-3 py-2 text-left bg-black/55 ${rarityBorder(it.rarity)} ${can?'hover:!border-[#ff9a3c]':'opacity-55'}`}>
                <span className="text-parchment">⚒ <b>{it.name}</b></span>
                <span className="text-muted text-[13px]"> · {where} · quality {q}%/{cap}%</span>
                <span className="block text-[12px] text-gold-200">
                  {q>=cap?'teto atingido — melhore o ferreiro':'🪙 '+cost+' de ouro → quality '+(q+1)+'%'}</span>
              </button>;})}
            {!smithItems.length&&<p className="text-muted text-sm text-center">Nenhuma arma/armadura equipada ou no inventário.</p>}
          </div>
        </>)}
        {section('✨ DESENCANTADOR — item vira poeira',<>
          <p className="text-muted text-sm mt-1 text-center break-words">
            Quebra item do <b>inventário</b> em Thaumaturgic Dust (×{E.buildingEffectText('disenchant',k.buildings.disenchant).split('×')[1]}).
            Único rende muito mais. Clique duas vezes pra confirmar — não tem volta.</p>
          <div className="flex flex-col gap-1.5 mt-2.5 max-h-[300px] overflow-y-auto">
            {invItems.map(({it},i)=>{
              const preview=E.disenchantDust(it,k.buildings.disenchant,()=>0.5);
              const armed=confirmId===(it.id||it.name+i);
              return <button key={(it.id||it.name)+i}
                onClick={()=>{if(armed){setConfirmId(null);
                    act(E.disenchantItem(save.shared,ch,it));}
                  else setConfirmId(it.id||it.name+i);}}
                className={`min-w-0 border-2 px-3 py-2 text-left bg-black/55 ${armed?'!border-[#c9a0ff]':rarityBorder(it.rarity)+' hover:!border-[#c9a0ff]'}`}>
                <span className="text-parchment">✨ <b>{it.name}</b></span>
                <span className="text-muted text-[13px]"> · {it.rarity} · ilvl {it.ilvl||1}
                  {it.quality?' · quality '+it.quality+'%':''}{it.corrupted?' · corrompido':''}</span>
                <span className="block text-[12px] text-[#c9a0ff]">
                  {armed?'⚠ clique de novo pra quebrar de verdade':'≈ '+preview.toLocaleString('pt-BR')+' de poeira'}</span>
              </button>;})}
            {!invItems.length&&<p className="text-muted text-sm text-center">Inventário sem itens — cate loot nas runs e quebre o que não usar.</p>}
          </div>
        </>)}
        {section('⛵ PORTO — barco de comércio',<>
          {k.ship
            ?<div className="text-center mt-2">
              <p className="text-sm text-[#7fd8ff]">
                {E.SHIP_PORT_MAP[k.ship.port].icon} Barco pra <b>{E.SHIP_PORT_MAP[k.ship.port].name}</b> com
                carga de {k.ship.cargo.toLocaleString('pt-BR')} de ouro —{' '}
                {k.ship.runsLeft>0?'volta em '+k.ship.runsLeft+' run(s).':'atracou!'}</p>
              <PoeButton disabled={k.ship.runsLeft>0} className="mt-2.5"
                title={k.ship.runsLeft>0?'Jogue mais runs pra ele voltar':'Coletar ouro e loot'}
                onClick={()=>act(E.shipClaim(save.shared,ch))}>
                ⛵ Coletar o barco</PoeButton>
            </div>
            :<>
              <p className="text-muted text-sm mt-1 text-center break-words">
                Carga até <b className="text-gold-200">{shipCap.toLocaleString('pt-BR')}</b> de ouro
                (porto nv.{shipLevel}). O barco volta depois de algumas runs com ouro multiplicado + loot.</p>
              <div className="flex gap-1.5 justify-center flex-wrap mt-2.5">
                {cargoOptions.map(v=>(
                  <PoeButton key={v} disabled={k.gold<v}
                    onClick={()=>setCargo(v)}
                    className={cargo===v?'!border-white':'opacity-75'}>
                    🪙 {v.toLocaleString('pt-BR')}</PoeButton>))}
              </div>
              <div className="flex flex-col gap-1.5 mt-2.5">
                {E.SHIP_PORTS.map(port=>{
                  const plan=E.shipPlan(port.id,cargo,shipLevel);
                  const can=k.gold>=cargo;
                  return <button key={port.id} disabled={!can}
                    title={port.desc}
                    onClick={()=>act(E.shipSend(ch,port.id,cargo))}
                    className={`min-w-0 border-2 px-3 py-2 text-left bg-black/55 ${can?'hover:!border-white':'opacity-55'}`}
                    style={{borderColor:port.color}}>
                    <span style={{color:port.color}}>{port.icon} <b>{port.name}</b></span>
                    <span className="text-muted text-[13px]"> · volta em {plan.runs} run(s) · risco {Math.round(plan.risk*100)}%</span>
                    <span className="block text-[12px] text-muted break-words">{port.desc}</span>
                    <span className="block text-[12px] text-gold-200">
                      carga 🪙 {cargo.toLocaleString('pt-BR')} → retorno esperado ~{plan.expectedGold.toLocaleString('pt-BR')} + loot</span>
                  </button>;})}
              </div>
            </>}
        </>)}
        {section('ᚱ RUNESMITH — runa permanente na arma',<>
          <p className="text-muted text-sm mt-1 text-center break-words">
            {weapon?<>Arma equipada: <b className="text-parchment">{weapon.name}</b>
              {weapon.runeEnchant
                ?<span style={{color:weapon.runeEnchant.color}}> · {weapon.runeEnchant.icon} {weapon.runeEnchant.name} tier {weapon.runeEnchant.tier}: {weapon.runeEnchant.label}</span>
                :' · sem runa ainda'}</>
            :'Equipe uma arma primeiro.'}
            {' '}Runesmith nv.{k.buildings.runesmith} grava até o tier {E.runeTierUnlocked(k.buildings.runesmith)}.
            Re-encantar substitui a runa atual.</p>
          <div className="grid sm:grid-cols-2 gap-1.5 mt-2.5">
            {E.RUNE_ENCHANTS.map(rune=>[1,2,3].map(tier=>{
              const unlocked=tier<=E.runeTierUnlocked(k.buildings.runesmith);
              const cost=E.runeEnchantCost(tier);
              const afford=unlocked&&weapon&&k.gold>=cost.gold&&dust>=cost.dust;
              const current=weapon&&weapon.runeEnchant
                &&weapon.runeEnchant.id===rune.id&&weapon.runeEnchant.tier===tier;
              return <button key={rune.id+tier} disabled={!afford||current}
                title={!unlocked?'Melhore o runesmith pra gravar tier '+tier
                  :current?'Runa atual da arma':'Gravar na arma equipada'}
                onClick={()=>act(E.runeEnchantWeapon(save.shared,ch,rune.id,tier))}
                className={`min-w-0 border px-2.5 py-2 text-left text-[13px] bg-black/50 ${current?'!border-[#7fe0c8]':afford?'hover:!border-white':'border-gold-900 opacity-55'}`}
                style={afford||current?{borderColor:rune.color}:{}}>
                <span style={{color:rune.color}}>{rune.icon} <b>{rune.name}</b> tier {tier}</span>
                <span className="block text-[12px] text-muted break-words">
                  {unlocked?'✨ '+cost.dust.toLocaleString('pt-BR')+' poeira + 🪙 '+cost.gold+' ouro'
                    :'🔒 runesmith nv.'+(tier===2?3:5)}
                  {current?' · atual':''}</span>
              </button>;}))}
          </div>
        </>)}
      </div>
      <p className="text-center text-[12px] text-muted mt-4">
        Estatísticas da cidade: {k.stats.disenchanted} disenchant(s) · {k.stats.shipsClaimed}/{k.stats.shipsSent} barco(s) coletado(s)
        {' '}· {k.stats.enchants} runa(s) gravada(s) · {k.stats.smithUses} serviço(s) de ferreiro · {k.stats.upgrades} melhoria(s) de prédio.
      </p>
      </>}
      <div className="text-center mt-5">
        <PoeButton onClick={onBack}>← Voltar ao personagem</PoeButton>
      </div>
    </div>
  </div>;
}
