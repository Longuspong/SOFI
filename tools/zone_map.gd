extends SceneTree
## Übersicht jeder Gegend von oben (schnell, ohne 3D). -- <ordner> [zone,…]

const S := 12


func _initialize() -> void:
	Game.write = false
	var args := OS.get_cmdline_user_args()
	var ids: Array = Array(args[1].split(",")) if args.size() > 1 else ZoneData.ORDER
	for id: String in ids:
		Game.s = Game.fresh()
		if args.size() > 2:
			Game.s.step = args[2]
		var t0 := Time.get_ticks_msec()
		var z := ZoneData.build(id)
		print("%s: %d ms" % [id, Time.get_ticks_msec() - t0])
		var m := z.map
		var img := Image.create(m.w * S, m.h * S, false, Image.FORMAT_RGB8)
		var base := BiomeData.col(m.biome, "base")
		var way := BiomeData.col(m.biome, "path")
		for y in m.h * S:
			for x in m.w * S:
				var fx := float(x) / S
				var fz := float(y) / S
				var l := m.level_at(fx, fz)
				var c := base.lerp(way, clampf(m.path_at(fx, fz) * 1.4, 0, 1)).lightened(0.16 * maxi(0, l))
				if l < 0:
					c = Color("3f8fbf")
				if not m.open_at(fx, fz):
					c = c.darkened(0.35)
				img.set_pixel(x, y, c)
		var dot := func(p: Vector2, r: float, c: Color) -> void:
			for yy in range(-int(r * S), int(r * S) + 1):
				for xx in range(-int(r * S), int(r * S) + 1):
					var q := Vector2i(int(p.x * S) + xx, int(p.y * S) + yy)
					if Vector2(xx, yy).length() <= r * S and q.x >= 0 and q.y >= 0 and q.x < img.get_width() and q.y < img.get_height():
						img.set_pixelv(q, c)
		for p in z.packs:
			dot.call(p.at, p.sight, Color(1, 0.5, 0.4).lerp(base, 0.75))
			dot.call(p.at, 0.7, Color(0.9, 0.15, 0.1))
		for k: String in z.things:
			var th: Dictionary = z.things[k]
			dot.call(th.at, 0.6, {"cache": Color("ffd23f"), "gate": Color("222222"), "beacon": Color("19e0ff"), "console": Color("b06cff")}.get(th.kind, Color("ffffff")))
		for k: String in z.folks:
			dot.call(z.folks[k].at, 0.45, Color("ff66cc"))
		for k: String in z.spawns:
			dot.call(z.spawns[k], 0.4, Color("00ff66"))
		for e in z.exits:
			dot.call(e.at, 0.8, Color("0044ff"))
		img.save_png("%s/map_%s.png" % [args[0], id])
		z.land.free()
	quit()
