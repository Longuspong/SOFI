class_name Traits
extends RefCounted
## Fraktions-Verbund: Bonus nach Zahl verschiedener ARCs einer Fraktion im Team (ab 2, ab 3, ab 5).
## Drohnen zählen nicht. Zahlen sind Platzhalter (PH).

## Solaris: Schild zu Kampfbeginn in Promille der Integrität, je Stufe.
const SOLARIS_SHIELD_PM := [0, 150, 250, 250]
## Solaris: so viele schwächste Solaris-ARCs bekommen ihn, je Stufe.
const SOLARIS_TARGETS := [0, 1, 1, 2]
## Factory 10: Promille auf Integrität und Schaden aller F10-ARCs, je Stufe.
const SERIES_BONUS_PM := [0, 50, 100, 150]
## Factory 10 Stufe 3: fällt einer aus, reparieren die übrigen so viel Promille.
const SERIES_SPARE_PM := 100

const NAMES := {&"factory10": "Serienfertigung", &"solaris": "Solaris Unite"}


static func stage(members: int) -> int:
	return 3 if members >= 5 else 2 if members >= 3 else 1 if members >= 2 else 0


## members: Liste von {def, faction}. Liefert {fraktion: {members, effective, stage, adapter}}.
## with_adapter: alte Regel der Web-Fassung, jeder F10-ARC zählt halb für den stärksten anderen Verbund mit.
## Im Spiel aus (PlanData.RULES): Ein ARC gehört zu genau einer Fraktion.
static func side_traits(members: Array, with_adapter := false) -> Dictionary:
	var sets := {}
	for m in members:
		if m.def.drone != &"":
			continue
		var f: StringName = m.faction
		if not sets.has(f):
			sets[f] = {}
		sets[f][m.def.id] = true
	var f10: int = sets[&"factory10"].size() if sets.has(&"factory10") else 0
	var strongest := &""
	var most := 0
	var names: Array = sets.keys()
	names.sort_custom(func(a, b): return String(a) < String(b))
	for f in names:
		if f != &"factory10" and sets[f].size() > most:
			most = sets[f].size()
			strongest = f
	var out := {}
	for f in names:
		var adapter := f10 / 2 if with_adapter and f == strongest else 0
		var effective: int = sets[f].size() + adapter
		out[f] = {members = sets[f].size(), effective = effective, stage = stage(effective), adapter = adapter}
	return out


static func stage_of(traits: Dictionary, f: StringName) -> int:
	return traits[f].stage if traits.has(f) else 0


static func effect_text(f: StringName, st: int) -> String:
	if st == 0:
		return "ab 2 ARCs"
	if f == &"solaris":
		var who := "die zwei schwächsten Solaris-ARCs starten" if st == 3 else "der schwächste Solaris-ARC startet"
		return "%s mit %d %% Extraschild" % [who, SOLARIS_SHIELD_PM[st] / 10]
	var txt := "F10-ARCs +%d %% Integrität und Schaden" % (SERIES_BONUS_PM[st] / 10)
	return txt + ("; fällt einer aus, reparieren sich die anderen" if st == 3 else "")
