class_name IslandMap
extends Control
## Gezeichnete Karte von Solaria. Unentdecktes liegt unter Wolken, das Ziel leuchtet, die eigene Position ist der Monarc.
## Die Karte wird groß gezeigt, darum hat jede Gegend ihre eigenen Einzelheiten (Bäume, Krater, Felder, Kristalle …).

signal tapped(id: String)

const SEA := Color("5fb6dd")
const SEA_LIGHT := Color("82cdea")
const SAND := Color("f0dcA4")
const GRASS := Color("9fd36c")
const CLIFF := Color("b98b57")

## Umriss der Insel, 0 … 1
const COAST := [
	Vector2(0.60, 0.015), Vector2(0.78, 0.02), Vector2(0.92, 0.07), Vector2(0.955, 0.17), Vector2(0.93, 0.27), Vector2(0.965, 0.37), Vector2(0.90, 0.47),
	Vector2(0.86, 0.56), Vector2(0.89, 0.66), Vector2(0.82, 0.76), Vector2(0.72, 0.81), Vector2(0.67, 0.90), Vector2(0.55, 0.965), Vector2(0.40, 0.955),
	Vector2(0.29, 0.90), Vector2(0.27, 0.80), Vector2(0.17, 0.74), Vector2(0.07, 0.68), Vector2(0.035, 0.57), Vector2(0.08, 0.47), Vector2(0.10, 0.37),
	Vector2(0.09, 0.26), Vector2(0.18, 0.17), Vector2(0.31, 0.135), Vector2(0.44, 0.10),
]
## Gebiete: Mitte, Halbmesser, Farbe
const REGION := {
	"crash": [Vector2(0.46, 0.865), Vector2(0.21, 0.085), Color("c9b083")],
	"outpost": [Vector2(0.58, 0.68), Vector2(0.24, 0.095), Color("b7e07d")],
	"forest": [Vector2(0.21, 0.58), Vector2(0.175, 0.15), Color("5fae62")],
	"field": [Vector2(0.62, 0.475), Vector2(0.26, 0.095), Color("c9b27a")],
	"sun": [Vector2(0.36, 0.29), Vector2(0.25, 0.14), Color("f3d463")],
	"ruins": [Vector2(0.77, 0.275), Vector2(0.17, 0.10), Color("a3bfa9")],
	"cave": [Vector2(0.73, 0.10), Vector2(0.17, 0.07), Color("8c86c9")],
}
const ICON := {"freighter": &"ship", "crash": &"scrap", "outpost": &"heart", "forest": &"root", "field": &"sword", "sun": &"star", "ruins": &"puzzle", "cave": &"core"}

var sel := ""
var here := ""
var goal := ""
var _t := 0.0
var _coast := PackedVector2Array()


static func create(p_here: String, p_goal: String) -> IslandMap:
	var m := IslandMap.new()
	m.here = p_here
	m.goal = p_goal
	m.sel = p_here
	m.size_flags_vertical = Control.SIZE_EXPAND_FILL
	m.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	m.clip_contents = true
	m.resized.connect(func() -> void: m._coast.clear())
	return m


static func known(id: String) -> bool:
	return Game.s.zones.has(id) and Game.s.zones[id].get("seen", false)


## Eine Gegend, von der man schon weiß (Nachbar einer besuchten oder Ziel der Geschichte)
func heard(id: String) -> bool:
	if known(id) or id == goal:
		return true
	for n: String in ZoneData.INFO[id].links:
		if known(n):
			return true
	return false


func at(id: String) -> Vector2:
	return _p(ZoneData.INFO[id].at)


func _p(v: Vector2) -> Vector2:
	return Vector2(v.x * size.x, v.y * size.y)


func _gui_input(e: InputEvent) -> void:
	if e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT:
		var best := ""
		var d := 62.0
		for id: String in ZoneData.ORDER:
			if id == "freighter" and here != id:
				continue
			var k := at(id).distance_to(e.position)
			if k < d and heard(id):
				d = k
				best = id
		if best != "":
			sel = best
			Sound.ui("tap")
			tapped.emit(best)
			queue_redraw()


func _process(dt: float) -> void:
	_t += dt
	queue_redraw()


# ---------------------------------------------------------------- Zeichnen

## Rundet den Umriss: je Kante sechs Zwischenpunkte auf einer Kurve
func _smooth(src: Array) -> PackedVector2Array:
	var out := PackedVector2Array()
	var n := src.size()
	for i in n:
		var a: Vector2 = src[(i - 1 + n) % n]
		var b: Vector2 = src[i]
		var c: Vector2 = src[(i + 1) % n]
		var d: Vector2 = src[(i + 2) % n]
		for k in 6:
			out.append(_p(b.cubic_interpolate(c, a, d, k / 6.0)))
	return out


static func _blob(c: Vector2, r: Vector2, seed_: int, n := 22, rough := 0.13) -> PackedVector2Array:
	var out := PackedVector2Array()
	for i in n:
		var a := TAU * i / n
		var k := 1.0 + rough * sin(a * 3.0 + seed_) + rough * 0.6 * sin(a * 5.0 + seed_ * 2.3)
		out.append(c + Vector2(cos(a) * r.x, sin(a) * r.y) * k)
	return out


func _move(p: PackedVector2Array, d: Vector2) -> PackedVector2Array:
	var out := PackedVector2Array()
	for q in p:
		out.append(q + d)
	return out


func _draw() -> void:
	if size.x < 20.0:
		return
	if _coast.is_empty():
		_coast = _smooth(COAST)
	draw_rect(Rect2(Vector2.ZERO, size), SEA)
	_waves()
	# Flachwasser, Klippe, Strand, Wiese
	for q in Geometry2D.offset_polygon(_coast, 20.0, Geometry2D.JOIN_ROUND):
		draw_colored_polygon(q, SEA_LIGHT)
	for q in Geometry2D.offset_polygon(_coast, 6.0, Geometry2D.JOIN_ROUND):
		draw_colored_polygon(_move(q, Vector2(0, 11)), UI.INK)
		draw_colored_polygon(_move(q, Vector2(0, 7)), CLIFF)
		draw_colored_polygon(q, UI.INK)
	draw_colored_polygon(_coast, SAND)
	var inner := Geometry2D.offset_polygon(_coast, -9.0, Geometry2D.JOIN_ROUND)
	for q in inner:
		draw_colored_polygon(q, GRASS)
	if inner.is_empty():
		return
	var land: PackedVector2Array = inner[0]
	for id: String in REGION:
		var r: Array = REGION[id]
		for q in Geometry2D.intersect_polygons(_blob(_p(r[0]), _p(r[1]), id.length() + ZoneData.ORDER.find(id)), land):
			draw_colored_polygon(q, r[2])
	_river(land)
	_paths()
	_details()
	_clouds()
	_nodes()


func _waves() -> void:
	for i in 26:
		var x := fposmod(i * 97.3 + _t * 5.0, size.x + 60.0) - 30.0
		var y := fposmod(i * 61.7, 1.0) * 0.0 + (i * 0.0385 + 0.01) * size.y
		var w := 9.0 + (i % 3) * 3.0
		var y2 := y + sin(_t * 0.8 + i) * 2.0
		draw_polyline(PackedVector2Array([Vector2(x - w, y2 + 2), Vector2(x - w * 0.5, y2 - 1.5), Vector2(x, y2 + 2), Vector2(x + w * 0.5, y2 - 1.5), Vector2(x + w, y2 + 2)]), Color(1, 1, 1, 0.45), 2.0, true)


func _river(land: PackedVector2Array) -> void:
	var c := Curve2D.new()
	for p: Vector2 in [Vector2(0.53, 0.19), Vector2(0.55, 0.30), Vector2(0.44, 0.41), Vector2(0.38, 0.52), Vector2(0.42, 0.62), Vector2(0.36, 0.72), Vector2(0.22, 0.78)]:
		c.add_point(_p(p))
	for i in c.point_count:
		var a := c.get_point_position(maxi(0, i - 1))
		var b := c.get_point_position(mini(c.point_count - 1, i + 1))
		c.set_point_in(i, (a - b) * 0.18)
		c.set_point_out(i, (b - a) * 0.18)
	var pts := c.tessellate(4, 4)
	draw_polyline(pts, Color("4d93c4"), 13.0, true)
	draw_polyline(pts, Color("74c6ea"), 9.0, true)
	draw_circle(_p(Vector2(0.53, 0.19)), 12.0, Color("4d93c4"), true, -1, true)
	draw_circle(_p(Vector2(0.53, 0.19)), 10.0, Color("74c6ea"), true, -1, true)
	assert(land.size() > 0)


func _paths() -> void:
	for a: String in ZoneData.ORDER:
		for b: String in ZoneData.INFO[a].links:
			if a > b:
				continue
			var open_ := heard(a) and heard(b)
			var p := at(a)
			var q := at(b)
			var mid := (p + q) * 0.5 + (q - p).orthogonal() * 0.10
			var pts := PackedVector2Array()
			for i in 21:
				var k := i / 20.0
				pts.append(p.lerp(mid, k).lerp(mid.lerp(q, k), k))
			var walked := known(a) and known(b)
			for i in range(0, 20, 2):
				draw_line(pts[i], pts[i + 1], Color(UI.INK, 0.9 if walked else 0.45), 9.0, true)
			for i in range(0, 20, 2):
				draw_line(pts[i], pts[i + 1], Color.WHITE if walked else (Color(1, 1, 1, 0.65) if open_ else Color(1, 1, 1, 0.3)), 5.0, true)


func _tree(p: Vector2, s: float, col: Color) -> void:
	draw_circle(p + Vector2(1.5, 3) * s, 5.6 * s, Color(UI.INK, 0.25), true, -1, true)
	draw_rect(Rect2(p + Vector2(-1.2, -2) * s, Vector2(2.4, 6) * s), Color("7a4f2c"))
	draw_circle(p + Vector2(0, -5) * s, 6.6 * s, UI.INK, true, -1, true)
	draw_circle(p + Vector2(0, -5) * s, 5.3 * s, col, true, -1, true)
	draw_circle(p + Vector2(-1.6, -6.8) * s, 2.3 * s, col.lightened(0.28), true, -1, true)


func _poly(o: Vector2, pts: Array, s: float, col: Color, edge := 1.6) -> void:
	var out := PackedVector2Array()
	for i in range(0, pts.size(), 2):
		out.append(o + Vector2(pts[i], pts[i + 1]) * s)
	draw_colored_polygon(out, col)
	out.append(out[0])
	draw_polyline(out, UI.INK, edge, true)


func _details() -> void:
	# Wurzelhain: dichter Wald und der Riesenbaum
	var green := [Color("3f9a55"), Color("56b061"), Color("2f8450")]
	var k := 0
	for p: Vector2 in [Vector2(0.10, 0.50), Vector2(0.15, 0.475), Vector2(0.21, 0.46), Vector2(0.28, 0.48), Vector2(0.075, 0.55), Vector2(0.33, 0.53), Vector2(0.12, 0.555), Vector2(0.30, 0.565),
			Vector2(0.09, 0.61), Vector2(0.35, 0.60), Vector2(0.14, 0.655), Vector2(0.205, 0.685), Vector2(0.285, 0.665), Vector2(0.17, 0.52), Vector2(0.25, 0.515), Vector2(0.32, 0.635)]:
		_tree(_p(p), 1.45 + (k % 3) * 0.2, green[k % 3])
		k += 1
	_tree(_p(Vector2(0.135, 0.605)), 3.1, Color("4ea25a"))
	# lose Bäume
	for p: Vector2 in [Vector2(0.72, 0.62), Vector2(0.80, 0.70), Vector2(0.46, 0.63), Vector2(0.76, 0.735), Vector2(0.84, 0.60), Vector2(0.14, 0.36), Vector2(0.17, 0.42), Vector2(0.88, 0.35), Vector2(0.62, 0.36), Vector2(0.34, 0.77)]:
		_tree(_p(p), 1.3, green[k % 3])
		k += 1
	# Außenposten: Hütten und Tor
	for p: Vector2 in [Vector2(0.655, 0.665), Vector2(0.70, 0.695), Vector2(0.64, 0.72)]:
		_poly(_p(p), [-7, 6, -7, -2, 7, -2, 7, 6], 1.2, Color("e9d9b0"))
		_poly(_p(p), [-10, -1, 0, -11, 10, -1], 1.2, Color("3a9e63"))
	# Absturzstelle: Trümmer
	_poly(_p(Vector2(0.36, 0.885)), [-15, 7, -9, -9, 5, -6, 12, 8], 1.1, Color("8d97ad"))
	_poly(_p(Vector2(0.36, 0.885)), [-6, 3, -3, -4, 3, -3, 5, 4], 1.0, Color("ffc93c"))
	_poly(_p(Vector2(0.575, 0.875)), [-8, 6, -3, -8, 7, -4, 9, 6], 1.0, Color("6d7893"))
	_poly(_p(Vector2(0.53, 0.925)), [-7, 4, 0, -5, 8, 4], 1.0, Color("ffc93c"))
	draw_circle(_p(Vector2(0.42, 0.925)), 5.0, Color(UI.INK, 0.35), true, -1, true)
	# Schlachtfeld: Krater, Palisaden
	for p: Vector2 in [Vector2(0.70, 0.445), Vector2(0.78, 0.49), Vector2(0.50, 0.505), Vector2(0.66, 0.52)]:
		var c := _p(p)
		draw_set_transform(c, 0.0, Vector2(1.0, 0.62))
		draw_circle(Vector2.ZERO, 13.0, Color("a58c55"), true, -1, true)
		draw_circle(Vector2(0, 1.5), 9.0, Color("7f6a41"), true, -1, true)
		draw_set_transform(Vector2.ZERO)
	for i in 4:
		_poly(_p(Vector2(0.72 + i * 0.022, 0.525)), [-3, 6, -3, -5, 0, -9, 3, -5, 3, 6], 1.0, Color("a9713f"))
	# Hegrakolios: Felder, Sonnenscheiben, Stadt
	for i in 3:
		var c := _p(Vector2(0.20 + i * 0.075, 0.345 + (i % 2) * 0.02))
		for j in 4:
			draw_line(c + Vector2(-13, -8 + j * 5), c + Vector2(13, -8 + j * 5), Color("c79a22"), 2.6, true)
			for q in 3:
				draw_circle(c + Vector2(-10 + q * 10, -8 + j * 5), 2.1, Color("fff1a0"), true, -1, true)
	for e: Array in [[0.475, 0.255, 11.0], [0.50, 0.29, 8.0], [0.31, 0.215, 8.0]]:
		var c := _p(Vector2(e[0], e[1]))
		_poly(c, [-6, 9, -6, -1, 6, -1, 6, 9], 1.3, Color("f7efe0"))
		draw_circle(c + Vector2(0, -7), e[2] + 1.5, UI.INK, true, -1, true)
		draw_circle(c + Vector2(0, -7), e[2], Color("ffc93c"), true, -1, true)
		draw_circle(c + Vector2(0, -7), e[2] * 0.5, Color("fff1a0"), true, -1, true)
	# Altes Labor: Säulen, Kuppel
	for p: Vector2 in [Vector2(0.69, 0.235), Vector2(0.86, 0.25), Vector2(0.84, 0.32), Vector2(0.70, 0.325)]:
		_poly(_p(p), [-4, 7, -4, -7, 4, -9, 4, 7], 1.05, Color("dfe5dc"))
	_poly(_p(Vector2(0.885, 0.295)), [-11, 6, -10, -2, -5, -8, 5, -8, 10, -2, 11, 6], 1.1, Color("8fb7b2"))
	# Kristallhöhle: Berge, Kristalle
	for e: Array in [[0.60, 0.085, 1.5], [0.83, 0.115, 1.35], [0.665, 0.065, 1.2], [0.88, 0.15, 1.0]]:
		var c := _p(Vector2(e[0], e[1]))
		_poly(c, [-15, 11, -3, -12, 3, -9, 15, 11], e[2], Color("7a76ab"))
		_poly(c, [-8, -2, -3, -12, 3, -9, 6, -3, 1, -1, -3, -4], e[2], Color("f1f0ff"), 0.8)
	for e: Array in [[0.78, 0.065, 1.3], [0.80, 0.075, 0.9], [0.655, 0.125, 1.1]]:
		_poly(_p(Vector2(e[0], e[1])), [-4, 7, -5, -3, 0, -11, 5, -3, 4, 7], e[2], Color("c9a2ff"))


## Unbekannte Gegenden liegen unter Wolken
func _clouds() -> void:
	for id: String in REGION:
		if known(id):
			continue
		var r: Array = REGION[id]
		var c := _p(r[0])
		var rad := _p(r[1])
		# von hinten nach vorn, jeder Ballen mit eigenem Schattenrand: so sieht man einzelne Wolken
		var puffs: Array[Vector3] = []
		for ring: Array in [[11, 0.74, 0.40], [7, 0.36, 0.46]]:
			for i: int in ring[0]:
				var an: float = TAU * i / ring[0] + id.length()
				var drift := Vector2(sin(_t * 0.35 + i * 1.3 + c.x), cos(_t * 0.28 + i) * 0.5) * 4.0
				var p: Vector2 = c + Vector2(cos(an) * rad.x, sin(an) * rad.y) * ring[1] + drift
				puffs.append(Vector3(p.x, p.y, minf(rad.x, rad.y) * (ring[2] + 0.10 * sin(i * 2.1))))
		puffs.sort_custom(func(a: Vector3, b: Vector3) -> bool: return a.y < b.y)
		for p in puffs:
			draw_circle(Vector2(p.x, p.y + 3.5), p.z + 1.0, Color("a9c6dd"), true, -1, true)
			draw_circle(Vector2(p.x, p.y), p.z, Color("f4f9fd"), true, -1, true)
			draw_circle(Vector2(p.x - p.z * 0.18, p.y - p.z * 0.22), p.z * 0.62, Color.WHITE, true, -1, true)


func _nodes() -> void:
	var f := UI.font("head")
	for id: String in ZoneData.ORDER:
		if id == "freighter" and here != id:
			continue
		if not heard(id):
			continue
		var p := at(id)
		var seen := known(id)
		var r := 25.0 if id == sel else 21.0
		if id == goal:
			var pulse := fposmod(_t * 0.9, 1.0)
			draw_arc(p, r + 4.0 + pulse * 16.0, 0, TAU, 40, Color(UI.PERFECT, 1.0 - pulse), 4.0, true)
		if id == sel:
			draw_circle(p, r + 5.0, Color.WHITE, true, -1, true)
		draw_circle(p + Vector2(0, 3), r + 1.5, UI.INK, true, -1, true)
		draw_circle(p, r, UI.INK, true, -1, true)
		draw_circle(p, r - 3.0, UI.PERFECT if id == goal else (UI.SURFACE if seen else Color("d5dbe6")), true, -1, true)
		if seen:
			Glyph.paint(self, ICON[id], p, r * 1.05, UI.INK, Color("9aa6c0"))
		else:
			var qw := f.get_string_size("?", HORIZONTAL_ALIGNMENT_LEFT, -1, 24).x
			draw_string(f, p + Vector2(-qw * 0.5, 9), "?", HORIZONTAL_ALIGNMENT_LEFT, -1, 24, UI.INK if id == goal else UI.MUTED)
		if Game.s.beacons.has(id):
			var b := p + Vector2(r * 0.78, r * 0.70)
			draw_circle(b, 9.5, UI.INK, true, -1, true)
			draw_circle(b, 7.5, Color("6fe9ff"), true, -1, true)
			draw_circle(b, 3.5, Color.WHITE, true, -1, true)
		# Name mit Rand, damit er überall lesbar bleibt
		var title: String = ZoneData.INFO[id].title if seen or id == goal else "Unentdeckt"
		var w := f.get_string_size(title, HORIZONTAL_ALIGNMENT_LEFT, -1, 17).x
		var tp := Vector2(clampf(p.x - w * 0.5, 6.0, size.x - w - 6.0), p.y + r + 20.0)
		draw_string_outline(f, tp, title, HORIZONTAL_ALIGNMENT_LEFT, -1, 17, 7, UI.INK)
		draw_string(f, tp, title, HORIZONTAL_ALIGNMENT_LEFT, -1, 17, Color.WHITE)
		if id == goal and id != here:
			_pin(p + Vector2(0, -r - 20.0 - 3.0 * sin(_t * 4.0)), UI.PERFECT, &"quest")
	if here != "" and heard(here):
		var p := at(here) + Vector2(0, -46.0 - 3.0 * absf(sin(_t * 2.6)))
		draw_colored_polygon(PackedVector2Array([p + Vector2(-9, 17), p + Vector2(9, 17), p + Vector2(0, 30)]), UI.INK)
		draw_circle(p, 23.0, UI.INK, true, -1, true)
		draw_circle(p, 20.5, UI.PLAYER, true, -1, true)
		var k := Vector2(CommPortrait.MONARC.get_size()) / CommPortrait.REF
		draw_texture_rect_region(CommPortrait.MONARC, Rect2(p - Vector2(14.5, 15.0), Vector2(29, 29)), Rect2(Vector2(90, 130) * k, Vector2(520, 520) * k))


func _pin(p: Vector2, col: Color, glyph: StringName) -> void:
	draw_colored_polygon(PackedVector2Array([p + Vector2(-8, 9), p + Vector2(8, 9), p + Vector2(0, 20)]), UI.INK)
	draw_circle(p, 15.0, UI.INK, true, -1, true)
	draw_circle(p, 12.5, col, true, -1, true)
	Glyph.paint(self, glyph, p, 18.0, UI.INK)
