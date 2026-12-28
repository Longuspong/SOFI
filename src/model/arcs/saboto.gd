extends ArcModel
## Saboto – Factory 10, Störer. Schaltschrank auf einem großen Rad, Absperrband als Gurt, ein Zyklopenauge,
## hinten ein hoher Störsender mit roter Blinkspitze.
## Erkennungsteil klein: Einrad, gelb-schwarzer Gurt und der rote Mast.


func _segments() -> void:
	segment(&"body", &"root", Vector3(0, 0.33, 0))
	segment(&"wheel", &"body", Vector3.ZERO)
	segment(&"box", &"body", Vector3(0, 0.34, 0))
	segment(&"nozzle", &"box", Vector3(0, 0.10, 0.22))
	segment(&"mast", &"box", Vector3(0.12, 0.52, -0.16))
	segment(&"armL", &"box", Vector3(0.30, 0.26, 0.02), Vector3(-0.5, 0, 0.25))
	segment(&"armR", &"box", Vector3(-0.30, 0.26, 0.02), Vector3(-0.5, 0, -0.25))
	muzzle = [&"nozzle", Vector3(0, 0, 0.3)]
	kick = 0.12
	portrait = {"at": Vector3(0, 1.06, 0.05), "dist": 2.5, "yaw": 0.55, "pitch": 0.10}


func _build(k: Kit) -> void:
	at(k, &"wheel")
	k.push(Vector3.ZERO, Vector3(0, 0, PI / 2))
	k.torus(0.235, 0.095, Pal.BLACK, {"n": 16, "m": 6, "ry": 0.11})
	k.cyl(0.17, 0.17, 0.15, Pal.YELLOW, {"n": 10, "c": 0.03})
	k.cyl(0.07, 0.07, 0.24, Pal.GRAPHITE, {"n": 8, "c": 0.02})
	k.around(12 if k.near else 8, func(_i: int) -> void:
		k.push(Vector3(0.325, 0, 0))
		k.box(Vector3(0.04, 0.20, 0.07), Pal.GRAPHITE, {"flat": true})
		k.pop())
	if k.near:
		for s: float in [-1.0, 1.0]:
			k.around(5, func(_i: int) -> void:
				k.push(Vector3(0.12, s * 0.076, 0))
				k.cyl(0.022, 0.022, 0.012, Pal.GRAPHITE, {"n": 6, "c": 0.0})
				k.pop())
	k.pop()
	at(k, &"body")
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.165, 0.13, 0))
		k.box(Vector3(0.06, 0.40, 0.16), Pal.STEEL_DARK, {"tw": 1.0, "td": 1.3, "c": 0.018})
		k.pop()
	at(k, &"box")
	k.push(Vector3(0, 0.02, 0))
	k.box(Vector3(0.50, 0.09, 0.42), Pal.GRAPHITE, {"c": 0.025})
	k.pop()
	k.push(Vector3(0, 0.28, 0))
	k.box(Vector3(0.52, 0.46, 0.42), Pal.STEEL, {"tw": 0.94, "td": 0.92, "c": 0.04})
	k.pop()
	# Absperrband rundum
	k.push(Vector3(0, 0.125, 0))
	k.box(Vector3(0.56, 0.12, 0.46), Pal.YELLOW, {"c": 0.012})
	for q in 4:
		var side := q % 2 == 1
		k.push(Vector3.ZERO, Vector3(0, q * PI / 2, 0))
		k.push(Vector3(0, 0, 0.28 if side else 0.23))
		k.hazard(0.44 if side else 0.54, 0.115, 0.065, null, null, 0.005)
		k.pop()
		k.pop()
	k.pop()
	# Zyklopenauge: breiter Sehschlitz
	k.push(Vector3(0, 0.36, 0.205), Vector3(-0.04, 0, 0))
	k.box(Vector3(0.44, 0.17, 0.05), Pal.BLACK, {"c": 0.02})
	k.push(Vector3(0, 0, 0.022))
	k.box(Vector3(0.32, 0.075, 0.02), Pal.EYE_F10, {"flat": true})
	k.pop()
	k.pop()
	# Dach
	k.push(Vector3(0, 0.525, 0))
	k.box(Vector3(0.58, 0.06, 0.48), Pal.STEEL_DARK, {"tw": 0.94, "td": 0.94, "c": 0.018})
	k.pop()
	# Rückenkasten
	k.push(Vector3(0, 0.30, -0.26))
	k.box(Vector3(0.36, 0.34, 0.12), Pal.GRAPHITE, {"c": 0.025})
	if k.near:
		for i in 4:
			k.push(Vector3(0, -0.10 + i * 0.065, -0.062))
			k.box(Vector3(0.24, 0.026, 0.012), Pal.STEEL_MID, {"flat": true})
			k.pop()
	k.pop()
	if k.near:
		k.push(Vector3(0.16, 0.215, 0.212), Vector3(-0.04, 0, 0))
		k.emblem_f10(0.036)
		k.pop()
		k.push(Vector3(-0.15, 0.215, 0.212), Vector3(-0.04, 0, 0))
		k.number("10", 0.055, Pal.GRAPHITE)
		k.pop()
		for s: float in [-1.0, 1.0]:
			k.tube([Vector3(s * 0.20, 0.30, -0.24), Vector3(s * 0.29, 0.20, -0.18), Vector3(s * 0.24, 0.02, -0.10)], [0.02], [Pal.BLACK], {"n": 6})
	at(k, &"nozzle")
	k.push(Vector3(0, 0.03, 0.08), Vector3(PI / 2, 0, 0))
	k.cyl(0.085, 0.07, 0.16, Pal.STEEL_MID, {"n": 8, "c": 0.014})
	k.push(Vector3(0, 0.10, 0))
	k.cyl(0.095, 0.095, 0.07, Pal.RED, {"n": 8, "c": 0.014, "top": Pal.BLACK})
	k.pop()
	k.pop()
	at(k, &"mast")
	var f := 1.0 if k.near else 1.5
	k.push(Vector3(0, 0.02, 0))
	k.cyl(0.07, 0.055, 0.07, Pal.GRAPHITE, {"n": 8, "c": 0.012})
	k.pop()
	k.tube([Vector3.ZERO, Vector3(0, 0.46, -0.03)], [0.026 * f, 0.018 * f], [Pal.STEEL_DARK], {"n": 6})
	for i in 3:
		k.push(Vector3(0, 0.18 + i * 0.09, -0.015 - i * 0.005))
		k.torus(0.075 - i * 0.014, 0.012 * f, Pal.YELLOW, {"n": 10, "m": 4})
		k.pop()
	k.push(Vector3(0, 0.49, -0.03))
	k.ball(Vector3.ONE * 0.045 * f, Pal.glow("ff4b3d", Pal.G.ALERT), {"n": 8, "m": 5})
	k.pop()
	# zwei kurze Greifarme
	for n: StringName in [&"L", &"R"]:
		var sd := 1.0 if n == &"L" else -1.0
		at(k, StringName("arm" + n))
		k.push(Vector3(0, 0, 0), Vector3(0, 0, PI / 2))
		k.cyl(0.065, 0.065, 0.09, Pal.YELLOW, {"n": 8, "c": 0.014})
		k.pop()
		k.tube([Vector3(sd * 0.02, 0, 0), Vector3(sd * 0.03, -0.20, 0.0)], [0.036, 0.032], [Pal.GRAPHITE], {"n": 6})
		k.push(Vector3(sd * 0.03, -0.25, 0))
		k.box(Vector3(0.09, 0.09, 0.09), Pal.STEEL_MID, {"c": 0.018})
		for z: float in [-1.0, 1.0]:
			k.push(Vector3(0, -0.075, z * 0.03), Vector3(z * -0.3, 0, 0))
			k.box(Vector3(0.05, 0.10, 0.03), Pal.STEEL_DARK, {"c": 0.008})
			k.pop()
		k.pop()


func _pose(r: Rig, s: RigState) -> void:
	var body := r.seg(&"body")
	var w := s.ability_wave()
	var hit := s.recoil(8.0) * 1.6
	r.rot[r.seg(&"wheel")] = Vector3(s.stride * 1.25, 0, 0)
	# balanciert auf dem Rad
	r.rot[body] = Vector3(0.20 * s.lean() + sin(s.t * 1.9) * 0.035 - 0.10 * hit, 0, sin(s.t * 1.4) * 0.03 - s.turn * 0.04)
	r.rot[r.seg(&"box")] = Vector3(0, s.aim * 0.8 + sin(s.t * 0.7) * 0.2 * (1.0 - s.aiming), 0)
	r.pos[r.seg(&"nozzle")] = Vector3(0, 0, -0.08 * hit + 0.02 * s.windup)
	r.rot[r.seg(&"mast")] = Vector3(sin(s.t * 3.0) * 0.05 + 0.1 * s.lean(), 0, sin(s.t * 2.3) * 0.05)
	r.scl[r.seg(&"mast")] = Vector3(1.0 + 0.2 * w, 1.0 + 0.35 * w, 1.0 + 0.2 * w)
	for sd: int in [1, -1]:
		var n := "L" if sd > 0 else "R"
		r.rot[r.seg(StringName("arm" + n))] = Vector3(sin(s.t * 2.0 + sd) * 0.12 - 1.3 * w, 0, sd * (0.15 * absf(sin(s.t * 1.9)) + 0.6 * w))
