extends ArcModel
## Der Monarc – die Spielfigur. Schieferblauer Android mit Kamm, durchgehendem Leuchtvisier, Hörscheiben mit
## Antennen und einem blauen Umhang mit Goldsaum (nach dem Porträt des Nutzers).
## Erkennungsteil klein: blauer Umhang, Kamm und Leuchtstreifen.


func _segments() -> void:
	segment(&"hips", &"root", Vector3(0, 0.66, 0))
	segment(&"thighL", &"hips", Vector3(0.105, -0.02, 0))
	segment(&"shinL", &"thighL", Vector3(0.0, -0.29, 0.0))
	segment(&"thighR", &"hips", Vector3(-0.105, -0.02, 0))
	segment(&"shinR", &"thighR", Vector3(0.0, -0.29, 0.0))
	segment(&"torso", &"hips", Vector3(0, 0.08, 0))
	segment(&"head", &"torso", Vector3(0, 0.46, 0.0))
	segment(&"armL", &"torso", Vector3(0.255, 0.33, 0), Vector3(0, 0, 0.12))
	segment(&"foreL", &"armL", Vector3(0.01, -0.25, 0))
	segment(&"armR", &"torso", Vector3(-0.255, 0.33, 0), Vector3(0, 0, -0.12))
	segment(&"foreR", &"armR", Vector3(-0.01, -0.25, 0))
	segment(&"cape1", &"torso", Vector3(0, 0.38, -0.13), Vector3(0.10, 0, 0))
	segment(&"cape2", &"cape1", Vector3(0, -0.29, -0.02))
	segment(&"cape3", &"cape2", Vector3(0, -0.27, -0.01))
	portrait = {"at": Vector3(0, 1.40, 0.02), "dist": 1.55, "yaw": -0.5, "pitch": 0.04}


func _build(k: Kit) -> void:
	var glow := Pal.glow("8fe6ff")
	at(k, &"hips")
	k.box(Vector3(0.27, 0.15, 0.20), Pal.SLATE_DARK, {"tw": 1.08, "c": 0.03})
	k.push(Vector3(0, 0.0, 0.105))
	k.plate(PackedVector2Array([Vector2(-0.07, 0.07), Vector2(0.07, 0.07), Vector2(0.045, -0.09), Vector2(-0.045, -0.09)]), 0.035, Pal.SLATE_LIGHT, {"c": 0.01})
	k.pop()
	for n: StringName in [&"L", &"R"]:
		at(k, StringName("thigh" + n))
		k.push(Vector3(0, -0.13, 0))
		k.box(Vector3(0.145, 0.28, 0.165), Pal.SLATE, {"tw": 1.06, "c": 0.03})
		k.pop()
		at(k, StringName("shin" + n))
		k.push(Vector3(0, -0.13, 0.0))
		k.box(Vector3(0.12, 0.27, 0.145), Pal.SLATE_DARK, {"tw": 1.05, "c": 0.025})
		k.pop()
		k.push(Vector3(0, -0.06, 0.075), Vector3(0.05, 0, 0))
		k.box(Vector3(0.115, 0.28, 0.06), Pal.SLATE_LIGHT, {"tw": 0.9, "c": 0.02})
		k.pop()
		k.push(Vector3(0, -0.31, 0.045))
		k.box(Vector3(0.145, 0.10, 0.29), Pal.SLATE_DARK, {"tw": 0.84, "td": 0.72, "oz": -0.03, "c": 0.025})
		k.pop()
	at(k, &"torso")
	k.push(Vector3(0, 0.06, 0))
	k.box(Vector3(0.24, 0.16, 0.19), Pal.GRAPHITE, {"c": 0.025})
	k.pop()
	k.push(Vector3(0, 0.25, 0.0))
	k.box(Vector3(0.40, 0.28, 0.26), Pal.SLATE, {"tw": 0.94, "td": 0.86, "c": 0.045})
	k.pop()
	# Brustplatten mit zwei Leuchtstreifen
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.095, 0.255, 0.128), Vector3(-0.07, s * 0.16, 0))
		k.plate(PackedVector2Array([Vector2(-0.085, -0.10), Vector2(0.07, -0.10), Vector2(0.095, 0.02), Vector2(0.06, 0.10), Vector2(-0.085, 0.10)] if s > 0 else [Vector2(-0.07, -0.10), Vector2(0.085, -0.10), Vector2(0.085, 0.10), Vector2(-0.06, 0.10), Vector2(-0.095, 0.02)]), 0.05, Pal.SLATE_LIGHT, {"c": 0.016})
		k.push(Vector3(0, 0.055, 0.026), Vector3(0, 0, s * 0.35))
		k.box(Vector3(0.10, 0.022, 0.014), glow, {"flat": true})
		k.pop()
		k.pop()
	# Kragen
	k.push(Vector3(0, 0.40, -0.01))
	k.lathe([Vector2(0.17, -0.03), Vector2(0.155, 0.045), Vector2(0.115, 0.055)], [Pal.SLATE_DARK, Pal.GOLD], {"n": 10, "sz": 0.82})
	k.pop()
	at(k, &"head")
	k.push(Vector3(0, -0.01, 0))
	k.cyl(0.06, 0.055, 0.10, Pal.GRAPHITE, {"n": 8, "c": 0.0})
	k.pop()
	k.push(Vector3(0, 0.145, 0.0))
	k.box(Vector3(0.20, 0.22, 0.24), Pal.SLATE, {"tw": 0.86, "td": 0.9, "c": 0.045})
	k.pop()
	# Gesicht: Wangen, Kinn, Visier
	k.push(Vector3(0, 0.085, 0.115))
	k.box(Vector3(0.155, 0.13, 0.06), Pal.SLATE_LIGHT, {"tw": 1.12, "c": 0.02})
	if k.near:
		k.push(Vector3(0, -0.025, 0.031))
		k.box(Vector3(0.07, 0.02, 0.01), Pal.GRAPHITE, {"flat": true})
		k.pop()
		k.push(Vector3(0, 0.025, 0.036))
		k.box(Vector3(0.03, 0.06, 0.03), Pal.SLATE, {"tw": 0.6, "td": 0.5, "c": 0.006})
		k.pop()
	k.pop()
	k.push(Vector3(0, 0.168, 0.118))
	k.box(Vector3(0.215, 0.062, 0.05), Pal.BLACK, {"c": 0.014})
	k.push(Vector3(0, 0, 0.022))
	k.box(Vector3(0.175, 0.026 if k.near else 0.036, 0.02), glow, {"flat": true})
	k.pop()
	k.pop()
	k.push(Vector3(0, 0.218, 0.10), Vector3(0.18, 0, 0))
	k.box(Vector3(0.21, 0.04, 0.10), Pal.SLATE_LIGHT, {"c": 0.014})
	k.pop()
	# Kamm
	for i in 3:
		var x := (i - 1) * 0.062
		k.push(Vector3(x, 0.275 - absf(x) * 0.3, -0.055), Vector3(-0.10, 0, -x * 1.6))
		k.box(Vector3(0.058, 0.085 if i == 1 else 0.06, 0.27 if i == 1 else 0.24), Pal.SLATE if i != 1 else Pal.SLATE_LIGHT, {"td": 0.72, "tw": 0.6, "oz": -0.06, "c": 0.016})
		k.pop()
	# Hörscheiben mit Antennen
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.112, 0.155, -0.015), Vector3(0, 0, PI / 2))
		k.cyl(0.062, 0.062, 0.045, Pal.SLATE_DARK, {"n": 9, "c": 0.012})
		k.pop()
		for j in 2:
			k.push(Vector3(s * 0.135, 0.17, -0.05), Vector3(-0.95 + j * 0.42, 0, s * -0.16))
			k.box(Vector3(0.018, 0.22 - j * 0.05, 0.034), Pal.SLATE_LIGHT, {"tw": 0.6, "td": 0.5, "c": 0.0} if j == 0 else {"tw": 0.6, "td": 0.5, "c": 0.0})
			k.pop()
	# Arme
	for n: StringName in [&"L", &"R"]:
		var sd := 1.0 if n == &"L" else -1.0
		at(k, StringName("arm" + n))
		k.push(Vector3(sd * 0.012, 0.015, 0))
		k.box(Vector3(0.155, 0.15, 0.20), Pal.SLATE_LIGHT, {"tw": 0.78, "td": 0.84, "c": 0.035})
		k.pop()
		k.push(Vector3(0, -0.13, 0))
		k.box(Vector3(0.092, 0.18, 0.105), Pal.GRAPHITE, {"c": 0.02})
		k.pop()
		at(k, StringName("fore" + n))
		k.push(Vector3(0, -0.09, 0))
		k.box(Vector3(0.115, 0.20, 0.125), Pal.SLATE, {"tw": 0.86, "c": 0.026})
		k.pop()
		k.push(Vector3(0, -0.225, 0.005))
		k.box(Vector3(0.082, 0.085, 0.10), Pal.GRAPHITE, {"c": 0.02})
		k.pop()
		if n == &"L":
			# Kapselwerfer am Unterarm
			k.push(Vector3(0.065, -0.08, 0.0))
			k.box(Vector3(0.05, 0.13, 0.09), Pal.GOLD, {"c": 0.014})
			k.push(Vector3(0.027, 0, 0), Vector3(0, PI / 2, 0))
			k.decal(Kit.ngon(0.026, 8), glow, 0.002)
			k.pop()
			k.pop()
	# Umhang: drei Bahnen, unten Goldsaum
	for i in 3:
		at(k, StringName("cape%d" % (i + 1)))
		var w0 := 0.36 + i * 0.05
		var w1 := 0.41 + i * 0.05
		var h := 0.29 if i == 0 else 0.27
		var pts := []
		for q in 2:
			var w := w0 if q == 0 else w1
			var y := 0.0 if q == 0 else -h
			var ring_ := PackedVector3Array()
			var cols_n := 5
			for j in cols_n:
				var t := float(j) / (cols_n - 1) - 0.5
				ring_.append(Vector3(t * w, y, -0.02 - (0.25 - t * t) * 0.16 + (0.012 if j % 2 == 0 else -0.012)))
			for j in range(cols_n - 1, -1, -1):
				var t := float(j) / (cols_n - 1) - 0.5
				ring_.append(Vector3(t * w, y, 0.004 - (0.25 - t * t) * 0.16 + (0.012 if j % 2 == 0 else -0.012)))
			pts.append(ring_)
		if i == 2:
			var mid := PackedVector3Array()
			for j in pts[0].size():
				mid.append(pts[0][j].lerp(pts[1][j], 0.80))
			k.loft([pts[0], mid, pts[1]], [Pal.CAPE, Pal.GOLD], Pal.CAPE_DARK, Pal.GOLD)
		else:
			k.loft(pts, [Pal.CAPE], Pal.CAPE_DARK, Pal.CAPE_DARK)


func _pose(r: Rig, s: RigState) -> void:
	Parts.biped(r, s, 0.72, 0.045)
	var go := clampf(s.speed, 0.0, 1.3)
	r.rot[r.seg(&"torso")] = Vector3(0.05 * go, -sin(s.stride) * 0.12 * go + s.aim * 0.4, 0)
	r.rot[r.seg(&"head")] = Vector3(-0.03 * go, s.aim * 0.5 + sin(s.t * 0.6) * 0.22 * (1.0 - minf(go, 1.0)), 0)
	var throw := s.ability_wave()
	for sd: int in [1, -1]:
		var n := "L" if sd > 0 else "R"
		var sw := sin(s.stride) * 0.75 * go * sd
		r.rot[r.seg(StringName("arm" + n))] = Vector3(sw + sin(s.t * 1.6) * 0.02, 0, 0)
		r.rot[r.seg(StringName("fore" + n))] = Vector3(-0.25 - 0.45 * go, 0, 0)
	if throw > 0.0:
		r.rot[r.seg(&"armL")] = Vector3(-1.7 * throw, 0, 0.2 * throw)
		r.rot[r.seg(&"foreL")] = Vector3(-0.2, 0, 0)
	var blow := 0.34 * go + 0.03
	for i in 3:
		r.rot[r.seg(StringName("cape%d" % (i + 1)))] = Vector3(blow + sin(s.t * 2.4 - i * 0.9) * (0.035 + 0.06 * go), clampf(-s.turn * 0.05, -0.25, 0.25), sin(s.stride - i * 0.6) * 0.05 * go)
