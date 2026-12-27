extends FolkModel
## Kapitän Rusk – Pirat mit Schrottkutter, Rivale. (Name PH)


func _look() -> Dictionary:
	return {skin = Pal.c("d0a07c"), cloth = Pal.c("a8443c", Pal.M.CLOTH), cloth2 = Pal.c("3c3a4c", Pal.M.CLOTH), hair = Pal.c("3a3444", Pal.M.CLOTH), style = "hat", trim = Pal.YELLOW, rogue = true,
		beard = Pal.c("7a4a34"), wide = 1.22, tall = 1.02, shoulder = Pal.STEEL_DARK, exo = Pal.STEEL_MID, glove = Pal.GRAPHITE}


func _extra(k: Kit) -> void:
	at(k, &"foreR")
	k.push(Vector3(0, -0.24, 0.0))
	k.tube([Vector3.ZERO, Vector3(0, -0.10, 0.0), Vector3(0, -0.15, 0.07), Vector3(0, -0.09, 0.12)], [0.022, 0.02, 0.018, 0.004], [Pal.STEEL], {"n": 5})
	k.pop()
