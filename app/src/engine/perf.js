/* Desempenho (Opções > Gráficos): qualidade define tetos/glow; transparência
   VFX e densidade de partículas são do jogador; números de dano lig/desl.
   Puro e testável — run.js aplica, vfx.js executa. */
export const PERF_PRESETS={
  baixa:{enemy:110,proj:130,part:70,floater:16,glow:false,particleScale:0.45},
  media:{enemy:145,proj:185,part:125,floater:26,glow:true,particleScale:0.75},
  alta:{enemy:170,proj:220,part:180,floater:36,glow:true,particleScale:1}};
export function normalizePerf(s){
  s=s||{};const q=PERF_PRESETS[s.quality]?s.quality:'alta';
  return{quality:q,
    vfxAlpha:Math.max(0.15,Math.min(1,s.vfxAlpha??1)),
    particleDensity:Math.max(0.1,Math.min(1.5,s.particleDensity??1)),
    damageNumbers:s.damageNumbers!==false,shake:s.shake!==false,
    glow:s.glow!==false&&PERF_PRESETS[q].glow};}
