extends ArcModel
## Chlora – Solaris, Heilerin. Fächerkopf: runder Kopf mit einem einzigen großen Auge, dahinter ein Rad aus
## sieben Blättern; knubbelige Beine, am rechten Arm die Samenkanone.
## Erkennungsteil klein: Blattfächer hinter weißer Kugel.


func _segments() -> void:
	segment(&"hips", &"root", Vector3(0, 0.36, 0))
	segment(&"thighL", &"hips", Vector3(0.13, -0.02, 0))
	segment(&"shinL", &"thighL", Vector3(0.0, -0.14, 0.01))
	segment(&"thighR", &"hips", Vector3(-0.13, -0.02, 0))
	segment(&"shinR", &"thighR", Vector3(0.0, -0.14, 0.01))
	segment(&"torso", &"hips", Vector3(0, 0.06, 0))
	segment(&"head", &"torso", Vector3(0, 0.42, 0.02))
	segment(&"fan", &"torso", Vector3(0, 0.40, -0.13), Vector3(-0.16, 0, 0))
	segment(&"armL", &"torso", Vector3(0.25, 0.27, 0.02), Vector3(-0.25, 0, 0.30))
	segment(&"armR", &"torso", Vector3(-0.25, 0.27, 0.02), Vector3(-0.9, 0, -0.18))
	muzzle = [&"armR", Vector3(-0.02, -0.40, 0)]
	kick = 0.10
	portrait = {"at": Vector3(0, 0.94, 0.0), "dist": 2.5, "yaw": 0.42, "pitch": 0.08}


func _build(k: Kit) -> void:
	at(k, &"hips")
	k.ball(Vector3(0.18, 0.11, 0.15), Pal.LEAF_DARK, {"n": 9, "m": 5})
	for n: StringName in [&"L", &"R"]:
		at(k, StringName("thigh" + n))
		k.push(Vector3(0, -0.05, 0))
		k.ball(Vector3(0.10, 0.115, 0.105), Pal.CREAM, {"n": 8, "m": 5})
		k.pop()
		at(k, StringName("shin" + n))
		k.push(Vector3(0, -0.085, 0.02))
		k.lathe([Vector2(0.13, -0.10), Vector2(0.14, -0.04), Vector2(0.10, 0.04), Vector2(0.07, 0.10)], [Pal.LEAF, Pal.LEAF, Pal.GRAPHITE], {"n": 9, "sz": 1.22, "bottom": Pal.LEAF_DARK})
		k.pop()
		if k.near:
			k.push(Vector3(0, -0.135, 0.15))
			k.ball(Vector3(0.075, 0.045, 0.05), Pal.GOLD, {"n": 8, "m": 4})
			k.pop()
	at(k, &"torso")
	k.lathe([Vector2(0.15, 0.0), Vector2(0.215, 0.10), Vector2(0.21, 0.24), Vector2(0.13, 0.36)], [Pal.CREAM_DARK, Pal.CREAM, Pal.CREAM], {"n": 10})
	# Brustplatte mit Blüte
	k.push(Vector3(0, 0.18, 0.195), Vector3(-0.10, 0, 0))
	k.plate(Kit.chamfer_rect(0.20, 0.19, 0.06), 0.05, Pal.LEAF, {"c": 0.016})
	if k.near:
		k.push(Vector3(0, 0, 0.03))
		for i in 6:
			var a := TAU * i / 6.0
			k.push(Vector3(cos(a) * 0.045, sin(a) * 0.045, 0))
			k.decal(Kit.ngon(0.026, 7), Pal.GOLD, 0.0)
			k.pop()
		k.decal(Kit.ngon(0.03, 8), Pal.glow("a6f27c", Pal.G.CHARGE), 0.004)
		k.pop()
	else:
		k.push(Vector3(0, 0, 0.028))
		k.decal(Kit.ngon(0.06, 8), Pal.glow("d8ff9a", Pal.G.CHARGE), 0.004)
		k.pop()
	k.pop()
	at(k, &"head")
	k.push(Vector3(0, 0.13, 0.02))
	k.ball(Vector3(0.205, 0.195, 0.195), Pal.WHITE, {"n": 12, "m": 8})
	k.push(Vector3(0, 0.0, 0.165))
	Parts.eye(k, 0.092 if k.near else 0.105, Pal.glow("b8ff8f", Pal.G.EYE), Pal.GRAPHITE)
	k.pop()
	if k.near:
		k.push(Vector3(0, -0.005, 0.252))
		k.decal(Kit.ngon(0.026, 10), Pal.LEAF_DARK, 0.0)
		k.pop()
		for s: float in [-1.0, 1.0]:
			k.push(Vector3(s * 0.195, 0.0, 0.0), Vector3(0, 0, PI / 2))
			k.cyl(0.055, 0.045, 0.035, Pal.LEAF, {"n": 9, "c": 0.01})
			k.pop()
	k.pop()
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.02, 0.30, 0.03), Vector3(0.25, 0, -s * 0.75))
		k.leaf(0.15, 0.085, Pal.LEAF_LIGHT, {"bend": 0.7, "rows": 3})
		k.pop()
	# Blattfächer
	at(k, &"fan")
	var f := 1.0 if k.near else 1.12
	k.ball(Vector3(0.10, 0.09, 0.07), Pal.BARK, {"n": 8, "m": 4})
	for i in 7:
		var a := (i - 3) * 0.47
		var l := (0.62 - absf(i - 3) * 0.045) * f
		k.push(Vector3(sin(a) * 0.05, cos(a) * 0.03, -0.012 * absf(i - 3)), Vector3(0, 0, -a))
		k.leaf(l, 0.25 * f, Pal.LEAF if i % 2 == 1 else Pal.LEAF_LIGHT, {"bend": 0.28, "fold": 0.12, "rows": 5, "rim": Pal.GOLD, "rib": Pal.LEAF_DARK})
		k.pop()
	# Arme
	for n: StringName in [&"L", &"R"]:
		var sd := 1.0 if n == &"L" else -1.0
		at(k, StringName("arm" + n))
		k.ball(Vector3.ONE * 0.085, Pal.GOLD, {"n": 9, "m": 6})
		k.tube([Vector3(0, -0.04, 0), Vector3(sd * 0.02, -0.18, 0)], [0.052, 0.046], [Pal.CREAM], {"n": 7})
		if n == &"L":
			k.push(Vector3(0.02, -0.24, 0))
			k.ball(Vector3(0.068, 0.075, 0.068), Pal.GRAPHITE, {"n": 8, "m": 5})
			for i in 3:
				k.push(Vector3(0, -0.05, 0), Vector3(0, TAU * i / 3.0, 0))
				k.tube([Vector3(0, 0, 0.04), Vector3(0, -0.06, 0.055), Vector3(0, -0.10, 0.02)], [0.02, 0.018, 0.004], [Pal.GOLD], {"n": 5})
				k.pop()
			k.pop()
		else:
			# Samenkanone: Blütenkelch als Mündung
			k.push(Vector3(-0.02, -0.29, 0))
			k.lathe([Vector2(0.115, -0.13), Vector2(0.075, -0.05), Vector2(0.075, 0.06), Vector2(0.055, 0.11)], [Pal.GOLD, Pal.LEAF, Pal.LEAF_DARK], {"n": 9, "bottom": Pal.glow("d8ff9a")})
			k.pop()


func _pose(r: Rig, s: RigState) -> void:
	Parts.biped(r, s, 0.62, 0.05)
	var w := s.ability_wave()
	var hit := s.recoil(8.0) * 1.7
	r.rot[r.seg(&"torso")] = Vector3(0.02 - 0.08 * hit, sin(s.stride) * 0.08 * s.speed, 0)
	r.rot[r.seg(&"head")] = Vector3(-0.10 * w, s.aim * 0.7 + sin(s.t * 0.9) * 0.28 * (1.0 - s.aiming), sin(s.t * 0.6) * 0.10 * (1.0 - s.aiming))
	r.rot[r.seg(&"fan")] = Vector3(0.05 * sin(s.t * 1.5) - 0.12 * s.lean(), 0, sin(s.t * 1.1) * 0.04 + sin(s.stride) * 0.06 * s.speed)
	r.scl[r.seg(&"fan")] = Vector3.ONE * (1.0 + 0.16 * w + 0.02 * sin(s.t * 1.5))
	r.rot[r.seg(&"armL")] = Vector3(sin(s.stride) * 0.4 * s.speed - 1.5 * w, 0, 0.5 * w)
	r.rot[r.seg(&"armR")] = Vector3(0.5 * (1.0 - s.aiming) - sin(s.stride) * 0.3 * s.speed + 0.25 * hit - 0.5 * w, s.aim * 0.8, 0)
