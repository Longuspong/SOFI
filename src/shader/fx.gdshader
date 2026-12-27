shader_type spatial;
render_mode unshaded, cull_back, shadows_disabled;
// Kleine Effektkörper (Funken, Blitze, Geschosse): kräftige Farbe, heller Kern.
uniform vec4 color = vec4(1.0);
uniform float core = 0.0;     // 0 = nur Farbe, 1 = weißer Kern (Strahlen)
uniform bool instanced = false;
varying vec3 v_n;
varying vec3 v_v;
varying vec4 v_c;

void vertex() {
	vec4 w = MODEL_MATRIX * vec4(VERTEX, 1.0);
	v_n = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
	v_v = normalize(CAMERA_POSITION_WORLD - w.xyz);
	v_c = instanced ? COLOR : color;
	POSITION = PROJECTION_MATRIX * (VIEW_MATRIX * w);
}

void fragment() {
	float f = clamp(dot(normalize(v_n), normalize(v_v)), 0.0, 1.0);
	vec3 c = v_c.rgb;
	c = mix(c * 0.86, c, step(0.45, f));
	c = mix(c, vec3(1.0), smoothstep(0.55, 0.75, f) * core);
	ALBEDO = c;
}
