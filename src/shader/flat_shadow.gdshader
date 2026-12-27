shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled;
stencil_mode read, write, compare_not_equal, 2;

// Schatten unbewegter Dinge: entlang der Sonne auf ihren Standboden gedrückt. pre = 1: Netz ist schon flach.
uniform vec4 color = vec4(0.12, 0.17, 0.33, 0.22);
uniform float pre = 0.0;
const vec2 SLANT = vec2(0.34, -0.30);

void vertex() {
	vec4 w = MODEL_MATRIX * vec4(VERTEX, 1.0);
	if (pre < 0.5) {
		float g = MODEL_MATRIX[3].y + 0.012;
		w.xz += SLANT * max(0.0, w.y - g);
		w.y = g;
	}
	POSITION = PROJECTION_MATRIX * (VIEW_MATRIX * w);
}

void fragment() {
	ALBEDO = color.rgb;
	ALPHA = color.a;
}
