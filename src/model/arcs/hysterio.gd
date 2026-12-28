extends ArcModel
## Hysterio – Factory 10, Lanze. Schneidskorpion: flacher Leib auf sechs Beinen, der Schwanz ragt über den
## Rücken und trägt den Laserkopf. Die Kühlringe am Schwanz glühen beim Schneiden.
## Erkennungsteil klein: Laserkopf mit oranger Linse hoch über dem Leib.

const LEGS := [[&"leg0", 1.0], [&"leg1", -1.0], [&"leg3", -1.0], [&"leg2", 1.0], [&"leg4", 1.0], [&"leg5", -1.0]]


func _segments() -> void:
	segment(&"body", &"root", Vector3(0, 0.36, 0))
	for i in 6:
		var sd := 1.0 if i % 2 == 0 else -1.0
		var z := 0.24 - (i / 2) * 0.24
		segment(StringName("leg%d" % i), &"body", Vector3(sd * 0.22, 0.02, z), Vector3(0, sd * (-0.45 + (i / 2) * 0.45), 0))
	segment(&"tail1", &"body", Vector3(0, 0.08, -0.34), Vector3(-0.62, 0, 0))
	segment(&"tail2", &"tail1", Vector3(0, 0.28, 0), Vector3(0.16, 0, 0))
	segment(&"tail3", &"tail2", Vector3(0, 0.27, 0), Vector3(0.62, 0, 0))
	segment(&"laser", &"tail3", Vector3(0, 0.27, 0), Vector3(-0.10, 0, 0))
	muzzle = [&"laser", Vector3(0, 0.05, 0.40)]
	kick = 0.12
	portrait = {"at": Vector3(0, 0.86, -0.05), "dist": 2.9, "yaw": 0.65, "pitch": 0.16}


func _build(k: Kit) -> void:
	at(k, &"body")
	k.push(Vector3(0, 0.0, 0.0))
	k.box(Vector3(0.44, 0.17, 0.74), Pal.STEEL_DARK, {"tw": 0.9, "c": 0.04})
	k.pop()
	# drei Panzerringe
	for i in 3:
		k.push(Vector3(0, 0.075 + 0.008 * i, 0.20 - i * 0.24), Vector3(0.06, 0, 0))
		k.box(Vector3(0.54 - i * 0.05, 0.14, 0.23), Pal.STEEL, {"tw": 0.74, "td": 0.86, "c": 0.035})
		if k.near:
			for s: float in [-1.0, 1.0]:
				k.bolt(Vector3(s * 0.17, 0.072, 0), Vector3.ZERO, 0.016)
		k.pop()
		k.push(Vector3(0, 0.155 + 0.008 * i, 0.20 - i * 0.24))
		k.box(Vector3(0.11, 0.03, 0.17), Pal.YELLOW, {"c": 0.01})
		k.pop()
	# Kopfplatte mit zwei Augen
	k.push(Vector3(0, 0.02, 0.39))
	k.box(Vector3(0.42, 0.18, 0.16), Pal.STEEL, {"tw": 0.8, "td": 0.6, "oz": -0.03, "c": 0.035})
	k.push(Vector3(0, 0.005, 0.072), Vector3(-0.17, 0, 0))
	k.box(Vector3(0.34, 0.075, 0.03), Pal.BLACK, {"c": 0.01})
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.095, 0, 0.018))
		k.box(Vector3(0.10, 0.04, 0.02), Pal.EYE_F10, {"flat": true})
		k.pop()
	k.pop()
	k.pop()
	# kurze Kieferklauen
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.15, -0.06, 0.46), Vector3(0.25, s * -0.30, 0))
		k.box(Vector3(0.075, 0.07, 0.22), Pal.YELLOW, {"tw": 0.8, "td": 0.8, "c": 0.018})
		k.pop()
	if k.near:
		k.push(Vector3(0.262, 0.045, -0.04), Vector3(0, PI / 2, 0))
		k.number("04", 0.07, Pal.GRAPHITE)
		k.pop()
	# sechs Beine
	for i in 6:
		at(k, StringName("leg%d" % i))
		var sd := 1.0 if i % 2 == 0 else -1.0
		k.push(Vector3(sd * 0.13, 0.08, 0), Vector3(0, 0, sd * 0.62))
		k.box(Vector3(0.30, 0.085, 0.10), Pal.STEEL_MID, {"c": 0.02})
		k.pop()
		k.push(Vector3(sd * 0.25, 0.165, 0), Vector3(PI / 2, 0, 0))
		k.cyl(0.058, 0.058, 0.12, Pal.YELLOW, {"n": 8, "c": 0.012})
		k.pop()
		var a := Vector3(sd * 0.25, 0.165, 0)
		var b := Vector3(sd * 0.40, -0.36, 0)
		k.tube([a, a.lerp(b, 0.45), b], [0.052, 0.044, 0.018], [Pal.GRAPHITE, Pal.STEEL_DARK], {"n": 6})
	# Schwanz
	var glow := Pal.glow("ff9a3d", Pal.G.HEAT)
	for i in 3:
		at(k, StringName("tail%d" % (i + 1)))
		var w := 0.19 - i * 0.022
		k.push(Vector3(0, 0.12, 0))
		k.box(Vector3(w, 0.22, w * 0.95), Pal.STEEL, {"tw": 0.84, "td": 0.84, "c": 0.025})
		k.push(Vector3(0, 0.0, -w * 0.47))
		k.box(Vector3(w * 0.42, 0.17, 0.05), Pal.YELLOW, {"c": 0.012})
		k.pop()
		k.pop()
		k.push(Vector3(0, 0.245, 0))
		k.cyl(w * 0.50, w * 0.50, 0.05, glow, {"n": 9, "c": 0.0})
		k.pop()
		k.push(Vector3.ZERO, Vector3(0, 0, PI / 2))
		k.cyl(w * 0.44, w * 0.44, w * 1.08, Pal.GRAPHITE, {"n": 8, "c": 0.012})
		k.pop()
	# Laserkopf (zielt entlang +z)
	at(k, &"laser")
	var f := 1.0 if k.near else 1.28
	k.push(Vector3(0, 0.06, 0.08), Vector3.ZERO, Vector3.ONE * f)
	k.box(Vector3(0.24, 0.22, 0.34), Pal.YELLOW, {"tw": 0.84, "td": 0.86, "c": 0.04})
	k.push(Vector3(0, -0.02, 0.20), Vector3(PI / 2, 0, 0))
	k.cyl(0.115, 0.095, 0.12, Pal.GRAPHITE, {"n": 10, "c": 0.015})
	k.push(Vector3(0, 0.062, 0))
	k.lathe([Vector2(0.078, 0.0), Vector2(0.05, 0.03), Vector2(0, 0.04)], [Pal.glow("ff7a2f")], {"n": 10})
	k.pop()
	k.pop()
	k.push(Vector3(0, 0.12, -0.03))
	k.box(Vector3(0.14, 0.05, 0.20), Pal.GRAPHITE, {"c": 0.012})
	k.pop()
	if k.near:
		for s: float in [-1.0, 1.0]:
			k.push(Vector3(s * 0.112, 0.0, -0.02), Vector3(0, s * PI / 2, 0))
			k.hazard(0.18, 0.07, 0.035, null, null, 0.012)
			k.pop()
			k.push(Vector3(s * 0.10, -0.07, 0.19), Vector3(PI / 2, 0, 0))
			k.cyl(0.02, 0.016, 0.16, Pal.CHROME, {"n": 6, "c": 0.0})
			k.pop()
	k.pop()


func _pose(r: Rig, s: RigState) -> void:
	Parts.crawl(r, s, LEGS, 0.42, 0.34)
	var body := r.seg(&"body")
	r.pos[body] = Vector3(0, sin(s.t * 2.0) * 0.012 + absf(sin(s.stride)) * 0.03 * s.speed, 0)
	r.rot[body] = Vector3(0, 0, sin(s.stride) * 0.04 * s.speed)
	var idle := 1.0 - s.aiming
	var beam := s.ability_wave()
	var hit := s.recoil(6.0) * 1.5
	var charge := s.windup
	r.rot[r.seg(&"tail1")] = Vector3(sin(s.t * 1.3) * 0.05 * idle + 0.10 * s.lean() - 0.14 * charge, s.aim * 0.35 + sin(s.t * 0.8) * 0.12 * idle, 0)
	r.rot[r.seg(&"tail2")] = Vector3(sin(s.t * 1.3 + 0.8) * 0.06 * idle - 0.12 * charge + 0.10 * hit, s.aim * 0.3, 0)
	r.rot[r.seg(&"tail3")] = Vector3(sin(s.t * 1.3 + 1.6) * 0.07 * idle + 0.10 * hit, s.aim * 0.2, 0)
	r.rot[r.seg(&"laser")] = Vector3(0.16 * idle + 0.12 * s.aiming - 0.20 * hit + sin(s.t * 60.0) * 0.012 * beam, s.aim * 0.15, 0)
