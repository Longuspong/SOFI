extends SceneTree
## Schreibt docs/arcs.md: alle ARCs, Skilltrees, Charger, Eigenarten und Pläne, direkt aus den Spieldaten.
## So laufen Doku und Spiel nie auseinander. Nach Änderungen an src/data neu ausführen:
##   godot --headless --path . -s tools/handbook.gd

const CLASS := {&"frontliner": "Frontliner", &"dps": "DPS", &"support": "Support"}
const FACTION := {&"factory10": "Factory 10", &"solaris": "Solaris"}

var out: PackedStringArray = []


func _init() -> void:
	_run()
	var f := FileAccess.open("res://docs/arcs.md", FileAccess.WRITE)
	f.store_string("\n".join(out) + "\n")
	f.close()
	print("docs/arcs.md: %d Zeilen" % out.size())
	quit()


func p(line := "") -> void:
	out.append(line)


func _run() -> void:
	p("# ARCs, Charger, Skilltrees und Pläne")
	p()
	p("> **Erzeugt aus den Spieldaten** (`godot --headless --path . -s tools/handbook.gd`). Nicht von Hand ändern, sondern `src/data/` anpassen und neu erzeugen.")
	p("> Grundwerte und Fähigkeiten der ARCs stammen vom Nutzer. Skilltrees, Charger-Wirkungen, Eigenarten und Pläne sind **[ENTWURF, Vorschlag Claude]**, alle Zahlen darin Platzhalter (PH).")
	p()
	p("**Inhalt:** [Übersicht](#übersicht) · [Charger und Material](#charger-und-material) · [Aufstellungen und Taktiken](#aufstellungen-und-taktiken) · [Eigenarten](#eigenarten) · [Verbund](#verbund) · [ARCs einzeln](#arcs-einzeln)")
	_overview()
	_charger()
	_plans()
	_quirks()
	_traits()
	p()
	p("## ARCs einzeln")
	p()
	var all := SkillData.BRANCHES * SkillData.way(0).size()
	p("**So liest man die Skilltrees:** Jede Zeile ist ein Weg, gelernt wird von links nach rechts. *Kursiv* stehen die zwei kleinen Knoten, **fett** der große danach. Jeder Knoten kostet einen Punkt, jede Stufe gibt einen. Auf der höchsten Stufe %d sind das %d Punkte für %d Knoten: Alles lernen geht nie. Die **goldene Fähigkeit** am Ende braucht zusätzlich einen Energiekern. Zurücksetzen kostet %d Schrott." % [Build.MAX_LEVEL, Build.MAX_LEVEL - 1, all, Game.RESET_COST])
	for f: StringName in [&"factory10", &"solaris"]:
		p()
		p("### %s (%s)" % [FACTION[f], ElementData.MATERIAL[f].name])
		for id: String in ArcData.ids():
			if ArcData.arc(id).faction == f:
				_arc(id)


func _overview() -> void:
	p()
	p("## Übersicht")
	p()
	p("| ARC | Fraktion | Klasse | Typ | In einem Satz | Drei Wesenszüge |")
	p("|---|---|---|---|---|---|")
	for id: String in ArcData.ids():
		var a := ArcData.arc(id)
		var ways: Array = SkillData.tree(id).map(func(b): return b.name)
		p("| **%s** | %s | %s | %s | %s | %s |" % [a.name, FACTION[a.faction], CLASS[a.arc_class], a.type.name, ArcData.pitch(id), " · ".join(ways)])


func _charger() -> void:
	p()
	p("## Charger und Material")
	p()
	p("Ein Charger steckt in einem ARC. **Jeder Treffer füllt das Sechseck am Gegner. Ist es voll, passiert etwas.** Das gilt für alle vier gleich.")
	p()
	p("| Charger | Wenn es voll ist | Gut wofür |")
	p("|---|---|---|")
	for el in ElementData.KEYS:
		var i: Dictionary = ElementData.INFO[el]
		p("| **%s** | **%s:** %s | %s |" % [i.charger, i.proc, i.text, i.use])
	p()
	p("| Material | Fraktion | anfällig für | zäh gegen |")
	p("|---|---|---|---|")
	for f: StringName in ElementData.MATERIAL:
		var m: Dictionary = ElementData.MATERIAL[f]
		var when := "" if FACTION.has(f) else " (ab Akt 2/3, schon in den Daten)"
		p("| **%s** | %s%s | %s | %s |" % [m.name, String(f).capitalize() if not FACTION.has(f) else FACTION[f], when, ElementData.INFO[m.weak].name, ElementData.INFO[m.tough].name])
	p()
	p("Anfällig: Ladung und Elementschaden je ×%s, zäh: je ×%s. Hysterio und Zenith laden von Natur aus Feuer, Flare Blitz. Passt der Charger dazu, lädt er ×%s so schnell, ein anderer ersetzt das eigene Element." % [_x(ElementData.STRONG_PM), _x(ElementData.TOUGH_PM), _x(ElementData.SAME_ELEMENT_PM)])
	p()
	p("**So viele Treffer braucht es bis zur ersten Wirkung** (Stufe 1, ein Ziel, gerechnet auf dem Prüfstand der Werkstatt; „–“ = länger als %d Sekunden):" % (TestBench.MEASURE_MS / 1000))
	p()
	p("| ARC | Feuer gegen Stahl | Feuer gegen Holz | Blitz gegen Stahl | Blitz gegen Holz | Erde, Chaos (alle) |")
	p("|---|---|---|---|---|---|")
	for id: String in ArcData.ids():
		var cells: PackedStringArray = []
		for c: Array in [[&"fire", &"factory10"], [&"fire", &"solaris"], [&"electro", &"factory10"], [&"electro", &"solaris"], [&"terra", &"factory10"]]:
			var n: int = TestBench.measure({arc = id, level = 1, nodes = []}, c[0], c[1]).hits
			cells.append(str(n) if n > 0 else "–")
		p("| %s | %s |" % [ArcData.arc(id).name, " | ".join(cells)])


func _x(pm: int) -> String:
	return ("%.2f" % (pm / 1000.0)).replace(".", ",").trim_suffix("0")


func _plans() -> void:
	p()
	p("## Aufstellungen und Taktiken")
	p()
	p("| Aufstellung | Ziel | Was passiert | Schlägt | Warum | Vorteil 3 gegen 3 | Vorteil 5 gegen 5 |")
	p("|---|---|---|---|---|---|---|")
	for f in PlanData.FORMATIONS:
		var i: Dictionary = PlanData.FORMATION[f]
		p("| **%s** | %s | %s | %s | %s | %s | %s |" % [i.name, i.goal, i.text, PlanData.FORMATION[i.beats].name, i.why, PlanData.edge_text(f, 3), PlanData.edge_text(f, 5)])
	p()
	p("| Taktik | Was passiert | Wofür |")
	p("|---|---|---|")
	for t in PlanData.TACTICS:
		var i: Dictionary = PlanData.TACTIC[t]
		p("| **%s** | %s | %s |" % [i.name, i.text, i.tip])


func _quirks() -> void:
	p()
	p("## Eigenarten")
	p()
	p("Jeder wilde ARC hat genau eine. Sie ist schon vor dem Fang zu sehen und bleibt für immer.")
	p()
	p("| Eigenart | Was sie tut | Genau |")
	p("|---|---|---|")
	for id: String in QuirkData.ids():
		var q := QuirkData.info(id)
		var ops: PackedStringArray = []
		if not q.ops.is_empty():
			ops.append(SkillText.line("molok", q.ops, "Die Fähigkeit"))
		if q.get("xp_pm", 1000) != 1000:
			ops.append("+%d %% Erfahrung." % ((q.xp_pm - 1000) / 10))
		p("| **%s** | %s | %s |" % [q.name, q.text, " ".join(ops) if not ops.is_empty() else "–"])


func _traits() -> void:
	p()
	p("## Verbund")
	p()
	p("Bonus für verschiedene ARCs einer Fraktion im Team.")
	p()
	p("| Fraktion | Name | ab 2 | ab 3 | ab 5 |")
	p("|---|---|---|---|---|")
	for f: StringName in FACTION:
		p("| %s | **%s** | %s | %s | %s |" % [FACTION[f], Traits.NAMES[f], Traits.effect_text(f, 1), Traits.effect_text(f, 2), Traits.effect_text(f, 3)])


func _arc(id: String) -> void:
	var a := ArcData.arc(id)
	var s: Dictionary = a.stats
	var w: Dictionary = a.weapon
	p()
	p("#### %s" % a.name)
	p()
	p("<img src=\"../assets/portraits/%s.png\" width=\"110\" align=\"right\" alt=\"%s\">" % [id, a.name])
	p()
	p("*%s*" % a.motto)
	p()
	p("- **Klasse / Typ:** %s / %s" % [CLASS[a.arc_class], a.type.name])
	p("- **Werte:** Integrität %d · Schild %d (%d %%) · Panzerung %d · Lauftempo %d" % [s.integrity, s.integrity * s.sp_share / 1000, s.sp_share / 10, s.armor, s.speed])
	p("- **Typ-Passive %s:** %s" % [a.type.passive_name, a.type.passive_text])
	p("- **ARC-Passive %s:** %s" % [a.arc_passive_name, a.arc_passive_text])
	p("- **Waffe %s:** Schaden %d · Angriffstempo %d · Reichweite %s Felder" % [w.name, w.damage, w.attack_speed, ("%.1f" % (w.range / 1000.0)).replace(".", ",")])
	p("- **Fähigkeit %s:** %s" % [w.ability.name, w.ability.text])
	p()
	p("| Weg | Zuerst | Dann | Danach | Goldene Fähigkeit |")
	p("|---|---|---|---|---|")
	var tree := SkillData.tree(id)
	for b in tree.size():
		var cells: PackedStringArray = []
		for n in SkillData.STAGES:
			var nid := SkillData.node_id(b, n)
			var small: Array = range(1, SkillData.PAIR + 1).map(func(k: int) -> String: return _short(SkillData.node(id, SkillData.small_id(b, n, k))))
			cells.append("*%s*<br>**%s**<br>%s" % [" · ".join(small), SkillData.node(id, nid)[0], SkillText.node(id, nid)])
		p("| **%s**<br>*%s* | %s |" % [tree[b].name, tree[b].text, " | ".join(cells)])


## Kleiner Knoten in Kurzform: „+4 % Integrität“
static func _short(n: Array) -> String:
	var op: Array = n[1][0]
	return "%s %s" % ["+%d %%" % ((int(op[2]) - 1000) / 10) if op[0] == "mul" else "+%d" % op[2], n[0]]
