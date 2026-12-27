class_name Comm
extends Control
## Funkbox: Porträt links, Text rechts. Tippen zeigt erst den ganzen Satz, dann den nächsten.

signal finished

const PER_SEC := 48.0

var lines: Array = []
var _i := -1
var _portrait: CommPortrait
var _name: PanelContainer
var _name_row: HBoxContainer
var _text: RichTextLabel
var _shown := 0.0
var _total := 0
var _blip := 0
var _next: Glyph
var _t := 0.0


## lines: [[wer, Text], …]
static func open(parent: Node, p_lines: Array) -> Comm:
	var c := Comm.new()
	c.lines = p_lines
	c.theme = UI.theme()
	c.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	parent.add_child(c)
	return c


func _ready() -> void:
	mouse_filter = MOUSE_FILTER_STOP
	var col := Column.create(620)
	add_child(col)
	var v := UI.col(0)
	v.mouse_filter = MOUSE_FILTER_IGNORE
	v.alignment = BoxContainer.ALIGNMENT_END
	col.add_child(v)
	var skip := UI.button("Überspringen", _finish, "", &"", 36)
	skip.add_theme_font_size_override("font_size", 14)
	skip.size_flags_horizontal = Control.SIZE_SHRINK_END
	v.add_child(skip)
	v.add_child(UI.spacer(false, Vector2(0, 8)))
	var card := UI.card("card")
	card.mouse_filter = MOUSE_FILTER_IGNORE
	v.add_child(card)
	var r := UI.row(12)
	card.add_child(r)
	_portrait = CommPortrait.create(118)
	r.add_child(_portrait)
	var right := UI.col(6)
	right.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	r.add_child(right)
	_name_row = UI.row(6)
	right.add_child(_name_row)
	_text = UI.rich("", 19)
	_text.custom_minimum_size.y = 104
	right.add_child(_text)
	_next = Glyph.create(&"down", 18, UI.PLAYER)
	_next.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_RIGHT)
	_next.position = Vector2(-26, -24)
	_next.mouse_filter = MOUSE_FILTER_IGNORE
	var hold := Control.new()
	hold.mouse_filter = MOUSE_FILTER_IGNORE
	card.add_child(hold)
	hold.add_child(_next)
	modulate.a = 0.0
	create_tween().tween_property(self, "modulate:a", 1.0, 0.15)
	_advance()


static func speaker(who: String) -> String:
	if who == "monarc":
		return Game.s.get("name", "") if Game.s.get("name", "") != "" else "Monarc"
	return Story.WHO.get(who, {}).get("name", who.capitalize())


func _advance() -> void:
	_i += 1
	if _i >= lines.size():
		_finish()
		return
	var who: String = lines[_i][0]
	_portrait.who = who
	UI.clear(_name_row)
	var c := Color(Story.WHO.get(who, {}).get("color", "2563d9"))
	_name_row.add_child(UI.chip(speaker(who), c, UI.INK if c.get_luminance() > 0.45 else Color.WHITE, &"", 15))
	_text.text = lines[_i][1]
	_text.visible_characters = 0
	_total = _text.get_total_character_count()
	_shown = 0.0
	_blip = 0


func _finish() -> void:
	if is_queued_for_deletion():
		return
	set_process(false)
	finished.emit()
	queue_free()


func _process(dt: float) -> void:
	_t += dt
	var busy := _shown < _total
	if busy:
		_shown = minf(_total, _shown + dt * PER_SEC)
		_text.visible_characters = int(_shown)
		if int(_shown) / 3 > _blip:
			_blip = int(_shown) / 3
			Sound.voice(_portrait.who)
	_portrait.talking = busy
	_next.visible = not busy
	_next.position.y = -24.0 + sin(_t * 6.0) * 3.0


func _tap() -> void:
	if _shown < _total:
		_shown = _total
		_text.visible_characters = -1
	else:
		_advance()


func _gui_input(e: InputEvent) -> void:
	if e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT:
		accept_event()
		_tap()


func _unhandled_key_input(e: InputEvent) -> void:
	if e.is_pressed() and not e.is_echo() and e is InputEventKey and e.physical_keycode in [KEY_SPACE, KEY_ENTER, KEY_E, KEY_KP_ENTER]:
		get_viewport().set_input_as_handled()
		_tap()
