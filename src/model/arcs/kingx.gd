extends ArcModel
## Kingx – Factory 10, Frontliner. Gebückter Affe aus Stahl: lange Arme, an jeder Faust eine Trennscheibe,
## orange Schulterkugeln, gelbe Krone. Die Abluftschlitze glühen, je wütender er wird.
## Erkennungsteil klein: die zwei großen Scheiben.


func _segments() -> void:
	segment(&"hips", &"root", Vector3(0, 0.46, -0.10))
	segment(&"thighL", &"hips", Vector3(0.18, 0, 0))
	segment(&"shinL", &"thighL", Vector3(0.02, -0.20, 0.06))
	segment(&"thighR", &"hips", Vector3(-0.18, 0, 0))
	segment(&"shinR", &"thighR", Vector3(-0.02, -0.20, 0.06))
	segment(&"torso", &"hips", Vector3(0, 0.08, 0), Vector3(0.30, 0, 0))
	segment(&"head", &"torso", Vector3(0, 0.50, 0.24), Vector3(-0.26, 0, 0))
	segment(&"armL", &"torso", Vector3(0.43, 0.44, 0.04), Vector3(-0.42, 0, 0.30))
	segment(&"foreL", &"armL", Vector3(0.0, -0.30, 0.0), Vector3(-0.34, 0, -0.16))
	segment(&"sawL", &"foreL", Vector3(0.10, -0.26, 0.08), Vector3(1.15, 0, -0.42))
	segment(&"armR", &"torso", Vector3(-0.43, 0.44, 0.04), Vector3(-0.42, 0, -0.30))
	segment(&"foreR", &"armR", Vector3(0.0, -0.30, 0.0), Vector3(-0.34, 0, 0.16))
	segment(&"sawR", &"foreR", Vector3(-0.10, -0.26, 0.08), Vector3(1.15, 0, 0.42))
	muzzle = [&"sawR", Vector3(0, 0, 0.2)]
	blades = [[&"foreR", Vector3(-0.04, -0.16, 0.02), Vector3(-0.12, -0.62, 0.10), 0], [&"foreL", Vector3(0.04, -0.16, 0.02), Vector3(0.12, -0.62, 0.10), 1]]
	portrait = {"at": Vector3(0, 0.92, 0.25), "dist": 2.3, "yaw": -0.5, "pitch": 0.10}


func _build(k: Kit) -> void:
	var saw := 0.27 if k.near else 0.335
	at(k, &"hips")
	k.box(Vector3(0.40, 0.18, 0.30), Pal.GRAPHITE, {"tw": 1.1})
	for n: StringName in [&"L", &"R"]:
		var sd := 1.0 if n == &"L" else -1.0
		at(k, StringName("thigh" + n))
		k.push(Vector3(sd * 0.01, -0.09, 0.03), Vector3(-0.25, 0, 0))
		k.box(Vector3(0.21, 0.24, 0.23), Pal.STEEL_DARK, {"c": 0.03})
		k.pop()
		at(k, StringName("shin" + n))
		k.push(Vector3(0, -0.06, -0.02))
		k.box(Vector3(0.20, 0.20, 0.22), Pal.STEEL, {"tw": 0.86, "c": 0.025})
		k.pop()
		k.push(Vector3(0, -0.13, 0.0))
		Parts.foot(k, 0.25, 0.13, 0.36, Pal.ORANGE)
		k.pop()
	at(k, &"torso")
	k.push(Vector3(0, 0.08, 0))
	k.box(Vector3(0.42, 0.22, 0.32), Pal.STEEL_DARK, {"tw": 1.25, "td": 1.15})
	k.pop()
	k.push(Vector3(0, 0.36, -0.02))
	k.box(Vector3(0.72, 0.40, 0.46), Pal.STEEL, {"tw": 0.82, "td": 0.86, "oz": 0.03, "c": 0.055})
	k.pop()
	# Brust mit glühenden Schlitzen
	k.push(Vector3(0, 0.33, 0.225), Vector3(-0.04, 0, 0))
	k.plate(PackedVector2Array([Vector2(-0.27, 0.16), Vector2(0.27, 0.16), Vector2(0.24, -0.09), Vector2(0.10, -0.18), Vector2(-0.10, -0.18), Vector2(-0.24, -0.09)]), 0.07, Pal.STEEL_MID, {"front": Pal.GRAPHITE, "c": 0.02})
	for s: float in [-1.0, 1.0]:
		for i in 3:
			k.push(Vector3(s * (0.155 - i * 0.012), 0.085 - i * 0.072, 0.045), Vector3(0, 0, s * 0.30))
			k.box(Vector3(0.15, 0.034, 0.03), Pal.glow("ff8a3c", Pal.G.HEAT), {"flat": true})
			k.pop()
	if k.near:
		k.push(Vector3(0, -0.02, 0.04))
		k.emblem_f10(0.055)
		k.pop()
	k.pop()
	# Buckel: Abluftkasten
	k.push(Vector3(0, 0.44, -0.24), Vector3(-0.35, 0, 0))
	k.box(Vector3(0.50, 0.30, 0.20), Pal.GRAPHITE, {"tw": 0.8, "c": 0.03})
	for i in 4 if k.near else 2:
		k.push(Vector3(0, -0.09 + i * (0.055 if k.near else 0.11), -0.10))
		k.box(Vector3(0.36 - i * 0.02, 0.026 if k.near else 0.05, 0.03), Pal.glow("ff8a3c", Pal.G.HEAT), {"flat": true})
		k.pop()
	k.pop()
	if k.near:
		k.push(Vector3(0.20, 0.50, 0.20), Vector3(-0.5, 0, 0))
		k.number("05", 0.07, Pal.GRAPHITE)
		k.pop()
		for s: float in [-1.0, 1.0]:
			k.tube([Vector3(s * 0.16, 0.10, 0.15), Vector3(s * 0.24, 0.02, 0.20), Vector3(s * 0.20, -0.06, 0.10)], [0.022], [Pal.BLACK], {"n": 6})
	at(k, &"head")
	k.push(Vector3(0, 0.05, 0.02))
	k.box(Vector3(0.30, 0.22, 0.27), Pal.STEEL, {"tw": 0.76, "td": 0.8, "oz": -0.02, "c": 0.035})
	k.pop()
	# wütender Blick: zwei schräge Schlitze
	k.push(Vector3(0, 0.055, 0.145))
	k.box(Vector3(0.27, 0.09, 0.05), Pal.BLACK, {"c": 0.012})
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.065, 0.0, 0.025), Vector3(0, 0, s * 0.32))
		k.box(Vector3(0.085, 0.034, 0.02), Pal.EYE_F10, {"flat": true})
		k.pop()
	k.pop()
	# Unterkiefer mit Gitter
	k.push(Vector3(0, -0.055, 0.115))
	k.box(Vector3(0.26, 0.11, 0.17), Pal.STEEL_DARK, {"tw": 1.08, "c": 0.025})
	if k.near:
		for i in 5:
			k.push(Vector3(-0.08 + i * 0.04, 0.0, 0.087))
			k.box(Vector3(0.018, 0.07, 0.012), Pal.BLACK, {"flat": true})
			k.pop()
	k.pop()
	# Krone
	for i in 3:
		var x := (i - 1) * 0.10
		var h := 0.20 if i == 1 else 0.14
		k.push(Vector3(x, 0.15, -0.02), Vector3(-0.22, 0, -x * 1.6))
		k.plate(PackedVector2Array([Vector2(-0.045, 0), Vector2(0.045, 0), Vector2(0.03, h * 0.6), Vector2(0, h), Vector2(-0.03, h * 0.6)]), 0.07, Pal.YELLOW, {"c": 0.014})
		k.pop()
	# Arme
	for n: StringName in [&"L", &"R"]:
		var sd := 1.0 if n == &"L" else -1.0
		at(k, StringName("arm" + n))
		k.push(Vector3(sd * 0.02, 0.03, 0))
		k.ball(Vector3(0.21, 0.20, 0.22), Pal.ORANGE, {"n": 10, "m": 6})
		k.pop()
		if k.near:
			k.push(Vector3(sd * 0.02, 0.0, 0), Vector3(0, 0, sd * -0.2))
			k.cyl(0.222, 0.222, 0.05, Pal.GRAPHITE, {"n": 12, "c": 0.01})
			k.pop()
			k.push(Vector3(sd * 0.02, 0.20, 0.04))
			k.cyl(0.05, 0.04, 0.03, Pal.STEEL, {"n": 8, "c": 0.006})
			k.pop()
		k.push(Vector3(0, -0.20, 0))
		k.box(Vector3(0.15, 0.22, 0.17), Pal.GRAPHITE, {"c": 0.025})
		k.pop()
		at(k, StringName("fore" + n))
		k.push(Vector3(0, -0.13, 0.0))
		k.box(Vector3(0.23, 0.32, 0.25), Pal.STEEL, {"tw": 0.72, "td": 0.72, "c": 0.035})
		k.pop()
		k.push(Vector3(0, -0.32, 0.0))
		k.box(Vector3(0.21, 0.13, 0.22), Pal.GRAPHITE, {"c": 0.03})
		k.pop()
		if k.near:
			Parts.piston(k, Vector3(-sd * 0.10, -0.24, -0.10), Vector3(-sd * 0.06, 0.06, -0.08), 0.024)
			k.push(Vector3(sd * 0.105, -0.12, 0.0), Vector3(0, sd * PI / 2, sd * 0.0))
			k.push(Vector3(0, 0.02, 0.0), Vector3(-0.10, 0, 0))
			k.hazard(0.15, 0.06, 0.03, Pal.ORANGE, Pal.BLACK, 0.008)
			k.pop()
			k.pop()
		at(k, StringName("saw" + n))
		# Scheibe liegt quer (Achse y), oben die halbe Schutzhaube
		k.push(Vector3.ZERO, Vector3(PI / 2, 0, 0))
		k.plate(Kit.gear(saw * 0.84, saw, 16 if k.near else 11), 0.03, Pal.CHROME, {"c": 0.0, "side": Pal.STEEL_MID})
		k.pop()
		k.cyl(saw * 0.42, saw * 0.42, 0.07, Pal.ORANGE, {"n": 10, "c": 0.015})
		k.cyl(saw * 0.18, saw * 0.18, 0.11, Pal.GRAPHITE, {"n": 8, "c": 0.012})


## Rechts, links, mit beiden Armen, dann ist der Puls voll und der Drehangriff kommt (Nutzer, 28.12.2026).
## Der Schlag mit beiden Armen ist ein gewöhnlicher Schlag: Er sieht nur anders aus.
func _pose(r: Rig, s: RigState) -> void:
	Parts.biped(r, s, 0.5, 0.05)
	var k := s.strike
	var p := s.sweep
	var both := s.heavy or s.step % 3 == 2
	var side := -1 if s.step % 3 == 0 else 1
	var turn := (0.0 if both else side * lerpf(0.60, -0.70, p)) * k
	var lean := (lerpf(-0.24, 0.34, p) if both else lerpf(-0.06, 0.20, p)) * k
	r.rot[r.seg(&"torso")] = Vector3(0.06 * s.lean() + sin(s.t * 2.4) * 0.015 + lean, sin(s.stride) * 0.10 * s.speed + turn, 0)
	r.rot[r.seg(&"head")] = Vector3(-lean * 0.6, s.aim * 0.6 + sin(s.t * 0.9) * 0.14 * (1.0 - s.aiming) - turn * 0.8, 0)
	var spin := s.t * (3.0 + 30.0 * maxf(s.aiming, s.ability_wave()))
	r.rot[r.seg(&"sawL")] = Vector3(0, spin, 0)
	r.rot[r.seg(&"sawR")] = Vector3(0, -spin, 0)
	var sway := sin(s.stride) * 0.35 * s.speed
	for sd: int in [1, -1]:
		var n := "L" if sd > 0 else "R"
		var mine := k if both or sd == side else 0.0
		# Der freie Arm schwingt gegen den Schlag nach hinten
		var idle := Vector3(-0.10 * s.aiming - sway * sd + 0.45 * (k - mine), 0, 0)
		var cut := Vector3(0.10, sd * lerpf(0.75, -1.30 if both else -1.95, p), sd * lerpf(1.45, 1.25, p))
		r.rot[r.seg(StringName("arm" + n))] = idle.lerp(cut, mine)
		r.rot[r.seg(StringName("fore" + n))] = Vector3(-0.10 * s.aiming, 0, 0).lerp(Vector3(0.36, 0, sd * 0.16), mine)
	r.pos[r.seg(&"hips")] += Vector3(0, -0.04 * k * (1.0 - p), lerpf(-0.12, 0.40, p) * k)
	if s.ability_on():
		# Drehangriff: anderthalb Runden mit ausgestreckten Armen
		var w := s.ability_wave()
		var q := clampf(s.ability / s.ability_len, 0.0, 1.0)
		r.rot[r.seg(&"hips")].y += Parts.ease_out(q) * TAU * 1.5
		r.pos[r.seg(&"hips")].y -= 0.05 * w
		var open := 1.0 - smoothstep(0.75, 1.0, q)
		for sd: int in [1, -1]:
			var n := "L" if sd > 0 else "R"
			r.rot[r.seg(StringName("arm" + n))] = r.rot[r.seg(StringName("arm" + n))].lerp(Vector3(0.10, 0, sd * 1.42), open)
			r.rot[r.seg(StringName("fore" + n))] = r.rot[r.seg(StringName("fore" + n))].lerp(Vector3(0.36, 0, sd * 0.16), open)
			r.scl[r.seg(StringName("fore" + n))] = Vector3.ONE * (1.0 + 0.22 * open)
