extends RefCounted
## Spielstand: Anfang, Speichern, Team, Skilltree, Charger, Erfahrung.

var t: SceneTree


func _init() -> void:
	Game.write = false


func test_new_games() -> void:
	Game.start_new(1)
	t.eq([Game.s.zone, Game.s.step, Game.arcs().size()], ["freighter", "wake", 0], "Neues Spiel beginnt leer im Frachter")
	Game.start_new(1, "crash")
	t.eq([Game.s.zone, Game.s.step, Game.team_arcs(3).size()], ["crash", "radio", 3], "Ohne Tutorial: drei ARCs an der Absturzstelle")
	Game.start_new(1, "lab")
	t.eq(Game.arcs().size(), ArcData.ids().size(), "Testlabor hat alle ARCs")
	t.eq([Game.crew().size(), Game.box().size()], [Game.CREW, ArcData.ids().size() - Game.CREW], "Fünf im Trupp, der Rest im Lager")
	t.eq([Game.cap(), Game.arcs()[0].level], [Build.MAX_LEVEL, Build.MAX_LEVEL], "Testlabor hat das ganze Schiff")
	t.eq(Game.team_arcs(5).size(), 5, "Testlabor hat fünf im großen Team")


func test_save_survives_json() -> void:
	Game.start_new(1, "lab")
	Game.take_node(Game.arcs()[0], "0.0")
	Game.s.x = 12.5
	var before := JSON.stringify(Game.s)
	var after := Game.repair(JSON.parse_string(before))
	t.eq(JSON.stringify(after), before, "Speichern und Laden ändert nichts")
	t.ok(after.arcs[0].uid is int and after.x is float, "Ganze Zahlen bleiben ganz, der Ort bleibt eine Kommazahl")
	t.eq(Game.compile(after.arcs[0]).max_hp if Game.compile(after.arcs[0]).has("max_hp") else 0, Game.compile(Game.arcs()[0]).get("max_hp", 0), "Geladener ARC hat dieselben Werte")


func test_old_save_gets_missing_fields() -> void:
	var d := Game.repair({"version": 1.0, "name": "Tara", "arcs": [], "x": 3.0})
	for k: String in Game.fresh():
		t.ok(d.has(k), "Feld %s wird ergänzt" % k)
	t.eq(d.name, "Tara", "Vorhandenes bleibt")


func test_team_has_one_of_a_kind() -> void:
	Game.start_new(1)
	for id: String in ["kingx", "kaliber", "chlora", "kingx", "flare"]:
		Game.add_arc(id, 3, "fair")
	t.eq(Game.s.team, [1, 2, 3], "Die ersten drei rücken nach")
	t.eq(Game.s.squad, [1, 2, 3, 5], "Der zweite Kingx kommt nicht ins große Team")
	Game.put(3, 1, 4)
	t.eq(Game.s.team, [2, 4, 3], "Zweiter Kingx auf Platz 2: Der erste macht Platz, Kaliber tauscht")
	Game.put(3, 0, 5)
	t.eq(Game.s.team, [5, 4, 3], "Flare ersetzt Kaliber")
	for uid: int in [1, 2, 3, 4, 5]:
		for i in 3:
			Game.put(3, i, uid)
			var kinds: Array = Game.team_arcs(3).map(func(a: Dictionary) -> String: return a.arc)
			var once := {}
			for k: String in kinds:
				once[k] = true
			t.ok(kinds.size() == 3 and once.size() == 3, "Nach put(%d, %d): drei verschiedene ARCs, bekommen %s" % [i, uid, kinds])
	Game.s.team = [1]
	Game.remove_from(3, 0)
	t.eq(Game.s.team, [1], "Der letzte ARC bleibt im Team")


## Jede Stufe gibt einen Punkt. Zwei kleine Knoten, dann ein großer: Wer weiter unten lernt, lernt den Weg dorthin mit.
func test_points_and_ways() -> void:
	Game.start_new(1)
	var a := Game.add_arc("kingx", 1, "fair")
	t.eq(Game.points(a), 0, "Auf Stufe 1 gibt es noch keinen Punkt")
	a.level = 5
	t.eq(Game.points(a), 4, "Je Stufe ein Punkt")
	t.eq(Game.way_to(a, "0.0"), ["0.0.1", "0.0.2", "0.0"], "Vor dem großen Knoten liegen zwei kleine")
	t.eq(Game.node_block(a, "0.1"), "Noch 2 Punkte nötig", "Der zweite große ist noch zu weit")
	t.ok(not Game.take_node(a, "0.1") and a.nodes.is_empty(), "Zu wenig Punkte: Es passiert nichts")
	t.ok(Game.node_next(a, "0.0.1") and Game.node_next(a, "0.0.2") and not Game.node_next(a, "0.0"), "Die beiden kleinen gehen in beliebiger Reihenfolge, der große danach")
	t.ok(Game.take_node(a, "0.0"), "Bis zum großen Knoten auf einmal")
	t.eq([a.nodes, Game.points(a)], [["0.0.1", "0.0.2", "0.0"], 1], "Drei Knoten, drei Punkte")
	t.eq(Game.character(a), SkillData.tree("kingx")[0].name, "Ab dem ersten großen Knoten hat er einen Charakter")
	t.ok(Game.take_node(a, "1.0.1"), "Wege mischen ist erlaubt")
	t.eq(Game.node_block(a, "1.0.2"), "Noch 1 Punkt nötig", "Ohne Punkt geht nichts")
	t.eq(Game.node_block(a, "0.0"), "gelernt", "Nichts lernt man doppelt")
	# Der Skilltree bleibt eine Entscheidung (Nutzer, 27.12.2026)
	var all := SkillData.BRANCHES * SkillData.way(0).size()
	t.ok(Build.MAX_LEVEL - 1 < all * 6 / 10, "Auch auf der höchsten Stufe lernt niemand alles: %d von %d" % [Build.MAX_LEVEL - 1, all])


func test_golden_node_and_reset() -> void:
	Game.start_new(1)
	var a := Game.add_arc("kingx", 13, "fair")
	t.eq(Game.node_block(a, "0.3"), "Braucht einen Energiekern", "Golden ohne Kern geht nicht")
	t.ok(Game.take_node(a, "0.2"), "Der Weg davor schon")
	Game.s.cores = 1
	t.ok(Game.take_node(a, "0.3"), "Mit Kern und zwölf Punkten")
	t.eq([Game.s.cores, a.nodes.size(), Game.points(a)], [0, 12, 0], "Kern und Punkte sind verbraucht")
	t.ok(not Game.reset_nodes(a) and a.nodes.size() == 12, "Zurücksetzen kostet Schrott, und es ist keiner da")
	Game.s.scrap = 20
	t.ok(Game.reset_nodes(a), "Zurücksetzen")
	t.eq([a.nodes, Game.points(a), Game.s.scrap], [[], 12, 20 - Game.RESET_COST], "Alle Punkte zurück")
	t.ok(Game.take_node(a, "0.3") and Game.s.cores == 0, "Der Kern bleibt eingebaut: dieselbe goldene Fähigkeit noch einmal")


## Gegner halten sich an dieselben Regeln wie du
func test_paths_are_legal() -> void:
	for lv in range(1, Build.MAX_LEVEL + 1):
		for b in SkillData.BRANCHES:
			var p := SkillData.path(b, lv - 1)
			t.eq(p.size(), lv - 1, "Stufe %d: ein Knoten je Punkt" % lv)
			var l := SkillData.legal(p, lv - 1)
			t.ok(l.size() == p.size() and p.all(func(n: String) -> bool: return l.has(n)), "Stufe %d, Weg %d ist erlaubt" % [lv, b])
	t.eq(SkillData.legal(["0.0.1", "0.0", "1.0.1"], 9), ["0.0.1", "1.0.1"], "Ohne den Knoten davor gilt keiner")
	t.eq(SkillData.legal(SkillData.way(1), 5), SkillData.way(1).slice(0, 5), "Mehr als Punkte da sind, gilt nicht")


## Trupp und Lager (Nutzer, 28.12.2026: „dass man … welche einlagern kann“)
func test_crew_and_box() -> void:
	Game.start_new(1)
	var ids := ArcData.ids()
	for i in Game.CREW + 2:
		Game.add_arc(ids[i], 5, "fair")
	t.eq([Game.CREW, Game.crew().size(), Game.box().size()], [5, 5, 2], "Fünf laufen mit, zwei warten im Lager")
	t.ok(not Game.to_crew(6), "Ein voller Trupp nimmt niemanden mehr auf")
	Game.swap_crew(6, 1)
	t.ok(Game.in_crew(6) and not Game.in_crew(1), "Tausch")
	t.ok(Game.s.team.has(6) and not Game.s.team.has(1) and Game.s.squad.has(6), "Der Neue übernimmt die Plätze im Team")
	Game.share_xp([6], 100)
	t.ok(Game.arc(1).xp == 0 and Game.arc(2).xp > 0, "Im Lager lernt niemand, im Trupp alle")
	Game.put(3, 0, 1)
	t.ok(not Game.s.team.has(1), "Aus dem Lager kommt niemand direkt ins Team")
	for uid: int in Game.s.crew.duplicate():
		Game.to_box(uid)
	t.eq([Game.crew().size(), Game.team_arcs(3).size(), Game.team_arcs(5).size()], [1, 1, 1], "Der letzte bleibt")
	t.ok(Game.to_crew(1) and Game.s.team.has(1), "Wer in einen leeren Trupp kommt, rückt ins Team nach")
	var c := Game.add_arc("kingx", 5, "fair", "", true)
	t.ok(not Game.crew_full() and not Game.in_crew(c.uid), "Gefangene kommen ins Lager, auch wenn im Trupp Platz ist")


## 0.4.0 hatte acht Plätze im Trupp. Wer kämpft, bleibt, der Rest geht ins Lager.
func test_saves_from_0_4_0_come_along() -> void:
	Game.start_new(1)
	var ids := ArcData.ids()
	for i in 10:
		Game.add_arc(ids[i], 5, "fair")
	var d := Game.s.duplicate(true)
	d.crew = [1, 2, 3, 4, 5, 6, 7, 8]
	d.team = [8, 2, 7]
	d.squad = [1, 2, 3, 4, 8]
	var s := Game.repair(d)
	t.eq(s.crew, [8, 2, 7, 1, 3], "Erst das Team, dann das große Team")
	t.eq([s.team, s.squad], [[8, 2, 7], [1, 2, 3, 8]], "Im Team steht nur, wer mitläuft")
	t.ok(s.flags.get("crew_cut", false) and s.arcs.size() == 10, "Niemand geht verloren, und das Spiel sagt Bescheid")
	Game.s = s
	Game._refill()
	t.eq(Game.team_arcs(5).size(), 5, "Das große Team ist wieder voll")
	t.eq(Game.repair(JSON.parse_string(JSON.stringify(s))).crew, s.crew, "Ein zweites Laden ändert nichts mehr")


## Stufengrenze durch das Schiff (Nutzer, 28.12.2026)
func test_ship_raises_the_cap() -> void:
	Game.start_new(1)
	var a := Game.add_arc("kingx", 7, "fair")
	Game.give_xp(a, 99999)
	t.eq([a.level, a.xp, Game.at_cap(a)], [ShipData.START_CAP, Game.xp_need(ShipData.START_CAP), true], "An der Grenze merkt er sich genau eine Stufe")
	t.eq([Game.install_part(), Game.s.ship], [[], 0], "Ohne Teil lässt sich nichts einbauen")
	Game.give_part("coil")
	t.eq(Game.next_part().id, "coil", "Die Ladespule liegt bereit")
	t.eq(Game.cap(), ShipData.START_CAP, "Vor dem Einbau gilt die alte Grenze")
	var ups := Game.install_part()
	t.eq([ups.size(), a.level, Game.cap()], [1, ShipData.START_CAP + 1, ShipData.PARTS[0].cap], "Beim Einbau steigt er sofort auf")
	Game.give_part("coil")
	t.eq(Game.next_part(), {}, "Dasselbe Teil zweimal ist kein zweites")
	var last := ShipData.START_CAP
	for p: Dictionary in ShipData.PARTS:
		t.ok(p.cap > last and p.text != "" and p.hint != "", "%s hebt die Grenze und sagt, was es tut" % p.name)
		last = p.cap
		Game.give_part(p.id)
		while not Game.next_part().is_empty():
			Game.install_part()
	t.eq([Game.cap(), last], [Build.MAX_LEVEL, Build.MAX_LEVEL], "Alle Teile öffnen die höchste Stufe")
	t.ok(Game.flag("kiel_ready"), "Mit dem Triebwerksventil fliegt der Kiel")
	t.eq(Game.capsules_max(), Game.CAPSULES_SAIL, "Mit dem Sonnensegel passen mehr Kapseln an Bord")
	Game.give_xp(a, 99999)
	t.eq([a.level, a.xp, Game.at_cap(a)], [Build.MAX_LEVEL, 0, false], "Ganz oben ist Schluss")


## Ein gewonnenes Schiffsteil geht nie verloren, auch wenn das Spiel mitten in der Übergabe zugeht
func test_parts_follow_the_rivals() -> void:
	var d := Game.fresh()
	d.rivals = {"rusk": 1, "nadir": 1}
	var s := Game.repair(d)
	t.eq([s.parts, s.ship], [2, 0], "Zwei Rivalen, zwei Teile, noch nicht eingebaut")


## Spielstände bis 0.3.1: acht Stufen, vier Knoten, keine Teile, kein Lager
func test_saves_from_0_3_come_along() -> void:
	var d := Game.fresh()
	d.erase("crew")
	d.erase("ship")
	d.erase("parts")
	d.version = 1
	d.step = "errands"
	d.rivals = {"rusk": 1, "nadir": 1, "thessa": 1}
	d.team = [1, 2, 3]
	d.squad = [1, 2, 3, 4, 5]
	for i in 12:
		d.arcs.append({uid = i + 1, arc = ArcData.ids()[i], name = "X", level = 8, xp = 40, quirk = "fair", nodes = ["0.0", "0.1", "1.2", "0.3"], keys = ["0.3"], charger = "", from = "", fights = 0, kills = 0, mvp = 0})
	d.arcs[11].merge({level = 3, nodes = ["2.0", "2.1"], keys = []}, true)
	var s := Game.repair(d)
	t.eq([s.version, s.parts, s.ship, s.flags.get("kiel_ready", false)], [Game.VERSION, 3, 3, true], "Drei Rivalen, drei Teile, eingebaut")
	var a: Dictionary = s.arcs[0]
	t.eq(a.level, 18, "Stufe 8 wird zur höchsten, die das Schiff verträgt")
	t.ok(a.nodes.has("0.3") and a.nodes.has("0.0.1") and SkillData.legal(a.nodes, a.level - 1).size() == a.nodes.size(), "Die goldene Fähigkeit bleibt, samt dem Weg dorthin")
	var b: Dictionary = s.arcs[11]
	t.eq([b.level, b.nodes], [7, SkillData.path(2, 6)], "Stufe 3 wird 7, zwei Knoten werden sechs mit den kleinen davor")
	t.ok(a.free_reset, "Einmal zurücksetzen ist geschenkt")
	t.eq(s.crew.size(), Game.CREW, "Der Trupp ist voll, der Rest im Lager")
	t.ok(range(1, 6).all(func(u: int) -> bool: return s.crew.has(u)), "Wer im Team stand, läuft weiter mit")
	t.eq(JSON.stringify(Game.repair(JSON.parse_string(JSON.stringify(s)))), JSON.stringify(s), "Ein zweites Laden ändert nichts mehr")


func test_every_node_changes_something() -> void:
	for id: String in ArcData.ids():
		var plain := JSON.stringify(Build.compile(id, {level = 8}))
		for b in SkillData.BRANCHES:
			for n: String in SkillData.way(b):
				t.ok(JSON.stringify(Build.compile(id, {level = 8, nodes = [n]})) != plain, "%s %s wirkt" % [id, n])
				t.ok(SkillText.node(id, n).length() > 3, "%s %s hat einen Text" % [id, n])


func test_chargers_are_counted() -> void:
	Game.start_new(1)
	var a := Game.add_arc("kingx", 3, "fair")
	t.ok(not Game.set_charger(a, "fire"), "Ohne Vorrat kein Charger")
	Game.add_charger("fire")
	Game.add_charger("chaos")
	t.ok(Game.set_charger(a, "fire"), "Feuer-Charger sitzt")
	t.ok(Game.set_charger(a, "chaos"), "Wechsel auf Chaos")
	t.eq([Game.s.chargers.fire, Game.s.chargers.chaos], [1, 0], "Der alte Charger kommt zurück in den Vorrat")
	Game.set_charger(a, "")
	t.eq([Game.s.chargers.fire, Game.s.chargers.chaos], [1, 1], "Nichts geht verloren")


func test_release() -> void:
	Game.start_new(1)
	for id: String in ["kingx", "kaliber", "chlora", "flare"]:
		Game.add_arc(id, 3, "fair")
	Game.add_charger("fire")
	var f := Game.arc(4)
	Game.set_charger(f, "fire")
	t.eq([Game.release(1), Game.release(4)], [0, 0], "Wer im Trupp ist, wird nicht freigelassen")
	Game.to_box(4)
	t.ok(Game.release(4) > 0 and Game.arcs().size() == 3, "Flare geht, Schrott bleibt")
	t.eq([Game.s.chargers.fire, Game.s.squad.has(4)], [1, false], "Charger zurück, Platz im großen Team frei")


func test_experience() -> void:
	var last := 0
	for d in range(-7, 8):
		var f := Game.xp_factor_pm(8, 8 + d)
		t.ok(f >= last and f >= 150 and f <= 1800, "Stärkere Gegner geben mehr Erfahrung (%d)" % d)
		last = f
	Game.start_new(1)
	var a := Game.add_arc("kingx", 1, "fair")
	var bench := Game.add_arc("kaliber", 1, "fair")
	var xp := Game.xp_need(1) + 7
	Game.share_xp([a.uid], xp)
	t.eq([a.level, a.xp, bench.level, bench.xp], [2, 7, 1, xp / 2], "Kämpfer voll, Bank halb")
	for lv in range(1, Build.MAX_LEVEL - 1):
		t.ok(Game.xp_need(lv + 1) > Game.xp_need(lv), "Jede Stufe braucht mehr als die davor (%d)" % lv)


func test_every_step_has_a_goal() -> void:
	Game.start_new(1)
	var built := {}
	for step: String in Story.STEPS:
		Game.s.step = step
		var g := Story.goal()
		if not t.ok(g.get("text", "") != "", "Schritt %s hat ein Ziel" % step):
			continue
		var z: String = g.get("zone", "")
		if z == "":
			continue
		t.ok(ZoneData.INFO.has(z), "Schritt %s: Gegend %s gibt es" % [step, z])
		if not built.has(z):
			built[z] = ZoneData.build(z)
		var zone: Zone = built[z]
		var mark: String = g.get("mark", "")
		if mark != "":
			t.ok(zone.marks.has(mark) or zone.spawns.has(mark), "Schritt %s: Marke %s liegt in %s" % [step, mark, z])
