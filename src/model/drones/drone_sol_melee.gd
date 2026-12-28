extends ArcModel
## Dornkäfer – gewölbter Panzer mit Mittelnaht, vorn ein langes Horn, sechs kurze Beine.

const LEGS := [[&"leg0", 1.0], [&"leg1", -1.0], [&"leg3", -1.0], [&"leg2", 1.0], [&"leg4", 1.0], [&"leg5", -1.0]]


func _segments() -> void:
	segment(&"body", &"root", Vector3(0, 0.20, 0))
	for i in 6:
		var sd := 1.0 if i % 2 == 0 else -1.0
		segment(StringName("leg%d" % i), &"body", Vector3(sd * 0.16, -0.01, 0.13 - (i / 2) * 0.14), Vector3(0, sd * (-0.4 + (i / 2) * 0.4), 0))
	segment(&"head", &"body", Vector3(0, 0.03, 0.20))
	muzzle = [&"head", Vector3(0, 0.1, 0.3)]
	blades = [[&"head", Vector3(0, 0.03, 0.10), Vector3(0, 0.14, 0.46), -1]]


func _build(k: Kit) -> void:
	at(k, &"body")
	k.push(Vector3(0, 0.02, -0.05))
	k.lathe([Vector2(0.20, -0.06), Vector2(0.22, 0.02), Vector2(0.19, 0.12), Vector2(0.10, 0.18), Vector2(0, 0.195)], [Pal.BARK_DARK, Pal.LEAF, Pal.LEAF, Pal.LEAF_LIGHT], {"n": 11, "sz": 1.25, "bottom": Pal.BARK_DARK})
	k.push(Vector3(0, 0.13, -0.03), Vector3(-0.08, 0, 0))
	k.box(Vector3(0.03, 0.12, 0.40), Pal.BARK_DARK, {"td": 0.5, "c": 0.0})
	k.pop()
	k.pop()
	for i in 6:
		at(k, StringName("leg%d" % i))
		var sd := 1.0 if i % 2 == 0 else -1.0
		k.tube([Vector3.ZERO, Vector3(sd * 0.12, 0.04, 0), Vector3(sd * 0.17, -0.19, 0)], [0.030, 0.027, 0.010], [Pal.BARK, Pal.BARK_DARK], {"n": 5})
	at(k, &"head")
	k.ball(Vector3(0.115, 0.095, 0.10), Pal.BARK, {"n": 8, "m": 5})
	k.tube([Vector3(0, 0.05, 0.05), Vector3(0, 0.14, 0.19), Vector3(0, 0.30, 0.25), Vector3(0, 0.38, 0.22)], [0.050, 0.042, 0.026, 0.0], [Pal.CREAM_DARK, Pal.CREAM], {"n": 6})
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.065, 0.025, 0.075))
		k.ball(Vector3.ONE * 0.030, Pal.EYE_SOL, {"n": 6, "m": 4})
		k.pop()


func _pose(r: Rig, s: RigState) -> void:
	Parts.crawl(r, s, LEGS, 0.5, 0.35)
	# Hornstoß: Kopf runter, dann von unten nach oben ins Ziel
	var big := 1.4 if s.heavy else 1.0
	r.pos[r.seg(&"body")] = Vector3(0, absf(sin(s.stride)) * 0.02 * s.speed, lerpf(-0.16, 0.40, s.sweep) * s.strike * big)
	r.rot[r.seg(&"body")] = Vector3(lerpf(0.16, -0.20, s.sweep) * s.strike, 0, 0)
	r.rot[r.seg(&"head")] = Vector3(lerpf(0.45, -0.75, s.sweep) * s.strike, s.aim * 0.5, 0)
	r.scl[r.seg(&"head")] = Vector3.ONE * (1.0 + 0.25 * s.strike * big)
