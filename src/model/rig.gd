class_name Rig
extends MeshInstance3D
## Eine bewegte Figur: ein Netz, dessen starre Teile der Shader an ihre Plätze setzt.

const BODY: Shader = preload("res://src/shader/body.gdshader")
const OUTLINE: Shader = preload("res://src/shader/outline.gdshader")
const SHADOW: Shader = preload("res://src/shader/shadow.gdshader")

var model: ArcModel
var state := RigState.new()
var tier := Kit.FIGHT
## Abweichung von der Ruhelage je Segment
var pos := PackedVector3Array()
var rot := PackedVector3Array()
var scl := PackedVector3Array()
var world: Array[Transform3D] = []

var _rows := PackedVector4Array()
var _body: ShaderMaterial
var _outline: ShaderMaterial
var _shadow: ShaderMaterial
var _blink := 2.0
var _flash := 0.0
var _flash_color := Color.WHITE
## Goldenes Leuchten, solange die Figur ihre Fähigkeit ansagt (0 … 1)
var glow := 0.0


static func create(p_model: ArcModel, p_tier := Kit.FIGHT, outline := 1.7, shadow := true) -> Rig:
	var r := Rig.new()
	r.model = p_model
	r.tier = p_tier
	r.mesh = p_model.mesh(p_tier)
	r.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	r.state.t = randf() * 20.0
	r._blink = 1.0 + randf() * 4.0
	var n := p_model.parents.size()
	r.pos.resize(n)
	r.rot.resize(n)
	r.scl.resize(n)
	r.world.resize(n)
	r._rows.resize(ArcModel.MAX_SEGMENTS * 3)
	r._body = ShaderMaterial.new()
	r._body.shader = BODY
	r._body.set_shader_parameter("detail", 1.0 if p_tier == Kit.NEAR else 0.0)
	var tail := r._body
	if outline > 0.0:
		r._outline = ShaderMaterial.new()
		r._outline.shader = OUTLINE
		r._outline.set_shader_parameter("width", outline)
		tail.next_pass = r._outline
		tail = r._outline
	if shadow:
		r._shadow = ShaderMaterial.new()
		r._shadow.shader = SHADOW
		r._shadow.render_priority = -1
		tail.next_pass = r._shadow
	r.material_override = r._body
	r.advance(0.0)
	return r


func seg(name: StringName) -> int:
	return model.index[name]


func turn_seg(name: StringName, euler: Vector3) -> void:
	rot[model.index[name]] = euler


func move_seg(name: StringName, offset: Vector3) -> void:
	pos[model.index[name]] = offset


func scale_seg(name: StringName, s: Vector3) -> void:
	scl[model.index[name]] = s


## Rechnet die Haltung für dieses Bild aus und schickt sie an den Shader.
func advance(dt: float) -> void:
	state.dt = dt
	state.t += dt
	state.fire += dt
	state.hurt += dt
	state.ability += dt
	state.joy += dt
	if state.dead >= 0.0:
		state.dead += dt
	pos.fill(Vector3.ZERO)
	rot.fill(Vector3.ZERO)
	scl.fill(Vector3.ONE)
	model._pose(self, state)
	_common_pose()
	var parents := model.parents
	var origins := model.origins
	var angles := model.angles
	for i in parents.size():
		var b := angles[i] * Basis.from_euler(rot[i])
		if scl[i] != Vector3.ONE:
			b = b.scaled_local(scl[i])
		var tr := Transform3D(b, origins[i] + pos[i])
		var p := parents[i]
		if p >= 0:
			tr = world[p] * tr
		world[i] = tr
		_rows[i * 3] = Vector4(tr.basis.x.x, tr.basis.y.x, tr.basis.z.x, tr.origin.x)
		_rows[i * 3 + 1] = Vector4(tr.basis.x.y, tr.basis.y.y, tr.basis.z.y, tr.origin.y)
		_rows[i * 3 + 2] = Vector4(tr.basis.x.z, tr.basis.y.z, tr.basis.z.z, tr.origin.z)
	_body.set_shader_parameter("seg", _rows)
	if _outline:
		_outline.set_shader_parameter("seg", _rows)
	if _shadow:
		_shadow.set_shader_parameter("seg", _rows)
	_blink -= dt
	if _blink < -0.13:
		_blink = 1.8 + randf() * 4.5
	var eye := 0.12 if _blink < 0.0 else 1.0
	if state.dead >= 0.0:
		eye = 0.0
	elif state.stun > 0.3:
		eye = 0.35 + 0.3 * sin(state.t * 22.0)
	_body.set_shader_parameter("eye", eye)
	_body.set_shader_parameter("charge", state.charge if state.dead < 0.0 else 0.0)
	_body.set_shader_parameter("heat", state.heat)
	_body.set_shader_parameter("alert", 0.5 + 0.5 * sin(state.t * 6.0) if state.dead < 0.0 else 0.0)
	_flash = maxf(0.0, _flash - dt * 6.0)
	if glow > 0.0 and _flash < glow:
		_body.set_shader_parameter("flash", Color(1.0, 0.86, 0.30, glow * (0.34 + 0.16 * sin(state.t * 22.0))))
	else:
		_body.set_shader_parameter("flash", Color(_flash_color.r, _flash_color.g, _flash_color.b, _flash * 0.75))


## Was für alle gilt: Treffer lässt zucken, Freude lässt hüpfen, Ausfall lässt umkippen.
func _common_pose() -> void:
	var s := state
	if s.dead >= 0.0:
		var k := clampf(s.dead / 0.55, 0.0, 1.0)
		var e := 1.0 - (1.0 - k) * (1.0 - k)
		rot[0] += Vector3(0.0, e * 0.4, e * 1.25)
		pos[0] += Vector3(0.0, 0.10 * sin(k * PI) + 0.10 * e, 0.0)
		return
	if model.kick > 0.0:
		# Rückstoß: Die ganze Figur ruckt beim Schuss nach hinten
		var k := s.recoil(9.0) * model.kick
		pos[0].z -= k
		rot[0].x -= k * 0.8
	if s.hurt < 0.24:
		# Treffer drücken weg vom Angreifer
		var k := sin(sqrt(s.hurt / 0.24) * PI) * s.hurt_size
		var d := Vector3(sin(s.hurt_dir), 0.0, cos(s.hurt_dir))
		pos[0] += d * 0.09 * k
		rot[0] += Vector3(d.z * 0.17 * k, 0.0, -d.x * 0.17 * k)
		scl[0] *= Vector3(1.0 + 0.04 * k, 1.0 - 0.05 * k, 1.0 + 0.04 * k)
	if s.joy < 1.1:
		var k := s.joy / 1.1
		var hop := absf(sin(k * TAU))
		pos[0].y += hop * 0.28
		rot[0].y += sin(k * TAU) * 0.35
		scl[0] *= Vector3(1.0 - 0.07 * hop, 1.0 + 0.10 * hop, 1.0 - 0.07 * hop)


func flash(color: Color, amount := 1.0) -> void:
	_flash_color = color
	_flash = amount


func set_ground(y: float) -> void:
	if _shadow:
		_shadow.set_shader_parameter("ground", y)


func set_shadow_strength(v: float) -> void:
	if _shadow:
		_shadow.set_shader_parameter("strength", v)


func set_tint(color: Color, amount: float) -> void:
	_body.set_shader_parameter("tint", Color(color.r, color.g, color.b, amount))


## Charger eingesetzt: Alle Lichter außer den Augen leuchten in der Farbe des Elements. "" = eigene Farben.
func set_charger(el: StringName) -> void:
	var c := ElementData.color(el).lightened(0.18) if el != &"" else Color.WHITE
	_body.set_shader_parameter("charger", Color(c.r, c.g, c.b, 0.0 if el == &"" else 1.0))


func set_outline(color: Color, width := 1.7) -> void:
	if _outline:
		_outline.set_shader_parameter("color", color)
		_outline.set_shader_parameter("width", width)


## Punkt eines Segments in Weltkoordinaten
func seg_point(name: StringName, local := Vector3.ZERO) -> Vector3:
	return global_transform * (world[model.index[name]] * local)


func muzzle_point() -> Vector3:
	return seg_point(model.muzzle[0], model.muzzle[1])
