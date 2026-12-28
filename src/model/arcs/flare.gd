extends ArcModel
## Flare – Solaris, Kettenblitz. Schwebende Knospe mit einem breiten Spulenkranz um die Schultern;
## die Spulen leuchten auf, wenn sich Strom sammelt.
## Erkennungsteil klein: der türkisfarbene Ring mit gelben Leuchtknoten.


func _segments() -> void:
	segment(&"body", &"root", Vector3(0, 0.62, 0))
	segment(&"coil", &"body", Vector3(0, 0.20, 0))
	segment(&"head", &"body", Vector3(0, 0.30, 0.02))
	segment(&"tail", &"body", Vector3(0, -0.14, 0))
	segment(&"armL", &"body", Vector3(0.19, 0.08, 0.08), Vector3(-0.8, 0, 0.35))
	segment(&"armR", &"body", Vector3(-0.19, 0.08, 0.08), Vector3(-1.1, 0, -0.20))
	muzzle = [&"armR", Vector3(-0.02, -0.40, 0)]
	kick = 0.12
	portrait = {"at": Vector3(0, 0.86, 0), "dist": 2.5, "yaw": 0.45, "pitch": 0.16}


func _build(k: Kit) -> void:
	at(k, &"body")
	k.lathe([Vector2(0.10, -0.17), Vector2(0.20, -0.06), Vector2(0.225, 0.08), Vector2(0.18, 0.22), Vector2(0.10, 0.29)], [Pal.LEAF_DARK, Pal.CREAM, Pal.CREAM, Pal.CREAM_DARK], {"n": 10})
	# Kelchblätter um die Knospe
	k.around(6 if k.near else 5, func(i: int) -> void:
		k.push(Vector3(0, -0.17, 0.10), Vector3(0.42, 0, 0))
		k.leaf(0.36, 0.20, Pal.TEAL if i % 2 == 0 else Pal.LEAF, {"bend": -0.75, "rows": 4})
		k.pop(), 0.52)
	k.push(Vector3(0, 0.05, 0.222))
	k.push(Vector3(0, 0, 0), Vector3(PI / 2, 0, 0))
	k.lathe([Vector2(0.062, 0.0), Vector2(0.045, 0.03), Vector2(0, 0.045)], [Pal.glow("ffe066", Pal.G.CHARGE)], {"n": 8, "bottom": Pal.GOLD})
	k.pop()
	k.pop()
	# Wurzelspitze unten, darunter ein Leuchtring
	at(k, &"tail")
	k.tube([Vector3.ZERO, Vector3(0.0, -0.14, 0.0), Vector3(0.02, -0.26, -0.03), Vector3(0.0, -0.36, -0.08)], [0.095, 0.062, 0.034, 0.0], [Pal.BARK, Pal.BARK, Pal.BARK_DARK], {"n": 7})
	if k.near:
		for s: float in [-1.0, 1.0]:
			k.tube([Vector3(s * 0.05, -0.04, 0), Vector3(s * 0.12, -0.16, -0.02), Vector3(s * 0.10, -0.28, -0.07)], [0.034, 0.022, 0.0], [Pal.BARK], {"n": 5})
	k.push(Vector3(0, -0.30, 0))
	k.torus(0.17, 0.016 if k.near else 0.026, Pal.glow("7ff0e4"), {"n": 14, "m": 4})
	k.pop()
	# Spulenkranz
	at(k, &"coil")
	var f := 1.0 if k.near else 1.08
	k.push(Vector3.ZERO, Vector3.ZERO, Vector3.ONE * f)
	k.torus(0.42, 0.052, Pal.TEAL, {"n": 18, "m": 6})
	k.around(6, func(i: int) -> void:
		k.push(Vector3(0.42, 0, 0), Vector3(PI / 2, 0, 0))
		k.cyl(0.082, 0.082, 0.13, Pal.GOLD, {"n": 9, "c": 0.02})
		k.pop()
		k.push(Vector3(0.42, 0.085, 0))
		k.ball(Vector3.ONE * (0.046 if k.near else 0.062), Pal.step("fff07a", i), {"n": 8, "m": 5})
		k.pop()
		if k.near:
			for j in 3:
				k.push(Vector3(cos(0.26 + j * 0.17) * 0.42, 0, -sin(0.26 + j * 0.17) * 0.42), Vector3(PI / 2, 0.26 + j * 0.17, 0))
				k.cyl(0.062, 0.062, 0.022, Pal.CREAM, {"n": 8, "c": 0.0})
				k.pop())
	for i in 3:
		var a := TAU * i / 3.0 + PI / 2
		k.tube([Vector3(cos(a) * 0.15, -0.04, sin(a) * 0.15), Vector3(cos(a) * 0.40, 0, sin(a) * 0.40)], [0.026], [Pal.BARK], {"n": 5})
	k.pop()
	at(k, &"head")
	k.lathe([Vector2(0.07, -0.03), Vector2(0.125, 0.04), Vector2(0.135, 0.12), Vector2(0.09, 0.20), Vector2(0.0, 0.23)], [Pal.CREAM_DARK, Pal.CREAM, Pal.CREAM, Pal.TEAL], {"n": 10})
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.052, 0.085, 0.112), Vector3(-0.05, s * 0.32, 0))
		Parts.eye(k, 0.032 if k.near else 0.042, Pal.EYE_CYAN, Pal.BARK_DARK)
		k.pop()
		k.tube([Vector3(s * 0.04, 0.20, 0), Vector3(s * 0.09, 0.32, -0.02), Vector3(s * 0.15, 0.38, 0.0)], [0.016 if k.near else 0.024, 0.012 if k.near else 0.02], [Pal.LEAF_DARK], {"n": 5})
		k.push(Vector3(s * 0.155, 0.39, 0.0))
		k.ball(Vector3.ONE * (0.034 if k.near else 0.046), Pal.glow("fff07a", Pal.G.CHARGE), {"n": 7, "m": 5})
		k.pop()
	# Arme
	at(k, &"armL")
	k.tube([Vector3.ZERO, Vector3(0.03, -0.12, 0), Vector3(0.02, -0.25, 0.0)], [0.045, 0.040, 0.034], [Pal.BARK, Pal.WOOD], {"n": 6})
	k.push(Vector3(0.02, -0.28, 0))
	k.ball(Vector3.ONE * 0.052, Pal.TEAL, {"n": 7, "m": 5})
	k.pop()
	at(k, &"armR")
	k.tube([Vector3.ZERO, Vector3(-0.03, -0.12, 0), Vector3(-0.02, -0.24, 0.0)], [0.045, 0.042, 0.040], [Pal.BARK, Pal.WOOD], {"n": 6})
	k.push(Vector3(-0.02, -0.28, 0))
	k.lathe([Vector2(0.045, -0.06), Vector2(0.072, -0.02), Vector2(0.062, 0.06)], [Pal.GOLD, Pal.TEAL], {"n": 8, "bottom": Pal.glow("fff07a")})
	for s: float in [-1.0, 1.0]:
		k.tube([Vector3(s * 0.05, -0.03, 0), Vector3(s * 0.075, -0.11, 0), Vector3(s * 0.03, -0.17, 0)], [0.017 if k.near else 0.024, 0.014 if k.near else 0.02, 0.004], [Pal.GRAPHITE], {"n": 5})
	k.pop()


func _pose(r: Rig, s: RigState) -> void:
	var w := s.ability_wave()
	var hit := s.recoil(8.0) * 1.7
	Parts.hover(r, s, &"body", 0.045, 0.22)
	r.pos[r.seg(&"body")].y += 0.12 * w
	r.rot[r.seg(&"body")].x -= 0.10 * hit
	r.rot[r.seg(&"coil")] = Vector3(sin(s.t * 1.4) * 0.06 - 0.10 * s.lean(), s.t * 0.5 + 6.0 * w, cos(s.t * 1.1) * 0.06)
	r.scl[r.seg(&"coil")] = Vector3.ONE * (1.0 + 0.10 * w)
	r.rot[r.seg(&"head")] = Vector3(0, s.aim * 0.8 + sin(s.t * 0.8) * 0.25 * (1.0 - s.aiming), 0)
	r.rot[r.seg(&"tail")] = Vector3(-0.35 * s.lean() + sin(s.t * 1.9) * 0.10, 0, sin(s.t * 1.5) * 0.12)
	r.rot[r.seg(&"armL")] = Vector3(sin(s.t * 1.6) * 0.10 - 1.1 * w, 0, 0.6 * w)
	r.rot[r.seg(&"armR")] = Vector3(0.45 * (1.0 - s.aiming) + 0.30 * s.windup - 0.35 * hit - 0.9 * w, s.aim, 0)
