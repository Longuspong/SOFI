class_name PropsShips
extends RefCounted
## Schiffe, gelandet als Wahrzeichen. Bug zeigt nach +z. Ein Feld = eine Einheit.
## Kiel: kantige Werkstatt des Monarc, wird im Lauf von Akt 1 mit Solaris-Teilen geflickt und ausgebaut.
## Schrottkutter und Harpunier: Flickwerk aus Beute, bewusst unsymmetrisch.

static var RUST := Pal.c("b5623c", Pal.M.METAL)
static var RUST_DARK := Pal.c("8a4632", Pal.M.METAL)
static var SAIL := Pal.c("a8443c", Pal.M.CLOTH)
static var COPPER := Pal.c("d98a4a", Pal.M.METAL)
static var SUN := Pal.c("ffc94a", Pal.M.GLASS)
static var SUN_DARK := Pal.c("e8963a", Pal.M.GLASS)

## Kiel, wie er vom Band kam (Tutorial im Frachter)
const NEW := 9


static func build(k: Kit, name: StringName, v: int) -> void:
	match name:
		&"kiel": _kiel(k, v)
		&"schrottkutter": _kutter(k)
		&"harpunier": _harpunier(k)
		_: push_error("Unbekanntes Schiff: " + name)


static func _engine(k: Kit, p: Vector3, r: float, col: Color, lit := true) -> void:
	k.push(p, Vector3(-PI / 2, 0, 0))
	k.lathe([Vector2(r * 0.72, -0.30), Vector2(r, -0.12), Vector2(r, 0.10), Vector2(r * 0.82, 0.26)], [Pal.GRAPHITE, col, Pal.STEEL_DARK], {"n": 11, "top": Pal.glow("7fdcff", Pal.G.CHARGE) if lit else Pal.BLACK, "bottom": Pal.GRAPHITE})
	k.pop()


## v: 0 = Bruchlandung, danach so viele Ausbauten wie eingebaut (ShipData): 1 = geflickt, mit Ladespule · 2 = Triebwerke brennen
## 3 = Sonnensegel · 4 = Solaris-Herz. NEW = ab Werk
static func _kiel(k: Kit, v: int) -> void:
	var hull := Pal.STEEL
	var hull2 := Pal.STEEL_MID
	var broken := v == 0
	if broken:
		k.push(Vector3(0, 0.55, 0), Vector3(0.10, 0.0, -0.13))
	else:
		k.push(Vector3(0, 1.15, 0))
		# Landebeine
		for x: float in [-1.0, 1.0]:
			for z: float in [1.9, -1.9]:
				k.tube([Vector3(x * 0.9, -0.6, z), Vector3(x * 1.35, -1.08, z)], [0.13, 0.10], [Pal.GRAPHITE], {"n": 7})
				k.push(Vector3(x * 1.38, -1.10, z))
				k.box(Vector3(0.52, 0.12, 0.66), Pal.STEEL_DARK, {"c": 0.03, "tw": 0.8, "td": 0.8})
				k.pop()
	# Rumpf
	k.push(Vector3(0, -0.35, 0))
	k.box(Vector3(2.3, 0.72, 6.2), hull2, {"tw": 1.14, "c": 0.07})
	k.pop()
	k.push(Vector3(0, 0.25, 0))
	k.box(Vector3(2.75, 0.5, 6.4), hull, {"c": 0.08})
	k.pop()
	# Bug
	k.push(Vector3(0, -0.02, 4.0), Vector3(PI / 2, 0, 0))
	k.box(Vector3(2.75, 1.75, 1.15), hull, {"tw": 0.36, "td": 0.5, "c": 0.07})
	k.pop()
	k.push(Vector3(0, 0.51, 2.7), Vector3(-PI / 2, 0, 0))
	k.hazard(1.7, 0.30, 0.16)
	k.pop()
	if k.near:
		k.push(Vector3(0, 0.51, 2.15), Vector3(-PI / 2, 0, 0))
		k.number("01", 0.34, Pal.BLACK)
		k.pop()
	# Panzerplatten und Senfstreifen
	for s: float in [-1.0, 1.0]:
		for i in 5:
			var leafy := v >= 1 and v < NEW and (i + int(s > 0.0)) % 3 == 1
			k.push(Vector3(s * 1.42, 0.02, -2.5 + i * 1.18), Vector3(0, 0, -s * 0.22))
			k.box(Vector3(0.15, 0.62, 1.08), Props.LEAF_C if leafy else (hull if i == 4 else hull2), {"c": 0.035, "tw": 0.7})
			k.pop()
		k.push(Vector3(s * 1.385, 0.42, -0.1))
		k.box(Vector3(0.08, 0.14, 6.2), Pal.YELLOW, {"c": 0.012})
		k.pop()
		# Seitengondeln mit Leitflosse
		if broken and s < 0.0:
			continue
		k.push(Vector3(s * 1.95, -0.12, -1.75), Vector3(0, 0, -s * 0.1))
		k.box(Vector3(0.95, 0.60, 3.0), hull, {"tw": 0.74, "td": 0.86, "oz": -0.1, "c": 0.06})
		k.push(Vector3(s * 0.47, 0.06, 0))
		k.box(Vector3(0.08, 0.16, 2.6), Pal.YELLOW, {"c": 0.012})
		k.pop()
		k.push(Vector3(s * 0.05, 0.72, -0.85), Vector3(0, 0, -s * 0.12))
		k.box(Vector3(0.10, 0.95, 1.2), hull2, {"tw": 0.4, "td": 0.55, "oz": -0.25, "c": 0.025})
		k.pop()
		k.pop()
		_engine(k, Vector3(s * 1.95, -0.12, -3.42), 0.32, hull2, v >= 2)
	if broken:
		# abgerissene Gondel liegt daneben
		k.push(Vector3(-2.7, -0.55, -2.4), Vector3(0.2, 0.9, 1.2))
		k.box(Vector3(0.95, 0.60, 2.6), hull2, {"tw": 0.74, "td": 0.86, "c": 0.06})
		k.pop()
	# Hangar
	k.push(Vector3(0, 1.0, -1.15))
	k.box(Vector3(2.1, 1.05, 3.8), hull, {"tw": 0.9, "td": 0.97, "c": 0.07, "top": hull2})
	for s: float in [-1.0, 1.0]:
		for i in 5:
			var on := s > 0.0
			k.push(Vector3(s * 1.03, -0.08, -1.45 + i * 0.72), Vector3(0, s * PI / 2, 0))
			k.push(Vector3.ZERO, Vector3(-0.05, 0, 0))
			k.box(Vector3(0.56, 0.72, 0.07), Pal.GRAPHITE, {"c": 0.02})
			k.push(Vector3(0, 0.27, 0.037))
			k.box(Vector3(0.36, 0.06, 0.02), Pal.glow("8fe6ff") if on and not broken else Pal.STEEL_DARK, {"flat": true})
			k.pop()
			if on and k.near:
				k.push(Vector3(0, -0.05, 0.036))
				k.hazard(0.46, 0.10, 0.06)
				k.pop()
			k.pop()
			k.pop()
	k.push(Vector3(0, 0.56, 0))
	k.box(Vector3(1.6, 0.12, 3.4), Pal.GRAPHITE, {"c": 0.025})
	k.pop()
	k.pop()
	# Brücke
	k.push(Vector3(0, 0.95, 1.55))
	k.box(Vector3(1.5, 0.95, 1.5), hull, {"tw": 0.78, "td": 0.7, "oz": -0.12, "c": 0.07})
	k.push(Vector3(0, 0.10, 0.66), Vector3(-0.26, 0, 0))
	k.box(Vector3(1.24, 0.34, 0.12), Pal.BLACK, {"c": 0.03})
	k.push(Vector3(0, 0, 0.055))
	k.box(Vector3(1.08, 0.20, 0.03), Pal.glow("8fe6ff") if not broken else Pal.glow("ff7a4a", Pal.G.ALERT), {"flat": true})
	k.pop()
	k.pop()
	k.pop()
	# Rebond-Antenne
	k.push(Vector3(0.0, 1.62, -0.35), Vector3(0.0, 0.5, 0.9 if broken else 0.0))
	k.cyl(0.16, 0.10, 0.5, Pal.GRAPHITE, {"n": 8, "c": 0.02})
	k.push(Vector3(0, 0.36, 0.08), Vector3(0.95, 0, 0))
	k.lathe([Vector2(0.10, -0.10), Vector2(0.52, 0.06), Vector2(0.66, 0.24), Vector2(0.60, 0.22), Vector2(0.10, 0.0)], [Pal.STEEL_DARK, Pal.STEEL, Pal.YELLOW, Pal.STEEL], {"n": 12, "bottom": Pal.GRAPHITE, "top": Pal.GRAPHITE})
	k.push(Vector3(0, 0.34, 0))
	k.ball(Vector3.ONE * 0.09, Pal.glow("5fb8ff") if not broken else Pal.STEEL_DARK, {"n": 7, "m": 5})
	k.pop()
	k.pop()
	k.pop()
	# Haupttriebwerke
	for x: float in [-0.62, 0.62]:
		_engine(k, Vector3(x, 0.05, -3.35), 0.46, Pal.STEEL_DARK, v >= 2)
	# Zaunwerfer-Masten
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.72, 1.85, -2.5))
		k.cyl(0.05, 0.05, 0.7, Pal.STEEL_DARK, {"n": 6, "c": 0.0})
		k.push(Vector3(0, 0.36, 0))
		k.cyl(0.13, 0.13, 0.16, Pal.ORANGE, {"n": 8, "c": 0.02})
		k.pop()
		k.pop()
	if v >= 1 and v < NEW:
		_coil(k)
	if v >= 3 and v < NEW:
		_sunsail(k)
	if v >= 4 and v < NEW:
		_heart(k)
	if v >= 1 and v < NEW:
		# Solaris-Flicken: Holzplanken, Ranken, Blüte
		for i in 3:
			k.push(Vector3(-0.72 + i * 0.2, 0.52, -0.1 + i * 0.5), Vector3(0, 0.5 + i * 0.1, 0))
			k.box(Vector3(0.9, 0.07, 0.26), Pal.WOOD_LIGHT if i % 2 == 0 else Pal.WOOD, {"c": 0.015})
			k.pop()
		k.tube([Vector3(1.35, -0.5, 2.6), Vector3(1.52, 0.1, 1.7), Vector3(1.25, 0.6, 0.9), Vector3(1.0, 1.2, 0.5), Vector3(0.7, 1.5, 0.2)], [0.10, 0.08, 0.07, 0.05, 0.02], [Pal.LEAF_DARK], {"n": 6})
		for i in 4:
			k.push(Vector3(1.42 - i * 0.16, 0.25 + i * 0.32, 1.5 - i * 0.32), Vector3(0.5, i * 1.3, -0.6))
			k.leaf(0.46, 0.28, Pal.LEAF if i % 2 == 0 else Pal.LEAF_LIGHT, {"bend": -0.6, "rows": 3})
			k.pop()
		k.push(Vector3(-0.7, 1.45, 1.35), Vector3(-0.2, 0, 0.4))
		for i in 6:
			k.push(Vector3.ZERO, Vector3(0, TAU * i / 6.0, 0))
			k.push(Vector3(0, 0, 0.05), Vector3(1.0, 0, 0))
			k.leaf(0.34, 0.22, Pal.PINK, {"bend": -0.4, "rows": 3})
			k.pop()
			k.pop()
		k.ball(Vector3.ONE * 0.10, Pal.GOLD, {"n": 7, "m": 5})
		k.pop()
	k.pop()


## Ladespule: drei Kupferringe um einen leuchtenden Stab, quer auf dem Heck
static func _coil(k: Kit) -> void:
	k.push(Vector3(0, 0.86, -3.0), Vector3(0, 0, PI / 2))
	k.cyl(0.13, 0.13, 1.7, Pal.glow("7fdcff", Pal.G.CHARGE), {"n": 8, "c": 0.02})
	for i in 5:
		k.push(Vector3(0, -0.62 + i * 0.31, 0))
		k.torus(0.27 if i % 2 == 0 else 0.33, 0.075, COPPER, {"n": 12, "m": 6})
		k.pop()
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(0, s * 0.88, 0))
		k.cyl(0.24, 0.20, 0.16, Pal.GRAPHITE, {"n": 8, "c": 0.02})
		k.pop()
	k.pop()


## Sonnensegel: Fächer aus goldenen Feldern über dem Hangar, von den Schatten geflickt
static func _sunsail(k: Kit) -> void:
	k.push(Vector3(0, 1.55, -1.9), Vector3(-0.32, 0, 0))
	k.cyl(0.10, 0.06, 2.5, Pal.WOOD, {"n": 7, "c": 0.02})
	for i in 6:
		var a := -1.15 + i * 0.46
		k.push(Vector3(0, 0.15, 0), Vector3(0, 0, -a))
		k.push(Vector3(0, 1.45, 0.02))
		k.box(Vector3(0.74, 1.75, 0.07), SUN if i % 2 == 0 else SUN_DARK, {"tw": 1.32, "c": 0.03})
		k.pop()
		k.push(Vector3(0.40, 1.42, 0.05), Vector3(0, 0, -0.15))
		k.box(Vector3(0.07, 1.95, 0.09), Pal.WOOD_LIGHT, {"c": 0.01})
		k.pop()
		k.pop()
	k.push(Vector3(0, 0.2, 0.12), Vector3(PI / 2, 0, 0))
	k.cyl(0.34, 0.28, 0.20, Pal.GOLD, {"n": 10, "c": 0.03})
	k.pop()
	k.pop()


## Solaris-Herz: leuchtender Kern im goldenen Ring auf dem Bug
static func _heart(k: Kit) -> void:
	k.push(Vector3(0, 0.98, 3.05))
	k.cyl(0.42, 0.30, 0.34, Pal.GOLD, {"n": 8, "c": 0.04})
	k.push(Vector3(0, 0.52, 0))
	k.ball(Vector3(0.36, 0.44, 0.36), Pal.glow("8dffb0", Pal.G.CHARGE), {"n": 8, "m": 6})
	k.push(Vector3.ZERO, Vector3(0.35, 0, 0.5))
	k.torus(0.56, 0.06, Pal.GOLD, {"n": 16, "m": 5})
	k.pop()
	k.push(Vector3.ZERO, Vector3(-0.5, 0, -0.35))
	k.torus(0.62, 0.05, Pal.WOOD_LIGHT, {"n": 16, "m": 5})
	k.pop()
	k.pop()
	k.pop()


static func _kutter(k: Kit) -> void:
	# Bauch aus einem halben Frachtcontainer, oben ein Holzdeck, ein Mast mit Lumpensegel
	k.push(Vector3(0, 0.75, 0), Vector3(0, 0, 0.05))
	k.box(Vector3(2.0, 1.1, 4.2), RUST, {"tw": 1.16, "td": 1.06, "c": 0.09})
	for i in 4:
		for s: float in [-1.0, 1.0]:
			k.push(Vector3(s * 1.10, 0.02, -1.5 + i * 1.0), Vector3(0, 0, -s * 0.15))
			k.box(Vector3(0.12, 0.88, 0.62), [Pal.YELLOW, RUST_DARK, Pal.STEEL_MID, Props.LEAF_C][(i + int(s > 0)) % 4], {"c": 0.03})
			k.pop()
	k.push(Vector3(0, 0.58, 0))
	k.box(Vector3(2.4, 0.12, 4.5), Pal.WOOD, {"c": 0.03})
	k.pop()
	# Bug: zwei Zähne
	k.push(Vector3(0, 0.1, 2.5), Vector3(PI / 2, 0, 0))
	k.box(Vector3(1.9, 0.9, 1.0), RUST_DARK, {"tw": 0.3, "td": 0.5, "c": 0.05})
	k.pop()
	for s: float in [-1.0, 1.0]:
		k.tube([Vector3(s * 0.55, 0.0, 2.35), Vector3(s * 0.62, -0.1, 3.0), Vector3(s * 0.35, 0.25, 3.5)], [0.17, 0.13, 0.0], [Pal.CREAM_DARK], {"n": 6})
	# Kajüte
	k.push(Vector3(-0.35, 1.05, -1.2))
	k.box(Vector3(1.3, 0.9, 1.4), Pal.STEEL_MID, {"tw": 0.88, "td": 0.9, "c": 0.06})
	k.push(Vector3(0.1, 0.08, 0.68))
	k.box(Vector3(0.8, 0.26, 0.06), Pal.glow("ffb45a"), {"flat": true})
	k.pop()
	k.push(Vector3(0, 0.52, 0), Vector3(0, 0, -0.08))
	k.box(Vector3(1.55, 0.12, 1.6), SAIL, {"c": 0.03})
	k.pop()
	k.pop()
	# Mast und Segel
	k.push(Vector3(0.35, 2.0, 0.55), Vector3(0.06, 0, -0.05))
	k.cyl(0.10, 0.06, 3.2, Pal.BARK, {"n": 7, "c": 0.0})
	k.push(Vector3(0, 0.35, 0.10))
	k.plate(PackedVector2Array([Vector2(-1.1, -0.85), Vector2(-0.3, -0.70), Vector2(0.5, -0.95), Vector2(1.05, -0.60), Vector2(0.92, 0.75), Vector2(-0.95, 0.85)]), 0.05, SAIL, {"c": 0.01})
	k.push(Vector3(0, -0.02, 0.03))
	k.decal(Kit.ngon(0.36, 4, PI / 4), Pal.CREAM)
	k.push(Vector3(0, 0, 0.004))
	k.decal(Kit.ngon(0.20, 4, PI / 4), SAIL)
	k.pop()
	k.pop()
	k.pop()
	k.pop()
	# Schornstein und Triebwerke
	k.push(Vector3(0.75, 1.15, -1.5))
	k.cyl(0.20, 0.17, 1.0, Pal.STEEL_DARK, {"n": 8, "c": 0.02, "top": Pal.BLACK})
	k.pop()
	_engine(k, Vector3(-0.55, 0.05, -2.4), 0.42, Pal.YELLOW_DARK)
	_engine(k, Vector3(0.6, 0.0, -2.35), 0.32, RUST_DARK)
	k.pop()


static func _harpunier(k: Kit) -> void:
	# lang, schmal, dunkel; am Bug eine riesige Harpune
	var hull := Pal.c("5a5470", Pal.M.METAL)
	var hull2 := Pal.c("453f5c", Pal.M.METAL)
	var acc := Pal.c("e0a100")
	k.push(Vector3(0, 1.0, 0))
	for x: float in [-1.0, 1.0]:
		k.tube([Vector3(x * 0.5, -0.4, 1.0), Vector3(x * 1.2, -0.95, 1.2)], [0.10, 0.07], [Pal.GRAPHITE], {"n": 6})
		k.tube([Vector3(x * 0.5, -0.4, -1.4), Vector3(x * 1.2, -0.95, -1.6)], [0.10, 0.07], [Pal.GRAPHITE], {"n": 6})
	k.push(Vector3(0, 0, 0), Vector3(PI / 2, 0, 0))
	k.lathe([Vector2(0.45, -3.1), Vector2(0.92, -1.9), Vector2(0.98, 0.2), Vector2(0.70, 1.9), Vector2(0.30, 2.9)], [hull2, hull, hull2, hull], {"n": 10, "sz": 0.82, "bottom": Pal.GRAPHITE, "top": Pal.GRAPHITE})
	k.pop()
	# Goldband und Kommandoturm
	k.push(Vector3(0, 0.0, -0.6), Vector3(PI / 2, 0, 0))
	k.lathe([Vector2(1.01, -0.10), Vector2(1.01, 0.10)], [acc], {"n": 10, "sz": 0.82, "bottom": acc, "top": acc})
	k.pop()
	k.push(Vector3(0, 0.95, -0.9))
	k.box(Vector3(0.75, 0.75, 1.3), hull, {"tw": 0.7, "td": 0.66, "oz": -0.1, "c": 0.05})
	k.push(Vector3(0, 0.05, 0.52), Vector3(-0.35, 0, 0))
	k.box(Vector3(0.52, 0.15, 0.06), Pal.glow("ffb45a"), {"flat": true})
	k.pop()
	k.pop()
	# Flossen
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 1.05, 0.15, -2.0), Vector3(0, 0, -s * 0.9))
		k.box(Vector3(0.10, 1.7, 1.5), hull2, {"tw": 0.6, "td": 0.45, "oz": -0.45, "c": 0.03})
		k.pop()
	k.push(Vector3(0, 1.0, -2.4))
	k.box(Vector3(0.10, 1.4, 1.3), hull2, {"tw": 0.6, "td": 0.4, "oz": -0.4, "c": 0.03})
	k.pop()
	# Harpune
	k.push(Vector3(0.0, 0.25, 2.2), Vector3(-0.10, 0, 0))
	k.box(Vector3(0.5, 0.42, 1.5), Pal.STEEL_DARK, {"c": 0.05})
	k.push(Vector3(0, 0.05, 1.6), Vector3(PI / 2, 0, 0))
	k.cyl(0.09, 0.09, 2.4, Pal.STEEL, {"n": 7, "c": 0.0})
	k.push(Vector3(0, 1.45, 0))
	k.lathe([Vector2(0.26, -0.28), Vector2(0.20, -0.05), Vector2(0, 0.55)], [Pal.STEEL_MID, Pal.CHROME], {"n": 4, "bottom": Pal.STEEL_DARK})
	k.pop()
	k.pop()
	k.push(Vector3(0.0, -0.05, -0.65), Vector3(0, 0, PI / 2))
	k.cyl(0.34, 0.34, 0.62, acc, {"n": 10, "c": 0.03})
	k.pop()
	k.pop()
	# Netze an den Seiten
	for s: float in [-1.0, 1.0]:
		k.tube([Vector3(s * 0.95, 0.2, 1.0), Vector3(s * 1.25, -0.35, 0.4), Vector3(s * 1.25, -0.35, -0.5), Vector3(s * 0.98, 0.2, -1.0)], [0.05], [Pal.CREAM_DARK], {"n": 5})
	_engine(k, Vector3(0, 0, -3.15), 0.48, acc)
	k.pop()
