shader_type spatial;
render_mode unshaded, cull_back, depth_draw_never, shadows_disabled;
// Schildblase um eine Figur: Rand kräftig, Mitte fast klar.
uniform vec4 color = vec4(0.5, 0.9, 1.0, 1.0);
uniform float alpha = 1.0;
varying vec3 v_n;
varying vec3 v_v;

void vertex() {
	vec4 w = MODEL_MATRIX * vec4(VERTEX, 1.0);
	v_n = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
	v_v = normalize(CAMERA_POSITION_WORLD - w.xyz);
	POSITION = PROJECTION_MATRIX * (VIEW_MATRIX * w);
}

void fragment() {
	float f = clamp(dot(normalize(v_n), normalize(v_v)), 0.0, 1.0);
	float rim = 1.0 - smoothstep(0.25, 0.75, f);
	ALBEDO = mix(color.rgb, vec3(1.0), rim * 0.35);
	ALPHA = (0.14 + 0.66 * rim) * alpha * color.a;
}
