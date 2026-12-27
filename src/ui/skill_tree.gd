class_name SkillTree
extends Control
## Drei Wesenszüge nebeneinander, je vier Knoten von oben nach unten.

signal picked(id: String)

const HEAD := 46.0
const STEP := 66.0
const NODE_H := 56.0

var arc := {}
var sel := ""
var _nodes := {}


static func create(a: Dictionary, p_sel: String, h_scale := 1.0) -> SkillTree:
	var t := SkillTree.new()
	t.arc = a
	t.sel = p_sel
	t.custom_minimum_size.y = (HEAD + STEP * SkillData.NODES) * h_scale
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
		n.learned = arc.nodes.has(id)
		n.ready_ = not n.learned and Game.node_block(arc, id) == ""
		n.on = id == sel
		n.queue_redraw()
	queue_redraw()


func _col_w() -> float:
	return (size.x - 16.0) / 3.0


func _place() -> void:
	var w := _col_w()
	for id: String in _nodes:
		var n: SkillNode = _nodes[id]
		n.position = Vector2((w + 8.0) * SkillData.branch_of(id) + 3.0, HEAD + STEP * SkillData.step_of(id))
		n.size = Vector2(w - 6.0, NODE_H)
	queue_redraw()


func _draw() -> void:
	var w := _col_w()
	var tree := SkillData.tree(arc.arc)
	var main := Game.character(arc)
	for b in 3:
		var x := (w + 8.0) * b
		var branch: Dictionary = tree[b]
		var count := 0
		for s in 4:
			count += 1 if arc.nodes.has(SkillData.node_id(b, s)) else 0
		var hot: bool = branch.name == main
		draw_colored_polygon(ArcTile._cut(Rect2(x, 0, w, size.y), 9), UI.PLAYER_SOFT if count > 0 else UI.SUNK)
		draw_colored_polygon(ArcTile._cut(Rect2(x, 0, w, HEAD - 10.0), 9), UI.PLAYER if hot else (UI.INK if count > 0 else Color(UI.INK, 0.72)))
		var f := UI.font("head")
		var fs := 16
		while f.get_string_size(branch.name, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > w - 14.0 and fs > 11:
			fs -= 1
		var tw := f.get_string_size(branch.name, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
		draw_string(f, Vector2(x + (w - tw) * 0.5, 24.0), branch.name, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, Color.WHITE)
		# Verbindungen
		var cx := x + 27.0
		for s in 3:
			var y0 := HEAD + STEP * s + NODE_H * 0.5
			var both: bool = arc.nodes.has(SkillData.node_id(b, s)) and arc.nodes.has(SkillData.node_id(b, s + 1))
			var next: bool = arc.nodes.has(SkillData.node_id(b, s))
			draw_line(Vector2(cx, y0), Vector2(cx, y0 + STEP), UI.INK if next else UI.LINE_STRONG, 7.0, true)
			if next:
				draw_line(Vector2(cx, y0), Vector2(cx, y0 + STEP), UI.PLAYER if both else UI.PERFECT, 3.5, true)
