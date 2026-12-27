class_name ElementData
extends RefCounted
## Elemente und Charger. Ein Charger bestimmt, womit ein ARC seine Gegner auflädt.
## Bei 100 Ladung löst das Element aus. Material entscheidet, wie schnell das geht.

## Reihenfolge = Index in Unit.buildup (Battle.E_*).
const KEYS: Array[StringName] = [&"fire", &"terra", &"electro", &"chaos"]

const INFO := {
	&"fire": {
		name = "Feuer", charger = "Feuer-Charger", proc = "Brand", color = "e8452c", shout = ["Brennt!"],
		text = "Brand: Schaden über Zeit, der Schild erholt sich nicht. Feuer trifft Brennende härter.",
		short = "Brennt und verhindert Erholung",
	},
	&"terra": {
		name = "Erde", charger = "Erde-Charger", proc = "Beben", color = "a07843", shout = ["Beben!"],
		text = "Drei Auslösungen ergeben ein Beben: 13 % des Lebens, direkt am Schild vorbei, stößt weg und bricht Aktionen ab.",
		short = "Trifft Dicke am härtesten",
	},
	&"electro": {
		name = "Blitz", charger = "Blitz-Charger", proc = "Überladung", color = "f5cf1a", shout = ["Blitz!"],
		text = "Überladung: Ein Blitz springt auf bis zu drei nahe Gegner über und kostet jeden einen Teil seines Lebens.",
		short = "Springt über, wenn sie eng stehen",
	},
	&"chaos": {
		name = "Chaos", charger = "Chaos-Charger", proc = "Schwäche", color = "9b4dca",
		shout = ["Verwundbar!", "Panzer weich!", "Keine Reparatur!", "Fähigkeit blockiert!"],
		text = "Löst reihum Schwächen aus: verwundbar, Panzerung zersetzt, Reparatur gesperrt, Fähigkeit blockiert.",
		short = "Schwächt reihum, macht wenig Schaden",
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
## Ladung je Fähigkeitstreffer (PH).
const ABILITY_CHARGE := 35
## Passt der Charger zum eingebauten Element des ARCs, lädt er schneller (PH).
const SAME_ELEMENT_PM := 1400


## Was beim Auslösen über dem Gegner steht. Chaos wechselt reihum durch vier Schwächen.
static func shout(el: StringName, step := 0) -> String:
	var l: Array = INFO[el].shout
	return l[posmod(step, l.size())]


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
