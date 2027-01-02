import React,{useState,useEffect} from 'react';
import {Plaque,PoeButton,SearchBox,SocketOverlay,rarityBorder,RARITY_HEX,gemBorder,CURRENCY_BORDER,gemImg,GemTooltip,ItemIcon,itemIconScale,drawnIconUri} from '../components/ui.jsx';
import * as E from '../engine/engine.js';
import {matchesSearch,filterSearch,currencySearchFields,gemSearchFields,itemSearchFields,mapSearchFields,flaskSearchFields,jewelSearchFields,benchSearchFields,vendorSearchFields} from '../engine/search.js';
import {supportSpec} from '../engine/supports.js';
// Doll na grade da ref-inventario (8x6): arma/offhand 2x4 laterais, I/II internos
// no topo, elmo 2x2, armadura 2x3, amuleto/anel direita, anel esquerda,
// luvas 2x2, cinto 2x1, botas 2x2.
const POS={weapon:'1/1/5/3',swapL:'1/3/2/4',helmet:'1/4/3/6',swapR:'1/6/2/7',offhand:'1/7/5/9',
 amulet:'2/6/3/7',ring1:'3/3/4/4',armor:'3/4/6/6',ring2:'3/6/4/7',gloves:'5/1/7/3',belt:'6/4/7/6',boots:'5/7/7/9'};
const TAB_PT={Premium:'Premium',Currency:'Moedas',Essence:'Essências',Divination:'Divinação',Map:'Mapas',Fragment:'Fragmentos',Unique:'Únicos',Delve:'Delve',Blight:'Praga',Ultimatum:'Ultimato',Delirium:'Delírio',Gem:'Gemas',Flask:'Frascos',"Merchant's":'Mercador'};
const TAB_COLOR=['#c1273a','#1b7a6e','#d4af37','#7a1f2e','#14524a','#a8843c','#8e2438','#1f6e62','#c9a44e','#5e1622','#0f3d36','#b8912f','#93283e','#17685c','#d4af37']; // cacos do vitral: rubi/teal/ouro
const STONE="bg-[radial-gradient(300px_180px_at_0%_0%,rgba(193,39,58,.16),transparent_70%),radial-gradient(300px_180px_at_100%_0%,rgba(27,122,110,.18),transparent_70%),linear-gradient(rgba(10,10,15,.86),rgba(6,6,10,.95)),url(/arena-ground.webp)] bg-[length:auto,auto,auto,420px]";
// V1: ícone pela base/unique (items.js) com matiz próprio — ver ItemIcon.
const slug=n=>n.toLowerCase().replace(/'/g,'').replace(/ /g,'-');
const curCell=(name,effect,n,sel,onClick,dragProps)=>(
  <button key={name} title={`${name} — ${effect}`} onClick={e=>onClick(name,e)}
    onContextMenu={e=>{e.preventDefault();onClick(name,{...e,button:2});}} {...(dragProps||{})}
    className={`relative aspect-square border bg-[radial-gradient(ellipse_at_50%_40%,#161b24,#05070b_80%)] ${sel?'!border-gold-300':n?CURRENCY_BORDER:'border-[#1a1f28]'}`}>
    <img src={`/sprites/cur/${slug(name)}.png`} onError={e=>{e.currentTarget.src=drawnIconUri(name);}} alt=""
      className={`absolute inset-0 h-full w-full object-contain p-[3px] ${n?'':'grayscale opacity-30'}`}/>
    <span className={`absolute bottom-0 right-[3px] text-[11px] [text-shadow:0_1px_2px_#000,0_0_4px_#000] ${n?'text-[#e8e2d0]':'text-[#6a6a6a]'}`}>{n}</span>
  </button>);
const Section=({title,children,cols=12,hideEmpty=false})=>{
  const list=Array.isArray(children)?children.filter(Boolean):children;
  if(hideEmpty&&(!list||(Array.isArray(list)&&!list.length)))return null;
  return <div className="mb-2"><p className="text-[11px] tracking-[.2em] uppercase text-[#a8905e] border-b border-[#3d3423] pb-0.5 mb-1">{title}</p>
  <div className="grid gap-[2px] content-start" style={{gridTemplateColumns:`repeat(${cols},1fr)`}}>{children}</div></div>};
export default function Hideout({save,ch,onBack,refresh,initialPanel=null}){
  const [tab,setTab]=useState('Currency');
  const [sel,setSel]=useState(null);
  const [currency,setCurrency]=useState(null);
  const [msg,setMsg]=useState('');const [tip,setTip]=useState(null);const [gemTip,setGemTip]=useState(null);const [search,setSearch]=useState('');
  const [panel,setPanel]=useState(initialPanel);const [sellSel,setSellSel]=useState([]);
  const [benchSearch,setBenchSearch]=useState('');const [vendorSearch,setVendorSearch]=useState('');
  const [drag,setDrag]=useState(null);const [over,setOver]=useState('');const [dragHover,setDragHover]=useState(null);
  const [hoverSock,setHoverSock]=useState('');const [sockTip,setSockTip]=useState(null);
  const [armed,setArmed]=useState(false);const [vendorTip,setVendorTip]=useState(null);const [altDown,setAltDown]=useState(false);
  const [anointQuery,setAnointQuery]=useState('');const [anointNode,setAnointNode]=useState(null);
  const [flaskSlot,setFlaskSlot]=useState(null);const [entryTip,setEntryTip]=useState(null);
  E.normalizeInventory(ch);E.syncLoadout(ch);
  useEffect(()=>{const dn=e=>{if(e.key==='Alt')setAltDown(true);
      if(e.key==='Escape'){setArmed(false);setSel(null);}};
    const up=e=>{if(e.key==='Alt')setAltDown(false);};
    addEventListener('keydown',dn);addEventListener('keyup',up);
    return ()=>{removeEventListener('keydown',dn);removeEventListener('keyup',up);};},[]);
  const act=(fn)=>{fn();E.refillOverflow(ch);E.syncLoadout(ch);E.persist();refresh();};
  const say=r=>{if(r&&r.msg)setMsg(r.msg);return r;};
  const equipItem=it=>act(()=>{say(E.equipItem(ch,it));setSel(null);});
  const unequipSlot=slot=>act(()=>{say(E.unequipItem(ch,slot));setSel(null);});
  const equip=()=>equipItem(sel.item);
  const unequip=()=>unequipSlot(sel.item.slot);
  const apply=()=>act(()=>{if(!currency)return;
    if(E.curCount(currency)<=0){setMsg('Sem '+currency+' (inventário + baú).');return;}
    const r=E.applyCurrency(currency,sel?.item||null);
    if(r.ok)E.spendCurrency(save.shared,ch,currency,1);
    setMsg(r.msg);});
  /* Atalhos do PoE: Ctrl+clique transfere inventário<->baú (e vende no
     mercador); botão direito na currency arma ela e o clique esquerdo no
     item aplica (Shift mantém armada pra repetir); botão direito em item
     não identificado identifica; Shift+clique divide pilha; Alt no hover
     mostra tiers/faixas dos afixos. */
  const applyTo=(item,keep)=>act(()=>{
    if(!currency||E.curCount(currency)<=0){setMsg('Sem '+(currency||'currency')+' (inventário + baú).');setArmed(false);return;}
    const r=E.applyCurrency(currency,item);
    if(r.ok)E.spendCurrency(save.shared,ch,currency,1);
    setMsg(r.msg+(r.ok&&keep?' · Shift: continua armada':''));if(!keep)setArmed(false);});
  const identify=item=>act(()=>{
    if(E.curCount('Scroll of Wisdom')<=0){setMsg('Sem Scroll of Wisdom pra identificar.');return;}
    const r=E.applyCurrency('Scroll of Wisdom',item);
    if(r.ok)E.spendCurrency(save.shared,ch,'Scroll of Wisdom',1);
    setMsg(r.msg);setSel({item,where:ch.gear[item.slot]===item?'gear':'inventory'});});
  const transferEntry=entry=>act(()=>{say(E.depositEntry(save.shared,ch,entry,tab));setSel(null);});
  const armCurrency=name=>{if(E.curCount(name)<=0){setMsg('Sem '+name+'.');return;}
    setCurrency(name);setArmed(true);
    setMsg(name+' armada — clique esquerdo num item pra aplicar · Shift+clique repete · Esc/clique direito de novo desarma');};
  const stashCurrencyClick=(name,e)=>{
    if(e&&(e.ctrlKey||e.metaKey)){act(()=>{const n=E.withdrawCurrency(save.shared,ch,name);
      setMsg(n?name+' ×'+n+' → inventário (Ctrl+clique)':'Sem '+name+' no baú.');});return;}
    if(e&&e.button===2){if(armed&&currency===name){setArmed(false);setMsg('');}else armCurrency(name);return;}
    if(e&&e.shiftKey){act(()=>{const n=E.withdrawCurrency(save.shared,ch,name,Math.ceil(E.stashCount(name)/2));
      setMsg(n?name+' ×'+n+' → inventário (metade da pilha)':'Sem '+name+' no baú.');});return;}
    setCurrency(name);};
  const itemClick=(item,where,e)=>{
    if(armed&&currency){applyTo(item,e.shiftKey);return;}
    if(e.ctrlKey||e.metaKey){
      if(where==='gear')unequipSlot(item.slot);
      else transferEntry(item);
      return;}
    if(e.shiftKey||e.altKey){setSel({item,where});return;}
    if(where==='gear')unequipSlot(item.slot);else equipItem(item);};
  const itemRightClick=(item,where)=>{
    if(armed&&currency){applyTo(item,false);return;}
    if(!item.identified){identify(item);return;}
    setSel({item,where});};
  const useQuality=entry=>act(()=>{ // quality é definitiva: vale pra QUALQUER gema soquetada, inclusive suporte sozinho
    const socketed=[];for(const slot in ch.gear||{}){const it=ch.gear[slot];
      for(const g of it?.gems||[])if(g)socketed.push(g);}
    if(!socketed.length){setMsg('Soquete uma gema primeiro.');return;}
    const g=[...socketed].sort((a,b)=>(a.quality||0)-(b.quality||0))[0];
    if((g.quality||0)>=20){setMsg('Quality já no máximo nas gemas soquetadas.');return;}
    g.quality=Math.min(20,(g.quality||0)+entry.amount);E.syncLoadout(ch);
    E.removeEntry(ch,entry,1);setMsg('Quality +'+entry.amount+'% → '+g.name+' (definitivo)');});
  // ---- drag & drop (HTML5) + clique esquerdo como alternativa ----
  const dragStart=(payload)=>e=>{setDrag(payload);setTip(null);setSockTip(null);setGemTip(null);
    e.dataTransfer.effectAllowed='move';
    try{e.dataTransfer.setData('text/plain',payload.type);}catch(_){}};
  const dropProps=(key,fn)=>({onDragOver:e=>{e.preventDefault();e.dataTransfer.dropEffect='move';setOver(key);},
    onDragLeave:()=>setOver(o=>o===key?'':o),
    onDrop:e=>{e.preventDefault();e.stopPropagation();setOver('');const d=drag;setDrag(null);if(d)fn(d);}});
  const socketFromDrag=(d,item,idx)=>act(()=>{
    if(d.type==='stashGem'){save.shared.gemStash=(save.shared.gemStash||[]).filter(g=>g!==d.entry);
      E.addToInventory(ch,d.entry);say(E.socketGem(ch,d.entry,item,idx));}
    else if(d.type==='gem')say(E.socketGem(ch,d.entry,item,idx));
    else if(d.type==='socketed'){
      if(d.item===item&&d.index===idx)return;
      const src=d.item.gems[d.index];if(!src)return;
      const targetIdx=(idx===undefined||idx===null)
        ?item.sockets.findIndex((c,i)=>!item.gems?.[i]&&E.socketFits(c,src.name)):idx;
      if(targetIdx<0||!E.socketFits(item.sockets[targetIdx],src.name)){
        setMsg('Cor não combina com esse soquete.');return;}
      const displaced=item.gems?.[targetIdx]||null;
      say(E.unsocketGem(ch,d.item,d.index));
      const entry=ch.inventory.find(x=>x.kind==='gem'&&x.name===src.name);
      if(entry)say(E.socketGem(ch,entry,item,targetIdx));
      if(displaced&&E.socketFits(d.item.sockets[d.index],displaced.name)){
        const back=ch.inventory.find(x=>x.kind==='gem'&&x.name===displaced.name);
        if(back)E.socketGem(ch,back,d.item,d.index);}
    }});
  const dropOnSlot=(slot,d)=>{
    if(d.type==='entry'&&d.entry.kind==='item'&&d.entry.slot===slot)equipItem(d.entry);
    else if(d.type==='gem'||d.type==='stashGem')socketFromDrag(d,ch.gear[slot]);
    else if(d.type==='entry')setMsg('Esse item não cabe em '+E.SLOT_LABEL[slot]+'.');};
  const dropOnStash=(targetTab,d)=>act(()=>{
    if(d.type==='entry')say(E.depositEntry(save.shared,ch,d.entry,targetTab||tab));
    else if(d.type==='gear'){const it=ch.gear[d.slot];say(E.unequipItem(ch,d.slot));
      if(it)say(E.depositEntry(save.shared,ch,it,targetTab||tab));}
    else if(d.type==='socketed'){const g=d.item.gems[d.index];say(E.unsocketGem(ch,d.item,d.index));
      const e=ch.inventory.find(x=>x.kind==='gem'&&x.name===g.name);if(e)say(E.depositEntry(save.shared,ch,e,'Gem'));}
    else if(d.type==='gem')say(E.depositEntry(save.shared,ch,d.entry,'Gem'));});
  /* Encaixe PoE: soltar numa célula move o RETÂNGULO inteiro pra lá
     (highlight verde = cabe, vermelho = sobrepõe/estoura). Transferência
     entre baú/inventário/gear também pousa na célula soltada. */
  const dragEntryOf=d=>!d?null:d.entry||d.item
    ||(d.type==='gear'?ch.gear[d.slot]:d.type==='socketed'?{kind:'gem'}
    :d.type==='stashCurrency'?{kind:'currency'}:null);
  const boardProps=(key,cols,rows,entries,onDropCell)=>({
    onDragOver:e=>{if(!drag)return;e.preventDefault();e.dataTransfer.dropEffect='move';
      const r=e.currentTarget.getBoundingClientRect();const de=dragEntryOf(drag);
      const[w,h]=E.entrySize(de);
      const cx=Math.floor((e.clientX-r.left)/r.width*cols-w/2+0.5);
      const cy=Math.floor((e.clientY-r.top)/r.height*rows-h/2+0.5);
      const x=Math.max(0,Math.min(cols-w,cx)),y=Math.max(0,Math.min(rows-h,cy));
      const ok=E.canPlace(entries,de,x,y,cols,rows,entries.includes(de)?de:null);
      setDragHover(prev=>prev&&prev.key===key&&prev.x===x&&prev.y===y&&prev.ok===ok?prev:{key,x,y,w,h,ok});},
    onDragLeave:e=>{if(!e.currentTarget.contains(e.relatedTarget))setDragHover(null);},
    onDrop:e=>{e.preventDefault();e.stopPropagation();const d=drag;const hov=dragHover;
      setDrag(null);setDragHover(null);setOver('');
      if(d&&hov&&hov.key===key)onDropCell(d,hov.x,hov.y);}});
  const gridBoard=(key,cols,rows,entries,render,onDropCell,className='',style={})=>(
    <div className={`relative ${className}`} style={{aspectRatio:`${cols}/${rows}`,...style}}
      {...boardProps(key,cols,rows,entries,onDropCell)}>
      <div className="absolute inset-0 grid" style={{gridTemplateColumns:`repeat(${cols},1fr)`,gridTemplateRows:`repeat(${rows},1fr)`}}>
        {Array.from({length:cols*rows},(_,i)=>(
          <div key={i} className="border border-[#1d2431] bg-[radial-gradient(ellipse_at_50%_40%,#101623,#05070d_82%)]"/>))}
      </div>
      {(entries||[]).filter(e=>Number.isInteger(e.gx)&&Number.isInteger(e.gy)).map(e=>{
        const[w,h]=E.entrySize(e);
        return <div key={e.id||e.name} className="absolute" style={{
          left:`${e.gx/cols*100}%`,top:`${e.gy/rows*100}%`,
          width:`${w/cols*100}%`,height:`${h/rows*100}%`,padding:1}}>{render(e)}</div>;})}
      {dragHover?.key===key&&<div className="absolute pointer-events-none z-20 border-2"
        style={{left:`${dragHover.x/cols*100}%`,top:`${dragHover.y/rows*100}%`,
          width:`${dragHover.w/cols*100}%`,height:`${dragHover.h/rows*100}%`,
          borderColor:dragHover.ok?'#46c26a':'#e5484d',
          background:dragHover.ok?'rgba(70,194,106,.18)':'rgba(229,72,77,.20)'}}/>}
    </div>);
  const dropOnInventoryCell=(d,x,y)=>act(()=>{
    const moveHere=e=>{if(e&&ch.inventory.includes(e)){
      const r=E.moveInventoryEntry(ch,e,x,y);if(!r.ok)setMsg(r.msg);}};
    if((d.type==='entry'||d.type==='gem')&&ch.inventory.includes(d.entry)){moveHere(d.entry);return;}
    if(d.type==='gear'){const it=ch.gear[d.slot];say(E.unequipItem(ch,d.slot));moveHere(it);return;}
    if(d.type==='stashItem'){say(E.retrieveEntry(save.shared,ch,d.item));moveHere(d.item);return;}
    if(d.type==='stashGem'){save.shared.gemStash=(save.shared.gemStash||[]).filter(g=>g!==d.entry);
      E.addToInventory(ch,d.entry);setMsg(d.entry.name+' → inventário');moveHere(d.entry);return;}
    if(d.type==='stashJewel'){save.shared.jewelStash=(save.shared.jewelStash||[]).filter(g=>g!==d.entry);
      E.addToInventory(ch,d.entry);setMsg(d.entry.name+' → inventário');moveHere(d.entry);return;}
    if(d.type==='stashFlask'){save.shared.flaskStash=(save.shared.flaskStash||[]).filter(g=>g!==d.entry);
      E.addToInventory(ch,d.entry);setMsg(d.entry.name+' → inventário');moveHere(d.entry);return;}
    if(d.type==='socketed'){const g=d.item.gems[d.index];say(E.unsocketGem(ch,d.item,d.index));
      moveHere(ch.inventory.find(e=>e.kind==='gem'&&e.name===g?.name));return;}
    if(d.type==='stashCurrency'){const n=E.withdrawCurrency(save.shared,ch,d.name);
      setMsg(n?d.name+' ×'+n+' → inventário':'Sem '+d.name+' no baú.');}});
  const dropOnStashCell=(targetTab,d,x,y)=>act(()=>{
    if(d.type==='stashItem'&&(d.item._tab||"Merchant's")===targetTab){
      const r=E.moveStashEntry(save.shared,d.item,x,y);if(!r.ok)setMsg(r.msg);return;}
    if(d.type==='entry'||d.type==='gem'){
      const r=E.depositEntry(save.shared,ch,d.entry,targetTab);say(r);
      if(r.ok&&d.entry._tab===targetTab)E.moveStashEntry(save.shared,d.entry,x,y);return;}
    if(d.type==='gear'){const it=ch.gear[d.slot];say(E.unequipItem(ch,d.slot));
      if(it){const r=E.depositEntry(save.shared,ch,it,targetTab);say(r);
        if(r.ok&&it._tab===targetTab)E.moveStashEntry(save.shared,it,x,y);}return;}
    if(d.type==='stashItem'){say(E.retrieveEntry(save.shared,ch,d.item));
      const r=E.depositEntry(save.shared,ch,d.item,targetTab);say(r);
      if(r.ok&&d.item._tab===targetTab)E.moveStashEntry(save.shared,d.item,x,y);return;}
    if(d.type==='socketed'){const g=d.item.gems[d.index];say(E.unsocketGem(ch,d.item,d.index));
      const e=ch.inventory.find(v=>v.kind==='gem'&&v.name===g?.name);
      if(e)say(E.depositEntry(save.shared,ch,e,'Gem'));}});
  const dropOnBench=d=>{ // arrastar item (inventário/equipado/baú) pro slot da bancada
    const it=d.type==='gear'?ch.gear[d.slot]:d.type==='entry'&&d.entry.kind==='item'?d.entry:d.type==='stashItem'?d.item:null;
    if(it){setSel({item:it,where:d.type==='gear'?'gear':d.type==='stashItem'?'stash':'inventory'});
      setMsg(E.itemTitle(it)+' na bancada — escolha o craft.');}
    else setMsg('Arraste um equipamento pra bancada.');};
  /* Busca unificada: nome OU tag OU efeito/stats, sem acento, PT/EN.
     "minion" acha ativa tag Minion, suporte de minion, item/craft com
     afixo de minion; "fogo" acha tag Fire e resistência a fogo. */
  const CAT_PT={basic:'basica orb moeda',shard:'fragmento shard',essence:'essencia',delve:'delve fossil ressonador',
    blight:'praga oleo anoint',ultimatum:'ultimato catalisador',delirium:'delirio simulacrum',breach:'breach fragmento',
    legion:'legion fragmento',incursion:'incursion fragmento',ritual:'ritual fragmento',expedition:'expedition fragmento',
    endgame:'endgame fragmento convite',tainted:'maculada tainted',harbinger:'harbinger',heist:'heist',necropolis:'necropolis allflame alma assombrado lantern arimor',
    sentinel:'sentinel',bestiary:'bestiary',kalandra:'kalandra espelho mirror',harvest:'harvest colheita lifeforce grove'};
  const currencyFields=c=>currencySearchFields(c,CAT_PT[c?.[1]]||c?.[1]||'');
  const currencyByName=name=>E.CURRENCIES.find(c=>c[0]===name);
  const gemFields=(g)=>{
    const name=typeof g==='string'?g:g?.name;
    const active=E.ACTIVE_MAP[name],support=E.SUPPORT_MAP[name];
    return gemSearchFields({name,kind:support?'support':'active',tags:active?.tags||[],
      color:E.COLOR_PT[E.gemColor(name)]||E.gemColor(name),req:active?.req||support?.req,
      spec:support?supportSpec(name):null,quality:typeof g==='object'?g?.quality:null});};
  const itemFields=it=>itemSearchFields(it,{slotLabel:E.SLOT_LABEL[it?.slot]||'',
    desc:it?E.itemDesc(it):'',gemFields:(it?.gems||[]).filter(Boolean).map(gemFields)});
  const mapFields=m=>mapSearchFields(m,E.mapModLabels(m));
  const entryFields=e=>!e?[]:e.kind==='item'?itemFields(e)
    :e.kind==='gem'?gemFields(e)
    :e.kind==='currency'?currencyFields(currencyByName(e.name)||[e.name,'basic',''])
    :e.kind==='map'?mapFields(e.map)
    :e.kind==='card'?['Carta do Destino card divinacao stacked deck',e.name]
    :e.kind==='quality'?['quality qualidade gema gemcutter melhoria',e.amount]
    :e.kind==='jewel'?jewelSearchFields(e)
    :e.kind==='flask'?flaskSearchFields(e)
    :e.kind==='organ'?['metamorph parte organ tanque tane',e.name,e.partId]:[e.name,e.kind];
  const byCat=(cats)=>filterSearch(E.CURRENCIES.filter(c=>cats.includes(c[1])),search,currencyFields);
  const cell=([name,,effect])=>curCell(name,effect+' · baú '+E.stashCount(name)+' · inventário '+E.invCurrencyCount(ch,name)+' · Ctrl+clique retira · botão direito arma · Shift+clique metade',E.curCount(name),currency===name&&armed,stashCurrencyClick,{draggable:E.stashCount(name)>0,onDragStart:dragStart({type:'stashCurrency',name})});
  const generic=['Unique',"Merchant's"].includes(tab);
  const storedAll=(save.shared.stashItems||[]).filter(it=>(it._tab||'Premium')===tab);
  const stored=filterSearch(storedAll,search,itemFields);
  const TAB_CATS={Currency:['basic','shard','tainted','harbinger','heist','sentinel','bestiary','kalandra'],
    Essence:['essence'],Delve:['delve'],Blight:['blight'],Ultimatum:['ultimatum'],Delirium:['delirium'],
    Fragment:['breach','legion','incursion','ritual','expedition','endgame','harvest','necropolis']};
  const allGems=[...ch.inventory.filter(e=>e.kind==='gem'),...(save.shared.gemStash||[]),
    ...Object.values(ch.gear).flatMap(it=>(it?.gems||[]).filter(Boolean))];
  const stashSearchCount=(name=tab)=>{
    if(TAB_CATS[name])return byCat(TAB_CATS[name]).length;
    if(name==='Map')return filterSearch(save.shared.maps||[],search,mapFields).length;
    if(name==='Gem')return filterSearch(allGems,search,gemFields).length
      +filterSearch([...ch.inventory.filter(e=>e.kind==='jewel'),...(save.shared.jewelStash||[]),
        ...Object.values(ch.jewels||{})],search,jewelSearchFields).length;
    if(name==='Flask')return filterSearch([...(ch.flasks||[]),
      ...ch.inventory.filter(e=>e.kind==='flask'),...(save.shared.flaskStash||[])],search,flaskSearchFields).length;
    if(name==='Divination')return matchesSearch(search,'Carta do Destino card divinacao stacked deck')?(save.shared.cards||0):0;
    if(name==='Unique')return filterSearch(save.shared.uniques||[],search,u=>[u,'unique unico colecao']).length
      +filterSearch((save.shared.stashItems||[]).filter(it=>(it._tab||'')==='Unique'),search,itemFields).length;
    if(name==="Merchant's")return filterSearch((save.shared.stashItems||[]).filter(it=>(it._tab||'')==="Merchant's"),search,itemFields).length;
    return 0;};
  const stashSearchTotal=(name=tab)=>{
    if(TAB_CATS[name])return E.CURRENCIES.filter(c=>TAB_CATS[name].includes(c[1])).length;
    if(name==='Map')return (save.shared.maps||[]).length;
    if(name==='Gem')return allGems.length+ch.inventory.filter(e=>e.kind==='jewel').length
      +(save.shared.jewelStash||[]).length+Object.keys(ch.jewels||{}).length;
    if(name==='Flask')return (ch.flasks||[]).length+ch.inventory.filter(e=>e.kind==='flask').length
      +(save.shared.flaskStash||[]).length;
    if(name==='Divination')return save.shared.cards||0;
    if(name==='Unique')return (save.shared.uniques||[]).length+(save.shared.stashItems||[]).filter(it=>(it._tab||'')==='Unique').length;
    if(name==="Merchant's")return (save.shared.stashItems||[]).filter(it=>(it._tab||'')==="Merchant's").length;
    return 0;};
  const store=(it)=>act(()=>{say(E.depositEntry(save.shared,ch,it,tab));setSel(null);});
  const retrieve=(it)=>act(()=>{say(E.retrieveEntry(save.shared,ch,it));setSel(null);});
  const gemIcon=g=>gemImg(g.name,g.gemKind); // imagem da gema, não desenho do ataque
  const gemFallback=name=>'/sprites/gem-'+(E.gemColor(name)==='white'?'blue':E.gemColor(name))+'.webp';
  // Borda por raridade/tipo em toda célula: item raridade PoE, mapa a
  // raridade dele, gema a cor dela, currency/carta dourado discreto.
  const entryBorder=e=>e.kind==='item'||e.kind==='jewel'||e.kind==='flask'?rarityBorder(e.rarity)
    :e.kind==='map'?rarityBorder(e.map?.rarity)
    :e.kind==='gem'?gemBorder(E.gemColor(e.name))
    :e.kind==='quality'?'border-[#2e7a6a]':CURRENCY_BORDER;
  // Soquete = alvo circular próprio ACIMA do item. Dentro do círculo
  // (+2px): hover/clique/drag são da gema. Fora (canto do quadrado): o
  // evento segue pro item (mover/equipar), como se o soquete não estivesse ali.
  const COLOR_PT={red:'vermelho',green:'verde',blue:'azul',white:'branco (qualquer gema)'};
  // Overlay de soquetes por cima da arte limpa do item (anel colorido,
  // link dourado só entre ligados, gema facetada quando ocupada).
  const socketOverlay=(it,size=24,parentPayload=null,ctx='')=>it?.sockets?.length>0&&(
    <span className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
      <SocketOverlay item={it} size={size} gemColorOf={g=>E.gemColor(g.name)}
        renderSocket={(idx,visual,style)=>{
        const g=it.gems&&it.gems[idx];const grp=E.linkGroups(it).find(gr=>gr.includes(idx))||[idx];const linked=grp.length>1;
        const key='sock'+ctx+(it.id||it.name)+idx;
        const inside=e=>E.socketHitTest(e.clientX,e.clientY,e.currentTarget.getBoundingClientRect());
        const verdict=E.socketDropState(drag,it.sockets[idx]);
        const isOver=over===key,isHover=hoverSock===key;
        const tipText=g?`${g.name} — soquete ${idx+1} ${COLOR_PT[it.sockets[idx]]} · grupo ${grp.map(i=>i+1).join('+')} · clique remove · arraste a gema`
          :`Soquete ${idx+1} ${COLOR_PT[it.sockets[idx]]} · grupo ${grp.map(i=>i+1).join('+')}${linked?'':' (solto)'} — arraste uma gema aqui`;
        return <span key={idx} data-socket={idx}
          draggable={!!g}
          onMouseMove={e=>{
            if(!inside(e)){if(isHover){setHoverSock('');setSockTip(null);setGemTip(null);}return;}
            e.stopPropagation();setTip(null);
            if(!isHover)setHoverSock(key);
            if(!drag){if(g)setGemTip({x:e.clientX,y:e.clientY,gem:g,extra:`Soquetada em ${it.name} · soquete ${idx+1} ${COLOR_PT[it.sockets[idx]]} · grupo ${grp.map(i=>i+1).join('+')} · clique remove · arraste a gema`});else setSockTip({x:e.clientX,y:e.clientY,text:tipText});}}}
          onMouseLeave={()=>{if(isHover)setHoverSock('');setSockTip(null);setGemTip(null);}}
          onClick={e=>{
            if(!inside(e))return; // canto: clique do item (equipa/desequipa)
            e.stopPropagation();setSockTip(null);
            if(g)act(()=>say(E.unsocketGem(ch,it,idx)));
            else setMsg(tipText+'.');}}
          onDragStart={e=>{
            e.stopPropagation(); // nunca deixa o pai sobrescrever o payload
            if(inside(e)&&g){dragStart({type:'socketed',item:it,index:idx})(e);}
            else if(parentPayload){
              dragStart(parentPayload)(e);
              const cell=e.currentTarget.closest('[data-itemcell]');
              if(cell){try{e.dataTransfer.setDragImage(cell,cell.offsetWidth/2,cell.offsetHeight/2);}catch(_){}}
            } else if(g)dragStart({type:'socketed',item:it,index:idx})(e);}}
          onDragOver={e=>{
            if(!inside(e)){if(isOver)setOver('');return;} // fora: drop é do item
            e.preventDefault();e.stopPropagation();
            e.dataTransfer.dropEffect=verdict==='bad'?'none':'move';
            if(!isOver)setOver(key);}}
          onDragLeave={()=>{if(isOver)setOver('');}}
          onDrop={e=>{
            if(!inside(e))return; // fora do círculo: pai recebe (auto-soquete/mover)
            e.preventDefault();e.stopPropagation();setOver('');
            const d=drag;setDrag(null);if(!d)return;
            if(verdict==='bad'){setMsg('Cor não combina: soquete '+COLOR_PT[it.sockets[idx]]+'.');return;}
            if(verdict==='ok')socketFromDrag(d,it,idx);}}
          className="rounded-full flex items-center justify-center transition-shadow"
          style={{...style,
            cursor:isHover?'pointer':undefined,
            boxShadow:isOver?(verdict==='bad'?'0 0 0 2px #e5484d,0 0 10px #e5484d':'0 0 0 2px #46c26a,0 0 10px #46c26a')
              :isHover?'0 0 0 2px #d8b978,0 0 8px rgba(216,185,120,.8)':undefined}}>
          {visual}
        </span>;}}/>
    </span>);
  const dollSlot=(slot)=>{
    const it=ch.gear[slot];
    return <div key={slot} data-itemcell draggable={!!it} onDragStart={it?dragStart({type:'gear',slot,item:it}):undefined}
      onClick={e=>{if(it)itemClick(it,'gear',e);}}
      onContextMenu={e=>{e.preventDefault();if(it)itemRightClick(it,'gear');}}
      onMouseMove={e=>it&&!drag&&setTip({x:e.clientX,y:e.clientY,item:it})} onMouseLeave={()=>setTip(null)}
      {...dropProps('slot'+slot,d=>dropOnSlot(slot,d))}
      className={`relative overflow-hidden ${it&&search.trim()&&!matchesSearch(search,itemFields(it))?'opacity-35 grayscale':''} ${it&&search.trim()&&matchesSearch(search,itemFields(it))?'outline outline-2 outline-gold-300':''} ${it?'cursor-grab':'cursor-default'} border-2 bg-[radial-gradient(ellipse_at_50%_42%,#232a36,#0a0c10_80%)] shadow-[inset_0_0_18px_rgba(0,0,0,.9),inset_0_0_0_1px_rgba(216,185,120,.14)] ${over==='slot'+slot?'!border-gold-300 brightness-150':sel?.item===it&&it?'!border-white':it?rarityBorder(it.rarity):'border-[#57492c]'}`}
      style={{gridArea:POS[slot]}} title={E.SLOT_LABEL[slot]+(it?' — '+E.itemTitle(it)+' · clique desequipa · arraste pro inventário/baú · botão direito seleciona':' (vazio) — solte um item aqui')}>
      {it?<ItemIcon item={it} variant="doll" className="absolute inset-0 pointer-events-none"/>
        :<img src={`/sprites/item-${slot.replace(/\d$/,'')}.webp`} alt="" draggable={false}
          className="absolute inset-0 w-full h-full object-contain p-1 pointer-events-none opacity-35 grayscale" style={{transform:`scale(${itemIconScale(slot,'doll')})`}}
          onError={e=>{e.currentTarget.style.display='none';}}/>}
      {it&&socketOverlay(it,['weapon','offhand','armor'].includes(slot)?27:['gloves','boots','belt'].includes(slot)?19:14,{type:'gear',slot,item:it},'doll'+slot)}
    </div>;};
  const entryTitle=e=>e.kind==='currency'?e.name+' ×'+e.count+' — clique seleciona pra aplicar · arraste pro baú pra depositar'
    :e.kind==='gem'?e.name+(e.quality?' q'+e.quality+'%':'')+' (nv.1 na run)'+' — arraste pro soquete do item'
    :e.kind==='map'?(e.map.blighted?'🍄 ':'')+(e.map.name||'Mapa Tier '+e.map.tier)+(e.map.blighted?' — defesa da bomba de Cassia, recompensa ×3':'')+' — arraste pro baú ou entre pelo hub'
    :e.kind==='card'?'🃏 '+(e.name||'Carta do Destino')+' ×'+e.count+' — conjunto completo troca no mercador · arraste pro baú (Divinação)'
    :e.kind==='quality'?'Melhoria de quality +'+e.amount+'% — clique pra aplicar na gema soquetada de menor quality (definitivo)'
    :e.kind==='jewel'?e.name+' ('+e.rarity+') — soquete num soquete de joia alocado na árvore · Ctrl+clique guarda no baú'
    :e.kind==='flask'?e.name+' ('+e.rarity+(e.quality?' q'+e.quality+'%':'')+') — clique equipa no slot '+(flaskSlot!==null?flaskSlot+1:'do mesmo tipo')+' · arraste pro slot · Ctrl+clique guarda no baú'
    :e.kind==='organ'?(e.icon||'🧪')+' Parte do Metamorph: '+e.name+' ×'+e.count+' — monte o boss no tanque de Tane durante a run (3–5 partes)'
    :E.itemTitle(e)+' — Ctrl+clique transfere · direito arma currency/identifica · Shift divide/repete · Alt detalhes';
  const entryCell=(entry,i)=>{
    if(!entry)return null;
    const isItem=entry.kind==='item';
    return <div key={entry.id||i} data-itemcell draggable onDragStart={dragStart(entry.kind==='gem'?{type:'gem',entry}:{type:'entry',entry})}
      onClick={e=>{
        if(armed&&currency&&(entry.kind==='jewel'||entry.kind==='flask')){applyTo(entry,e.shiftKey);return;}
        if(isItem)itemClick(entry,'inventory',e);
        else if(e.ctrlKey||e.metaKey)transferEntry(entry);
        else if(entry.kind==='flask')act(()=>{say(E.equipFlask(ch,entry,flaskSlot));setFlaskSlot(null);});
        else if(e.shiftKey&&(entry.count||1)>1)act(()=>say(E.splitStack(ch,entry)));
        else if(entry.kind==='currency')setCurrency(entry.name);
        else if(entry.kind==='quality')useQuality(entry);
        else setMsg(entryTitle(entry));}}
      onContextMenu={e=>{e.preventDefault();
        if(isItem)itemRightClick(entry,'inventory');
        else if(entry.kind==='currency'){if(armed&&currency===entry.name){setArmed(false);setMsg('');}else armCurrency(entry.name);}
        else if(entry.kind==='quality')useQuality(entry);
        else setMsg(entryTitle(entry));}}
      onMouseMove={e=>{if(drag)return;if(isItem)setTip({x:e.clientX,y:e.clientY,item:entry});
        else if(entry.kind==='gem')setGemTip({x:e.clientX,y:e.clientY,gem:entry,extra:'No inventário · arraste pro soquete do item · Ctrl+clique guarda no baú'});
        else if(entry.kind==='jewel')setEntryTip({x:e.clientX,y:e.clientY,html:E.jewelDesc(entry)});
        else if(entry.kind==='flask')setEntryTip({x:e.clientX,y:e.clientY,html:E.flaskDesc(entry)});}}
      onMouseLeave={()=>{setTip(null);setGemTip(null);setEntryTip(null);}}
      onDragOver={e=>{if((drag?.type==='gem'||drag?.type==='stashGem')&&isItem){
        e.preventDefault();e.stopPropagation();setOver('inv'+i);}}}
      onDragLeave={()=>setOver(o=>o==='inv'+i?'':o)}
      onDrop={e=>{if((drag?.type==='gem'||drag?.type==='stashGem')&&isItem){
        e.preventDefault();e.stopPropagation();setOver('');const d=drag;setDrag(null);socketFromDrag(d,entry);}}}
      title={entry.kind==='gem'?undefined:entryTitle(entry)+' · ocupa '+E.sizeLabel(entry)}
      className={`relative h-full w-full min-h-0 overflow-hidden cursor-grab border-2 ${search.trim()&&!matchesSearch(search,entryFields(entry))?'opacity-35 grayscale':''} ${search.trim()&&matchesSearch(search,entryFields(entry))?'outline outline-2 outline-gold-300':''} bg-[radial-gradient(ellipse_at_50%_40%,#161d2a,#05070d_82%)] shadow-[inset_0_0_10px_rgba(0,0,0,.85)] ${entryBorder(entry)} ${sel?.item===entry?'!border-white':''} ${over==='inv'+i?'!border-gold-300 brightness-150':''}`}>
      {isItem&&<><ItemIcon item={entry} variant="grid" rect={E.entrySize(entry)} className="absolute inset-0 pointer-events-none"/>
        {socketOverlay(entry,E.entrySize(entry)[1]>=3?25:E.entrySize(entry)[0]>=2&&E.entrySize(entry)[1]===2?20:14,{type:'entry',entry},'inv'+i)}</>}
      {entry.kind==='currency'&&<img src={`/sprites/cur/${slug(entry.name)}.png`} onError={e=>{e.currentTarget.src=drawnIconUri(entry.name);}} alt="" draggable={false} className="absolute inset-0 w-full h-full object-contain p-[3px] pointer-events-none"/>}
      {entry.kind==='gem'&&<img src={gemIcon(entry)} onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src=gemFallback(entry.name);}} alt="" draggable={false} className="absolute inset-0 w-full h-full object-contain p-[3px] pointer-events-none"/>}
      {entry.kind==='map'&&<img src="/sprites/maps/academy-map.png" alt="" draggable={false} className="absolute inset-0 w-full h-full object-contain p-[3px] pointer-events-none"/>}
      {entry.kind==='card'&&<img src="/sprites/cur/stacked-deck.png" onError={e=>{e.currentTarget.src='/sprites/orb-chaos.webp';}} alt="" draggable={false} className="absolute inset-0 w-full h-full object-contain p-[3px] pointer-events-none"/>}
      {entry.kind==='quality'&&<span className="absolute inset-0 flex items-center justify-center text-[#7fe0c8] text-[15px] pointer-events-none">✦+{entry.amount}%</span>}
      {entry.kind==='jewel'&&<span className="absolute inset-0 flex items-center justify-center text-[22px] pointer-events-none" style={{color:entry.color,textShadow:'0 2px 6px #000'}}>{entry.icon}</span>}
      {entry.kind==='organ'&&<span className="absolute inset-0 flex items-center justify-center text-[22px] pointer-events-none" style={{color:entry.color||'#7fe08a',textShadow:'0 2px 6px #000'}}>{entry.icon||'🧪'}</span>}
      {entry.kind==='flask'&&<img src={`/sprites/flask-${entry.sprite||'life'}.webp`} alt="" draggable={false} className="absolute inset-0 w-full h-full object-contain p-[3px] pointer-events-none"/>}
      {entry.kind==='flask'&&entry.quality>0&&<span className="absolute top-0 right-[3px] text-[10px] text-[#7fe0c8] pointer-events-none">{entry.quality}%</span>}
      {(entry.count>1||entry.kind==='currency')&&<span className="absolute bottom-0 right-[3px] text-[11px] text-[#e8e2d0] [text-shadow:0_1px_2px_#000,0_0_4px_#000] pointer-events-none">{entry.count}</span>}
      {entry.kind==='map'&&<span className={`absolute bottom-0 right-[3px] text-[11px] pointer-events-none ${entry.map.blighted?'text-[#c9f27a] font-bold':'text-[#e8e2d0]'}`}>{entry.map.blighted?'🍄':''}T{entry.map.tier}</span>}
      {entry.kind==='gem'&&entry.quality>0&&<span className="absolute bottom-0 right-[3px] text-[10px] text-[#7fe0c8] pointer-events-none">{entry.quality}%</span>}
    </div>;};
  const itemCell=(it,i,onClick)=>(
    <div key={i} data-itemcell draggable={!!it} onDragStart={it?dragStart({type:'stashItem',item:it}):undefined}
      onClick={e=>{if(!it)return;if(armed&&currency)applyTo(it,e.shiftKey);else onClick(it);}} onContextMenu={e=>{e.preventDefault();if(it)itemRightClick(it,'stash');}} onMouseMove={e=>it&&!drag&&setTip({x:e.clientX,y:e.clientY,item:it})} onMouseLeave={()=>setTip(null)}
      title={it?E.itemTitle(it)+' — clique/arraste pro inventário':''}
      className={`relative h-full w-full min-h-0 overflow-hidden border-2 bg-[radial-gradient(ellipse_at_50%_40%,#161d2a,#05070d_82%)] shadow-[inset_0_0_10px_rgba(0,0,0,.85)] ${it&&search.trim()&&!matchesSearch(search,itemFields(it))?'opacity-35 grayscale':''} ${it?'cursor-grab '+rarityBorder(it.rarity):'border-[#1d2431]'} ${sel?.item===it&&it?'!border-white':''}`}>
      {it&&<><ItemIcon item={it} variant="grid" rect={E.entrySize(it)} className="absolute inset-0 pointer-events-none"/>
        {socketOverlay(it,E.entrySize(it)[1]>=3?25:E.entrySize(it)[0]>=2&&E.entrySize(it)[1]===2?20:14,{type:'stashItem',item:it},'stash'+i)}
        {it._tab==="Merchant's"&&<span className="absolute bottom-0 left-0 bg-black/80 text-gold-300 text-[10px] px-1 pointer-events-none">⛁ {10+(it.ilvl||1)*2}</span>}</>}
    </div>);
  const vendorSellCell=e=>{
    const dim=vendorSearch.trim()&&!matchesSearch(vendorSearch,entryFields(e));
    const base=`relative h-full w-full overflow-hidden border-2 bg-[radial-gradient(ellipse_at_50%_40%,#161d2a,#05070d_82%)] ${entryBorder(e)} ${dim?'opacity-30 grayscale':''}`;
    if(e.kind==='gem')return <button key={e.id}
      onMouseMove={ev=>setGemTip({x:ev.clientX,y:ev.clientY,gem:e,extra:'Ctrl+clique vende por Scroll of Wisdom ×1'})}
      onMouseLeave={()=>setGemTip(null)}
      onClick={ev=>{if(ev.ctrlKey||ev.metaKey)act(()=>{
        const one=E.removeEntry(ch,e,1);
        if(one){E.giveCurrency(save.shared,ch,'Scroll of Wisdom',1);setGemTip(null);
          setMsg('Vendeu '+e.name+': Scroll of Wisdom ×1 → inventário');}});}}
      className={`${base} hover:!border-gold-300`}>
      <img src={gemIcon(e)} onError={ev=>{ev.currentTarget.onerror=null;ev.currentTarget.src=gemFallback(e.name);}} alt="" draggable={false}
        className="absolute inset-0 w-full h-full object-contain p-1 pointer-events-none"/>
      {e.count>1&&<span className="absolute top-0 right-1 text-[11px] text-[#e8e2d0]">×{e.count}</span>}
      <span className="absolute bottom-0 inset-x-0 bg-black/75 text-[9px] leading-tight px-0.5 truncate pointer-events-none text-[#c8c0aa]">{e.name}</span>
    </button>;
    if(e.kind==='item'){const on=sellSel.includes(e.id);
      const{reward}=E.vendorRecipeReward([e]);
      return <button key={e.id}
        title={`${E.itemTitle(e)} · ${E.SLOT_LABEL[e.slot]} · ilvl ${e.ilvl} · ocupa ${E.sizeLabel(e)} — vende por ${Object.entries(reward).map(([n,v])=>n+' ×'+v).join(', ')} · Ctrl+clique vende · clique marca`}
        onMouseMove={ev=>!drag&&setTip({x:ev.clientX,y:ev.clientY,item:e})} onMouseLeave={()=>setTip(null)}
        onClick={ev=>{if(ev.ctrlKey||ev.metaKey){act(()=>{
            ch.inventory=ch.inventory.filter(i=>i.id!==e.id);
            for(const n in reward)E.giveCurrency(save.shared,ch,n,reward[n]);
            setSellSel(sellSel.filter(x=>x!==e.id));setSel(null);setTip(null);
            setMsg('Vendeu '+E.itemTitle(e)+': '+Object.entries(reward).map(([n,v])=>n+' ×'+v).join(', ')+' → inventário');});}
          else setSellSel(on?sellSel.filter(x=>x!==e.id):[...sellSel,e.id]);}}
        className={`${base} ${on?'!border-white brightness-150':'hover:!border-gold-500'}`}>
        <ItemIcon item={e} variant="grid" rect={E.entrySize(e)} className="absolute inset-0 pointer-events-none"/>
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          {e.sockets?.length>0&&<SocketOverlay item={e} size={E.entrySize(e)[1]>=3?20:13} gemColorOf={g=>E.gemColor(g.name)}/>}</span>
        {on&&<span className="absolute top-0 left-1 text-gold-300 text-[13px]">☑</span>}
        <span className={`absolute bottom-0 inset-x-0 bg-black/75 text-[9px] leading-tight px-0.5 truncate pointer-events-none ${e.rarity==='rare'?'text-[#f3d27a]':e.rarity==='magic'?'text-[#7fb2ff]':e.rarity==='unique'?'text-[#e8a34a]':'text-[#c8c0aa]'}`}>{E.itemTitle(e)}</span>
      </button>;}
    // currency/mapa/frasco/etc: ocupa a célula, mas não vende aqui
    return <div key={e.id} title={entryTitle(e)} className={`${base} opacity-60`}>
      {e.kind==='currency'&&<img src={`/sprites/cur/${slug(e.name)}.png`} onError={ev=>{ev.currentTarget.src=drawnIconUri(e.name);}} alt="" draggable={false} className="absolute inset-0 w-full h-full object-contain p-1 pointer-events-none"/>}
      {e.kind==='map'&&<img src="/sprites/maps/academy-map.png" alt="" draggable={false} className="absolute inset-0 w-full h-full object-contain p-1 pointer-events-none"/>}
      {e.kind==='flask'&&<img src={`/sprites/flask-${e.sprite||'life'}.webp`} alt="" draggable={false} className="absolute inset-0 w-full h-full object-contain p-1 pointer-events-none"/>}
      {e.kind==='card'&&<img src="/sprites/cur/stacked-deck.png" alt="" draggable={false} className="absolute inset-0 w-full h-full object-contain p-1 pointer-events-none"/>}
      {(e.kind==='jewel'||e.kind==='organ')&&<span className="absolute inset-0 flex items-center justify-center text-[18px] pointer-events-none" style={{color:e.color}}>{e.icon||'◆'}</span>}
      {e.kind==='quality'&&<span className="absolute inset-0 flex items-center justify-center text-[#7fe0c8] text-[12px] pointer-events-none">✦+{e.amount}%</span>}
      {(e.count>1||e.kind==='currency')&&<span className="absolute bottom-0 right-1 text-[11px] text-[#e8e2d0]">{e.count}</span>}
    </div>;};
  /* Cabeçalho sem sobreposição em qualquer largura: título e botões em
     fluxo flex (nada absoluto, nada vazando pra baixo da placa). Em tela
     estreita os botões descem pra linha de baixo, inteiros. */
  const header=(center,right)=>(
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-3 pt-1.5 pb-0.5 min-h-[40px] shrink-0">
      <Plaque className="!text-[14px] !px-6 whitespace-nowrap shrink-0">{center}</Plaque>
      {right&&<span className="flex gap-1.5 shrink-0">{right}</span>}
    </div>);
  const caption=tab==='Map'?`Mapas guardados: ${save.shared.maps.map(m=>'Tier '+m.tier).join(', ')||'nenhum'}`
    :tab==='Gem'?`Gemas suas: inventário + baú + soquetadas · catálogo ${E.ACTIVES.length} ativas/${E.SUPPORTS.length} suportes`
    :tab==='Unique'?`Únicos encontrados: ${save.shared.uniques.join(', ')||'nenhum ainda'}`
    :tab==='Divination'?`Cartas do Destino: ${save.shared.cards||0}`:null;
    return <div className="fixed inset-0 h-[100dvh] flex flex-col overflow-hidden bg-black pt-[62px]">
    <div className="flex flex-col lg:flex-row flex-1 min-h-0">
      {/* ===== BANCADA (esquerda, no lugar do baú; inventário fica) ===== */}
      {panel==='bench'&&<section className={`lg:w-[40%] min-h-0 flex-1 lg:flex-none flex flex-col border-r-2 border-[#4a3a1c] ${STONE} shadow-[inset_0_0_60px_rgba(0,0,0,.9)]`}>
        {header('BANCADA DE CRAFT',<button onClick={()=>setPanel(null)} title="Fechar bancada — volta o baú"
          className="w-7 h-7 rounded-full border-2 border-[#6a5a34] text-gold-200 hover:border-gold-300">✕</button>)}
        <div className="flex-1 min-h-0 overflow-y-auto px-3 pb-3">
          <p className="text-muted text-[13px] text-center">Arraste um item do inventário/equipamento pro slot. <b className="text-gold-200">1 crafted por item</b> — outro substitui.</p>
          <SearchBox className="mt-2" value={benchSearch} onChange={setBenchSearch}
            placeholder="Buscar craft por nome, tag ou efeito… (ex.: minion, fogo, vida)"
            count={filterSearch(E.BENCH_CRAFTS,benchSearch,c=>benchSearchFields(c,{slotLabels:(c.slots||[]).map(x=>E.SLOT_LABEL[x]),currencyFields:Object.keys(c.cost).map(n=>currencyFields(currencyByName(n)||[n,'basic','']))})).length}
            total={E.BENCH_CRAFTS.length}/>
          <div {...dropProps('bench',dropOnBench)}
            style={sel?.item?{width:E.entrySize(sel.item)[0]*62,height:E.entrySize(sel.item)[1]*62}:{width:150,height:150}}
            className={`relative mx-auto mt-2 border-2 bg-[radial-gradient(ellipse_at_50%_42%,#2a2114,#0a0c10_80%)] shadow-[inset_0_0_24px_rgba(0,0,0,.9)] ${over==='bench'?'!border-gold-300 brightness-150':sel?.item?rarityBorder(sel.item.rarity):'border-[#6a5a34]'}`}
            title="Solte um item aqui pra craftar">
            {sel?.item?<>
              <ItemIcon item={sel.item} rect={E.entrySize(sel.item)} className="absolute inset-0 pointer-events-none"/>
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                {sel.item.sockets?.length>0&&<SocketOverlay item={sel.item} size={26} gemColorOf={g=>E.gemColor(g.name)}/>}</span>
              <button onClick={()=>setSel(null)} title="Tirar da bancada"
                className="absolute top-1 right-1 w-6 h-6 rounded-full border border-[#6a5a34] text-gold-200 bg-black/70">✕</button>
            </>:<span className="absolute inset-0 flex items-center justify-center text-center text-[13px] text-[#9a8a68] px-3">⚒<br/>arraste um item aqui</span>}
          </div>
          {sel?.item
            ?<div className="mt-2 text-center text-sm" dangerouslySetInnerHTML={{__html:E.itemDesc(sel.item)}}/>
            :<p className="mt-2 text-center text-[#e8a49a] text-sm">Nenhum item na bancada.</p>}
          <div className="grid gap-1.5 mt-3">
            {filterSearch(E.BENCH_CRAFTS,benchSearch,c=>benchSearchFields(c,{slotLabels:(c.slots||[]).map(x=>E.SLOT_LABEL[x]),currencyFields:Object.keys(c.cost).map(n=>currencyFields(currencyByName(n)||[n,'basic','']))})).map(c=>{const cost=Object.entries(c.cost).map(([n,v])=>`${n} ×${v} (tem ${E.curCount(n)})`).join(' + ');
              const afford=Object.entries(c.cost).every(([n,v])=>E.curCount(n)>=v);
              const fits=!c.slots||!sel?.item||c.slots.includes(sel.item.slot);
              return <button key={c.id} disabled={!sel?.item||!afford||!fits}
                title={fits?`Aplicar ${c.label} — custo ${cost}`:'Não serve neste slot'}
                onClick={()=>act(()=>{const r=E.applyBenchCraft(sel.item,c.id,save.shared.currency,{count:n=>E.curCount(n),spend:(n,v)=>E.spendCurrency(save.shared,ch,n,v)});setMsg(r.msg);})}
                className={`border px-3 py-2 text-left text-sm flex items-center gap-2 ${sel?.item&&afford&&fits?'border-gold-800 hover:border-gold-400 text-parchment':'border-[#2a2114] text-muted opacity-50'}`}>
                <span className="flex -space-x-1 shrink-0">{Object.keys(c.cost).map(n=>(
                  <img key={n} src={`/sprites/cur/${slug(n)}.png`} onError={e=>{e.currentTarget.src='/sprites/orb-chaos.webp';}} alt="" className="h-7 w-7 object-contain"/>))}</span>
                <span><b className="text-gold-200">{c.label}</b>
                {sel?.item&&<span className="text-[#7fd8ff]"> +{E.benchCraftValue(c,sel.item.ilvl)}</span>}
                <span className="block text-[12px] text-muted">custo: {cost}{c.slots?' · slots: '+c.slots.map(x=>E.SLOT_LABEL[x]).join(', '):''}</span></span>
              </button>;})}
            {benchSearch.trim()&&!filterSearch(E.BENCH_CRAFTS,benchSearch,c=>benchSearchFields(c,{slotLabels:(c.slots||[]).map(x=>E.SLOT_LABEL[x]),currencyFields:Object.keys(c.cost).map(n=>currencyFields(currencyByName(n)||[n,'basic','']))})).length&&
              <p className="text-muted text-sm text-center py-3">Nenhum craft com “{benchSearch.trim()}” — tente nome, tag ou efeito (minion, fogo, vida…).</p>}
          </div>
          {/* F13: bancada de soquete/cor/link garantidos */}
          <div className="mt-4 border-t border-gold-900 pt-3">
            <h3 className="text-gold-300 tracking-[.18em] text-sm">🔗 SOQUETE · COR · LINK (garantido)</h3>
            <p className="text-muted text-[12px] mt-1">Preço fechado, sem reroll: soquetes (Jeweller), links (Fusing), cor (Chromatic). Gema que não couber volta pro inventário.</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {E.BENCH_SOCKET_CRAFTS.map(c=>{const cost=Object.entries(c.cost).map(([n,v])=>`${n} ×${v} (tem ${E.curCount(n)})`).join(' + ');
                const afford=Object.entries(c.cost).every(([n,v])=>E.curCount(n)>=v);
                return <button key={c.id} disabled={!sel?.item||!afford} title={cost}
                  onClick={()=>act(()=>{const r=E.applyBenchSocketCraft(sel.item,c.id,{count:n=>E.curCount(n),spend:(n,v)=>E.spendCurrency(save.shared,ch,n,v)});setMsg(r.msg);})}
                  className={`border px-2.5 py-1.5 text-[13px] ${sel?.item&&afford?'border-gold-800 hover:border-gold-400 text-parchment':'border-[#2a2114] text-muted opacity-50'}`}>
                  {c.kind==='color'?<span style={{color:{red:'#ff7a6a',green:'#7fe08a',blue:'#7fb2ff'}[c.color]}}>● </span>:c.kind==='links'?'🔗 ':'◯ '}{c.label}
                  <span className="block text-[11px] text-muted">{cost}</span></button>;})}
            </div>
          </div>
          {/* 11B: revelar afixo velado do Sindicato (1 de 3) */}
          {sel?.item?.veiled&&<div className="mt-4 border-2 border-[#c9a0ff] bg-black/50 p-3">
            <h3 className="text-[#e2d4ff] tracking-[.14em] text-sm">🎭 AFIXO VELADO{sel.item.veiled.member?' DE '+sel.item.veiled.member.toUpperCase():''} — escolha 1 de 3</h3>
            <p className="text-muted text-[12px] mt-1">Revelar é definitivo: o afixo escolhido entra no item, os outros somem.</p>
            <div className="grid gap-1.5 mt-2">
              {sel.item.veiled.options.map((o,i)=>(
                <button key={i} onClick={()=>act(()=>{const r=E.revealVeiled(sel.item,i);setMsg(r.msg);})}
                  className="border border-[#c9a0ff] text-[#e2d4ff] bg-black/60 px-3 py-2 text-left text-sm hover:!border-white">
                  🎭 {o.label}</button>))}
            </div>
          </div>}
          {/* S9: metamods (crafted, Divine) */}
          <div className="mt-4 border-t border-gold-900 pt-3">
            <h3 className="text-gold-300 tracking-[.18em] text-sm">⚒ METAMODS</h3>
            <p className="text-muted text-[12px] mt-1">Um por item. Prefixo/sufixo travado sobrevive a Chaos/Annul/Exalt/Divine; multimod libera até 3 crafted.{sel?.item?.metamod?` Atual: ${E.METAMOD_MAP[sel.item.metamod]?.label||sel.item.metamod}.`:''}</p>
            <div className="grid gap-1.5 mt-2">
              {E.METAMODS.map(m=>{const cost=Object.entries(m.cost).map(([n,v])=>`${n} ×${v} (tem ${E.curCount(n)})`).join(' + ');
                const afford=Object.entries(m.cost).every(([n,v])=>E.curCount(n)>=v);
                const on=sel?.item?.metamod===m.id;
                return <button key={m.id} disabled={!sel?.item||!afford||on} title={m.desc+' · custo '+cost}
                  onClick={()=>act(()=>{const r=E.applyMetamod(sel.item,m.id,{count:n=>E.curCount(n),spend:(n,v)=>E.spendCurrency(save.shared,ch,n,v)});setMsg(r.msg);})}
                  className={`border px-3 py-2 text-left text-sm ${on?'border-[#7fd8ff] text-[#bfe9ff] bg-black/60':sel?.item&&afford?'border-gold-800 hover:border-gold-400 text-parchment':'border-[#2a2114] text-muted opacity-50'}`}>
                  <b className="text-gold-200">{on?'◆ ':''}{m.label}</b>
                  <span className="block text-[12px] text-muted">{m.desc} · custo: {cost}</span></button>;})}
            </div>
          </div>
          {/* 10A: craft direcionado de Harvest (lifeforce) */}
          <div className="mt-4 border-t border-gold-900 pt-3">
            <h3 className="text-gold-300 tracking-[.18em] text-sm">🌱 HARVEST — reforge direcionado</h3>
            <p className="text-muted text-[12px] mt-1">Reforja o item mágico/raro garantindo afixo do tema. Lifeforce cai dos canteiros do Sacred Grove (Ato 6+): 🌻 Vivid {E.curCount('Vivid Crystallised Lifeforce')} · 🪻 Wild {E.curCount('Wild Crystallised Lifeforce')} · 🪷 Primal {E.curCount('Primal Crystallised Lifeforce')}.</p>
            <div className="grid gap-1.5 mt-2">
              {E.HARVEST_CRAFTS.filter(c=>matchesSearch(benchSearch,'harvest colheita lifeforce '+c.label+' '+c.desc)).map(c=>{
                const afford=E.curCount(c.lifeforce)>=c.cost;
                const fits=sel?.item&&['magic','rare'].includes(sel.item.rarity)&&!sel.item.corrupted;
                return <button key={c.id} disabled={!fits||!afford}
                  title={c.desc+' · custo '+c.lifeforce+' ×'+c.cost+' (você tem '+E.curCount(c.lifeforce)+')'+(sel?.item&&!fits?' · precisa de item mágico/raro não corrompido':'')}
                  onClick={()=>act(()=>{const r=E.applyHarvestCraft(sel.item,c.id,{count:n=>E.curCount(n),spend:(n,v)=>E.spendCurrency(save.shared,ch,n,v)});setMsg(r.msg);})}
                  className={`border px-3 py-2 text-left text-sm ${fits&&afford?'border-[#9fe870] text-parchment bg-black/50 hover:!border-white':'border-[#2a2114] text-muted opacity-50'}`}>
                  <b className="text-[#c9f27a]">{c.label}</b>
                  <span className="block text-[12px] text-muted">{c.desc} · custo: {c.lifeforce} ×{c.cost} (tem {E.curCount(c.lifeforce)})</span>
                </button>;})}
            </div>
          </div>
        </div>
      </section>}
      {/* ===== BAÚ ===== */}
      {panel!=='bench'&&<section {...dropProps('stash',d=>dropOnStash(tab,d))} className={`lg:w-[40%] min-h-0 flex-1 lg:flex-none flex flex-col lg:flex-row border-r-2 border-[#4a3a1c] ${STONE} shadow-[inset_0_0_60px_rgba(0,0,0,.9)] ${over==='stash'?'outline outline-2 outline-gold-400':''}`}>
        <div className="flex-1 min-w-0 flex flex-col order-2 lg:order-1">
        {header('BAÚ',null)}
        <div className="px-2 pt-1 flex items-center gap-2">
          <SearchBox className="flex-1" value={search} onChange={setSearch}
            placeholder="Buscar no baú por nome, tag ou efeito… (ex.: minion)"
            count={stashSearchCount()} total={stashSearchTotal()}/>
          {currency&&<span className="text-[12px] text-gold-300 whitespace-nowrap" title="total = inventário + baú">{currency} ×{E.curCount(currency)}</span>}
          <button className="text-[11px] whitespace-nowrap border border-gold-800 text-gold-200 px-2 py-[3px] hover:border-gold-400" title="Manda todas as moedas do inventário pro baú"
            onClick={()=>act(()=>{const n=E.depositCurrency(save.shared,ch);setMsg(n?n+' moeda(s) depositada(s) no baú.':'Nenhuma moeda no inventário.');})}>Depositar moedas</button>
          {currency&&E.stashCount(currency)>0&&<button className="text-[11px] whitespace-nowrap border border-gold-800 text-gold-200 px-2 py-[3px] hover:border-gold-400" title="Traz a currency selecionada do baú pro inventário"
            onClick={()=>act(()=>{const n=E.withdrawCurrency(save.shared,ch,currency);setMsg(n?currency+' ×'+n+' → inventário':'');})}>Retirar</button>}
        </div>
        {caption&&<p className="px-3 pt-1 text-[12px] text-[#9a8a68]">{caption}</p>}
        {search.trim()&&<p className="px-3 pt-1 text-[12px] text-[#9a8a68]">Busca por nome/tag/efeito nesta aba — abas com resultado ganham contador. Inventário: destaque = casa, apagado = não casa.</p>}
        <div className="flex-1 min-h-0 m-2 border border-[#3d3a30] bg-[#07090d]/90 shadow-[inset_0_0_30px_rgba(0,0,0,.95)] p-2 overflow-y-auto">
          {tab==='Currency'&&<>
            <Section hideEmpty={!!search.trim()} title="Orbes e currencies básicas">{byCat(['basic']).map(cell)}</Section>
            <Section hideEmpty={!!search.trim()} title="Fragmentos (shards)">{byCat(['shard']).map(cell)}</Section>
            <Section hideEmpty={!!search.trim()} title="Especiais" cols={12}>{byCat(['tainted','harbinger','heist','sentinel','bestiary','kalandra']).map(cell)}</Section>
          </>}
          {tab==='Essence'&&['Whispering','Muttering','Weeping','Wailing','Screaming','Shrieking','Deafening'].map(tier=>(
            <Section hideEmpty={!!search.trim()} key={tier} title={`Essências ${tier}`}>{byCat(['essence']).filter(c=>c[0].startsWith(tier)).map(cell)}</Section>)).concat(
            <Section hideEmpty={!!search.trim()} key="esp" title="Especiais / Remnants">{byCat(['essence']).filter(c=>!/^(Whispering|Muttering|Weeping|Wailing|Screaming|Shrieking|Deafening)/.test(c[0])).map(cell)}</Section>)}
          {tab==='Delve'&&<>
            <Section hideEmpty={!!search.trim()} title="Fósseis">{byCat(['delve']).filter(c=>/Fossil/.test(c[0])).map(cell)}</Section>
            <Section hideEmpty={!!search.trim()} title="Ressonadores">{byCat(['delve']).filter(c=>/Resonator/.test(c[0])).map(cell)}</Section>
            <Section hideEmpty={!!search.trim()} title="Outros do Delve">{byCat(['delve']).filter(c=>!/Fossil|Resonator/.test(c[0])).map(cell)}</Section>
          </>}
          {tab==='Blight'&&<>
            {(()=>{const amulets=[ch.gear.amulet,...ch.inventory.filter(e=>e.kind==='item'&&e.slot==='amulet'),
                ...(save.shared.stashItems||[]).filter(e=>e.slot==='amulet')].filter(Boolean);
              const amulet=(sel?.item?.slot==='amulet'?sel.item:null)||amulets[0]||null;
              const notables=Object.values(E.TREE_NODES).filter(n=>n.kind==='notable'
                &&matchesSearch(anointQuery,[n.name,n.effect,'notavel notable anoint'])).slice(0,24);
              const node=anointNode?E.TREE_NODES[anointNode]:null;
              const recipe=node?E.anointRecipe(node.id):null;
              const need={};(recipe||[]).forEach(o=>need[o]=(need[o]||0)+1);
              const afford=recipe&&Object.entries(need).every(([o,v])=>E.curCount(o)>=v);
              return <div className="mx-auto max-w-[520px] border border-[#4a3a1c] bg-black/60 p-3 mb-2">
              <p className="text-[11px] tracking-[.2em] uppercase text-[#a8905e] mb-1 text-center">Anoint — amuleto + 3 óleos = notável sem alocar</p>
              <p className="text-[12px] text-muted text-center">Amuleto: {amulet?<b className="text-gold-200">{amulet.name}{amulet.anoint?' · ungido: '+amulet.anoint.name:''}</b>:'nenhum (equipe ou pegue um amuleto)'}</p>
              {amulets.length>1&&<div className="flex gap-1 justify-center flex-wrap mt-1">{amulets.map(a=>(
                <button key={a.id} onClick={()=>setSel({item:a,where:ch.gear.amulet===a?'gear':'inventory'})}
                  className={`text-[11px] border px-2 py-0.5 ${amulet===a?'border-gold-300 text-gold-100':'border-[#4a3a1e] text-muted'}`}>{a.name}{ch.gear.amulet===a?' (equipado)':''}</button>))}</div>}
              <SearchBox className="mt-2" value={anointQuery} onChange={setAnointQuery}
                placeholder="Buscar notável pra ungir (nome ou efeito…)" count={notables.length}
                total={Object.values(E.TREE_NODES).filter(n=>n.kind==='notable').length}/>
              <div className="max-h-[180px] overflow-y-auto mt-1.5 flex flex-col gap-1">
                {notables.map(n=>(<button key={n.id} onClick={()=>setAnointNode(n.id)}
                  className={`text-left text-[12px] border px-2 py-1 ${anointNode===n.id?'border-gold-300 bg-[#2a1f0e]':'border-[#3a2f1c] bg-black/40 hover:border-gold-600'}`}>
                  <b className="text-gold-200">{n.name}</b> <span className="text-[#a8c8ff]">{n.effect}</span>
                  <span className="block text-muted">receita: {E.anointRecipe(n.id).join(' + ')}</span></button>))}
                {!notables.length&&<p className="text-muted text-[12px]">Nenhum notável com esse termo.</p>}
              </div>
              {node&&recipe&&<div className="mt-2 text-center">
                <div className="flex gap-2 justify-center items-center">{recipe.map((o,i)=>(
                  <span key={i} className="text-center" title={o+' — você tem '+E.curCount(o)}>
                    <img src={`/sprites/cur/${slug(o)}.png`} onError={e=>{e.currentTarget.src='/sprites/orb-chaos.webp';}} alt="" className={`h-9 w-9 object-contain mx-auto ${E.curCount(o)>=(need[o]||1)?'':'grayscale opacity-40'}`}/>
                    <span className="block text-[10px] text-muted">{o.replace(' Oil','')} ×{E.curCount(o)}</span></span>))}
                  <span className="text-gold-300">→ {node.name}</span></div>
                <PoeButton className="mt-2" disabled={!amulet||!afford}
                  onClick={()=>act(()=>say(E.anointAmulet(save.shared,ch,amulet,node.id)))}>
                  Ungir amuleto{afford?'':' (faltam óleos)'}</PoeButton>
              </div>}
            </div>;})()}
            <Section hideEmpty={!!search.trim()} title="Óleos (Clear → Golden)" cols={8}>{byCat(['blight']).map(cell)}</Section>
          </>}
          {tab==='Ultimatum'&&<>
            <Section hideEmpty={!!search.trim()} title="Catalisadores" cols={8}>{byCat(['ultimatum']).filter(c=>/Catalyst/.test(c[0])).map(cell)}</Section>
            <Section hideEmpty={!!search.trim()} title="Inscribed Ultimatums" cols={8}>{byCat(['ultimatum']).filter(c=>!/Catalyst/.test(c[0])).map(cell)}</Section>
          </>}
          {tab==='Delirium'&&<>
            <Section hideEmpty={!!search.trim()} title="Simulacrum" cols={6}>{byCat(['delirium']).filter(c=>/Simulacrum/.test(c[0])).map(cell)}</Section>
            <Section hideEmpty={!!search.trim()} title="Orbes de Delírio" cols={8}>{byCat(['delirium']).filter(c=>!/Simulacrum/.test(c[0])).map(cell)}</Section>
          </>}
          {tab==='Fragment'&&[['Breach',['breach']],['Legion',['legion']],['Incursion',['incursion']],['Ritual',['ritual']],['Expedition',['expedition']],['Endgame / Convites',['endgame']]].map(([t,cats])=>(
            <Section hideEmpty={!!search.trim()} key={t} title={t}>{byCat(cats).map(cell)}</Section>))}
          {tab==='Divination'&&<div>
            <p className="text-[12px] text-muted mb-2">Cartas caem de monstros temáticos (elemento manda; chefe sempre larga). Conjunto completo troca <b className="text-gold-200">no mercador</b> pelo prêmio da carta.
              {(save.shared.cards||0)>0&&<> Você tem <b className="text-gold-200">{save.shared.cards}</b> carta(s) antiga(s) sem nome — converta no mercador.</>}</p>
            <div className="grid grid-cols-4 gap-2 content-start">
              {E.divinationCollection(save.shared,ch).filter(c=>matchesSearch(search,'Carta do Destino card divinacao '+c.name+' '+c.desc)).map(c=>(
                <div key={c.id} title={`${c.name} — ${c.have}/${c.stack} · ${c.desc}${c.complete?' · CONJUNTO COMPLETO: troque no mercador!':''}`}
                  className={`relative aspect-[2/3] border-2 ${c.complete?'border-gold-300 shadow-[0_0_14px_rgba(243,210,122,.45)]':c.have?'border-[#6a5a34]':'border-[#241c10] opacity-55'} bg-[linear-gradient(180deg,#1a140d,#07090d)] flex flex-col items-center justify-center gap-1 p-1 text-center`}>
                  <span className="text-3xl">{c.icon}</span>
                  <span className="text-[11px] leading-tight" style={{color:c.color}}>{c.name}</span>
                  <span className="text-[12px] text-[#e8e2d0]">{c.have}/{c.stack}{c.complete?' ✓':''}</span>
                  <span className="block w-full h-[6px] bg-black/80 border border-[#3d3423] relative">
                    <span className="absolute inset-y-0 left-0" style={{width:Math.min(100,c.have/c.stack*100)+'%',background:c.color}}/></span>
                  <span className="text-[10px] text-muted leading-tight">{c.desc}</span>
                </div>))}
            </div>
            <PoeButton className="mt-3" onClick={()=>setPanel('vendor')}>🃏 Trocar conjuntos no mercador</PoeButton>
          </div>}
          {tab==='Map'&&<>
            <div className="grid grid-cols-9 gap-1.5 mb-3">
              {['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','U'].map((r,i)=>{
                const n=save.shared.maps.filter(m=>m.tier===i+1).length;
                return <div key={r} className="relative border border-[#57492c] bg-[linear-gradient(180deg,#3a2c18,#171208)] py-2.5 text-center">
                  <span className={`text-[15px] tracking-widest ${i<5?'text-[#d8c9a3]':i<10?'text-[#e8b34a]':'text-[#e05a4a]'}`}>{r}</span>
                  <span className="absolute top-0 left-1 text-[11px] text-[#e8e2d0]">{n}</span></div>;})}
            </div>
            <Section hideEmpty={!!search.trim()} title="Mapas guardados" cols={12}>
              {filterSearch(save.shared.maps||[],search,mapFields).map((m,i)=>(<div key={m.id||i} title={`${m.name||'Mapa Tier '+m.tier} (${m.rarity||'normal'})${E.mapModLabels(m).length?' — '+E.mapModLabels(m).join(' · '):' — sem modificadores'} · quantidade +${m.quantity||0}%`} className={`relative aspect-square border-2 ${rarityBorder(m.rarity)} bg-[radial-gradient(ellipse_at_50%_40%,#161b24,#05070b_80%)]`}>
                <img src="/sprites/maps/academy-map.png" alt="" className="absolute inset-0 h-full w-full object-contain p-[3px]"/>
                <span className="absolute bottom-0 right-[3px] text-[11px] text-[#e8e2d0]">T{m.tier}</span></div>))}
            </Section>
          </>}
          {tab==='Gem'&&<div>
            <p className="text-[11px] text-[#9a8a68] mb-1">Mouse bem em cima do soquete: arraste a gema pra ele (verde combina, vermelho não) ou clique pra tirar. Fora do soquete, arrastar/clique move o item.</p>
            {[['active','◆ Ativas'],['support','✦ Suportes']].map(([kind,label])=>{
              const inv=filterSearch(ch.inventory.filter(e=>e.kind==='gem'&&e.gemKind===kind),search,gemFields);
              const stash=filterSearch((save.shared.gemStash||[]).filter(g=>g.gemKind===kind),search,gemFields);
              const sock=filterSearch(Object.entries(ch.gear).flatMap(([slot,it])=>(it?.gems||[]).map((g,idx)=>g&&g.gemKind===kind?{g,it,slot,idx}:null).filter(Boolean)),search,x=>gemFields(x.g));
              const total=inv.length+stash.length+sock.length;
              if(search.trim()&&!total)return null;
              return <div key={kind} className="mb-3">
              <h4 className="text-gold-300 tracking-[.18em] text-[13px] border-b border-gold-900 pb-1 mb-1.5">{label} <span className="text-muted tracking-normal">({total})</span></h4>
              {total?<div className="grid grid-cols-12 gap-[2px] content-start">
            {inv.map((g,i)=>(
              <div key={g.id} draggable onDragStart={dragStart({type:'gem',entry:g})}
                onClick={e=>{if(e.ctrlKey||e.metaKey)transferEntry(g);
                  else if(e.shiftKey&&(g.count||1)>1)act(()=>say(E.splitStack(ch,g)));}}
                onMouseMove={e=>!drag&&setGemTip({x:e.clientX,y:e.clientY,gem:g,extra:'No inventário · arraste pro soquete · Ctrl+clique guarda no baú'})} onMouseLeave={()=>setGemTip(null)}
                className={`relative aspect-square cursor-grab border-2 ${gemBorder(E.gemColor(g.name))} bg-[radial-gradient(ellipse_at_50%_40%,#161b24,#05070b_80%)]`}>
                <img src={gemIcon(g)} onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src=gemFallback(g.name);}} alt="" draggable={false} className="absolute inset-0 h-full w-full object-contain p-[3px] pointer-events-none"/>
                {g.count>1&&<span className="absolute bottom-0 right-[3px] text-[11px] text-[#e8e2d0]">{g.count}</span>}
                {g.quality>0&&<span className="absolute top-0 right-[3px] text-[10px] text-[#7fe0c8]">{g.quality}%</span>}
              </div>))}
            {stash.map(g=>(
              <div key={g.id} draggable onDragStart={dragStart({type:'stashGem',entry:g})}
                onClick={()=>act(()=>{save.shared.gemStash=save.shared.gemStash.filter(x=>x!==g);
                  const r=E.addToInventory(ch,g);setMsg(g.name+' → '+(r.where==='overflow'?'fila':'inventário'));})}
                onMouseMove={e=>!drag&&setGemTip({x:e.clientX,y:e.clientY,gem:g,extra:'No baú · clique/arraste pro inventário ou soquete'})} onMouseLeave={()=>setGemTip(null)}
                className={`relative aspect-square cursor-grab border-2 ${gemBorder(E.gemColor(g.name))} bg-[radial-gradient(ellipse_at_50%_40%,#241a0e,#05070b_80%)]`}>
                <img src={gemIcon(g)} onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src=gemFallback(g.name);}} alt="" draggable={false} className="absolute inset-0 h-full w-full object-contain p-[3px] pointer-events-none"/>
                <span className="absolute bottom-0 left-[2px] text-[9px] text-gold-300">baú</span>
              </div>))}
            {sock.map(({g,it,slot,idx})=>(
              <div key={slot+idx} draggable onDragStart={dragStart({type:'socketed',item:it,index:idx})}
                onClick={()=>act(()=>say(E.unsocketGem(ch,it,idx)))}
                onMouseMove={e=>!drag&&setGemTip({x:e.clientX,y:e.clientY,gem:g,extra:`Soquetada em ${it.name} · clique/arraste pra tirar`})} onMouseLeave={()=>setGemTip(null)}
                className={`relative aspect-square cursor-grab border-2 ${gemBorder(E.gemColor(g.name))} bg-[radial-gradient(ellipse_at_50%_40%,#1c2a1a,#05070b_80%)]`}>
                <img src={gemIcon(g)} onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src=gemFallback(g.name);}} alt="" draggable={false} className="absolute inset-0 h-full w-full object-contain p-[3px] pointer-events-none"/>
                <span className="absolute bottom-0 left-[2px] text-[9px] text-[#a8e6a1]">{E.SLOT_LABEL[slot]}</span>
              </div>))}
              </div>:<p className="text-[12px] text-muted">Nenhuma {kind==='active'?'ativa':'suporte'} ainda — gema vem da escolha de level-up da run e cai no inventário.</p>}
              </div>;})}
            {(()=>{const invJ=filterSearch(ch.inventory.filter(e=>e.kind==='jewel'),search,jewelSearchFields);
              const stashJ=filterSearch(save.shared.jewelStash||[],search,jewelSearchFields);
              const sockJ=filterSearch(Object.entries(ch.jewels||{}),search,x=>jewelSearchFields(x[1]));
              const totalJ=invJ.length+stashJ.length+sockJ.length;
              if(search.trim()&&!totalJ)return null;
              const cellJ=(j,extra,onClick,dragType)=>(
                <div key={j.id} draggable={!!dragType} onDragStart={dragType?dragStart({type:dragType,entry:j}):undefined}
                  onClick={onClick}
                  onMouseMove={e=>!drag&&setEntryTip({x:e.clientX,y:e.clientY,html:E.jewelDesc(j)+'<br>'+extra})}
                  onMouseLeave={()=>setEntryTip(null)}
                  className={`relative aspect-square cursor-grab border-2 ${rarityBorder(j.rarity)} bg-[radial-gradient(ellipse_at_50%_40%,#161b24,#05070b_80%)]`}>
                  <span className="absolute inset-0 flex items-center justify-center text-[20px]" style={{color:j.color}}>{j.icon}</span>
                  <span className="absolute bottom-0 left-[2px] text-[9px] text-gold-300">{extra}</span>
                </div>);
              return <div className="mb-3">
              <h4 className="text-gold-300 tracking-[.18em] text-[13px] border-b border-gold-900 pb-1 mb-1.5">⬢ Joias da árvore <span className="text-muted tracking-normal">({totalJ})</span></h4>
              {totalJ?<div className="grid grid-cols-12 gap-[2px] content-start">
                {invJ.map(j=>cellJ(j,'inventário',e=>{if(e.ctrlKey||e.metaKey)transferEntry(j);
                  else setMsg(j.name+': abra a árvore de passivas e clique num soquete de joia alocado pra soquetar.');},'entry'))}
                {stashJ.map(j=>cellJ(j,'baú',()=>act(()=>{save.shared.jewelStash=save.shared.jewelStash.filter(x=>x!==j);
                  const r=E.addToInventory(ch,j);setMsg(j.name+' → '+(r.where==='overflow'?'fila':'inventário'));}),'stashJewel'))}
                {sockJ.map(([nodeId,j])=>cellJ(j,'árvore',()=>act(()=>say(E.unsocketJewel(ch,nodeId))),null))}
              </div>:<p className="text-[12px] text-muted">Nenhuma joia ainda — joia dropa de elite/chefe na run e soqueta nos soquetes de joia da árvore.</p>}
              </div>;})()}
            {search.trim()&&!stashSearchCount('Gem')&&
              <p className="text-[12px] text-muted mt-2">Nenhuma gema/joia com “{search.trim()}” — tente tag (minion, fire, projectile) ou nome.</p>}
          </div>}
          {tab==='Flask'&&<>
            <p className="text-[12px] text-muted mb-1">Frasco dropa na run com afixo/quality. Clique num frasco do inventário/baú pra equipar no slot selecionado (ou do mesmo tipo); clique num slot abaixo do boneco pra escolher o destino. Glassblower's Bauble armada + clique sobe a quality.</p>
            {[['Equipados (teclas 1–5)',ch.flasks.map((f,i)=>({f,src:'gear',i}))],
              ['No inventário — clique equipa',ch.inventory.filter(e=>e.kind==='flask').map(f=>({f,src:'inv'}))],
              ['No baú — clique equipa', (save.shared.flaskStash||[]).map(f=>({f,src:'stash'}))]].map(([title,list])=>(
              <Section hideEmpty={!!search.trim()} key={title} title={title} cols={12}>
                {filterSearch(list,search,x=>flaskSearchFields(x.f)).map(({f,src,i})=>(
                  <div key={f.id} draggable={src!=='gear'}
                    onDragStart={src!=='gear'?dragStart({type:src==='stash'?'stashFlask':'entry',entry:f}):undefined}
                    onClick={e=>{
                      if(armed&&currency&&src!=='gear'){applyTo(f,e.shiftKey);return;}
                      if(src==='gear'){setFlaskSlot(i);setMsg('Slot '+(i+1)+' selecionado — clique num frasco do inventário/baú pra trocar.');return;}
                      act(()=>{if(src==='stash'){save.shared.flaskStash=save.shared.flaskStash.filter(x=>x!==f);E.addToInventory(ch,f);}
                        say(E.equipFlask(ch,f,flaskSlot));setFlaskSlot(null);});}}
                    onMouseMove={e=>!drag&&setEntryTip({x:e.clientX,y:e.clientY,html:E.flaskDesc(f)})}
                    onMouseLeave={()=>setEntryTip(null)}
                    title={f.name}
                    className={`relative aspect-[1/2] cursor-pointer border-2 ${rarityBorder(f.rarity)} ${src==='gear'&&flaskSlot===i?'!border-white':''} bg-[radial-gradient(ellipse_at_50%_40%,#161b24,#05070b_80%)]`}>
                    <img src={`/sprites/flask-${f.sprite||'life'}.webp`} alt="" draggable={false} className="absolute inset-0 h-full w-full object-contain p-[3px] pointer-events-none"/>
                    {f.quality>0&&<span className="absolute top-0 right-[3px] text-[10px] text-[#7fe0c8]">{f.quality}%</span>}
                    <span className="absolute bottom-0 left-[2px] text-[9px] text-gold-300">{src==='gear'?'tecla '+(i+1):src}</span>
                  </div>))}
              </Section>))}
          </>}
          {tab==='Unique'&&<Section title={`Coleção de únicos — ${(save.shared.uniques||[]).filter(u=>E.uniqueByName(u)).length}/${E.UNIQUES.length} encontrados`} cols={7}>
            {filterSearch(E.UNIQUES,search,u=>[u.name,u.base,E.SLOT_LABEL[u.slot]||u.slot,'unique unico colecao',u.flavor]).map(u=>{
              const found=(save.shared.uniques||[]).includes(u.name);
              return <div key={u.name}
                title={found?u.name+' · '+u.base+' — '+u.flavor
                  :'Ainda não encontrado · '+(E.SLOT_LABEL[u.slot]||u.slot)+' · base '+u.base+' · cai de ilvl '+u.minIlvl+'+'}
                className={`relative border-2 p-1.5 text-center ${found?rarityBorder('unique')+' bg-[radial-gradient(ellipse_at_50%_40%,#241a10,#05070b_80%)]':'border-[#241c10] bg-[#05070b] opacity-55'}`}>
                <ItemIcon item={{name:u.name,baseName:u.base,slot:u.slot,rarity:'unique'}}
                  className={`h-12 w-12 mx-auto ${found?'':'grayscale opacity-40'}`}/>
                <div className={`text-[10px] leading-tight mt-0.5 ${found?'text-[#e8a34a]':'text-[#5a5040]'}`}>
                  {found?u.name:'???'}</div>
                <div className="text-[9px] text-muted leading-tight">
                  {E.SLOT_LABEL[u.slot]||u.slot} · ilvl {u.minIlvl}+</div>
              </div>;})}
          </Section>}
          {tab==='Unique'&&(save.shared.stashItems||[]).some(it=>(it._tab||'')==='Unique')&&<div className="mb-2">
            <p className="text-[11px] tracking-[.2em] uppercase text-[#a8905e] border-b border-[#3d3423] pb-0.5 mb-1">Únicos guardados — aba 12x12, arraste pra reorganizar</p>
            {gridBoard('stashUnique',E.STASH_COLS,E.STASH_ROWS,
              (save.shared.stashItems||[]).filter(it=>(it._tab||'')==='Unique'),
              it=>itemCell(it,it.id,retrieve),(d,x,y)=>dropOnStashCell('Unique',d,x,y),'w-full')}
          </div>}
          {tab==="Merchant's"&&<>
            <p className="text-[11px] text-[#9a8a68] mb-1">Aba comum 12x12 — item ocupa o retângulo dele (arma 2x4, armadura 2x3…). Arraste pra reorganizar; clique/arraste pro inventário pra retirar. Células ocupadas: {E.usedCells(storedAll)}/144.</p>
            {gridBoard('stashMerchant',E.STASH_COLS,E.STASH_ROWS,storedAll,
              it=>itemCell(it,it.id,retrieve),(d,x,y)=>dropOnStashCell("Merchant's",d,x,y),'w-full')}
            {storedAll.some(it=>!Number.isInteger(it.gx))&&<div className="mt-2">
              <p className="text-[12px] text-[#e8a49a]">Sem espaço nesta aba (migração) — clique pra retirar:</p>
              <div className="grid grid-cols-6 gap-[2px] mt-1">
                {storedAll.filter(it=>!Number.isInteger(it.gx)).map(it=>(
                  <div key={it.id} className="aspect-square">{itemCell(it,it.id,retrieve)}</div>))}
              </div></div>}
            {search.trim()&&!stored.length&&<p className="text-muted text-sm mt-2">Nenhum item com “{search.trim()}” nesta aba.</p>}</>}
        </div>
        </div>
        <aside className="order-1 lg:order-2 shrink-0 lg:w-[92px] min-h-0 overflow-y-auto flex flex-row flex-wrap lg:flex-nowrap lg:flex-col gap-[2px] px-2 lg:px-0 lg:py-2 lg:pr-1.5 lg:border-l lg:border-[#4a3a1c] bg-black/30">
          {E.STASH_TABS.filter(([name])=>name!=='Premium Quad').map(([name],i)=>(
            <button key={name} disabled={name==='Premium'} title={name==='Premium'?'Premium — em breve':name+' — solte item/moeda/gema aqui pra guardar'}
              onClick={()=>name!=='Premium'&&setTab(name)}
              {...(name!=='Premium'?dropProps('tab'+name,d=>dropOnStash(name,d)):{})}
              className={`flex-1 lg:flex-none min-w-0 whitespace-nowrap text-left pl-4 pr-2 py-[5px] lg:py-[7px] [clip-path:polygon(10px_0,100%_0,100%_100%,10px_100%,0_50%)] text-[11px] lg:text-[12px] tracking-wide border border-black/70 [text-shadow:0_1px_2px_#000] ${name==='Premium'?'text-[#777] grayscale opacity-45 cursor-not-allowed':tab===name?'text-gold-100 brightness-150 outline outline-1 outline-gold-400':'text-[#d8c9a3] opacity-80 hover:opacity-100'}`}
              style={{background:`linear-gradient(180deg,${TAB_COLOR[i%TAB_COLOR.length]},#14100a)`}}>{TAB_PT[name]||name}{search.trim()&&name!=='Premium'&&stashSearchCount(name)>0?` (${stashSearchCount(name)})`:''}</button>))}
        </aside>
      </section>}
      {/* ===== INVENTÁRIO ===== */}
      <section className={`flex-1 min-h-0 min-w-0 flex flex-col ${STONE} shadow-[inset_0_0_60px_rgba(0,0,0,.9)]`}>
        {header('INVENTÁRIO',<>
          <PoeButton className="!px-2.5 !py-1 text-[12px] whitespace-nowrap" onClick={()=>setPanel('bench')}><img src="/vitral/prop-bancada.webp" alt="" className="inline h-5 w-5 object-contain"/> Bancada</PoeButton>
          <PoeButton className="!px-2.5 !py-1 text-[12px] whitespace-nowrap" onClick={()=>setPanel('vendor')}><img src="/vitral/icon-mercador.webp" alt="" className="inline h-5 w-5 object-contain"/> Mercador</PoeButton>
        </>)}
        {/* Igual ao PoE: doll em cima, frascos, grade 12x5 larga embaixo.
            Item ocupa o retângulo dele (arma 2x4, armadura 2x3, frasco 1x2). */}
        <div className="px-3 pt-1 flex-1 flex flex-col gap-1.5 min-h-0 overflow-hidden">
         <div className="flex flex-col items-center min-h-0 shrink-0">
          <div className="relative mx-auto shrink-0 w-[min(97%,clamp(240px,calc((100dvh-610px)*1.33),500px))]">
           {/* santo de vitral: arco ogival, halo de sol partido e manto atrás do boneco */}
           <svg aria-hidden viewBox="0 0 400 300" preserveAspectRatio="none" className="absolute inset-0 h-full w-full pointer-events-none">
             <defs><linearGradient id="saintRobe" x1="0" y1="0" x2="0" y2="1">
               <stop offset="0%" stopColor="#c1273a" stopOpacity=".34"/>
               <stop offset="55%" stopColor="#1b7a6e" stopOpacity=".26"/>
               <stop offset="100%" stopColor="#0a0a0f" stopOpacity=".1"/></linearGradient></defs>
             <path d="M200 6 L356 110 L356 294 L44 294 L44 110 Z" fill="url(#saintRobe)" stroke="#d4af37" strokeOpacity=".55" strokeWidth="2.5"/>
             <path d="M200 22 L338 116 L338 294 M200 22 L62 116 L62 294" fill="none" stroke="#0a0a0f" strokeWidth="5" strokeOpacity=".7"/>
             <circle cx="200" cy="74" r="42" fill="none" stroke="#d4af37" strokeOpacity=".8" strokeWidth="3"/>
             <circle cx="200" cy="74" r="30" fill="#d4af37" fillOpacity=".14" stroke="#0a0a0f" strokeWidth="3"/>
             {Array.from({length:12},(_,k)=>{const a=k*Math.PI/6;
               return <line key={k} x1={200+44*Math.cos(a)} y1={74+44*Math.sin(a)}
                 x2={200+58*Math.cos(a)} y2={74+58*Math.sin(a)}
                 stroke={k%3===0?'#c1273a':k%3===1?'#d4af37':'#1b7a6e'} strokeWidth="4" strokeOpacity=".85"/>;})}
             <path d="M200 116 L252 294 L148 294 Z" fill="#0a0a0f" fillOpacity=".28"/>
           </svg>
          <div className="relative grid gap-[4px] w-full"
            style={{gridTemplateColumns:'repeat(8,1fr)',gridTemplateRows:'repeat(6,1fr)',aspectRatio:'8/6'}}>
            <div className="flex items-center justify-center gap-1 border border-[#57492c] bg-black/60 text-[13px]" style={{gridArea:POS.swapL}}><b className="text-gold-300">I</b><span className="text-[#555]">II</span></div>
            <div className="border border-[#3a2f1c] bg-black/40" style={{gridArea:POS.swapR}}/>
            {['weapon','helmet','amulet','offhand','ring1','armor','ring2','gloves','belt','boots'].map(dollSlot)}
          </div>
          </div>
          <div className="mx-auto mt-1.5 shrink-0 w-[min(97%,clamp(240px,calc((100dvh-610px)*1.33),500px))] border border-[#4a3a1c] bg-black/55 shadow-[inset_0_0_22px_rgba(0,0,0,.9)] px-2 py-1" >
            <div className="grid grid-cols-5 gap-1 w-[420px] max-w-full mx-auto">
              {ch.flasks.map((f,i)=>(
                <div key={i} {...dropProps('flask'+i,d=>{
                    if(d.type==='entry'&&d.entry.kind==='flask')act(()=>say(E.equipFlask(ch,d.entry,i)));
                    else if(d.type==='stashFlask')act(()=>{save.shared.flaskStash=save.shared.flaskStash.filter(x=>x!==d.entry);
                      E.addToInventory(ch,d.entry);say(E.equipFlask(ch,d.entry,i));});
                    else setMsg('Solte um frasco aqui pra trocar o slot '+(i+1)+'.');})}
                  onClick={e=>{if(armed&&currency){applyTo(f,e.shiftKey);return;}
                    setFlaskSlot(flaskSlot===i?null:i);
                    setMsg(flaskSlot===i?'':('Slot '+(i+1)+' selecionado — clique num frasco do inventário pra equipar aqui.'));}}
                  onMouseMove={e=>!drag&&setEntryTip({x:e.clientX,y:e.clientY,html:E.flaskDesc(f)})}
                  onMouseLeave={()=>setEntryTip(null)}
                  title={`${f.name} — tecla ${i+1} · cargas ${Math.floor(f.charges)}/${f.max} · clique seleciona o slot · arraste um frasco pra cá`}
                  className={`text-center border-2 cursor-pointer ${rarityBorder(f.rarity)} ${flaskSlot===i?'!border-white brightness-150':''} ${over==='flask'+i?'!border-gold-300 brightness-150':''} bg-black/30 py-0.5`}>
                  <img src={`/sprites/flask-${f.sprite||'life'}.webp`} alt="" draggable={false} className="h-10 lg:h-12 mx-auto object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,.9)] pointer-events-none"/>
                  <span className="block text-[10px] text-gold-200">{i+1}{f.quality?' · q'+f.quality+'%':''}</span>
                </div>))}
            </div>
          </div>
         </div>
         <div className="flex flex-col items-center min-h-0 shrink-0 w-full">
          {/* grade 12x5 com encaixe: arraste o item pra célula que quiser */}
          <div className="mx-auto shrink-0 flex flex-col w-[min(740px,99%)] border border-[#57492c] bg-[#05070b] shadow-[inset_0_0_26px_rgba(0,0,0,.95)]" >
            <div className="flex items-center justify-between px-2 py-[3px] border-b border-[#3d3a30] bg-black/50">
              <span className="text-gold-300 text-[13px] whitespace-nowrap shrink-0" title="células ocupadas da grade 12x5; loot cai aqui e você decide depositar ou vender"><span className="text-gold-500">◆</span> {E.usedCells(ch.inventory)}/60 células{(ch.overflow||[]).length?` · fila ${(ch.overflow||[]).length}`:''}</span>
              <span className="text-[11px] leading-tight text-right text-[#9a8a68]">arraste pra reorganizar · Ctrl+clique transfere · direito arma currency/identifica · Alt detalhes</span>
            </div>
            {gridBoard('invgrid',E.INV_COLS,E.INV_ROWS,ch.inventory,
              e=>entryCell(e,e.id),dropOnInventoryCell,'w-full')}
          </div>
          <div className="min-h-[58px] w-full shrink-0 flex flex-col items-center justify-start pt-1 pb-1 border-t border-[#3d3423] bg-black/45">
            {ch.labEnchant?.pending&&<div className="flex items-center gap-1.5 flex-wrap justify-center px-2 pb-1">
              <span className="text-[12px] text-[#7fd8ff]">✦ Encantamento do labirinto pendente:</span>
              {['helmet','gloves','boots'].map(slot=>(
                <PoeButton key={slot} className="!px-2 !py-0.5 text-[11px]" disabled={!ch.gear[slot]}
                  onClick={()=>act(()=>say(E.useLabEnchant(ch,ch.gear[slot])))}>
                  {E.SLOT_LABEL[slot]}{ch.gear[slot]?'':' (vazio)'}</PoeButton>))}
            </div>}
            <p className="text-center text-[12px] leading-tight text-gold-300 max-w-full truncate" title={msg}>{msg
              ||(sel?E.SLOT_LABEL[sel.item.slot]+' selecionado — Aplicar currency, Equipar/Desequipar ou Bancada'
              :currency?currency+' selecionada — botão direito num item pra selecionar e aplicar':'')}</p>
            <div className="flex gap-2 mt-1 justify-center flex-wrap px-2">
              {currency&&<PoeButton className="!px-3 !py-1 text-[12px]" onClick={apply}>Aplicar {currency}{sel?'':' (sem item)'}</PoeButton>}
              {sel?.where==='inventory'&&<PoeButton className="!px-3 !py-1 text-[12px]" onClick={equip}>Equipar</PoeButton>}
              {sel?.where==='gear'&&<PoeButton className="!px-3 !py-1 text-[12px]" onClick={unequip}>Desequipar</PoeButton>}
              {sel&&<PoeButton className="!px-3 !py-1 text-[12px]" onClick={()=>act(()=>{say(E.depositEntry(save.shared,ch,sel.item,tab));setSel(null);})}>Guardar no baú</PoeButton>}
            </div>
          </div>
         </div>
        </div>
      </section>
    </div>

    {panel==='vendor'&&<div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 px-3 py-4">
      <div className={`poe-panel ${panel==='vendor'?'w-[min(1120px,97vw)]':'w-[min(860px,97vw)]'} max-h-[94dvh] overflow-y-auto p-5`}>
        <div className="flex items-center justify-between">
          <Plaque>MERCADOR</Plaque>
          <button onClick={()=>setPanel(null)} className="w-7 h-7 rounded-full border-2 border-[#6a5a34] text-gold-200">✕</button>
        </div>
        {panel==='vendor'&&<SearchBox className="mt-3" value={vendorSearch} onChange={setVendorSearch}
          placeholder="Buscar no mercador por nome, tag ou efeito… (ex.: mapa, chaos, raro)"
          count={filterSearch(E.VENDOR_STOCK,vendorSearch,st=>vendorSearchFields(st,{currencyFields:[...Object.keys(st.cost),...Object.keys(st.give||{})].map(n=>currencyFields(currencyByName(n)||[n,'basic','']))})).length
            +filterSearch(ch.inventory.filter(e=>e.kind==='item'),vendorSearch,itemFields).length}
          total={E.VENDOR_STOCK.length+ch.inventory.filter(e=>e.kind==='item').length}/>}
        {panel==='vendor'&&<div className="mt-3 grid md:grid-cols-2 gap-4">
          {/* Inventário do mercador: grade visual com ícone, preço e tooltip */}
          <div>
            <h3 className="text-gold-300 tracking-[.18em]">MERCADOR — clique pra comprar</h3>
            {(()=>{const stock=filterSearch(E.VENDOR_STOCK,vendorSearch,st=>vendorSearchFields(st,{currencyFields:[...Object.keys(st.cost),...Object.keys(st.give||{})].map(n=>currencyFields(currencyByName(n)||[n,'basic','']))}));
              const sizes=stock.map(st=>st.gear?[2,3]:[1,1]);
              const{positions,rows}=E.packSizes(sizes,6);
              return <div className="relative mt-2 border border-[#241c10] bg-[#05070b]" style={{aspectRatio:`6/${Math.max(2,rows)}`}}>
              <div className="absolute inset-0 grid" style={{gridTemplateColumns:'repeat(6,1fr)',gridTemplateRows:`repeat(${Math.max(2,rows)},1fr)`}}>
                {Array.from({length:6*Math.max(2,rows)},(_,i)=>(<div key={i} className="border border-[#1d2431]"/>))}
              </div>
              {stock.map((st,si)=>{const afford=Object.entries(st.cost).every(([n,v])=>E.curCount(n)>=v);
                const giveName=st.give?Object.keys(st.give)[0]:null;
                const icon=st.mapTier?'/sprites/maps/academy-map.png':st.gear?'/sprites/item-armor.webp':`/sprites/cur/${slug(giveName)}.png`;
                const price=Object.entries(st.cost).map(([n,v])=>`${n} ×${v}`).join(' + ');
                const[w,h]=sizes[si],pos=positions[si];
                return <button key={st.id} disabled={!afford}
                  style={{left:`${pos.x/6*100}%`,top:`${pos.y/Math.max(2,rows)*100}%`,width:`${w/6*100}%`,height:`${h/Math.max(2,rows)*100}%`}}
                  title={`${st.label} — custo: ${price} (você tem ${Object.entries(st.cost).map(([n])=>E.curCount(n)).join('/')})${afford?' · clique compra':' · sem currency'}`}
                  onMouseEnter={()=>setVendorTip({label:st.label,price,afford,
                    have:Object.entries(st.cost).map(([n,v])=>`${n}: tem ${E.curCount(n)}/${v}`).join(' · ')})}
                  onMouseLeave={()=>setVendorTip(null)}
                  onClick={()=>act(()=>{const r=E.buyVendor(save.shared,ch,st.id);setMsg(r.msg);})}
                  className={`absolute border-2 bg-[radial-gradient(ellipse_at_50%_40%,#1a140d,#05070b_82%)] ${st.gear?rarityBorder('rare'):st.mapTier?rarityBorder('normal'):CURRENCY_BORDER} ${afford?'hover:!border-gold-300 cursor-pointer':'opacity-45 cursor-not-allowed'}`}>
                  <img src={icon} onError={e=>{e.currentTarget.src='/sprites/orb-chaos.webp';}} alt="" draggable={false}
                    className="absolute inset-0 w-full h-full object-contain p-2 pointer-events-none"/>
                  {st.give&&Object.values(st.give)[0]>1&&<span className="absolute top-0 right-1 text-[12px] text-[#e8e2d0] [text-shadow:0_1px_2px_#000]">×{Object.values(st.give)[0]}</span>}
                  {st.mapTier&&<span className="absolute top-0 right-1 text-[12px] text-[#e8e2d0]">T{st.mapTier}</span>}
                  {st.gear&&<span className="absolute top-0 right-1 text-[12px] text-[#f3d27a]">raro</span>}
                  <span className="absolute bottom-0 inset-x-0 bg-black/80 text-[10px] leading-tight text-gold-200 px-0.5 py-[2px] pointer-events-none">
                    {Object.entries(st.cost).map(([n,v])=>`${v}× ${n.replace('Orb of ','').replace(' Scroll','')}`).join(' + ')}</span>
                </button>;})}
              {vendorSearch.trim()&&!stock.length&&<p className="absolute inset-0 flex items-center justify-center text-muted text-sm">Nenhum item do mercador com “{vendorSearch.trim()}”.</p>}
            </div>;})()}
            <div className="mt-2 min-h-[44px] border border-gold-900 bg-black/50 px-3 py-2 text-sm">
              {vendorTip?<><b className="text-gold-200">{vendorTip.label}</b>
                <span className="block text-[12px] text-muted">Preço: {vendorTip.price} · {vendorTip.have}{vendorTip.afford?' · clique pra comprar':' · currency insuficiente'}</span></>
              :<span className="text-muted text-[13px]">Passe o mouse num item do mercador pra ver preço e o que você tem. Clique compra direto pro seu inventário.</span>}
            </div>
          </div>
          {/* Seu inventário ao lado: grade visual, Ctrl+clique vende */}
          <div>
            <h3 className="text-gold-300 tracking-[.18em]">SEU INVENTÁRIO — Ctrl+clique vende</h3>
            <p className="text-muted text-[12px]">Clique marca pra receita em conjunto. Receitas: RGB ligado → Chromatic · 6 soquetes → 7 Jeweller's · qualidade 40% → Whetstone/Scrap · 3 iguais → Alchemy/Chaos · conjunto raro → 2–4 Chaos.</p>
            {gridBoard('vendorSell',E.INV_COLS,E.INV_ROWS,ch.inventory,
              e=>vendorSellCell(e),()=>{},'w-full mt-2 border border-[#241c10] bg-[#05070b]')}
            {!ch.inventory.length&&<p className="text-muted text-sm mt-1">Inventário vazio.</p>}
            {(()=>{const items=ch.inventory.filter(i=>i.kind==='item'&&sellSel.includes(i.id));
              const {reward,notes}=E.vendorRecipeReward(items);
              return <div className="mt-2 border border-gold-900 bg-black/50 p-2 text-sm">
                <p className="text-gold-200">Você recebe: {Object.entries(reward).map(([n,v])=>`${n} ×${v}`).join(' · ')||'—'}</p>
                {notes.map(n=><p key={n} className="text-[12px] text-[#a8e6a1]">✦ {n}</p>)}
                <PoeButton className="mt-2" disabled={!items.length} onClick={()=>act(()=>{
                  ch.inventory=ch.inventory.filter(i=>!sellSel.includes(i.id));
                  for(const n in reward)E.giveCurrency(save.shared,ch,n,reward[n]);
                  setSellSel([]);setSel(null);
                  setMsg('Vendeu '+items.length+' item(ns): '+Object.entries(reward).map(([n,v])=>n+' ×'+v).join(', ')+' → inventário');
                })}>Vender selecionados</PoeButton>
              </div>;})()}
          </div>
        </div>}
        {/* F12: gemas do mercador por ato + refresh */}
        <div className="mt-4 border-t border-gold-900 pt-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h3 className="text-gold-300 tracking-[.18em]">GEMAS DO ATO {Math.min(10,ch.actUnlocked||1)} — clique pra comprar</h3>
            <button onClick={()=>act(()=>{const r=E.refreshVendorStock(save.shared,ch);setMsg(r.msg);})}
              title="Gira o estoque de gemas (custa Orb of Alteration ×1). Estoque também muda ao desbloquear ato novo."
              className="border border-[#7fe0c8] text-[#bff5e4] bg-black/60 px-3 py-1 text-[13px]">
              🔄 Refresh do estoque (Orb of Alteration ×1 · você tem {E.curCount('Orb of Alteration')})</button>
            <span className="text-[12px] text-muted">Preço pelo requisito da gema, como nos vendors do PoE. Comprada sai do estoque até o refresh.</span>
          </div>
          <div className="grid grid-cols-5 lg:grid-cols-10 gap-[3px] mt-2">
            {E.vendorGemStock(ch).filter(g=>matchesSearch(vendorSearch,g.name+' gema '+(g.gemKind==='support'?'suporte support':'ativa skill')+' '+(g.tags||''))).map(g=>{
              const afford=Object.entries(g.cost).every(([n,v])=>E.curCount(n)>=v);
              const price=Object.entries(g.cost).map(([n,v])=>n+' ×'+v).join(' + ');
              return <button key={g.gemKind+g.name} disabled={g.sold||!afford}
                title={`${g.name} (${g.gemKind==='support'?'suporte':'ativa'} · requer nível ${g.req}) — custo: ${price}${g.sold?' · já comprada neste estoque':afford?' · clique compra':' · sem currency'}`}
                onMouseMove={e=>setGemTip({x:e.clientX,y:e.clientY,gem:{name:g.name,gemKind:g.gemKind,quality:0},extra:'Mercador · requer nível '+g.req+' · custo '+price})}
                onMouseLeave={()=>setGemTip(null)}
                onClick={()=>act(()=>{const r=E.buyVendorGem(save.shared,ch,g.name,g.gemKind);setMsg(r.msg);setGemTip(null);})}
                className={`relative aspect-square border-2 ${gemBorder(E.gemColor(g.name))} bg-[radial-gradient(ellipse_at_50%_40%,#161d2a,#05070d_82%)] ${g.sold||!afford?'opacity-45 cursor-not-allowed':'hover:!border-gold-300 cursor-pointer'}`}>
                <img src={gemImg(g.name,g.gemKind)} onError={e=>{e.currentTarget.style.display='none';}} alt="" draggable={false}
                  className="absolute inset-0 w-full h-full object-contain p-1.5 pointer-events-none"/>
                <span className="absolute top-0 right-1 text-[10px] text-[#e8e2d0] [text-shadow:0_1px_2px_#000]">{g.sold?'vendida':'nv.'+g.req}</span>
                <span className="absolute bottom-0 inset-x-0 bg-black/80 text-[9px] leading-tight text-gold-200 px-0.5 py-[2px] pointer-events-none truncate">{g.name}</span>
              </button>;})}
          </div>
        </div>
        {/* 28A: troca de conjuntos de Divination no mercador */}
        <div className="mt-4 border-t border-gold-900 pt-3">
          <h3 className="text-gold-300 tracking-[.18em]">🃏 CARTAS DE DIVINAÇÃO — troque o conjunto completo</h3>
          {(save.shared.cards||0)>0&&<button onClick={()=>act(()=>{const r=E.convertLegacyCards(save.shared,ch);setMsg(r.msg);})}
            className="mt-2 border border-[#c9a0ff] text-[#e2d4ff] bg-black/60 px-3 py-1.5 text-[13px]">
            Converter {save.shared.cards} carta(s) antiga(s) sem nome em cartas nomeadas</button>}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mt-2">
            {E.divinationCollection(save.shared,ch).filter(c=>c.have>0&&matchesSearch(vendorSearch,c.name+' carta divinacao '+c.desc)).map(c=>(
              <div key={c.id} className={`border-2 p-2.5 text-center bg-black/50 ${c.complete?'border-gold-300':'border-[#3d3423]'}`}>
                <div className="text-2xl">{c.icon}</div>
                <div className="text-[13px]" style={{color:c.color}}>{c.name}</div>
                <div className="text-[12px] text-[#e8e2d0]">{c.have}/{c.stack} cartas</div>
                <span className="block h-[6px] mt-1 bg-black/80 border border-[#3d3423] relative">
                  <span className="absolute inset-y-0 left-0" style={{width:Math.min(100,c.have/c.stack*100)+'%',background:c.color}}/></span>
                <p className="text-[11px] text-muted mt-1">{c.desc}</p>
                <button disabled={!c.complete}
                  onClick={()=>act(()=>{const r=E.exchangeDivination(save.shared,ch,c.id);setMsg(r.msg);})}
                  className={`mt-2 border px-3 py-1.5 text-[13px] ${c.complete?'border-gold-400 text-gold-100 bg-bronze-900/80':'border-gold-900 text-muted opacity-55 cursor-not-allowed'}`}>
                  {c.complete?'Trocar conjunto':'Faltam '+(c.stack-c.have)}</button>
              </div>))}
            {!E.divinationCollection(save.shared,ch).some(c=>c.have>0)&&
              <p className="text-muted text-sm col-span-full">Nenhuma carta ainda — caem de monstros temáticos (o elemento manda; chefe sempre larga uma). A coleção fica na aba Divinação do baú.</p>}
          </div>
        </div>
        {/* 8C: comerciantes da Expedição — Rog/Tujen/Gwennen/Dannig */}
        {matchesSearch(vendorSearch,'expedition expedicao rog tujen gwennen dannig artefato artifact logbook gamble pechincha craft')&&(()=>{const stock=E.ensureExpeditionStock(save.shared,ch);
          const art=(family,minTier)=>E.artifactCount(save.shared,ch,family,minTier||0);
          const card=(m,children)=>(
            <div key={m.id} className="border-2 p-3 bg-black/50" style={{borderColor:m.color}}>
              <div className="flex items-center gap-2">
                <span className="text-2xl">{m.icon}</span>
                <div><b style={{color:m.color}}>{m.name}</b>
                  <span className="block text-[11px] text-muted">{m.desc}</span></div>
                <span className="ml-auto text-right text-[11px] text-muted">
                  {m.currency} ×{E.curCount(m.currency)}<br/>{m.artifactFamily} Artifact ×{art(m.artifactFamily)}</span>
              </div>
              <div className="mt-2 grid gap-1.5">{children}</div>
            </div>);
          const btn=(label,onClick,disabled,title)=>(
            <button onClick={()=>act(()=>{const r=onClick();setMsg(r.msg);})} disabled={disabled} title={title}
              className={`border px-2.5 py-1.5 text-[12px] text-left ${disabled?'border-gold-900 text-muted opacity-55':'border-gold-500 text-gold-100 bg-black/60 hover:!border-white'}`}>{label}</button>);
          return <div className="mt-4 border-t border-gold-900 pt-3">
          <h3 className="text-gold-300 tracking-[.18em]">🧭 EXPEDIÇÃO — Rog · Tujen · Gwennen · Dannig</h3>
          <p className="text-muted text-[12px] mt-1">Artefatos e moedas dos comerciantes caem de elite/chefe (Ato 5+). Artefato aceita tier igual ou maior. Dannig renova o estoque de Rog/Tujen por Burial Medallion ×1.</p>
          <div className="grid md:grid-cols-2 gap-3 mt-2">
            {card(E.EXPEDITION_MERCHANTS[0],stock.rogOffers.map(o=>(
              <div key={o.id} className={`border border-gold-900 p-2 ${o.sold?'opacity-45':''}`}>
                <b className="text-[#f3d27a] text-sm">{o.item.name}</b>
                <span className="text-muted text-[11px]"> · {E.SLOT_LABEL[o.item.slot]} raro ilvl {o.item.ilvl}{o.item.quality?' q'+o.item.quality+'%':''}</span>
                <div className="text-[11px] text-muted" dangerouslySetInnerHTML={{__html:E.itemDesc(o.item)}}/>
                <div className="flex gap-1 flex-wrap mt-1.5">
                  {Object.entries(E.ROG_CHOICES).map(([choice,c])=>{
                    const scrap=(o.cost['Scrap Metal']||0)+c.extra;
                    const afford=!o.sold&&E.curCount('Scrap Metal')>=scrap&&art('Broken Circle',o.artifact.minTier)>=1;
                    return <span key={choice}>{btn(c.label+' · Scrap ×'+scrap,
                      ()=>E.buyRog(save.shared,ch,o.id,choice),!afford,
                      'Custo total: '+E.expeditionCostLabel({'Scrap Metal':scrap},o.artifact))}</span>;})}
                </div>
                {o.sold&&<span className="text-[11px] text-muted">comprada — Dannig renova</span>}
              </div>)))}
            {card(E.EXPEDITION_MERCHANTS[1],stock.tujenOffers.map(o=>{
              const price=Math.ceil((o.cost['Exotic Coinage']||0)*(o.priceMul||1));
              const afford=!o.sold&&E.curCount('Exotic Coinage')>=price&&art('Black Scythe',o.artifact.minTier)>=1;
              return <div key={o.id} className={`flex items-center gap-1.5 flex-wrap ${o.sold?'opacity-45':''}`}>
                <span className="text-sm text-parchment flex-1">{Object.entries(o.give).map(([n,v])=>n+' ×'+v).join(', ')}
                  <span className="block text-[11px] text-muted">{E.expeditionCostLabel({'Exotic Coinage':price},o.artifact)}{o.haggled?' · pechincha já tentada':''}</span></span>
                {!o.sold&&!o.haggled&&btn('🪙 Pechinchar',()=>E.buyTujen(save.shared,ch,o.id,{haggle:true}),false,'55% de chance de pagar 70%; se falhar, o preço sobe 20%')}
                {btn(o.sold?'trocado':'Trocar',()=>E.buyTujen(save.shared,ch,o.id),!afford,'Pagar o preço cheio')}
              </div>;}))}
            {card(E.EXPEDITION_MERCHANTS[2],Object.entries(E.GWENNEN_CATEGORIES).map(([cat,c])=>{
              const afford=E.curCount('Astragali')>=2&&art('Order')>=1;
              return <span key={cat}>{btn('🎲 Gamble de '+c.label+' · Astragali ×2 + Order Artifact',
                ()=>E.buyGwennen(save.shared,ch,cat),!afford,
                'Base à escolha, raridade na sorte: 12% único, 45% raro, resto mágico (ilvl do seu ato)')}</span>;}))}
            {card(E.EXPEDITION_MERCHANTS[3],[
              <span key="logbook">{btn('📖 Comprar Logbook de Dannig · Burial Medallion ×2 + Sun Artifact ×2',
                ()=>E.buyDannigLogbook(save.shared,ch),
                !(E.curCount('Burial Medallion')>=2&&art('Sun')>=2),
                'Mapa logbook: entre por ele na escolha de fase; elite/chefe largam artefato garantido')}</span>,
              <span key="refresh">{btn('🔄 Renovar estoque de Rog/Tujen · Burial Medallion ×1',
                ()=>E.refreshExpeditionStock(save.shared,ch),
                E.curCount('Burial Medallion')<1,'Gira as peças do Rog e as trocas do Tujen')}</span>,
            ])}
          </div>
        </div>;})()}
        {/* 28A: Navali sela profecia pra próxima run */}
        {matchesSearch(vendorSearch,'navali profecia prophecy silver coin moeda prata selar')&&(()=>{
          const prop=E.activeProphecy(ch);
          const coins=E.curCount('Silver Coin');
          return <div className="mt-4 border-t border-gold-900 pt-3">
          <h3 className="text-gold-300 tracking-[.18em]">🔮 NAVALI — profecia pra próxima run</h3>
          <p className="text-muted text-[12px] mt-1">Selar custa {E.PROPHECY_COST['Silver Coin']}× Silver Coin (elite/chefe largam; você tem {coins}). A profecia selada muda a próxima run: o encontro prometido aparece cedo nela, mesmo fora do ato normal.</p>
          {prop
            ?<p className="mt-2 text-sm" style={{color:prop.color}}>{prop.icon} <b>{prop.name}</b> selada — {prop.desc}. Entre numa fase pra cumprir.</p>
            :<button disabled={coins<E.PROPHECY_COST['Silver Coin']}
              onClick={()=>act(()=>{const r=E.sealProphecy(save.shared,ch);setMsg(r.msg);})}
              className={`mt-2 border px-3 py-1.5 text-[13px] ${coins>=E.PROPHECY_COST['Silver Coin']?'border-gold-400 text-gold-100 bg-bronze-900/80':'border-gold-900 text-muted opacity-55 cursor-not-allowed'}`}>
              🔮 Selar profecia · Silver Coin ×{E.PROPHECY_COST['Silver Coin']}</button>}
          </div>;})()}
        {msg&&<p className="mt-3 text-center text-gold-300 text-sm">{msg}</p>}
      </div>
    </div>}
    {armed&&currency&&<div className="fixed z-[55] top-[66px] left-1/2 -translate-x-1/2 poe-panel px-3 py-1.5 text-[13px] text-gold-200 flex items-center gap-2">
      <img src={`/sprites/cur/${slug(currency)}.png`} onError={e=>{e.currentTarget.src='/sprites/orb-chaos.webp';}} alt="" className="h-6 w-6 object-contain"/>
      {currency} ×{E.curCount(currency)} armada — clique num item · Shift repete
      <button className="text-muted hover:text-gold-200" onClick={()=>setArmed(false)}>✕</button></div>}
    {sockTip&&!drag&&<div className="fixed z-[60] pointer-events-none poe-panel px-2.5 py-1.5 text-[12px] text-gold-200 whitespace-nowrap"
      style={{left:Math.min(sockTip.x+14,innerWidth-340),top:Math.max(8,sockTip.y-34)}}>{sockTip.text}</div>}
    {!drag&&<GemTooltip tip={gemTip}/>}
    {entryTip&&!drag&&<div className="fixed z-50 pointer-events-none w-[300px] poe-panel p-3 text-center text-sm"
      style={{left:Math.min(entryTip.x+16,innerWidth-320),top:Math.min(entryTip.y+16,innerHeight-220)}}
      dangerouslySetInnerHTML={{__html:entryTip.html}}/>}
    {tip&&<div className="fixed z-50 pointer-events-none w-[300px] poe-panel p-3 text-center"
      style={{left:Math.min(tip.x+16,innerWidth-320),top:Math.min(tip.y+16,innerHeight-220)}}
      >
      <div style={{background:tip.item.rarity==='rare'?'#3a2f0a':tip.item.rarity==='magic'?'#101a3a':tip.item.rarity==='unique'?'#3a1f08':'#222',margin:'-12px -12px 8px',padding:6}}><b className="text-gold-200">{E.itemTitle(tip.item)}</b></div>
      {tip.item.sockets?.length>0&&<div className={`relative mx-auto mb-2 border-2 ${rarityBorder(tip.item.rarity)} bg-black/40`}
        style={{width:E.entrySize(tip.item)[0]*46,height:E.entrySize(tip.item)[1]*46}}>
        <ItemIcon item={tip.item} rect={E.entrySize(tip.item)} className="absolute inset-0 opacity-90"/>
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <SocketOverlay item={tip.item} size={27} gemColorOf={g=>E.gemColor(g.name)}/></span>
      </div>}
      <div dangerouslySetInnerHTML={{__html:E.itemDesc(tip.item,altDown)}}/>{!altDown&&<p className="text-[11px] text-muted mt-1">Segure Alt: tiers e faixas dos afixos</p>}
    </div>}
  </div>;
}
