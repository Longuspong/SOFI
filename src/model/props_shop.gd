class_name PropsShop
extends RefCounted
## Einrichtung der Werkstatt: Drehteller, Fensterwand, Regal, Werkzeugarm. Wird groß gezeigt, darum mit Einzelheiten.


static func build(k: Kit, name: StringName, _v: int) -> void:
	match name:
		&"podium": _podium(k)
		&"podium_wide": _podium_wide(k)
		&"shop_floor": _floor(k)
		&"shop_wall": _wall(k)
		&"shop_shelf": _shelf(k)
		&"shop_arm": _arm(k)
		_: push_error("Unbekanntes Werkstattteil: " + name)


static func _podium(k: Kit) -> void:
	# Sockel, Stufe, drehbare Scheibe
	k.lathe([Vector2(1.62, 0.0), Vector2(1.55, 0.10), Vector2(1.44, 0.12)], [Pal.GRAPHITE, Pal.STEEL_DARK], {"n": 6, "top": Pal.STEEL_DARK})
	k.push(Vector3(0, 0.12, 0))
	k.lathe([Vector2(1.36, 0.0), Vector2(1.36, 0.10), Vector2(1.30, 0.14)], [Pal.STEEL_MID, Pal.STEEL], {"n": 24, "top": Pal.STEEL_DARK})
	k.push(Vector3(0, 0.141, 0), Vector3(-PI / 2, 0, 0))
	k.decal(Kit.ngon(1.12, 24), Pal.GRAPHITE, 0.002)
	k.decal(Kit.ngon(1.04, 24), Pal.c("55637f", Pal.M.METAL), 0.006)
	k.pop()
	k.around(24, func(_i: int) -> void:
		k.push(Vector3(1.21, 0.146, 0), Vector3(-PI / 2, 0, 0))
		k.decal(PackedVector2Array([Vector2(-0.06, -0.035), Vector2(0.06, -0.10), Vector2(0.06, 0.02), Vector2(-0.06, 0.085)]), Pal.YELLOW, 0.002)
		k.pop())
	k.pop()
	# Leuchten an den sechs Seiten
	k.around(6, func(_i: int) -> void:
		k.push(Vector3(1.40, 0.055, 0), Vector3(0, PI / 2, 0))
		k.box(Vector3(0.52, 0.055, 0.03), Pal.BLACK, {"c": 0.012})
		k.push(Vector3(0, 0, 0.017))
		k.box(Vector3(0.42, 0.028, 0.012), Pal.GLOW_CYAN, {"c": 0.004})
		k.pop()
		k.pop()
		k.push(Vector3(1.47, 0.115, 0).rotated(Vector3.UP, PI / 6))
		k.bolt(Vector3.ZERO, Vector3.ZERO, 0.04)
		k.pop(), PI / 6)


static func _podium_wide(k: Kit) -> void:
	for i in 2:
		k.push(Vector3(0, 0.07 + i * 0.12, -0.1 * i))
		k.box(Vector3(5.0 - i * 0.5, 0.14, 3.0 - i * 0.5), Pal.GRAPHITE if i == 0 else Pal.STEEL_MID, {"c": 0.035})
		k.pop()
	k.push(Vector3(0, 0.262, -0.1), Vector3(-PI / 2, 0, 0))
	k.decal(Kit.chamfer_rect(4.2, 2.2, 0.3), Pal.c("55637f", Pal.M.METAL), 0.002)
	k.pop()
	k.push(Vector3(0, 0.262, 1.02), Vector3(-PI / 2, 0, 0))
	k.hazard(3.4, 0.14, 0.12, null, null, 0.004)
	k.pop()
	for i in 5:
		k.push(Vector3(-1.8 + i * 0.9, 0.07, 1.505))
		k.box(Vector3(0.5, 0.045, 0.02), Pal.GLOW_CYAN, {"c": 0.006})
		k.pop()


static func _floor(k: Kit) -> void:
	# Reicht weit nach vorn: Wird die Karte unten höher, rückt die Kamera zurück und sieht sonst die Kante
	k.push(Vector3(0, -0.06, 16.1))
	k.box(Vector3(12, 0.12, 40.0), Pal.c("4d5a78", Pal.M.METAL), {"c": 0.0, "flat": true})
	k.pop()
	# Bodenplatten mit Fugen
	for i in 7:
		k.push(Vector3(-3.9 + i * 1.3, 0.001, 16.1), Vector3(-PI / 2, 0, 0))
		k.decal(Kit.chamfer_rect(0.035, 40.0, 0.0), Pal.c("3b4662", Pal.M.METAL), 0.002)
		k.pop()
	for i in 30:
		k.push(Vector3(0, 0.001, -2.6 + i * 1.3), Vector3(-PI / 2, 0, 0))
		k.decal(Kit.chamfer_rect(12.0, 0.035, 0.0), Pal.c("3b4662", Pal.M.METAL), 0.002)
		k.pop()
	# Warnstreifen rund um den Teller
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 2.05, 0.002, 0.0), Vector3(-PI / 2, 0, PI / 2))
		k.hazard(2.6, 0.18, 0.14, null, null, 0.004)
		k.pop()
	k.tube([Vector3(-2.6, 0.06, 1.6), Vector3(-1.9, 0.06, 1.9), Vector3(-1.2, 0.06, 1.45), Vector3(-1.0, 0.06, 0.9)], [0.045], [Pal.BLACK], {"n": 6})


## Wand mit großem Sechseck-Fenster: Davor zeichnen sich die ARCs klar ab.
static func _wall(k: Kit) -> void:
	var r := 2.15
	var mid := 1.75
	var wall := Pal.c("6a7a9c", Pal.M.METAL)
	var dark := Pal.c("56648a", Pal.M.METAL)
	var top := mid + r * 0.866
	var low := mid - r * 0.866
	# Flächen links, rechts, oben, unten
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * (r + 1.7), 2.6, 0))
		k.box(Vector3(3.4, 5.4, 0.3), wall, {"c": 0.0, "flat": true})
		k.pop()
		for i in 4:
			k.push(Vector3(s * (r + 0.95), 0.55 + i * 1.12, 0.17))
			k.box(Vector3(1.5, 0.98, 0.05), dark if i % 2 == 0 else Pal.c("7485a8", Pal.M.METAL), {"c": 0.03})
			k.pop()
			for q: float in [-1.0, 1.0]:
				k.bolt(Vector3(s * (r + 0.95) + q * 0.66, 0.55 + i * 1.12 + 0.40, 0.20), Vector3(PI / 2, 0, 0), 0.035)
				k.bolt(Vector3(s * (r + 0.95) + q * 0.66, 0.55 + i * 1.12 - 0.40, 0.20), Vector3(PI / 2, 0, 0), 0.035)
	k.push(Vector3(0, top + 0.9, 0))
	k.box(Vector3(r * 2.0, 1.8, 0.3), wall, {"c": 0.0, "flat": true})
	k.pop()
	k.push(Vector3(0, low * 0.5, 0))
	k.box(Vector3(r * 2.0, maxf(0.05, low), 0.3), wall, {"c": 0.0, "flat": true})
	k.pop()
	# Zwickel, damit aus dem Rechteck ein Sechseck wird
	for sx: float in [-1.0, 1.0]:
		for sy: float in [-1.0, 1.0]:
			var pts := PackedVector2Array([Vector2(sx * r, 0), Vector2(sx * r, sy * r * 0.866), Vector2(sx * r * 0.5, sy * r * 0.866)])
			if sx * sy < 0.0:
				pts.reverse()
			k.push(Vector3(0, mid, 0))
			k.plate(pts, 0.28, wall, {"c": 0.0})
			k.pop()
	# Rahmen
	for i in 6:
		var a := TAU * i / 6.0 + PI / 6
		k.push(Vector3(cos(a) * r * 0.90, mid + sin(a) * r * 0.90, 0.12), Vector3(0, 0, a - PI / 2))
		k.box(Vector3(r * 1.10, 0.24, 0.26), Pal.STEEL_MID, {"c": 0.05})
		k.push(Vector3(0, -0.02, 0.135))
		if i % 2 == 0:
			k.hazard(1.3, 0.11, 0.11)
		else:
			k.box(Vector3(1.2, 0.05, 0.02), Pal.GLOW_AMBER, {"c": 0.006})
		k.pop()
		k.pop()
		var b := TAU * i / 6.0
		k.push(Vector3(cos(b) * r * 1.03, mid + sin(b) * r * 1.03, 0.16), Vector3(PI / 2, 0, 0))
		k.cyl(0.17, 0.15, 0.24, Pal.GRAPHITE, {"n": 6, "c": 0.03, "top": Pal.STEEL})
		k.pop()
	# Lüftung und Rohre über dem Fenster
	k.tube([Vector3(-4.2, top + 0.45, 0.28), Vector3(-1.2, top + 0.45, 0.28), Vector3(-0.9, top + 0.75, 0.28), Vector3(4.2, top + 0.75, 0.28)], [0.10], [Pal.STEEL_DARK], {"n": 8})
	k.tube([Vector3(-4.2, top + 0.18, 0.24), Vector3(0.6, top + 0.18, 0.24), Vector3(0.85, top + 0.42, 0.24), Vector3(4.2, top + 0.42, 0.24)], [0.06], [Pal.YELLOW], {"n": 7})


static func _shelf(k: Kit) -> void:
	for y: float in [0.05, 0.85, 1.65]:
		k.push(Vector3(0, y, 0))
		k.box(Vector3(1.15, 0.07, 0.55), Pal.STEEL_MID, {"c": 0.015})
		k.pop()
	for sx: float in [-1.0, 1.0]:
		for sz: float in [-1.0, 1.0]:
			k.push(Vector3(sx * 0.54, 0.95, sz * 0.24))
			k.box(Vector3(0.06, 1.9, 0.06), Pal.GRAPHITE, {"c": 0.012})
			k.pop()
	# Kisten, Zahnräder, Fangkapsel, Charger-Flaschen
	k.push(Vector3(-0.26, 0.29, 0.02), Vector3(0, 0.2, 0))
	k.box(Vector3(0.44, 0.38, 0.40), Pal.YELLOW, {"c": 0.03})
	k.push(Vector3(0, 0, 0.202))
	k.emblem_f10(0.10)
	k.pop()
	k.pop()
	k.push(Vector3(0.27, 0.25, 0.04), Vector3(0, -0.25, 0))
	k.box(Vector3(0.38, 0.30, 0.36), Pal.WOOD, {"c": 0.03})
	k.push(Vector3(0, 0, 0.182))
	k.emblem_solaris(0.09)
	k.pop()
	k.pop()
	var cols := [Pal.glow("ff7a4a"), Pal.glow("ffdf4a"), Pal.glow("c99a5a"), Pal.glow("c08cff")]
	for i in 4:
		k.push(Vector3(-0.38 + i * 0.25, 0.89, 0.08))
		k.cyl(0.085, 0.085, 0.10, Pal.GRAPHITE, {"n": 8, "c": 0.01})
		k.push(Vector3(0, 0.16, 0))
		k.cyl(0.07, 0.07, 0.22, cols[i], {"n": 8, "c": 0.01})
		k.pop()
		k.push(Vector3(0, 0.30, 0))
		k.cyl(0.085, 0.05, 0.08, Pal.STEEL, {"n": 8, "c": 0.01})
		k.pop()
		k.pop()
	k.push(Vector3(-0.25, 1.90, 0.05), Vector3(0.25, 0.4, 0))
	k.plate(Kit.gear(0.15, 0.21, 9), 0.09, Pal.STEEL_DARK, {"c": 0.01})
	k.pop()
	k.push(Vector3(0.22, 1.82, 0.02))
	k.cyl(0.14, 0.14, 0.26, Pal.WHITE, {"n": 10, "c": 0.05, "top": Pal.STEEL})
	k.push(Vector3(0, 0, 0))
	k.cyl(0.146, 0.146, 0.05, Pal.GLOW_CYAN, {"n": 10, "c": 0.0})
	k.pop()
	k.pop()


## Werkzeugarm, der von der Decke hängt
static func _arm(k: Kit) -> void:
	k.push(Vector3(0, 0, 0))
	k.cyl(0.26, 0.20, 0.22, Pal.GRAPHITE, {"n": 8, "c": 0.03})
	k.pop()
	var a := Vector3(0, -0.12, 0)
	var b := Vector3(-0.55, -0.85, 0.25)
	var c := Vector3(-0.35, -1.55, 0.62)
	k.tube([a, b], [0.12, 0.10], [Pal.YELLOW, Pal.YELLOW_DARK], {"n": 6})
	k.tube([b, c], [0.095, 0.07], [Pal.STEEL], {"n": 6})
	for p: Vector3 in [a, b, c]:
		k.push(p)
		k.ball(Vector3.ONE * 0.155, Pal.STEEL_DARK, {"n": 8, "m": 5})
		k.pop()
	k.tube([a + Vector3(0.14, 0, 0), Vector3(-0.15, -0.72, 0.42), b + Vector3(0.12, -0.2, 0.15), c + Vector3(0.10, 0.05, 0)], [0.03], [Pal.BLACK], {"n": 5})
	k.push(c, Vector3(0.6, 0, 0.25))
	k.push(Vector3(0, -0.22, 0))
	k.cyl(0.05, 0.10, 0.26, Pal.GRAPHITE, {"n": 7, "c": 0.01})
	k.push(Vector3(0, -0.19, 0))
	k.cyl(0.02, 0.045, 0.12, Pal.GLOW_AMBER, {"n": 6, "c": 0.0})
	k.pop()
	k.pop()
	k.pop()
