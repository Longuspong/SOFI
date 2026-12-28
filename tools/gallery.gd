extends SceneTree
## Bilder der Modelle zum Prüfen.
## godot --path . --rendering-driver opengl3 -s tools/gallery.gd -- <out.png> <near|fight|both> <id,id,…> [pose]

const CELL := 420


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	var args := OS.get_cmdline_user_args()
	var out: String = args[0]
	var mode: String = args[1]
	var ids: PackedStringArray = args[2].split(",")
	var pose: String = args[3] if args.size() > 3 else "idle"
	var tiers := [Kit.NEAR, Kit.FIGHT] if mode == "both" else ([Kit.NEAR] if mode == "near" else [Kit.FIGHT])
	var cols := mini(ids.size(), 4 if mode != "small" else 7)
	var rows := ceili(float(ids.size()) / cols) * tiers.size()
	var vp := SubViewport.new()
	vp.size = Vector2i(CELL * cols, CELL * rows)
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	vp.msaa_3d = Viewport.MSAA_4X
	vp.own_world_3d = true
	root.add_child(vp)
	var img := Image.create(CELL * cols, CELL * rows, false, Image.FORMAT_RGBA8)
	var i := 0
	for id in ids:
		var model := _model(id)
		for ti in tiers.size():
			var t0 := Time.get_ticks_usec()
			var tris := model.tri_count(tiers[ti])
			var ms := (Time.get_ticks_usec() - t0) / 1000.0
			print("%s %s: %d Dreiecke, %.0f ms, Höhe %.2f" % [id, "nah" if tiers[ti] == Kit.NEAR else "klein", tris, ms, model.height])
			var cell := await _shot(model, tiers[ti], pose, false)
			var row := (i / cols) * tiers.size() + ti
			img.blit_rect(cell, Rect2i(0, 0, CELL, CELL), Vector2i((i % cols) * CELL, row * CELL))
		i += 1
	img.save_png(out)
	quit()


func _model(id: String) -> ArcModel:
	if id.contains("/"):
		var p := id.split("/")
		return ModelLibrary.any(p[0], StringName(p[1]))
	return ModelLibrary.arc(StringName(id))


func _shot(model: ArcModel, tier: int, pose: String, _small: bool) -> Image:
	var vp := SubViewport.new()
	vp.size = Vector2i(CELL, CELL)
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	vp.msaa_3d = Viewport.MSAA_4X
	vp.own_world_3d = true
	root.add_child(vp)
	var env := WorldEnvironment.new()
	env.environment = Environment.new()
	env.environment.background_mode = Environment.BG_COLOR
	env.environment.background_color = Color("e9e4d2") if tier == Kit.NEAR else Color("b9cf9a")
	vp.add_child(env)
	var rig := Rig.create(model, tier, 1.7 if tier == Kit.FIGHT else 1.2)
	vp.add_child(rig)
	_apply_pose(rig, pose)
	var cam := Camera3D.new()
	vp.add_child(cam)
	cam.fov = 28
	if tier == Kit.NEAR:
		var h := model.height
		var target := Vector3(0, h * 0.48, 0)
		var dir := Vector3(sin(0.55) * cos(0.22), sin(0.22), cos(0.55) * cos(0.22))
		cam.position = target + dir * maxf(3.2, h * 2.9)
		cam.look_at(target)
	else:
		# Größe wie im Kampf: Figur etwa 120 px hoch
		cam.projection = Camera3D.PROJECTION_PERSPECTIVE
		cam.fov = 24
		var target := Vector3(0, model.height * 0.45, 0)
		var dir := Vector3(0.24, 0.82, 0.57).normalized()
		cam.position = target + dir * 11.0
		cam.look_at(target)
	for f in 3:
		await process_frame
	await RenderingServer.frame_post_draw
	var im := vp.get_texture().get_image()
	im.convert(Image.FORMAT_RGBA8)
	vp.queue_free()
	return im


func _apply_pose(rig: Rig, pose: String) -> void:
	var s := rig.state
	s.t = 0.4
	match pose:
		"walk":
			s.speed = 1.0
			s.stride = 0.9
		"windup":
			s.windup = 1.0
			s.aiming = 1.0
			s.charge = 0.6
		"fire":
			s.fire = 0.02
			s.aiming = 1.0
			s.charge = 0.8
		"ability":
			s.ability = 0.45
			s.ability_len = 1.0
			s.charge = 1.0
			s.heat = 1.0
		_:
			s.charge = 0.5
	rig.advance(0.0)
