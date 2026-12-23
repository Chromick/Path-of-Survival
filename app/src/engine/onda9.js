/* Onda 9 — S11 Atlas gráfico completo + voidstones + Maven invitations +
   favourite maps · 2A Delve completo (Mina de Azurita).
   Lógica pura (node --test): catálogos, layout radial do atlas, economia
   de pontos, piso de tier das voidstones, testemunhas da Maven, plano de
   profundidade/nó/baú do Delve, escuridão/flare e upgrades do Niko.
   run.js instancia/desenha; engine.js aplica save/migração; Menu desenha
   o atlas em SVG com pan/zoom. Adaptação survivors declarada: a árvore
   tem 36 nós (o PoE tem ~600) e a profundidade do Delve escala na faixa
   de nível de monstro deste jogo (teto 83). */

const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const pickR=(rng,arr)=>arr[Math.min(arr.length-1,Math.floor(rng()*arr.length))];

/* ---------- S11: árvore do Atlas (36 nós, 10 ramos radiais) ----------
   IDs q1..x1/s1.. da onda 8 preservados (save antigo mantém alocação);
   ramos novos: Delve (d), Maven (v) e favorito (f, filho de m2).
   kind: small | notable | keystone — tamanho/anel no desenho. */
const BRANCH={
  quantidade:{angle:-150,color:'#e8c877',icon:'◆',label:'Quantidade'},
  raridade:{angle:-126,color:'#7fb2ff',icon:'✦',label:'Raridade'},
  currency:{angle:-90,color:'#ffd94d',icon:'◎',label:'Currency'},
  gemas:{angle:-54,color:'#7fe0c8',icon:'◆',label:'Gemas/quality'},
  sustentacao:{angle:-18,color:'#d8b13c',icon:'🗺',label:'Sustentação'},
  chefes:{angle:22,color:'#ff8a5c',icon:'☠',label:'Chefes'},
  elites:{angle:62,color:'#ffb03c',icon:'♞',label:'Elites'},
  seguranca:{angle:104,color:'#8fb7ff',icon:'🛡',label:'Segurança'},
  delve:{angle:146,color:'#7fd8ff',icon:'⛏',label:'Delve'},
  maven:{angle:182,color:'#c9a0ff',icon:'☾',label:'Maven'},
};
const N=(id,branch,step,name,desc,fx,req,kind)=>({id,branch,step,name,desc,fx,
  req:req||null,kind:kind||(step>=4?'keystone':step===3?'notable':'small'),
  icon:BRANCH[branch].icon,color:BRANCH[branch].color});
export const ATLAS_NODES=[
  N('q1','quantidade',1,'Quantidade I','+8% quantidade de itens em mapas',{quantity:8}),
  N('q2','quantidade',2,'Quantidade II','+12% quantidade de itens em mapas',{quantity:12},'q1'),
  N('x1','quantidade',3,'Risco calculado','+20% quantidade, monstros +10% dano em mapas',{quantity:20,enemyDmg:10},'q2'),
  N('q4','quantidade',4,'Ganância do Atlas','KEYSTONE: +30% quantidade e +18% tamanho de pack; monstros +15% dano',{quantity:30,pack:18,enemyDmg:15},'x1'),
  N('r1','raridade',1,'Raridade I','+15% raridade de itens em mapas',{rarity:15}),
  N('r2','raridade',2,'Raridade II','+25% raridade de itens em mapas',{rarity:25},'r1'),
  N('r3','raridade',3,'Olho do Colecionador','+35% raridade; elites aparecem mais',{rarity:35,elites:15},'r2'),
  N('r4','raridade',4,'Tesouro Enterrado','KEYSTONE: +50% raridade e +20% currency',{rarity:50,currency:20},'r3'),
  N('c1','currency',1,'Currency I','+25% chance de currency em mapas',{currency:25}),
  N('c2','currency',2,'Currency II','+40% chance de currency em mapas',{currency:40},'c1'),
  N('c3','currency',3,'Casa da Moeda','+55% chance de currency; chefe dropa currency extra',{currency:55,bossCurrency:1},'c2'),
  N('c4','currency',4,'Imprensa de Orbes','KEYSTONE: +80% chance de currency e +15% quantidade',{currency:80,quantity:15},'c3'),
  N('g1','gemas',1,'Gemas I','+35% chance de melhoria de quality em mapas (gema só no level-up)',{gems:35}),
  N('g2','gemas',2,'Gemas II','+55% chance de melhoria de quality em mapas',{gems:55},'g1'),
  N('g3','gemas',3,'Lapidação Fina','+75% quality; +10% raridade',{gems:75,rarity:10},'g2'),
  N('g4','gemas',4,'Coração de Gema','KEYSTONE: +110% quality e +20% chance de currency',{gems:110,currency:20},'g3'),
  N('m1','sustentacao',1,'Sustentação I','+25% chance de dropar mapa',{maps:25}),
  N('m2','sustentacao',2,'Sustentação II','Mapas dropam +1 tier com mais frequência',{maps:35,mapTierUp:25},'m1'),
  N('m3','sustentacao',3,'Cartógrafo','+45% chance de mapa; +20% tier acima',{maps:45,mapTierUp:20},'m2'),
  N('m4','sustentacao',4,'Atlas Infinito','KEYSTONE: +70% chance de mapa e +15% de mapa favorito',{maps:70,favouriteChance:15},'m3'),
  N('f1','sustentacao',3,'Mapa Favorito','Mapas dropados têm +20% de chance de virar um tier favorito',{favouriteChance:20},'m2','notable'),
  N('b1','chefes',1,'Chefes I','Chefe de mapa dropa currency extra',{bossCurrency:1}),
  N('b2','chefes',2,'Chefes II','+30% score/XP de chefe de mapa',{bossScore:30},'b1'),
  N('b3','chefes',3,'Caçador de Guardiões','+45% score/XP de chefe; +25% chance de Crescent Splinter extra',{bossScore:45,splinter:25},'b2'),
  N('b4','chefes',4,'Testemunho da Maven','KEYSTONE: +70% score/XP de chefe, currency extra e +50% splinter',{bossScore:70,bossCurrency:1,splinter:50},'b3'),
  N('e1','elites',1,'Elites','Elites aparecem mais e dropam melhor',{elites:30,quantity:5}),
  N('e2','elites',2,'Elites II','Elites +45%; +10% quantidade',{elites:45,quantity:10},'e1'),
  N('e3','elites',3,'Corte de Elite','Elites +70%; +20% raridade',{elites:70,rarity:20},'e2'),
  N('s1','seguranca',1,'Segurança','−5% dano recebido em mapas',{lessTaken:5}),
  N('s2','seguranca',2,'Segurança II','−8% dano recebido em mapas',{lessTaken:8},'s1'),
  N('s3','seguranca',3,'Muralha do Atlas','−12% dano recebido; +35% resistência à escuridão do Delve',{lessTaken:12,darknessResist:35},'s2'),
  N('d1','delve',1,'Veias Profundas','+35% azurita no Delve e na veia; +25% enxofre',{delveAzurite:35,sulphite:25}),
  N('d2','delve',2,'Luz do Carrinho','+70 de raio de luz/flare no Delve; +35% azurita',{flareRadius:70,delveAzurite:35},'d1'),
  N('d3','delve',3,'Filho da Escuridão','NOTÁVEL: −50% dano da escuridão, +90 luz/flare, +60% azurita',{darknessResist:50,flareRadius:90,delveAzurite:60},'d2','notable'),
  N('v1','maven',1,'Olhos da Maven','+40% chance de Crescent Splinter extra do chefe; eventos +15%',{splinter:40,eventChance:15}),
  N('v2','maven',2,'Convite Selado','NOTÁVEL: +60% splinter, +25% eventos, +20% quantidade',{splinter:60,eventChance:25,quantity:20},'v1','notable'),
];
export const ATLAS_NODE_MAP=Object.fromEntries(ATLAS_NODES.map(n=>[n.id,n]));
export const ATLAS_BRANCHES=BRANCH;
/* Layout radial 1000×700 (centro = soquetes de voidstone). f1 desvia do
   ramo pra não sobrepor m3. Determinístico: mesmo desenho sempre. */
export function atlasNodePos(node){
  const b=BRANCH[node.branch]||BRANCH.quantidade;
  const ang=(b.angle+(node.id==='f1'?25:(node.step-1)*3))*Math.PI/180;
  const r=118+node.step*62;
  return{x:Math.round(500+Math.cos(ang)*r),
    y:Math.round(350+Math.sin(ang)*r*0.80)};
}
export function atlasGraph(){
  return{nodes:ATLAS_NODES.map(n=>({...n,...atlasNodePos(n)})),
    edges:ATLAS_NODES.filter(n=>n.req).map(n=>({from:n.req,to:n.id})),
    branches:Object.entries(BRANCH).map(([id,b])=>({id,...b,
      x:clamp(Math.round(500+Math.cos(b.angle*Math.PI/180)*440),76,924),
      y:clamp(Math.round(350+Math.sin(b.angle*Math.PI/180)*440*0.80),26,674)}))};
}
/* Pontos: 1 por tier completado + 1 por tier completado em mapa raro
   (bônus de conclusão, como o bonus objective do PoE) + 1 por voidstone
   conquistada. Teto 16+16+4 = 36 = nós da árvore. */
export function atlasPointsTotal(atlas){
  if(!atlas)return 0;
  const tiers=new Set((atlas.completedTiers||[]).filter(t=>t>=1&&t<=16));
  const rare=new Set((atlas.completedRareTiers||[]).filter(t=>t>=1&&t<=16));
  const stones=new Set((atlas.voidstones||[]).filter(id=>VOIDSTONE_MAP[id]));
  return tiers.size+rare.size+stones.size;
}

/* ---------- Voidstones (4) ---------- */
export const VOIDSTONES=[
  {id:'blazing',name:'Blazing Voidstone',pt:'Pedra do Vazio Flamejante',
   color:'#ff7a2a',icon:'◆',source:'Searing Exarch',
   unlock:'Vença The Searing Exarch (degrau 1 da escada pinnacle; atalho antigo: chefe de mapa raro Tier 14+)',
   desc:'Soquetada: mapas dropados são no mínimo Tier 5. +2% quantidade, +3% raridade.'},
  {id:'crystallised',name:'Crystallised Voidstone',pt:'Pedra do Vazio Cristalizada',
   color:'#7fd8ff',icon:'◆',source:'Eater of Worlds',
   unlock:'Vença The Eater of Worlds (degrau 2 da escada pinnacle; atalho antigo: mapa Tier 14+ com perigo 8+)',
   desc:'Soquetada: mapas dropados são no mínimo Tier 9. +2% quantidade, +3% raridade.'},
  {id:'decayed',name:'Decayed Voidstone',pt:'Pedra do Vazio Decaída',
   color:'#b78bff',icon:'◆',source:'The Elder',
   unlock:'Vença The Elder (degrau 3 da escada pinnacle; atalho antigo: chefe de mapa Tier 16)',
   desc:'Soquetada: mapas dropados são no mínimo Tier 13. +2% quantidade, +3% raridade.'},
  {id:'ceremonial',name:'Ceremonial Voidstone',pt:'Pedra do Vazio Cerimonial',
   color:'#f3d27a',icon:'◆',source:'The Maven',
   unlock:'Vença The Maven (degrau 5 da escada pinnacle; atalho antigo: convite da Maven com 3 testemunhados)',
   desc:'Soquetada: mapas dropados são sempre Tier 16. +2% quantidade, +3% raridade.'},
];
export const VOIDSTONE_MAP=Object.fromEntries(VOIDSTONES.map(v=>[v.id,v]));
export const VOIDSTONE_FLOORS=[1,5,9,13,16]; // por nº soquetado (PoE)
export function voidstoneFloor(socketedCount){
  return VOIDSTONE_FLOORS[clamp(Math.round(socketedCount)||0,0,4)];}
export function favouriteSlots(atlas){
  return 1+clamp(((atlas&&atlas.socketedVoidstones)||[]).length,0,4);}
/* Tier do mapa dropado: piso das voidstones + chance de virar favorito
   (base 10% + atlas). Favorito acima do desbloqueado é limitado. */
export function mapDropTier(opts={}){
  const rng=opts.rng||Math.random;
  const base=clamp(Math.round(opts.base)||1,1,16);
  const floor=voidstoneFloor(opts.socketed||0);
  let tier=Math.max(base,floor);
  const favs=(opts.favourites||[]).filter(t=>t>=1&&t<=16);
  const chance=clamp(0.10+(opts.favouriteChance||0)/100,0,0.9);
  if(favs.length&&rng()<chance)
    tier=Math.max(floor,pickR(rng,favs));
  return clamp(tier,1,clamp(opts.unlocked||16,1,16));
}
/* Qual voidstone um chefe bancado concede (null = nenhuma nova). */
export function voidstoneForBossKill(atlas,{tier,rarity,danger,invitation}={}){
  const have=new Set((atlas&&atlas.voidstones)||[]);
  if(invitation&&!have.has('ceremonial'))return 'ceremonial';
  if(tier>=16&&!have.has('decayed'))return 'decayed';
  if(tier>=14&&rarity==='rare'&&!have.has('blazing'))return 'blazing';
  if(tier>=14&&(danger||0)>=8&&!have.has('crystallised'))return 'crystallised';
  return null;
}

/* ---------- Maven: testemunhas e convite ---------- */
export const MAVEN_WITNESSES_NEEDED=3;
export function recordWitness(atlas,bossName,tier){
  if(!atlas||!bossName)return{added:false,count:0};
  atlas.witnesses=Array.isArray(atlas.witnesses)?atlas.witnesses:[];
  if(atlas.witnesses.some(w=>w.name===bossName))
    return{added:false,count:atlas.witnesses.length};
  atlas.witnesses.push({name:bossName,tier:clamp(tier||1,1,16)});
  return{added:true,count:atlas.witnesses.length,
    ready:atlas.witnesses.length>=MAVEN_WITNESSES_NEEDED};
}
export function invitationReady(atlas){
  return !!atlas&&Array.isArray(atlas.witnesses)
    &&atlas.witnesses.length>=MAVEN_WITNESSES_NEEDED;}
export function invitationPlan(atlas){
  const witnesses=(atlas&&atlas.witnesses||[]).slice(0,5);
  const tier=witnesses.length
    ?Math.max(...witnesses.map(w=>w.tier||1)):14;
  return{bosses:witnesses.map(w=>w.name),tier:clamp(Math.max(tier,11),11,16),
    monsterLevel:67+clamp(Math.max(tier,11),11,16),
    label:'Convite da Maven — '+witnesses.length+' chefes testemunhados'};
}
export function invitationReward(rng=Math.random,opts={}){
  const out=[{kind:'currency',name:'Crescent Splinter',count:3},
    {kind:'item',rarity:rng()<0.35?'unique':'rare'},
    {kind:'currency',name:pickR(rng,['Exalted Orb','Divine Orb','Orb of Unmaking'])}];
  if(rng()<0.30+(opts.splinter||0)/200)
    out.push({kind:'currency',name:"Maven's Orb"});
  if(rng()<0.5)out.push({kind:'map',tierUp:0});
  return out;
}

/* ---------- 2A Delve: Mina de Azurita ---------- */
export const DELVE_UNLOCK_ACT=4; // Niko aparece no Ato 4, como no PoE
export function delveUnlocked(ch){
  return !!ch&&(ch.actUnlocked||1)>=DELVE_UNLOCK_ACT;}
export function delveMonsterLevel(depth){
  return clamp(38+Math.ceil(clamp(depth||1,1,999)*0.45),39,83);}
export function delveSulphiteCost(depth){
  return Math.round(28+clamp(depth||1,1,999)*2.2);}
export function delveSulphiteCap(upgrades){
  return 600+clamp((upgrades&&upgrades.capacity)||0,0,10)*300;}
export const DELVE_NODE_TYPES=[
  {id:'azurite',name:'Veia de Azurita',icon:'⛏',color:'#7fd8ff',weight:34,
   desc:'Baú cheio de azurita e fósseis'},
  {id:'fossil',name:'Câmara de Fósseis',icon:'🦴',color:'#e8d8a8',weight:26,
   desc:'Fósseis variados e resonador'},
  {id:'resonator',name:'Depósito de Resonadores',icon:'⚗',color:'#c9a0ff',weight:16,
   desc:'Resonadores maiores e fósseis'},
  {id:'currency',name:'Cofre da Mina',icon:'◎',color:'#ffd94d',weight:14,
   desc:'Currency e item raro'},
  {id:'city',name:'Cidade Subterrânea',icon:'🏛',color:'#f3d27a',weight:10,
   desc:'Baú rico: tudo um pouco, item melhor'},
];
export function delveNodeForDepth(depth,rng){
  /* Determinístico por profundidade quando sem rng (prévia na tela de
     fases = nó real da run). A cada 5 profundidades, guardião da mina. */
  const d=clamp(Math.round(depth)||1,1,999);
  let node;
  if(rng){let tot=0;for(const n of DELVE_NODE_TYPES)tot+=n.weight;
    let r=rng()*tot;node=DELVE_NODE_TYPES[0];
    for(const n of DELVE_NODE_TYPES){r-=n.weight;if(r<=0){node=n;break;}}}
  else{let h=(d*2654435761)>>>0;h^=h>>>13;
    let tot=0;for(const n of DELVE_NODE_TYPES)tot+=n.weight;
    let r=(h%1000)/1000*tot;node=DELVE_NODE_TYPES[0];
    for(const n of DELVE_NODE_TYPES){r-=n.weight;if(r<=0){node=n;break;}}}
  return{...node,depth:d,guardian:d%5===0,
    monsterLevel:delveMonsterLevel(d),sulphiteCost:delveSulphiteCost(d)};
}
export function delveDepthPlan(depth,opts={}){
  const d=clamp(Math.round(depth)||1,1,999);
  const up=opts.upgrades||{},atlas=opts.atlasFx||{};
  return{depth:d,monsterLevel:delveMonsterLevel(d),
    node:delveNodeForDepth(d),
    cartSpeed:clamp(96+d*0.3,96,150),
    lightRadius:340+clamp(up.light||0,0,10)*26+(atlas.flareRadius||0),
    flareRadius:250+clamp(up.flare||0,0,10)*22+(atlas.flareRadius||0),
    flareDuration:8+clamp(up.flare||0,0,10)*0.9,
    flareCharges:3+Math.floor(clamp(up.flare||0,0,10)/2),
    darknessResist:clamp(clamp(up.darkness||0,0,10)*7+(atlas.darknessResist||0),0,85),
    darknessDpsPct:+(0.55+d*0.035).toFixed(2), // % vida máx/s por stack
    quota:34+Math.min(46,d*2), // monstros do encontro no nó
    aliveCap:18, // teto de vivos da mina (perf)
    sulphiteCost:delveSulphiteCost(d)};
}
/* Trilho: polilinha determinística por profundidade (curvas suaves,
   ~2.600px até o nó). Pontos a cada ~130px; run interpola o carrinho. */
export function delvePath(depth){
  const d=clamp(Math.round(depth)||1,1,999);
  let seed=(d*1103515245+12345)%2147483648;
  const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
  const pts=[{x:0,y:0}];let ang=0,x=0,y=0;
  for(let i=0;i<20;i++){
    ang=clamp(ang+(rnd()-0.5)*0.85,-1.05,1.05);
    x+=Math.cos(ang)*132;y+=Math.sin(ang)*132;
    pts.push({x:Math.round(x),y:Math.round(y)});}
  let length=0;for(let i=1;i<pts.length;i++)
    length+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);
  return{points:pts,length:Math.round(length)};
}
export function delvePathPoint(path,dist){
  const pts=path.points;let left=clamp(dist||0,0,path.length);
  for(let i=1;i<pts.length;i++){
    const seg=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);
    if(left<=seg){const t=seg?left/seg:0;
      return{x:pts[i-1].x+(pts[i].x-pts[i-1].x)*t,
        y:pts[i-1].y+(pts[i].y-pts[i-1].y)*t,
        ang:Math.atan2(pts[i].y-pts[i-1].y,pts[i].x-pts[i-1].x)};}
    left-=seg;}
  const last=pts[pts.length-1],prev=pts[pts.length-2];
  return{x:last.x,y:last.y,ang:Math.atan2(last.y-prev.y,last.x-prev.x)};
}
/* Escuridão: fora de toda luz, stacks sobem; dano = % vida/s × stacks,
   reduzido pela resistência à escuridão (upgrade/atlas). */
export function darknessTick(state,dt,opts={}){
  const s={stacks:clamp(state&&state.stacks||0,0,10),
    timer:(state&&state.timer)||0};
  if(opts.inLight){s.stacks=Math.max(0,s.stacks-dt*3.2);s.timer=0;
    return{...s,dpsPct:0};}
  s.timer+=dt;
  while(s.timer>=0.7){s.timer-=0.7;s.stacks=Math.min(10,s.stacks+1);}
  const resist=clamp(opts.resist||0,0,85);
  const dpsPct=(opts.dpsPct||1.1)*s.stacks*(1-resist/100);
  return{...s,dpsPct:+dpsPct.toFixed(3)};
}
export const DELVE_FOSSILS_COMMON=['Aberrant Fossil','Aetheric Fossil',
  'Corroded Fossil','Dense Fossil','Frigid Fossil','Jagged Fossil',
  'Lucent Fossil','Metallic Fossil','Prismatic Fossil','Pristine Fossil',
  'Scorched Fossil','Serrated Fossil','Shuddering Fossil','Bound Fossil',
  'Deft Fossil','Fundamental Fossil'];
export const DELVE_FOSSILS_RARE=['Bloodstained Fossil','Fractured Fossil',
  'Glyphic Fossil','Hollow Fossil','Sanctified Fossil','Tangled Fossil',
  'Faceted Fossil','Gilded Fossil'];
export const DELVE_RESONATORS_ALL=['Primitive Chaotic Resonator',
  'Primitive Alchemical Resonator','Potent Chaotic Resonator',
  'Potent Alchemical Resonator','Powerful Chaotic Resonator',
  'Powerful Alchemical Resonator','Prime Chaotic Resonator',
  'Prime Alchemical Resonator'];
/* Baú do nó: fósseis/resonadores/azurita sempre; o tipo do nó pesa o
   resto. Profundidade sobe quantidade e chance de fóssil raro/Prime. */
export function delveChestReward(depth,nodeId,rng=Math.random,opts={}){
  const d=clamp(Math.round(depth)||1,1,999);
  const out=[];
  const fossilPool=d>=40?[...DELVE_FOSSILS_COMMON,...DELVE_FOSSILS_RARE]
    :DELVE_FOSSILS_COMMON;
  const nFossil=(nodeId==='fossil'?4:nodeId==='city'?3:2)
    +(d>=25?1:0)+(rng()<0.35?1:0);
  for(let i=0;i<nFossil;i++)
    out.push({kind:'currency',name:pickR(rng,fossilPool)});
  const resBase=d>=70?6:d>=45?4:d>=20?2:0;
  const nRes=nodeId==='resonator'?3:nodeId==='city'?2:1;
  for(let i=0;i<nRes;i++)
    out.push({kind:'currency',
      name:DELVE_RESONATORS_ALL[Math.min(7,resBase+Math.floor(rng()*2))]});
  const azMul=(nodeId==='azurite'?1.9:nodeId==='city'?1.45:1)
    *(1+(opts.delveAzurite||0)/100);
  out.push({kind:'currency',name:'Azurite',
    count:Math.round((70+d*9)*azMul*(0.85+rng()*0.4))});
  if(nodeId==='currency'||nodeId==='city'||rng()<0.45)
    out.push({kind:'currency',name:pickR(rng,
      ['Chaos Orb','Regal Orb','Vaal Orb','Orb of Alchemy','Gemcutter\'s Prism'])});
  if(nodeId==='city'||rng()<0.4)
    out.push({kind:'item',rarity:d>=60&&rng()<0.25?'unique':'rare'});
  if(d>=30&&rng()<0.3)out.push({kind:'quality',amount:8+Math.floor(rng()*8)});
  return out;
}
/* Upgrades do Niko pagos em azurita (hub, tela de fases). */
export const DELVE_UPGRADES=[
  {id:'light',name:'Luz do carrinho',icon:'🔦',max:10,
   desc:'+26 de raio de luz do carrinho por nível'},
  {id:'flare',name:'Flares',icon:'✦',max:10,
   desc:'+22 de raio e +0,9s de flare por nível; +1 carga a cada 2 níveis'},
  {id:'darkness',name:'Resistência à escuridão',icon:'☾',max:10,
   desc:'−7% de dano da escuridão por nível'},
  {id:'capacity',name:'Tanque de enxofre',icon:'⛽',max:10,
   desc:'+300 de capacidade de enxofre por nível'},
];
export function delveUpgradeCost(level){
  return Math.round(120*Math.pow(1.55,clamp(level||0,0,10)));}
export function defaultDelveState(){
  return{depth:1,bestDepth:0,sulphite:300,nodesCompleted:0,
    upgrades:{light:0,flare:0,darkness:0,capacity:0}};}
export function normalizeDelveState(raw){
  const base=defaultDelveState();
  const d=raw&&typeof raw==='object'?raw:{};
  const up=d.upgrades&&typeof d.upgrades==='object'?d.upgrades:{};
  const upgrades={};
  for(const u of DELVE_UPGRADES)
    upgrades[u.id]=clamp(Math.round(up[u.id])||0,0,u.max);
  const cap=delveSulphiteCap(upgrades);
  return{depth:clamp(Math.round(d.depth)||1,1,999),
    bestDepth:clamp(Math.round(d.bestDepth)||0,0,999),
    sulphite:clamp(Math.round(d.sulphite==null?base.sulphite:d.sulphite)||0,0,cap),
    nodesCompleted:Math.max(0,Math.round(d.nodesCompleted)||0),
    upgrades};
}
export function normalizeAtlasState(raw,ctx={}){
  const a=raw&&typeof raw==='object'?raw:{};
  const uniqTiers=list=>[...new Set((Array.isArray(list)?list:[])
    .map(t=>Math.round(t)).filter(t=>t>=1&&t<=16))].sort((x,y)=>x-y);
  const completedTiers=uniqTiers(a.completedTiers);
  const completedRareTiers=uniqTiers(a.completedRareTiers);
  const voidstones=[...new Set((Array.isArray(a.voidstones)?a.voidstones:[])
    .filter(id=>VOIDSTONE_MAP[id]))];
  /* Migração: quem já bancou T14+/T16 no sistema antigo ganha as pedras
     que o feito implica (raridade/perigo da época não foram gravados). */
  if(completedTiers.includes(16)&&!voidstones.includes('decayed'))
    voidstones.push('decayed');
  if(completedTiers.some(t=>t>=14)&&!voidstones.includes('blazing'))
    voidstones.push('blazing');
  let socketed=[...new Set((Array.isArray(a.socketedVoidstones)
    ?a.socketedVoidstones:voidstones).filter(id=>voidstones.includes(id)))];
  const witnesses=(Array.isArray(a.witnesses)?a.witnesses:[])
    .filter(w=>w&&w.name).slice(0,5)
    .map(w=>({name:String(w.name),tier:clamp(Math.round(w.tier)||1,1,16)}));
  const state={points:0,
    allocated:[...new Set((Array.isArray(a.allocated)?a.allocated:[])
      .filter(id=>ATLAS_NODE_MAP[id]))],
    completedTiers,completedRareTiers,voidstones,
    socketedVoidstones:socketed,
    favourites:uniqTiers(a.favourites),
    witnesses,
    invitationsCompleted:Math.max(0,Math.round(a.invitationsCompleted)||0)};
  state.favourites=state.favourites.slice(0,favouriteSlots(state));
  state.points=Math.max(Math.round(a.points)||0,atlasPointsTotal(state));
  return state;
}
