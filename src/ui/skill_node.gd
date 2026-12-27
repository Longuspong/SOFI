class_name SkillNode
extends BaseButton
## Ein Knoten im Skilltree: Zeichen für die Wirkung, Name, Zustand (gesperrt, bereit, gelernt, ausgeschlagen).

var id := ""
var title := ""
var glyph := &"star"
var key := false
var learned := false
var ready_ := false
## In dieser Reihe ist ein anderer gelernt
var shut := false
var on := false
var _t := 0.0

const PERK_GLYPH := {
	"start_shield_pm": &"shield", "start_pulse_pm": &"timer", "second_wind_pm": &"heart", "lifesteal_pm": &"heart", "thorns_pm": &"guard",
	"last_stand_pm": &"armor", "splash_pm": &"fan", "execute_pm": &"skull", "opener_pm": &"focus", "hunter_pm": &"hunt", "breaker_pm": &"vuln",
	"vs_status_pm": &"target", "perfect_every": &"focus", "corrode_hit": &"corrosion", "vuln_every": &"vuln", "slow_hit_pm": &"root",
	"lock_hit_ms": &"nofix", "buildup_pm": &"charger", "status_pm": &"charger", "cast_vuln": &"vuln", "cast_shield_pm": &"shield",
	"cast_heal_pm": &"heart", "cast_speed_pm": &"speed", "team_power_pm": &"team", "team_speed_pm": &"team", "team_shield": &"shield",
	"team_heal_pm": &"support", "double_cast_every": &"volley", "kill_heal_pm": &"skull", "kill_pulse": &"skull", "kill_speed_pm": &"speed", "regen_pm": &"heart",
	"sweep_pm": &"fan", "leech_status_pm": &"heart", "repeat_every": &"volley", "beam_ramp_pm": &"fire", "seal_second_pm": &"shield", "leak_every": &"vuln",
	"lock_spread": &"nofix", "ring_dr_pm": &"armor", "pull_more": &"root", "heat_crit_every": &"focus", "bed_guard_pm": &"support",
	"ally_cast_pulse_pm": &"team", "shield_steal_pm": &"shield",
}
const PATH_GLYPH := {
	"stats.integrity": &"heart", "stats.armor": &"armor", "stats.speed": &"speed", "weapon.damage": &"sword", "weapon.attack_speed": &"clock",
	"weapon.range": &"dps", "weapon.penetration": &"vuln", "weapon.shieldbreaker": &"vuln", "weapon.shape.width": &"target", "weapon.shape.radius": &"target",
}


static func glyph_of(ops: Array) -> StringName:
	var op: Array = ops[0]
	match op[0]:
		"perk": return PERK_GLYPH.get(op[1], &"star")
	var p: String = op[1]
	if PATH_GLYPH.has(p):
		return PATH_GLYPH[p]
	return &"star" if p.begins_with("weapon.ability") else &"up"


static func create(arc_id: String, p_id: String) -> SkillNode:
	var b := SkillNode.new()
	var n := SkillData.node(arc_id, p_id)
	b.id = p_id
	b.title = n[0]
	b.glyph = glyph_of(n[1])
	b.key = SkillData.is_key(p_id)
	b.focus_mode = Control.FOCUS_NONE
	return b


func _process(dt: float) -> void:
	if ready_ and is_visible_in_tree():
		_t += dt
		queue_redraw()


func _notification(what: int) -> void:
	if what == NOTIFICATION_DRAW:
		_paint()


func _paint() -> void:
	var r := Rect2(Vector2(2, 2), size - Vector2(4, 6))
	var cut := 14.0 if key else 8.0
	var bg := UI.SURFACE
	var ink := UI.INK
	var edge := UI.INK
	if learned:
		bg = UI.PERFECT if key else UI.PLAYER
		ink = UI.INK if key else Color.WHITE
	elif not ready_:
		bg = UI.SUNK
		ink = Color(UI.MUTED, 0.85)
		edge = UI.LINE_STRONG
	if key and not learned:
		edge = Color(UI.GOLD, 0.6) if shut else UI.GOLD
	if shut:
		bg = Color(UI.SURFACE, 0.45)
		ink = Color(UI.MUTED, 0.75)
		edge = Color(UI.LINE_STRONG, 0.7)
	if ready_ or learned:
		draw_colored_polygon(ArcTile._cut(Rect2(r.position + Vector2(0, 3), r.size), cut), UI.INK)
	var shape := ArcTile._cut(r, cut)
	draw_colored_polygon(shape, bg)
	var ring := shape.duplicate()
	ring.append(shape[0])
	ring.append(shape[1])
	draw_polyline(ring, edge, 2.0, true)
	if on:
		var big := ArcTile._cut(r.grow(2.0), cut + 1.0)
		big.append(big[0])
		big.append(big[1])
		draw_polyline(big, UI.ENEMY if learned else UI.PLAYER, 3.5, true)
	var c := Vector2(r.position.x + 24, r.position.y + r.size.y * 0.5)
	if ready_:
		draw_circle(c, 17.5 + 1.5 * sin(_t * 4.0), Color(UI.PERFECT, 0.75), true, -1, true)
	draw_circle(c, 16.0, UI.INK if (ready_ or learned) else UI.LINE_STRONG, true, -1, true)
	Glyph.paint(self, glyph, c, 20.0, Color.WHITE, UI.INK if (ready_ or learned) else UI.LINE_STRONG)
	# Name, höchstens zwei Zeilen
	var f := UI.font("bold")
	var w := r.size.x - 51.0
	var fs := 14
	var lines := _wrap(title, f, fs, w)
	while fs > 10 and _widest(lines, f, fs) > w:
		fs -= 1
		lines = _wrap(title, f, fs, w)
	var y := r.position.y + r.size.y * 0.5 + 5.0 - (lines.size() - 1) * 8.0
	for l in lines:
		draw_string(f, Vector2(r.position.x + 45, y), l, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, ink)
		y += 16.0


static func _widest(lines: PackedStringArray, f: Font, fs: int) -> float:
	var out := 0.0
	for l in lines:
		out = maxf(out, f.get_string_size(l, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x)
	return out


static func _wrap(text: String, f: Font, fs: int, w: float) -> PackedStringArray:
	var out := PackedStringArray()
	var line := ""
	for word in text.split(" "):
		var t := word if line == "" else line + " " + word
		if line != "" and f.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > w:
			out.append(line)
			line = word
		else:
			line = t
	out.append(line)
	return out
