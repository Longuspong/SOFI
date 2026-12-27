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


func test_skill_nodes() -> void:
	Game.start_new(1)
	var a := Game.add_arc("kingx", 6, "fair")
	t.ok(Game.node_block(a, "0.1") != "", "Der zweite Knoten braucht den ersten")
	for i in 3:
		t.ok(Game.take_node(a, "0.%d" % i), "Knoten %d" % i)
	t.ok(not Game.take_node(a, "0.3"), "Schlüsselknoten ohne Energiekern geht nicht")
	Game.s.cores = 1
	t.ok(Game.take_node(a, "0.3"), "Schlüsselknoten mit Energiekern")
	t.eq(Game.s.cores, 0, "Der Kern ist verbraucht")
	t.eq(Game.points(a), 2, "Zwei Punkte übrig")
	Game.drop_node(a, "0.1")
	t.eq(a.nodes, ["0.0"], "Zurücknehmen nimmt alles darunter mit")
	for i in range(1, 4):
		Game.take_node(a, "0.%d" % i)
	t.eq([a.nodes.size(), Game.s.cores], [4, 0], "Neu lernen kostet keinen zweiten Kern")
	Game.s.cores = 5
	a.level = 8
	for i in 3:
		Game.take_node(a, "1.%d" % i)
	t.ok(not Game.take_node(a, "1.3"), "Nur ein Schlüsselknoten je ARC")


func test_every_node_changes_something() -> void:
	for id: String in ArcData.ids():
		var plain := JSON.stringify(Build.compile(id, {level = 8}))
		for b in 3:
			for i in 4:
				var n := SkillData.node_id(b, i)
				t.ok(JSON.stringify(Build.compile(id, {level = 8, nodes = [n]})) != plain, "%s %s wirkt" % [id, n])
				t.ok(SkillData.node_text(id, n).length() > 3, "%s %s hat einen Text" % [id, n])


func test_chargers_are_counted() -> void:
	Game.start_new(1)
	var a := Game.add_arc("kingx", 3, "fair")
	t.ok(not Game.set_charger(a, "fire"), "Ohne Vorrat kein Charger")
	Game.add_charger("fire")
	Game.add_charger("chaos")
	t.ok(Game.set_charger(a, "fire"), "Feuer-Charger sitzt")
	t.ok(Game.set_charger(a, "chaos"), "Wechsel auf Chaos")
	t.eq([Game.s.chargers.fire, Game.s.chargers.chaos], [1, 0], "Der alte Charger kommt ins Lager zurück")
	Game.set_charger(a, "")
	t.eq([Game.s.chargers.fire, Game.s.chargers.chaos], [1, 1], "Nichts geht verloren")


func test_release() -> void:
	Game.start_new(1)
	for id: String in ["kingx", "kaliber", "chlora", "flare"]:
		Game.add_arc(id, 3, "fair")
	Game.add_charger("fire")
	var f := Game.arc(4)
	Game.set_charger(f, "fire")
	t.eq(Game.release(1), 0, "Wer im Team steht, wird nicht freigelassen")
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
	Game.share_xp([a.uid], 60)
	t.eq([a.level, a.xp, bench.level, bench.xp], [2, 20, 1, 30], "Kämpfer voll, Bank halb")
	Game.give_xp(a, 99999)
	t.eq([a.level, a.xp], [Build.MAX_LEVEL, 0], "Bei Stufe 8 ist Schluss")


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
