class_name SkillTree
extends Control
## Der Skilltree als vier Entscheidungen untereinander: Jede Reihe bietet je Wesenszug einen Knoten, lernen kann man genau einen.
## Die Linie verbindet die gewählten Knoten zum Weg dieses ARCs. Unten die Schlüsselknoten.

signal picked(id: String)

const HEAD := 34.0
const BAND := 68.0
const GAP := 8.0
const TAG := 44.0

var arc := {}
var sel := ""
var _nodes := {}


static func create(a: Dictionary, p_sel: String) -> SkillTree:
	var t := SkillTree.new()
	t.arc = a
	t.sel = p_sel
	t.custom_minimum_size.y = HEAD + (BAND + GAP) * SkillData.NODES - GAP
	t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	for b in SkillData.BRANCHES:
		for s in SkillData.NODES:
			var id := SkillData.node_id(b, s)
			var n := SkillNode.create(a.arc, id)
			n.pressed.connect(func() -> void:
				Sound.ui("tap")
				t.sel = id
				t.refresh()
				t.picked.emit(id))
			t._nodes[id] = n
			t.add_child(n)
	t.resized.connect(t._place)
	t.refresh()
	return t


func refresh() -> void:
	for id: String in _nodes:
		var n: SkillNode = _nodes[id]
		var there := SkillData.in_row(arc.nodes, SkillData.step_of(id))
		n.learned = there == id
		n.shut = there != "" and there != id
		n.ready_ = there == "" and Game.node_block(arc, id) == ""
		n.on = id == sel
		n.queue_redraw()
	queue_redraw()


func _band(row: int) -> Rect2:
	return Rect2(0, HEAD + (BAND + GAP) * row, size.x, BAND)


func _cell(id: String) -> Rect2:
	var r := _band(SkillData.step_of(id))
	var w := (r.size.x - TAG - 4.0) / 3.0
	return Rect2(TAG + w * SkillData.branch_of(id) + 2.0, r.position.y + 6.0, w - 4.0, BAND - 11.0)


func _place() -> void:
	for id: String in _nodes:
		var r := _cell(id)
		_nodes[id].position = r.position
		_nodes[id].size = r.size
	queue_redraw()


func _draw() -> void:
	var tree := SkillData.tree(arc.arc)
	var main := Game.character(arc)
	var f := UI.font("head")
	for b in 3:
		var c := _cell(SkillData.node_id(b, 0))
		var hot: bool = tree[b].name == main
		draw_colored_polygon(ArcTile._cut(Rect2(c.position.x, 0, c.size.x, HEAD - 6.0), 8), UI.PLAYER if hot else Color(UI.INK, 0.72))
		var fs := 16
		while f.get_string_size(tree[b].name, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > c.size.x - 10.0 and fs > 11:
			fs -= 1
		var tw := f.get_string_size(tree[b].name, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
		draw_string(f, Vector2(c.position.x + (c.size.x - tw) * 0.5, 20.0), tree[b].name, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, Color.WHITE)
	for row in SkillData.NODES:
		_draw_band(row)
	# Der Weg: von Wahl zu Wahl
	for row in SkillData.NODES - 1:
		var a := SkillData.in_row(arc.nodes, row)
		var b := SkillData.in_row(arc.nodes, row + 1)
		if a == "" or b == "":
			continue
		var p := _cell(a).get_center() + Vector2(0, BAND * 0.3)
		var q := _cell(b).get_center() - Vector2(0, BAND * 0.3)
		draw_line(p, q, UI.INK, 10.0, true)
		draw_line(p, q, UI.PERFECT, 5.0, true)


## Ein Band je Reihe: links steht, ob hier noch etwas zu entscheiden ist
func _draw_band(row: int) -> void:
	var r := _band(row)
	var key := row == SkillData.NODES - 1
	var done := SkillData.in_row(arc.nodes, row) != ""
	var open := not done and range(3).any(func(b: int) -> bool: return Game.node_block(arc, SkillData.node_id(b, row)) == "")
	var locked: bool = arc.level < SkillData.ROW_LEVEL[row]
	draw_colored_polygon(ArcTile._cut(r, 9), UI.PLAYER_SOFT if done else (UI.GOLD_SOFT if open else UI.SUNK))
	if open or key:
		var ring := ArcTile._cut(r.grow(-1.0), 9)
		ring.append(ring[0])
		draw_polyline(ring, UI.GOLD if open else Color(UI.GOLD, 0.55), 2.0, true)
	var c := Vector2(TAG * 0.5 + 1.0, r.get_center().y)
	if done:
		draw_circle(c, 13.0, UI.PLAYER, true, -1, true)
		Glyph.paint(self, &"check", c, 17.0, Color.WHITE)
	elif locked:
		_center("Stufe", c + Vector2(0, -5), 12, UI.MUTED)
		_center(str(SkillData.ROW_LEVEL[row]), c + Vector2(0, 15), 20, UI.MUTED)
	elif key:
		Glyph.paint(self, &"core", c, 26.0, UI.INK if open else UI.LINE_STRONG, UI.PERFECT)
	else:
		draw_circle(c, 14.0, UI.INK, true, -1, true)
		_center("?", c + Vector2(0, 7), 20, UI.PERFECT)


func _center(text: String, p: Vector2, fs: int, col: Color) -> void:
	var f := UI.font("head")
	draw_string(f, p - Vector2(f.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x * 0.5, 0), text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, col)
