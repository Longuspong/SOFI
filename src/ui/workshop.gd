class_name Workshop
extends Control
## Werkstatt: das Team zusammenstellen und jeden ARC zu einem eigenen Charakter formen.
## Oben die Figur in voller Größe, unten fünf Seiten: Team, Wesen (Skilltree), Charger, Werte, Bauen.

signal finished

const TABS := [["team", "Team", &"team"], ["skill", "Wesen", &"star"], ["charger", "Charger", &"charger"], ["stats", "Werte", &"info"], ["craft", "Bauen", &"scrap"]]
const NEED := {"skill": "tree", "charger": "charge", "craft": "antenna"}

var stage: WorkshopStage
var tab := "team"
var uid := -1
var count := 3

var _col: Column
var _top: VBoxContainer
var _name: Label
var _sub: Label
var _xp: ProgressBar
var _res: HBoxContainer
var _bottom: VBoxContainer
var _title_box: Control
var _node := ""
var _el := ""
## Material der Übungsziele auf der Charger-Seite
var _against := &""
var _overlay: UnitOverlay
var _slot := -1
var _detail: Control
var _tree: SkillTree
var _scroll_x := 0


static func create(p_uid: int, p_tab: String) -> Workshop:
	var w := Workshop.new()
	w.uid = p_uid
	w.tab = p_tab
	if Game.arc(p_uid).is_empty() and not Game.arcs().is_empty():
		var team := Game.team_arcs(3)
		w.uid = (team[0] if not team.is_empty() else Game.arcs()[0]).uid
	return w


static func open_tab(id: String) -> bool:
	return not NEED.has(id) or Story.reached(NEED[id])


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	theme = UI.theme()
	stage = WorkshopStage.create()
	add_child(stage)
	# Vorführung der Charger: dieselben Leisten und Zeichen wie im Kampf, nur größer
	_overlay = UnitOverlay.new()
	_overlay.view = stage.demo
	_overlay.zoom = 1.5
	_overlay.visible = false
	_overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	stage.demo.floating.connect(_overlay.add_text)
	stage.demo.called.connect(_overlay.add_call)
	add_child(_overlay)
	# Drehen mit dem Finger
	var turn := Control.new()
	turn.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	turn.gui_input.connect(func(e: InputEvent) -> void:
		if e is InputEventMouseMotion and e.button_mask & MOUSE_BUTTON_MASK_LEFT:
			stage.drag += e.relative.x)
	add_child(turn)
	_col = Column.create(620)
	add_child(_col)
	var v := UI.col(8)
	v.mouse_filter = MOUSE_FILTER_IGNORE
	_col.add_child(v)
	_top = UI.col(8)
	_top.mouse_filter = MOUSE_FILTER_IGNORE
	v.add_child(_top)
	var bar := UI.row(8)
	bar.mouse_filter = MOUSE_FILTER_IGNORE
	bar.add_child(UI.button("Fertig", func() -> void:
		Game.save()
		finished.emit(), "", &"back", 46))
	bar.add_child(UI.spacer(true))
	_res = UI.row(6)
	_res.mouse_filter = MOUSE_FILTER_IGNORE
	bar.add_child(_res)
	_top.add_child(bar)
	_title_box = _build_title()
	v.add_child(UI.spacer(true))
	v.add_child(_title_box)
	_bottom = UI.col(8)
	_bottom.mouse_filter = MOUSE_FILTER_IGNORE
	v.add_child(_bottom)
	resized.connect(_frame)
	if not open_tab(tab):
		tab = "team"
	refresh()


func arc() -> Dictionary:
	return Game.arc(uid)


## Name, Stufe und Charakter schweben über der Karte
func _build_title() -> Control:
	var p := UI.card("plate")
	p.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	var c := UI.col(1)
	p.add_child(c)
	var r := UI.row(8)
	_name = UI.head("", 25)
	r.add_child(_name)
	r.add_child(UI.button("", _rename, "Quiet", &"edit", 32))
	c.add_child(r)
	_sub = UI.label("", 16, UI.MUTED, "bold")
	c.add_child(_sub)
	_xp = ProgressBar.new()
	_xp.show_percentage = false
	_xp.custom_minimum_size = Vector2(170, 9)
	_xp.add_theme_stylebox_override("background", UI.box(UI.INK, UI.INK, 2, 2, Vector4.ZERO))
	_xp.add_theme_stylebox_override("fill", UI.box(UI.PERFECT, UI.INK, 2, 2, Vector4.ZERO))
	c.add_child(_xp)
	return p


func refresh() -> void:
	UI.clear(_res)
	for e: Array in [[&"scrap", Game.s.scrap], [&"core", Game.s.cores], [&"capsule", Game.s.capsules]]:
		if e[0] == &"capsule" and not Story.reached("catch"):
			continue
		var chip := UI.chip(str(e[1]), Color(UI.INK, 0.88), Color.WHITE, e[0], 17)
		chip.custom_minimum_size.y = 34
		_res.add_child(chip)
	_write_title()
	UI.clear(_bottom)
	var card := UI.card("card")
	_bottom.add_child(card)
	var c := UI.col(9)
	c.custom_minimum_size.y = 470 if tab != "team" else 520
	card.add_child(c)
	if tab in ["skill", "charger", "stats"]:
		c.add_child(_strip())
	match tab:
		"team": _page_team(c)
		"skill": _page_skill(c)
		"charger": _page_charger(c)
		"stats": _page_stats(c)
		"craft": _page_craft(c)
	_bottom.add_child(_nav())
	if tab == "team" or tab == "craft":
		var team := Game.team_arcs(count)
		if count <= 3 and team.size() == 3:
			team = [team[1], team[0], team[2]]
		stage.show_arcs(team, false)
	else:
		stage.show_arcs([arc()], true)
	_overlay.clear()
	_overlay.visible = tab == "charger"
	if tab == "charger":
		stage.show_demo(arc(), StringName(_el), _against)
	else:
		stage.end_demo()
	_title_box.visible = tab in ["skill", "charger", "stats"]
	_frame()


func _write_title() -> void:
	var a := arc()
	if a.is_empty():
		return
	_name.text = a.name
	var bits: Array[String] = ["Stufe %d" % a.level]
	if a.name != ArcData.arc(a.arc).name:
		bits.push_front(ArcData.arc(a.arc).name)
	var ch := character_line(a)
	if ch != "":
		bits.append(ch)
	_sub.text = "  ·  ".join(bits)
	_xp.visible = a.level < Build.MAX_LEVEL
	_xp.max_value = maxi(1, Game.xp_need(a.level))
	_xp.value = a.xp


## „Feuer-Wüterich“: Charger und stärkster Wesenszug in einem Wort
static func character_line(a: Dictionary) -> String:
	var ch := Game.character(a)
	var el := StringName(a.charger)
	if el == &"":
		return ch
	var pre: String = ElementData.INFO[el].name
	return "%s-%s" % [pre, ch] if ch != "" and not ch.contains(" ") else (pre if ch == "" else "%s, %s" % [ch, pre])


func _frame() -> void:
	await get_tree().process_frame
	if not is_inside_tree() or size.y < 10.0:
		return
	var top := _top.get_global_rect().end.y / size.y
	var low := _bottom.get_global_rect().position.y
	if _title_box.visible:
		low = _title_box.get_global_rect().position.y + 18.0
	stage.frame(size, top, low / size.y)


func _nav() -> Control:
	var g := UI.row(6)
	for t: Array in TABS:
		var id: String = t[0]
		var free := open_tab(id)
		var b := PlanButton.create(t[2], t[1], func() -> void: _go(id), 64)
		b.on = id == tab
		b.locked = not free
		if id == "skill" and free and not arc().is_empty():
			var n := 0
			for a: Dictionary in Game.arcs():
				n += Game.points(a)
			b.mark = 0
			if n > 0:
				var dot := Control.new()
				dot.mouse_filter = MOUSE_FILTER_IGNORE
				dot.draw.connect(func() -> void:
					dot.draw_circle(Vector2(12, 10), 8, UI.INK, true, -1, true)
					dot.draw_circle(Vector2(12, 10), 6, UI.PERFECT, true, -1, true))
				b.add_child(dot)
		g.add_child(b)
	return g


func _go(id: String) -> void:
	if not open_tab(id):
		var m := Modal.open(self, "Noch nicht")
		m.body.add_child(UI.label({"skill": "Wie man das Wesen eines ARCs formt, zeigt dir jemand im Außenposten.", "charger": "Du brauchst erst einen Charger.", "craft": "Bauen kannst du, sobald dir im Außenposten jemand Werkzeug leiht."}[id], 17, UI.MUTED, "text", true))
		return
	tab = id
	_slot = -1
	refresh()


## Leiste aller ARCs zum schnellen Wechseln
func _strip() -> Control:
	var r := UI.row(6)
	for a: Dictionary in sorted_arcs():
		var t := ArcTile.of_arc(a, 58)
		t.on = a.uid == uid
		t.pressed.connect(func() -> void:
			uid = a.uid
			_node = ""
			_el = ""
			refresh())
		r.add_child(t)
	var s := ScrollContainer.new()
	s.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	s.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_SHOW_NEVER
	s.custom_minimum_size.y = 60
	s.add_child(r)
	UI.pass_through(r)
	s.get_h_scroll_bar().value_changed.connect(func(v: float) -> void: _scroll_x = int(v))
	s.set_deferred("scroll_horizontal", _scroll_x)
	return s


## Team zuerst, dann nach Stufe
static func sorted_arcs() -> Array:
	var list := Game.arcs().duplicate()
	var rank := func(a: Dictionary) -> int:
		var i: int = Game.s.team.find(a.uid)
		var k: int = Game.s.squad.find(a.uid)
		return i if i >= 0 else (10 + k if k >= 0 else 100 - int(a.level))
	list.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var ra: int = rank.call(a)
		var rb: int = rank.call(b)
		return ra < rb if ra != rb else a.uid < b.uid)
	return list


# ---------------------------------------------------------------- Wesen (Skilltree)

func _page_skill(c: VBoxContainer) -> void:
	var a := arc()
	var open := Game.points(a)
	var rows := SkillData.rows_open(a.level)
	var r := UI.row(8)
	if open > 0:
		r.add_child(UI.chip("%d Entscheidung%s offen" % [open, "" if open == 1 else "en"], UI.PERFECT, UI.INK, &"star", 15))
	elif rows < SkillData.NODES:
		r.add_child(UI.chip("nächste ab Stufe %d" % SkillData.ROW_LEVEL[rows], UI.SUNK, UI.INK, &"star", 15))
	r.add_child(UI.label("In jeder Reihe lernt er einen von dreien.", 14, UI.MUTED, "text", true))
	c.add_child(r)
	if _node == "":
		_node = _suggest(a)
	_tree = SkillTree.create(a, _node)
	_tree.picked.connect(func(id: String) -> void:
		_node = id
		_write_node())
	c.add_child(_tree)
	_detail = UI.col(0)
	_detail.custom_minimum_size.y = 118
	c.add_child(_detail)
	_write_node()


## Erster Knoten einer offenen Reihe, sonst der zuletzt gelernte
func _suggest(a: Dictionary) -> String:
	for s in SkillData.NODES:
		for b in SkillData.BRANCHES:
			var id := SkillData.node_id(b, s)
			if SkillData.in_row(a.nodes, s) == "" and Game.node_block(a, id) == "":
				return id
	return a.nodes.back() if not a.nodes.is_empty() else "0.0"


func _write_node() -> void:
	UI.clear(_detail)
	var a := arc()
	var n := SkillData.node(a.arc, _node)
	var branch: Dictionary = SkillData.tree(a.arc)[SkillData.branch_of(_node)]
	var card := UI.card("sunk")
	var all := UI.col(2)
	card.add_child(all)
	var r := UI.row(10)
	all.add_child(r)
	var c := UI.col(1)
	c.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	c.add_child(UI.label("%s: %s" % [branch.name, branch.text], 14, UI.MUTED, "text", true))
	c.add_child(UI.head(n[0], 19))
	# Der Satz bekommt die volle Breite, sonst bricht er neben dem Knopf fünfmal um
	all.add_child(UI.label(SkillText.node(a.arc, _node), 16, UI.INK, "text", true))
	if SkillData.needs_element(a.arc, _node) and Game.compile(a).weapon.element.is_empty():
		all.add_child(UI.label("Wirkt nur mit einem Charger.", 14, UI.DANGER, "bold", true))
	var lost := Game.key_lost(a, _node)
	if lost != "":
		all.add_child(UI.label("Dann ruht sein Schlüsselknoten %s. Der Kern bleibt eingebaut." % SkillData.node(a.arc, lost)[0], 14, UI.DANGER, "bold", true))
	r.add_child(c)
	var why := Game.node_block(a, _node)
	var cost := Game.node_cost(a, _node)
	var side := UI.col(4)
	side.alignment = BoxContainer.ALIGNMENT_CENTER
	if why == "":
		var b := UI.button("Lernen" if cost == 0 else "Umlernen", func() -> void:
			if Game.take_node(a, _node):
				Sound.play("caught")
				stage.cheer()
				_node = _next_after(a, _node)
				refresh(), "Primary" if cost == 0 else "", &"", 52)
		b.custom_minimum_size.x = 118
		side.add_child(b)
		if cost > 0:
			side.add_child(UI.chip("%d Schrott" % cost, UI.SURFACE, UI.INK, &"scrap", 14))
		if SkillData.is_key(_node) and not a.keys.has(_node):
			side.add_child(UI.chip("1 Energiekern", UI.GOLD_SOFT, UI.INK, &"core", 14))
	elif why == "gelernt":
		side.add_child(UI.chip("gelernt", UI.PLAYER, Color.WHITE, &"check", 15))
	else:
		var l := UI.label(why, 14, UI.MUTED, "bold", true)
		l.custom_minimum_size.x = 136
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		side.add_child(l)
	r.add_child(side)
	_detail.add_child(card)


## Weiter zur nächsten offenen Reihe, dort beim selben Wesenszug
func _next_after(a: Dictionary, id: String) -> String:
	for row in SkillData.NODES:
		if SkillData.in_row(a.nodes, row) != "":
			continue
		for b in SkillData.BRANCHES:
			var n := SkillData.node_id((SkillData.branch_of(id) + b) % SkillData.BRANCHES, row)
			if Game.node_block(a, n) == "":
				return n
	return id


# ---------------------------------------------------------------- Charger

func _page_charger(c: VBoxContainer) -> void:
	var a := arc()
	if _el == "":
		_el = a.charger if a.charger != "" else _first_stock()
	var el := StringName(_el)
	var info: Dictionary = ElementData.INFO[el]
	var g := UI.row(7)
	for k: StringName in ElementData.KEYS:
		var card := ElementCard.create(k, Game.s.chargers.get(String(k), 0), a.charger == String(k), el == k)
		card.pressed.connect(func() -> void:
			Sound.ui("tap")
			_el = String(k)
			refresh())
		g.add_child(card)
	c.add_child(g)
	# Gegen welches Material? Umschalten tauscht die Übungsziele auf der Bühne
	if _against == &"":
		_against = &"factory10" if ElementData.MATERIAL[&"factory10"].weak == el else &"solaris"
	var card := UI.card("sunk")
	var k := UI.col(8)
	card.add_child(k)
	k.add_child(ChargeSteps.create(el, TestBench.measure(a, el, _against).hits))
	var d := ArcData.arc(a.arc)
	var pace := ElementData.pace(d.name, Game.compile(a).weapon.attack_speed)
	if pace != "":
		k.add_child(UI.label(pace, 15, UI.MUTED, "bold", true))
	k.add_child(UI.label("%s %s" % [info.text, info.use], 16, UI.INK, "text", true))
	if d.weapon.element.get("element", &"") == el:
		var luck := UI.row(0)
		luck.add_child(UI.chip("%s liegt %s: lädt schneller" % [info.name, d.name], UI.GOLD_SOFT, UI.INK, &"star", 14))
		k.add_child(luck)
	var r := UI.row(7)
	for f: StringName in [&"factory10", &"solaris"]:
		r.add_child(_against_button(a, el, f))
	k.add_child(r)
	c.add_child(card)
	c.add_child(UI.spacer(true))
	if a.charger == _el:
		c.add_child(UI.button("Herausnehmen", func() -> void:
			Game.set_charger(a, "")
			stage.set_element(&"")
			refresh(), "", &"close", 54))
	elif Game.s.chargers.get(_el, 0) > 0:
		c.add_child(UI.button("%s einsetzen" % info.charger, func() -> void: _insert(a, el), "Primary", el, 54))
	elif open_tab("craft"):
		var b := UI.button("Bauen: %d Schrott" % Game.CHARGER_COST, func() -> void:
			Game.s.scrap -= Game.CHARGER_COST
			Game.add_charger(_el)
			_insert(a, el), "Gold", &"scrap", 54)
		b.disabled = Game.s.scrap < Game.CHARGER_COST
		c.add_child(b)
	else:
		var b := UI.button("Keiner im Lager", Callable(), "", &"", 54)
		b.disabled = true
		c.add_child(b)


## „Holz: 3 Treffer“ mit grünem oder rotem Pfeil, wenn das Material anfällig oder zäh ist
func _against_button(a: Dictionary, el: StringName, f: StringName) -> Button:
	var m: Dictionary = ElementData.MATERIAL[f]
	var fit := 1 if m.weak == el else (-1 if m.tough == el else 0)
	var n: int = TestBench.measure(a, el, f).hits
	var b := UI.button("%s: %d Treffer" % [m.name, n] if n > 0 else "%s: sehr langsam" % m.name, func() -> void:
		_against = f
		refresh(), "On" if _against == f else "", [&"down", &"plain", &"up"][fit + 1], 44)
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	b.add_theme_font_size_override("font_size", 16)
	return b


func _insert(a: Dictionary, el: StringName) -> void:
	Game.set_charger(a, String(el))
	Sound.play("proc_" + String(el))
	refresh()


func _first_stock() -> String:
	for el: StringName in ElementData.KEYS:
		if Game.s.chargers.get(String(el), 0) > 0:
			return String(el)
	return "fire"


# ---------------------------------------------------------------- Werte

func _page_stats(c: VBoxContainer) -> void:
	var a := arc()
	var d := Game.compile(a)
	var base := Build.compile(a.arc, {level = a.level})
	var v := UI.col(9)
	var box := StatBars.create(d, base)
	v.add_child(box)
	var q := QuirkData.info(a.quirk)
	v.add_child(ArcInfo._fact(&"star", "Eigenart: " + q.name, q.text))
	v.add_child(ArcInfo._fact(&"clock", d.weapon.ability.name, d.weapon.ability.text))
	v.add_child(ArcInfo._fact(d.arc_class, d.type.passive_name, d.type.passive_text))
	v.add_child(ArcInfo._fact(&"info", d.arc_passive_name, d.arc_passive_text))
	var from: String = " aus: " + a.from if a.from != "" else ""
	v.add_child(ArcInfo._fact(&"flag", "Laufbahn", "%d Kämpfe, %d besiegt, %d Mal bester ARC.%s" % [a.fights, a.kills, a.mvp, (" Gefunden" + from + ".") if from != "" else ""]))
	if Game.can_release(a):
		v.add_child(UI.button("Freilassen (+%d Schrott)" % Game.scrap_for(a), func() -> void:
			Modal.ask(self, "%s freilassen?" % a.name, "Er läuft zurück in die Wildnis und lässt %d Schrott da. Sein Charger bleibt bei dir. Das lässt sich nicht rückgängig machen." % Game.scrap_for(a), "Freilassen", func() -> void:
				Game.release(a.uid)
				uid = Game.team_arcs(3)[0].uid
				refresh(), "Behalten", "Danger"), "", &"trash", 48))
	var s := UI.scroll(v)
	s.custom_minimum_size.y = 396
	c.add_child(s)
	UI.pass_through(v)


func _rename() -> void:
	var a := arc()
	var m := Modal.open(self, "Neuer Name")
	var e := LineEdit.new()
	e.max_length = 14
	e.text = a.name
	e.select_all_on_focus = true
	m.body.add_child(e)
	m.body.add_child(UI.button("So heißt er jetzt", func() -> void:
		var n := e.text.strip_edges()
		a.name = n if n != "" else ArcData.arc(a.arc).name
		m.close()
		refresh(), "Primary", &"check", 52))


# ---------------------------------------------------------------- Team

func _page_team(c: VBoxContainer) -> void:
	var r := UI.row(8)
	for e: Array in [[3, "Wilde: 3 gegen 3"], [5, "Rivalen: 5 gegen 5"]]:
		var b := UI.button(e[1], func() -> void:
			count = e[0]
			_slot = -1
			refresh(), "On" if count == e[0] else "", &"", 44)
		b.add_theme_font_size_override("font_size", 16)
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		b.disabled = e[0] == 5 and not Story.reached("back")
		r.add_child(b)
	c.add_child(r)
	var team := Game.team_arcs(count)
	var row := UI.row(7)
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	var px := 88.0 if count <= 3 else 84.0
	for i in count:
		var t := ArcTile.of_arc(team[i], px) if i < team.size() else ArcTile.create(px)
		t.on = _slot == i
		t.pressed.connect(func() -> void:
			_slot = -1 if _slot == i else i
			refresh())
		row.add_child(t)
	c.add_child(row)
	c.add_child(_mix(team))
	var chosen := arc()
	var in_team := team.any(func(a: Dictionary) -> bool: return a.uid == uid)
	c.add_child(UI.label("Wer soll auf diesen Platz?" if _slot >= 0 else "Tippe auf einen Platz und dann auf einen ARC. Von jedem Typ nur einer.", 15, UI.INK if _slot >= 0 else UI.MUTED, "bold" if _slot >= 0 else "text", true))
	c.add_child(_bonus(team))
	var g := HFlowContainer.new()
	g.add_theme_constant_override("h_separation", 7)
	g.add_theme_constant_override("v_separation", 7)
	for a: Dictionary in sorted_arcs():
		var t := ArcTile.of_arc(a, 74)
		t.on = _slot < 0 and a.uid == uid
		if team.any(func(o: Dictionary) -> bool: return o.uid == a.uid):
			t.badge = &"check"
		t.pressed.connect(func() -> void:
			uid = a.uid
			if _slot >= 0:
				Game.put(count, _slot, a.uid)
				Sound.play("caught")
				_slot = -1
			refresh())
		g.add_child(t)
	var s := UI.scroll(g)
	s.custom_minimum_size.y = 170
	c.add_child(s)
	UI.pass_through(g)
	if not chosen.is_empty():
		var info := UI.card("sunk")
		var ir := UI.row(8)
		info.add_child(ir)
		var q := QuirkData.info(chosen.quirk)
		var ic := UI.col(-1)
		ic.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		ic.add_child(UI.head(chosen.name, 18))
		var line := character_line(chosen)
		ic.add_child(UI.label("%s%s" % [q.name, " · " + line if line != "" else ""], 15, UI.MUTED))
		ir.add_child(ic)
		if in_team and team.size() > 1:
			ir.add_child(UI.button("Raus", func() -> void:
				for i in team.size():
					if team[i].uid == uid:
						Game.remove_from(count, i)
				refresh(), "", &"", 46))
		elif not in_team and team.size() < count and not team.any(func(o: Dictionary) -> bool: return o.arc == chosen.arc):
			ir.add_child(UI.button("Ins Team", func() -> void:
				Game.put(count, team.size(), uid)
				refresh(), "", &"", 46))
		ir.add_child(UI.button("Formen", func() -> void: _go("skill" if open_tab("skill") else ("charger" if open_tab("charger") else "stats")), "Primary", &"next", 46))
		c.add_child(info)


## Wie viele machen Schaden, halten vorn aus, helfen?
func _mix(team: Array) -> Control:
	var r := UI.row(6)
	r.alignment = BoxContainer.ALIGNMENT_CENTER
	var thin := Insight.lacks_damage(team, count)
	for e: Array in [[&"dps", "Schaden"], [&"frontliner", "Front"], [&"support", "Hilfe"]]:
		var n := 0
		for a: Dictionary in team:
			var k: StringName = ArcData.arc(a.arc).arc_class
			n += 1 if k == e[0] or (e[0] == &"support" and k != &"dps" and k != &"frontliner") else 0
		var warn: bool = thin and e[0] == &"dps"
		r.add_child(UI.chip("%s %d" % [e[1], n], UI.GOLD_SOFT if warn else UI.SUNK, UI.INK, e[0], 15))
	if thin:
		r.add_child(UI.label("Mehr Schaden wäre gut." if count > 3 else "Ohne Schaden wird es zäh.", 15, UI.INK, "bold"))
	return r


## Verbund: ARCs derselben Fraktion helfen einander
func _bonus(team: Array) -> Control:
	var members: Array = team.map(func(a: Dictionary) -> Dictionary:
		var d := ArcData.arc(a.arc)
		return {def = d, faction = d.faction})
	var st := Traits.side_traits(members)
	var box := UI.card("sunk")
	var v := UI.col(4)
	box.add_child(v)
	var some := false
	for f: StringName in st:
		if st[f].stage == 0 or not Traits.NAMES.has(f):
			continue
		some = true
		var r := UI.row(8)
		r.add_child(UI.chip("%s ×%d" % [Traits.NAMES[f], st[f].effective], UI.FACTION[f], UI.INK if f != &"solaris" else Color.WHITE, &"", 14))
		r.add_child(UI.label(_upper(Traits.effect_text(f, st[f].stage)) + ".", 14, UI.INK, "text", true))
		v.add_child(r)
	if not some:
		v.add_child(UI.label("Ab zwei ARCs derselben Fraktion gibt es einen Verbund-Bonus.", 14, UI.MUTED, "text", true))
	return box


static func _upper(s: String) -> String:
	return s.left(1).to_upper() + s.substr(1)


# ---------------------------------------------------------------- Bauen

func _page_craft(c: VBoxContainer) -> void:
	c.add_child(UI.label("Aus Schrott wird Nützliches. Schrott gibt es für jeden Sieg, in Kisten und fürs Freilassen.", 15, UI.MUTED, "text", true))
	if Story.reached("catch"):
		c.add_child(_craft_row(&"capsule", "Fangkapsel", "%d von %d dabei. Am Funkfeuer kostenlos." % [Game.s.capsules, Game.CAPSULES_MAX], Game.CAPSULE_COST, Game.s.capsules < Game.CAPSULES_MAX, func() -> void: Game.s.capsules += 1, UI.INK))
	for el: StringName in ElementData.KEYS:
		var info: Dictionary = ElementData.INFO[el]
		var n := 0
		for a: Dictionary in Game.arcs():
			n += 1 if a.charger == String(el) else 0
		c.add_child(_craft_row(el, info.charger, "%s. Im Lager %d, eingesetzt %d." % [info.does, Game.s.chargers.get(String(el), 0), n], Game.CHARGER_COST, true, func() -> void: Game.add_charger(String(el)), ElementData.color(el)))
	c.add_child(UI.spacer(true))
	var tip := UI.card("gold")
	var r := UI.row(8)
	r.add_child(Glyph.create(&"core", 26, UI.INK, UI.PERFECT))
	r.add_child(UI.label("Energiekerne kann man nicht bauen. Rivalen und große Herausforderungen geben sie her. Jeder öffnet einen Schlüsselknoten im Wesen eines ARCs.", 15, UI.INK, "text", true))
	tip.add_child(r)
	c.add_child(tip)


func _craft_row(glyph: StringName, title: String, text: String, cost: int, room: bool, cb: Callable, col: Color) -> Control:
	var card := UI.card("sunk")
	var r := UI.row(10)
	card.add_child(r)
	var icon := PanelContainer.new()
	icon.add_theme_stylebox_override("panel", UI.box(col, UI.INK, 2, 7, Vector4(8, 8, 8, 8)))
	icon.add_child(Glyph.create(glyph, 30, UI.INK if glyph != &"capsule" else Color.WHITE, col.lightened(0.55)))
	icon.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	r.add_child(icon)
	var c := UI.col(0)
	c.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	c.add_child(UI.head(title, 17))
	c.add_child(UI.label(text, 14, UI.MUTED, "text", true))
	r.add_child(c)
	var b := UI.button(str(cost), func() -> void:
		if Game.s.scrap >= cost:
			Game.s.scrap -= cost
			cb.call()
			Sound.play("chest")
			refresh(), "Gold", &"scrap", 46)
	b.custom_minimum_size.x = 84
	b.disabled = Game.s.scrap < cost or not room
	r.add_child(b)
	return card
