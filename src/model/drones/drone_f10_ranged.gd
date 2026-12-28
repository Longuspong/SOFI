extends ArcModel
## Rotorschütze – schwebende Dose unter einem großen Rotorring, unten ein Lauf.


func _segments() -> void:
	segment(&"body", &"root", Vector3(0, 0.56, 0))
	segment(&"blades", &"body", Vector3(0, 0.17, 0))
	segment(&"gun", &"body", Vector3(0, -0.09, 0.02))
	muzzle = [&"gun", Vector3(0, 0, 0.34)]
	kick = 0.13


func _build(k: Kit) -> void:
	at(k, &"body")
	k.cyl(0.145, 0.125, 0.18, Pal.STEEL, {"n": 9, "c": 0.03})
	k.push(Vector3(0, 0, 0))
	k.cyl(0.152, 0.152, 0.05, Pal.YELLOW, {"n": 9, "c": 0.01})
	k.pop()
	k.push(Vector3(0, 0.02, 0.135), Vector3(PI / 2, 0, 0))
	k.cyl(0.052, 0.045, 0.05, Pal.GRAPHITE, {"n": 8, "c": 0.0, "top": Pal.glow("ff7a4a", Pal.G.EYE)})
	k.pop()
	k.push(Vector3(0, 0.17, 0))
	k.torus(0.31, 0.032, Pal.YELLOW, {"n": 14, "m": 5, "cols": [Pal.YELLOW, Pal.YELLOW, Pal.BLACK]})
	k.pop()
	k.push(Vector3(0, 0.14, 0))
	k.box(Vector3(0.60, 0.028, 0.05), Pal.GRAPHITE, {"c": 0.0})
	k.pop()
	at(k, &"blades")
	k.cyl(0.05, 0.04, 0.06, Pal.GRAPHITE, {"n": 7, "c": 0.0})
	for i in 3:
		k.push(Vector3.ZERO, Vector3(0, TAU * i / 3.0, 0))
		k.push(Vector3(0.15, 0.01, 0), Vector3(0.3, 0, 0))
		k.box(Vector3(0.24, 0.012, 0.075), Pal.STEEL_MID, {"flat": true})
		k.pop()
		k.pop()
	at(k, &"gun")
	k.ball(Vector3.ONE * 0.065, Pal.GRAPHITE, {"n": 7, "m": 5})
	k.push(Vector3(0, -0.01, 0.16), Vector3(PI / 2, 0, 0))
	k.cyl(0.032, 0.028, 0.28, Pal.STEEL_DARK, {"n": 6, "c": 0.0})
	k.push(Vector3(0, 0.14, 0))
	k.cyl(0.045, 0.045, 0.06, Pal.YELLOW, {"n": 6, "c": 0.0, "top": Pal.BLACK})
	k.pop()
	k.pop()


func _pose(r: Rig, s: RigState) -> void:
	Parts.hover(r, s, &"body", 0.05, 0.28)
	r.rot[r.seg(&"blades")] = Vector3(0, s.t * 26.0, 0)
	r.rot[r.seg(&"gun")] = Vector3(0.25 * (1.0 - s.aiming), s.aim, 0)
	r.pos[r.seg(&"gun")] = Vector3(0, 0, -0.14 * s.recoil(10.0))
