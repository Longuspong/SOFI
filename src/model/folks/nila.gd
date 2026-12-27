extends FolkModel
## Nila – Technikerin am Außenposten, erste Freundin des Monarc. (Name PH)


func _look() -> Dictionary:
	return {skin = Pal.c("c99a74"), cloth = Pal.c("3f9a72", Pal.M.CLOTH), cloth2 = Pal.c("f3e9cf", Pal.M.CLOTH), hair = Pal.LEAF, style = "bun",
		glove = Pal.ORANGE, trim = Pal.ORANGE, tall = 0.96}


func _extra(k: Kit) -> void:
	at(k, &"torso")
	k.push(Vector3(0, 0.22, -0.16))
	k.box(Vector3(0.24, 0.26, 0.12), Pal.BARK, {"c": 0.03})
	k.push(Vector3(0.07, 0.17, 0), Vector3(0.2, 0, -0.3))
	k.box(Vector3(0.035, 0.22, 0.035), Pal.STEEL_MID, {"c": 0.008})
	k.pop()
	k.push(Vector3(-0.06, 0.16, 0), Vector3(0.1, 0, 0.25))
	k.cyl(0.03, 0.03, 0.16, Pal.YELLOW, {"n": 6, "c": 0.0})
	k.pop()
	k.pop()
	at(k, &"head")
	k.push(Vector3(0, 0.205, 0.10), Vector3(-0.35, 0, 0))
	k.box(Vector3(0.20, 0.055, 0.05), Pal.BARK_DARK, {"c": 0.012})
	for s: float in [-1.0, 1.0]:
		k.push(Vector3(s * 0.05, 0, 0.027))
		k.decal(Kit.ngon(0.032, 8), Pal.GLOW_CYAN)
		k.pop()
	k.pop()
