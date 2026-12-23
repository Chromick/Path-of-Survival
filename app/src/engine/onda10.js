/* Onda 10 — 6A Templo de Atzoatl completo (Incursion) + 9A Heist
   completo (contrato/ladino/alvo/alarme/fuga).
   Lógica pura (node --test): catálogos de salas/arquitetos e de
   ladinos/especialidades/alvos, estado persistente do templo e do
   heist (migração defensiva), incursões que mudam salas (melhorar
   tier ou trocar o tipo), plano da sequência de salas, contratos,
   plano do corredor, alarme/lockdown e recompensas.
   run.js instancia/desenha; engine.js aplica save/migração e a
   economia (Rogue's Markers); Menu desenha templo/contratos.
   Adaptações survivors declaradas: o templo tem 6 salas em sequência
   (o PoE tem 11 em grade com portas) e 4 incursões liberam a entrada;
   trocar o tipo da sala volta ela pro tier I (como matar o outro
   arquiteto no PoE); o heist é um corredor com 3 portas, alvo no fim,
   alarme que sobe com kills/tempo/portas e fuga cronometrada. */

const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const pickR=(rng,arr)=>arr[Math.min(arr.length-1,Math.floor(rng()*arr.length))];

/* ---------- 6A: salas do Templo de Atzoatl ---------- */
export const TEMPLE_UNLOCK_ACT=5;      // Alva aparece no Ato 5 (como o 6B)
export const TEMPLE_SLOTS=6;           // salas em sequência
export const TEMPLE_INCURSIONS_NEEDED=4;
export const TEMPLE_MAX_CHARGES=8;     // incursões bancadas pro próximo templo
export const TEMPLE_ROOM_MAX_TIER=3;
export const TEMPLE_ROOMS=[
  {id:'corruption',name:'Câmara de Corrupção',icon:'🌀',color:'#b78bff',element:'chaos',
   architect:'Arquiteto da Corrupção',skill:'Essence Drain',
   desc:'Item corrompido (tier III: double-corrupt garantido) + vial',
   rewardLabel:'item corrompido + vial'},
  {id:'gem',name:'Oficina do Lapidário',icon:'💎',color:'#7fe0c8',element:'cold',
   architect:'Arquiteto Lapidário',skill:'Ice Shot',
   desc:'Quality de gema alta + Gemcutter\'s Prism',
   rewardLabel:'quality de gema + prism'},
  {id:'currency',name:'Cofre Vaal',icon:'◎',color:'#ffd94d',element:'lightning',
   architect:'Arquiteto do Cofre',skill:'Arc',
   desc:'Currency variada, com chance de orbe alto no tier III',
   rewardLabel:'currency'},
  {id:'map',name:'Sala de Mapas',icon:'🗺',color:'#d8b13c',element:'fire',
   architect:'Arquiteto Cartógrafo',skill:'Flameblast',
   desc:'Mapas do tier do templo (tier III: mapa raro)',
   rewardLabel:'mapas'},
  {id:'flask',name:'Destilaria Vaal',icon:'🧪',color:'#7fe08a',element:'chaos',
   architect:'Arquiteto Destilador',skill:'Toxic Rain',
   desc:'Frasco raro + Glassblower\'s Bauble',
   rewardLabel:'frasco + bauble'},
  {id:'unique',name:'Relicário',icon:'👑',color:'#ff9a3c',element:'fire',
   architect:'Arquiteto do Relicário',skill:'Flameblast',
   desc:'Chance alta de único (tier III: garantido)',
   rewardLabel:'único'},
  {id:'divination',name:'Sala das Cartas',icon:'🃏',color:'#c9a0ff',element:'chaos',
   architect:'Arquiteto das Cartas',skill:'Essence Drain',
   desc:'Cartas de Divinação + Stacked Deck',
   rewardLabel:'cartas de divinação'},
  {id:'essence',name:'Câmara de Essências',icon:'💠',color:'#8fb7ff',element:'cold',
   architect:'Arquiteto das Essências',skill:'Ice Shot',
   desc:'Essências de craft direcionado',
   rewardLabel:'essências'},
  {id:'fossil',name:'Cripta de Fósseis',icon:'🦴',color:'#e8d8a8',element:'physical',
   architect:'Arquiteto da Cripta',skill:'Cleave',
   desc:'Fósseis + resonador',
   rewardLabel:'fósseis + resonador'},
  {id:'shrine',name:'Santuário do Poder',icon:'✦',color:'#ffe9a8',element:'lightning',
   architect:'Arquiteto do Santuário',skill:'Arc',
   desc:'Item raro forte + orbe de craft',
   rewardLabel:'item raro + orbe'},
  {id:'sacrifice',name:'Câmara de Sacrifício',icon:'🩸',color:'#d63a3a',element:'physical',
   architect:'Arquiteto do Sacrifício',skill:'Cleave',
   desc:'Item corrompido + Vaal Orbs',
   rewardLabel:'item corrompido + Vaal'},
  {id:'workshop',name:'Forja Vaal',icon:'⚒',color:'#ff7a2a',element:'fire',
   architect:'Arquiteto da Forja',skill:'Flameblast',
   desc:'Arma rara + currency de soquete/link',
   rewardLabel:'arma + Jeweller/Fusing'},
];
export const TEMPLE_ROOM_MAP=Object.fromEntries(TEMPLE_ROOMS.map(r=>[r.id,r]));
export function templeUnlocked(ch){
  return !!ch&&(ch.actUnlocked||1)>=TEMPLE_UNLOCK_ACT;}
/* Salas iniciais determinísticas por seed: 6 tipos distintos, tier I. */
export function defaultTempleRooms(seed){
  let s=((Math.round(seed)||1)*1103515245+12345)%2147483648;
  const rnd=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648;};
  const pool=[...TEMPLE_ROOMS],out=[];
  for(let i=0;i<TEMPLE_SLOTS;i++){
    const idx=Math.floor(rnd()*pool.length);
    out.push({id:pool.splice(idx,1)[0].id,tier:1});}
  return out;
}
export function defaultTempleState(seed){
  return{rooms:defaultTempleRooms(seed||1),charges:0,changes:0,
    levelSum:0,levelCount:0,templesCompleted:0,roomsCleared:0,
    seed:Math.round(seed)||1};}
export function normalizeTempleState(raw){
  const t=raw&&typeof raw==='object'?raw:{};
  const seed=clamp(Math.round(t.seed)||1,1,999999);
  const fallback=defaultTempleRooms(seed);
  const rooms=[];
  for(let i=0;i<TEMPLE_SLOTS;i++){
    const r=Array.isArray(t.rooms)?t.rooms[i]:null;
    if(r&&TEMPLE_ROOM_MAP[r.id])
      rooms.push({id:r.id,tier:clamp(Math.round(r.tier)||1,1,TEMPLE_ROOM_MAX_TIER)});
    else rooms.push(fallback[i]);}
  return{rooms,
    charges:clamp(Math.round(t.charges)||0,0,TEMPLE_MAX_CHARGES),
    changes:clamp(Math.round(t.changes)||0,0,99),
    levelSum:Math.max(0,Math.round(t.levelSum)||0),
    levelCount:clamp(Math.round(t.levelCount)||0,0,99),
    templesCompleted:Math.max(0,Math.round(t.templesCompleted)||0),
    roomsCleared:Math.max(0,Math.round(t.roomsCleared)||0),
    seed};
}
/* Nível de monstro do templo = média das incursões que o moldaram
   (como no PoE), com piso/teto da faixa deste jogo. */
export function templeMonsterLevel(state){
  const t=normalizeTempleState(state);
  if(!t.levelCount)return 45;
  return clamp(Math.round(t.levelSum/t.levelCount),30,83);}
export function templeReady(state){
  return !!state&&(state.changes||0)>=TEMPLE_INCURSIONS_NEEDED;}
/* Incursão vencida (arquiteto do 6B caiu): banca 1 carga pra mudar
   sala e registra o nível da área na média do templo. */
export function gainIncursionCharge(state,monsterLevel){
  const t=state;if(!t)return{charges:0,full:false};
  const full=(t.charges||0)>=TEMPLE_MAX_CHARGES;
  t.charges=clamp((t.charges||0)+1,0,TEMPLE_MAX_CHARGES);
  t.levelSum=(t.levelSum||0)+clamp(Math.round(monsterLevel)||45,1,83);
  t.levelCount=clamp((t.levelCount||0)+1,0,99);
  return{charges:t.charges,full};}
/* Ofertas de troca determinísticas (mesma tela = mesmas ofertas até
   gastar a carga): 2 tipos diferentes do atual e entre si. */
export function templeSwapOffers(state,slot){
  const t=normalizeTempleState(state);
  const cur=t.rooms[clamp(Math.round(slot)||0,0,TEMPLE_SLOTS-1)].id;
  let s=((t.seed*31+t.changes*17+(Math.round(slot)||0)*101+7)*1103515245)%2147483648;
  const rnd=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648;};
  const pool=TEMPLE_ROOMS.filter(r=>r.id!==cur),out=[];
  while(out.length<2&&pool.length){
    const idx=Math.floor(rnd()*pool.length);
    out.push(pool.splice(idx,1)[0].id);}
  return out;
}
/* Gastar 1 carga: 'upgrade' sobe o tier da sala (máx. III); 'swap'
   troca o tipo por uma das ofertas e volta pro tier I. Cada gasto
   conta como 1 das 4 incursões que liberam o templo. */
export function applyTempleChange(state,slot,action,roomId){
  if(!state)return{ok:false,msg:'Sem templo ainda.'};
  const i=clamp(Math.round(slot)||0,0,TEMPLE_SLOTS-1);
  const room=state.rooms&&state.rooms[i];
  if(!room||!TEMPLE_ROOM_MAP[room.id])return{ok:false,msg:'Sala inválida.'};
  if((state.charges||0)<1)
    return{ok:false,msg:'Sem carga de incursão — mate o arquiteto do portal da Alva (atos 5+/mapas) pra mudar uma sala.'};
  const def=TEMPLE_ROOM_MAP[room.id];
  if(action==='upgrade'){
    if(room.tier>=TEMPLE_ROOM_MAX_TIER)
      return{ok:false,msg:def.name+' já está no tier III (máximo).'};
    room.tier++;
    state.charges--;state.changes=(state.changes||0)+1;
    return{ok:true,action,slot:i,tier:room.tier,
      msg:'🌀 '+def.name+' subiu pro tier '+'I II III'.split(' ')[room.tier-1]
        +' — recompensa da sala maior e arquiteto mais forte. Incursões: '
        +state.changes+'/'+TEMPLE_INCURSIONS_NEEDED
        +(templeReady(state)?' · TEMPLO LIBERADO!':'.')};}
  if(action==='swap'){
    if(!templeSwapOffers(state,i).includes(roomId))
      return{ok:false,msg:'Troca inválida — escolha uma das salas oferecidas pela Alva.'};
    const next=TEMPLE_ROOM_MAP[roomId];
    state.rooms[i]={id:roomId,tier:1};
    state.charges--;state.changes=(state.changes||0)+1;
    return{ok:true,action,slot:i,tier:1,
      msg:'🌀 A sala virou '+next.name+' (tier I) no lugar de '+def.name
        +'. Incursões: '+state.changes+'/'+TEMPLE_INCURSIONS_NEEDED
        +(templeReady(state)?' · TEMPLO LIBERADO!':'.')};}
  return{ok:false,msg:'Ação de incursão desconhecida.'};
}
/* Plano da run do templo: sequência de salas com quota/arquiteto. */
export function templePlan(state){
  const t=normalizeTempleState(state);
  const rooms=t.rooms.map((r,i)=>{
    const def=TEMPLE_ROOM_MAP[r.id];
    return{slot:i,id:r.id,tier:r.tier,...def,
      quota:10+r.tier*4,                       // kills da sala
      architectHpMul:+(1.6+r.tier*0.5).toFixed(2),
      architectDmgMul:+(1.05+r.tier*0.08).toFixed(2),
      aliveCap:16};});
  return{rooms,monsterLevel:templeMonsterLevel(t),
    totalTier:rooms.reduce((a,r)=>a+r.tier,0),
    changes:t.changes,ready:templeReady(t)};
}
const TEMPLE_VIALS=['Vial of Awakening','Vial of Consequence','Vial of Dominance',
  'Vial of Fate','Vial of Summoning','Vial of the Ritual','Vial of Transcendence',
  'Vial of Sacrifice','Vial of the Ghost'];
/* Baú da sala: o tipo manda no prêmio, o tier manda na quantidade/
   qualidade. Kinds reusam o dropEventLoot existente. */
export function templeRoomReward(roomId,tier,rng=Math.random){
  const t=clamp(Math.round(tier)||1,1,3),out=[];
  const cur=(name,count)=>out.push({kind:'currency',name,count:count||1});
  switch(roomId){
    case 'corruption':
      out.push({kind:'corrupteditem',double:t>=3||rng()<0.18+t*0.1});
      cur(pickR(rng,TEMPLE_VIALS));cur('Vaal Orb',t);break;
    case 'gem':
      out.push({kind:'quality',amount:6+t*5+Math.floor(rng()*5)});
      cur("Gemcutter's Prism",t);break;
    case 'currency':
      cur('Chaos Orb',t+Math.floor(rng()*2));cur('Orb of Alchemy',t);
      if(t>=2)cur('Regal Orb',t-1);
      if(t>=3)cur(rng()<0.5?'Exalted Orb':'Divine Orb');break;
    case 'map':
      for(let i=0;i<t;i++)out.push({kind:'map',tierUp:t>=3?1:0});break;
    case 'flask':
      out.push({kind:'flask',rarity:t>=2?'rare':'magic'});
      cur("Glassblower's Bauble",t);break;
    case 'unique':
      out.push({kind:'item',rarity:(t>=3||rng()<0.35+t*0.2)?'unique':'rare'});
      if(t>=2)cur('Orb of Chance',2);break;
    case 'divination':
      for(let i=0;i<t;i++)out.push({kind:'cardroll'});
      cur('Stacked Deck',t>=2?1:0);if(t<2)out.pop();break;
    case 'essence':{
      const pool=['Screaming Essence of Greed','Screaming Essence of Wrath',
        'Shrieking Essence of Greed','Shrieking Essence of Wrath'];
      for(let i=0;i<t+1;i++)cur(pickR(rng,pool.slice(0,t>=2?4:2)));break;}
    case 'fossil':{
      const pool=['Aberrant Fossil','Dense Fossil','Frigid Fossil','Jagged Fossil',
        'Lucent Fossil','Metallic Fossil','Pristine Fossil','Scorched Fossil'];
      for(let i=0;i<t+1;i++)cur(pickR(rng,pool));
      cur(t>=3?'Powerful Chaotic Resonator':t>=2?'Potent Chaotic Resonator'
        :'Primitive Chaotic Resonator');break;}
    case 'shrine':
      out.push({kind:'item',rarity:'rare'});
      cur(pickR(rng,['Exalted Orb','Regal Orb','Orb of Annulment']),t>=2?1:1);
      if(t>=3)out.push({kind:'item',rarity:'rare'});break;
    case 'sacrifice':
      out.push({kind:'corrupteditem',double:rng()<0.12+t*0.1});
      cur('Vaal Orb',t+1);break;
    case 'workshop':
      out.push({kind:'item',slot:'weapon',rarity:'rare'});
      cur("Jeweller's Orb",t+1);cur('Orb of Fusing',t);break;
    default:
      out.push({kind:'item',rarity:'rare'});cur('Chaos Orb',t);
  }
  return out.filter(l=>l.kind!=='currency'||(l.count||1)>0);
}
/* Prêmio do Omnitector (fim da sequência): escala com a soma dos tiers. */
export function templeFinalReward(totalTier,rng=Math.random){
  const tt=clamp(Math.round(totalTier)||6,6,18);
  const out=[{kind:'currency',name:pickR(rng,TEMPLE_VIALS)},
    {kind:'corrupteditem',double:rng()<0.25+tt*0.02},
    {kind:'currency',name:'Vaal Orb',count:2+Math.floor(tt/6)}];
  if(rng()<0.3+tt*0.025)out.push({kind:'item',rarity:'unique'});
  if(tt>=12)out.push({kind:'currency',
    name:rng()<0.5?'Exalted Orb':'Divine Orb'});
  if(rng()<0.6)out.push({kind:'map',tierUp:1});
  return out;
}
/* Templo consumido ao entrar (morte/portal perde o templo, como as
   entradas limitadas do PoE): salas novas, cargas bancadas ficam. */
export function resetTempleState(state){
  const t=normalizeTempleState(state);
  return{rooms:defaultTempleRooms(t.seed+t.templesCompleted+1),
    charges:t.charges,changes:0,levelSum:0,levelCount:0,
    templesCompleted:t.templesCompleted,roomsCleared:t.roomsCleared,
    seed:t.seed+1};
}

/* ---------- 9A: Heist completo (contrato/ladino/alvo/alarme/fuga) ---------- */
export const HEIST_UNLOCK_ACT=4;       // Rogue Harbour abre no Ato 4 (como o 9B)
export const HEIST_MAX_CONTRACTS=6;
export const ROGUE_MAX_LEVEL=5;
export const SPECIALTIES={
  lockpicking:{label:'Lockpicking (arrombar)',icon:'🔓',color:'#c9a0ff',
    perk:'+2 baús de saque no corredor e portas 30% mais rápidas'},
  brute:{label:'Brute Force (força bruta)',icon:'💪',color:'#ff8a5c',
    perk:'+25% de dano seu e do ladino no contrato'},
  traps:{label:'Trap Disarmament (armadilhas)',icon:'🪤',color:'#7fe08a',
    perk:'armadilhas do corredor não disparam e alarme sobe 25% mais devagar'},
  agility:{label:'Agility (agilidade)',icon:'💨',color:'#a8e6ff',
    perk:'+12% velocidade de movimento e fuga com +15s de lockdown'},
  deception:{label:'Deception (enganação)',icon:'🎭',color:'#ffb0d8',
    perk:'kills sobem metade do alarme'},
  demolition:{label:'Demolition (demolição)',icon:'🧨',color:'#ffd94d',
    perk:'explode uma parede: +1 baú rico e portas instantâneas'},
  perception:{label:'Perception (percepção)',icon:'👁',color:'#7fe0c8',
    perk:'alarme sobe 40% mais devagar e alvo rende +50% markers'},
  engineering:{label:'Engineering (engenharia)',icon:'⚙',color:'#d8c9a3',
    perk:'portas 50% mais rápidas e fuga com +10s de lockdown'},
};
export const ROGUES=[
  {id:'karst',name:'Karst',specialty:'lockpicking',color:'#c9a0ff',
   desc:'Arrombador silencioso do Rogue Harbour.'},
  {id:'tibbs',name:'Tibbs',specialty:'brute',color:'#ff8a5c',
   desc:'Força bruta: porta nenhuma segura ele.'},
  {id:'isla',name:'Isla',specialty:'traps',color:'#7fe08a',
   desc:'Desarma armadilha sem nem olhar.'},
  {id:'tullina',name:'Tullina',specialty:'agility',color:'#a8e6ff',
   desc:'Rápida demais pro alarme acompanhar.'},
  {id:'niles',name:'Niles',specialty:'deception',color:'#ffb0d8',
   desc:'Os guardas juram que ele trabalha lá.'},
  {id:'vinderi',name:'Vinderi',specialty:'demolition',color:'#ffd94d',
   desc:'Se não abre, explode. Sempre explode.'},
  {id:'gianna',name:'Gianna',specialty:'perception',color:'#7fe0c8',
   desc:'Vê o valor de tudo antes de tocar.'},
  {id:'huck',name:'Huck',specialty:'engineering',color:'#d8c9a3',
   desc:'Ex-guarda que conhece cada engrenagem.'},
];
export const ROGUE_MAP=Object.fromEntries(ROGUES.map(r=>[r.id,r]));
export const HEIST_TARGETS=[
  {id:'currency',name:'Cofre de Currency',icon:'◎',color:'#ffd94d',
   desc:'pilha de currency + orbe alto'},
  {id:'gem',name:'Gema de Quality Alternativa',icon:'💎',color:'#7fe0c8',
   desc:'quality alta + Gemcutter\'s Prism'},
  {id:'unique',name:'Relíquia Única',icon:'👑',color:'#ff9a3c',
   desc:'item único (ou raro forte)'},
  {id:'divination',name:'Arquivo de Cartas',icon:'🃏',color:'#c9a0ff',
   desc:'cartas de Divinação + Stacked Deck'},
  {id:'map',name:'Atlas Roubado',icon:'🗺',color:'#d8b13c',
   desc:'mapas de tier alto'},
  {id:'flask',name:'Frasco Experimental',icon:'🧪',color:'#7fe08a',
   desc:'frasco raro + Tempering/Tailoring Orb'},
];
export const HEIST_TARGET_MAP=Object.fromEntries(HEIST_TARGETS.map(t=>[t.id,t]));
const CONTRACT_PLACES=['do Cofre Subterrâneo','da Mansão do Colecionador',
  'do Depósito da Guarda','da Torre do Tesouro','do Bunker de Oriath',
  'da Câmara Selada','do Arquivo Proibido','do Porto Franco'];
export function heistUnlocked(ch){
  return !!ch&&(ch.actUnlocked||1)>=HEIST_UNLOCK_ACT;}
let contractSeq=0;
export function rollContract(rng=Math.random,opts={}){
  const target=pickR(rng,HEIST_TARGETS);
  const rogue=pickR(rng,ROGUES);
  const monsterLevel=clamp(Math.round(opts.monsterLevel)||45,20,83);
  const reqLevel=clamp(1+Math.floor(rng()*3)+(monsterLevel>=70?1:0),1,3);
  return{id:'contract-'+Date.now().toString(36)+'-'+(++contractSeq)
      +'-'+Math.floor(rng()*1e6).toString(36),
    name:'Contrato '+pickR(rng,CONTRACT_PLACES),
    target:target.id,specialty:rogue.specialty,rogueHint:rogue.id,
    reqLevel,monsterLevel,
    alertMul:+(0.85+rng()*0.5).toFixed(2),   // contrato "quente" sobe mais
    rewardTier:clamp(1+Math.floor((monsterLevel-20)/22),1,3)};
}
export function contractCost(contract){
  if(!contract)return 0;
  return Math.round(120+(contract.monsterLevel||45)*4
    +(contract.reqLevel||1)*90);}
export function defaultHeistState(){
  return{contracts:[],rogues:{},completed:0,failed:0,starterClaimed:false};}
export function normalizeContract(raw){
  if(!raw||typeof raw!=='object')return null;
  if(!HEIST_TARGET_MAP[raw.target]||!SPECIALTIES[raw.specialty])return null;
  return{id:String(raw.id||('contract-'+Math.floor(Math.random()*1e9).toString(36))),
    name:String(raw.name||'Contrato sem nome').slice(0,80),
    target:raw.target,specialty:raw.specialty,
    rogueHint:ROGUE_MAP[raw.rogueHint]?raw.rogueHint:null,
    reqLevel:clamp(Math.round(raw.reqLevel)||1,1,3),
    monsterLevel:clamp(Math.round(raw.monsterLevel)||45,20,83),
    alertMul:clamp(+raw.alertMul||1,0.5,2),
    rewardTier:clamp(Math.round(raw.rewardTier)||1,1,3)};
}
export function normalizeHeistState(raw){
  const h=raw&&typeof raw==='object'?raw:{};
  const rogues={};
  for(const r of ROGUES){
    const s=h.rogues&&typeof h.rogues==='object'?h.rogues[r.id]:null;
    rogues[r.id]={level:clamp(Math.round(s&&s.level)||1,1,ROGUE_MAX_LEVEL),
      xp:Math.max(0,Math.round(s&&s.xp)||0)};}
  let contracts=(Array.isArray(h.contracts)?h.contracts:[])
    .map(normalizeContract).filter(Boolean).slice(0,HEIST_MAX_CONTRACTS);
  const completed=Math.max(0,Math.round(h.completed)||0);
  let starterClaimed=!!h.starterClaimed;
  /* Primeiro contrato é de graça (o Harbour te testa): sem ele, quem
     nunca abriu o baú 9B não teria markers pra comprar o primeiro. */
  if(!contracts.length&&!completed&&!starterClaimed){
    /* determinístico: criar personagem não consome o RNG do gameplay */
    contracts=[{id:'contract-starter',name:'Contrato do Cofre Subterrâneo',
      target:'currency',specialty:'lockpicking',rogueHint:'karst',
      reqLevel:1,monsterLevel:38,alertMul:0.9,rewardTier:1}];
    starterClaimed=true;}
  return{contracts,rogues,completed,
    failed:Math.max(0,Math.round(h.failed)||0),starterClaimed};
}
export function rogueState(state,rogueId){
  const h=normalizeHeistState(state);
  return h.rogues[rogueId]||{level:1,xp:0};}
export function rogueXpNext(level){
  return clamp(Math.round(level)||1,1,ROGUE_MAX_LEVEL)*120;}
/* XP do ladino: sucesso paga cheio, fuga sem alvo paga metade. */
export function gainRogueXp(state,rogueId,amount){
  if(!state||!ROGUE_MAP[rogueId])return{level:1,leveled:false};
  state.rogues=state.rogues||{};
  const cur=state.rogues[rogueId]||{level:1,xp:0};
  cur.level=clamp(Math.round(cur.level)||1,1,ROGUE_MAX_LEVEL);
  cur.xp=Math.max(0,Math.round(cur.xp)||0)+Math.max(0,Math.round(amount)||0);
  let leveled=false;
  while(cur.level<ROGUE_MAX_LEVEL&&cur.xp>=rogueXpNext(cur.level)){
    cur.xp-=rogueXpNext(cur.level);cur.level++;leveled=true;}
  if(cur.level>=ROGUE_MAX_LEVEL)cur.xp=Math.min(cur.xp,rogueXpNext(cur.level));
  state.rogues[rogueId]=cur;
  return{level:cur.level,xp:cur.xp,leveled};}
export function canRunContract(state,contract,rogueId){
  const rogue=ROGUE_MAP[rogueId];
  if(!contract||!rogue)return{ok:false,msg:'Contrato ou ladino inválido.'};
  if(rogue.specialty!==contract.specialty)
    return{ok:false,msg:rogue.name+' é de '+SPECIALTIES[rogue.specialty].label
      +' — este contrato pede '+SPECIALTIES[contract.specialty].label+'.'};
  const lvl=rogueState(state,rogueId).level;
  if(lvl<(contract.reqLevel||1))
    return{ok:false,msg:rogue.name+' está no nível '+lvl+' de '
      +SPECIALTIES[rogue.specialty].label+' — o contrato pede nível '
      +contract.reqLevel+'. Rode contratos menores pra subir ele.'};
  return{ok:true,msg:''};
}
export function gainContract(state,contract){
  if(!state||!contract)return false;
  state.contracts=Array.isArray(state.contracts)?state.contracts:[];
  if(state.contracts.length>=HEIST_MAX_CONTRACTS)return false;
  const c=normalizeContract(contract);if(!c)return false;
  state.contracts.push(c);return true;
}
/* Plano do corredor: 3 portas, baús laterais, alvo no fim. O perk da
   especialidade entra nos números (não é só texto). */
export function heistRunPlan(contract,rogueId){
  const rogue=ROGUE_MAP[rogueId]||ROGUES[0];
  const spec=rogue.specialty;
  const level=clamp(Math.round(contract&&contract.monsterLevel)||45,20,83);
  return{contract,rogue,specialty:spec,monsterLevel:level,
    length:2800,doors:[800,1600,2300],targetX:2800,
    doorTime:spec==='demolition'?0.4:spec==='engineering'?2.2
      :spec==='lockpicking'?3.1:4.4,          // segundos perto da porta
    grabTime:3.2,                              // canalizar pegando o alvo
    caches:2+(spec==='lockpicking'?2:0)+(spec==='demolition'?1:0),
    cacheRich:spec==='demolition',
    alertPerKill:(spec==='deception'?0.55:1.1)*(contract.alertMul||1),
    alertPerSec:0.32*(contract.alertMul||1)
      *(spec==='perception'?0.6:spec==='traps'?0.75:1),
    alertPerDoor:7*(contract.alertMul||1),
    lockdownTime:46+(spec==='agility'?15:0)+(spec==='engineering'?10:0),
    trapsActive:spec!=='traps',
    dmgMul:spec==='brute'?1.25:1,
    speedMul:spec==='agility'?1.12:1,
    markersMul:spec==='perception'?1.5:1,
    aliveCap:16,
    quota:0};
}
/* Alarme 0–100: em 100 (ou ao pegar o alvo) começa o lockdown. */
export function addAlert(alert,amount){
  const next=clamp((alert||0)+(amount||0),0,100);
  return{alert:+next.toFixed(2),lockdown:next>=100};}
/* Prêmio do alvo + markers; alarme baixo paga bônus (fantasma). */
export function heistTargetReward(contract,rng=Math.random,opts={}){
  const target=HEIST_TARGET_MAP[contract&&contract.target]||HEIST_TARGETS[0];
  const tier=clamp(Math.round(contract&&contract.rewardTier)||1,1,3);
  const alert=clamp(opts.alert||0,0,100);
  const ghost=alert<45;
  const out=[];
  const cur=(name,count)=>out.push({kind:'currency',name,count:count||1});
  cur("Rogue's Marker",Math.round((180+tier*120+(ghost?120:0))
    *(opts.markersMul||1)*(0.85+rng()*0.4)));
  switch(target.id){
    case 'currency':
      cur('Chaos Orb',2+tier);cur('Regal Orb',tier);
      cur(rng()<0.5?'Exalted Orb':'Divine Orb');break;
    case 'gem':
      out.push({kind:'quality',amount:10+tier*5+Math.floor(rng()*5)});
      cur("Gemcutter's Prism",1+tier);break;
    case 'unique':
      out.push({kind:'item',rarity:rng()<0.45+tier*0.18?'unique':'rare'});
      cur('Orb of Chance',2);break;
    case 'divination':
      for(let i=0;i<1+tier;i++)out.push({kind:'cardroll'});
      cur('Stacked Deck',tier);break;
    case 'map':
      for(let i=0;i<1+tier;i++)out.push({kind:'map',tierUp:1});break;
    case 'flask':
      out.push({kind:'flask',rarity:'rare'});
      cur(rng()<0.5?'Tempering Orb':'Tailoring Orb');break;
  }
  if(ghost)cur(pickR(rng,['Chaos Orb','Vaal Orb','Regal Orb']),2);
  return out;
}
/* Baú lateral do corredor (lockpicking/demolition abrem mais). */
export function heistCacheReward(rng=Math.random,rich=false){
  const out=[{kind:'currency',name:"Rogue's Marker",
    count:Math.round((rich?160:70)*(0.8+rng()*0.6))}];
  out.push({kind:'currency',name:pickR(rng,
    ['Chaos Orb','Orb of Alchemy','Vaal Orb','Regal Orb'])});
  if(rich||rng()<0.4)out.push({kind:'item',rarity:'rare'});
  return out;
}
