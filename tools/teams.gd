extends "res://tools/fights.gd"
## Welche Zusammensetzungen gewinnen? Würfelt eigene Teams ohne jede Vorgabe und zählt Siege nach der Zahl der
## Schadens-ARCs, Frontliner und Unterstützer. Aufruf: bash tools/teams.sh [Teams je Kampf] [Filter] [+Stufe]


func _run() -> void:
	Game.write = false
	var a := OS.get_cmdline_user_args()
	var n := int(a[0]) if a.size() > 0 else 60
	var keys := (a[1] if a.size() > 1 and a[1] != "" else "outpost/rusk,field/nadir,sun/thessa").split(",")
	var plus := int(a[2]) if a.size() > 2 else 0
	var part := OS.get_environment("SHARD")
	var shard := int(part.get_slice("/", 0))
	var parts := int(part.get_slice("/", 1))
	for f: Dictionary in (await collect()).filter(func(x: Dictionary) -> bool: return keys.has(x.key)):
		var pool := FRONT + DPS + SUP
		for k in n:
			if k % parts != shard:
				continue
			rng.seed = 100 + k
			var ids: Array = []
			while ids.size() < f.req.count:
				var x: String = pool[rng.randi() % pool.size()]
				if not ids.has(x):
					ids.append(x)
			var b := fight(f, "klug", k, plus, {team = ids})
			var c := [0, 0, 0]
			for id: String in ids:
				c[0 if DPS.has(id) else (1 if FRONT.has(id) else 2)] += 1
			print("R\t%s\t%d\t%d\t%d\t%d\t%d\t%s" % [f.key, c[0], c[1], c[2], 1 if b.outcome == &"victory" else 0, b.ms / 1000, " ".join(ids)])
	quit()
