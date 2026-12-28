class_name Game
extends RefCounted
## Der Spielstand: deine ARCs, dein Team, dein Plan, Vorräte, Fortschritt in Welt und Story.
## Alles liegt in einem Dictionary (s) und wird als JSON unter user:// gespeichert. Alle Zahlen PH.

const VERSION := 2
const SLOTS := 3
const TEAM := 3
const SQUAD := 5
## Trupp: So viele ARCs laufen mit dir. Alle anderen warten im Lager an Bord des Kiel und lernen dort nichts (Nutzer, 28.12.2026).
const CREW := 5

## Erfahrung von Stufe n auf n + 1: XP_BASE + n × XP_GROW
const XP_BASE := 48
const XP_GROW := 13
## Wer im Trupp nur zusieht, lernt so viel mit. Mit Ladespule mehr.
const BENCH_PM := 500
const BENCH_COIL_PM := 750
const XP_STEP_PM := 120

const CAPSULES := 5
const CAPSULES_SAIL := 8

## Werkstatt-Preise in Schrott
const CHARGER_COST := 40
const CAPSULE_COST := 5
## Einen ganzen Skilltree zurücksetzen
const RESET_COST := 15

static var s: Dictionary = {}
static var slot := 0
## Tests und Bildskripte schreiben nichts auf die Platte
static var write := true


# ---------------------------------------------------------------- Speichern und Laden

static func path(n: int) -> String:
	return "user://stand_%d.json" % n


static func fresh() -> Dictionary:
	return {
		version = VERSION, name = "", next_uid = 1, arcs = [], team = [], squad = [], crew = [], ship = 0, parts = 0,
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
	s.crew.clear()
	s.parts = ShipData.PARTS.size()
	s.ship = s.parts
	var quirks := QuirkData.ids()
	for id: String in ArcData.ids():
		add_arc(id, Build.MAX_LEVEL, quirks[s.arcs.size() % quirks.size()], "Testlabor")
	s.formations = PlanData.FORMATIONS.map(func(f: StringName) -> String: return String(f))
	s.tactics = PlanData.TACTICS.map(func(f: StringName) -> String: return String(f))
	for el: StringName in ElementData.KEYS:
		add_charger(String(el), 5)
	s.scrap = 999
	s.cores = 14
	s.capsules = capsules_max()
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
	_refill()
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
	# Auch wenn das Spiel mitten in der Übergabe zuging: Ein gewonnenes Schiffsteil geht nicht verloren
	out.parts = maxi(out.parts, ShipData.earned(out.rivals, out.step == "free"))
	if int(d.get("version", 1)) < 2:
		_from_v1(out)
	out.version = VERSION
	_cut_crew(out)
	for a: Dictionary in out.arcs:
		a.nodes = SkillData.legal(a.nodes, a.level - 1)
	return out


## Stände bis 0.3.1: acht Stufen, vier Knoten, alle ARCs in einer Übersicht, Schiff ohne Ausbauten
const V1_LEVEL: Array[int] = [1, 1, 4, 7, 10, 12, 15, 18, 20]


static func _from_v1(d: Dictionary) -> void:
	d.ship = d.parts
	if d.parts >= 2:
		d.flags["kiel_ready"] = true
	for a: Dictionary in d.arcs:
		a.level = mini(V1_LEVEL[clampi(a.level, 1, 8)], ShipData.cap(d.ship))
		a.xp = clampi(a.xp, 0, xp_need(a.level) - 1)
		var old: Array = a.nodes
		a.nodes = []
		# Der stärkste Wesenszug zuerst. Übrige Punkte bleiben frei, und einmal zurücksetzen ist geschenkt.
		var order := range(SkillData.BRANCHES)
		order.sort_custom(func(x: int, y: int) -> bool:
			var cx := SkillData.count_in(old, x)
			var cy := SkillData.count_in(old, y)
			return cx > cy if cx != cy else x < y)
		for b: int in order:
			for g in SkillData.STAGES:
				var id := SkillData.node_id(b, g)
				var way: Array = SkillData.missing(a.nodes, id) + [id]
				if old.has(id) and a.nodes.size() + way.size() <= a.level - 1 and way.all(func(n: String) -> bool: return not SkillData.is_key(n) or a.keys.has(n)):
					a.nodes.append_array(way)
		if not old.is_empty():
			a.free_reset = true
	# Wer im Team steht, ist im Trupp. Den Rest füllen die Stärksten auf.
	d.crew = []
	for uid: int in d.team + d.squad:
		if not d.crew.has(uid):
			d.crew.append(uid)
	var rest: Array = d.arcs.filter(func(a: Dictionary) -> bool: return not d.crew.has(a.uid))
	rest.sort_custom(func(x: Dictionary, y: Dictionary) -> bool: return x.level > y.level if x.level != y.level else x.uid < y.uid)
	for a: Dictionary in rest.slice(0, maxi(0, CREW - d.crew.size())):
		d.crew.append(a.uid)


## In 0.4.0 hatte der Trupp acht Plätze. Zuerst bleibt, wer im Team steht, dann wer im großen Team steht. Der Rest geht ins Lager.
static func _cut_crew(d: Dictionary) -> void:
	if d.crew.size() <= CREW:
		return
	var stay: Array = []
	for uid: int in d.team + d.squad + d.crew:
		if d.crew.has(uid) and not stay.has(uid) and stay.size() < CREW:
			stay.append(uid)
	d.crew = stay
	d.team = d.team.filter(func(u: int) -> bool: return stay.has(u))
	d.squad = d.squad.filter(func(u: int) -> bool: return stay.has(u))
	d.flags["crew_cut"] = true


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


## into_box: Gefangene kommen immer ins Lager, auch wenn im Trupp noch Platz ist (Nutzer, 28.12.2026).
static func add_arc(id: String, level: int, quirk: String, from := "", into_box := false) -> Dictionary:
	var a := {
		uid = s.next_uid, arc = id, name = ArcData.arc(id).name, level = clampi(level, 1, Build.MAX_LEVEL), xp = 0,
		quirk = quirk, nodes = [], keys = [], charger = "", from = from, fights = 0, kills = 0, mvp = 0,
	}
	s.next_uid += 1
	s.arcs.append(a)
	s.dex[id] = s.dex.get(id, 0) + 1
	if not into_box:
		to_crew(a.uid)
	return a


# ---------------------------------------------------------------- Trupp und Lager

## Wer mitläuft: zuerst das Team, dann das große Team, dann der Rest
static func crew() -> Array:
	var out: Array = []
	for list: Array in [s.team, s.squad, s.crew]:
		for uid: int in list:
			var a := arc(uid)
			if not a.is_empty() and not out.has(a):
				out.append(a)
	return out


## Wer im Lager wartet, die Stärksten zuerst
static func box() -> Array:
	var out: Array = s.arcs.filter(func(a: Dictionary) -> bool: return not s.crew.has(a.uid))
	out.sort_custom(func(x: Dictionary, y: Dictionary) -> bool: return x.level > y.level if x.level != y.level else x.uid < y.uid)
	return out


static func in_crew(uid: int) -> bool:
	return s.crew.has(uid)


static func crew_full() -> bool:
	return s.crew.size() >= CREW


## Aus dem Lager in den Trupp. false = der Trupp ist voll
static func to_crew(uid: int) -> bool:
	if in_crew(uid):
		return true
	if crew_full():
		return false
	s.crew.append(uid)
	_refill()
	return true


## Aus dem Trupp ins Lager. Der letzte bleibt.
static func to_box(uid: int) -> bool:
	if not in_crew(uid) or s.crew.size() <= 1:
		return false
	s.crew.erase(uid)
	s.team.erase(uid)
	s.squad.erase(uid)
	_refill()
	return true


## Tauscht einen aus dem Lager gegen einen aus dem Trupp. Der Neue übernimmt dessen Plätze im Team, wenn dort kein anderer seiner Art steht.
static func swap_crew(from_box: int, from_crew: int) -> void:
	if in_crew(from_box) or not in_crew(from_crew):
		return
	s.crew[s.crew.find(from_crew)] = from_box
	for list: Array in [s.team, s.squad]:
		var i := list.find(from_crew)
		if i < 0:
			continue
		list.remove_at(i)
		if not _has_kind(list, from_box):
			list.insert(i, from_box)
	_refill()


## Freie Plätze im Team füllt der Trupp auf
static func _refill() -> void:
	for uid: int in s.crew:
		_fill(s.team, TEAM, arc(uid))
		_fill(s.squad, SQUAD, arc(uid))


static func _has_kind(list: Array, uid: int) -> bool:
	return list.any(func(u: int) -> bool: return arc(u).arc == arc(uid).arc)


## Rückt nach, solange im Team Platz ist (je Typ nur einmal).
static func _fill(list: Array, size: int, a: Dictionary) -> void:
	if list.size() < size and not _has_kind(list, a.uid):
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


## Setzt einen ARC aus dem Trupp auf Platz i. Steht er oder ein anderer seines Typs schon im Team, tauschen die Plätze.
static func put(size: int, i: int, uid: int) -> void:
	if not in_crew(uid):
		return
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
	return 8 + 2 * int(a.level)


## Freilassen geht nur aus dem Lager. So trifft es nie aus Versehen jemanden aus dem Team.
static func can_release(a: Dictionary) -> bool:
	return not in_crew(a.uid)


## Freilassen: Der ARC lässt Schrott da, sein Charger bleibt.
static func release(uid: int) -> int:
	var a := arc(uid)
	if a.is_empty() or not can_release(a):
		return 0
	set_charger(a, "")
	s.arcs.erase(a)
	var n := scrap_for(a)
	s.scrap += n
	return n


# ---------------------------------------------------------------- Schiff

## So weit können deine ARCs im Moment aufsteigen
static func cap() -> int:
	return ShipData.cap(s.ship)


static func has_part(id: String) -> bool:
	return s.ship > ShipData.index_of(id)


static func capsules_max() -> int:
	return CAPSULES_SAIL if has_part("sail") else CAPSULES


## Ein Rivale hat ein Teil hergegeben. n = so viele hast du danach
static func give_part(id: String) -> void:
	s.parts = maxi(s.parts, ShipData.index_of(id) + 1)


## Das nächste Teil, das bereitliegt ({} = keins)
static func next_part() -> Dictionary:
	return ShipData.PARTS[s.ship] if s.ship < s.parts else {}


## Baut das nächste Teil ein. Wer an der alten Grenze Erfahrung gesammelt hat, steigt sofort auf: Ergebnis sind diese ARCs.
static func install_part() -> Array:
	if next_part().is_empty():
		return []
	s.ship += 1
	if has_part("valve"):
		set_flag("kiel_ready")
	return arcs().filter(func(a: Dictionary) -> bool: return give_xp(a, 0) > 0)


# ---------------------------------------------------------------- Stufen und Skilltree

static func xp_need(level: int) -> int:
	return XP_BASE + XP_GROW * level if level < Build.MAX_LEVEL else 0


## Gibt Erfahrung; Ergebnis: gewonnene Stufen. An der Grenze des Schiffs merkt er sich noch genau eine Stufe.
static func give_xp(a: Dictionary, amount: int) -> int:
	var q := QuirkData.info(a.quirk)
	a.xp += amount * int(q.get("xp_pm", 1000)) / 1000
	var up := 0
	while a.level < cap() and a.xp >= xp_need(a.level):
		a.xp -= xp_need(a.level)
		a.level += 1
		up += 1
	a.xp = mini(a.xp, xp_need(a.level))
	return up


## Steht er an der Grenze des Schiffs?
static func at_cap(a: Dictionary) -> bool:
	return a.level >= cap() and a.level < Build.MAX_LEVEL


## Freie Punkte: einer je Stufe, jeder Knoten kostet einen
static func points(a: Dictionary) -> int:
	return maxi(0, a.level - 1 - a.nodes.size())


## Alles, was bis zu diesem Knoten noch zu lernen ist, er selbst zuletzt
static func way_to(a: Dictionary, id: String) -> Array:
	return [] if a.nodes.has(id) else SkillData.missing(a.nodes, id) + [id]


## "" = geht, auch mit allen Knoten davor. Sonst der Grund
static func node_block(a: Dictionary, id: String) -> String:
	if a.nodes.has(id):
		return "gelernt"
	if SkillData.is_key(id) and not a.keys.has(id) and s.cores <= 0:
		return "Braucht einen Energiekern"
	var n := way_to(a, id).size() - points(a)
	return "" if n <= 0 else ("Noch 1 Punkt nötig" if n == 1 else "Noch %d Punkte nötig" % n)


## Ist er der nächste auf seinem Weg?
static func node_next(a: Dictionary, id: String) -> bool:
	return way_to(a, id).size() == 1


## Lernt den Knoten und alles, was davor noch fehlt
static func take_node(a: Dictionary, id: String) -> bool:
	if node_block(a, id) != "":
		return false
	if SkillData.is_key(id) and not a.keys.has(id):
		s.cores -= 1
		a.keys.append(id)
	a.nodes.append_array(way_to(a, id))
	return true


static func reset_cost(a: Dictionary) -> int:
	return 0 if a.get("free_reset", false) else RESET_COST


## Alle Punkte zurück. Eingebaute Energiekerne bleiben: Dieselbe goldene Fähigkeit kostet keinen zweiten.
static func reset_nodes(a: Dictionary) -> bool:
	if a.nodes.is_empty() or s.scrap < reset_cost(a):
		return false
	s.scrap -= reset_cost(a)
	a.erase("free_reset")
	a.nodes = []
	return true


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


## Charakter in einem Wort: der Wesenszug, in dem er am weitesten ist. Zählt ab dem ersten großen Knoten.
static func character(a: Dictionary) -> String:
	var best := 0
	for b in SkillData.BRANCHES:
		if SkillData.count_in(a.nodes, b) > SkillData.count_in(a.nodes, best):
			best = b
	return SkillData.tree(a.arc)[best].name if a.nodes.has(SkillData.node_id(best, 0)) else ""


# ---------------------------------------------------------------- Kampf abrechnen

## Erfahrung je Kampf nach Stufe und Zahl der Gegner. Rivalen geben nichts extra, sie stellen schon fünf auf (28.12.2026: langsamer aufsteigen).
static func fight_xp(foes: Array) -> int:
	var n := 0.0
	for f: Dictionary in foes:
		n += (10.0 + 2.0 * f.get("level", 1)) * (0.35 if f.has("drone") else 1.0)
	return roundi(n)


static func fight_scrap(foes: Array) -> int:
	var n := 0
	for f: Dictionary in foes:
		n += 2 if f.has("drone") else 5 + int(f.get("level", 1)) / 2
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


## Verteilt die Erfahrung im Trupp, das Lager geht leer aus. Ergebnis je ARC: {uid, before, level, xp, up}
static func share_xp(fighters: Array, amount: int, foe_lv := 0) -> Array:
	var out: Array = []
	var bench := BENCH_COIL_PM if has_part("coil") else BENCH_PM
	for a: Dictionary in crew():
		var part := amount if fighters.has(a.uid) else amount * bench / 1000
		if foe_lv > 0:
			part = part * xp_factor_pm(a.level, foe_lv) / 1000
		var row := {uid = a.uid, before = a.level, xp_before = a.xp, gain = part}
		row.up = give_xp(a, part)
		out.append(row)
	return out
