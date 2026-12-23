/* Informação completa de uma gema pro quadro de hover (pedido do Bruno:
   igual ao quadro do item, em todo lugar — inventário, baú, mercador,
   soquete, level-up, catálogo). Fonte única: dados reais do engine +
   spec de suporte do catálogo. */
import {ACTIVE_MAP,SUPPORT_MAP,gemColor,COLOR_PT} from './engine.js';
import {supportSpec} from './supports.js';

const TAG_PT={Spell:'magia',Attack:'ataque',Melee:'corpo a corpo',Projectile:'projétil',
  Bow:'arco',AoE:'área',Fire:'fogo',Cold:'gelo',Lightning:'raio',Chaos:'caos',
  Physical:'físico',Minion:'minion',Totem:'totem',Trap:'armadilha',Mine:'mina',
  Aura:'aura',Herald:'arauto',Curse:'maldição',Hex:'maldição',Mark:'marca',
  Warcry:'grito de guerra',Movement:'movimento',Travel:'movimento',Nova:'nova',
  Channelling:'canalizada',Duration:'duração',Strike:'golpe',Slam:'impacto',
  Chaining:'encadeia',Critical:'crítico',Guard:'guarda',Brand:'marca rúnica',
  Trigger:'gatilho',Stance:'postura',Banner:'estandarte',Vaal:'Vaal'};

function activeDesc(name,tags){
  const t=tags||[];
  const beh=t.includes('Minion')?'Invoca aliados que lutam por você'
    :t.includes('Totem')?'Planta um totem que usa a habilidade'
    :t.includes('Trap')||t.includes('Mine')?'Arma armadilhas/minas que disparam no inimigo'
    :t.includes('Aura')||t.includes('Herald')?'Aura permanente — reserva mana'
    :t.includes('Curse')||t.includes('Hex')||t.includes('Mark')?'Amaldiçoa/marca inimigos'
    :t.includes('Warcry')?'Grito que concede charges/buff'
    :t.includes('Movement')||t.includes('Travel')?'Move você (blink/investida)'
    :t.includes('Nova')?'Explode em nova ao redor de você'
    :t.includes('Projectile')||t.includes('Bow')?'Dispara projéteis no inimigo mais próximo'
    :t.includes('Melee')||t.includes('Strike')||t.includes('Slam')?'Golpeia inimigos ao redor'
    :t.includes('AoE')?'Dano em área'
    :'Habilidade ativa';
  const variant=/^Vaal /.test(name)?' Versão Vaal: mais forte, Ato 8+.'
    :/ of /.test(name)?' Gema transfigurada: variante da base, Ato 9+/mapas.':'';
  return beh+'.'+variant;
}

/* gem: {name,gemKind?,quality?,count?} ou nome + kind/quality separados. */
export function gemInfo(gem,kind,quality){
  const name=typeof gem==='string'?gem:gem?.name;
  if(!name)return null;
  const k=kind||gem?.gemKind||(SUPPORT_MAP[name]?'support':'active');
  const q=quality??gem?.quality??0;
  const color=gemColor(name);
  if(k==='support'){
    const sp=SUPPORT_MAP[name];const spec=supportSpec(name);
    return{name,kind:k,kindLabel:'Gema de suporte',color,
      colorPt:COLOR_PT[color]||color,req:sp?.req??1,quality:q,
      tags:['Suporte',...(spec?.derived?[spec.derived==='awakened'?'Awakened':'Greater']:[]),
        ...(sp?.kind&&sp.kind!=='normal'?[sp.kind]:[])],
      desc:(spec?.mech||'Fortalece a habilidade ativa ligada no mesmo grupo de links.')
        +(spec?.visual?' Visual: '+spec.visual+'.':' Sem efeito visual próprio — só número.')};
  }
  const a=ACTIVE_MAP[name];
  const tags=a?.tags||[];
  return{name,kind:k,kindLabel:'Gema ativa',color,
    colorPt:COLOR_PT[color]||color,req:a?.req??1,quality:q,
    tags:tags.map(t=>TAG_PT[t]||t),tagsRaw:tags,desc:activeDesc(name,tags)};
}
export {TAG_PT};
