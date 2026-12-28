class_name Parts
extends RefCounted
## Wiederkehrende Bauteile und Bewegungen, damit jede Fraktion wie aus einer Werkstatt wirkt.

# ---------------------------------------------------------------- Factory 10

## Sehschlitz: dunkler Rahmen mit Leuchtstreifen. Mittelpunkt am Ursprung, Blick +z.
static func visor(k: Kit, w: float, h: float, glow: Color, frame := Pal.BLACK) -> void:
	k.box(Vector3(w, h, 0.05), frame, {"c": 0.012, "edge": Pal.light(frame, 0.12)})
	k.push(Vector3(0, 0, 0.018))
	k.box(Vector3(w * 0.8, h * 0.46, 0.03), glow, {"flat": true})
	k.pop()


## Kolben zwischen zwei Punkten (dicker Zylinder unten, blanke Stange oben)
static func piston(k: Kit, a: Vector3, b: Vector3, r: float) -> void:
	var m := a.lerp(b, 0.55)
	k.tube([a, m], [r, r], [Pal.GRAPHITE], {"n": 7})
	k.tube([m, b], [r * 0.55, r * 0.55], [Pal.CHROME], {"n": 6})


## Panzerkette: abgerundeter Kasten mit Rädern und (groß) Kettengliedern. Länge entlang z.
static func track(k: Kit, w: float, h: float, l: float) -> void:
	var r := h * 0.5
	var o := PackedVector2Array()
	for i in 5:
		var a := -PI / 2 + PI * i / 4.0
		o.append(Vector2(l / 2 - r + cos(a) * r, sin(a) * r))
	for i in 5:
		var a := PI / 2 + PI * i / 4.0
		o.append(Vector2(-l / 2 + r + cos(a) * r, sin(a) * r))
	k.push(Vector3.ZERO, Vector3(0, -PI / 2, 0))
	k.plate(o, w, Pal.BLACK, {"c": 0.02, "edge": Pal.GRAPHITE})
	k.pop()
	var wheels := 4 if k.near else 2
	for i in wheels:
		var z := lerpf(-l / 2 + r, l / 2 - r, float(i) / (wheels - 1))
		for s: float in [-1.0, 1.0]:
			k.push(Vector3(s * w * 0.5, 0, z), Vector3(0, 0, PI / 2))
			k.cyl(r * 0.62, r * 0.62, 0.04, Pal.STEEL_MID, {"n": 9, "c": 0.01})
			k.pop()
	if k.near:
		var links := int(l / 0.075)
		for i in links:
			var z := lerpf(-l / 2 + r * 0.8, l / 2 - r * 0.8, float(i) / (links - 1))
			for y: float in [-r, r]:
				k.push(Vector3(0, y, z))
				k.box(Vector3(w * 1.04, 0.022, 0.044), Pal.GRAPHITE, {"flat": true})
				k.pop()


## Auspuff mit Regenklappe
static func exhaust(k: Kit, h: float, r: float) -> void:
	k.push(Vector3(0, h * 0.5, 0))
	k.cyl(r, r, h, Pal.STEEL_DARK, {"n": 8, "c": 0.008})
	k.pop()
	k.push(Vector3(0, h, 0))
	k.cyl(r * 1.3, r * 1.3, h * 0.16, Pal.GRAPHITE, {"n": 8, "c": 0.01, "top": Pal.BLACK})
	k.pop()


## Panzerplatte mit Fugen und Schrauben (Detailstufe) auf der Vorderseite eines Quaders
static func panel(k: Kit, w: float, h: float, col: Color, depth := 0.03) -> void:
	k.plate(Kit.chamfer_rect(w, h, minf(w, h) * 0.18), depth, col, {"c": 0.01})
	if k.near:
		for x: float in [-1.0, 1.0]:
			for y: float in [-1.0, 1.0]:
				k.bolt(Vector3(x * (w * 0.5 - 0.035), y * (h * 0.5 - 0.035), depth * 0.5 + 0.004), Vector3(PI / 2, 0, 0), 0.014)


## Eckiger Fuß mit Zehenkappe (Ursprung am Knöchel, Boden bei −h)
static func foot(k: Kit, w: float, h: float, l: float, cap: Color) -> void:
	k.push(Vector3(0, -h * 0.5, l * 0.12))
	k.box(Vector3(w, h, l), Pal.STEEL_DARK, {"tw": 0.82, "td": 0.72, "oz": -l * 0.06, "c": 0.025})
	k.pop()
	k.push(Vector3(0, -h * 0.58, l * 0.5))
	k.box(Vector3(w * 0.92, h * 0.72, l * 0.24), cap, {"td": 0.5, "oz": -l * 0.04, "c": 0.02})
	k.pop()


# ---------------------------------------------------------------- Solaris

## Rundes Auge: dunkle Fassung, Leuchtring, Glanzpunkt. Blick +z.
static func eye(k: Kit, r: float, glow: Color, rim := Pal.BARK_DARK) -> void:
	k.push(Vector3.ZERO, Vector3(PI / 2, 0, 0))
	k.lathe([Vector2(r * 1.35, -r * 0.3), Vector2(r * 1.35, r * 0.18), Vector2(r * 1.05, r * 0.42)], [rim], {"n": 12, "top": Pal.dark(rim, 0.55)})
	k.push(Vector3(0, r * 0.42, 0))
	k.lathe([Vector2(r * 0.9, 0.0), Vector2(r * 0.62, r * 0.28), Vector2(0, r * 0.36)], [glow], {"n": 12})
	k.pop()
	k.pop()


## Wurzelfuß: gekrümmter Schlauch vom Ursprung nach außen unten
static func root(k: Kit, reach: float, drop: float, r: float, col: Color, tip: Color) -> void:
	var p := [Vector3.ZERO, Vector3(0, -drop * 0.25, reach * 0.42), Vector3(0, -drop * 0.72, reach * 0.74), Vector3(0, -drop, reach)]
	k.tube(p, [r, r * 0.92, r * 0.66, r * 0.2], [col, col, tip], {"n": 7})


# ---------------------------------------------------------------- Bewegung

## Zweibeiner: Oberschenkel (thighL/R) und Unterschenkel (shinL/R). amp: Schrittweite (rad)
static func biped(r: Rig, s: RigState, amp := 0.55, bob := 0.05, body := &"hips") -> void:
	var go := clampf(s.speed, 0.0, 1.4)
	var ph := s.stride
	for side: int in [1, -1]:
		var p := ph + (0.0 if side > 0 else PI)
		var n := "L" if side > 0 else "R"
		var swing := sin(p)
		var lift := maxf(0.0, cos(p))
		r.turn_seg("thigh" + n, Vector3(-swing * amp * go - lift * 0.25 * go, 0, 0))
		r.turn_seg("shin" + n, Vector3((lift * 0.95 + 0.12) * amp * go * 1.25, 0, 0))
	var i := r.seg(body)
	r.pos[i] += Vector3(sin(ph) * bob * 0.5 * go, absf(sin(ph)) * bob * go, 0)
	r.rot[i] += Vector3(0.10 * go * (1.0 - 1.5 * s.back), -sin(ph) * 0.10 * go, sin(ph) * 0.05 * go)
	# Atmen im Stand
	r.pos[i].y += sin(s.t * 2.0) * 0.010 * (1.0 - minf(go, 1.0))


## Viele Beine. legs: Paare [Segment, Seite]; abwechselnd zwei Gruppen heben ab
static func crawl(r: Rig, s: RigState, legs: Array, swing := 0.35, lift := 0.3) -> void:
	var go := clampf(s.speed, 0.0, 1.4)
	for i in legs.size():
		var p := s.stride + (PI if i % 2 == 1 else 0.0)
		var side: float = legs[i][1]
		r.turn_seg(legs[i][0], Vector3(0, sin(p) * swing * go * side, maxf(0.0, cos(p)) * lift * go * side))


## Arm aus zwei Gliedern greift nach einem Punkt (im Raum des Elternteils). len2: Länge des Unterarms.
static func reach(r: Rig, upper: StringName, fore: StringName, target: Vector3, len2: float, pole: Vector3) -> void:
	var iu := r.seg(upper)
	var fi := r.seg(fore)
	var from := r.model.origins[iu] + r.pos[iu]
	var len1 := r.model.origins[fi].length()
	var d := target - from
	var dist := clampf(d.length(), absf(len1 - len2) + 0.01, len1 + len2 - 0.005)
	var dir := d.normalized()
	var axis := dir.cross(pole)
	axis = axis.normalized() if axis.length() > 0.01 else Vector3.RIGHT
	var ca := clampf((len1 * len1 + dist * dist - len2 * len2) / (2.0 * len1 * dist), -1.0, 1.0)
	var elbow_dir := dir.rotated(axis, acos(ca))
	var elbow := from + elbow_dir * len1
	var fore_dir := (from + dir * dist - elbow).normalized()
	var bu := _along(elbow_dir, axis)
	var bf := _along(fore_dir, axis)
	r.rot[iu] = bu.get_euler()
	r.rot[fi] = (bu.inverse() * bf).get_euler()


## Basis, deren −y-Achse entlang dir zeigt; x möglichst entlang axis
static func _along(dir: Vector3, axis: Vector3) -> Basis:
	var y := -dir
	var x := (axis - y * axis.dot(y)).normalized()
	return Basis(x, y, x.cross(y))


## Schweben
static func hover(r: Rig, s: RigState, name: StringName, amount := 0.05, lean := 0.16) -> void:
	var i := r.seg(name)
	r.pos[i].y += sin(s.t * 2.2) * amount
	r.rot[i] += Vector3(s.lean() * lean, 0, clampf(-s.turn * 0.05, -0.2, 0.2) + sin(s.t * 1.7) * 0.02)


static func ease_out(x: float) -> float:
	x = clampf(x, 0.0, 1.0)
	return 1.0 - (1.0 - x) * (1.0 - x)


static func ease_io(x: float) -> float:
	x = clampf(x, 0.0, 1.0)
	return x * x * (3.0 - 2.0 * x)
