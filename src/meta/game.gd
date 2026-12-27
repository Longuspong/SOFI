class_name Game
extends RefCounted
## Der Spielstand: deine ARCs, dein Team, dein Plan, Vorräte, Fortschritt in Welt und Story.
## Alles liegt in einem Dictionary (s) und wird als JSON unter user:// gespeichert. Alle Zahlen PH.

const VERSION := 1
const SLOTS := 3
const TEAM := 3
const SQUAD := 5
const CAPSULES_MAX := 5

## Erfahrung von Stufe n auf n + 1
const XP_NEXT: Array[int] = [0, 40, 70, 110, 150, 200, 250, 300]
const BENCH_PM := 500
const XP_STEP_PM := 280

## Werkstatt-Preise in Schrott
const CHARGER_COST := 40
const CAPSULE_COST := 5
## Umlernen: einen Knoten durch einen anderen derselben Reihe ersetzen. Die erste Wahl ist frei.
const RELEARN_COST := 15

static var s: Dictionary = {}
static var slot := 0
## Tests und Bildskripte schreiben nichts auf die Platte
static var write := true


# ---------------------------------------------------------------- Speichern und Laden

static func path(n: int) -> String:
	return "user://stand_%d.json" % n


static func fresh() -> Dictionary:
	return {
		version = VERSION, name = "", next_uid = 1, arcs = [], team = [], squad = [],
		formation = "wall", tactic = "instinct", formations = ["wall", "wedge"], tactics = ["instinct"], places = {},
		scrap = 0, cores = 0, capsules = 0, chargers = {},
		zone = "freighter", x = 0.0, z = 0.0, home = "freighter", step = "wake", flags = {}, zones = {}, beacons = [],
		dex = {}, rivals = {}, play_ms = 0, fights = 0, wins = 0, catches = 0,
	}


## kind: "" = von vorn, "crash" = ohne Tutorial, "lab" = Testlabor mit allem
static func start_new(n: int, kind := "") -> void:
	slot = n
	s = fresh()
	match kind:
		"crash": _skip_tutorial()
		"lab": _open_everything()
	save()


## Stand nach dem Frachter: drei ARCs, zwei Taktiken, Bruchlandung
static func _skip_tutorial() -> void:
	s.name = "Monarc"
	for id: String in ["kaliber", "kingx", "trombus"]:
		add_arc(id, 2, "fair", "Frachter")
		set_flag("picked_" + id)
	for r: String in ["dps", "frontliner", "support"]:
		set_flag("pick_" + r)
		set_done("freighter", "station_" + r)
	s.tactics = ["instinct", "focus"]
	s.step = "radio"
	s.zone = "crash"
	s.home = "crash"
	s.scrap = 20


## Testlabor: alle ARCs, alle Pläne, volles Lager, freie Reise. Zum Ausprobieren, nicht zum Durchspielen.
static func _open_everything() -> void:
	_skip_tutorial()
	s.name = "Testlabor"
	s.arcs.clear()
	s.team.clear()
	s.squad.clear()
	var quirks := QuirkData.ids()
	for id: String in ArcData.ids():
		add_arc(id, Build.MAX_LEVEL, quirks[s.arcs.size() % quirks.size()], "Testlabor")
	s.formations = PlanData.FORMATIONS.map(func(f: StringName) -> String: return String(f))
	s.tactics = PlanData.TACTICS.map(func(f: StringName) -> String: return String(f))
	for el: StringName in ElementData.KEYS:
		add_charger(String(el), 5)
	s.scrap = 999
	s.cores = 14
	s.capsules = CAPSULES_MAX
	s.step = "free"
	s.zone = "outpost"
	s.home = "outpost"
	s.rivals = {"rusk": 1, "nadir": 1, "thessa": 1}
	set_flag("kiel_ready")
	for z: String in ["crash", "outpost", "forest", "field", "sun", "ruins", "cave"]:
		zone(z).seen = true
		s.beacons.append(z)
	for e: Array in [["outpost", "north"], ["field", "pass"], ["ruins", "north"], ["forest", "shortcut"]]:
		set_done(e[0], e[1])


static func save() -> void:
	if not write or slot <= 0:
		return
	var f := FileAccess.open(path(slot), FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(s))
		f.close()


static func read(n: int) -> Dictionary:
	if not FileAccess.file_exists(path(n)):
		return {}
	var data: Variant = JSON.parse_string(FileAccess.get_file_as_string(path(n)))
	return repair(data) if data is Dictionary else {}


static func load_slot(n: int) -> bool:
	var d := read(n)
	if d.is_empty():
		return false
	slot = n
	s = d
	return true


static func erase(n: int) -> void:
	if FileAccess.file_exists(path(n)):
		DirAccess.remove_absolute(path(n))


## JSON kennt nur Kommazahlen: ganze Zahlen zurückholen, fehlende Felder ergänzen.
static func repair(d: Dictionary) -> Dictionary:
	var out: Dictionary = _ints(d)
	var base := fresh()
	for k: String in base:
		if not out.has(k):
			out[k] = base[k]
	out.x = float(out.x)
	out.z = float(out.z)
	# Alte Stände konnten mehrere Knoten je Reihe haben: Der stärkste Wesenszug bleibt, bezahlte Kerne auch
	for a: Dictionary in out.arcs:
		a.nodes = SkillData.legal(a.nodes, a.level)
	return out


static func _ints(v: Variant) -> Variant:
	if v is float and v == floorf(v) and absf(v) < 1e15:
		return int(v)
	if v is Dictionary:
		for k: Variant in v:
			v[k] = _ints(v[k])
	elif v is Array:
		for i in v.size():
			v[i] = _ints(v[i])
	return v


# ---------------------------------------------------------------- Merker

static func flag(id: String) -> bool:
	return s.flags.get(id, false)


static func set_flag(id: String) -> void:
	s.flags[id] = true


static func zone(id: String) -> Dictionary:
	if not s.zones.has(id):
		s.zones[id] = {done = [], packs = {}, seen = false}
	return s.zones[id]


static func done(zone_id: String, thing: String) -> bool:
	return zone(zone_id).done.has(thing)


static func set_done(zone_id: String, thing: String) -> void:
	if not done(zone_id, thing):
		zone(zone_id).done.append(thing)


static func see(arc_id: String) -> void:
	if not s.dex.has(arc_id):
		s.dex[arc_id] = 0


static func learn_formation(f: String) -> bool:
	if s.formations.has(f):
		return false
	s.formations.append(f)
	return true


static func learn_tactic(t: String) -> bool:
	if s.tactics.has(t):
		return false
	s.tactics.append(t)
	return true


# ---------------------------------------------------------------- ARCs

static func arcs() -> Array:
	return s.arcs


static func arc(uid: int) -> Dictionary:
	for a: Dictionary in s.arcs:
		if a.uid == uid:
			return a
	return {}


static func add_arc(id: String, level: int, quirk: String, from := "") -> Dictionary:
	var a := {
		uid = s.next_uid, arc = id, name = ArcData.arc(id).name, level = clampi(level, 1, Build.MAX_LEVEL), xp = 0,
		quirk = quirk, nodes = [], keys = [], charger = "", from = from, fights = 0, kills = 0, mvp = 0,
	}
	s.next_uid += 1
	s.arcs.append(a)
	s.dex[id] = s.dex.get(id, 0) + 1
	_fill(s.team, TEAM, a)
	_fill(s.squad, SQUAD, a)
	return a


## Neue ARCs rücken von selbst nach, solange im Team Platz ist (je Typ nur einmal).
static func _fill(list: Array, size: int, a: Dictionary) -> void:
	if list.size() >= size:
		return
	for uid: int in list:
		if arc(uid).arc == a.arc:
			return
	list.append(a.uid)


static func team_arcs(size := TEAM) -> Array:
	var out: Array = []
	for uid: int in (s.team if size <= TEAM else s.squad):
		var a := arc(uid)
		if not a.is_empty():
			out.append(a)
	return out


## Wer steht auf welchem Platz dieser Aufstellung? {} = leer.
## Von Hand gestellte ARCs behalten ihren Platz, alle anderen verteilen sich nach Eignung auf den Rest.
static func placed(size: int, f: StringName) -> Array:
	var out: Array = []
	out.resize(size)
	out.fill({})
	var hand: Array = s.places.get("%d%s" % [size, f], [])
	var rest: Array = []
	var taken: Array = []
	for a: Dictionary in team_arcs(size):
		var at := hand.find(a.uid)
		if at < 0 or at >= size:
			rest.append(a)
		else:
			out[at] = a
			taken.append(at)
	var way := PlanData.auto_assign(rest.map(func(a: Dictionary) -> Dictionary: return compile(a)), f, size, taken)
	for i in way.size():
		if way[i] >= 0:
			out[i] = rest[way[i]]
	return out


## Merkt sich eine von Hand gewählte Verteilung
static func set_places(size: int, f: StringName, slots: Array) -> void:
	s.places["%d%s" % [size, f]] = slots.map(func(a: Dictionary) -> int: return a.get("uid", 0))


## Setzt den ARC auf Platz i. Steht er oder ein anderer seines Typs schon im Team, tauschen die Plätze.
static func put(size: int, i: int, uid: int) -> void:
	var list: Array = s.team if size <= TEAM else s.squad
	var at := -1
	for k in list.size():
		if list[k] == uid or arc(list[k]).arc == arc(uid).arc:
			at = k
	if at >= 0 and at != i:
		var old: int = list[i] if i < list.size() else -1
		list[at] = old
		if old < 0:
			list.remove_at(at)
			i = mini(i, list.size())
	if i < list.size():
		list[i] = uid
	else:
		list.append(uid)


static func remove_from(size: int, i: int) -> void:
	var list: Array = s.team if size <= TEAM else s.squad
	if i < list.size() and list.size() > 1:
		list.remove_at(i)


static func compile(a: Dictionary) -> Dictionary:
	var d := Build.compile(a.arc, a)
	d.key = "u%d" % a.uid
	d.nick = a.name
	return d


static func scrap_for(a: Dictionary) -> int:
	return 8 + 4 * int(a.level)


static func can_release(a: Dictionary) -> bool:
	return s.arcs.size() > TEAM and not s.team.has(a.uid)


## Freilassen: Der ARC lässt Schrott da, sein Charger kommt zurück ins Lager.
static func release(uid: int) -> int:
	var a := arc(uid)
	if a.is_empty() or not can_release(a):
		return 0
	set_charger(a, "")
	s.squad.erase(uid)
	s.arcs.erase(a)
	var n := scrap_for(a)
	s.scrap += n
	return n


# ---------------------------------------------------------------- Stufen und Wesenszüge

static func xp_need(level: int) -> int:
	return XP_NEXT[level] if level < Build.MAX_LEVEL else 0


## Gibt Erfahrung; Ergebnis: gewonnene Stufen
static func give_xp(a: Dictionary, amount: int) -> int:
	var q := QuirkData.info(a.quirk)
	a.xp += amount * int(q.get("xp_pm", 1000)) / 1000
	var up := 0
	while a.level < Build.MAX_LEVEL and a.xp >= xp_need(a.level):
		a.xp -= xp_need(a.level)
		a.level += 1
		up += 1
	if a.level >= Build.MAX_LEVEL:
		a.xp = 0
	return up


## Offene Entscheidungen: Reihen, in denen noch nichts gelernt ist, obwohl es ginge
static func points(a: Dictionary) -> int:
	return range(SkillData.rows_open(a.level)).filter(func(row: int) -> bool:
		return SkillData.in_row(a.nodes, row) == "" and range(SkillData.BRANCHES).any(func(b: int) -> bool:
			return node_block(a, SkillData.node_id(b, row)) == "")).size()


## "" = geht (auch als Tausch gegen den Knoten, der dort schon sitzt), sonst der Grund
static func node_block(a: Dictionary, id: String) -> String:
	if a.nodes.has(id):
		return "gelernt"
	var row := SkillData.step_of(id)
	if a.level < SkillData.ROW_LEVEL[row]:
		return "Ab Stufe %d" % SkillData.ROW_LEVEL[row]
	if SkillData.is_key(id):
		var b := SkillData.branch_of(id)
		if SkillData.count_in(a.nodes, b) < SkillData.KEY_NEED:
			return "Erst zwei Knoten %s" % SkillData.tree(a.arc)[b].name
		if not a.keys.has(id) and s.cores <= 0:
			return "Braucht einen Energiekern"
	if node_cost(a, id) > s.scrap:
		return "Umlernen kostet %d Schrott" % node_cost(a, id)
	return ""


## Schrott fürs Umlernen; die erste Wahl in einer Reihe kostet nichts
static func node_cost(a: Dictionary, id: String) -> int:
	return RELEARN_COST if SkillData.in_row(a.nodes, SkillData.step_of(id)) != "" else 0


## Lernt den Knoten. Sitzt in der Reihe schon einer, wird er ersetzt.
static func take_node(a: Dictionary, id: String) -> bool:
	if node_block(a, id) != "":
		return false
	s.scrap -= node_cost(a, id)
	if SkillData.is_key(id) and not a.keys.has(id):
		s.cores -= 1
		a.keys.append(id)
	a.nodes = _with(a, id)
	return true


static func _with(a: Dictionary, id: String) -> Array:
	var next: Array = a.nodes.filter(func(n: String) -> bool: return SkillData.step_of(n) != SkillData.step_of(id))
	next.append(id)
	return SkillData.legal(next, a.level)


## Schlüsselknoten, den der ARC verliert, wenn er id lernt ("" = keiner). Der Energiekern bleibt eingebaut.
static func key_lost(a: Dictionary, id: String) -> String:
	var key := SkillData.in_row(a.nodes, SkillData.NODES - 1)
	return key if key != "" and not SkillData.is_key(id) and not _with(a, id).has(key) else ""


static func set_charger(a: Dictionary, el: String) -> bool:
	if a.charger == el:
		return true
	if el != "" and s.chargers.get(el, 0) <= 0:
		return false
	if a.charger != "":
		s.chargers[a.charger] = s.chargers.get(a.charger, 0) + 1
	if el != "":
		s.chargers[el] -= 1
	a.charger = el
	return true


static func add_charger(el: String, n := 1) -> void:
	s.chargers[el] = s.chargers.get(el, 0) + n


## Charakter in einem Wort, abgeleitet aus dem stärksten Wesenszug: „Feuer-Kingx · Raserei“
static func character(a: Dictionary) -> String:
	var count := [0, 0, 0]
	for n: String in a.nodes:
		count[SkillData.branch_of(n)] += 1
	var best := 0
	for i in 3:
		if count[i] > count[best]:
			best = i
	if count[best] < 2:
		return ""
	return SkillData.tree(a.arc)[best].name


# ---------------------------------------------------------------- Kampf abrechnen

## Teile je Kampf: Erfahrung nach Stufe und Zahl der Gegner
static func fight_xp(foes: Array, big := false) -> int:
	var n := 0.0
	for f: Dictionary in foes:
		n += (9.0 + 4.0 * f.get("level", 1)) * (0.35 if f.has("drone") else 1.0)
	return roundi(n * (1.25 if big else 1.0))


static func fight_scrap(foes: Array) -> int:
	var n := 0
	for f: Dictionary in foes:
		n += 2 if f.has("drone") else 5 + int(f.get("level", 1))
	return n


## Stufe des stärksten Gegners
static func foe_level(foes: Array) -> int:
	var lv := 1
	for f: Dictionary in foes:
		lv = maxi(lv, f.get("level", 1))
	return lv


## Wer unter dem Gegner steht, lernt mehr, wer darüber steht, weniger. So bleibt jedes Team nah an der Stufe der Gegend:
## Neue ARCs holen auf, und niemand muss (oder kann) sich durch leichte Kämpfe hochschrauben.
static func xp_factor_pm(level: int, foe_lv: int) -> int:
	return clampi(1000 + (foe_lv - level) * XP_STEP_PM, 150, 1800)


## Verteilt die Erfahrung. Ergebnis je ARC: {uid, before, level, xp, up}
static func share_xp(fighters: Array, amount: int, foe_lv := 0) -> Array:
	var out: Array = []
	for a: Dictionary in s.arcs:
		var part := amount if fighters.has(a.uid) else amount * BENCH_PM / 1000
		if foe_lv > 0:
			part = part * xp_factor_pm(a.level, foe_lv) / 1000
		var row := {uid = a.uid, before = a.level, xp_before = a.xp, gain = part}
		row.up = give_xp(a, part)
		out.append(row)
	return out
