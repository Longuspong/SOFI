class_name PlanButton
extends BaseButton
## Knopf für Aufstellung oder Taktik: Zeichen oben, Name darunter, Vorteil als grüner Pfeil, Nachteil als roter.

var glyph := &""
var title := ""
var on := false
## 1 = im Vorteil gegen den Gegner, −1 = im Nachteil
var mark := 0
var locked := false
## Abklingen 1 … 0
var cool := 0.0
var gold := false


static func create(p_glyph: StringName, p_title: String, cb: Callable, h := 66.0) -> PlanButton:
	var b := PlanButton.new()
	b.glyph = p_glyph
	b.title = p_title
	b.custom_minimum_size = Vector2(50, h)
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	b.focus_mode = Control.FOCUS_NONE
	b.pressed.connect(func() -> void:
		Sound.ui("tap")
		cb.call())
	return b


func set_on(v: bool) -> void:
	if v != on:
		on = v
		queue_redraw()


func set_cool(v: float) -> void:
	if absf(v - cool) > 0.004:
		cool = v
		queue_redraw()


func _notification(what: int) -> void:
	if what == NOTIFICATION_DRAW:
		_paint()


func _paint() -> void:
	var down := button_pressed or is_pressed()
	var r := Rect2(Vector2(1.5, 1.5 + (1.5 if down else 0.0)), size - Vector2(3, 5))
	var bg := UI.PLAYER if on else UI.SURFACE
	var ink := Color.WHITE if on else UI.INK
	if locked:
		bg = UI.SUNK
		ink = UI.LINE_STRONG
	elif disabled and not on:
		bg = UI.SURFACE.lerp(UI.SUNK, 0.7)
		ink = Color(UI.INK, 0.55)
	elif gold:
		bg = UI.PERFECT
		ink = UI.INK
	var shape := ArcTile._cut(r, 8)
	if not down and not locked:
		draw_colored_polygon(ArcTile._cut(Rect2(r.position + Vector2(0, 3), r.size), 8), UI.INK)
	draw_colored_polygon(shape, bg)
	if cool > 0.0 and not on:
		draw_colored_polygon(ArcTile._cut(Rect2(r.position, Vector2(maxf(16.0, r.size.x * cool), r.size.y)), 8), Color(UI.INK, 0.14))
	var ring := shape.duplicate()
	ring.append(shape[0])
	ring.append(shape[1])
	draw_polyline(ring, UI.LINE_STRONG if locked else UI.INK, 2.0, true)
	var g := minf(30.0, r.size.y * 0.46)
	var c := Vector2(r.position.x + r.size.x * 0.5, r.position.y + r.size.y * 0.36)
	var acc := bg if glyph in [&"focus", &"guard"] or locked else ink.lerp(bg, 0.42)
	if gold:
		acc = Color.WHITE
	Glyph.paint(self, &"lock" if locked else glyph, c, g, ink, acc)
	var f := UI.font("head")
	var fs := 15
	while fs > 10 and f.get_string_size(title, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > r.size.x - 6.0:
		fs -= 1
	var w := f.get_string_size(title, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	draw_string(f, Vector2(c.x - w * 0.5, r.end.y - 8.0), title, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, ink)
	if mark != 0 and not locked:
		var p := Vector2(r.end.x - 12.0, r.position.y + 12.0)
		draw_circle(p, 10.0, UI.INK, true, -1, true)
		draw_circle(p, 8.5, UI.SUCCESS if mark > 0 else UI.DANGER, true, -1, true)
		Glyph.paint(self, &"up" if mark > 0 else &"down", p, 10.0, Color.WHITE, Color.WHITE)
