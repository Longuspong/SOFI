class_name Logo
extends Control
## Schriftzug „xARC“: kantig, wie aus einer Platte geschnitten.

const LETTERS := {
	"x": [[0.0, 0.34, 0.20, 0.34, 0.36, 0.55, 0.52, 0.34, 0.72, 0.34, 0.47, 0.67, 0.72, 1.0, 0.52, 1.0, 0.36, 0.79, 0.20, 1.0, 0.0, 1.0, 0.25, 0.67]],
	"A": [[0.30, 0.0, 0.56, 0.0, 0.86, 1.0, 0.64, 1.0, 0.585, 0.80, 0.275, 0.80, 0.22, 1.0, 0.0, 1.0], [0.43, 0.24, 0.535, 0.62, 0.325, 0.62]],
	"R": [[0.0, 0.0, 0.58, 0.0, 0.76, 0.16, 0.76, 0.46, 0.60, 0.62, 0.80, 1.0, 0.56, 1.0, 0.38, 0.64, 0.21, 0.64, 0.21, 1.0, 0.0, 1.0], [0.21, 0.19, 0.50, 0.19, 0.56, 0.25, 0.56, 0.40, 0.50, 0.46, 0.21, 0.46]],
	"C": [[0.18, 0.0, 0.76, 0.0, 0.76, 0.22, 0.27, 0.22, 0.21, 0.29, 0.21, 0.71, 0.27, 0.78, 0.76, 0.78, 0.76, 1.0, 0.18, 1.0, 0.0, 0.83, 0.0, 0.17]],
}
const WIDTH := {"x": 0.80, "A": 0.92, "R": 0.88, "C": 0.76}

var _t := 0.0


func _process(dt: float) -> void:
	_t += dt
	queue_redraw()


func _draw() -> void:
	var total := 0.0
	for ch: String in ["x", "A", "R", "C"]:
		total += WIDTH[ch]
	var h := minf(118.0, size.x * 0.80 / total)
	var x := (size.x - total * h) * 0.5
	var y := 30.0
	var shine := fposmod(_t * 0.28, 2.2) - 0.4
	for ch: String in ["x", "A", "R", "C"]:
		var hole := PackedVector2Array()
		var poly := _pts(LETTERS[ch][0], Vector2(x, y), h)
		if LETTERS[ch].size() > 1:
			hole = _pts(LETTERS[ch][1], Vector2(x, y), h)
		# Schlagschatten und dicker Rand
		for k in range(7, 0, -1):
			draw_colored_polygon(_move(poly, Vector2(k * 0.5, k)), UI.INK)
		_edge(poly, 13.0)
		draw_colored_polygon(poly, UI.PERFECT if ch == "x" else Color.WHITE)
		_shade(poly, y, h, Color("f08a1c") if ch == "x" else Color("c9dcff"))
		_gleam(poly, x, y, h, shine)
		if not hole.is_empty():
			draw_colored_polygon(hole, UI.INK)
		x += WIDTH[ch] * h
	var f := UI.font("head")
	var s := "Fang sie. Form sie. Führ sie."
	var w := f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, 21).x
	var p := Vector2((size.x - w) * 0.5, y + h + 40.0)
	draw_string_outline(f, p, s, HORIZONTAL_ALIGNMENT_LEFT, -1, 21, 9, UI.INK)
	draw_string(f, p, s, HORIZONTAL_ALIGNMENT_LEFT, -1, 21, Color.WHITE)


static func _pts(a: Array, o: Vector2, h: float) -> PackedVector2Array:
	var out := PackedVector2Array()
	for i in range(0, a.size(), 2):
		out.append(o + Vector2(a[i], a[i + 1]) * h)
	return out


static func _move(p: PackedVector2Array, d: Vector2) -> PackedVector2Array:
	var out := PackedVector2Array()
	for q in p:
		out.append(q + d)
	return out


func _edge(p: PackedVector2Array, w: float) -> void:
	var r := p.duplicate()
	r.append(p[0])
	draw_polyline(r, UI.INK, w, true)
	for q in p:
		draw_circle(q, w * 0.5, UI.INK, true, -1, true)


## untere Hälfte etwas dunkler
func _shade(p: PackedVector2Array, y: float, h: float, col: Color) -> void:
	for q in Geometry2D.intersect_polygons(p, PackedVector2Array([Vector2(-50, y + h * 0.56), Vector2(3000, y + h * 0.44), Vector2(3000, y + h * 1.2), Vector2(-50, y + h * 1.2)])):
		draw_colored_polygon(q, col)


## wandernder Lichtstreif
func _gleam(p: PackedVector2Array, _x: float, y: float, h: float, k: float) -> void:
	var c := size.x * k
	for q in Geometry2D.intersect_polygons(p, PackedVector2Array([Vector2(c, y), Vector2(c + 26, y), Vector2(c - 20, y + h), Vector2(c - 46, y + h)])):
		draw_colored_polygon(q, Color(1, 1, 1, 0.65))
