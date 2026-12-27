class_name PropsBuilt
extends RefCounted
## Gebautes: Wrackteile von Factory 10, Bauten der Solaris, Ruinen, Kisten, Rätsel-Pulte, Tore.


static func build(k: Kit, name: StringName, v: int, r: RandomNumberGenerator) -> void:
	match name:
		# ------------------------------------------------ Factory 10 / Wrack
		&"crate":
			k.push(Vector3(0, 0.30, 0))
			k.box(Vector3(0.62, 0.56, 0.62), Pal.STEEL_MID if v % 2 == 0 else Pal.YELLOW, {"c": 0.05})
			k.box(Vector3(0.66, 0.10, 0.66), Pal.GRAPHITE, {"c": 0.02})
			k.push(Vector3(0, 0.0, 0.312))
			k.push(Vector3(0, 0.16, 0))
			k.emblem_f10(0.09)
			k.pop()
			k.pop()
			k.push(Vector3(0, 0.281, 0), Vector3(-PI / 2, 0, 0))
			k.hazard(0.42, 0.12, 0.07)
			k.pop()
			k.pop()
		&"container":
			k.push(Vector3(0, 0.62, 0))
			k.box(Vector3(1.2, 1.2, 2.3), Pal.YELLOW if v % 2 == 0 else Pal.c("8a98b2", Pal.M.METAL), {"c": 0.05})
			for i in 6:
				for s: float in [-1.0, 1.0]:
					k.push(Vector3(s * 0.605, 0, -0.95 + i * 0.38))
					k.box(Vector3(0.05, 0.98, 0.16), Pal.YELLOW_DARK if v % 2 == 0 else Pal.STEEL_DARK, {"c": 0.012})
					k.pop()
			for x: float in [-1.0, 1.0]:
				for z: float in [-1.0, 1.0]:
					k.push(Vector3(x * 0.58, 0, z * 1.13))
					k.box(Vector3(0.12, 1.26, 0.12), Pal.GRAPHITE, {"c": 0.02})
					k.pop()
			k.push(Vector3(0, 0.12, 1.152))
			k.emblem_f10(0.26)
			k.pop()
			k.push(Vector3(0, -0.36, 1.152))
			k.hazard(0.86, 0.16, 0.10)
			k.pop()
			k.pop()
		&"plate_wreck":
			for i in 3:
				var a := r.randf() * TAU
				k.push(Vector3(r.randf_range(-0.3, 0.3), 0.10 + i * 0.06, r.randf_range(-0.3, 0.3)), Vector3(r.randf_range(-0.35, 0.35), a, r.randf_range(-0.5, 0.5)))
				k.box(Vector3(r.randf_range(0.6, 0.95), 0.07, r.randf_range(0.35, 0.6)), [Pal.STEEL, Pal.STEEL_MID, Pal.YELLOW][(i + v) % 3], {"c": 0.03})
				k.pop()
			k.tube([Vector3(-0.3, 0, 0.1), Vector3(-0.1, 0.38, 0.05), Vector3(0.25, 0.30, -0.1), Vector3(0.42, 0.0, 0.0)], [0.035], [Pal.BLACK], {"n": 5})
		&"engine_wreck":
			k.push(Vector3(0, 0.55, 0), Vector3(0.35, 0.3, PI / 2 - 0.25))
			k.lathe([Vector2(0.62, -1.0), Vector2(0.72, -0.82), Vector2(0.66, 0.2), Vector2(0.50, 0.8), Vector2(0.42, 1.05)], [Pal.GRAPHITE, Pal.STEEL, Pal.STEEL_MID, Pal.STEEL_DARK], {"n": 12, "bottom": Pal.BLACK, "top": Pal.BLACK})
			k.push(Vector3(0, -0.45, 0))
			k.cyl(0.73, 0.73, 0.16, Pal.YELLOW, {"n": 12, "c": 0.02})
			k.pop()
			for i in 5:
				k.push(Vector3(0, -1.01, 0), Vector3(0, TAU * i / 5.0, 0))
				k.push(Vector3(0.27, 0, 0), Vector3(0.5, 0, 0))
				k.box(Vector3(0.46, 0.03, 0.15), Pal.STEEL_DARK, {"flat": true})
				k.pop()
				k.pop()
			k.pop()
		&"hull_wreck":
			# großes Rumpfstück des Frachters, halb im Boden
			k.push(Vector3(0, 0.55, 0), Vector3(0.22, 0.0, -0.30))
			var rib := PackedVector2Array([Vector2(-2.2, -0.9), Vector2(2.2, -0.9), Vector2(2.6, 0.4), Vector2(1.9, 1.7), Vector2(-1.9, 1.7), Vector2(-2.6, 0.4)])
			k.plate(rib, 3.2, Pal.STEEL_MID, {"c": 0.10, "front": Pal.BLACK, "back": Pal.STEEL_DARK})
			for i in 3:
				k.push(Vector3(0, 0, 1.35 - i * 1.25))
				var o := PackedVector2Array()
				for p in rib:
					o.append(p * 1.045)
				k.plate(o, 0.20, Pal.GRAPHITE if i != 1 else Pal.YELLOW, {"c": 0.03})
				k.pop()
			k.push(Vector3(0, 0.35, 1.61))
			k.hazard(3.4, 0.34, 0.22)
			k.pop()
			k.push(Vector3(0, 1.71, -0.55), Vector3(-PI / 2, 0, 0))
			k.emblem_f10(0.62)
			k.pop()
			k.pop()
		&"scrap":
			# Schrotthaufen zum Einsammeln
			for i in 5:
				var a := TAU * i / 5.0 + r.randf()
				k.push(Vector3(cos(a) * 0.20, 0.10 + 0.05 * (i % 2), sin(a) * 0.20), Vector3(r.randf(), a, r.randf()))
				if i % 2 == 0:
					k.box(Vector3(0.26, 0.10, 0.18), [Pal.STEEL, Pal.YELLOW, Pal.STEEL_MID][i % 3], {"c": 0.02})
				else:
					k.plate(Kit.gear(0.13, 0.17, 7), 0.06, Pal.STEEL_DARK, {"c": 0.0})
				k.pop()
			k.push(Vector3(0, 0.26, 0), Vector3(0.4, 0.3, 0.2))
			k.cyl(0.07, 0.07, 0.24, Pal.ORANGE, {"n": 7, "c": 0.015})
			k.pop()
		&"bulkhead", &"bulkhead_open":
			# Schott auf dem Frachter: zwei Pfosten, Schiebetür mit Warnstreifen, Leuchte rot oder grün
			var shut := name == &"bulkhead"
			k.push(Vector3(0, 0.03, 0))
			k.box(Vector3(3.3, 0.08, 1.0), Pal.GRAPHITE, {"c": 0.02})
			k.push(Vector3(0, 0.042, 0), Vector3(-PI / 2, 0, 0))
			k.hazard(2.9, 0.62, 0.17)
			k.pop()
			k.pop()
			for s: float in [-1.0, 1.0]:
				k.push(Vector3(s * 1.74, 0.88, 0))
				k.box(Vector3(0.60, 1.80, 0.84), Pal.STEEL_MID, {"c": 0.07})
				k.push(Vector3(0, 0.95, 0))
				k.box(Vector3(0.74, 0.22, 0.98), Pal.YELLOW, {"c": 0.05})
				k.pop()
				k.push(Vector3(0, -0.72, 0))
				k.box(Vector3(0.74, 0.30, 0.98), Pal.GRAPHITE, {"c": 0.04})
				k.pop()
				k.push(Vector3(0, 0.26, 0.43))
				k.plate(Kit.chamfer_rect(0.34, 0.62, 0.06), 0.05, Pal.GRAPHITE, {"c": 0.012})
				k.push(Vector3(0, 0, 0.035))
				k.plate(Kit.chamfer_rect(0.20, 0.46, 0.05), 0.03, Pal.glow("ff6b57" if shut else "7df0a8"), {"c": 0.0})
				k.pop()
				k.pop()
				var w := 1.44 if shut else 0.20
				k.push(Vector3(-s * (0.30 + w * 0.5), -0.14, 0))
				k.box(Vector3(w, 1.42, 0.30), Pal.STEEL, {"c": 0.05})
				if shut:
					for x: float in [-0.46, 0.0, 0.46]:
						k.push(Vector3(x, -0.38, 0))
						k.box(Vector3(0.12, 0.56, 0.38), Pal.STEEL_DARK, {"c": 0.02})
						k.pop()
					k.push(Vector3(0, 0.36, 0.152))
					k.hazard(1.30, 0.30, 0.15)
					k.pop()
				k.pop()
				k.pop()
			if shut:
				k.push(Vector3(0, 1.10, 0.17))
				k.plate(Kit.hexagon(0.32), 0.12, Pal.GRAPHITE, {"c": 0.025})
				k.push(Vector3(0, 0, 0.07))
				k.plate(Kit.hexagon(0.17), 0.04, Pal.glow("ff6b57"), {"c": 0.0})
				k.pop()
				k.pop()
		&"reactor":
			# Kern des Frachters. v 0 = läuft, 1 = ausgefallen
			var on := v == 0
			k.push(Vector3(0, 0.14, 0))
			k.cyl(1.55, 1.42, 0.34, Pal.GRAPHITE, {"n": 14, "c": 0.06})
			k.pop()
			k.push(Vector3(0, 0.38, 0))
			k.cyl(1.14, 1.02, 0.22, Pal.YELLOW, {"n": 14, "c": 0.04})
			k.pop()
			k.push(Vector3(0, 1.45, 0))
			var core_col: Color = Pal.glow("8fe9ff") if on else Pal.c("4a5a78", Pal.M.METAL)
			var core_mid: Color = Pal.glow("d9f8ff") if on else Pal.c("39465f", Pal.M.METAL)
			k.lathe([Vector2(0.56, -1.0), Vector2(0.68, -0.45), Vector2(0.68, 0.45), Vector2(0.56, 1.0)], [core_col, core_mid, core_col], {"n": 12})
			k.pop()
			k.around(6, func(_i: int) -> void:
				k.push(Vector3(0, 1.45, 0.80))
				k.box(Vector3(0.17, 2.14, 0.22), Pal.STEEL_MID, {"c": 0.03})
				k.pop())
			for y: float in [0.92, 1.98]:
				k.push(Vector3(0, y, 0))
				k.torus(0.88, 0.10, Pal.STEEL_DARK)
				k.pop()
			k.push(Vector3(0, 2.62, 0))
			k.cyl(1.05, 0.84, 0.30, Pal.STEEL, {"n": 14, "c": 0.06})
			k.push(Vector3(0, 0.20, 0))
			k.cyl(0.52, 0.46, 0.14, Pal.YELLOW, {"n": 12, "c": 0.03})
			k.pop()
			k.pop()
			for s: float in [-1.0, 1.0]:
				k.tube([Vector3(s * 1.0, 0.55, 0), Vector3(s * 1.7, 0.75, -0.1), Vector3(s * 2.3, 0.30, -0.2), Vector3(s * 2.9, 0.18, -0.2)], [0.17], [Pal.GRAPHITE], {"n": 8})
				k.push(Vector3(s * 1.66, 0.735, -0.09), Vector3(0, 0, -s * 0.12))
				k.push(Vector3.ZERO, Vector3(0, 0, PI / 2))
				k.cyl(0.215, 0.215, 0.16, Pal.YELLOW, {"n": 8, "c": 0.02})
				k.pop()
				k.pop()
		&"coil":
			# Spule neben dem Kern
			k.push(Vector3(0, 0.12, 0))
			k.cyl(0.60, 0.54, 0.26, Pal.GRAPHITE, {"n": 10, "c": 0.04})
			k.pop()
			k.push(Vector3(0, 0.95, 0))
			k.cyl(0.26, 0.26, 1.5, Pal.STEEL_MID, {"n": 9, "c": 0.02})
			k.pop()
			for i in 4:
				k.push(Vector3(0, 0.48 + i * 0.30, 0))
				k.torus(0.36, 0.11, Pal.ORANGE if i % 2 == 0 else Pal.YELLOW)
				k.pop()
			k.push(Vector3(0, 1.80, 0))
			k.ball(Vector3(0.27, 0.22, 0.27), Pal.glow("8fe9ff"), {"n": 9, "m": 5})
			k.pop()
		&"power_line", &"power_line_cut":
			# Dicke Leitung vom Kern zum Verteiler: genau das Ding, das man nicht kappen sollte
			var cut := name == &"power_line_cut"
			k.push(Vector3(0, 0.34, 0.30))
			k.box(Vector3(1.10, 0.66, 0.56), Pal.STEEL_MID, {"c": 0.06})
			k.push(Vector3(0, 0.36, 0))
			k.box(Vector3(1.20, 0.12, 0.66), Pal.GRAPHITE, {"c": 0.03})
			k.pop()
			k.push(Vector3(0, -0.02, 0.284))
			k.hazard(0.90, 0.30, 0.13)
			k.pop()
			k.pop()
			var hot: Color = Pal.glow("8fe9ff") if not cut else Pal.c("5b6780", Pal.M.METAL)
			for x: float in [-0.30, 0.30]:
				if cut:
					k.tube([Vector3(x, 0.55, 0.10), Vector3(x * 1.1, 0.95, -0.25), Vector3(x * 1.7, 0.80, -0.62)], [0.17, 0.17, 0.15], [Pal.GRAPHITE], {"n": 8})
					k.push(Vector3(x * 1.72, 0.78, -0.66))
					k.ball(Vector3(0.13, 0.13, 0.13), Pal.glow("ffb45a"), {"n": 7, "m": 4})
					k.pop()
					k.tube([Vector3(x, 0.55, -2.3), Vector3(x * 1.1, 0.85, -1.9), Vector3(x * 1.5, 0.35, -1.5)], [0.17, 0.17, 0.15], [Pal.GRAPHITE], {"n": 8})
					k.push(Vector3(x * 1.52, 0.33, -1.46))
					k.ball(Vector3(0.13, 0.13, 0.13), Pal.glow("ffb45a"), {"n": 7, "m": 4})
					k.pop()
				else:
					k.tube([Vector3(x, 0.55, 0.10), Vector3(x, 1.02, -0.45), Vector3(x, 1.02, -1.5), Vector3(x, 0.60, -2.3)], [0.17], [Pal.GRAPHITE], {"n": 8})
					for z: float in [-0.55, -0.98, -1.41]:
						k.push(Vector3(x, 1.03, z), Vector3(PI / 2, 0, 0))
						k.cyl(0.225, 0.225, 0.15, hot, {"n": 8, "c": 0.02})
						k.pop()
		# ------------------------------------------------ Solaris
		&"lamp" when v == 1:
			# Deckleuchte auf dem Frachter: Pfosten aus Stahl mit Warnband und Lichtbalken
			k.push(Vector3(0, 0.05, 0))
			k.box(Vector3(0.34, 0.12, 0.34), Pal.GRAPHITE, {"c": 0.03})
			k.pop()
			k.push(Vector3(0, 0.62, 0))
			k.box(Vector3(0.11, 1.10, 0.11), Pal.STEEL_MID, {"c": 0.02})
			k.pop()
			for i in 3:
				k.push(Vector3(0, 0.24 + i * 0.12, 0))
				k.box(Vector3(0.15, 0.12, 0.15), Pal.YELLOW if i % 2 == 0 else Pal.BLACK, {"c": 0.012})
				k.pop()
			k.push(Vector3(0.17, 1.17, 0))
			k.box(Vector3(0.50, 0.12, 0.20), Pal.GRAPHITE, {"c": 0.03})
			k.push(Vector3(0.05, -0.075, 0))
			k.box(Vector3(0.34, 0.05, 0.14), Pal.glow("ffe9a0"), {"c": 0.01})
			k.pop()
			k.push(Vector3(0.262, 0.0, 0))
			k.box(Vector3(0.03, 0.07, 0.14), Pal.glow("ffe9a0"), {"c": 0.0})
			k.pop()
			k.pop()
		&"lamp":
			k.tube([Vector3(0, -0.1, 0), Vector3(0.02, 0.6, 0), Vector3(0.10, 1.12, 0), Vector3(0.34, 1.30, 0), Vector3(0.46, 1.16, 0)], [0.06, 0.045, 0.038, 0.032, 0.022], [Props.LEAF_D, Props.LEAF_C], {"n": 6})
			k.push(Vector3(0.46, 1.03, 0))
			k.lathe([Vector2(0.0, -0.16), Vector2(0.10, -0.10), Vector2(0.125, 0.0), Vector2(0.07, 0.10)], [Pal.glow("ffe9a0"), Pal.glow("ffe9a0"), Pal.glow("ffe9a0")], {"n": 8, "top": Props.LEAF_D})
			for i in 5:
				k.push(Vector3(0, 0.12, 0), Vector3(0, TAU * i / 5.0, 0))
				k.push(Vector3(0, 0, 0.03), Vector3(2.1, 0, 0))
				k.leaf(0.17, 0.10, Props.LEAF_A, {"bend": 0.5, "rows": 3})
				k.pop()
				k.pop()
			k.pop()
		&"fence":
			for i in 3:
				k.push(Vector3(-0.42 + i * 0.42, 0, 0))
				k.cyl(0.06, 0.05, 0.78, Pal.WOOD, {"n": 6, "c": 0.0, "top": Pal.WOOD_LIGHT})
				k.pop()
			for y: float in [0.16, 0.30]:
				k.push(Vector3(0, y, 0), Vector3(0, 0, r.randf_range(-0.04, 0.04)))
				k.box(Vector3(1.04, 0.075, 0.05), Pal.WOOD_LIGHT, {"c": 0.012})
				k.pop()
		&"sign":
			k.push(Vector3(0, 0.36, 0))
			k.cyl(0.055, 0.045, 0.82, Pal.BARK, {"n": 6, "c": 0.0})
			k.pop()
			k.push(Vector3(0, 0.68, 0.05), Vector3(0, 0, 0.03))
			k.plate(PackedVector2Array([Vector2(-0.40, -0.14), Vector2(0.30, -0.14), Vector2(0.46, 0), Vector2(0.30, 0.14), Vector2(-0.40, 0.14)]), 0.07, Pal.WOOD_LIGHT, {"c": 0.018})
			k.push(Vector3(-0.05, 0.0, 0.038))
			k.box(Vector3(0.36, 0.035, 0.01), Pal.BARK_DARK, {"flat": true})
			k.pop()
			k.push(Vector3(-0.12, -0.065, 0.038))
			k.box(Vector3(0.22, 0.03, 0.01), Pal.BARK_DARK, {"flat": true})
			k.pop()
			k.pop()
		&"hut":
			# Wohnkuppel der Solaris: Holzring, Glaskuppel, großes Blattdach
			k.push(Vector3(0, 0.32, 0))
			k.lathe([Vector2(1.38, -0.42), Vector2(1.45, -0.1), Vector2(1.40, 0.42)], [Pal.BARK, Pal.WOOD], {"n": 14, "side_cols": [Pal.WOOD, Pal.WOOD_LIGHT], "top": Pal.CREAM})
			k.pop()
			k.push(Vector3(0, 0.74, 0))
			k.lathe([Vector2(1.36, 0.0), Vector2(1.34, 0.45), Vector2(1.05, 0.95), Vector2(0.55, 1.28), Vector2(0, 1.36)], [Pal.CREAM], {"n": 14, "side_cols": [Pal.CREAM, Pal.CREAM, Pal.CREAM_DARK]})
			k.pop()
			for i in 6:
				k.push(Vector3(0, 1.95, 0), Vector3(0, TAU * i / 6.0 + 0.5, 0))
				k.push(Vector3(0, 0.08, 0.02), Vector3(1.18, 0, 0))
				k.leaf(1.72, 1.12, Props.LEAF_C if i % 2 == 0 else Props.LEAF_A, {"bend": 0.62, "fold": 0.16, "rows": 5, "thick": 0.05, "rib": Props.LEAF_D})
				k.pop()
				k.pop()
			k.push(Vector3(0, 2.05, 0))
			k.ball(Vector3(0.16, 0.20, 0.16), Pal.GOLD, {"n": 8, "m": 5})
			k.pop()
			# Tür und Fenster
			k.push(Vector3(0, 0.55, 1.36), Vector3(-0.05, 0, 0))
			k.plate(PackedVector2Array([Vector2(-0.38, -0.55), Vector2(0.38, -0.55), Vector2(0.38, 0.20), Vector2(0.22, 0.52), Vector2(-0.22, 0.52), Vector2(-0.38, 0.20)]), 0.16, Pal.BARK, {"c": 0.03, "front": Pal.BARK_DARK})
			k.push(Vector3(0, -0.06, 0.07))
			k.plate(PackedVector2Array([Vector2(-0.27, -0.46), Vector2(0.27, -0.46), Vector2(0.27, 0.16), Vector2(0.15, 0.40), Vector2(-0.15, 0.40), Vector2(-0.27, 0.16)]), 0.05, Pal.glow("ffe3a3"), {"c": 0.0})
			k.pop()
			k.pop()
			for a: float in [0.95, -0.95]:
				k.push(Vector3(sin(a) * 1.32, 1.06, cos(a) * 1.32), Vector3(-0.16, a, 0))
				k.plate(Kit.ngon(0.24, 9), 0.08, Pal.GOLD, {"c": 0.02, "front": Pal.glow("ffe9b8")})
				k.pop()
		&"workshop":
			# Werkstatt: offenes Dach auf vier Stämmen, Hebebühne, Werkbank, Zahnradschild
			for x: float in [-1.0, 1.0]:
				for z: float in [-1.0, 1.0]:
					k.tube([Vector3(x * 1.5, -0.1, z * 1.05), Vector3(x * 1.45, 1.4, z * 1.02), Vector3(x * 1.30, 2.0, z * 0.9)], [0.14, 0.11, 0.09], [Pal.BARK, Pal.WOOD], {"n": 7})
			k.push(Vector3(0, 2.10, 0), Vector3(0.10, 0, 0))
			k.box(Vector3(3.5, 0.14, 2.6), Pal.WOOD, {"c": 0.04})
			k.pop()
			for i in 4:
				k.push(Vector3(-1.45 + i * 0.97, 2.14, 1.35), Vector3(-1.42, 0, 0))
				k.leaf(2.7, 1.15, Props.LEAF_A if i % 2 == 0 else Props.LEAF_C, {"bend": -0.25, "rows": 4, "thick": 0.05, "tip": 0.7, "rib": Props.LEAF_D})
				k.pop()
			k.push(Vector3(0, 0.09, 0.05))
			k.cyl(0.86, 0.80, 0.18, Pal.STEEL_MID, {"n": 14, "c": 0.04, "top": Pal.GRAPHITE})
			k.pop()
			k.push(Vector3(0, 0.186, 0.05))
			k.torus(0.62, 0.035, Pal.glow("8fe6ff"), {"n": 16, "m": 4})
			k.pop()
			k.push(Vector3(-1.18, 0.40, -0.72))
			k.box(Vector3(0.86, 0.12, 0.5), Pal.WOOD_LIGHT, {"c": 0.025})
			k.push(Vector3(0, -0.24, 0))
			k.box(Vector3(0.72, 0.36, 0.38), Pal.BARK, {"c": 0.02})
			k.pop()
			k.push(Vector3(-0.2, 0.12, 0))
			k.box(Vector3(0.26, 0.13, 0.18), Pal.ORANGE, {"c": 0.02})
			k.pop()
			k.push(Vector3(0.2, 0.13, 0.03), Vector3(0, 0.4, 0))
			k.cyl(0.07, 0.07, 0.15, Pal.GLOW_CYAN, {"n": 8, "c": 0.0})
			k.pop()
			k.pop()
			k.push(Vector3(0, 1.72, 1.28))
			k.plate(Kit.gear(0.30, 0.40, 9), 0.10, Pal.GOLD, {"c": 0.0})
			k.push(Vector3(0, 0, 0.055))
			k.decal(Kit.ngon(0.17, 10), Pal.BARK_DARK)
			k.pop()
			k.pop()
		&"radio":
			# Funkturm des Außenpostens
			for i in 3:
				var a := TAU * i / 3.0
				k.tube([Vector3(cos(a) * 0.62, -0.1, sin(a) * 0.62), Vector3(cos(a) * 0.20, 2.6, sin(a) * 0.20), Vector3(0, 3.5, 0)], [0.10, 0.07, 0.04], [Pal.BARK, Pal.WOOD], {"n": 6})
			for y: float in [0.8, 1.6, 2.4]:
				k.push(Vector3(0, y, 0))
				k.torus(0.56 - y * 0.15, 0.045, Pal.WOOD_LIGHT, {"n": 9, "m": 4})
				k.pop()
			k.push(Vector3(0, 3.1, 0.10), Vector3(1.0, 0.6, 0))
			k.lathe([Vector2(0.10, -0.12), Vector2(0.45, 0.04), Vector2(0.62, 0.24), Vector2(0.57, 0.22), Vector2(0.10, -0.02)], [Pal.CREAM_DARK, Pal.CREAM, Pal.GOLD, Pal.CREAM], {"n": 12, "bottom": Pal.BARK, "top": Pal.BARK_DARK})
			k.push(Vector3(0, 0.36, 0))
			k.ball(Vector3.ONE * 0.08, Pal.GLOW_GREEN, {"n": 7, "m": 4})
			k.pop()
			k.pop()
			k.push(Vector3(0, 3.62, 0))
			k.ball(Vector3.ONE * 0.09, Pal.GLOW_RED, {"n": 7, "m": 5})
			k.pop()
		&"beacon":
			# Funkfeuer: Rastplatz, lädt alles auf
			k.cyl(0.62, 0.56, 0.16, Props.RUIN, {"n": 10, "c": 0.03, "top": Props.RUIN_DARK})
			k.push(Vector3(0, 0.10, 0))
			k.torus(0.45, 0.032, Pal.glow("8ff0c0", Pal.G.CHARGE), {"n": 14, "m": 4})
			k.pop()
			for i in 3:
				var a := TAU * i / 3.0 + 0.5
				k.tube([Vector3(cos(a) * 0.36, 0.05, sin(a) * 0.36), Vector3(cos(a) * 0.40, 0.55, sin(a) * 0.40), Vector3(cos(a) * 0.17, 1.02, sin(a) * 0.17)], [0.075, 0.055, 0.03], [Pal.BARK, Pal.WOOD], {"n": 6})
			k.push(Vector3(0, 0.98, 0))
			k.lathe([Vector2(0, -0.27), Vector2(0.15, -0.05), Vector2(0.15, 0.08), Vector2(0, 0.32)], [Pal.glow("8ff0c0", Pal.G.CHARGE)], {"n": 6})
			k.pop()
		&"cache":
			k.push(Vector3(0, 0.20, 0))
			k.box(Vector3(0.66, 0.34, 0.44), Pal.WOOD, {"c": 0.04, "tw": 1.04, "td": 1.04})
			for x: float in [-0.22, 0.22]:
				k.push(Vector3(x, 0.0, 0))
				k.box(Vector3(0.09, 0.37, 0.48), Pal.GOLD, {"c": 0.015})
				k.pop()
			k.push(Vector3(0, 0.22, 0))
			k.box(Vector3(0.70, 0.14, 0.48), Pal.BARK, {"c": 0.05, "tw": 0.86, "td": 0.72})
			k.pop()
			k.push(Vector3(0, 0.10, 0.245))
			k.plate(Kit.hexagon(0.085), 0.05, Pal.GOLD, {"c": 0.01, "front": Pal.glow("ffe27a")})
			k.pop()
			k.pop()
		&"cache_open":
			k.push(Vector3(0, 0.20, 0))
			k.box(Vector3(0.66, 0.34, 0.44), Pal.WOOD, {"c": 0.04, "tw": 1.04, "td": 1.04, "top": Pal.BARK_DARK})
			for x: float in [-0.22, 0.22]:
				k.push(Vector3(x, 0.0, 0))
				k.box(Vector3(0.09, 0.35, 0.48), Pal.GOLD, {"c": 0.015, "top": Pal.BARK_DARK})
				k.pop()
			k.push(Vector3(0, 0.36, -0.28), Vector3(-1.25, 0, 0))
			k.box(Vector3(0.70, 0.12, 0.48), Pal.BARK, {"c": 0.05, "tw": 0.86, "td": 0.72})
			k.pop()
			k.pop()
		&"capsule":
			k.push(Vector3(0, 0.30, 0))
			k.lathe([Vector2(0.10, -0.27), Vector2(0.21, -0.18), Vector2(0.24, 0.0)], [Pal.SLATE_DARK, Pal.SLATE_LIGHT], {"n": 10, "top": Pal.BLACK})
			k.lathe([Vector2(0.24, 0.0), Vector2(0.21, 0.18), Vector2(0.10, 0.27)], [Pal.CAPE, Pal.CAPE], {"n": 10, "bottom": Pal.BLACK, "top": Pal.GOLD})
			k.torus(0.235, 0.026, Pal.GLOW_CYAN, {"n": 12, "m": 4})
			k.pop()
		&"console":
			# Leitungs-Pult: Steinfuß, Holzrahmen, leuchtendes Sechseck
			k.push(Vector3(0, 0.22, 0))
			k.lathe([Vector2(0.38, -0.26), Vector2(0.27, -0.10), Vector2(0.22, 0.24)], [Props.RUIN_DARK, Props.RUIN], {"n": 8})
			k.pop()
			k.push(Vector3(0, 0.62, 0.04), Vector3(-0.72, 0, 0))
			k.plate(Kit.hexagon(0.44), 0.13, Pal.WOOD, {"c": 0.03, "front": Pal.BARK_DARK})
			for i in 7:
				var p := Vector2.ZERO if i == 0 else Vector2(cos(TAU * i / 6.0 + PI / 6), sin(TAU * i / 6.0 + PI / 6)) * 0.23
				k.push(Vector3(p.x, p.y, 0.068))
				k.decal(Kit.hexagon(0.105, 0.0), Pal.glow("8ff0c0", Pal.G.CHARGE) if i % 2 == 0 else Pal.glow("ffe27a", Pal.G.CHARGE))
				k.pop()
			k.pop()
		&"gate":
			# Wurzeltor (zu)
			for s: float in [-1.0, 1.0]:
				k.push(Vector3(s * 1.25, 0.9, 0))
				k.box(Vector3(0.62, 2.0, 0.72), Props.RUIN, {"tw": 0.86, "td": 0.86, "c": 0.07})
				k.push(Vector3(0, 1.08, 0))
				k.box(Vector3(0.70, 0.22, 0.80), Props.RUIN_DARK, {"c": 0.04})
				k.pop()
				k.push(Vector3(0, 0.25, 0.345))
				k.plate(Kit.hexagon(0.17), 0.05, Pal.GOLD, {"c": 0.012, "front": Pal.glow("8ff0c0", Pal.G.CHARGE)})
				k.pop()
				k.pop()
			for i in 6:
				var x := -0.85 + i * 0.34
				k.tube([Vector3(x, -0.1, 0), Vector3(x + r.randf_range(-0.12, 0.12), 0.55, r.randf_range(-0.10, 0.10)), Vector3(x + r.randf_range(-0.2, 0.2), 1.25 + 0.15 * (i % 2), 0)], [0.14, 0.11, 0.05], [Pal.BARK, Pal.BARK_DARK], {"n": 6})
			k.tube([Vector3(-1.0, 0.35, 0.12), Vector3(0, 0.60, 0.20), Vector3(1.0, 0.40, 0.10)], [0.09], [Pal.BARK_DARK], {"n": 6})
			k.tube([Vector3(-1.0, 0.95, 0.10), Vector3(0, 0.85, 0.20), Vector3(1.0, 1.0, 0.08)], [0.08], [Pal.BARK], {"n": 6})
		&"gate_open":
			for s: float in [-1.0, 1.0]:
				k.push(Vector3(s * 1.25, 0.9, 0))
				k.box(Vector3(0.62, 2.0, 0.72), Props.RUIN, {"tw": 0.86, "td": 0.86, "c": 0.07})
				k.push(Vector3(0, 1.08, 0))
				k.box(Vector3(0.70, 0.22, 0.80), Props.RUIN_DARK, {"c": 0.04})
				k.pop()
				k.push(Vector3(0, 0.25, 0.345))
				k.plate(Kit.hexagon(0.17), 0.05, Pal.GOLD, {"c": 0.012, "front": Pal.glow("8ff0c0")})
				k.pop()
				k.tube([Vector3(s * -0.38, -0.95, 0.0), Vector3(s * -0.52, -0.62, 0.05), Vector3(s * -0.30, -0.35, 0.02)], [0.13, 0.10, 0.03], [Pal.BARK, Pal.BARK_DARK], {"n": 6})
				k.pop()
		# ------------------------------------------------ Ruinen
		&"pillar":
			var h := [2.1, 1.2, 0.7][v % 3] as float
			k.push(Vector3(0, 0.08, 0))
			k.box(Vector3(0.78, 0.22, 0.78), Props.RUIN_DARK, {"c": 0.04})
			k.pop()
			k.push(Vector3(0, 0.18 + h * 0.5, 0), Vector3(r.randf_range(-0.05, 0.05), 0, r.randf_range(-0.05, 0.05)))
			k.cyl(0.29, 0.26, h, Props.RUIN, {"n": 9, "c": 0.03, "top": Props.MOSS})
			k.pop()
			if v % 3 == 0:
				k.push(Vector3(0, h + 0.26, 0))
				k.box(Vector3(0.74, 0.22, 0.74), Props.RUIN_DARK, {"c": 0.04})
				k.pop()
			k.tube([Vector3(0.28, 0.1, 0.12), Vector3(0.30, 0.55 * h, 0.18), Vector3(0.10, 0.8 * h, 0.30)], [0.045, 0.03, 0.01], [Props.LEAF_D], {"n": 5})
		&"arch":
			for s: float in [-1.0, 1.0]:
				k.push(Vector3(s * 1.35, 1.0, 0))
				k.box(Vector3(0.66, 2.2, 0.72), Props.RUIN, {"tw": 0.9, "td": 0.9, "c": 0.06})
				k.pop()
			k.push(Vector3(0, 2.28, 0), Vector3(0, 0, 0.03))
			k.box(Vector3(3.7, 0.46, 0.84), Props.RUIN_DARK, {"c": 0.07, "tw": 0.96})
			k.pop()
			k.push(Vector3(0, 2.30, 0.43))
			k.emblem_solaris(0.21)
			k.pop()
			for i in 4:
				var x := -1.2 + i * 0.8
				k.tube([Vector3(x, 2.1, 0.40), Vector3(x + 0.05, 1.7, 0.46), Vector3(x - 0.02, 1.35 + 0.1 * (i % 2), 0.42)], [0.045, 0.035, 0.012], [Props.LEAF_D, Props.LEAF_C], {"n": 5})
			k.push(Vector3(-0.8, 2.53, 0))
			k.ball(Vector3(0.7, 0.10, 0.40), Props.MOSS, {"n": 9, "m": 4})
			k.pop()
		&"wall_ruin":
			for i in 3:
				var h := r.randf_range(0.5, 1.1)
				k.push(Vector3(-0.7 + i * 0.7, h * 0.5, r.randf_range(-0.05, 0.05)))
				k.box(Vector3(0.68, h, 0.48), Props.RUIN if i % 2 == 0 else Props.RUIN_DARK, {"c": 0.05, "tw": 0.94, "top": Props.MOSS if i == 1 else Props.RUIN})
				k.pop()
		&"statue":
			# Sonnenstatue: Kreis auf Sockel, Wahrzeichen
			k.push(Vector3(0, 0.22, 0))
			k.box(Vector3(1.5, 0.5, 1.2), Props.RUIN_DARK, {"c": 0.06, "tw": 0.9, "td": 0.9})
			k.pop()
			k.push(Vector3(0, 0.85, 0))
			k.box(Vector3(0.6, 0.8, 0.5), Props.RUIN, {"c": 0.05, "tw": 0.8})
			k.pop()
			k.push(Vector3(0, 1.95, 0), Vector3(PI / 2, 0, 0))
			k.torus(0.62, 0.15, Pal.GOLD, {"n": 14, "m": 6})
			k.pop()
			k.push(Vector3(0, 1.95, 0))
			k.ball(Vector3(0.26, 0.26, 0.20), Pal.glow("ffe9a0"), {"n": 9, "m": 6})
			k.pop()
			for i in 8:
				var a := TAU * i / 8.0
				k.push(Vector3(cos(a) * 0.86, 1.95 + sin(a) * 0.86, 0), Vector3(0, 0, a - PI / 2))
				k.box(Vector3(0.15, 0.24, 0.14), Pal.GOLD, {"c": 0.02, "tw": 0.4})
				k.pop()
		&"crystal":
			for i in 5:
				var a := TAU * i / 5.0 + r.randf()
				var h := 0.9 if i == 0 else r.randf_range(0.35, 0.62)
				var p := Vector3.ZERO if i == 0 else Vector3(cos(a) * 0.24, 0, sin(a) * 0.24)
				k.push(p, Vector3(sin(a) * (0.0 if i == 0 else 0.4), 0, -cos(a) * (0.0 if i == 0 else 0.4)))
				k.lathe([Vector2(0.11, -0.1), Vector2(0.13, h * 0.65), Vector2(0, h)], [Pal.glow("7fe6ff") if v % 2 == 0 else Pal.glow("ffb45a")], {"n": 6})
				k.pop()
		&"banner":
			k.push(Vector3(0, 0.95, 0))
			k.cyl(0.055, 0.045, 2.1, Pal.WOOD, {"n": 6, "c": 0.0, "top": Pal.GOLD})
			k.pop()
			var col: Color = [Pal.LEAF, Pal.c("c43d3d", Pal.M.CLOTH), Pal.c("5a4b8f", Pal.M.CLOTH), Pal.c("e0a100", Pal.M.CLOTH)][v % 4]
			k.push(Vector3(0.36, 1.50, 0))
			k.plate(PackedVector2Array([Vector2(-0.33, 0.40), Vector2(0.36, 0.34), Vector2(0.28, -0.05), Vector2(0.36, -0.44), Vector2(-0.33, -0.40)]), 0.045, col, {"c": 0.01})
			k.push(Vector3(-0.02, 0, 0.026))
			if v % 4 == 0:
				k.emblem_solaris(0.19)
			else:
				k.decal(Kit.ngon(0.17, 4, PI / 4), Pal.CREAM)
			k.pop()
			k.pop()
		&"kiel", &"schrottkutter", &"harpunier":
			PropsShips.build(k, name, v)
		&"podium", &"podium_wide", &"shop_floor", &"shop_wall", &"shop_shelf", &"shop_arm":
			PropsShop.build(k, name, v)
		_:
			push_error("Unbekanntes Requisit: " + name)
