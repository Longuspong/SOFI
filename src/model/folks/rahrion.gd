extends FolkModel
## Rahrion – Oberhaupt der Solaris: groß, lange Robe, Geweih aus goldenen Ästen.


func _look() -> Dictionary:
	return {skin = Pal.c("9fbf9a"), cloth = Pal.c("2f6f56", Pal.M.CLOTH), cloth2 = Pal.c("f0d58a", Pal.M.CLOTH), hair = Pal.c("d9ead0", Pal.M.LEAF), style = "crown", skirt = "long",
		eye = Pal.glow("e8ffb0"), tall = 1.16, leaf_shoulders = true, brow = Pal.c("d9ead0")}


func _extra(k: Kit) -> void:
	at(k, &"foreR")
	k.push(Vector3(0, -0.20, 0.03))
	k.cyl(0.022, 0.022, 1.25, Pal.WOOD, {"n": 6, "c": 0.0})
	k.push(Vector3(0, 0.66, 0))
	k.torus(0.09, 0.022, Pal.GOLD, {"n": 10, "m": 4})
	k.ball(Vector3.ONE * 0.05, Pal.glow("a6f27c"), {"n": 7, "m": 5})
	k.pop()
	k.pop()
