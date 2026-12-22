import React,{useState} from 'react';
import {Plaque,PoeButton,SocketGrid} from '../components/ui.jsx';
import * as E from '../engine/engine.js';
// Doll fiel à ref-inventario: arma/offhand altos nas laterais, I/II acima das
// laterais internas, elmo centro-topo, armadura centro, amuleto/anel direita,
// anel esquerda, luvas baixo-esquerda, cinto centro-baixo, botas baixo-direita.
const POS={weapon:'1/1/4/2',swapL:'1/2/2/3',helmet:'1/3/2/4',amulet:'1/4/2/5',swapR:'1/5/2/6',offhand:'1/6/4/7',
 ring1:'2/2/3/3',armor:'2/3/4/4',ring2:'2/4/3/5',gloves:'4/1/5/3',belt:'4/3/5/5',boots:'4/5/5/7'};
const TAB_PT={Premium:'Premium','Premium Quad':'Premium Quad',Currency:'Moedas',Essence:'Essências',Divination:'Divinação',Map:'Mapas',Fragment:'Fragmentos',Unique:'Únicos',Delve:'Delve',Blight:'Praga',Ultimatum:'Ultimato',Delirium:'Delírio',Gem:'Gemas',Flask:'Frascos',"Merchant's":'Mercador'};
// Abas coloridas da stash do PoE
const TAB_COLOR=['#7a2e22','#5e3a7a','#8a6d1f','#2e5e46','#7a4a1f','#33527a','#6e2434','#3f6e5a','#7a5e1f','#4a2e6e','#2e6e7a','#6e5a2e','#5e2e4a','#335e2e','#7a3a2e'];
const STONE="bg-[linear-gradient(rgba(10,12,16,.82),rgba(6,7,10,.94)),url(/arena-ground.webp)] bg-[length:auto,420px]";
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
  const dollSlot=(slot)=>{
    const it=ch.gear[slot];const group=ch.loadout.find(g=>g.piece===slot);
    return <div key={slot} onClick={()=>it&&setSel({item:it,where:'gear'})} onMouseMove={e=>it&&setTip({x:e.clientX,y:e.clientY,item:it})} onMouseLeave={()=>setTip(null)}
      className={`relative overflow-hidden cursor-pointer border bg-[radial-gradient(ellipse_at_50%_42%,#1c2129,#0a0c10_78%)] shadow-[inset_0_0_18px_rgba(0,0,0,.9)] ${sel?.item===it&&it?'border-gold-300':it?'border-[#5a4a26]':'border-[#3d3a30]'}`}
      style={{gridArea:POS[slot]}} title={E.SLOT_LABEL[slot]+(it?' — '+E.itemTitle(it):' (vazio)')}>
      <img src={`/sprites/item-${it&&/Arco/.test(it.base||'')?'bow':it&&/Varinha|Cetro/.test(it.base||'')?'wand':slot}.webp`} alt=""
        className={`absolute inset-0 w-full h-full object-contain p-1 ${it?'':'opacity-20 grayscale'}`}/>
      {it&&<span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"><SocketGrid item={it} group={group} zoom={0.72}/></span>}
    </div>;};
  const currencies=E.CURRENCIES.filter(c=>(tab==='Currency'?['basic','shard','harbinger'].includes(c[1])
    :tab==='Essence'?c[1]==='essence':tab==='Delve'?c[1]==='delve':tab==='Blight'?c[1]==='blight'
    :tab==='Ultimatum'?c[1]==='ultimatum':tab==='Delirium'?c[1]==='delirium':tab==='Fragment'?['breach','legion','incursion','ritual','expedition','endgame'].includes(c[1]):false)
    &&(!search||c[0].toLowerCase().includes(search.toLowerCase())));
  const header=(left,center,right)=>(
    <div className="relative flex items-end justify-between px-3 pt-2">
      <span className="text-gold-400 tracking-[.18em] text-[13px] uppercase border-b-2 border-gold-500 pb-0.5">{left}</span>
      <Plaque className="!text-[15px] absolute left-1/2 -translate-x-1/2 top-1">{center}</Plaque>
      <span className="text-[#9a8a68] tracking-[.18em] text-[13px] uppercase pb-0.5">{right}</span>
    </div>);
  return <div className="fixed inset-0 overflow-y-auto lg:overflow-hidden bg-black">
    <div className="flex flex-col lg:flex-row lg:h-full">
      {/* ===== BAÚ (esquerda, altura total) ===== */}
      <section className={`lg:w-[46%] flex flex-col border-r-2 border-[#4a3a1c] ${STONE} shadow-[inset_0_0_60px_rgba(0,0,0,.9)]`}>
        {header('Baú','BAÚ','')}
        <div className="flex flex-wrap gap-[3px] px-2 mt-3">
          {E.STASH_TABS.map(([name],i)=>(
            <button key={name} onClick={()=>setTab(name)}
              className={`px-2 py-[3px] text-[12px] tracking-wide border border-black/70 [text-shadow:0_1px_2px_#000] ${tab===name?'text-gold-100 brightness-150 outline outline-1 outline-gold-400':'text-[#d8c9a3] opacity-80 hover:opacity-100'}`}
              style={{background:`linear-gradient(180deg,${TAB_COLOR[i%TAB_COLOR.length]},#14100a)`}}>{TAB_PT[name]||name}</button>))}
        </div>
        <div className="flex-1 min-h-[300px] m-2 border border-[#3d3a30] bg-[#07090d]/90 shadow-[inset_0_0_30px_rgba(0,0,0,.95)] p-1.5 overflow-y-auto">
          {currencies.length>0
            ?<div className="grid grid-cols-8 xl:grid-cols-10 gap-[2px]">
              {currencies.map(([name,,effect])=>{const n=E.curCount(name);return (
                <button key={name} title={`${name} — ${effect}`} onClick={()=>setCurrency(name)}
                  className={`relative aspect-square border bg-[radial-gradient(ellipse_at_50%_40%,#161b24,#05070b_80%)] ${currency===name?'border-gold-300':n?'border-[#2c3442]':'border-[#1a1f28] opacity-40'}`}>
                  <img src={`/sprites/cur/${name.toLowerCase().replace(/'/g,'').replace(/ /g,'-')}.png`} onError={e=>{e.currentTarget.src='/sprites/orb-chaos.webp';}} alt="" className="h-full w-full object-contain p-[3px]"/>
                  <span className="absolute bottom-0 right-[3px] text-[11px] text-[#e8e2d0] [text-shadow:0_1px_2px_#000,0_0_4px_#000]">{n}</span>
                </button>);})}
            </div>
            :<p className="text-muted text-sm p-3">{tab==='Map'?`Mapas guardados: ${save.shared.maps.map(m=>'Tier '+m.tier).join(', ')||'nenhum'}`
              :tab==='Gem'?`${E.ACTIVES.length} ativas · ${E.SUPPORTS.length} suportes no catálogo`
              :tab==='Unique'?`Únicos encontrados: ${save.shared.uniques.join(', ')||'nenhum ainda'}`
              :tab==='Divination'?`Cartas do Destino: ${save.shared.cards||0}`
              :'Aba especial liberada — conteúdo chega com o saque das runs.'}</p>}
        </div>
        <div className="px-2 pb-2 flex items-center gap-2">
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar no baú…"
            className="flex-1 bg-[#0a0c10] border border-[#4a3a1c] text-parchment px-2.5 py-1 text-sm outline-none focus:border-gold-500"/>
          {currency&&<span className="text-sm text-gold-300 whitespace-nowrap">{currency} ×{E.curCount(currency)}</span>}
        </div>
      </section>
      {/* ===== INVENTÁRIO (direita, altura total) ===== */}
      <section className={`flex-1 flex flex-col ${STONE} shadow-[inset_0_0_60px_rgba(0,0,0,.9)]`}>
        {header('Inventário','INVENTÁRIO','Cosméticos')}
        <div className="px-3 pt-3 flex-1 flex flex-col min-h-0 overflow-y-auto">
          <div className="grid gap-[4px] mx-auto w-full max-w-[560px]"
            style={{gridTemplateColumns:'1.2fr .68fr 1.25fr .68fr .68fr 1.2fr',gridTemplateRows:'64px 64px 64px 78px'}}>
            <div className="flex items-center justify-center gap-1 border border-[#3d3a30] bg-black/60 text-[13px]" style={{gridArea:POS.swapL}}><b className="text-gold-300">I</b><span className="text-[#555]">II</span></div>
            <div className="flex items-center justify-center gap-1 border border-[#3d3a30] bg-black/60 text-[13px]" style={{gridArea:POS.swapR}}><span className="text-[#555]">I</span><b className="text-gold-300">II</b></div>
            {['weapon','helmet','amulet','offhand','ring1','armor','ring2','gloves','belt','boots'].map(dollSlot)}
          </div>
          {/* frascos em moldura, como na ref */}
          <div className="mx-auto w-full max-w-[560px] mt-2 border border-[#4a3a1c] bg-black/55 shadow-[inset_0_0_22px_rgba(0,0,0,.9)] px-6 py-1.5">
            <div className="grid grid-cols-5 gap-2">
              {ch.flasks.map((f,i)=>(
                <div key={i} title={`${f.name} — tecla ${i+1}`} className="text-center">
                  <img src={`/sprites/flask-${['life','mana','quicksilver','granite','jade'][i]}.webp`} alt="" className="h-14 mx-auto object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,.9)]"/>
                  <small className="text-[#9a8a68] text-[11px]">{f.charges}/{f.max}</small>
                </div>))}
            </div>
          </div>
          <p className="mx-auto w-full max-w-[560px] text-gold-300 mt-1.5 text-[15px]">⛁ {E.curCount('Chaos Orb')*10+E.curCount('Orb of Alchemy')*3}</p>
          {/* grade 12 colunas azul-preta */}
          <div className="mx-auto w-full max-w-[560px] grid grid-cols-12 gap-[2px] border border-[#3d3a30] bg-[#05070b] p-[3px] shadow-[inset_0_0_26px_rgba(0,0,0,.95)]">
            {Array.from({length:60},(_,i)=>{const it=ch.inventory[i];return (
              <div key={i} onClick={()=>it&&setSel({item:it,where:'inventory'})} onMouseMove={e=>it&&setTip({x:e.clientX,y:e.clientY,item:it})} onMouseLeave={()=>setTip(null)} title={it?E.itemTitle(it):''}
                className={`relative aspect-square border bg-[radial-gradient(ellipse_at_50%_40%,#141a26,#05070d_82%)] ${it?'cursor-pointer border-[#2c3442]':'border-[#161c26]'} ${sel?.item===it&&it?'!border-gold-300':''}`}>
                {it&&<><img src={`/sprites/item-${/Arco/.test(it.base||'')?'bow':/Varinha|Cetro/.test(it.base||'')?'wand':it.slot}.webp`} alt="" className="absolute inset-0 w-full h-full object-contain p-[2px]"/>
                  {it.sockets?.length>0&&<span className="absolute left-[2px] bottom-[2px] flex gap-[2px]">
                    {it.sockets.map((c,j)=><i key={j} className="block w-[7px] h-[7px] rounded-full border bg-black/80"
                      style={{borderColor:{red:'#e04a3a',green:'#4ae06a',blue:'#4a9ae0',white:'#eee'}[c]}}/>)}</span>}</>}
              </div>);})}
          </div>
          <div className="mx-auto w-full max-w-[560px] border border-[#4a3a1c] bg-black/60 p-2.5 mt-2 text-sm min-h-[52px]"
            dangerouslySetInnerHTML={{__html:sel?`<b>${E.SLOT_LABEL[sel.item.slot]}</b><br/>${E.itemDesc(sel.item)}`
              :currency?`<span class="text-gold-300">${currency}</span> — selecione um item e clique em Aplicar.`
              :`<span class="text-muted">${ch.name} · ${ch.cls} nível ${ch.level} — clique num item ou numa currency. Craft: currency → item → Aplicar.</span>`}}/>
          {msg&&<p className="mx-auto w-full max-w-[560px] text-gold-300 text-sm mt-1">{msg}</p>}
          <div className="mx-auto w-full max-w-[560px] flex gap-2 mt-2 pb-3 flex-wrap">
            {currency&&sel&&<PoeButton onClick={apply}>Aplicar {currency}</PoeButton>}
            {sel?.where==='inventory'&&<PoeButton onClick={equip}>Equipar</PoeButton>}
            {sel?.where==='gear'&&<PoeButton onClick={unequip}>Desequipar</PoeButton>}
            <span className="flex-1"/>
            <PoeButton big onClick={onBack}>← Voltar</PoeButton>
          </div>
        </div>
      </section>
    </div>
    {tip&&<div className="fixed z-50 pointer-events-none w-[300px] poe-panel p-3 text-center"
      style={{left:Math.min(tip.x+16,innerWidth-320),top:Math.min(tip.y+16,innerHeight-220)}}
      dangerouslySetInnerHTML={{__html:`<div style="background:${tip.item.rarity==='rare'?'#3a2f0a':tip.item.rarity==='magic'?'#101a3a':'#222'};margin:-12px -12px 8px;padding:6px"><b class="text-gold-200">${E.itemTitle(tip.item)}</b></div>${E.itemDesc(tip.item)}`}}/>}
  </div>;
}
