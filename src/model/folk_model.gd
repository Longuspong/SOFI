class_name FolkModel
extends ArcModel
## Grundfigur der Bewohner: bio-exo-menschliche Solaris und die Rivalen.
## Eine Person ändert nur Kleidung, Haar, Maske und Beiwerk (look).

## Farben und Merkmale der Person
var look := {}


func _look() -> Dictionary:
	return {}


func _segments() -> void:
	look = _look()
	var hy: float = 0.60 * look.get("tall", 1.0)
	segment(&"hips", &"root", Vector3(0, hy, 0))
	segment(&"thighL", &"hips", Vector3(0.095, -0.02, 0))
	segment(&"shinL", &"thighL", Vector3(0, -0.26, 0))
	segment(&"thighR", &"hips", Vector3(-0.095, -0.02, 0))
	segment(&"shinR", &"thighR", Vector3(0, -0.26, 0))
	segment(&"torso", &"hips", Vector3(0, 0.06, 0))
	segment(&"head", &"torso", Vector3(0, 0.44, 0.0))
	segment(&"hair", &"head", Vector3(0, 0.20, -0.04))
	segment(&"armL", &"torso", Vector3(0.215, 0.33, 0), Vector3(0, 0, 0.14))
	segment(&"foreL", &"armL", Vector3(0.0, -0.22, 0))
	segment(&"armR", &"torso", Vector3(-0.215, 0.33, 0), Vector3(0, 0, -0.14))
	segment(&"foreR", &"armR", Vector3(0.0, -0.22, 0))
	segment(&"skirt", &"hips", Vector3(0, 0.04, 0))
	# Nah am Gesicht; nur wer etwas Hohes auf dem Kopf trägt, braucht mehr Platz
	var tall_head: bool = look.get("style", "") == "crown"
	portrait = {"at": Vector3(0, hy + (0.70 if tall_head else 0.655), 0.02), "dist": 1.45 if tall_head else 1.16, "yaw": -0.45, "pitch": 0.05}


func _build(k: Kit) -> void:
	var skin: Color = look.get("skin", Pal.c("e8c6a2"))
	var cloth: Color = look.get("cloth", Pal.c("4a9a68", Pal.M.CLOTH))
	var cloth2: Color = look.get("cloth2", Pal.c("f3e9cf", Pal.M.CLOTH))
	var trim: Color = look.get("trim", Pal.GOLD)
	var boot: Color = look.get("boot", Pal.BARK_DARK)
	var hair: Color = look.get("hair", Pal.LEAF)
	var exo: Color = look.get("exo", Pal.WOOD)
	var wide: float = look.get("wide", 1.0)
	at(k, &"hips")
	k.box(Vector3(0.23 * wide, 0.14, 0.17), Pal.dark(cloth, 0.12), {"c": 0.03})
	for n: StringName in [&"L", &"R"]:
		at(k, StringName("thigh" + n))
		k.push(Vector3(0, -0.12, 0))
		k.box(Vector3(0.115, 0.25, 0.13), Pal.dark(cloth, 0.22), {"c": 0.025})
		k.pop()
		at(k, StringName("shin" + n))
		k.push(Vector3(0, -0.10, 0))
		k.box(Vector3(0.105, 0.24, 0.12), boot, {"c": 0.022, "tw": 1.1})
		k.pop()
		k.push(Vector3(0, -0.265, 0.03))
		k.box(Vector3(0.12, 0.10, 0.22), boot, {"c": 0.025, "td": 0.75, "oz": -0.02})
		k.pop()
		k.push(Vector3(0, 0.02, 0.05))
		k.box(Vector3(0.10, 0.08, 0.07), exo, {"c": 0.02})
		k.pop()
	at(k, &"torso")
	k.push(Vector3(0, 0.19, 0))
	k.box(Vector3(0.29 * wide, 0.38, 0.20), cloth, {"tw": 1.14, "td": 1.05, "c": 0.045})
	k.pop()
	# Latz mit Saum
	k.push(Vector3(0, 0.20, 0.104), Vector3(-0.03, 0, 0))
	k.plate(PackedVector2Array([Vector2(-0.075, -0.19), Vector2(0.075, -0.19), Vector2(0.11, 0.17), Vector2(-0.11, 0.17)]), 0.03, cloth2, {"c": 0.008})
	if k.near:
		k.push(Vector3(0, 0.05, 0.017))
		if look.get("rogue", false):
			k.decal(Kit.ngon(0.045, 4, PI / 4), trim)
		else:
			k.emblem_solaris(0.052, 0.012)
		k.pop()
	k.pop()
	k.push(Vector3(0, 0.05, 0))
	k.box(Vector3(0.31 * wide, 0.05, 0.22), trim, {"c": 0.012})
	k.pop()
	# Kragen
	k.push(Vector3(0, 0.39, -0.005))
	k.lathe([Vector2(0.135 * wide, -0.03), Vector2(0.115, 0.035), Vector2(0.08, 0.045)], [Pal.dark(cloth, 0.1), trim], {"n": 9, "sz": 0.85})
	k.pop()
	at(k, &"head")
	k.push(Vector3(0, -0.01, 0))
	k.cyl(0.05, 0.05, 0.10, Pal.dark(skin, 0.14), {"n": 7, "c": 0.0})
	k.pop()
	k.push(Vector3(0, 0.125, 0.01))
	k.box(Vector3(0.195, 0.21, 0.20), skin, {"tw": 1.06, "td": 1.05, "c": 0.055})
	k.pop()
	_face(k, skin)
	at(k, &"hair")
	_hair(k, hair, trim)
	for n: StringName in [&"L", &"R"]:
		var sd := 1.0 if n == &"L" else -1.0
		at(k, StringName("arm" + n))
		k.push(Vector3(sd * 0.01, 0.0, 0))
		if look.get("leaf_shoulders", false):
			k.push(Vector3(0, 0.05, 0), Vector3(0, 0, sd * -1.1))
			k.leaf(0.24, 0.20, Pal.LEAF, {"bend": -0.5, "rows": 3})
			k.pop()
		k.box(Vector3(0.125, 0.13, 0.15), look.get("shoulder", exo), {"c": 0.03, "tw": 0.86})
		k.pop()
		k.push(Vector3(0, -0.13, 0))
		k.box(Vector3(0.08, 0.17, 0.09), cloth, {"c": 0.02})
		k.pop()
		at(k, StringName("fore" + n))
		k.push(Vector3(0, -0.08, 0))
		k.box(Vector3(0.088, 0.17, 0.095), cloth2, {"c": 0.02, "tw": 0.9})
		k.pop()
		k.push(Vector3(0, -0.19, 0))
		k.box(Vector3(0.065, 0.075, 0.075), look.get("glove", skin), {"c": 0.018})
		k.pop()
	at(k, &"skirt")
	_skirt(k, cloth, trim)
	_extra(k)


func _face(k: Kit, skin: Color) -> void:
	if look.has("visor"):
		k.push(Vector3(0, 0.14, 0.11))
		k.box(Vector3(0.21, 0.065, 0.05), Pal.BLACK, {"c": 0.014})
		k.push(Vector3(0, 0, 0.021))
		k.box(Vector3(0.17, 0.026 if k.near else 0.038, 0.02), look.visor, {"flat": true})
		k.pop()
		k.pop()
	else:
		for s: float in [-1.0, 1.0]:
			k.push(Vector3(s * 0.05, 0.13, 0.115))
			k.box(Vector3(0.036, 0.046, 0.016), look.get("eye", Pal.c("2b2f3f")), {"flat": true})
			k.pop()
			if k.near:
				k.push(Vector3(s * 0.05, 0.172, 0.114), Vector3(0, 0, s * -0.12))
				k.box(Vector3(0.055, 0.014, 0.018), look.get("brow", Pal.BARK_DARK), {"flat": true})
				k.pop()
		if k.near:
			k.push(Vector3(0, 0.10, 0.118))
			k.box(Vector3(0.026, 0.045, 0.026), Pal.dark(skin, 0.08), {"flat": true})
			k.pop()
	if look.has("mask"):
		k.push(Vector3(0, 0.055, 0.10))
		k.box(Vector3(0.18, 0.09, 0.06), look.mask, {"c": 0.02, "tw": 1.05})
		k.pop()
	elif k.near:
		k.push(Vector3(0, 0.055, 0.113))
		k.box(Vector3(0.06, 0.012, 0.01), Pal.dark(skin, 0.35), {"flat": true})
		k.pop()
	if look.has("beard"):
		k.push(Vector3(0, 0.02, 0.10))
		k.lathe([Vector2(0.0, -0.17), Vector2(0.055, -0.08), Vector2(0.10, 0.02), Vector2(0.085, 0.06)], [look.beard], {"n": 7, "sz": 0.7})
		k.pop()


func _hair(k: Kit, hair: Color, trim: Color) -> void:
	match look.get("style", "leaf"):
		"leaf":
			# Haare aus Blättern
			k.push(Vector3(0, -0.015, 0.03))
			k.lathe([Vector2(0.125, -0.05), Vector2(0.13, 0.01), Vector2(0.075, 0.065), Vector2(0, 0.08)], [hair], {"n": 9})
			k.pop()
			for i in 5:
				var a := PI + (i - 2) * 0.62
				k.push(Vector3(sin(a) * 0.09, 0.02, cos(a) * 0.09 + 0.02), Vector3(0, a, 0))
				k.push(Vector3.ZERO, Vector3(1.35, 0, 0))
				k.leaf(0.26, 0.13, hair if i % 2 == 0 else Pal.light(hair, 0.15), {"bend": -0.8, "rows": 3})
				k.pop()
				k.pop()
		"bun":
			k.push(Vector3(0, -0.015, 0.03))
			k.lathe([Vector2(0.125, -0.06), Vector2(0.132, 0.01), Vector2(0.08, 0.06), Vector2(0, 0.075)], [hair], {"n": 9})
			k.pop()
			k.push(Vector3(0, 0.09, -0.05))
			k.ball(Vector3.ONE * 0.075, hair, {"n": 8, "m": 5})
			k.pop()
			k.push(Vector3(0.05, 0.10, 0.02), Vector3(0.5, 0.3, -0.9))
			k.leaf(0.16, 0.09, Pal.LEAF_LIGHT, {"bend": 0.5, "rows": 3})
			k.pop()
		"hood":
			k.push(Vector3(0, -0.07, 0.015))
			k.lathe([Vector2(0.145, -0.14), Vector2(0.155, 0.0), Vector2(0.12, 0.13), Vector2(0.03, 0.18)], [hair], {"n": 9, "sz": 0.92})
			k.pop()
		"hat":
			k.push(Vector3(0, 0.0, 0.03), Vector3(-0.08, 0, 0))
			k.lathe([Vector2(0.24, -0.02), Vector2(0.25, 0.015), Vector2(0.13, 0.03), Vector2(0.115, 0.13), Vector2(0, 0.15)], [hair, hair, trim, hair], {"n": 10})
			k.pop()
		"crown":
			# Rahrion: Geweih aus goldenen Ästen
			k.push(Vector3(0, -0.015, 0.03))
			k.lathe([Vector2(0.125, -0.06), Vector2(0.132, 0.01), Vector2(0.08, 0.06), Vector2(0, 0.075)], [hair], {"n": 9})
			k.pop()
			for s: float in [-1.0, 1.0]:
				k.tube([Vector3(s * 0.09, 0.0, 0.03), Vector3(s * 0.19, 0.13, 0.0), Vector3(s * 0.17, 0.30, 0.02), Vector3(s * 0.22, 0.42, 0.03)], [0.026, 0.022, 0.016, 0.004], [trim], {"n": 5})
				k.tube([Vector3(s * 0.185, 0.16, 0.0), Vector3(s * 0.27, 0.23, 0.02), Vector3(s * 0.29, 0.32, 0.02)], [0.016, 0.012, 0.003], [trim], {"n": 5})
			k.push(Vector3(0, 0.0, 0.15))
			k.ball(Vector3.ONE * 0.03, Pal.glow("a6f27c"), {"n": 6, "m": 4})
			k.pop()
		"mohawk":
			k.push(Vector3(0, 0.03, 0.0))
			k.box(Vector3(0.055, 0.15, 0.26), hair, {"tw": 0.4, "td": 0.85, "oz": -0.03, "c": 0.015})
			k.pop()
		"helmet":
			k.push(Vector3(0, -0.04, 0.03))
			k.lathe([Vector2(0.14, -0.10), Vector2(0.15, 0.02), Vector2(0.10, 0.10), Vector2(0, 0.13)], [hair], {"n": 9})
			k.pop()
			k.push(Vector3(0, 0.06, 0.0))
			k.box(Vector3(0.03, 0.09, 0.27), trim, {"c": 0.01, "tw": 0.6})
			k.pop()


func _skirt(k: Kit, cloth: Color, trim: Color) -> void:
	match look.get("skirt", "short"):
		"short":
			for s: float in [-1.0, 1.0]:
				k.push(Vector3(s * 0.075, -0.09, 0.095), Vector3(-0.12, 0, s * 0.06))
				k.plate(PackedVector2Array([Vector2(-0.06, -0.12), Vector2(0.06, -0.12), Vector2(0.07, 0.10), Vector2(-0.07, 0.10)]), 0.025, cloth, {"c": 0.006})
				k.pop()
			k.push(Vector3(0, -0.12, -0.10), Vector3(0.12, 0, 0))
			k.plate(PackedVector2Array([Vector2(-0.13, -0.17), Vector2(0.13, -0.17), Vector2(0.14, 0.12), Vector2(-0.14, 0.12)]), 0.025, cloth, {"c": 0.006})
			k.pop()
		"long":
			k.lathe([Vector2(0.24, -0.46), Vector2(0.245, -0.42), Vector2(0.17, -0.05), Vector2(0.15, 0.04)], [trim, cloth, cloth], {"n": 10, "sz": 0.88, "bottom": Pal.dark(cloth, 0.4)})


## Beiwerk einzelner Personen
func _extra(_k: Kit) -> void:
	pass


func _pose(r: Rig, s: RigState) -> void:
	Parts.biped(r, s, 0.66, 0.045)
	var go := clampf(s.speed, 0.0, 1.3)
	var talk := s.aiming
	r.rot[r.seg(&"torso")] = Vector3(0.05 * go + sin(s.t * 1.7) * 0.012, -sin(s.stride) * 0.10 * go, 0)
	r.rot[r.seg(&"head")] = Vector3(sin(s.t * 6.0) * 0.06 * talk, s.aim * 0.6 + sin(s.t * 0.7) * 0.16 * (1.0 - go) * (1.0 - talk), 0)
	r.rot[r.seg(&"hair")] = Vector3(sin(s.t * 1.9) * 0.03 - 0.10 * go, 0, 0)
	r.rot[r.seg(&"armL")] = Vector3(sin(s.stride) * 0.7 * go - talk * (0.55 + 0.35 * sin(s.t * 4.2)), 0, 0.12 * talk)
	r.rot[r.seg(&"armR")] = Vector3(-sin(s.stride) * 0.7 * go - talk * 0.18, 0, 0)
	r.rot[r.seg(&"foreL")] = Vector3(-0.22 - 0.4 * go - 0.7 * talk, 0, 0)
	r.rot[r.seg(&"foreR")] = Vector3(-0.22 - 0.4 * go, 0, 0)
	r.rot[r.seg(&"skirt")] = Vector3(-0.05 * go, 0, sin(s.stride) * 0.05 * go)
