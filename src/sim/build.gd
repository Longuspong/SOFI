class_name Build
extends RefCounted
## Setzt einen ARC aus Grundwerten, Stufe, Eigenart, Skilltree und Charger zusammen.
## Ergebnis ist eine Definition, mit der Battle direkt rechnet. Battle kennt weder Skilltree noch Charger.

## Je Stufe über 1: so viel mehr Integrität und Power (PH).
const LEVEL_PM := 30
const MAX_LEVEL := 8


## build: {level, quirk, nodes: ["0.0", …], charger: "fire" | "", faction}
static func compile(arc_id: String, build := {}) -> Dictionary:
	var d: Dictionary = ArcData.arc(arc_id).duplicate(true)
	d.perks = {}
	var ops: Array = []
	for id in build.get("nodes", []):
		ops.append_array(SkillData.node(arc_id, id)[1])
	ops.append_array(QuirkData.info(build.get("quirk", "fair")).ops)
	# Erst tauschen, dann rechnen: Änderungen gelten für die neue Fähigkeit
	for op in ops:
		if op[0] == "alt_weapon":
			d.weapon = d.alt.duplicate(true)
		elif op[0] == "alt_ability":
			d.weapon.ability = d.alt.ability.duplicate(true)
			d.weapon.pulse = d.alt.pulse.duplicate(true)
	for op in ops:
		apply(d, op)
	var lv: int = clampi(build.get("level", 1), 1, 99)
	d.stats.integrity = d.stats.integrity * (1000 + LEVEL_PM * (lv - 1)) / 1000
	d.stats.power = d.stats.power * (1000 + LEVEL_PM * (lv - 1)) / 1000
	d.level = lv
	apply_charger(d, StringName(build.get("charger", "")))
	if build.has("faction"):
		d.faction = StringName(build.faction)
	return d


static func apply(d: Dictionary, op: Array) -> bool:
	match op[0]:
		"perk":
			d.perks[op[1]] = int(d.perks.get(op[1], 0)) + int(op[2])
			return true
		"mul", "add", "set":
			var parts: PackedStringArray = op[1].split(".")
			var box: Dictionary = d
			for i in parts.size() - 1:
				if not box.has(parts[i]):
					return false
				box = box[parts[i]]
			var key := parts[parts.size() - 1]
			if not box.has(key):
				return false
			match op[0]:
				"mul": box[key] = roundi(box[key] * op[2] / 1000.0)
				"add": box[key] = box[key] + op[2]
				"set": box[key] = op[2]
			return true
	return op[0] == "alt_weapon" or op[0] == "alt_ability"


## Charger einsetzen: Er ersetzt das eingebaute Element. Passt er dazu, lädt er schneller.
static func apply_charger(d: Dictionary, el: StringName) -> void:
	d.charger = el
	if el == &"" or not ElementData.INFO.has(el):
		return
	var w: Dictionary = d.weapon
	var own: StringName = w.element.get("element", &"")
	var per_hit := ElementData.CHARGE_PER_SECOND * 100 / maxi(20, w.attack_speed) / maxi(1, w.hits)
	if own == el:
		per_hit = per_hit * ElementData.SAME_ELEMENT_PM / 1000
	w.element = {element = el, power = maxi(per_hit, 6)}
	if w.ability.has("damage"):
		# Dauerstrahlen treffen viele Male, dort zählt die Ladung je Schnitt
		w.ability.element = {element = el, power = ElementData.ABILITY_CHARGE}
	if d.arc_passive.kind == &"thistle_bud":
		d.arc_passive.el = ElementData.index(el)


## Kampfwert als eine Zahl (nur zum Vergleichen und Einschätzen, nicht für den Kampf).
static func rating(d: Dictionary) -> int:
	var w: Dictionary = d.weapon
	var dps: float = w.damage * w.hits * w.attack_speed / 100.0
	return roundi(sqrt(d.stats.integrity * (1.0 + d.stats.armor / 100.0) * (dps + 25.0)) * d.stats.power / 1000.0 * (1.0 + d.perks.size() * 0.04))
