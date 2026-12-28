class_name ArcModel
extends RefCounted
## Bauplan einer Figur: Segmente, Formen und Bewegung. Je Art gibt es ein Exemplar (gemeinsames Netz);
## die einzelne Figur auf dem Feld ist ein Rig.

const MAX_SEGMENTS := 24

var id := &""
## Segmentname → Kennzahl
var index := {}
var parents := PackedInt32Array()
var origins := PackedVector3Array()
## Drehung der Ruhelage je Segment
var angles: Array[Basis] = []
## Höhe der Figur (für Lebensleiste und Kamera), Breite am Boden
var height := 1.4
var width := 1.0
## Woher Schüsse kommen: Segment und Punkt darin
var muzzle := [&"root", Vector3(0, 0.6, 0.5)]
## Kanten der Waffe für die Schlagspur: [Segment, innen, außen, Schlagarm]. Schlagarm: 0 = rechts, 1 = links, −1 = jeder Schlag
var blades: Array = []
## Rückstoß der ganzen Figur beim Schuss (Felder)
var kick := 0.0
## Bildausschnitt für das Porträt: Blickpunkt, Abstand, Drehung, Neigung
var portrait := {"at": Vector3(0, 1.0, 0), "dist": 3.0, "yaw": 0.5, "pitch": 0.16}
var _meshes := {}
var _bounds := AABB(Vector3(-1, 0, -1), Vector3(2, 2, 2))


func _init() -> void:
	segment(&"root", &"", Vector3.ZERO)
	_segments()


## Segmente anlegen (überschreiben)
func _segments() -> void:
	pass


## Formen bauen (überschreiben): k.seg über at() wählen
func _build(_k: Kit) -> void:
	pass


## Haltung je Bild (überschreiben)
func _pose(_r: Rig, _s: RigState) -> void:
	pass


func segment(name: StringName, parent: StringName, pos: Vector3, euler := Vector3.ZERO) -> int:
	var i := parents.size()
	index[name] = i
	parents.append(index[parent] if parent != &"" else -1)
	origins.append(pos)
	angles.append(Basis.from_euler(euler))
	return i


## Wechselt beim Bauen in ein Segment (Ursprung = sein Gelenk).
func at(k: Kit, name: StringName) -> void:
	k.seg = index[name]
	k.xf = Transform3D.IDENTITY


func rest_transforms() -> Array[Transform3D]:
	var out: Array[Transform3D] = []
	for i in parents.size():
		var t := Transform3D(angles[i], origins[i])
		out.append(t if parents[i] < 0 else out[parents[i]] * t)
	return out


func mesh(tier: int) -> ArrayMesh:
	if _meshes.has(tier):
		return _meshes[tier]
	var k := Kit.new(tier)
	k.rest = rest_transforms()
	_build(k)
	var m := k.finish()
	var b := k.bounds()
	_bounds = AABB(b.position - Vector3.ONE, b.size + Vector3.ONE * 2.0)
	m.custom_aabb = _bounds
	height = b.end.y
	_meshes[tier] = m
	return m


func tri_count(tier: int) -> int:
	var m := mesh(tier)
	return m.surface_get_array_len(0) / 3 if m.get_surface_count() > 0 else 0
