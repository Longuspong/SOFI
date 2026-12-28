class_name WorldOverlay
extends Control
## Alles, was in der Welt über den Dingen schwebt: Zeichen, Namen, Stufen, Wegweiser, Steuerkreis.

const TOPS := {"cache": 1.0, "beacon": 2.0, "console": 1.6, "radio": 4.0, "sign": 1.4, "workshop": 2.6, "ship": 2.8, "station": 1.4, "sample": 1.2, "line": 1.8, "look": 1.4, "trial": 2.0}

var view: WorldView
## Ziel in dieser Gegend: {at, kind: thing|folk|pack|exit, id} oder {}
var goal := {}
var stick_on := false
var stick_from := Vector2.ZERO
var stick_to := Vector2.ZERO
var quiet := false

var _way := PackedVector2Array()
var _way_t := 0.0
var _t := 0.0
var _head: Font
var _bold: Font


func _ready() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_head = UI.font("head")
	_bold = UI.font("bold")


## Ziel der Geschichte auf diese Gegend übersetzen (anderswo → der Ausgang dorthin)
func update_goal() -> void:
	goal = {}
	_way_t = 0.0
	_way = PackedVector2Array()
	var g := Story.goal()
	var z := view.zone
	if g.zone == "":
		return
	if g.zone != z.id:
		var hop := ZoneData.next_hop(z.id, g.zone)
		if hop != "" and z.marks.has("to_" + hop):
			goal = {at = z.marks["to_" + hop], kind = "exit", id = hop}
		return
	if g.mark == "" or not z.marks.has(g.mark):
		return
	var kind := "thing"
	if z.folks.has(g.mark):
		kind = "folk"
	for p in z.packs:
		if p.id == g.mark:
			kind = "pack"
	goal = {at = z.marks[g.mark], kind = kind, id = g.mark}


func _goal_at() -> Vector2:
	if goal.kind == "folk" and view.folks.has(goal.id):
		return view.folks[goal.id].walker.pos
	if goal.kind == "pack":
		for p in view.packs:
			if p.data.id == goal.id:
				return p.list[0].pos
	return goal.at


func _process(dt: float) -> void:
	_t += dt
	_way_t -= dt
	if _way_t <= 0.0:
		_way_t = 0.45
		_way = view.zone.map.find_path(view.hero.pos, _goal_at()) if not goal.is_empty() and not view.busy else PackedVector2Array()
	queue_redraw()


func _p(at: Vector2, up := 0.0) -> Vector2:
	return view.screen(Vector3(at.x, view.zone.map.height_at(at.x, at.y) + up, at.y))


func _draw() -> void:
	if view == null or view.cam == null or not view.cam.is_inside_tree():
		return
	_exits()
	if not quiet:
		_guide()
	for p in view.packs:
		_pack(p)
	if not quiet:
		for id: String in view.zone.things:
			_thing(id, view.zone.things[id])
		for k: String in view.folks:
			_folk(k, view.folks[k])
		_goal_mark()
	_stick()


## Winkel auf dem Boden, zeigt in Richtung dir
func _chevron(at: Vector2, dir: Vector2, half: float, col: Color, thick := 0.24) -> void:
	if dir == Vector2.ZERO:
		return
	var side := Vector2(-dir.y, dir.x)
	var pts := PackedVector2Array()
	for q: Vector2 in [side * half - dir * half * 0.8, Vector2.ZERO, side * -half - dir * half * 0.8, side * -half - dir * (half * 0.8 + thick), dir * -thick, side * half - dir * (half * 0.8 + thick)]:
		pts.append(_p(at + q, 0.05))
	UI.poly(self, pts, col)


func _exits() -> void:
	for e in view.zone.exits:
		var d: float = e.at.distance_to(view.hero.pos)
		if d > 12.0:
			continue
		var from: Vector2 = view.zone.spawns.get("from_" + e.to, e.at)
		var dir: Vector2 = (e.at - from)
		if dir.length() < 0.1:
			# Kein Ankunftspunkt hinterlegt: Der Pfeil zeigt zum nächsten Rand
			var m := view.zone.map
			dir = (e.at / Vector2(m.w, m.h) - Vector2(0.5, 0.5))
		dir = Vector2(signf(dir.x), 0) if absf(dir.x) > absf(dir.y) else Vector2(0, signf(dir.y))
		for i in 3:
			var k := fposmod(_t * 0.7 + i / 3.0, 1.0)
			_chevron(e.at + dir * (k * 2.4 - 2.6), dir, 0.62, Color(1, 1, 1, 0.75 * sin(k * PI)))
		if d < 10.0:
			_name(_p(e.at - dir * 1.4, 1.5), ZoneData.INFO[e.to].title, 18, Color.WHITE)


## Goldene Winkel entlang des Weges zum Ziel
func _guide() -> void:
	if _way.size() < 2 or view.busy:
		return
	var hero := view.hero.pos
	if hero.distance_to(_way[-1]) < 2.6:
		return
	var walk := 0.0
	var marks := [1.25, 1.85, 2.45]
	var last := hero
	var i := 0
	for k in range(1, _way.size()):
		var seg := last.distance_to(_way[k])
		while i < marks.size() and walk + seg >= marks[i]:
			var dir := (_way[k] - last).normalized()
			var a := 0.45 + 0.5 * maxf(0.0, sin(_t * 4.0 - i * 0.9))
			_chevron(last + dir * (marks[i] - walk), dir, 0.24, Color(UI.INK, a * 0.5), 0.20)
			_chevron(last + dir * (marks[i] - walk + 0.05), dir, 0.20, Color(UI.PERFECT, a), 0.14)
			i += 1
		walk += seg
		last = _way[k]
		if i >= marks.size():
			return


func _bubble(c: Vector2, r: float, glyph: StringName, bg: Color, ink := Color.WHITE) -> void:
	draw_circle(c + Vector2(0, 2), r + 2.0, Color(UI.INK, 0.25), true, -1, true)
	draw_circle(c, r + 2.0, UI.INK, true, -1, true)
	draw_circle(c, r, bg, true, -1, true)
	Glyph.paint(self, glyph, c, r * 1.15, ink, bg)


func _thing(id: String, t: Dictionary) -> void:
	if not WorldView.usable(t):
		return
	var d: float = t.at.distance_to(view.hero.pos)
	var is_near: bool = view.near.get("kind", "") == "thing" and view.near.id == id
	if d > 7.5 and not is_near:
		return
	if goal.get("kind", "") == "thing" and goal.id == id and not is_near:
		return
	var c := _p(t.at, TOPS.get(t.kind, 1.4)) + Vector2(0, sin(_t * 3.0 + t.at.x) * 3.0 - 8.0)
	_bubble(c, 19.0 if is_near else 13.0, t.glyph, UI.PLAYER if is_near else Color("3a4663"))
	if t.kind == "beacon" and d < 5.0:
		_name(c + Vector2(0, -26), t.name, 15, Color.WHITE)


func _folk(k: String, f: Dictionary) -> void:
	var w: Walker = f.walker
	if not w.rig.visible:
		return
	var d := w.pos.distance_to(view.hero.pos)
	var c := view.screen(w.head())
	if d < 6.5:
		_name(c + Vector2(0, -4), f.data.name, 16, Color.WHITE)
	if view.near.get("kind", "") == "folk" and view.near.id == k:
		_bubble(c + Vector2(0, -38), 18.0, &"talk", UI.PLAYER)


func _pack(p: Dictionary) -> void:
	var lead: Walker = p.list[0]
	if not lead.rig.visible or lead.pos.distance_to(view.hero.pos) > 13.0:
		return
	var c := view.screen(lead.head())
	if p.mode in ["alert", "hunt", "fight"]:
		var k := 1.0 + (0.35 * maxf(0.0, p.t) if p.mode == "alert" else 0.06 * sin(_t * 14.0))
		_bubble(c + Vector2(0, -20), 17.0 * k, &"alert", UI.DANGER)
		return
	if quiet:
		return
	var mine := 1
	for a: Dictionary in Game.team_arcs(3):
		mine = maxi(mine, a.level)
	var diff: int = p.level - mine
	var col := Color("7fe08a") if diff <= -1 else (Color.WHITE if diff == 0 else (Color("ffc21a") if diff == 1 else Color("ff8f7a")))
	var txt := "St. %d" % p.level
	var fs := 16
	var w := _head.get_string_size(txt, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x + 14.0
	var r := Rect2(c + Vector2(-w * 0.5, -22), Vector2(w, 22))
	draw_colored_polygon(ArcTile._cut(r, 5), Color(UI.INK, 0.88))
	draw_string(_head, r.position + Vector2(7, 16.5), txt, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, col)


func _goal_mark() -> void:
	if goal.is_empty() or goal.kind == "exit":
		return
	var at := _goal_at()
	var up := 1.7
	if goal.kind == "thing":
		up = TOPS.get(view.zone.things.get(goal.id, {}).get("kind", ""), 1.6)
		if view.near.get("kind", "") == "thing" and view.near.id == goal.id:
			return
	elif goal.kind == "folk" and view.near.get("id", "") == goal.id:
		return
	var c := _p(at, up) + Vector2(0, -26 + sin(_t * 4.0) * 5.0)
	if goal.kind == "pack":
		c.y -= 14.0
	if goal.kind == "folk":
		c.y -= 16.0
	if c.y < 40.0 or c.x < 0.0 or c.x > size.x:
		return
	_bubble(c, 16.0, &"quest", UI.PERFECT, UI.INK)


func _name(c: Vector2, text: String, fs: int, col: Color) -> void:
	var w := _bold.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var p := c - Vector2(w * 0.5, 0)
	draw_string_outline(_bold, p, text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, 7, UI.INK)
	draw_string(_bold, p, text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, col)


func _stick() -> void:
	if not stick_on:
		return
	draw_circle(stick_from, 58, Color(UI.INK, 0.18), true, -1, true)
	draw_arc(stick_from, 58, 0, TAU, 48, Color(1, 1, 1, 0.65), 3.0, true)
	var d := (stick_to - stick_from).limit_length(58)
	draw_circle(stick_from + d, 26, Color(UI.INK, 0.45), true, -1, true)
	draw_circle(stick_from + d, 23, Color(1, 1, 1, 0.92), true, -1, true)
