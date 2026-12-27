class_name ChargerDemo
extends BattleView
## Vorführung in der Werkstatt: Der ARC greift drei Übungsziele an, und man sieht, was sein Charger bewirkt.
## Gerechnet wird mit dem echten Kampf (TestBench), gezeigt mit denselben Zeichen wie im Kampf:
## Jeder Treffer füllt das Sechseck am Ziel, ist es voll, passiert etwas.

## So schnell soll man die erste Auslösung sehen (s). Langsame ARCs laufen dafür etwas schneller.
const FIRST_S := 4.0


static func on_stage(p_cam: Camera3D) -> ChargerDemo:
	var v := ChargerDemo.new()
	v.arena = Arena.rect(TestBench.SIZE.x, TestBench.SIZE.y)
	v.fx = Fx.new()
	v.add_child(v.fx)
	v.cam = p_cam
	v.tier = Kit.NEAR
	v.quiet = true
	return v


## a: ARC aus der Sammlung. el: Charger, auch einer, den man nur ansieht. faction: Material der Ziele
func show_off(a: Dictionary, el: StringName, faction: StringName) -> void:
	var build := a.duplicate()
	build.charger = String(el)
	fx.clear_all()
	_sums.clear()
	start(TestBench.create(Build.compile(a.arc, build), faction))
	actors[0].rig.set_charger(el)
	var first: int = TestBench.measure(a, el, faction).ms
	speed = clampf(first / 1000.0 / FIRST_S, 1.0, 2.2) if first > 0 else 1.0


func _step_battle() -> void:
	TestBench.step(battle)


func _event(e: Dictionary) -> void:
	# Dass ein Ziel nicht umfällt, gehört zum Prüfstand und nicht zum Kampf
	if e.t != &"second_wind":
		super._event(e)


## Die Kamera gehört der Werkstatt
func _place_cam(_k: float) -> void:
	pass
