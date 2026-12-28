extends RefCounted
## Nichts ragt seitlich aus dem Bild. Ein einziger zu langer Satz drückt sonst die ganze Anzeige breiter als den Bildschirm:
## So verschwanden beim Wechsel auf „Jagd“ Uhr, Kapsel und Salve (Nutzer, 28.12.2026).

## Bildschirm des Nutzers (Nothing Phone 2a)
const PHONE := Vector2i(1080, 2412)

var t: SceneTree
var checked := 0


## Das erste sichtbare Teil, das links oder rechts über den Rand geht, sonst ""
func _outside(n: Node, w: float) -> String:
	for c in n.get_children():
		if c is Control:
			if not c.visible:
				continue
			var r: Rect2 = c.get_global_rect()
			if r.size.x > 0.5 and (r.position.x < -0.6 or r.end.x > w + 0.6):
				var text: String = c.text if "text" in c else ""
				return "%s %s geht von %d bis %d" % [c.get_class(), "„%s“" % text.left(40) if text != "" else c.name, r.position.x, r.end.x]
			# Was man seitlich wischen kann, darf länger sein
			if c is ScrollContainer and c.horizontal_scroll_mode != ScrollContainer.SCROLL_MODE_DISABLED:
				continue
		elif not (c is CanvasItem or c is CanvasLayer):
			continue
		var deeper := _outside(c, w)
		if deeper != "":
			return deeper
	return ""


func _fits(screen: Node, what: String) -> void:
	await t.process_frame
	await t.process_frame
	checked += 1
	var bad := _outside(screen, t.root.get_visible_rect().size.x)
	t.ok(bad == "", "%s: %s" % [what, bad])


func _team() -> void:
	# Ohne Fenster ist das Bild sonst quadratisch und alles hat Platz
	t.root.size = PHONE
	t.eq(int(t.root.get_visible_rect().size.x), 540, "Der Test rechnet mit der Breite des Handys")
	Game.write = false
	Game.s = Game.fresh()
	Game.s.step = "alpha"
	for id: String in ArcData.ids():
		Game.add_arc(id, 18, "fair")
	Game.s.formations = PlanData.FORMATIONS.map(func(f: StringName) -> String: return String(f))
	Game.s.tactics = PlanData.TACTICS.map(func(f: StringName) -> String: return String(f))
	Game.s.capsules = 20
	Game.s.scrap = 2854
	Game.s.cores = 12
	for el: StringName in ElementData.KEYS:
		Game.add_charger(String(el), 9)


## Plan und Kampf, zu dritt und zu fünft: jede Aufstellung, jede Taktik, jede Einblendung
func test_battle_fits() -> void:
	_team()
	for size: int in [3, 5]:
		var foes: Array = ["kingx:0:fire", "trombus:1:chaos", "distolio:0", "tendril:2", "hysterio:1:terra"].slice(0, size).map(func(x: String) -> Dictionary: return Zone.foe(x, 18, 17))
		var b := BattleScreen.create({kind = "wild" if size == 3 else "rival", title = "Sicherheitsroboter am Nordtor", count = size, seed = 3, foes = foes, plan = {formation = "wall", tactic = "volley"}, can_catch = true})
		t.root.add_child(b)
		b.view.set_process(false)
		for f: StringName in PlanData.FORMATIONS:
			b._set_formation(f)
			await _fits(b, "Plan zu %d, %s" % [size, f])
		b._begin()
		await _fits(b, "Kampf zu %d" % size)
		for side in 2:
			for x: StringName in PlanData.TACTICS:
				b.view._event({t = &"tactic", side = side, tactic = x})
			b.view._event({t = &"volley", side = side, count = size})
			for f: StringName in PlanData.FORMATIONS:
				b.view._event({t = &"edge", side = side, formation = f, against = PlanData.FORMATION[f].beats})
		b.view._event({t = &"overheat"})
		var n := b._banner_q.size()
		t.ok(n >= 19, "Alle Einblendungen kamen an (%d)" % n)
		while not b._banner_q.is_empty():
			var words: Array = b._banner_q[0]
			b._banner = null if b._banner == null else b._banner
			b._banner_t = 0.0
			b._step_banner(0.0)
			b._step_banner(0.0)
			await _fits(b, "Einblendung „%s“ zu %d" % [words[0], size])
		b.free()
	await t.process_frame


## Bleibt über der Karte noch Platz für die Figur? Sonst schiebt ein langer Text die Kopfzeile aus dem Bild.
func _room(w: Workshop, what: String) -> void:
	var top := w._top.get_global_rect().end.y
	var low := (w._title_box if w._title_box.visible else w._bottom).get_global_rect().position.y
	var end := w._bottom.get_global_rect().end.y
	t.ok(low - top > 150.0 and end <= t.root.get_visible_rect().size.y + 0.6, "%s: %d Punkte für die Bühne, unten bei %d" % [what, low - top, end])


## Werkstatt: jeder ARC auf jeder Seite
func test_workshop_fits() -> void:
	_team()
	for a: Dictionary in Game.arcs():
		var w := Workshop.create(a.uid, "skill")
		t.root.add_child(w)
		w.stage.set_process(false)
		for tab: Array in Workshop.BASE + Workshop.FORM:
			w.uid = a.uid
			w.tab = tab[0]
			w.refresh()
			await _fits(w, "Werkstatt, %s, Seite %s" % [a.name, tab[1]])
			_room(w, "Werkstatt, %s, Seite %s" % [a.name, tab[1]])
		w.free()
	await t.process_frame


## Jeder Knoten mit seinem Text, gelernt und ungelernt
func test_every_node_fits() -> void:
	_team()
	for a: Dictionary in Game.arcs():
		var w := Workshop.create(a.uid, "skill")
		t.root.add_child(w)
		w.stage.set_process(false)
		for b in SkillData.BRANCHES:
			for id: String in SkillData.way(b):
				w._node = id
				w._write_node()
				await t.process_frame
				_room(w, "%s, Knoten %s" % [a.name, id])
				t.ok(w._bottom.size.x <= 540.6, "%s, Knoten %s drückt die Karte breiter (%d)" % [a.name, id, w._bottom.size.x])
				t.ok(w._detail.size.y <= Workshop.DETAIL + 0.6, "%s, Knoten %s: Text zu hoch (%d), der Baum würde verrutschen" % [a.name, id, w._detail.size.y])
			await _fits(w, "%s, Weg %d" % [a.name, b])
		w.free()
	await t.process_frame


## Trupp und Lager in jedem Zustand: Tausch, volles Lager, leeres Lager, Schiff in jeder Ausbaustufe
func test_crew_box_and_ship_fit() -> void:
	_team()
	for i in 30:
		Game.add_arc(ArcData.ids()[i % ArcData.ids().size()], 1 + i % 18, QuirkData.ids()[i % QuirkData.ids().size()]).name = "Wolkenbrecher W"
	var w := Workshop.create(1, "team", true)
	t.root.add_child(w)
	w.stage.set_process(false)
	for n: int in [3, 5]:
		w.count = n
		for swap: String in ["", "in", "for"]:
			w._swap = swap
			w.refresh()
			await _fits(w, "Trupp zu %d, Tausch „%s“" % [n, swap])
			_room(w, "Trupp zu %d, Tausch „%s“" % [n, swap])
	w._go("box")
	for f: Array in Workshop.FILTERS:
		w._filter = f[0]
		w.refresh()
		await _fits(w, "Lager, %s" % f[1])
		_room(w, "Lager, %s" % f[1])
	w._filter = ""
	w.uid = Game.box()[0].uid
	w._to_crew(w.arc())
	t.ok(w._swap == "for" and not Game.in_crew(w.uid), "Ein voller Trupp fragt, wer geht")
	await _fits(w, "Wer geht dafür ins Lager?")
	var came := w.uid
	var gone: int = Game.crew()[0].uid
	w._crew_tile(Game.crew()[0]).pressed.emit()
	t.ok(Game.in_crew(came) and not Game.in_crew(gone) and w._swap == "", "Antippen tauscht")
	await _fits(w, "Lager, einer aus dem Trupp gewählt")
	_room(w, "Lager, einer aus dem Trupp gewählt")
	w._shape()
	w.back()
	t.eq(w.tab, "box", "Vom Formen zurück ins Lager")
	for uid: int in Game.box().map(func(a: Dictionary) -> int: return a.uid):
		Game.release(uid)
	w.refresh()
	await _fits(w, "Leeres Lager")
	# Unterwegs, ohne den Kiel, bleibt das Lager zu und sagt, wo es ist
	w.at_ship = false
	w.tab = "team"
	w.refresh()
	w._go("box")
	t.eq(w.tab, "team", "Ohne Kiel kein Lager")
	await _fits(w, "Hinweis auf den Kiel")
	(w.get_child(w.get_child_count() - 1) as Modal).close()
	w.at_ship = true
	w._go("ship")
	for n in ShipData.PARTS.size() + 1:
		Game.s.ship = n
		Game.s.parts = mini(n + 1, ShipData.PARTS.size())
		w.refresh()
		await _fits(w, "Schiff mit %d Teilen" % n)
		_room(w, "Schiff mit %d Teilen" % n)
	w.free()
	await t.process_frame
