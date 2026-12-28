extends ArcModel
## Samenkapsel – schwebende Kapsel mit drei Blattflügeln; die Spitze ist der Lauf.


func _segments() -> void:
	segment(&"body", &"root", Vector3(0, 0.54, 0))
	segment(&"wings", &"body", Vector3(0, 0.05, -0.12))
	muzzle = [&"body", Vector3(0, 0, 0.34)]
	kick = 0.12


func _build(k: Kit) -> void:
	at(k, &"body")
	k.push(Vector3.ZERO, Vector3(PI / 2, 0, 0))
	k.lathe([Vector2(0.0, -0.26), Vector2(0.10, -0.18), Vector2(0.155, -0.02), Vector2(0.13, 0.12), Vector2(0.06, 0.24), Vector2(0.045, 0.30)],
		[Pal.BARK, Pal.WOOD, Pal.WOOD_LIGHT, Pal.GOLD, Pal.GOLD], {"n": 10, "top": Pal.glow("fff07a", Pal.G.CHARGE)})
	k.pop()
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.10, 0.055, 0.11), Vector3(-0.3, s * 0.7, 0))
		Parts.eye(k, 0.032, Pal.EYE_SOL)
		k.pop()
	at(k, &"wings")
	for i in 3:
		k.push(Vector3.ZERO, Vector3(0, 0, TAU * i / 3.0))
		k.push(Vector3(0, 0.07, 0), Vector3(-0.35, 0, 0))
		k.leaf(0.36, 0.22, Pal.LEAF if i != 1 else Pal.LEAF_LIGHT, {"bend": -0.4, "rows": 3})
		k.pop()
		k.pop()


func _pose(r: Rig, s: RigState) -> void:
	Parts.hover(r, s, &"body", 0.05, 0.12)
	r.rot[r.seg(&"body")] += Vector3(0.10 * (1.0 - s.aiming), s.aim, 0)
	r.pos[r.seg(&"body")].z -= 0.10 * s.recoil(9.0)
	r.rot[r.seg(&"wings")] = Vector3(0, 0, s.t * (2.0 + 5.0 * s.speed))
