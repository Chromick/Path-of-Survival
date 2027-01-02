extends Node2D
# Vitral Negro — fatia Godot: criação, hub com padre, zona isométrica jogável.
# Assets reaproveitados da versão web (alpha), heróis estágio 1 na criação.

const W := 1280.0
const H := 720.0
const GOLD := Color(0.83, 0.69, 0.22)
const PARCH := Color(0.93, 0.88, 0.75)
const RUBY := Color(0.76, 0.15, 0.23)
const TEAL := Color(0.11, 0.48, 0.43)

var classes := [
	{"id":"quebra","name":"QUEBRA-VITRAL","sub":"FORÇA BRUTA","color":RUBY,
	 "tex":"res://assets/quebra-vitral-e1.png","icon":"res://assets/icon-quebra-vitral-e1.png",
	 "lore":"Nasceu sob a luz do juízo.\nConfronta o mal de frente —\nmas ódio não salva ninguém.",
	 "attrs":[9,4,9,3,5],"skill":"Impacto de Cacos"},
	{"id":"vigia","name":"VIGIA DA LUZ","sub":"PRECISÃO LETAL","color":GOLD,
	 "tex":"res://assets/vigia-da-luz-e1.png","icon":"res://assets/icon-vigia-da-luz-e1.png",
	 "lore":"Ela mora onde a luz entra:\nno alto da rosácea, contando\nsombras no chão da nave.",
	 "attrs":[4,9,8,4,8],"skill":"Flecha da Rosácea"},
	{"id":"tecela","name":"TECELÃ DE CACOS","sub":"MAGIA DOS FRAGMENTOS","color":TEAL,
	 "tex":"res://assets/tecela-de-cacos-e1.png","icon":"res://assets/icon-tecela-de-cacos-e1.png",
	 "lore":"Tece os fios vivos do centro\ndo vitral. Deus restaura cacos —\nmas nada se conserta sozinho.",
	 "attrs":[3,5,6,9,7],"skill":"Fio Vivo"},
]

var screen := "criacao"
var sel := 1
var hero_name := ""
var level := 1
var xp := 0
var loot := 0
var dialogue_i := -1

# zona
var player := Vector2.ZERO
var hp := 100.0
var mana := 100.0
var dash_cd := 0.0
var dash_t := 0.0
var hurt_cd := 0.0
var enemies: Array = []
var projectiles: Array = []
var boss_dead := false
var objective := ""

var ui: CanvasLayer
var world: Node2D
var glow_tex: Texture2D
var tex_cache := {}

func _ready() -> void:
	glow_tex = _make_glow()
	world = Node2D.new(); add_child(world)
	ui = CanvasLayer.new(); add_child(ui)
	var args := OS.get_cmdline_user_args()
	var shot := ""
	for a in args:
		if a.begins_with("--tela="): screen = a.trim_prefix("--tela=")
		if a.begins_with("--shot="): shot = a.trim_prefix("--shot=")
	if screen == "zona": _start_zone()
	_rebuild()
	if shot != "":
		await get_tree().create_timer(0.6).timeout
		var img := get_viewport().get_texture().get_image()
		img.save_png(shot)
		print("SHOT_OK ", shot, " ", img.get_size())
		get_tree().quit()

func _make_glow() -> Texture2D:
	var g := Gradient.new()
	g.set_color(0, Color(1,1,1,0.85)); g.set_color(1, Color(1,1,1,0))
	var gt := GradientTexture2D.new()
	gt.gradient = g; gt.width = 256; gt.height = 256
	gt.fill = GradientTexture2D.FILL_RADIAL
	gt.fill_from = Vector2(0.5,0.5); gt.fill_to = Vector2(1.0,0.5)
	return gt

func _clear() -> void:
	for c in world.get_children(): c.queue_free()
	for c in ui.get_children(): c.queue_free()

func _tex(path: String) -> Texture2D:
	if not tex_cache.has(path): tex_cache[path] = load(path) as Texture2D
	return tex_cache[path]

func _sprite(path: String, pos: Vector2, height: float, parent: Node = null, flip := false) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = _tex(path)
	var sc := height / float(s.texture.get_height())
	s.scale = Vector2(-sc if flip else sc, sc)
	s.position = pos
	# sprite 800x960, pés ~y935: ancora perto da base
	s.offset = Vector2(0, -455) if parent == null else Vector2.ZERO
	(parent if parent else world).add_child(s)
	return s

func _bg(darken := 0.18) -> void:
	var s := Sprite2D.new()
	s.texture = _tex("res://assets/bg-catedral.png")
	s.centered = false
	s.scale = Vector2(W / 2048.0, H / 1152.0)
	world.add_child(s)
	var r := ColorRect.new()
	r.color = Color(0,0,0,darken); r.size = Vector2(W,H)
	ui.add_child(r)

func _pool(pos: Vector2, color: Color, rx := 190.0, alpha := 0.5) -> void:
	# poça de luz suave: gradiente radial aditivo, sem bloco
	var s := Sprite2D.new()
	s.texture = glow_tex
	s.position = pos
	s.scale = Vector2(rx*2.0/256.0, rx*0.62/256.0)
	s.modulate = Color(color.r, color.g, color.b, alpha)
	var m := CanvasItemMaterial.new()
	m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	s.material = m
	world.add_child(s)

func _label(text: String, pos: Vector2, size := 18, color := PARCH, align := HORIZONTAL_ALIGNMENT_LEFT, width := 0.0) -> Label:
	var l := Label.new()
	l.text = text; l.position = pos
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", color)
	l.add_theme_color_override("font_shadow_color", Color(0,0,0,0.9))
	l.add_theme_constant_override("shadow_offset_x", 2)
	l.add_theme_constant_override("shadow_offset_y", 2)
	if width > 0:
		l.size = Vector2(width, 200); l.horizontal_alignment = align
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	ui.add_child(l)
	return l

func _panel(rect: Rect2, fill := Color(0.03,0.02,0.05,0.88)) -> void:
	var p := Panel.new()
	p.position = rect.position; p.size = rect.size
	var sb := StyleBoxFlat.new()
	sb.bg_color = fill; sb.border_color = GOLD
	sb.set_border_width_all(2); sb.set_corner_radius_all(4)
	sb.shadow_color = Color(0,0,0,0.6); sb.shadow_size = 8
	p.add_theme_stylebox_override("panel", sb)
	ui.add_child(p)

func _button(text: String, rect: Rect2, cb: Callable, primary := false) -> Button:
	var b := Button.new()
	b.text = text; b.position = rect.position; b.size = rect.size
	b.add_theme_font_size_override("font_size", 17)
	var sb := StyleBoxFlat.new()
	sb.bg_color = Color(0.45,0.34,0.08,0.95) if primary else Color(0.05,0.04,0.08,0.9)
	sb.border_color = GOLD; sb.set_border_width_all(2); sb.set_corner_radius_all(4)
	b.add_theme_stylebox_override("normal", sb)
	var hov := sb.duplicate() as StyleBoxFlat
	hov.bg_color = Color(0.62,0.47,0.12,1)
	b.add_theme_stylebox_override("hover", hov)
	b.add_theme_color_override("font_color", Color(1,0.95,0.8))
	b.pressed.connect(cb)
	ui.add_child(b)
	return b

func _rebuild() -> void:
	_clear()
	await get_tree().process_frame
	match screen:
		"criacao": _build_criacao()
		"hub": _build_hub()
		"zona": _build_zona_ui()
	queue_redraw()

# ---------------- CRIAÇÃO ----------------
func _build_criacao() -> void:
	_bg(0.12)
	_label("‹ VOLTAR", Vector2(28,22), 15, GOLD)
	_label("◆ CAPÍTULO I\nA CATEDRAL PARTIDA", Vector2(28,58), 14, PARCH)
	_label("VITRAL", Vector2(330,26), 52, PARCH)
	_label("NEGRO", Vector2(525,26), 52, RUBY.lightened(0.25))
	_label("· CRIAR PERSONAGEM ·", Vector2(405,92), 17, GOLD)
	var xs := [215.0, 470.0, 725.0]
	for i in 3:
		var c: Dictionary = classes[i]
		var col: Color = c.color
		_pool(Vector2(xs[i], 612), col, 205 if i == sel else 165, 0.62 if i == sel else 0.4)
		if i == sel:
			_pool(Vector2(xs[i], 430), col, 150, 0.16) # halo suave atrás
		var hero := _sprite(c.tex, Vector2(xs[i], 618), 468 if i == sel else 428)
		hero.modulate = Color(1.12,1.12,1.12) if i == sel else Color(0.96,0.96,0.96)
		# placa
		_panel(Rect2(xs[i]-118, 632, 236, 52), Color(0.02,0.02,0.04,0.92))
		_label(c.name, Vector2(xs[i]-118, 638), 18, PARCH, HORIZONTAL_ALIGNMENT_CENTER, 236)
		_label(c.sub, Vector2(xs[i]-118, 660), 12, col.lightened(0.3), HORIZONTAL_ALIGNMENT_CENTER, 236)
		var hit := Button.new()
		hit.position = Vector2(xs[i]-110, 190); hit.size = Vector2(220, 440)
		hit.modulate = Color(1,1,1,0)
		var idx := i
		hit.pressed.connect(func() -> void: sel = idx; _rebuild())
		ui.add_child(hit)
	# painel direito
	var c: Dictionary = classes[sel]
	_panel(Rect2(958, 14, 308, 692))
	_sprite(c.icon, Vector2(1002, 92), 76, ui)
	_label(c.name, Vector2(1050, 34), 21, PARCH)
	_label(c.sub, Vector2(1050, 62), 13, GOLD)
	_label("HISTÓRIA", Vector2(958, 118), 14, GOLD, HORIZONTAL_ALIGNMENT_CENTER, 308)
	_label(c.lore, Vector2(982, 142), 15, PARCH, HORIZONTAL_ALIGNMENT_LEFT, 262)
	_label("ATRIBUTOS", Vector2(958, 232), 14, GOLD, HORIZONTAL_ALIGNMENT_CENTER, 308)
	var names := ["FORÇA","DESTREZA","VIGOR","INTELIGÊNCIA","SORTE"]
	for i in 5:
		var y := 262 + i*34
		_label(names[i], Vector2(982, y), 13, PARCH)
		var bgbar := ColorRect.new(); bgbar.color = Color(0.15,0.12,0.08)
		bgbar.position = Vector2(1108, y+4); bgbar.size = Vector2(118, 9); ui.add_child(bgbar)
		var bar := ColorRect.new(); bar.color = GOLD
		bar.position = Vector2(1108, y+4); bar.size = Vector2(118.0 * int(c.attrs[i]) / 10.0, 9); ui.add_child(bar)
		_label(str(c.attrs[i]), Vector2(1234, y), 13, GOLD)
	_label("HABILIDADE INICIAL", Vector2(958, 442), 14, GOLD, HORIZONTAL_ALIGNMENT_CENTER, 308)
	_label(c.skill + " · Eco (F)", Vector2(982, 468), 15, PARCH, HORIZONTAL_ALIGNMENT_CENTER, 262)
	_label("O vitral se fecha sobre você:\no visual evolui nos níveis 10 e 30.", Vector2(982, 502), 13, Color(0.75,0.72,0.65), HORIZONTAL_ALIGNMENT_CENTER, 262)
	_label("NOME DO PERSONAGEM", Vector2(982, 552), 13, GOLD)
	var name_edit := LineEdit.new()
	name_edit.position = Vector2(982, 578); name_edit.size = Vector2(262, 38)
	name_edit.placeholder_text = "Digite um nome..."
	name_edit.text = hero_name
	name_edit.add_theme_font_size_override("font_size", 16)
	ui.add_child(name_edit)
	_button("ATRAVESSAR  →", Rect2(982, 628, 262, 48), func() -> void:
		hero_name = name_edit.text.strip_edges()
		if hero_name.length() < 2: hero_name = "Peregrino"
		screen = "hub"; _rebuild(), true)
	_label("ESC Voltar    1–3 Trocar classe", Vector2(28, 692), 13, Color(0.8,0.78,0.7))

# ---------------- HUB ----------------
func _build_hub() -> void:
	_bg(0.22)
	var c: Dictionary = classes[sel]
	_label("REFÚGIO DA CATEDRAL PARTIDA", Vector2(340, 28), 30, PARCH, HORIZONTAL_ALIGNMENT_CENTER, 600)
	_label((hero_name if hero_name != "" else "Peregrino") + " · " + c.name + " · Nv " + str(level) + " · XP " + str(xp) + " · Cacos " + str(loot),
		Vector2(340, 68), 16, GOLD, HORIZONTAL_ALIGNMENT_CENTER, 600)
	_pool(Vector2(640, 618), c.color, 210, 0.5)
	_sprite(c.tex, Vector2(640, 624), 430).modulate = Color(1.1,1.1,1.1)
	_pool(Vector2(255, 618), GOLD, 150, 0.35)
	_sprite("res://assets/padre.png", Vector2(255, 624), 380)
	_label("PADRE", Vector2(175, 632), 15, GOLD, HORIZONTAL_ALIGNMENT_CENTER, 160)
	_pool(Vector2(1025, 618), TEAL, 150, 0.35)
	_sprite("res://assets/mercador.png", Vector2(1025, 624), 380)
	_label("MERCADOR", Vector2(945, 632), 15, GOLD, HORIZONTAL_ALIGNMENT_CENTER, 160)
	_sprite("res://assets/banner-quebra-vitral.png", Vector2(90, 300), 300)
	_sprite("res://assets/banner-tecela-de-cacos.png", Vector2(1190, 300), 300)
	_button("FALAR COM O PADRE", Rect2(150, 540, 210, 44), func() -> void: dialogue_i = 0; _rebuild())
	_button("ENTRAR NA ZONA", Rect2(515, 648, 250, 50), func() -> void: _start_zone(); screen = "zona"; _rebuild(), true)
	_button("CRIAR OUTRO", Rect2(1050, 24, 200, 40), func() -> void: screen = "criacao"; _rebuild())
	if dialogue_i >= 0:
		var lines := [
			"Padre: O véu protegia este mundo — e também o cegava.",
			"Padre: Chamaram de amor o que era paixão. Amor de verdade entrega, corrige e permanece.",
			"Padre: O Destino não quer destruir a fé. Quer administrá-la pelo medo.",
			"Padre: Nem toda revelação é pura. Discirna, peregrino. Vá, e volte vivo.",
		]
		_panel(Rect2(290, 470, 700, 118))
		_sprite("res://assets/padre.png", Vector2(345, 582), 104, ui)
		_label(lines[mini(dialogue_i, lines.size()-1)], Vector2(395, 492), 17, PARCH, HORIZONTAL_ALIGNMENT_LEFT, 560)
		_button("CONTINUAR" if dialogue_i < lines.size()-1 else "FECHAR", Rect2(800, 536, 160, 38),
			func() -> void:
				dialogue_i += 1
				if dialogue_i >= lines.size(): dialogue_i = -1
				_rebuild())

# ---------------- ZONA ----------------
func _iso(w: Vector2) -> Vector2:
	return Vector2((w.x - w.y) * 0.5, (w.x + w.y) * 0.25) + Vector2(640, 400) - Vector2((player.x - player.y) * 0.5, (player.x + player.y) * 0.25)

func _start_zone() -> void:
	player = Vector2.ZERO; hp = 100; mana = 100; boss_dead = false
	projectiles.clear(); enemies.clear()
	var kinds := [
		["res://assets/inimigo-demonio-cacos.png", 40.0, 62.0, 150.0],
		["res://assets/inimigo-acolito-sangue.png", 30.0, 48.0, 140.0],
		["res://assets/inimigo-espectro-fios.png", 26.0, 92.0, 138.0],
	]
	for i in 12:
		var k: Array = kinds[i % 3]
		enemies.append({"pos":Vector2(randf_range(-520,520), randf_range(160,760)),
			"hp":k[1],"speed":k[2],"h":k[3],"tex":k[0],"elite":false,"boss":false})
	enemies.append({"pos":Vector2(0,820),"hp":160.0,"speed":55.0,"h":175.0,
		"tex":"res://assets/inimigo-elite-imbuido.png","elite":true,"boss":false})
	enemies.append({"pos":Vector2(0,1040),"hp":420.0,"speed":42.0,"h":250.0,
		"tex":"res://assets/chefe-odio.png","elite":false,"boss":true})
	objective = "Atravesse a nave. Derrote o elite e o Reflexo do Ódio."

func _build_zona_ui() -> void:
	_label(objective, Vector2(340, 16), 17, PARCH, HORIZONTAL_ALIGNMENT_CENTER, 600)
	_label("WASD mover · Mouse mirar · Clique skill · ESPAÇO dash · V refúgio", Vector2(340, 688), 14, Color(0.85,0.82,0.75), HORIZONTAL_ALIGNMENT_CENTER, 600)

func _draw() -> void:
	if screen != "zona": return
	# fundo + chão losango isométrico
	draw_texture_rect(_tex("res://assets/bg-catedral.png"), Rect2(0,0,W,H), false, Color(0.42,0.42,0.48))
	draw_rect(Rect2(0,0,W,H), Color(0.02,0.01,0.04,0.45))
	var step := 96.0
	for gx in range(-9, 10):
		for gy in range(-4, 16):
			var c := _iso(Vector2(gx*step, gy*step))
			if c.x < -140 or c.x > W+140 or c.y < -80 or c.y > H+80: continue
			var pts := PackedVector2Array([c+Vector2(0,-24), c+Vector2(48,0), c+Vector2(0,24), c+Vector2(-48,0)])
			var tint := Color(0.10,0.09,0.13,0.88) if (gx+gy) % 2 == 0 else Color(0.15,0.12,0.18,0.88)
			draw_colored_polygon(pts, tint)
			draw_polyline(PackedVector2Array([pts[0],pts[1],pts[2],pts[3],pts[0]]), Color(0.02,0.02,0.03), 2.0)
	# poças de luz do vitral no chão
	for p in [[Vector2(-260,420),RUBY],[Vector2(240,620),GOLD],[Vector2(0,900),TEAL]]:
		var c := _iso(p[0])
		for i in range(7,0,-1):
			var col: Color = p[1]
			draw_set_transform(c, 0, Vector2(1,0.5))
			draw_circle(Vector2.ZERO, i*26.0, Color(col.r,col.g,col.b,0.028))
			draw_set_transform(Vector2.ZERO,0,Vector2.ONE)
	# projéteis
	for pr in projectiles:
		draw_circle(_iso(pr.pos), 7, classes[sel].color.lightened(0.4))
		draw_circle(_iso(pr.pos), 3, Color.WHITE)
	# entidades ordenadas por profundidade
	var ents: Array = []
	for e in enemies: ents.append({"y":e.pos.x+e.pos.y,"e":e})
	ents.append({"y":player.x+player.y,"e":null})
	ents.sort_custom(func(a,b): return a.y < b.y)
	for ent in ents:
		if ent.e == null:
			var p := _iso(player)
			draw_set_transform(p,0,Vector2(1,0.5)); draw_circle(Vector2.ZERO,34,Color(0,0,0,0.45)); draw_set_transform(Vector2.ZERO,0,Vector2.ONE)
			var tex := _tex(classes[sel].tex)
			var hgt := 168.0; var wid := hgt * 800.0/960.0
			draw_texture_rect(tex, Rect2(p.x-wid/2, p.y-hgt+8, wid, hgt), false, Color.WHITE)
		else:
			var e: Dictionary = ent.e
			var p := _iso(e.pos)
			draw_set_transform(p,0,Vector2(1,0.5)); draw_circle(Vector2.ZERO,e.h*0.26,Color(0,0,0,0.45)); draw_set_transform(Vector2.ZERO,0,Vector2.ONE)
			var tex := _tex(e.tex)
			var wid: float = e.h * 800.0/960.0
			draw_texture_rect(tex, Rect2(p.x-wid/2, p.y-e.h+8, wid, e.h), false)
			if e.elite or e.boss:
				draw_rect(Rect2(p.x-46,p.y-e.h-14,92,7), Color(0.1,0.05,0.05))
				var maxhp := 420.0 if e.boss else 160.0
				draw_rect(Rect2(p.x-46,p.y-e.h-14,92*clamp(e.hp/maxhp,0,1),7), RUBY.lightened(0.2))
	# HUD orbes/barras
	draw_circle(Vector2(74,646),46,Color(0.08,0.02,0.03)); draw_circle(Vector2(74,646),42,RUBY.darkened(0.25))
	draw_arc(Vector2(74,646),42,-PI/2,-PI/2+TAU*clamp(hp/100,0,1),48,Color(1,0.45,0.5),7)
	draw_circle(Vector2(1206,646),46,Color(0.02,0.06,0.06)); draw_circle(Vector2(1206,646),42,TEAL.darkened(0.2))
	draw_arc(Vector2(1206,646),42,-PI/2,-PI/2+TAU*clamp(mana/100,0,1),48,Color(0.4,0.95,0.9),7)
	draw_string(ThemeDB.fallback_font, Vector2(52,652), str(int(hp)), HORIZONTAL_ALIGNMENT_LEFT, -1, 20, Color.WHITE)
	draw_string(ThemeDB.fallback_font, Vector2(1184,652), str(int(mana)), HORIZONTAL_ALIGNMENT_LEFT, -1, 20, Color.WHITE)
	draw_string(ThemeDB.fallback_font, Vector2(520,60), "Nv %d · XP %d · Cacos %d" % [level,xp,loot], HORIZONTAL_ALIGNMENT_LEFT, -1, 18, GOLD)
	if boss_dead:
		draw_string(ThemeDB.fallback_font, Vector2(430,340), "O ÓDIO RECUOU — aperte V", HORIZONTAL_ALIGNMENT_LEFT, -1, 30, GOLD)

func _process(delta: float) -> void:
	if screen != "zona": return
	dash_cd = maxf(0, dash_cd-delta); dash_t = maxf(0, dash_t-delta); hurt_cd = maxf(0, hurt_cd-delta)
	mana = minf(100, mana + 14*delta)
	var dir := Vector2.ZERO
	if Input.is_key_pressed(KEY_A): dir.x -= 1
	if Input.is_key_pressed(KEY_D): dir.x += 1
	if Input.is_key_pressed(KEY_W): dir.y -= 1
	if Input.is_key_pressed(KEY_S): dir.y += 1
	if dir != Vector2.ZERO:
		dir = dir.normalized()
		# direção de tela -> mundo isométrico
		var world_dir := Vector2(dir.x + dir.y*2.0, -dir.x + dir.y*2.0).normalized()
		var speed := 620.0 if dash_t > 0 else 255.0
		player += world_dir * speed * delta
		player.x = clampf(player.x, -760, 760)
		player.y = clampf(player.y, -160, 1180)
	for pr in projectiles.duplicate():
		pr.pos += pr.vel * delta; pr.life -= delta
		var hit := false
		for e in enemies:
			if pr.pos.distance_to(e.pos) < 52:
				e.hp -= 34; hit = true; break
		if hit or pr.life <= 0: projectiles.erase(pr)
	for e in enemies.duplicate():
		var d: Vector2 = player - e.pos
		if d.length() > 46:
			e.pos += d.normalized() * e.speed * delta
		elif hurt_cd <= 0:
			hp -= 16 if e.boss else 8; hurt_cd = 0.7
			if hp <= 0:
				hp = 100; player = Vector2.ZERO; objective = "Você caiu, mas o vitral não te soltou. Tente de novo."
		if e.hp <= 0:
			enemies.erase(e); xp += 60 if e.boss else (30 if e.elite else 10); loot += randi_range(1,6)
			if xp >= level*100: level += 1
			if e.boss: boss_dead = true; objective = "Reflexo do Ódio derrotado. Volte ao refúgio (V)."
	queue_redraw()

func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo:
		if screen == "criacao":
			if event.keycode == KEY_1: sel = 0; _rebuild()
			if event.keycode == KEY_2: sel = 1; _rebuild()
			if event.keycode == KEY_3: sel = 2; _rebuild()
		if screen == "zona":
			if event.keycode == KEY_SPACE and dash_cd <= 0:
				dash_t = 0.18; dash_cd = 1.1
			if event.keycode == KEY_V:
				screen = "hub"; _rebuild()
	if screen == "zona" and event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT:
		if mana >= 12:
			mana -= 12
			# mouse tela -> direção mundo aprox. via inversa iso
			var rel: Vector2 = event.position - _iso(player)
			var wdir := Vector2(rel.x + rel.y*2.0, -rel.x + rel.y*2.0).normalized()
			projectiles.append({"pos":player + wdir*30, "vel":wdir*720, "life":0.9})
