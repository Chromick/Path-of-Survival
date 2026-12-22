import React,{useState} from 'react';
import {Plaque,PoeButton,ClassIcon,SocketGrid} from '../components/ui.jsx';
import * as E from '../engine/engine.js';
const POS={weapon:'1/1/3/2',swapL:'1/2/2/3',helmet:'1/3/2/4',amulet:'1/4/2/5',swapR:'1/5/2/6',offhand:'1/6/3/7',
 ring1:'2/2/3/3',armor:'2/3/4/4',ring2:'2/4/3/5',gloves:'3/1/4/3',belt:'4/3/5/5',boots:'3/5/4/7'};
const RARITY_BORDER={normal:'border-[#8a743f]',magic:'border-[#3a5a9e]',rare:'border-gold-600',unique:'border-[#b8641e]'};
export default function Hideout({save,ch,onBack,refresh}){
  const [tab,setTab]=useState('Currency');
  const [sel,setSel]=useState(null);       // {item,where}
  const [currency,setCurrency]=useState(null);
  const [msg,setMsg]=useState('');const [tip,setTip]=useState(null);
  const act=(fn)=>{fn();E.persist();refresh();};
  const equip=()=>act(()=>{const it=sel.item;const old=ch.gear[it.slot];
    ch.inventory=ch.inventory.filter(i=>i!==it);if(old)ch.inventory.push(old);ch.gear[it.slot]=it;setSel(null);});
  const unequip=()=>act(()=>{ch.inventory.push(sel.item);ch.gear[sel.item.slot]=null;setSel(null);});
  const apply=()=>act(()=>{const r=E.applyCurrency(currency,sel.item);setMsg(r);});
  const dollSlot=(slot)=>{
    const it=ch.gear[slot];const group=ch.loadout.find(g=>g.piece===slot);
    return <div key={slot} onClick={()=>it&&setSel({item:it,where:'gear'})} onMouseMove={e=>it&&setTip({x:e.clientX,y:e.clientY,item:it})} onMouseLeave={()=>setTip(null)}
      className={`relative flex flex-col items-center justify-center overflow-hidden cursor-pointer border-2 bg-gradient-to-b from-[#33240f] to-[#171008] ${it?RARITY_BORDER[it.rarity]:'border-gold-600'}`}
      style={{gridArea:POS[slot]}} title={E.SLOT_LABEL[slot]+(it?' — '+E.itemTitle(it):' (vazio)')}>
      <small className="absolute top-0.5 left-0.5 right-0.5 text-[8px] tracking-wide text-gold-300 bg-black/55 text-center uppercase">{E.SLOT_LABEL[slot]}</small>
      <img src={`/sprites/item-${it&&/Arco/.test(it.base||'')?'bow':it&&/Varinha|Cetro/.test(it.base||'')?'wand':slot}.webp`} alt="" className={`h-[84px] mt-1 object-contain ${it?'':'opacity-25 grayscale'}`}/>
      {it&&<span className="absolute left-1/2 top-[54%] -translate-x-1/2 -translate-y-1/2"><SocketGrid item={it} group={group} zoom={0.78}/></span>}
      {it&&<span className={`absolute bottom-0.5 left-0 right-0 text-center text-[10px] truncate px-1 ${it.rarity==='rare'?'text-rarity-rare':it.rarity==='magic'?'text-rarity-magic':it.rarity==='unique'?'text-rarity-unique':'text-parchment'}`}>{E.itemTitle(it)}</span>}
    </div>;};
  const currencies=E.CURRENCIES.filter(c=>tab==='Currency'?['basic','shard','harbinger'].includes(c[1])
    :tab==='Essence'?c[1]==='essence':tab==='Delve'?c[1]==='delve':tab==='Blight'?c[1]==='blight'
    :tab==='Ultimatum'?c[1]==='ultimatum':tab==='Delirium'?c[1]==='delirium':tab==='Fragment'?['breach','legion','incursion','ritual','expedition','endgame'].includes(c[1]):false);
  return <div className="fixed inset-0 overflow-y-auto bg-[linear-gradient(rgba(4,5,9,.85),rgba(4,5,9,.96)),url(/login-bg.webp)] bg-cover p-4">
    <h2 className="text-center tracking-[.25em] text-gold-300 text-xl mb-3">ESCONDERIJO — BAÚ E INVENTÁRIO</h2>
    <div className="flex gap-4 items-start max-w-[1280px] mx-auto flex-wrap pb-20 lg:scale-[.92] lg:origin-top">
      {/* BAÚ */}
      <div className="poe-panel flex-1 min-w-[340px] p-3">
        <div className="flex flex-wrap gap-1 mb-3">
          {E.STASH_TABS.map(([name])=>(
            <button key={name} onClick={()=>setTab(name)}
              className={`px-2.5 py-1 text-[12.5px] border ${tab===name?'border-gold-400 bg-bronze-700 text-gold-100':'border-gold-800 bg-black/50 text-[#cbbd97]'}`}>{({Premium:'Premium','Premium Quad':'Premium Quad',Currency:'Moedas',Essence:'Essências',Divination:'Divinação',Map:'Mapas',Fragment:'Fragmentos',Unique:'Únicos',Delve:'Delve',Blight:'Praga',Ultimatum:'Ultimato',Delirium:'Delírio',Gem:'Gemas',Flask:'Frascos',"Merchant's":'Mercador'})[name]||name}</button>))}
        </div>
        {currencies.length>0
          ?<div className="grid grid-cols-6 gap-1 max-h-[52vh] overflow-y-auto pr-1">
            {currencies.map(([name,,effect])=>{const n=E.curCount(name);return (
              <button key={name} title={effect} onClick={()=>setCurrency(name)}
                className={`relative aspect-square border ${currency===name?'border-gold-400 bg-bronze-900/70':'border-white/10 bg-black/40'} ${n?'':'opacity-45'}`}>
                <img src={`/sprites/cur/${name.toLowerCase().replace(/'/g,'').replace(/ /g,'-')}.png`} onError={e=>{e.currentTarget.src='/sprites/orb-chaos.webp';}} alt="" className="h-full w-full object-contain p-1"/><span className="absolute bottom-0 right-1 text-[11px] text-gold-100 drop-shadow">{n}</span>
              </button>);})}
          </div>
          :<p className="text-muted text-sm">{tab==='Map'?`Mapas guardados: ${save.shared.maps.map(m=>'Tier '+m.tier).join(', ')||'nenhum'}`
            :tab==='Gem'?`${E.ACTIVES.length} ativas · ${E.SUPPORTS.length} suportes no catálogo`
            :tab==='Unique'?`Únicos encontrados: ${save.shared.uniques.join(', ')||'nenhum ainda'}`
            :tab==='Divination'?`Cartas do Destino: ${save.shared.cards||0}`
            :'Aba especial liberada — conteúdo chega com o saque das runs.'}</p>}
        {currency&&<p className="text-sm mt-2"><span className="text-gold-300">{currency}</span> ×{E.curCount(currency)}
          <span className="text-muted"> — selecione um item e clique em Aplicar.</span></p>}
      </div>
      {/* INVENTÁRIO / BONeco */}
      <div className="poe-panel flex-1 min-w-[380px] p-3">
        <div className="flex items-center justify-between gap-2 mb-2">
          <Plaque className="!text-[15px]">INVENTÁRIO</Plaque>
          <span className="text-[#cbbd97] tracking-wide2 text-[13px] border border-gold-800 bg-[#1c1206] px-3 py-1">COSMÉTICOS</span>
        </div>
        <p className="text-center text-sm mb-1"><ClassIcon cls={ch.cls} asc={ch.asc} size={36}/> {ch.name} · {ch.cls} nível {ch.level}</p>
        <div className="grid gap-[5px] p-3 border-2 border-gold-800 rounded-[10px] bg-[radial-gradient(ellipse_at_50%_30%,#33240f,#171008_75%)] shadow-[inset_0_0_34px_rgba(0,0,0,.75)]"
          style={{gridTemplateColumns:'1.15fr .72fr 1.15fr .72fr .72fr 1.15fr',gridTemplateRows:'76px 50px 76px 40px'}}>
          <div className="flex items-center justify-center border border-gold-800 bg-black/50 text-gold-400" style={{gridArea:POS.swapL}}>I</div>
          <div className="flex items-center justify-center border border-gold-800 bg-black/50 text-gold-400" style={{gridArea:POS.swapR}}>II</div>
          {['weapon','helmet','amulet','offhand','ring1','armor','ring2','gloves','belt','boots'].map(dollSlot)}
        </div>
        <div className="grid grid-cols-5 gap-[5px] mt-2">
          {ch.flasks.map((f,i)=>(
            <div key={i} title={`${f.name} — tecla ${i+1}`} className="text-center border-2 border-gold-700 rounded-b-[14px] bg-gradient-to-b from-[#1e1810]/90 to-black/95 py-1.5">
              <img src={`/sprites/flask-${['life','mana','quicksilver','granite','jade'][i]}.webp`} alt="" className="h-10 mx-auto object-contain"/><small className="text-muted">{i+1} · {f.charges}/{f.max}</small>
            </div>))}
        </div>
        <p className="text-gold-400 mt-2">{E.curCount('Chaos Orb')*10+E.curCount('Orb of Alchemy')*3} <span className="text-muted text-sm">ouro do esconderijo</span></p>
        <h3 className="mt-3 mb-1.5">Inventário</h3>
        <div className="grid grid-cols-12 gap-[3px]">
          {Array.from({length:60},(_,i)=>{const it=ch.inventory[i];return (
            <div key={i} onClick={()=>it&&setSel({item:it,where:'inventory'})} title={it?E.itemTitle(it):''}
              className={`relative aspect-square flex items-center justify-center border bg-[#171008]/90 text-lg ${it?'cursor-pointer border-gold-800':'border-white/5'}`}>
              {it&&<><img src={`/sprites/item-${it.slot}.webp`} alt="" className="h-8 mx-auto object-contain"/>
                {it.sockets?.length>0&&<span className="absolute left-0.5 bottom-0.5 flex gap-0.5">
                  {it.sockets.map((c,j)=><i key={j} className="block w-2 h-2 rounded-full border-2 bg-black/70"
                    style={{borderColor:{red:'#e04a3a',green:'#4ae06a',blue:'#4a9ae0',white:'#eee'}[c]}}/>)}</span>}</>}
            </div>);})}
        </div>
        <div className="border border-gold-800 bg-black/40 p-3 mt-3 text-sm min-h-[64px]"
          dangerouslySetInnerHTML={{__html:sel?`<b>${E.SLOT_LABEL[sel.item.slot]}</b><br/>${E.itemDesc(sel.item)}`
            :currency?`<span class="text-gold-300">${currency}</span> — selecione um item e clique em Aplicar.`
            :'<span class="text-muted">Clique num item ou numa currency. Craft: selecione a currency, selecione o item, clique em Aplicar.</span>'}}/>
        {msg&&<p className="text-gold-300 text-sm mt-1.5">{msg}</p>}
        <div className="flex gap-2 mt-2.5 flex-wrap">
          {currency&&sel&&<PoeButton onClick={apply}>Aplicar {currency}</PoeButton>}
          {sel?.where==='inventory'&&<PoeButton onClick={equip}>Equipar</PoeButton>}
          {sel?.where==='gear'&&<PoeButton onClick={unequip}>Desequipar</PoeButton>}
        </div>
      </div>
    </div>
    {tip&&<div className="fixed z-50 pointer-events-none w-[300px] poe-panel p-3 text-center"
      style={{left:Math.min(tip.x+16,innerWidth-320),top:Math.min(tip.y+16,innerHeight-220)}}
      dangerouslySetInnerHTML={{__html:`<div style="background:${tip.item.rarity==='rare'?'#3a2f0a':tip.item.rarity==='magic'?'#101a3a':'#222'};margin:-12px -12px 8px;padding:6px"><b class="text-gold-200">${E.itemTitle(tip.item)}</b></div>${E.itemDesc(tip.item)}`}}/>}
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20"><PoeButton big onClick={onBack}>← Voltar</PoeButton></div>
  </div>;
}
