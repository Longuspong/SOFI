class_name ShipData
extends RefCounted
## Der Kiel und seine Ausbauten. Ein ARC lernt nur so viel, wie sein Schiff verträgt: Jedes Teil hebt die Stufengrenze.
## Die Teile kommen in dieser Reihenfolge von den Rivalen und werden eingebaut, ohne etwas zu kosten
## (Nutzer, 28.12.2026: Stufengrenze je Abschnitt wie bei den Arenen in Pokémon, „wahrscheinlich mit Schiffs-Upgrades“). Zahlen PH.
## Akt 2 hängt hinten neue Teile an.

## rival: wer es hergibt · hint: was man vorher darüber weiß (ohne Namen, die man noch nicht kennt)

## Grenze, solange der Kiel nur geflickt ist
const START_CAP := 8

const PARTS: Array[Dictionary] = [
	{id = "coil", name = "Ladespule", glyph = &"coil", cap = 12, rival = "rusk", hint = "Piraten schleppen so etwas mit sich herum.",
		text = "Wer im Trupp nur zusieht, lernt mehr mit: drei Viertel statt der Hälfte."},
	{id = "valve", name = "Triebwerksventil", glyph = &"valve", cap = 15, rival = "nadir", hint = "Söldner haben gute Triebwerke. Auf dem Schlachtfeld soll einer stehen.",
		text = "Der Kiel nimmt dich mit: Reise schnell zu jedem Funkfeuer, das du eingeschaltet hast."},
	{id = "sail", name = "Sonnensegel", glyph = &"sail", cap = 18, rival = "thessa", hint = "In Hegrakolios fangen sie die Sonne ein.",
		text = "Mehr Strom an Bord: Du trägst acht Kapseln statt fünf."},
	{id = "heart", name = "Solaris-Herz", glyph = &"heart", cap = 20, rival = "", hint = "Wartet am Ende von Akt 1.",
		text = "Der Kiel ist stark genug, um Solaria zu verlassen."},
]


## Stufengrenze mit n eingebauten Teilen
static func cap(n: int) -> int:
	return START_CAP if n <= 0 else PARTS[mini(n, PARTS.size()) - 1].cap


## So viele Teile stehen einem Spielstand zu: je besiegtem Rivalen eins, das letzte zum Ende von Akt 1
static func earned(rivals: Dictionary, act_done: bool) -> int:
	var n := 0
	for p: Dictionary in PARTS:
		if not (rivals.has(p.rival) if p.rival != "" else act_done):
			break
		n += 1
	return n


static func index_of(id: String) -> int:
	for i in PARTS.size():
		if PARTS[i].id == id:
			return i
	return -1
