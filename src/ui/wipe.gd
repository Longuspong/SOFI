class_name Wipe
extends Control
## Bildschirmwechsel: zwei schräge Platten schließen und öffnen sich, dazwischen steht der Name des Ortes.

var amount := 0.0
var text := ""
var hot := false


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = MOUSE_FILTER_IGNORE


func shut(p_text := "", p_hot := false, sec := 0.28) -> void:
	text = p_text
	hot = p_hot
	mouse_filter = MOUSE_FILTER_STOP
	var tw := create_tween().set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	tw.tween_method(_set_amount, amount, 1.0, sec)
	await tw.finished


func reveal(sec := 0.32) -> void:
	var tw := create_tween().set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	tw.tween_method(_set_amount, amount, 0.0, sec)
	await tw.finished
	mouse_filter = MOUSE_FILTER_IGNORE


func _set_amount(v: float) -> void:
	amount = v
	queue_redraw()


func _draw() -> void:
	if amount <= 0.001:
		return
	var w := size.x
	var h := size.y
	var lean := h * 0.18
	var reach := (w * 0.5 + lean) * amount
	var edge := Color("ff9a2e") if hot else Color("6fa8ff")
	for s: float in [-1.0, 1.0]:
		# Außenkante weit genug weg, damit sich die Platte beim Aufgehen nicht selbst überschlägt
		var x0 := -lean * 2.0 if s < 0.0 else w + lean * 2.0
		var x1 := x0 - s * (lean + reach + lean * 0.5 * amount)
		var top := x1 + lean * 0.5
		var low := x1 - lean * 0.5
		var pts := PackedVector2Array([Vector2(x0, 0), Vector2(top, 0), Vector2(low, h), Vector2(x0, h)])
		draw_colored_polygon(pts, UI.INK)
		if amount < 0.995:
			draw_line(Vector2(top, 0), Vector2(low, h), edge, 10.0, true)
	if amount >= 0.995:
		draw_rect(Rect2(Vector2.ZERO, size), UI.INK)
		draw_line(Vector2(w * 0.5 + lean * 0.5, 0), Vector2(w * 0.5 - lean * 0.5, h), Color(edge, 0.35), 4.0, true)
	if text != "" and amount > 0.75:
		var f := UI.font("head")
		var fs := 40
		var tw := f.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
		while tw > w - 40.0 and fs > 18:
			fs -= 2
			tw = f.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
		var a := clampf((amount - 0.75) * 4.0, 0.0, 1.0)
		var p := Vector2((w - tw) * 0.5, h * 0.5 + fs * 0.35)
		draw_string_outline(f, p, text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, 14, Color(UI.INK, a))
		draw_string(f, p, text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, Color(1, 1, 1, a))
