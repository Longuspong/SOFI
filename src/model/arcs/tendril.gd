extends ArcModel
## Tendril – Solaris, Frontliner. Rankenjäger: schlanker Holzleib, der auf Ranken kriecht; aus dem Rücken quellen
## dicke grüne Tentakel mit korallenroten Spitzen, der rechte Arm endet in einem Dornenhaken.
## Erkennungsteil klein: der Tentakelschopf.

const LEN := 3


func _segments() -> void:
	segment(&"body", &"root", Vector3(0, 0.44, 0))
	for i in 6:
		segment(StringName("foot%d" % i), &"body", Vector3(sin(TAU * i / 6.0) * 0.10, -0.06, cos(TAU * i / 6.0) * 0.10), Vector3(0, TAU * i / 6.0, 0))
	segment(&"torso", &"body", Vector3(0, 0.05, 0), Vector3(0.10, 0, 0))
	segment(&"head", &"torso", Vector3(0, 0.62, 0.08), Vector3(-0.06, 0, 0))
	for i in 5:
		segment(StringName("vine%d" % i), &"torso", Vector3((i - 2) * 0.09, 0.52, -0.14), Vector3(-0.35, 0, -(i - 2) * 0.36))
	segment(&"armL", &"torso", Vector3(0.25, 0.46, 0.02), Vector3(-0.3, 0, 0.35))
	segment(&"armR", &"torso", Vector3(-0.25, 0.46, 0.02), Vector3(-0.35, 0, -0.35))
	segment(&"whip", &"armR", Vector3(-0.03, -0.30, 0.06), Vector3(-0.75, 0, 0.25))
	segment(&"hook", &"whip", Vector3(0, -0.24, 0.04))
	muzzle = [&"whip", Vector3(0, -0.20, 0.03)]
	blades = [[&"whip", Vector3(0, 0.0, 0.0), Vector3(0, -0.42, 0.06), -1]]
	portrait = {"at": Vector3(0, 1.10, 0.0), "dist": 2.6, "yaw": -0.5, "pitch": 0.10}


func _build(k: Kit) -> void:
	at(k, &"body")
	k.lathe([Vector2(0.0, -0.20), Vector2(0.12, -0.12), Vector2(0.19, 0.0), Vector2(0.15, 0.10)], [Pal.BARK_DARK, Pal.BARK, Pal.BARK], {"n": 9})
	for i in 6:
		at(k, StringName("foot%d" % i))
		var g := Pal.LEAF_DARK if i % 2 == 0 else Pal.LEAF
		k.tube([Vector3(0, 0, 0), Vector3(0, 0.02, 0.17), Vector3(0, -0.18, 0.33), Vector3(0, -0.345, 0.40), Vector3(0, -0.33, 0.53), Vector3(0, -0.25, 0.55)],
			[0.075, 0.078, 0.066, 0.052, 0.034, 0.012], [g, g, g, g, Pal.CORAL], {"n": 6})
	at(k, &"torso")
	k.lathe([Vector2(0.12, 0.0), Vector2(0.17, 0.10), Vector2(0.235, 0.32), Vector2(0.225, 0.46), Vector2(0.12, 0.56)], [Pal.WOOD, Pal.WOOD, Pal.WOOD_LIGHT, Pal.WOOD], {"n": 10, "sz": 0.86})
	# Blattpanzer auf der Brust
	for i in 3 if k.near else 1:
		k.push(Vector3((i - 1) * 0.12 if k.near else 0.0, 0.17, 0.185), Vector3(-0.22, (i - 1) * 0.5 if k.near else 0.0, 0))
		k.leaf(0.34, 0.17 if k.near else 0.30, Pal.LEAF if i == 1 or not k.near else Pal.LEAF_DARK, {"bend": 0.25, "rows": 4})
		k.pop()
	if k.near:
		k.push(Vector3(0, 0.06, 0))
		k.torus(0.155, 0.028, Pal.BARK_DARK, {"n": 10, "m": 5})
		k.pop()
	# Köcher am Rücken
	k.push(Vector3(0, 0.42, -0.16), Vector3(-0.35, 0, 0))
	k.lathe([Vector2(0.09, -0.20), Vector2(0.15, -0.02), Vector2(0.17, 0.12)], [Pal.BARK, Pal.BARK_DARK], {"n": 9, "sx": 1.35})
	k.pop()
	at(k, &"head")
	k.lathe([Vector2(0.06, -0.08), Vector2(0.135, 0.0), Vector2(0.155, 0.10), Vector2(0.12, 0.20), Vector2(0.03, 0.27)], [Pal.WOOD, Pal.WOOD_LIGHT, Pal.BARK, Pal.BARK], {"n": 9})
	k.push(Vector3(0, 0.055, 0.115))
	k.box(Vector3(0.21, 0.075, 0.07), Pal.BARK_DARK, {"c": 0.02})
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.055, 0.0, 0.037), Vector3(0, 0, s * 0.28))
		k.box(Vector3(0.07, 0.036, 0.02), Pal.EYE_SOL, {"flat": true})
		k.pop()
	k.pop()
	k.push(Vector3(0, 0.17, 0.09), Vector3(0.55, 0, 0))
	k.leaf(0.20, 0.13, Pal.LEAF_LIGHT, {"bend": -0.9, "rows": 3})
	k.pop()
	# Tentakel
	for i in 5:
		at(k, StringName("vine%d" % i))
		var side := float(i - 2)
		var h := 0.74 - absf(side) * 0.08
		var r0 := 0.062 if k.near else 0.078
		var g := Pal.LEAF if i % 2 == 0 else Pal.LEAF_DARK
		var path := []
		var rad := []
		var steps := 7 if k.near else 5
		for j in steps + 1:
			var t := float(j) / steps
			path.append(Vector3(sin(t * 2.6) * 0.10 * (side if side != 0.0 else 0.6), t * h, -0.05 - sin(t * PI * 0.9) * 0.18 + pow(t, 3.0) * 0.34))
			rad.append(lerpf(r0, r0 * 0.34, t))
		var cols := []
		for j in steps:
			cols.append(Pal.CORAL if j >= steps - 2 else g)
		k.tube(path, rad, cols, {"n": 7})
		if k.near:
			for j in range(1, 5):
				k.push(path[j] + Vector3(0, 0, rad[j] * 0.8), Vector3(0.9, 0, 0))
				k.cyl(0.018, 0.0, 0.06, Pal.CREAM, {"n": 5, "c": 0.0})
				k.pop()
	# linker Arm: Blattklinge
	at(k, &"armL")
	k.tube([Vector3(-0.04, 0.03, 0), Vector3(0.03, -0.05, 0.01), Vector3(0.05, -0.27, 0.07)], [0.068, 0.062, 0.050], [Pal.BARK, Pal.WOOD], {"n": 6})
	k.push(Vector3(0.05, -0.25, 0.09), Vector3(1.9, 0.0, 0.0))
	k.leaf(0.36, 0.13, Pal.LEAF_LIGHT, {"bend": -0.35, "rows": 4})
	k.pop()
	# rechter Arm: Ranke und Haken
	at(k, &"armR")
	k.tube([Vector3(0.04, 0.03, 0), Vector3(-0.02, -0.06, 0.01), Vector3(-0.03, -0.30, 0.06)], [0.072, 0.068, 0.060], [Pal.BARK, Pal.WOOD], {"n": 6})
	k.push(Vector3(-0.03, -0.26, 0.05), Vector3(-0.2, 0, 0))
	k.torus(0.075, 0.032, Pal.LEAF, {"n": 10, "m": 5})
	k.pop()
	at(k, &"whip")
	k.tube([Vector3.ZERO, Vector3(0.03, -0.12, 0.03), Vector3(0, -0.24, 0.04)], [0.044, 0.040, 0.036], [Pal.LEAF], {"n": 6})
	at(k, &"hook")
	var f := 1.0 if k.near else 1.35
	k.push(Vector3.ZERO, Vector3.ZERO, Vector3.ONE * f)
	k.ball(Vector3.ONE * 0.062, Pal.LEAF_DARK, {"n": 7, "m": 5})
	for i in 3:
		k.push(Vector3.ZERO, Vector3(0, TAU * i / 3.0, 0))
		k.tube([Vector3(0, -0.02, 0.03), Vector3(0, -0.10, 0.11), Vector3(0, -0.22, 0.09), Vector3(0, -0.27, 0.01)], [0.036, 0.034, 0.022, 0.0], [Pal.CORAL], {"n": 5})
		k.pop()
	k.pop()


func _pose(r: Rig, s: RigState) -> void:
	var go := clampf(s.speed, 0.0, 1.4)
	for i in 6:
		var p := s.stride + i * PI + (i / 2) * 0.7
		r.rot[r.seg(StringName("foot%d" % i))] = Vector3(-0.30 * maxf(0.0, sin(p)) * go + sin(s.t * 1.2 + i) * 0.03, cos(p) * 0.26 * go, 0)
	r.pos[r.seg(&"body")] = Vector3(0, 0.02 + sin(s.t * 1.7) * 0.015 + absf(sin(s.stride)) * 0.025 * go, 0)
	r.rot[r.seg(&"body")] = Vector3(0.12 * go, 0, 0)
	# Peitschenhieb: weit über die Schulter ausholen, dann schnellt die Ranke zum Ziel (Kampfbild)
	var k := s.strike
	var p := s.sweep
	var w := s.ability_wave()
	r.rot[r.seg(&"torso")] = Vector3(sin(s.t * 1.3) * 0.02 + lerpf(-0.16, 0.30, p) * k - 0.22 * w, s.aim * 0.5 + lerpf(-0.75, 0.60, p) * k, sin(s.stride) * 0.06 * go)
	r.rot[r.seg(&"head")] = Vector3(0, s.aim * 0.4 - lerpf(-0.55, 0.45, p) * k + sin(s.t * 0.8) * 0.16 * (1.0 - s.aiming), 0)
	r.pos[r.seg(&"body")].z += lerpf(-0.10, 0.22, p) * k - 0.12 * w
	for i in 5:
		var q := sin(s.t * 1.6 + i * 1.3)
		r.rot[r.seg(StringName("vine%d" % i))] = Vector3(q * 0.09 - 0.25 * go + 0.55 * w - lerpf(-0.35, 0.45, p) * k, 0, cos(s.t * 1.2 + i * 0.9) * 0.07 - (i - 2) * 0.14 * w)
	r.rot[r.seg(&"armL")] = Vector3(sin(s.stride) * 0.35 * go - 0.15 * s.aiming + lerpf(-0.5, 0.6, p) * k, 0, 0)
	r.rot[r.seg(&"armR")] = Vector3(-sin(s.stride) * 0.25 * go - 1.1 * w, 0, 0).lerp(Vector3(lerpf(1.10, -1.35, p), 0, lerpf(-0.75, 0.15, p)), k)
	r.rot[r.seg(&"whip")] = Vector3(0.55 * w + sin(s.t * 1.8) * 0.08, 0, 0).lerp(Vector3(lerpf(-0.8, 0.85, p), 0, 0), k)
