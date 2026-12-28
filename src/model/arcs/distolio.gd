extends ArcModel
## Distolio – Solaris, Störer. Distelkugel: eine stachelige grüne Kugel, die über den Boden rollt; obenauf sitzt
## ruhig der violette Schopf mit zwei schmalen Augen.
## Erkennungsteil klein: violetter Schopf auf Stachelkugel.


func _segments() -> void:
	segment(&"body", &"root", Vector3(0, 0.36, 0))
	segment(&"ball", &"body", Vector3.ZERO)
	segment(&"tuft", &"body", Vector3(0, 0.27, 0))
	segment(&"crest", &"tuft", Vector3(0, 0.24, 0))
	muzzle = [&"tuft", Vector3(0, 0.12, 0.3)]
	kick = 0.12
	portrait = {"at": Vector3(0, 0.78, 0.0), "dist": 2.5, "yaw": 0.4, "pitch": 0.10}


func _build(k: Kit) -> void:
	at(k, &"ball")
	k.ball(Vector3.ONE * 0.31, Pal.LEAF, {"n": 12, "m": 8, "cols": [Pal.LEAF_DARK, Pal.LEAF_DARK, Pal.LEAF, Pal.LEAF, Pal.LEAF, Pal.LEAF]})
	# Stacheln gleichmäßig verteilt
	var n := 34 if k.near else 18
	for i in n:
		var y := 1.0 - 2.0 * (i + 0.5) / n
		var rad := sqrt(1.0 - y * y)
		var a := i * 2.39996
		var d := Vector3(cos(a) * rad, y, sin(a) * rad)
		var axis := Vector3.UP.cross(d)
		var b := Basis(axis.normalized(), Vector3.UP.angle_to(d)) if axis.length() > 0.001 else Basis.IDENTITY
		k.push(d * 0.29, b.get_euler())
		k.push(Vector3(0, 0.075, 0))
		k.cyl(0.040 if k.near else 0.058, 0.0, 0.17, Pal.CREAM if i % 3 == 0 else Pal.LEAF_LIGHT, {"n": 5, "c": 0.0})
		k.pop()
		k.pop()
	at(k, &"tuft")
	# Kelch
	k.lathe([Vector2(0.15, -0.05), Vector2(0.225, 0.05), Vector2(0.235, 0.16), Vector2(0.18, 0.26)], [Pal.LEAF_DARK, Pal.LEAF_DARK, Pal.LEAF], {"n": 11, "top": Pal.VIOLET_DARK})
	var leaves := 9 if k.near else 7
	k.around(leaves, func(i: int) -> void:
		var front := i == 0
		k.push(Vector3(0, -0.02, 0.17), Vector3(1.15 if front else 0.55, 0, 0))
		k.leaf(0.20 if front else 0.27, 0.15, Pal.LEAF_LIGHT if i % 2 == 0 else Pal.LEAF, {"bend": 0.35 if front else -0.25, "rows": 3})
		k.pop())
	# schmale, listige Augen
	k.push(Vector3(0, 0.15, 0.225), Vector3(-0.04, 0, 0))
	k.box(Vector3(0.31, 0.105, 0.08), Pal.BARK_DARK, {"c": 0.025})
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.078, 0, 0.042), Vector3(0, 0, s * 0.30))
		k.box(Vector3(0.105, 0.048, 0.02), Pal.glow("f3c6ff", Pal.G.EYE), {"flat": true})
		k.pop()
	k.pop()
	# Saugdorn vorn
	k.push(Vector3(0, 0.035, 0.24), Vector3(PI / 2 - 0.15, 0, 0))
	k.cyl(0.042, 0.012, 0.18, Pal.VIOLET_DARK, {"n": 7, "c": 0.0})
	k.pop()
	at(k, &"crest")
	var f := 1.0 if k.near else 1.15
	k.push(Vector3.ZERO, Vector3.ZERO, Vector3.ONE * f)
	k.lathe([Vector2(0.17, 0.0), Vector2(0.20, 0.06), Vector2(0.12, 0.13)], [Pal.VIOLET_DARK, Pal.VIOLET], {"n": 11, "top": Pal.glow("d9a6ff", Pal.G.CHARGE)})
	var rays := 16 if k.near else 10
	k.around(rays, func(i: int) -> void:
		k.push(Vector3(0, 0.05, 0.11), Vector3(0.62 if i % 2 == 0 else 0.30, 0, 0))
		k.push(Vector3(0, 0.15, 0))
		k.cyl(0.024 if k.near else 0.040, 0.008, 0.30, Pal.VIOLET if i % 2 == 0 else Pal.light(Pal.VIOLET, 0.28), {"n": 5, "c": 0.0})
		k.pop()
		k.pop())
	k.pop()


func _pose(r: Rig, s: RigState) -> void:
	var w := s.ability_wave()
	var hit := s.recoil(7.0) * 1.7
	r.rot[r.seg(&"ball")] = Vector3(s.stride * 1.15, 0, 0)
	r.pos[r.seg(&"body")] = Vector3(0, absf(sin(s.stride * 1.3)) * 0.04 * s.speed, 0)
	r.rot[r.seg(&"tuft")] = Vector3(0.14 * s.lean() - 0.16 * hit + 0.05 * sin(s.t * 1.6), s.aim * 0.8 + sin(s.t * 0.8) * 0.25 * (1.0 - s.aiming), sin(s.t * 1.2) * 0.05)
	r.scl[r.seg(&"tuft")] = Vector3(1.0 + 0.10 * hit, 1.0 - 0.12 * hit, 1.0 + 0.10 * hit)
	r.scl[r.seg(&"crest")] = Vector3(1.0 + 0.45 * w, 1.0 + 0.12 * w, 1.0 + 0.45 * w)
	r.rot[r.seg(&"crest")] = Vector3(0, w * 3.0, sin(s.t * 1.9) * 0.05)
