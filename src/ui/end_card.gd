class_name EndCard
extends RefCounted
## Rückblick am Ende von Akt 1.


static func build() -> Control:
	var v := UI.col(10)
	v.add_child(UI.label("Solaria atmet auf. Und irgendwo hat jemand ziemlich viele leere Kisten.", 17, UI.MUTED, "text", true))
	var row := UI.row(7)
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	for a: Dictionary in Game.team_arcs(5):
		var t := ArcTile.of_arc(a, 80)
		t.mouse_filter = Control.MOUSE_FILTER_IGNORE
		row.add_child(t)
	v.add_child(row)
	var min_ := int(Game.s.play_ms / 60000)
	var got := 0
	for id: String in Game.s.dex:
		got += 1 if Game.s.dex[id] > 0 else 0
	var g := UI.grid(2, 8)
	for e: Array in [[&"clock", "%d:%02d Std." % [min_ / 60, min_ % 60], "gespielt"], [&"sword", "%d von %d" % [Game.s.wins, Game.s.fights], "Kämpfe gewonnen"],
			[&"capsule", str(Game.s.catches), "ARCs gefangen"], [&"star", "%d von %d" % [got, ArcData.ids().size()], "Sorten in der Sammlung"]]:
		var c := UI.card("sunk")
		c.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var r := UI.row(9)
		c.add_child(r)
		r.add_child(Glyph.create(e[0], 26, UI.INK))
		var t := UI.col(-3)
		t.add_child(UI.head(e[1], 20))
		t.add_child(UI.label(e[2], 14, UI.MUTED))
		r.add_child(t)
		g.add_child(c)
	v.add_child(g)
	var best := {}
	for a: Dictionary in Game.arcs():
		if best.is_empty() or a.mvp > best.mvp:
			best = a
	if not best.is_empty() and best.mvp > 0:
		v.add_child(UI.rich("Dein Held: [b]%s[/b], %d Mal bester ARC im Kampf." % [best.name, best.mvp], 17, UI.INK))
	v.add_child(UI.label("Du kannst weiter herumlaufen, fangen, formen und mit Thessa üben. Akt 2 führt nach Cyclos.", 16, UI.MUTED, "text", true))
	return v
