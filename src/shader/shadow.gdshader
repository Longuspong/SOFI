shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled;
stencil_mode read, write, compare_not_equal, 2;

// Schatten: die Figur, flach auf den Boden gelegt. Der Stempel verhindert doppelte Schwärzung.
uniform vec4 seg[72];
uniform float ground = 0.0;
uniform float strength = 0.24;
const vec2 SLANT = vec2(0.34, -0.30);

void vertex() {
	int s = int(UV.x + 0.5) * 3;
	vec4 p = vec4(VERTEX, 1.0);
	VERTEX = vec3(dot(seg[s], p), dot(seg[s + 1], p), dot(seg[s + 2], p));
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	float h = max(0.0, w.y - ground);
	w.xz += SLANT * h;
	w.y = ground + 0.015;
	POSITION = PROJECTION_MATRIX * (VIEW_MATRIX * vec4(w, 1.0));
}

void fragment() {
	ALBEDO = vec3(0.12, 0.17, 0.33);
	ALPHA = strength;
}
