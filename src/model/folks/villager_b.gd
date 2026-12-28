extends FolkModel
## Bewohner mit Kapuze


func _look() -> Dictionary:
	return {skin = Pal.c("a87a58"), cloth = Pal.c("5a86b8", Pal.M.CLOTH), cloth2 = Pal.c("e9dcc0", Pal.M.CLOTH), hair = Pal.c("4a73a5", Pal.M.CLOTH), style = "hood"}
