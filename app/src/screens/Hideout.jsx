import React,{useState} from 'react';
import {Plaque,PoeButton,SocketGrid} from '../components/ui.jsx';
import * as E from '../engine/engine.js';
// Doll na grade da ref-inventario (8x6): arma/offhand 2x4 laterais, I/II internos
// no topo, elmo 2x2, armadura 2x3, amuleto/anel direita, anel esquerda,
// luvas 2x2, cinto 2x1, botas 2x2.
const POS={weapon:'1/1/5/3',swapL:'1/3/2/4',helmet:'1/4/3/6',swapR:'1/6/2/7',offhand:'1/7/5/9',
 amulet:'2/6/3/7',ring1:'3/3/4/4',armor:'3/4/6/6',ring2:'3/6/4/7',gloves:'5/1/7/3',belt:'6/4/7/6',boots:'5/7/7/9'};
const TAB_PT={Premium:'Premium','Premium Quad':'Premium Quad',Currency:'Moedas',Essence:'Essências',Divination:'Divinação',Map:'Mapas',Fragment:'Fragmentos',Unique:'Únicos',Delve:'Delve',Blight:'Praga',Ultimatum:'Ultimato',Delirium:'Delírio',Gem:'Gemas',Flask:'Frascos',"Merchant's":'Mercador'};
const TAB_COLOR=['#7a2e22','#5e3a7a','#8a6d1f','#2e5e46','#7a4a1f','#33527a','#6e2434','#3f6e5a','#7a5e1f','#4a2e6e','#2e6e7a','#6e5a2e','#5e2e4a','#335e2e','#7a3a2e'];
const STONE="bg-[linear-gradient(rgba(10,12,16,.82),rgba(6,7,10,.94)),url(/arena-ground.webp)] bg-[length:auto,420px]";
// Ícone pelo tipo base: o nome do item carrega a base (Arco de Cinzas, Varinha…)
const itemIcon=(it)=>{const n=it?.name||'';
  if(/Arco/.test(n))return 'bow';
  if(/Varinha|Cajado|Cetro|Foco/.test(n))return 'wand';
  if(/Aljava/.test(n))return 'quiver';
  return it.slot;};
const socketDots=(it,size=15)=>it.sockets?.length>0&&(
  <span className="absolute inset-0 flex flex-wrap items-center justify-center content-center gap-[2px] px-1 pointer-events-none">
    {it.sockets.map((c,j)=><img key={j} src={`/sprites/socket-${c}.png`} alt="" style={{width:size,height:size}}
      className="drop-shadow-[0_1px_2px_#000]"/>)}</span>);
export default function Hideout({save,ch,onBack,refresh}){
  const [tab,setTab]=useState('Currency');
  const [sel,setSel]=useState(null);
  const [currency,setCurrency]=useState(null);
  const [msg,setMsg]=useState('');const [tip,setTip]=useState(null);const [search,setSearch]=useState('');
  const act=(fn)=>{fn();E.persist();refresh();};
  const equip=()=>act(()=>{const it=sel.item;const old=ch.gear[it.slot];
    ch.inventory=ch.inventory.filter(i=>i!==it);if(old)ch.inventory.push(old);ch.gear[it.slot]=it;setSel(null);});
  const unequip=()=>act(()=>{ch.inventory.push(sel.item);ch.gear[sel.item.slot]=null;setSel(null);});
  const apply=()=>act(()=>{const r=E.applyCurrency(currency,sel.item);setMsg(r);});
  const currencies=E.CURRENCIES.filter(c=>(tab==='Currency'?['basic','shard','harbinger'].includes(c[1])
    :tab==='Essence'?c[1]==='essence':tab==='Delve'?c[1]==='delve':tab==='Blight'?c[1]==='blight'
    :tab==='Ultimatum'?c[1]==='ultimatum':tab==='Delirium'?c[1]==='delirium':tab==='Fragment'?['breach','legion','incursion','ritual','expedition','endgame'].includes(c[1]):false)
    &&(!search||c[0].toLowerCase().includes(search.toLowerCase())));
  const generic=!['Currency','Essence','Delve','Blight','Ultimatum','Delirium','Fragment'].includes(tab); // aba comum: grade de itens
  const stored=(save.shared.stashItems||[]).filter(it=>(it._tab||'Premium')===tab);
  const store=(it)=>act(()=>{ch.inventory=ch.inventory.filter(i=>i!==it);it._tab=tab;
    save.shared.stashItems=[...(save.shared.stashItems||[]),it];setSel(null);});
  const retrieve=(it)=>act(()=>{save.shared.stashItems=save.shared.stashItems.filter(i=>i!==it);
    delete it._tab;ch.inventory.push(it);setSel(null);});
  const dollSlot=(slot)=>{
    const it=ch.gear[slot];const group=ch.loadout.find(g=>g.piece===slot);
    return <div key={slot} onClick={()=>it&&setSel({item:it,where:'gear'})} onMouseMove={e=>it&&setTip({x:e.clientX,y:e.clientY,item:it})} onMouseLeave={()=>setTip(null)}
      className={`relative overflow-hidden cursor-pointer border-2 bg-[radial-gradient(ellipse_at_50%_42%,#232a36,#0a0c10_80%)] shadow-[inset_0_0_18px_rgba(0,0,0,.9),inset_0_0_0_1px_rgba(216,185,120,.14)] ${sel?.item===it&&it?'border-gold-300':it?'border-[#6a5a34]':'border-[#57492c]'}`}
      style={{gridArea:POS[slot]}} title={E.SLOT_LABEL[slot]+(it?' — '+E.itemTitle(it):' (vazio)')}>
      <img src={`/sprites/item-${it?itemIcon(it):slot}.webp`} alt=""
        className={`absolute inset-0 w-full h-full object-contain p-1 ${it?'':'opacity-35 grayscale'}`}/>
      {it&&<span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"><SocketGrid item={it} group={group} zoom={['weapon','offhand','armor'].includes(slot)?0.95:0.68}/></span>}
    </div>;};
  const itemCell=(it,i,onClick)=>(
    <div key={i} onClick={()=>it&&onClick(it)} onMouseMove={e=>it&&setTip({x:e.clientX,y:e.clientY,item:it})} onMouseLeave={()=>setTip(null)} title={it?E.itemTitle(it):''}
      className={`relative min-h-0 border bg-[radial-gradient(ellipse_at_50%_40%,#161d2a,#05070d_82%)] shadow-[inset_0_0_10px_rgba(0,0,0,.85)] ${it?'cursor-pointer border-[#3a4356]':'border-[#1d2431]'} ${sel?.item===it&&it?'!border-gold-300':''}`}>
      {it&&<><img src={`/sprites/item-${itemIcon(it)}.webp`} alt="" className="absolute inset-0 w-full h-full object-contain p-[2px]"/>{socketDots(it)}</>}
    </div>);
  const header=(center,right)=>(
    <div className="relative flex items-end justify-end px-3 pt-2 min-h-[42px]">
      <Plaque className="!text-[15px] absolute left-1/2 -translate-x-1/2 top-1">{center}</Plaque>
      {right}
    </div>);
  const caption=tab==='Map'?`Mapas guardados: ${save.shared.maps.map(m=>'Tier '+m.tier).join(', ')||'nenhum'}`
    :tab==='Gem'?`${E.ACTIVES.length} ativas · ${E.SUPPORTS.length} suportes no catálogo`
    :tab==='Unique'?`Únicos encontrados: ${save.shared.uniques.join(', ')||'nenhum ainda'}`
    :tab==='Divination'?`Cartas do Destino: ${save.shared.cards||0}`:null;
  const quad=tab==='Premium Quad';
  return <div className="fixed inset-0 overflow-y-auto lg:overflow-hidden bg-black">
    <div className="flex flex-col lg:flex-row lg:h-full">
      {/* ===== BAÚ ===== */}
      <section className={`lg:w-[46%] flex flex-col border-r-2 border-[#4a3a1c] ${STONE} shadow-[inset_0_0_60px_rgba(0,0,0,.9)]`}>
        {header('BAÚ',null)}
        <div className="flex flex-nowrap overflow-x-auto gap-[3px] px-2 mt-3 pb-1 [scrollbar-width:thin]">
          {E.STASH_TABS.map(([name],i)=>(
            <button key={name} onClick={()=>setTab(name)}
              className={`shrink-0 whitespace-nowrap px-2 py-[3px] text-[12px] tracking-wide border border-black/70 [text-shadow:0_1px_2px_#000] ${tab===name?'text-gold-100 brightness-150 outline outline-1 outline-gold-400':'text-[#d8c9a3] opacity-80 hover:opacity-100'}`}
              style={{background:`linear-gradient(180deg,${TAB_COLOR[i%TAB_COLOR.length]},#14100a)`}}>{TAB_PT[name]||name}</button>))}
        </div>
        {caption&&<p className="px-3 pt-1 text-[12px] text-[#9a8a68]">{caption}</p>}
        <div className="flex-1 min-h-[300px] m-2 border border-[#3d3a30] bg-[#07090d]/90 shadow-[inset_0_0_30px_rgba(0,0,0,.95)] p-1.5 overflow-y-auto">
          {!generic
            ?<div className="grid grid-cols-8 gap-[2px] h-full" style={{gridAutoRows:'1fr'}}>
              {currencies.map(([name,,effect])=>{const n=E.curCount(name);return (
                <button key={name} title={`${name} — ${effect}`} onClick={()=>setCurrency(name)}
                  className={`relative min-h-[52px] border bg-[radial-gradient(ellipse_at_50%_40%,#161b24,#05070b_80%)] ${currency===name?'border-gold-300':n?'border-[#2c3442]':'border-[#1a1f28]'}`}>
                  <img src={`/sprites/cur/${name.toLowerCase().replace(/'/g,'').replace(/ /g,'-')}.png`} onError={e=>{e.currentTarget.src='/sprites/orb-chaos.webp';}} alt=""
                    className={`absolute inset-0 h-full w-full object-contain p-[3px] ${n?'':'grayscale opacity-30'}`}/>
                  <span className={`absolute bottom-0 right-[3px] text-[11px] [text-shadow:0_1px_2px_#000,0_0_4px_#000] ${n?'text-[#e8e2d0]':'text-[#6a6a6a]'}`}>{n}</span>
                </button>);})}
            </div>
            :<div className={`grid gap-[2px] h-full ${quad?'grid-cols-[repeat(24,1fr)]':'grid-cols-12'}`} style={{gridAutoRows:'1fr'}}>
              {Array.from({length:quad?576:144},(_,i)=>itemCell(stored[i],i,retrieve))}
            </div>}
        </div>
        <div className="px-2 pb-2 flex items-center gap-2">
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar no baú…"
            className="flex-1 bg-[#0a0c10] border border-[#4a3a1c] text-parchment px-2.5 py-1 text-sm outline-none focus:border-gold-500"/>
          {currency&&<span className="text-sm text-gold-300 whitespace-nowrap">{currency} ×{E.curCount(currency)}</span>}
        </div>
      </section>
      {/* ===== INVENTÁRIO ===== */}
      <section className={`flex-1 flex flex-col ${STONE} shadow-[inset_0_0_60px_rgba(0,0,0,.9)]`}>
        {header('INVENTÁRIO',<>
          <span className="text-[#9a8a68] tracking-[.18em] text-[13px] uppercase pb-0.5 mr-9">Cosméticos</span>
          <button onClick={onBack} title="Fechar" className="absolute right-2.5 top-1.5 w-7 h-7 rounded-full border-2 border-[#6a5a34] bg-[radial-gradient(circle_at_38%_32%,#5a4630,#1c1408_75%)] text-gold-200 text-[13px] leading-none hover:border-gold-300">✕</button>
        </>)}
        <div className="px-3 pt-2 flex-1 flex flex-col min-h-0 overflow-y-auto">
          <div className="grid gap-[4px] mx-auto w-full max-w-[700px]"
            style={{gridTemplateColumns:'repeat(8,1fr)',gridTemplateRows:'repeat(6,54px)'}}>
            <div className="flex items-center justify-center gap-1 border border-[#57492c] bg-black/60 text-[13px]" style={{gridArea:POS.swapL}}><b className="text-gold-300">I</b><span className="text-[#555]">II</span></div>
            <div className="flex items-center justify-center gap-1 border border-[#57492c] bg-black/60 text-[13px]" style={{gridArea:POS.swapR}}><span className="text-[#555]">I</span><b className="text-gold-300">II</b></div>
            {['weapon','helmet','amulet','offhand','ring1','armor','ring2','gloves','belt','boots'].map(dollSlot)}
          </div>
          <div className="mx-auto w-full max-w-[700px] mt-2 border border-[#4a3a1c] bg-black/55 shadow-[inset_0_0_22px_rgba(0,0,0,.9)] px-10 py-1">
            <div className="grid grid-cols-5 gap-2">
              {ch.flasks.map((f,i)=>(
                <div key={i} title={`${f.name} — tecla ${i+1}`} className="text-center">
                  <img src={`/sprites/flask-${['life','mana','quicksilver','granite','jade'][i]}.webp`} alt="" className="h-12 mx-auto object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,.9)]"/>
                  <small className="text-[#9a8a68] text-[11px]">{f.charges}/{f.max}</small>
                </div>))}
            </div>
          </div>
          {/* grade 12x5 com ouro no canto da moldura */}
          <div className="mx-auto w-full max-w-[700px] mt-2 border border-[#57492c] bg-[#05070b] shadow-[inset_0_0_26px_rgba(0,0,0,.95)]">
            <div className="flex items-center justify-between px-2 py-[3px] border-b border-[#3d3a30] bg-black/50">
              <span className="text-gold-300 text-[14px]">⛁ {E.curCount('Chaos Orb')*10+E.curCount('Orb of Alchemy')*3}</span>
              {generic&&<span className="text-[11px] text-[#9a8a68]">clique num item para guardar na aba {TAB_PT[tab]||tab} · clique no guardado para devolver</span>}
            </div>
            <div className="grid grid-cols-12 gap-[2px] p-[3px]">
              {Array.from({length:60},(_,i)=>{const it=ch.inventory[i];return (
                <div key={i} className="aspect-square grid">{itemCell(it,i,item=>generic?store(item):setSel({item,where:'inventory'}))}</div>);})}
            </div>
          </div>
          <p className="mx-auto w-full max-w-[700px] text-center text-[12px] text-[#8a7a5a] mt-1.5"
            dangerouslySetInnerHTML={{__html:sel?`<b class="text-gold-300">${E.SLOT_LABEL[sel.item.slot]}</b> — ${E.itemDesc(sel.item)}`
              :currency?`<span class="text-gold-300">${currency}</span> — selecione um item e clique em Aplicar.`
              :`${ch.name} · ${ch.cls} nível ${ch.level} — clique num item ou numa currency. Craft: currency → item → Aplicar.`}}/>
          {msg&&<p className="mx-auto w-full max-w-[700px] text-center text-gold-300 text-sm">{msg}</p>}
          {(currency&&sel||sel)&&<div className="mx-auto w-full max-w-[700px] flex gap-2 mt-1.5 pb-3 justify-center flex-wrap">
            {currency&&sel&&<PoeButton onClick={apply}>Aplicar {currency}</PoeButton>}
            {sel?.where==='inventory'&&<PoeButton onClick={equip}>Equipar</PoeButton>}
            {sel?.where==='gear'&&<PoeButton onClick={unequip}>Desequipar</PoeButton>}
          </div>}
        </div>
      </section>
    </div>
    {tip&&<div className="fixed z-50 pointer-events-none w-[300px] poe-panel p-3 text-center"
      style={{left:Math.min(tip.x+16,innerWidth-320),top:Math.min(tip.y+16,innerHeight-220)}}
      dangerouslySetInnerHTML={{__html:`<div style="background:${tip.item.rarity==='rare'?'#3a2f0a':tip.item.rarity==='magic'?'#101a3a':'#222'};margin:-12px -12px 8px;padding:6px"><b class="text-gold-200">${E.itemTitle(tip.item)}</b></div>${E.itemDesc(tip.item)}`}}/>}
  </div>;
}
