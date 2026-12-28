extends RefCounted
## Die Anzeige zeigt, was wirklich passiert. Jeder Kampf aus Akt 1 läuft hier einmal mit dem echten Kampfbildschirm.
## Der Automat (tools/bot.gd) spielt ohne Bild und merkt nicht, wenn jemand unsichtbar kämpft.

const Fights := preload("res://tools/fights.gd")
## So lange darf ein Besiegter höchstens liegen bleiben (Sekunden im Kampf)
const FADE_MAX := 3.0

var t: SceneTree


## Was an einer Figur nicht zu ihrer Einheit passt, sonst ""
func _wrong(v: BattleView, a: Actor, down: Dictionary) -> String:
	var u := a.unit
	if u.reserve_wave > 0:
		return "wartet auf seine Welle, ist aber zu sehen" if a.rig.visible or a.ring.visible else ""
	if u.captured or u.capsule_end_ms >= 0:
		return ""
	if u.alive:
		if not a.shown() or not a.ring.visible or a.rig.scale.y < a.scale * 0.95:
			return "kämpft, ist aber nicht zu sehen"
		if a.goal.distance_to(v.to_world(u.x, u.y)) > 0.01:
			return "steht woanders als gezeigt"
		return ""
	if not down.has(u.id):
		down[u.id] = v.battle.ms
	elif v.battle.ms - down[u.id] > FADE_MAX * 1000.0 and a.rig.visible:
		return "ist besiegt, liegt aber noch da"
	return ""


## Wer zurückweicht, behält sein Ziel im Blick und geht rückwärts (Nutzer, 27.12.2026)
func _turns_back(v: BattleView, a: Actor, before: Vector2) -> bool:
	var tgt := v.actor(a.unit.target_id)
	var go := a.pos - before
	if not a.unit.alive or tgt == null or not tgt.unit.alive or go.length() < 0.06 or a.unit.stun_until_ms > v.battle.ms:
		return false
	var look := atan2(tgt.pos.x - a.pos.x, tgt.pos.y - a.pos.y)
	return absf(wrapf(atan2(go.x, go.y) - look, -PI, PI)) > 2.2 and absf(wrapf(a.yaw - look, -PI, PI)) > 1.6


func test_everyone_in_a_fight_is_seen() -> void:
	Game.write = false
	var list: Array = await Fights.collect()
	var waves := 0
	var turned := 0
	var steps := 0
	for i in list.size():
		if not t.mine(i):
			continue
		var f: Dictionary = list[i]
		Game.s = Game.fresh()
		Game.s.capsules = 3
		# Stark genug, damit auch die letzte Welle drankommt
		for id: String in ["molok", "kaliber", "chlora", "kingx", "rotor"]:
			Game.add_arc(id, mini(Build.MAX_LEVEL, f.lv + 4), "fair")
		var req: Dictionary = f.req.duplicate()
		req.can_catch = req.get("kind", "wild") == "wild"
		var b := BattleScreen.create(req)
		t.root.add_child(b)
		for n: Node in [b, b.view, b.overlay]:
			n.set_process(false)
		b.view.ended.disconnect(b._on_ended)
		var said: Array = []
		b.view.banner.connect(func(text: String, _sub: String, _col: Color) -> void:
			if text.begins_with("Welle"):
				said.append(text))
		b._begin()
		b.view.speed = 3.0
		var down := {}
		var bad := ""
		var n := 0
		while b.battle.outcome == &"" and n < 2000 and bad == "":
			n += 1
			if b.battle.can_throw_capsule():
				b._throw()
			var before := b.view.actors.map(func(a: Actor) -> Vector2: return a.pos)
			b.view._process(0.1)
			b._process(0.1)
			for k in b.view.actors.size():
				var a := b.view.actors[k]
				steps += 1
				turned += 1 if _turns_back(b.view, a, before[k]) else 0
				var w := _wrong(b.view, a, down)
				if w != "" and bad == "":
					bad = "%s: %s %s (Welle %d, %.1f s)" % [f.key, a.def.name, w, b.battle.wave + 1, b.battle.ms / 1000.0]
		t.ok(bad == "", bad)
		if bad == "":
			t.ok(b.battle.wave == b.battle.waves - 1, "%s: alle %d Wellen waren dran" % [f.key, b.battle.waves])
			t.eq(said, range(2, b.battle.waves + 1).map(func(w: int) -> String: return "Welle %d von %d" % [w, b.battle.waves]), "%s: Ansage der Wellen" % f.key)
			b._report(b.battle.outcome)
			# „Neuer Plan“: Beim zweiten Versuch stehen alle wieder da, auch wer besiegt oder gefangen war
			b._restart()
			for k in 3:
				b.view._process(0.1)
			for a in b.view.actors:
				t.ok(a.shown() and a.ring.visible and a.rig.scale.y > a.scale * 0.95, "%s, zweiter Versuch: %s steht im Plan" % [f.key, a.def.name])
			b._begin()
			down.clear()
			for k in 5:
				b.view._process(0.1)
			for a in b.view.actors:
				var w := _wrong(b.view, a, down)
				t.ok(w == "", "%s, zweiter Versuch: %s %s" % [f.key, a.def.name, w])
		waves += 1 if b.battle.waves > 1 else 0
		b.free()
	t.ok(turned <= steps / 500, "Beim Zurückweichen dreht keiner dem Ziel den Rücken zu (%d von %d Bildern)" % [turned, steps])
	# Godot räumt am Ende eines Bildes auf
	await t.process_frame
	await t.process_frame
	t.eq(int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)), 0, "Kein Kampf lässt Bauteile zurück")
	if t.shards == 1:
		t.ok(waves == 2, "Zwei Kämpfe mit Wellen: Reaktor und Nordtor")


func _finger(b: BattleScreen, from: Vector2, to: Vector2) -> void:
	var e := InputEventMouseButton.new()
	e.button_index = MOUSE_BUTTON_LEFT
	e.pressed = true
	e.position = from
	b.touch._gui_input(e)
	for k in 6 if from != to else 0:
		var m := InputEventMouseMotion.new()
		m.position = from.lerp(to, (k + 1) / 6.0)
		b.touch._gui_input(m)
		b.view._process(0.05)
	var u := InputEventMouseButton.new()
	u.button_index = MOUSE_BUTTON_LEFT
	u.position = to
	b.touch._gui_input(u)


func _names(b: BattleScreen) -> Array:
	return b.slots.map(func(a: Dictionary) -> String: return a.get("arc", ""))


## Auf dem Feld umstellen (Nutzer, 27.12.2026): Ziehen tauscht zwei Plätze, Antippen wechselt den ARC.
func test_swap_on_the_field() -> void:
	if t.shard != 0:
		return
	Game.write = false
	Game.s = Game.fresh()
	Game.s.step = "alpha"
	for id: String in ["kingx", "chlora", "zenith", "molok"]:
		Game.add_arc(id, 4, "fair")
	var req := {kind = "wild", count = 3, seed = 3, foes = [{arc = "baobab", level = 3, quirk = "stur"}], plan = {formation = "wedge", tactic = "instinct"}}
	var b := BattleScreen.create(req)
	t.root.add_child(b)
	await t.process_frame
	await t.process_frame
	for n: Node in [b, b.view, b.overlay]:
		n.set_process(false)
	for k in 30:
		b.view._process(0.1)
	var before := _names(b)
	t.eq(before.size(), 3, "Drei Plätze")
	for i in 3:
		t.eq(b.view.place_at(b.view.place_on_screen(i) - Vector2(0, 12)), i, "Der Finger trifft Platz %d" % i)
	_finger(b, b.view.place_on_screen(0) - Vector2(0, 12), b.view.place_on_screen(2) - Vector2(0, 12))
	t.eq(_names(b), [before[2], before[1], before[0]], "Ziehen tauscht zwei Plätze")
	for k in 30:
		b.view._process(0.1)
	for i in 3:
		var a := b.view._on_place(i)
		t.ok(a != null and a.def.id == _names(b)[i] and a.pos.distance_to(b.view._places[i]) < 0.05 and a.lift == 0.0, "Auf Platz %d steht, wer dort stehen soll" % i)
	# Daneben losgelassen: nichts passiert
	_finger(b, b.view.place_on_screen(1) - Vector2(0, 12), Vector2(6, 6))
	t.eq(_names(b), [before[2], before[1], before[0]], "Neben dem Feld loslassen ändert nichts")
	# Bleibt bei anderer Aufstellung und zurück, nach der Werkstatt und im nächsten Kampf
	b._set_formation(&"wedge")
	b._set_formation(&"wall")
	t.eq(_names(b), [before[2], before[1], before[0]], "Die eigene Verteilung bleibt je Aufstellung gemerkt")
	Game.s = Game.repair(JSON.parse_string(JSON.stringify(Game.s)))
	b._assign()
	t.eq(_names(b), [before[2], before[1], before[0]], "Auch im Spielstand")
	# Antippen öffnet die Bank, der Neue übernimmt genau diesen Platz
	b.touch.picked.emit(1)
	t.ok(b.get_children().any(func(n: Node) -> bool: return n is Modal), "Antippen öffnet die Auswahl")
	b._put(1, Game.arcs()[3])
	t.eq(_names(b), [before[2], "molok", before[0]], "Der Neue steht auf dem angetippten Platz")
	t.eq(Game.s.team.size(), 3, "Das Team bleibt vollzählig")
	# Zweiter ARC desselben Typs: der alte räumt, niemand geht verloren
	var twin := Game.add_arc("molok", 5, "fair")
	b._put(0, twin)
	t.eq([_names(b), b.slots[0].uid], [["molok", before[2], before[0]], twin.uid], "Von jedem Typ nur einer, der Verdrängte rückt auf dessen Platz")
	# Gegner antippen zeigt, wer er ist
	var foe: Actor = b.view.actors.filter(func(a: Actor) -> bool: return a.side == 1)[0]
	t.eq(b.view.foe_at(b.view.cam.unproject_position(foe.center())), 0, "Der Finger trifft den Gegner")
	b.free()
	await t.process_frame
	await t.process_frame


## Man muss sehen, wer was macht (Nutzer, 27.12.2026): Jede Fähigkeit wird an der Figur angesagt, bevor sie wirkt,
## die Gegner stehen als Kacheln oben, und jede Auslösung eines Elements lässt ihr Sechseck platzen.
func test_who_does_what() -> void:
	if t.shard != 0:
		return
	Game.write = false
	Game.s = Game.fresh()
	Game.s.step = "alpha"
	for id: String in ["kingx", "chlora", "zenith", "molok", "flare"]:
		Game.add_arc(id, 5, "fair").charger = "fire"
	# Molok schenkt dem ganzen Team etwas: Das muss man an jedem sehen, der es bekommt
	Game.arcs()[3].nodes = [SkillData.node_id(2, 1), SkillData.node_id(2, 2), SkillData.node_id(2, 3)]  # nur die großen, für einen kurzen Test
	Game.arcs()[3].keys = [SkillData.node_id(2, 3)]
	var foes: Array = ["rotor", "kaliber", "hysterio", "baobab", "saboto"].map(func(id: String) -> Dictionary:
		return {arc = id, level = 5, quirk = "fair", charger = "chaos"})
	var b := BattleScreen.create({kind = "rival", count = 5, seed = 4, foes = foes, plan = {formation = "wedge", tactic = "instinct"}})
	t.root.add_child(b)
	for n: Node in [b, b.view, b.overlay]:
		n.set_process(false)
	b.view.ended.disconnect(b._on_ended)
	var calls := {}
	var words: Array = []
	b.view.called.connect(func(a: Actor, text: String) -> void:
		t.eq(text, a.unit.ability.name, "Die Ansage nennt die Fähigkeit")
		calls.get_or_add(a.id, []).append(b.battle.ms))
	b.view.floating.connect(func(_at: Vector3, text: String, _c: Color, _s: int, kind: String) -> void:
		if kind == "info":
			words.append(text))
	b._begin()
	t.eq(b._foes.get_children().map(func(x: ArcTile) -> String: return x.portrait), b.battle.units.filter(func(u: Unit) -> bool: return u.side == 1).map(func(u: Unit) -> String: return u.def.id), "Oben stehen alle fünf Gegner")
	var seen := 0
	var popped := 0
	var lit := 0
	var gifts := 0
	while b.battle.outcome == &"" and b.battle.ms < 40000:
		b.view._process(0.05)
		b._process(0.05)
		while seen < b.battle.events.size():
			var e: Dictionary = b.battle.events[seen]
			seen += 1
			if e.t == &"ability" and not b.battle.units[e.unit].is_drone:
				var told: Array = calls.get(e.unit, [])
				t.ok(not told.is_empty() and b.battle.ms - told.back() <= Battle.ABILITY_PAUSE_MS + 100, "%s sagt %s an, bevor es wirkt" % [b.battle.units[e.unit].def.name, b.battle.units[e.unit].ability.name])
				var tile: Array = b._tiles.filter(func(x: ArcTile) -> bool: return x.get_meta("unit") == e.unit)
				lit += 1 if tile.size() == 1 and tile[0].act > 0.0 else 0
				t.ok(tile.size() == 1 and tile[0].act > 0.0, "Die Kachel leuchtet mit")
				if b.battle.units[e.unit].def.id == "molok":
					for u in b.battle.units:
						if u.side == 0 and u.alive and u.id != e.unit:
							gifts += 1
							t.ok(UnitOverlay.boosted(u, b.battle.ms), "%s ist gestärkt und zeigt den grünen Pfeil, egal wie weit er weg steht" % u.def.name)
			elif e.t == &"element":
				popped += 1
				t.ok(b.view.actor(e.target).pops.has(e.element), "Das Sechseck platzt auf")
	t.ok(lit > 15 and popped > 8, "Es war genug los (%d Fähigkeiten, %d Auslösungen)" % [lit, popped])
	t.ok(gifts > 0, "Molok hat sein Team gestärkt")
	t.ok(words.has("Brennt!") and words.has("Verwundbar!"), "Die Wirkung wird beim ersten Mal benannt")
	for u in b.battle.units:
		for s: Array in UnitOverlay._status_list(u, b.battle.ms):
			t.ok(UnitOverlay.SIGNS.has(s[0]), "Jedes runde Zeichen hat eine Erklärung")
		var g := UnitOverlay.gauges(u, b.battle.ms)
		t.ok(g.size() <= 2 and g.all(func(x: Array) -> bool: return x[1] >= 0.0 and x[1] <= 1.0), "Höchstens zwei Aufladungen, jede zwischen leer und voll")
	b.free()
	await t.process_frame
	await t.process_frame


## Schläge und Schüsse sieht man an der Figur (Nutzer, 28.12.2026): Der Schlag kommt genau beim Treffer an, davor holt sie aus.
## Aus dem Lauf fliegt etwas bis zum Ziel. Auf dem Boden liegt nur der Teamkreis.
func test_blows_and_shots_are_seen() -> void:
	Game.write = false
	var ids := ArcData.ids()
	for i in ids.size():
		if not t.mine(i):
			continue
		var ar := PlanData.arena_for(3)
		var plan := {formation = &"wedge", tactic = &"instinct"}
		var sides: Array = []
		for side in 2:
			var def: Dictionary = Build.compile(ids[i] if side == 0 else "molok", {level = 6})
			sides.append(PlanData.placements([{def = def, level = 6}], &"wedge", side, ar, 3))
		var setup := {seed = 5, wild = true, arena = ar, plans = [plan, plan], sides = sides}
		setup.merge(PlanData.RULES)
		var v := BattleView.create(&"meadow", 3, 7)
		v.quiet = true
		t.root.add_child(v)
		v.set_process(false)
		v.start(Battle.create(setup))
		var a := v.actor(0)
		var u := a.unit
		var drawn := 0.0
		var blows := 0
		var shots := 0
		var steps := {}
		var seen := 0
		var name: String = a.def.name
		while v.battle.outcome == &"" and v.battle.ms < 20000 and u.alive:
			v._process(1.0 / 60.0)
			var s := a.rig.state
			drawn = maxf(drawn, s.strike) if u.windup_end_ms >= 0 else drawn
			while seen < v._seen:
				var e: Dictionary = v.battle.events[seen]
				seen += 1
				if e.t != &"fire" or e.attacker != 0 or e.heal:
					continue
				if u.melee:
					blows += 1
					steps[s.step % 3] = true
					t.ok(drawn > 0.9 and s.strike > 0.9 and s.sweep > 0.55, "%s: Schlag %d ist ausgeholt (%.2f) und kommt beim Treffer an (%.2f)" % [name, blows, drawn, s.sweep])
					t.ok(not v.fx._trails.is_empty(), "%s: Die Waffe zieht eine Spur" % name)
					drawn = 0.0
				else:
					shots += 1
					match u.weapon.delivery:
						&"beam": t.ok(v.fx._streaks.any(func(x: Dictionary) -> bool: return x.get("key", "") == "z0"), "%s: Der Strahl brennt" % name)
						&"laser": t.ok(not v.fx._due.is_empty() and s.fire < 0.0, "%s: Der Laser lädt erst und schneidet dann" % name)
						_: t.ok(not v.fx._shots.is_empty() and v.fx._shots.back().n.visible, "%s: Es fliegt ein Geschoss" % name)
			t.ok(v.fx._marks.all(func(m: Dictionary) -> bool: return m.mode == "hold") or false, "%s: Kein Schlag und kein Schuss malt auf den Boden" % name)
		t.ok(blows + shots >= 3, "%s hat angegriffen (%d Schläge, %d Schüsse)" % [name, blows, shots])
		if ids[i] == "kingx":
			t.eq(steps.size(), 3, "Kingx schlägt rechts, links und mit beiden Armen")
		v.free()
	await t.process_frame
	await t.process_frame


## Was ein Charger macht, sieht man in der Werkstatt (Nutzer, 27.12.2026: „Es ist unklar was Charger machen“):
## Jeder ARC lädt dort echte Übungsziele auf, bis das Element auslöst. Die Trefferzahl auf dem Knopf stimmt.
func test_charger_demo() -> void:
	Game.write = false
	var ids := ArcData.ids()
	for i in ids.size():
		if not t.mine(i):
			continue
		Game.s = Game.fresh()
		Game.s.step = "free"
		var a := Game.add_arc(ids[i], 1 + i % 8, "fair")
		var w := Workshop.create(a.uid, "charger")
		t.root.add_child(w)
		w.set_process(false)
		w.stage.set_process(false)
		w.stage.demo.set_process(false)
		for k in 4:
			var el := ElementData.KEYS[k]
			var f: StringName = [&"factory10", &"solaris"][(i + k) % 2]
			w._el = String(el)
			w._against = f
			w.refresh()
			var d := w.stage.demo
			var m := TestBench.measure(a, el, f)
			t.ok(m.hits >= 1 and m.hits <= 16, "%s mit %s gegen %s: voll nach %d Treffern" % [ids[i], el, f, m.hits])
			t.ok(d.visible and d.actors.size() == 4 and d.actors[0].def.id == ids[i], "%s steht auf der Bühne, drei Ziele dazu" % ids[i])
			var fired := 0
			var seen := 0
			var popped := -1
			while d.battle.ms < TestBench.MEASURE_MS and popped < 0:
				d._process(0.05)
				while seen < d.battle.events.size() and popped < 0:
					var e: Dictionary = d.battle.events[seen]
					seen += 1
					if e.t == &"fire" and e.attacker == 0 and not e.heal:
						fired += 1
					elif e.t == &"element":
						popped = maxi(1, fired)
						t.ok(d.actor(e.target).pops.has(el), "Das Sechseck platzt auf")
			t.eq(popped, m.hits, "%s, %s: Es löst nach so vielen Treffern aus, wie dransteht" % [ids[i], el])
			for k2 in 160:
				d._process(0.1)
			var p := d.actors[0].pos
			t.ok(d.battle.outcome == &"" and d.battle.units.all(func(u: Unit) -> bool: return u.alive), "Niemand fällt bei der Vorführung um")
			t.ok(absf(p.x) < 2.3 and absf(p.y) < 1.1, "%s bleibt auf der Bühne" % ids[i])
		w.tab = "team"
		w.refresh()
		t.ok(not w.stage.demo.visible and w.stage.rigs.all(func(r: Rig) -> bool: return r.visible), "Danach steht das Team wieder da")
		w.free()
	await t.process_frame
	await t.process_frame
