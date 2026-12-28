extends SceneTree
## Spielt Akt 1 von selbst durch, mit der echten Hauptszene: laufen, reden, kämpfen, fangen, Rätsel, Werkstatt.
## Findet Sackgassen, zu schwere Kämpfe und alles, was da ist, aber nicht zu sehen (Zeile „UNSICHTBAR“).
## Aufruf (ohne Bild, eine Partie dauert ein bis zwei Minuten):
##   godot --headless --path . --fixed-fps 60 -s tools/bot.gd -- <art> <seed> [start]
## art: neu    = lässt Aufstellung und Taktik, wie sie sind, und formt seine ARCs erst, wenn der Bericht es nach zwei Niederlagen rät.
##               Nach vier Niederlagen im selben Kampf probiert er irgendeine andere Aufstellung.
##      normal = wählt die empfohlene Aufstellung, verteilt Punkte, steckt passende Charger
## start: "" (Frachter) oder crash. Ausgabe: je Kampf eine Zeile, am Ende eine Übersicht.

var kind := "normal"
var rng := RandomNumberGenerator.new()
var tries := {}
var fights: Array = []
var step_at := {}
var last_step := ""
var idle := 0.0
var clock := 0.0
var last_pos := Vector2.ZERO
var stuck := 0.0
var cool := 0.0
var losses := 0
var lost_row := 0
var shop_n := 0
var trace: Array[String] = []
var unseen := {}


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	var a := OS.get_cmdline_user_args()
	kind = a[0] if a.size() > 0 else "normal"
	seed(int(a[1]) if a.size() > 1 else 1)
	rng.seed = int(a[1]) if a.size() > 1 else 1
	Game.write = false
	Engine.time_scale = 4.0
	var m: Main = load("res://src/main/main.tscn").instantiate()
	m.autostart = false
	root.add_child(m)
	await process_frame
	Game.start_new(0, a[2] if a.size() > 2 else "")
	m.enter_world()
	var limit := float(OS.get_environment("MAX_MIN")) if OS.get_environment("MAX_MIN") != "" else 240.0
	while Story.step() != "free" and clock < limit * 60.0:
		await process_frame
		var dt := 4.0 / 60.0
		clock += dt
		cool -= dt
		if Story.step() != last_step:
			last_step = Story.step()
			step_at[last_step] = clock
			idle = 0.0
		idle += dt
		if idle > 1500.0:
			print("FESTGEFAHREN bei Schritt „%s“ in %s, %s" % [last_step, Game.s.zone, _where()])
			for t in trace.slice(-12):
				print("  ", t)
			quit(1)
			return
		_watch()
		if cool <= 0.0:
			_act()
	_summary()
	quit(0 if Story.step() == "free" and unseen.is_empty() else 1)


func _where() -> String:
	var c := Main.it.current
	if c is WorldScreen:
		return "Welt %s, wartet %d, Ziel %s" % [c.view.hero.pos, c._holds, c.overlay.goal]
	return "%s" % c.get_script().get_global_name()


## Der Automat läuft nach Daten, ein Mensch nach dem Bild. Also: Ist alles zu sehen, was da ist?
func _watch() -> void:
	var c := Main.it.current
	if c is BattleScreen and c.mode == "fight":
		for a: Actor in c.view.actors:
			if a.unit and a.unit.alive and a.unit.capsule_end_ms < 0 and not a.shown():
				_miss("%s im Kampf „%s“, Welle %d" % [a.def.name, c.req.get("title", ""), c.battle.wave + 1])
	elif c is WorldScreen and c._holds == 0:
		var v: WorldView = c.view
		var box := v.get_viewport().get_visible_rect()
		if not v.hero.rig.visible or not box.has_point(v.screen(v._at3(v.hero.pos))):
			_miss("Monarc in %s" % v.zone.id)
		if v.party.size() != Game.team_arcs(3).size():
			_miss("Begleiter fehlen in %s" % v.zone.id)
		for w in v.party:
			if not w.rig.visible or w.pos.distance_to(v.hero.pos) > 9.0:
				_miss("Begleiter %s in %s" % [w.id, v.zone.id])
		for k: String in v.folks:
			var w: Walker = v.folks[k].walker
			if w.pos.distance_to(v.hero.pos) < 7.0 and not w.rig.visible:
				_miss("%s in %s" % [k, v.zone.id])
		for p in v.packs:
			for w: Walker in p.list:
				if w.pos.distance_to(v.hero.pos) < 7.0 and not w.rig.visible:
					_miss("Rudel %s in %s" % [p.data.id, v.zone.id])


func _miss(what: String) -> void:
	if not unseen.has(what):
		unseen[what] = true
		print("UNSICHTBAR nach %s: %s" % [_mmss(clock), what])


func note(t: String) -> void:
	trace.append("%s %s" % [_mmss(clock), t])


static func _mmss(t: float) -> String:
	return "%d:%02d" % [int(t) / 60, int(t) % 60]


# ---------------------------------------------------------------- Ein Zug

func _act() -> void:
	var c := Main.it.current
	if c == null or Main.it.wipe.amount > 0.0:
		return
	# Fenster zuerst
	for i in range(c.get_child_count() - 1, -1, -1):
		var n := c.get_child(i)
		if n.is_queued_for_deletion():
			continue
		if n is Modal:
			cool = 0.7
			_press(n)
			return
		if n is Comm:
			cool = 1.2
			n._tap()
			return
	if c is BattleScreen:
		_battle(c)
	elif c is ConduitScreen:
		if not c._over:
			cool = 25.0
			note("Rätsel %s %d" % [c.shape, c.level])
			c.puzzle.solve()
	elif c is Workshop:
		cool = 6.0
		_shop(c)
	elif c is WorldScreen and c._holds == 0:
		_walk(c)


func _buttons(n: Node, out: Array[BaseButton]) -> Array[BaseButton]:
	for c in n.get_children():
		if c is BaseButton and c.visible and not c.disabled:
			out.append(c)
		_buttons(c, out)
	return out


func _press(n: Node) -> void:
	var list: Array[BaseButton] = []
	for b in _buttons(n, []):
		if b.theme_type_variation == &"Primary":
			list.append(b)
	if list.is_empty():
		return
	list[rng.randi() % list.size()].pressed.emit()


# ---------------------------------------------------------------- Kampf

func _battle(b: BattleScreen) -> void:
	match b.mode:
		"plan":
			if kind == "normal" and Story.reached("tree") and b.req.get("simple", 0) in [0, 3] and not b.has_meta("shop"):
				# einmal je Kampf aus dem Plan in die Werkstatt und zurück
				b.set_meta("shop", true)
				b._to_workshop()
				cool = 4.0
				return
			var id: String = "%s/%s" % [Story.step(), b.req.title]
			tries[id] = tries.get(id, 0) + 1
			if kind != "neu" or tries[id] > 2:
				_make_plan(b)
			if tries[id] > 4 and b.req.get("simple", 0) != 1:
				# Viermal verloren: Wer dann noch immer dasselbe versucht, ist kein Mensch
				b._set_formation(StringName(Game.s.formations[rng.randi() % Game.s.formations.size()]))
			b._begin()
			cool = 1.0
		"fight":
			cool = 0.3
			if b.battle.can_throw_capsule():
				var u := b.battle.capsule_target()
				var have := 0
				for a: Dictionary in Game.arcs():
					have += 1 if a.arc == String(u.def.id) else 0
				if have == 0 and b.battle.catch_chance_pm(u) >= 400:
					b._throw()
		"report":
			cool = 3.0
			_log(b)
			var won: bool = b._result.outcome == &"victory"
			if not won and kind == "neu" and tries.get("%s/%s" % [Story.step(), b.req.title], 0) >= 2:
				_improve(true, true)   # der Bericht sagt, dass Entscheidungen offen sind oder Charger brachliegen
			if not won:
				# „Euch fehlte Schaden. Nimm … mit.“
				var tip := Insight.build_tip(b.own(), b.count)
				if tip.get("tab", "") == "team":
					var list := Game.team_arcs(b.count)
					for i in range(list.size() - 1, -1, -1):
						if ArcData.arc(list[i].arc).arc_class != &"dps" and (i > 0 or list.size() == 1):
							Game.put(b.count, i, tip.uid)
							break
			if not won:
				losses += 1
				lost_row += 1
				if lost_row >= 3 and b.req.kind != "tutorial" and Story.reached("radio"):
					# drei Niederlagen: weggehen und erst stärker werden
					lost_row = 0
					_grind += 2
					b.finished.emit(b._result)
					return
			else:
				lost_row = 0
				_grind = maxi(0, _grind - 1)
			_press(b._bottom)


var _grind := 0


func _make_plan(b: BattleScreen) -> void:
	var foe := StringName(b.foe_plan.formation)
	var best := PlanData.counter_of(foe)
	if b.req.get("simple", 0) != 1:
		if Game.s.formations.has(String(best)):
			b._set_formation(best)
		elif PlanData.matchup(b.formation, foe) < 0:
			for f: String in Game.s.formations:
				if PlanData.matchup(StringName(f), foe) >= 0:
					b._set_formation(StringName(f))
					break
	if b.req.get("simple", 0) in [0, 3] and Game.s.tactics.size() > 1:
		var t: String = Game.s.tactics[rng.randi() % Game.s.tactics.size()]
		b._set_tactic(StringName(t))


func _log(b: BattleScreen) -> void:
	var own: Array = b.own().map(func(a: Dictionary) -> String: return "%s%d%s" % [a.arc.left(4), a.level, "+" + a.charger.left(1) if a.charger != "" else ""])
	var foe: Array = b.req.foes.map(func(f: Dictionary) -> String: return "%s%d" % [f.get("arc", f.get("drone", "")).left(4), f.level])
	var hp := 0.0
	for u in b.battle.units:
		if u.side == 0:
			hp += maxf(0.0, float(u.hp) / u.max_hp / 1000.0)
	var row := {
		step = Story.step(), zone = Game.s.zone, title = b.req.title, own = " ".join(own), foe = " ".join(foe), out = b._result.outcome, sec = b.battle.ms / 1000,
		left = hp / maxf(1.0, b.own().size()), at = clock, caught = b._result.caught.size(), plan = "%s/%s gegen %s/%s" % [b.formation, b.tactic, b.foe_plan.formation, b.foe_plan.tactic],
	}
	fights.append(row)
	note("Kampf %s: %s" % [row.title, row.out])
	print("%6s  %-9s %-9s %-18s %3d s  %3d %% übrig  %-9s %s | %s%s  (%s)" % [_mmss(clock), row.step, row.zone, row.title.left(18), row.sec, roundi(row.left * 100), row.out, row.own, row.foe, "  gefangen!" if row.caught > 0 else "", row.plan])
	# DUMP=datei: jede Niederlage gegen einen Rivalen mit Team und Gegnern festhalten, zum Nachrechnen
	if OS.get_environment("DUMP") != "" and row.out != &"victory" and b.req.kind == "rival":
		var f := FileAccess.open(OS.get_environment("DUMP"), FileAccess.WRITE)
		f.store_string(JSON.stringify({own = b.own(), foes = b.req.foes, plan = b.req.plan, count = b.count}))
		f.close()


# ---------------------------------------------------------------- Werkstatt

func _shop(w: Workshop) -> void:
	shop_n += 1
	note("Werkstatt %s" % w.tab)
	if w.tab == "box":
		_change_crew()
	_improve(w.tab == "skill", w.tab == "charger")
	# Den vorgeschlagenen Knoten nehmen
	if w.tab == "skill" and w._node != "" and Game.node_block(w.arc(), w._node) == "":
		Game.take_node(w.arc(), w._node)
	w.refresh()
	w.finished.emit()


## Punkte im Skilltree vergeben und Charger stecken. Wer „neu“ spielt, macht das nur, wenn die Geschichte ihn hinschickt.
func _improve(skill: bool, charger: bool) -> void:
	var want: Array = Game.team_arcs(5)
	if kind == "normal" or skill:
		if Story.reached("tree"):
			for a: Dictionary in want:
				# Ein Weg bis zum Ende, dann der nächste. Fehlt der Energiekern, geht es daneben weiter.
				for id: String in SkillData.path(int(a.uid) % 3, 99):
					if Game.node_next(a, id):
						Game.take_node(a, id)
	if kind == "normal" or charger:
		for a: Dictionary in want:
			if a.charger == "":
				for el: String in Game.s.chargers:
					if Game.s.chargers[el] > 0:
						Game.set_charger(a, el)
						break
		if kind == "normal" and Story.reached("antenna") and Game.s.scrap > Game.CHARGER_COST + 25:
			for a: Dictionary in want:
				if a.charger == "":
					Game.s.scrap -= Game.CHARGER_COST
					var el := "fire" if Game.s.zone in ["outpost", "forest", "sun"] else "electro"
					Game.add_charger(el)
					Game.set_charger(a, el)
					break


## Die stärksten n verschiedenen ARCs aus dieser Liste: möglichst eine Front, einer mit Schaden, einer zum Helfen
func _best(list: Array, n: int) -> Array:
	list = list.duplicate()
	list.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return a.level > b.level if a.level != b.level else a.uid < b.uid)
	var out: Array = []
	var used := {}
	for c: Variant in [&"frontliner", &"dps", &"support", null, null, null, null]:
		if out.size() >= n:
			break
		for a: Dictionary in list:
			if used.has(a.arc) or (c != null and ArcData.arc(a.arc).arc_class != c):
				continue
			used[a.arc] = true
			out.append(a.uid)
			break
	return out


## Aus dem Trupp kämpfen gegen Wilde die besten drei
func _pick_team() -> void:
	Game.s.team = _best(Game.crew(), 3)


## Wartet im Lager jemand, der besser in den Trupp passt?
func _box_calls() -> bool:
	return _best(Game.arcs(), Game.CREW).any(func(u: int) -> bool: return not Game.in_crew(u))


## Am Kiel: die besten fünf in den Trupp, der Rest ins Lager
func _change_crew() -> void:
	var want := _best(Game.arcs(), Game.CREW)
	for u: int in want:
		if not Game.to_crew(u):
			var rest := Game.crew().filter(func(o: Dictionary) -> bool: return not want.has(o.uid))
			rest.sort_custom(func(x: Dictionary, y: Dictionary) -> bool: return x.level < y.level)
			Game.swap_crew(u, rest[0].uid)


# ---------------------------------------------------------------- Unterwegs

func _walk(w: WorldScreen) -> void:
	var v := w.view
	cool = 0.25
	if v.hero.pos.distance_to(last_pos) < 0.05:
		stuck += 0.25
	else:
		stuck = 0.0
	last_pos = v.hero.pos
	if v.hero.walking() and stuck < 1.0:
		return
	if kind == "normal":
		_improve(true, true)
		if Story.reached("five"):
			_pick_team()
	var g := _goal(w)
	if g.is_empty():
		return
	if g.has("pack"):
		v.target = {}
		v.hero.go(g.at)
		return
	if g.has("id"):
		v.target = g
		if v.hero.pos.distance_to(g.at) <= g.reach:
			v.hero.stop()
			v._arrive()
			cool = 1.0
			return
	else:
		v.target = {}
	if not v.hero.go(g.at) and stuck > 3.0:
		note("kein Weg von %s nach %s in %s" % [v.hero.pos, g.at, w.view.zone.id])


func _goal(w: WorldScreen) -> Dictionary:
	var v := w.view
	var z := v.zone
	var g := Story.goal()
	var need_new: bool = g.mark == "" or _grind > 0 or (Story.step() == "catch")
	# Kapseln holen, wenn welche gebraucht werden
	if Story.reached("catch") and need_new and Game.s.capsules <= 0:
		return _to_zone(w, z.id, "beacon") if z.marks.has("beacon") else _to_zone(w, "outpost", "beacon")
	if need_new and Story.reached("catch"):
		var p := _hunt(w)
		if not p.is_empty():
			return p
	# Wer im Lager wartet und besser ist, wird am Kiel geholt
	if kind == "normal" and Story.reached("wood") and z.things.has("kiel") and not z.things.kiel.hidden and _box_calls():
		return _thing(z, "kiel")
	# Funkfeuer im Vorbeigehen einschalten
	if z.things.has("beacon") and not Game.s.beacons.has(z.id) and Story.reached("radio") and z.things.beacon.at.distance_to(v.hero.pos) < 14.0:
		return _thing(z, "beacon")
	if g.zone == "":
		return {}
	return _to_zone(w, g.zone, g.mark)


## Ein Rudel suchen, dessen ARC noch fehlt (oder zum Üben irgendeins)
func _hunt(w: WorldScreen) -> Dictionary:
	var v := w.view
	var best := {}
	var bd := INF
	for p in v.packs:
		if p.data.once:
			continue
		var fresh := false
		for f: Dictionary in p.data.foes:
			if f.has("arc") and Game.s.dex.get(f.arc, 0) == 0:
				fresh = true
		if _grind > 0:
			fresh = true
		if not fresh:
			continue
		var l := v._path_length(v.hero.pos, v.zone.map.nearest_open(p.list[0].pos))
		if l < bd:
			bd = l
			best = {pack = true, at = p.list[0].pos}
	if not best.is_empty():
		return best
	# hier ist nichts mehr: weiter zur nächsten Gegend mit unbekannten ARCs
	for id: String in ["outpost", "crash", "forest"]:
		if id != v.zone.id and ZoneData.INFO[id].wild.any(func(a: String) -> bool: return Game.s.dex.get(a, 0) == 0):
			return _to_zone(w, id, "")
	_grind = 0
	return {}


func _to_zone(w: WorldScreen, zone: String, mark: String) -> Dictionary:
	var v := w.view
	var z := v.zone
	if z.id != zone:
		var hop := ZoneData.next_hop(z.id, zone)
		for e in z.exits:
			if e.to == hop:
				return {at = e.at}
		return {}
	if v.folks.has(mark):
		return {kind = "folk", id = mark, at = v.folks[mark].walker.pos, reach = 1.6}
	if z.things.has(mark):
		return _thing(z, mark)
	for p in v.packs:
		if p.data.id == mark:
			return {pack = true, at = p.list[0].pos}
	if z.marks.has(mark):
		return {at = z.marks[mark]}
	return {}


func _thing(z: Zone, id: String) -> Dictionary:
	var t: Dictionary = z.things[id]
	return {kind = "thing", id = id, at = t.at, reach = t.reach}


# ---------------------------------------------------------------- Übersicht

func _summary() -> void:
	print("\n== %s: Schritt %s nach %s Spielzeit, %d Kämpfe, %d verloren, %d ARCs, %d gefangen, Schrott %d, Kerne %d" % [kind, Story.step(), _mmss(clock), fights.size(), losses, Game.arcs().size(), Game.s.catches, Game.s.scrap, Game.s.cores])
	print("Team: " + " ".join(Game.arcs().map(func(a: Dictionary) -> String: return "%s%d(%d)" % [a.arc, a.level, a.nodes.size()])))
	var line: Array[String] = []
	for s: String in Story.STEPS:
		if step_at.has(s):
			line.append("%s %s" % [s, _mmss(step_at[s])])
	print("Schritte: " + ", ".join(line))
	var sec := 0
	for f: Dictionary in fights:
		sec += f.sec
	if not fights.is_empty():
		print("Kampfdauer im Mittel %d s, zusammen %s" % [sec / fights.size(), _mmss(sec)])
