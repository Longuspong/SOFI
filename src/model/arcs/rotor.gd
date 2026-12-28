extends ArcModel
## Rotor – Factory 10, Unterstützer. Kreisel: der ganze Körper ist das Schwungrad, oben schaut eine Kuppel heraus.
## Dreht schneller, je voller die Ladung ist, und rammt wie ein Kampfkreisel.
## Erkennungsteil klein: runde Scheibe mit gelb-schwarzem Rand.


func _segments() -> void:
	segment(&"body", &"root", Vector3(0, 0.40, 0))
	segment(&"disc", &"body", Vector3.ZERO)
	segment(&"dome", &"body", Vector3(0, 0.12, 0))
	muzzle = [&"body", Vector3(0, 0.1, 0.5)]
	blades = [[&"body", Vector3(0.22, 0, 0.25), Vector3(0.62, 0, 0.10), -1], [&"body", Vector3(-0.22, 0, 0.25), Vector3(-0.62, 0, 0.10), -1]]
	portrait = {"at": Vector3(0, 0.60, 0), "dist": 2.5, "yaw": 0.45, "pitch": 0.26}


func _build(k: Kit) -> void:
	at(k, &"disc")
	k.lathe([Vector2(0, -0.39), Vector2(0.05, -0.33), Vector2(0.10, -0.22), Vector2(0.17, -0.16)], [Pal.CHROME, Pal.CHROME, Pal.STEEL_DARK], {"n": 10, "top": Pal.GRAPHITE})
	k.lathe([Vector2(0.17, -0.17), Vector2(0.42, -0.08), Vector2(0.50, -0.05), Vector2(0.50, 0.05), Vector2(0.40, 0.10), Vector2(0.22, 0.13)],
		[Pal.STEEL_MID, Pal.GRAPHITE, Pal.GRAPHITE, Pal.STEEL, Pal.STEEL], {"n": 16, "bottom": Pal.STEEL_DARK, "top": Pal.STEEL_DARK})
	# gelbe Rammblöcke am Rand
	var blocks := 6
	k.around(blocks, func(i: int) -> void:
		k.push(Vector3(0.53, 0.0, 0))
		k.box(Vector3(0.17, 0.17, 0.27), Pal.YELLOW, {"tw": 0.8, "td": 0.82, "ox": -0.01, "c": 0.03})
		if k.near:
			k.push(Vector3(0.0855, 0, 0), Vector3(0, PI / 2, 0))
			k.push(Vector3.ZERO, Vector3(-0.10, 0, 0))
			k.hazard(0.19, 0.06, 0.035, null, null, 0.004)
			k.pop()
			k.pop()
		k.pop()
		# Ladeleuchten zwischen den Blöcken
		k.push(Vector3(cos(PI / blocks) * 0.40, 0.112, -sin(PI / blocks) * 0.40), Vector3(0, PI / blocks, 0))
		k.box(Vector3(0.10, 0.03, 0.06), Pal.step("ffd24d", int(i * 8.0 / blocks)), {"flat": true})
		k.pop())
	if k.near:
		k.around(12, func(_i: int) -> void:
			k.bolt(Vector3(0.29, 0.128, 0), Vector3.ZERO, 0.014))
	at(k, &"dome")
	k.push(Vector3(0, 0.02, 0))
	k.cyl(0.25, 0.23, 0.08, Pal.GRAPHITE, {"n": 12, "c": 0.015})
	k.pop()
	k.lathe([Vector2(0.21, 0.05), Vector2(0.215, 0.14), Vector2(0.18, 0.24), Vector2(0.10, 0.31), Vector2(0, 0.33)], [Pal.STEEL, Pal.STEEL, Pal.STEEL, Pal.YELLOW], {"n": 12, "bottom": Pal.GRAPHITE})
	k.push(Vector3(0, 0.15, 0.185), Vector3(-0.12, 0, 0))
	Parts.visor(k, 0.27, 0.10, Pal.EYE_F10)
	k.pop()
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.21, 0.13, 0), Vector3(0, 0, PI / 2))
		k.cyl(0.055, 0.045, 0.05, Pal.YELLOW, {"n": 8, "c": 0.01})
		k.pop()
	k.push(Vector3(0.0, 0.32, -0.04))
	k.tube([Vector3.ZERO, Vector3(0, 0.20, -0.02)], [0.016 if k.near else 0.024, 0.010 if k.near else 0.018], [Pal.GRAPHITE], {"n": 5})
	k.push(Vector3(0, 0.21, -0.02))
	k.ball(Vector3.ONE * (0.034 if k.near else 0.05), Pal.glow("ffc94a", Pal.G.CHARGE), {"n": 8, "m": 5})
	k.pop()
	k.pop()
	if k.near:
		k.push(Vector3(0.0, 0.10, -0.215), Vector3(0, PI, 0))
		k.number("06", 0.07, Pal.GRAPHITE)
		k.pop()


## Rammt: zieht sich zurück, schießt vor und kracht mit der drehenden Scheibe ins Ziel
func _pose(r: Rig, s: RigState) -> void:
	var body := r.seg(&"body")
	var k := s.strike
	var p := s.sweep
	var big := 1.45 if s.heavy else 1.0
	var wob := (0.05 + 0.05 * s.speed) * (1.0 - k)
	r.rot[body] = Vector3(sin(s.t * 3.1) * wob + 0.22 * s.lean() + lerpf(-0.46, 0.34, p) * k * big, 0, cos(s.t * 3.1) * wob)
	r.pos[body] = Vector3(0, 0.03 + absf(sin(s.t * 3.1)) * 0.015 + lerpf(0.16, 0.0, p) * k * big, lerpf(-0.26, 0.66, p) * k * big)
	r.rot[r.seg(&"disc")] = Vector3(0, s.t * 9.0 + s.stride * 0.6 + 5.0 * k + Parts.ease_io(clampf(s.ability / maxf(s.ability_len, 0.01), 0.0, 1.0)) * TAU * 3.0, 0)
	r.rot[r.seg(&"dome")] = Vector3(0, s.aim + sin(s.t * 0.9) * 0.35 * (1.0 - s.aiming), 0)
