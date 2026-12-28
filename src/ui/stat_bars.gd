class_name StatBars
extends Control
## Werte eines ARCs als Balken. Der dunkle Strich zeigt den Wert ohne Wesen, Eigenart und Charger.

const ROWS := [
	["Integrität", &"heart", "stats.integrity", 3600.0], ["Schild", &"shield", "sp", 1400.0], ["Panzerung", &"armor", "stats.armor", 65.0],
	["Schaden", &"sword", "hit", 260.0], ["Tempo", &"clock", "weapon.attack_speed", 130.0], ["Reichweite", &"dps", "weapon.range", 7500.0],
]

var _now: Array[float] = []
var _base: Array[float] = []
var _text: Array[String] = []


static func create(d: Dictionary, base: Dictionary) -> StatBars:
	var b := StatBars.new()
	b.custom_minimum_size.y = ROWS.size() * 25.0
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	b.mouse_filter = MOUSE_FILTER_IGNORE
	for r: Array in ROWS:
		b._now.append(value(d, r[2]))
		b._base.append(value(base, r[2]))
		b._text.append(show_value(r[2], value(d, r[2])))
	return b


static func value(d: Dictionary, path: String) -> float:
	match path:
		"sp": return d.stats.integrity * d.stats.sp_share / 1000.0
		"stats.integrity": return d.stats.integrity * (1000 - d.stats.sp_share) / 1000.0
		"hit": return d.weapon.damage * d.weapon.hits * d.stats.power / 1000.0
	var v: Variant = d
	for k in path.split("."):
		v = v[k]
	return float(v)


static func show_value(path: String, v: float) -> String:
	match path:
		"weapon.attack_speed": return ("%.2f/s" % (v / 100.0)).replace(".", ",")
		"weapon.range": return "Nahkampf" if v < 1800.0 else "%s Felder" % UI.num(v / 1000.0)
	return str(roundi(v))


func _draw() -> void:
	var f := UI.font("bold")
	var lw := 122.0
	var rw := 92.0
	for i in ROWS.size():
		var y := i * 25.0
		var r: Array = ROWS[i]
		Glyph.paint(self, r[1], Vector2(11, y + 11), 18, UI.INK)
		draw_string(f, Vector2(28, y + 17), r[0], HORIZONTAL_ALIGNMENT_LEFT, -1, 15, UI.INK)
		var bar := Rect2(lw, y + 5, size.x - lw - rw, 12)
		draw_rect(bar.grow(2), UI.INK)
		draw_rect(bar, Color("dcd3c2"))
		var k := clampf(_now[i] / r[3], 0.0, 1.0)
		var b := clampf(_base[i] / r[3], 0.0, 1.0)
		draw_rect(Rect2(bar.position, Vector2(bar.size.x * k, bar.size.y)), UI.PLAYER)
		if absf(k - b) > 0.004:
			var lo := minf(k, b)
			var hi := maxf(k, b)
			draw_rect(Rect2(bar.position + Vector2(bar.size.x * lo, 0), Vector2(bar.size.x * (hi - lo), bar.size.y)), Color("49c46b") if k > b else Color("f0907f"))
			draw_rect(Rect2(bar.position.x + bar.size.x * b - 1.0, y + 3, 2.5, 16), UI.INK)
		draw_string(f, Vector2(size.x - rw + 8, y + 17), _text[i], HORIZONTAL_ALIGNMENT_LEFT, -1, 15, UI.INK if absf(k - b) < 0.004 else (UI.SUCCESS if k > b else UI.DANGER))
