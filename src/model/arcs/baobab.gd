extends ArcModel
## Baobab – Solaris, Frontliner. Ein wandernder Baum: dicker Stamm auf Wurzeln, Moosbart und müde Augen,
## darüber eine riesige Blätterkrone. Links ein Schild aus einem einzigen Blatt.
## Erkennungsteil klein: die Blätterkrone.


func _segments() -> void:
	segment(&"body", &"root", Vector3(0, 0.0, 0))
	for i in 5:
		segment(StringName("root%d" % i), &"body", Vector3(sin(TAU * i / 5.0) * 0.24, 0.30, cos(TAU * i / 5.0) * 0.24), Vector3(0, TAU * i / 5.0, 0))
	segment(&"trunk", &"body", Vector3(0, 0.24, 0))
	segment(&"crown", &"trunk", Vector3(0, 0.78, -0.03))
	segment(&"armL", &"trunk", Vector3(0.40, 0.52, 0.02), Vector3(0, 0, 0.25))
	segment(&"shield", &"armL", Vector3(0.12, -0.24, 0.20), Vector3(0, 0.30, -0.25))
	segment(&"armR", &"trunk", Vector3(-0.40, 0.52, 0.02), Vector3(0, 0, -0.30))
	segment(&"foreR", &"armR", Vector3(-0.06, -0.26, 0.04), Vector3(-0.6, 0, 0.15))
	muzzle = [&"shield", Vector3(0, 0, 0.2)]
	blades = [[&"shield", Vector3(0.05, 0.10, 0.02), Vector3(0.34, 0.16, 0.10), -1], [&"shield", Vector3(-0.05, 0.10, 0.02), Vector3(-0.30, 0.16, 0.10), -1]]
	portrait = {"at": Vector3(0, 0.92, 0.1), "dist": 3.0, "yaw": -0.45, "pitch": 0.12}


func _build(k: Kit) -> void:
	at(k, &"body")
	k.push(Vector3(0, 0.27, 0))
	k.lathe([Vector2(0.24, -0.13), Vector2(0.38, -0.02), Vector2(0.36, 0.12)], [Pal.BARK_DARK, Pal.BARK], {"n": 11})
	k.pop()
	for i in 5:
		at(k, StringName("root%d" % i))
		Parts.root(k, 0.40, 0.29, 0.125, Pal.BARK, Pal.BARK_DARK)
		if k.near:
			k.push(Vector3(0, -0.05, 0.14), Vector3(0.7, 0.0, 0.0))
			k.leaf(0.13, 0.09, Pal.LEAF, {"bend": 0.8})
			k.pop()
	at(k, &"trunk")
	k.lathe([Vector2(0.33, 0.0), Vector2(0.36, 0.14), Vector2(0.35, 0.34), Vector2(0.41, 0.56), Vector2(0.37, 0.72), Vector2(0.24, 0.80)],
		[Pal.WOOD], {"n": 12, "side_cols": [Pal.WOOD, Pal.WOOD_LIGHT, Pal.BARK], "top": Pal.BARK_DARK})
	# Rindenring
	k.push(Vector3(0, 0.09, 0))
	k.torus(0.345, 0.045, Pal.BARK_DARK, {"n": 12, "m": 5})
	k.pop()
	# Gesicht: Astbrauen, Augen, Moosbart
	k.push(Vector3(0, 0.50, 0.33))
	k.push(Vector3(0, 0.02, 0.0))
	k.box(Vector3(0.40, 0.17, 0.12), Pal.BARK_DARK, {"tw": 0.86, "c": 0.04})
	k.pop()
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.10, 0.015, 0.055))
		Parts.eye(k, 0.045 if k.near else 0.056, Pal.EYE_SOL)
		k.pop()
		k.push(Vector3(s * 0.115, 0.105, 0.075), Vector3(0.3, 0, s * -0.22))
		k.box(Vector3(0.21, 0.055, 0.10), Pal.LEAF_DARK, {"c": 0.02})
		k.pop()
	for i in 5 if k.near else 3:
		var x := (i - (2.0 if k.near else 1.0)) * (0.075 if k.near else 0.11)
		k.push(Vector3(x, -0.045, 0.06), Vector3(PI - 0.18, 0, x * 1.2))
		k.leaf(0.24 - absf(x) * 0.5, 0.11 if k.near else 0.15, Pal.LEAF_DARK if i % 2 == 0 else Pal.LEAF, {"bend": -0.35, "rows": 3})
		k.pop()
	k.pop()
	if k.near:
		k.push(Vector3(0.0, 0.22, 0.36), Vector3(-0.05, 0, 0))
		k.emblem_solaris(0.075)
		k.pop()
		for a: float in [2.2, 3.4, 4.4]:
			k.push(Vector3(sin(a) * 0.36, 0.36, cos(a) * 0.36), Vector3(PI / 2 - 0.5, a, 0))
			k.cyl(0.07, 0.05, 0.03, Pal.BARK_DARK, {"n": 8, "c": 0.0, "top": Pal.WOOD_LIGHT})
			k.pop()
	# Blätterkrone
	at(k, &"crown")
	k.push(Vector3(0, 0.02, 0))
	k.lathe([Vector2(0.26, -0.04), Vector2(0.30, 0.03), Vector2(0.16, 0.14)], [Pal.BARK, Pal.LEAF_DARK], {"n": 10})
	k.pop()
	var big := 1.0 if k.near else 1.08
	k.around(8, func(i: int) -> void:
		k.push(Vector3(0, 0.03, 0.16), Vector3(0.98 if i % 2 == 0 else 1.18, 0, 0))
		k.leaf(0.66 * big, 0.42 * big, Pal.LEAF if i % 2 == 0 else Pal.LEAF_LIGHT, {"bend": 0.62, "fold": 0.22, "rows": 5})
		k.pop())
	k.around(5, func(i: int) -> void:
		k.push(Vector3(0, 0.10, 0.05), Vector3(0.34, 0, 0))
		k.leaf(0.40, 0.24, Pal.LEAF_LIGHT if i % 2 == 0 else Pal.LEAF, {"bend": 0.5, "rows": 4})
		k.pop(), 0.3)
	# reife Früchte
	for a: float in [0.6, 2.5, 4.6]:
		k.push(Vector3(sin(a) * 0.36, 0.10, cos(a) * 0.36))
		k.ball(Vector3.ONE * (0.062 if k.near else 0.075), Pal.CORAL, {"n": 8, "m": 5})
		k.pop()
	# linker Arm mit Blattschild
	at(k, &"armL")
	k.tube([Vector3(-0.08, 0.02, 0), Vector3(0.06, -0.06, 0.03), Vector3(0.12, -0.24, 0.14)], [0.105, 0.095, 0.08], [Pal.BARK, Pal.WOOD], {"n": 7})
	at(k, &"shield")
	var o := PackedVector2Array()
	for p: Vector2 in [Vector2(0, -0.44), Vector2(0.17, -0.30), Vector2(0.28, -0.06), Vector2(0.27, 0.18), Vector2(0.15, 0.36), Vector2(0, 0.46), Vector2(-0.15, 0.36), Vector2(-0.27, 0.18), Vector2(-0.28, -0.06), Vector2(-0.17, -0.30)]:
		o.append(p)
	k.plate(o, 0.09, Pal.LEAF_DARK, {"c": 0.03, "edge": Pal.CREAM, "side": Pal.CREAM_DARK, "front": Pal.LEAF})
	k.push(Vector3(0, 0.0, 0.05))
	k.box(Vector3(0.05, 0.74, 0.03), Pal.LEAF_LIGHT, {"c": 0.01})
	if k.near:
		for i in 4:
			for s: float in [-1.0, 1.0]:
				k.push(Vector3(s * 0.09, -0.20 + i * 0.14, 0), Vector3(0, 0, s * -0.85))
				k.box(Vector3(0.028, 0.20, 0.02), Pal.LEAF_LIGHT, {"c": 0.006})
				k.pop()
	k.push(Vector3(0, 0.02, 0.02), Vector3(PI / 2, 0, 0))
	k.lathe([Vector2(0.11, -0.02), Vector2(0.10, 0.03), Vector2(0.06, 0.06)], [Pal.GOLD, Pal.GOLD], {"n": 10, "top": Pal.glow("ffe28a", Pal.G.CHARGE)})
	k.pop()
	k.pop()
	# rechter Arm: Astfaust
	at(k, &"armR")
	k.tube([Vector3(0.08, 0.02, 0), Vector3(-0.04, -0.06, 0.02), Vector3(-0.06, -0.26, 0.04)], [0.105, 0.10, 0.085], [Pal.BARK, Pal.WOOD], {"n": 7})
	at(k, &"foreR")
	k.lathe([Vector2(0.0, -0.36), Vector2(0.09, -0.34), Vector2(0.145, -0.24), Vector2(0.115, -0.10), Vector2(0.08, 0.02)], [Pal.BARK_DARK, Pal.BARK, Pal.WOOD, Pal.WOOD], {"n": 8})
	for i in 3:
		k.push(Vector3((i - 1) * 0.075, -0.30, 0.07), Vector3(-0.6, 0, 0))
		k.ball(Vector3(0.045, 0.085, 0.05), Pal.BARK, {"n": 6, "m": 4})
		k.pop()
	if k.near:
		k.push(Vector3(-0.10, -0.12, 0.02), Vector3(-0.4, -1.2, 0.5))
		k.leaf(0.17, 0.11, Pal.LEAF_LIGHT, {"bend": 0.7})
		k.pop()


func _pose(r: Rig, s: RigState) -> void:
	var go := clampf(s.speed, 0.0, 1.4)
	var w := s.ability_wave() if s.ability_kind != &"" else 0.0
	for i in 5:
		var p := s.stride + i * TAU * 0.4
		r.rot[r.seg(StringName("root%d" % i))] = Vector3(-0.28 * maxf(0.0, sin(p)) * go + 0.16 * w, sin(p) * 0.18 * go, 0)
	# Schildstoß: Der ganze Baum lehnt sich zurück und wirft sich hinter seinem Schild nach vorn
	var k := s.strike
	var p := s.sweep
	var trunk := r.seg(&"trunk")
	r.rot[trunk] = Vector3(0.05 * s.lean() + sin(s.t * 1.1) * 0.015 + lerpf(-0.26, 0.36, p) * k, s.aim * 0.4 + lerpf(0.55, -0.42, p) * k, sin(s.stride) * 0.07 * go + sin(s.t * 0.8) * 0.02)
	r.pos[trunk] = Vector3(0, absf(sin(s.stride)) * 0.035 * go - 0.07 * w, lerpf(-0.12, 0.34, p) * k)
	r.rot[r.seg(&"crown")] = Vector3(-0.03 * go - lerpf(-0.14, 0.24, p) * k, sin(s.t * 0.7) * 0.05, -sin(s.stride - 0.6) * 0.08 * go + sin(s.t * 0.9) * 0.03)
	r.scl[r.seg(&"crown")] = Vector3(1.0 + 0.12 * w, 1.0 - 0.05 * w, 1.0 + 0.12 * w)
	r.rot[r.seg(&"armL")] = Vector3(-0.20 - 0.35 * s.guard + lerpf(0.45, -0.95, p) * k, -0.25 * w, 0)
	r.pos[r.seg(&"shield")] = Vector3(-0.05 * s.guard, 0.05 * w, lerpf(-0.12, 0.34, p) * k)
	r.scl[r.seg(&"shield")] = Vector3.ONE * (1.0 + 0.16 * k + 0.10 * s.guard)
	r.rot[r.seg(&"armR")] = Vector3(0.25 * sin(s.stride) * go - 0.1 + lerpf(-0.6, 0.6, p) * k, 0, 0.1 * w)
	r.rot[r.seg(&"foreR")] = Vector3(-0.25 - 0.3 * s.aiming, 0, 0)
