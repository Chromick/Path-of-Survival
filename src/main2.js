/* ---------- Árvore de passivas EXATA do patch 3.30 (Path of Building) ---------- */
const TREE_NODES={},TREE_EDGES=TREE_DATA.edges,TREE_STARTS=TREE_DATA.starts;
for(const id in TREE_DATA.nodes){
  const[x,y,kind,name,effect]=TREE_DATA.nodes[id];
  const attr=/Strength/.test(effect)?'str':/Dexterity/.test(effect)?'dex':/Intelligence/.test(effect)?'int':null;
  const region=x<-260&&y>80?'str':x>260?'dex':y<-200?'int':'center';
  TREE_NODES[id]={id,x,y,kind,name:kind==='start'?name+' (início)':name,effect,attr,region,adj:[]};
}
for(const[a,b]of TREE_EDGES){if(TREE_NODES[a]&&TREE_NODES[b]){TREE_NODES[a].adj.push(b);TREE_NODES[b].adj.push(a);}}
function canAllocate(ch,id){
  const n=TREE_NODES[id];if(!n||n.kind==='start')return false;
  if(ch.passives.includes(id))return false;
  if(ch.passives.length>=ch.points)return false;
  const start=TREE_STARTS[ch.cls];
  return n.adj.includes(start)||n.adj.some(a=>ch.passives.includes(a));
}

/* ---------- UI ---------- */
let mode='menu'; // menu|creation|hideout|loadout|tree|playing|levelup|dead|carry|paused
let ui={tab:'Currency',selItem:null,selWhere:null,selCurrency:null,search:'',gemSearch:'',
  createCls:'Witch',createAsc:'Necromancer',createName:'',tier:1,msg:'',treeSel:null,showAllCurr:false,selGem:null,dragGem:null};
let treeView={x:0,y:0,scale:0.8,drag:null,centeredFor:null};
function showScreen(html){const s=$('screen');if(!s.classList.contains('menu-bg'))s.className='screen';s.innerHTML=html;s.classList.remove('hidden');s.scrollTop=0;
  $('hud').style.display='none';$('dashbtn').style.display='none';}
function hideScreen(){$('screen').classList.add('hidden');}
function backBtn(){return '<button class="btn smallbtn" data-act="menu">← Voltar</button>';}
function charSummary(ch){const b=bonuses(ch);const xp=xpProgress(ch);ch.level=xp.level;
  return esc(ch.name)+' · '+ch.cls+(ch.asc?' ('+ch.asc+' · '+ch.ascPoints+'/8 pts)':' · ascendência no nível '+ASC_LEVELS[0])+' nível '+ch.level+(ch.level>=MAX_LEVEL?' (MÁXIMO)':'')+
  '<br><span class="small">XP '+xp.into.toLocaleString('pt-BR')+' / '+xp.span.toLocaleString('pt-BR')+' ('+xp.pct+'%)</span>'+
  '<br><span class="small">For '+Math.round(b.str)+' · Des '+Math.round(b.dex)+' · Int '+Math.round(b.int)+
  ' · recorde '+fmtT(ch.best)+' · '+ch.runs+' runs · tier desbloqueado '+ch.tierUnlocked+'</span>';}


/* ---------- Conta / login (local + Google opcional) ---------- */
const GOOGLE_CLIENT_ID=''; // cole aqui o Client ID do Google Cloud pra ativar o login com Google
let session=null;try{session=JSON.parse(localStorage.getItem('pos-session'));}catch(e){}
function hashPass(str){let h=5381;for(let i=0;i<str.length;i++)h=((h<<5)+h+str.charCodeAt(i))>>>0;return 'h'+h.toString(36);}
function accounts(){try{return JSON.parse(localStorage.getItem('pos-accounts'))||{};}catch(e){return{};}}
function saveAccounts(a){localStorage.setItem('pos-accounts',JSON.stringify(a));}
function setSession(sess,remember){
  session=sess;
  if(remember)localStorage.setItem('pos-session',JSON.stringify(sess));
  else localStorage.removeItem('pos-session');
  SAVE_KEY=sess&&sess.email?'pos-save-'+sess.email:'path-of-survival-v1';
  if(sess&&sess.email&&!localStorage.getItem(SAVE_KEY)&&localStorage.getItem('path-of-survival-v1'))
    localStorage.setItem(SAVE_KEY,localStorage.getItem('path-of-survival-v1')); // migra o save antigo pra conta
  loadSave();
}
let loginMode='login';
function renderLogin(msg){
  mode='login';
  const s=$('screen');s.className='poe poe-login';
  $('hud').style.display='none';$('dashbtn').style.display='none';
  const saved=session&&session.email?session.email:'';
  s.innerHTML=
   '<div class="poe-flags">🇬🇧 🇧🇷 🇪🇸 🇩🇪</div>'
  +'<img class="poe-logo" src="assets/logo.webp" alt="Path of Survivor">'
  +'<div class="loginpanel"><div class="cols"><div class="fields">'
  +'<div class="lrow"><label>Email</label><input id="lemail" type="text" autocomplete="username" value="'+esc(saved)+'" placeholder="seu@email.com"></div>'
  +'<div class="lrow"><label>Senha</label><input id="lpass" type="password" autocomplete="current-password" placeholder="'+(loginMode==='create'?'crie uma senha':'sua senha')+'"></div>'
  +'<div class="lrow"><label>Gateway</label><select id="lgateway"><option>São Paulo (BR)</option><option>Frankfurt (EU)</option><option>Washington (US)</option></select></div>'
  +'<label class="savecheck"><input type="checkbox" id="lsave" checked> Salvar login neste navegador</label>'
  +'<button class="googlebtn" data-act="googlelogin"><b>G</b>&nbsp; Entrar com Google</button>'
  +'</div><div class="sidebtns">'
  +(loginMode==='login'
    ?'<button class="poebtn big" data-act="dologin">Log In</button><button class="poebtn" data-act="logincreate">Create</button>'
    :'<button class="poebtn big" data-act="docreateaccount">Create</button><button class="poebtn" data-act="loginback">Log In</button>')
  +'<button class="poebtn" data-act="guestlogin">Convidado</button>'
  +'<button class="poebtn" data-act="credits">Credits</button>'
  +'<button class="poebtn" data-act="exitgame">Exit</button>'
  +'</div></div><div class="loginmsg">'+esc(msg||'')+'</div></div>'
  +'<div class="poe-version">Path of Survivor · v0.7 · dados do PoE patch 3.30 · arte de fã, sem afiliação com a GGG</div>';
  const pass=$('lpass');if(pass)pass.addEventListener('keydown',e=>{if(e.key==='Enter')doLogin(loginMode==='create');});
}
function doLogin(create){
  const email=($('lemail').value||'').trim().toLowerCase(),pass=$('lpass').value||'';
  const remember=$('lsave').checked;
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return renderLogin('Digite um email válido, exilado.');
  if(pass.length<4)return renderLogin('A senha precisa de pelo menos 4 caracteres.');
  const accs=accounts();
  if(create){
    if(accs[email])return renderLogin('Essa conta já existe. Use Log In.');
    accs[email]={pass:hashPass(pass),created:Date.now()};saveAccounts(accs);
    setSession({email,provider:'local'},remember);renderSelect();
  }else{
    if(!accs[email])return renderLogin('Conta não encontrada. Clique em Create pra criar a sua.');
    if(accs[email].pass!==hashPass(pass))return renderLogin('Senha incorreta.');
    setSession({email,provider:'local'},remember);renderSelect();
  }
}
function googleLogin(){
  if(!GOOGLE_CLIENT_ID)return renderLogin('Login com Google quase pronto: falta o Client ID do Google Cloud (grátis). Por enquanto use email/senha ou Convidado.');
  const go=()=>{
    google.accounts.id.initialize({client_id:GOOGLE_CLIENT_ID,callback:r=>{
      try{const payload=JSON.parse(atob(r.credential.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));
        setSession({email:payload.email,name:payload.name,provider:'google'},true);renderSelect();
      }catch(e){renderLogin('Não consegui validar o login do Google.');}}});
    google.accounts.id.prompt();
  };
  if(window.google&&google.accounts)return go();
  const sc=document.createElement('script');sc.src='https://accounts.google.com/gsi/client';sc.onload=go;
  sc.onerror=()=>renderLogin('Não carregou o login do Google.');document.head.appendChild(sc);
}
function renderSelect(){
  mode='select';
  const s=$('screen');s.className='poe poe-login';
  $('hud').style.display='none';$('dashbtn').style.display='none';
  let h='<img class="poe-logo" src="assets/logo.webp" alt="Path of Survivor" style="width:min(340px,80vw)">'
    +'<div class="selectpanel"><h3 style="letter-spacing:.24em;text-align:center;margin-bottom:13px">SELECIONE SEU EXILADO</h3>';
  if(session)h+='<p class="small" style="text-align:center;margin-bottom:11px">'+esc(session.name||session.email||'Convidado')+'</p>';
  if(!save.characters.length)h+='<p class="sub" style="text-align:center">Nenhum personagem ainda. Crie seu primeiro exilado.</p>';
  for(const c of save.characters)
    h+='<button class="charrow'+(save.currentId===c.id?' sel':'')+'" data-act="selchar" data-id="'+c.id+'"><span>'+CLASS_ICON[c.cls]+' <b>'+esc(c.name)+'</b></span><span class="small">'+c.cls+(c.asc?' · '+esc(c.asc):'')+' · nível '+c.level+'</span></button>';
  h+='<div class="row" style="margin-top:13px"><button class="poebtn big" data-act="playchar">Play</button>'
    +'<button class="poebtn" data-act="creation">Create</button>'
    +'<button class="poebtn" data-act="logout">Log Out</button></div>'
    +(ui.msg?'<div class="loginmsg">'+esc(ui.msg)+'</div>':'')+'</div>'
    +'<div class="poe-version">Path of Survivor · v0.5</div>';
  s.innerHTML=h;
}
const CLASS_LORE={
 Templar:['Você jurou, corpo e alma, servir à Ordem. Por anos construiu sua vida sobre a fé — até parti-la com um único golpe.',
  'E existe perda maior que essa? Perder a fé quando ela é tudo o que resta?',
  'Você já foi o escolhido de Deus. Agora é o escolhido da horda. Um sobrevivente.'],
 Duelist:['Você lutou por ouro, por glória e pelo rugido da arena. Um duelo de honra custou tudo.',
  'A espada que um dia ergueu multidões agora só precisa mantê-lo vivo.',
  'Sem plateia, sem prêmio. Só você, sua lâmina e a próxima onda.'],
 Marauder:['Nascido nas montanhas, forjado pela guerra. Seu povo caiu, sua força ficou.',
  'Cada golpe carrega o peso dos que não sobreviveram.',
  'A horda que se cuide: o bárbaro não recua.'],
 Scion:['Nobreza, berço de ouro e um crime que ninguém perdoou. Você perdeu tudo — menos a vontade.',
  'Força, destreza e inteligência em equilíbrio: nenhum caminho lhe é fechado.',
  'A herdeira caída vai escrever o próprio destino, onda após onda.'],
 Ranger:['Você caçava nas florestas livres, até a lei dos homens lhe tirar a liberdade.',
  'Olhos de falcão, pés leves e uma flecha pra cada problema.',
  'A horda é grande. Suas flechas são mais rápidas.'],
 Shadow:['Assassino contratado, sombra entre sombras. Um contrato errado e o exílio foi o menor dos preços.',
  'Você não enfrenta a horda de frente. Você a desmonta, um corte de cada vez.',
  'Quando perceberem, já será tarde.'],
 Witch:['Eles temiam seu dom e chamaram de bruxaria. Você chamou de poder.',
  'Os mortos ouvem seu chamado — e eles não cansam, não temem, não param.',
  'Que a horda venha. Seu exército está esperando.']};
const CLASS_ZONES=[['Templar',8.5,10],['Duelist',17.5,9],['Marauder',27,10],['Scion',36.5,10.5],['Ranger',47,9],['Shadow',55.5,9.5],['Witch',63.5,9.5]];

function renderMenu(){
  mode='menu';const ch=cur();$('screen').className='screen menu-bg';
  let h='<img class="menu-logo" src="assets/logo.webp" alt="Path of Survivor">';
  h+='<p class="sub">Sobreviva à horda. Equipamento e baú são permanentes —<br>no fim da run, leve <b style="color:#f3d27a">1 gema ativa</b> pra próxima. Comece com no máximo <b style="color:#f3d27a">3 ativas</b> já soquetadas no equipamento.</p>';
  if(!save.characters.length){
    h+='<button class="btn" data-act="creation">✦ Criar personagem</button>';
  }else{
    if(ch){
      h+='<p class="sub">'+charSummary(ch)+'</p>';
      h+='<div class="row"><span class="small">Tier da run:</span>';
      for(let t=1;t<=Math.max(1,ch.tierUnlocked);t++)
        h+='<button class="btn smallbtn" data-act="tier" data-id="'+t+'" style="'+(ui.tier===t?'border-color:#fff':'opacity:.65')+'">Tier '+t+'</button>';
      h+='</div><button class="btn" data-act="start">▶ &nbsp;ENTRAR NA HORDA</button>';
      h+='<div class="row"><button class="btn smallbtn" data-act="hideout">🧰 Baú e inventário</button>'+
         '<button class="btn smallbtn" data-act="loadout">💎 Gemas iniciais ('+ch.loadout.length+'/3)</button>'+
         '<button class="btn smallbtn" data-act="ascension">🏛️ '+(ch.asc?ch.asc+' ('+ch.ascPoints+'/8)':ch.level>=ASC_LEVELS[0]?'Escolher ascendência!':'Ascendência (nível '+ASC_LEVELS[0]+')')+'</button>'+
         '<button class="btn smallbtn" data-act="tree">🌳 Árvore de passivas ('+(ch.points-ch.passives.length)+' pts)</button></div>';
    }
    h+='<div class="row" style="margin-top:14px">';
    for(const c of save.characters)
      h+='<button class="charcard'+(ch&&c.id===ch.id?' sel':'')+'" data-act="selchar" data-id="'+c.id+'"><span class="icon">'+CLASS_ICON[c.cls]+'</span><b>'+esc(c.name)+'</b><br>'+c.cls+(c.asc?' · '+esc(c.asc):'')+'<br><span class="small">nível '+c.level+' · recorde '+fmtT(c.best)+'</span></button>';
    h+='<button class="charcard" data-act="creation"><span class="icon">＋</span><b>Novo personagem</b><br><span class="small">7 classes · 21 ascendências</span></button></div>';
  }
  h+='<div class="row" style="margin-top:16px"><button class="btn smallbtn" data-act="select">👥 Trocar personagem</button><button class="btn smallbtn" data-act="savetransfer">💾 Exportar / importar save</button><button class="btn smallbtn" data-act="options">⚙️ Opções</button><button class="btn smallbtn" data-act="logout">🚪 Sair da conta</button></div>';
  if(ui.msg)h+='<p class="sub" style="color:#f3d27a">'+esc(ui.msg)+'</p>';
  h+='<p class="small" style="margin-top:20px">'+PATCH_INFO+'<br>'+ACTIVES.length+' gemas ativas · '+SUPPORTS.length+' suportes · '+CURRENCIES.length+' currencies · '+NOTABLES.length+' notables · '+KEYSTONES.length+' keystones</p>';
  showScreen(h);
}
function renderCreation(){
  mode='creation';
  const s=$('screen');s.className='poe poe-creation';
  $('hud').style.display='none';$('dashbtn').style.display='none';
  const c=CLASS_MAP[ui.createCls];
  let h='<div class="creation-top"><div class="creation-title"><span class="plaque">CRIAÇÃO</span></div></div>';
  for(const[name,left,width]of CLASS_ZONES)
    h+='<button class="classzone'+(ui.createCls===name?' sel':'')+'" data-act="createcls" data-id="'+name+'" data-name="'+name.toUpperCase()+'" title="'+name+'" style="left:'+left+'%;width:'+width+'%"></button>';
  h+='<div class="lore">'+classIconHTML(ui.createCls,null,72)+'<h3>'+ui.createCls+'</h3>'
    +CLASS_LORE[ui.createCls].map(t=>'<p>'+t+'</p>').join('')
    +'<p class="small">For '+c.startStats.str+' · Des '+c.startStats.dex+' · Int '+c.startStats.int+'<br>Gema inicial: '+STARTER_GEM[ui.createCls]
    +'<br>Ascendência no nível 33</p></div>';
  h+='<div class="creation-bottom"><div class="ask">'+ui.createCls+', insira seu nome. Mude sua classe clicando em outro exilado.</div>'
    +'<span class="liga">LIGA&nbsp;&nbsp;STANDARD</span><span class="liga">NOME</span>'
    +'<input type="text" id="charname" placeholder="Nome do personagem" maxlength="24" value="'+esc(ui.createName)+'">'
    +'<button class="poebtn big" data-act="select">VOLTAR</button>'
    +'<button class="poebtn big" data-act="docreate">OK</button></div>';
  s.innerHTML=h;
  const inp=$('charname');if(inp)inp.addEventListener('input',e=>ui.createName=e.target.value);
}


/* ---------- Opções estilo PoE ---------- */
let settings={clock:true,hints:true,xpbar:true,shake:true};
try{Object.assign(settings,JSON.parse(localStorage.getItem('pos-settings'))||{});}catch(e){}
let optTab='UI';
function renderOptions(){
  mode='options';$('screen').className='screen menu-bg';
  const rows={
    'Gráficos':[['shake','Tremor de tela ao tomar dano'],['xpbar','Barra de XP na base da tela']],
    'Jogo':[['hints','Dicas de controle na tela']],
    'UI':[['clock','Exibir relógio da run'],['hints','Dicas de controle'],['xpbar','Barra de XP']],
    'Som':[],
    'Atalhos':[],
    'Notificações':[['hints','Avisos de gema e saque']]};
  let h='<div class="optpanel"><div class="opttitle">OPÇÕES</div><div class="opttabs">';
  for(const t of Object.keys(rows))h+='<button class="opttab'+(optTab===t?' sel':'')+'" data-act="opttab" data-id="'+t+'">'+t+'</button>';
  h+='</div><div class="optbody"><h3 style="letter-spacing:.2em;margin-bottom:8px">'+optTab.toUpperCase()+'</h3>';
  if(optTab==='Atalhos'){
    h+=[['Mover','WASD / setas / joystick'],['Dash','Espaço / Shift'],['Frascos','1 a 5'],['Inventário na run','I'],['Pausa','P / Esc'],['Portal (banca 75%)','V']]
      .map(r=>'<div class="optrow"><span>'+r[0]+'</span><b style="color:#f3d9a4">'+r[1]+'</b></div>').join('');
  }else if(optTab==='Som'){
    h+='<p class="sub">O jogo ainda não tem trilha nem efeitos — quando tiver, os volumes moram aqui.</p>';
  }else{
    h+='<div class="optrow"><span>Idioma</span><b style="color:#f3d9a4">Português (Brasil)</b></div>';
    for(const[key,label]of rows[optTab])
      h+='<div class="optrow"><span>'+label+'</span><button class="opttoggle'+(settings[key]?'':' off')+'" data-act="opttoggle" data-id="'+key+'">✓</button></div>';
  }
  h+='</div><div class="optfoot"><button class="poebtn big" data-act="optsave">Salvar</button>'+
     '<button class="poebtn big" data-act="menu">Fechar</button></div></div>';
  showScreen(h);
}

function renderAscension(){
  mode='ascension';const ch=cur();if(!ch)return renderMenu();
  ch.level=charLevelOf(ch);ch.ascPoints=ascPointsForLevel(ch.level);
  const next=nextAscLevel(ch.level);
  let h='<h2>🏛️ ASCENDÊNCIA</h2>';
  if(ui.msg)h+='<p class="sub" style="color:#f3d27a">'+esc(ui.msg)+'</p>';
  h+='<p class="sub">'+esc(ch.name)+' · '+ch.cls+' nível '+ch.level+' · <b style="color:#f3d27a">'+ch.ascPoints+'/8 pontos</b> de ascendência<br>'+
     'Como no PoE: 2 pontos em cada labirinto — níveis <b>33 · 55 · 68 · 75</b>'+
     (next?' · próximo desbloqueio no nível <b style="color:#f3d27a">'+next+'</b>':' · todos liberados')+'</p>';
  if(ch.level<ASC_LEVELS[0]){
    h+='<p class="sub">🔒 Ainda não. Chegue ao <b style="color:#f3d27a">nível 33</b> pra escolher sua especialização. Até lá, conheça os caminhos do '+ch.cls+':</p><div id="cards">';
    for(const a of CLASS_MAP[ch.cls].ascendancies)
      h+='<div class="card" style="opacity:.7"><span class="icon">🔒</span><span class="tag">nível 33</span><h3>'+esc(a.name)+'</h3><p>'+esc(a.theme)+'</p></div>';
    h+='</div>';
  }else{
    h+='<p class="sub">'+(ch.asc?'Sua especialização atual é <b style="color:#f3d27a">'+esc(ch.asc)+'</b>. Trocar é grátis por enquanto.':'Chegou a hora: <b style="color:#f3d27a">escolha sua especialização</b>.')+'</p><div id="cards">';
    for(const a of CLASS_MAP[ch.cls].ascendancies)
      h+='<button class="card" data-act="chooseasc" data-id="'+esc(a.name)+'" style="'+(ch.asc===a.name?'border-color:#f3d27a':'')+'"><span class="icon">'+(ch.asc===a.name?'★':'🏛️')+'</span><span class="tag">'+ch.ascPoints+' pontos</span><h3>'+esc(a.name)+'</h3><p>'+esc(a.theme)+'</p></button>';
    h+='</div>';
  }
  h+='<div>'+backBtn()+'</div>';
  showScreen(h);
}

/* ----- Baú + inventário ----- */
const TAB_CATS={'Currency':['basic','shard','endgame','tainted','harbinger','heist','sentinel','bestiary','kalandra'],
  'Essence':['essence'],'Delve':['delve'],'Blight':['blight'],'Ultimatum':['ultimatum'],'Delirium':['delirium'],
  'Fragment':['legion','breach','incursion','ritual','expedition','settlers']};
function findItem(id){
  const ch=cur();if(!ch)return null;
  for(const slot in ch.gear)if(ch.gear[slot]&&ch.gear[slot].id===id)return{item:ch.gear[slot],where:'gear:'+slot};
  let it=ch.inventory.find(i=>i.id===id);if(it)return{item:it,where:'inventory'};
  it=save.shared.stashItems.find(i=>i.id===id);if(it)return{item:it,where:'stash'};
  return null;
}
function tabContentHTML(){
  const ch=cur();const tab=ui.tab;let h='';
  if(tab==='Premium'||tab==='Premium Quad'){
    h+='<p class="small" style="text-align:left;margin-bottom:7px">'+(tab==='Premium Quad'?'Aba quad: grade gigante pra guardar tudo.':'Aba premium comum.')+' Clique num item pra selecionar; use os botões ao lado pra mover.</p><div class="grid">';
    const cells=tab==='Premium Quad'?96:60;
    for(let i=0;i<cells;i++){const it=save.shared.stashItems[i];
      h+=it?'<div class="cell'+(ui.selItem===it.id?' sel':'')+'" data-act="selitem" data-id="'+it.id+'" title="'+esc(itemTitle(it))+'">'+SLOT_ICON[it.slot]+(it.sockets&&it.sockets.length?'<span class="minisock">'+it.sockets.map(c=>'<i style="border-color:'+({red:'#e04a3a',green:'#4ae06a',blue:'#4a9ae0',white:'#eee'}[c])+'"></i>').join('')+'</span>':'')+'</div>'
           :'<div class="cell"></div>';}
    return h+'</div>';
  }
  if(TAB_CATS[tab]){
    const cats=TAB_CATS[tab];
    const list=CURRENCIES.filter(c=>cats.includes(c[1])&&(ui.showAllCurr||curCount(c[0])>0)&&
      (!ui.search||c[0].toLowerCase().includes(ui.search.toLowerCase())));
    h+='<div class="row" style="justify-content:space-between;margin-bottom:7px"><input type="search" data-inp="search" placeholder="Buscar currency..." value="'+esc(ui.search)+'" style="flex:1;min-width:160px">'+
       '<button class="btn smallbtn" data-act="togglecurr" style="margin:0">'+(ui.showAllCurr?'Só as minhas':'Ver catálogo completo')+'</button></div>';
    h+='<div class="listbox">';
    if(!list.length)h+='<p class="small">Nada aqui ainda — currencies dropam na run. Veja o catálogo completo pra conhecer todas.</p>';
    for(const c of list){const n=curCount(c[0]);
      h+='<div class="listrow'+(ui.selCurrency===c[0]?' sel':'')+'" data-act="selcurr" data-id="'+esc(c[0])+'"><span><span class="currencyc">'+esc(c[0])+'</span> <span class="small">— '+esc(c[2])+'</span></span><span class="q">'+(n?'×'+n:'—')+'</span></div>';}
    return h+'</div>';
  }
  if(tab==='Map'){
    h+='<p class="small" style="text-align:left;margin-bottom:7px">Mapas dropam de chefes. Usar um mapa começa a run naquele tier (monstros mais fortes, loot melhor).</p><div class="listbox">';
    if(!save.shared.maps.length)h+='<p class="small">Sem mapas. Derrote um chefe na run.</p>';
    save.shared.maps.forEach((m,i)=>{h+='<div class="listrow"><span>🗺️ Mapa Tier '+m.tier+'</span><button class="btn smallbtn" style="margin:0" data-act="usemap" data-id="'+i+'">Abrir mapa</button></div>';});
    return h+'</div>';
  }
  if(tab==='Divination'){
    h+='<div class="listbox"><div class="listrow"><span>🎴 Carta do Destino</span><span class="q">×'+save.shared.cards+'</span></div>'+
       '<div class="listrow"><span><span class="currencyc">Stacked Deck</span> <span class="small">— abre uma carta</span></span><span class="q">×'+curCount('Stacked Deck')+'</span></div></div>'+
       '<div class="row"><button class="btn smallbtn" data-act="opencard">Virar uma carta</button></div>'+
       '<p class="small">Cartas viram recompensa aleatória: currency, mapa ou equipamento.</p>';
    return h;
  }
  if(tab==='Unique'){
    h+='<p class="small" style="text-align:left;margin-bottom:7px">Coleção de únicos já encontrados (todos liberados, sem pagar nada).</p><div class="listbox">';
    if(!save.shared.uniques.length)h+='<p class="small">Nenhum único ainda. Elites e chefes podem dropar.</p>';
    for(const u of save.shared.uniques)h+='<div class="listrow"><span class="unique">★ '+esc(u)+'</span></div>';
    return h+'</div>';
  }
  if(tab==='Gem'){
    const q=ui.gemSearch.toLowerCase();
    const acts=ACTIVES.filter(a=>!q||a[0].toLowerCase().includes(q)).slice(0,120);
    const sups=SUPPORTS.filter(s=>!q||s[0].toLowerCase().includes(q)).slice(0,120);
    h+='<input type="search" data-inp="gemsearch" placeholder="Buscar entre '+ACTIVES.length+' ativas e '+SUPPORTS.length+' suportes..." value="'+esc(ui.gemSearch)+'" style="width:100%;margin-bottom:7px">';
    h+='<div class="listbox"><p class="small" style="padding:4px 8px">ATIVAS ('+ACTIVES.length+') — ★ = já vista na run</p>';
    for(const a of acts)h+='<div class="listrow"><span><span class="gemc">'+(save.shared.gemsSeen[a[0]]?'★ ':'')+esc(a[0])+'</span> <span class="small">'+esc(a[1].split('|').join(', '))+'</span></span><span class="q">req '+a[2]+'</span></div>';
    h+='<p class="small" style="padding:8px 8px 4px">SUPORTES ('+SUPPORTS.length+')</p>';
    for(const s of sups)h+='<div class="listrow"><span><span class="socket sup-'+s[1]+'" style="width:13px;height:13px"></span> '+esc(s[0])+' <span class="small">'+s[3]+'</span></span><span class="q">req '+s[2]+'</span></div>';
    return h+'</div>';
  }
  if(tab==='Flask'){
    h+='<p class="small" style="text-align:left;margin-bottom:7px">Seus frascos equipados (teclas 1–5 na run; recarregam matando). Glassblower\'s Bauble no baú: ×'+curCount("Glassblower's Bauble")+'</p><div class="listbox">';
    ch.flasks.forEach((f,i)=>{h+='<div class="listrow"><span>'+f.icon+' '+esc(f.name)+'</span><span class="q">'+f.charges+'/'+f.max+' cargas</span></div>';});
    return h+'</div>';
  }
  if(tab==="Merchant's"){
    const prices=[['Scroll of Wisdom',1],['Orb of Transmutation',1],['Orb of Alteration',2],['Orb of Alchemy',3],['Orb of Fusing',4],["Jeweller's Orb",4],['Chromatic Orb',4],['Chaos Orb',10],['Regal Orb',8],['Vaal Orb',8]];
    h+='<p class="small" style="text-align:left;margin-bottom:7px">Loja do esconderijo. Seu Chaos: ×'+curCount('Chaos Orb')+'. Venda o item selecionado ou compre orbes básicos.</p><div class="listbox">';
    for(const[name,p]of prices)h+='<div class="listrow"><span><span class="currencyc">'+esc(name)+'</span> <span class="small">você tem ×'+curCount(name)+'</span></span><button class="btn smallbtn" style="margin:0" data-act="buy" data-id="'+esc(name)+'" data-price="'+p+'">'+p+' Chaos</button></div>';
    return h+'</div>';
  }
  return '<p class="small">Aba '+esc(tab)+'</p>';
}

function gemPanelHTML(ch){
  ch.gemBag=ch.gemBag||[];
  let h='<h3 style="margin-top:12px">💎 Gemas — arraste pro soquete do item</h3>'+
    '<p class="small">Arraste uma gema da bolsa pro soquete de uma peça (ou clique na gema e depois no soquete). '+
    'Como no PoE: gema só encaixa em <b>soquete da mesma cor</b> (vermelho=Força, verde=Destreza, azul=Inteligência, branco=qualquer). '+'Suporte só funciona <b>ligado</b> à ativa e na cor dele. Máximo 3 ativas; quality até '+GEM_QUALITY_MAX+'%.</p>';
  for(const piece of GROUP_PIECES){
    const it=ch.gear[piece];const lo=ch.loadout.find(g=>g.piece===piece);
    const links=it?Math.max(1,it.links||1):1;
    h+='<div class="sockrow"><span style="min-width:118px;text-align:left">'+SLOT_ICON[piece]+' '+SLOT_LABEL[piece]+
       '<br><span class="small">'+(it?esc(itemTitle(it))+' · '+links+' ligações':'vazio')+'</span></span>';
    if(lo)h+='<span class="sockdrop filled" draggable="true" data-kind="socket" data-name="'+esc(lo.active)+'" data-piece="'+piece+'" '+
       'ondragstart="gemDragStart(event,this)" ondragover="event.preventDefault()" ondrop="gemDrop(event,this)" '+
       'data-act="gemsocket" data-id="'+piece+'" title="'+esc(lo.active)+'">💎</span>'+
       '<span>'+esc(lo.active)+' <span class="small">nv.'+lo.level+(lo.quality?' · <span class="q-rare">quality '+lo.quality+'%</span>':'')+'</span></span>';
    else h+='<span class="sockdrop" data-kind="socket" data-piece="'+piece+'" ondragover="event.preventDefault()" '+
       'ondrop="gemDrop(event,this)" data-act="gemsocket" data-id="'+piece+'" title="soquete livre">·</span>'+
       '<span class="small">soquete livre</span>';
    for(let i=1;i<links;i++){const c=it&&it.sockets?it.sockets[i]:'white';
      h+='<span class="link"></span><span class="sockdrop" style="border-color:'+({red:'#e04a3a',green:'#4ae06a',blue:'#4a9ae0',white:'#eee'}[c]||'#8a743f')+'" title="soquete '+c+' de suporte (preenche na run, só gema da mesma cor)">◆</span>';}
    h+='<span class="small">ativa + '+(links-1)+' suporte(s)</span></div>';
  }
  h+='<div class="panel" style="background:rgba(0,0,0,.3);margin-top:8px" data-kind="bag" ondragover="event.preventDefault()" ondrop="gemDrop(event,this)">'+
     '<b>🎒 Bolsa de gemas</b> <span class="small">(arraste pra cá pra tirar do soquete)</span><br>';
  if(ch.gemBag.length)for(const g of ch.gemBag)
    h+='<span class="gemchip'+(ui.selGem===g.active?' sel':'')+'" draggable="true" data-kind="bag" data-name="'+esc(g.active)+'" '+
       'ondragstart="gemDragStart(event,this)" data-act="selgem" data-id="'+esc(g.active)+'">💎 '+esc(g.active)+
       ' <span class="small">nv.'+g.level+(g.quality?' · quality '+g.quality+'%':'')+'</span></span>';
  else h+='<span class="small">Vazia — termine uma run e leve 1 gema ativa que você pegou nela.</span>';
  h+='</div>';
  return h;
}
function assignGemToPiece(name,piece){
  const ch=cur();ch.gemBag=ch.gemBag||[];
  const bagIdx=ch.gemBag.findIndex(g=>g.active===name);
  const curLo=ch.loadout.find(g=>g.piece===piece);
  if(curLo&&curLo.active===name)return;
  if(bagIdx<0&&!ch.loadout.some(g=>g.active===name)){ui.msg='Gema não encontrada na bolsa.';return;}
  if(!curLo&&ch.loadout.length>=3&&bagIdx>=0){ui.msg='Já são 3 ativas soquetadas — tire uma antes.';return;}
  const pieceItem=ch.gear[piece];
  if(!pieceItem){ui.msg='Não há item equipado em '+SLOT_LABEL[piece]+' pra soquetar.';return;}
  if(!pieceAcceptsGem(pieceItem,name)){
    ui.msg=name+' é gema '+COLOR_PT[gemColor(name)]+' e '+itemTitle(pieceItem)+' não tem soquete dessa cor no grupo ligado ('+
      linkedSockets(pieceItem).join(', ')+'). Use um Chromatic Orb pra refazer as cores ou escolha outra peça.';
    return;}
  let gem;
  if(bagIdx>=0)gem=ch.gemBag.splice(bagIdx,1)[0];
  else{const i=ch.loadout.findIndex(g=>g.active===name);gem=ch.loadout.splice(i,1)[0];}
  if(curLo){ch.loadout.splice(ch.loadout.indexOf(curLo),1);addGemToBag(ch,curLo.active,curLo.level,curLo.quality);}
  ch.loadout.push({piece,active:gem.active,level:gem.level,quality:gem.quality||0});
  ui.selGem=null;ui.msg=gem.active+' soquetada em '+SLOT_LABEL[piece]+' ('+ch.loadout.length+'/3 ativas).';
  persist();
}
function unequipGem(name){
  const ch=cur();const i=ch.loadout.findIndex(g=>g.active===name);
  if(i<0)return;
  if(ch.loadout.length<=1){ui.msg='Você precisa de pelo menos 1 ativa soquetada.';return;}
  const g=ch.loadout.splice(i,1)[0];addGemToBag(ch,g.active,g.level,g.quality);
  ui.selGem=null;ui.msg=g.active+' voltou pra bolsa de gemas.';persist();
}
function gemDragStart(ev,el){
  ui.dragGem={kind:el.dataset.kind,name:el.dataset.name,piece:el.dataset.piece};
  if(ev.dataTransfer){ev.dataTransfer.setData('text/plain',el.dataset.name||'');ev.dataTransfer.effectAllowed='move';}
}
function gemDrop(ev,el){
  ev.preventDefault();ev.stopPropagation();
  const d=ui.dragGem;ui.dragGem=null;if(!d||!d.name)return;
  if(el.dataset.kind==='bag')unequipGem(d.name);
  else if(el.dataset.piece)assignGemToPiece(d.name,el.dataset.piece);
  renderHideout();
}

function renderHideout(){
  mode='hideout';const ch=cur();if(!ch)return renderMenu();
  const sel=ui.selItem?findItem(ui.selItem):null;
  let h='<h2>ESCONDERIJO — BAÚ E INVENTÁRIO</h2>';
  if(ui.msg)h+='<p class="sub" style="color:#f3d27a">'+esc(ui.msg)+'</p>';
  h+='<div class="hideout"><div class="panel stashbox"><h3>🧰 Baú <span class="small">(todas as tabs especiais liberadas)</span></h3><div class="tabs" style="margin-top:9px">';
  for(const t of STASH_TABS)h+='<button class="tab'+(ui.tab===t[0]?' sel':'')+'" data-act="tab" data-id="'+esc(t[0])+'" title="'+esc(t[1])+'">'+esc(t[0])+'</button>';
  h+='</div>'+tabContentHTML()+'</div>';
  // inventário + boneco
  h+='<div class="panel invbox"><div class="invhead"><span class="invtab">INVENTÁRIO</span><span class="plaque" style="font-size:15px">INVENTÁRIO</span><span class="invtab">COSMÉTICOS</span></div>'+
     '<p class="small" style="text-align:center">'+classIconHTML(ch.cls,ch.asc,40)+' '+esc(ch.name)+' · '+ch.cls+' nível '+ch.level+'</p><div class="doll">';
  const DOLL_POS={weapon:'1/1/3/2',swapL:'1/2/2/3',helmet:'1/3/2/4',amulet:'1/4/2/5',swapR:'1/5/2/6',offhand:'1/6/3/7',
    ring1:'2/2/3/3',armor:'2/3/4/4',ring2:'2/4/3/5',gloves:'3/1/5/3',belt:'4/3/5/5',boots:'3/5/5/7'};
  h+='<div class="slot swap" style="grid-area:'+DOLL_POS.swapL+'" title="Armas secundárias I/II">I</div>'+
     '<div class="slot swap" style="grid-area:'+DOLL_POS.swapR+'" title="Armas secundárias I/II">II</div>';
  for(const slot of ['weapon','helmet','amulet','offhand','ring1','armor','ring2','gloves','belt','boots']){
    const it=ch.gear[slot];const lo=ch.loadout.find(g=>g.piece===slot);
    const drop=GROUP_PIECES.includes(slot)?' data-kind="socket" data-piece="'+slot+'" ondragover="event.preventDefault()" ondrop="gemDrop(event,this)"':'';
    h+='<div data-slot="'+slot+'" class="slot'+(it?' r-'+it.rarity:'')+(it&&ui.selItem===it.id?' sel':'')+'" style="grid-area:'+DOLL_POS[slot]+'"'+drop+
       (it?' data-act="selitem" data-id="'+it.id+'"':'')+' title="'+SLOT_LABEL[slot]+(it?' — '+esc(itemTitle(it)):' (vazio)')+(lo?' · 💎 '+esc(lo.active):'')+'">'+
       '<small>'+SLOT_LABEL[slot]+'</small>'+
       '<span class="big'+(it?'':' ghost')+'">'+SLOT_ICON[slot]+'</span>'+
       (it?socketsHTML(it,lo?{supports:[]}:null)+'<span class="nm '+it.rarity+'">'+esc(itemTitle(it))+'</span>':'')+
       '</div>';}
  h+='</div><div class="flaskrow">';
  ch.flasks.forEach((f,i)=>{h+='<div class="flaskslot" title="'+esc(f.name)+' — tecla '+(i+1)+'">'+f.icon+'<small>'+(i+1)+' · '+f.charges+'/'+f.max+'</small></div>';});
  h+='</div><div class="goldline">🪙 '+(curCount('Chaos Orb')*10+curCount('Orb of Alchemy')*3)+' &nbsp;<span class="small">ouro do esconderijo</span></div>'+gemPanelHTML(ch)+'<h3>🎒 Inventário</h3><div class="grid" style="margin-top:7px">';
  for(let i=0;i<60;i++){const it=ch.inventory[i];
    h+=it?'<div class="cell'+(ui.selItem===it.id?' sel':'')+'" data-act="selitem" data-id="'+it.id+'" title="'+esc(itemTitle(it))+'">'+SLOT_ICON[it.slot]+(it.sockets&&it.sockets.length?'<span class="minisock">'+it.sockets.map(c=>'<i style="border-color:'+({red:'#e04a3a',green:'#4ae06a',blue:'#4a9ae0',white:'#eee'}[c])+'"></i>').join('')+'</span>':'')+'</div>':'<div class="cell"></div>';}
  h+='</div><div class="tooltip panel" style="background:rgba(0,0,0,.35)">';
  if(sel)h+='<b>'+SLOT_LABEL[sel.item.slot]+'</b><br>'+itemDesc(sel.item)+'<br>'+socketsHTML(sel.item);
  else if(ui.selCurrency)h+='<span class="currencyc">'+esc(ui.selCurrency)+'</span> ×'+curCount(ui.selCurrency)+'<br><span class="small">'+esc((CURRENCY_MAP[ui.selCurrency]||{}).effect||'')+' — selecione um item e clique em Aplicar.</span>';
  else h+='<span class="small">Clique num item ou numa currency. Craft: selecione a currency, selecione o item, clique em Aplicar.</span>';
  h+='</div><div class="row" style="justify-content:flex-start">';
  if(ui.selCurrency)h+='<button class="btn smallbtn" data-act="applycurr">⚗️ Aplicar '+esc(ui.selCurrency)+'</button>';
  if(sel&&sel.where==='inventory')h+='<button class="btn smallbtn" data-act="equip">Equipar</button><button class="btn smallbtn" data-act="tostash">Guardar no baú</button>';
  if(sel&&sel.where==='stash')h+='<button class="btn smallbtn" data-act="toinv">Pegar pro inventário</button>';
  if(sel&&sel.where.startsWith('gear:'))h+='<button class="btn smallbtn" data-act="unequip">Desequipar</button>';
  if(sel)h+='<button class="btn smallbtn" data-act="sell">Vender</button>';
  h+='</div></div></div><div>'+backBtn()+'</div>';
  showScreen(h);
  document.querySelectorAll('[data-inp]').forEach(inp=>inp.addEventListener('input',e=>{
    ui[e.target.dataset.inp==='search'?'search':'gemSearch']=e.target.value;
    const pos=e.target.selectionStart;renderHideout();
    const again=document.querySelector('[data-inp="'+e.target.dataset.inp+'"]');
    if(again){again.focus();again.setSelectionRange(pos,pos);}}));
}

/* ----- Loadout: até 3 ativas soquetadas ----- */
const GROUP_PIECES=['weapon','armor','helmet','gloves','boots','offhand'];
function groupCapacity(ch,g){
  const it=ch.gear[g.piece];
  if(!it||!it.links)return 1;
  return Math.max(1,it.links);
}
function renderLoadout(){
  mode='loadout';const ch=cur();if(!ch)return renderMenu();
  let h='<h2>GEMAS INICIAIS</h2><p class="sub">Você começa a run com no máximo <b style="color:#f3d27a">3 gemas ativas</b>, já soquetadas no equipamento. '+
    'As <b style="color:#f3d27a">ligações</b> da peça dizem quantos suportes cada ativa pode receber durante a run. '+
    'No fim de cada run você escolhe <b style="color:#f3d27a">1 ativa</b> pra trazer pra cá.</p>';
  if(ui.msg)h+='<p class="sub" style="color:#f3d27a">'+esc(ui.msg)+'</p>';
  h+='<div class="loadout">';
  ch.loadout.forEach((g,i)=>{
    const it=ch.gear[g.piece];const cap=groupCapacity(ch,g);const meta=ACTIVE_MAP[g.active]||{tags:[],req:1};
    h+='<div class="panel group"><h3>💎 '+esc(g.active)+' <span class="small">nível '+g.level+(g.quality?' · qualidade '+g.quality+'%':'')+'</span></h3>'+
      '<span class="small">'+esc(meta.tags.join(', '))+' · req '+meta.req+'</span><br>'+
      '<label class="small">Soquetada em:</label><select data-group="'+i+'">'+
      GROUP_PIECES.map(p=>'<option value="'+p+'"'+(g.piece===p?' selected':'')+'>'+SLOT_LABEL[p]+(ch.gear[p]?' — '+esc(itemTitle(ch.gear[p]))+' ('+ch.gear[p].links+' ligações)':' — vazio (1 ligação)')+'</option>').join('')+
      '</select>'+socketsHTML(it,{supports:new Array(Math.max(0,cap-1)).fill('')})+
      '<br><span class="small">Capacidade: ativa + <b style="color:#f3d27a">'+(cap-1)+' suporte(s)</b> · quality '+(g.quality||0)+'/'+GEM_QUALITY_MAX+'%</span>'+
      '<br><button class="btn smallbtn" data-act="prismgem" data-id="'+i+'">🔷 Gemcutter\'s Prism (+1% quality, você tem ×'+curCount("Gemcutter's Prism")+')</button>'+
      (ch.loadout.length>1?'<br><button class="btn smallbtn" data-act="removegem" data-id="'+i+'">Remover do início</button>':'')+
      '</div>';});
  for(let i=ch.loadout.length;i<3;i++)
    h+='<div class="panel group" style="opacity:.55"><h3>◇ Espaço vazio</h3><span class="small">Termine uma run e escolha uma gema ativa pra preencher este espaço.</span></div>';
  h+='</div><p class="small" style="margin-top:14px">Pra trocar as gemas soquetadas, arraste no inventário (Esconderijo). '+
    'Na run caem <b>melhorias de quality</b>: comum +1–3%, mágica +4–7%, rara +8–12%, épica +13–17%, lendária enche até '+GEM_QUALITY_MAX+'%. '+
    'Dica: Orb of Fusing aumenta as ligações; Jeweller\'s Orb muda o número de soquetes. Craft no baú.</p><div>'+backBtn()+'</div>';
  showScreen(h);
  document.querySelectorAll('select[data-group]').forEach(sel=>sel.addEventListener('change',e=>{
    ch.loadout[+e.target.dataset.group].piece=e.target.value;persist();renderLoadout();}));
}

/* ----- Árvore ----- */
function renderTree(){
  mode='tree';const ch=cur();if(!ch)return renderMenu();
  let h='<h2>ÁRVORE DE PASSIVAS</h2><p class="sub">Pontos: <b style="color:#f3d27a">'+(ch.points-ch.passives.length)+'</b> livres de '+ch.points+
    ' · alocados '+ch.passives.length+' · arraste pra mover, roda do mouse pra zoom, clique num nó ligado ao seu caminho.</p>';
  if(ui.msg)h+='<p class="sub" style="color:#f3d27a">'+esc(ui.msg)+'</p>';
  h+='<canvas id="treecv" width="1100" height="720"></canvas>';
  h+='<div class="panel" id="treeinfo" style="width:min(1100px,96vw);margin-top:10px;min-height:56px"></div>';
  h+='<div class="row"><button class="btn smallbtn" data-act="respec">↺ Respec grátis</button>'+backBtn()+'</div>';
  showScreen(h);
  if(treeView.centeredFor!==ch.id){const st=TREE_NODES[TREE_STARTS[ch.cls]];
    treeView.x=-st.x*treeView.scale;treeView.y=-st.y*treeView.scale;treeView.centeredFor=ch.id;}
  ch.passives=ch.passives.filter(id=>TREE_NODES[id]);
  drawTree();bindTree();
}
function drawTree(){
  const c=$('treecv');if(!c)return;const g=c.getContext('2d');const ch=cur();
  g.fillStyle='#0a0814';g.fillRect(0,0,c.width,c.height);
  const cx=c.width/2+treeView.x,cy=c.height/2+treeView.y,s=treeView.scale;
  const X=n=>cx+n.x*s,Y=n=>cy+n.y*s;
  g.lineWidth=1;
  for(const[a,b]of TREE_EDGES){const na=TREE_NODES[a],nb=TREE_NODES[b];
    const on=(ch.passives.includes(a)||a===TREE_STARTS[ch.cls])&&(ch.passives.includes(b)||b===TREE_STARTS[ch.cls]);
    g.strokeStyle=on?'rgba(243,210,122,.85)':'rgba(120,100,170,.28)';
    g.beginPath();g.moveTo(X(na),Y(na));g.lineTo(X(nb),Y(nb));g.stroke();}
  const regColor={str:'#e06a4a',dex:'#5ac86a',int:'#5a9ae0',center:'#c9a6ff'};
  for(const id in TREE_NODES){const n=TREE_NODES[id];const x=X(n),y=Y(n);
    if(x<-30||y<-30||x>c.width+30||y>c.height+30)continue;
    const alloc=ch.passives.includes(id),isStart=id===TREE_STARTS[ch.cls],can=canAllocate(ch,id);
    const r=(n.kind==='keystone'?13:n.kind==='notable'?9:n.kind==='start'?14:n.kind==='jewel'?7:4.5)*clamp(s,0.45,1.15);
    g.beginPath();g.arc(x,y,r,0,6.29);
    g.fillStyle=isStart?'#f3d27a':alloc?regColor[n.region]:can?'rgba(230,220,255,.85)':'rgba(90,80,120,.55)';
    g.fill();
    if(n.kind==='keystone'||n.kind==='notable'||isStart){
      g.strokeStyle=alloc||isStart?'#f3d27a':'rgba(201,162,39,.6)';g.lineWidth=2;g.stroke();}
    if((n.kind==='keystone'&&s>0.5)||isStart){g.fillStyle='#e8dfc9';g.font='11px Georgia';g.textAlign='center';
      g.fillText(isStart?ch.cls:n.name,x,y-r-4);}
  }
  const info=$('treeinfo');
  if(info){const n=ui.treeSel?TREE_NODES[ui.treeSel]:null;
    info.innerHTML=n?'<b>'+esc(n.name)+'</b> <span class="small">('+n.kind+')</span><br>'+esc(n.effect||'')+
      (ch.passives.includes(n.id)?'<br><span class="small">Alocado.</span>':canAllocate(ch,n.id)?'<br><span class="small">Clique de novo pra alocar (1 ponto).</span>':'')
      :'<span class="small">Árvore exata do patch 3.30 (Path of Building): '+Object.keys(TREE_NODES).length+' nós, posições e conexões reais. Clique num nó pra ver o efeito; dourado = seu caminho, brilhante = pode alocar.</span>';}
}
function bindTree(){
  const c=$('treecv');if(!c)return;const ch=cur();
  let down=null,moved=false;
  c.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,vx:treeView.x,vy:treeView.y};moved=false;c.setPointerCapture(e.pointerId);});
  c.addEventListener('pointermove',e=>{if(!down)return;
    const dx=e.clientX-down.x,dy=e.clientY-down.y;
    if(Math.abs(dx)+Math.abs(dy)>5)moved=true;
    const rect=c.getBoundingClientRect();
    treeView.x=down.vx+dx*(c.width/rect.width);treeView.y=down.vy+dy*(c.height/rect.height);drawTree();});
  c.addEventListener('pointerup',e=>{if(down&&!moved){
      const rect=c.getBoundingClientRect();
      const px=(e.clientX-rect.left)*(c.width/rect.width),py=(e.clientY-rect.top)*(c.height/rect.height);
      const cx=c.width/2+treeView.x,cy=c.height/2+treeView.y,s=treeView.scale;
      let best=null,bd=1e12;
      for(const id in TREE_NODES){const n=TREE_NODES[id];
        const d=(cx+n.x*s-px)**2+(cy+n.y*s-py)**2;if(d<bd){bd=d;best=id;}}
      if(best&&bd<26*26){
        if(ui.treeSel===best&&canAllocate(ch,best)){ch.passives.push(best);persist();ui.msg='Alocado: '+TREE_NODES[best].name;}
        ui.treeSel=best;
      }
      renderTreeKeep();
    }down=null;});
  c.addEventListener('wheel',e=>{e.preventDefault();
    treeView.scale=clamp(treeView.scale*(e.deltaY<0?1.12:0.89),0.16,2.6);drawTree();},{passive:false});
}
function renderTreeKeep(){const msg=ui.msg;renderTree();ui.msg=msg;
  const el=document.querySelector('.screen .sub[style]');}

function renderSaveTransfer(){
  mode='savetransfer';
  let h='<h2>SAVE — EXPORTAR / IMPORTAR</h2>';
  h+='<p class="sub">Seu progresso fica salvo <b style="color:#f3d27a">no navegador e no endereço onde você jogou</b> — o arquivo dos Downloads, o link do jogo e o celular são saves separados. Use o código abaixo pra levar seu progresso de um pro outro (e como backup).</p>';
  if(ui.msg)h+='<p class="sub" style="color:#f3d27a">'+esc(ui.msg)+'</p>';
  h+='<p class="sub"><b>Exportar</b> — copie este código:</p>';
  h+='<textarea id="saveexport" readonly>'+esc(exportSaveCode())+'</textarea>';
  h+='<div class="row"><button class="btn smallbtn" data-act="copysave">📋 Copiar código</button></div>';
  h+='<p class="sub" style="margin-top:18px"><b>Importar</b> — cole aqui o código exportado do outro lugar.<br><span class="small">⚠️ Importar substitui o save deste navegador/endereço.</span></p>';
  h+='<textarea id="saveimport" placeholder="Cole o código do save aqui"></textarea>';
  h+='<div class="row"><button class="btn smallbtn" data-act="importsave">📥 Importar save</button></div>';
  h+='<div>'+backBtn()+'</div>';
  showScreen(h);
}
