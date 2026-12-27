extends RefCounted
## Skilltree, Charger, Eigenarten: Jede Änderung wirkt, hat einen Text und lässt den Kampf laufen.

var t: SceneTree


func test_all_arcs_have_trees() -> void:
	for id in ArcData.ids():
		var tree := SkillData.tree(id)
		t.eq(tree.size(), SkillData.BRANCHES, "%s hat drei Wesenszüge" % id)
		for b in tree:
			t.eq(b.nodes.size(), SkillData.NODES, "%s %s hat vier Knoten" % [id, b.name])
			t.ok(b.text.length() > 10, "%s %s hat einen Text" % [id, b.name])


func test_every_op_changes_something() -> void:
	for id in ArcData.ids():
		for br in SkillData.BRANCHES:
			var keys: Array = SkillData.node(id, SkillData.node_id(br, 3))[1]
			for st in SkillData.NODES:
				var nid := SkillData.node_id(br, st)
				for op in SkillData.node(id, nid)[1]:
					if op[0] == "perk" or op[0].begins_with("alt"):
						continue
					# Wirkt am Grundmodell oder zusammen mit dem Schlüsselknoten desselben Asts
					var d := ArcData.arc(id).duplicate(true)
					var hit := Build.apply(d, op)
					if not hit:
						for k in keys:
							if k[0] == "alt_ability":
								d.weapon.ability = d.alt.ability
							elif k[0] == "alt_weapon":
								d.weapon = d.alt
						hit = Build.apply(d, op)
					t.ok(hit, "%s %s: %s greift ins Leere" % [id, nid, op])


func test_texts_are_complete() -> void:
	for id in ArcData.ids():
		for br in SkillData.BRANCHES:
			for st in SkillData.NODES:
				var txt := SkillData.node_text(id, SkillData.node_id(br, st))
				t.ok(txt.length() > 5 and not txt.contains("weapon.") and not txt.contains("passive.") and not txt.contains("stats.") and not txt.contains("_pm"),
					"%s %d.%d Text: %s" % [id, br, st, txt])
	for q in QuirkData.ids():
		t.ok(QuirkData.info(q).text != "", "Eigenart %s hat einen Text" % q)


func test_level_and_charger() -> void:
	var a := Build.compile("kingx", {level = 1})
	var b := Build.compile("kingx", {level = 8, charger = "fire"})
	t.ok(b.stats.integrity > a.stats.integrity, "Stufe 8 hat mehr Integrität")
	t.eq(b.weapon.element.element, &"fire", "Feuer-Charger sitzt in der Waffe")
	t.eq(ArcData.arc("kingx").weapon.element, {}, "Grunddaten bleiben unberührt")
	var h := Build.compile("hysterio", {charger = "chaos"})
	t.eq(h.weapon.element.element, &"chaos", "Charger ersetzt das eingebaute Element")


func test_every_build_can_fight() -> void:
	var chargers := ["", "fire", "terra", "electro", "chaos"]
	var n := 0
	for id in ArcData.ids():
		for br in SkillData.BRANCHES:
			var nodes := []
			for st in SkillData.NODES:
				nodes.append(SkillData.node_id(br, st))
			var me := Build.compile(id, {level = 5, nodes = nodes, charger = chargers[n % 5], quirk = QuirkData.ids()[n % QuirkData.QUIRKS.size()]})
			var team := [{def = me}, {def = Build.compile("molok", {level = 5})}, {def = Build.compile("chlora", {level = 5})}]
			var foes := [{def = Build.compile("tendril", {level = 5})}, {def = Build.compile("zenith", {level = 5})}, {def = Build.compile("distolio", {level = 5})}]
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
