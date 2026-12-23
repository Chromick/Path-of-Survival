/* Onda 2B — S24 filtro de loot (como o loot filter do PoE).
   Lógica pura: dado o loot no chão e o preset, decide mostrar/esconder/
   destacar, com o motivo em PT-BR. run.js aplica: escondido não desenha,
   não atrai e não coleta; destacado ganha feixe alto, etiqueta forte e
   som ao cair. Nunca esconde único, mapa, catalisador, fragmento de
   legião nem quality alta — o filtro limpa o comum, não o prêmio. */

export const LOOT_FILTERS=[
  {id:'off',label:'Mostrar tudo',desc:'Sem filtro: todo o loot aparece (como antes).'},
  {id:'padrao',label:'Padrão',desc:'Esconde item comum (normal). Destaca raro, único, mapa e currency valiosa.'},
  {id:'estrito',label:'Estrito',desc:'Esconde comum, mágico de ilvl baixo, currency comum e quality baixa.'},
  {id:'uber',label:'Uber estrito',desc:'Só raro/único, mapa, currency valiosa, quality alta, joia/frasco raro+.'},
];
export const LOOT_FILTER_IDS=LOOT_FILTERS.map(f=>f.id);
export function normalizeLootFilter(id){
  return LOOT_FILTER_IDS.includes(id)?id:'padrao';
}
export function nextLootFilter(id){
  const i=LOOT_FILTER_IDS.indexOf(normalizeLootFilter(id));
  return LOOT_FILTER_IDS[(i+1)%LOOT_FILTER_IDS.length];
}
export function lootFilterLabel(id){
  return (LOOT_FILTERS.find(f=>f.id===normalizeLootFilter(id))||LOOT_FILTERS[1]).label;
}

/* Valor da currency pro filtro: 3 = prêmio (sempre destaca),
   2 = valiosa, 1 = útil, 0 = comum (scroll/transmutation...). */
const CURRENCY_VALUE={
  'Mirror of Kalandra':3,'Divine Orb':3,'Exalted Orb':3,'Inscribed Ultimatum':3,
  'Chaos Orb':2,'Regal Orb':2,'Vaal Orb':2,"Gemcutter's Prism":2,'Stacked Deck':2,
  'Orb of Annulment':2,'Ancient Orb':2,'Orb of Chance':1,'Orb of Alchemy':1,
  "Jeweller's Orb":1,'Orb of Fusing':1,'Chromatic Orb':1,'Orb of Regret':1,
  'Orb of Scouring':1,'Orb of Alteration':1,'Orb of Augmentation':1,
  'Scroll of Wisdom':0,'Portal Scroll':0,'Orb of Transmutation':0,
  "Blacksmith's Whetstone":0,"Armourer's Scrap":0,"Glassblower's Bauble":1,
};
export function currencyValue(name){
  if(/Catalyst$/.test(name))return 2;                 // Ultimatum
  if(/^Timeless .* (Splinter|Emblem)$/.test(name))return 2; // Legion
  if(/Essence of/.test(name))return /Deafening|Shrieking|Insanity|Horror|Delirium|Hysteria/.test(name)?2:1;
  if(/Oil$/.test(name))return /Golden|Silver|Opalescent|Black|Crimson/.test(name)?2:1;
  if(/Splinter$|Scarab$|Incubator$/.test(name))return 1;
  if(/^(Ancient|Harbinger's|Engineer's) Shard$/.test(name))return 2; // 13A shards
  if(/^Tainted /.test(name))return 2; // 24A currency maculada
  if(/^Blessing of /.test(name))return 2; // 4A blessing do lord
  if(/Crystallised Lifeforce$/.test(name))return 2; // 10A lifeforce
  if(/Delirium Orb$/.test(name)||name==='Simulacrum Splinter')return 2; // 15A
  if(/ Artifact$/.test(name))return 2; // 8C artefato de Expedição
  if(['Scrap Metal','Exotic Coinage','Astragali','Burial Medallion'].includes(name))return 2; // 8C moedas
  if(/ Fossil$| Resonator$/.test(name))return 2; // 2B Delve
  if(name==='Azurite')return 1; // minério empilha, não é prêmio
  if(/^Allflame Ember/.test(name))return 2; // 18A troca o pack assombrado
  if(name==='Silver Coin'||name==='Divine Vessel'||name==='Bestiary Orb')return 2; // 28A/panteão/25B
  if(/^(Tempering Orb|Tailoring Orb|Reflecting Mist)$/.test(name))return 2; // 9B/26B
  if(name==="Rogue's Marker")return 1;
  if(/^Vial of /.test(name))return 2; // 6B vial do templo
  return CURRENCY_VALUE[name]??1;
}

const RARITY_RANK={normal:0,magic:1,rare:2,unique:3};
/* loot: {kind:'item',item} | {kind:'currency',name} | {kind:'map',map}
   | {kind:'quality',amount} | {kind:'jewel',jewel} | {kind:'flask',flask}
   ctx: {ilvl} ilvl típico da fase (pra mágico "baixo" ser relativo). */
export function evaluateLoot(loot,presetId,ctx){
  const preset=normalizeLootFilter(presetId);
  const show=(highlight,reason)=>({show:true,highlight:!!highlight,reason});
  const hide=reason=>({show:false,highlight:false,reason});
  if(!loot)return hide('sem loot');
  if(preset==='off'){
    const r=loot.kind==='item'?loot.item.rarity:null;
    return show(r==='rare'||r==='unique'||loot.kind==='map'||loot.kind==='card'||loot.kind==='organ','sem filtro');
  }
  const strict=preset==='estrito',uber=preset==='uber';
  switch(loot.kind){
    case 'item':{
      const it=loot.item,rank=RARITY_RANK[it.rarity]??0;
      if(it.rarity==='unique')return show(true,'único nomeado');
      if(it.veiled)return show(true,'item com afixo velado (Sindicato)');
      if(it.crucible)return show(true,'arma com passiva de Crucible');
      if(it.synthImplicit)return show(true,'item com implícito sintetizado');
      if(it.mirrored)return show(true,'item espelhado de Kalandra');
      if(it.doubleCorrupted)return show(true,'item double-corrupt do templo');
      if(it.rarity==='rare')return show(true,'item raro');
      if(it.rarity==='normal')return hide('item comum escondido pelo filtro');
      // mágico: estrito esconde ilvl baixo; uber esconde todo mágico
      if(uber)return hide('mágico escondido no uber estrito');
      if(strict&&(it.ilvl||1)<((ctx&&ctx.ilvl)||20)-6)
        return hide('mágico de ilvl baixo escondido');
      const links=it.links||0;
      return show(links>=4,links>=4?links+' links ligados':'item mágico');
    }
    case 'currency':{
      const v=currencyValue(loot.name);
      if(v>=3)return show(true,'currency prêmio');
      if(v>=2)return show(true,'currency valiosa');
      if(uber)return hide('currency comum escondida no uber estrito');
      if(strict&&v===0)return hide('currency comum escondida');
      return show(false,'currency');
    }
    case 'card':return show(true,'carta de divinação'); // 28A: nunca esconde
    case 'organ':return show(true,'parte do Metamorph'); // 14A: nunca esconde
    case 'map':return show(true,loot.map&&loot.map.blighted?'mapa blighted (defesa da bomba)':'mapa');
    case 'quality':{
      const a=loot.amount||0;
      if(a>=13)return show(true,'quality alta +'+a+'%');
      if(uber&&a<8)return hide('quality baixa escondida no uber estrito');
      if(strict&&a<4)return hide('quality baixa escondida');
      return show(a>=8,'quality +'+a+'%');
    }
    case 'jewel':case 'flask':{
      const e=loot.jewel||loot.flask,rank=RARITY_RANK[e.rarity]??0;
      if(rank>=2)return show(true,(loot.kind==='jewel'?'joia':'frasco')+' '+(e.rarity==='unique'?'único':'raro'));
      if(uber)return hide((loot.kind==='jewel'?'joia':'frasco')+' comum escondido no uber estrito');
      return show(false,loot.kind==='jewel'?'joia':'frasco');
    }
    default:return show(false,'loot');
  }
}
