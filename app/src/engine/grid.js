/* Encaixe real estilo PoE (Bruno: "os itens encaixam, a visualização
   não está igual ao jogo"). Inventário 12x5 e aba comum do baú 12x12
   (poewiki: cada aba tem 144 espaços); item ocupa um RETÂNGULO de
   células conforme o tipo, não 1 célula genérica:
     arma 2x4 (varinha/adaga/garra 1x4), arco/cajado 2x4,
     escudo 2x3 (broquel/foco 2x2, aljava 2x3), armadura 2x3,
     elmo/luvas/botas 2x2, cinto 2x1, anel/amuleto 1x1, frasco 1x2,
     currency/gema/mapa/carta/joia 1x1.
   Posição mora na entrada (gx,gy) e persiste no save; save antigo sem
   posição (ou com sobreposição) é migrado por first-fit sem perder item:
   o que não cabe vai pra fila (overflow), igual loot com grade cheia.
   Módulo puro pra testar com node --test. */
import {baseByName,uniqueByName} from './items.js';

export const INV_COLS=12,INV_ROWS=5;      // grade do personagem (PoE)
export const STASH_COLS=12,STASH_ROWS=12; // aba comum do baú (144)

const SLOT_SIZE={armor:[2,3],helmet:[2,2],gloves:[2,2],boots:[2,2],
  belt:[2,1],amulet:[1,1],ring:[1,1],ring1:[1,1],ring2:[1,1]};
/* kind da base (items.js) manda na arma/offhand; item antigo sem base
   conhecida cai no tamanho do slot. */
const WEAPON_KIND_SIZE={wand:[1,4],dagger:[1,4],claw:[1,4],
  bow:[2,4],staff:[2,4],sword:[2,4],axe:[2,4],mace:[2,4],
  sceptre:[2,4],spear:[2,4]};
const OFFHAND_DEF_SIZE={shield:[2,3],buckler:[2,2],focus:[2,2],quiver:[2,3]};

export function entrySize(e){
  if(!e)return[1,1];
  const kind=e.kind||'item';
  if(kind==='flask')return[1,2];
  if(kind!=='item')return[1,1]; // currency/gema/mapa/carta/joia/quality/organ
  const slot=String(e.slot||'weapon');
  if(slot==='weapon'||slot==='offhand'){
    const u=e.rarity==='unique'?uniqueByName(e.name):null;
    const base=baseByName(u?u.base:(e.baseName||e.name));
    if(slot==='weapon')return WEAPON_KIND_SIZE[base?.kind]||[2,4];
    return OFFHAND_DEF_SIZE[base?.def]||[2,3];
  }
  return SLOT_SIZE[slot]||[2,2];
}
export const sizeLabel=e=>{const[w,h]=entrySize(e);return w+'x'+h;};

const placed=e=>Number.isInteger(e?.gx)&&Number.isInteger(e?.gy)&&e.gx>=0&&e.gy>=0;
/* Células ocupadas por uma lista (só entradas posicionadas). */
export function occupiedSet(entries,ignore=null){
  const set=new Set();
  for(const e of entries||[]){
    if(!e||e===ignore||!placed(e))continue;
    const[w,h]=e._w?[e._w,e._h]:entrySize(e);
    for(let y=e.gy;y<e.gy+h;y++)for(let x=e.gx;x<e.gx+w;x++)set.add(x+','+y);
  }
  return set;
}
export function usedCells(entries){return occupiedSet(entries).size;}
/* Cabe em (x,y) sem sair da grade nem sobrepor ninguém (ignore = ele mesmo)? */
export function canPlace(entries,e,x,y,cols,rows,ignore=null){
  const[w,h]=entrySize(e);
  if(!Number.isInteger(x)||!Number.isInteger(y))return false;
  if(x<0||y<0||x+w>cols||y+h>rows)return false;
  const occ=occupiedSet(entries,ignore||e);
  for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)
    if(occ.has(xx+','+yy))return false;
  return true;
}
/* Primeiro encaixe livre, varrendo linha a linha do canto superior
   esquerdo (é assim que loot novo pousa). null = não cabe em lugar nenhum. */
export function findSpot(entries,e,cols,rows,ignore=null){
  const[w,h]=entrySize(e);
  for(let y=0;y+h<=rows;y++)for(let x=0;x+w<=cols;x++)
    if(canPlace(entries,e,x,y,cols,rows,ignore))return{x,y};
  return null;
}
/* Normaliza uma grade: mantém posição válida de quem já tem (save novo),
   reposiciona quem está sem posição/sobreposto/fora (save antigo) e
   devolve em `unfit` o que não coube — chamador decide (fila/baú). */
export function placeEntries(entries,cols,rows){
  const list=(entries||[]).filter(Boolean);
  const kept=[],unfit=[],pending=[];
  for(const e of list){
    if(placed(e)&&canPlace(kept,e,e.gx,e.gy,cols,rows))kept.push(e);
    else pending.push(e);
  }
  // sem posição (migração): maior primeiro encaixa melhor e fragmenta menos
  pending.sort((a,b)=>{const[aw,ah]=entrySize(a),[bw,bh]=entrySize(b);
    return bw*bh-aw*ah;});
  for(const e of pending){
    const spot=findSpot(kept,e,cols,rows);
    if(spot){e.gx=spot.x;e.gy=spot.y;kept.push(e);}
    else{delete e.gx;delete e.gy;unfit.push(e);}
  }
  return{placed:list.filter(e=>kept.includes(e)),unfit};
}
/* Arrastar pra uma célula: só move se o retângulo inteiro couber ali. */
export function moveEntry(entries,e,x,y,cols,rows){
  if(!e||!entries?.includes(e))return{ok:false,msg:'Item não está nesta grade.'};
  if(!canPlace(entries,e,x,y,cols,rows,e))
    return{ok:false,msg:'Não cabe aí — '+sizeLabel(e)+' precisa de espaço livre sem sobrepor.'};
  e.gx=x;e.gy=y;
  return{ok:true,msg:'Movido pra coluna '+(x+1)+', linha '+(y+1)+'.'};
}
/* Empacota uma lista de tamanhos numa grade de `cols` colunas (estoque do
   mercador): devolve posições + linhas usadas, sem sobreposição. */
export function packSizes(sizes,cols){
  const fake=[];
  const positions=sizes.map(([w,h])=>{
    let spot=null;
    for(let y=0;!spot;y++)for(let x=0;x+w<=cols;x++){
      // testa o retângulo na mão contra o que já foi empacotado:
      const occ=occupiedSet(fake);
      let free=true;
      for(let yy=y;yy<y+h&&free;yy++)for(let xx=x;xx<x+w;xx++)
        if(occ.has(xx+','+yy)){free=false;break;}
      if(free){spot={x,y};break;}
    }
    fake.push({kind:'_pack',gx:spot.x,gy:spot.y,_w:w,_h:h});
    return spot;
  });
  return{positions,rows:fake.reduce((m,f)=>Math.max(m,f.gy+f._h),0)};
}
