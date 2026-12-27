extends SceneTree
## App-Symbol aus dem Kingx-Modell: ein großes Gesicht, das auch in Daumennagelgröße sofort zu erkennen ist.
## godot --path . --rendering-driver opengl3 -s tools/icon.gd   (schreibt assets/icon.png und tools/export/*.png)

const BIG := 1024


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	var fg := await _head()
	var bg := _ground()
	var full := bg.duplicate()
	full.blend_rect(fg, Rect2i(0, 0, BIG, BIG), Vector2i.ZERO)
	_out(full, 512, "res://assets/icon.png")
	for n: int in [512, 192, 180, 32]:
		_out(full, n, "res://tools/export/icon-%d.png" % n)
	# Android schneidet die Ränder ab: Motiv auf zwei Drittel
	var small := fg.duplicate()
	small.resize(int(BIG * 0.74), int(BIG * 0.74), Image.INTERPOLATE_LANCZOS)
	var pad := Image.create(BIG, BIG, false, Image.FORMAT_RGBA8)
	pad.blit_rect(small, Rect2i(Vector2i.ZERO, small.get_size()), Vector2i.ONE * int(BIG * 0.13))
	_out(pad, 432, "res://tools/export/icon-fg.png")
	_out(bg, 432, "res://tools/export/icon-bg.png")
	quit()


static func _out(im: Image, n: int, path: String) -> void:
	var c := im.duplicate()
	c.resize(n, n, Image.INTERPOLATE_LANCZOS)
	c.save_png(path)


## Blaue Strahlen, damit sich Orange und Weiß abheben
static func _ground() -> Image:
	var im := Image.create(BIG, BIG, false, Image.FORMAT_RGBA8)
	var mid := Vector2(BIG * 0.5, BIG * 0.56)
	for y in BIG:
		for x in BIG:
			var d := Vector2(x, y) - mid
			var a := fposmod(atan2(d.y, d.x) / TAU * 12.0 + 0.25, 1.0)
			var c := Color("2f6fe6") if a < 0.5 else Color("4a8dff")
			im.set_pixel(x, y, c.lerp(Color("1b3fa8"), clampf((d.length() / BIG - 0.30) * 1.1, 0.0, 0.75)))
	return im


func _head() -> Image:
	var vp := SubViewport.new()
	vp.size = Vector2i(BIG, BIG)
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	vp.msaa_3d = Viewport.MSAA_8X
	vp.own_world_3d = true
	vp.transparent_bg = true
	root.add_child(vp)
	var model := ModelLibrary.arc(&"kingx")
	var rig := Rig.create(model, Kit.NEAR, 14.0, false)
	rig.state.t = 0.5
	rig.state.charge = 0.8
	vp.add_child(rig)
	rig.advance(0.0)
	var p: Dictionary = model.portrait
	var cam := Camera3D.new()
	vp.add_child(cam)
	cam.fov = 28
	var at: Vector3 = p.at + Vector3(0.02, 0.16, 0)
	var yaw := 0.36
	var pitch := 0.10
	cam.look_at_from_position(at + Vector3(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)) * float(p.dist) * 0.60, at)
	for f in 3:
		await process_frame
	await RenderingServer.frame_post_draw
	var im := vp.get_texture().get_image()
	im.convert(Image.FORMAT_RGBA8)
	im.fix_alpha_edges()
	vp.queue_free()
	return im
