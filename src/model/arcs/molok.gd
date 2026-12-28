extends ArcModel
## Molok – Factory 10, Frontliner. Die Wand: zwei gewaltige gelbe Schulterblöcke, kleiner Kopf dazwischen,
## rechts ein Stanzhammer so groß wie sein Kopf, links eine Panzerfaust.
## Erkennungsteil klein: die gelben Schulterblöcke.


func _segments() -> void:
	segment(&"hips", &"root", Vector3(0, 0.56, 0))
	segment(&"thighL", &"hips", Vector3(0.21, -0.02, 0))
	segment(&"shinL", &"thighL", Vector3(0, -0.24, 0.02))
	segment(&"thighR", &"hips", Vector3(-0.21, -0.02, 0))
	segment(&"shinR", &"thighR", Vector3(0, -0.24, 0.02))
	segment(&"torso", &"hips", Vector3(0, 0.12, 0))
	segment(&"head", &"torso", Vector3(0, 0.55, 0.15))
	segment(&"armL", &"torso", Vector3(0.56, 0.42, 0))
	segment(&"foreL", &"armL", Vector3(0.05, -0.34, 0.02))
	segment(&"armR", &"torso", Vector3(-0.56, 0.42, 0))
	segment(&"foreR", &"armR", Vector3(-0.05, -0.34, 0.02))
	segment(&"hammer", &"foreR", Vector3(0, -0.08, 0.20))
	muzzle = [&"hammer", Vector3(0, 0, 0.3)]
	blades = [[&"foreR", Vector3(0, 0.02, 0.05), Vector3(-0.02, -0.34, 0.30), -1]]
	portrait = {"at": Vector3(0, 1.12, 0.1), "dist": 2.5, "yaw": 0.55, "pitch": 0.12}


func _build(k: Kit) -> void:
	var big := 1.0 if k.near else 1.14  # klein: Schulterblöcke und Hammer betont
	at(k, &"hips")
	k.box(Vector3(0.52, 0.20, 0.36), Pal.GRAPHITE, {"tw": 1.1})
	k.push(Vector3(0, -0.02, 0.19))
	k.plate(PackedVector2Array([Vector2(-0.13, 0.10), Vector2(0.13, 0.10), Vector2(0.09, -0.13), Vector2(-0.09, -0.13)]), 0.05, Pal.YELLOW)
	if k.near:
		k.push(Vector3(0, 0.03, 0.026))
		k.hazard(0.18, 0.07, 0.035)
		k.pop()
	k.pop()
	for n: StringName in [&"L", &"R"]:
		at(k, StringName("thigh" + n))
		k.push(Vector3(0, -0.10, 0))
		k.box(Vector3(0.24, 0.26, 0.26), Pal.STEEL_DARK, {"c": 0.03})
		k.pop()
		if k.near:
			k.push(Vector3(0, -0.03, 0), Vector3(0, 0, PI / 2))
			k.cyl(0.10, 0.10, 0.27, Pal.GRAPHITE, {"n": 10})
			k.pop()
		at(k, StringName("shin" + n))
		k.push(Vector3(0, -0.07, 0.0))
		k.box(Vector3(0.28, 0.26, 0.30), Pal.STEEL, {"tw": 0.86, "td": 0.86, "c": 0.03})
		k.pop()
		k.push(Vector3(0, 0.02, 0.15))
		k.box(Vector3(0.20, 0.17, 0.07), Pal.YELLOW, {"tw": 0.8, "c": 0.02})
		k.pop()
		k.push(Vector3(0, -0.16, 0))
		Parts.foot(k, 0.32, 0.14, 0.46, Pal.YELLOW_DARK)
		k.pop()
		if k.near:
			for s: float in [-1.0, 1.0]:
				Parts.piston(k, Vector3(s * 0.11, -0.16, -0.15), Vector3(s * 0.09, 0.10, -0.13), 0.026)
	at(k, &"torso")
	k.push(Vector3(0, 0.10, 0))
	k.box(Vector3(0.58, 0.22, 0.42), Pal.STEEL_DARK, {"tw": 1.12})
	k.pop()
	if k.near:
		for i in 3:
			k.push(Vector3(0, 0.04 + i * 0.055, 0.215 + i * 0.008))
			k.box(Vector3(0.40 + i * 0.03, 0.04, 0.05), Pal.GRAPHITE, {"c": 0.01})
			k.pop()
	k.push(Vector3(0, 0.37, 0.0))
	k.box(Vector3(0.84, 0.38, 0.56), Pal.STEEL, {"tw": 0.9, "td": 0.82, "oz": -0.02, "c": 0.05})
	k.pop()
	# Brustplatte
	k.push(Vector3(0, 0.34, 0.275), Vector3(-0.10, 0, 0))
	k.plate(PackedVector2Array([Vector2(-0.31, 0.15), Vector2(0.31, 0.15), Vector2(0.33, 0.0), Vector2(0.20, -0.17), Vector2(-0.20, -0.17), Vector2(-0.33, 0.0)]), 0.08, Pal.STEEL_MID, {"c": 0.022, "front": Pal.STEEL})
	k.push(Vector3(0, 0.0, 0.042))
	k.emblem_f10(0.095 if k.near else 0.115)
	k.pop()
	if k.near:
		for s: float in [-1.0, 1.0]:
			k.push(Vector3(s * 0.215, 0.02, 0.05))
			k.box(Vector3(0.12, 0.16, 0.03), Pal.GRAPHITE, {"c": 0.01})
			for i in 4:
				k.push(Vector3(0, -0.05 + i * 0.034, 0.018))
				k.box(Vector3(0.09, 0.012, 0.012), Pal.step("ffc94a", i * 2), {"flat": true})
				k.pop()
			k.pop()
			k.bolt(Vector3(s * 0.28, 0.10, 0.045))
	k.pop()
	# Kragen
	k.push(Vector3(0, 0.56, 0.02))
	k.box(Vector3(0.52, 0.10, 0.46), Pal.STEEL_DARK, {"tw": 0.86, "td": 0.8, "c": 0.025})
	k.pop()
	# Rücken: Motorblock und zwei Auspuffe
	k.push(Vector3(0, 0.36, -0.32))
	k.box(Vector3(0.52, 0.36, 0.20), Pal.GRAPHITE, {"tw": 0.86, "c": 0.03})
	if k.near:
		for i in 5:
			k.push(Vector3(0, -0.12 + i * 0.055, -0.105))
			k.box(Vector3(0.40, 0.022, 0.03), Pal.STEEL_MID, {"flat": true})
			k.pop()
	k.pop()
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.20, 0.50, -0.34), Vector3(-0.18, 0, s * -0.08))
		Parts.exhaust(k, 0.32, 0.055)
		k.pop()
	at(k, &"head")
	k.push(Vector3(0, 0.05, 0))
	k.box(Vector3(0.30, 0.22, 0.28), Pal.STEEL, {"tw": 0.82, "td": 0.86, "c": 0.035})
	k.pop()
	k.push(Vector3(0, 0.055, 0.135))
	Parts.visor(k, 0.25, 0.085, Pal.EYE_F10)
	k.pop()
	k.push(Vector3(0, 0.125, 0.10), Vector3(0.14, 0, 0))
	k.box(Vector3(0.30, 0.055, 0.14), Pal.YELLOW, {"tw": 0.9, "c": 0.015})
	k.pop()
	if k.near:
		k.push(Vector3(0, -0.055, 0.12))
		k.box(Vector3(0.22, 0.08, 0.08), Pal.STEEL_DARK, {"tw": 1.1, "c": 0.015})
		for i in 4:
			k.push(Vector3(-0.06 + i * 0.04, 0, 0.042))
			k.box(Vector3(0.016, 0.05, 0.01), Pal.BLACK, {"flat": true})
			k.pop()
		k.pop()
		k.push(Vector3(0.12, 0.16, -0.08))
		k.tube([Vector3.ZERO, Vector3(0.01, 0.24, -0.02)], [0.011, 0.007], [Pal.GRAPHITE], {"n": 5})
		k.push(Vector3(0.01, 0.25, -0.02))
		k.ball(Vector3.ONE * 0.018, Pal.GLOW_RED, {"n": 6, "m": 4})
		k.pop()
		k.pop()
	# Arme: Schulterblöcke
	for n: StringName in [&"L", &"R"]:
		var sd := 1.0 if n == &"L" else -1.0
		at(k, StringName("arm" + n))
		k.push(Vector3(sd * 0.03, 0.06, 0), Vector3(0, 0, sd * -0.10), Vector3.ONE * big)
		k.box(Vector3(0.38, 0.40, 0.56), Pal.YELLOW, {"tw": 0.84, "td": 0.86, "c": 0.05, "bottom": Pal.STEEL_DARK})
		k.push(Vector3(0, -0.19, 0))
		k.box(Vector3(0.40, 0.08, 0.58), Pal.STEEL_DARK, {"c": 0.02})
		k.pop()
		# Warnstreifen außen und vorn
		k.push(Vector3(sd * 0.183, 0.0, 0), Vector3(0, sd * PI / 2, 0))
		k.push(Vector3.ZERO, Vector3(-0.075, 0, 0))
		k.hazard(0.42, 0.13 if k.near else 0.17, 0.075, null, null, 0.008)
		k.pop()
		k.pop()
		if k.near:
			k.push(Vector3(0, 0.05, 0.268), Vector3(-0.09, 0, 0))
			k.plate(Kit.chamfer_rect(0.24, 0.18, 0.04), 0.03, Pal.STEEL, {"c": 0.01})
			for x: float in [-1.0, 1.0]:
				k.bolt(Vector3(x * 0.085, 0.055, 0.018), Vector3(PI / 2, 0, 0), 0.015)
				k.bolt(Vector3(x * 0.085, -0.055, 0.018), Vector3(PI / 2, 0, 0), 0.015)
			k.pop()
			for z: float in [-0.18, 0.18]:
				k.push(Vector3(0, 0.20, z))
				k.box(Vector3(0.10, 0.03, 0.06), Pal.GRAPHITE, {"c": 0.01})
				k.pop()
		k.pop()
		k.push(Vector3(sd * 0.04, -0.22, 0))
		k.box(Vector3(0.20, 0.20, 0.24), Pal.GRAPHITE, {"c": 0.025})
		k.pop()
		at(k, StringName("fore" + n))
		k.push(Vector3(0, -0.06, 0.04))
		k.box(Vector3(0.26, 0.26, 0.32), Pal.STEEL, {"tw": 0.86, "c": 0.035, "side": Pal.STEEL_MID})
		k.pop()
		if k.near:
			k.push(Vector3(sd * 0.135, -0.05, 0.04), Vector3(0, sd * PI / 2, 0))
			Parts.panel(k, 0.20, 0.16, Pal.YELLOW, 0.025)
			k.pop()
	# linke Faust: drei Klauen
	at(k, &"foreL")
	k.push(Vector3(0, -0.09, 0.22))
	k.box(Vector3(0.24, 0.20, 0.12), Pal.GRAPHITE, {"c": 0.025})
	for i in 3:
		k.push(Vector3(-0.08 + i * 0.08, 0.05, 0.10), Vector3(0.5, 0, 0))
		k.box(Vector3(0.065, 0.07, 0.17), Pal.STEEL_MID, {"td": 0.8, "tw": 0.8, "c": 0.015})
		k.pop()
	k.push(Vector3(0, -0.09, 0.09), Vector3(-0.4, 0, 0))
	k.box(Vector3(0.11, 0.06, 0.16), Pal.STEEL_MID, {"c": 0.015})
	k.pop()
	k.pop()
	# rechter Unterarm: Stanzhammer
	at(k, &"foreR")
	k.push(Vector3(0, -0.08, 0.20), Vector3(PI / 2, 0, 0))
	k.cyl(0.15, 0.15, 0.14, Pal.YELLOW, {"n": 10, "c": 0.02})
	k.pop()
	at(k, &"hammer")
	k.push(Vector3(0, 0, 0.04), Vector3(PI / 2, 0, 0))
	k.cyl(0.075, 0.075, 0.26, Pal.CHROME, {"n": 8, "c": 0.01})
	k.pop()
	k.push(Vector3(0, 0, 0.23), Vector3.ZERO, Vector3.ONE * big)
	k.box(Vector3(0.40, 0.40, 0.22), Pal.STEEL_DARK, {"c": 0.045, "front": Pal.GRAPHITE})
	k.push(Vector3(0, 0, -0.03))
	k.box(Vector3(0.425, 0.425, 0.07), Pal.YELLOW, {"c": 0.02})
	k.pop()
	if k.near:
		for x: float in [-1.0, 1.0]:
			for y: float in [-1.0, 1.0]:
				k.push(Vector3(x * 0.10, y * 0.10, 0.115), Vector3(PI / 2, 0, 0))
				k.cyl(0.055, 0.02, 0.05, Pal.STEEL_MID, {"n": 6, "c": 0.0})
				k.pop()
	k.pop()


## Haut mit rechts zu: weit ausholen, dann stößt der Kolben vor. Der Stanzschlag ist derselbe Schlag, nur gewaltig.
func _pose(r: Rig, s: RigState) -> void:
	Parts.biped(r, s, 0.42, 0.06)
	var k := s.strike
	var p := s.sweep
	var big := 1.35 if s.heavy else 1.0
	r.rot[r.seg(&"torso")] = Vector3(0.03 + 0.05 * s.guard + lerpf(-0.20, 0.30, p) * k * big, sin(s.stride) * 0.05 * s.speed + lerpf(-0.62, 0.62, p) * k, 0)
	r.rot[r.seg(&"head")] = Vector3(0, s.aim * 0.6 + sin(s.t * 0.7) * 0.12 * (1.0 - s.aiming) - lerpf(-0.45, 0.45, p) * k, 0)
	var sway := sin(s.stride) * 0.22 * s.speed
	r.rot[r.seg(&"armL")] = Vector3(-sway - 0.10 + lerpf(-0.5, 0.5, p) * k, 0, 0.05)
	r.rot[r.seg(&"foreL")] = Vector3(-0.35 - s.guard * 0.6, 0, 0)
	# Haken: der Arm steht beim Ausholen weit ab und kommt außen herum nach vorn
	r.rot[r.seg(&"armR")] = Vector3(sway - 0.10, 0, -0.05).lerp(Vector3(lerpf(0.20, -0.10, p), lerpf(-0.55, 1.35, p), lerpf(-1.05, -1.20, p)), k)
	r.rot[r.seg(&"foreR")] = Vector3(-0.35, 0, 0).lerp(Vector3(lerpf(-0.60, -0.20, p), 0, 0), k)
	r.pos[r.seg(&"hammer")] = Vector3(0, 0, lerpf(-0.12, 0.30, p) * k * big)
	r.scl[r.seg(&"hammer")] = Vector3.ONE * (1.0 + 0.18 * k * big)
	r.pos[r.seg(&"hips")] += Vector3(0, -0.05 * k * (1.0 - p), lerpf(-0.14, 0.40, p) * k * big)
