extends ArcModel
## Bloom – Solaris, Verstärkerin. Pummelige Knolle auf kurzen Beinen; auf dem Rücken ein großer rosa Blütenkelch,
## der sich mit der Ladung öffnet und die anderen aufblühen lässt.
## Erkennungsteil klein: die rosa Blüte.


func _segments() -> void:
	segment(&"hips", &"root", Vector3(0, 0.30, 0))
	segment(&"thighL", &"hips", Vector3(0.14, 0.0, 0))
	segment(&"shinL", &"thighL", Vector3(0.01, -0.12, 0.01))
	segment(&"thighR", &"hips", Vector3(-0.14, 0.0, 0))
	segment(&"shinR", &"thighR", Vector3(-0.01, -0.12, 0.01))
	segment(&"torso", &"hips", Vector3(0, 0.02, 0))
	segment(&"cup", &"torso", Vector3(0, 0.42, -0.12), Vector3(-0.30, 0, 0))
	for i in 6:
		segment(StringName("petal%d" % i), &"cup", Vector3(sin(TAU * i / 6.0) * 0.08, 0.05, cos(TAU * i / 6.0) * 0.08), Vector3(0, TAU * i / 6.0, 0))
	segment(&"armL", &"torso", Vector3(0.29, 0.22, 0.04), Vector3(-0.35, 0, 0.35))
	segment(&"armR", &"torso", Vector3(-0.29, 0.22, 0.04), Vector3(-0.95, 0, -0.15))
	muzzle = [&"armR", Vector3(-0.02, -0.34, 0)]
	kick = 0.14
	portrait = {"at": Vector3(0, 0.74, 0.0), "dist": 2.6, "yaw": -0.42, "pitch": 0.14}


func _build(k: Kit) -> void:
	for n: StringName in [&"L", &"R"]:
		at(k, StringName("thigh" + n))
		k.push(Vector3(0, -0.04, 0))
		k.ball(Vector3(0.095, 0.10, 0.10), Pal.BARK, {"n": 8, "m": 5})
		k.pop()
		at(k, StringName("shin" + n))
		k.push(Vector3(0, -0.075, 0.03))
		k.lathe([Vector2(0.125, -0.10), Vector2(0.13, -0.03), Vector2(0.08, 0.06)], [Pal.LEAF_DARK, Pal.LEAF], {"n": 9, "sz": 1.25, "bottom": Pal.BARK_DARK})
		k.pop()
	at(k, &"torso")
	# Knolle: unten Holz, oben Creme-rosa Schalen
	k.lathe([Vector2(0.13, -0.10), Vector2(0.27, 0.0), Vector2(0.325, 0.16), Vector2(0.30, 0.32), Vector2(0.20, 0.44), Vector2(0.08, 0.49)],
		[Pal.WOOD, Pal.WOOD_LIGHT, Pal.WOOD_LIGHT, Pal.WOOD_LIGHT, Pal.PINK], {"n": 12, "bottom": Pal.BARK, "top": Pal.PINK_DARK})
	# Schalenblätter unten herum
	k.around(6 if k.near else 5, func(i: int) -> void:
		k.push(Vector3(0, -0.07, 0.18), Vector3(0.62, 0, 0))
		k.leaf(0.29, 0.24, Pal.LEAF if i % 2 == 0 else Pal.LEAF_DARK, {"bend": -0.85, "rows": 4})
		k.pop(), 0.52)
	# freundliches Gesicht
	k.push(Vector3(0, 0.27, 0.285), Vector3(-0.20, 0, 0))
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.095, 0, 0.0), Vector3(0, s * 0.28, 0))
		Parts.eye(k, 0.046 if k.near else 0.06, Pal.EYE_SOL, Pal.BARK_DARK)
		k.pop()
		if k.near:
			k.push(Vector3(s * 0.165, -0.065, -0.012), Vector3(0, s * 0.55, 0))
			k.decal(Kit.ngon(0.028, 8), Pal.PINK, 0.012)
			k.pop()
	if k.near:
		k.push(Vector3(0, -0.055, 0.016))
		k.box(Vector3(0.06, 0.018, 0.02), Pal.BARK_DARK, {"c": 0.006})
		k.pop()
	k.pop()
	# Kelch: Fruchtknoten mit Pollenkern
	at(k, &"cup")
	k.lathe([Vector2(0.09, -0.08), Vector2(0.15, 0.0), Vector2(0.12, 0.08)], [Pal.LEAF_DARK, Pal.LEAF], {"n": 9})
	k.push(Vector3(0, 0.15, 0))
	k.ball(Vector3(0.10, 0.12, 0.10), Pal.glow("ffe98a", Pal.G.CHARGE), {"n": 9, "m": 6})
	k.pop()
	if k.near:
		k.around(5, func(_i: int) -> void:
			k.tube([Vector3(0.05, 0.12, 0), Vector3(0.09, 0.30, 0), Vector3(0.13, 0.38, 0)], [0.010], [Pal.CREAM], {"n": 4})
			k.push(Vector3(0.135, 0.39, 0))
			k.ball(Vector3.ONE * 0.022, Pal.GOLD, {"n": 6, "m": 4})
			k.pop())
	var f := 1.0 if k.near else 1.18
	for i in 6:
		at(k, StringName("petal%d" % i))
		k.leaf(0.50 * f, 0.33 * f, Pal.PINK if i % 2 == 0 else Pal.light(Pal.PINK, 0.22), {"bend": 0.55, "fold": 0.26, "rows": 5, "tip": 0.85, "back": Pal.mix(Pal.PINK, Pal.PINK_DARK, 0.45), "rib": Pal.light(Pal.PINK, 0.5)})
	# Arme
	at(k, &"armL")
	k.tube([Vector3.ZERO, Vector3(0.03, -0.10, 0), Vector3(0.02, -0.21, 0.0)], [0.062, 0.054, 0.046], [Pal.BARK, Pal.WOOD], {"n": 6})
	k.push(Vector3(0.02, -0.25, 0))
	k.ball(Vector3.ONE * 0.068, Pal.LEAF, {"n": 8, "m": 5})
	k.pop()
	at(k, &"armR")
	k.tube([Vector3.ZERO, Vector3(-0.03, -0.09, 0), Vector3(-0.02, -0.17, 0.0)], [0.062, 0.056, 0.05], [Pal.BARK, Pal.WOOD], {"n": 6})
	k.push(Vector3(-0.02, -0.25, 0))
	k.lathe([Vector2(0.105, -0.11), Vector2(0.115, -0.03), Vector2(0.09, 0.07), Vector2(0.055, 0.10)], [Pal.PINK_DARK, Pal.PINK, Pal.LEAF], {"n": 9, "bottom": Pal.BARK_DARK})
	k.pop()


func _pose(r: Rig, s: RigState) -> void:
	Parts.biped(r, s, 0.6, 0.055)
	var w := s.ability_wave()
	var hit := s.recoil(6.0) * 1.6
	var breathe := sin(s.t * 1.8) * 0.012
	r.scl[r.seg(&"torso")] = Vector3(1.0 + breathe + 0.05 * w, 1.0 - breathe + 0.03 * w, 1.0 + breathe + 0.05 * w)
	r.rot[r.seg(&"torso")] = Vector3(0.02 - 0.10 * hit, s.aim * 0.5 + sin(s.t * 0.7) * 0.10 * (1.0 - s.aiming), sin(s.stride) * 0.10 * s.speed)
	r.rot[r.seg(&"cup")] = Vector3(0.06 * sin(s.t * 1.3), 0, 0.05 * sin(s.t * 1.0))
	var open := (0.16 if r.tier == Kit.NEAR else 0.42) + 0.55 * s.charge + 0.45 * w
	for i in 6:
		r.rot[r.seg(StringName("petal%d" % i))] = Vector3(open + sin(s.t * 1.7 + i) * 0.03, 0, 0)
	r.rot[r.seg(&"armL")] = Vector3(sin(s.stride) * 0.4 * s.speed - 1.6 * w, 0, 0.6 * w)
	r.rot[r.seg(&"armR")] = Vector3(0.45 * (1.0 - s.aiming) - sin(s.stride) * 0.3 * s.speed - 0.35 * s.windup + 0.35 * hit, s.aim, 0)
