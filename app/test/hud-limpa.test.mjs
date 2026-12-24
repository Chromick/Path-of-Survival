// HUD da run limpa (Bruno 23/12: grande/poluída) — guarda estática:
// sem lista de build nem stats espalhados na tela; info vive no pause.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const run=fs.readFileSync(new URL('../src/screens/Run.jsx',import.meta.url),'utf8');
const ui=fs.readFileSync(new URL('../src/components/ui.jsx',import.meta.url),'utf8');
test('HUD: sem lista esquerda de skills/filtro/vida texto',()=>{
  assert.ok(!run.includes('{/* build */}'),'lista da build fora da HUD');
  assert.ok(!run.includes('Vida&nbsp;')&&!run.includes('Mana&nbsp;'),'sem Vida/Mana em texto');
  assert.ok(run.includes('BUILD')&&run.includes('Filtro de loot'),'build+filtro no pause');
  assert.ok(run.includes('showHelp'),'ajuda colapsável');
});
test('HUD: skills só ícone, orbes/frascos/minimapa compactos',()=>{
  assert.ok(!run.includes('<small'),'skill sem nome em texto');
  assert.ok(run.includes('w-10 h-10'),'skill 40px');
  assert.ok(ui.includes('lg:w-[92px]'),'orbe 92px');
  assert.ok(run.includes('w-9 h-[52px]'),'frasco compacto');
  assert.ok(run.includes('w-[104px] h-[104px]'),'minimapa 104px');
});
