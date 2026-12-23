/* Busca unificada do Path of Survival: nome OU tag OU efeito/stats,
   igual em baú, mercador, bancada e passive tree (pedido do Bruno).
   Ex.: "minion" acha ativa com tag Minion, suporte que buffa minion,
   item/craft com afixo de minion e nó de minion da árvore.
   Sem acento, PT/EN por sinônimos, vários termos = todos precisam casar. */

const ALIAS_GROUPS=[
  ['minion','minions','lacaio','lacaios','invocacao','invocacoes','summon','summons','summoned','summoning'],
  ['fire','fogo','flame','chama','chamas','burning','queimadura','ignite','incineracao'],
  ['cold','gelo','frost','ice','chill','freeze','congelamento','gelado','gelada'],
  ['lightning','raio','raios','eletrico','eletrica','shock','choque'],
  ['chaos','caos'],
  ['poison','veneno','envenenamento','poisoned'],
  ['physical','fisico','fisica'],
  ['life','vida','health','saude'],
  ['damage','dano','dmg'],
  ['critical','critico','critica','crit'],
  ['speed','velocidade','rapido','rapida','movement','movimento'],
  ['armour','armor','armadura'],
  ['evasion','evasao','evade','esquiva'],
  ['resistance','resistances','resistencia','resistencias','resist'],
  ['spell','magia','magias','feitico','cast','casting','conjuracao','conjurar'],
  ['attack','ataque','ataques','attacks'],
  ['projectile','projectiles','projetil','projeteis'],
  ['area','aoe'],
  ['duration','duracao','duradouro'],
  ['totem','totems','totens'],
  ['trap','traps','armadilha','armadilhas'],
  ['mine','mines','mina','minas'],
  ['curse','curses','maldicao','maldicoes','hex','hexes','amaldiçoar'],
  ['aura','auras'],
  ['herald','heralds','arauto','arautos'],
  ['brand','brands'],
  ['mark','marks','marca','marcas','marcado'],
  ['strength','forca','str'],
  ['dexterity','destreza','dex'],
  ['intelligence','inteligencia','int'],
  ['block','bloqueio','bloquear'],
  ['leech','roubo','roubar','dreno','drenar'],
  ['regen','regeneracao','regeneration','regenerar'],
  ['socket','sockets','soquete','soquetes'],
  ['link','links','linked','ligado','ligados','ligacao','ligacoes'],
  ['quality','qualidade'],
  ['rare','raro','rara','raros','raras'],
  ['magic','magico','magica','magicos'],
  ['unique','unico','unica','unicos','unicas'],
  ['normal','comum','comuns'],
  ['currency','currencies','moeda','moedas','orb','orbe','orbes'],
  ['gem','gems','gema','gemas','skill','skills','habilidade','habilidades'],
  ['support','supports','suporte','suportes'],
  ['active','ativa','ativas','ativo','ativos'],
  ['map','maps','mapa','mapas'],
  ['flask','flasks','frasco','frascos'],
  ['essence','essences','essencia','essencias'],
  ['fossil','fossils','fossil','fosseis'],
  ['oil','oils','oleo','oleos'],
  ['catalyst','catalysts','catalisador','catalisadores'],
  ['card','cards','carta','cartas','divination','divinacao'],
  ['fragment','fragments','fragmento','fragmentos','shard','shards','splinter','splinters'],
  ['weapon','arma','armas'],
  ['shield','escudo','escudos'],
  ['helmet','elmo','capacete'],
  ['gloves','luvas','luva','manoplas'],
  ['boots','botas','bota','grevas'],
  ['belt','cinto','cintos'],
  ['amulet','amuleto','amuletos','colar'],
  ['ring','rings','anel','aneis'],
  ['bleed','bleeding','sangramento','sangrando'],
  ['zombie','zombies','zumbi','zumbis'],
  ['skeleton','skeletons','esqueleto','esqueletos'],
  ['spectre','spectres','espectro','espectros'],
  ['golem','golems','golens'],
  ['charge','charges','carga','cargas'],
  ['frenzy','frenesi'],
  ['power','poder'],
  ['endurance','resistencia fisica','resiliencia'],
  ['energy','energia'],
  ['stun','atordoamento','atordoar'],
  ['suppress','suppression','supressao','suprimir'],
  ['brand','marca'],
  ['warcry','warcries','grito','gritos'],
  ['slam','slams','impacto'],
  ['strike','strikes','golpe','golpes'],
  ['melee','corpo a corpo'],
  ['bow','arco','arcos'],
  ['wand','varinha','varinhas'],
  ['staff','cajado','cajados'],
  ['dagger','adaga','adagas'],
  ['sword','espada','espadas'],
  ['axe','machado','machados'],
  ['mace','maca','macas'],
  ['claw','garra','garras'],
  ['sceptre','cetro','cetros'],
];
const ALIASES=new Map();
for(const group of ALIAS_GROUPS){
  const clean=group.map(w=>normalizeSearch(w)).filter(Boolean);
  for(const w of clean){
    if(!ALIASES.has(w))ALIASES.set(w,new Set());
    for(const other of clean)ALIASES.get(w).add(other);
  }
}

export function normalizeSearch(value){
  return String(value??'')
    .replace(/<[^>]*>/g,' ')
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .toLowerCase()
    .replace(/['’]/g,'')
    .replace(/[^a-z0-9%+]+/g,' ')
    .replace(/\s+/g,' ')
    .trim();
}

function flatten(value,out=[]){
  if(value===null||value===undefined||value===false)return out;
  if(Array.isArray(value)){for(const v of value)flatten(v,out);return out;}
  if(typeof value==='object'){
    for(const[k,v]of Object.entries(value)){
      if(v===null||v===undefined||v===false)continue;
      out.push(k);
      if(typeof v==='object')flatten(v,out);
      else out.push(v);
    }
    return out;
  }
  out.push(value);
  return out;
}

export function searchHaystack(...fields){
  return normalizeSearch(flatten(fields).join(' '));
}

function tokenMatches(token,haystack){
  const options=ALIASES.get(token)||new Set([token]);
  for(const option of options){
    if(!option)continue;
    if(option.length<=2){
      if(new RegExp(`(^| )${option}( |$)`).test(haystack))return true;
    }else if(haystack.includes(option))return true;
  }
  return false;
}

export function matchesSearch(query,...fields){
  const q=normalizeSearch(query);
  if(!q)return true;
  const haystack=searchHaystack(...fields);
  if(!haystack)return false;
  // Frase inteira também vale; senão cada termo precisa casar em algum
  // campo (nome/tag/efeito), permitindo "minion damage", "fogo resistencia".
  if(haystack.includes(q))return true;
  return q.split(' ').filter(Boolean).every(token=>tokenMatches(token,haystack));
}

export function filterSearch(list,query,fieldsOf){
  const items=Array.isArray(list)?list:[];
  if(!normalizeSearch(query))return items;
  return items.filter(item=>matchesSearch(query,fieldsOf?fieldsOf(item):item));
}

/* ---------- campos pesquisáveis por domínio ---------- */

export function currencySearchFields(currency,categoryLabel=''){
  if(!currency)return[];
  const[name,category,effect]=Array.isArray(currency)
    ?currency:[currency.name,currency.category,currency.effect];
  return[name,category,categoryLabel,effect,'currency moeda'];
}

export function gemSearchFields({name,kind,tags=[],color='',req='',spec=null,quality=null}={}){
  const specFields=spec?[spec.name,spec.base,spec.derived,spec.diff,spec.mech,spec.visual,spec.fx,spec.mods]:[];
  // Suporte de minion nem sempre traz "minion" no nome (Feeding Frenzy,
  // Meat Shield...): fx/mods/mech entram no índice, então acha pela tag.
  return[
    name,
    kind==='support'?'support suporte gema de suporte':'active ativa gema ativa skill habilidade',
    tags,color,req?`req nivel ${req}`:'',quality?`quality qualidade ${quality}`:'',
    ...specFields,
  ];
}

export function itemSearchFields(item,{slotLabel='',desc='',gemFields=[]}={}){
  if(!item)return[];
  return[
    item.identified===false?'item nao identificado unidentified':item.name,
    item.name,slotLabel,item.slot,item.rarity,
    item.rarity==='rare'?'raro':item.rarity==='magic'?'magico':item.rarity==='unique'?'unico':'normal comum',
    item.ilvl?`ilvl nivel do item ${item.ilvl}`:'',
    item.quality?`quality qualidade ${item.quality}`:'',
    item.corrupted?'corrompido corrupted':'',
    item.sockets?.length?`socket soquete ${item.sockets.join(' ')} links ligados ${item.links||1} grupos ${(item.linkGroups||[]).map(g=>g.length).join('+')}`:'',
    item.anoint?`anoint ungido oleo ${item.anoint.name} ${item.anoint.effect||''}`:'',
    item.enchant?`enchant encantamento labirinto ${item.enchant.label}`:'',
    item.affixes,desc,...gemFields,
  ];
}

export function mapSearchFields(map,modLabels=[]){
  if(!map)return[];
  return[map.name,'map mapa',`tier ${map.tier}`,map.rarity,
    map.blighted?'blighted blight praga cassia defesa torre oleo':'',
    map.rarity==='rare'?'raro':map.rarity==='magic'?'magico':'normal comum',
    map.mods,modLabels,map.quantity?`quantidade quantity ${map.quantity}`:'',
    map.rarityBonus?`raridade rarity ${map.rarityBonus}`:''];
}

export function flaskSearchFields(flask){
  if(!flask)return[];
  const kind=flask.flaskKind||flask.kind;
  const effect={life:'vida life recuperacao',mana:'mana recuperacao',
    quicksilver:'velocidade movimento speed',granite:'armadura armour armor',
    jade:'evasao evasion',ruby:'fogo fire resistencia',sapphire:'gelo cold resistencia',
    topaz:'raio lightning resistencia',amethyst:'caos chaos resistencia',
    bismuth:'resistencias elemental',basalt:'menos dano fisico less damage',
    silver:'onslaught velocidade conjuracao',diamond:'critico crit',
    quartz:'phasing evasao velocidade'}[kind]||'';
  return[flask.name,'flask frasco',kind,flask.rarity,effect,flask.desc||'',
    flask.quality?`quality qualidade ${flask.quality}`:'',
    flask.affixes,Object.keys(flask.affixes||{}),
    flask.charges!==undefined?`cargas charges ${flask.charges} ${flask.max||''}`:''];
}

export function jewelSearchFields(jewel){
  if(!jewel)return[];
  return[jewel.name,'jewel joia soquete arvore passiva',jewel.jewelType,jewel.rarity,
    jewel.ilvl?`ilvl ${jewel.ilvl}`:'',jewel.affixes,Object.keys(jewel.affixes||{}),
    jewel.cluster?`cluster passivas ${jewel.cluster.perPassiveLabel||''} ${jewel.cluster.notable?.name||''} ${jewel.cluster.notable?.effect||''}`:''];
}

export function benchSearchFields(craft,{slotLabels=[],currencyFields=[]}={}){
  if(!craft)return[];
  return[craft.id,craft.affix,craft.label,'craft bancada bench crafted',
    craft.cost,slotLabels,...currencyFields];
}

export function vendorSearchFields(stock,{currencyFields=[]}={}){
  if(!stock)return[];
  return[stock.id,stock.label,'mercador vendor comprar',
    stock.cost,stock.give,
    stock.mapTier?`map mapa tier ${stock.mapTier}`:'',
    stock.gear?'equipamento gear raro rare item':'',
    ...currencyFields];
}

export function treeNodeSearchFields(node,{kindLabel=''}={}){
  if(!node)return[];
  return[node.name,node.effect,node.kind,kindLabel,node.attr,node.region,
    node.icon?String(node.icon).replace(/([a-z])([A-Z])/g,'$1 $2'):''];
}
