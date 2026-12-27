class_name ElementCard
extends BaseButton
## Ein Charger in der Werkstatt: Element, Vorrat, ob er gerade eingesetzt ist.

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
	c.custom_minimum_size = Vector2(150, 78)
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
	draw_colored_polygon(shape, UI.SURFACE.lerp(col, 0.30 if used else 0.12) if have else UI.SUNK)
	# farbiger Keil links mit Zeichen
	var k := 60.0
	draw_colored_polygon(PackedVector2Array([r.position + Vector2(9, 0), r.position + Vector2(k + 8, 0), r.position + Vector2(k - 8, r.size.y), r.position + Vector2(9, r.size.y), r.position + Vector2(0, r.size.y - 9), r.position + Vector2(0, 9)]), col if have else UI.LINE_STRONG)
	Glyph.paint(self, el, r.position + Vector2(k * 0.5, r.size.y * 0.5), 38.0, UI.INK if have else UI.MUTED, col.lightened(0.55) if have else UI.SUNK)
	var ring := shape.duplicate()
	ring.append(shape[0])
	ring.append(shape[1])
	draw_polyline(ring, UI.PLAYER if on else (UI.INK if have else UI.LINE_STRONG), 4.0 if on else 2.0, true)
	var info: Dictionary = ElementData.INFO[el]
	draw_string(UI.font("head"), r.position + Vector2(k + 14, 27), info.name, HORIZONTAL_ALIGNMENT_LEFT, -1, 20, UI.INK if have else UI.MUTED)
	draw_string(UI.font("bold"), r.position + Vector2(k + 14, 49), "Eingesetzt" if used else ("%d im Lager" % count if count > 0 else "Keiner da"), HORIZONTAL_ALIGNMENT_LEFT, -1, 15, UI.PLAYER_INK if used else UI.MUTED)
	if used:
		var p := r.position + Vector2(r.size.x - 16, 16)
		draw_circle(p, 11, UI.INK, true, -1, true)
		draw_circle(p, 9, UI.PLAYER, true, -1, true)
		Glyph.paint(self, &"check", p, 12, Color.WHITE)
