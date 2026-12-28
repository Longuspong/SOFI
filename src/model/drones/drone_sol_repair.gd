extends ArcModel
## Pollenknolle – schwebende Knolle mit Blattkragen, oben eine leuchtende Pollenkugel.


func _segments() -> void:
	segment(&"body", &"root", Vector3(0, 0.50, 0))
	segment(&"collar", &"body", Vector3(0, 0.06, 0))
	segment(&"pollen", &"body", Vector3(0, 0.26, 0))
	muzzle = [&"pollen", Vector3.ZERO]
	kick = 0.08


func _build(k: Kit) -> void:
	at(k, &"body")
	k.lathe([Vector2(0, -0.24), Vector2(0.05, -0.17), Vector2(0.155, -0.06), Vector2(0.165, 0.04), Vector2(0.10, 0.14)], [Pal.BARK, Pal.CREAM_DARK, Pal.CREAM, Pal.CREAM], {"n": 10, "top": Pal.LEAF_DARK})
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.062, -0.02, 0.145), Vector3(0.1, s * 0.35, 0))
		Parts.eye(k, 0.032, Pal.EYE_SOL)
		k.pop()
	at(k, &"collar")
	k.around(6, func(i: int) -> void:
		k.push(Vector3(0, 0, 0.12), Vector3(1.25, 0, 0))
		k.leaf(0.24, 0.17, Pal.LEAF if i % 2 == 0 else Pal.LEAF_LIGHT, {"bend": 0.55, "rows": 3})
		k.pop())
	at(k, &"pollen")
	k.ball(Vector3.ONE * 0.105, Pal.glow("ffe98a"), {"n": 9, "m": 6})
	k.around(5, func(i: int) -> void:
		k.push(Vector3(0.10, 0.04 if i % 2 == 0 else -0.04, 0))
		k.ball(Vector3.ONE * 0.036, Pal.glow("fff6c0"), {"n": 6, "m": 4})
		k.pop())


func _pose(r: Rig, s: RigState) -> void:
	Parts.hover(r, s, &"body", 0.055, 0.2)
	r.rot[r.seg(&"collar")] = Vector3(0, s.t * 0.8, 0)
	r.scl[r.seg(&"collar")] = Vector3.ONE * (1.0 + 0.10 * sin(s.t * 3.0) + 0.25 * s.ability_wave())
	r.pos[r.seg(&"pollen")] = Vector3(0, 0.02 * sin(s.t * 2.6) + 0.10 * s.ability_wave(), 0)
	r.rot[r.seg(&"pollen")] = Vector3(0, -s.t * 1.4, 0)
