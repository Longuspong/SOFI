class_name QuirkData
extends RefCounted
## Eigenarten: Jeder wilde ARC hat genau eine, sichtbar schon vor dem Fang.
## Eine Eigenart ist nie nur gut: Sie gibt etwas und nimmt etwas. So lohnt sich auch der dritte Kingx. Zahlen PH.
## ops wie im Skilltree (SkillData).

const QUIRKS := {
	"hitzig": {name = "Hitzig", text = "Schlägt schneller zu, hält weniger aus.", ops = [["mul", "weapon.attack_speed", 1130], ["mul", "stats.integrity", 930]]},
	"stur": {name = "Stur", text = "Hält viel aus, lässt sich Zeit.", ops = [["mul", "stats.integrity", 1080], ["mul", "weapon.attack_speed", 920]]},
	"wuchtig": {name = "Wuchtig", text = "Trifft härter, aber seltener.", ops = [["mul", "weapon.damage", 1200], ["mul", "weapon.attack_speed", 880]]},
	"zappelig": {name = "Zappelig", text = "Trifft öfter, aber leichter. Gut mit einem Charger, der Schwächen anlegt.", ops = [["mul", "weapon.attack_speed", 1150], ["mul", "weapon.damage", 900]]},
	"wach": {name = "Wach", text = "Startet mit halb geladener Fähigkeit, hat dünnere Platten.", ops = [["perk", "start_pulse_pm", 500], ["add", "stats.armor", -5], ["mul", "stats.integrity", 970]]},
	"vorsichtig": {name = "Vorsichtig", text = "Startet mit Extraschild, trifft etwas schwächer.", ops = [["perk", "start_shield_pm", 90], ["mul", "weapon.damage", 940]]},
	"neugierig": {name = "Neugierig", text = "Lernt schneller und läuft schneller, hält etwas weniger aus.", ops = [["mul", "stats.speed", 1150], ["mul", "stats.integrity", 980]], xp_pm = 1250},
	"funkensprueher": {name = "Funkensprüher", text = "Lädt Gegner schneller auf, macht weniger direkten Schaden.", ops = [["perk", "buildup_pm", 300], ["mul", "weapon.damage", 965]]},
	"nachtragend": {name = "Nachtragend", text = "Gibt Nahkämpfern etwas zurück, läuft langsamer.", ops = [["perk", "thorns_pm", 100], ["mul", "stats.speed", 880]]},
	"fair": {name = "Ausgeglichen", text = "Keine Überraschungen.", ops = []},
}


static func ids() -> Array:
	return QUIRKS.keys()


static func info(id: String) -> Dictionary:
	return QUIRKS.get(id, QUIRKS.fair)


static func roll(rng: Rng) -> String:
	return ids()[rng.int_below(QUIRKS.size())]
