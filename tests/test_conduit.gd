extends RefCounted
## Leitungs-Rätsel: immer lösbar, kürzeste Lösung stimmt, Zeit und Ablage verhalten sich richtig.

var t: SceneTree


func test_always_solvable() -> void:
	for f: StringName in [&"solaris", &"factory10"]:
		for c: Array in [["hex", 2], ["hex", 3], ["quad", 4], ["quad", 5]]:
			for s in range(1, 21):
				var p := Conduit.create(c[0], c[1], s * 977, f)
				if not t.ok(p != null and p.status() == "playing", "%s %s %d #%d: erzeugt und noch ungelöst" % [f, c[0], c[1], s]):
					continue
				if f == &"solaris":
					t.ok(p.tray.is_empty() and p.chains.is_empty() and p.seeds > 0, "Solaris hat Samen statt Ablage")
				else:
					t.ok(p.tray.size() >= 2 and not p.chains.is_empty(), "Factory 10 hat Ablage mit Köder und Ketten")
				p.solve()
				t.eq(p.status(), "won", "%s %s %d #%d ist lösbar" % [f, c[0], c[1], s])
				t.eq(p.moves, p.best, "%s %s %d #%d: kürzeste Zugzahl stimmt" % [f, c[0], c[1], s])


func test_time_and_trying() -> void:
	var p := Conduit.create("quad", 4, 7, &"factory10")
	var c: Conduit.Cell = p.cells.values().filter(func(x: Conduit.Cell) -> bool: return x.kind in [&"pipe", &"decoy"])[0]
	for i in 200:
		p.turn_cell(c.key)
	t.ok(p.status() != "lost", "Ausprobieren kostet nichts")
	p.tick(149000)
	t.eq(p.seconds_left(), 1, "Eine Sekunde übrig")
	p.tick(5000)
	t.eq(p.status(), "lost", "Zeit abgelaufen")
	t.ok(p.turn_cell(c.key).is_empty(), "Danach dreht sich nichts mehr")


func test_seeds_grow_and_wilt() -> void:
	var p := Conduit.create("hex", 3, 11, &"solaris")
	p.solve()
	var grown: Array = p.cells.values().filter(func(c: Conduit.Cell) -> bool: return c.grows and c.base >= 0)
	t.eq(grown.size(), p.seeds, "Alle Samen sind gewachsen")


func test_same_seed_same_board() -> void:
	var key := func(p: Conduit) -> String: return "|".join(p.cells.values().map(func(c: Conduit.Cell) -> String: return "%s%d,%d,%d,%d" % [c.kind, c.sol, c.base, c.rot, c.chain]))
	t.eq(key.call(Conduit.create("hex", 3, 1234, &"factory10")), key.call(Conduit.create("hex", 3, 1234, &"factory10")), "Gleicher Startwert, gleiches Brett")
