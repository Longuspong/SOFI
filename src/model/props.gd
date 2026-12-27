class_name Props
extends RefCounted
## Unbewegte Dinge der Welt: Pflanzen, Steine, Wracks, Bauten. Jede Form mit wenigen, großen Flächen;
## v wählt eine Spielart (Zufall mit festem Startwert, also immer gleich).

static var _cache := {}

# Farben der Umgebung: bewusst ruhiger als die Figuren, damit diese herausstechen
static var TRUNK := Pal.c("9a7350", Pal.M.WOOD)
static var TRUNK_DARK := Pal.c("77563f", Pal.M.WOOD)
static var LEAF_A := Pal.c("7fbf6a", Pal.M.LEAF)
static var LEAF_B := Pal.c("9ccf72", Pal.M.LEAF)
static var LEAF_C := Pal.c("5fa565", Pal.M.LEAF)
static var LEAF_D := Pal.c("4a8f63", Pal.M.LEAF)
static var BLOSSOM_A := Pal.c("f3b0c3", Pal.M.LEAF)
static var BLOSSOM_B := Pal.c("f8cdd3", Pal.M.LEAF)
static var BLOSSOM_C := Pal.c("e594ad", Pal.M.LEAF)
static var AUTUMN_A := Pal.c("f0bf5e", Pal.M.LEAF)
static var AUTUMN_B := Pal.c("f6d58a", Pal.M.LEAF)
static var AUTUMN_C := Pal.c("e09a4e", Pal.M.LEAF)
static var ROCK := Pal.c("b9b6ae", Pal.M.STONE)
static var ROCK_LIGHT := Pal.c("d3cfc3", Pal.M.STONE)
static var ROCK_DARK := Pal.c("948f92", Pal.M.STONE)
static var MOSS := Pal.c("8fbf6b", Pal.M.LEAF)
# In der Höhle: Stein in der Farbe der Wände, damit Figuren und Kristalle herausstechen
static var CAVE := Pal.c("8590b0", Pal.M.STONE)
static var CAVE_LIGHT := Pal.c("9ca6c4", Pal.M.STONE)
static var CAVE_DARK := Pal.c("666f90", Pal.M.STONE)
static var CAVE_MOSS := Pal.c("5fa3a0", Pal.M.LEAF)
static var RUIN := Pal.c("cfc5ad", Pal.M.STONE)
static var RUIN_DARK := Pal.c("a99f8c", Pal.M.STONE)


static func mesh(name: StringName, v := 0, near := false) -> ArrayMesh:
	var key := "%s/%d/%s" % [name, v, near]
	if not _cache.has(key):
		var k := Kit.new(Kit.NEAR if near else Kit.FIGHT)
		_build(k, name, v)
		_cache[key] = k.finish(name != &"grass")
	return _cache[key]


static func _rng(name: StringName, v: int) -> RandomNumberGenerator:
	var r := RandomNumberGenerator.new()
	r.seed = hash(String(name)) + v * 7919
	return r


## Baumkrone aus mehreren kantigen Ballen
static func _blobs(k: Kit, r: RandomNumberGenerator, center: Vector3, size: float, count: int, cols: Array) -> void:
	for i in count:
		var a := TAU * i / maxf(1.0, count - 1) + r.randf() * 0.6
		var top := i == count - 1
		var off := Vector3(cos(a) * size * 0.55, -size * 0.10 + r.randf() * size * 0.18, sin(a) * size * 0.55)
		if top:
			off = Vector3(0, size * 0.42, 0)
		var s := size * (0.74 if top else r.randf_range(0.52, 0.68))
		k.push(center + off, Vector3(r.randf() * 0.4, r.randf() * TAU, 0))
		k.ball(Vector3(s, s * 0.80, s), cols[(count if top else i) % cols.size()], {"n": 9, "m": 5})
		k.pop()


static func _build(k: Kit, name: StringName, v: int) -> void:
	var r := _rng(name, v)
	match name:
		&"tree", &"tree_blossom", &"tree_autumn":
			var pal := [LEAF_A, LEAF_C, LEAF_B]
			if name == &"tree_blossom":
				pal = [BLOSSOM_A, BLOSSOM_C, BLOSSOM_B]
			elif name == &"tree_autumn":
				pal = [AUTUMN_A, AUTUMN_C, AUTUMN_B]
			elif v % 3 == 1:
				pal = [LEAF_C, LEAF_D, LEAF_A]
			var h := r.randf_range(1.15, 1.6)
			var bend := Vector3(r.randf_range(-0.18, 0.18), 0, r.randf_range(-0.12, 0.12))
			k.tube([Vector3(0, -0.15, 0), Vector3(bend.x * 0.3, h * 0.5, bend.z * 0.3), Vector3(bend.x, h, bend.z)], [0.21, 0.15, 0.12], [TRUNK_DARK, TRUNK], {"n": 8})
			for i in 3:
				var a := TAU * i / 3.0 + r.randf()
				k.tube([Vector3(cos(a) * 0.08, 0.14, sin(a) * 0.08), Vector3(cos(a) * 0.36, -0.06, sin(a) * 0.36)], [0.09, 0.03], [TRUNK_DARK], {"n": 5})
			_blobs(k, r, Vector3(bend.x, h + 0.35, bend.z), r.randf_range(0.85, 1.08), 5, pal)
		&"tree_layer":
			var h := 0.75
			k.tube([Vector3(0, -0.15, 0), Vector3(0.04, 1.2, 0), Vector3(0, 2.1, 0)], [0.17, 0.12, 0.06], [TRUNK_DARK, TRUNK], {"n": 7})
			for i in 3:
				var rr := 0.98 - i * 0.26
				k.push(Vector3(0, h + i * 0.52, 0), Vector3(r.randf_range(-0.06, 0.06), r.randf() * TAU, r.randf_range(-0.06, 0.06)))
				k.lathe([Vector2(rr * 0.35, 0.02), Vector2(rr, -0.12), Vector2(rr * 0.92, 0.04), Vector2(rr * 0.42, 0.40), Vector2(0, 0.62)], [LEAF_D, LEAF_C, LEAF_C if i % 2 == 0 else LEAF_A, LEAF_A if i % 2 == 0 else LEAF_B], {"n": 11, "bottom": LEAF_D})
				k.pop()
		&"tree_fan":
			var h := r.randf_range(1.3, 1.8)
			var b := r.randf_range(-0.35, 0.35)
			k.tube([Vector3(0, -0.15, 0), Vector3(b * 0.25, h * 0.5, 0), Vector3(b, h, 0)], [0.17, 0.12, 0.10], [TRUNK_DARK, TRUNK], {"n": 7})
			var n := 7
			for i in n:
				k.push(Vector3(b, h - 0.03, 0), Vector3(0, TAU * i / n + r.randf() * 0.2, 0))
				k.push(Vector3(0, 0, 0.05), Vector3(0.70 + 0.26 * (i % 2), 0, 0))
				k.leaf(1.35, 0.56, LEAF_A if i % 2 == 0 else LEAF_B, {"bend": -1.25, "fold": 0.25, "rows": 4, "thick": 0.03, "rib": LEAF_C})
				k.pop()
				k.pop()
			k.push(Vector3(b, h + 0.02, 0))
			k.ball(Vector3(0.17, 0.14, 0.17), Pal.c("f0c76a", Pal.M.PAINT), {"n": 7, "m": 4})
			k.pop()
		&"tree_giant":
			k.lathe([Vector2(1.55, -0.3), Vector2(1.05, 0.35), Vector2(0.82, 1.4), Vector2(0.78, 3.2), Vector2(0.95, 4.4)], [TRUNK_DARK, TRUNK_DARK, TRUNK, TRUNK], {"n": 14, "side_cols": [TRUNK, TRUNK_DARK, TRUNK]})
			for i in 7:
				var a := TAU * i / 7.0 + r.randf() * 0.4
				var l := r.randf_range(2.0, 2.9)
				k.tube([Vector3(cos(a) * 0.7, 0.9, sin(a) * 0.7), Vector3(cos(a) * 1.4, 0.30, sin(a) * 1.4), Vector3(cos(a + 0.2) * l, -0.18, sin(a + 0.2) * l)], [0.36, 0.28, 0.08], [TRUNK_DARK, TRUNK], {"n": 7})
			_blobs(k, r, Vector3(0, 5.2, 0), 3.0, 7, [LEAF_C, LEAF_A, LEAF_D, LEAF_B])
		&"bush":
			var pal := [LEAF_A, LEAF_C] if v % 2 == 0 else [LEAF_B, LEAF_A]
			for i in 3:
				var a := TAU * i / 3.0 + r.randf()
				var s := r.randf_range(0.26, 0.38)
				k.push(Vector3(cos(a) * 0.24, s * 0.55, sin(a) * 0.24), Vector3(0, r.randf() * TAU, 0))
				k.ball(Vector3(s, s * 0.85, s), pal[i % 2], {"n": 8, "m": 5})
				k.pop()
			if v % 3 == 0:
				for i in 5:
					var a := r.randf() * TAU
					k.push(Vector3(cos(a) * 0.38, r.randf_range(0.20, 0.44), sin(a) * 0.38))
					k.ball(Vector3.ONE * 0.05, Pal.c("ee6f7d"), {"n": 5, "m": 3})
					k.pop()
		&"fern":
			var n := 7
			for i in n:
				k.push(Vector3.ZERO, Vector3(0, TAU * i / n + r.randf() * 0.3, 0))
				k.push(Vector3(0, 0.0, 0.03), Vector3(0.38, 0, 0))
				k.leaf(r.randf_range(0.55, 0.78), 0.20, LEAF_C if i % 2 == 0 else LEAF_A, {"bend": -1.35, "rows": 3})
				k.pop()
				k.pop()
		&"big_leaf":
			for i in 3:
				k.push(Vector3.ZERO, Vector3(0, TAU * i / 3.0 + r.randf(), 0))
				k.push(Vector3(0, 0.0, 0.06), Vector3(0.18, 0, 0))
				k.leaf(r.randf_range(0.85, 1.15), 0.62, [LEAF_B, LEAF_A, LEAF_C][i], {"bend": -1.2, "fold": 0.2, "rows": 4, "rib": LEAF_D})
				k.pop()
				k.pop()
		&"grass":
			for i in 9:
				var a := r.randf() * TAU
				var d := r.randf() * 0.20
				k.push(Vector3(cos(a) * d, 0, sin(a) * d), Vector3(r.randf_range(-0.35, 0.35), a, r.randf_range(-0.35, 0.35)))
				var h := r.randf_range(0.16, 0.32)
				k.loft([PackedVector3Array([Vector3(-0.034, 0, 0), Vector3(0.034, 0, 0.010), Vector3(0, 0, -0.022)]), PackedVector3Array([Vector3(0, h, 0)])], [LEAF_A if i % 2 == 0 else LEAF_B], null, null)
				k.pop()
		&"flower":
			var cols := [Pal.c("f6f0dc"), Pal.c("f3c64c"), Pal.c("ee7f9a"), Pal.c("a78be0"), Pal.c("6fc4e8")]
			var col: Color = cols[v % cols.size()]
			for i in 3:
				var a := r.randf() * TAU
				var d := 0.06 + r.randf() * 0.14
				var h := r.randf_range(0.18, 0.32)
				var p := Vector3(cos(a) * d, 0, sin(a) * d)
				k.tube([p, p + Vector3(0, h, 0)], [0.012], [LEAF_C], {"n": 4})
				k.push(p + Vector3(0, h, 0), Vector3(0.25, a, 0))
				for j in 5:
					k.push(Vector3.ZERO, Vector3(0, TAU * j / 5.0, 0))
					k.push(Vector3(0, 0, 0.05), Vector3(-0.25, 0, 0))
					k.box(Vector3(0.062, 0.018, 0.085), col, {"flat": true})
					k.pop()
					k.pop()
				k.ball(Vector3(0.032, 0.026, 0.032), Pal.c("f0b53a"), {"n": 5, "m": 3})
				k.pop()
		&"shroom":
			var cap: Color = [Pal.c("e9795c"), Pal.c("6ec9c0"), Pal.c("b99be6")][v % 3]
			for i in 3:
				var a := TAU * i / 3.0 + r.randf()
				var s := 1.0 if i == 0 else r.randf_range(0.45, 0.65)
				var p := Vector3.ZERO if i == 0 else Vector3(cos(a) * 0.28, 0, sin(a) * 0.28)
				k.push(p, Vector3(r.randf_range(-0.12, 0.12), 0, r.randf_range(-0.12, 0.12)), Vector3.ONE * s)
				k.lathe([Vector2(0.09, -0.05), Vector2(0.065, 0.20), Vector2(0.07, 0.36)], [Pal.CREAM], {"n": 7})
				k.push(Vector3(0, 0.36, 0))
				k.lathe([Vector2(0.10, -0.03), Vector2(0.28, -0.05), Vector2(0.27, 0.03), Vector2(0.17, 0.15), Vector2(0, 0.20)], [Pal.glow("fff2c4") if v % 3 == 1 else Pal.CREAM_DARK, cap, cap, cap], {"n": 9})
				for j in 4:
					var b := TAU * j / 4.0 + 0.4
					k.push(Vector3(cos(b) * 0.17, 0.115, sin(b) * 0.17))
					k.ball(Vector3(0.036, 0.022, 0.036), Pal.CREAM, {"n": 5, "m": 3})
					k.pop()
				k.pop()
				k.pop()
		&"rock", &"rock_big", &"rock_moss", &"rock_cave", &"rock_cave_big":
			var big := name == &"rock_big" or name == &"rock_cave_big"
			var cave := String(name).begins_with("rock_cave")
			var tone := [CAVE, CAVE_LIGHT, CAVE_DARK] if cave else [ROCK, ROCK_LIGHT, ROCK_DARK]
			var s := 0.95 if big else 0.42
			var n := 3 if big else 2
			for i in n:
				var q := s * (1.0 if i == 0 else r.randf_range(0.45, 0.65))
				var a := r.randf() * TAU
				var p := Vector3.ZERO if i == 0 else Vector3(cos(a) * s * 0.85, 0, sin(a) * s * 0.85)
				k.push(p + Vector3(0, q * 0.32, 0), Vector3(r.randf_range(-0.25, 0.25), r.randf() * TAU, r.randf_range(-0.25, 0.25)))
				var c0: Color = tone[(i + v) % 3]
				var moss := CAVE_MOSS if cave else MOSS
				k.lathe([Vector2(q * 0.75, -q * 0.6), Vector2(q * 0.95, -q * 0.1), Vector2(q * 0.72, q * 0.42), Vector2(q * 0.30, q * 0.62)], [tone[2], c0, tone[1]], {"n": 7, "sx": r.randf_range(0.85, 1.15), "top": moss if name == &"rock_moss" or v % 3 == 2 else tone[1]})
				k.pop()
		&"pebbles", &"pebbles_cave":
			var tone := [CAVE, CAVE_LIGHT, CAVE_DARK] if name == &"pebbles_cave" else [ROCK, ROCK_LIGHT, ROCK_DARK]
			for i in 4:
				var a := r.randf() * TAU
				var d := r.randf_range(0.05, 0.30)
				k.push(Vector3(cos(a) * d, 0.02, sin(a) * d), Vector3(0, a, 0))
				k.ball(Vector3(r.randf_range(0.05, 0.09), 0.045, r.randf_range(0.05, 0.08)), tone[i % 3], {"n": 5, "m": 3})
				k.pop()
		&"stump":
			k.lathe([Vector2(0.36, -0.1), Vector2(0.27, 0.05), Vector2(0.25, 0.30)], [TRUNK_DARK, TRUNK], {"n": 9, "top": Pal.WOOD_LIGHT})
			k.push(Vector3(0, 0.302, 0), Vector3(-PI / 2, 0, 0))
			k.decal(Kit.ngon(0.13, 9), Pal.WOOD, 0.004)
			k.pop()
			k.push(Vector3(0.22, 0.12, 0.12))
			k.ball(Vector3(0.10, 0.045, 0.10), Pal.c("f0c76a"), {"n": 7, "m": 3})
			k.pop()
		&"log":
			k.push(Vector3(0, 0.22, 0), Vector3(0, 0, PI / 2))
			k.lathe([Vector2(0.25, -0.95), Vector2(0.23, -0.3), Vector2(0.25, 0.35), Vector2(0.21, 0.95)], [TRUNK, TRUNK_DARK, TRUNK], {"n": 9, "top": Pal.WOOD_LIGHT, "bottom": Pal.WOOD_LIGHT})
			k.pop()
			k.push(Vector3(-0.2, 0.40, 0.02))
			k.ball(Vector3(0.38, 0.08, 0.19), MOSS, {"n": 8, "m": 4})
			k.pop()
			k.tube([Vector3(0.45, 0.35, 0), Vector3(0.62, 0.62, 0.05)], [0.07, 0.04], [TRUNK], {"n": 5})
		&"reed":
			for i in 5:
				var a := r.randf() * TAU
				var d := r.randf() * 0.18
				var h := r.randf_range(0.45, 0.8)
				var p := Vector3(cos(a) * d, -0.2, sin(a) * d)
				var e := p + Vector3(r.randf_range(-0.12, 0.12), h, r.randf_range(-0.12, 0.12))
				k.tube([p, e], [0.022, 0.012], [LEAF_C], {"n": 4})
				if i % 2 == 0:
					k.push(e)
					k.ball(Vector3(0.035, 0.10, 0.035), Pal.c("a5744a"), {"n": 5, "m": 3})
					k.pop()
		&"lily":
			for i in 3:
				var a := TAU * i / 3.0 + r.randf()
				k.push(Vector3(cos(a) * 0.26, 0.0, sin(a) * 0.26), Vector3(0, a, 0))
				k.cyl(0.21, 0.20, 0.025, LEAF_B if i % 2 == 0 else LEAF_A, {"n": 9, "c": 0.0})
				k.pop()
			k.push(Vector3(0.05, 0.04, 0.02))
			for j in 6:
				k.push(Vector3.ZERO, Vector3(0, TAU * j / 6.0, 0))
				k.push(Vector3(0, 0, 0.02), Vector3(0.75, 0, 0))
				k.leaf(0.17, 0.09, Pal.PINK, {"bend": -0.4, "rows": 3})
				k.pop()
				k.pop()
			k.pop()
		_:
			PropsBuilt.build(k, name, v, r)
