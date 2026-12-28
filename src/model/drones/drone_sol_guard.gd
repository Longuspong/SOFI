extends ArcModel
## Borkenpanzer – Gürteltier aus Rinde: breite Panzerbänder, kurzer Kopf, Stummelbeine.

const LEGS := [[&"leg0", 1.0], [&"leg1", -1.0], [&"leg3", -1.0], [&"leg2", 1.0]]


func _segments() -> void:
	segment(&"body", &"root", Vector3(0, 0.17, 0))
	for i in 4:
		var sd := 1.0 if i % 2 == 0 else -1.0
		segment(StringName("leg%d" % i), &"body", Vector3(sd * 0.19, 0, 0.15 if i < 2 else -0.17))
	segment(&"head", &"body", Vector3(0, 0.06, 0.30))
	muzzle = [&"head", Vector3(0, 0, 0.15)]
	blades = [[&"head", Vector3(0.05, 0.04, 0.05), Vector3(0.24, 0.04, 0.10), -1], [&"head", Vector3(-0.05, 0.04, 0.05), Vector3(-0.24, 0.04, 0.10), -1]]


func _build(k: Kit) -> void:
	at(k, &"body")
	k.push(Vector3(0, 0.05, -0.02))
	k.push(Vector3(0, 0, 0), Vector3(PI / 2, 0, 0))
	k.lathe([Vector2(0.10, -0.34), Vector2(0.24, -0.25), Vector2(0.29, -0.10), Vector2(0.30, 0.06), Vector2(0.25, 0.20), Vector2(0.13, 0.29)],
		[Pal.BARK, Pal.LEAF_DARK, Pal.BARK, Pal.LEAF, Pal.BARK], {"n": 12, "sz": 0.95})
	k.pop()
	k.pop()
	# Kamm aus Blattplatten
	for i in 3:
		k.push(Vector3(0, 0.30 - absf(i - 1) * 0.03, 0.13 - i * 0.15), Vector3(-0.35, 0, 0))
		k.leaf(0.20, 0.15, Pal.LEAF_LIGHT, {"bend": -0.4, "rows": 3})
		k.pop()
	for i in 4:
		at(k, StringName("leg%d" % i))
		k.push(Vector3(0, -0.07, 0))
		k.cyl(0.075, 0.062, 0.20, Pal.BARK_DARK, {"n": 7, "c": 0.012})
		k.pop()
	at(k, &"head")
	k.lathe([Vector2(0.0, -0.09), Vector2(0.10, -0.05), Vector2(0.115, 0.03), Vector2(0.06, 0.10)], [Pal.WOOD, Pal.WOOD, Pal.LEAF_DARK], {"n": 8, "sz": 1.35})
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.065, 0.02, 0.11))
		k.ball(Vector3.ONE * 0.028, Pal.EYE_SOL, {"n": 6, "m": 4})
		k.pop()


func _pose(r: Rig, s: RigState) -> void:
	var go := clampf(s.speed, 0.0, 1.3)
	for i in LEGS.size():
		r.rot[r.seg(LEGS[i][0])] = Vector3(sin(s.stride + (PI if i % 2 == 1 else 0.0)) * 0.55 * go, 0, 0)
	r.pos[r.seg(&"body")] = Vector3(0, absf(sin(s.stride)) * 0.025 * go, lerpf(-0.20, 0.42, s.sweep) * s.strike)
	r.rot[r.seg(&"body")] = Vector3(lerpf(-0.22, 0.12, s.sweep) * s.strike, 0, 0)
	r.rot[r.seg(&"head")] = Vector3(lerpf(0.35, -0.35, s.sweep) * s.strike, s.aim * 0.5, 0)
	r.pos[r.seg(&"head")] = Vector3(0, 0, -0.10 * s.guard + lerpf(-0.06, 0.12, s.sweep) * s.strike)
