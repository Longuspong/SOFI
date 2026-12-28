class_name ArcInfo
extends RefCounted
## Steckbrief eines ARCs: gleiche Darstellung für Gegner, Werkstatt und Lexikon.


static func faction_chip(f: StringName) -> PanelContainer:
	var m: Dictionary = ElementData.MATERIAL.get(f, {})
	return UI.chip("%s · %s" % [UI.FACTION_NAME.get(f, "?"), m.get("name", "?")], UI.FACTION.get(f, UI.SUNK), UI.INK if f != &"solaris" else Color.WHITE)


static func weak_chip(f: StringName) -> PanelContainer:
	var w: StringName = ElementData.MATERIAL.get(f, {}).get("weak", &"")
	if w == &"":
		return UI.chip("ohne Schwäche")
	return UI.chip("schwach gegen " + ElementData.INFO[w].name, UI.INK, Color.WHITE, w)


## def: fertige Definition, info: {level, quirk, name, nodes, charger}
static func show(parent: Node, def: Dictionary, info := {}) -> Modal:
	var m := Modal.open(parent, info.get("name", def.name))
	var top := UI.row(12)
	var tile := ArcTile.of_def(def, info.get("level", 0), 104.0)
	tile.side = info.get("side", 1)
	tile.mouse_filter = Control.MOUSE_FILTER_IGNORE
	top.add_child(tile)
	var c := UI.col(6)
	c.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var r1 := HFlowContainer.new()
	r1.add_theme_constant_override("h_separation", 6)
	r1.add_theme_constant_override("v_separation", 6)
	r1.add_child(faction_chip(def.faction))
	r1.add_child(weak_chip(def.faction))
	if def.drone == &"":
		r1.add_child(UI.chip("%s · %s" % [UI.CLASS_NAME[def.arc_class], def.type.name], UI.SUNK, UI.INK, def.arc_class))
	c.add_child(r1)
	if def.motto != "":
		c.add_child(UI.label("„%s“" % def.motto, 16, UI.MUTED, "text", true))
	top.add_child(c)
	m.body.add_child(top)
	if info.has("quirk"):
		var q := QuirkData.info(info.quirk)
		m.body.add_child(_fact(&"heart", "Eigenart: " + q.name, q.text))
	if not info.get("nodes", []).is_empty():
		m.body.add_child(_build(def.id, info.nodes))
	var own: StringName = def.weapon.element.get("element", &"")
	if info.get("charger", "") != "":
		var el: Dictionary = ElementData.INFO[StringName(info.charger)]
		m.body.add_child(_fact(StringName(info.charger), el.charger, "Jeder Treffer lädt auf. Ist es voll: %s." % el.does))
	elif own != &"":
		var el: Dictionary = ElementData.INFO[own]
		m.body.add_child(_fact(own, "Von Natur aus " + el.name, "Lädt auch ohne Charger ein wenig auf. Ist es voll: %s." % el.does))
	if def.drone == &"":
		m.body.add_child(_fact(&"clock", def.weapon.ability.name, def.weapon.ability.text))
		m.body.add_child(_fact(def.arc_class, def.type.passive_name, def.type.passive_text))
		m.body.add_child(_fact(&"info", def.arc_passive_name, def.arc_passive_text))
	else:
		m.body.add_child(UI.label("Drohnen begleiten wilde ARCs. Man kann sie nicht fangen.", 16, UI.MUTED, "text", true))
	return m


## Was dieser ARC gelernt hat: „Wüterich: Scharfe Kante, Im Rausch.“ Die Werte-Knoten dazwischen stehen nicht einzeln da.
static func _build(id: String, nodes: Array) -> Control:
	var count := [0, 0, 0]
	var names: Array[String] = []
	for n: String in nodes:
		count[SkillData.branch_of(n)] += 1
		if not SkillData.is_small(n):
			names.append(SkillData.node(id, n)[0])
	var best := count.find(count.max())
	return _fact(&"star", "Wesen: " + SkillData.tree(id)[best].name, "Gelernt: %s." % ", ".join(names) if not names.is_empty() else "Noch ganz am Anfang.")


static func _fact(glyph: StringName, title: String, text: String) -> Control:
	var r := UI.row(10)
	var g := Glyph.create(glyph, 26, UI.INK)
	g.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	r.add_child(g)
	var c := UI.col(0)
	c.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	c.add_child(UI.label(title, 17, UI.INK, "bold"))
	c.add_child(UI.label(text, 16, UI.MUTED, "text", true))
	r.add_child(c)
	return r
