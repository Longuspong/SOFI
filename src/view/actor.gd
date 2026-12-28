class_name Actor
extends RefCounted
## Eine Figur auf der Kampffläche: Modell, Fußring, Lage. Folgt einer Unit oder (vor dem Kampf) ihrem Aufstellungsplatz.

var rig: Rig
var ring: MeshInstance3D
var unit: Unit
var def: Dictionary
var side := 0
var id := -1
var scale := 1.0
## Lage in Weltkoordinaten (x, z)
var pos := Vector2.ZERO
var from := Vector2.ZERO
var goal := Vector2.ZERO
var yaw := 0.0
var aim_yaw := 0.0
var speed := 0.0
## Geht gerade rückwärts
var back := false
## Platz in der Aufstellung, vor dem Kampf
var slot := -1
## Wird gerade mit dem Finger getragen
var held := false
var lift := 0.0
var last_action := -9.0
## Wen der laufende Angriff trifft, wen die Ranke gerade zieht, und zu welchem Ausholen der Schlag gehört
var mark := -1
var hook := -1
var wind_ms := -1
## Zahl seiner Schläge bei der letzten Fähigkeit
var count_at_cast := 0
## Puls im letzten Bild, und wie lange das neueste Feld noch weiß aufblitzt (s)
var pulse_was := 0
var pulse_new := 0.0
var fx_t := 0.0
var gone := false
var fade := 1.0
## Kapsel, in der die Figur gerade steckt
var capsule: Node3D
var capsule_t := -1.0
var shield_glow := 0.0
var bar_hp := 1.0
## Höhe der Lebensleiste auf dem Schirm und wie weit sie im Gedränge nach oben ausweicht
var bar_at := Vector2.ZERO
var bar_lift := 0.0
## Letztes Wort je Element, damit nicht jede Auslösung eines ruft
var words := {}
## Leuchtet, während sie ihre Fähigkeit ansagt; ihr Name steht dann schon da
var glow := 0.0
var called := false
var cast_ms := -9999
## Gerade ausgelöste Elemente: das Sechseck an der Leiste platzt auf (Element → Restzeit)
var pops := {}
## Ladung je Element: [zuletzt gezeigt, vor dem letzten Treffer, Restzeit]. Was gerade dazukam, blitzt weiß auf
var loads := {}


func center() -> Vector3:
	return Vector3(pos.x, 0.55 * rig.model.height * scale, pos.y)


func top() -> Vector3:
	return Vector3(pos.x, rig.model.height * scale + 0.12, pos.y)


func ground() -> Vector3:
	return Vector3(pos.x, 0.0, pos.y)


func shown() -> bool:
	return rig.visible and not gone
