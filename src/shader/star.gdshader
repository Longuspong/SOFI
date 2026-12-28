shader_type spatial;
render_mode unshaded, cull_disabled, depth_test_disabled, depth_draw_never, shadows_disabled;
// Mündungsfeuer und Einschlag: Stern, der immer vor den Figuren liegt. UV.x = Abstand zur Mitte.
uniform vec4 color = vec4(1.0);

void fragment() {
	float d = UV.x;
	vec3 c = mix(vec3(1.0), color.rgb, smoothstep(0.30, 0.44, d));
	ALBEDO = mix(c, color.rgb * 0.45, smoothstep(0.86, 0.90, d));
	ALPHA = 1.0;
}
