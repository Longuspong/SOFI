extends FolkModel
## Nadir – Söldner-Person mit Harpunier, Rivalin/Rivale. (Name PH)


func _look() -> Dictionary:
	return {skin = Pal.c("8a8f9c"), cloth = Pal.c("4a3f6e", Pal.M.CLOTH), cloth2 = Pal.c("2b2a3c", Pal.M.CLOTH), hair = Pal.c("3a3358", Pal.M.CLOTH), style = "hood", trim = Pal.c("e0a100"), rogue = true,
		visor = Pal.glow("ffb45a"), mask = Pal.STEEL_DARK, tall = 1.10, shoulder = Pal.c("6a5c9c"), exo = Pal.STEEL_DARK, glove = Pal.BLACK, boot = Pal.BLACK}


func _extra(k: Kit) -> void:
	at(k, &"torso")
	k.push(Vector3(0.05, 0.26, -0.17), Vector3(0, 0, 0.7))
	k.cyl(0.025, 0.025, 0.95, Pal.STEEL_MID, {"n": 6, "c": 0.0})
	k.push(Vector3(0, 0.54, 0))
	k.cyl(0.05, 0.0, 0.16, Pal.c("e0a100"), {"n": 4, "c": 0.0})
	k.pop()
	k.pop()
