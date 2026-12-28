extends SceneTree
## Requisiten auf einem Blatt, aus Spielsicht.
## godot --path . --rendering-driver opengl3 -s tools/prop_sheet.gd -- <out.png> <name[:v],…> [Breite in Feldern] [nah]


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	var args := OS.get_cmdline_user_args()
	var out: String = args[0]
	var ids := args[1].split(",")
	var step := float(args[2]) if args.size() > 2 else 2.4
	var near := args.size() > 3 and args[3] == "nah"
	var cols := 6
	var rows := ceili(float(ids.size()) / cols)
	var vp := SubViewport.new()
	vp.size = Vector2i(1500, 300 * rows)
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	vp.msaa_3d = Viewport.MSAA_4X
	vp.own_world_3d = true
	root.add_child(vp)
	var env := WorldEnvironment.new()
	env.environment = Environment.new()
	env.environment.background_mode = Environment.BG_COLOR
	env.environment.background_color = Color("b9cf9a")
	vp.add_child(env)
	var mat := ShaderMaterial.new()
	mat.shader = load("res://src/shader/prop.gdshader")
	mat.set_shader_parameter("charge", 1.0)
	mat.set_shader_parameter("detail", 1.0 if near else 0.0)
	for i in ids.size():
		var p := ids[i].split(":")
		var t0 := Time.get_ticks_usec()
		var m := Props.mesh(StringName(p[0]), int(p[1]) if p.size() > 1 else 0, near)
		print("%s: %d Dreiecke, %.0f ms" % [ids[i], m.surface_get_array_len(0) / 3, (Time.get_ticks_usec() - t0) / 1000.0])
		var mi := MeshInstance3D.new()
		mi.mesh = m
		mi.material_override = mat
		mi.position = Vector3((i % cols - (cols - 1) / 2.0) * step, 0, (i / cols) * step * 1.25)
		vp.add_child(mi)
	var cam := Camera3D.new()
	vp.add_child(cam)
	cam.projection = Camera3D.PROJECTION_ORTHOGONAL
	cam.size = step * 1.2 * rows
	cam.keep_aspect = Camera3D.KEEP_HEIGHT
	var target := Vector3(0, step * 0.2, (rows - 1) * step * 1.25 / 2.0)
	cam.position = target + Vector3(0.0, 0.82, 0.62).normalized() * 40.0
	cam.look_at(target)
	for f in 3:
		await process_frame
	await RenderingServer.frame_post_draw
	vp.get_texture().get_image().save_png(out)
	quit()
