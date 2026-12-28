class_name MapScreen
extends Control
## Karte über der Welt: Wo bin ich, wo geht es hin, was lebt dort, wohin kann ich fliegen.
## Ergebnis: Kennung der Gegend, zu der geflogen wird, oder "".

signal finished(to: String)

var closable := true
var _map: IslandMap
var _info: VBoxContainer


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	theme = UI.theme()
	var g := Story.goal()
	var goal_: String = g.zone
	_map = IslandMap.create(Game.s.zone, goal_)
	_map.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_map.tapped.connect(_show)
	var back := ColorRect.new()
	back.color = IslandMap.SEA
	back.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	add_child(back)
	var col := Column.create(620)
	add_child(col)
	var v := UI.col(8)
	v.mouse_filter = MOUSE_FILTER_IGNORE
	col.add_child(v)
	var top := UI.row(8)
	top.mouse_filter = MOUSE_FILTER_IGNORE
	top.add_child(UI.button("Zurück", close, "", &"back", 48))
	top.add_child(UI.spacer(true))
	var t := UI.head("Solaria", 30, Color.WHITE)
	t.add_theme_constant_override("outline_size", 9)
	t.add_theme_color_override("font_outline_color", UI.INK)
	top.add_child(t)
	v.add_child(top)
	_map.custom_minimum_size.y = 420
	v.add_child(_map)
	_map.clip_contents = false
	_info = UI.col(8)
	v.add_child(_info)
	_show(Game.s.zone)
	modulate.a = 0.0
	create_tween().tween_property(self, "modulate:a", 1.0, 0.15)
	Sound.ui("open")


func close() -> void:
	_leave("")


func _leave(to: String) -> void:
	Sound.ui("close")
	finished.emit(to)
	queue_free()


static func can_fly() -> bool:
	return Game.flag("kiel_ready")


func _show(id: String) -> void:
	UI.clear(_info)
	var d: Dictionary = ZoneData.INFO[id]
	var seen := IslandMap.known(id)
	var card := UI.card("card")
	var c := UI.col(7)
	c.custom_minimum_size.y = 196
	card.add_child(c)
	_info.add_child(card)
	var head := UI.row(8)
	var h := UI.head(d.title if seen or id == _map.goal else "Unentdeckt", 23)
	h.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	head.add_child(h)
	if seen and not d.wild.is_empty():
		head.add_child(UI.chip("Stufe %d" % d.lv[0] if d.lv[0] == d.lv[1] else "Stufe %d–%d" % d.lv, _danger(d.lv[1]), UI.INK, &"", 15))
	if id == Game.s.zone:
		head.add_child(UI.chip("Du bist hier", UI.PLAYER_SOFT, UI.PLAYER_INK, &"", 15))
	c.add_child(head)
	c.add_child(UI.label(d.text if seen else "Hier warst du noch nicht. Lauf hin und sieh nach.", 16, UI.MUTED, "text", true))
	if seen and not d.wild.is_empty():
		var row := HFlowContainer.new()
		row.add_theme_constant_override("h_separation", 5)
		row.add_theme_constant_override("v_separation", 5)
		for a: String in d.wild:
			var met: bool = Game.s.dex.has(a)
			var t := ArcTile.create(42, a)
			t.faction = ArcData.arc(a).faction if met else &""
			t.secret = not met
			t.badge = &"check" if Game.s.dex.get(a, 0) > 0 else &""
			t.disabled = not met
			t.pressed.connect(func() -> void: ArcInfo.show(self, Build.compile(a, {}), {side = 0}))
			row.add_child(t)
		c.add_child(row)
	var g := Story.goal()
	if g.zone == id:
		var r := UI.row(7)
		r.add_child(Glyph.create(&"quest", 20, UI.GOLD))
		r.add_child(UI.label(g.text, 16, UI.INK, "bold", true))
		c.add_child(r)
	c.add_child(UI.spacer(true))
	if id == Game.s.zone:
		return
	if can_fly() and Game.s.beacons.has(id):
		c.add_child(UI.button("Hinfliegen", func() -> void: _leave(id), "Primary", &"ship", 54))
	else:
		var why := "Dein Kiel fliegt nur zu eingeschalteten Funkfeuern." if can_fly() else ("Mitnehmen kann dich dein Kiel noch nicht. Zu Fuß geht es immer." if id != "freighter" else "")
		c.add_child(UI.label(why, 15, UI.MUTED, "bold", true))


## Farbe der Stufe im Vergleich zum eigenen Team
static func _danger(lv: int) -> Color:
	var mine := 0
	var team := Game.team_arcs(3)
	for a: Dictionary in team:
		mine += int(a.level)
	var avg := mine / maxf(1.0, team.size())
	return UI.SUCCESS_SOFT if lv <= avg else (UI.GOLD_SOFT if lv <= avg + 1.5 else UI.DANGER_SOFT)
