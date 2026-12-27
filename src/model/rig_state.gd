class_name RigState
extends RefCounted
## Was eine Figur gerade tut. Kampf, Welt und Werkstatt füllen es, der Bauplan macht daraus eine Haltung.

var t := 0.0          ## laufende Zeit (s), je Figur versetzt
var dt := 0.0
var speed := 0.0      ## 0 = steht, 1 = normales Tempo
var stride := 0.0     ## Schritt-Takt (rad), wächst mit der zurückgelegten Strecke, rückwärts läuft er zurück
var back := 0.0       ## 0 = läuft vorwärts … 1 = geht rückwärts
var turn := 0.0       ## Drehgeschwindigkeit (rad/s), für Schräglage
var aim := 0.0        ## Zielrichtung relativ zum Körper (rad)
var aiming := 0.0     ## 0 locker … 1 im Anschlag
var windup := 0.0     ## 0 … 1: Ausholen vor dem Angriff
var fire := 9.0       ## Sekunden seit dem letzten Angriff
var hand := 1         ## Seite des letzten Schlags (wechselt)
var hurt := 9.0       ## Sekunden seit dem letzten Treffer
var ability := 9.0    ## Sekunden seit Beginn der Fähigkeit
var ability_len := 1.0
var ability_kind := &""
var charge := 0.0     ## Ladung der Fähigkeit 0 … 1
var heat := 0.0       ## Hitze bzw. Wut 0 … 1
var guard := 0.0      ## Deckung 0 … 1
var stun := 0.0       ## 0 … 1
var dead := -1.0      ## Sekunden seit dem Ausfall, −1 = lebt
var joy := 9.0        ## Sekunden seit Beginn eines Freudensprungs


## Neigung beim Laufen: vorwärts nach vorn, rückwärts etwas nach hinten
func lean() -> float:
	return speed * (1.0 - 1.5 * back)


## 0 → 1 → 0 über die Dauer der Fähigkeit
func ability_wave() -> float:
	if ability >= ability_len:
		return 0.0
	return sin(clampf(ability / ability_len, 0.0, 1.0) * PI)


func ability_on() -> bool:
	return ability < ability_len


## Rückstoß: schnell auf 1, dann abklingend
func recoil(rate := 7.0) -> float:
	return exp(-fire * rate) if fire < 3.0 else 0.0
