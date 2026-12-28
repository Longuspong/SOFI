extends SceneTree
## Profilbilder aus den Modellen: assets/portraits/<id>.png (durchsichtiger Grund).
## godot --path . --rendering-driver opengl3 -s tools/portraits.gd -- [Übersicht.png]
## Nach jeder Änderung an einem Modell neu ausführen (tests/test_assets.gd prüft, dass jedes Bild da ist).

## Kantenlänge je Art: groß genug für die größte Kachel auf dem Handy (ARC-Karte 264, Funkbox 240 Pixel)
const SIZES := {"arc": 256, "drone": 192, "folk": 320}
## Kantenlänge in der Übersicht
const SIZE := 192


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	var jobs: Array = []
	for id: String in ArcData.ids():
		jobs.append(["arc", id])
	for f in DirAccess.get_files_at("res://src/model/drones"):
		if f.ends_with(".gd"):
			jobs.append(["drone", f.get_basename()])
	for f in DirAccess.get_files_at("res://src/model/folks"):
		if f.ends_with(".gd"):
			jobs.append(["folk", f.get_basename()])
	var sheet := Image.create(SIZE * 9, SIZE * ceili(jobs.size() / 9.0), false, Image.FORMAT_RGBA8)
	sheet.fill(Color("dbe7ff"))
	for i in jobs.size():
		var im := await _shot(ModelLibrary.any(jobs[i][0], StringName(jobs[i][1])), jobs[i][0] == "drone", SIZES[jobs[i][0]])
		im.save_png("res://assets/portraits/%s.png" % jobs[i][1])
		im.resize(SIZE, SIZE, Image.INTERPOLATE_LANCZOS)
		sheet.blend_rect(im, Rect2i(0, 0, SIZE, SIZE), Vector2i((i % 9) * SIZE, (i / 9) * SIZE))
	var args := OS.get_cmdline_user_args()
	if not args.is_empty():
		sheet.save_png(args[0])
	print("%d Bilder" % jobs.size())
	quit()


## whole: ganze Figur statt Gesicht (Drohnen)
func _shot(model: ArcModel, whole: bool, size_px: int) -> Image:
	var vp := SubViewport.new()
	vp.size = Vector2i(size_px * 2, size_px * 2)
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	vp.msaa_3d = Viewport.MSAA_8X
	vp.own_world_3d = true
	vp.transparent_bg = true
	root.add_child(vp)
	var rig := Rig.create(model, Kit.NEAR, 3.2, false)
	rig.state.t = 0.5
	rig.state.charge = 0.8
	vp.add_child(rig)
	rig.advance(0.0)
	var p: Dictionary = model.portrait
	if whole:
		var size := maxf(model.height, model.width)
		p = {"at": Vector3(0, model.height * 0.46, 0), "dist": size * 2.35, "yaw": 0.55, "pitch": 0.30}
	var cam := Camera3D.new()
	vp.add_child(cam)
	cam.fov = 28
	var at: Vector3 = p.at
	var dir := Vector3(sin(p.yaw) * cos(p.pitch), sin(p.pitch), cos(p.yaw) * cos(p.pitch))
	cam.position = at + dir * float(p.dist)
	cam.look_at(at)
	for f in 3:
		await process_frame
	await RenderingServer.frame_post_draw
	var im := vp.get_texture().get_image()
	im.convert(Image.FORMAT_RGBA8)
	im.fix_alpha_edges()
	im.resize(size_px, size_px, Image.INTERPOLATE_LANCZOS)
	vp.queue_free()
	return im
