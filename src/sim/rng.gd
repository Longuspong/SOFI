class_name Rng
extends RefCounted
## Zufall mit Startwert (sfc32, gefüllt mit splitmix32). Rein ganzzahlig: gleicher Startwert, gleiches Ergebnis.
## Der Schaden selbst würfelt nie; der Startwert dient Fang, Rudeln, Deko und Rätseln.

const MASK := 0xffffffff

var _a: int
var _b: int
var _c: int
var _d: int


func _init(seed_value: int = 1) -> void:
	var s := seed_value & MASK
	var out: Array[int] = [0, 0, 0, 0]
	for i in 4:
		s = (s + 0x9e3779b9) & MASK
		var z := s
		z = _imul(z ^ (z >> 16), 0x85ebca6b)
		z = _imul(z ^ (z >> 13), 0xc2b2ae35)
		out[i] = (z ^ (z >> 16)) & MASK
	_a = out[0]
	_b = out[1]
	_c = out[2]
	_d = out[3]
	for i in 12:
		next_u32()


static func _imul(a: int, b: int) -> int:
	return ((a & 0xffff) * b + ((((a >> 16) * b) & 0xffff) << 16)) & MASK


func next_u32() -> int:
	var t := (((_a + _b) & MASK) + _d) & MASK
	_d = (_d + 1) & MASK
	_a = _b ^ (_b >> 9)
	_b = (_c + (_c << 3)) & MASK
	_c = ((_c << 21) | (_c >> 11)) & MASK
	_c = (_c + t) & MASK
	return t


## Ganzzahl in [0, n).
func int_below(n: int) -> int:
	return next_u32() % maxi(1, n)


## Kommazahl in [a, b).
func range_f(a: float, b: float) -> float:
	return a + (b - a) * (next_u32() / 4294967296.0)


## Zufälliges Element einer Liste.
func pick(list: Array) -> Variant:
	return list[int_below(list.size())]


## Neue Reihenfolge (Fisher-Yates), die Liste selbst bleibt unverändert.
func shuffled(list: Array) -> Array:
	var out := list.duplicate()
	for i in range(out.size() - 1, 0, -1):
		var j := int_below(i + 1)
		var tmp: Variant = out[i]
		out[i] = out[j]
		out[j] = tmp
	return out
