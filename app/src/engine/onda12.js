/* Onda 12 — 27A Pinnacles: escada de bosses do endgame
   (Searing Exarch → Eater of Worlds → Elder → Shaper → Maven).
   Lógica pura (node --test): catálogo dos 5 bosses (kit/fases/
   mecânicas próprias telegrafadas), fragmentos que montam o convite,
   desbloqueio em escada, drop de fragmento do chefe de mapa,
   recompensa (voidstone na 1ª kill + unique nomeado + currency) e
   estado persistente com migração defensiva.
   engine.js aplica economia/save; run.js instancia/desenha a arena;
   Menu desenha a escada na tela de fases.
   Adaptações survivors declaradas: cada convite consome 4 fragmentos
   nomeados (Maven: 10 Crescent Splinters = The Maven's Writ, reusando
   o drop que já existia); fragmento cai garantido do chefe de mapa no
   tier do degrau (preferindo o tipo que falta — sem RNG de guardião
   repetido) e raro de elite; degrau seguinte só abre depois da kill
   do anterior; voidstone da 1ª kill reusa o Atlas da Onda 9
   (Exarch=Blazing, Eater=Crystallised, Elder=Decayed, Maven=
   Ceremonial; Shaper não tem voidstone, como no PoE, e paga unique
   + currency melhores). Quem já tinha voidstone pelo atalho antigo
   (chefe de mapa T14+/convite) tem a kill correspondente inferida na
   migração — nada é tirado de ninguém. */

const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const pickR=(rng,arr)=>arr[Math.min(arr.length-1,Math.floor(rng()*arr.length))];

/* Ataques: phase = fase em que o ataque entra no pool (1, 2 ou 3).
   run.js executa cada id com telegraph/projétil próprio. */
const A=(id,name,phase,desc)=>({id,name,phase,desc});
export const PINNACLES=[
  {id:'exarch',rung:1,name:'The Searing Exarch',pt:'Exarca Abrasador',
   icon:'☀',color:'#ff7a2a',element:'fire',slug:'kitava',
   arena:'Câmara da Incandescência',tier:14,monsterLevel:82,minTier:11,
   hpMul:2.0,dmgMul:1.22,voidstone:'blazing',
   invitation:'Incandescent Invitation',
   unique:{name:'Coroa do Exarca Abrasador',slot:'helmet'},
   fragments:[
     {name:'Fragment of Ash',guardian:'Arauto das Cinzas'},
     {name:'Fragment of Ember',guardian:'Arauto da Brasa'},
     {name:'Fragment of Cinder',guardian:'Arauto da Escória'},
     {name:'Fragment of Pyre',guardian:'Arauto da Pira'}],
   phases:['O Sol Nasce','Magma Rolante','Incandescência Total'],
   attacks:[
     A('exarch-meteors','Chuva de Meteoros',1,'telegraphs de fogo espalhados ao redor de você'),
     A('exarch-nova','Nova Solar',1,'anel de projéteis de fogo em todas as direções'),
     A('exarch-magma','Bola de Magma',2,'projétil gigante e lento que atravessa a arena'),
     A('exarch-purge','Purgação',3,'meteoros em grade + nova — ache o buraco no padrão')],
   rewardCurrency:['Grand Eldritch Ember','Exalted Orb','Orb of Conflict'],
   desc:'O sol que julga Wraeclast. Meteoros telegrafados, magma rolante e purgação em grade.'},
  {id:'eater',rung:2,name:'The Eater of Worlds',pt:'Devorador de Mundos',
   icon:'◉',color:'#7fd8ff',element:'cold',slug:'tsoagoth',
   arena:'Abismo Faminto',tier:14,monsterLevel:82,minTier:11,
   hpMul:2.1,dmgMul:1.26,voidstone:'crystallised',
   invitation:'Screaming Invitation',
   unique:{name:'Olho do Devorador de Mundos',slot:'amulet'},
   fragments:[
     {name:'Fragment of the Deep',guardian:'Arauto das Profundezas'},
     {name:'Fragment of the Maw',guardian:'Arauto da Goela'},
     {name:'Fragment of the Tide',guardian:'Arauto da Maré'},
     {name:'Fragment of the Void',guardian:'Arauto do Vazio'}],
   phases:['A Fome Acorda','Tentáculos do Abismo','Mundos Devorados'],
   attacks:[
     A('eater-tentacles','Barragem de Tentáculos',1,'tentáculos telegrafados perseguem sua posição em sequência'),
     A('eater-beam','Feixe do Vazio',1,'linha de telegraphs que varre a arena'),
     A('eater-spawn','Filhotes do Abismo',2,'invoca lacaios famintos ao redor'),
     A('eater-maw','Goela Aberta',3,'anel de tentáculos fecha ao redor de você — saia pela abertura')],
   rewardCurrency:['Grand Eldritch Ichor','Exalted Orb','Orb of Conflict'],
   desc:'A boca entre mundos. Tentáculos que perseguem, feixe do vazio e a goela que fecha.'},
  {id:'elder',rung:3,name:'The Elder',pt:'O Ancião',
   icon:'🦑',color:'#b78bff',element:'chaos',slug:'malachai',
   arena:'Domínio do Ancião',tier:15,monsterLevel:83,minTier:12,
   hpMul:2.35,dmgMul:1.32,voidstone:'decayed',
   invitation:'Fragmentos do Ancião',
   unique:{name:'Tentáculo do Ancião',slot:'weapon'},
   fragments:[
     {name:'Fragment of Enslavement',guardian:'The Enslaver'},
     {name:'Fragment of Eradication',guardian:'The Eradicator'},
     {name:'Fragment of Constriction',guardian:'The Constrictor'},
     {name:'Fragment of Purification',guardian:'The Purifier'}],
   phases:['O Ancião Observa','Propagação','A Lenta Morte'],
   attacks:[
     A('elder-tentacle-line','Tentáculo Devastador',1,'linha de tentáculos telegrafados na sua direção'),
     A('elder-ring','Círculo de Tentáculos',1,'anel ao redor de você com uma única abertura'),
     A('elder-propagate','Propagação',2,'zonas de caos que crescem onde você pisa'),
     A('elder-siphon','Sifão de Vida',3,'telegraph gigante centrado nele — afaste-se ou pague')],
   rewardCurrency:["Awakener's Orb",'Exalted Orb','Divine Orb'],
   desc:'O deus tentacular do Atlas antigo. Anéis com abertura, propagação de caos e sifão.'},
  {id:'shaper',rung:4,name:'The Shaper',pt:'O Moldador',
   icon:'✦',color:'#a8d8ff',element:'lightning',slug:'vaal',
   arena:'Reino do Moldador',tier:16,monsterLevel:83,minTier:13,
   hpMul:2.55,dmgMul:1.38,voidstone:null,
   invitation:'Fragmentos do Moldador',
   unique:{name:'Manto do Moldador',slot:'armor'},
   fragments:[
     {name:'Fragment of the Chimera',guardian:'Chimera'},
     {name:'Fragment of the Hydra',guardian:'Hydra'},
     {name:'Fragment of the Minotaur',guardian:'Minotaur'},
     {name:'Fragment of the Phoenix',guardian:'Phoenix'}],
   phases:['O Mundo é Meu','Vórtices','Bullet Hell'],
   attacks:[
     A('shaper-spiral','Espiral de Orbes',1,'bullet hell em espiral — costure entre os projéteis'),
     A('shaper-beam','Feixe do Moldador',1,'linha de telegraphs sequenciais na sua direção'),
     A('shaper-vortex','Vórtices',2,'zonas grandes e lentas que punem ficar parado'),
     A('shaper-bullethell','Bullet Hell Duplo',3,'duas espirais contrárias ao mesmo tempo')],
   rewardCurrency:["Awakener's Orb",'Divine Orb','Orb of Dominance'],
   desc:'O criador do Atlas. Bullet hell em espiral, feixes e vórtices — sem voidstone, unique melhor.'},
  {id:'maven',rung:5,name:'The Maven',pt:'A Maven',
   icon:'☾',color:'#c9a0ff',element:'lightning',slug:'solaris-lunaris',
   arena:'Arena da Maven',tier:16,monsterLevel:83,minTier:14,
   hpMul:2.85,dmgMul:1.45,voidstone:'ceremonial',
   invitation:"The Maven's Writ",
   unique:{name:'Cetro da Maven',slot:'weapon'},
   fragments:[{name:'Crescent Splinter',guardian:'chefes de mapa testemunhados',count:10}],
   phases:['Ela Observa','Jogo da Memória','Crescente Final'],
   attacks:[
     A('maven-memory','Jogo da Memória',1,'círculos numerados explodem na ordem — fique fora de todos'),
     A('maven-nova','Nova Crescente',1,'anel de projéteis com abertura rotativa'),
     A('maven-witness','Testemunhado Solto',2,'ela solta um chefe testemunhado pra lutar por ela'),
     A('maven-memory-hard','Memória Perfeita',3,'memória com mais círculos, mais rápido, sem piedade')],
   rewardCurrency:["Maven's Orb",'Divine Orb',"Maven's Chisel of Avarice"],
   desc:'A juíza do Atlas em pessoa. Jogo da memória, testemunhados e a Ceremonial Voidstone.'},
];
export const PINNACLE_MAP=Object.fromEntries(PINNACLES.map(p=>[p.id,p]));
export const PINNACLE_LADDER=PINNACLES.map(p=>p.id);
export const ALL_FRAGMENT_NAMES=PINNACLES.flatMap(p=>p.fragments.map(f=>f.name));
export function pinnacleById(id){return PINNACLE_MAP[id]||null;}
export function pinnaclePhaseName(id,phase){
  const def=PINNACLE_MAP[id];if(!def)return '';
  return def.phases[clamp(Math.round(phase)||1,1,3)-1];}
export function pinnacleAttacksForPhase(id,phase){
  const def=PINNACLE_MAP[id];if(!def)return [];
  const ph=clamp(Math.round(phase)||1,1,3);
  return def.attacks.filter(a=>a.phase<=ph);}

/* ---------- estado persistente + migração ---------- */
export function defaultPinnacleState(){
  const kills={},attempts={};
  for(const p of PINNACLES){kills[p.id]=0;attempts[p.id]=0;}
  return{kills,attempts};}
/* raw = ch.pinnacles (pode faltar/estar lixo); atlas = ch.atlas já
   normalizado, pra inferir kill de quem ganhou a voidstone pelo
   atalho antigo. Kill de degrau alto implica os anteriores. */
export function normalizePinnacleState(raw,atlas){
  const state=defaultPinnacleState();
  const r=raw&&typeof raw==='object'?raw:{};
  for(const p of PINNACLES){
    state.kills[p.id]=Math.max(0,Math.round(r.kills&&r.kills[p.id])||0);
    state.attempts[p.id]=Math.max(0,Math.round(r.attempts&&r.attempts[p.id])||0);}
  const stones=new Set((atlas&&atlas.voidstones)||[]);
  for(const p of PINNACLES)
    if(p.voidstone&&stones.has(p.voidstone)&&state.kills[p.id]<1)
      state.kills[p.id]=1;
  let seenKill=false;
  for(let i=PINNACLES.length-1;i>=0;i--){
    if(state.kills[PINNACLES[i].id]>0)seenKill=true;
    else if(seenKill)state.kills[PINNACLES[i].id]=1;}
  return state;}
export function pinnacleKills(state,id){
  return Math.max(0,Math.round(state&&state.kills&&state.kills[id])||0);}
export function nextPinnacle(state){
  for(const p of PINNACLES)if(pinnacleKills(state,p.id)<1)return p;
  return null;}
/* Escada: mapas abertos + kill do degrau anterior. ch = personagem
   (mapsUnlocked/actUnlocked/pinnacles) ou {state,maps}. */
export function pinnacleUnlocked(ch,id){
  const def=PINNACLE_MAP[id];if(!def||!ch)return false;
  const maps=ch.mapsUnlocked||(ch.actUnlocked||1)>10||ch.maps===true;
  if(!maps)return false;
  if(def.rung===1)return true;
  const prev=PINNACLES[def.rung-2];
  return pinnacleKills(ch.pinnacles||ch.state,prev.id)>0;}
export function pinnacleLockReason(ch,id){
  const def=PINNACLE_MAP[id];if(!def)return 'Boss desconhecido.';
  const maps=ch&&(ch.mapsUnlocked||(ch.actUnlocked||1)>10||ch.maps===true);
  if(!maps)return '🔒 A escada pinnacle abre com os mapas (vença o Ato 10).';
  if(def.rung>1&&!pinnacleUnlocked(ch,id)){
    const prev=PINNACLES[def.rung-2];
    return '🔒 Vença '+prev.name+' (degrau '+prev.rung+') pra abrir este degrau.';}
  return '';}

/* ---------- convite: fragmentos -> entrada ---------- */
export function invitationCost(id){
  const def=PINNACLE_MAP[id];if(!def)return [];
  return def.fragments.map(f=>({name:f.name,count:f.count||1,
    guardian:f.guardian}));}
/* counts = {nomeDaCurrency: quantidade} (inventário + baú, via engine) */
export function invitationStatus(ch,id,counts){
  const def=PINNACLE_MAP[id];
  if(!def)return{ok:false,ready:false,unlocked:false,have:[],missing:[],
    msg:'Boss pinnacle desconhecido.'};
  const unlocked=pinnacleUnlocked(ch,id);
  const have=invitationCost(id).map(c=>({...c,
    have:Math.max(0,Math.round((counts||{})[c.name])||0)}));
  const missing=have.filter(c=>c.have<c.count);
  const ready=unlocked&&missing.length===0;
  const msg=!unlocked?pinnacleLockReason(ch,id)
    :missing.length?'Faltam fragmentos pro convite de '+def.name+': '
      +missing.map(c=>c.name+' ('+c.have+'/'+c.count+')').join(' · ')
      +' — caem do chefe de mapa Tier '+def.minTier+'+.'
    :'Convite pronto: '+def.invitation+' consome '
      +have.map(c=>c.name+(c.count>1?' ×'+c.count:'')).join(' + ')+'.';
  return{ok:ready,ready,unlocked,have,missing,msg,def};}

/* ---------- drop de fragmento (chefe/elite de mapa) ---------- */
/* Alvo = próximo degrau não vencido (a escada anda); escada completa,
   o alvo gira pelos 4 bosses de fragmento pra farmar de novo.
   Chefe de mapa no tier do degrau: garantido, preferindo o tipo que
   falta pro convite. Elite: raro. roll = 0..1 determinístico do
   chamador (hash, sem consumir o RNG do gameplay). */
export function fragmentDropPlan(opts={}){
  const state=opts.state||defaultPinnacleState();
  const counts=opts.counts||{};
  const tier=clamp(Math.round(opts.tier)||0,0,16);
  const roll=typeof opts.roll==='number'?opts.roll:0.5;
  let target=nextPinnacle(state);
  if(!target){
    const pool=PINNACLES.filter(p=>p.id!=='maven');
    target=pool[Math.min(pool.length-1,Math.floor(roll*pool.length))];}
  if(tier<target.minTier)return null;
  if(opts.boss){
    if(target.id==='maven')
      return{name:'Crescent Splinter',count:2,pinnacleId:'maven',
        guardian:'chefe de mapa testemunhado'};
    const cost=invitationCost(target.id);
    const missing=cost.filter(c=>(counts[c.name]||0)<c.count);
    const pool=missing.length?missing:cost;
    const sorted=[...pool].sort((a,b)=>(counts[a.name]||0)-(counts[b.name]||0));
    const chosen=sorted[Math.min(sorted.length-1,
      Math.floor(roll*Math.min(sorted.length,2)))];
    return{name:chosen.name,count:1,pinnacleId:target.id,
      guardian:chosen.guardian};}
  if(opts.elite&&roll<0.08){
    if(target.id==='maven')
      return{name:'Crescent Splinter',count:1,pinnacleId:'maven',
        guardian:'elite de mapa'};
    const cost=invitationCost(target.id);
    const chosen=cost[Math.min(cost.length-1,Math.floor(roll/0.08*cost.length))];
    return{name:chosen.name,count:1,pinnacleId:target.id,
      guardian:chosen.guardian};}
  return null;}

/* ---------- recompensa da kill (loot no chão; voidstone é da banca) ---------- */
export function pinnacleReward(id,rng=Math.random,opts={}){
  const def=PINNACLE_MAP[id];if(!def)return [];
  const out=[
    {kind:'uniqueitem',name:def.unique.name,slot:def.unique.slot},
    {kind:'currency',name:pickR(rng,def.rewardCurrency)},
    {kind:'currency',name:pickR(rng,['Exalted Orb','Divine Orb','Chaos Orb']),
     count:def.rung>=4?2:1},
    {kind:'map',tierUp:2},
    {kind:'quality',amount:12+Math.floor(rng()*9)}];
  if(opts.firstKill||rng()<0.45)
    out.push({kind:'currency',name:pickR(rng,def.rewardCurrency)});
  if(rng()<0.5)out.push({kind:'item',rarity:rng()<0.3?'unique':'rare'});
  return out;}
export function recordPinnacleKill(state,id){
  const def=PINNACLE_MAP[id];
  if(!def||!state)return{firstKill:false,kills:0,next:null};
  state.kills=state.kills||{};
  const firstKill=pinnacleKills(state,id)<1;
  state.kills[id]=pinnacleKills(state,id)+1;
  return{firstKill,kills:state.kills[id],next:nextPinnacle(state)};}
