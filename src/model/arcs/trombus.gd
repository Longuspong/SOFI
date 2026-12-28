extends ArcModel
## Trombus – Factory 10, Unterstützer. Schildwagen auf Ketten: vorn ein Turm mit zwei runden Scheinwerferaugen,
## hinten auf dem Mast eine riesige gelbe Schüssel, die Schilde verteilt.
## Erkennungsteil klein: die gelbe Schüssel mit blauem Kern.


func _segments() -> void:
	segment(&"hull", &"root", Vector3(0, 0.30, 0))
	segment(&"turret", &"hull", Vector3(0, 0.22, 0.14))
	segment(&"gun", &"turret", Vector3(0, 0.04, 0.16))
	segment(&"mast", &"hull", Vector3(0, 0.22, -0.24))
	segment(&"dish", &"mast", Vector3(0, 0.50, 0), Vector3(0.62, 0, 0))
	muzzle = [&"gun", Vector3(0, 0, 0.3)]
	kick = 0.12
	portrait = {"at": Vector3(0, 0.76, 0.0), "dist": 2.9, "yaw": 0.6, "pitch": 0.18}


func _build(k: Kit) -> void:
	at(k, &"hull")
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.33, -0.13, 0))
		Parts.track(k, 0.20, 0.33, 0.96)
		k.pop()
		k.push(Vector3(s * 0.34, 0.075, 0.0))
		k.box(Vector3(0.24, 0.05, 0.86), Pal.YELLOW, {"td": 0.94, "c": 0.016})
		k.pop()
	k.push(Vector3(0, 0.0, 0.0))
	k.box(Vector3(0.50, 0.28, 0.80), Pal.STEEL, {"tw": 0.86, "td": 0.86, "c": 0.045})
	k.pop()
	# Stoßstange mit Warnstreifen
	k.push(Vector3(0, -0.10, 0.42), Vector3(0.12, 0, 0))
	k.box(Vector3(0.46, 0.13, 0.08), Pal.GRAPHITE, {"c": 0.02})
	k.push(Vector3(0, 0, 0.042))
	k.hazard(0.38, 0.075, 0.045)
	k.pop()
	k.pop()
	# Schildtank hinten
	k.push(Vector3(0, 0.05, -0.42), Vector3(0, 0, PI / 2))
	k.cyl(0.13, 0.13, 0.46, Pal.STEEL_MID, {"n": 10, "c": 0.03})
	k.pop()
	if k.near:
		for s: float in [-1.0, 1.0]:
			k.push(Vector3(s * 0.13, 0.05, -0.42), Vector3(0, 0, PI / 2))
			k.cyl(0.137, 0.137, 0.03, Pal.YELLOW, {"n": 12, "c": 0.006})
			k.pop()
			k.tube([Vector3(s * 0.18, 0.10, -0.32), Vector3(s * 0.15, 0.20, -0.26), Vector3(s * 0.05, 0.24, -0.24)], [0.02], [Pal.BLACK], {"n": 6})
			for i in 3:
				k.bolt(Vector3(s * 0.19, 0.135, -0.18 + i * 0.2), Vector3.ZERO, 0.016)
		for i in 3:
			k.push(Vector3(-0.255, 0.0, -0.14 + i * 0.10), Vector3(0, -PI / 2, 0))
			k.box(Vector3(0.07, 0.05, 0.02), Pal.step("7fe6ff", 1 + i * 3), {"flat": true})
			k.pop()
		k.push(Vector3(0, 0.03, 0.376), Vector3(-0.17, 0, 0))
		k.number("08", 0.075, Pal.GRAPHITE)
		k.pop()
	at(k, &"turret")
	k.cyl(0.17, 0.16, 0.07, Pal.GRAPHITE, {"n": 10, "c": 0.012})
	k.push(Vector3(0, 0.12, 0.02))
	k.box(Vector3(0.34, 0.20, 0.28), Pal.STEEL, {"tw": 0.82, "td": 0.82, "c": 0.04})
	k.pop()
	k.push(Vector3(0, 0.225, 0.0))
	k.box(Vector3(0.20, 0.035, 0.16), Pal.YELLOW, {"c": 0.012})
	k.pop()
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.088, 0.135, 0.145))
		Parts.eye(k, 0.052 if k.near else 0.062, Pal.EYE_F10, Pal.GRAPHITE)
		k.pop()
	at(k, &"gun")
	k.push(Vector3(0, 0, 0.10), Vector3(PI / 2, 0, 0))
	k.cyl(0.055, 0.045, 0.22, Pal.STEEL_DARK, {"n": 8, "c": 0.01})
	k.push(Vector3(0, 0.12, 0))
	k.cyl(0.062, 0.062, 0.05, Pal.GRAPHITE, {"n": 8, "c": 0.01, "top": Pal.GLOW_CYAN})
	k.pop()
	k.pop()
	at(k, &"mast")
	k.push(Vector3(0, 0.03, 0))
	k.cyl(0.13, 0.10, 0.08, Pal.GRAPHITE, {"n": 8, "c": 0.015})
	k.pop()
	k.push(Vector3(0, 0.26, 0))
	k.cyl(0.055, 0.045, 0.46, Pal.STEEL_MID, {"n": 8, "c": 0.01})
	k.pop()
	k.push(Vector3(0, 0.27, 0))
	k.box(Vector3(0.14, 0.09, 0.14), Pal.YELLOW, {"c": 0.018})
	k.pop()
	at(k, &"dish")
	var f := 1.0 if k.near else 1.10
	k.push(Vector3(0, 0.06, 0), Vector3.ZERO, Vector3.ONE * f)
	k.lathe([Vector2(0.10, -0.10), Vector2(0.30, -0.04), Vector2(0.44, 0.09), Vector2(0.455, 0.125), Vector2(0.42, 0.115), Vector2(0.28, 0.02), Vector2(0.09, -0.03)],
		[Pal.YELLOW_DARK, Pal.YELLOW, Pal.light(Pal.YELLOW, 0.3), Pal.light(Pal.YELLOW, 0.3), Pal.YELLOW, Pal.light(Pal.YELLOW, 0.12)], {"n": 14, "bottom": Pal.GRAPHITE, "top": Pal.GRAPHITE})
	for i in 3:
		var a := TAU * i / 3.0 + 0.5
		k.tube([Vector3(cos(a) * 0.36, 0.06, sin(a) * 0.36), Vector3(0, 0.27, 0)], [0.014 if k.near else 0.02], [Pal.STEEL_DARK], {"n": 5})
	k.push(Vector3(0, 0.27, 0))
	k.ball(Vector3.ONE * (0.07 if k.near else 0.10), Pal.GLOW_CYAN, {"n": 8, "m": 6})
	k.pop()
	if k.near:
		k.around(8, func(_i: int) -> void:
			k.push(Vector3(0.43, 0.075, 0), Vector3(0, 0, 0.75))
			k.box(Vector3(0.05, 0.03, 0.09), Pal.GRAPHITE, {"c": 0.008})
			k.pop())
	k.pop()


func _pose(r: Rig, s: RigState) -> void:
	var hull := r.seg(&"hull")
	r.pos[hull] = Vector3(0, sin(s.t * 14.0) * 0.004 + sin(s.stride * 2.0) * 0.012 * s.speed, 0)
	r.rot[hull] = Vector3(-0.05 * s.lean() + sin(s.stride) * 0.02 * s.speed, 0, 0)
	r.rot[r.seg(&"turret")] = Vector3(0, s.aim + sin(s.t * 0.7) * 0.3 * (1.0 - s.aiming), 0)
	r.pos[r.seg(&"gun")] = Vector3(0, 0, -0.18 * s.recoil(9.0))
	var w := s.ability_wave()
	r.rot[r.seg(&"dish")] = Vector3(-0.35 * w, 0, 0)
	r.rot[r.seg(&"mast")] = Vector3(0, sin(s.t * 0.55) * 0.6 * (1.0 - w) + s.aim * w, 0)
	r.scl[r.seg(&"dish")] = Vector3.ONE * (1.0 + 0.12 * w)
