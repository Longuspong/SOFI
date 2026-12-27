extends ArcModel
## Zenith – Solaris, Dauerstrahl. Laufgeschütz: Blumentopf auf vier kräftigen Beinen, ein Hals trägt die
## Sonnenscheibe. Die acht Blütenblätter glühen der Reihe nach auf, je heißer er schießt.
## Erkennungsteil klein: die große gelbe Sonnenscheibe.

const LEGS := [[&"leg0", 1.0], [&"leg1", -1.0], [&"leg3", -1.0], [&"leg2", 1.0]]


func _segments() -> void:
	segment(&"pot", &"root", Vector3(0, 0.42, 0))
	for i in 4:
		var sd := 1.0 if i % 2 == 0 else -1.0
		var z := 0.17 if i < 2 else -0.17
		segment(StringName("leg%d" % i), &"pot", Vector3(sd * 0.20, -0.02, z), Vector3(0, sd * (-0.62 if i < 2 else 0.62), 0))
	segment(&"neck", &"pot", Vector3(0, 0.20, -0.10), Vector3(-0.30, 0, 0))
	segment(&"gun", &"neck", Vector3(0, 0.36, 0.02), Vector3(0.30, 0, 0))
	muzzle = [&"gun", Vector3(0, 0, 0.25)]
	portrait = {"at": Vector3(0, 0.90, 0.0), "dist": 2.9, "yaw": 0.5, "pitch": 0.08}


func _build(k: Kit) -> void:
	at(k, &"pot")
	k.lathe([Vector2(0.15, -0.20), Vector2(0.24, -0.13), Vector2(0.30, 0.04), Vector2(0.33, 0.12), Vector2(0.345, 0.12), Vector2(0.345, 0.20), Vector2(0.30, 0.20), Vector2(0.27, 0.15)],
		[Pal.CREAM_DARK, Pal.CREAM, Pal.CREAM, Pal.GOLD, Pal.GOLD, Pal.GOLD, Pal.BARK_DARK], {"n": 12, "bottom": Pal.GRAPHITE, "top": Pal.BARK_DARK})
	# Augen vorn am Topf
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.095, 0.02, 0.285), Vector3(0.12, s * 0.28, 0))
		Parts.eye(k, 0.05 if k.near else 0.062, Pal.EYE_SOL, Pal.GRAPHITE)
		k.pop()
	if k.near:
		k.around(12, func(i: int) -> void:
			if i % 3 == 1:
				return
			k.push(Vector3(0.352, 0.16, 0), Vector3(0, 0, -PI / 2))
			k.cyl(0.02, 0.014, 0.016, Pal.CREAM, {"n": 6, "c": 0.0})
			k.pop(), 0.13)
		k.push(Vector3(0, 0.0, -0.31), Vector3(0.12, PI, 0))
		k.emblem_solaris(0.085, 0.02)
		k.pop()
	# Blätter aus dem Topf
	var n := 6 if k.near else 4
	k.around(n, func(i: int) -> void:
		k.push(Vector3(0, 0.15, 0.20), Vector3(0.75 + 0.15 * (i % 2), 0, 0))
		k.leaf(0.32, 0.17, Pal.LEAF if i % 2 == 0 else Pal.LEAF_LIGHT, {"bend": 0.8, "rows": 4})
		k.pop(), 0.5)
	# vier kräftige Beine
	for i in 4:
		at(k, StringName("leg%d" % i))
		var sd := 1.0 if i % 2 == 0 else -1.0
		k.ball(Vector3(0.095, 0.095, 0.095), Pal.GRAPHITE, {"n": 8, "m": 5})
		k.push(Vector3(sd * 0.13, 0.03, 0), Vector3(0, 0, sd * 0.35))
		k.box(Vector3(0.24, 0.12, 0.14), Pal.CREAM, {"c": 0.035})
		k.pop()
		# grüne Panzerplatte über dem Knie
		k.push(Vector3(sd * 0.27, 0.11, 0), Vector3(0, 0, sd * -0.55))
		k.lathe([Vector2(0.135, -0.05), Vector2(0.125, 0.03), Vector2(0.07, 0.085), Vector2(0, 0.10)], [Pal.LEAF, Pal.LEAF, Pal.LEAF_LIGHT], {"n": 8, "sz": 0.9, "bottom": Pal.LEAF_DARK})
		k.pop()
		k.tube([Vector3(sd * 0.27, 0.04, 0), Vector3(sd * 0.34, -0.16, 0), Vector3(sd * 0.35, -0.34, 0)], [0.072, 0.075, 0.055], [Pal.CREAM_DARK, Pal.CREAM], {"n": 7})
		k.push(Vector3(sd * 0.36, -0.365, 0), Vector3(0, sd * PI / 2, 0))
		k.box(Vector3(0.14, 0.075, 0.19), Pal.GOLD, {"td": 0.7, "tw": 0.8, "c": 0.022})
		k.pop()
	at(k, &"neck")
	k.tube([Vector3(0, -0.08, 0), Vector3(0, 0.14, 0.0), Vector3(0, 0.36, 0.02)], [0.058, 0.050, 0.055], [Pal.LEAF_DARK, Pal.LEAF], {"n": 7})
	k.push(Vector3(0, 0.15, 0))
	k.torus(0.062, 0.026, Pal.GOLD, {"n": 10, "m": 5})
	k.pop()
	# Sonnenscheibe (zielt entlang +z)
	at(k, &"gun")
	var f := 1.0 if k.near else 1.16
	k.push(Vector3(0, 0.12, 0.06), Vector3.ZERO, Vector3.ONE * f)
	for i in 8:
		var a := TAU * i / 8.0
		k.push(Vector3(sin(a) * 0.20, cos(a) * 0.20, -0.02), Vector3(0, 0, -a))
		k.push(Vector3(0, 0.115, 0.0), Vector3(-0.22, 0, 0))
		var petal := PackedVector2Array([Vector2(-0.055, -0.10), Vector2(0.055, -0.10), Vector2(0.105, 0.02), Vector2(0.055, 0.135), Vector2(-0.055, 0.135), Vector2(-0.105, 0.02)])
		k.plate(petal, 0.045, Pal.YELLOW, {"c": 0.014, "back": Pal.YELLOW_DARK})
		k.push(Vector3(0, 0.015, 0.024))
		k.decal(Kit.inset(petal, 0.034), Pal.step("ff6a30", i), 0.004)
		k.pop()
		k.pop()
		k.pop()
	k.push(Vector3.ZERO, Vector3(PI / 2, 0, 0))
	k.lathe([Vector2(0.16, -0.09), Vector2(0.225, -0.03), Vector2(0.225, 0.04), Vector2(0.18, 0.075), Vector2(0.14, 0.05)], [Pal.GRAPHITE, Pal.GOLD, Pal.GOLD, Pal.GOLD, Pal.GRAPHITE], {"n": 14, "top": Pal.GRAPHITE, "bottom": Pal.GRAPHITE})
	k.push(Vector3(0, 0.05, 0))
	k.lathe([Vector2(0.115, 0.0), Vector2(0.085, 0.045), Vector2(0, 0.065)], [Pal.glow("fff0b0"), Pal.glow("ffffff")], {"n": 12})
	k.pop()
	k.pop()
	k.pop()


func _pose(r: Rig, s: RigState) -> void:
	Parts.crawl(r, s, LEGS, 0.45, 0.42)
	var pot := r.seg(&"pot")
	var w := s.ability_wave()
	var fire := maxf(s.aiming * float(s.fire < 0.5), w)
	r.pos[pot] = Vector3(0, sin(s.t * 1.8) * 0.012 + absf(sin(s.stride)) * 0.03 * s.speed - 0.05 * w, 0)
	r.rot[pot] = Vector3(0, 0, sin(s.stride) * 0.06 * s.speed)
	r.rot[r.seg(&"neck")] = Vector3(sin(s.t * 1.1) * 0.05 * (1.0 - s.aiming) + 0.10 * s.lean(), s.aim * 0.4, 0)
	r.rot[r.seg(&"gun")] = Vector3(-0.12 * (1.0 - s.aiming) + sin(s.t * 50.0) * 0.010 * fire, s.aim * 0.6 + sin(s.t * 0.7) * 0.22 * (1.0 - s.aiming), sin(s.t * 0.5) * 0.05 + s.t * 0.0)
	r.scl[r.seg(&"gun")] = Vector3.ONE * (1.0 + 0.10 * w)
