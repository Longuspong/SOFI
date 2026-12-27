class_name ConduitScreen
extends Control
## Leitungs-Rätsel auf dem ganzen Bildschirm. Tippen dreht, aus der Ablage wird eingesetzt. Regeln: Conduit.

signal finished(ok: bool)

const CHAIN := [Color("ff8a3d"), Color("ff5fa2"), Color("c7f25a"), Color("b48cff")]
const LOOK := {
	&"factory10": {name = "Strom", src = "Generator", tgt = "Verbraucher", ground = Color("232b45"), tile = Color("5a678c"), tile_on = Color("6f83b8"), block = Color("343e5e"), flow = Color("46d3ff"), glow = Color("c9f6ff"), glyph = &"electro"},
	&"solaris": {name = "Saft", src = "Wurzel", tgt = "Blüten", ground = Color("26382c"), tile = Color("6b7f58"), tile_on = Color("86a566"), block = Color("3a4d3a"), flow = Color("8df06a"), glow = Color("efffd0"), glyph = &"root"},
}

var puzzle: Conduit
var shape := "quad"
var level := 1
var faction := &"factory10"
var tries := 0
var seed_value := 1

var _board: Control
var _tray: HBoxContainer
var _clock: Label
var _bar: ProgressBar
var _goals: Label
var _spin := {}
var _on := {}
var _pick := -1
var _t := 0.0
var _over := false
var _scale := 1.0
var _origin := Vector2.ZERO
var _grown := {}


static func create(p_shape: String, p_level: int, biome: StringName) -> ConduitScreen:
	var c := ConduitScreen.new()
	c.shape = p_shape
	c.level = clampi(p_level, 1, 3)
	c.faction = &"factory10" if biome in [&"deck", &"wreck", &"field", &"cave"] else &"solaris"
	c.seed_value = randi() % 100000
	return c


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	theme = UI.theme()
	var look: Dictionary = LOOK[faction]
	var bg := ColorRect.new()
	bg.color = look.ground.darkened(0.35)
	bg.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	add_child(bg)
	var col := Column.create(620)
	add_child(col)
	var v := UI.col(10)
	col.add_child(v)
	# Kopf
	var card := UI.card("card")
	var c := UI.col(8)
	card.add_child(c)
	var r := UI.row(8)
	r.add_child(UI.button("", _give_up, "Quiet", &"back", 42))
	var names := UI.col(-3)
	names.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	names.add_child(UI.head("Verschlüsselt" if shape == "quad" else "Hauptleitung", 22))
	names.add_child(UI.label("Bring %s von der Quelle zu allen Zielen." % ("Strom" if faction == &"factory10" else "Saft"), 15, UI.MUTED))
	r.add_child(names)
	_goals = UI.label("", 22, UI.INK, "head")
	r.add_child(_goals)
	c.add_child(r)
	var tr := UI.row(8)
	tr.add_child(Glyph.create(&"clock", 20, UI.INK))
	_bar = ProgressBar.new()
	_bar.show_percentage = false
	_bar.max_value = 1.0
	_bar.step = 0.001
	_bar.custom_minimum_size.y = 12
	_bar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_bar.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	_bar.add_theme_stylebox_override("background", UI.box(UI.SUNK, UI.INK, 2, 4, Vector4.ZERO))
	tr.add_child(_bar)
	_clock = UI.label("", 17, UI.INK, "head")
	_clock.custom_minimum_size.x = 46
	_clock.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	tr.add_child(_clock)
	c.add_child(tr)
	v.add_child(card)
	# Brett
	_board = Control.new()
	_board.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_board.draw.connect(_paint)
	_board.gui_input.connect(_on_board)
	v.add_child(_board)
	# Fuß: Ablage und Regel
	var foot := UI.card("card")
	var fc := UI.col(8)
	foot.add_child(fc)
	_tray = UI.row(8)
	_tray.custom_minimum_size.y = 70
	_tray.visible = faction == &"factory10"
	fc.add_child(_tray)
	fc.add_child(UI.rich("[b]Tippen dreht.[/b] Gleichfarbige Zahnräder drehen sich mit. Leere Felder füllst du aus der Ablage: erst das Stück antippen, dann das Feld." if faction == &"factory10"
		else "[b]Tippen dreht.[/b] Samen wachsen von allein, sobald eine Leitung mit Saft in sie zeigt. Ohne Saft welken sie wieder.", 16, UI.MUTED))
	v.add_child(foot)
	_begin()


func _begin() -> void:
	var size_: int = [4, 4, 5, 5][level] if shape == "quad" else [2, 2, 3, 3][level]
	puzzle = Conduit.create(shape, size_, seed_value + tries * 131, faction)
	tries += 1
	_over = false
	_pick = -1
	_spin.clear()
	for k: Vector2i in puzzle.cells:
		_spin[k] = float(puzzle.cell(k).rot)
	for k in puzzle.grow():
		_grown[k] = 0.0
	_refresh()


func _refresh() -> void:
	_on = puzzle.powered()
	_goals.text = "%d/%d" % [puzzle.targets_on(), puzzle.targets.size()]
	_goals.add_theme_color_override("font_color", UI.SUCCESS if puzzle.targets_on() == puzzle.targets.size() else UI.INK)
	UI.clear(_tray)
	var l := UI.label("Ablage", 16, UI.INK, "bold")
	l.custom_minimum_size.x = 62
	_tray.add_child(l)
	for i in puzzle.tray.size():
		var b := UI.button("", func() -> void:
			_pick = -1 if _pick == i else i
			_refresh(), "On" if _pick == i else "", &"", 68)
		b.custom_minimum_size.x = 68
		var m := puzzle.tray[i]
		b.draw.connect(func() -> void:
			var t := 25.0
			_tile(b, b.size * 0.5, t, LOOK[faction].tile)
			_pipes(b, b.size * 0.5, m, 0.0, t, false, 0.9, []))
		_tray.add_child(b)
	if puzzle.tray.is_empty():
		_tray.add_child(UI.label("leer", 16, UI.MUTED))


func _process(dt: float) -> void:
	_t += dt
	if puzzle == null:
		return
	if not _over and not get_children().any(func(c: Node) -> bool: return c is Modal):
		puzzle.tick(int(dt * 1000.0))
	for k: Vector2i in _spin:
		_spin[k] = lerpf(_spin[k], puzzle.cell(k).rot, minf(1.0, dt * 16.0))
	for k: Vector2i in _grown.keys():
		_grown[k] = minf(1.0, _grown[k] + dt * 3.0)
	var left := puzzle.seconds_left()
	_clock.text = "%d:%02d" % [left / 60, left % 60]
	_bar.value = 1.0 - float(puzzle.used_ms) / puzzle.time_ms
	_bar.add_theme_stylebox_override("fill", UI.box(UI.DANGER if left <= 20 else UI.PLAYER, UI.INK, 2, 4, Vector4.ZERO))
	_board.queue_redraw()
	if not _over and puzzle.status() != "playing":
		_end(puzzle.status() == "won")


func _end(won: bool) -> void:
	_over = true
	if won:
		Sound.play("win")
		await get_tree().create_timer(1.1).timeout
		finished.emit(true)
		return
	Sound.play("lose")
	var m := Modal.open(self, "Zeit um", false)
	m.body.add_child(UI.label("Der Kreis hat sich verriegelt. Du kannst es gleich noch einmal versuchen, dann mit einem neuen Muster.", 17, UI.MUTED, "text", true))
	m.body.add_child(UI.button("Noch einmal", func() -> void:
		m.close()
		_begin(), "Primary", &"rotate", 54))
	m.body.add_child(UI.button("Gehen", func() -> void:
		m.close()
		finished.emit(false), "", &"back", 54))


func _give_up() -> void:
	if not _over:
		_over = true
		finished.emit(false)


# ---------------------------------------------------------------- Bedienen

func _fit() -> void:
	var lo := Vector2(INF, INF)
	var hi := -lo
	for c: Conduit.Cell in puzzle.cells.values():
		lo = lo.min(c.at)
		hi = hi.max(c.at)
	var pad: float = 34.0
	var span := hi - lo + Vector2(pad, pad) * 2.0
	_scale = minf(minf(_board.size.x / span.x, _board.size.y / span.y), 2.1)
	_origin = _board.size * 0.5 - (lo + hi) * 0.5 * _scale


func _on_board(e: InputEvent) -> void:
	if not (e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT) or _over:
		return
	_fit()
	var best: Conduit.Cell = null
	var bd := (34.0 if shape == "hex" else 36.0) * _scale
	for c: Conduit.Cell in puzzle.cells.values():
		var d: float = (_origin + c.at * _scale).distance_to(e.position)
		if d < bd:
			bd = d
			best = c
	if best == null:
		return
	if best.kind == &"slot" and not best.grows and _pick >= 0:
		if puzzle.place(_pick, best.key):
			_spin[best.key] = -1.0
			_pick = -1
			Sound.play("tick")
	elif puzzle.can_turn(best):
		puzzle.turn_cell(best.key)
		Sound.play("tick")
	else:
		if best.kind == &"slot" and not best.grows and puzzle.tray.size() == 1:
			_pick = 0
		Sound.play("deny")
		_refresh()
		return
	var before := puzzle.targets_on()
	for k in puzzle.grow():
		_grown[k] = 0.0
	if puzzle.targets_on() > before:
		Sound.play("beacon")
	_refresh()


# ---------------------------------------------------------------- Zeichnen

func _shape_points(c: Vector2, t: float) -> PackedVector2Array:
	if shape == "quad":
		return ArcTile._cut(Rect2(c - Vector2(t, t), Vector2(t, t) * 2.0), t * 0.24)
	var p := PackedVector2Array()
	for i in 6:
		p.append(c + Vector2.from_angle(deg_to_rad(60.0 * i - 30.0)) * t)
	return p


func _tile(ci: CanvasItem, c: Vector2, t: float, col: Color) -> void:
	ci.draw_colored_polygon(_shape_points(c + Vector2(0, t * 0.12), t), col.darkened(0.45))
	ci.draw_colored_polygon(_shape_points(c, t), col)
	ci.draw_colored_polygon(_shape_points(c - Vector2(0, t * 0.03), t * 0.86), col.lightened(0.07))


## Leitungsstücke; spin in Schritten, dist: Abstand zur Quelle je Richtung (für die Fließrichtung)
func _pipes(ci: CanvasItem, c: Vector2, m: int, spin: float, t: float, on: bool, k: float, out: Array) -> void:
	if m == 0:
		return
	var look: Dictionary = LOOK[faction]
	var n := 4 if shape == "quad" else 6
	var reach := t * (1.0 if shape == "quad" else 0.88) * k
	var w := t * 0.42
	var ends: Array[Vector2] = []
	for d in n:
		if (m >> d) & 1:
			var a := deg_to_rad((-90.0 if n == 4 else 0.0) + (d + spin) * 360.0 / n)
			ends.append(c + Vector2.from_angle(a) * reach)
	for e in ends:
		ci.draw_line(c, e, UI.INK, w + t * 0.16, true)
	ci.draw_circle(c, w * 0.5 + t * 0.08, UI.INK, true, -1, true)
	var body: Color = look.flow if on else Color("a9b3c9")
	for e in ends:
		ci.draw_line(c, e, body, w, true)
	ci.draw_circle(c, w * 0.5, body, true, -1, true)
	for e in ends:
		ci.draw_line(c, e, look.glow if on else Color("c9d1e0"), w * 0.32, true)
	if on:
		for i in ends.size():
			var outward: bool = i >= out.size() or out[i]
			var f := fposmod(_t * 1.6 + (0.0 if outward else 0.5), 1.0)
			var p := c.lerp(ends[i], f if outward else 1.0 - f)
			ci.draw_circle(p, w * 0.26, Color.WHITE, true, -1, true)


func _paint() -> void:
	if puzzle == null:
		return
	_fit()
	var look: Dictionary = LOOK[faction]
	var t := (32.0 if shape == "hex" else 28.0) * _scale
	_board.draw_style_box(UI.box(look.ground, UI.INK, 3, 16), Rect2(Vector2.ZERO, _board.size))
	for c: Conduit.Cell in puzzle.cells.values():
		var p: Vector2 = _origin + c.at * _scale
		var on := _on.has(c.key)
		match c.kind:
			&"block":
				_board.draw_colored_polygon(_shape_points(p, t * 0.94), look.block)
				for s: float in [-1.0, 1.0]:
					_board.draw_line(p + Vector2(-t * 0.28, -t * 0.28 * s), p + Vector2(t * 0.28, t * 0.28 * s), look.ground, t * 0.12, true)
				continue
			&"slot":
				if c.base < 0:
					_empty(c, p, t)
					continue
		_tile(_board, p, t, look.tile_on if on else look.tile)
		if c.kind == &"slot" and not c.grows:
			_board.draw_polyline(_ring(p, t * 0.92), Color(1, 1, 1, 0.45), 2.0, true)
		var m := c.sol if c.kind == &"src" else c.base
		var spin: float = 0.0 if c.kind == &"src" else _spin.get(c.key, 0.0)
		var flow: Array = []
		if on:
			for d in puzzle.n:
				if (m >> d) & 1:
					var b := puzzle.nb(c, (d + roundi(spin)) % puzzle.n)
					flow.append(b == null or _on.get(b.key, 99) > _on[c.key])
		_pipes(_board, p, m, spin, t, on, _grown.get(c.key, 1.0) if c.grows else 1.0, flow)
		if c.chain >= 0:
			_gear(p, t, CHAIN[c.chain % CHAIN.size()], spin)
		if c.kind == &"src":
			_board.draw_circle(p, t * 0.52, UI.INK, true, -1, true)
			_board.draw_circle(p, t * 0.45, look.flow, true, -1, true)
			Glyph.paint(_board, look.glyph, p, t * 0.55, UI.INK, look.glow)
		elif c.kind == &"tgt":
			if on:
				_board.draw_circle(p, t * (0.62 + 0.05 * sin(_t * 5.0)), Color(look.glow, 0.35), true, -1, true)
			_board.draw_circle(p, t * 0.44, UI.INK, true, -1, true)
			_board.draw_circle(p, t * 0.36, UI.PERFECT if on else Color("6b7390"), true, -1, true)
			Glyph.paint(_board, &"check" if on else &"lock", p, t * 0.36, UI.INK if on else Color("2b3350"), UI.PERFECT if on else Color("6b7390"))
	for ch: Array in puzzle.chains:
		for i in ch.size() - 1:
			var q: Vector2 = _origin + (puzzle.cell(ch[i]).at + puzzle.cell(ch[i + 1]).at) * 0.5 * _scale
			var col: Color = CHAIN[puzzle.cell(ch[i]).chain % CHAIN.size()]
			_board.draw_circle(q, t * 0.26, UI.INK, true, -1, true)
			Glyph.paint(_board, &"scrap", q, t * 0.40, col, UI.INK)
	if _over and puzzle.status() == "won":
		var f := UI.font("head")
		var w := f.get_string_size("Es fließt!", HORIZONTAL_ALIGNMENT_LEFT, -1, 44).x
		var c := _board.size * 0.5 - Vector2(w * 0.5, -14)
		_board.draw_string_outline(f, c, "Es fließt!", HORIZONTAL_ALIGNMENT_LEFT, -1, 44, 14, UI.INK)
		_board.draw_string(f, c, "Es fließt!", HORIZONTAL_ALIGNMENT_LEFT, -1, 44, Color.WHITE)


func _ring(p: Vector2, t: float) -> PackedVector2Array:
	var r := _shape_points(p, t)
	r.append(r[0])
	return r


func _gear(p: Vector2, t: float, col: Color, spin: float) -> void:
	var r := t * 0.80
	for i in 12:
		var a := TAU * i / 12.0 + spin * TAU / puzzle.n
		_board.draw_line(p + Vector2.from_angle(a) * r * 0.90, p + Vector2.from_angle(a) * r * 1.05, col, t * 0.13, true)
	_board.draw_arc(p, r * 0.90, 0, TAU, 40, col, t * 0.08, true)


func _empty(c: Conduit.Cell, p: Vector2, t: float) -> void:
	var look: Dictionary = LOOK[faction]
	_board.draw_colored_polygon(_shape_points(p, t * 0.92), look.ground.darkened(0.3))
	if c.grows:
		_board.draw_polyline(_ring(p, t * 0.9), Color("c9a36a"), 2.5, true)
		# Samen: kleine Form als Hinweis, der Stamm zeigt nach unten
		var m := Conduit.turn(c.sol, (2 if puzzle.n == 4 else 1) - c.par, puzzle.n)
		_pipes(_board, p - Vector2(0, t * 0.12), m, 0.0, t * 0.48, false, 0.9, [])
		_board.draw_circle(p + Vector2(0, t * 0.52), t * 0.15, Color("c9a36a"), true, -1, true)
		return
	var pulse := 0.5 + 0.5 * sin(_t * 5.0) if _pick >= 0 else 0.0
	_board.draw_polyline(_ring(p, t * 0.9), Color(1, 1, 1, 0.45 + 0.5 * pulse), 3.0, true)
	_board.draw_line(p - Vector2(t * 0.25, 0), p + Vector2(t * 0.25, 0), Color(1, 1, 1, 0.5 + 0.5 * pulse), 4.0, true)
	_board.draw_line(p - Vector2(0, t * 0.25), p + Vector2(0, t * 0.25), Color(1, 1, 1, 0.5 + 0.5 * pulse), 4.0, true)
