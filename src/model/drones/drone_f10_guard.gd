extends ArcModel
## Rammbock – kleine Raupe hinter einem mannshohen Rammschild.


func _segments() -> void:
	segment(&"body", &"root", Vector3(0, 0.26, -0.04))
	segment(&"ram", &"body", Vector3(0, 0.05, 0.24))
	muzzle = [&"ram", Vector3(0, 0, 0.1)]
	blades = [[&"ram", Vector3(0.10, 0.10, 0), Vector3(0.32, 0.10, 0.02), -1], [&"ram", Vector3(-0.10, 0.10, 0), Vector3(-0.32, 0.10, 0.02), -1]]


func _build(k: Kit) -> void:
	at(k, &"body")
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.19, -0.13, 0))
		Parts.track(k, 0.12, 0.25, 0.54)
		k.pop()
	k.push(Vector3(0, -0.02, -0.02))
	k.box(Vector3(0.28, 0.22, 0.44), Pal.STEEL_MID, {"tw": 0.8, "td": 0.84, "c": 0.03})
	k.pop()
	k.push(Vector3(0, 0.14, -0.06))
	k.box(Vector3(0.18, 0.12, 0.18), Pal.STEEL, {"tw": 0.84, "c": 0.02})
	k.push(Vector3(0, 0.01, 0.09))
	k.box(Vector3(0.13, 0.05, 0.02), Pal.glow("ff7a4a", Pal.G.EYE), {"flat": true})
	k.pop()
	k.pop()
	at(k, &"ram")
	k.push(Vector3(0, 0.02, 0), Vector3(-0.08, 0, 0))
	k.plate(PackedVector2Array([Vector2(-0.22, -0.26), Vector2(0.22, -0.26), Vector2(0.33, -0.10), Vector2(0.33, 0.16), Vector2(0.22, 0.28), Vector2(-0.22, 0.28), Vector2(-0.33, 0.16), Vector2(-0.33, -0.10)]), 0.10, Pal.YELLOW, {"c": 0.03, "back": Pal.STEEL_DARK})
	k.push(Vector3(0, 0.0, 0.052))
	k.hazard(0.52, 0.15, 0.085)
	k.pop()
	k.pop()


func _pose(r: Rig, s: RigState) -> void:
	var big := 1.4 if s.heavy else 1.0
	r.pos[r.seg(&"body")] = Vector3(0, sin(s.t * 16.0) * 0.003, lerpf(-0.22, 0.42, s.sweep) * s.strike * big)
	r.rot[r.seg(&"body")] = Vector3(lerpf(-0.24, 0.14, s.sweep) * s.strike, 0, 0)
	r.rot[r.seg(&"ram")] = Vector3(lerpf(-0.14, 0.18, s.sweep) * s.strike, 0, 0)
	r.pos[r.seg(&"ram")] = Vector3(0, 0.05 * s.guard, lerpf(-0.04, 0.16, s.sweep) * s.strike)
