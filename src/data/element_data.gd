class_name ElementData
extends RefCounted
## Elemente und Charger. Ein Charger bestimmt, womit ein ARC seine Gegner auflädt.
## Bei 100 Ladung löst das Element aus. Material entscheidet, wie schnell das geht.

## Reihenfolge = Index in Unit.buildup (Battle.E_*).
const KEYS: Array[StringName] = [&"fire", &"terra", &"electro", &"chaos"]

const INFO := {
	&"fire": {
		name = "Feuer", charger = "Feuer-Charger", proc = "Brand", color = "e8452c", shout = ["Brennt!"],
		does = "Gegner brennt",
		text = "Der Gegner brennt 4 Sekunden lang. Solange erholt sich sein Schild nicht.",
		use = "Gut gegen Gegner mit viel Schild.",
	},
	&"terra": {
		name = "Erde", charger = "Erde-Charger", proc = "Beben", color = "a07843", shout = ["Beben!"],
		does = "Boden bebt",
		text = "Ein Beben trifft den Gegner am Schild vorbei, stößt ihn weg und bricht ab, was er gerade tut.",
		use = "Gut gegen dicke Gegner und lange Angriffe.",
	},
	&"electro": {
		name = "Blitz", charger = "Blitz-Charger", proc = "Überladung", color = "f5cf1a", shout = ["Blitz!"],
		does = "Blitz springt über",
		text = "Ein Blitz schlägt ein und springt auf bis zu drei weitere Gegner, die nah dabeistehen.",
		use = "Gut gegen enge Aufstellungen.",
	},
	&"chaos": {
		name = "Chaos", charger = "Chaos-Charger", proc = "Schwäche", color = "9b4dca",
		shout = ["Verwundbar!", "Panzer weich!", "Keine Reparatur!", "Fähigkeit blockiert!"],
		does = "Gegner wird schwach",
		text = "Der Gegner bekommt eine Schwäche, jedes Mal eine andere: verwundbar, weicher Panzer, keine Reparatur, Fähigkeit blockiert.",
		use = "Gut, wenn andere im Team den Schaden machen.",
	},
}

## Material je Fraktion: gegen welches Element es anfällig oder zäh ist.
const MATERIAL := {
	&"factory10": {name = "Stahl", weak = &"electro", tough = &"fire"},
	&"solaris": {name = "Holz", weak = &"fire", tough = &"electro"},
	&"ferronova": {name = "Obsidian", weak = &"terra", tough = &"fire"},
	&"iskaria": {name = "Eisstahl", weak = &"fire", tough = &"terra"},
}
## Wirkung auf Ladung und Elementschaden (PH). Beides zusammen: anfällig etwa +80 %, zäh etwa −65 %.
const STRONG_PM := 1350
const TOUGH_PM := 600

## Ladung je Sekunde, die ein Charger anstrebt (PH). Langsame Waffen laden je Treffer mehr.
const CHARGE_PER_SECOND := 24
## Mehr lädt ein einzelner Treffer nie (PH): Auch bei einem langsamen Schützen sieht man das Sechseck in Schritten voll werden.
## Vorher lud Kaliber 80 je Schuss und löste bei anfälligem Material jedes Mal aus (Nutzer, 28.12.2026: „nicht ersichtlich warum“).
const HIT_CHARGE_MAX := 42
## Ladung je Fähigkeitstreffer (PH).
const ABILITY_CHARGE := 35
## Passt der Charger zum eingebauten Element des ARCs, lädt er schneller (PH).
const SAME_ELEMENT_PM := 1400


## Was beim Auslösen über dem Gegner steht. Chaos wechselt reihum durch vier Schwächen.
static func shout(el: StringName, step := 0) -> String:
	var l: Array = INFO[el].shout
	return l[posmod(step, l.size())]


## Warum der eine nach zwei Treffern voll ist und der andere erst nach sieben
static func pace(name: String, attack_speed: int) -> String:
	if attack_speed <= 50:
		return "%s greift selten an, dafür lädt jeder Treffer viel." % name
	if attack_speed >= 90:
		return "%s greift oft an, dafür lädt jeder Treffer nur wenig." % name
	return ""


static func index(el: StringName) -> int:
	return KEYS.find(el)


static func eff_pm(el: int, faction: StringName) -> int:
	if el < 0 or not MATERIAL.has(faction):
		return 1000
	var m: Dictionary = MATERIAL[faction]
	var key := KEYS[el]
	if m.weak == key:
		return STRONG_PM
	if m.tough == key:
		return TOUGH_PM
	return 1000


static func color(el: StringName) -> Color:
	return Color(INFO[el].color) if INFO.has(el) else Color.WHITE
