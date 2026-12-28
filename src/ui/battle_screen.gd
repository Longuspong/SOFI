class_name BattleScreen
extends Control
## Ein Kampf von der Planung bis zur Auswertung: PLAN (wer, Aufstellung, Taktik) → KAMPF → BERICHT.
##
## req: {kind wild|rival|tutorial, title, sub, biome, seed, count 3|5, foes: [{arc|drone, level, quirk, …}], plan: {formation, tactic},
##       can_catch, can_leave, tip, simple 0…3, who, reward: {scrap, cores, charger, formation, tactic}, xp_pm}
## Wellen: Gegner mit wave = 1, 2 … stehen in Reserve und kommen erst, wenn die Welle davor besiegt ist.
## Ergebnis über finished: {outcome, caught: [uid], left: bool}

signal finished(result: Dictionary)

var req: Dictionary
var count := 3
var view: BattleView
var overlay: UnitOverlay
var touch: FieldTouch
var battle: Battle
var formation := &"wall"
var tactic := &"instinct"
var foe_plan: Dictionary
var foe_defs: Array = []
var slots: Array = []
var mode := ""

var _col: Column
var _root: VBoxContainer
var _top: VBoxContainer
var _bottom: VBoxContainer
var _tiles: Array[ArcTile] = []
var _foes: HBoxContainer
var _plan_buttons := {}
var _capsule: PlanButton
var _time: Label
var _banner: PanelContainer
var _banner_q: Array = []
var _banner_t := 0.0
var _speed := 1.0
var _tries := 0
var _pick := -1
var _result := {}


static func create(p_req: Dictionary) -> BattleScreen:
	var b := BattleScreen.new()
	b.req = p_req
	return b


## Definition eines Gegners. Drohnen richten sich nach dem ersten ARC des Rudels.
static func foe_def(f: Dictionary, i: int, all: Array) -> Dictionary:
	var d: Dictionary
	if f.has("drone"):
		var base := {}
		for o: Dictionary in all:
			if o.has("arc") and base.is_empty():
				base = Build.compile(o.arc, o)
		if base.is_empty():
			base = Build.compile(f.get("base", "saboto"), f)
		d = ArcData.make_drone(StringName(f.drone), StringName(f.get("faction", base.faction)), base, f.get("wear", 0), f.get("share", ArcData.DRONE_SHARE_PM))
	else:
		d = Build.compile(f.arc, f)
	d.key = "f%d" % i
	return d


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = MOUSE_FILTER_IGNORE
	theme = UI.theme()
	count = req.get("count", 3)
	foe_plan = req.get("plan", {formation = "wedge", tactic = "instinct"})
	formation = StringName(Game.s.formation)
	tactic = StringName(Game.s.tactic)
	if req.get("simple", 0) == 1:
		tactic = &"instinct"
	var foes: Array = req.foes
	for i in foes.size():
		foe_defs.append(foe_def(foes[i], i, foes))
		if foes[i].has("arc"):
			Game.see(foes[i].arc)
	view = BattleView.create(StringName(req.get("biome", "meadow")), count, req.get("seed", 1))
	add_child(view)
	overlay = UnitOverlay.new()
	overlay.view = view
	overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	add_child(overlay)
	view.floating.connect(overlay.add_text)
	view.called.connect(overlay.add_call)
	view.called.connect(func(a: Actor, _text: String) -> void:
		for t in _tiles:
			if t.get_meta("unit", -1) == a.id:
				t.act = 1.0)
	view.banner.connect(_push_banner)
	view.ended.connect(_on_ended)
	touch = FieldTouch.create(view)
	touch.picked.connect(func(i: int) -> void:
		if _can_change():
			_open_bench(i))
	touch.foe_picked.connect(_foe_info)
	touch.swapped.connect(_swap)
	add_child(touch)
	_col = Column.create()
	add_child(_col)
	_root = UI.col(8)
	_root.mouse_filter = MOUSE_FILTER_IGNORE
	_col.add_child(_root)
	_top = UI.col(8)
	_top.mouse_filter = MOUSE_FILTER_IGNORE
	_root.add_child(_top)
	_root.add_child(UI.spacer())
	_bottom = UI.col(8)
	_bottom.mouse_filter = MOUSE_FILTER_IGNORE
	_root.add_child(_bottom)
	resized.connect(_frame)
	_assign()
	show_plan()


## Kamera auf den freien Bildteil zwischen den Karten richten
func _frame() -> void:
	await get_tree().process_frame
	if not is_inside_tree() or size.y < 10.0:
		return
	var top := (_top.get_global_rect().end.y if _top.get_child_count() > 0 else 0.0) / size.y
	var bottom := 1.0 - _bottom.get_global_rect().position.y / size.y
	view.frame(size, clampf(top, 0.0, 0.4), clampf(bottom, 0.0, 0.6))


# ---------------------------------------------------------------- PLAN

func own() -> Array:
	return Game.team_arcs(count)


## Verteilt das Team auf die Plätze der Aufstellung. Wer dort schon einmal von Hand stand, steht wieder da.
func _assign() -> void:
	slots = Game.placed(count, formation)


## Gibt es überhaupt jemanden, den man einwechseln kann?
func _can_change() -> bool:
	return req.get("simple", 0) == 0 or own().size() < Game.crew().size()


func _own_entries() -> Array:
	var out: Array = []
	for a: Dictionary in slots:
		out.append({def = Game.compile(a), level = a.level, tag = a.uid} if not a.is_empty() else {})
	return out


## Gegner einer Welle in der Reihenfolge ihrer Plätze
func _foe_entries(wave := 0) -> Array:
	var members: Array = []
	for i in foe_defs.size():
		if int(req.foes[i].get("wave", 0)) == wave:
			members.append(i)
	var out: Array = []
	for k in PlanData.auto_assign(members.map(func(i: int) -> Dictionary: return foe_defs[i]), StringName(foe_plan.formation), count):
		if k < 0:
			out.append({})
			continue
		var i: int = members[k]
		out.append({def = foe_defs[i], level = req.foes[i].get("level", 1), tag = i, wave = wave, wear_pm = req.foes[i].get("wear", 0) if req.foes[i].has("arc") else 0})
	return out


func _waves() -> int:
	var n := 1
	for f: Dictionary in req.foes:
		n = maxi(n, 1 + int(f.get("wave", 0)))
	return n


func _foe_placements() -> Array:
	var out: Array = []
	for w in _waves():
		out.append_array(PlanData.placements(_foe_entries(w), StringName(foe_plan.formation), 1, view.arena, count))
	return out


func _preview() -> void:
	view.show_empty = own().size() < mini(count, Game.crew().size())
	touch.names.clear()
	for i in count:
		touch.names.append(_role_name(i))
	view.preview([_own_entries(), _foe_entries()], [formation, StringName(foe_plan.formation)])


func show_plan() -> void:
	mode = "plan"
	if view.battle:
		view.reset()
	view.speed = 1.0
	overlay.show_bars = false
	overlay.clear()
	_pick = -1
	UI.clear(_top)
	UI.clear(_bottom)
	_tiles.clear()
	_plan_buttons.clear()
	_top.add_child(_foe_card())
	_bottom.add_child(_hint())
	_bottom.add_child(_plan_sheet())
	touch.set_active(true)
	_preview()
	_frame()


## Was man auf dem Feld tun kann. Verschwindet, sobald man es einmal getan hat.
func _hint() -> Control:
	var bits: Array[String] = []
	if not Game.flag("field_drag") and own().size() > 1:
		bits.append("Ziehen: Plätze tauschen")
	if not Game.flag("field_tap") and _can_change() and own().size() < Game.crew().size():
		bits.append("Antippen: ARC wechseln")
	var pill := UI.card("dark")
	pill.visible = not bits.is_empty()
	pill.mouse_filter = MOUSE_FILTER_IGNORE
	pill.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	var r := UI.row(8)
	r.add_child(Glyph.create(&"swap", 20, UI.PERFECT))
	r.add_child(UI.label("  ·  ".join(bits), 15, Color.WHITE, "bold"))
	pill.add_child(r)
	return pill


func _foe_card() -> Control:
	var card := UI.card("plate")
	var c := UI.col(6)
	card.add_child(c)
	var r := UI.row(8)
	if req.get("can_leave", true):
		r.add_child(UI.button("", _leave, "Quiet", &"back", 40))
	if req.has("who"):
		r.add_child(ArcTile.folk(req.who, 46))
	var names := UI.col(-3)
	names.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	names.add_child(UI.head(req.get("title", "Wildes Rudel"), 21))
	names.add_child(UI.label(req.get("sub", _levels()), 15, UI.MUTED))
	r.add_child(names)
	if req.get("simple", 0) != 1:
		var f := StringName(foe_plan.formation)
		var t := StringName(foe_plan.tactic)
		var p := UI.col(3)
		p.add_child(UI.chip(PlanData.FORMATION[f].name, UI.ENEMY_SOFT, UI.ENEMY_INK, f, 15))
		if t != &"instinct" or req.get("simple", 0) == 0:
			p.add_child(UI.chip(PlanData.TACTIC[t].name, UI.ENEMY_SOFT, UI.ENEMY_INK, t, 15))
		r.add_child(p)
	c.add_child(r)
	var waves := _waves()
	if waves > 1:
		c.add_child(_wave_rows(waves))
		return card
	var r2 := UI.row(6)
	for i in foe_defs.size():
		r2.add_child(_foe_tile(i, 54.0))
	r2.add_child(UI.spacer(true))
	var facts := UI.col(4)
	facts.alignment = BoxContainer.ALIGNMENT_CENTER
	var seen := {}
	for d: Dictionary in foe_defs:
		if not seen.has(d.faction):
			seen[d.faction] = true
			var m: Dictionary = ElementData.MATERIAL.get(d.faction, {})
			facts.add_child(UI.chip("%s gegen %s" % [ElementData.INFO[m.weak].name, m.name], UI.INK, Color.WHITE, m.weak, 14))
	r2.add_child(facts)
	c.add_child(r2)
	return card


func _foe_tile(i: int, px: float) -> ArcTile:
	var tile := ArcTile.of_def(foe_defs[i], req.foes[i].get("level", 1), px)
	tile.pressed.connect(_foe_info.bind(i))
	return tile


func _foe_info(i: int) -> void:
	var f: Dictionary = req.foes[i]
	var info := {level = f.get("level", 1)}
	if f.has("arc"):
		info.quirk = f.get("quirk", "fair")
		if Workshop.open_tab("skill"):
			info.nodes = f.get("nodes", [])
		info.charger = String(foe_defs[i].get("charger", ""))
	ArcInfo.show(self, foe_defs[i], info)


## Wellen nebeneinander: Nummer, darunter wer kommt
func _wave_rows(waves: int) -> Control:
	var g := UI.row(8)
	for w in waves:
		var box := UI.card("sunk")
		box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var c := UI.col(4)
		c.add_child(UI.label("Welle %d" % (w + 1), 14, UI.MUTED, "bold"))
		var tiles := UI.grid(3, 3)
		for i in foe_defs.size():
			if int(req.foes[i].get("wave", 0)) == w:
				tiles.add_child(_foe_tile(i, 42.0))
		c.add_child(tiles)
		box.add_child(c)
		g.add_child(box)
	return g


func _levels() -> String:
	var lo := 99
	var hi := 0
	for f: Dictionary in req.foes:
		lo = mini(lo, f.get("level", 1))
		hi = maxi(hi, f.get("level", 1))
	return "Stufe %d" % lo if lo == hi else "Stufe %d bis %d" % [lo, hi]


func _plan_sheet() -> Control:
	var simple: int = req.get("simple", 0)
	var card := UI.card("card")
	var c := UI.col(9)
	card.add_child(c)
	if req.get("tip", "") != "":
		var tip := UI.card("gold")
		var tr := UI.row(8)
		tr.add_child(Glyph.create(&"info", 22, UI.INK))
		tr.add_child(UI.rich(req.tip, 16))
		tip.add_child(tr)
		c.add_child(tip)
	# Wer
	var r := UI.row(7)
	var team := slots
	var px := 76.0 if count <= 3 else 62.0
	for i in team.size():
		var a: Dictionary = team[i]
		if a.is_empty() and simple > 0:
			continue
		var tile := ArcTile.of_arc(a, px) if not a.is_empty() else ArcTile.create(px)
		tile.fit = _fit(a)
		var k := i
		tile.pressed.connect(func() -> void: _open_bench(k))
		tile.disabled = not _can_change()
		_tiles.append(tile)
		r.add_child(tile)
	r.add_child(UI.spacer(true))
	var side := UI.col(5)
	side.alignment = BoxContainer.ALIGNMENT_CENTER
	for t in _traits():
		side.add_child(t)
	r.add_child(side)
	c.add_child(r)
	# Aufstellung
	if simple != 1:
		var g := UI.row(6)
		for f in PlanData.FORMATIONS:
			var known: bool = Game.s.formations.has(String(f))
			var b := PlanButton.create(f, PlanData.FORMATION[f].name if known else "?", _set_formation.bind(f), 68)
			b.locked = not known
			b.disabled = not known
			b.on = f == formation
			b.mark = PlanData.matchup(f, StringName(foe_plan.formation)) if known else 0
			_plan_buttons[f] = b
			g.add_child(b)
		c.add_child(g)
		c.add_child(_formation_text())
	if simple == 0 or simple == 3:
		var g := UI.row(6)
		for t in PlanData.TACTICS:
			var known: bool = Game.s.tactics.has(String(t))
			var b := PlanButton.create(t, PlanData.TACTIC[t].name if known else "?", _set_tactic.bind(t), 60)
			b.locked = not known
			b.disabled = not known
			b.on = t == tactic
			_plan_buttons[t] = b
			g.add_child(b)
		c.add_child(g)
		var tx := UI.label(PlanData.TACTIC[tactic].text, 15, UI.MUTED, "text", true)
		tx.name = "tactic_text"
		tx.custom_minimum_size.y = 40
		_plan_buttons["tactic_text"] = tx
		c.add_child(tx)
	var go := UI.row(8)
	if simple == 0 or simple == 3:
		var fix := UI.button("", _to_workshop, "", &"gear", 58)
		fix.custom_minimum_size.x = 62
		go.add_child(fix)
	var start := UI.button("Kampf!", _begin, "Primary", &"sword", 58)
	start.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	go.add_child(start)
	c.add_child(go)
	return card


## Zwischen Plan und Kampf umbauen: Werkstatt auf, danach steht der Plan wieder da
func _to_workshop(tip := {}) -> void:
	var team := own()
	if tip.is_empty():
		tip = Insight.build_tip(team, count)
	await Main.it.workshop(tip.get("uid", team[0].uid if not team.is_empty() else -1), tip.get("tab", "skill" if Workshop.open_tab("skill") else "team"), count)


func _enter_tree() -> void:
	if is_node_ready() and mode == "plan":
		_assign()
		show_plan()


## Zurück-Taste
func back() -> void:
	match mode:
		"plan":
			if req.get("can_leave", true):
				_leave()
		"fight":
			_pause()


func _formation_text() -> Control:
	var l := UI.rich("", 15, UI.MUTED)
	l.custom_minimum_size.y = 40
	_plan_buttons["formation_text"] = l
	_write_formation(l)
	return l


func _write_formation(l: RichTextLabel) -> void:
	var F: Dictionary = PlanData.FORMATION[formation]
	var e: Dictionary = PlanData.FORMATION[StringName(foe_plan.formation)]
	var m := PlanData.matchup(formation, StringName(foe_plan.formation))
	var t := "[b]%s:[/b] %s" % [F.goal, F.text]
	if m > 0:
		t = "[color=#2f7d4f][b]Vorteil gegen %s: %s.[/b][/color] %s" % [e.name, PlanData.edge_text(formation, count), F.why]
	elif m < 0:
		t = "[color=#c43d3d][b]Nachteil: %s bekommt %s.[/b][/color] %s" % [e.name, PlanData.edge_text(StringName(foe_plan.formation), count), e.why]
	var note := Insight.plan_note(slots, formation, count) if req.get("simple", 0) == 0 else ""
	if note != "":
		t += " [color=#a35a00][b]%s[/b][/color]" % note
	l.text = t


func _traits() -> Array:
	var members: Array = []
	for a: Dictionary in slots:
		if not a.is_empty():
			var d := ArcData.arc(a.arc)
			members.append({def = d, faction = d.faction})
	var out: Array = []
	var st := Traits.side_traits(members)
	for f: StringName in st:
		if st[f].stage > 0 and Traits.NAMES.has(f):
			var name_: String = Traits.NAMES[f]
			var b := UI.button("", func() -> void:
				var m := Modal.open(self, "Verbund: " + name_)
				m.body.add_child(UI.label("ARCs derselben Fraktion helfen einander.", 17, UI.MUTED, "text", true))
				for k in 3:
					var row := UI.row(8)
					row.add_child(UI.chip("ab %d" % [2, 3, 5][k], UI.PLAYER if st[f].stage == k + 1 else UI.SUNK, Color.WHITE if st[f].stage == k + 1 else UI.INK))
					row.add_child(UI.label(Traits.effect_text(f, k + 1), 16, UI.INK if st[f].stage == k + 1 else UI.MUTED, "text", true))
					m.body.add_child(row), "Quiet", &"", 26)
			b.add_theme_stylebox_override("normal", UI.box(UI.FACTION[f], Color.TRANSPARENT, 0, 5, Vector4(8, 2, 8, 2)))
			b.add_theme_stylebox_override("hover", UI.box(UI.FACTION[f], Color.TRANSPARENT, 0, 5, Vector4(8, 2, 8, 2)))
			b.add_theme_font_size_override("font_size", 14)
			b.text = "%s ×%d" % [name_, st[f].effective]
			if f == &"solaris":
				for k: String in ["font_color", "font_hover_color", "font_pressed_color"]:
					b.add_theme_color_override(k, Color.WHITE)
			out.append(b)
	return out


func _set_formation(f: StringName) -> void:
	formation = f
	Game.s.formation = String(f)
	for k in PlanData.FORMATIONS:
		if _plan_buttons.has(k):
			_plan_buttons[k].set_on(k == f)
	_assign()
	_write_formation(_plan_buttons["formation_text"])
	_refresh_tiles()
	_preview()


func _set_tactic(t: StringName) -> void:
	tactic = t
	Game.s.tactic = String(t)
	for k in PlanData.TACTICS:
		if _plan_buttons.has(k):
			_plan_buttons[k].set_on(k == t)
	_plan_buttons["tactic_text"].text = PlanData.TACTIC[t].text


## Lädt sein Charger diese Gegner schnell (1) oder langsam (−1) auf? Es zählt, woraus die meisten sind, ARCs mehr als Drohnen.
func _fit(a: Dictionary) -> int:
	if a.is_empty() or a.charger == "":
		return 0
	var sum := 0
	for d: Dictionary in foe_defs:
		var m: Dictionary = ElementData.MATERIAL.get(d.faction, {})
		var w := 1 if d.drone != &"" else 3
		sum += w if m.get("weak", &"") == StringName(a.charger) else (-w if m.get("tough", &"") == StringName(a.charger) else 0)
	return signi(sum)


## Kacheln neu zeichnen, ohne die ganze Karte neu zu bauen
func _refresh_tiles() -> void:
	var k := 0
	for a: Dictionary in slots:
		if k >= _tiles.size():
			return
		if a.is_empty() and req.get("simple", 0) > 0:
			continue
		var t := _tiles[k]
		var n := ArcTile.of_arc(a, t.size.x) if not a.is_empty() else ArcTile.create(t.size.x)
		n.fit = _fit(a)
		for p: String in ["portrait", "level", "faction", "klass", "charger", "fit", "points", "empty"]:
			t.set(p, n.get(p))
		n.free()
		t.queue_redraw()
		k += 1


## Auswahl: Wer steht auf diesem Platz?
func _open_bench(i: int) -> void:
	view.mark_place(i, true)
	var m := Modal.open(self, "Wer steht hier? Platz: " + _role_name(i))
	m.closed.connect(func() -> void: view.mark_place(i, false))
	m.body.add_child(UI.label("Tippe auf einen ARC aus deinem Trupp. Steht er schon auf dem Feld, tauschen die beiden ihre Plätze. Von jedem Typ kämpft nur einer.", 16, UI.MUTED, "text", true))
	var g := HFlowContainer.new()
	g.add_theme_constant_override("h_separation", 8)
	g.add_theme_constant_override("v_separation", 8)
	var now: Dictionary = slots[i]
	var list := Game.crew()
	list.sort_custom(func(a, b): return a.level > b.level if a.level != b.level else a.uid < b.uid)
	for a: Dictionary in list:
		var box := UI.col(0)
		var t := ArcTile.of_arc(a, 84)
		t.on = not now.is_empty() and a.uid == now.uid
		if slots.any(func(o: Dictionary) -> bool: return not o.is_empty() and o.uid == a.uid):
			t.badge = &"check"
		t.pressed.connect(func() -> void:
			m.close()
			_put(i, a))
		box.add_child(t)
		var l := UI.label(a.name, 13, UI.INK, "bold")
		l.custom_minimum_size.x = 84
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		l.clip_text = true
		box.add_child(l)
		g.add_child(box)
	var s := UI.scroll(g)
	s.custom_minimum_size.y = minf(420.0, 112.0 * ceilf(list.size() / 5.0))
	m.body.add_child(s)
	UI.pass_through(g)


func _role_name(i: int) -> String:
	match PlanData.slots(formation, count)[i][0]:
		&"tip": return "Spitze"
		&"front": return "Vorn"
		&"flank_l", &"flank_r": return "Flanke"
	return "Hinten"


## Stellt einen ARC auf Platz i. Stand er oder einer seines Typs schon auf dem Feld, bekommt der Verdrängte dessen Platz.
func _put(i: int, a: Dictionary) -> void:
	var old: Dictionary = slots[i]
	for k in slots.size():
		if k != i and not slots[k].is_empty() and (slots[k].uid == a.uid or slots[k].arc == a.arc):
			slots[k] = old
	slots[i] = a
	var ids: Array = []
	for o: Dictionary in slots:
		if not o.is_empty():
			ids.append(o.uid)
	if count <= Game.TEAM:
		Game.s.team = ids
	else:
		Game.s.squad = ids
	Game.set_places(count, formation, slots)
	Game.set_flag("field_tap")
	_refresh_sheet()


## Zwei Plätze tauschen, auch mit einem leeren
func _swap(from: int, to: int) -> void:
	var a: Dictionary = slots[from]
	slots[from] = slots[to]
	slots[to] = a
	Game.set_places(count, formation, slots)
	Game.set_flag("field_drag")
	_refresh_sheet()


func _refresh_sheet() -> void:
	UI.clear(_bottom)
	_tiles.clear()
	_plan_buttons.clear()
	_bottom.add_child(_hint())
	_bottom.add_child(_plan_sheet())
	_preview()
	_frame()


func _leave() -> void:
	finished.emit({outcome = &"left", caught = []})


# ---------------------------------------------------------------- KAMPF

func _begin() -> void:
	var any := false
	for a: Dictionary in slots:
		any = any or not a.is_empty()
	if not any:
		return
	mode = "fight"
	touch.set_active(false)
	_tries += 1
	var catch_on: bool = req.get("can_catch", false)
	var setup := {
		seed = int(req.get("seed", 1)) * 31 + _tries * 7, wild = catch_on, arena = view.arena,
		capsules = Game.s.capsules if catch_on else 0, traits = [true, true],
		plans = [{formation = formation, tactic = tactic}, {formation = StringName(foe_plan.formation), tactic = StringName(foe_plan.tactic)}],
		sides = [PlanData.placements(_own_entries(), formation, 0, view.arena, count), _foe_placements()],
	}
	setup.merge(PlanData.RULES)
	battle = Battle.create(setup)
	view.start(battle)
	view.speed = _speed
	overlay.show_bars = true
	UI.clear(_top)
	UI.clear(_bottom)
	_tiles.clear()
	_plan_buttons.clear()
	_top.add_child(_fight_bar())
	_bottom.add_child(_fight_sheet())
	_frame()
	Sound.play("start")


func _fight_bar() -> Control:
	var r := UI.row(8)
	r.mouse_filter = MOUSE_FILTER_IGNORE
	r.add_child(UI.button("", _pause, "", &"pause", 46))
	r.add_child(UI.spacer(true))
	_foes = UI.row(4)
	_foes.mouse_filter = MOUSE_FILTER_IGNORE
	r.add_child(_foes)
	_fill_foes()
	r.add_child(UI.spacer(true))
	var p := UI.card("dark")
	_time = UI.label("0:00", 18, Color.WHITE, "head")
	_time.custom_minimum_size.x = 44
	_time.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	p.add_child(_time)
	r.add_child(p)
	var sp := UI.button("%d×" % int(_speed), Callable(), "", &"", 46)
	sp.custom_minimum_size.x = 58
	sp.pressed.connect(func() -> void:
		_speed = 2.0 if _speed < 2.0 else 1.0
		if view.running and view.speed > 0.0:
			view.speed = _speed
		sp.text = "%d×" % int(_speed))
	r.add_child(sp)
	return r


## Wer steht mir gegenüber? Die Gegner dieser Welle als kleine Kacheln
func _fill_foes() -> void:
	for t: ArcTile in _foes.get_children():
		_tiles.erase(t)
	UI.clear(_foes)
	_foes.set_meta("wave", battle.wave)
	var list := battle.units.filter(func(u: Unit) -> bool: return u.side == 1 and u.reserve_wave <= 0 and (u.alive or battle.wave == 0))
	for u: Unit in list:
		var t := ArcTile.create(48.0 if list.size() <= 5 else 40.0, u.def.id)
		t.side = 1
		t.faction = u.faction
		t.hp = 1.0
		t.mouse_filter = MOUSE_FILTER_IGNORE
		t.set_meta("unit", u.id)
		_tiles.append(t)
		_foes.add_child(t)


func _fight_sheet() -> Control:
	var card := UI.card("card")
	var c := UI.col(9)
	card.add_child(c)
	var r := UI.row(7)
	var px := 78.0 if count <= 3 else 64.0
	for u in battle.units:
		if u.side == 0:
			var t := ArcTile.create(px, u.def.id)
			t.faction = u.faction
			t.charger = u.def.get("charger", &"")
			t.hp = 1.0
			t.set_meta("unit", u.id)
			_tiles.append(t)
			r.add_child(t)
	r.add_child(UI.spacer(true))
	if req.get("can_catch", false):
		_capsule = PlanButton.create(&"capsule", "Kapsel", _throw, px)
		_capsule.size_flags_horizontal = Control.SIZE_SHRINK_END
		_capsule.custom_minimum_size.x = 104 if count <= 3 else 84
		_capsule.disabled = true
		r.add_child(_capsule)
	else:
		_capsule = null
	c.add_child(r)
	if req.get("simple", 0) in [0, 3]:
		var g := UI.row(6)
		for t in PlanData.TACTICS:
			if not Game.s.tactics.has(String(t)):
				continue
			var b := PlanButton.create(t, PlanData.TACTIC[t].name, _switch.bind(t), 60)
			b.on = t == battle.tactic[0]
			_plan_buttons[t] = b
			g.add_child(b)
		c.add_child(g)
	return card


func _switch(t: StringName) -> void:
	if battle and battle.switch_tactic(0, t):
		tactic = t


func _throw() -> void:
	if battle and battle.throw_capsule():
		Game.s.capsules -= 1


func _pause() -> void:
	view.speed = 0.0
	var m := Modal.open(self, "Pause")
	m.closed.connect(func() -> void:
		if mode == "fight":
			view.speed = _speed)
	m.body.add_child(UI.button("Weiter", m.close, "Primary", &"play", 54))
	m.body.add_child(UI.button("Neu planen", func() -> void:
		mode = "plan"
		m.close()
		_restart(), "", &"swap", 54))
	if req.get("can_leave", true):
		m.body.add_child(UI.button("Rückzug", func() -> void:
			mode = "over"
			m.close()
			finished.emit({outcome = &"left", caught = []}), "", &"back", 54))


func _restart() -> void:
	show_plan()


func _process(dt: float) -> void:
	_step_banner(dt)
	if mode != "fight" or battle == null:
		return
	var sec := battle.ms / 1000
	_time.text = "%d:%02d" % [sec / 60, sec % 60]
	_time.add_theme_color_override("font_color", Color("ffb08a") if battle.overheat_pm() > 1000 else Color.WHITE)
	if _foes.get_meta("wave") != battle.wave:
		_fill_foes()
	for t in _tiles:
		if t.act > 0.0:
			t.act = maxf(0.0, t.act - dt * maxf(view.speed, 0.4) / 1.1)
			t.queue_redraw()
		var u := battle.units[t.get_meta("unit")]
		var total := float(u.max_hp + u.max_sp) * 1000.0
		var hp := clampf(u.hp / total, 0.0, 1.0)
		var sp := clampf(u.sp / total, 0.0, 1.0)
		var ch := battle.pulse_fraction_pm(u) / 1000.0
		if absf(hp - t.hp) > 0.004 or absf(sp - t.sp) > 0.004 or absf(ch - t.charge) > 0.02 or t.down != not u.alive:
			t.hp = hp
			t.sp = sp
			t.charge = ch
			t.down = not u.alive
			t.queue_redraw()
	for k: Variant in _plan_buttons:
		var b: PlanButton = _plan_buttons[k]
		b.set_on(k == battle.tactic[0])
		b.set_cool(clampf((battle.tactic_ready_ms[0] - battle.ms) / 8000.0, 0.0, 1.0))
		b.disabled = not battle.can_switch_tactic(0)
	if _capsule:
		var tg := battle.capsule_target()
		var ready := battle.can_throw_capsule()
		var txt := "Kapsel ×%d" % battle.capsules
		if ready:
			txt = "Fangen %d %%" % roundi(battle.catch_chance_pm(tg) / 10.0)
		if _capsule.title != txt or _capsule.disabled == ready:
			_capsule.title = txt
			_capsule.disabled = not ready
			_capsule.gold = ready
			_capsule.queue_redraw()


# ---------------------------------------------------------------- Einblendungen

func _push_banner(text: String, sub: String, col: Color) -> void:
	_banner_q.append([text, sub, col])


func _step_banner(dt: float) -> void:
	if _banner:
		_banner_t -= dt
		if _banner_t < 0.25:
			_banner.modulate.a = maxf(0.0, _banner_t / 0.25)
		if _banner_t <= 0.0 or (_banner_q.size() > 0 and _banner_t < 0.8):
			_banner.queue_free()
			_banner = null
		return
	if _banner_q.is_empty() or mode != "fight":
		return
	var b: Array = _banner_q.pop_front()
	_banner = UI.card("plate")
	var st: StyleBoxFlat = _banner.get_theme_stylebox("panel").duplicate()
	st.border_color = b[2]
	st.border_width_left = 7
	_banner.add_theme_stylebox_override("panel", st)
	_banner.mouse_filter = MOUSE_FILTER_IGNORE
	_banner.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	var c := UI.col(-2)
	var most := minf(size.x, _col.max_width) - 48.0
	c.add_child(UI.fitted(b[0], 21, b[2], "head", most))
	if b[1] != "":
		c.add_child(UI.fitted(b[1], 15, UI.MUTED, "text", most))
	_banner.add_child(c)
	_top.add_child(_banner)
	_banner_t = 1.9
	_banner.modulate.a = 0.0
	create_tween().tween_property(_banner, "modulate:a", 1.0, 0.12)


# ---------------------------------------------------------------- BERICHT

func _on_ended(outcome: StringName) -> void:
	mode = "over"
	Sound.play("win" if outcome == &"victory" else "lose")
	await get_tree().create_timer(1.15).timeout
	if is_inside_tree():
		_report(outcome)


func _report(outcome: StringName) -> void:
	var win := outcome == &"victory"
	mode = "report"
	overlay.show_bars = false
	Game.s.fights += 1
	var caught: Array = []
	var fighters: Array = []
	for u in battle.units:
		if u.side == 0:
			fighters.append(u.tag)
			var a := Game.arc(u.tag)
			if not a.is_empty():
				a.fights += 1
				a.kills += u.kills
		elif u.captured:
			var f: Dictionary = req.foes[u.tag]
			var a := Game.add_arc(f.arc, f.get("level", 1), f.get("quirk", "fair"), req.get("place", ""), true)
			Game.s.catches += 1
			caught.append(a.uid)
	var xp_rows: Array = []
	var gains: Array = []
	if win:
		Game.s.wins += 1
		var best := Insight.best_unit(battle)
		if best and not Game.arc(best.tag).is_empty():
			Game.arc(best.tag).mvp += 1
		var amount := Game.fight_xp(req.foes) * int(req.get("xp_pm", 1000)) / 1000
		xp_rows = Game.share_xp(fighters, amount, Game.foe_level(req.foes))
		gains = give_reward(req.get("reward", {}), Game.fight_scrap(req.foes))
	Game.save()
	_result = {outcome = outcome, caught = caught}
	UI.clear(_top)
	UI.clear(_bottom)
	_tiles.clear()
	_plan_buttons.clear()
	_top.add_child(_verdict(outcome))
	_bottom.add_child(_report_card(win, fighters, xp_rows, gains, caught))
	_frame()


## Beute gutschreiben. Ergebnis: Liste {glyph, text} zum Anzeigen
static func give_reward(r: Dictionary, scrap := 0) -> Array:
	var out: Array = []
	scrap += int(r.get("scrap", 0))
	if scrap > 0:
		Game.s.scrap += scrap
		out.append({glyph = &"scrap", text = "+%d Schrott" % scrap})
	if r.get("cores", 0) > 0:
		Game.s.cores += r.cores
		out.append({glyph = &"core", text = "+%d Energiekern" % r.cores})
	if r.get("capsules", 0) > 0:
		Game.s.capsules = mini(Game.capsules_max(), Game.s.capsules + r.capsules)
		out.append({glyph = &"capsule", text = "+%d Kapseln" % r.capsules})
	if r.get("charger", "") != "":
		Game.add_charger(r.charger)
		out.append({glyph = StringName(r.charger), text = ElementData.INFO[StringName(r.charger)].charger})
	if r.get("formation", "") != "" and Game.learn_formation(r.formation):
		out.append({glyph = StringName(r.formation), text = "Aufstellung gelernt: %s" % PlanData.FORMATION[StringName(r.formation)].name})
	if r.get("tactic", "") != "" and Game.learn_tactic(r.tactic):
		out.append({glyph = StringName(r.tactic), text = "Taktik gelernt: %s" % PlanData.TACTIC[StringName(r.tactic)].name})
	return out


func _verdict(outcome: StringName) -> Control:
	var words := {&"victory": ["Gewonnen!", UI.PLAYER], &"defeat": ["Verloren", UI.ENEMY], &"retreat": ["Unentschieden", UI.MUTED]}
	var w: Array = words.get(outcome, words[&"defeat"])
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", UI.box(w[1], UI.INK, 3, 12, Vector4(34, 8, 34, 8), 4))
	p.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	p.add_child(UI.head(w[0], 38, Color.WHITE if outcome != &"defeat" else UI.INK))
	p.pivot_offset = Vector2(120, 30)
	p.scale = Vector2(0.6, 0.6)
	create_tween().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT).tween_property(p, "scale", Vector2.ONE, 0.28)
	return p


func _report_card(win: bool, fighters: Array, xp_rows: Array, gains: Array, caught: Array) -> Control:
	var card := UI.card("card")
	var c := UI.col(9)
	card.add_child(c)
	# Warum?
	var why := Insight.of(battle)
	var build := {}
	if not win:
		var team := fighters.map(func(uid: int) -> Dictionary: return Game.arc(uid)).filter(func(a: Dictionary) -> bool: return not a.is_empty())
		build = Insight.build_tip(team, count)
		var tip := Insight.box_tip(team, count)
		if tip.is_empty():
			tip = build
		if not tip.is_empty():
			why = why.filter(func(x: Dictionary) -> bool: return x.tone != 0) + [tip]
	for i: Dictionary in why:
		var tone: int = i.tone
		var row := UI.row(9)
		var bg: Color = [UI.GOLD_SOFT, UI.SUCCESS_SOFT, UI.DANGER_SOFT][tone if tone >= 0 else 2]
		var dot := UI.card("sunk")
		dot.add_theme_stylebox_override("panel", UI.box(bg, Color.TRANSPARENT, 0, 6, Vector4(6, 6, 6, 6)))
		dot.add_child(Glyph.create(i.glyph, 22, UI.INK))
		dot.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		row.add_child(dot)
		var l := UI.label(("Tipp: " if tone == 0 else "") + i.text, 17, UI.INK, "bold" if tone == 0 else "text", true)
		l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		row.add_child(l)
		c.add_child(row)
	for uid: int in caught:
		c.add_child(_caught_card(Game.arc(uid)))
	if win:
		c.add_child(UI.line())
		var r := UI.row(8)
		for row: Dictionary in xp_rows:
			if fighters.has(row.uid):
				r.add_child(_xp_box(row))
		c.add_child(r)
		if fighters.any(func(uid: int) -> bool: return Game.at_cap(Game.arc(uid)) and Game.arc(uid).xp >= Game.xp_need(Game.arc(uid).level)):
			c.add_child(UI.chip("Stufe %d ist die Grenze deines Schiffs. Das nächste Schiffsteil hebt sie." % Game.cap(), UI.SUNK, UI.INK, &"ship", 14))
		if not gains.is_empty():
			var g := HFlowContainer.new()
			g.add_theme_constant_override("h_separation", 6)
			g.add_theme_constant_override("v_separation", 6)
			for x: Dictionary in gains:
				g.add_child(UI.chip(x.text, UI.GOLD_SOFT, UI.INK, x.glyph, 16))
			c.add_child(g)
		c.add_child(UI.button("Weiter", func() -> void: finished.emit(_result), "Primary", &"next", 56))
	else:
		c.add_child(UI.label("Alle ARCs werden repariert. Du verlierst nichts.", 15, UI.MUTED, "text", true))
		var r := UI.row(8)
		if req.get("can_leave", true):
			var b := UI.button("Gehen", func() -> void: finished.emit(_result), "", &"back", 56)
			r.add_child(b)
		if not build.is_empty():
			r.add_child(UI.button("Umbauen", func() -> void:
				_restart()
				_to_workshop(build), "", &"gear", 56))
		var again := UI.button("Neuer Plan", _restart, "Primary", &"swap", 56)
		again.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		r.add_child(again)
		c.add_child(r)
	return card


func _caught_card(a: Dictionary) -> Control:
	var p := UI.card("gold")
	var r := UI.row(10)
	p.add_child(r)
	r.add_child(ArcTile.of_arc(a, 72))
	var c := UI.col(1)
	c.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	c.add_child(UI.head("%s gehört jetzt zu dir!" % a.name, 19))
	var q := QuirkData.info(a.quirk)
	c.add_child(UI.rich("[b]%s:[/b] %s" % [q.name, q.text], 15, UI.MUTED))
	c.add_child(UI.label("Er wartet im Lager auf dich. Dorthin kommst du am Kiel.", 15, UI.INK, "bold", true))
	r.add_child(c)
	return p


func _xp_box(row: Dictionary) -> Control:
	var a := Game.arc(row.uid)
	var c := UI.col(3)
	var t := ArcTile.of_arc(a, 70 if count <= 3 else 58)
	t.mouse_filter = MOUSE_FILTER_IGNORE
	c.add_child(t)
	var bar := ProgressBar.new()
	bar.show_percentage = false
	bar.custom_minimum_size = Vector2(0, 9)
	bar.add_theme_stylebox_override("background", UI.box(UI.INK, UI.INK, 2, 2, Vector4.ZERO))
	bar.add_theme_stylebox_override("fill", UI.box(UI.PERFECT, UI.INK, 2, 2, Vector4.ZERO))
	bar.max_value = maxi(1, Game.xp_need(a.level))
	bar.value = 0 if row.up > 0 else row.xp_before
	create_tween().tween_property(bar, "value", float(a.xp) if a.level < Build.MAX_LEVEL else bar.max_value, 0.6)
	c.add_child(bar)
	var l := UI.label("Stufe %d!" % a.level if row.up > 0 else "+%d" % row.gain, 14, UI.SUCCESS if row.up > 0 else UI.MUTED, "bold")
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	c.add_child(l)
	return c
