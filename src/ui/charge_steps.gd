class_name ChargeSteps
extends Control
## So wirkt ein Charger, in drei Bildern: Jeder Treffer lädt das Sechseck am Gegner. Ist es voll, passiert etwas.

var el := &"fire"
## Treffer bis voll; 0 = keine Zahl nennen
var hits := 0
var _t := 0.0


static func create(p_el: StringName, p_hits := 0) -> ChargeSteps:
	var s := ChargeSteps.new()
	s.el = p_el
	s.hits = p_hits
	s.custom_minimum_size = Vector2(240, 80)
	s.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	s.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return s


func _process(dt: float) -> void:
	_t += dt
	queue_redraw()


func _draw() -> void:
	var w := size.x / 3.0
	var beat := fposmod(_t, 2.4) / 2.4
	var step := floorf(beat * 4.0) / 3.0
	var y := 27.0
	UnitOverlay.gauge(self, el, Vector2(w * 0.5, y), 21.0, clampf(step, 0.12, 0.75), false)
	UnitOverlay.gauge(self, el, Vector2(w * 1.5, y), 21.0, 1.0, false)
	UnitOverlay.gauge(self, el, Vector2(w * 2.5, y), 21.0, 1.0, true, maxf(0.0, 1.0 - fposmod(_t, 2.4) * 2.0) * 0.5)
	var rays := 0.5 + 0.5 * sin(_t * 5.0)
	for i in 8:
		var d := Vector2.from_angle(i * TAU / 8.0 + 0.2)
		draw_line(Vector2(w * 2.5, y) + d * (24.5 + rays), Vector2(w * 2.5, y) + d * (28.0 + 3.0 * rays), ElementData.color(el), 3.0, true)
	for i in 2:
		var x := w * (i + 1)
		draw_colored_polygon(PackedVector2Array([Vector2(x - 7, y - 9), Vector2(x + 8, y), Vector2(x - 7, y + 9)]), UI.LINE_STRONG)
	_word("Treffer lädt auf", w * 0.5, w)
	_word(("voll nach %d Treffern" % hits if hits > 1 else "voll nach 1 Treffer") if hits > 0 else "voll", w * 1.5, w)
	_word(ElementData.INFO[el].does, w * 2.5, w)


func _word(s: String, x: float, room: float) -> void:
	var f := UI.font("bold")
	var fs := 15
	while fs > 11 and f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > room - 4.0:
		fs -= 1
	draw_string(f, Vector2(x - f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x * 0.5, 75), s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, UI.INK)
