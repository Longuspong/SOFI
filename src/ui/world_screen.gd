class_name WorldScreen
extends Control
## Unterwegs in Solaria: Welt, Steuerung, Anzeigen. Zugleich die „Bühne“, auf der Story spielt
## (say, fight, pick, puzzle, open_gate, travel … werden von dort aufgerufen).

const NAMES := ["Bolt", "Echo", "Flicken", "Kante", "Kurzschluss", "Nova", "Rost", "Taro", "Vektor", "Funke", "Lötkolben", "Radar"]

var view: WorldView
var overlay: WorldOverlay
var pad: TouchPad

var _hud: Column
var _quest: Label
var _quest_card: PanelContainer
var _action: Button
var _action_row: HBoxContainer
var _team: Button
var _team_dot: Control
var _toasts: VBoxContainer
var _holds := 0
var _save_t := 0.0


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = MOUSE_FILTER_IGNORE
	theme = UI.theme()
	pad = TouchPad.create()
	pad.tapped.connect(func(p: Vector2) -> void:
		if _holds == 0:
			view.tap(p))
	add_child(pad)
	_build_hud()
	resized.connect(func() -> void:
		if view:
			view.frame(size))
	var at: Variant = Vector2(Game.s.x, Game.s.z) if Game.s.x > 0.0 else "start"
	_enter(Game.s.zone, at)
	_start.call_deferred()


func _start() -> void:
	if Game.flag("crew_cut"):
		Game.s.flags.erase("crew_cut")
		_hold()
		var m := Modal.open(self, "Dein Trupp hat jetzt fünf Plätze")
		m.body.add_child(UI.label("Alle anderen warten im Lager an Bord deines Kiel. Er steht am Außenposten und neben jedem Funkfeuer, das du eingeschaltet hast.", 17, UI.INK, "text", true))
		m.body.add_child(UI.button("Gut", m.close, "Primary"))
		await m.closed
		_free()
	await Story.arrive(self)


# ---------------------------------------------------------------- Gegend

func _enter(id: String, at: Variant) -> void:
	if view:
		view.queue_free()
		remove_child(view)
		overlay.queue_free()
	Game.s.zone = id
	Game.zone(id).seen = true
	view = WorldView.create(id, at)
	Sound.ambient(view.zone.biome)
	add_child(view)
	move_child(view, 0)
	view.frame(size if size.y > 10.0 else Vector2(540, 1170))
	view.met.connect(_on_met)
	view.exit_reached.connect(func(e: Dictionary) -> void: travel(e.to, e.spawn, true))
	view.exit_blocked.connect(_on_blocked)
	view.arrived.connect(_on_arrived)
	view.near_changed.connect(_on_near)
	overlay = WorldOverlay.new()
	overlay.view = view
	add_child(overlay)
	move_child(overlay, 1)
	view.busy = _holds > 0
	_remember()
	goal_changed()
	_on_near({})


func _remember() -> void:
	Game.s.x = view.hero.pos.x
	Game.s.z = view.hero.pos.y


## Stand merken und schreiben (nach Kämpfen, beim Reisen, beim Verlassen der App)
func keep() -> void:
	if view:
		_remember()
	Game.save()


func travel(to: String, spawn := "start", walk := false) -> void:
	_hold()
	pad.release()
	Sound.play("travel")
	await Main.it.close_wipe(ZoneData.INFO[to].title)
	_enter(to, spawn)
	Game.save()
	await Main.it.open_wipe()
	_free()
	await Story.arrive(self)


func _on_blocked(e: Dictionary) -> void:
	await say([["monarc", e.why if e.why != "" else "Da komme ich noch nicht durch."]])
	view.hero.go(view.zone.spawns.get("from_" + e.to, view.hero.pos))


# ---------------------------------------------------------------- Anzeigen

func _build_hud() -> void:
	_hud = Column.create(620)
	add_child(_hud)
	var v := UI.col(8)
	v.mouse_filter = MOUSE_FILTER_IGNORE
	_hud.add_child(v)
	_quest_card = UI.card("plate")
	_quest_card.mouse_filter = MOUSE_FILTER_IGNORE
	var r := UI.row(9)
	r.mouse_filter = MOUSE_FILTER_IGNORE
	_quest_card.add_child(r)
	r.add_child(Glyph.create(&"quest", 22, UI.GOLD))
	_quest = UI.label("", 18, UI.INK, "bold", true)
	r.add_child(_quest)
	v.add_child(_quest_card)
	var mid := UI.row(8)
	mid.mouse_filter = MOUSE_FILTER_IGNORE
	v.add_child(mid)
	_toasts = UI.col(6)
	_toasts.mouse_filter = MOUSE_FILTER_IGNORE
	_toasts.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	mid.add_child(_toasts)
	var side := UI.col(8)
	side.mouse_filter = MOUSE_FILTER_IGNORE
	mid.add_child(side)
	_team = UI.button("", open_team, "", &"team", 54)
	_team.custom_minimum_size.x = 54
	side.add_child(_team)
	_team_dot = Control.new()
	_team_dot.mouse_filter = MOUSE_FILTER_IGNORE
	_team_dot.draw.connect(func() -> void:
		_team_dot.draw_circle(Vector2(48, 6), 9, UI.INK, true, -1, true)
		_team_dot.draw_circle(Vector2(48, 6), 7, UI.PERFECT, true, -1, true))
	_team.add_child(_team_dot)
	var map := UI.button("", open_map, "", &"map", 54)
	map.custom_minimum_size.x = 54
	side.add_child(map)
	var menu := UI.button("", open_menu, "", &"menu", 54)
	menu.custom_minimum_size.x = 54
	side.add_child(menu)
	v.add_child(UI.spacer())
	_action_row = UI.row(8)
	_action_row.mouse_filter = MOUSE_FILTER_IGNORE
	_action_row.alignment = BoxContainer.ALIGNMENT_END
	_action_row.custom_minimum_size.y = 74
	v.add_child(_action_row)


func _on_near(w: Dictionary) -> void:
	UI.clear(_action_row)
	_action = null
	if w.is_empty() or _holds > 0:
		return
	var verb := "Reden"
	var glyph := &"talk"
	if w.kind == "thing":
		var t: Dictionary = view.zone.things[w.id]
		verb = t.verb
		glyph = t.glyph
	_action = UI.button(verb, func() -> void:
		if _holds == 0 and not view.near.is_empty():
			view.hero.stop()
			view.hero.face(view.near.at)
			_on_arrived(view.near), "Primary", glyph, 66)
	_action_row.add_child(_action)


func goal_changed() -> void:
	var g := Story.goal()
	_quest.text = g.text
	if g.zone != "" and g.zone != Game.s.zone and not g.text.contains(ZoneData.INFO[g.zone].title):
		_quest.text = "%s  (%s)" % [g.text.trim_suffix("."), ZoneData.INFO[g.zone].title]
	overlay.update_goal()
	_refresh_dot()


func _refresh_dot() -> void:
	var open := Game.crew().any(func(a: Dictionary) -> bool: return Game.points(a) > 0) and Story.reached("wood")
	_team_dot.visible = open or not Game.next_part().is_empty()
	_team.visible = not Game.arcs().is_empty()


func _process(dt: float) -> void:
	if view == null:
		return
	var v := Vector2.ZERO
	if _holds == 0:
		v = pad.dir if pad.dragged else TouchPad.keys()
	view.input = v
	overlay.stick_on = pad.dragged and _holds == 0
	overlay.stick_from = pad.from
	overlay.stick_to = pad.to
	_save_t += dt
	if _save_t > 20.0:
		_save_t = 0.0
		if _holds == 0:
			keep()


func _unhandled_key_input(e: InputEvent) -> void:
	if e.is_pressed() and not e.is_echo() and e is InputEventKey and _holds == 0 and e.physical_keycode in [KEY_E, KEY_SPACE, KEY_ENTER]:
		if not view.near.is_empty():
			get_viewport().set_input_as_handled()
			_on_arrived(view.near)


## Solange etwas anderes läuft (Gespräch, Fenster, Kampf), steht die Welt.
func _hold() -> void:
	_holds += 1
	pad.release()
	view.busy = true
	_hud.visible = false


func _free() -> void:
	_holds = maxi(0, _holds - 1)
	if _holds == 0:
		view.busy = false
		view.talk_at = Vector2.INF
		view.near = {}
		_hud.visible = true
		_refresh_dot()


# ---------------------------------------------------------------- Dinge und Leute

func _on_arrived(w: Dictionary) -> void:
	if _holds > 0:
		return
	if w.kind == "folk":
		_hold()
		view.talk_at = view.folks[w.id].walker.pos
		await Story.talk(self, w.id)
		_free()
		return
	var t: Dictionary = view.zone.things.get(w.id, {})
	if t.is_empty() or not WorldView.usable(t):
		return
	_hold()
	if not await Story.use(self, t):
		match t.kind:
			"cache": await _open_cache(t)
			"console": await _console(t)
			"beacon": await _beacon(t)
			"sign": await _read(t)
			"workshop": await workshop(-1, "ship")
			"ship": await _ship()
			"trial": await _trial(t)
	await Story.after_use(self, t)
	_free()


func _read(t: Dictionary) -> void:
	var m := Modal.open(self, "Wegweiser")
	m.body.add_child(UI.label(t.text, 19, UI.INK, "text", true))
	m.body.add_child(UI.button("Gut", m.close, "Primary"))
	await m.closed


func _open_cache(t: Dictionary) -> void:
	if t.lock != "":
		if not await puzzle(t.lock, {"quad": 1, "hex": 1}[t.lock] + (1 if ZoneData.ORDER.find(view.zone.id) >= 4 else 0)):
			toast("Das Schloss hält.", &"lock")
			return
	finish_thing(t)
	view.zone.swap_mesh(t, &"cache_open", 1 if t.lock != "" else 0)
	var p := Vector3(t.at.x, view.zone.map.height_at(t.at.x, t.at.y) + 0.6, t.at.y)
	view.fx.sparks(p, Color("ffd23f"), 16, 4.0, 0.09)
	view.fx.wave(p - Vector3(0, 0.5, 0), 1.4, Color("ffe08a"))
	Sound.play("chest")
	gain(t.loot)


## Beute gutschreiben und zeigen
func gain(loot: Dictionary) -> void:
	for l: Dictionary in BattleScreen.give_reward(loot, 0):
		toast(l.text, l.glyph)


func _console(t: Dictionary) -> void:
	if t.done:
		await say([["monarc", "Die läuft wieder."]])
		return
	if await puzzle(t.shape, t.level):
		finish_thing(t)
		if t.opens != "":
			await get_tree().create_timer(0.3).timeout
			open_gate(t.opens)
			toast("Das Tor ist offen", &"check")
	else:
		toast("Noch kein Strom", &"lock")


func _beacon(t: Dictionary) -> void:
	var id := view.zone.id
	if not Game.s.beacons.has(id):
		if t.lock != "" and not await puzzle(t.lock, 1):
			toast("Das Funkfeuer bleibt dunkel.", &"lock")
			return
		Game.s.beacons.append(id)
		t.verb = "Rasten"
		var p := Vector3(t.at.x, view.zone.map.height_at(t.at.x, t.at.y), t.at.y)
		view.fx.wave(p + Vector3(0, 0.05, 0), 3.0, Color("6fe9ff"), 0.9)
		view.fx.rise(p + Vector3(0, 0.6, 0), Color("6fe9ff"), 14, 0.7)
		Sound.play("beacon")
		toast("Funkfeuer an: %s" % t.name, &"heart")
	Game.s.home = id
	if Story.reached("catch") and Game.s.capsules < Game.capsules_max():
		Game.s.capsules = Game.capsules_max()
		toast("Kapseln aufgefüllt", &"capsule")
	if view.zone.kiel_follows() and view.zone.things.has("kiel") and view.zone.things.kiel.hidden:
		await view.land_kiel()
		if not Game.flag("kiel_follows"):
			Game.set_flag("kiel_follows")
			await say([["monarc", "Mein Kiel! Er ist dem Signal nachgeflogen. Dann komme ich hier auch an mein Lager."]])
	keep()


## Am Kiel: das Lager, der Ausbau und, sobald er dich mitnimmt, die Schnellreise
func _ship() -> void:
	if not Workshop.open_tab("box"):
		await say([["monarc", "Mein Kiel. Er hat schon besser ausgesehen."]])
		if not Workshop.open_tab("ship"):
			return
	await workshop(-1, "box" if Workshop.open_tab("box") else "ship", true)


func _trial(t: Dictionary) -> void:
	if not await ask("Der Reaktor", "Der Schiffsreaktor tropft Energie, und die Wilden wittern sie. Drei Wellen, dann lässt sich der Kern bergen.\n\nEmpfohlen ab Stufe 5.", "Kern bergen"):
		return
	var r := await fight(reactor())
	if r.outcome == &"victory":
		finish_thing(t)


static func reactor() -> Dictionary:
	return {
		kind = "wave", title = "Der Reaktor", biome = "wreck", seed = 55, count = 3, can_catch = false, plan = {formation = "pincer", tactic = "instinct"},
		xp_pm = 600, foes = Story._foes(4, "melee melee") + Story._foes(4, "rotor melee", 0, 1) + Story._foes(5, "trombus guard melee", 0, 2),
		reward = {cores = 1, scrap = 20}, tip = "Drei Wellen ohne Pause zum Reparieren.",
	}


# ---------------------------------------------------------------- Kämpfe

func _on_met(p: Dictionary) -> void:
	_hold()
	Sound.play("encounter")
	view.talk_at = p.list[0].pos
	await get_tree().create_timer(0.4).timeout
	var d: Dictionary = p.data
	var req := {
		kind = "wild", title = d.title if d.title != "" else "Wildes Rudel", biome = String(view.zone.biome), seed = absi(hash(view.zone.id + d.id)) % 9999 + Game.s.fights, count = 3,
		foes = d.foes, plan = d.plan, can_catch = d.can_catch and Story.reached("catch"), reward = d.reward,
	}
	await Story.before_pack(self, d, req)
	var r := await fight(req)
	view.talk_at = Vector2.INF
	var won: bool = r.outcome == &"victory"
	if won:
		view.zone.beat_pack(d)
	view.settle(p, won)
	if not r.caught.is_empty():
		refresh_party()
	keep()
	if won:
		await Story.after_pack(self, d)
	_free()


func fight(req: Dictionary) -> Dictionary:
	_hold()
	var r: Dictionary = await Main.it.fight(req)
	refresh_party()
	keep()
	_free()
	return r


# ---------------------------------------------------------------- Bühne für die Geschichte

func say(lines: Array) -> void:
	_hold()
	var c := Comm.open(self, lines)
	await c.finished
	_free()


func ask(title: String, text: String, yes: String) -> bool:
	_hold()
	var out := [false]
	var m := Modal.ask(self, title, text, yes, func() -> void: out[0] = true)
	await m.closed
	await get_tree().process_frame
	_free()
	return out[0]


func ask_name() -> void:
	_hold()
	var m := Modal.open(self, "Wie heißt du?", false)
	m.body.add_child(UI.label("So nennen dich ab jetzt alle. Außer den Piraten.", 16, UI.MUTED, "text", true))
	var r := UI.row(8)
	var e := LineEdit.new()
	e.max_length = 14
	e.placeholder_text = "Monarc"
	e.text = NAMES[randi() % NAMES.size()]
	e.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	r.add_child(e)
	r.add_child(UI.button("", func() -> void: e.text = NAMES[randi() % NAMES.size()], "", &"rotate", 50))
	m.body.add_child(r)
	m.body.add_child(UI.button("Das bin ich", func() -> void:
		var n := e.text.strip_edges()
		Game.s.name = n if n != "" else "Monarc"
		m.close(), "Primary", &"check", 54))
	await m.closed
	_free()


## Systemcheck: Zeilen erscheinen nacheinander
func check_list(title: String, rows: Array) -> void:
	_hold()
	var m := Modal.open(self, title, false)
	for row: Dictionary in rows:
		var r := UI.row(10)
		var ok: bool = row.ok
		r.add_child(Glyph.create(&"check" if ok else &"close", 20, UI.SUCCESS if ok else UI.DANGER))
		var l := UI.label(row.text, 18, UI.INK, "bold")
		l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		r.add_child(l)
		r.add_child(UI.label(row.sub, 15, UI.MUTED))
		m.body.add_child(r)
		Sound.play("tick" if ok else "deny")
		await get_tree().create_timer(0.38).timeout
	m.body.add_child(UI.button("Weiter", m.close, "Primary", &"", 52))
	await m.closed
	_free()


## Einen von zwei Fracht-ARCs übernehmen. Ergebnis: Kennung oder "" (später)
func pick(role: String, ids: Array) -> String:
	_hold()
	var out := [""]
	var head: String = {"dps": "Wer macht den Schaden?", "frontliner": "Wer steht vorn?", "support": "Wer hält die anderen am Laufen?"}[role]
	var m := Modal.open(self, head)
	m.body.add_child(UI.label("Die andere Kapsel bleibt zu. Keine Sorge: Draußen laufen alle Sorten wild herum.", 16, UI.MUTED, "text", true))
	var r := UI.row(10)
	for id: String in ids:
		var d := ArcData.arc(id)
		var card := UI.card("sunk")
		card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var c := UI.col(6)
		var t := ArcTile.create(132, id)
		t.faction = d.faction
		t.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
		t.pressed.connect(func() -> void: ArcInfo.show(self, Build.compile(id, {}), {level = 1, side = 0}))
		c.add_child(t)
		var n := UI.head(d.name, 22)
		n.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		c.add_child(n)
		var tx := UI.label(ArcData.pitch(id), 15, UI.MUTED, "text", true)
		tx.custom_minimum_size.y = 84
		tx.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		c.add_child(tx)
		c.add_child(UI.button("Übernehmen", func() -> void:
			out[0] = id
			m.close(), "Primary", &"", 50))
		card.add_child(c)
		r.add_child(card)
	m.body.add_child(r)
	await m.closed
	if out[0] != "":
		Sound.play("caught")
	_free()
	return out[0]


func puzzle(shape: String, level: int) -> bool:
	_hold()
	var ok: bool = await Main.it.puzzle(shape, level, view.zone.biome)
	_free()
	return ok


## at_ship: am Kiel. Nur dort kommt man an das Lager.
func workshop(uid: int, tab: String, at_ship := false) -> void:
	_hold()
	var fly: bool = await Main.it.workshop(uid, tab, 3, at_ship)
	refresh_party()
	view.zone.refresh_kiel()
	keep()
	_free()
	if fly:
		await open_map()


func open_team() -> void:
	if _holds == 0:
		await workshop(-1, "team")


func open_map() -> void:
	_hold()
	var to: String = await Main.it.map()
	_free()
	if to != "":
		await travel(to, "beacon")


func open_menu() -> void:
	if _holds > 0:
		return
	_hold()
	keep()
	await Main.it.menu()
	if is_instance_valid(self) and not is_queued_for_deletion():
		_free()


func open_gate(id: String) -> void:
	var g: Dictionary = view.zone.things.get(id, {})
	if g.is_empty() or g.open:
		return
	view.zone.open_gate(id)
	var p := Vector3(g.at.x, view.zone.map.height_at(g.at.x, g.at.y) + 0.6, g.at.y)
	view.fx.sparks(p, Color("bff4ff"), 12, 3.4, 0.08)
	view.fx.puff(p, Color.WHITE, 8, 0.35)
	view.shake(0.5)
	Sound.play("gate")


func finish_thing(t: Dictionary) -> void:
	t.done = true
	Game.set_done(view.zone.id, t.id)
	match t.kind:
		"sample":
			view.fx.sparks(Vector3(t.at.x, view.zone.map.height_at(t.at.x, t.at.y) + 0.5, t.at.y), Color("c08cff"), 12, 3.0)
			if t.node:
				t.node.visible = false
			Sound.play("chest")
		"station":
			view.clear_statue(t.id)
	view.near = {}
	overlay.update_goal()
	keep()


func refresh_party() -> void:
	view.set_party()


func refresh_zone() -> void:
	view.refresh_zone()


func shake(amount: float) -> void:
	view.shake(amount)
	Sound.play("quake")


func toast(text: String, glyph := &"") -> void:
	if _toasts.get_child_count() > 4:
		_toasts.get_child(0).queue_free()
	var p := UI.card("dark")
	p.mouse_filter = MOUSE_FILTER_IGNORE
	p.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	var r := UI.row(8)
	r.mouse_filter = MOUSE_FILTER_IGNORE
	if glyph != &"":
		var col := Color.WHITE
		if ElementData.INFO.has(glyph):
			col = ElementData.color(glyph).lightened(0.25)
		elif glyph in [&"core", &"scrap", &"chest"]:
			col = UI.PERFECT
		r.add_child(Glyph.create(glyph, 22, col, Color(1, 1, 1, 0.8)))
	r.add_child(UI.fitted(text, 17, Color.WHITE, "bold", maxf(200.0, _toasts.size.x - 60.0)))
	p.add_child(r)
	_toasts.add_child(p)
	p.modulate.a = 0.0
	var tw := p.create_tween()
	tw.tween_property(p, "modulate:a", 1.0, 0.15)
	tw.tween_interval(2.6)
	tw.tween_property(p, "modulate:a", 0.0, 0.4)
	tw.tween_callback(p.queue_free)


## Hinweis, der länger stehen bleibt
func hint(text: String) -> void:
	var p := UI.card("gold")
	p.mouse_filter = MOUSE_FILTER_IGNORE
	var r := UI.row(8)
	r.add_child(Glyph.create(&"hand", 24, UI.INK))
	var l := UI.label(text, 17, UI.INK, "bold", true)
	r.add_child(l)
	p.add_child(r)
	p.custom_minimum_size.x = 330
	_toasts.add_child(p)
	var tw := p.create_tween()
	tw.tween_interval(9.0)
	tw.tween_property(p, "modulate:a", 0.0, 0.6)
	tw.tween_callback(p.queue_free)


## Schwarzblende mit einer Zeile Text
func black(text: String) -> void:
	_hold()
	Sound.play("crash")
	await Main.it.black(text)
	_free()


func act_end() -> void:
	_hold()
	await Main.it.act_end()
	_free()
