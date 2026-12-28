extends RefCounted
## Skilltree, Charger, Eigenarten: Jede Änderung wirkt, hat einen Text und lässt den Kampf laufen.

var t: SceneTree


func test_all_arcs_have_trees() -> void:
	for id in ArcData.ids():
		var tree := SkillData.tree(id)
		t.eq(tree.size(), SkillData.BRANCHES, "%s hat drei Wesenszüge" % id)
		for b in tree:
			t.eq(b.nodes.size(), SkillData.STAGES, "%s %s hat vier große Knoten" % [id, b.name])
			t.eq(b.small.split(" ", false).size(), SkillData.STAGES * SkillData.PAIR, "%s %s hat vor jedem großen zwei kleine" % [id, b.name])
			t.ok(b.text.length() > 10, "%s %s hat einen Text" % [id, b.name])


func test_every_op_changes_something() -> void:
	for id in ArcData.ids():
		for br in SkillData.BRANCHES:
			for nid: String in SkillData.way(br):
				for op in SkillData.node(id, nid)[1]:
					if op[0] != "perk":
						t.ok(Build.apply(ArcData.arc(id).duplicate(true), op), "%s %s: %s greift ins Leere" % [id, nid, op])


## Je ARC eine feste Waffe mit einer Fähigkeit (Nutzer, 13. und 27.12.2026)
func test_no_node_changes_the_weapon() -> void:
	for id in ArcData.ids():
		var plain := Build.compile(id, {level = 13})
		for br in SkillData.BRANCHES:
			var d := Build.compile(id, {level = 13, nodes = SkillData.way(br)})
			t.eq([d.weapon.id, d.weapon.ability.kind, d.weapon.ability.name], [plain.weapon.id, plain.weapon.ability.kind, plain.weapon.ability.name], "%s behält seine Waffe im Wesenszug %d" % [id, br])


func test_texts_are_complete() -> void:
	for id in ArcData.ids():
		for br in SkillData.BRANCHES:
			for st in SkillData.STAGES:
				var txt := SkillText.node(id, SkillData.node_id(br, st))
				t.ok(txt.length() > 5 and not txt.contains("weapon.") and not txt.contains("passive.") and not txt.contains("stats.") and not txt.contains("_pm"),
					"%s %d.%d Text: %s" % [id, br, st, txt])
				t.ok(not txt.contains("Neue Waffe") and not txt.contains("Neue Fähigkeit"), "%s %d.%d tauscht nichts aus" % [id, br, st])
				t.ok(not txt.contains("{") and not txt.contains("_") and not txt.contains("Passive"), "%s %d.%d ohne Fachwörter: %s" % [id, br, st, txt])
	for q in QuirkData.ids():
		t.ok(QuirkData.info(q).text != "", "Eigenart %s hat einen Text" % q)


## Kleine Knoten nennen den echten Wert dieses ARCs, vorher und nachher
func test_small_nodes_tell_real_values() -> void:
	var a := {arc = "kingx", level = 7, quirk = "fair", nodes = ["0.0.1"], charger = ""}
	for id: String in ArcData.ids():
		a.arc = id
		for br in SkillData.BRANCHES:
			for st in SkillData.STAGES:
				for k in SkillData.PAIR:
					var nid := SkillData.small_id(br, st, k + 1)
					var txt := SkillText.small(a, nid)
					t.ok(txt.begins_with("+") and txt.ends_with(".") and not txt.contains("{") and not txt.contains("_"), "%s %s: %s" % [id, nid, txt])
					var both := txt.get_slice(": ", 1)
					if both.contains(" statt "):
						var num := func(s: String) -> float: return float(s.strip_edges().get_slice(" ", 0).replace(",", ".").trim_suffix("."))
						t.ok(num.call(both.get_slice(" statt ", 0)) >= num.call(both.get_slice(" statt ", 1)), "%s %s wird nicht schlechter: %s" % [id, nid, txt])
	a.arc = "kingx"
	var before: int = Build.compile("kingx", {level = 7, quirk = "fair", nodes = ["0.0.1", "0.0.2", "0.0", "0.1.1"]}).stats.integrity
	var after: int = Build.compile("kingx", {level = 7, quirk = "fair", nodes = ["0.0.1", "0.0.2", "0.0", "0.1.1", "0.1.2"]}).stats.integrity
	t.eq(SkillText.small(a, "0.1.2"), "+4 % Integrität: {0} statt {1}.".format([after, before]), "Zählt mit, was auf dem Weg dorthin liegt")


## Die Sätze nennen, was der ARC danach wirklich kann
func test_texts_tell_real_values() -> void:
	t.eq(SkillText.line("tendril", [["mul", "weapon.ability.pull_distance", 1500]]), "Einholen zieht 4,5 statt 3 Felder weit.", "Felder")
	t.eq(SkillText.line("baobab", [["mul", "passive.share_pm", 1200]]), "Übernimmt 30 % statt 25 % des Schadens von Verbündeten in der Nähe.", "Schutzwall")
	t.eq(SkillText.line("chlora", [["mul", "passive.share_pm", 1300]]), "Versorgt Verbündete mit 65 % statt 50 % seines Waffenschadens.", "derselbe Wert heißt bei der Feldversorgung anders")
	t.eq(SkillText.line("kingx", [["mul", "weapon.damage", 1120], ["mul", "weapon.ability.damage", 1120]]), "+12 % Schaden, auch mit Drehangriff.", "gleiche Werte werden ein Satz")
	t.eq(SkillText.line("kingx", [["perk", "kill_pulse", 1], ["perk", "kill_speed_pm", 400]]),
		"Fällt einer seiner Gegner, ist Drehangriff sofort bereit und er selbst 5 s lang 40 % schneller.", "zusammengesetzt")
	t.eq(SkillText.line("trombus", [["perk", "team_power_pm", 300], ["perk", "team_speed_pm", 200]]),
		"Abdichten macht alle Verbündeten 4 s lang 30 % stärker und gibt ihnen 4 s lang +20 % Angriffstempo.", "zwei Geschenke, ein Satz")
	t.eq(SkillText.line("baobab", [["perk", "team_heal_pm", 100], ["perk", "team_power_pm", 300]]),
		"Dornenschild repariert alle Verbündeten um 10 % und macht sie 4 s lang 30 % stärker.", "alle Verbündeten, danach „sie“")
	t.eq(SkillText.line("saboto", [["perk", "cast_vuln", 1]]), "Lockout macht noch verwundbarer: +20 % Schaden von allen statt +10 %.", "kann er schon")


## Wer schneller schlägt, lädt auch schneller auf: Ein Treffer lädt immer gleich viel
func test_faster_means_more_charge() -> void:
	for id: String in ArcData.ids():
		var slow := Build.compile(id, {level = 5, charger = "fire"})
		var fast := Build.compile(id, {level = 5, charger = "fire", quirk = "hitzig"})
		if fast.weapon.attack_speed > slow.weapon.attack_speed:
			t.eq(fast.weapon.element.power, slow.weapon.element.power, "%s: Ladung je Treffer bleibt" % id)


func test_level_and_charger() -> void:
	var a := Build.compile("kingx", {level = 1})
	var b := Build.compile("kingx", {level = Build.MAX_LEVEL, charger = "fire"})
	t.ok(b.stats.integrity > a.stats.integrity, "Die höchste Stufe hat mehr Integrität")
	t.eq(b.weapon.element.element, &"fire", "Feuer-Charger sitzt in der Waffe")
	t.eq(ArcData.arc("kingx").weapon.element, {}, "Grunddaten bleiben unberührt")
	var h := Build.compile("hysterio", {charger = "chaos"})
	t.eq(h.weapon.element.element, &"chaos", "Charger ersetzt das eingebaute Element")


func test_every_build_can_fight() -> void:
	var chargers := ["", "fire", "terra", "electro", "chaos"]
	var n := 0
	for id in ArcData.ids():
		for br in SkillData.BRANCHES:
			var me := Build.compile(id, {level = 13, nodes = SkillData.way(br), charger = chargers[n % 5], quirk = QuirkData.ids()[n % QuirkData.QUIRKS.size()]})
			var team := [{def = me}, {def = Build.compile("molok", {level = 13})}, {def = Build.compile("chlora", {level = 13})}]
			var foes := [{def = Build.compile("tendril", {level = 13})}, {def = Build.compile("zenith", {level = 13})}, {def = Build.compile("distolio", {level = 13})}]
			var f := PlanData.FORMATIONS[n % 4]
			var g := PlanData.FORMATIONS[(n / 4) % 4]
			var ar := PlanData.arena_for(3)
			var setup := PlanData.RULES.duplicate()
			setup.merge({
				seed = n, arena = ar, plans = [{formation = f, tactic = PlanData.TACTICS[n % 5]}, {formation = g, tactic = &"instinct"}],
				sides = [PlanData.placements(team, f, 0, ar, 3), PlanData.placements(foes, g, 1, ar, 3)],
			})
			var b := Battle.create(setup)
			b.run_to_end()
			t.ok(b.units[0].damage_dealt + b.units[0].repair_done + b.units[0].shield_given > 0, "%s Ast %d tut etwas" % [id, br])
			t.ok(b.outcome != &"retreat", "%s Ast %d endet ohne Zeitlimit" % [id, br])
			n += 1
