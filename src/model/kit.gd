class_name Kit
extends RefCounted
## Baukasten für alle 3D-Modelle: Formen entstehen im Code, ohne Dateien und ohne Texturen.
## Ein Modell besteht aus starren Teilen (Segmenten). Alle Teile landen in einem Netz; welches
## Dreieck zu welchem Segment gehört, steht in UV.x. So kostet eine ganze Figur nur einen Zeichenaufruf.
##
## Größenstufen (Regel: groß = detailliert, klein = eindeutig):
##   NEAR  – Werkstatt, Dialog, Porträt: Fasen, Nieten, Fugen, Streifen, Kabel
##   FIGHT – Kampf und Erkundung: wenige große Formen, Kleinteile entfallen, Erkennungsteil betont

enum { FIGHT = 1, NEAR = 2 }

const TAU_F := TAU

var tier := NEAR
var near := true
var seg := 0
## Ruhelage der Segmente im Modellraum (für die Schattierung zwischen Teilen).
var rest: Array[Transform3D] = [Transform3D.IDENTITY]
var xf := Transform3D.IDENTITY
var tris := 0

var _stack: Array[Transform3D] = []
var _v := PackedVector3Array()
var _n := PackedVector3Array()
var _c := PackedColorArray()
var _uv := PackedVector2Array()
var _s := PackedFloat32Array()


func _init(p_tier := NEAR) -> void:
	tier = p_tier
	near = p_tier == NEAR


# ---------------------------------------------------------------- Lage

func push(pos := Vector3.ZERO, rot := Vector3.ZERO, scl := Vector3.ONE) -> void:
	_stack.append(xf)
	xf = xf * Transform3D(Basis.from_euler(rot).scaled_local(scl), pos)


func pop() -> void:
	xf = _stack.pop_back()


## Führt build(seite) für beide Körperseiten aus; die zweite Seite ist gespiegelt.
func both(build: Callable) -> void:
	build.call(1)
	_stack.append(xf)
	xf = xf * Transform3D(Basis.from_scale(Vector3(-1, 1, 1)), Vector3.ZERO)
	build.call(-1)
	xf = _stack.pop_back()


## Führt build(i) für n Lagen rund um die Hochachse aus.
func around(n: int, build: Callable, start := 0.0) -> void:
	for i in n:
		_stack.append(xf)
		xf = xf * Transform3D(Basis(Vector3.UP, start + TAU * i / n), Vector3.ZERO)
		build.call(i)
		xf = _stack.pop_back()


## Eckenzahl runder Körper: in der Kampfstufe weniger.
func sides(n: int) -> int:
	return n if near else maxi(5, int(n * 0.75))


# ---------------------------------------------------------------- Kern: Körper aus Ringen

## Baut einen geschlossenen Körper aus aufeinanderfolgenden Ringen gleicher Punktzahl.
## Ringe mit nur einem Punkt sind Spitzen. cols: Farbe je Band (letzte gilt weiter).
## cap0/cap1: Deckelfarbe (null = offen). side_cols: Farbe je Seite (überschreibt cols, wo gesetzt).
func loft(loops: Array, cols: Array, cap0 = null, cap1 = null, closed_path := false, side_cols: Array = []) -> void:
	var m := loops.size()
	var pts: Array[PackedVector3Array] = []
	pts.resize(m)
	for i in m:
		var src: PackedVector3Array = loops[i]
		pts[i] = xf * src
	var fa: Array[PackedInt32Array] = []  # Flächen: abwechselnd Ring und Punkt
	var fc := PackedColorArray()
	var last := m if closed_path else m - 1
	for i in last:
		var a := i
		var b := (i + 1) % m
		var na := pts[a].size()
		var nb := pts[b].size()
		var n := maxi(na, nb)
		var col: Color = cols[mini(i, cols.size() - 1)]
		for k in n:
			var k2 := (k + 1) % n
			var fcol := col
			if not side_cols.is_empty() and side_cols[k % side_cols.size()] != null:
				fcol = side_cols[k % side_cols.size()]
			if na == 1:
				fa.append(PackedInt32Array([a, 0, b, k2, b, k]))
			elif nb == 1:
				fa.append(PackedInt32Array([a, k, a, k2, b, 0]))
			else:
				fa.append(PackedInt32Array([a, k, a, k2, b, k2, b, k]))
			fc.append(fcol)
	if not closed_path:
		if cap0 != null and pts[0].size() > 2:
			var f := PackedInt32Array()
			for k in range(pts[0].size() - 1, -1, -1):
				f.append(0)
				f.append(k)
			fa.append(f)
			fc.append(cap0)
		if cap1 != null and pts[m - 1].size() > 2:
			var f := PackedInt32Array()
			for k in pts[m - 1].size():
				f.append(m - 1)
				f.append(k)
			fa.append(f)
			fc.append(cap1)
	_emit(pts, fa, fc)


func _emit(pts: Array[PackedVector3Array], fa: Array[PackedInt32Array], fc: PackedColorArray) -> void:
	var nf := fa.size()
	var normals := PackedVector3Array()
	normals.resize(nf)
	var sm: Array[PackedVector3Array] = []
	sm.resize(pts.size())
	for i in pts.size():
		var z := PackedVector3Array()
		z.resize(pts[i].size())
		sm[i] = z
	var origin := pts[0][0]
	var vol := 0.0
	for f in nf:
		var idx := fa[f]
		var n := Vector3.ZERO
		var p0 := pts[idx[0]][idx[1]]
		var prev := pts[idx[2]][idx[3]]
		var cnt := idx.size() >> 1
		for k in range(2, cnt):
			var q := pts[idx[k * 2]][idx[k * 2 + 1]]
			n += (prev - p0).cross(q - p0)
			prev = q
		vol += n.dot(p0 - origin)
		normals[f] = n
	var flip := vol < 0.0
	for f in nf:
		var n := normals[f]
		var l := n.length()
		if l < 1e-9:
			normals[f] = Vector3.ZERO
			continue
		n = (-n if flip else n) / l
		normals[f] = n
		var idx := fa[f]
		for k in idx.size() >> 1:
			sm[idx[k * 2]][idx[k * 2 + 1]] += n
	var fs := float(seg)
	for f in nf:
		var n := normals[f]
		if n == Vector3.ZERO:
			continue
		var idx := fa[f]
		var cnt := idx.size() >> 1
		var col := fc[f]
		var tri := PackedInt32Array()
		if cnt > 4:
			tri = _triangulate(pts, idx, cnt, n)
		else:
			for k in range(1, cnt - 1):
				tri.append(0)
				tri.append(k)
				tri.append(k + 1)
		for t in tri.size() / 3:
			var i0 := tri[t * 3]
			var i1 := tri[t * 3 + 1]
			var i2 := tri[t * 3 + 2]
			var a := pts[idx[i0 * 2]][idx[i0 * 2 + 1]]
			var b := pts[idx[i1 * 2]][idx[i1 * 2 + 1]]
			var c := pts[idx[i2 * 2]][idx[i2 * 2 + 1]]
			# Godot: Vorderseite im Uhrzeigersinn
			if (b - a).cross(c - a).dot(n) > 0.0:
				var h := b
				b = c
				c = h
				var hi := i1
				i1 = i2
				i2 = hi
			_v.append(a)
			_v.append(b)
			_v.append(c)
			for ii: int in [i0, i1, i2]:
				var sn: Vector3 = sm[idx[ii * 2]][idx[ii * 2 + 1]].normalized()
				_s.append(sn.x)
				_s.append(sn.y)
				_s.append(sn.z)
			_n.append(n)
			_n.append(n)
			_n.append(n)
			_c.append(col)
			_c.append(col)
			_c.append(col)
			var u := Vector2(fs, 1.0)
			_uv.append(u)
			_uv.append(u)
			_uv.append(u)
			tris += 1


func _triangulate(pts: Array[PackedVector3Array], idx: PackedInt32Array, cnt: int, n: Vector3) -> PackedInt32Array:
	var ux := n.cross(Vector3.UP if absf(n.y) < 0.9 else Vector3.RIGHT).normalized()
	var uy := n.cross(ux)
	var flat := PackedVector2Array()
	for k in cnt:
		var p := pts[idx[k * 2]][idx[k * 2 + 1]]
		flat.append(Vector2(p.dot(ux), p.dot(uy)))
	var t := Geometry2D.triangulate_polygon(flat)
	if t.is_empty():
		for k in range(1, cnt - 1):
			t.append(0)
			t.append(k)
			t.append(k + 1)
	return t


# ---------------------------------------------------------------- Grundformen

## Quader mit gebrochenen Kanten. size: Breite, Höhe, Tiefe.
## o: c Fase, tw/td Breite/Tiefe oben (Faktor), ox/oz Versatz oben, top/bottom/front/back/side Farben,
##    edge Farbe der Kanten, flat = ohne Fasen
func box(size: Vector3, col: Color, o := {}) -> void:
	var w := size.x * 0.5
	var h := size.y * 0.5
	var d := size.z * 0.5
	var tw: float = o.get("tw", 1.0)
	var td: float = o.get("td", 1.0)
	var ox: float = o.get("ox", 0.0)
	var oz: float = o.get("oz", 0.0)
	var c: float = minf(o.get("c", 0.03), minf(w, minf(h, d)) * 0.6)
	var big := maxf(size.x, maxf(size.y, size.z)) > 0.16
	if o.get("flat", false) or (not near and not big):
		c = 0.0
	var edge: Color = o.get("edge", Pal.light(col, 0.22))
	var front: Color = o.get("front", o.get("side", col))
	var back: Color = o.get("back", o.get("side", col))
	var side: Color = o.get("side", col)
	var top: Color = o.get("top", col)
	var bottom: Color = o.get("bottom", col)
	if c <= 0.0:
		var a := _rect_loop(w, d, 0.0, -h, 0.0, 0.0)
		var b := _rect_loop(w * tw, d * td, 0.0, h, ox, oz)
		loft([a, b], [col], bottom, top, false, [front, side, back, side])
		return
	var ce := c
	var ty := func(y: float) -> float: return (y + h) / (2.0 * h)
	var loop := func(y: float, inset: float) -> PackedVector3Array:
		var t: float = ty.call(y)
		var hw := lerpf(w, w * tw, t) - inset
		var hd := lerpf(d, d * td, t) - inset
		return _rect_loop(hw, hd, maxf(0.004, ce - inset * 0.5), y, lerpf(0.0, ox, t), lerpf(0.0, oz, t))
	loft([loop.call(-h, c), loop.call(-h + c, 0.0), loop.call(h - c, 0.0), loop.call(h, c)],
		[edge, col, edge], bottom, top, false, [])
	# Seitenfarben: nur setzen, wenn abweichend (spart Arbeit im Normalfall)
	if front != col or back != col or side != col:
		_recolor_last_band(8, 1, [front, edge, side, edge, back, edge, side, edge])


## Rechteck-Ring (mit Fase: Achteck) in Höhe y. Reihenfolge: vorn (+z), rechts, hinten, links.
func _rect_loop(hw: float, hd: float, c: float, y: float, ox: float, oz: float) -> PackedVector3Array:
	if c <= 0.0:
		return PackedVector3Array([
			Vector3(-hw + ox, y, hd + oz), Vector3(hw + ox, y, hd + oz),
			Vector3(hw + ox, y, -hd + oz), Vector3(-hw + ox, y, -hd + oz)])
	return PackedVector3Array([
		Vector3(-hw + c + ox, y, hd + oz), Vector3(hw - c + ox, y, hd + oz),
		Vector3(hw + ox, y, hd - c + oz), Vector3(hw + ox, y, -hd + c + oz),
		Vector3(hw - c + ox, y, -hd + oz), Vector3(-hw + c + ox, y, -hd + oz),
		Vector3(-hw + ox, y, -hd + c + oz), Vector3(-hw + ox, y, hd - c + oz)])


## Färbt im zuletzt gebauten Quader das mittlere Band um (je Seite eine Farbe).
func _recolor_last_band(n: int, band: int, cols: Array) -> void:
	# Reihenfolge in _emit: je Band n Vierecke (2 Dreiecke), dann zwei Deckel mit je n − 2 Dreiecken
	var total := n * 3 * 2 + (n - 2) * 2
	var start := _c.size() - total * 3 + band * n * 2 * 3
	if start < 0:
		return
	for k in n:
		for j in 6:
			_c[start + k * 6 + j] = cols[k]


## Stehender Zylinder/Kegelstumpf (Achse y). o: n Ecken, c Fase, top/bottom Deckelfarbe, edge
func cyl(r0: float, r1: float, h: float, col: Color, o := {}) -> void:
	var n: int = sides(o.get("n", 10))
	var c: float = minf(o.get("c", 0.02), minf(minf(r0, r1) * 0.5, h * 0.35))
	if not near and maxf(r0, h) < 0.12:
		c = 0.0
	var edge: Color = o.get("edge", Pal.light(col, 0.22))
	var y := h * 0.5
	var a0: float = o.get("a0", PI / n)
	if c > 0.0:
		loft([ring(r0 - c, -y, n, a0), ring(r0, -y + c, n, a0), ring(r1, y - c, n, a0), ring(maxf(0.001, r1 - c), y, n, a0)],
			[edge, col, edge], o.get("bottom", col), o.get("top", col))
	else:
		loft([ring(r0, -y, n, a0), ring(r1, y, n, a0)], [col], o.get("bottom", col), o.get("top", col))


static func ring(r: float, y: float, n: int, a0 := 0.0, sx := 1.0, sz := 1.0) -> PackedVector3Array:
	var p := PackedVector3Array()
	p.resize(n)
	for i in n:
		var a := a0 + TAU * i / n
		p[i] = Vector3(cos(a) * r * sx, y, sin(a) * r * sz)
	return p


## Drehkörper um y. profile: Punkte (Radius, Höhe) von unten nach oben; Radius 0 = Spitze.
func lathe(profile: Array, cols: Array, o := {}) -> void:
	var n: int = sides(o.get("n", 12))
	var a0: float = o.get("a0", PI / n)
	var sx: float = o.get("sx", 1.0)
	var sz: float = o.get("sz", 1.0)
	var loops := []
	for p: Vector2 in profile:
		loops.append(PackedVector3Array([Vector3(0, p.y, 0)]) if p.x <= 0.0005 else ring(p.x, p.y, n, a0, sx, sz))
	var last: Color = cols[mini(profile.size() - 2, cols.size() - 1)]
	loft(loops, cols, o.get("bottom", cols[0]), o.get("top", last), false, o.get("side_cols", []))


## Kugel/Ellipsoid. r: Halbachsen
func ball(r: Vector3, col: Color, o := {}) -> void:
	var n: int = sides(o.get("n", 10))
	var m: int = maxi(3, o.get("m", 6) if near else int(o.get("m", 6) * 0.75))
	var cols: Array = o.get("cols", [col])
	var loops := [PackedVector3Array([Vector3(0, -r.y, 0)])]
	for i in range(1, m):
		var a := -PI * 0.5 + PI * i / m
		loops.append(ring(cos(a), sin(a) * r.y, n, PI / n, r.x, r.z))
	loops.append(PackedVector3Array([Vector3(0, r.y, 0)]))
	loft(loops, cols)


## Platte: Umriss in der XY-Ebene, Dicke entlang z. o: c Fase, front/back Farbe, edge
func plate(outline: PackedVector2Array, depth: float, col: Color, o := {}) -> void:
	var c: float = minf(o.get("c", 0.018), depth * 0.45)
	var z := depth * 0.5
	var edge: Color = o.get("edge", Pal.light(col, 0.22))
	var side: Color = o.get("side", col)
	var full0 := PackedVector3Array()
	var full1 := PackedVector3Array()
	for p in outline:
		full0.append(Vector3(p.x, p.y, -z))
		full1.append(Vector3(p.x, p.y, z))
	var size := 0.0
	for p in outline:
		size = maxf(size, p.length())
	if c <= 0.0 or (not near and size < 0.14):
		loft([full0, full1], [side], o.get("back", col), o.get("front", col))
		return
	var inner := inset(outline, c)
	var in0 := PackedVector3Array()
	var in1 := PackedVector3Array()
	var f0 := PackedVector3Array()
	var f1 := PackedVector3Array()
	for i in outline.size():
		in0.append(Vector3(inner[i].x, inner[i].y, -z))
		in1.append(Vector3(inner[i].x, inner[i].y, z))
		f0.append(Vector3(outline[i].x, outline[i].y, -z + c))
		f1.append(Vector3(outline[i].x, outline[i].y, z - c))
	loft([in0, f0, f1, in1], [edge, side, edge], o.get("back", col), o.get("front", col))


## Umriss um c nach innen versetzt (Gehrung).
static func inset(poly: PackedVector2Array, c: float) -> PackedVector2Array:
	var n := poly.size()
	var area := 0.0
	for i in n:
		area += poly[i].cross(poly[(i + 1) % n])
	var s := 1.0 if area > 0.0 else -1.0
	var out := PackedVector2Array()
	out.resize(n)
	for i in n:
		var a := (poly[i] - poly[(i + n - 1) % n]).normalized()
		var b := (poly[(i + 1) % n] - poly[i]).normalized()
		var na := Vector2(-a.y, a.x) * s
		var nb := Vector2(-b.y, b.x) * s
		var m := na + nb
		var l := m.length()
		m = m / l if l > 0.001 else na
		out[i] = poly[i] + m * minf(c / maxf(0.35, m.dot(na)), c * 2.2)
	return out


## Schlauch entlang eines Pfads. radii: Radius je Punkt (oder ein Wert), Ende 0 = Spitze.
func tube(path: Array, radii: Array, cols: Array, o := {}) -> void:
	var n: int = sides(o.get("n", 7))
	var m := path.size()
	var loops := []
	var t0: Vector3 = (path[1] - path[0]).normalized()
	var u := t0.cross(Vector3.UP if absf(t0.y) < 0.9 else Vector3.RIGHT).normalized()
	for i in m:
		var t: Vector3 = (path[mini(i + 1, m - 1)] - path[maxi(i - 1, 0)]).normalized()
		u = (u - t * u.dot(t)).normalized()
		var w := t.cross(u)
		var r: float = radii[mini(i, radii.size() - 1)]
		if r <= 0.0005:
			loops.append(PackedVector3Array([path[i]]))
			continue
		var l := PackedVector3Array()
		for k in n:
			var a := TAU * k / n
			l.append(path[i] + (u * cos(a) + w * sin(a)) * r)
		loops.append(l)
	loft(loops, cols, o.get("cap0", cols[0]), o.get("cap1", cols[-1]))


## Ring (Torus) um die y-Achse. R: Ringradius, r: Rohrradius; oval über ry
func torus(R: float, r: float, col: Color, o := {}) -> void:
	var n: int = sides(o.get("n", 16))
	var m: int = o.get("m", 6) if near else mini(o.get("m", 6), 5)
	var ry: float = o.get("ry", r)
	var cols: Array = o.get("cols", [col])
	var loops := []
	for i in n:
		var a := TAU * i / n
		var l := PackedVector3Array()
		for k in m:
			var b := TAU * k / m + PI / m
			var rr := R + cos(b) * r
			l.append(Vector3(cos(a) * rr, sin(b) * ry, sin(a) * rr))
		loops.append(l)
	# je Ringabschnitt eine Farbe aus cols (der Reihe nach)
	var bands := []
	for i in n:
		bands.append(cols[i % cols.size()])
	loft(loops, bands, null, null, true, o.get("side_cols", []))


## Blatt: wächst entlang +y, Vorderseite +z, biegt sich um bend (rad) nach vorn.
## o: rim Randfarbe, back Rückseite, rows Längsteilung, fold Knick der Mittelrippe, tip Spitzigkeit
func leaf(length: float, width: float, col: Color, o := {}) -> void:
	var rows: int = o.get("rows", 5) if near else mini(o.get("rows", 5), 3)
	var bend: float = o.get("bend", 0.5)
	var fold: float = o.get("fold", 0.18)
	var thick: float = o.get("thick", 0.02)
	var tip: float = o.get("tip", 1.0)
	var rim: Color = o.get("rim", Pal.light(col, 0.16))
	var back: Color = o.get("back", Pal.dark(col, 0.18))
	var rib: Color = o.get("rib", Pal.light(col, 0.3))
	var loops := []
	var p := Vector3.ZERO
	var ang := 0.0
	var step := length / rows
	for i in rows + 1:
		var t := float(i) / rows
		var wd := width * 0.5 * sin(PI * pow(lerpf(0.09, 1.0, t), tip)) if i < rows else 0.0
		var fwd := Vector3(0, sin(ang), cos(ang))
		var up := Vector3(0, cos(ang), -sin(ang))
		if i == rows:
			loops.append(PackedVector3Array([p]))
		else:
			var r := fwd * (fold * wd)
			if near and o.get("ribbed", true):
				var rb := maxf(0.006, width * 0.035)
				loops.append(PackedVector3Array([
					p + Vector3(-wd, 0, 0) + r, p + Vector3(-wd * 0.72, 0, 0) + r * 0.72 + fwd * thick * 0.6,
					p + Vector3(-rb, 0, 0) + fwd * thick * 0.6, p + Vector3(rb, 0, 0) + fwd * thick * 0.6,
					p + Vector3(wd * 0.72, 0, 0) + r * 0.72 + fwd * thick * 0.6, p + Vector3(wd, 0, 0) + r,
					p - fwd * thick]))
			else:
				loops.append(PackedVector3Array([
					p + Vector3(-wd, 0, 0) + r, p + fwd * thick * 0.6, p + Vector3(wd, 0, 0) + r, p - fwd * thick]))
		p += up * step
		ang += bend / rows
	var side := [rim, col, rib, col, rim, back, back] if near and o.get("ribbed", true) else [col, col, back, back]
	loft(loops, [col], back, null, false, side)


# ---------------------------------------------------------------- Flache Zeichen (Abziehbilder)

## Ebene Fläche knapp über der XY-Ebene, Blickrichtung +z.
func decal(poly: PackedVector2Array, col: Color, z := 0.004) -> void:
	var b := xf.basis
	var nrm := (b * Vector3(0, 0, 1)).normalized()
	var tri := Geometry2D.triangulate_polygon(poly)
	var fs := float(seg)
	for t in tri.size() / 3:
		var a := xf * Vector3(poly[tri[t * 3]].x, poly[tri[t * 3]].y, z)
		var q := xf * Vector3(poly[tri[t * 3 + 1]].x, poly[tri[t * 3 + 1]].y, z)
		var c := xf * Vector3(poly[tri[t * 3 + 2]].x, poly[tri[t * 3 + 2]].y, z)
		if (q - a).cross(c - a).dot(nrm) > 0.0:
			var h := q
			q = c
			c = h
		for p: Vector3 in [a, q, c]:
			_v.append(p)
			_n.append(nrm)
			_c.append(col)
			_uv.append(Vector2(fs, 1.0))
			_s.append(0.0)
			_s.append(0.0)
			_s.append(0.0)
		tris += 1


## Warnstreifen (gelb/schwarz) auf w × h
func hazard(w: float, h: float, stripe := 0.09, a = null, b = null, z := 0.004) -> void:
	var ca: Color = Pal.YELLOW if a == null else a
	var cb: Color = Pal.BLACK if b == null else b
	decal(PackedVector2Array([Vector2(-w / 2, -h / 2), Vector2(w / 2, -h / 2), Vector2(w / 2, h / 2), Vector2(-w / 2, h / 2)]), ca, z)
	var frame := PackedVector2Array([Vector2(-w / 2, -h / 2), Vector2(w / 2, -h / 2), Vector2(w / 2, h / 2), Vector2(-w / 2, h / 2)])
	var x := -w / 2 - h
	while x < w / 2:
		var bar := PackedVector2Array([Vector2(x, -h / 2), Vector2(x + stripe, -h / 2), Vector2(x + stripe + h, h / 2), Vector2(x + h, h / 2)])
		for piece in Geometry2D.intersect_polygons(frame, bar):
			decal(piece, cb, z + 0.003)
		x += stripe * 2.0


const SEGS := {"0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg"}


## Kennnummer als Siebensegment-Aufdruck, Mitte am Ursprung
func number(text: String, h: float, col: Color, z := 0.004) -> void:
	var w := h * 0.54
	var t := h * 0.16
	var gap := w + t * 1.4
	var x0 := -(text.length() - 1) * gap * 0.5 - w * 0.5
	for i in text.length():
		var x := x0 + i * gap
		var m := h * 0.5
		var r := {"a": [0.0, h - t, w, h], "d": [0.0, 0.0, w, t], "g": [0.0, m - t / 2, w, m + t / 2],
			"f": [0.0, m, t, h], "b": [w - t, m, w, h], "e": [0.0, 0.0, t, m], "c": [w - t, 0.0, w, m]}
		for key in SEGS.get(text[i], ""):
			var q: Array = r[key]
			var sk := 0.12
			decal(PackedVector2Array([
				Vector2(x + q[0] + q[1] * sk, q[1] - m), Vector2(x + q[2] + q[1] * sk, q[1] - m),
				Vector2(x + q[2] + q[3] * sk, q[3] - m), Vector2(x + q[0] + q[3] * sk, q[3] - m)]), col, z)


## Zahnscheibe (Umriss) mit n Zähnen
static func gear(r0: float, r1: float, n: int, skew := 0.35) -> PackedVector2Array:
	var p := PackedVector2Array()
	for i in n:
		var a := TAU * i / n
		var st := TAU / n
		p.append(Vector2(cos(a), sin(a)) * r0)
		p.append(Vector2(cos(a + st * skew), sin(a + st * skew)) * r1)
		p.append(Vector2(cos(a + st * 0.72), sin(a + st * 0.72)) * r1 * 0.97)
	return p


## Schraubenkopf (nur Detailstufe)
func bolt(pos: Vector3, rot := Vector3(PI / 2, 0, 0), r := 0.022, col = null) -> void:
	if not near:
		return
	push(pos, rot)
	cyl(r, r * 0.85, r * 0.9, Pal.GRAPHITE if col == null else col, {"n": 6, "c": 0.0})
	pop()


static func hexagon(r: float, a0 := PI / 6) -> PackedVector2Array:
	var p := PackedVector2Array()
	for i in 6:
		p.append(Vector2(cos(a0 + i * PI / 3), sin(a0 + i * PI / 3)) * r)
	return p


static func ngon(r: float, n: int, a0 := 0.0) -> PackedVector2Array:
	var p := PackedVector2Array()
	for i in n:
		p.append(Vector2(cos(a0 + TAU * i / n), sin(a0 + TAU * i / n)) * r)
	return p


## Rechteck mit abgeschrägten Ecken
static func chamfer_rect(w: float, h: float, c: float) -> PackedVector2Array:
	var x := w * 0.5
	var y := h * 0.5
	return PackedVector2Array([Vector2(-x + c, -y), Vector2(x - c, -y), Vector2(x, -y + c), Vector2(x, y - c),
		Vector2(x - c, y), Vector2(-x + c, y), Vector2(-x, y - c), Vector2(-x, -y + c)])


## Zeichen von Factory 10: gelbes Sechseck mit Kreuz
func emblem_f10(r: float, z := 0.004) -> void:
	decal(hexagon(r), Pal.YELLOW, z)
	decal(hexagon(r * 0.74), Pal.BLACK, z + 0.003)
	for a: float in [PI / 4, -PI / 4]:
		var d := Vector2(cos(a), sin(a))
		var q := Vector2(-d.y, d.x)
		decal(PackedVector2Array([-d * r * 0.5 - q * r * 0.13, d * r * 0.5 - q * r * 0.13, d * r * 0.5 + q * r * 0.13, -d * r * 0.5 + q * r * 0.13]), Pal.YELLOW, z + 0.006)


## Zeichen der Solaris: aufgehende Sonne über einem Blatt
func emblem_solaris(r: float, z := 0.004) -> void:
	decal(ngon(r, 14), Pal.LEAF_DARK, z)
	var half := PackedVector2Array()
	for i in 9:
		half.append(Vector2(cos(PI * i / 8), sin(PI * i / 8)) * r * 0.42)
	decal(half, Pal.GOLD, z + 0.003)
	for i in 5:
		var a := PI * (i + 0.5) / 5.0
		var d := Vector2(cos(a), sin(a))
		var q := Vector2(-d.y, d.x)
		decal(PackedVector2Array([d * r * 0.54 - q * r * 0.06, d * r * 0.82 - q * r * 0.03, d * r * 0.82 + q * r * 0.03, d * r * 0.54 + q * r * 0.06]), Pal.GOLD, z + 0.003)
	decal(PackedVector2Array([Vector2(-r * 0.55, -r * 0.12), Vector2(0, -r * 0.02), Vector2(r * 0.55, -r * 0.12), Vector2(0, -r * 0.55)]), Pal.LEAF_LIGHT, z + 0.003)


# ---------------------------------------------------------------- Abschluss

## Schattierung zwischen den Teilen: grobes Raster belegter Zellen, dann je Eckpunkt einige Tastrichtungen.
func _occlusion() -> void:
	var count := _v.size()
	if count == 0:
		return
	var mp := PackedVector3Array()
	mp.resize(count)
	var lo := Vector3(INF, INF, INF)
	var hi := -lo
	for i in count:
		var p := rest[int(_uv[i].x)] * _v[i]
		mp[i] = p
		lo = lo.min(p)
		hi = hi.max(p)
	var ext := hi - lo
	var cell := maxf(0.03, maxf(ext.x, maxf(ext.y, ext.z)) / 30.0)
	lo -= Vector3.ONE * cell * 5.0
	var dim := Vector3i(((hi - lo) / cell).ceil()) + Vector3i(6, 6, 6)
	var grid := PackedByteArray()
	grid.resize(dim.x * dim.y * dim.z)
	var inv := 1.0 / cell
	var dx := dim.x
	var dxy := dim.x * dim.y
	for t in count / 3:
		var a := mp[t * 3]
		var b := mp[t * 3 + 1]
		var c := mp[t * 3 + 2]
		var e := maxf(a.distance_to(b), maxf(b.distance_to(c), c.distance_to(a)))
		var k := clampi(int(e * inv), 1, 10)
		for i in k + 1:
			for j in k + 1 - i:
				var p := (a + (b - a) * (float(i) / k) + (c - a) * (float(j) / k) - lo) * inv
				grid[int(p.x) + int(p.y) * dx + int(p.z) * dxy] = 1
	for i in count:
		if i % 3 == 0 and _c[i].a > 0.5:
			continue  # leuchtende Flächen bleiben hell
		var bn := rest[int(_uv[i].x)].basis * _n[i]
		var p := (mp[i] - lo) * inv + bn * 1.6
		var u := bn.cross(Vector3.UP if absf(bn.y) < 0.9 else Vector3.RIGHT).normalized()
		var w := bn.cross(u)
		var occ := 0.0
		var d0 := bn * 1.5
		var d1 := (bn + u * 0.9) * 1.25
		var d2 := (bn - u * 0.9) * 1.25
		var d3 := (bn + w * 0.9) * 1.25
		var d4 := (bn - w * 0.9) * 1.25
		var q := p
		occ += grid[int(q.x) + int(q.y) * dx + int(q.z) * dxy] * 0.8
		q = p + d0
		occ += grid[int(q.x) + int(q.y) * dx + int(q.z) * dxy]
		q = p + d1
		occ += grid[int(q.x) + int(q.y) * dx + int(q.z) * dxy]
		q = p + d2
		occ += grid[int(q.x) + int(q.y) * dx + int(q.z) * dxy]
		q = p + d3
		occ += grid[int(q.x) + int(q.y) * dx + int(q.z) * dxy]
		q = p + d4
		occ += grid[int(q.x) + int(q.y) * dx + int(q.z) * dxy]
		var ground := clampf((mp[i].y) * 2.2, 0.0, 1.0)
		_uv[i].y = clampf(1.0 - occ * 0.105, 0.45, 1.0) * lerpf(0.86, 1.0, ground)


## Fertiges Netz. aabb: Hüllquader der ganzen Figur (für die Sichtprüfung).
func finish(occlusion := true) -> ArrayMesh:
	if occlusion:
		_occlusion()
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = _v
	arr[Mesh.ARRAY_NORMAL] = _n
	arr[Mesh.ARRAY_COLOR] = _c
	arr[Mesh.ARRAY_TEX_UV] = _uv
	arr[Mesh.ARRAY_CUSTOM0] = _s
	var mesh := ArrayMesh.new()
	if _v.is_empty():
		return mesh
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr, [], {},
		Mesh.ARRAY_CUSTOM_RGB_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
	return mesh


## Hüllquader in Ruhelage
func bounds() -> AABB:
	if _v.is_empty():
		return AABB()
	var box_ := AABB(rest[int(_uv[0].x)] * _v[0], Vector3.ZERO)
	for i in _v.size():
		box_ = box_.expand(rest[int(_uv[i].x)] * _v[i])
	return box_
