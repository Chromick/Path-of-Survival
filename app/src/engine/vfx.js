/* VFX por skill — identidade visual própria de cada ataque (estilo Death Must
   Die: glow aditivo, núcleo branco, cor saturada sobre cenário escuro).
   Perfil: forma do projétil, paleta, rastro, impacto, estilo de arco/nova/
   beam/zona. Vaal herda a base com torção vermelho/preto e escala maior;
   transfigurada ("X of Y") herda a base com acento deslocado. Skills sem
   entrada explícita caem em regras por palavra-chave + elemento — nunca um
   recolor genérico idêntico: forma/rastro/impacto mudam por família. */

/* RNG só visual: partícula não pode consumir o Math.random do gameplay —
   contagem de partículas varia com cap/dynScale/FPS, e isso mudava crit,
   drop e spawn (simulação seedada do Sanctum flakava ~1/3). Mesmo LCG
   do vrnd em run.js. */
let _vSeed=(Date.now()%2147483646)+1;
const vrnd=()=>{_vSeed=(_vSeed*48271)%2147483647;return _vSeed/2147483647;};

/* shorthand: [shape, cor1, cor2, trail, impact, size] */
const P=(shape,c1,c2,trail,impact,size,extra)=>Object.assign(
  {shape,c1,c2:c2||'#ffffff',trail:trail||'spark',impact:impact||'burst',size:size||1,
   arc:'slash',nova:'ring',beam:'ray',zone:'pool',spin:0,wobble:0},extra||{});

/* ---------- ONDA 1: starters + nível baixo (req ≤ 8) ---------- */
const LOW={
  /* starters das 7 classes */
  'Ground Slam':P('fist','#d8a05a','#fff2d8','dust','cracks',1.3,{arc:'slam'}),
  'Lightning Arrow':P('arrow','#a8d8ff','#ffffff','spark','zap',1),
  'Fireball':P('fireball','#ff7a2a','#ffe9a8','ember','burst',1.25),
  'Cleave':P('axe','#e8dfc9','#ffb03c','dust','shards',1.15,{arc:'slash'}),
  'Glacial Hammer':P('hammer','#7fd8ff','#ffffff','frost','shards',1.2,{arc:'hammer',nova:'frost'}),
  'Cobra Lash':P('whip','#7fe08a','#d8ffd0','poison','splash',1,{arc:'whip'}),
  'Spectral Throw':P('disc','#a8e6ff','#ffffff','ghost','ring',1.1,{spin:14}),
  /* comuns nível baixo */
  'Burning Arrow':P('arrow','#ff8a3c','#ffe9a8','ember','burst',1),
  'Caustic Arrow':P('arrow','#9fe870','#eaffd0','poison','splash',1,{zone:'poison'}),
  'Galvanic Arrow':P('arrow','#a8d8ff','#fffbe0','spark','zap',1.05),
  'Ice Shot':P('arrow','#7fd8ff','#ffffff','frost','shards',1),
  'Split Arrow':P('arrow','#e8dfc9','#ffffff','dust','shards',0.9),
  'Puncture':P('arrow','#d63a3a','#ffd0da','blood','splash',0.95),
  'Ethereal Knives':P('dagger','#c9d8ff','#ffffff','ghost','shards',0.85,{spin:6}),
  'Frost Blades':P('blade','#7fd8ff','#ffffff','frost','shards',0.95,{arc:'claw'}),
  'Frostbolt':P('shard','#7fd8ff','#ffffff','frost','shards',1.1,{spin:3}),
  'Freezing Pulse':P('wave','#9adcff','#ffffff','frost','shards',1.2,{wobble:6}),
  'Spark':P('star','#a8d8ff','#ffffff','spark','zap',0.8,{spin:9,wobble:10}),
  'Kinetic Bolt':P('bolt','#c9a0ff','#ffffff','spark','ring',0.95),
  'Splitting Steel':P('blade','#d8dee8','#ffffff','dust','shards',0.9,{spin:8}),
  'Rolling Magma':P('fireball','#ff5a2a','#ffd94d','ember','burst',1.35,{wobble:4}),
  'Purifying Flame':P('fireball','#ffb03c','#fff6d8','ember','ring',1.15,{zone:'holy',nova:'holy'}),
  'Molten Strike':P('fireball','#ff8a3c','#ffe9a8','ember','burst',0.9,{arc:'hammer'}),
  'Smite':P('hammer','#ffd94d','#ffffff','holy','ring',1.1,{arc:'hammer',nova:'holy'}),
  'Holy Strike':P('hammer','#ffd94d','#ffffff','holy','ring',1,{arc:'fist',nova:'holy'}),
  'Heavy Strike':P('hammer','#e8dfc9','#ffb03c','dust','cracks',1.25,{arc:'hammer'}),
  'Double Strike':P('blade','#e8dfc9','#ffffff','dust','shards',0.9,{arc:'slash'}),
  'Dual Strike':P('dagger','#e8dfc9','#ffd94d','dust','shards',0.9,{arc:'claw'}),
  'Viper Strike':P('dagger','#7fe08a','#d8ffd0','poison','splash',0.9,{arc:'claw'}),
  'Vigilant Strike':P('blade','#ffd94d','#ffffff','holy','ring',1,{arc:'slash'}),
  'Crushing Fist':P('fist','#d8a05a','#fff2d8','dust','cracks',1.2,{arc:'fist'}),
  'Shield Charge':P('shield','#c9a227','#fff2d8','dust','cracks',1.3,{arc:'shield'}),
  'Shield Crush':P('shield','#d8dee8','#ffffff','dust','shards',1.2,{arc:'shield'}),
  'Perforate':P('spear','#d8dee8','#ffb03c','blood','shards',1,{arc:'slash'}),
  'Blight':P('wave','#b78bff','#e8d8ff','poison','splash',1.2,{beam:'tendril',zone:'poison',wobble:5}),
  'Contagion':P('orb','#b78bff','#7fe08a','poison','splash',1,{nova:'poison',zone:'poison'}),
  'Detonate Dead':P('skull','#ff8a3c','#ffe9a8','ember','burst',1.2,{nova:'flame',zone:'flame'}),
  'Flame Wall':P('wave','#ff7a2a','#ffd94d','ember','burst',1.2,{zone:'flame'}),
  'Frost Bomb':P('bomb','#7fd8ff','#ffffff','frost','shards',1.2,{nova:'frost',zone:'frost'}),
  'Frost Wall':P('crystal','#7fd8ff','#ffffff','frost','shards',1.2,{zone:'frost'}),
  'Orb of Storms':P('orb','#a8d8ff','#ffffff','spark','zap',1.2,{zone:'storm',beam:'lightning'}),
  'Lightning Tendrils':P('bolt','#a8d8ff','#ffffff','spark','zap',0.9,{beam:'tendril'}),
  'Bear Trap':P('claw','#d8a05a','#fff2d8','dust','shards',1.1),
  'Explosive Trap':P('bomb','#ff8a3c','#ffe9a8','ember','burst',1.1,{nova:'flame'}),
  'Conversion Trap':P('orb','#7fe0c8','#ffffff','ghost','ring',1,{nova:'ring'}),
  'Stormblast Mine':P('bomb','#a8d8ff','#ffffff','spark','zap',1.1,{nova:'shock'}),
  'Shrapnel Ballista':P('arrow','#e8dfc9','#ffb03c','dust','shards',0.9),
  'Holy Flame Totem':P('fireball','#ffb03c','#fff6d8','ember','burst',0.95,{zone:'holy'}),
  'Decoy Totem':P('fist','#d8a05a','#fff2d8','dust','ring',1),
  'Rejuvenation Totem':P('orb','#7fe08a','#ffffff','holy','ring',1,{nova:'holy'}),
  'Devouring Totem':P('skull','#b78bff','#ff7a7a','blood','splash',1.1),
  'Raise Zombie':P('skull','#9fe870','#eaffd0','poison','splash',1.1),
  'Summon Raging Spirit':P('skull','#ff8a3c','#ffe9a8','ember','burst',0.95,{wobble:8}),
  'Summon Holy Relic':P('orb','#ffd94d','#ffffff','holy','ring',1.1,{nova:'holy'}),
  'Animate Weapon':P('blade','#c9d8ff','#ffffff','ghost','shards',1,{spin:5}),
  'Dash':P('wave','#a98fd6','#ffffff','ghost','ring',1,{arc:'slash'}),
  'Frostblink':P('crystal','#7fd8ff','#ffffff','frost','shards',1.1,{nova:'frost'}),
  'Quickstep':P('wave','#e8e8e8','#ffffff','ghost','ring',0.9),
  'Blood and Sand':P('blade','#ff7a7a','#ffd94d','blood','splash',1,{arc:'spin',nova:'blood'}),
  'Steelskin':P('shield','#d8dee8','#ffffff','dust','ring',1.1),
  'War Banner':P('star','#ff5a3c','#ffd94d','holy','ring',1.1,{nova:'holy'}),
  "Sniper's Mark":P('eye','#ff5a3c','#ffe9a8','blood','ring',1),
};

/* ---------- ONDA 2: nível médio (req 9–16) ---------- */
const MID={
  'Arc':P('bolt','#a8d8ff','#ffffff','spark','zap',1,{beam:'lightning'}),
  'Barrage':P('arrow','#e8dfc9','#ffd94d','dust','shards',0.85),
  'Rain of Arrows':P('arrow','#e8dfc9','#ffb03c','dust','shards',0.9,{zone:'none'}),
  'Toxic Rain':P('arrow','#9fe870','#eaffd0','poison','splash',0.9,{zone:'poison'}),
  'Ensnaring Arrow':P('arrow','#a8b878','#ffffff','dust','splash',0.95,{zone:'none'}),
  'Elemental Hit':P('star','#ffb03c','#7fd8ff','spark','burst',1.05),
  'Frenzy':P('arrow','#7fe0a8','#ffffff','dust','shards',0.9),
  'Mirror Arrow':P('arrow','#a8e6ff','#ffffff','ghost','ring',1),
  'Blink Arrow':P('arrow','#a8d8ff','#ffffff','ghost','ring',1),
  'Power Siphon':P('bolt','#c9a0ff','#ffffff','spark','zap',0.95,{beam:'lightning'}),
  'Kinetic Fusillade':P('bolt','#c9a0ff','#ffd94d','spark','ring',0.9),
  'Shattering Steel':P('blade','#d8dee8','#7fd8ff','frost','shards',0.9,{spin:8}),
  'Lacerate':P('blade','#ff7a7a','#ffffff','blood','splash',1.05,{arc:'slash',zone:'none'}),
  'Reave':P('blade','#9fd8c0','#ffffff','dust','shards',1,{arc:'spin'}),
  'Sunder':P('hammer','#d8a05a','#ff8a3c','dust','cracks',1.3,{arc:'slam',zone:'none'}),
  'Earthshatter':P('fist','#d8a05a','#ffb03c','dust','cracks',1.35,{arc:'slam',nova:'spikes'}),
  'Leap Slam':P('fist','#e8dfc9','#ffb03c','dust','cracks',1.25,{arc:'slam',nova:'spikes'}),
  'Infernal Blow':P('fist','#ff7a2a','#ffe9a8','ember','burst',1.15,{arc:'fist',nova:'flame'}),
  'Flicker Strike':P('dagger','#d8ffd0','#ffffff','ghost','shards',0.95,{arc:'claw'}),
  'Whirling Blades':P('blade','#7fe0a8','#ffffff','leaf','shards',1,{arc:'spin',spin:16}),
  'Lightning Strike':P('bolt','#a8d8ff','#ffffff','spark','zap',1,{arc:'slash',beam:'lightning'}),
  'Static Strike':P('bolt','#a8d8ff','#ffffff','spark','zap',1,{arc:'fist',nova:'shock'}),
  'Glacial Shield Swipe':P('shield','#7fd8ff','#ffffff','frost','shards',1.15,{arc:'shield',nova:'frost'}),
  'Holy Sweep':P('hammer','#ffd94d','#ffffff','holy','ring',1.2,{arc:'spin',nova:'holy'}),
  'Eviscerate':P('claw','#ff5a3c','#ffd0da','blood','splash',1.15,{arc:'claw'}),
  'Chain Hook':P('claw','#d8a05a','#ffffff','dust','shards',1,{beam:'tendril'}),
  'Ice Nova':P('crystal','#7fd8ff','#ffffff','frost','shards',1.25,{nova:'frost'}),
  'Cold Snap':P('crystal','#9adcff','#ffffff','frost','shards',1.15,{nova:'frost',zone:'frost'}),
  'Creeping Frost':P('wave','#7fd8ff','#ffffff','frost','shards',1.15,{zone:'frost',wobble:4}),
  'Ice Spear':P('spear','#7fd8ff','#ffffff','frost','shards',1.05),
  'Icicle Mine':P('crystal','#7fd8ff','#ffffff','frost','shards',0.95,{nova:'frost'}),
  'Blazing Salvo':P('fireball','#ff8a3c','#ffe9a8','ember','burst',0.9),
  'Flame Surge':P('wave','#ff7a2a','#ffd94d','ember','burst',1.15,{zone:'pool'}),
  'Incinerate':P('wave','#ff8a3c','#ffe9a8','ember','burst',1.2,{beam:'ray',wobble:3}),
  'Scorching Ray':P('bolt','#ff7a2a','#ffe9a8','ember','burst',1,{beam:'ray'}),
  'Righteous Fire':P('fireball','#ff5a2a','#ffd94d','ember','burst',1.4,{nova:'flame',zone:'pool'}),
  'Volatile Dead':P('fireball','#ff8a3c','#ff5a3c','ember','burst',1.05,{wobble:6}),
  'Wave of Conviction':P('wave','#ffb03c','#7fd8ff','holy','ring',1.25,{wobble:3}),
  'Absolution':P('bolt','#ffd94d','#ffffff','holy','ring',1.1,{beam:'lightning',nova:'holy'}),
  'Divine Retribution':P('hammer','#ffd94d','#ffffff','holy','ring',1.2,{nova:'holy'}),
  'Essence Drain':P('orb','#b78bff','#7fe08a','poison','splash',1.1,{beam:'drain',wobble:5}),
  'Exsanguinate':P('drop','#ff5a3c','#ffd0da','blood','splash',1,{beam:'drain'}),
  'Corrupting Fever':P('drop','#d63a3a','#b78bff','blood','splash',0.95,{nova:'blood'}),
  'Forbidden Rite':P('orb','#8a4aff','#ff5a3c','shadow','burst',1.15,{nova:'void'}),
  'Spectral Helix':P('disc','#a8e6ff','#ffffff','ghost','ring',1,{spin:16,wobble:12}),
  'Venom Gyre':P('dagger','#7fe08a','#d8ffd0','poison','splash',0.9,{spin:12}),
  'Blade Vortex':P('blade','#c9d8ff','#ffffff','ghost','shards',0.95,{arc:'spin',nova:'blades',spin:18}),
  'Blade Blast':P('blade','#c9d8ff','#ffd94d','ghost','shards',1.1,{nova:'blades'}),
  'Blade Trap':P('blade','#d8dee8','#ffffff','dust','shards',1,{spin:14}),
  'Storm Brand':P('star','#a8d8ff','#ffffff','spark','zap',1.05,{zone:'storm',beam:'lightning'}),
  'Wintertide Brand':P('crystal','#7fd8ff','#c9a0ff','frost','shards',1.05,{zone:'frost',beam:'drain'}),
  'Storm Burst':P('orb','#a8d8ff','#ffffff','spark','zap',1.05,{nova:'shock'}),
  'Storm Call':P('bolt','#a8d8ff','#ffffff','spark','zap',1.2,{nova:'shock',zone:'storm'}),
  'Galvanic Field':P('orb','#a8d8ff','#fffbe0','spark','zap',1.15,{zone:'storm',beam:'lightning'}),
  'Lightning Trap':P('bomb','#a8d8ff','#ffffff','spark','zap',1,{nova:'shock'}),
  'Fire Trap':P('bomb','#ff7a2a','#ffe9a8','ember','burst',1.1,{zone:'pool',nova:'flame'}),
  'Siphoning Trap':P('orb','#7fd8ff','#ffffff','frost','shards',1,{beam:'drain',zone:'frost'}),
  'Seismic Cry':P('fist','#d8a05a','#ffffff','dust','cracks',1.2,{nova:'spikes'}),
  'Intimidating Cry':P('fist','#ff7a7a','#ffffff','blood','ring',1.1,{nova:'blood'}),
  'Ancestral Cry':P('spirit','#a8e6ff','#ffffff','ghost','ring',1.1,{nova:'ring'}),
  'Enduring Cry':P('shield','#d8a05a','#ffd94d','holy','ring',1.1,{nova:'holy'}),
  'Summon Skeletons':P('bone','#e8dfc9','#ffffff','ghost','shards',1),
  'Summon Skitterbots':P('star','#a8d8ff','#7fe0c8','spark','zap',0.9,{spin:8}),
  'Unearth':P('bone','#e8dfc9','#8a6238','dust','shards',1,{nova:'spikes'}),
  'Desecrate':P('skull','#7fe08a','#b78bff','poison','splash',1.1,{zone:'poison'}),
  'Bone Offering':P('bone','#e8dfc9','#ffd94d','ghost','ring',1,{nova:'ring'}),
  'Flesh Offering':P('drop','#ff7a7a','#ffffff','blood','splash',1,{nova:'blood'}),
  'Spirit Offering':P('spirit','#a8e6ff','#ffffff','ghost','ring',1,{nova:'ring'}),
  'Herald of Ash':P('fireball','#ff8a3c','#ffe9a8','ember','burst',1.1,{nova:'flame'}),
  'Herald of Ice':P('crystal','#7fd8ff','#ffffff','frost','shards',1.1,{nova:'frost'}),
  'Herald of Thunder':P('bolt','#a8d8ff','#ffffff','spark','zap',1.1,{nova:'shock',beam:'lightning'}),
  'Herald of Purity':P('hammer','#ffd94d','#ffffff','holy','ring',1.1,{nova:'holy'}),
  'Herald of Agony':P('claw','#9fe870','#eaffd0','poison','splash',1.05,{nova:'poison'}),
  'Searing Bond':P('bolt','#ff8a3c','#ffe9a8','ember','burst',1,{beam:'ray'}),
  'Poisonous Concoction':P('flask','#7fe08a','#d8ffd0','poison','splash',1.05,{spin:7,zone:'poison'}),
  'Volcanic Fissure':P('fireball','#ff5a2a','#ffd94d','ember','cracks',1.25,{zone:'magma',nova:'flame'}),
  'Bodyswap':P('fireball','#ff7a2a','#ffe9a8','ember','burst',1.15,{nova:'flame'}),
  'Lightning Warp':P('bolt','#a8d8ff','#ffffff','spark','zap',1.1,{nova:'shock'}),
  'Flame Dash':P('wave','#ff8a3c','#ffe9a8','ember','burst',1.1,{arc:'slash'}),
  'Wither':P('wave','#b78bff','#7fe08a','shadow','splash',1.1,{beam:'tendril',zone:'void'}),
  'Withering Step':P('wave','#b78bff','#ffffff','shadow','ring',1,{nova:'void'}),
  'Assassin\'s Mark':P('eye','#b78bff','#ff5a3c','shadow','ring',1),
  'Poacher\'s Mark':P('eye','#7fe0a8','#ffd94d','leaf','ring',1),
  'Warlord\'s Mark':P('eye','#ff8a3c','#ffd94d','ember','ring',1),
  'Siege Ballista':P('arrow','#e8dfc9','#ffb03c','dust','shards',0.95),
  'Arctic Armour':P('crystal','#7fd8ff','#ffffff','frost','ring',1.1,{nova:'frost'}),
  'Molten Shell':P('shield','#ff8a3c','#ffd94d','ember','burst',1.15,{nova:'flame'}),
  'Tempest Shield':P('shield','#a8d8ff','#ffffff','spark','zap',1.1,{nova:'shock'}),
  'Arcane Cloak':P('orb','#c9a0ff','#ffffff','spark','ring',1.1,{nova:'ring'}),
  'Blood Rage':P('drop','#ff5a3c','#ffd0da','blood','splash',1.1,{nova:'blood'}),
  'Flesh and Stone':P('orb','#ff7a7a','#e8d8a8','blood','ring',1.1,{nova:'ring'}),
  'Clarity':P('orb','#7fd8ff','#ffffff','ghost','ring',1,{nova:'ring'}),
  'Vitality':P('orb','#7fe08a','#ffffff','holy','ring',1,{nova:'holy'}),
  'Precision':P('eye','#ffd94d','#ffffff','holy','ring',1),
  'Defiance Banner':P('star','#ffb03c','#ffd94d','holy','ring',1.1,{nova:'holy'}),
  'Smoke Mine':P('bomb','#8a93a8','#ffffff','ghost','ring',1,{zone:'void'}),
  'Shield of Light':P('shield','#ffd94d','#ffffff','holy','ring',1.2,{arc:'shield',nova:'holy'}),
  'Wall of Force':P('wave','#8a7aff','#a8d8ff','ghost','ring',1.25,{nova:'void',zone:'void'}),
  'General\'s Cry':P('spirit','#ffd94d','#ffffff','ghost','ring',1.15,{nova:'holy'}),
};

/* ---------- ONDA 3: nível alto (req 17+) + auras/maldições ---------- */
const HIGH={
  'Ball Lightning':P('orb','#a8d8ff','#ffffff','spark','zap',1.35,{beam:'lightning',wobble:4}),
  'Crackling Lance':P('spear','#a8d8ff','#ffffff','spark','zap',1.15,{beam:'lance'}),
  'Divine Ire':P('bolt','#ffd94d','#ffffff','holy','ring',1.3,{beam:'lance',nova:'holy'}),
  'Lightning Conduit':P('bolt','#a8d8ff','#c9a0ff','spark','zap',1.25,{beam:'lightning',nova:'shock'}),
  'Thunderstorm':P('bolt','#a8d8ff','#ffffff','spark','zap',1.3,{zone:'storm',nova:'shock'}),
  'Storm Rain':P('arrow','#a8d8ff','#ffffff','spark','zap',0.95,{zone:'storm'}),
  'Winter Orb':P('orb','#7fd8ff','#ffffff','frost','shards',1.3,{nova:'frost'}),
  'Hydrosphere':P('orb','#7fd8ff','#c9a0ff','frost','splash',1.3,{zone:'frost'}),
  'Vortex':P('crystal','#7fd8ff','#ffffff','frost','shards',1.3,{nova:'frost',zone:'frost'}),
  'Eye of Winter':P('eye','#7fd8ff','#ffffff','frost','shards',1.2,{spin:6}),
  'Glacial Cascade':P('crystal','#7fd8ff','#ffffff','frost','shards',1.25,{arc:'slam',nova:'frost'}),
  'Ice Crash':P('fist','#7fd8ff','#ffffff','frost','shards',1.3,{arc:'slam',nova:'frost'}),
  'Frost Shield':P('shield','#7fd8ff','#ffffff','frost','ring',1.2,{nova:'frost'}),
  'Frozen Legion':P('blade','#7fd8ff','#ffffff','frost','shards',1.15,{arc:'spin',nova:'frost'}),
  'Flameblast':P('fireball','#ff5a2a','#ffe9a8','ember','burst',1.6,{nova:'flame'}),
  'Firestorm':P('fireball','#ff8a3c','#ffe9a8','ember','burst',1.1,{zone:'pool'}),
  'Armageddon Brand':P('star','#ff5a2a','#ffd94d','ember','burst',1.25,{zone:'magma',nova:'flame'}),
  'Cremation':P('fireball','#ff7a2a','#ffd94d','ember','burst',1.05,{zone:'magma'}),
  'Conflagration':P('wave','#ff5a2a','#ffd94d','ember','burst',1.35,{nova:'flame',zone:'pool'}),
  'Explosive Arrow':P('arrow','#ff8a3c','#ffe9a8','ember','burst',1.05,{nova:'flame'}),
  'Explosive Concoction':P('flask','#ff8a3c','#7fd8ff','ember','burst',1.1,{spin:7,nova:'flame'}),
  'Blast Rain':P('arrow','#ff8a3c','#ffe9a8','ember','burst',0.95,{zone:'pool'}),
  'Artillery Ballista':P('arrow','#ffb03c','#ffffff','ember','burst',0.95),
  'Flamethrower Trap':P('wave','#ff7a2a','#ffd94d','ember','burst',1.1,{beam:'ray'}),
  'Pyroclast Mine':P('bomb','#ff8a3c','#ffe9a8','ember','burst',1.1,{nova:'flame'}),
  'Bladefall':P('blade','#c9d8ff','#ffffff','ghost','shards',1,{zone:'blades'}),
  'Bladestorm':P('blade','#d8dee8','#ffd94d','dust','shards',1.15,{arc:'spin',nova:'blades',spin:18}),
  'Blade Flurry':P('blade','#c9d8ff','#ffffff','ghost','shards',1,{arc:'spin',beam:'lance'}),
  'Cyclone':P('blade','#e8dfc9','#ffffff','dust','shards',1.25,{arc:'spin',nova:'blades',spin:20}),
  'Rage Vortex':P('axe','#ff7a7a','#ffd94d','blood','splash',1.25,{arc:'spin',spin:16}),
  'Tornado':P('wave','#a8e6ff','#ffffff','ghost','ring',1.3,{nova:'ring',wobble:8,spin:10}),
  'Tornado Shot':P('arrow','#7fe0a8','#ffffff','leaf','shards',1.05,{nova:'blades'}),
  'Scourge Arrow':P('arrow','#9fe870','#b78bff','poison','splash',1.1,{zone:'poison'}),
  'Snipe':P('arrow','#ffd94d','#ffffff','holy','shards',1.15,{beam:'lance'}),
  'Kinetic Blast':P('bolt','#c9a0ff','#ffffff','spark','ring',1.05,{nova:'ring'}),
  'Kinetic Rain':P('bolt','#c9a0ff','#ffffff','spark','ring',0.95,{zone:'storm'}),
  'Lancing Steel':P('blade','#d8dee8','#ffffff','dust','shards',0.95),
  'Spectral Shield Throw':P('shield','#a8e6ff','#ffffff','ghost','ring',1.2,{spin:14}),
  'Earthquake':P('fist','#d8a05a','#ffb03c','dust','cracks',1.45,{arc:'slam',nova:'spikes'}),
  'Tectonic Slam':P('fist','#ff8a3c','#ffd94d','ember','cracks',1.4,{arc:'slam',zone:'magma',nova:'flame'}),
  'Boneshatter':P('hammer','#e8dfc9','#ff7a7a','blood','cracks',1.3,{arc:'hammer'}),
  'Consecrated Path':P('fist','#ffd94d','#ffffff','holy','ring',1.25,{arc:'slam',zone:'holy',nova:'holy'}),
  'Charged Dash':P('bolt','#a8d8ff','#ffffff','spark','zap',1.15,{arc:'slash',beam:'lightning'}),
  'Wild Strike':P('blade','#ffb03c','#ffe94d','spark','burst',1.1,{arc:'slash'}),
  'Pestilent Strike':P('dagger','#9fe870','#eaffd0','poison','splash',1,{arc:'claw',nova:'poison'}),
  'Reap':P('claw','#ff5a3c','#b78bff','blood','splash',1.2,{arc:'claw',nova:'blood'}),
  'Dark Pact':P('skull','#b78bff','#ff7a7a','shadow','burst',1.25,{beam:'drain',nova:'void'}),
  'Soulrend':P('spirit','#b78bff','#7fe08a','shadow','splash',1.1,{wobble:6,beam:'drain'}),
  'Void Sphere':P('orb','#7a5aaa','#c9a0ff','shadow','ring',1.35,{nova:'void',zone:'void',spin:5}),
  'Hexblast':P('orb','#b78bff','#ff5a3c','shadow','burst',1.3,{nova:'void'}),
  'Discharge':P('orb','#ffe94d','#7fd8ff','spark','zap',1.45,{nova:'shock'}),
  'Shock Nova':P('bolt','#a8d8ff','#ffffff','spark','zap',1.3,{nova:'shock'}),
  'Penance Brand':P('star','#ffd94d','#c9a0ff','holy','ring',1.2,{beam:'lance',nova:'holy'}),
  'Divine Blast':P('hammer','#ffd94d','#ffffff','holy','ring',1.3,{nova:'holy'}),
  'Holy Hammers':P('hammer','#ffd94d','#ffffff','holy','ring',1.1,{spin:12}),
  'Dominating Blow':P('fist','#ffd94d','#ffffff','holy','ring',1.15,{arc:'fist'}),
  'Raise Spectre':P('spirit','#a8e6ff','#b78bff','ghost','ring',1.15),
  'Animate Guardian':P('shield','#c9a227','#ffffff','holy','ring',1.2),
  'Summon Reaper':P('claw','#b78bff','#ff5a3c','shadow','splash',1.3,{arc:'claw'}),
  'Summon Flame Golem':P('fireball','#ff8a3c','#ffe9a8','ember','burst',1.2),
  'Summon Ice Golem':P('crystal','#7fd8ff','#ffffff','frost','shards',1.2),
  'Summon Lightning Golem':P('bolt','#a8d8ff','#ffffff','spark','zap',1.2),
  'Summon Stone Golem':P('fist','#d8a05a','#fff2d8','dust','cracks',1.25),
  'Summon Chaos Golem':P('orb','#b78bff','#7fe08a','shadow','splash',1.2),
  'Summon Carrion Golem':P('skull','#9fe870','#e8dfc9','poison','splash',1.2),
  'Shockwave Totem':P('fist','#d8a05a','#ffffff','dust','cracks',1.2,{nova:'spikes'}),
  'Ice Trap':P('bomb','#7fd8ff','#ffffff','frost','shards',1.1,{nova:'frost'}),
  'Seismic Trap':P('bomb','#d8a05a','#ffb03c','dust','cracks',1.15,{nova:'spikes'}),
  'Lightning Spire Trap':P('bolt','#a8d8ff','#ffffff','spark','zap',1.1,{beam:'lightning',zone:'storm'}),
  'Sigil of Power':P('star','#c9a0ff','#ffffff','spark','ring',1.2,{zone:'void',nova:'ring'}),
  'Plague Bearer':P('orb','#9fe870','#eaffd0','poison','splash',1.25,{nova:'poison',zone:'poison'}),
  'Bane':P('wave','#b78bff','#ff7a7a','shadow','splash',1.25,{nova:'void',beam:'tendril'}),
  'Energy Blade':P('blade','#5ac8ff','#ffffff','spark','zap',1.15,{arc:'slash'}),
  'Berserk':P('fist','#ff5a3c','#ffd94d','blood','burst',1.3,{nova:'blood'}),
  'Phase Run':P('wave','#a98fd6','#ffffff','ghost','ring',1.05),
  'Temporal Rift':P('orb','#c9a0ff','#7fd8ff','ghost','ring',1.25,{nova:'void'}),
  'Immortal Call':P('shield','#d8a05a','#ffd94d','holy','ring',1.25,{nova:'holy'}),
  'Convocation':P('spirit','#a8e6ff','#ffffff','ghost','ring',1.2,{nova:'ring'}),
  /* auras e maldições (req 17–24): anel/onda própria */
  'Anger':P('orb','#ff7a2a','#ffe9a8','ember','burst',1.2,{nova:'flame'}),
  'Wrath':P('orb','#a8d8ff','#ffffff','spark','zap',1.2,{nova:'shock'}),
  'Hatred':P('orb','#7fd8ff','#ffffff','frost','shards',1.2,{nova:'frost'}),
  'Determination':P('shield','#d8a05a','#ffd94d','holy','ring',1.2,{nova:'holy'}),
  'Grace':P('wave','#7fe0a8','#ffffff','leaf','ring',1.2,{nova:'ring'}),
  'Discipline':P('orb','#c9a0ff','#ffffff','ghost','ring',1.2,{nova:'void'}),
  'Haste':P('wave','#7fe0c8','#ffffff','ghost','ring',1.2,{nova:'ring'}),
  'Malevolence':P('orb','#b78bff','#7fe08a','shadow','splash',1.2,{nova:'poison'}),
  'Zealotry':P('star','#ffd94d','#ffffff','holy','ring',1.2,{nova:'holy'}),
  'Pride':P('fist','#ff8a3c','#ffd94d','ember','cracks',1.2,{nova:'flame'}),
  'Purity of Fire':P('orb','#ff8a3c','#ffffff','ember','ring',1.15,{nova:'flame'}),
  'Purity of Ice':P('orb','#7fd8ff','#ffffff','frost','ring',1.15,{nova:'frost'}),
  'Purity of Lightning':P('orb','#a8d8ff','#ffffff','spark','ring',1.15,{nova:'shock'}),
  'Purity of Elements':P('orb','#ffb03c','#7fd8ff','spark','ring',1.2,{nova:'ring'}),
  'Flammability':P('eye','#ff7a2a','#ffe9a8','ember','burst',1.1,{nova:'flame'}),
  'Frostbite':P('eye','#7fd8ff','#ffffff','frost','shards',1.1,{nova:'frost'}),
  'Conductivity':P('eye','#a8d8ff','#ffffff','spark','zap',1.1,{nova:'shock'}),
  'Despair':P('eye','#b78bff','#7fe08a','shadow','splash',1.1,{nova:'void'}),
  'Elemental Weakness':P('eye','#ffb03c','#7fd8ff','spark','ring',1.1,{nova:'ring'}),
  'Enfeeble':P('eye','#8a93a8','#ffffff','ghost','ring',1.1,{nova:'void'}),
  'Temporal Chains':P('eye','#c9a0ff','#ffffff','ghost','ring',1.1,{nova:'void'}),
  'Vulnerability':P('eye','#ff5a3c','#ffd0da','blood','splash',1.1,{nova:'blood'}),
  'Punishment':P('eye','#ff8a3c','#ff5a3c','blood','burst',1.1,{nova:'blood'}),
  'Alchemist\'s Mark':P('flask','#9fe870','#ff8a3c','poison','splash',1.1,{nova:'poison'}),
  'Infernal Cry':P('fist','#ff7a2a','#ffe9a8','ember','burst',1.25,{nova:'flame'}),
  'Battlemage\'s Cry':P('star','#c9a0ff','#ffd94d','spark','ring',1.2,{nova:'ring'}),
  'Rallying Cry':P('star','#ffd94d','#ffffff','holy','ring',1.2,{nova:'holy'}),
  'Vengeful Cry':P('claw','#ff7a7a','#ffffff','blood','splash',1.2,{nova:'blood'}),
  'Dread Banner':P('star','#8a93a8','#ff7a7a','shadow','ring',1.15,{nova:'void'}),
  'Petrified Blood':P('drop','#ff5a3c','#8a93a8','blood','splash',1.15,{nova:'blood'}),
  'Ambush':P('dagger','#b78bff','#ff5a3c','shadow','burst',1.2,{arc:'claw',nova:'void'}),
  'Autoexertion':P('star','#ff8a3c','#ffffff','ember','ring',1.15,{nova:'flame'}),
  'Automation':P('star','#7fe0c8','#ffffff','spark','ring',1.1,{nova:'ring'}),
  'Brand Recall':P('star','#c9a0ff','#ffffff','ghost','ring',1.1,{nova:'void'}),
  'Destructive Link':P('bolt','#ff5a3c','#b78bff','blood','burst',1.15,{beam:'drain'}),
  'Detonate Mines':P('bomb','#ffb03c','#ffffff','ember','burst',1.2,{nova:'flame'}),
  'Flame Link':P('bolt','#ff8a3c','#ffe9a8','ember','burst',1.1,{beam:'ray'}),
  'Intuitive Link':P('bolt','#7fd8ff','#c9a0ff','ghost','ring',1.1,{beam:'tendril'}),
  'Manabond':P('orb','#8a7aff','#a8d8ff','spark','zap',1.2,{nova:'shock',beam:'lightning'}),
  'Portal':P('orb','#7fe0c8','#ffffff','ghost','ring',1.3,{nova:'void',spin:8}),
  'Protective Link':P('shield','#ffd94d','#ffffff','holy','ring',1.15,{beam:'ray',nova:'holy'}),
  'Somatic Shell':P('shield','#5a8aff','#a8d8ff','spark','ring',1.2,{nova:'ring'}),
  'Soul Link':P('spirit','#a8e6ff','#b78bff','ghost','ring',1.15,{beam:'drain'}),
  'Spellslinger':P('star','#c9a0ff','#ffd94d','spark','ring',1.15,{nova:'ring'}),
  'Stormbind':P('star','#a8d8ff','#ffffff','spark','zap',1.2,{zone:'storm',beam:'lightning'}),
  'Swordstorm':P('blade','#d8dee8','#ffd94d','dust','shards',1.15,{arc:'spin',nova:'blades',spin:18}),
  'Vampiric Link':P('drop','#ff5a3c','#ffd0da','blood','splash',1.15,{beam:'drain'}),
  'Voltaxic Burst':P('orb','#8a7aff','#a8d8ff','spark','zap',1.25,{nova:'shock'}),
  'Arcanist Brand':P('star','#c9a0ff','#7fd8ff','spark','ring',1.2,{zone:'void',beam:'lance'}),
};

const EXPLICIT=Object.assign({},LOW,MID,HIGH);
export const VFX_EXPLICIT_COUNT=Object.keys(EXPLICIT).length;
export const VFX_BANDS={low:Object.keys(LOW).length,mid:Object.keys(MID).length,high:Object.keys(HIGH).length};

const ELEMENT_PALETTE={
  fire:['#ff8a3c','#ffe9a8','ember','burst'],cold:['#7fd8ff','#ffffff','frost','shards'],
  lightning:['#a8d8ff','#ffffff','spark','zap'],chaos:['#b78bff','#7fe08a','shadow','splash'],
  physical:['#e8dfc9','#ffb03c','dust','shards']};
function elementOf(meta){const t=(meta&&meta.tags)||[];
  return t.includes('Fire')?'fire':t.includes('Cold')?'cold':t.includes('Lightning')?'lightning':
    t.includes('Chaos')?'chaos':'physical';}
/* família por palavra-chave: forma/rastro/impacto próprios mesmo sem entrada */
const KEYWORDS=[
  [/Arrow|Shot|Barrage|Rain of|Artillery|Siege|Shrapnel/,'arrow'],
  [/Spear|Lance|Perforate|Impale/,'spear'],
  [/Axe|Cleave|Rage Vortex/,'axe'],
  [/Hammer|Mace|Smite|Boneshatter/,'hammer'],
  [/Dagger|Knife|Knives|Stab|Viper|Flicker|Venom/,'dagger'],
  [/Blade|Sword|Slash|Strike|Reave|Lacerate|Cyclone|Flurry|Bladestorm|Whirling/,'blade'],
  [/Claw|Eviscerate|Reap|Hook|Cobra|Bear/,'claw'],
  [/Fist|Punch|Slam|Earthquake|Crush|Sunder|Leap|Consecrated|Dominating/,'fist'],
  [/Shield|Guard|Steelskin|Armour|Cloak|Call/,'shield'],
  [/Skull|Dead|Corpse|Zombie|Spectre|Guardian|Reaper|Carrion|Desecrate|Devouring/,'skull'],
  [/Spirit|Ghost|Spectral|Soul|Relic|Offering|Convocation|Ancestral/,'spirit'],
  [/Flask|Concoction|Alchemist/,'flask'],
  [/Trap|Mine|Bomb|Explosive|Pyroclast|Seismic|Smoke/,'bomb'],
  [/Orb|Sphere|Brand|Sigil|Ball|Burst|Discharge|Hexblast|Pact|Bearer/,'orb'],
  [/Crystal|Cascade|Glacial|Frost|Ice|Winter|Cold|Freeze|Frozen/,'crystal'],
  [/Wave|Pulse|Surge|Tide|Blight|Wither|Bane|Dash|Step|Run|Blink|Warp|Tornado/,'wave'],
  [/Bolt|Arc|Spark|Storm|Lightning|Galvanic|Conduit|Thunder|Tempest|Kinetic|Crackling/,'bolt'],
  [/Fire|Flame|Magma|Molten|Infernal|Burning|Volcanic|Cremation|Armageddon|Blast Rain/,'fireball'],
  [/Mark|Eye|Precision|Sniper|Curse|Weakness|Enfeeble|Despair|Vulnerability|Punishment|Chains|Flammability|Frostbite|Conductivity/,'eye'],
  [/Bone|Skeleton|Unearth/,'bone'],
  [/Blood|Exsanguinate|Corrupting|Puncture|Bleed/,'drop'],
  [/Star|Banner|Cry|Zealotry|Penance|Arcanist/,'star'],
  [/Throw|Disc|Helix|Gyre/,'disc'],
];
function fallbackProfile(name,meta){
  const el=elementOf(meta),[c1,c2,trail,impact]=ELEMENT_PALETTE[el];
  let shape='orb';
  for(const[re,s]of KEYWORDS)if(re.test(name)){shape=s;break;}
  const t=(meta&&meta.tags)||[];
  const extra={};
  if(t.includes('Nova'))extra.nova=el==='fire'?'flame':el==='cold'?'frost':el==='lightning'?'shock':el==='chaos'?'void':'ring';
  if(t.includes('Channelling'))extra.beam=el==='lightning'?'lightning':'ray';
  if(/Slam|Earthquake|Sunder|Leap/.test(name))extra.arc='slam';
  else if(/Cyclone|Vortex|Storm|Whirling|Spin/.test(name))extra.arc='spin';
  else if(/Claw|Cobra|Eviscerate|Reap/.test(name))extra.arc='claw';
  else if(/Hammer|Smite/.test(name))extra.arc='hammer';
  else if(/Shield/.test(name))extra.arc='shield';
  else if(/Fist|Punch/.test(name))extra.arc='fist';
  if(/Rain|Storm|Firestorm|Bladefall/.test(name))extra.zone=el==='fire'?'pool':el==='cold'?'frost':el==='lightning'?'storm':'blades';
  if(/spin|Vortex|Cyclone|Throw|Helix|Gyre|Disc/.test(name))extra.spin=14;
  const req=(meta&&meta.req)||1;
  return P(shape,c1,c2,trail,impact,0.9+Math.min(0.5,req*0.012),extra);
}
function shiftHue(hex,deg){const n=parseInt(hex.slice(1),16);
  let r=(n>>16)/255,g=((n>>8)&255)/255,b=(n&255)/255;
  const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;
  if(mx===mn)return hex;
  const d=mx-mn,sat=l>0.5?d/(2-mx-mn):d/(mx+mn);
  let h=mx===r?((g-b)/d+(g<b?6:0)):mx===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+deg)%360;
  const c=(1-Math.abs(2*l-1))*sat,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;
  const rgb=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];
  return '#'+rgb.map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('');}
const _cache={};
export function vfxFor(name,meta){
  if(_cache[name])return _cache[name];
  let prof,vaal=false,transfigured=false;
  if(EXPLICIT[name])prof=Object.assign({},EXPLICIT[name]);
  else if(/^Vaal /.test(name)){
    vaal=true;const base=name.slice(5);
    prof=Object.assign({},EXPLICIT[base]||fallbackProfile(base,meta));
    prof.c2=prof.c1;prof.c1='#ff3c3c';prof.size*=1.35;prof.trail='shadow';prof.impact='burst';
  }else if(/ of /.test(name)){
    transfigured=true;
    /* base = prefixo MAIS LONGO com perfil: 'Eye of Winter of Finality'
       herda de 'Eye of Winter', não de 'Eye' (que não existe) */
    let base=null;
    for(const k in EXPLICIT)if(name.startsWith(k+' of ')&&(!base||k.length>base.length))base=k;
    prof=Object.assign({},base?EXPLICIT[base]:fallbackProfile(name,meta));
    prof.baseName=base;
    /* torção visível mesmo com c2 branco: desloca o matiz de c1 */
    prof.c2=prof.c1;prof.c1=shiftHue(prof.c1,42);
    prof.size*=1.12;prof.spin=prof.spin||6;
  }else prof=fallbackProfile(name,meta);
  prof.name=name;prof.vaal=vaal;prof.transfigured=transfigured;
  prof.explicit=!!EXPLICIT[name];
  return _cache[name]=prof;
}

/* ---------- desempenho/transparência (Opções) ---------- */
let _particleScale=1,_glowOn=true,_vfxAlpha=1;
export function setVfxPerf(o){o=o||{};
  if(o.particleScale!=null)_particleScale=Math.max(0.05,Math.min(1.5,o.particleScale));
  if(o.glow!=null)_glowOn=!!o.glow;
  if(o.vfxAlpha!=null)_vfxAlpha=Math.max(0.15,Math.min(1,o.vfxAlpha));}
export function vfxPerf(){return{particleScale:_particleScale,glow:_glowOn,vfxAlpha:_vfxAlpha};}

/* ---------- partículas com forma ---------- */
const TRAIL_STYLE={
  ember:{shape:'dot',grav:-60},spark:{shape:'spark',grav:0},frost:{shape:'shard',grav:40},
  poison:{shape:'bubble',grav:-30},shadow:{shape:'smoke',grav:-20},holy:{shape:'spark',grav:-40},
  blood:{shape:'drop',grav:160},dust:{shape:'smoke',grav:20},ghost:{shape:'smoke',grav:-25},
  leaf:{shape:'leaf',grav:50}};
export function burstFx(parts,cap,x,y,vfx,n,sp){
  n=Math.round(n*_particleScale);if(n<=0)return;
  const st=TRAIL_STYLE[vfx.trail]||TRAIL_STYLE.spark;
  for(let i=0;i<n&&parts.length<cap;i++){
    const a=vrnd()*6.28,v=sp*(0.3+vrnd()*0.7);
    parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(st.grav<0?30:0),
      life:0.3+vrnd()*0.45,color:vrnd()<0.35?vfx.c2:vfx.c1,
      r:1.5+vrnd()*2.6,shape:st.shape,rot:vrnd()*6.28,vr:(vrnd()-0.5)*14,grav:st.grav});}
}
export function trailFx(parts,cap,x,y,vfx,vx,vy){
  if(parts.length>=cap||vrnd()>_particleScale)return;
  const st=TRAIL_STYLE[vfx.trail]||TRAIL_STYLE.spark;
  parts.push({x:x+(vrnd()-0.5)*8,y:y+(vrnd()-0.5)*8,
    vx:-vx*0.06+(vrnd()-0.5)*36,vy:-vy*0.06+(vrnd()-0.5)*36-(st.grav<0?24:0),
    life:0.28+vrnd()*0.3,color:vrnd()<0.4?vfx.c2:vfx.c1,
    r:1.4+vrnd()*2.4,shape:st.shape,rot:vrnd()*6.28,vr:(vrnd()-0.5)*12,grav:st.grav});
}
export function drawParticle(ctx,p){
  const a=Math.max(0,Math.min(1,p.life*2))*_vfxAlpha;
  ctx.globalAlpha=a;ctx.fillStyle=p.color;ctx.strokeStyle=p.color;
  const r=p.r;
  switch(p.shape){
    case 'spark':ctx.lineWidth=1.6;ctx.beginPath();
      ctx.moveTo(p.x-Math.cos(p.rot)*r*2.2,p.y-Math.sin(p.rot)*r*2.2);
      ctx.lineTo(p.x+Math.cos(p.rot)*r*2.2,p.y+Math.sin(p.rot)*r*2.2);ctx.stroke();break;
    case 'shard':ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);
      ctx.beginPath();ctx.moveTo(0,-r*2);ctx.lineTo(r*0.8,r*1.4);ctx.lineTo(-r*0.8,r*1.4);
      ctx.closePath();ctx.fill();ctx.restore();break;
    case 'bubble':ctx.globalAlpha=a*0.75;ctx.beginPath();ctx.arc(p.x,p.y,r*1.25,0,6.29);
      ctx.fill();ctx.globalAlpha=a;ctx.fillStyle='#fff';
      ctx.beginPath();ctx.arc(p.x-r*0.4,p.y-r*0.4,r*0.35,0,6.29);ctx.fill();break;
    case 'smoke':ctx.globalAlpha=a*0.32;ctx.beginPath();ctx.arc(p.x,p.y,r*2.1,0,6.29);ctx.fill();break;
    case 'drop':ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(p.vy,p.vx));
      ctx.beginPath();ctx.ellipse(0,0,r*1.9,r*0.85,0,0,6.29);ctx.fill();ctx.restore();break;
    case 'leaf':ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);
      ctx.beginPath();ctx.ellipse(0,0,r*1.8,r*0.7,0.6,0,6.29);ctx.fill();ctx.restore();break;
    default:ctx.beginPath();ctx.arc(p.x,p.y,r,0,6.29);ctx.fill();
  }
  ctx.globalAlpha=1;
}

/* ---------- desenho do projétil por forma ---------- */
export function drawProjectileShape(ctx,x,y,ang,vfx,t,glow){
  const s=vfx.size,spin=vfx.spin?t*vfx.spin:0;
  ctx.save();ctx.translate(x,y);
  if(_glowOn){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=_vfxAlpha;
  const gs=54*s;ctx.drawImage(glow(vfx.c1),-gs/2,-gs/2,gs,gs);
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;}
  ctx.rotate(ang+spin);
  ctx.fillStyle=vfx.c1;ctx.strokeStyle='rgba(10,8,16,.85)';ctx.lineWidth=1.6;
  const u=9*s; // unidade
  const poly=pts=>{ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0]*u,p[1]*u):ctx.moveTo(p[0]*u,p[1]*u));
    ctx.closePath();ctx.fill();ctx.stroke();};
  switch(vfx.shape){
    case 'arrow':poly([[1.7,0],[0.5,-0.22],[-1.3,-0.22],[-1.7,-0.75],[-1.35,0],[-1.7,0.75],[-1.3,0.22],[0.5,0.22]]);break;
    case 'spear':poly([[2,0],[0.4,-0.34],[-0.2,-0.12],[-1.8,-0.12],[-1.8,0.12],[-0.2,0.12],[0.4,0.34]]);break;
    case 'blade':poly([[1.8,0],[0.2,-0.4],[-1.4,-0.18],[-1.7,0.3],[-0.4,0.42],[0.9,0.28]]);break;
    case 'dagger':poly([[1.5,0],[0.1,-0.36],[-0.7,-0.14],[-1.2,-0.5],[-1.45,0],[-1.2,0.5],[-0.7,0.14],[0.1,0.36]]);break;
    case 'axe':poly([[0.9,-1.1],[1.5,-0.4],[1.5,0.4],[0.9,1.1],[0.35,0.35],[0.35,-0.35]]);
      ctx.fillRect(-1.5*u,-0.14*u,2*u,0.28*u);break;
    case 'hammer':ctx.fillRect(-1.6*u,-0.13*u,2.3*u,0.26*u);ctx.strokeRect(-1.6*u,-0.13*u,2.3*u,0.26*u);
      poly([[0.55,-0.85],[1.45,-0.85],[1.45,0.85],[0.55,0.85]]);break;
    case 'disc':ctx.beginPath();ctx.arc(0,0,u*1.15,0,6.29);ctx.fill();ctx.stroke();
      ctx.fillStyle=vfx.c2;for(let i=0;i<4;i++){const a=i*1.57;
        ctx.beginPath();ctx.arc(Math.cos(a)*u*0.72,Math.sin(a)*u*0.72,u*0.22,0,6.29);ctx.fill();}break;
    case 'shard':case 'crystal':poly([[1.7,0],[0.2,-0.55],[-1.1,-0.3],[-1.5,0],[-1.1,0.3],[0.2,0.55]]);
      ctx.fillStyle=vfx.c2;poly([[1.7,0],[0.2,-0.2],[-0.9,0],[0.2,0.2]]);break;
    case 'bolt':poly([[1.8,0],[0.3,-0.28],[0.75,-0.85],[-0.5,-0.1],[-1.7,0.55],[-0.9,0.05],[-1.2,0.8],[0.1,0.25]]);break;
    case 'star':{ctx.beginPath();for(let i=0;i<10;i++){const a=i*0.628,r=i%2?u*0.5:u*1.25;
      i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);}
      ctx.closePath();ctx.fill();ctx.stroke();break;}
    case 'skull':ctx.beginPath();ctx.arc(0.15*u,0,u*0.95,0,6.29);ctx.fill();ctx.stroke();
      ctx.fillRect(-0.95*u,-0.45*u,0.55*u,0.9*u);
      ctx.fillStyle='#14101e';ctx.beginPath();ctx.arc(0.45*u,-0.34*u,u*0.24,0,6.29);
      ctx.arc(0.45*u,0.34*u,u*0.24,0,6.29);ctx.fill();break;
    case 'skull':{ // caveirinha flamejante (SRS): crânio + chamas pra trás
      poly([[-0.2,-0.55],[-1.9,-0.9],[-1.35,-0.25],[-2.0,0.15],[-1.3,0.45],[-0.2,0.55]]);
      ctx.fillStyle='#fff3d8';ctx.beginPath();ctx.arc(0.25*u,0,u*0.82,0,6.29);ctx.fill();ctx.stroke();
      ctx.fillStyle='#1a0d05';ctx.beginPath();ctx.arc(0.55*u,-0.28*u,u*0.24,0,6.29);
      ctx.arc(0.55*u,0.3*u,u*0.24,0,6.29);ctx.fill();
      ctx.fillStyle='#ff7a2a';ctx.beginPath();ctx.arc(0.55*u,-0.28*u,u*0.11,0,6.29);
      ctx.arc(0.55*u,0.3*u,u*0.11,0,6.29);ctx.fill();
      ctx.strokeStyle='#8a7a5a';ctx.lineWidth=1.4;
      for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(0.95*u,i*0.3*u);ctx.lineTo(0.75*u,i*0.3*u);ctx.stroke();}
      break;}
    case 'spirit':ctx.beginPath();ctx.arc(0.3*u,0,u*0.85,0,6.29);ctx.fill();ctx.stroke();
      poly([[-0.3,-0.7],[-1.8,-0.25],[-1.25,0],[-1.8,0.25],[-0.3,0.7]]);
      ctx.fillStyle='#14101e';ctx.beginPath();ctx.arc(0.55*u,-0.3*u,u*0.18,0,6.29);
      ctx.arc(0.55*u,0.3*u,u*0.18,0,6.29);ctx.fill();break;
    case 'bomb':ctx.beginPath();ctx.arc(0,0,u*0.95,0,6.29);ctx.fill();ctx.stroke();
      ctx.strokeStyle=vfx.c2;ctx.lineWidth=2.4;ctx.beginPath();
      ctx.moveTo(-0.5*u,-0.8*u);ctx.quadraticCurveTo(-1.2*u,-1.5*u,-0.6*u,-1.9*u);ctx.stroke();break;
    case 'flask':ctx.beginPath();ctx.arc(-0.25*u,0.25*u,u*0.85,0,6.29);ctx.fill();ctx.stroke();
      ctx.fillRect(0.35*u,-0.85*u,0.5*u,0.75*u);ctx.strokeRect(0.35*u,-0.85*u,0.5*u,0.75*u);
      ctx.fillStyle=vfx.c2;ctx.beginPath();ctx.arc(-0.5*u,0,u*0.3,0,6.29);ctx.fill();break;
    case 'wave':ctx.beginPath();ctx.arc(0,0,u*1.2,-1.15,1.15);
      ctx.arc(-u*0.55,0,u*0.95,1.0,-1.0,true);ctx.closePath();ctx.fill();ctx.stroke();break;
    case 'claw':for(let i=-1;i<=1;i++){ctx.save();ctx.rotate(i*0.42);
      poly([[1.6,0],[0.1,-0.2],[-1.2,-0.34],[-0.5,0.1],[0.5,0.22]]);ctx.restore();}break;
    case 'whip':ctx.strokeStyle=vfx.c1;ctx.lineWidth=3.4*s;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(-1.8*u,0.7*u);
      ctx.quadraticCurveTo(-0.4*u,-1.1*u,0.9*u,-0.2*u);
      ctx.quadraticCurveTo(1.7*u,0.35*u,1.95*u,0);ctx.stroke();
      ctx.fillStyle=vfx.c2;ctx.beginPath();ctx.arc(1.95*u,0,u*0.34,0,6.29);ctx.fill();break;
    case 'fist':ctx.beginPath();ctx.arc(0.35*u,0,u*0.95,0,6.29);ctx.fill();ctx.stroke();
      for(let i=-1;i<=1;i++){ctx.beginPath();ctx.arc(0.95*u,i*u*0.52,u*0.36,0,6.29);ctx.fill();ctx.stroke();}
      ctx.fillRect(-1.5*u,-0.42*u,0.9*u,0.84*u);break;
    case 'shield':poly([[1.25,0],[0.7,-1.05],[-0.85,-0.8],[-1.15,0],[-0.85,0.8],[0.7,1.05]]);
      ctx.fillStyle=vfx.c2;ctx.beginPath();ctx.arc(0,0,u*0.42,0,6.29);ctx.fill();break;
    case 'bone':ctx.fillRect(-1.3*u,-0.2*u,2.6*u,0.4*u);ctx.strokeRect(-1.3*u,-0.2*u,2.6*u,0.4*u);
      for(const sx of[-1.35,1.35])for(const sy of[-0.42,0.42]){
        ctx.beginPath();ctx.arc(sx*u,sy*u,u*0.42,0,6.29);ctx.fill();ctx.stroke();}break;
    case 'eye':ctx.beginPath();ctx.ellipse(0,0,u*1.35,u*0.8,0,0,6.29);ctx.fill();ctx.stroke();
      ctx.fillStyle='#14101e';ctx.beginPath();ctx.arc(0.25*u,0,u*0.45,0,6.29);ctx.fill();
      ctx.fillStyle=vfx.c2;ctx.beginPath();ctx.arc(0.4*u,-0.15*u,u*0.16,0,6.29);ctx.fill();break;
    case 'drop':poly([[1.5,0],[0.2,-0.75],[-0.9,-0.55],[-1.25,0],[-0.9,0.55],[0.2,0.75]]);break;
    case 'fireball':{ // chama com línguas pra trás, núcleo branco
      for(let i=0;i<3;i++){ctx.globalAlpha=0.85-i*0.2;ctx.fillStyle=i?vfx.c1:vfx.c2;
        ctx.beginPath();const r=u*(1.05-i*0.22);
        ctx.moveTo(u*1.15,0);
        ctx.quadraticCurveTo(-u*0.2,-r,-u*(1.5+i*0.35),-r*0.35);
        ctx.quadraticCurveTo(-u*0.7,0,-u*(1.5+i*0.35),r*0.35);
        ctx.quadraticCurveTo(-u*0.2,r,u*1.15,0);ctx.fill();}
      ctx.globalAlpha=1;break;}
    default: // orb
      ctx.beginPath();ctx.arc(0,0,u*0.95,0,6.29);ctx.fill();ctx.stroke();
      ctx.fillStyle=vfx.c2;ctx.beginPath();ctx.arc(u*0.3,-u*0.3,u*0.34,0,6.29);ctx.fill();
  }
  /* núcleo branco (assinatura DMD) */
  ctx.globalCompositeOperation='lighter';
  ctx.fillStyle='rgba(255,255,255,.9)';
  ctx.beginPath();ctx.arc(0,0,2.6*s,0,6.29);ctx.fill();
  ctx.restore();
}

/* ---------- linhas: arco / nova / beam com estilo ---------- */
function jagged(ctx,x1,y1,x2,y2,amp,seed){
  const dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy)||1,n=Math.max(3,Math.floor(d/26));
  ctx.moveTo(x1,y1);
  for(let i=1;i<n;i++){const t=i/n;
    const off=Math.sin(seed*7+i*2.7)*amp*(1-Math.abs(t-0.5));
    ctx.lineTo(x1+dx*t-dy/d*off,y1+dy*t+dx/d*off);}
  ctx.lineTo(x2,y2);
}
let _blank=null;function _blankGlow(){if(_blank)return _blank;
  _blank=document.createElement('canvas');_blank.width=_blank.height=2;return _blank;}
/* VITRAL NEGRO iso: S projeta mundo->tela; gp = ponto de chão a ângulo/
   raio do centro já projetado (círculo de mundo vira elipse 2:1). */
const gp=(c,a,rr)=>({x:c.x+(Math.cos(a)-Math.sin(a))*rr/Math.SQRT2,
  y:c.y+(Math.cos(a)+Math.sin(a))*rr/(2*Math.SQRT2)});
export function drawLineFx(ctx,l,S,t){
  const vfx=l.vfx||{c1:l.color,c2:'#fff',arc:'slash',nova:'ring',beam:'ray'};
  const alpha=Math.max(0,Math.min(1,l.life*3))*_vfxAlpha;
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const pass of[0,1]){
    ctx.strokeStyle=pass?'#ffffff':vfx.c1;
    ctx.fillStyle=pass?'#ffffff':vfx.c1;
    ctx.globalAlpha=alpha*(pass?0.5:0.85);
    ctx.lineWidth=(l.width||3)*(pass?0.45:2.1);
    ctx.lineCap='round';
    if(l.shapeFx){ // forma da skill no impacto/centro (caveira, martelo, olho...)
      if(pass===0){const c0=S(l);drawProjectileShape(ctx,c0.x,c0.y,l.ang||0,
        Object.assign({},vfx,{size:(vfx.size||1)*(l.scale||1.6)}),t-(l.born||0),
        l.glow||(c=>_blankGlow()));}
    }else if(l.cone){ // cone canalizado (Blight/Tendrils): cunha + tentáculos
      const c=S(l),x=c.x,y=c.y;
      ctx.globalAlpha=alpha*(pass?0.10:0.22);
      ctx.beginPath();ctx.moveTo(x,y);
      for(let i=0;i<=12;i++){const q=gp(c,l.ang-l.arcHalf+2*l.arcHalf*i/12,l.r);ctx.lineTo(q.x,q.y);}
      ctx.closePath();ctx.fill();
      ctx.globalAlpha=alpha*(pass?0.5:0.85);
      for(let i=0;i<5;i++){const a=l.ang-l.arcHalf+(2*l.arcHalf)*(i/4);
        ctx.beginPath();
        const q=gp(c,a,l.r);
        if(vfx.beam==='tendril')jagged(ctx,x,y,q.x,q.y,10,(l.seed||1)+i);
        else{ctx.moveTo(x,y);ctx.lineTo(q.x,q.y);}
        ctx.stroke();}
    }else if(l.nova){
      const c=S(l),x=c.x,y=c.y,r=l.r,style=vfx.nova;
      if(style==='spikes'||style==='blades'){
        const n=style==='blades'?14:10;
        for(let i=0;i<n;i++){const a=i/n*6.283+(style==='blades'?t*3:0);
          ctx.beginPath();
          const q1=gp(c,a,r*0.55),q2=gp(c,a+0.09,r),q3=gp(c,a+0.2,r*0.55);
          ctx.moveTo(q1.x,q1.y);ctx.lineTo(q2.x,q2.y);ctx.lineTo(q3.x,q3.y);
          ctx.closePath();ctx.globalAlpha=alpha*(pass?0.35:0.6);ctx.fill();}
        ctx.globalAlpha=alpha*(pass?0.5:0.85);
      }else if(style==='flame'||style==='frost'||style==='poison'||style==='blood'||style==='void'){
        ctx.beginPath();ctx.ellipse(x,y,r,r/2,0,0,6.29);ctx.stroke();
        ctx.globalAlpha=alpha*(pass?0.18:0.3);
        ctx.beginPath();ctx.ellipse(x,y,r*0.82,r*0.41,0,0,6.29);ctx.fill();
        ctx.globalAlpha=alpha*(pass?0.5:0.85);
        const n=12;
        for(let i=0;i<n;i++){const a=i/n*6.283+Math.sin(t*4+i)*0.08;
          ctx.beginPath();
          const q1=gp(c,a,r*0.86),q2=gp(c,a,r*1.08);
          ctx.moveTo(q1.x,q1.y);ctx.lineTo(q2.x,q2.y);ctx.stroke();}
      }else if(style==='shock'){
        ctx.beginPath();
        for(let i=0;i<=28;i++){const a=i/28*6.283;
          const rr=r*(1+Math.sin(i*3.7+t*22)*0.07),q=gp(c,a,rr);
          i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y);}
        ctx.stroke();
      }else if(style==='holy'){
        ctx.beginPath();ctx.ellipse(x,y,r,r/2,0,0,6.29);ctx.stroke();
        ctx.beginPath();ctx.ellipse(x,y,r*0.5,r*0.36,0,0,6.29);ctx.stroke();
        for(let i=0;i<8;i++){const a=i/8*6.283+t*0.8;
          const q1=gp(c,a,r*0.5),q2=gp(c,a,r);
          ctx.beginPath();ctx.moveTo(q1.x,q1.y);ctx.lineTo(q2.x,q2.y);ctx.stroke();}
      }else{ctx.beginPath();ctx.ellipse(x,y,r,r/2,0,0,6.29);ctx.stroke();
        ctx.globalAlpha=alpha*(pass?0.3:0.5);
        ctx.beginPath();ctx.ellipse(x,y,r*0.78,r*0.39,0,0,6.29);ctx.stroke();
        ctx.globalAlpha=alpha*(pass?0.5:0.85);}
    }else if(l.arc){
      const c=S(l),x=c.x,y=c.y,r=l.r,style=vfx.arc;
      if(style==='slam'){
        ctx.beginPath();ctx.ellipse(x,y,r*0.92,r*0.5,0,0,6.29);ctx.stroke();
        for(let i=0;i<7;i++){const a=l.ang+(i-3)*0.34;
          const q1=gp(c,a,r*0.25),q2=gp(c,a,r);
          ctx.beginPath();ctx.moveTo(q1.x,q1.y);ctx.lineTo(q2.x,q2.y);ctx.stroke();}
      }else if(style==='spin'){
        for(let k=0;k<3;k++){ctx.beginPath();
          for(let i=0;i<=16;i++){const q=gp(c,t*9+k*2.1+3.6*i/16,r*(0.72+k*0.16));
            i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y);}ctx.stroke();}
      }else if(style==='claw'||style==='whip'){
        const n=style==='claw'?3:1;
        for(let k=0;k<n;k++){ctx.beginPath();
          for(let i=0;i<=16;i++){const q=gp(c,l.ang-1.15+k*0.16+2.3*i/16,r*(0.82+k*0.1));
            i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y);}ctx.stroke();}
      }else if(style==='hammer'||style==='fist'||style==='shield'){
        ctx.beginPath();
        for(let i=0;i<=16;i++){const q=gp(c,l.ang-0.85+1.7*i/16,r);
          i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y);}ctx.stroke();
        const hq=gp(c,l.ang,r),hx=hq.x,hy=hq.y;
        ctx.beginPath();ctx.arc(hx,hy,13,0,6.29);
        ctx.globalAlpha=alpha*(pass?0.4:0.65);ctx.fill();
        ctx.globalAlpha=alpha*(pass?0.5:0.85);
      }else{ // slash: crescente com ponta
        ctx.beginPath();
        for(let i=0;i<=16;i++){const q=gp(c,l.ang-1.25+2.5*i/16,r);
          i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y);}ctx.stroke();
        ctx.globalAlpha=alpha*(pass?0.3:0.5);
        ctx.beginPath();
        for(let i=0;i<=16;i++){const q=gp(c,l.ang-1.05+2.1*i/16,r*0.8);
          i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y);}ctx.stroke();
        ctx.globalAlpha=alpha*(pass?0.5:0.85);}
    }else{
      const b1=S({x:l.x1,y:l.y1}),b2=S({x:l.x2,y:l.y2}),x1=b1.x,y1=b1.y,x2=b2.x,y2=b2.y,style=vfx.beam;
      ctx.beginPath();
      if(style==='lightning')jagged(ctx,x1,y1,x2,y2,13,l.seed||1);
      else if(style==='tendril'){const mx=(x1+x2)/2,my=(y1+y2)/2;
        const dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy)||1;
        ctx.moveTo(x1,y1);
        ctx.quadraticCurveTo(mx-dy/d*34*Math.sin(t*7+(l.seed||0)),my+dx/d*34*Math.sin(t*7+(l.seed||0)),x2,y2);}
      else if(style==='drain'){jagged(ctx,x1,y1,x2,y2,6,(l.seed||1)+t*2);}
      else{ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);} // ray / lance
      ctx.stroke();
      if(style==='lance'){ctx.beginPath();ctx.arc(x2,y2,9,0,6.29);ctx.fill();}
    }
  }
  ctx.restore();
}

/* ---------- zona no chão com estilo ---------- */
export function drawZoneFx(ctx,z,S,t){
  const vfx=z.vfx||{c1:z.color,c2:'#fff',zone:'pool'};
  const c=S(z),x=c.x,y=c.y,r=z.r;
  ctx.save();
  ctx.globalAlpha=0.16;ctx.fillStyle=vfx.c1;
  ctx.beginPath();ctx.ellipse(x,y,r,r*0.5,0,0,6.29);ctx.fill();
  ctx.globalCompositeOperation='lighter';
  ctx.strokeStyle=vfx.c1;ctx.fillStyle=vfx.c1;ctx.lineWidth=2;
  const style=vfx.zone;
  if(style==='none'){ctx.globalAlpha=0.10;ctx.beginPath();ctx.ellipse(x,y,r,r*0.5,0,0,6.29);ctx.stroke();
  }else if(style==='storm'){
    ctx.globalAlpha=0.5;ctx.beginPath();ctx.ellipse(x,y,r,r*0.5,0,0,6.29);ctx.stroke();
    for(let i=0;i<3;i++){const a=t*2.4+i*2.1;
      ctx.globalAlpha=0.75;ctx.beginPath();
      jagged(ctx,x+Math.cos(a)*r*0.8,y+Math.sin(a)*r*0.4,x+Math.cos(a+0.7)*r*0.3,y+Math.sin(a+0.7)*r*0.22,7,i+t);
      ctx.stroke();}
  }else if(style==='frost'){
    ctx.globalAlpha=0.45;
    for(let i=0;i<9;i++){const a=i/9*6.283+t*0.25;
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r*0.5);ctx.stroke();}
    ctx.beginPath();ctx.ellipse(x,y,r*0.6,r*0.3,0,0,6.29);ctx.stroke();
  }else if(style==='poison'||style==='void'){
    for(let i=0;i<7;i++){const a=i*0.9+t*0.7,rr=r*(0.25+0.11*(i%4));
      ctx.globalAlpha=0.4;ctx.beginPath();
      ctx.arc(x+Math.cos(a)*rr,y+Math.sin(a)*rr*0.7,7+4*Math.sin(t*3+i*2),0,6.29);ctx.fill();}
    ctx.globalAlpha=0.5;ctx.beginPath();ctx.ellipse(x,y,r,r*0.5,0,0,6.29);ctx.stroke();
  }else if(style==='holy'){
    ctx.globalAlpha=0.55;ctx.beginPath();ctx.ellipse(x,y,r,r*0.5,0,0,6.29);ctx.stroke();
    ctx.beginPath();ctx.ellipse(x,y,r*0.66,r*0.33,0,0,6.29);ctx.stroke();
    for(let i=0;i<8;i++){const a=i/8*6.283-t*0.6;
      ctx.beginPath();ctx.moveTo(x+Math.cos(a)*r*0.66,y+Math.sin(a)*r*0.33);
      ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r*0.5);ctx.stroke();}
  }else if(style==='flame'){
    ctx.globalAlpha=0.55;ctx.beginPath();ctx.ellipse(x,y,r,r*0.5,0,0,6.29);ctx.stroke();
    for(let i=0;i<11;i++){const a=i/11*6.283,rr=r*(0.35+0.5*((i*37)%10)/10);
      const fx=x+Math.cos(a)*rr,fy=y+Math.sin(a)*rr*0.5,h=16+9*Math.sin(t*9+i*2.3);
      ctx.globalAlpha=0.7;ctx.beginPath();ctx.moveTo(fx-6,fy);
      ctx.quadraticCurveTo(fx,fy-h,fx+6,fy);ctx.closePath();ctx.fill();}
  }else if(style==='magma'){
    ctx.globalAlpha=0.65;
    for(let i=0;i<6;i++){const a=i*1.05+t*0.15;
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.lineTo(x+Math.cos(a)*r*0.55,y+Math.sin(a)*r*0.4);
      ctx.lineTo(x+Math.cos(a+0.4)*r,y+Math.sin(a+0.4)*r*0.5);ctx.stroke();}
    ctx.globalAlpha=0.5;ctx.beginPath();ctx.ellipse(x,y,r,r*0.5,0,0,6.29);ctx.stroke();
  }else if(style==='blades'){
    ctx.globalAlpha=0.55;
    for(let i=0;i<10;i++){const a=i/10*6.283+t*2.2;
      const bx=x+Math.cos(a)*r*0.8,by=y+Math.sin(a)*r*0.4;
      ctx.beginPath();ctx.moveTo(bx,by);
      ctx.lineTo(bx+Math.cos(a+1.2)*17,by+Math.sin(a+1.2)*17);ctx.stroke();}
    ctx.beginPath();ctx.ellipse(x,y,r,r*0.5,0,0,6.29);ctx.stroke();
  }else{ // pool
    ctx.globalAlpha=0.5;ctx.beginPath();ctx.ellipse(x,y,r,r*0.5,0,0,6.29);ctx.stroke();
    for(let i=0;i<5;i++){const a=i*1.26+t*1.6;
      ctx.globalAlpha=0.65;ctx.beginPath();
      ctx.arc(x+Math.cos(a)*r*0.55,y+Math.sin(a)*r*0.4,4.5,0,6.29);ctx.fill();}
  }
  ctx.restore();
}
