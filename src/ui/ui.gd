class_name UI
extends RefCounted
## Gestaltung aller Bildschirme an einer Stelle: Farben, Schriften, Karten, Knöpfe.
## Regel: helle Karten, dunkle Tinte, abgeschrägte Ecken. Blau = Spieler, Orange = Gegner.

const GROUND := Color("fdf8ef")
const SURFACE := Color("ffffff")
const SUNK := Color("f3ecdf")
const LINE := Color("e2d8c6")
const LINE_STRONG := Color("b9ab93")
const INK := Color("1f2a44")
const MUTED := Color("5a6480")
const PLAYER := Color("2563d9")
const PLAYER_INK := Color("1f56c2")
const PLAYER_SOFT := Color("dbe7ff")
const ENEMY := Color("f59a2f")
const ENEMY_INK := Color("a84a05")
const ENEMY_SOFT := Color("ffe3c2")
const SHIELD := Color("29b6d8")
const REPAIR := Color("2f8f5b")
const PULSE := Color("7b61d1")
const GOLD := Color("e0a100")
const PERFECT := Color("ffc21a")
const SUCCESS := Color("2f7d4f")
const DANGER := Color("c43d3d")
const SUCCESS_SOFT := Color("d9f0dc")
const DANGER_SOFT := Color("fbdcd6")
const GOLD_SOFT := Color("fdeebc")
const PULSE_SOFT := Color("e6dfff")

const FACTION := {&"factory10": Color("e8b923"), &"solaris": Color("3a9e63"), &"ferronova": Color("b8324a"), &"iskaria": Color("b39ddb"), &"rogue": Color("a8443c")}
const FACTION_NAME := {&"factory10": "Factory 10", &"solaris": "Solaris", &"ferronova": "Ferronova", &"iskaria": "Iskaria"}
const CLASS_NAME := {&"frontliner": "Frontliner", &"dps": "DPS", &"support": "Support"}

static var _fonts := {}
static var _theme: Theme


static func font(kind := "text") -> Font:
	if _fonts.is_empty():
		_fonts = {
			"text": load("res://assets/fonts/atkinson-400.woff2"),
			"bold": load("res://assets/fonts/atkinson-700.woff2"),
			"head": load("res://assets/fonts/chakra-petch-700.woff2"),
			"semi": load("res://assets/fonts/chakra-petch-600.woff2"),
		}
	return _fonts[kind]


## Karte mit abgeschrägten Ecken
static func box(bg: Color, border := Color.TRANSPARENT, width := 0, cut := 8, pad := Vector4(12, 10, 12, 10), drop := 0) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = bg
	s.border_color = border
	s.set_border_width_all(width)
	s.set_corner_radius_all(cut)
	s.corner_detail = 1
	s.anti_aliasing_size = 0.7
	s.content_margin_left = pad.x
	s.content_margin_top = pad.y
	s.content_margin_right = pad.z
	s.content_margin_bottom = pad.w
	if drop > 0:
		s.shadow_color = Color(INK, 0.20)
		s.shadow_size = 1
		s.shadow_offset = Vector2(0, drop)
	return s


static func theme() -> Theme:
	if _theme:
		return _theme
	var t := Theme.new()
	t.default_font = font("text")
	t.default_font_size = 17
	t.set_color("font_color", "Label", INK)
	t.set_color("default_color", "RichTextLabel", INK)
	t.set_font("normal_font", "RichTextLabel", font("text"))
	t.set_font("bold_font", "RichTextLabel", font("bold"))
	t.set_font_size("normal_font_size", "RichTextLabel", 17)
	t.set_font_size("bold_font_size", "RichTextLabel", 17)
	t.set_stylebox("panel", "PanelContainer", box(SURFACE, INK, 2, 10, Vector4(14, 12, 14, 12), 3))
	_button(t, "Button", SURFACE, INK, INK, SUNK)
	_button(t, "Primary", PLAYER, INK, Color.WHITE, PLAYER_INK)
	_button(t, "Danger", ENEMY, INK, INK, Color("e2851a"))
	_button(t, "Quiet", Color(1, 1, 1, 0), Color(1, 1, 1, 0), INK, Color(INK, 0.08), 0)
	_button(t, "On", PLAYER_SOFT, PLAYER, INK, PLAYER_SOFT)
	_button(t, "Gold", PERFECT, INK, INK, Color("f0b000"))
	t.set_stylebox("normal", "LineEdit", box(SURFACE, INK, 2, 8, Vector4(12, 10, 12, 10)))
	t.set_stylebox("focus", "LineEdit", box(SURFACE, PLAYER, 3, 8, Vector4(12, 10, 12, 10)))
	t.set_color("font_color", "LineEdit", INK)
	t.set_color("caret_color", "LineEdit", INK)
	t.set_color("font_placeholder_color", "LineEdit", LINE_STRONG)
	t.set_font_size("font_size", "LineEdit", 20)
	t.set_stylebox("scroll", "VScrollBar", box(Color(INK, 0.06), Color.TRANSPARENT, 0, 3, Vector4(3, 0, 3, 0)))
	t.set_stylebox("grabber", "VScrollBar", box(Color(INK, 0.30), Color.TRANSPARENT, 0, 3, Vector4(3, 0, 3, 0)))
	t.set_stylebox("grabber_highlight", "VScrollBar", box(Color(INK, 0.45), Color.TRANSPARENT, 0, 3, Vector4(3, 0, 3, 0)))
	t.set_stylebox("grabber_pressed", "VScrollBar", box(Color(INK, 0.45), Color.TRANSPARENT, 0, 3, Vector4(3, 0, 3, 0)))
	_theme = t
	return t


static func _button(t: Theme, name: String, bg: Color, border: Color, ink: Color, press: Color, drop := 3) -> void:
	if name != "Button":
		t.set_type_variation(name, "Button")
	var bw := 0 if border.a == 0.0 else 2
	var normal := box(bg, border, bw, 9, Vector4(14, 9, 14, 9), drop)
	t.set_stylebox("normal", name, normal)
	t.set_stylebox("hover", name, normal)
	var down := box(press, border, bw, 9, Vector4(14, 9, 14, 9), 1 if drop > 0 else 0)
	t.set_stylebox("pressed", name, down)
	t.set_stylebox("hover_pressed", name, down)
	var off := box(Color(bg.lerp(SUNK, 0.7), 0.9 if bg.a > 0.0 else 0.0), Color(LINE_STRONG, 1.0 if bw > 0 else 0.0), bw, 9, Vector4(14, 9, 14, 9))
	t.set_stylebox("disabled", name, off)
	t.set_stylebox("focus", name, StyleBoxEmpty.new())
	t.set_font("font", name, font("head"))
	t.set_font_size("font_size", name, 18)
	for c: String in ["font_color", "font_hover_color", "font_pressed_color", "font_focus_color", "font_hover_pressed_color"]:
		t.set_color(c, name, ink)
	t.set_color("font_disabled_color", name, Color(MUTED, 0.75))


static func label(text: String, size := 17, col := INK, kind := "text", wrap := false) -> Label:
	var l := Label.new()
	l.text = text
	l.add_theme_font_override("font", font(kind))
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", col)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if wrap:
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	return l


static func head(text: String, size := 22, col := INK) -> Label:
	return label(text, size, col, "head")


## Kurzer Text bleibt in einer Zeile, langer bricht bei most um. Für alles, was sich nach seinem Text richtet:
## Eine zu lange Zeile macht sonst die ganze Anzeige breiter als den Bildschirm (Nutzer, 28.12.2026).
static func fitted(text: String, size: int, col: Color, kind: String, most: float) -> Label:
	var long := font(kind).get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, size).x > most
	var l := label(text, size, col, kind, long)
	if long:
		l.custom_minimum_size.x = most
	return l


## Text mit [b]Fettdruck[/b] und Farben
static func rich(text: String, size := 17, col := INK) -> RichTextLabel:
	var r := RichTextLabel.new()
	r.bbcode_enabled = true
	r.fit_content = true
	r.scroll_active = false
	r.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	r.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	r.add_theme_font_size_override("normal_font_size", size)
	r.add_theme_font_size_override("bold_font_size", size)
	r.add_theme_color_override("default_color", col)
	r.text = text
	return r


## Knopf mit Text und optionalem Zeichen davor. kind: "" | Primary | Danger | Quiet | On | Gold
static func button(text: String, cb: Callable, kind := "", glyph := &"", height := 50) -> Button:
	var b := Button.new()
	b.custom_minimum_size = Vector2(50, height)
	b.focus_mode = Control.FOCUS_NONE
	if kind != "":
		b.theme_type_variation = kind
	if glyph == &"":
		b.text = text
	else:
		var r := row(8)
		r.alignment = BoxContainer.ALIGNMENT_CENTER
		r.mouse_filter = Control.MOUSE_FILTER_IGNORE
		r.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
		var ink := Color.WHITE if kind == "Primary" else INK
		r.add_child(Glyph.create(glyph, 24, ink))
		if text != "":
			var l := label(text, 18, ink, "head")
			l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
			r.add_child(l)
			b.custom_minimum_size.x = font("head").get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, 18).x + 66
		b.add_child(r)
	if cb.is_valid():
		b.pressed.connect(func() -> void:
			Sound.ui("tap")
			cb.call())
	return b


static func row(gap := 8) -> HBoxContainer:
	var r := HBoxContainer.new()
	r.add_theme_constant_override("separation", gap)
	return r


static func col(gap := 8) -> VBoxContainer:
	var c := VBoxContainer.new()
	c.add_theme_constant_override("separation", gap)
	return c


static func grid(columns: int, gap := 8) -> GridContainer:
	var g := GridContainer.new()
	g.columns = columns
	g.add_theme_constant_override("h_separation", gap)
	g.add_theme_constant_override("v_separation", gap)
	return g


static func pad(child: Control, l := 12, t := 12, r := 12, b := 12) -> MarginContainer:
	var m := MarginContainer.new()
	m.add_theme_constant_override("margin_left", l)
	m.add_theme_constant_override("margin_top", t)
	m.add_theme_constant_override("margin_right", r)
	m.add_theme_constant_override("margin_bottom", b)
	m.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if child:
		m.add_child(child)
	return m


## Karte. kind: card | sunk | dark | player | enemy | gold | plate
static func card(kind := "card", child: Control = null) -> PanelContainer:
	var p := PanelContainer.new()
	var s: StyleBoxFlat
	match kind:
		"sunk": s = box(SUNK, LINE, 1, 7, Vector4(10, 8, 10, 8))
		"dark": s = box(Color(INK, 0.90), Color.TRANSPARENT, 0, 9, Vector4(12, 8, 12, 8))
		"player": s = box(PLAYER_SOFT, PLAYER, 2, 8, Vector4(10, 8, 10, 8))
		"enemy": s = box(ENEMY_SOFT, ENEMY, 2, 8, Vector4(10, 8, 10, 8))
		"gold": s = box(GOLD_SOFT, GOLD, 2, 8, Vector4(10, 8, 10, 8))
		"plate": s = box(Color(1.0, 0.988, 0.96, 0.92), Color(INK, 0.85), 2, 9, Vector4(10, 7, 10, 7))
		"good": s = box(SUCCESS_SOFT, SUCCESS, 2, 8, Vector4(10, 8, 10, 8))
		"bad": s = box(DANGER_SOFT, DANGER, 2, 8, Vector4(10, 8, 10, 8))
		_: s = box(SURFACE, INK, 2, 10, Vector4(14, 12, 14, 12), 3)
	p.add_theme_stylebox_override("panel", s)
	if child:
		p.add_child(child)
	return p


static func spacer(expand := true, size := Vector2.ZERO) -> Control:
	var c := Control.new()
	c.custom_minimum_size = size
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if expand:
		c.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		c.size_flags_vertical = Control.SIZE_EXPAND_FILL
	return c


static func scroll(child: Control) -> ScrollContainer:
	var s := ScrollContainer.new()
	s.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	s.size_flags_vertical = Control.SIZE_EXPAND_FILL
	s.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	child.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	s.add_child(child)
	return s


## Knöpfe in einer Rolle dürfen das Wischen nicht schlucken
static func pass_through(node: Node) -> void:
	for c in node.get_children():
		if c is Control and (c as Control).mouse_filter == Control.MOUSE_FILTER_STOP:
			(c as Control).mouse_filter = Control.MOUSE_FILTER_PASS
		pass_through(c)


static func line() -> ColorRect:
	var c := ColorRect.new()
	c.color = LINE
	c.custom_minimum_size = Vector2(0, 2)
	return c


## kleines Schild, z. B. „Stufe 4“
static func chip(text: String, bg := SUNK, ink := INK, glyph := &"", size := 14) -> PanelContainer:
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", box(bg, Color.TRANSPARENT, 0, 5, Vector4(7, 2, 7, 2)))
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	p.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	var r := row(4)
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if glyph != &"":
		r.add_child(Glyph.create(glyph, size + 3, ink))
	if text != "":
		r.add_child(label(text, size, ink, "bold"))
	p.add_child(r)
	return p


## Zeichen für einen eingesetzten Charger: Sechseck in der Farbe des Elements. Überall gleich,
## damit man es nie mit einer Schwächung verwechselt (runde dunkle Zeichen).
static func charger(ci: CanvasItem, el: StringName, p: Vector2, r: float) -> void:
	for k in 2:
		var pts := PackedVector2Array()
		for i in 6:
			pts.append(p + Vector2.from_angle(PI / 6.0 + i * PI / 3.0) * (r if k == 0 else r - 2.0))
		ci.draw_colored_polygon(pts, INK if k == 0 else ElementData.color(el).lightened(0.12))
	Glyph.paint(ci, el, p, r * 1.36, INK, Color(1, 1, 1, 0.85))


## Fläche zeichnen, aber Splitter auslassen, die beim Zuschneiden entstehen (Godot meldet sie sonst als Fehler)
static func poly(ci: CanvasItem, pts: PackedVector2Array, col: Color) -> void:
	if pts.size() >= 3 and not Geometry2D.triangulate_polygon(pts).is_empty():
		ci.draw_colored_polygon(pts, col)


static func clear(node: Node) -> void:
	for c in node.get_children():
		node.remove_child(c)
		c.queue_free()


## Aussparung oben (Kamera im Bildschirm), in logischen Punkten
static func safe_top(view: Viewport) -> float:
	var win := DisplayServer.window_get_size()
	var safe := DisplayServer.get_display_safe_area()
	if not OS.has_feature("mobile") or win.y <= 0:
		return 8.0
	var scale := view.get_visible_rect().size.y / float(win.y)
	return maxf(8.0, safe.position.y * scale + 4.0)


## 12 → „12“, 1.5 → „1,5“
static func num(v: float, digits := 1) -> String:
	if absf(v - roundf(v)) < 0.05:
		return str(int(roundf(v)))
	return ("%." + str(digits) + "f") % v if digits == 0 else (("%." + str(digits) + "f") % v).replace(".", ",")


static func pct(pm: int) -> String:
	return "%d %%" % roundi(pm / 10.0)
