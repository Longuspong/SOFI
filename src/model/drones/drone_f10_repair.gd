extends ArcModel
## Schweißhelfer – Kugel mit zwei Seitenrotoren, vorn ein Schweißarm, oben das Reparaturkreuz.


func _segments() -> void:
	segment(&"body", &"root", Vector3(0, 0.54, 0))
	segment(&"rotL", &"body", Vector3(0.27, 0.04, 0))
	segment(&"rotR", &"body", Vector3(-0.27, 0.04, 0))
	segment(&"arm", &"body", Vector3(0, -0.10, 0.10))
	muzzle = [&"arm", Vector3(0, -0.10, 0.24)]
	kick = 0.08


func _build(k: Kit) -> void:
	at(k, &"body")
	k.ball(Vector3(0.17, 0.165, 0.17), Pal.STEEL, {"n": 10, "m": 7})
	k.push(Vector3(0, 0.0, 0))
	k.cyl(0.177, 0.177, 0.045, Pal.YELLOW, {"n": 10, "c": 0.01})
	k.pop()
	# grünes Kreuz obenauf
	k.push(Vector3(0, 0.165, -0.01), Vector3(-0.05, 0, 0))
	k.box(Vector3(0.20, 0.04, 0.07), Pal.glow("6fe08a", Pal.G.ON), {"flat": true})
	k.box(Vector3(0.07, 0.04, 0.20), Pal.glow("6fe08a", Pal.G.ON), {"flat": true})
	k.pop()
	k.push(Vector3(0, 0.045, 0.15))
	k.box(Vector3(0.15, 0.06, 0.05), Pal.BLACK, {"c": 0.01})
	k.push(Vector3(0, 0, 0.024))
	k.box(Vector3(0.11, 0.03, 0.01), Pal.glow("ff7a4a", Pal.G.EYE), {"flat": true})
	k.pop()
	k.pop()
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.20, 0.02, 0))
		k.box(Vector3(0.14, 0.035, 0.05), Pal.GRAPHITE, {"flat": true})
		k.pop()
		k.push(Vector3(s * 0.27, 0.04, 0))
		k.torus(0.115, 0.022, Pal.YELLOW, {"n": 10, "m": 4})
		k.pop()
	for n: StringName in [&"rotL", &"rotR"]:
		at(k, n)
		for i in 2:
			k.push(Vector3.ZERO, Vector3(0.0, PI / 2 * i, 0))
			k.box(Vector3(0.19, 0.012, 0.035), Pal.STEEL_MID, {"flat": true})
			k.pop()
	at(k, &"arm")
	k.tube([Vector3.ZERO, Vector3(0, -0.10, 0.08), Vector3(0, -0.10, 0.20)], [0.03, 0.028, 0.02], [Pal.GRAPHITE], {"n": 5})
	k.push(Vector3(0, -0.10, 0.22))
	k.ball(Vector3.ONE * 0.036, Pal.GLOW_CYAN, {"n": 6, "m": 4})
	k.pop()


func _pose(r: Rig, s: RigState) -> void:
	Parts.hover(r, s, &"body", 0.05, 0.22)
	r.rot[r.seg(&"rotL")] = Vector3(0, s.t * 28.0, 0)
	r.rot[r.seg(&"rotR")] = Vector3(0, -s.t * 28.0, 0)
	r.rot[r.seg(&"arm")] = Vector3(-0.3 * s.aiming + 0.3 * s.recoil(8.0), s.aim, 0)
