class_name StartScreen
extends Control
## Startbildschirm: Schriftzug, Blick auf Solaria, drei Spielstände.

var _view: TitleView
var _slots: VBoxContainer


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	theme = UI.theme()
	_view = TitleView.create(_heroes())
	add_child(_view)
	resized.connect(func() -> void: _view.frame(size))
	var logo := Logo.new()
	logo.set_anchors_and_offsets_preset(Control.PRESET_TOP_WIDE)
	logo.offset_top = 46
	logo.offset_bottom = 230
	logo.mouse_filter = MOUSE_FILTER_IGNORE
	add_child(logo)
	var col := Column.create(520)
	add_child(col)
	var v := UI.col(9)
	v.mouse_filter = MOUSE_FILTER_IGNORE
	col.add_child(v)
	var top := UI.row(8)
	top.mouse_filter = MOUSE_FILTER_IGNORE
	top.add_child(UI.spacer(true))
	top.add_child(UI.button("", func() -> void: Settings.open(self), "", &"gear", 48))
	v.add_child(top)
	v.add_child(UI.spacer(true))
	_slots = UI.col(9)
	_slots.mouse_filter = MOUSE_FILTER_IGNORE
	v.add_child(_slots)
	var foot := UI.row(10)
	foot.alignment = BoxContainer.ALIGNMENT_CENTER
	foot.mouse_filter = MOUSE_FILTER_IGNORE
	var number := UI.label("Version %s" % Updater.version(), 14, UI.INK, "bold")
	number.add_theme_constant_override("outline_size", 7)
	number.add_theme_color_override("font_outline_color", Color(1, 1, 1, 0.85))
	foot.add_child(number)
	v.add_child(foot)
	if Updater.it and Updater.usable():
		foot.add_child(UpdateBox.button(self, 42))
		if Updater.it.state == Updater.State.IDLE:
			Updater.it.check(true)
	_fill()


## Das Team des jüngsten Spielstands steht vorn, sonst eine bunte Auswahl
func _heroes() -> Array:
	var best := {}
	for n in range(1, Game.SLOTS + 1):
		var d := Game.read(n)
		if not d.is_empty() and not d.team.is_empty() and (best.is_empty() or d.play_ms > best.play_ms):
			best = d
	var out: Array = []
	if not best.is_empty():
		for uid: int in best.team:
			for a: Dictionary in best.arcs:
				if a.uid == uid:
					out.append(a.arc)
	for id: String in ["kingx", "chlora", "kaliber"]:
		if out.size() < 3 and not out.has(id):
			out.append(id)
	return out.slice(0, 3)


func _fill() -> void:
	UI.clear(_slots)
	for n in range(1, Game.SLOTS + 1):
		_slots.add_child(_slot(n, Game.read(n)))


func _slot(n: int, d: Dictionary) -> Control:
	if d.is_empty():
		var b := UI.button("Neues Spiel", func() -> void: _new(n), "", &"play", 64)
		b.add_theme_stylebox_override("normal", UI.box(Color(1, 1, 1, 0.82), UI.INK, 2, 9, Vector4(14, 9, 14, 9), 3))
		b.add_theme_stylebox_override("hover", UI.box(Color(1, 1, 1, 0.82), UI.INK, 2, 9, Vector4(14, 9, 14, 9), 3))
		return b
	var r := UI.row(8)
	r.mouse_filter = MOUSE_FILTER_IGNORE
	var b := UI.button("", func() -> void: Main.it.play(n), "", &"", 78)
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var inner := UI.pad(null, 12, 6, 10, 8)
	inner.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	b.add_child(inner)
	var row := UI.row(8)
	row.mouse_filter = MOUSE_FILTER_IGNORE
	inner.add_child(row)
	var c := UI.col(-3)
	c.alignment = BoxContainer.ALIGNMENT_CENTER
	c.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	c.mouse_filter = MOUSE_FILTER_IGNORE
	c.add_child(UI.head(d.name if d.name != "" else "Monarc", 22))
	var min_ := int(d.play_ms / 60000)
	c.add_child(UI.label("%s  ·  %d ARC%s" % [ZoneData.INFO[d.zone].title, d.arcs.size(), "" if d.arcs.size() == 1 else "s"], 15, UI.MUTED, "bold"))
	c.add_child(UI.label("%d:%02d Std." % [min_ / 60, min_ % 60], 14, UI.MUTED))
	row.add_child(c)
	for uid: int in d.team:
		for a: Dictionary in d.arcs:
			if a.uid == uid:
				var t := ArcTile.create(56, a.arc)
				t.faction = ArcData.arc(a.arc).faction
				t.level = a.level
				t.charger = StringName(a.charger)
				t.mouse_filter = MOUSE_FILTER_IGNORE
				t.size_flags_vertical = Control.SIZE_SHRINK_CENTER
				row.add_child(t)
	r.add_child(b)
	var del := UI.button("", func() -> void:
		Modal.ask(self, "Spielstand löschen?", "[b]%s[/b] mit %d ARCs ist danach weg. Für immer." % [d.name, d.arcs.size()], "Löschen", func() -> void:
			Game.erase(n)
			_fill(), "Behalten", "Danger"), "", &"trash", 78)
	r.add_child(del)
	return r


func _new(n: int) -> void:
	var m := Modal.open(self, "Neues Spiel")
	m.body.add_child(UI.button("Von vorn", func() -> void: _begin(m, n, ""), "Primary", &"play", 56))
	m.body.add_child(UI.label("Du wachst auf einem Frachter auf und lernst alles Schritt für Schritt.", 15, UI.MUTED, "text", true))
	m.body.add_child(UI.line())
	m.body.add_child(UI.button("Ohne Tutorial", func() -> void: _begin(m, n, "crash"), "", &"next", 50))
	m.body.add_child(UI.label("Start an der Absturzstelle mit Kaliber, Kingx und Trombus.", 15, UI.MUTED, "text", true))
	m.body.add_child(UI.button("Testlabor", func() -> void: _begin(m, n, "lab"), "", &"star", 50))
	m.body.add_child(UI.label("Alle 14 ARCs auf Stufe %d, alle Pläne und Charger, voll ausgebautes Schiff. Zum Ausprobieren von Teams und Werten." % Build.MAX_LEVEL, 15, UI.MUTED, "text", true))


func _begin(m: Modal, n: int, kind: String) -> void:
	m.close()
	Game.start_new(n, kind)
	Main.it.play(n)
