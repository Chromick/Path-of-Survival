import React,{useState} from 'react';
import {Plaque,PoeButton,ClassIcon} from '../components/ui.jsx';
import {CLASS_MAP,ASC_LEVELS,ascPointsForLevel,nextAscLevel,persist} from '../engine/engine.js';

export default function Ascendancy({ch,onBack}){
  const [msg,setMsg]=useState('');
  const [,force]=useState(0);
  if(!ch)return <div className="fixed inset-0 overflow-y-auto bg-[linear-gradient(rgba(4,5,9,.78),rgba(4,5,9,.94)),url(login-bg.webp)] bg-cover bg-center text-center py-6">
    <p className="text-muted mb-4">Nenhum personagem selecionado.</p>
    <PoeButton big onClick={onBack}>Voltar</PoeButton>
  </div>;
  const points=ascPointsForLevel(ch.level);
  const next=nextAscLevel(ch.level);
  const locked=ch.level<ASC_LEVELS[0];
  const choose=name=>{
    if(locked){setMsg(`Ascendência só a partir do nível ${ASC_LEVELS[0]}.`);return;}
    ch.asc=name;ch.ascPoints=points;persist();
    setMsg(`🏛️ ${ch.name} ascendeu como ${name} (${points}/8 pontos)!`);
    force(x=>x+1);
  };
  return <div className="fixed inset-0 overflow-y-auto bg-[linear-gradient(rgba(4,5,9,.78),rgba(4,5,9,.94)),url(login-bg.webp)] bg-cover bg-center text-center py-6 px-4">
    <Plaque>🏛️ ASCENDÊNCIA</Plaque>
    <div className="mt-4"><ClassIcon cls={ch.cls} asc={ch.asc} size={64}/></div>
    {msg&&<p className="text-rarity-rare mt-3">{msg}</p>}
    <p className="text-muted mt-3">{ch.name} · {ch.cls} nível {ch.level} · <b className="text-rarity-rare">{points}/8 pontos</b> de ascendência<br/>
      Como no PoE: 2 pontos em cada labirinto — níveis <b>{ASC_LEVELS.join(' · ')}</b>
      {next?<> · próximo desbloqueio no nível <b className="text-rarity-rare">{next}</b></>:' · todos liberados'}</p>
    {locked
      ?<p className="text-muted mt-3">🔒 Ainda não. Chegue ao <b className="text-rarity-rare">nível {ASC_LEVELS[0]}</b> pra escolher sua especialização. Até lá, conheça os caminhos do {ch.cls}:</p>
      :<p className="text-muted mt-3">{ch.asc
        ?<>Sua especialização atual é <b className="text-rarity-rare">{ch.asc}</b>. Trocar é grátis por enquanto.</>
        :<>Chegou a hora: <b className="text-rarity-rare">escolha sua especialização</b>.</>}</p>}
    <div className="flex gap-3 justify-center flex-wrap mt-5">
      {CLASS_MAP[ch.cls].ascendancies.map(a=>{
        const sel=ch.asc===a.name;
        const card=`w-[230px] border rounded-[10px] p-4 bg-gradient-to-b from-ink-700 to-ink-900 text-center ${sel?'border-rarity-rare shadow-glow':'border-gold-800'}`;
        const body=<>
          <span className="text-3xl">{locked?'🔒':sel?'★':'🏛️'}</span><br/>
          <span className="text-muted text-xs tracking-wide2">{locked?`nível ${ASC_LEVELS[0]}`:`${points} pontos`}</span>
          <h3 className="text-gold-200 text-lg mt-1">{a.name}</h3>
          <p className="text-muted text-sm mt-1">{a.theme}</p>
        </>;
        return locked
          ?<div key={a.name} className={`${card} opacity-70`}>{body}</div>
          :<button key={a.name} onClick={()=>choose(a.name)} className={`${card} hover:border-gold-400 transition`}>{body}</button>;
      })}
    </div>
    <div className="mt-6"><PoeButton big onClick={onBack}>Voltar</PoeButton></div>
  </div>;
}
