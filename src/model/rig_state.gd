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
var fire := 9.0       ## Sekunden seit dem letzten Angriff. Negativ: Der Schuss kommt erst noch
var strike := 0.0     ## Nahkampf: 0 = locker … 1 = ganz im Schlag
var sweep := 0.0      ## Weg der Waffe: 0 = ausgeholt … 1 = im Ziel
var step := 0         ## der wievielte Schlag seit der letzten Fähigkeit (0, 1, 2 …)
var heavy := false    ## Dieser Schlag ist die Fähigkeit
var hurt := 9.0       ## Sekunden seit dem letzten Treffer
var hurt_dir := PI    ## Wohin der Treffer drückt, relativ zum Körper (rad)
var hurt_size := 1.0  ## Wie heftig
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
	return exp(-fire * rate) if fire >= 0.0 and fire < 3.0 else 0.0


## Ein Schlag ist eine Bewegung: ausholen, durchziehen, kurz im Ziel bleiben, zurück (Nutzer, 28.12.2026).
## Er beginnt so, dass die Waffe genau im Moment des Treffers ankommt.
const SWING_S := 0.12
const HOLD_S := 0.09
const BACK_S := 0.28

## rest: Sekunden bis zum Treffer, total: ganzes Ausholen
func wind_strike(rest: float, total: float) -> void:
	var swing := minf(SWING_S, total * 0.5)
	if rest > swing:
		strike = maxf(strike - dt * 5.0, 1.0 - pow(1.0 - clampf((total - rest) / maxf(0.01, total - swing), 0.0, 1.0), 2.0))
		sweep = move_toward(sweep, 0.0, dt * 14.0)
	else:
		strike = 1.0
		sweep = pow(clampf(1.0 - rest / swing, 0.0, 1.0), 1.5)


## since: Sekunden seit dem Treffer
func rest_strike(since: float) -> void:
	if since < HOLD_S:
		strike = 1.0
		sweep = 1.0
		return
	var k := clampf((since - HOLD_S) / BACK_S, 0.0, 1.0)
	# Auch ein abgebrochener Schlag sinkt langsam zurück
	strike = maxf(1.0 - k * k * (3.0 - 2.0 * k), strike - dt * 5.0) if strike > 0.0 else 0.0


## Zieht die Waffe gerade eine Spur?
func cutting() -> bool:
	return strike > 0.6 and ((sweep > 0.02 and sweep < 1.0) or fire < 0.05)
