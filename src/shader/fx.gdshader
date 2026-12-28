shader_type spatial;
render_mode unshaded, cull_back, shadows_disabled;
// Kleine Effektkörper (Funken, Blitze, Geschosse): kräftige Farbe, heller Kern, auf Wunsch dunkler Rand.
uniform vec4 color = vec4(1.0);
uniform float core = 0.0;     // 0 = nur Farbe, 1 = weißer Kern (Strahlen)
uniform float edge = 0.80;    // wo der Kern beginnt: klein = breiter Kern
uniform float line = 0.0;     // 1 = dunkler Rand, damit ein Geschoss auf jedem Boden zu sehen ist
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
	c = mix(c, vec3(1.0), smoothstep(edge, edge + 0.16, f) * core);
	c = mix(c, v_c.rgb * 0.32, (1.0 - smoothstep(0.30, 0.40, f)) * line);
	ALBEDO = c;
}
