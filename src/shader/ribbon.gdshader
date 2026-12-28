shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled;
// Schlagspur: Farbe und Deckkraft kommen aus den Ecken.

void fragment() {
	ALBEDO = COLOR.rgb;
	ALPHA = COLOR.a;
}
