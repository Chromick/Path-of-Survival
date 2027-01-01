/* VITRAL NEGRO — projeção isométrica 2,5D (dimétrica 2:1).
   Gameplay vive em coordenadas de mundo (x,y); só o render projeta:
   tela = ((x-y)/√2, (x+y)/(2√2)). Losango de chão 2:1, profundidade
   por (x+y). Módulo puro, testável sem canvas. */
const SQ2=Math.SQRT2;
export const ISO_TILE=128; // lado do tile quadrado no mundo
export function isoProject(dx,dy){return{x:(dx-dy)/SQ2,y:(dx+dy)/(2*SQ2)};}
export function isoUnproject(sx,sy){ // inversa exata (tela -> mundo)
  const a=SQ2*sx,b=2*SQ2*sy;return{x:(a+b)/2,y:(b-a)/2};}
export function isoAngle(vx,vy){const p=isoProject(vx,vy);return Math.atan2(p.y,p.x);}
export function isoDepth(o){return o.x+o.y;}
export function sortByDepth(list){return[...list].sort((a,b)=>isoDepth(a)-isoDepth(b));}
/* Direção de tela (WASD/joystick) -> direção de mundo normalizada:
   W anda pra cima da tela, D pra direita da tela. */
export function screenDirToWorld(mx,my){
  const w=isoUnproject(mx,my),d=Math.hypot(w.x,w.y)||1;
  return{x:w.x/d,y:w.y/d};}
/* Losango do tile (i,j) centrado em (cx,cy) na tela: meia-largura e
   meia-altura em px de tela. */
export const ISO_TILE_HW=ISO_TILE/SQ2;      // ~90.5
export const ISO_TILE_HH=ISO_TILE/(2*SQ2);  // ~45.3
export function tileCenter(i,j){return isoProject(i*ISO_TILE,j*ISO_TILE);}
/* Faixa de tiles visível: inverte os 4 cantos da tela (relativos ao
   jogador) pra mundo e devolve o retângulo de índices com margem. */
export function visibleTiles(W,H,px,py,margin=2){
  const corners=[[-W/2,-H/2],[W/2,-H/2],[-W/2,H/2],[W/2,H/2]]
    .map(([sx,sy])=>isoUnproject(sx,sy));
  const xs=corners.map(c=>c.x+px),ys=corners.map(c=>c.y+py);
  return{i0:Math.floor(Math.min(...xs)/ISO_TILE)-margin,
    i1:Math.ceil(Math.max(...xs)/ISO_TILE)+margin,
    j0:Math.floor(Math.min(...ys)/ISO_TILE)-margin,
    j1:Math.ceil(Math.max(...ys)/ISO_TILE)+margin};}
/* Props de catedral determinísticos por célula do mundo (sem estado):
   pilar a cada 4 tiles num padrão deslocado, plataforma com escada rara.
   Retorna {kind:'pillar'|'platform',x,y,depth} nos centros visíveis. */
export function isoProps(W,H,px,py){
  const t=visibleTiles(W,H,px,py,3),out=[];
  for(let i=t.i0;i<=t.i1;i++)for(let j=t.j0;j<=t.j1;j++){
    const m=((i%4)+4)%4,n=((j%4)+4)%4;
    if(m===0&&n===2)out.push({kind:'pillar',x:i*ISO_TILE,y:j*ISO_TILE,depth:i*ISO_TILE+j*ISO_TILE});
    else if(m===2&&n===0&&(((i*7+j*13)%5)+5)%5===0)
      out.push({kind:'platform',x:i*ISO_TILE,y:j*ISO_TILE,depth:i*ISO_TILE+j*ISO_TILE});
  }
  return out;}
