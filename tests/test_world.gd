extends RefCounted
## Die Welt: Jede Gegend lässt sich bauen, und alles darin ist zu Fuß erreichbar.

var t: SceneTree


func _all_open(z: Zone) -> void:
	for id: String in z.things:
		if z.things[id].kind == "gate":
			z.open_gate(id)


## Mit dem Kiel neben jedem Funkfeuer: So steht am meisten im Weg
func _fresh() -> void:
	Game.s = Game.fresh()
	Game.s.beacons = ZoneData.ORDER.duplicate()
	Game.s.step = "tree"


func _reach(z: Zone, from: Vector2, to: Vector2, within: float) -> bool:
	var p := z.map.find_path(from, to)
	return not p.is_empty() and p[-1].distance_to(to) <= within


func test_every_place_is_reachable() -> void:
	Game.write = false
	for id: String in ZoneData.ORDER:
		_fresh()
		var z := ZoneData.build(id)
		_all_open(z)
		var from: Vector2 = z.spawns.start
		t.ok(z.map.open_at(from.x, from.y), "%s: Startpunkt ist frei" % id)
		for s: String in z.spawns:
			var p: Vector2 = z.spawns[s]
			t.ok(z.map.open_at(p.x, p.y), "%s: Ankunft %s ist frei" % [id, s])
			t.ok(_reach(z, from, p, 0.8), "%s: Ankunft %s erreichbar" % [id, s])
		for e in z.exits:
			t.ok(_reach(z, from, e.at, maxf(e.half.x, e.half.y) + 0.4), "%s: Ausgang nach %s erreichbar" % [id, e.to])
		for k: String in z.things:
			var th: Dictionary = z.things[k]
			if th.kind != "gate":
				t.ok(_reach(z, from, th.at, th.reach - 0.1), "%s: %s erreichbar" % [id, k])
		for p in z.packs:
			t.ok(_reach(z, from, p.at, 1.0), "%s: Rudel %s erreichbar" % [id, p.id])
			if id != "freighter":
				t.ok(p.foes.size() == 3, "%s: Rudel %s hat drei Gegner" % [id, p.id])
		for k: String in z.folks:
			t.ok(_reach(z, from, z.folks[k].at, 1.5), "%s: %s erreichbar" % [id, k])
		z.land.free()


## Wirklich hinlaufen, nicht nur einen Weg finden: Die Figur darf an keiner Ecke hängen bleiben
func test_walking_arrives() -> void:
	Game.write = false
	for id: String in ZoneData.ORDER:
		_fresh()
		var z := ZoneData.build(id)
		_all_open(z)
		var to := {}
		for e in z.exits:
			to["Ausgang " + e.to] = [e.at, maxf(e.half.x, e.half.y) + 0.4]
		for k: String in z.things:
			if z.things[k].kind != "gate":
				to[k] = [z.things[k].at, z.things[k].reach]
		for p in z.packs:
			to["Rudel " + p.id] = [p.at, 1.0]
		for k: String in z.folks:
			to[k] = [z.folks[k].at, 1.6]
		for dt: float in [1.0 / 60.0, 1.0 / 24.0]:
			var w := Walker.new()
			w.map = z.map
			w.place(z.spawns.start, 0.0)
			for k: String in to:
				var goal: Vector2 = to[k][0]
				w.go(goal)
				var left := 90.0
				while w.pos.distance_to(goal) > to[k][1] and w.walking() and left > 0.0:
					w.follow(dt)
					left -= dt
				t.ok(w.pos.distance_to(goal) <= to[k][1] + 0.05, "%s: zu Fuß zu %s (bleibt bei %s stehen, Ziel %s)" % [id, k, w.pos, goal])
		z.land.free()


## Geschlossene Tore halten wirklich zu
func test_gates_block() -> void:
	Game.write = false
	for c: Array in [["freighter", "start", "station_dps", "sec1"], ["freighter", "start", "station_dps", "saboto"], ["outpost", "start", "oren", "to_field"], ["ruins", "start", "beacon", "to_cave"], ["field", "start", "beacon", "to_sun"], ["forest", "start", "beacon", "to_field"], ["ruins", "start", "beacon", "sample1"]]:
		Game.s = Game.fresh()
		var z := ZoneData.build(c[0])
		var from: Vector2 = z.spawns[c[1]]
		t.ok(_reach(z, from, z.marks[c[2]], 2.0), "%s: %s ist vor dem Tor erreichbar" % [c[0], c[2]])
		t.ok(not _reach(z, from, z.marks[c[3]], 2.0), "%s: %s ist hinter dem Tor" % [c[0], c[3]])
		_all_open(z)
		t.ok(_reach(z, from, z.marks[c[3]], 3.2), "%s: %s ist nach dem Öffnen erreichbar" % [c[0], c[3]])
		z.land.free()


func test_exits_match() -> void:
	Game.write = false
	Game.s = Game.fresh()
	var zones := {}
	for id: String in ZoneData.ORDER:
		zones[id] = ZoneData.build(id)
	for id: String in zones:
		for e in zones[id].exits:
			t.ok(zones[e.to].spawns.has(e.spawn), "%s → %s: Ankunftspunkt %s gibt es" % [id, e.to, e.spawn])
			t.ok(ZoneData.INFO[id].links.has(e.to), "%s → %s steht auf der Karte" % [id, e.to])
	for id: String in zones:
		zones[id].land.free()


## Jedes Ziel der Geschichte gibt es wirklich
func test_goals_exist() -> void:
	Game.write = false
	Game.s = Game.fresh()
	var zones := {}
	for s in Story.STEPS:
		Game.s.step = s
		var g := Story.goal()
		t.ok(g.text != "", "%s hat einen Zieltext" % s)
		if g.zone == "" or g.mark == "":
			continue
		if not zones.has(g.zone):
			zones[g.zone] = ZoneData.build(g.zone)
		t.ok(zones[g.zone].marks.has(g.mark), "%s: %s gibt es in %s" % [s, g.mark, g.zone])
	for id: String in zones:
		zones[id].land.free()


func test_map_route() -> void:
	Game.write = false
	Game.s = Game.fresh()
	t.eq(ZoneData.next_hop("crash", "cave"), "outpost", "Von der Absturzstelle zur Höhle zuerst zum Außenposten")
	t.eq(ZoneData.next_hop("forest", "sun"), "outpost", "Ohne Abkürzung außen herum")
	Game.set_done("forest", "shortcut")
	t.eq(ZoneData.next_hop("forest", "sun"), "field", "Mit Abkürzung direkt")


## Was die Karte über eine Gegend sagt, muss dort auch herumlaufen
func test_map_info_matches_packs() -> void:
	Game.s = Game.fresh()
	Game.s.step = "free"
	for id: String in ZoneData.ORDER:
		if id == "freighter":
			continue
		var z := ZoneData.build(id)
		var kinds := {}
		var lo := 99
		var hi := 0
		for p: Dictionary in z.packs:
			if p.once:
				continue
			for f: Dictionary in p.foes:
				lo = mini(lo, f.level)
				hi = maxi(hi, f.level)
				if f.has("arc"):
					kinds[f.arc] = true
		var said: Array = ZoneData.INFO[id].wild.duplicate()
		var real: Array = kinds.keys()
		said.sort()
		real.sort()
		t.eq(said, real, "%s: wilde ARCs auf der Karte" % id)
		t.eq(ZoneData.INFO[id].lv, [lo, hi], "%s: Stufen auf der Karte" % id)
		z.land.free()


## Der Kiel ist an jedem Funkfeuer zu erreichen, sobald es an ist (Nutzer, 28.12.2026: „an jedem Stützpunkt“)
func test_ship_lands_at_every_beacon() -> void:
	Game.write = false
	for id: String in ZoneData.ORDER:
		if id == "freighter":
			continue
		Game.s = Game.fresh()
		var z := ZoneData.build(id)
		t.ok(z.things.has("kiel") and z.things.has("beacon"), "%s: Funkfeuer und Landeplatz" % id)
		var k: Dictionary = z.things.kiel
		t.eq(k.hidden, id != "outpost", "%s: vorher steht der Kiel nur am Außenposten" % id)
		if id != "outpost":
			t.ok(z.things.beacon.at.distance_to(k.at) < 9.0 and z.things.beacon.at.distance_to(k.at) > 2.4, "%s: nah am Funkfeuer, aber nicht darauf (%.1f)" % [id, z.things.beacon.at.distance_to(k.at)])
		Game.s.step = "tree"
		Game.s.beacons = [id]
		t.ok(z.kiel_follows(), "%s: Funkfeuer an, der Kiel kommt" % id)
		_all_open(z)
		z.land_kiel()
		t.ok(not k.hidden and k.node.visible, "%s: gelandet" % id)
		t.ok(not z.map.open_at(k.body.x, k.body.y), "%s: durch den Kiel läuft niemand" % id)
		for e in z.exits:
			t.ok(_reach(z, k.at, e.at, maxf(e.half.x, e.half.y) + 0.4), "%s: vom Kiel zum Ausgang nach %s" % [id, e.to])
		t.ok(_reach(z, z.things.beacon.at + Vector2(0, 1.6), k.at, 0.6), "%s: vom Funkfeuer zum Kiel" % id)
		z.land.free()
