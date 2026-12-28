extends "res://tools/fights.gd"
## Geht der bessere Plan auf? Echte Gegnerteams aus Akt 1 (1 bis 3 ARCs mit Drohnen, Rivalen zu fünft), jedes Team in jeder
## Aufstellung oder mit jeder Taktik gegen jede eigene. Vorher wird die Stärke der Gegner so verschoben, dass es knapp ist:
## Nur dann zeigt die Siegquote, was der Plan ausmacht.
## Aufruf: bash tools/matrix.sh forms|tactics [Kämpfe je Paarung] [Filter]

const PACKS := "outpost/zenith,outpost/flare,outpost/rotor2,forest/tendril,forest/baobab,forest/chlora2,field/kingx,field/molok,field/flare,field/top,sun/twins,sun/shade,sun/thorn,sun/wheel,ruins/lens,ruins/keeper,ruins/quiet,cave/deep1,cave/deep2,cave/alpha"
const RIVALS := "outpost/rusk,field/nadir,sun/thessa"


func _run() -> void:
	Game.write = false
	var a := OS.get_cmdline_user_args()
	var mode := a[0] if a.size() > 0 else "forms"
	var n := int(a[1]) if a.size() > 1 else 2
	var part := OS.get_environment("SHARD")
	var shard := int(part.get_slice("/", 0))
	var parts := int(part.get_slice("/", 1))
	var keys := (a[2] if a.size() > 2 and a[2] != "" else PACKS + "," + RIVALS).split(",")
	var list: Array = (await collect()).filter(func(f: Dictionary) -> bool: return keys.has(f.key))
	# Stärken merken (EVEN=Datei): spart die halbe Rechenzeit, wenn man an den Regeln schraubt
	var memo := OS.get_environment("EVEN")
	var known: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(memo)) if memo != "" and FileAccess.file_exists(memo) else {}
	for i in list.size():
		if i % parts != shard:
			continue
		var f: Dictionary = list[i]
		var pm: int = int(known[f.key]) if known.has(f.key) else _even(f, i)
		print("E\t%s\t%d" % [f.key, pm])
		var five: bool = f.req.count > 3
		for theirs: StringName in (PlanData.FORMATIONS if mode == "forms" else PlanData.TACTICS):
			for mine: StringName in (PlanData.FORMATIONS if mode == "forms" else PlanData.TACTICS):
				rng.seed = 9000 + i
				var win := 0
				var tries := n * (3 if five else 1)
				for k in tries:
					var o := {foe_pm = pm}
					if mode == "forms":
						o.merge({mine = mine, foe = theirs})
					else:
						o.merge({mine_tactic = mine, foe_tactic = theirs, mine = PlanData.FORMATIONS[k % 4]})
					win += 1 if fight(f, "halb", k, 0, o).outcome == &"victory" else 0
				print("R\t%d\t%s\t%s\t%d\t%d\t%s\t%d" % [f.req.count, theirs, mine, tries, win, f.key, pm])
	quit()


## Faktor für die Gegnerstärke, bei dem etwa die Hälfte der Kämpfe gewonnen wird
func _even(f: Dictionary, i: int) -> int:
	var lo := 500
	var hi := 2600
	for step in 6:
		var mid := (lo + hi) / 2
		rng.seed = 5000 + i
		var win := 0
		for k in 10:
			win += 1 if fight(f, "halb", k, 0, {foe_pm = mid, mine = PlanData.FORMATIONS[k % 4], foe = PlanData.FORMATIONS[(k / 4 + k) % 4]}).outcome == &"victory" else 0
		if win >= 5:
			lo = mid
		else:
			hi = mid
	return (lo + hi) / 2
