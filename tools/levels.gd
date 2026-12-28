extends SceneTree
## Stufenkurve von Akt 1, ohne zu kämpfen: Wie hoch ist das Team vor jedem Kampf, wenn jeder gewonnen wird?
## godot --headless --path . -s tools/levels.gd [-- lang]
##   alle       = jedes Rudel und jede Herausforderung genau einmal
##   Geschichte = nur, was die Geschichte verlangt
## Ziel (28.12.2026): „alle“ kommt vor jedem Rivalen etwa an die Grenze des Schiffs, „Geschichte“ liegt zwei bis drei Stufen darunter.

const Fights := preload("res://tools/fights.gd")
## Was man auf dem Weg durch die Geschichte mindestens kämpft. Anfänge von Namen.
const NEEDED := ["freighter/", "crash/chlora", "outpost/zenith", "forest/tendril", "forest/baobab", "outpost/tor", "outpost/rusk", "field/kingx", "field/nadir",
	"sun/thorn", "sun/thessa", "ruins/quiet", "ruins/keeper", "cave/deep1", "cave/deep2", "cave/alpha"]
## In dieser Reihenfolge spielt man die Gegenden. Zwei Kämpfe vom Außenposten kommen erst nach dem Wald.
const LATE := {"outpost/tor": "forest", "outpost/rusk": "forest"}


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	Game.write = false
	var long := OS.get_cmdline_user_args().has("lang")
	var list: Array = await Fights.collect()
	var late: Array = list.filter(func(f: Dictionary) -> bool: return LATE.has(f.key))
	list = list.filter(func(f: Dictionary) -> bool: return not LATE.has(f.key))
	var at := 0
	for i in list.size():
		if String(list[i].key).begins_with("forest/"):
			at = i + 1
	for f: Dictionary in late:
		list.insert(at, f)
		at += 1
	for way: String in ["alle", "Geschichte"]:
		_play(way, list, long)
	quit()


func _play(way: String, list: Array, long: bool) -> void:
	Game.start_new(1)
	for id: String in ["kaliber", "kingx", "trombus"]:
		Game.add_arc(id, 1, "fair")
	print("\n== %s" % way)
	var n := 0
	var rows: Array[String] = []
	for f: Dictionary in list:
		if way != "alle" and not NEEDED.any(func(k: String) -> bool: return String(f.key).begins_with(k)):
			continue
		n += 1
		var team := Game.team_arcs(f.req.count)
		var uids: Array = team.map(func(a: Dictionary) -> int: return a.uid)
		var low: int = team.map(func(a: Dictionary) -> int: return a.level).min()
		var high: int = team.map(func(a: Dictionary) -> int: return a.level).max()
		var amount := Game.fight_xp(f.req.foes, f.req.kind == "rival") * int(f.req.get("xp_pm", 1000)) / 1000
		var before := _sum(team)
		Game.share_xp(uids, amount, f.lv)
		var row := "%2d  %-18s Gegner %2d  Team %2d–%d  Grenze %2d  +%.2f Stufen" % [n, f.key, f.lv, low, high, Game.cap(), _sum(team) - before]
		rows.append(row)
		if long or f.req.kind == "rival" or String(f.key).ends_with("/alpha") or f.key in ["outpost/tor", "crash/reaktor"]:
			print(row)
		# Unterwegs gefangen
		for id: String in ["chlora", "zenith"]:
			if String(f.key).ends_with("/" + id) and not Game.arcs().any(func(a: Dictionary) -> bool: return a.arc == id):
				Game.add_arc(id, f.lv, "fair")
		for p: Dictionary in ShipData.PARTS:
			if p.rival != "" and String(f.key).ends_with("/" + p.rival):
				Game.give_part(p.id)
				Game.install_part()
	print("%d Kämpfe, am Ende: %s" % [n, " ".join(Game.arcs().map(func(a: Dictionary) -> String: return "%s %d" % [a.arc, a.level]))])


## Stufen des Teams im Mittel, mit Nachkommastelle
static func _sum(team: Array) -> float:
	var s := 0.0
	for a: Dictionary in team:
		s += a.level + float(a.xp) / maxf(1.0, Game.xp_need(a.level))
	return s / team.size()
