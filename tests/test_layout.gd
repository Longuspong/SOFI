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
		Game.add_arc(id, 8, "fair")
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
		var foes: Array = ["kingx:0:fire", "trombus:1:chaos", "distolio:0", "tendril:2", "hysterio:1:terra"].slice(0, size).map(func(x: String) -> Dictionary: return Zone.foe(x, 8, 8))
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


## Werkstatt: jeder ARC auf jeder Seite, dazu jeder Knoten mit seinem Text
func test_workshop_fits() -> void:
	_team()
	for a: Dictionary in Game.arcs():
		var w := Workshop.create(a.uid, "skill")
		t.root.add_child(w)
		w.stage.set_process(false)
		for tab: Array in Workshop.TABS:
			w.tab = tab[0]
			w.refresh()
			await _fits(w, "Werkstatt, %s, Seite %s" % [a.name, tab[1]])
		w.free()
	await t.process_frame
