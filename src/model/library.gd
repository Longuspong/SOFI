class_name ModelLibrary
extends RefCounted
## Alle Baupläne. Netze entstehen beim ersten Gebrauch und werden geteilt.

static var _cache := {}


static func arc(id: StringName) -> ArcModel:
	return _load("arc/" + id, "res://src/model/arcs/%s.gd" % id, id)


## Kämpfer nach Kennung: ARC oder Drohne (drone_f10_melee …)
static func unit(id: StringName) -> ArcModel:
	if String(id).begins_with("drone_"):
		return _load("drone/" + id, "res://src/model/drones/%s.gd" % id, id)
	return arc(id)


static func folk(id: StringName) -> ArcModel:
	return _load("folk/" + id, "res://src/model/folks/%s.gd" % id, id)


static func _load(key: String, path: String, id: StringName) -> ArcModel:
	if not _cache.has(key):
		var m: ArcModel = load(path).new()
		m.id = id
		_cache[key] = m
	return _cache[key]


## Figur aus einem anderen Ordner: drone, folk, ship …
static func any(kind: String, id: StringName) -> ArcModel:
	return _load(kind + "/" + id, "res://src/model/%ss/%s.gd" % [kind, id], id)


static func has_arc(id: StringName) -> bool:
	return ResourceLoader.exists("res://src/model/arcs/%s.gd" % id)
