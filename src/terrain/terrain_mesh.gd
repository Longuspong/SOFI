class_name TerrainMesh
extends RefCounted
## Baut aus einer TerrainMap die Netze: Boden mit Klippen, Wasser, Schatten der Klippen, Treppen.
## Verfahren: je Höhenstufe die Fläche „Stufe ≥ L“ mit geschnittenen Kanten (Marching Squares), dazu die Wände.

const SLANT := Vector2(0.34, -0.30)

var _v := PackedVector3Array()
var _n := PackedVector3Array()
var _c := PackedColorArray()
var _u := PackedVector2Array()
var _sv := PackedVector3Array()
var _wv := PackedVector3Array()
var _wu := PackedVector2Array()


static func ground(m: TerrainMap) -> Dictionary:
	var b := TerrainMesh.new()
	b._run(m)
	var out := {}
	out.ground = _mesh(b._v, b._n, b._c, b._u)
	if not b._sv.is_empty():
		out.shadow = _mesh(b._sv, PackedVector3Array(), PackedColorArray(), PackedVector2Array())
	if not b._wv.is_empty():
		out.water = _mesh(b._wv, PackedVector3Array(), PackedColorArray(), b._wu)
	return out


static func _mesh(v: PackedVector3Array, n: PackedVector3Array, c: PackedColorArray, u: PackedVector2Array) -> ArrayMesh:
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = v
	if not n.is_empty():
		a[Mesh.ARRAY_NORMAL] = n
	if not c.is_empty():
		a[Mesh.ARRAY_COLOR] = c
	if not u.is_empty():
		a[Mesh.ARRAY_TEX_UV2] = u
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
	return m


func _run(m: TerrainMap) -> void:
	var lv := m.level
	var top := 0
	for f in lv:
		top = maxi(top, floori(f + 0.5))
	var w := m.w
	for j in m.h:
		for i in w:
			var k := j * (w + 1) + i
			var ks := [k, k + 1, k + w + 2, k + w + 1]
			var f0 := lv[ks[0]]
			var f1 := lv[ks[1]]
			var f2 := lv[ks[2]]
			var f3 := lv[ks[3]]
			var lo := minf(minf(f0, f1), minf(f2, f3))
			var hi := maxf(maxf(f0, f1), maxf(f2, f3))
			var rnd := fposmod(sin(i * 12.9898 + j * 78.233) * 43758.5453, 1.0)
			if lo < -0.5:
				_water(m, i, j, [f0, f1, f2, f3])
			for l in range(0, top + 1):
				if hi < l - 0.5:
					break
				if lo >= l + 0.5:
					continue
				_cell(m, i, j, ks, [f0, f1, f2, f3], l, rnd, lo >= l - 0.5)


func _cell(m: TerrainMap, i: int, j: int, ks: Array, f: Array, l: int, rnd: float, full: bool) -> void:
	var th := l - 0.5
	var y := l * TerrainMap.STEP
	var cx := [i, i + 1, i + 1, i]
	var cz := [j, j, j + 1, j + 1]
	var pts := PackedVector3Array()
	var data := PackedVector2Array()
	var shade := PackedFloat32Array()
	var cuts: Array = []
	for a in 4:
		var b := (a + 1) % 4
		var ka: int = ks[a]
		var kb: int = ks[b]
		var ina: bool = f[a] >= th
		var inb: bool = f[b] >= th
		if ina:
			pts.append(Vector3(cx[a], y, cz[a]))
			data.append(Vector2(m.path[ka], m.tint[ka]))
			shade.append(smoothstep(l + 0.02, l + 0.5, f[a]))
		if ina != inb and not full:
			var t := clampf((th - f[a]) / (f[b] - f[a]), 0.02, 0.98)
			var p := Vector3(lerpf(cx[a], cx[b], t), y, lerpf(cz[a], cz[b], t))
			pts.append(p)
			data.append(Vector2(lerpf(m.path[ka], m.path[kb], t), lerpf(m.tint[ka], m.tint[kb], t)))
			shade.append(0.0)
			cuts.append([p, ina])
	if pts.size() < 3:
		return
	var up := Vector3.UP
	for a in range(1, pts.size() - 1):
		for b: int in [0, a, a + 1]:
			_v.append(pts[b])
			_n.append(up)
			_c.append(Color(0.0, shade[b], rnd, 1.0))
			_u.append(data[b])
	# Wände an den Schnittkanten: hinaus (P) … wieder hinein (Q)
	var nc := cuts.size()
	for a in nc:
		if not cuts[a][1]:
			continue
		var p: Vector3 = cuts[a][0]
		var q: Vector3 = cuts[(a + 1) % nc][0]
		_wall(p, q, l)


func _wall(p: Vector3, q: Vector3, l: int) -> void:
	var foot := TerrainMap.level_y(l - 1)
	var hgt := p.y - foot
	var d := q - p
	var len := Vector2(d.x, d.z).length()
	if len < 0.002:
		return
	var out := Vector3(d.z, 0.0, -d.x) / len
	var slope := out * hgt * 0.13
	var lip := out * 0.05
	var pt := p + lip
	var qt := q + lip
	var pb := Vector3(p.x, foot, p.z) + slope
	var qb := Vector3(q.x, foot, q.z) + slope
	var n := (out + Vector3(0, 0.13, 0)).normalized()
	for a: Array in [[qt, 0.0], [pt, 0.0], [pb, hgt], [qt, 0.0], [pb, hgt], [qb, hgt]]:
		_v.append(a[0])
		_n.append(n)
		_c.append(Color(1.0, minf(a[1], 1.0), 0.5, 1.0))
		_u.append(Vector2.ZERO)
	# kleine Lippe oben, schließt die Lücke zwischen Fläche und Wand
	for a: Vector3 in [q, p, pt, q, pt, qt]:
		_v.append(a)
		_n.append(Vector3.UP)
		_c.append(Color(1.0, 0.0, 0.5, 1.0))
		_u.append(Vector2.ZERO)
	if l >= 1 and out.x * SLANT.x + out.z * SLANT.y > 0.02:
		var off := Vector3(SLANT.x, 0, SLANT.y) * hgt
		var y := Vector3(0, foot + 0.014 - p.y, 0)
		var a0 := p + y
		var b0 := q + y
		for a: Vector3 in [a0, b0, b0 + off, a0, b0 + off, a0 + off]:
			_sv.append(a)


func _water(m: TerrainMap, i: int, j: int, f: Array) -> void:
	var y := TerrainMap.WATER_Y
	var p := [Vector3(i, y, j), Vector3(i + 1, y, j), Vector3(i + 1, y, j + 1), Vector3(i, y, j + 1)]
	for a: int in [0, 1, 2, 0, 2, 3]:
		_wv.append(p[a])
		_wu.append(Vector2(clampf(-0.5 - f[a], -0.5, 1.0), 0.0))


# ---------------------------------------------------------------- Treppen und Stege

static func stair_mesh(s: Dictionary, biome: StringName) -> ArrayMesh:
	var k := Kit.new(Kit.FIGHT)
	var deck := biome == &"deck"
	var stone := biome in [&"ruins", &"sun", &"cave"]
	var c1 := Pal.STEEL if deck else (Props.RUIN if stone else Pal.WOOD_LIGHT)
	var c2 := Pal.YELLOW if deck else (Props.RUIN_DARK if stone else Pal.WOOD)
	var length: float = s.length
	var width: float = s.width
	if s.has("bridge"):
		var n := maxi(3, int(length / 0.42))
		for i in n:
			var t := (i + 0.5) / n - 0.5
			var lift := 0.02 + 0.14 * sin(minf(1.0, (1.0 - absf(t) * 2.0) * 1.6) * PI * 0.5)
			k.push(Vector3(0, lift, t * length), Vector3(0, (i % 3 - 1) * 0.03, 0))
			k.box(Vector3(width, 0.08, length / n * 0.86), c1 if i % 2 == 0 else c2, {"c": 0.02})
			k.pop()
		for x: float in [-1.0, 1.0]:
			for i in 4:
				var z := lerpf(-0.5, 0.5, i / 3.0) * length
				k.push(Vector3(x * width * 0.5, 0.22, z))
				k.cyl(0.07, 0.06, 0.78, c2, {"n": 6, "c": 0.0})
				k.pop()
			k.push(Vector3(x * width * 0.5, 0.55, 0))
			k.box(Vector3(0.06, 0.06, length), c1, {"flat": true})
			k.pop()
	else:
		var n := 4
		for i in n:
			var y := (i + 1.0) / n * TerrainMap.STEP
			var z := ((i + 0.5) / n - 0.5) * length
			k.push(Vector3(0, y * 0.5 - 0.02, -z))
			k.box(Vector3(width, y, length / n + 0.02), c1 if i % 2 == 0 else c2, {"c": 0.03})
			k.pop()
		for x: float in [-1.0, 1.0]:
			k.push(Vector3(x * (width * 0.5 + 0.08), TerrainMap.STEP * 0.5, 0), Vector3(atan2(TerrainMap.STEP, length), 0, 0))
			k.box(Vector3(0.16, 0.24, length * 1.12), c2, {"c": 0.03})
			k.pop()
	return k.finish(false)
