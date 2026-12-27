class_name ElementCard
extends BaseButton
## Ein Charger in der Werkstatt: Element, Vorrat, ob er gerade eingesetzt ist. Vier davon stehen nebeneinander.

var el := &""
var count := 0
var used := false
var on := false


static func create(p_el: StringName, p_count: int, p_used: bool, p_on: bool) -> ElementCard:
	var c := ElementCard.new()
	c.el = p_el
	c.count = p_count
	c.used = p_used
	c.on = p_on
	c.custom_minimum_size = Vector2(80, 92)
	c.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	c.focus_mode = Control.FOCUS_NONE
	return c


func _notification(what: int) -> void:
	if what == NOTIFICATION_DRAW:
		_paint()


func _paint() -> void:
	var r := Rect2(Vector2(2, 2), size - Vector2(4, 6))
	var have := count > 0 or used
	var col := ElementData.color(el)
	var shape := ArcTile._cut(r, 9)
	draw_colored_polygon(ArcTile._cut(Rect2(r.position + Vector2(0, 3), r.size), 9), UI.INK if have else UI.LINE_STRONG)
	draw_colored_polygon(shape, UI.SURFACE.lerp(col, 0.34 if on else 0.10) if have else UI.SUNK)
	var ring := shape.duplicate()
	ring.append(shape[0])
	ring.append(shape[1])
	draw_polyline(ring, UI.PLAYER if on else (UI.INK if have else UI.LINE_STRONG), 4.0 if on else 2.0, true)
	var c := Vector2(size.x * 0.5, r.position.y + 29)
	if have:
		UI.charger(self, el, c, 23)
	else:
		draw_colored_polygon(_hex(c, 23), UI.LINE_STRONG)
		draw_colored_polygon(_hex(c, 21), UI.SURFACE)
		Glyph.paint(self, el, c, 31, UI.LINE_STRONG, UI.SUNK)
	_text(ElementData.INFO[el].name, r.position.y + 68, 17, "head", UI.INK if have else UI.MUTED)
	_text("eingesetzt" if used else ("%d im Lager" % count if count > 0 else "keiner da"), r.position.y + 82, 13, "bold", UI.PLAYER_INK if used else UI.MUTED)
	if used:
		var p := Vector2(r.end.x - 15, r.position.y + 15)
		draw_circle(p, 11, UI.INK, true, -1, true)
		draw_circle(p, 9, UI.PLAYER, true, -1, true)
		Glyph.paint(self, &"check", p, 12, Color.WHITE)


static func _hex(c: Vector2, rad: float) -> PackedVector2Array:
	var pts := PackedVector2Array()
	for i in 6:
		pts.append(c + Vector2.from_angle(PI / 6.0 + i * PI / 3.0) * rad)
	return pts


func _text(s: String, y: float, fs: int, kind: String, col: Color) -> void:
	var f := UI.font(kind)
	var w := f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	draw_string(f, Vector2((size.x - w) * 0.5, y), s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, col)
