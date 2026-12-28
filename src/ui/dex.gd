class_name Dex
extends RefCounted
## ARC-Lexikon: alle 14 Arten. Wen man noch nie gesehen hat, der bleibt ein Schatten. Die eigenen ARCs stehen in Trupp und Lager.


static func open(parent: Node) -> Modal:
	var m := Modal.open(parent, "ARC-Lexikon", true, 520)
	var ids := ArcData.ids()
	var seen := 0
	var got := 0
	for id: String in ids:
		seen += 1 if Game.s.dex.has(id) else 0
		got += 1 if Game.s.dex.get(id, 0) > 0 else 0
	var r := UI.row(8)
	r.add_child(UI.chip("%d von %d gefangen" % [got, ids.size()], UI.PLAYER_SOFT, UI.PLAYER_INK, &"check", 16))
	r.add_child(UI.chip("%d gesehen" % seen, UI.SUNK, UI.INK, &"focus", 16))
	m.body.add_child(r)
	for f: StringName in [&"factory10", &"solaris"]:
		var head := UI.row(8)
		var mat: Dictionary = ElementData.MATERIAL[f]
		head.add_child(UI.head(UI.FACTION_NAME[f], 19))
		head.add_child(UI.chip(mat.name, UI.FACTION[f], UI.INK if f != &"solaris" else Color.WHITE, &"", 14))
		head.add_child(UI.chip("schwach gegen " + ElementData.INFO[mat.weak].name, UI.INK, Color.WHITE, mat.weak, 14))
		m.body.add_child(head)
		var g := HFlowContainer.new()
		g.add_theme_constant_override("h_separation", 8)
		g.add_theme_constant_override("v_separation", 8)
		for id: String in ids:
			var d := ArcData.arc(id)
			if d.faction != f:
				continue
			g.add_child(_entry(parent, id, d))
		m.body.add_child(g)
	m.body.add_child(UI.label("Tippe auf einen ARC, um seinen Steckbrief zu sehen.", 15, UI.MUTED, "text", true))
	return m


static func _entry(parent: Node, id: String, d: Dictionary) -> Control:
	var c := UI.col(1)
	var known: bool = Game.s.dex.has(id)
	var t := ArcTile.create(94, id)
	t.faction = d.faction
	t.secret = not known
	t.disabled = not known
	t.klass = d.arc_class
	if Game.s.dex.get(id, 0) > 0:
		t.badge = &"check"
	t.pressed.connect(func() -> void: ArcInfo.show(parent, Build.compile(id, {}), {side = 0}))
	c.add_child(t)
	var l := UI.label(d.name if known else "???", 15, UI.INK if known else UI.MUTED, "bold")
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	c.add_child(l)
	return c
