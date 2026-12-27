shader_type spatial;
render_mode unshaded, cull_back, shadows_disabled;

// Wasser: ruhige Fläche, heller Saum am Ufer, wandernde Lichtlinien. UV2.x = Uferabstand (0 = Ufer).
uniform vec3 c_water = vec3(0.45, 0.79, 0.85);
uniform vec3 c_deep = vec3(0.33, 0.68, 0.79);
uniform vec3 c_foam = vec3(0.93, 0.99, 0.97);
uniform vec3 c_sky;
uniform vec2 haze = vec2(0.0, 0.0);
varying vec3 v_w;

float hash21(vec2 p) {
	p = fract(p * vec2(123.34, 345.45));
	p += dot(p, p + 34.345);
	return fract(p.x * p.y);
}

float vnoise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);
}

void vertex() {
	vec4 w = MODEL_MATRIX * vec4(VERTEX, 1.0);
	v_w = w.xyz;
	POSITION = PROJECTION_MATRIX * (VIEW_MATRIX * w);
}

void fragment() {
	vec2 p = v_w.xz;
	float d = UV2.x;
	float n = vnoise(p * 1.4 + TIME * 0.25);
	vec3 col = mix(c_water, c_deep, smoothstep(0.42, 0.50, d + (n - 0.5) * 0.12));
	float wave = 0.055 * sin(TIME * 1.2 + p.x * 1.3 + p.y) + (n - 0.5) * 0.10;
	col = mix(c_foam, col, smoothstep(0.10, 0.13, d + wave));
	float ring = 1.0 - smoothstep(0.012, 0.03, abs(d - 0.27 + wave));
	col = mix(col, c_foam, ring * 0.45);
	float spark = smoothstep(0.80, 0.84, vnoise(vec2(p.x * 0.9, p.y * 3.4) + vec2(TIME * 0.12, TIME * 0.35)));
	col = mix(col, c_foam, spark * 0.35 * step(0.3, d));
	if (haze.y != haze.x) {
		col = mix(col, c_sky, clamp((v_w.z - haze.x) / (haze.y - haze.x), 0.0, 1.0) * 0.85);
	}
	ALBEDO = col;
}
