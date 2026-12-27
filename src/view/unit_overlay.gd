class_name UnitOverlay
extends Control
## Alles, was über den Figuren schwebt: Lebensleisten, Zustände, Zahlen, Fähigkeitsnamen.
## Ein einziges Zeichenfeld, damit es auch mit zehn Figuren schnell bleibt.
## Im Gedränge weichen Leisten und Namensschilder nach oben aus, damit nichts das andere verdeckt.

const FLOAT_LIFE := {"dmg": 0.75, "big": 1.0, "heal": 0.9, "shield": 0.9, "call": 1.15, "info": 1.1}

var view: BattleView
var show_bars := true
var _texts: Array[Dictionary] = []
## In diesem Bild schon belegte Flächen
var _taken: Array[Rect2] = []
var _head: Font
var _bold: Font


func _ready() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE
	_head = UI.font("head")
	_bold = UI.font("bold")


func add_text(at: Vector3, text: String, color: Color, fsize: int, kind: String) -> void:
	if _texts.size() > 40:
		_texts.pop_front()
	# Neue Zahlen über derselben Figur ein Stück höher beginnen lassen
	var lift := 0.0
	for t in _texts:
		if t.at.distance_to(at) < 0.9 and t.t < 0.30:
			lift += t.size * 0.9
	lift = 0.0 if kind == "call" else minf(lift, 60.0)
	_texts.append({at = at, text = text, color = color, size = fsize, kind = kind, t = 0.0, dx = randf_range(-14, 14) if kind == "dmg" else 0.0, lift = lift})


## So weit muss ein Kasten nach oben, bis er keinen belegten Platz mehr verdeckt
func _free_lift(r: Rect2, most: float) -> float:
	var lift := 0.0
	for k in 12:
		var q := Rect2(r.position - Vector2(0, lift), r.size)
		var need := 0.0
		for b in _taken:
			if q.intersects(b):
				var n := q.end.y - b.position.y + 1.0
				need = n if need == 0.0 else minf(need, n)
		if need == 0.0:
			return lift
		lift += need
		if lift > most:
			return most
	return lift


func _process(dt: float) -> void:
	if view == null:
		return
	var k := maxf(view.speed, 0.0)
	for i in range(_texts.size() - 1, -1, -1):
		_texts[i].t += dt * maxf(k, 0.4)
		if _texts[i].t > FLOAT_LIFE.get(_texts[i].kind, 0.9):
			_texts.remove_at(i)
	queue_redraw()


func _screen(p: Vector3) -> Vector2:
	return view.cam.unproject_position(p)


func _draw() -> void:
	if view == null or not is_instance_valid(view) or view.cam == null:
		return
	_taken.clear()
	var ease_in := minf(1.0, get_process_delta_time() * 12.0)
	if show_bars and view.running:
		var list: Array[Actor] = []
		for a in view.actors:
			if a.shown() and a.unit and (a.unit.alive or a.unit.capsule_end_ms >= 0) and a.capsule_t < 0.0:
				a.bar_at = _screen(a.top())
				list.append(a)
		# Die vorderen Leisten bleiben an ihrer Figur, die hinteren weichen aus. Der kleine Zuschlag verhindert Flackern.
		list.sort_custom(func(p: Actor, q: Actor) -> bool:
			var py := p.bar_at.y - (7.0 if p.bar_lift > 3.0 else 0.0)
			var qy := q.bar_at.y - (7.0 if q.bar_lift > 3.0 else 0.0)
			return py > qy if py != qy else p.id < q.id)
		for a in list:
			var r := _block(a)
			a.bar_lift += (_free_lift(r, 48.0) - a.bar_lift) * ease_in
			_taken.append(Rect2(r.position - Vector2(0, a.bar_lift), r.size))
		for i in range(list.size() - 1, -1, -1):
			_bar(list[i])
	for t in _texts:
		if t.kind != "call":
			_float(t)
	for t in _texts:
		if t.kind == "call":
			_call(t, ease_in)


## Fläche, die eine Lebensleiste mit allem Drumherum braucht
func _block(a: Actor) -> Rect2:
	var big := not a.unit.is_drone
	var w := 62.0 if big else 38.0
	var left := a.bar_at.x - w * 0.5
	var right := left + w
	if big and String(a.def.get("charger", "")) != "":
		right += 18.0
	if big and a.side == 1 and view.battle.capsules > 0 and view.battle.catchable(a.unit):
		left -= 24.0
	var y := a.bar_at.y - (22.0 if big else 14.0)
	var h := 16.0 if big else 9.0
	var n := mini(4, _status_list(a.unit, view.battle.ms).size())
	if n > 0:
		y -= 20.0
		h += 20.0
		left = minf(left, a.bar_at.x - n * 9.5)
		right = maxf(right, a.bar_at.x + n * 9.5)
	return Rect2(left, y, right - left, h)


func _bar(a: Actor) -> void:
	var u := a.unit
	var p := a.bar_at - Vector2(0, a.bar_lift)
	var big := not u.is_drone
	var w := 58.0 if big else 34.0
	var h := 7.0 if big else 5.0
	var now := view.battle.ms
	var x := roundf(p.x - w * 0.5)
	var y := roundf(p.y - (20.0 if big else 12.0))
	var total := float(u.max_hp + u.max_sp) * 1000.0
	var hp := clampf(u.hp / total, 0.0, 1.0)
	var sp := clampf(u.sp / total, 0.0, 1.0)
	if hp + sp > 1.0:
		var q := 1.0 / (hp + sp)
		hp *= q
		sp *= q
	a.bar_hp = maxf(hp + sp, a.bar_hp - get_process_delta_time() * 0.45 * maxf(0.3, view.speed))
	var ink := Color(0.10, 0.13, 0.22, 0.92)
	draw_rect(Rect2(x - 2, y - 2, w + 4, h + 4), ink)
	draw_rect(Rect2(x, y, w, h), Color(0.27, 0.31, 0.42))
	draw_rect(Rect2(x, y, w * a.bar_hp, h), Color(1, 1, 1, 0.75))
	var col := Color("4a8dff") if a.side == 0 else Color("ff9630")
	if u.integrity_pm() < 300:
		col = col.lerp(Color("ff4a3a"), 0.55 + 0.25 * sin(now * 0.012))
	draw_rect(Rect2(x, y, w * hp, h), col)
	draw_rect(Rect2(x, y, w * hp, h * 0.35), Color(1, 1, 1, 0.28))
	draw_rect(Rect2(x + w * hp, y, w * sp, h), Color("7fe3f5"))
	draw_rect(Rect2(x + w * hp, y, w * sp, h * 0.35), Color(1, 1, 1, 0.45))
	# Striche je 100 Punkte, damit dicke ARCs dick aussehen
	var step := 100.0 * 1000.0 / total * w
	if big and step > 5.0:
		var k := step
		while k < w - 1.0:
			draw_rect(Rect2(x + k, y, 1, h * 0.6), Color(ink, 0.55))
			k += step
	if big:
		# Ladung der Fähigkeit
		var c := clampf(view.battle.pulse_fraction_pm(u) / 1000.0, 0.0, 1.0)
		draw_rect(Rect2(x - 2, y + h + 1, w + 4, 5), ink)
		draw_rect(Rect2(x, y + h + 2, w * c, 3), Color("ffd23a") if c >= 1.0 else Color("a48df0"))
		# Charger: das Element am rechten Ende der Leiste, bei Freund und Feind
		var el := StringName(a.def.get("charger", ""))
		if el != &"":
			UI.charger(self, el, Vector2(x + w + 9, y + h * 0.5 + 1), 11.0)
		# Fangbar: Kapselzeichen
		if a.side == 1 and view.battle.capsules > 0 and view.battle.catchable(u):
			var pulse := 1.0 + 0.12 * sin(now * 0.01)
			draw_circle(Vector2(x - 13, y + h * 0.5 + 1), 11.0 * pulse, ink, true, -1, true)
			Glyph.paint(self, &"capsule", Vector2(x - 13, y + h * 0.5 + 1), 17.0 * pulse, Color("ffd23a"), Color.WHITE)
	_statuses(u, now, x + w * 0.5, y - 4.0)


## Zustände als [Zeichen, Farbe, Stapel], das Wichtigste zuerst
static func _status_list(u: Unit, now: int) -> Array:
	var list: Array = []
	if u.stun_until_ms > now or u.lock_until_ms > now and false:
		list.append([&"stun", Color("ffe066"), 0])
	if u.burnout_until_ms > now:
		list.append([&"fire", Color("ff7a3a"), 0])
	if u.vuln_stacks > 0 and u.vuln_until_ms > now:
		list.append([&"vuln", Color("ff8f8f"), u.vuln_stacks])
	if u.corrosion_stacks > 0:
		list.append([&"corrosion", Color("c98be0"), u.corrosion_stacks])
	if u.lock_until_ms > now:
		list.append([&"nofix", Color("ff9a7a"), 0])
	if u.emp_until_ms > now:
		list.append([&"emp", Color("8fe0ff"), 0])
	if u.pulse_hold_until_ms > now:
		list.append([&"lock", Color("d6a8ff"), 0])
	if u.overload_stacks > 1:
		list.append([&"electro", Color("ffe14a"), u.overload_stacks])
	if u.terra_stacks > 0 and u.terra_until_ms > now:
		list.append([&"terra", Color("e0b070"), u.terra_stacks])
	if u.rooted_until_ms > now:
		list.append([&"root", Color("a6e07a"), 0])
	if u.taunt_by >= 0 and u.taunt_until_ms > now:
		list.append([&"taunt", Color("ffc46a"), 0])
	return list


func _statuses(u: Unit, now: int, cx: float, y: float) -> void:
	var list := _status_list(u, now)
	if list.is_empty():
		return
	var n := mini(4, list.size())
	var sz := 17.0
	var x := cx - n * (sz + 2.0) * 0.5
	for i in n:
		var c := Vector2(x + i * (sz + 2.0) + sz * 0.5, y - sz * 0.5 - 1.0)
		draw_circle(c, sz * 0.55, Color(0.10, 0.13, 0.22, 0.88), true, -1, true)
		Glyph.paint(self, list[i][0], c, sz * 0.72, list[i][1], Color(0.10, 0.13, 0.22))
		if list[i][2] > 1:
			draw_string_outline(_bold, c + Vector2(3, 9), str(list[i][2]), HORIZONTAL_ALIGNMENT_LEFT, -1, 12, 4, Color(0.10, 0.13, 0.22))
			draw_string(_bold, c + Vector2(3, 9), str(list[i][2]), HORIZONTAL_ALIGNMENT_LEFT, -1, 12, Color.WHITE)


func _float(t: Dictionary) -> void:
	var life: float = FLOAT_LIFE.get(t.kind, 0.9)
	var k: float = t.t / life
	var p := _screen(t.at)
	var pop := 1.0 + 0.45 * maxf(0.0, 1.0 - t.t * 9.0)
	var fs := int(t.size * pop)
	var alpha := 1.0 - smoothstep(0.7, 1.0, k)
	var y: float = p.y - 26.0 - t.lift
	y -= (34.0 if t.kind != "dmg" else 26.0) * (1.0 - pow(1.0 - k, 2.0))
	var f := _head if t.kind in ["big", "info"] else _bold
	var w := f.get_string_size(t.text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var x := clampf(p.x - w * 0.5 + t.dx, 4.0, maxf(4.0, size.x - w - 4.0))
	draw_string_outline(f, Vector2(x, y), t.text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, 7, Color(0.10, 0.13, 0.22, alpha * 0.92))
	draw_string(f, Vector2(x, y), t.text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, Color(t.color, alpha))


## Name der Fähigkeit als kleines Schild über der Figur
func _call(t: Dictionary, ease_in: float) -> void:
	var p := _screen(t.at)
	var alpha := 1.0 - smoothstep(0.7, 1.0, t.t / FLOAT_LIFE.call)
	var w := _head.get_string_size(t.text, HORIZONTAL_ALIGNMENT_LEFT, -1, t.size).x
	var full := w + 16.0
	var r := Rect2(clampf(p.x - full * 0.5, 4.0, maxf(4.0, size.x - full - 4.0)), p.y - 50.0, full, 23.0)
	var want := _free_lift(r, 130.0)
	t.lift = want if t.t < 0.05 else t.lift + (want - t.lift) * ease_in
	r.position.y -= t.lift
	if t.t < 0.95:
		_taken.append(r)
	var bw := full * minf(1.0, 0.25 + t.t * 12.0)
	r = Rect2(r.position.x + (full - bw) * 0.5, r.position.y, bw, r.size.y)
	draw_rect(r, Color(0.10, 0.13, 0.22, 0.90 * alpha))
	draw_rect(Rect2(r.position.x, r.end.y - 3.0, bw, 3.0), Color(t.color, alpha))
	if bw >= full - 1.0:
		draw_string(_head, Vector2(r.position.x + 8.0, r.end.y - 7.5), t.text, HORIZONTAL_ALIGNMENT_LEFT, -1, t.size, Color(1, 1, 1, alpha))
