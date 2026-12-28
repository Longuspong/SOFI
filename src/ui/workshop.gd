class_name Workshop
extends Control
## Werkstatt auf zwei Ebenen (Nutzer, 28.12.2026: „Tabs intuitiver, übersichtlicher“):
## Überblick mit Trupp (wer kämpft), Lager (wer läuft mit, wer wartet) und Schiff (Ausbau, Stufengrenze, Kapseln).
## Das Lager ist an Bord des Kiel und nur dort offen (Nutzer, 28.12.2026).
## Einen ARC formen mit Skilltree, Charger und Werten. Links unten geht es zurück zum Überblick.

signal finished

## Seiten im Überblick
const BASE := [["team", "Trupp", &"team"], ["box", "Lager", &"box"], ["ship", "Schiff", &"ship"]]
## Seiten für einen einzelnen ARC
const FORM := [["skill", "Skilltree", &"star"], ["charger", "Charger", &"charger"], ["stats", "Werte", &"info"]]
const NEED := {"skill": "tree", "charger": "charge", "box": "tree", "ship": "antenna"}
const LOCKED := {"skill": "Wie man einen ARC formt, zeigt dir jemand im Außenposten.", "charger": "Du brauchst erst einen Charger.",
	"box": "Das Lager brauchst du, sobald du wilde ARCs fängst.", "ship": "Um dein Schiff kümmert sich jemand im Außenposten."}
const FILTERS := [["", "Alle", &""], ["dps", "Schaden", &"dps"], ["frontliner", "Front", &"frontliner"], ["support", "Hilfe", &"support"]]
const FAR := "Das Lager ist an Bord deines Kiel. Er steht am Außenposten und neben jedem Funkfeuer, das du eingeschaltet hast."
## Höhe der Karte unter dem Skilltree. Sie bleibt gleich, sonst rutscht der Baum beim Antippen unter dem Finger weg.
const DETAIL := 140.0
const BENCH_WORD := {500: "die Hälfte", 750: "drei Viertel"}

var stage: WorkshopStage
var tab := "team"
var uid := -1
var count := 3
## Steht der Monarc am Kiel? Nur dann ist das Lager offen.
var at_ship := false
## „Losfliegen“ gewählt: Nach der Werkstatt öffnet sich die Karte.
var fly := false

var _col: Column
var _top: VBoxContainer
var _name: Label
var _sub: Label
var _xp: ProgressBar
var _res: HBoxContainer
var _notes: VBoxContainer
var _bottom: VBoxContainer
var _title_box: Control
var _node := ""
var _el := ""
## Material der Übungsziele auf der Charger-Seite
var _against := &""
var _overlay: UnitOverlay
## Tausch: "in" = wer kommt für den gewählten Kämpfer, "for" = für wen kommt der gewählte (im Lager: wer aus dem Trupp macht Platz)
var _swap := ""
var _filter := ""
var _detail: Control
var _tree: SkillTree
var _scroll_x := 0
## Aus welcher Übersicht heraus wird der ARC geformt? "" = die Seite wurde direkt geöffnet
var _from := ""


static func create(p_uid: int, p_tab: String, p_at_ship := false) -> Workshop:
	var w := Workshop.new()
	w.uid = p_uid
	w.tab = p_tab
	w.at_ship = p_at_ship
	if Game.arc(p_uid).is_empty() and not Game.crew().is_empty():
		w.uid = Game.crew()[0].uid
	return w


static func open_tab(id: String) -> bool:
	return not NEED.has(id) or Story.reached(NEED[id])


## Hier und jetzt zu öffnen? Das Lager nur am Kiel.
func _open_here(id: String) -> bool:
	return open_tab(id) and (id != "box" or at_ship)


## Wer Werkzeug hat, baut Charger und Kapseln
static func can_craft() -> bool:
	return Story.reached("antenna")


static func shaping(id: String) -> bool:
	return FORM.any(func(t: Array) -> bool: return t[0] == id)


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
	bar.add_child(UI.button("Fertig", _leave, "", &"check", 46))
	bar.add_child(UI.spacer(true))
	_res = UI.row(6)
	_res.mouse_filter = MOUSE_FILTER_IGNORE
	bar.add_child(_res)
	_top.add_child(bar)
	_notes = UI.col(6)
	_notes.mouse_filter = MOUSE_FILTER_IGNORE
	v.add_child(_notes)
	_title_box = _build_title()
	v.add_child(UI.spacer(true))
	v.add_child(_title_box)
	_bottom = UI.col(8)
	_bottom.mouse_filter = MOUSE_FILTER_IGNORE
	v.add_child(_bottom)
	resized.connect(_frame)
	if not _open_here(tab):
		tab = "team"
	refresh()


func arc() -> Dictionary:
	return Game.arc(uid)


func _leave() -> void:
	Game.save()
	finished.emit()


## Zurück-Taste am Handy: erst zum Überblick, dann hinaus
func back() -> void:
	if shaping(tab) and _from != "":
		_go(_from)
	else:
		_leave()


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
	_settle()
	_write_title()
	UI.clear(_bottom)
	var card := UI.card("card")
	_bottom.add_child(card)
	var c := UI.col(9)
	card.add_child(c)
	if shaping(tab):
		c.custom_minimum_size.y = 470
		c.add_child(_strip())
	match tab:
		"team": _page_team(c)
		"box": _page_box(c)
		"ship": _page_ship(c)
		"skill": _page_skill(c)
		"charger": _page_charger(c)
		"stats": _page_stats(c)
	_bottom.add_child(_nav())
	_set_stage()
	_title_box.visible = shaping(tab)
	_frame()


## Zeigt jede Seite einen ARC, den es dort auch gibt?
func _settle() -> void:
	match tab:
		"team":
			if not Game.in_crew(uid) and not Game.crew().is_empty():
				uid = Game.crew()[0].uid
		"box":
			var list := _boxed()
			if not Game.in_crew(uid) and not list.any(func(a: Dictionary) -> bool: return a.uid == uid):
				uid = list[0].uid if not list.is_empty() else Game.crew()[0].uid


func _set_stage() -> void:
	_overlay.clear()
	_overlay.visible = tab == "charger"
	if tab == "charger":
		stage.show_arcs([arc()], true)
		stage.show_demo(arc(), StringName(_el), _against)
		return
	stage.end_demo()
	match tab:
		"team":
			var team := Game.team_arcs(count)
			if count <= 3 and team.size() == 3:
				team = [team[1], team[0], team[2]]
			stage.show_arcs(team, false)
		"ship": stage.show_ship(Game.s.ship)
		_: stage.show_arcs([arc()] if uid >= 0 else [], true)


func _write_title() -> void:
	var a := arc()
	if a.is_empty():
		return
	_name.text = a.name
	var bits: Array[String] = [level_line(a)]
	if a.name != ArcData.arc(a.arc).name:
		bits.push_front(ArcData.arc(a.arc).name)
	var ch := character_line(a)
	if ch != "":
		bits.append(ch)
	_sub.text = "  ·  ".join(bits)
	_xp.visible = a.level < Build.MAX_LEVEL
	_xp.max_value = maxi(1, Game.xp_need(a.level))
	_xp.value = a.xp


## „Stufe 7 von 12“: Die zweite Zahl ist die Grenze, die das Schiff setzt
static func level_line(a: Dictionary) -> String:
	return "Stufe %d von %d" % [a.level, maxi(a.level, Game.cap())] if Story.reached("antenna") else "Stufe %d" % a.level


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


## Kurze Meldung unter der Kopfzeile: was gerade passiert ist
func _say(text: String, glyph := &"check") -> void:
	UI.clear(_notes)
	var p := UI.card("dark")
	p.mouse_filter = MOUSE_FILTER_IGNORE
	p.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	var r := UI.row(8)
	r.add_child(Glyph.create(glyph, 22, UI.PERFECT, Color(1, 1, 1, 0.8)))
	r.add_child(UI.fitted(text, 17, Color.WHITE, "bold", 440.0))
	p.add_child(r)
	_notes.add_child(p)
	var tw := p.create_tween()
	tw.tween_interval(2.4)
	tw.tween_property(p, "modulate:a", 0.0, 0.4)
	tw.tween_callback(p.queue_free)


# ---------------------------------------------------------------- Reiter

func _nav() -> Control:
	var g := UI.row(6)
	var deep := shaping(tab)
	if deep:
		var home: Array = BASE[1] if at_ship and (_from == "box" or not Game.in_crew(uid)) else BASE[0]
		var b := PlanButton.create(&"back", home[1], func() -> void: _go(home[0]), 64)
		b.custom_minimum_size.x = 84
		b.size_flags_horizontal = Control.SIZE_FILL
		g.add_child(b)
		g.add_child(UI.spacer(false, Vector2(4, 0)))
	for t: Array in (FORM if deep else BASE):
		var id: String = t[0]
		var free := _open_here(id)
		var b := PlanButton.create(t[2], t[1], func() -> void: _go(id), 64)
		b.on = id == tab
		b.locked = not free
		if free and _waiting(id):
			_dot(b)
		g.add_child(b)
	return g


## Wartet auf dieser Seite etwas? Dann trägt ihr Reiter einen gelben Punkt.
func _waiting(id: String) -> bool:
	match id:
		"team": return open_tab("skill") and Game.crew().any(func(a: Dictionary) -> bool: return Game.points(a) > 0)
		"ship": return not Game.next_part().is_empty()
		"skill": return not arc().is_empty() and Game.points(arc()) > 0
	return false


static func _dot(b: Control) -> void:
	var dot := Control.new()
	dot.mouse_filter = MOUSE_FILTER_IGNORE
	dot.draw.connect(func() -> void:
		dot.draw_circle(Vector2(12, 10), 8, UI.INK, true, -1, true)
		dot.draw_circle(Vector2(12, 10), 6, UI.PERFECT, true, -1, true))
	b.add_child(dot)


func _go(id: String) -> void:
	if not _open_here(id):
		var far := open_tab(id)
		var m := Modal.open(self, "Nur am Kiel" if far else "Noch nicht")
		m.body.add_child(UI.label(FAR if far else LOCKED[id], 17, UI.MUTED, "text", true))
		return
	if shaping(id) and not shaping(tab):
		_from = tab
	tab = id
	_swap = ""
	refresh()


## Den gewählten ARC formen: die erste Seite, die schon offen ist
func _shape() -> void:
	for t: Array in FORM:
		if open_tab(t[0]):
			_node = ""
			_el = ""
			_go(t[0])
			return


## Leiste zum schnellen Wechseln: der Trupp, bei einem ARC aus dem Lager das Lager
func _strip() -> Control:
	var r := UI.row(6)
	for a: Dictionary in (Game.crew() if Game.in_crew(uid) else Game.box()):
		var t := ArcTile.of_arc(a, 56)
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
	s.custom_minimum_size.y = 58
	s.add_child(r)
	UI.pass_through(r)
	s.get_h_scroll_bar().value_changed.connect(func(v: float) -> void: _scroll_x = int(v))
	s.set_deferred("scroll_horizontal", _scroll_x)
	return s


# ---------------------------------------------------------------- Trupp

func _page_team(c: VBoxContainer) -> void:
	var r := UI.row(8)
	for e: Array in [[3, "Wilde: 3 gegen 3"], [5, "Rivalen: 5 gegen 5"]]:
		var b := UI.button(e[1], func() -> void:
			count = e[0]
			_swap = ""
			refresh(), "On" if count == e[0] else "", &"", 44)
		b.add_theme_font_size_override("font_size", 16)
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		b.disabled = e[0] == 5 and not Story.reached("back")
		r.add_child(b)
	c.add_child(r)
	var team := Game.team_arcs(count)
	var bench := Game.crew().filter(func(a: Dictionary) -> bool: return not team.any(func(o: Dictionary) -> bool: return o.uid == a.uid))
	c.add_child(_team_head(team))
	var row := UI.row(7)
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	for i in count:
		row.add_child(_team_tile(team[i], true) if i < team.size() else _free_tile(true))
	c.add_child(row)
	if not bench.is_empty() or (count < Game.CREW and open_tab("box")):
		c.add_child(UI.line())
		var h := UI.row(6)
		h.add_child(UI.label("Läuft mit", 16, UI.INK, "bold"))
		h.add_child(UI.label("und lernt %s" % BENCH_WORD[Game.BENCH_COIL_PM if Game.has_part("coil") else Game.BENCH_PM], 15, UI.MUTED))
		c.add_child(h)
		var row2 := UI.row(7)
		row2.alignment = BoxContainer.ALIGNMENT_CENTER
		for a: Dictionary in bench:
			row2.add_child(_team_tile(a, false))
		for i in maxi(0, Game.CREW - count - bench.size()):
			row2.add_child(_free_tile(false))
		c.add_child(row2)
	c.add_child(_bonus(team))
	if not arc().is_empty():
		c.add_child(_arc_card(team))


## Über dem Team: Wie viele machen Schaden, halten vorn aus, helfen?
func _team_head(team: Array) -> Control:
	var r := UI.row(6)
	r.add_child(UI.label("Kämpft", 16, UI.INK, "bold"))
	var thin := Insight.lacks_damage(team, count)
	if thin:
		r.add_child(UI.label("Mehr Schaden wäre gut." if count > 3 else "Ohne Schaden wird es zäh.", 15, UI.MUTED))
	r.add_child(UI.spacer(true))
	for e: Array in [[&"dps", "Schaden"], [&"frontliner", "Front"], [&"support", "Hilfe"]]:
		var n := 0
		for a: Dictionary in team:
			var k: StringName = ArcData.arc(a.arc).arc_class
			n += 1 if k == e[0] or (e[0] == &"support" and k != &"dps" and k != &"frontliner") else 0
		r.add_child(UI.chip("%d" % n if thin else "%s %d" % [e[1], n], UI.GOLD_SOFT if thin and e[0] == &"dps" else UI.SUNK, UI.INK, e[0], 15))
	return r


## Wer kämpft, steht größer da als wer mitläuft
func _tile_size(fights: bool) -> float:
	return (104.0 if count <= 3 else 92.0) if fights else 72.0


func _team_tile(a: Dictionary, fights: bool) -> ArcTile:
	var t := ArcTile.of_arc(a, _tile_size(fights))
	t.on = a.uid == uid
	var goal: bool = (_swap == "in" and not fights) or (_swap == "for" and fights)
	if goal:
		t.badge = &"swap"
	elif _swap != "" and a.uid != uid:
		t.modulate.a = 0.45
	t.pressed.connect(func() -> void:
		if goal:
			_exchange(a)
			return
		_swap = ""
		uid = a.uid
		refresh())
	return t


## Freier Platz: führt ins Lager, wenn dort jemand wartet
func _free_tile(fights: bool) -> ArcTile:
	var t := ArcTile.create(_tile_size(fights))
	t.disabled = not open_tab("box")
	t.pressed.connect(func() -> void: _go("box"))
	return t


## a und der gewählte ARC tauschen ihre Plätze zwischen Team und Bank
func _exchange(a: Dictionary) -> void:
	var team := Game.team_arcs(count)
	var out: Dictionary = arc() if _swap == "in" else a
	var into: Dictionary = a if _swap == "in" else arc()
	for i in team.size():
		if team[i].uid == out.uid:
			Game.put(count, i, into.uid)
			break
	uid = into.uid
	_swap = ""
	Sound.play("caught")
	refresh()


func _arc_card(team: Array) -> Control:
	var a := arc()
	var fights := team.any(func(o: Dictionary) -> bool: return o.uid == uid)
	var card := UI.card("sunk")
	var v := UI.col(6)
	card.add_child(v)
	if _swap != "":
		var ask := UI.row(8)
		ask.add_child(UI.label("Wer kommt für %s?" % a.name if _swap == "in" else "Für wen kommt %s?" % a.name, 17, UI.INK, "bold", true))
		ask.add_child(UI.button("Abbrechen", func() -> void:
			_swap = ""
			refresh(), "", &"", 46))
		v.add_child(ask)
		return card
	v.add_child(_who(a))
	var r := UI.row(8)
	var twin := team.filter(func(o: Dictionary) -> bool: return o.arc == a.arc and o.uid != a.uid)
	if fights and team.size() < Game.crew().size():
		r.add_child(UI.button("Auswechseln", func() -> void:
			_swap = "in"
			refresh(), "", &"", 48))
	elif not fights:
		r.add_child(UI.button("Ins Team", func() -> void:
			if team.size() < count and twin.is_empty():
				Game.put(count, team.size(), uid)
			elif not twin.is_empty():
				# Von jedem Typ kämpft nur einer: Der andere macht Platz
				_swap = "for"
				_exchange(twin[0])
				return
			else:
				_swap = "for"
			refresh(), "", &"", 48))
	r.add_child(UI.spacer(true))
	r.add_child(UI.button("Formen", _shape, "Primary", &"next", 48))
	v.add_child(r)
	return card


## Name, Stufe, Eigenart und Charakter in zwei Zeilen
func _who(a: Dictionary) -> Control:
	var c := UI.col(-1)
	var r := UI.row(8)
	r.add_child(UI.head(a.name, 19))
	r.add_child(UI.chip(level_line(a), UI.SURFACE, UI.INK, &"", 14))
	r.add_child(UI.chip(UI.CLASS_NAME[ArcData.arc(a.arc).arc_class], UI.SURFACE, UI.INK, ArcData.arc(a.arc).arc_class, 14))
	c.add_child(r)
	var q := QuirkData.info(a.quirk)
	var line := character_line(a)
	c.add_child(UI.label("%s%s: %s" % [line + "  ·  " if line != "" else "", q.name, q.text], 15, UI.MUTED, "text", true))
	return c


## Verbund: ARCs derselben Fraktion helfen einander
func _bonus(team: Array) -> Control:
	var members: Array = team.map(func(a: Dictionary) -> Dictionary:
		var d := ArcData.arc(a.arc)
		return {def = d, faction = d.faction})
	var st := Traits.side_traits(members)
	var v := UI.col(4)
	for f: StringName in st:
		if st[f].stage == 0 or not Traits.NAMES.has(f):
			continue
		var r := UI.row(8)
		r.add_child(UI.chip("%s ×%d" % [Traits.NAMES[f], st[f].effective], UI.FACTION[f], UI.INK if f != &"solaris" else Color.WHITE, &"", 14))
		r.add_child(UI.label(_upper(Traits.effect_text(f, st[f].stage)) + ".", 14, UI.INK, "text", true))
		v.add_child(r)
	if v.get_child_count() == 0:
		v.add_child(UI.label("Ab zwei ARCs derselben Fraktion im Team gibt es einen Verbund-Bonus.", 14, UI.MUTED, "text", true))
	return v


static func _upper(s: String) -> String:
	return s.left(1).to_upper() + s.substr(1)


# ---------------------------------------------------------------- Lager

## Wer im Lager wartet und zum Filter passt
func _boxed() -> Array:
	return Game.box().filter(func(a: Dictionary) -> bool:
		var k: StringName = ArcData.arc(a.arc).arc_class
		return _filter == "" or String(k) == _filter or (_filter == "support" and k != &"dps" and k != &"frontliner"))


## Oben, wer mitläuft, darunter, wer wartet. Antippen und tauschen, mehr ist es nicht.
func _page_box(c: VBoxContainer) -> void:
	var crew := Game.crew()
	var all := Game.box()
	var h := UI.row(6)
	h.add_child(UI.label("Dein Trupp", 16, UI.INK, "bold"))
	h.add_child(UI.label("läuft mit dir", 15, UI.MUTED))
	h.add_child(UI.spacer(true))
	h.add_child(UI.label("%d von %d" % [crew.size(), Game.CREW], 15, UI.MUTED))
	c.add_child(h)
	var row := UI.row(7)
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	for a: Dictionary in crew:
		row.add_child(_crew_tile(a))
	for i in Game.CREW - crew.size():
		var t := ArcTile.create(CREW_TILE)
		t.disabled = true
		row.add_child(t)
	c.add_child(row)
	c.add_child(UI.line())
	var h2 := UI.row(6)
	h2.add_child(UI.label("Im Lager", 16, UI.INK, "bold"))
	h2.add_child(UI.label("lernt niemand dazu", 15, UI.MUTED))
	h2.add_child(UI.spacer(true))
	h2.add_child(UI.label("%d %s" % [all.size(), "ARC" if all.size() == 1 else "ARCs"], 15, UI.MUTED))
	c.add_child(h2)
	if all.size() > 6:
		c.add_child(_filter_row())
	var list := _boxed()
	var g := HFlowContainer.new()
	g.add_theme_constant_override("h_separation", 8)
	g.add_theme_constant_override("v_separation", 8)
	for a: Dictionary in list:
		var t := ArcTile.of_arc(a, 74)
		t.on = a.uid == uid
		if _swap != "" and a.uid != uid:
			t.modulate.a = 0.45
		t.pressed.connect(func() -> void:
			_swap = ""
			uid = a.uid
			refresh())
		g.add_child(t)
	if list.is_empty():
		g.add_child(UI.label("Hier wartet noch niemand. Wen du fängst, der kommt hierher." if all.is_empty() else "Davon wartet hier keiner.", 16, UI.MUTED))
	var s := UI.scroll(g)
	s.custom_minimum_size.y = 156
	c.add_child(s)
	UI.pass_through(g)
	c.add_child(_box_card())


const CREW_TILE := 88.0

func _crew_tile(a: Dictionary) -> ArcTile:
	var t := ArcTile.of_arc(a, CREW_TILE)
	t.on = a.uid == uid
	if _swap != "":
		t.badge = &"swap"
	t.pressed.connect(func() -> void:
		if _swap != "":
			var into := arc()
			Game.swap_crew(into.uid, a.uid)
			_joined(into)
			return
		uid = a.uid
		refresh())
	return t


func _filter_row() -> Control:
	var r := UI.row(6)
	for f: Array in FILTERS:
		var b := UI.button(f[1], func() -> void:
			_filter = f[0]
			_swap = ""
			refresh(), "On" if _filter == f[0] else "", &"", 42)
		b.add_theme_font_size_override("font_size", 16)
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		r.add_child(b)
	return r


## Der gewählte ARC und was man mit ihm tun kann
func _box_card() -> Control:
	var a := arc()
	var card := UI.card("sunk")
	var v := UI.col(6)
	# Beim Tauschen gleich hoch, sonst springen die Kacheln unter dem Finger weg
	v.custom_minimum_size.y = 118
	card.add_child(v)
	if _swap != "":
		v.add_child(UI.label("Wer geht für %s ins Lager? Tippe oben auf einen aus deinem Trupp." % a.name, 17, UI.INK, "bold", true))
		v.add_child(UI.spacer(true))
		var no := UI.button("Abbrechen", func() -> void:
			_swap = ""
			refresh(), "", &"", 48)
		no.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
		v.add_child(no)
		return card
	v.add_child(_who(a))
	v.add_child(UI.spacer(true))
	var r := UI.row(8)
	if Game.in_crew(uid):
		r.add_child(UI.button("Formen", _shape, "", &"", 48))
		r.add_child(UI.spacer(true))
		var out := UI.button("Ins Lager", func() -> void:
			if Game.to_box(uid):
				_say("%s wartet jetzt im Lager." % a.name, &"box")
			refresh(), "Primary", &"box", 48)
		out.disabled = Game.crew().size() <= 1
		r.add_child(out)
	else:
		r.add_child(UI.button("", func() -> void: _ask_release(a), "", &"trash", 48))
		r.add_child(UI.button("Formen", _shape, "", &"", 48))
		r.add_child(UI.spacer(true))
		r.add_child(UI.button("In den Trupp", func() -> void: _to_crew(a), "Primary", &"team", 48))
	v.add_child(r)
	return card


## Ist noch Platz, läuft er sofort mit. Sonst wählt man oben, wer dafür ins Lager geht.
func _to_crew(a: Dictionary) -> void:
	if Game.to_crew(a.uid):
		_joined(a)
		return
	_swap = "for"
	refresh()


func _joined(a: Dictionary) -> void:
	Sound.play("caught")
	uid = a.uid
	_swap = ""
	_say("%s läuft jetzt mit." % a.name, &"team")
	refresh()


func _ask_release(a: Dictionary) -> void:
	Modal.ask(self, "%s freilassen?" % a.name, "Er läuft zurück in die Wildnis und lässt %d Schrott da. Sein Charger bleibt bei dir. Das lässt sich nicht rückgängig machen." % Game.scrap_for(a), "Freilassen", func() -> void:
		var n: String = a.name
		var got := Game.release(a.uid)
		uid = -1
		_say("%s ist frei. +%d Schrott" % [n, got], &"scrap")
		refresh(), "Behalten", "Danger")


# ---------------------------------------------------------------- Schiff

func _page_ship(c: VBoxContainer) -> void:
	var h := UI.row(10)
	h.add_child(UI.head("Stufengrenze %d" % Game.cap(), 24))
	var why := UI.label("Ein ARC lernt nur so viel, wie sein Schiff verträgt.", 15, UI.MUTED, "text", true)
	why.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	h.add_child(why)
	c.add_child(h)
	for i in ShipData.PARTS.size():
		c.add_child(_part_row(i))
	if at_ship and MapScreen.can_fly():
		c.add_child(UI.button("Losfliegen", func() -> void:
			fly = true
			_leave(), "Primary", &"map", 52))
	if Story.reached("catch"):
		c.add_child(UI.line())
		c.add_child(_capsule_row())


func _part_row(i: int) -> Control:
	var p: Dictionary = ShipData.PARTS[i]
	var built: bool = Game.s.ship > i
	var here: bool = Game.s.parts > i
	var ready_: bool = here and Game.s.ship == i
	var card := UI.card("gold" if ready_ else "sunk")
	var r := UI.row(10)
	card.add_child(r)
	var bg := UI.PLAYER if built else (UI.PERFECT if here else UI.SUNK)
	var icon := PanelContainer.new()
	icon.add_theme_stylebox_override("panel", UI.box(bg, UI.INK if here else UI.LINE_STRONG, 2, 7, Vector4(7, 7, 7, 7)))
	icon.add_child(Glyph.create(p.glyph, 28, Color.WHITE if built else (UI.INK if here else UI.LINE_STRONG), bg.lerp(Color.WHITE, 0.6)))
	icon.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	r.add_child(icon)
	var v := UI.col(-1)
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var t := UI.row(8)
	t.add_child(UI.head(p.name, 17, UI.INK if here else UI.MUTED))
	t.add_child(UI.chip("Stufe %d" % p.cap, UI.PLAYER_SOFT if built else UI.SURFACE, UI.INK if here else UI.MUTED, &"up", 14))
	v.add_child(t)
	v.add_child(UI.label(p.text if here else p.hint, 14, UI.MUTED, "text", true))
	r.add_child(v)
	if built:
		r.add_child(Glyph.create(&"check", 24, UI.PLAYER))
	elif ready_:
		var b := UI.button("Einbauen", _install, "Gold", &"", 48)
		b.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		r.add_child(b)
	else:
		r.add_child(Glyph.create(&"lock", 22, UI.LINE_STRONG))
	return card


func _install() -> void:
	var p := Game.next_part()
	var ups := Game.install_part()
	Game.save()
	Sound.play("beacon")
	stage.show_ship(Game.s.ship)
	stage.cheer()
	if ups.is_empty():
		_say("%s sitzt. Deine ARCs lernen jetzt bis Stufe %d." % [p.name, p.cap], p.glyph)
	else:
		_say("%s sitzt. %s gleich auf." % [p.name, "%s steigt" % ups[0].name if ups.size() == 1 else "%d ARCs steigen" % ups.size()], p.glyph)
	refresh()


func _capsule_row() -> Control:
	var card := UI.card("sunk")
	var r := UI.row(10)
	card.add_child(r)
	var icon := PanelContainer.new()
	icon.add_theme_stylebox_override("panel", UI.box(UI.INK, UI.INK, 2, 7, Vector4(7, 7, 7, 7)))
	icon.add_child(Glyph.create(&"capsule", 28, Color.WHITE, Color("9fb0d8")))
	icon.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	r.add_child(icon)
	var v := UI.col(-1)
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.add_child(UI.head("Fangkapseln: %d von %d" % [Game.s.capsules, Game.capsules_max()], 17))
	v.add_child(UI.label("Am Funkfeuer kostenlos. Unterwegs baust du sie aus Schrott.", 14, UI.MUTED, "text", true))
	r.add_child(v)
	var b := UI.button(str(Game.CAPSULE_COST), func() -> void:
		Game.s.scrap -= Game.CAPSULE_COST
		Game.s.capsules += 1
		Sound.play("chest")
		refresh(), "Gold", &"scrap", 48)
	b.custom_minimum_size.x = 84
	b.disabled = Game.s.scrap < Game.CAPSULE_COST or Game.s.capsules >= Game.capsules_max()
	r.add_child(b)
	return card


# ---------------------------------------------------------------- Skilltree

func _page_skill(c: VBoxContainer) -> void:
	var a := arc()
	var open := Game.points(a)
	var r := UI.row(8)
	# Mit und ohne „Zurücksetzen“ gleich hoch, sonst springt der Baum von ARC zu ARC
	r.custom_minimum_size.y = 40
	if open > 0:
		r.add_child(UI.chip("1 Punkt frei" if open == 1 else "%d Punkte frei" % open, UI.PERFECT, UI.INK, &"star", 15))
	elif a.level >= Build.MAX_LEVEL:
		r.add_child(UI.chip("Alle Punkte vergeben", UI.SUNK, UI.INK, &"star", 15))
	elif Game.at_cap(a):
		r.add_child(UI.chip("Mehr verträgt dein Schiff noch nicht", UI.SUNK, UI.INK, &"ship", 15))
	else:
		r.add_child(UI.chip("Nächster Punkt mit Stufe %d" % (a.level + 1), UI.SUNK, UI.INK, &"star", 15))
	r.add_child(UI.spacer(true))
	if not a.nodes.is_empty():
		var b := UI.button("Zurücksetzen", func() -> void: _ask_reset(a), "Quiet", &"rotate", 36)
		r.add_child(b)
	c.add_child(r)
	if _node == "":
		_node = _suggest(a)
	_tree = SkillTree.create(a, _node)
	_tree.picked.connect(func(id: String) -> void:
		_node = id
		_write_node())
	c.add_child(_tree)
	_detail = UI.col(0)
	_detail.custom_minimum_size.y = DETAIL
	c.add_child(_detail)
	_write_node()


## Der nächste Knoten auf dem Weg, auf dem er am weitesten ist
func _suggest(a: Dictionary) -> String:
	var best := 0
	for b in SkillData.BRANCHES:
		if SkillData.count_in(a.nodes, b) > SkillData.count_in(a.nodes, best):
			best = b
	for i in SkillData.BRANCHES:
		var id := _next_on((best + i) % SkillData.BRANCHES, a)
		if id != "" and Game.node_block(a, id) == "":
			return id
	var next := _next_on(best, a)
	return next if next != "" else SkillData.node_id(best, SkillData.STAGES - 1)


static func _next_on(b: int, a: Dictionary) -> String:
	for id: String in SkillData.way(b):
		if not a.nodes.has(id):
			return id
	return ""


## Die Karte ist immer gleich gebaut und gleich hoch: Wesenszug, darunter Name und Knopf, darunter der Satz in voller Breite.
func _write_node() -> void:
	UI.clear(_detail)
	var a := arc()
	var n := SkillData.node(a.arc, _node)
	var way := Game.way_to(a, _node)
	var why := Game.node_block(a, _node)
	var card := UI.card("sunk")
	card.custom_minimum_size.y = DETAIL
	var all := UI.col(2)
	card.add_child(all)
	var text := SkillText.small(a, _node) if SkillData.is_small(_node) else SkillText.node(a.arc, _node)
	# Braucht der Satz drei Zeilen, macht ihm der Satz zum Wesenszug Platz. Er steht an allen anderen Knoten daneben.
	if UI.font("text").get_multiline_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, size.x - 72.0, 16).y < 58.0:
		all.add_child(UI.label(SkillData.tree(a.arc)[SkillData.branch_of(_node)].text, 14, UI.MUTED, "text", true))
	var r := UI.row(10)
	r.custom_minimum_size.y = 52
	all.add_child(r)
	var c := UI.col(1)
	c.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	c.alignment = BoxContainer.ALIGNMENT_CENTER
	c.add_child(UI.head(n[0], 19))
	var facts := UI.row(6)
	if why == "" and way.size() > 1:
		facts.add_child(UI.chip("%d Punkte" % way.size(), UI.PERFECT, UI.INK, &"star", 14))
	if why == "" and SkillData.is_key(_node) and not a.keys.has(_node):
		facts.add_child(UI.chip("1 Energiekern", UI.GOLD_SOFT, UI.INK, &"core", 14))
	if SkillData.needs_element(a.arc, _node) and Game.compile(a).weapon.element.is_empty():
		facts.add_child(UI.label("Nur mit Charger", 14, UI.DANGER, "bold"))
	elif why == "" and way.size() > 1 and facts.get_child_count() < 2:
		facts.add_child(UI.label("samt Weg dorthin", 14, UI.MUTED))
	if facts.get_child_count() > 0:
		c.add_child(facts)
	r.add_child(c)
	var side := UI.col(4)
	side.alignment = BoxContainer.ALIGNMENT_CENTER
	if why == "":
		var b := UI.button("Lernen", func() -> void: _learn(a), "Primary", &"", 52)
		b.custom_minimum_size.x = 118
		side.add_child(b)
	elif why == "gelernt":
		side.add_child(UI.chip("gelernt", UI.PLAYER, Color.WHITE, &"check", 15))
	else:
		var l := UI.label(why, 14, UI.MUTED, "bold", true)
		l.custom_minimum_size.x = 128
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		side.add_child(l)
	r.add_child(side)
	all.add_child(UI.label(text, 16, UI.INK, "text", true))
	_detail.add_child(card)


func _learn(a: Dictionary) -> void:
	if not Game.take_node(a, _node):
		return
	var big := not SkillData.is_small(_node)
	Sound.play("caught" if big else "chest")
	if big:
		stage.cheer()
	if Game.points(a) > 0:
		var next := _next_on(SkillData.branch_of(_node), a)
		_node = next if next != "" else _suggest(a)
	refresh()


func _ask_reset(a: Dictionary) -> void:
	var cost := Game.reset_cost(a)
	if Game.s.scrap < cost:
		Modal.ask(self, "Zurücksetzen", "Das kostet %d Schrott. Du hast gerade %d." % [cost, Game.s.scrap], "Verstanden", func() -> void: pass)
		return
	Modal.ask(self, "Alles zurücksetzen?", "%s bekommt alle %d Punkte zurück und lernt neu. %s Eingebaute Energiekerne bleiben eingebaut." % [a.name, a.nodes.size(), "Das kostet %d Schrott." % cost if cost > 0 else "Dieses eine Mal kostet es nichts."], "Zurücksetzen", func() -> void:
		Game.reset_nodes(a)
		_node = ""
		refresh())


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
	elif can_craft():
		var b := UI.button("Bauen: %d Schrott" % Game.CHARGER_COST, func() -> void:
			Game.s.scrap -= Game.CHARGER_COST
			Game.add_charger(_el)
			_insert(a, el), "Gold", &"scrap", 54)
		b.disabled = Game.s.scrap < Game.CHARGER_COST
		c.add_child(b)
	else:
		var b := UI.button("Davon hast du keinen", Callable(), "", &"", 54)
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
