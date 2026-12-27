class_name BiomeData
extends RefCounted
## Landschaften: Farben des Bodens und welche Pflanzen, Steine und Trümmer dort stehen.
## Boden bewusst hell und ruhig, damit Figuren und Effekte herausstechen.

## pattern: 0 Wiese, 1 Schiffsdeck, 2 Steinplatten, 3 Höhle
const INFO := {
	&"wreck": {
		name = "Absturzstelle", base = "c9d08f", alt = "d8d09a", path = "ead7a6", tint = "a8967f", cliff = "b89a78", cliff2 = "9c8067", lip = "a9bd74", sky = "dfe9d6", pattern = 0,
		tall = {&"tree": 3, &"tree_autumn": 2, &"rock_big": 1}, low = {&"bush": 3, &"rock": 2, &"plate_wreck": 2, &"stump": 1}, tiny = {&"grass": 7, &"pebbles": 2, &"flower": 1},
	},
	&"meadow": {
		name = "Lichtung", base = "b5d589", alt = "a5ca7c", path = "ead9a8", tint = "cfe09a", cliff = "bb9c79", cliff2 = "9f8168", lip = "8fbf68", sky = "d6ecd9", pattern = 0,
		tall = {&"tree": 4, &"tree_blossom": 3, &"tree_layer": 1}, low = {&"bush": 4, &"fern": 2, &"rock_moss": 1}, tiny = {&"grass": 6, &"flower": 5},
	},
	&"forest": {
		name = "Wurzelhain", base = "93c07c", alt = "80b170", path = "d3c08f", tint = "a9cf86", cliff = "8f7a65", cliff2 = "76634f", lip = "6fa65e", sky = "bfe0c9", pattern = 0,
		tall = {&"tree_layer": 4, &"tree_fan": 3, &"tree": 2}, low = {&"fern": 4, &"big_leaf": 3, &"shroom": 2, &"rock_moss": 1, &"log": 1}, tiny = {&"grass": 7, &"flower": 1},
	},
	&"field": {
		name = "Schlachtfeld", base = "bcb888", alt = "aba878", path = "d2bd94", tint = "8f8372", cliff = "a48a6f", cliff2 = "86705b", lip = "9ba868", sky = "e4dcc8", pattern = 0,
		tall = {&"tree_autumn": 3, &"rock_big": 2, &"tree": 1}, low = {&"rock": 2, &"stump": 3, &"plate_wreck": 2, &"bush": 1, &"crate": 1}, tiny = {&"grass": 5, &"pebbles": 3},
	},
	&"sun": {
		name = "Sonnenfeld", base = "e6d592", alt = "dcc880", path = "f2ead2", tint = "c7d48c", cliff = "cdbb98", cliff2 = "b09d7c", lip = "d2c070", sky = "f3e8c8", pattern = 0,
		tall = {&"tree_autumn": 4, &"tree_fan": 2, &"pillar": 1}, low = {&"bush": 2, &"wall_ruin": 1, &"rock": 2, &"flower": 2}, tiny = {&"grass": 5, &"flower": 5},
	},
	&"ruins": {
		name = "Hegrakolios", base = "dcd3bb", alt = "d0c6ac", path = "efe7d2", tint = "a9cf86", cliff = "bfb291", cliff2 = "a1957a", lip = "8fbf68", sky = "e6ecd8", pattern = 2,
		tall = {&"tree_blossom": 3, &"tree": 2, &"pillar": 2}, low = {&"bush": 4, &"big_leaf": 1, &"wall_ruin": 1}, tiny = {&"grass": 3, &"flower": 5},
	},
	&"cave": {
		name = "Höhle", base = "7682a3", alt = "6a7596", path = "929cb8", tint = "5f8f95", cliff = "545d7e", cliff2 = "434b69", lip = "8a95b5", sky = "39405e", pattern = 3,
		tall = {&"rock_cave_big": 5, &"crystal": 1}, low = {&"rock_cave": 4, &"crystal": 2, &"shroom": 2, &"crate": 1}, tiny = {&"pebbles_cave": 5},
	},
	&"deck": {
		name = "Frachter", base = "b4bdcd", alt = "a8b2c4", path = "c7cedb", tint = "e8b923", cliff = "6b7790", cliff2 = "56627b", lip = "8e99ae", sky = "2b3348", pattern = 1,
		tall = {&"container": 1}, low = {&"crate": 1}, tiny = {},
	},
}


static func col(biome: StringName, key: String) -> Color:
	return Color(INFO[biome][key])


## Zieht ein Requisit nach Gewicht
static func pick(table: Dictionary, r: float) -> StringName:
	var sum := 0
	for k in table:
		sum += table[k]
	var x := r * sum
	for k in table:
		x -= table[k]
		if x <= 0.0:
			return k
	return table.keys()[0]
