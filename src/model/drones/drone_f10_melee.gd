extends ArcModel
## Sägekrabbler – Kasten auf vier Krabbelbeinen, vorn ein großes Sägeblatt.

const LEGS := [[&"leg0", 1.0], [&"leg1", -1.0], [&"leg3", -1.0], [&"leg2", 1.0]]


func _segments() -> void:
	segment(&"body", &"root", Vector3(0, 0.24, 0))
	for i in 4:
		var sd := 1.0 if i % 2 == 0 else -1.0
		segment(StringName("leg%d" % i), &"body", Vector3(sd * 0.15, 0, 0.12 if i < 2 else -0.14), Vector3(0, sd * (-0.5 if i < 2 else 0.5), 0))
	segment(&"arm", &"body", Vector3(0, 0.06, 0.18))
	segment(&"saw", &"arm", Vector3(0, 0.02, 0.17))
	muzzle = [&"saw", Vector3.ZERO]
	blades = [[&"arm", Vector3(0, 0.02, 0.05), Vector3(0, 0.02, 0.42), -1]]


func _build(k: Kit) -> void:
	at(k, &"body")
	k.box(Vector3(0.32, 0.17, 0.40), Pal.YELLOW, {"tw": 0.82, "td": 0.86, "c": 0.03})
	k.push(Vector3(0, 0.0, -0.02))
	k.box(Vector3(0.345, 0.06, 0.42), Pal.GRAPHITE, {"c": 0.012})
	k.pop()
	k.push(Vector3(-0.06, 0.105, -0.08))
	k.box(Vector3(0.14, 0.06, 0.16), Pal.STEEL_DARK, {"c": 0.015})
	k.pop()
	k.push(Vector3(0.07, 0.115, 0.06))
	k.cyl(0.055, 0.045, 0.05, Pal.GRAPHITE, {"n": 8, "c": 0.0, "top": Pal.glow("ff7a4a", Pal.G.EYE)})
	k.pop()
	for i in 4:
		at(k, StringName("leg%d" % i))
		var sd := 1.0 if i % 2 == 0 else -1.0
		k.tube([Vector3.ZERO, Vector3(sd * 0.13, 0.08, 0), Vector3(sd * 0.22, -0.24, 0)], [0.036, 0.034, 0.014], [Pal.STEEL_MID, Pal.STEEL_DARK], {"n": 5})
	at(k, &"arm")
	k.box(Vector3(0.09, 0.08, 0.20), Pal.STEEL_DARK, {"c": 0.015})
	at(k, &"saw")
	k.push(Vector3.ZERO, Vector3(0, PI / 2, 0))
	k.plate(Kit.gear(0.175, 0.215, 10), 0.028, Pal.CHROME, {"c": 0.0, "side": Pal.STEEL_MID})
	k.push(Vector3.ZERO, Vector3(PI / 2, 0, 0))
	k.cyl(0.06, 0.06, 0.09, Pal.RED, {"n": 8, "c": 0.01})
	k.pop()
	k.pop()


func _pose(r: Rig, s: RigState) -> void:
	Parts.crawl(r, s, LEGS, 0.5, 0.4)
	# Sägt quer: holt zur Seite aus und zieht das Blatt durch das Ziel. Links und rechts im Wechsel
	var side := 1.0 if s.step % 2 == 0 else -1.0
	var big := 1.4 if s.heavy else 1.0
	r.pos[r.seg(&"body")] = Vector3(0, absf(sin(s.stride)) * 0.03 * s.speed, lerpf(-0.12, 0.34, s.sweep) * s.strike * big)
	r.rot[r.seg(&"body")].y += side * lerpf(0.55, -0.45, s.sweep) * s.strike
	r.rot[r.seg(&"arm")] = Vector3(-0.15 * s.strike, s.aim * 0.5 + side * lerpf(1.0, -0.8, s.sweep) * s.strike, 0)
	r.scl[r.seg(&"arm")] = Vector3.ONE * (1.0 + 0.25 * s.strike * big)
	r.rot[r.seg(&"saw")] = Vector3(s.t * 16.0, 0, 0)
