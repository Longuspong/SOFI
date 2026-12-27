class_name ArcTile
extends BaseButton
## Kachel mit dem Porträt einer Figur. Im Kampf mit Leben und Ladung, in der Sammlung mit Stufe und Charger.

var portrait := ""
var level := 0
var faction: StringName
var charger := &""
## Im Plan: 1 = sein Charger lädt diese Gegner schnell auf, −1 = langsam
var fit := 0
var klass := &""
var on := false
var empty := false
var badge := &""
## Kampfwerte 0 … 1; −1 = nicht zeigen
var hp := -1.0
var sp := 0.0
var charge := 0.0
## 1 → 0: Dieser ARC hat gerade seine Fähigkeit ausgelöst
var act := 0.0
var down := false
var side := 0
var points := 0
## Noch nie gesehen: nur der Schatten
var secret := false

static var _tex := {}


static func texture(id: String) -> Texture2D:
	if not _tex.has(id):
		var p := "res://assets/portraits/%s.png" % id
		_tex[id] = load(p) if ResourceLoader.exists(p) else null
	return _tex[id]


static func create(size_px: float, id := "") -> ArcTile:
	var t := ArcTile.new()
	t.custom_minimum_size = Vector2(size_px, size_px)
	t.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	t.portrait = id
	t.focus_mode = Control.FOCUS_NONE
	if id == "":
		t.empty = true
	return t


## aus einem ARC der Sammlung
static func of_arc(a: Dictionary, size_px := 76.0) -> ArcTile:
	var t := create(size_px, a.arc)
	var d := ArcData.arc(a.arc)
	t.level = a.level
	t.faction = d.faction
	t.klass = d.arc_class
	t.charger = StringName(a.charger)
	t.points = Game.points(a) if Workshop.open_tab("skill") else 0
	return t


## aus einer Kampf-Definition (Gegner)
static func of_def(d: Dictionary, lv: int, size_px := 56.0) -> ArcTile:
	var t := create(size_px, d.id)
	t.level = lv
	t.faction = d.faction
	t.klass = d.arc_class if d.drone == &"" else &""
	t.charger = d.get("charger", &"")
	t.side = 1
	return t


static func folk(id: String, size_px := 64.0) -> ArcTile:
	var t := create(size_px, id)
	t.disabled = true
	return t


func _pressed() -> void:
	Sound.ui("tap")


func _notification(what: int) -> void:
	if what == NOTIFICATION_DRAW:
		_paint()


static func _cut(r: Rect2, c: float) -> PackedVector2Array:
	var a := r.position
	var b := r.end
	return PackedVector2Array([Vector2(a.x + c, a.y), Vector2(b.x - c, a.y), Vector2(b.x, a.y + c), Vector2(b.x, b.y - c), Vector2(b.x - c, b.y), Vector2(a.x + c, b.y), Vector2(a.x, b.y - c), Vector2(a.x, a.y + c)])


func _paint() -> void:
	var r := Rect2(Vector2(1.5, 1.5), size - Vector2(3, 3))
	var c := minf(11.0, size.x * 0.14)
	var frame := UI.INK
	var bg := UI.SUNK
	if faction == &"solaris":
		bg = Color("d3ecc9")
	elif faction == &"factory10":
		bg = Color("ffeeb8")
	if on:
		frame = UI.PLAYER
	elif side == 1:
		frame = UI.ENEMY_INK
	var shape := _cut(r, c)
	if act > 0.0:
		# Springt vor und leuchtet
		var k := 1.0 + 0.09 * minf(1.0, act * 2.0)
		draw_set_transform(size * 0.5 * (1.0 - k) + Vector2(0, (-5.0 if side == 0 else 5.0) * minf(1.0, act * 2.0)), 0.0, Vector2(k, k))
		draw_colored_polygon(_cut(r.grow(4.0), c + 2.0), Color(UI.PERFECT, minf(1.0, act * 2.0)))
	if empty:
		draw_colored_polygon(shape, Color(UI.SUNK, 0.8))
		_ring(shape, UI.PLAYER if on else UI.LINE_STRONG, 3.5 if on else 2.0)
		Glyph.paint(self, &"support", size * 0.5, size.x * 0.32, UI.LINE_STRONG, UI.SUNK)
		return
	draw_colored_polygon(shape, bg)
	# schräger Streifen als Lichtkante
	draw_colored_polygon(PackedVector2Array([r.position + Vector2(0, r.size.y * 0.62), r.position + Vector2(r.size.x, r.size.y * 0.22), r.position + Vector2(r.size.x, r.size.y - c), r.position + Vector2(r.size.x - c, r.size.y), r.position + Vector2(c, r.size.y), r.position + Vector2(0, r.size.y - c)]), Color(1, 1, 1, 0.30))
	var tex := texture(portrait)
	if tex:
		var tint := Color.WHITE
		if secret:
			tint = Color(0.10, 0.13, 0.25, 0.80)
		elif down:
			tint = Color(0.45, 0.47, 0.55, 0.55)
		elif disabled and side == 0 and hp < 0.0 and level > 0:
			tint = Color(1, 1, 1, 0.5)
		draw_texture_rect(tex, Rect2(r.position + Vector2(2, 2), r.size - Vector2(4, 3)), false, tint)
	_ring(shape, frame, 3.5 if on else 2.0)
	var f := UI.font("head")
	if hp >= 0.0:
		_bars(r)
	elif level > 0:
		var txt := str(level)
		var fs := int(clampf(size.x * 0.22, 12, 18))
		var w := f.get_string_size(txt, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x + 9.0
		var tag := Rect2(r.position.x, r.end.y - fs - 5.0, w, fs + 5.0)
		draw_colored_polygon(PackedVector2Array([tag.position, Vector2(tag.end.x - 4, tag.position.y), Vector2(tag.end.x, tag.position.y + 4), tag.end, Vector2(tag.position.x + c, tag.end.y), Vector2(tag.position.x, tag.end.y - c)]), UI.INK)
		draw_string(f, Vector2(tag.position.x + 4.5, tag.end.y - 4.5), txt, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, Color.WHITE)
	if charger != &"":
		var p := Vector2(r.end.x - size.x * 0.15, r.end.y - size.x * 0.15) if hp < 0.0 else Vector2(r.end.x - size.x * 0.13, r.position.y + size.x * 0.13)
		UI.charger(self, charger, p, maxf(11.0, size.x * 0.17))
		if fit != 0 and hp < 0.0:
			var q := p + Vector2(0, -maxf(11.0, size.x * 0.17) - 7.0)
			draw_circle(q, 8.5, UI.INK, true, -1, true)
			draw_circle(q, 7.0, UI.SUCCESS if fit > 0 else UI.DANGER, true, -1, true)
			Glyph.paint(self, &"up" if fit > 0 else &"down", q, 8.5, Color.WHITE, Color.WHITE)
	if points > 0 and hp < 0.0:
		var p := r.position + Vector2(size.x * 0.88, size.x * 0.13)
		draw_circle(p, size.x * 0.13, UI.INK, true, -1, true)
		draw_circle(p, size.x * 0.10, UI.PERFECT, true, -1, true)
	if badge != &"":
		var p := r.position + Vector2(size.x * 0.14, size.x * 0.14)
		draw_circle(p, size.x * 0.15, UI.INK, true, -1, true)
		Glyph.paint(self, badge, p, size.x * 0.20, Color.WHITE, UI.INK)
	if down:
		Glyph.paint(self, &"close", size * 0.5, size.x * 0.4, UI.DANGER, UI.INK)
	if act > 0.0:
		draw_set_transform(Vector2.ZERO)


func _ring(shape: PackedVector2Array, col: Color, w: float) -> void:
	var closed := shape.duplicate()
	closed.append(shape[0])
	closed.append(shape[1])
	draw_polyline(closed, col, w, true)


func _bars(r: Rect2) -> void:
	if side == 1:
		# Kleine Kachel oben: nur das Leben
		var q := Rect2(r.position.x + 3, r.end.y - 9, r.size.x - 6, 5)
		draw_rect(q.grow(1.5), UI.INK)
		draw_rect(Rect2(q.position, Vector2(q.size.x * clampf(hp, 0, 1), q.size.y)), Color("ff9630"))
		draw_rect(Rect2(q.position + Vector2(q.size.x * hp, 0), Vector2(q.size.x * clampf(sp, 0, 1.0 - hp), q.size.y)), Color("7fe3f5"))
		return
	var b := Rect2(r.position.x + 4, r.end.y - 17, r.size.x - 8, 8)
	draw_rect(b.grow(1.5), UI.INK)
	draw_rect(Rect2(b.position, Vector2(b.size.x * clampf(hp, 0, 1), b.size.y)), Color("4a8dff") if side == 0 else Color("ff9630"))
	draw_rect(Rect2(b.position + Vector2(b.size.x * hp, 0), Vector2(b.size.x * clampf(sp, 0, 1.0 - hp), b.size.y)), Color("7fe3f5"))
	var e := Rect2(b.position.x, b.end.y + 1.5, b.size.x, 4)
	draw_rect(e.grow(1.5), UI.INK)
	# Dasselbe Gelb wie der Ladebogen am Fuß der Figur
	draw_rect(Rect2(e.position, Vector2(e.size.x * clampf(charge, 0, 1), e.size.y)), Color("fff3a0") if charge >= 1.0 else Color("fccc33"))
