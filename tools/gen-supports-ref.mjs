/* Gera refs-ui/SUPPORTS-REFERENCIA.md a partir de app/src/engine/supports.js
   + data/supports.json — catálogo e implementação da mesma fonte, sem divergir.
   Uso: node tools/gen-supports-ref.mjs */
import {readFileSync,writeFileSync} from 'node:fs';
import {supportSpec} from '../app/src/engine/supports.js';
const data=JSON.parse(readFileSync(new URL('../data/supports.json',import.meta.url),'utf8'));
const esc=s=>String(s).replace(/\|/g,'\\|');
const rows=data.map(s=>({s,sp:supportSpec(s.name)}));
const missing=rows.filter(r=>!r.sp);
if(missing.length)throw new Error('sem spec: '+missing.map(r=>r.s.name).join(', '));
const vis=rows.filter(r=>r.sp.visual),num=rows.filter(r=>!r.sp.visual);
const byKind={};
for(const r of rows){byKind[r.s.kind]=byKind[r.s.kind]||[0,0,0];byKind[r.s.kind][0]++;
  byKind[r.s.kind][r.sp.visual?1:2]++;}
let out=`# Supports — referência uma a uma (Path of Exile)

Método Bruno (2026-12-22): catálogo ANTES de implementar — para cada support,
o efeito mecânico e **se tem efeito visual** (o que muda visualmente na ativa)
ou se é **só número** (declarado, sem VFX inventado). Awakened e Greater
derivam da base anotando a diferença; exceptional sem correspondente normal
tem entrada própria. Fonte por linha: \`poewiki.net/wiki/<Nome>\`; exceptional
novos sem base normal: efeito pelo arquétipo do nome, a confirmar em jogo.

**Cobertura: ${rows.length}/${rows.length}** de \`data/supports.json\` ·
**com visual: ${vis.length}** · **só número: ${num.length}**.
Gerado de \`app/src/engine/supports.js\` por \`tools/gen-supports-ref.mjs\`
(mesma fonte que o \`run.js\` executa via \`supportMods\` — catálogo e código
não divergem; teste em \`app/test/supports.test.mjs\`).

| tipo | total | com visual | só número |
|---|---|---|---|
`;
for(const k of Object.keys(byKind).sort())
  out+=`| ${k} | ${byKind[k][0]} | ${byKind[k][1]} | ${byKind[k][2]} |\n`;
out+=`
## Como ler o visual

- **Repetição**: Multistrike repete a animação do golpe; Spell Echo/Unleash
  repetem a conjuração (eco/selos).
- **Projéteis**: GMP/Volley mais projéteis (leque vs paralelo), Barrage
  rajada sequencial, Arrow Nova nova no impacto, Fork bifurca, Chain arco
  entre alvos, Pierce atravessa, Returning volta.
- **Área**: Increased Area/Pulverise maior, Concentrated menor e densa,
  Melee Splash respingo no alvo, Ancestral Call golpes extras nos vizinhos,
  Spell Cascade áreas deslocadas.
- **Cor/elemento**: Added X tinge rastro/impacto e traz o ailment do elemento;
  conversão troca a cor; Brutality apaga o elemento; Elemental Focus satura
  e apaga o ailment.
- **Entidade**: Multiple Totems/Traps/Cluster/Minefield quantidade;
  Spell/Ballista Totem e Trap Support trocam quem usa a skill; Phantasm/
  Mirage nascem entidade; minion supports mudam aura/comportamento do minion.
- **Ailment/status**: ícone e efeito no alvo (🔥❄⚡☠🩸, blind/maim/flee/stun/
  impale/wither), proliferação salta para vizinhos.
- **Gatilho/entrega**: Cast on X dispara a skill no evento; Blasphemy/Cursed
  Ground/Hextouch/Mark on Hit mudam como maldição/marca chega.
- **Só número**: penetração, crítico, Empower/Enhance/Enlighten, leech,
  raridade/quantidade etc. — sem VFX próprio, declarado linha a linha.

`;
for(const kind of ['normal','exceptional','awakened','drop-disabled']){
  const list=rows.filter(r=>r.s.kind===kind);
  if(!list.length)continue;
  out+=`## ${kind} (${list.length})\n\n| nome | req | cor | mult | efeito mecânico | TEM visual? o que muda na ativa | fx | fonte |\n|---|---|---|---|---|---|---|---|\n`;
  for(const {s,sp} of list){
    const visual=sp.visual?`**SIM** — ${sp.visual}`:'**NÃO — só número**';
    const fx=sp.fx.length?sp.fx.join(' '):'—';
    out+=`| ${esc(s.name)} | ${s.reqLevel} | ${s.color} | ${s.multiplier} | ${esc(sp.mech)} | ${esc(visual)} | ${fx} | poewiki.net/wiki/${s.name.replace(/ /g,'_')} |\n`;}
  out+='\n';}
out+=`## Implementação (ETAPA 4)

Spec pura em \`app/src/engine/supports.js\` (\`supportSpec\`/\`supportMods\`),
executada pelo \`run.js\` reusando \`supportMods\`/\`modsOf\`: repetição com
eco/fantasma, projéteis (contagem/leque/paralelo/rajada/nova/fork/chain/
pierce/retorno/velocidade/tamanho), área (maior/menor/splash/ancestral/
cascade/intensify), cor/elemento/ailment/status no alvo, quantidade e tipo
de entidade (totem/balista/trap/mina/minion/phantasm/miragem), gatilhos,
entrega de maldição/marca, buffs visíveis no jogador e efeitos on-hit/on-kill.
Os ${num.length} só-número entram só nos números (dano/crit/penetração/leech/
reserva/nível/quality/drop), sem VFX inventado.
Adaptação survivors mantida: mira automática e loop por cooldown; gatilho
dispara a própria ativa do grupo (não há segunda gema ligada separada).
`;
writeFileSync(new URL('../refs-ui/SUPPORTS-REFERENCIA.md',import.meta.url),out);
console.log(`SUPPORTS-REFERENCIA.md: ${rows.length}/${rows.length} visual=${vis.length} numero=${num.length}`);
