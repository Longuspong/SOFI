class_name CommPortrait
extends Control
## Porträt in der Funkbox. Der Monarc ist das Bild des Nutzers (17.12.2026): Beim Sprechen bewegt sich nur der Mund.
## Alle anderen zeigen vorläufig ihr Modell-Porträt, bis es eigene Bilder gibt (docs/portraet-prompts.md).

const MONARC := preload("res://assets/comm/monarc.png")
## Bildmaß, in dem die Umrisse angegeben sind
const REF := Vector2(725, 990)
const JAW := [Vector2(184, 606), Vector2(323, 607), Vector2(353, 652), Vector2(332, 686), Vector2(312, 728), Vector2(210, 714), Vector2(196, 666)]
const CROP := Rect2(28, 60, 690, 720)

var who := ""
var talking := false
var _open := 0.0
var _want := 0.0
var _next := 0.0
var _t := 0.0


static func create(size_px: float) -> CommPortrait:
	var c := CommPortrait.new()
	c.custom_minimum_size = Vector2(size_px, size_px * 1.05)
	c.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	c.clip_contents = true
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	return c


func _process(dt: float) -> void:
	_t += dt
	# Silben: alle 70 bis 160 ms eine neue Mundöffnung, ab und zu eine kurze Pause
	if talking:
		if _t > _next:
			_want = 0.0 if randf() < 0.14 else 0.3 + randf() * 0.7
			_next = _t + 0.07 + randf() * 0.09
	else:
		_want = 0.0
	_open += (_want - _open) * minf(1.0, dt * 22.0)
	queue_redraw()


func _draw() -> void:
	var r := Rect2(Vector2(1.5, 1.5), size - Vector2(3, 3))
	var col := Color(Story.WHO.get(who, {}).get("color", "3f7df0"))
	var shape := ArcTile._cut(r, 10)
	draw_colored_polygon(shape, col.lerp(Color.WHITE, 0.72) if who != "monarc" else Color("cfe3fb"))
	draw_colored_polygon(PackedVector2Array([Vector2(r.position.x, r.end.y - r.size.y * 0.32), Vector2(r.end.x, r.position.y + r.size.y * 0.30), Vector2(r.end.x, r.end.y - 10), Vector2(r.end.x - 10, r.end.y), Vector2(r.position.x + 10, r.end.y), Vector2(r.position.x, r.end.y - 10)]), Color(1, 1, 1, 0.35))
	match who:
		"monarc": _monarc(r, shape)
		"freighter": _speaker(r)
		_:
			var tex := ArcTile.texture(who)
			if tex:
				_image(tex, Rect2(r.position.x + 3, r.end.y - r.size.x + 6, r.size.x - 6, r.size.x - 6), shape)
			_voice(Vector2(r.end.x - 25, r.position.y + 17), col)
	var ring := shape.duplicate()
	ring.append(shape[0])
	ring.append(shape[1])
	draw_polyline(ring, UI.INK, 3.0, true)


## Bild an die gefaste Form anpassen, sonst ragen seine Ecken über den Rahmen
func _image(tex: Texture2D, at: Rect2, shape: PackedVector2Array) -> void:
	var uv := PackedVector2Array()
	for p in shape:
		uv.append((p - at.position) / at.size)
	draw_colored_polygon(shape, Color.WHITE, uv, tex)


func _monarc(r: Rect2, shape: PackedVector2Array) -> void:
	var k := r.size.x / CROP.size.x
	var o := r.position - CROP.position * k
	_image(MONARC, Rect2(o, REF * k), shape)
	if _open < 0.02:
		return
	var jaw := PackedVector2Array()
	var moved := PackedVector2Array()
	var uv := PackedVector2Array()
	var drop := Vector2(-_open * 1.3, _open * 13.0)
	for p: Vector2 in JAW:
		jaw.append(o + p * k)
		moved.append(o + (p + drop) * k)
		uv.append(p / REF)
	draw_colored_polygon(jaw, Color("0d1322"))
	var a := o + Vector2(206, 612) * k
	var b := o + Vector2(308, 612) * k
	draw_line(a, b, Color(0.56, 0.89, 0.96, minf(0.45, _open * 0.6)), 14.0 * k, true)
	draw_line(a, b, Color(0.56, 0.89, 0.96, minf(1.0, _open * 1.6)), 5.0 * k, true)
	draw_colored_polygon(moved, Color.WHITE, uv, MONARC)


## Bordcomputer: Lautsprecher mit Wellen
func _speaker(r: Rect2) -> void:
	var c := r.get_center()
	for i in 4:
		var w := r.size.x * (0.16 + i * 0.10)
		var h := (0.10 + 0.20 * _open * absf(sin(_t * 17.0 + i * 1.9))) * r.size.y
		draw_rect(Rect2(c.x - w - 3, c.y - h * 0.5, 6, h), UI.INK)
		draw_rect(Rect2(c.x + w - 3, c.y - h * 0.5, 6, h), UI.INK)
	draw_circle(c, r.size.x * 0.10, UI.INK, true, -1, true)
	draw_circle(c, r.size.x * 0.06, Color("e8b923"), true, -1, true)


func _voice(p: Vector2, col: Color) -> void:
	if not talking:
		return
	for i in 3:
		var h := 4.0 + 12.0 * _open * absf(sin(_t * 15.0 + i * 1.7))
		draw_rect(Rect2(p.x + i * 6, p.y - h * 0.5, 4, h), UI.INK)
		draw_rect(Rect2(p.x + i * 6 + 1, p.y - h * 0.5 + 1, 2, maxf(1.0, h - 2)), col)
