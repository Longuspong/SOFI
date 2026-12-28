extends ArcModel
## Kaliber – Factory 10, Schütze. Der einzige klar menschliche Umriss: schmal, hoch, ein Zielauge,
## ein Bolzengewehr länger als er selbst. Kniet zum Schießen.
## Erkennungsteil klein: das überlange Gewehr mit gelber Mündung.


func _segments() -> void:
	segment(&"hips", &"root", Vector3(0, 0.64, 0))
	segment(&"thighL", &"hips", Vector3(0.12, -0.02, 0))
	segment(&"shinL", &"thighL", Vector3(0.01, -0.28, 0.01))
	segment(&"thighR", &"hips", Vector3(-0.12, -0.02, 0))
	segment(&"shinR", &"thighR", Vector3(-0.01, -0.28, 0.01))
	segment(&"torso", &"hips", Vector3(0, 0.10, 0))
	segment(&"head", &"torso", Vector3(0, 0.46, 0.02))
	segment(&"gun", &"torso", Vector3(-0.12, 0.24, 0.22))
	segment(&"armL", &"torso", Vector3(0.27, 0.33, 0))
	segment(&"foreL", &"armL", Vector3(0, -0.24, 0))
	segment(&"armR", &"torso", Vector3(-0.27, 0.33, 0))
	segment(&"foreR", &"armR", Vector3(0, -0.24, 0))
	muzzle = [&"gun", Vector3(0, 0.03, 1.06)]
	kick = 0.20
	portrait = {"at": Vector3(-0.02, 1.20, 0.1), "dist": 2.0, "yaw": 0.5, "pitch": 0.10}


func _build(k: Kit) -> void:
	at(k, &"hips")
	k.box(Vector3(0.28, 0.16, 0.22), Pal.GRAPHITE, {"tw": 1.1})
	k.push(Vector3(0, -0.03, 0.115))
	k.plate(PackedVector2Array([Vector2(-0.07, 0.07), Vector2(0.07, 0.07), Vector2(0.04, -0.10), Vector2(-0.04, -0.10)]), 0.04, Pal.YELLOW, {"c": 0.01})
	k.pop()
	for n: StringName in [&"L", &"R"]:
		at(k, StringName("thigh" + n))
		k.push(Vector3(0, -0.13, 0))
		k.box(Vector3(0.15, 0.27, 0.18), Pal.STEEL, {"tw": 1.05, "c": 0.025})
		k.pop()
		at(k, StringName("shin" + n))
		k.push(Vector3(0, -0.12, 0.0))
		k.box(Vector3(0.13, 0.26, 0.16), Pal.STEEL_DARK, {"tw": 1.1, "c": 0.022})
		k.pop()
		k.push(Vector3(0, 0.0, 0.085))
		k.box(Vector3(0.12, 0.15, 0.06), Pal.STEEL, {"tw": 0.8, "c": 0.016})
		k.pop()
		k.push(Vector3(0, -0.24, 0.01))
		Parts.foot(k, 0.17, 0.10, 0.32, Pal.STEEL)
		k.pop()
	at(k, &"torso")
	k.push(Vector3(0, 0.05, 0))
	k.box(Vector3(0.24, 0.14, 0.20), Pal.GRAPHITE, {})
	k.pop()
	k.push(Vector3(0, 0.25, 0))
	k.box(Vector3(0.42, 0.30, 0.28), Pal.STEEL, {"tw": 0.88, "td": 0.86, "c": 0.04})
	k.pop()
	k.push(Vector3(0, 0.27, 0.14), Vector3(-0.07, 0, 0))
	k.plate(Kit.chamfer_rect(0.30, 0.19, 0.05), 0.05, Pal.WHITE, {"c": 0.014})
	if k.near:
		k.push(Vector3(-0.07, 0.0, 0.026))
		k.number("03", 0.075, Pal.GRAPHITE)
		k.pop()
		k.push(Vector3(0.075, 0.0, 0.026))
		k.emblem_f10(0.045)
		k.pop()
	k.pop()
	# Akku auf dem Rücken mit Kühlrippen
	k.push(Vector3(0, 0.26, -0.20))
	k.box(Vector3(0.32, 0.34, 0.14), Pal.YELLOW, {"tw": 0.86, "c": 0.03})
	for i in 4 if k.near else 2:
		k.push(Vector3(0, -0.10 + i * (0.065 if k.near else 0.15), -0.075))
		k.box(Vector3(0.24, 0.028 if k.near else 0.05, 0.03), Pal.GRAPHITE, {"flat": true})
		k.pop()
	k.pop()
	at(k, &"head")
	k.push(Vector3(0, 0.03, 0))
	k.cyl(0.07, 0.07, 0.08, Pal.GRAPHITE, {"n": 8})
	k.pop()
	k.push(Vector3(0, 0.15, 0.0))
	k.box(Vector3(0.24, 0.20, 0.26), Pal.STEEL, {"tw": 0.84, "td": 0.8, "oz": -0.01, "c": 0.035})
	k.pop()
	k.push(Vector3(0, 0.225, 0.05), Vector3(0.10, 0, 0))
	k.box(Vector3(0.25, 0.05, 0.24), Pal.YELLOW, {"tw": 0.9, "c": 0.014})
	k.pop()
	# Zielauge (rechts groß), daneben schmaler Schlitz
	k.push(Vector3(-0.055, 0.145, 0.135), Vector3(PI / 2, 0, 0))
	k.cyl(0.075, 0.066, 0.10, Pal.GRAPHITE, {"n": 10, "c": 0.012})
	k.push(Vector3(0, 0.052, 0))
	k.cyl(0.050, 0.036, 0.018, Pal.glow("ff6a4d", Pal.G.EYE), {"n": 10, "c": 0.0})
	k.pop()
	k.pop()
	k.push(Vector3(0.065, 0.15, 0.13))
	k.box(Vector3(0.09, 0.04, 0.02), Pal.EYE_F10, {"flat": true})
	k.pop()
	if k.near:
		k.push(Vector3(0.11, 0.22, -0.08))
		k.tube([Vector3.ZERO, Vector3(0.02, 0.26, -0.03)], [0.012, 0.007], [Pal.GRAPHITE], {"n": 5})
		k.pop()
		k.push(Vector3(0.13, 0.13, -0.01), Vector3(0, 0, PI / 2))
		k.cyl(0.06, 0.05, 0.04, Pal.STEEL_DARK, {"n": 8, "c": 0.01})
		k.pop()
	# Arme
	for n: StringName in [&"L", &"R"]:
		var sd := 1.0 if n == &"L" else -1.0
		at(k, StringName("arm" + n))
		k.push(Vector3(sd * 0.015, 0.02, 0))
		k.box(Vector3(0.17, 0.17, 0.20), Pal.YELLOW if sd > 0 else Pal.STEEL, {"tw": 0.8, "td": 0.84, "c": 0.03})
		if k.near and sd > 0:
			k.push(Vector3(0.082, -0.01, 0), Vector3(0, PI / 2, 0))
			k.hazard(0.13, 0.05, 0.03, null, null, 0.006)
			k.pop()
		k.pop()
		k.push(Vector3(0, -0.13, 0))
		k.box(Vector3(0.10, 0.18, 0.11), Pal.GRAPHITE, {"c": 0.018})
		k.pop()
		at(k, StringName("fore" + n))
		k.push(Vector3(0, -0.10, 0))
		k.box(Vector3(0.12, 0.20, 0.13), Pal.STEEL, {"tw": 0.9, "c": 0.02})
		k.pop()
		k.push(Vector3(0, -0.22, 0))
		k.box(Vector3(0.09, 0.08, 0.09), Pal.GRAPHITE, {"c": 0.016})
		k.pop()
	# Bolzengewehr entlang +z
	at(k, &"gun")
	var f := 1.0 if k.near else 1.35
	k.push(Vector3(0, 0, -0.22))
	k.box(Vector3(0.08, 0.15, 0.24), Pal.GRAPHITE, {"td": 0.7, "oz": 0.03, "c": 0.02})
	k.pop()
	k.push(Vector3(0, 0.02, 0.06), Vector3.ZERO, Vector3(f, f, 1))
	k.box(Vector3(0.10, 0.14, 0.42), Pal.STEEL_DARK, {"c": 0.022})
	if k.near:
		k.push(Vector3(0.052, 0.0, 0.0), Vector3(0, PI / 2, 0))
		k.hazard(0.16, 0.05, 0.03, null, null, 0.004)
		k.pop()
	k.pop()
	k.push(Vector3(0, -0.12, 0.08), Vector3(0.2, 0, 0))
	k.box(Vector3(0.06, 0.16, 0.10), Pal.YELLOW, {"c": 0.014})
	k.pop()
	k.push(Vector3(0, 0.03, 0.42), Vector3(PI / 2, 0, 0), Vector3(f, 1, f))
	k.cyl(0.058, 0.052, 0.34, Pal.STEEL_MID, {"n": 8, "c": 0.01})
	k.pop()
	k.push(Vector3(0, 0.03, 0.76), Vector3(PI / 2, 0, 0), Vector3(f, 1, f))
	k.cyl(0.034, 0.030, 0.42, Pal.GRAPHITE, {"n": 7, "c": 0.0})
	k.pop()
	k.push(Vector3(0, 0.03, 0.98), Vector3(PI / 2, 0, 0), Vector3(f, 1, f))
	k.cyl(0.058, 0.058, 0.15, Pal.YELLOW, {"n": 8, "c": 0.012, "top": Pal.BLACK})
	k.pop()
	if k.near:
		for i in 4:
			k.push(Vector3(0, 0.03, 0.31 + i * 0.07), Vector3(PI / 2, 0, 0))
			k.cyl(0.066, 0.066, 0.018, Pal.GRAPHITE, {"n": 8, "c": 0.0})
			k.pop()
		for s: float in [-1.0, 1.0]:
			k.tube([Vector3(s * 0.03, -0.02, 0.58), Vector3(s * 0.05, -0.05, 0.36)], [0.013], [Pal.CHROME], {"n": 5})
	# Zielfernrohr
	k.push(Vector3(0, 0.15, 0.02), Vector3(PI / 2, 0, 0), Vector3(f, 1, f))
	k.cyl(0.042, 0.05, 0.26, Pal.GRAPHITE, {"n": 8, "c": 0.01, "top": Pal.GLOW_CYAN})
	k.pop()


func _pose(r: Rig, s: RigState) -> void:
	Parts.biped(r, s, 0.6, 0.045)
	var kneel := s.aiming * (1.0 - minf(s.speed, 1.0))
	var hit := s.recoil(6.0) * 1.7
	# Knien: ein Bein vorn, eins hinten
	r.pos[r.seg(&"hips")].y -= 0.20 * kneel
	r.rot[r.seg(&"thighL")] += Vector3(-1.15 * kneel, 0, 0)
	r.rot[r.seg(&"shinL")] += Vector3(1.10 * kneel, 0, 0)
	r.rot[r.seg(&"thighR")] += Vector3(0.25 * kneel, 0, 0)
	r.rot[r.seg(&"shinR")] += Vector3(0.95 * kneel, 0, 0)
	r.rot[r.seg(&"torso")] = Vector3(0.02 - 0.10 * hit, s.aim * 0.8 + 0.22 * kneel, 0)
	r.rot[r.seg(&"head")] = Vector3(0.05 * kneel, s.aim * 0.2 - 0.22 * kneel + sin(s.t * 0.8) * 0.22 * (1.0 - s.aiming), 0)
	var a := maxf(s.aiming, s.windup)
	var gun := r.seg(&"gun")
	r.rot[gun] = Vector3(lerpf(0.62, 0.0, a) - 0.16 * hit, lerpf(0.55, -0.22, a), 0)
	r.pos[gun] = Vector3(lerpf(-0.02, -0.04, a), lerpf(-0.12, 0.10, a), -0.10 * hit)
	var b := Basis.from_euler(r.rot[gun])
	var o := r.model.origins[gun] + r.pos[gun]
	Parts.reach(r, &"armR", &"foreR", o + b * Vector3(-0.01, -0.07, -0.02), 0.23, Vector3(-0.8, -0.6, -0.3))
	Parts.reach(r, &"armL", &"foreL", o + b * Vector3(0.02, -0.05, 0.30), 0.23, Vector3(0.7, -0.8, 0.0))
