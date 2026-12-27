class_name Sound
extends RefCounted
## Platzhalter-Schnittstelle, wird mit dem Ton-Baustein gefüllt.


static func ui(_name: String) -> void:
	pass


static func play(_name: String, _pitch := 1.0, _volume := 0.0) -> void:
	pass


static func voice(_who: String) -> void:
	pass


static func music(_name: String) -> void:
	pass


static func volumes(_sound: float, _music: float) -> void:
	pass
