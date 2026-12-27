class_name TerrainMap
extends RefCounted
## Gelände als Höhenstufen-Feld. Gemalt wird mit Formen (Hügel, See, Weg), daraus entstehen
## Netz (TerrainMesh), begehbare Fläche und Wegsuche. Ein Feld = eine Einheit, x nach rechts, z zur Kamera hin.

const STEP := 0.9        ## Höhe einer Stufe
const BED := -0.55       ## Grund des Wassers
const WATER_Y := -0.20
const NAV := 2           ## Teilung der Lauffläche je Feld
const WALK_R := 0.2      ## Körperradius beim Laufen, kleiner als eine halbe Zelle

var w: int
var h: int
var biome: StringName
## Stufe an den Gitterpunkten: −1 Wasser, 0 Boden, 1 … Terrassen (Grenzen bei …,5)
var level: PackedFloat32Array
var path: PackedFloat32Array
var tint: PackedFloat32Array
var stairs: Array[Dictionary] = []
## Hindernisse: Vector3(x, z, Radius)
var blocks: Array[Vector3] = []
## Hier wächst nichts: Vector3(x, z, Radius)
var clear: Array[Vector3] = []
var nav: PackedByteArray
var astar: AStarGrid2D
var noise := FastNoiseLite.new()


static func create(p_w: int, p_h: int, p_biome: StringName, p_seed := 1) -> TerrainMap:
	var m := TerrainMap.new()
	m.w = p_w
	m.h = p_h
	m.biome = p_biome
	var n := (p_w + 1) * (p_h + 1)
	m.level.resize(n)
	m.path.resize(n)
	m.tint.resize(n)
	m.noise.seed = p_seed
	m.noise.frequency = 0.16
	m.noise.fractal_octaves = 2
	return m


func at(i: int, j: int) -> int:
	return j * (w + 1) + i


## Dieselbe Karte mit p Feldern Rand rundum (der Rand läuft einfach weiter). Nur fürs Bild.
func padded(p: int) -> TerrainMap:
	var m := TerrainMap.new()
	m.w = w + p * 2
	m.h = h + p * 2
	m.biome = biome
	var n := (m.w + 1) * (m.h + 1)
	m.level.resize(n)
	m.path.resize(n)
	m.tint.resize(n)
	for j in m.h + 1:
		var sj := clampi(j - p, 0, h)
		for i in m.w + 1:
			var k := j * (m.w + 1) + i
			var f := at(clampi(i - p, 0, w), sj)
			m.level[k] = level[f]
			m.path[k] = path[f]
			m.tint[k] = tint[f]
	return m


# ---------------------------------------------------------------- Malen

func _each(sdf: Callable, wobble: float, reach: Rect2, fn: Callable) -> void:
	var i0 := clampi(floori(reach.position.x), 0, w)
	var i1 := clampi(ceili(reach.end.x), 0, w)
	var j0 := clampi(floori(reach.position.y), 0, h)
	var j1 := clampi(ceili(reach.end.y), 0, h)
	for j in range(j0, j1 + 1):
		for i in range(i0, i1 + 1):
			var d: float = sdf.call(Vector2(i, j))
			if wobble > 0.0:
				d += noise.get_noise_2d(i, j) * wobble
			fn.call(at(i, j), d)


static func _ellipse(p: Vector2, c: Vector2, r: Vector2) -> float:
	var q := (p - c) / r
	return (q.length() - 1.0) * minf(r.x, r.y)


static func _line(p: Vector2, pts: PackedVector2Array) -> float:
	var best := INF
	for i in pts.size() - 1:
		best = minf(best, p.distance_to(Geometry2D.get_closest_point_to_segment(p, pts[i], pts[i + 1])))
	return best


static func _box(p: Vector2, c: Vector2, half: Vector2) -> float:
	var q := (p - c).abs() - half
	return Vector2(maxf(q.x, 0), maxf(q.y, 0)).length() + minf(maxf(q.x, q.y), 0.0)


## Anhöhe: Ellipse auf Stufe l
func hill(c: Vector2, r: Vector2, l := 1.0, wobble := 1.2) -> void:
	_each(func(p: Vector2) -> float: return _ellipse(p, c, r), wobble, Rect2(c - r - Vector2(3, 3), r * 2 + Vector2(6, 6)), func(k: int, d: float) -> void:
		level[k] = maxf(level[k], lerpf(level[k], l, clampf(0.5 - d * 0.8, 0.0, 1.0))))


## Anhöhe entlang einer Linie
func ridge(pts: Array, width: float, l := 1.0, wobble := 1.0) -> void:
	var pv := PackedVector2Array(pts)
	_each(func(p: Vector2) -> float: return _line(p, pv) - width, wobble, _bounds(pv, width + 3.0), func(k: int, d: float) -> void:
		level[k] = maxf(level[k], lerpf(level[k], l, clampf(0.5 - d * 0.8, 0.0, 1.0))))


## Rechteck auf Stufe l (für Decks und Mauern)
func slab(c: Vector2, half: Vector2, l := 1.0) -> void:
	_each(func(p: Vector2) -> float: return _box(p, c, half), 0.0, Rect2(c - half - Vector2(3, 3), half * 2 + Vector2(6, 6)), func(k: int, d: float) -> void:
		level[k] = maxf(level[k], lerpf(level[k], l, clampf(0.5 - d, 0.0, 1.0))))


## Senkt auf Stufe l ab (z. B. Schneise durch einen Hügel)
func carve(pts: Array, width: float, l := 0.0, wobble := 0.6) -> void:
	var pv := PackedVector2Array(pts)
	_each(func(p: Vector2) -> float: return _line(p, pv) - width, wobble, _bounds(pv, width + 3.0), func(k: int, d: float) -> void:
		level[k] = minf(level[k], lerpf(level[k], l, clampf(0.5 - d * 0.8, 0.0, 1.0))) if level[k] > l else level[k])


func lake(c: Vector2, r: Vector2, wobble := 1.0) -> void:
	_each(func(p: Vector2) -> float: return _ellipse(p, c, r), wobble, Rect2(c - r - Vector2(3, 3), r * 2 + Vector2(6, 6)), func(k: int, d: float) -> void:
		level[k] = minf(level[k], lerpf(level[k], -1.0, clampf(0.5 - d * 0.7, 0.0, 1.0))))


func river(pts: Array, width: float, wobble := 0.7) -> void:
	var pv := PackedVector2Array(pts)
	_each(func(p: Vector2) -> float: return _line(p, pv) - width, wobble, _bounds(pv, width + 3.0), func(k: int, d: float) -> void:
		level[k] = minf(level[k], lerpf(level[k], -1.0, clampf(0.5 - d * 0.7, 0.0, 1.0))))


func road(pts: Array, width := 0.9, wobble := 0.55) -> void:
	var pv := PackedVector2Array(pts)
	_each(func(p: Vector2) -> float: return _line(p, pv) - width, wobble, _bounds(pv, width + 2.0), func(k: int, d: float) -> void:
		path[k] = maxf(path[k], clampf(0.5 - d * 0.6, 0.0, 1.0)))


func square(c: Vector2, r: Vector2, wobble := 0.6) -> void:
	_each(func(p: Vector2) -> float: return _ellipse(p, c, r), wobble, Rect2(c - r - Vector2(2, 2), r * 2 + Vector2(4, 4)), func(k: int, d: float) -> void:
		path[k] = maxf(path[k], clampf(0.5 - d * 0.6, 0.0, 1.0)))


func patch(c: Vector2, r: Vector2, wobble := 1.2) -> void:
	_each(func(p: Vector2) -> float: return _ellipse(p, c, r), wobble, Rect2(c - r - Vector2(2, 2), r * 2 + Vector2(4, 4)), func(k: int, d: float) -> void:
		tint[k] = maxf(tint[k], clampf(0.5 - d * 0.6, 0.0, 1.0)))


## Rahmen aus Anhöhen rundum, Lücken: Vector3(x, z, Radius)
func rim(thick := 2.0, l := 2.0, gaps: Array = []) -> void:
	for j in h + 1:
		for i in w + 1:
			var e := minf(minf(i, w - i), minf(j, h - j)) + noise.get_noise_2d(i * 1.3, j * 1.3) * 1.6
			var v := clampf(0.5 + (thick - e) * 0.8, 0.0, 1.0)
			for g: Vector3 in gaps:
				v = minf(v, clampf((Vector2(i, j).distance_to(Vector2(g.x, g.y)) - g.z) * 0.8, 0.0, 1.0))
			var k := at(i, j)
			level[k] = maxf(level[k], lerpf(level[k], l, v))


## Treppe von unten nach oben. dir: Richtung bergauf (Einheitsvektor entlang x oder z)
func stair(c: Vector2, dir: Vector2, width := 2.0, from := 0, length := 1.7) -> void:
	stairs.append({c = c, dir = dir, width = width, from = from, length = length})
	clear.append(Vector3(c.x, c.y, maxf(width, length) * 0.75))


## Steg über Wasser
func bridge(a: Vector2, b: Vector2, width := 1.6) -> void:
	var c := (a + b) * 0.5
	stairs.append({c = c, dir = (b - a).normalized(), width = width, from = 0, length = a.distance_to(b), bridge = true})
	clear.append(Vector3(c.x, c.y, a.distance_to(b) * 0.55))


static func _bounds(pv: PackedVector2Array, pad: float) -> Rect2:
	var r := Rect2(pv[0], Vector2.ZERO)
	for p in pv:
		r = r.expand(p)
	return r.grow(pad)


# ---------------------------------------------------------------- Abfragen

func _sample(f: PackedFloat32Array, x: float, z: float) -> float:
	x = clampf(x, 0.0, w - 0.001)
	z = clampf(z, 0.0, h - 0.001)
	var i := int(x)
	var j := int(z)
	var u := x - i
	var v := z - j
	var k := at(i, j)
	return lerpf(lerpf(f[k], f[k + 1], u), lerpf(f[k + w + 1], f[k + w + 2], u), v)


func level_at(x: float, z: float) -> int:
	return floori(_sample(level, x, z) + 0.5)


func path_at(x: float, z: float) -> float:
	return _sample(path, x, z)


static func level_y(l: int) -> float:
	return BED if l < 0 else l * STEP


func _stair_t(s: Dictionary, x: float, z: float) -> Vector2:
	var d := Vector2(x, z) - (s.c as Vector2)
	return Vector2(d.dot(s.dir), d.dot(Vector2(-s.dir.y, s.dir.x)))


func height_at(x: float, z: float) -> float:
	for s in stairs:
		var t := _stair_t(s, x, z)
		if absf(t.y) <= s.width * 0.5 + 0.1 and absf(t.x) <= s.length * 0.5 + 0.05:
			if s.has("bridge"):
				var k := clampf(1.0 - absf(t.x) / (s.length * 0.5), 0.0, 1.0)
				return 0.06 + 0.14 * sin(minf(1.0, k * 1.6) * PI * 0.5)
			return s.from * STEP + clampf(t.x / s.length + 0.5, 0.0, 1.0) * STEP
	return level_y(level_at(x, z))


# ---------------------------------------------------------------- Lauffläche und Wegsuche

func build_nav(radius := 0.28) -> void:
	var nw := w * NAV
	var nh := h * NAV
	nav.resize(nw * nh)
	nav.fill(1)
	for j in nh:
		for i in nw:
			var x := (i + 0.5) / NAV
			var z := (j + 0.5) / NAV
			var l := level_at(x, z)
			var ok := l >= 0
			if ok:
				var q := 0.30
				ok = level_at(x + q, z) == l and level_at(x - q, z) == l and level_at(x, z + q) == l and level_at(x, z - q) == l
			if x < 1.0 or z < 1.0 or x > w - 1.0 or z > h - 1.0:
				ok = false
			nav[j * nw + i] = 1 if ok else 0
	for s in stairs:
		var c: Vector2 = s.c
		var ext: float = maxf(s.width, s.length) * 0.5 + 1.0
		for j in range(maxi(0, int((c.y - ext) * NAV)), mini(nh, int((c.y + ext) * NAV) + 1)):
			for i in range(maxi(0, int((c.x - ext) * NAV)), mini(nw, int((c.x + ext) * NAV) + 1)):
				var t := _stair_t(s, (i + 0.5) / NAV, (j + 0.5) / NAV)
				if absf(t.x) <= s.length * 0.5 + 0.55:
					if absf(t.y) <= s.width * 0.5 - 0.05:
						nav[j * nw + i] = 1
					elif absf(t.y) <= s.width * 0.5 + 0.45 and absf(t.x) <= s.length * 0.5:
						nav[j * nw + i] = 0
	for b in blocks:
		mark(Vector2(b.x, b.y), b.z + radius * 0.5, false)
	astar = AStarGrid2D.new()
	astar.region = Rect2i(0, 0, nw, nh)
	astar.cell_size = Vector2.ONE / NAV
	astar.diagonal_mode = AStarGrid2D.DIAGONAL_MODE_ONLY_IF_NO_OBSTACLES
	astar.update()
	for j in nh:
		for i in nw:
			if nav[j * nw + i] == 0:
				astar.set_point_solid(Vector2i(i, j), true)


## Sperrt oder öffnet eine runde Fläche (Tore, Kisten)
func mark(c: Vector2, r: float, open: bool) -> void:
	var nw := w * NAV
	var nh := h * NAV
	for j in range(maxi(0, int((c.y - r) * NAV)), mini(nh, int((c.y + r) * NAV) + 1)):
		for i in range(maxi(0, int((c.x - r) * NAV)), mini(nw, int((c.x + r) * NAV) + 1)):
			if Vector2((i + 0.5) / NAV, (j + 0.5) / NAV).distance_to(c) <= r:
				nav[j * nw + i] = 1 if open else 0
				if astar:
					astar.set_point_solid(Vector2i(i, j), not open)


func open_at(x: float, z: float) -> bool:
	var i := int(x * NAV)
	var j := int(z * NAV)
	if x < 0.0 or z < 0.0 or i >= w * NAV or j >= h * NAV:
		return false
	return nav[j * w * NAV + i] == 1


## Bewegt einen Kreis und lässt ihn an Hindernissen entlanggleiten.
## r muss kleiner als eine halbe Zelle (0,25) sein: Wege laufen über Zellmitten, auch direkt an Wänden entlang.
func slide(from: Vector2, step: Vector2, r := WALK_R) -> Vector2:
	var to := from + step
	if _free(to, r):
		return to
	if not _free(from, r) and open_at(to.x, to.y):
		return to   # steht zu nah an einer Kante: darf sich lösen
	var a := Vector2(from.x + step.x, from.y)
	var b := Vector2(from.x, from.y + step.y)
	if absf(step.x) >= absf(step.y):
		if _free(a, r): return a
		if _free(b, r): return b
	else:
		if _free(b, r): return b
		if _free(a, r): return a
	# schräg an Kanten entlang
	for k: float in [0.7, -0.7, 1.2, -1.2]:
		var c := from + step.rotated(k) * 0.7
		if _free(c, r):
			return c
	return from


func _free(p: Vector2, r: float) -> bool:
	if not open_at(p.x, p.y):
		return false
	for k in 6:
		var a := TAU * k / 6.0
		if not open_at(p.x + cos(a) * r, p.y + sin(a) * r):
			return false
	return true


## Nächster freier Punkt (für Tipp auf ein Hindernis)
func nearest_open(p: Vector2, reach := 3.0) -> Vector2:
	if open_at(p.x, p.y):
		return p
	var r := 0.5
	while r <= reach:
		for k in 12:
			var q := p + Vector2.from_angle(TAU * k / 12.0) * r
			if open_at(q.x, q.y):
				return q
		r += 0.5
	return p


func find_path(from: Vector2, to: Vector2) -> PackedVector2Array:
	var a := nearest_open(from)
	var b := nearest_open(to)
	var ia := Vector2i(a * NAV)
	var ib := Vector2i(b * NAV)
	if not astar.is_in_boundsv(ia) or not astar.is_in_boundsv(ib):
		return PackedVector2Array()
	var ids := astar.get_id_path(ia, ib, true)
	var out := PackedVector2Array()
	for id in ids:
		out.append((Vector2(id) + Vector2(0.5, 0.5)) / NAV)
	return _smooth(out)


## Lässt unnötige Zwischenpunkte weg
func _smooth(p: PackedVector2Array) -> PackedVector2Array:
	if p.size() < 3:
		return p
	var out := PackedVector2Array([p[0]])
	var i := 0
	while i < p.size() - 1:
		var j := mini(p.size() - 1, i + 14)
		while j > i + 1 and not clear_line(p[i], p[j]):
			j -= 1
		out.append(p[j])
		i = j
	return out


func clear_line(a: Vector2, b: Vector2) -> bool:
	var n := ceili(a.distance_to(b) / 0.3)
	for i in n + 1:
		if not _free(a.lerp(b, float(i) / maxi(1, n)), WALK_R + 0.02):
			return false
	return true
