class_name UnitOverlay
extends Control
## Alles, was über den Figuren schwebt: Lebensleisten, Aufladung, Zustände, Zahlen und die Ansage, wer gerade was macht.
## Ein einziges Zeichenfeld, damit es auch mit zehn Figuren schnell bleibt.
## Im Gedränge weichen Leisten und Schilder nach oben aus, damit nichts das andere verdeckt.

## Runde Zeichen über einem ARC: Farbe und was es heißt. Die Hilfe zeigt dieselbe Liste.
const SIGNS := {
	&"vuln": [Color("ff8f8f"), "nimmt mehr Schaden"],
	&"corrosion": [Color("c98be0"), "weniger Panzerung"],
	&"nofix": [Color("ff9a7a"), "keine Reparatur"],
	&"lock": [LOCKED, "Fähigkeit blockiert"],
	&"stun": [Color("ffe066"), "benommen"],
	&"emp": [Color("8fe0ff"), "Schild ruht"],
	&"taunt": [Color("ffc46a"), "provoziert"],
	&"root": [Color("a6e07a"), "steht fest"],
}
const FLOAT_LIFE := {"dmg": 0.8, "big": 0.95, "heal": 0.9, "shield": 0.9, "info": 1.1}
const CALL_LIFE := 1.35
## So lange blitzt im Sechseck weiß auf, was ein Treffer dazugeladen hat (s)
const LOAD_S := 0.45
## So lange blitzt das Feld im Puls weiß auf, das ein Schlag gerade gefüllt hat (s)
const FIELD_S := 0.35
## Puls eines ARCs, dessen Fähigkeit blockiert ist
const LOCKED := Color("d6a8ff")
const INK := Color(0.10, 0.13, 0.22)
const PLATE: Array[Color] = [Color("2563d9"), Color("d96a00")]

var view: BattleView
var show_bars := true
## Alles größer zeichnen: in der Werkstatt, wo die Figuren groß sind
var zoom := 1.0
var _texts: Array[Dictionary] = []
## Ansagen {a, text, t, lift, under}
var _calls: Array[Dictionary] = []
## In diesem Bild schon belegte Flächen
var _taken: Array[Rect2] = []
var _head: Font
var _bold: Font


func _ready() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE
	texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	_head = UI.font("head")
	_bold = UI.font("bold")


## Ansage: Porträt und Name der Fähigkeit in der Farbe des Teams, direkt an der Figur
func add_call(a: Actor, text: String) -> void:
	for c in _calls:
		if c.a == a:
			_calls.erase(c)
			break
	# Das Schild steht auf der Seite, auf der nicht gekämpft wird, damit man den Schlag selbst sieht
	var foe := view.actor(a.unit.target_id) if a.unit else null
	_calls.append({a = a, text = text, t = 0.0, lift = -1.0, under = foe != null and foe != a and foe.pos.y < a.pos.y})


func add_text(at: Vector3, text: String, color: Color, fsize: int, kind: String) -> void:
	if _texts.size() > 24:
		_texts.pop_front()
	_texts.append({at = at, text = text, color = color, size = fsize, kind = kind, t = 0.0, lift = -1.0})


## So weit muss ein Kasten nach oben (down: nach unten), bis er keinen belegten Platz mehr verdeckt
func _free_lift(r: Rect2, most: float, down := false) -> float:
	var lift := 0.0
	for k in 12:
		var q := Rect2(r.position - Vector2(0, -lift if down else lift), r.size)
		var need := 0.0
		for b in _taken:
			if q.intersects(b):
				var n := b.end.y - q.position.y + 1.0 if down else q.end.y - b.position.y + 1.0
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
	var step := dt * maxf(view.speed, 0.4)
	for i in range(_texts.size() - 1, -1, -1):
		_texts[i].t += step
		if _texts[i].t > FLOAT_LIFE.get(_texts[i].kind, 0.9):
			_texts.remove_at(i)
	for i in range(_calls.size() - 1, -1, -1):
		_calls[i].t += step
		if _calls[i].t > CALL_LIFE or not _calls[i].a.shown():
			_calls.remove_at(i)
	for a in view.actors:
		for el: Variant in a.pops.keys():
			a.pops[el] -= step
			if a.pops[el] <= 0.0:
				a.pops.erase(el)
		if a.unit and view.running:
			_note_loads(a, step)
			var filled := a.unit.pulse_max if a.unit.ability_ready else a.unit.pulse
			a.pulse_new = FIELD_S if filled > a.pulse_was and a.unit.pulse_kind == &"attack" else maxf(0.0, a.pulse_new - step)
			a.pulse_was = filled
	queue_redraw()


## Merkt sich, wie viel Ladung der letzte Treffer gebracht hat
func _note_loads(a: Actor, step: float) -> void:
	for k in 4:
		var el := ElementData.KEYS[k]
		var fill := a.unit.buildup[k] / 100.0
		if fill <= 0.0 and not a.loads.has(el):
			continue
		var l: Array = a.loads.get_or_add(el, [0.0, 0.0, 0.0])
		if fill > l[0] + 0.005:
			l[1] = l[0]
			l[2] = LOAD_S
		l[0] = fill
		l[2] = maxf(0.0, l[2] - step)


func clear() -> void:
	_texts.clear()
	_calls.clear()


func _screen(p: Vector3) -> Vector2:
	return view.cam.unproject_position(p) / zoom


## Breite des Zeichenfelds in eigenen Punkten
func _wide() -> float:
	return size.x / zoom


func _draw() -> void:
	if view == null or not is_instance_valid(view) or view.cam == null:
		return
	_taken.clear()
	draw_set_transform_matrix(_base())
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
			a.bar_lift += (_free_lift(r, 34.0) - a.bar_lift) * ease_in
			_taken.append(Rect2(r.position - Vector2(0, a.bar_lift), r.size))
		for i in range(list.size() - 1, -1, -1):
			_bar(list[i])
	# Zahlen und Wörter liegen nie übereinander: Was neu ist, weicht nach oben aus
	_taken.clear()
	for t in _texts:
		_float(t, ease_in)
	# Eine Ansage bleibt bei ihrer Figur und darf Leisten verdecken. Nur einer anderen Ansage weicht sie aus.
	_taken.clear()
	for c in _calls:
		_call(c, ease_in)


func _base() -> Transform2D:
	return Transform2D(0.0, Vector2(zoom, zoom), 0.0, Vector2.ZERO)


## Fläche, die eine Lebensleiste mit allem Drumherum braucht
func _block(a: Actor) -> Rect2:
	var big := not a.unit.is_drone
	var w := 56.0 if big else 34.0
	var left := a.bar_at.x - w * 0.5
	var right := left + w + gauges(a.unit, view.battle.ms).size() * 17.0
	if big and a.side == 1 and view.battle.capsules > 0 and view.battle.catchable(a.unit):
		left -= 24.0
	if big and boosted(a.unit, view.battle.ms):
		left -= 16.0
	var y := a.bar_at.y - (17.0 if big else 12.0)
	var h := 16.0 if big else 8.0
	var n := mini(3, _status_list(a.unit, view.battle.ms).size())
	if n > 0:
		y -= 19.0
		h += 19.0
		left = minf(left, a.bar_at.x - n * 9.0)
		right = maxf(right, a.bar_at.x + n * 9.0)
	return Rect2(left, y, right - left, h)


func _bar(a: Actor) -> void:
	var u := a.unit
	var p := a.bar_at - Vector2(0, a.bar_lift)
	var big := not u.is_drone
	var w := 52.0 if big else 30.0
	var h := 7.0 if big else 4.0
	var now := view.battle.ms
	var x := roundf(p.x - w * 0.5)
	var y := roundf(p.y - (15.0 if big else 10.0))
	var total := float(u.max_hp + u.max_sp) * 1000.0
	var hp := clampf(u.hp / total, 0.0, 1.0)
	var sp := clampf(u.sp / total, 0.0, 1.0)
	if hp + sp > 1.0:
		var q := 1.0 / (hp + sp)
		hp *= q
		sp *= q
	a.bar_hp = maxf(hp + sp, a.bar_hp - get_process_delta_time() * 0.45 * maxf(0.3, view.speed))
	var ink := Color(INK, 0.92)
	draw_rect(Rect2(x - 2, y - 2, w + 4, h + 4), ink)
	draw_rect(Rect2(x, y, w, h), Color(0.27, 0.31, 0.42))
	draw_rect(Rect2(x, y, w * a.bar_hp, h), Color(1, 1, 1, 0.8))
	var col := Color("4a8dff") if a.side == 0 else Color("ff9630")
	if u.integrity_pm() < 300:
		col = col.lerp(Color("ff4a3a"), 0.55 + 0.25 * sin(now * 0.012))
	draw_rect(Rect2(x, y, w * hp, h), col)
	draw_rect(Rect2(x, y, w * hp, h * 0.35), Color(1, 1, 1, 0.28))
	draw_rect(Rect2(x + w * hp, y, w * sp, h), Color("7fe3f5"))
	draw_rect(Rect2(x + w * hp, y, w * sp, h * 0.35), Color(1, 1, 1, 0.45))
	if big and u.pulse_max > 0:
		_pulse(a, x, y + h + 1.0, w)
	# Aufladung durch die Charger der Gegenseite: füllt sich mit jedem Treffer und platzt auf, wenn sie voll ist
	var gx := x + w + 11.0
	for g: Array in gauges(u, now):
		var l: Array = a.loads.get(g[0], [0.0, 0.0, 0.0])
		gauge(self, g[0], Vector2(gx, y + h * 0.5), 9.5 if big else 8.0, g[1], g[2], clampf(a.pops.get(g[0], 0.0) / 0.45, 0.0, 1.0), l[1], l[2] / LOAD_S)
		gx += 17.0
	var lx := x
	if big and boosted(u, now):
		boost(self, Vector2(lx - 9.0, y + h * 0.5 - 1.2 * absf(sin(now * 0.006))), 14.0)
		lx -= 16.0
	# Fangbar: Kapselzeichen
	if big and a.side == 1 and view.battle.capsules > 0 and view.battle.catchable(u):
		var pulse := 1.0 + 0.12 * sin(now * 0.01)
		draw_circle(Vector2(lx - 13, y + h * 0.5), 11.0 * pulse, ink, true, -1, true)
		Glyph.paint(self, &"capsule", Vector2(lx - 13, y + h * 0.5), 17.0 * pulse, Color("ffd23a"), Color.WHITE)
	_statuses(u, now, x + w * 0.5, y - 4.0)


## Puls: gelbe Linie unter der Lebensleiste. Ist sie voll, kommt die Fähigkeit. Zählt sie Schläge, hat sie je Schlag ein Feld,
## und das neue Feld blitzt weiß auf. Lila heißt: Er lädt weiter, darf die Fähigkeit aber gerade nicht einsetzen.
func _pulse(a: Actor, x: float, y: float, w: float) -> void:
	var u := a.unit
	var full := u.ability_pause_until_ms > view.battle.ms or u.ability_ready
	var locked := u.pulse_hold_until_ms > view.battle.ms
	var k := 1.0 if full else view.battle.pulse_fraction_pm(u) / 1000.0
	pulse_line(self, Vector2(x, y), w, k, u.weapon.pulse.n if u.pulse_kind == &"attack" else 1, full and not locked and int(view.battle.ms / 100) % 2 == 0, LOCKED if locked else Color("ffd23a"), a.pulse_new / FIELD_S)


## flash: die ganze Linie weiß. fresh 1 → 0: Das zuletzt gefüllte Feld blitzt auf
static func pulse_line(ci: CanvasItem, at: Vector2, w: float, k: float, n: int, flash: bool, col := Color("ffd23a"), fresh := 0.0) -> void:
	ci.draw_rect(Rect2(at.x - 2, at.y, w + 4, 6.0), Color(INK, 0.92))
	var last := ceili(clampf(k, 0.0, 1.0) * n - 0.001) - 1
	var step := w / n
	for i in n:
		var fill := clampf(k * n - i, 0.0, 1.0)
		var gap := 1.0 if i < n - 1 else 0.0
		ci.draw_rect(Rect2(at.x + i * step, at.y, step - gap, 4.0), Color(0.27, 0.31, 0.42))
		if fill > 0.0:
			ci.draw_rect(Rect2(at.x + i * step, at.y, (step - gap) * fill, 4.0), Color.WHITE if flash else col.lerp(Color.WHITE, fresh if i == last else 0.0))


## Aufladung als [Element, Füllung 0 … 1, wirkt gerade], höchstens zwei, die vollste zuerst
static func gauges(u: Unit, now: int) -> Array:
	var out: Array = []
	for k in 4:
		var el := ElementData.KEYS[k]
		var fill := u.buildup[k] / 100.0
		var live := false
		if el == &"fire":
			live = u.burnout_until_ms > now
		if fill > 0.04 or live:
			out.append([el, clampf(fill, 0.0, 1.0), live])
	out.sort_custom(func(p: Array, q: Array) -> bool: return p[1] + (1.0 if p[2] else 0.0) > q[1] + (1.0 if q[2] else 0.0))
	return out.slice(0, 2)


## Sechseck eines Elements, das sich von unten füllt. live = Wirkung läuft, pop 1 → 0 = gerade ausgelöst.
## before und fresh (1 → 0): Was der letzte Treffer über before hinaus dazugeladen hat, leuchtet weiß
static func gauge(ci: CanvasItem, el: StringName, c: Vector2, r: float, fill: float, live: bool, pop := 0.0, before := 0.0, fresh := 0.0) -> void:
	var col := ElementData.color(el).lightened(0.15)
	r *= 1.0 + pop * 0.75 + fresh * 0.18
	var ring := PackedVector2Array()
	var body := PackedVector2Array()
	for i in 6:
		var d := Vector2.from_angle(PI / 6.0 + i * PI / 3.0)
		ring.append(c + d * r)
		body.append(c + d * (r - 2.0))
	ci.draw_colored_polygon(ring, INK.lerp(Color.WHITE, pop))
	ci.draw_colored_polygon(body, col.lerp(Color.WHITE, pop) if live or pop > 0.0 else col.darkened(0.68))
	if not live and pop <= 0.0 and fill > 0.03:
		_fill(ci, body, c, r, 0.0, fill, col)
		if fresh > 0.0 and fill > before:
			_fill(ci, body, c, r, before, fill, col.lerp(Color.WHITE, minf(1.0, fresh * 1.6)))
	Glyph.paint(ci, el, c, r * 1.3, INK if live or fill > 0.55 or pop > 0.0 else Color(1, 1, 1, 0.85), Color(1, 1, 1, 0.85) if live or fill > 0.55 else INK)


## Streifen des Sechsecks zwischen zwei Füllständen
static func _fill(ci: CanvasItem, body: PackedVector2Array, c: Vector2, r: float, from: float, to: float, col: Color) -> void:
	var top := c.y + (r - 2.0) * (1.0 - 2.0 * to)
	var low := c.y + (r - 2.0) * (1.0 - 2.0 * from) + (2.0 if from <= 0.0 else 0.0)
	for part in Geometry2D.intersect_polygons(body, PackedVector2Array([Vector2(c.x - r, top), Vector2(c.x + r, top), Vector2(c.x + r, low), Vector2(c.x - r, low)])):
		UI.poly(ci, part, col)


## Zustände als [Zeichen, Stapel], das Wichtigste zuerst. Was ein Element gerade macht, zeigt sein Sechseck.
static func _status_list(u: Unit, now: int) -> Array:
	var list: Array = []
	if u.stun_until_ms > now:
		list.append([&"stun", 0])
	if u.pulse_hold_until_ms > now:
		list.append([&"lock", 0])
	if u.lock_until_ms > now:
		list.append([&"nofix", 0])
	if u.emp_until_ms > now:
		list.append([&"emp", 0])
	if u.vuln_stacks > 0 and u.vuln_until_ms > now:
		list.append([&"vuln", u.vuln_stacks])
	if u.corrosion_stacks > 0:
		list.append([&"corrosion", u.corrosion_stacks])
	if u.rooted_until_ms > now:
		list.append([&"root", 0])
	if u.taunt_by >= 0 and u.taunt_until_ms > now:
		list.append([&"taunt", 0])
	return list


## Gerade für ein paar Sekunden stärker oder schneller, durch die eigene Fähigkeit oder einen Verbündeten
static func boosted(u: Unit, now: int) -> bool:
	for b in u.buffs:
		if b.value > 0 and b.until_ms > now and b.until_ms < Battle.NEVER and (b.stat == &"power" or b.stat == &"attack_speed"):
			return true
	return false


## Grüner Pfeil nach oben. Nie rund: Rund heißt Schwächung.
static func boost(ci: CanvasItem, c: Vector2, sz: float) -> void:
	for d: Vector2 in [Vector2(-1.6, 0), Vector2(1.6, 0), Vector2(0, -1.6), Vector2(0, 1.6)]:
		Glyph.paint(ci, &"up", c + d, sz, INK, INK)
	Glyph.paint(ci, &"up", c, sz, Color("a5ee5a"), INK)


## Ein rundes Zeichen zeichnen. Auch für die Erklärung in der Hilfe.
static func paint_sign(ci: CanvasItem, id: StringName, c: Vector2, sz: float) -> void:
	ci.draw_circle(c, sz * 0.55, Color(INK, 0.88), true, -1, true)
	Glyph.paint(ci, id, c, sz * 0.72, SIGNS[id][0], INK)


func _statuses(u: Unit, now: int, cx: float, y: float) -> void:
	var list := _status_list(u, now)
	if list.is_empty():
		return
	var n := mini(3, list.size())
	var sz := 16.0
	var x := cx - n * (sz + 2.0) * 0.5
	for i in n:
		var c := Vector2(x + i * (sz + 2.0) + sz * 0.5, y - sz * 0.5 - 1.0)
		paint_sign(self, list[i][0], c, sz)
		if list[i][1] > 1:
			draw_string_outline(_bold, c + Vector2(3, 9), str(list[i][1]), HORIZONTAL_ALIGNMENT_LEFT, -1, 12, 4, INK)
			draw_string(_bold, c + Vector2(3, 9), str(list[i][1]), HORIZONTAL_ALIGNMENT_LEFT, -1, 12, Color.WHITE)


func _float(t: Dictionary, ease_in: float) -> void:
	var life: float = FLOAT_LIFE.get(t.kind, 0.9)
	var k: float = t.t / life
	var p := _screen(t.at)
	# Aufploppen über den Maßstab, nicht über die Schriftgröße: Jede neue Größe müsste das Handy erst zeichnen
	var pop := 1.0 + 0.45 * maxf(0.0, 1.0 - t.t * 9.0)
	var fs: int = t.size
	var alpha := 1.0 - smoothstep(0.7, 1.0, k)
	var y: float = p.y - 26.0 - 30.0 * (1.0 - pow(1.0 - k, 2.0))
	var f := _head if t.kind in ["big", "info"] else _bold
	var w := f.get_string_size(t.text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var x := clampf(p.x - w * 0.5, 4.0, maxf(4.0, _wide() - w - 4.0))
	var r := Rect2(x, y - t.size * 0.82, w, t.size * 0.95)
	var want := _free_lift(r, 90.0)
	t.lift = want if t.lift < 0.0 else t.lift + (want - t.lift) * ease_in
	y -= t.lift
	if k < 0.85:
		_taken.append(Rect2(r.position - Vector2(0, t.lift), r.size))
	if pop > 1.0:
		var mid := Vector2(x + w * 0.5, y - t.size * 0.35)
		draw_set_transform_matrix(_base() * Transform2D(0.0, Vector2(pop, pop), 0.0, mid * (1.0 - pop)))
	draw_string_outline(f, Vector2(x, y), t.text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, 7, Color(INK, alpha * 0.92))
	draw_string(f, Vector2(x, y), t.text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, Color(t.color, alpha))
	if pop > 1.0:
		draw_set_transform_matrix(_base())


## Wer macht was: Porträt und Name der Fähigkeit auf einem Schild in Teamfarbe, die Spitze zeigt auf die Figur
func _call(t: Dictionary, ease_in: float) -> void:
	var a: Actor = t.a
	var under: bool = t.under
	var p := _screen(a.ground() + Vector3(0, 0, a.def.radius / 1000.0 * 1.2)) if under else _screen(a.top())
	var alpha := 1.0 - smoothstep(0.8, 1.0, t.t / CALL_LIFE)
	var fs := 15
	var w := _head.get_string_size(t.text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x + 45.0
	var r := Rect2(clampf(p.x - w * 0.5, 4.0, maxf(4.0, _wide() - w - 4.0)), p.y + 12.0 if under else p.y - 55.0, w, 28.0)
	var want := _free_lift(r, 64.0, under)
	t.lift = want if t.lift < 0.0 else t.lift + (want - t.lift) * ease_in
	r.position.y += t.lift if under else -t.lift
	if t.t < CALL_LIFE * 0.85:
		_taken.append(r)
	# Aufploppen
	var s := 1.0 + 0.30 * maxf(0.0, 1.0 - t.t * 7.0)
	var mid := r.get_center()
	draw_set_transform_matrix(_base() * Transform2D(0.0, Vector2(s, s), 0.0, mid * (1.0 - s)))
	var edge := r.position.y if under else r.end.y
	var tip := Vector2(clampf(p.x, r.position.x + 12.0, r.end.x - 12.0), edge + (-8.0 if under else 8.0))
	draw_colored_polygon(ArcTile._cut(r.grow(2.0), 8), Color(INK, alpha))
	draw_colored_polygon(PackedVector2Array([Vector2(tip.x - 9, edge), Vector2(tip.x + 9, edge), tip]), Color(INK, alpha))
	draw_colored_polygon(ArcTile._cut(r, 7), Color(PLATE[a.side], alpha))
	draw_colored_polygon(ArcTile._cut(Rect2(r.position + Vector2(2, 2), Vector2(28, 24)), 5), Color(1, 1, 1, 0.92 * alpha))
	var tex := ArcTile.texture(a.def.id)
	if tex:
		draw_texture_rect(tex, Rect2(r.position + Vector2(3, 1), Vector2(26, 26)), false, Color(1, 1, 1, alpha))
	draw_string(_head, Vector2(r.position.x + 36.0, r.end.y - 9.0), t.text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, Color(1, 1, 1, alpha))
	draw_set_transform_matrix(_base())
