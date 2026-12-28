class_name Help
extends RefCounted
## „So geht das“: die vier Dinge, die einen Kampf entscheiden, auf je einer Seite.

const PAGES := [["formation", "Plan", &"wall"], ["tactic", "Taktik", &"focus"], ["element", "Elemente", &"fire"], ["catch", "Fangen", &"capsule"], ["form", "Formen", &"star"]]


static func open(parent: Node, page := "formation") -> Modal:
	var m := Modal.open(parent, "So geht das", true, 520)
	var nav := UI.row(6)
	m.body.add_child(nav)
	var box := UI.col(9)
	box.custom_minimum_size.y = 520
	m.body.add_child(box)
	var buttons := {}
	var turn := func(id: String) -> void:
		for k: String in buttons:
			buttons[k].set_on(k == id)
		UI.clear(box)
		match id:
			"formation": _formation(box)
			"tactic": _tactic(box)
			"element": _element(box)
			"catch": _catch(box)
			"form": _form(box)
	for p: Array in PAGES:
		var b := PlanButton.create(p[2], p[1], func() -> void: turn.call(p[0]), 60)
		buttons[p[0]] = b
		nav.add_child(b)
	turn.call(page)
	return m


static func _text(box: Node, t: String) -> void:
	box.add_child(UI.rich(t, 16, UI.MUTED))


static func _formation(box: Node) -> void:
	_text(box, "Die [b]Aufstellung[/b] ist das Ziel deines Teams. Jede schlägt genau eine andere. Wer im Vorteil ist, trifft den ganzen Kampf über härter und steckt mehr weg.")
	box.add_child(Wheel.new())
	for f: StringName in PlanData.FORMATIONS:
		var i: Dictionary = PlanData.FORMATION[f]
		var known: bool = Game.s.formations.has(String(f))
		box.add_child(ArcInfo._fact(f if known else &"lock", "%s: %s" % [i.name, i.goal], i.text if known else "Noch nicht gelernt."))


static func _tactic(box: Node) -> void:
	_text(box, "Die [b]Taktik[/b] sagt deinen ARCs, wen sie angreifen und wann sie zünden. Du kannst sie auch mitten im Kampf wechseln.")
	for f: StringName in PlanData.TACTICS:
		var i: Dictionary = PlanData.TACTIC[f]
		var known: bool = Game.s.tactics.has(String(f))
		box.add_child(ArcInfo._fact(f if known else &"lock", i.name if known else "???", "%s %s" % [i.text, i.tip] if known else "Manche Gegner verraten dir ihre Taktik, wenn du sie besiegst."))
	var r := UI.row(10)
	r.add_child(PulseSign.new())
	var t := UI.rich("[b]Gelbe Linie:[/b] Ist sie voll, kommt seine Fähigkeit. Hat sie Felder, füllt jeder Schlag eines davon. Lila heißt: Seine Fähigkeit ist gerade blockiert, geladen wird trotzdem.", 15, UI.INK)
	t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	r.add_child(t)
	box.add_child(r)


static func _element(box: Node) -> void:
	_text(box, "Ein [b]Charger[/b] steckt in einem ARC. Jeder Treffer lädt dann das Sechseck am Gegner auf. Ist es voll, passiert etwas:")
	var show := UI.card("gold")
	show.add_child(ChargeSteps.create(StringName(Game.arcs()[0].charger) if not Game.arcs().is_empty() and Game.arcs()[0].charger != "" else &"electro"))
	box.add_child(show)
	for el: StringName in ElementData.KEYS:
		var i: Dictionary = ElementData.INFO[el]
		var r := UI.card("sunk")
		var row := UI.row(10)
		r.add_child(row)
		var g := PanelContainer.new()
		g.add_theme_stylebox_override("panel", UI.box(ElementData.color(el), UI.INK, 2, 6, Vector4(7, 7, 7, 7)))
		g.add_child(Glyph.create(el, 26, UI.INK, ElementData.color(el).lightened(0.55)))
		g.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		row.add_child(g)
		var c := UI.col(1)
		c.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		c.add_child(UI.rich("[b]%s:[/b] %s" % [i.name, i.text], 15, UI.INK))
		var chips := HFlowContainer.new()
		chips.add_theme_constant_override("h_separation", 5)
		chips.add_theme_constant_override("v_separation", 4)
		for f: StringName in [&"factory10", &"solaris"]:
			var mat: Dictionary = ElementData.MATERIAL[f]
			if mat.weak == el:
				chips.add_child(UI.chip("lädt schnell bei " + mat.name, UI.SUCCESS_SOFT, UI.INK, &"up", 14))
			elif mat.tough == el:
				chips.add_child(UI.chip("langsam bei " + mat.name, UI.DANGER_SOFT, UI.INK, &"down", 14))
		if chips.get_child_count() == 0:
			chips.add_child(UI.chip("bei allen gleich schnell", UI.SURFACE, UI.INK, &"plain", 14))
		c.add_child(chips)
		row.add_child(c)
		box.add_child(r)
	_text(box, "[b]Stahl[/b] sind die ARCs von Factory 10, [b]Holz[/b] die von Solaris.")
	_text(box, "[b]Runde Zeichen[/b] über einem ARC sind Schwächungen. Sie kommen vom Chaos-Charger oder von Fähigkeiten:")
	var signs := HFlowContainer.new()
	signs.add_theme_constant_override("h_separation", 14)
	signs.add_theme_constant_override("v_separation", 6)
	for id: StringName in [&"vuln", &"corrosion", &"nofix", &"lock", &"stun", &"taunt"]:
		var r := UI.row(5)
		r.add_child(Sign.create(id))
		r.add_child(UI.label(UnitOverlay.SIGNS[id][1], 15, UI.INK, "bold"))
		signs.add_child(r)
	box.add_child(signs)
	var up := UI.row(5)
	up.add_child(Sign.create(&"boost"))
	up.add_child(UI.rich("[b]Grüner Pfeil:[/b] Eine Fähigkeit macht ihn gerade stärker oder schneller.", 15, UI.INK))
	box.add_child(up)


static func _catch(box: Node) -> void:
	_text(box, "Wilde ARCs ziehen mit Drohnen umher. Drohnen lassen sich nicht fangen, der ARC schon.")
	for e: Array in [[&"down", "Mürbe machen", "Unter 35 % wird der Kapsel-Knopf gelb. Je schwächer der ARC, desto besser die Chance. Zustände wie Brand oder Schwäche helfen."],
			[&"capsule", "Werfen", "Die Kapsel ruckelt dreimal. Platzt sie auf, kämpft der ARC weiter. Du kannst es noch einmal versuchen, solange du Kapseln hast."],
			[&"star", "Eigenart", "Jeder wilde ARC hat eine Eigenart, zum Beispiel stur oder flink. Zwei gleiche ARCs sind darum nie ganz gleich."],
			[&"box", "Trupp und Lager", "Fünf ARCs laufen mit dir. Wen du fängst, der wartet im Lager an Bord des Kiel. Dein Kiel landet neben jedem Funkfeuer, das du einschaltest."],
			[&"heart", "Funkfeuer", "Am Funkfeuer füllst du Kapseln kostenlos auf. Repariert wird dein Team nach jedem Kampf von selbst."]]:
		box.add_child(ArcInfo._fact(e[0], e[1], e[2]))


static func _form(box: Node) -> void:
	_text(box, "Zwei gleiche ARCs können völlig verschieden kämpfen. Das macht den Unterschied:")
	for e: Array in [[&"charger", "Charger", "Womit lädt er seine Gegner auf? Feuer, Erde, Blitz oder Chaos. Jederzeit umsteckbar, kostenlos."],
			[&"star", "Wesen", "Wie kämpft er? Jede Stufe gibt einen Punkt für den Skilltree. Drei Wege, auf jedem zwei kleine Knoten vor jedem großen. Alles lernen geht nie. Zurücksetzen kostet %d Schrott." % Game.RESET_COST],
			[&"core", "Goldene Fähigkeit", "Das Ziel jedes Weges. Sie verändert den ARC von Grund auf. Dafür braucht es einen Energiekern: Rivalen und große Herausforderungen geben sie her."],
			[&"ship", "Schiff", "Ein ARC lernt nur so viel, wie dein Schiff verträgt. Jedes Schiffsteil von einem Rivalen hebt die Stufengrenze."]]:
		box.add_child(ArcInfo._fact(e[0], e[1], e[2]))
	var card := UI.card("gold")
	card.add_child(UI.rich("[b]Beispiel Kingx:[/b] Feuer-Charger und [b]%s[/b] machen ihn zum Feuerkämpfer. Chaos-Charger und [b]%s[/b] machen ihn zur zähen Nervensäge." % [SkillData.tree("kingx")[0].name, SkillData.tree("kingx")[1].name], 16, UI.INK))
	box.add_child(card)


## Ein Zeichen, genau wie es im Kampf aussieht
class Sign extends Control:
	var id: StringName

	static func create(p_id: StringName) -> Sign:
		var s := Sign.new()
		s.id = p_id
		s.custom_minimum_size = Vector2(26, 26)
		s.mouse_filter = MOUSE_FILTER_IGNORE
		return s

	func _draw() -> void:
		if id == &"boost":
			UnitOverlay.boost(self, size * 0.5, 20.0)
		else:
			UnitOverlay.paint_sign(self, id, size * 0.5, 23.0)


## Lebensleiste mit der gelben Linie darunter: zwei von drei Schlägen gezählt
class PulseSign extends Control:
	func _init() -> void:
		custom_minimum_size = Vector2(84, 26)
		size_flags_vertical = SIZE_SHRINK_CENTER
		mouse_filter = MOUSE_FILTER_IGNORE

	func _draw() -> void:
		draw_rect(Rect2(0, 3, 84, 13), UnitOverlay.INK)
		draw_rect(Rect2(2, 5, 62, 8), UI.PLAYER)
		draw_set_transform(Vector2(0, 14), 0.0, Vector2(1.0, 1.7))
		UnitOverlay.pulse_line(self, Vector2(2, 0), 80, 0.67, 3, false)
		draw_set_transform(Vector2.ZERO)


## Kreislauf der vier Aufstellungen
class Wheel extends Control:
	func _init() -> void:
		custom_minimum_size.y = 196
		mouse_filter = MOUSE_FILTER_IGNORE

	func _draw() -> void:
		var c := Vector2(size.x * 0.5, 98)
		var pos := {&"wall": Vector2(-120, -52), &"wedge": Vector2(120, -52), &"pincer": Vector2(120, 52), &"fan": Vector2(-120, 52)}
		for f: StringName in PlanData.FORMATIONS:
			var a: Vector2 = c + pos[f]
			var b: Vector2 = c + pos[PlanData.FORMATION[f].beats]
			var d := (b - a).normalized()
			var half := 62.0 if absf(d.x) > 0.5 else 42.0
			var p := a + d * half
			var q := b - d * half
			draw_line(p, q - d * 8.0, UI.INK, 7.0, true)
			var n := d.orthogonal()
			draw_colored_polygon(PackedVector2Array([q + d * 2.0, q - d * 15.0 + n * 11.0, q - d * 15.0 - n * 11.0]), UI.INK)
			var mid := (p + q) * 0.5
			if absf(d.x) > 0.5:
				_word(mid + Vector2(-4, -9), "schlägt")
		for f: StringName in PlanData.FORMATIONS:
			var r := Rect2(c + pos[f] - Vector2(56, 36), Vector2(112, 72))
			var hot: bool = Game.s.formation == String(f)
			draw_colored_polygon(ArcTile._cut(Rect2(r.position + Vector2(0, 3), r.size), 9), UI.INK)
			draw_colored_polygon(ArcTile._cut(r, 9), UI.PLAYER if hot else UI.SURFACE)
			var ring := ArcTile._cut(r, 9)
			ring.append(ring[0])
			ring.append(ring[1])
			draw_polyline(ring, UI.INK, 2.0, true)
			Glyph.paint(self, f, r.position + Vector2(56, 27), 34.0, Color.WHITE if hot else UI.INK, Color(1, 1, 1, 0.7) if hot else Color("8b95ad"))
			_word(r.position + Vector2(56, 64), PlanData.FORMATION[f].name, Color.WHITE if hot else UI.INK, 16)

	func _word(p: Vector2, s: String, col := UI.MUTED, fs := 14) -> void:
		var f := UI.font("bold")
		var w := f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
		draw_string(f, p - Vector2(w * 0.5, 0), s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, col)
