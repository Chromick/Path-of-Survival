/* Onda 2B — S12 character sheet estilo PoE + S13 DPS/tooltip de skill.
   Uma fonte só pros números: os mesmos bônus/defesas/resistências que a
   run usa (bonuses/defenses/resistances do engine) e a mesma fórmula de
   dano do groupDamage do run.js, avaliada no início da run (gema nv.1,
   quality definitiva, suportes ligados). Na run o nível da gema sobe e
   o DPS real passa daqui — a sheet diz isso, não finge precisão. */
import {bonuses,defenses,resistances,auraInfo,ACTIVE_MAP,syncLoadout,
  armorReduction,evadeChance,charLevelOf,xpProgress,kitavaPenalty,SLOT_LABEL} from './engine.js';
import {supportMods} from './supports.js';
import {resolveSpec} from './skills-high.js';
import {lootFilterLabel,normalizeLootFilter} from './lootfilter.js';
import {manaCostFor,manaRegenFor} from './onda7.js'; // S14
import {gemDamageFactor} from './onda8.js'; // F5

/* Base de dano/cooldown por comportamento — os mesmos padrões do
   castGroup (spec.dmg/spec.cd vencem quando a skill tem identidade). */
const BEHAVIOR_BASE={
  projectile:{dmg:17,cd:0.58},melee:{dmg:25,cd:0.85},'melee-projectile':{dmg:24,cd:0.85},
  nova:{dmg:17,cd:2.3},meteor:{dmg:24,cd:1.7},beam:{dmg:9,cd:0.42},
  minion:{dmg:14,cd:1.15},totem:{dmg:17,cd:1.5},trap:{dmg:20,cd:1.2},
  curse:{dmg:0,cd:3.5},mark:{dmg:0,cd:3.5},warcry:{dmg:0,cd:4.5},
  aura:{dmg:0,cd:6},movement:{dmg:12,cd:1.2},trigger:{dmg:17,cd:1.7},
  brand:{dmg:12,cd:1.6},channel:{dmg:10,cd:0.5},cone:{dmg:20,cd:0.9},
  'instant-chain':{dmg:18,cd:0.8},rain:{dmg:14,cd:1.4},
};
function behaviorOf(meta,spec){
  if(spec&&spec.behavior)return spec.behavior;
  const t=(meta&&meta.tags)||[];
  if(t.includes('Aura')||t.includes('Herald'))return 'aura';
  if(t.includes('Minion'))return 'minion';
  if(t.includes('Totem'))return 'totem';
  if(t.includes('Trap')||t.includes('Mine'))return 'trap';
  if(t.includes('Curse')||t.includes('Hex'))return 'curse';
  if(t.includes('Mark'))return 'mark';
  if(t.includes('Warcry'))return 'warcry';
  if(t.includes('Nova'))return 'nova';
  if(t.includes('Projectile')||t.includes('Bow'))return 'projectile';
  if(t.includes('Melee')||t.includes('Strike')||t.includes('Slam'))return 'melee';
  if(t.includes('AoE'))return 'meteor';
  return 'projectile';
}
function elementOf(meta){
  const t=(meta&&meta.tags)||[];
  if(t.includes('Fire'))return'fogo';if(t.includes('Cold'))return'gelo';
  if(t.includes('Lightning'))return'raio';if(t.includes('Chaos'))return'caos';
  return'físico';
}
/* Auras soquetadas: reserva + buff, igual ao newRun. */
export function auraTotals(ch){
  syncLoadout(ch);
  const b=bonuses(ch);
  let reserve=0;const buff={dmg:0,speed:0,cast:0,regen:0,critInc:0,dot:0,
    mana:0,manaRegen:0,res:0,resFire:0,resCold:0,resLightning:0,resChaos:0,
    armorInc:0,evasionFlat:0,esFlat:0,life:0};
  const list=[];
  for(const g of ch.loadout||[]){
    const ai=auraInfo(g.active,g.level||1);if(!ai)continue; // F5 nível da gema
    const sm=supportMods(g.supports);
    let res=ai.reserve;
    if(sm.auraModes.includes('eternal'))res=0;
    else if(sm.auraModes.includes('arrogance'))res=0; // reserva vida, não mana
    else reserve+=ai.reserve/100/(1+(b.reserveEff||0)/100)*sm.reservationMul;
    list.push({name:g.active,reserve:res,desc:ai.desc});
    for(const k in buff)if(ai[k])buff[k]+=ai[k];
  }
  return{reserve:Math.min(0.95,reserve),buff,list};
}

/* S13: DPS de uma skill do loadout.
   group: {active,supports,quality,supportQuality,piece,level?}
   opts: {gemLevel} nível na run (HUD passa o atual; sheet usa 1). */
export function skillDps(ch,group,opts){
  const meta=ACTIVE_MAP[group.active]||{name:group.active,tags:[],req:1};
  const spec=resolveSpec(group.active);
  const behavior=behaviorOf(meta,spec);
  const base=BEHAVIOR_BASE[behavior]||BEHAVIOR_BASE.projectile;
  const b=bonuses(ch);
  const {buff}=auraTotals(ch);
  const m=supportMods(group.supports||[]);
  const gemLevel=(opts&&opts.gemLevel)||group.level||1;
  const dmgMul=(1+(b.dmg+(buff.dmg||0))/100);
  const castMul=1+(b.cast+(buff.cast||0))/100;
  const def=defenses(ch);
  const critChance=Math.min(100,def.critChance*(1+(buff.critInc||0)/100)*(1+(m.crit||0)/100));
  const critMulti=def.critMulti+(m.critMulti||0);
  const ai=auraInfo(group.active,gemLevel); // F5
  const isAura=behavior==='aura'||!!ai;
  // mesma fórmula do groupDamage (run.js), sem buffs temporários da run
  const hitBase=(spec&&spec.dmg)||base.dmg;
  const hit=hitBase*(1+(meta.req||1)*0.045)
    *gemDamageFactor(gemLevel+(m.levelBonus||0))
    *(1+((group.quality||0)+(m.qualityBonus||0))*0.015)
    *(1+(group.supportQuality||0)*0.0075)
    *dmgMul*m.dmg
    *(behavior==='minion'||behavior==='totem'?(1+b.minion/100)*m.minionDmg*m.entityDmg:1);
  const cd=((spec&&spec.cd)||base.cd)/(castMul*m.speed)*m.cooldownMul;
  const castsPerSec=cd>0?1/cd:0;
  const critAvg=1+(critChance/100)*(critMulti/100-1);
  const repeats=1+(m.repeat||0);
  const dps=isAura||hitBase===0?0:hit*critAvg*castsPerSec*repeats;
  const projCount=behavior==='projectile'
    ?((spec&&spec.count)||1)+(m.proj||0)+(b.proj||0)+(m.volley||0)+(m.barrage||0):0;
  const notes=[];
  if(isAura)notes.push('Aura: reserva mana, não causa dano direto');
  else if(hitBase===0)notes.push('Utilidade: sem dano direto (buff/maldição/marca)');
  if(projCount>1)notes.push(projCount+' projéteis por conjuração (DPS = 1 impacto em alvo único)');
  if(m.chain)notes.push('encadeia +'+m.chain+' alvos');
  if(m.repeat)notes.push('repete ×'+repeats);
  if(behavior==='minion')notes.push('DPS por minion; vários minions somam');
  if(behavior==='totem')notes.push('DPS por totem');
  return{
    name:group.active,piece:group.piece,pieceLabel:SLOT_LABEL[group.piece]||group.piece,
    supports:[...(group.supports||[])],quality:group.quality||0,gemLevel,
    behavior,element:elementOf(meta),req:meta.req||1,
    dps:Math.round(dps*10)/10,hitAvg:Math.round(hit*critAvg*10)/10,
    hitNonCrit:Math.round(hit*10)/10,
    critChance:Math.round(critChance*10)/10,critMulti,
    castsPerSec:Math.round(castsPerSec*100)/100,cd:Math.round(cd*100)/100,
    manaCost:manaCostFor({req:meta.req,level:gemLevel,supports:(group.supports||[]).length,behavior}),reserve:ai?ai.reserve:0, // S14
    projCount,notes,
  };
}
export function skillTooltipLines(ch,group,opts){
  const d=skillDps(ch,group,opts);
  const lines=[];
  if(d.dps>0)lines.push('DPS '+d.dps.toLocaleString('pt-BR')
    +' · acerto médio '+d.hitAvg.toLocaleString('pt-BR')
    +' · '+d.castsPerSec+'/s');
  lines.push('Crítico '+d.critChance+'% ×'+d.critMulti+'% · elemento '+d.element
    +' · gema nv.'+d.gemLevel+(d.quality?' · quality '+d.quality+'%':''));
  lines.push(d.reserve?'Reserva '+d.reserve+'% de mana'
    :'Custa '+d.manaCost+' de mana por conjuração (suporte encarece; aura reserva)');
  if(d.supports.length)lines.push('Suportes: '+d.supports.join(', '));
  for(const n of d.notes)lines.push(n);
  return{...d,lines};
}

/* S12: sheet completa em seções Ofensa / Defesa / Diversos. */
export function characterSheet(ch,shared){
  syncLoadout(ch);
  const b=bonuses(ch),def=defenses(ch),res=resistances(ch);
  const {reserve,buff,list:auras}=auraTotals(ch);
  const maxhp=Math.round(110+b.life+(buff.life||0));
  const maxmana=Math.round(80+b.mana+(buff.mana||0));
  const armor=Math.round(def.armor*(1+(buff.armorInc||0)/100));
  const evasion=def.evasion+(buff.evasionFlat||0);
  const es=def.es+(buff.esFlat||0);
  const critChance=Math.min(100,def.critChance*(1+(buff.critInc||0)/100));
  const skills=(ch.loadout||[]).map(g=>skillDps(ch,g));
  const totalDps=Math.round(skills.reduce((a,s)=>a+s.dps,0)*10)/10;
  const row=(label,value,hint)=>({label,value:String(value),hint:hint||''});
  const pct=v=>(Math.round(v*10)/10)+'%';
  return{
    name:ch.name,cls:ch.cls,asc:ch.asc||null,level:charLevelOf(ch),
    xp:xpProgress(ch),totalDps,skills,auras,
    offense:[
      row('DPS total (início da run)',totalDps.toLocaleString('pt-BR'),
        'Soma das skills soquetadas, gema nv.1; sobe com o nível da gema na run'),
      row('Dano aumentado','+'+Math.round(b.dmg+(buff.dmg||0))+'%'),
      row('Chance de crítico',pct(critChance),'Base da arma × bônus da árvore/gear/auras'),
      row('Multiplicador de crítico',def.critMulti+'%'),
      row('Velocidade de conjuração','+'+Math.round(b.cast+(buff.cast||0))+'%'),
      row('Área de efeito','+'+Math.round(b.aoe||0)+'%'),
      row('Projéteis adicionais','+'+(b.proj||0)),
      row('Dano de minion','+'+Math.round(b.minion||0)+'%'),
      row('Chance de ailment','+'+Math.round(def.ailmentChance||0)+'%','Ignite/shock/freeze/poison/bleed além do crítico'),
      row('Roubo de vida',pct(def.leech||0)),
      row('Roubo de mana',pct(def.leechMana||0)),
    ],
    defense:[
      row('Vida',maxhp.toLocaleString('pt-BR')),
      row('Escudo de energia',es.toLocaleString('pt-BR'),'Absorve antes da vida; recarrega 33%/s após 2s sem dano; +1% de ES a cada 5 de Int (caos atravessa)'),
      row('Mana',maxmana.toLocaleString('pt-BR')
        +(reserve?' ('+Math.round(reserve*100)+'% reservada)':'')),
      row('Armadura',armor.toLocaleString('pt-BR'),
        'Redução física: '+pct(armorReduction(armor,100)*100)+' contra golpe de 100 · '
        +pct(armorReduction(armor,500)*100)+' contra 500 (fórmula do PoE, teto 90%)'),
      row('Evasão',evasion.toLocaleString('pt-BR'),
        'Esquiva aprox. '+pct(evadeChance(evasion,300)*100)+' contra precisão 300 (teto 95%)'),
      row('Bloqueio',def.block+'%'+(def.spellBlock?' · magias '+def.spellBlock+'%':'')),
      row('Resistência a fogo',res.eff.fire+'%','Bruta '+res.raw.fire+'% · teto 75%'),
      row('Resistência a gelo',res.eff.cold+'%','Bruta '+res.raw.cold+'% · teto 75%'),
      row('Resistência a raio',res.eff.lightning+'%','Bruta '+res.raw.lightning+'% · teto 75%'),
      row('Resistência a caos',res.eff.chaos+'%','Bruta '+res.raw.chaos+'% · teto 75%'),
      row('Regeneração de vida',pct((def.regen||0)+(buff.regen||0))+'/s'),
      ...(kitavaPenalty(ch)?[row('Maldição de Kitava','−'+kitavaPenalty(ch)+'% em tudo',
        'Já aplicada nas resistências acima')]:[]),
    ],
    misc:[
      row('Força',Math.round(b.str),'Vida e requisito de bases de Força'),
      row('Destreza',Math.round(b.dex),'Evasão e requisito de bases de Destreza'),
      row('Inteligência',Math.round(b.int),'Mana/ES e requisito de bases de Inteligência'),
      row('Velocidade de movimento','+'+Math.round(b.speed+(buff.speed||0))+'%'),
      row('Charges máximas','Frenzy '+(3+(b.maxFrenzy||0))+' · Power '+(3+(b.maxPower||0))
        +' · Endurance '+(3+(b.maxEndurance||0))),
      row('Auras ativas',auras.length?auras.map(a=>a.name+' '+a.reserve+'%').join(' · '):'nenhuma'),
      row('Filtro de loot',lootFilterLabel(normalizeLootFilter(ch.lootFilter)),
        'Tecla Z na run alterna o preset'),
      row('Únicos na coleção',((shared&&shared.uniques)||[]).length),
      row('Runs / abates / recorde',(ch.runs||0)+' / '+(ch.totalKills||0).toLocaleString('pt-BR')
        +' / '+Math.floor((ch.best||0)/60)+':'+String((ch.best||0)%60).padStart(2,'0')),
    ],
  };
}
