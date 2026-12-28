extends SceneTree
## Probe-Landschaft je Biom. -- <out.png> <biom,…>


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	var args := OS.get_cmdline_user_args()
	var biomes := args[1].split(",")
	var W := 480
	var H := 900
	var img := Image.create(W * biomes.size(), H, false, Image.FORMAT_RGBA8)
	for bi in biomes.size():
		var t0 := Time.get_ticks_usec()
		var m := TerrainMap.create(30, 40, StringName(biomes[bi]), 3)
		m.rim(3.0, 2.0)
		m.hill(Vector2(8, 13), Vector2(4.5, 3.5), 1.0)
		m.hill(Vector2(7, 11), Vector2(2.4, 1.8), 2.0, 0.6)
		m.lake(Vector2(22, 25), Vector2(4.5, 3.5))
		m.river([Vector2(22, 25), Vector2(27, 30), Vector2(30, 31)], 1.2)
		m.road([Vector2(14, 38), Vector2(14, 28), Vector2(17, 20), Vector2(13, 14), Vector2(16, 3)], 1.0)
		m.road([Vector2(14, 28), Vector2(7, 24), Vector2(3, 24)], 0.8)
		m.patch(Vector2(9, 30), Vector2(3, 2.5))
		m.stair(Vector2(12.6, 14.0), Vector2(-1, 0), 2.0, 0)
		var l := Landscape.create(m)
		var t1 := Time.get_ticks_usec()
		l.put(&"beacon", 18, 17, {near = true, block = 0.8})
		l.scatter(5)
		l.flush()
		var t2 := Time.get_ticks_usec()
		m.build_nav()
		var t3 := Time.get_ticks_usec()
		print("%s: Boden %.0f ms, Bewuchs %.0f ms, Wege %.0f ms" % [biomes[bi], (t1 - t0) / 1000.0, (t2 - t1) / 1000.0, (t3 - t2) / 1000.0])
		var vp := SubViewport.new()
		vp.size = Vector2i(W, H)
		vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
		vp.msaa_3d = Viewport.MSAA_4X
		vp.own_world_3d = true
		root.add_child(vp)
		var env := WorldEnvironment.new()
		env.environment = Environment.new()
		env.environment.background_mode = Environment.BG_COLOR
		env.environment.background_color = BiomeData.col(StringName(biomes[bi]), "sky")
		vp.add_child(env)
		vp.add_child(l)
		for f: Array in [[&"folk", &"monarc", Vector2(14.5, 24.0), 2.8], [&"arc", &"kingx", Vector2(15.8, 22.8), 2.6], [&"arc", &"chlora", Vector2(13.2, 22.6), 2.9], [&"arc", &"baobab", Vector2(17.5, 14.5), 0.3]]:
			var model := ModelLibrary.folk(f[1]) if f[0] == &"folk" else ModelLibrary.arc(f[1])
			var rig := Rig.create(model, Kit.NEAR, 1.5)
			var p: Vector2 = f[2]
			var y := m.height_at(p.x, p.y)
			rig.position = Vector3(p.x, y, p.y)
			rig.rotation.y = f[3]
			rig.set_ground(y)
			vp.add_child(rig)
			rig.state.speed = 1.0
			rig.state.stride = 0.8
			rig.advance(0.0)
		var cam := Camera3D.new()
		vp.add_child(cam)
		cam.keep_aspect = Camera3D.KEEP_WIDTH
		cam.fov = 28
		var target := Vector3(14.5, 0, 21.5)
		cam.position = target + Vector3(0, sin(deg_to_rad(52)), cos(deg_to_rad(52))) * 20.0
		cam.look_at(target)
		l.set_haze(10.0, 2.0)
		for i in 3:
			await process_frame
		await RenderingServer.frame_post_draw
		var im := vp.get_texture().get_image()
		im.convert(Image.FORMAT_RGBA8)
		img.blit_rect(im, Rect2i(0, 0, W, H), Vector2i(bi * W, 0))
		vp.queue_free()
	img.save_png(args[0])
	quit()
