import React,{useState} from 'react';
import {Plaque,PoeButton,SocketGrid} from '../components/ui.jsx';
import * as E from '../engine/engine.js';
// Doll na grade da ref-inventario (8x6): arma/offhand 2x4 laterais, I/II internos
// no topo, elmo 2x2, armadura 2x3, amuleto/anel direita, anel esquerda,
// luvas 2x2, cinto 2x1, botas 2x2.
const POS={weapon:'1/1/5/3',swapL:'1/3/2/4',helmet:'1/4/3/6',swapR:'1/6/2/7',offhand:'1/7/5/9',
 amulet:'2/6/3/7',ring1:'3/3/4/4',armor:'3/4/6/6',ring2:'3/6/4/7',gloves:'5/1/7/3',belt:'6/4/7/6',boots:'5/7/7/9'};
const TAB_PT={Premium:'Premium',Currency:'Moedas',Essence:'Essências',Divination:'Divinação',Map:'Mapas',Fragment:'Fragmentos',Unique:'Únicos',Delve:'Delve',Blight:'Praga',Ultimatum:'Ultimato',Delirium:'Delírio',Gem:'Gemas',Flask:'Frascos',"Merchant's":'Mercador'};
const TAB_COLOR=['#7a2e22','#5e3a7a','#8a6d1f','#2e5e46','#7a4a1f','#33527a','#6e2434','#3f6e5a','#7a5e1f','#4a2e6e','#2e6e7a','#6e5a2e','#5e2e4a','#335e2e','#7a3a2e'];
const STONE="bg-[linear-gradient(rgba(10,12,16,.82),rgba(6,7,10,.94)),url(/arena-ground.webp)] bg-[length:auto,420px]";
// Ícone pelo tipo base: o nome do item carrega a base (Arco de Cinzas, Varinha…)
const itemIcon=(it)=>{const n=it?.name||'';
  if(/Arco/.test(n))return 'bow';
  if(/Varinha|Cajado|Cetro|Foco/.test(n))return 'wand';
  if(/Aljava/.test(n))return 'quiver';
  return it.slot.replace(/\d$/,'');};
const socketDots=(it,size=15)=>it.sockets?.length>0&&(
  <span className="absolute inset-0 flex flex-wrap items-center justify-center content-center gap-[2px] px-1 pointer-events-none">
    {it.sockets.map((c,j)=><img key={j} src={`/sprites/socket-${c}.png`} alt="" style={{width:size,height:size}}
      className="drop-shadow-[0_1px_2px_#000]"/>)}</span>);
const slug=n=>n.toLowerCase().replace(/'/g,'').replace(/ /g,'-');
const curCell=(name,effect,n,sel,onClick)=>(
  <button key={name} title={`${name} — ${effect}`} onClick={()=>onClick(name)}
    className={`relative aspect-square border bg-[radial-gradient(ellipse_at_50%_40%,#161b24,#05070b_80%)] ${sel?'border-gold-300':n?'border-[#2c3442]':'border-[#1a1f28]'}`}>
    <img src={`/sprites/cur/${slug(name)}.png`} onError={e=>{e.currentTarget.src='/sprites/orb-chaos.webp';}} alt=""
      className={`absolute inset-0 h-full w-full object-contain p-[3px] ${n?'':'grayscale opacity-30'}`}/>
    <span className={`absolute bottom-0 right-[3px] text-[11px] [text-shadow:0_1px_2px_#000,0_0_4px_#000] ${n?'text-[#e8e2d0]':'text-[#6a6a6a]'}`}>{n}</span>
  </button>);
const Section=({title,children,cols=12})=>(
  <div className="mb-2"><p className="text-[11px] tracking-[.2em] uppercase text-[#a8905e] border-b border-[#3d3423] pb-0.5 mb-1">{title}</p>
  <div className="grid gap-[2px] content-start" style={{gridTemplateColumns:`repeat(${cols},1fr)`}}>{children}</div></div>);
export default function Hideout({save,ch,onBack,refresh}){
  const [tab,setTab]=useState('Currency');
  const [sel,setSel]=useState(null);
  const [currency,setCurrency]=useState(null);
  const [msg,setMsg]=useState('');const [tip,setTip]=useState(null);const [search,setSearch]=useState('');
  const [panel,setPanel]=useState(null);const [sellSel,setSellSel]=useState([]);
  const act=(fn)=>{fn();E.persist();refresh();};
  const equip=()=>act(()=>{const it=sel.item;const old=ch.gear[it.slot];
    ch.inventory=ch.inventory.filter(i=>i!==it);if(old)ch.inventory.push(old);ch.gear[it.slot]=it;setSel(null);});
  const unequip=()=>act(()=>{ch.inventory.push(sel.item);ch.gear[sel.item.slot]=null;setSel(null);});
  const apply=()=>act(()=>{const r=E.applyCurrency(currency,sel.item);setMsg(r);});
  const byCat=(cats)=>E.CURRENCIES.filter(c=>cats.includes(c[1])&&(!search||c[0].toLowerCase().includes(search.toLowerCase())));
  const cell=([name,,effect])=>curCell(name,effect,E.curCount(name),currency===name,setCurrency);
  const generic=['Unique',"Merchant's"].includes(tab);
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
      <img src={`/sprites/item-${it?itemIcon(it):slot.replace(/\d$/,'')}.webp`} alt=""
        className={`absolute inset-0 w-full h-full object-contain p-1 ${it?'':'opacity-35 grayscale'}`} onError={e=>{e.currentTarget.style.display='none';}}/>
      {it&&<span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"><SocketGrid item={it} group={group} zoom={['weapon','offhand','armor'].includes(slot)?0.95:0.68}/></span>}
    </div>;};
  const itemCell=(it,i,onClick)=>(
    <div key={i} onClick={()=>it&&onClick(it)} onMouseMove={e=>it&&setTip({x:e.clientX,y:e.clientY,item:it})} onMouseLeave={()=>setTip(null)} title={it?E.itemTitle(it):''}
      className={`relative min-h-0 border bg-[radial-gradient(ellipse_at_50%_40%,#161d2a,#05070d_82%)] shadow-[inset_0_0_10px_rgba(0,0,0,.85)] ${it?'cursor-pointer border-[#3a4356]':'border-[#1d2431]'} ${sel?.item===it&&it?'!border-gold-300':''}`}>
      {it&&<><img src={`/sprites/item-${itemIcon(it)}.webp`} alt="" className="absolute inset-0 w-full h-full object-contain p-[2px]" onError={e=>{e.currentTarget.style.display='none';}}/>{socketDots(it)}</>}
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
    return <div className="fixed inset-0 overflow-y-auto lg:overflow-hidden bg-black">
    <div className="flex flex-col lg:flex-row lg:h-full">
      {/* ===== BAÚ ===== */}
      <section className={`lg:w-[52%] flex flex-col lg:flex-row border-r-2 border-[#4a3a1c] ${STONE} shadow-[inset_0_0_60px_rgba(0,0,0,.9)]`}>
        <div className="flex-1 min-w-0 flex flex-col order-2 lg:order-1">
        {header('BAÚ',null)}
        <div className="px-2 pt-1 flex items-center gap-2">
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar no baú…"
            className="flex-1 min-w-0 bg-[#0a0c10] border border-[#4a3a1c] text-parchment px-2.5 py-[3px] text-sm outline-none focus:border-gold-500"/>
          {currency&&<span className="text-[13px] text-gold-300 whitespace-nowrap">{currency} ×{E.curCount(currency)}</span>}
        </div>
        {caption&&<p className="px-3 pt-1 text-[12px] text-[#9a8a68]">{caption}</p>}
        <div className="flex-1 min-h-[300px] m-2 border border-[#3d3a30] bg-[#07090d]/90 shadow-[inset_0_0_30px_rgba(0,0,0,.95)] p-2 overflow-y-auto">
          {tab==='Currency'&&<>
            <Section title="Orbes e currencies básicas">{byCat(['basic']).map(cell)}</Section>
            <Section title="Fragmentos (shards)">{byCat(['shard']).map(cell)}</Section>
            <Section title="Especiais" cols={12}>{byCat(['tainted','harbinger','heist','sentinel','bestiary','kalandra']).map(cell)}</Section>
          </>}
          {tab==='Essence'&&['Whispering','Muttering','Weeping','Wailing','Screaming','Shrieking','Deafening'].map(tier=>(
            <Section key={tier} title={`Essências ${tier}`}>{byCat(['essence']).filter(c=>c[0].startsWith(tier)).map(cell)}</Section>)).concat(
            <Section key="esp" title="Especiais / Remnants">{byCat(['essence']).filter(c=>!/^(Whispering|Muttering|Weeping|Wailing|Screaming|Shrieking|Deafening)/.test(c[0])).map(cell)}</Section>)}
          {tab==='Delve'&&<>
            <Section title="Fósseis">{byCat(['delve']).filter(c=>/Fossil/.test(c[0])).map(cell)}</Section>
            <Section title="Ressonadores">{byCat(['delve']).filter(c=>/Resonator/.test(c[0])).map(cell)}</Section>
            <Section title="Outros do Delve">{byCat(['delve']).filter(c=>!/Fossil|Resonator/.test(c[0])).map(cell)}</Section>
          </>}
          {tab==='Blight'&&<>
            <div className="mx-auto w-[300px] border border-[#4a3a1c] bg-black/60 p-2 mb-2 text-center">
              <p className="text-[11px] tracking-[.2em] uppercase text-[#a8905e] mb-1">Anoint</p>
              <div className="grid grid-cols-4 gap-1">{[0,1,2,3].map(i=><div key={i} className="aspect-square border border-[#57492c] bg-[radial-gradient(ellipse_at_50%_40%,#161b24,#05070b_80%)]"/>)}</div>
            </div>
            <Section title="Óleos (Clear → Golden)" cols={8}>{byCat(['blight']).map(cell)}</Section>
          </>}
          {tab==='Ultimatum'&&<>
            <Section title="Catalisadores" cols={8}>{byCat(['ultimatum']).filter(c=>/Catalyst/.test(c[0])).map(cell)}</Section>
            <Section title="Inscribed Ultimatums" cols={8}>{byCat(['ultimatum']).filter(c=>!/Catalyst/.test(c[0])).map(cell)}</Section>
          </>}
          {tab==='Delirium'&&<>
            <Section title="Simulacrum" cols={6}>{byCat(['delirium']).filter(c=>/Simulacrum/.test(c[0])).map(cell)}</Section>
            <Section title="Orbes de Delírio" cols={8}>{byCat(['delirium']).filter(c=>!/Simulacrum/.test(c[0])).map(cell)}</Section>
          </>}
          {tab==='Fragment'&&[['Breach',['breach']],['Legion',['legion']],['Incursion',['incursion']],['Ritual',['ritual']],['Expedition',['expedition']],['Endgame / Convites',['endgame']]].map(([t,cats])=>(
            <Section key={t} title={t}>{byCat(cats).map(cell)}</Section>))}
          {tab==='Divination'&&<div className="grid grid-cols-8 gap-2 content-start">
            {Array.from({length:24},(_,i)=>(
              <div key={i} className={`relative aspect-[2/3] border ${i===0&&(save.shared.cards||0)>0?'border-gold-500':'border-[#3d3423]'} bg-[linear-gradient(180deg,#1a140d,#07090d)] flex flex-col items-center justify-center gap-1`}>
                <img src="/sprites/cur/stacked-deck.png" onError={e=>{e.currentTarget.src='/sprites/orb-chaos.webp';}} alt="" className={`h-10 object-contain ${i===0&&(save.shared.cards||0)>0?'':'grayscale opacity-25'}`}/>
                <span className="text-[10px] text-[#a8905e]">{i===0?`Cartas do Destino ×${save.shared.cards||0}`:'—'}</span>
              </div>))}
          </div>}
          {tab==='Map'&&<>
            <div className="grid grid-cols-9 gap-1.5 mb-3">
              {['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','U'].map((r,i)=>{
                const n=save.shared.maps.filter(m=>m.tier===i+1).length;
                return <div key={r} className="relative border border-[#57492c] bg-[linear-gradient(180deg,#3a2c18,#171208)] py-2.5 text-center">
                  <span className={`text-[15px] tracking-widest ${i<5?'text-[#d8c9a3]':i<10?'text-[#e8b34a]':'text-[#e05a4a]'}`}>{r}</span>
                  <span className="absolute top-0 left-1 text-[11px] text-[#e8e2d0]">{n}</span></div>;})}
            </div>
            <Section title="Mapas guardados" cols={10}>
              {save.shared.maps.map((m,i)=>(<div key={m.id||i} title={`${m.name||'Mapa Tier '+m.tier} (${m.rarity||'normal'})${E.mapModLabels(m).length?' — '+E.mapModLabels(m).join(' · '):' — sem modificadores'} · quantidade +${m.quantity||0}%`} className="relative aspect-square border border-[#2c3442] bg-[radial-gradient(ellipse_at_50%_40%,#161b24,#05070b_80%)]">
                <img src="/sprites/maps/academy-map.png" alt="" className="absolute inset-0 h-full w-full object-contain p-[3px]"/>
                <span className="absolute bottom-0 right-[3px] text-[11px] text-[#e8e2d0]">T{m.tier}</span></div>))}
            </Section>
          </>}
          {tab==='Gem'&&<div className="grid grid-cols-10 gap-[2px] content-start">
            {[...ch.loadout.map(g=>({name:g.active,q:g.quality||0})),...(save.shared.gemBag||[]).map(g=>({name:g.name||g,q:g.quality||0}))].map((g,i)=>(
              <div key={i} title={`${g.name} — qualidade ${g.q}%`} className="relative aspect-square border border-[#2c3442] bg-[radial-gradient(ellipse_at_50%_40%,#161b24,#05070b_80%)]">
                <img src={`/sprites/skill-${slug(g.name)}.png`} onError={e=>{e.currentTarget.src='/sprites/gem-blue.webp';}} alt="" className="absolute inset-0 h-full w-full object-contain p-[3px]"/>
                {g.q>0&&<span className="absolute bottom-0 right-[3px] text-[11px] text-[#7fe0c8]">{g.q}%</span>}
              </div>))}
            {Array.from({length:Math.max(0,60-ch.loadout.length-(save.shared.gemBag||[]).length)},(_,i)=>(
              <div key={'e'+i} className="aspect-square border border-[#1a1f28] bg-[#05070b]"/>))}
          </div>}
          {tab==='Flask'&&<>
            {[['Vida',0],['Mana',1],['Utilitários',2]].map(([t,idx])=>(
              <Section key={t} title={`Frascos de ${t}`} cols={10}>
                {ch.flasks.filter((f,i)=>idx===2?i>=2:i===idx).map((f,i)=>(
                  <div key={i} title={f.name} className="relative aspect-square border border-[#2c3442] bg-[radial-gradient(ellipse_at_50%_40%,#161b24,#05070b_80%)]">
                    <img src={`/sprites/flask-${['life','mana','quicksilver','granite','jade'][ch.flasks.indexOf(f)]}.webp`} alt="" className="absolute inset-0 h-full w-full object-contain p-[3px]"/>
                  </div>))}
              </Section>))}
          </>}
          {tab==='Unique'&&<Section title="Coleção de únicos" cols={10}>
            {(save.shared.uniques||[]).map((u,i)=>(<div key={i} title={u} className="relative aspect-square border border-[#8a5a1f] bg-[radial-gradient(ellipse_at_50%_40%,#2a1c08,#05070b_80%)] flex items-center justify-center">
              <span className="text-[#e8a34a] text-[10px] text-center px-0.5 leading-tight">{u}</span></div>))}
            {Array.from({length:Math.max(0,50-(save.shared.uniques||[]).length)},(_,i)=>(
              <div key={'u'+i} className="aspect-square border border-[#241c10] bg-[#05070b] flex items-center justify-center"><span className="text-[#3a3226] text-lg">?</span></div>))}
          </Section>}
          {tab==="Merchant's"&&<div className="grid gap-[2px] h-full grid-cols-12" style={{gridAutoRows:'1fr'}}>
            {Array.from({length:144},(_,i)=>(
              <div key={i} className="relative grid">{itemCell(stored[i],i,retrieve)}
                {tab==="Merchant's"&&stored[i]&&<span className="absolute bottom-0 left-0 bg-black/80 text-gold-300 text-[10px] px-1 pointer-events-none">⛁ {10+(stored[i].ilvl||1)*2}</span>}
              </div>))}
          </div>}
        </div>
        </div>
        <aside className="order-1 lg:order-2 shrink-0 lg:w-[92px] flex flex-row flex-wrap lg:flex-nowrap lg:flex-col gap-[2px] px-2 lg:px-0 lg:py-2 lg:pr-1.5 lg:border-l lg:border-[#4a3a1c] bg-black/30">
          {E.STASH_TABS.filter(([name])=>name!=='Premium Quad').map(([name],i)=>(
            <button key={name} disabled={name==='Premium'} title={name==='Premium'?'Premium — em breve':name}
              onClick={()=>name!=='Premium'&&setTab(name)}
              className={`flex-1 lg:flex-none min-w-0 whitespace-nowrap text-left px-2 py-[5px] lg:py-[7px] text-[11px] lg:text-[12px] tracking-wide border border-black/70 [text-shadow:0_1px_2px_#000] ${name==='Premium'?'text-[#777] grayscale opacity-45 cursor-not-allowed':tab===name?'text-gold-100 brightness-150 outline outline-1 outline-gold-400':'text-[#d8c9a3] opacity-80 hover:opacity-100'}`}
              style={{background:`linear-gradient(180deg,${TAB_COLOR[i%TAB_COLOR.length]},#14100a)`}}>{TAB_PT[name]||name}</button>))}
        </aside>
      </section>
      {/* ===== INVENTÁRIO ===== */}
      <section className={`flex-1 flex flex-col ${STONE} shadow-[inset_0_0_60px_rgba(0,0,0,.9)]`}>
        {header('INVENTÁRIO',<>
          <span className="flex gap-1.5 mr-9 pb-0.5">
            <PoeButton onClick={()=>setPanel('bench')}>🔨 Bancada</PoeButton>
            <PoeButton onClick={()=>setPanel('vendor')}>🪙 Mercador</PoeButton>
          </span>
          <button onClick={onBack} title="Fechar" className="absolute right-2.5 top-1.5 w-7 h-7 rounded-full border-2 border-[#6a5a34] bg-[radial-gradient(circle_at_38%_32%,#5a4630,#1c1408_75%)] text-gold-200 text-[13px] leading-none hover:border-gold-300">✕</button>
        </>)}
        <div className="px-3 pt-2 flex-1 flex flex-col min-h-0 overflow-y-auto">
          <div className="grid gap-[4px] mx-auto shrink-0"
            style={{gridTemplateColumns:'repeat(8,1fr)',gridTemplateRows:'repeat(6,1fr)',aspectRatio:'8/6',width:'min(680px,97%)'}}>
            <div className="flex items-center justify-center gap-1 border border-[#57492c] bg-black/60 text-[13px]" style={{gridArea:POS.swapL}}><b className="text-gold-300">I</b><span className="text-[#555]">II</span></div>
            <div className="border border-[#3a2f1c] bg-black/40" style={{gridArea:POS.swapR}}/>
            {['weapon','helmet','amulet','offhand','ring1','armor','ring2','gloves','belt','boots'].map(dollSlot)}
          </div>
          <div className="mx-auto mt-1.5 shrink-0 border border-[#4a3a1c] bg-black/55 shadow-[inset_0_0_22px_rgba(0,0,0,.9)] px-2 py-1" style={{width:'min(680px,97%)'}}>
            <div className="grid grid-cols-5 gap-1 w-[440px] max-w-full mx-auto">
              {ch.flasks.map((f,i)=>(
                <div key={i} title={`${f.name} — tecla ${i+1} · cargas ${f.charges}/${f.max}`} className="text-center">
                  <img src={`/sprites/flask-${['life','mana','quicksilver','granite','jade'][i]}.webp`} alt="" className="h-14 mx-auto object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,.9)]"/>
                </div>))}
            </div>
          </div>
          {/* grade 12x5 com ouro no canto da moldura */}
          <div className="mx-auto mt-2 shrink-0 border border-[#57492c] bg-[#05070b] shadow-[inset_0_0_26px_rgba(0,0,0,.95)]" style={{width:'min(680px,97%)'}}>
            <div className="flex items-center justify-between px-2 py-[3px] border-b border-[#3d3a30] bg-black/50">
              <span className="text-gold-300 text-[14px]">⛁ {E.curCount('Chaos Orb')*10+E.curCount('Orb of Alchemy')*3}</span>
              {generic&&<span className="text-[11px] text-[#9a8a68]" title={`Clique num item para guardar na aba ${TAB_PT[tab]||tab}; clique no guardado para devolver`}>{TAB_PT[tab]||tab}</span>}
            </div>
            <div className="grid grid-cols-12 gap-[2px] p-[3px]">
              {Array.from({length:60},(_,i)=>{const it=ch.inventory[i];return (
                <div key={i} className="aspect-square grid">{itemCell(it,i,item=>generic?store(item):setSel({item,where:'inventory'}))}</div>);})}
            </div>
          </div>
          <p className="mx-auto mt-auto pt-1.5 text-center text-[12px] text-[#8a7a5a]"
            dangerouslySetInnerHTML={{__html:sel?`<b class="text-gold-300">${E.SLOT_LABEL[sel.item.slot]}</b> — ${E.itemDesc(sel.item)}`
              :currency?`<span class="text-gold-300">${currency}</span> — selecione um item e clique em Aplicar.`
              :''}}/>
          {msg&&<p className="mx-auto mt-auto pt-1.5 text-center text-gold-300 text-sm">{msg}</p>}
          {(currency&&sel||sel)&&<div className="mx-auto flex gap-2 mt-1.5 pb-2 justify-center flex-wrap">
            {currency&&sel&&<PoeButton onClick={apply}>Aplicar {currency}</PoeButton>}
            {sel?.where==='inventory'&&<PoeButton onClick={equip}>Equipar</PoeButton>}
            {sel?.where==='gear'&&<PoeButton onClick={unequip}>Desequipar</PoeButton>}
          </div>}
        </div>
      </section>
    </div>

    {panel&&<div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 px-3 py-4">
      <div className="poe-panel w-[min(860px,97vw)] max-h-[94dvh] overflow-y-auto p-5">
        <div className="flex items-center justify-between">
          <Plaque>{panel==='bench'?'BANCADA DE CRAFT':'MERCADOR'}</Plaque>
          <button onClick={()=>setPanel(null)} className="w-7 h-7 rounded-full border-2 border-[#6a5a34] text-gold-200">✕</button>
        </div>
        {panel==='bench'&&<div className="mt-3">
          <p className="text-muted text-sm">Afixo garantido pagando currency. <b className="text-gold-200">1 crafted por item</b> — craftar outro substitui o anterior. Selecione o item no inventário/equipamento primeiro.</p>
          {sel?<p className="mt-2 text-gold-200" dangerouslySetInnerHTML={{__html:E.itemDesc(sel.item)}}/>
            :<p className="mt-2 text-[#e8a49a]">Nenhum item selecionado — feche, clique num item e volte.</p>}
          <div className="grid sm:grid-cols-2 gap-1.5 mt-3">
            {E.BENCH_CRAFTS.map(c=>{const cost=Object.entries(c.cost).map(([n,v])=>`${n} ×${v}`).join(' + ');
              const afford=Object.entries(c.cost).every(([n,v])=>E.curCount(n)>=v);
              return <button key={c.id} disabled={!sel||!afford}
                onClick={()=>act(()=>{const r=E.applyBenchCraft(sel.item,c.id,save.shared.currency);setMsg(r.msg);})}
                className={`border px-3 py-2 text-left text-sm ${sel&&afford?'border-gold-800 hover:border-gold-400 text-parchment':'border-[#2a2114] text-muted opacity-50'}`}>
                <b className="text-gold-200">{c.label}</b>
                {sel&&<span className="text-[#7fd8ff]"> +{E.benchCraftValue(c,sel.item.ilvl)}</span>}
                <span className="block text-[12px] text-muted">custo: {cost}{c.slots?' · slots: '+c.slots.map(x=>E.SLOT_LABEL[x]).join(', '):''}</span>
              </button>;})}
          </div>
        </div>}
        {panel==='vendor'&&<div className="mt-3 grid md:grid-cols-2 gap-4">
          <div>
            <h3 className="text-gold-300 tracking-[.18em]">VENDER</h3>
            <p className="text-muted text-[13px]">Marque itens do inventário. Receitas: RGB ligado → Chromatic · 6 soquetes → 7 Jeweller's · qualidade total 40% → Whetstone/Scrap · 3 iguais → Alchemy/Chaos · conjunto raro completo → 2–4 Chaos.</p>
            <div className="flex flex-col gap-1 mt-2 max-h-[300px] overflow-y-auto">
              {ch.inventory.map(it=>{const on=sellSel.includes(it.id);
                return <button key={it.id} onClick={()=>setSellSel(on?sellSel.filter(x=>x!==it.id):[...sellSel,it.id])}
                  className={`border px-2 py-1.5 text-left text-sm ${on?'border-gold-300 bg-[#4a3418]':'border-gold-900 bg-black/45'}`}>
                  {on?'☑ ':'☐ '}<span className={it.rarity==='rare'?'text-[#f3d27a]':it.rarity==='magic'?'text-[#7fb2ff]':it.rarity==='unique'?'text-[#e8a34a]':''}>{E.itemTitle(it)}</span>
                  <span className="text-muted text-[12px]"> · {E.SLOT_LABEL[it.slot]} · ilvl {it.ilvl}{it.quality?` · q${it.quality}%`:''}{it.sockets?.length?` · ${it.sockets.join('/')} (${it.links} ligados)`:''}</span>
                </button>;})}
              {!ch.inventory.length&&<p className="text-muted text-sm">Inventário vazio.</p>}
            </div>
            {(()=>{const items=ch.inventory.filter(i=>sellSel.includes(i.id));
              const {reward,notes}=E.vendorRecipeReward(items);
              return <div className="mt-2 border border-gold-900 bg-black/50 p-2 text-sm">
                <p className="text-gold-200">Você recebe: {Object.entries(reward).map(([n,v])=>`${n} ×${v}`).join(' · ')||'—'}</p>
                {notes.map(n=><p key={n} className="text-[12px] text-[#a8e6a1]">✦ {n}</p>)}
                <PoeButton className="mt-2" disabled={!items.length} onClick={()=>act(()=>{
                  ch.inventory=ch.inventory.filter(i=>!sellSel.includes(i.id));
                  for(const n in reward)save.shared.currency[n]=(save.shared.currency[n]||0)+reward[n];
                  setSellSel([]);setSel(null);
                  setMsg('Vendeu '+items.length+' item(ns): '+Object.entries(reward).map(([n,v])=>n+' ×'+v).join(', '));
                })}>Vender selecionados</PoeButton>
              </div>;})()}
          </div>
          <div>
            <h3 className="text-gold-300 tracking-[.18em]">COMPRAR</h3>
            <div className="flex flex-col gap-1.5 mt-2">
              {E.VENDOR_STOCK.map(st=>{const afford=Object.entries(st.cost).every(([n,v])=>E.curCount(n)>=v);
                return <button key={st.id} disabled={!afford}
                  onClick={()=>act(()=>{const r=E.buyVendor(save.shared,ch,st.id);setMsg(r.msg);})}
                  className={`border px-3 py-2 text-left text-sm ${afford?'border-gold-800 hover:border-gold-400 text-parchment':'border-[#2a2114] text-muted opacity-50'}`}>
                  <b className="text-gold-200">{st.label}</b>
                  <span className="block text-[12px] text-muted">custo: {Object.entries(st.cost).map(([n,v])=>`${n} ×${v} (tem ${E.curCount(n)})`).join(' + ')}</span>
                </button>;})}
            </div>
          </div>
        </div>}
        {msg&&<p className="mt-3 text-center text-gold-300 text-sm">{msg}</p>}
      </div>
    </div>}
    {tip&&<div className="fixed z-50 pointer-events-none w-[300px] poe-panel p-3 text-center"
      style={{left:Math.min(tip.x+16,innerWidth-320),top:Math.min(tip.y+16,innerHeight-220)}}
      dangerouslySetInnerHTML={{__html:`<div style="background:${tip.item.rarity==='rare'?'#3a2f0a':tip.item.rarity==='magic'?'#101a3a':'#222'};margin:-12px -12px 8px;padding:6px"><b class="text-gold-200">${E.itemTitle(tip.item)}</b></div>${E.itemDesc(tip.item)}`}}/>}
  </div>;
}
