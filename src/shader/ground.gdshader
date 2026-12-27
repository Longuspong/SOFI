shader_type spatial;
render_mode unshaded, cull_back, shadows_disabled;
#include "look.gdshaderinc"

// Boden und Klippen. COLOR: r = 1 für Wand, g = Verschattung am Klippenfuß, b = Zufall je Feld.
// UV2: x = Weg, y = Fleck (zweite Bodenart).
uniform vec3 c_base;
uniform vec3 c_alt;
uniform vec3 c_path;
uniform vec3 c_tint;
uniform vec3 c_cliff;
uniform vec3 c_cliff2;
uniform vec3 c_lip;
uniform vec3 c_sky;
uniform int pattern = 0;
uniform vec4 arena = vec4(0.0);      // Mitte x,z und halbe Breite, halbe Tiefe; 0 = keine Kampffläche
uniform vec2 haze = vec2(0.0, 0.0);  // z-Bereich, in dem die Ferne verblasst (Anfang, Ende)
uniform float dim = 0.0;

varying vec3 v_w;
varying vec3 v_n;
varying flat float v_rand;
varying vec2 v_kind;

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
	v_n = NORMAL;
	v_rand = COLOR.b;
	v_kind = COLOR.rg;
	POSITION = PROJECTION_MATRIX * (VIEW_MATRIX * w);
}

void fragment() {
	vec3 col;
	vec2 p = v_w.xz;
	if (v_kind.x > 0.5) {
		// Klippe: oben ein gezackter Grasrand, darunter Schichten
		float jag = vnoise(vec2(p.x + p.y, p.x - p.y) * 2.6) * 0.16;
		float depth = v_kind.y;
		float band = step(0.5, fract(v_w.y * 1.55 + vnoise(p * 0.9) * 0.35));
		col = mix(c_cliff, c_cliff2, band * 0.75);
		col = mix(col, c_lip, step(depth, 0.15 + jag));
		col = look(col, 6, normalize(v_n), normalize(CAMERA_POSITION_WORLD - v_w), 1.0, v_w, 0.0);
	} else {
		float n = vnoise(p * 0.42);
		float n2 = vnoise(p * 1.7 + 11.0);
		col = mix(c_base, c_alt, smoothstep(0.50, 0.56, n + (n2 - 0.5) * 0.22));
		float t = UV2.y + (n2 - 0.5) * 0.30;
		col = mix(col, c_tint, smoothstep(0.47, 0.53, t));
		float w = UV2.x + (n2 - 0.5) * 0.26;
		vec3 way = mix(c_path, c_path * 0.95, step(0.62, vnoise(p * 2.3 + 5.0)));
		if (pattern == 1) {
			// Schiffsdeck: Platten mit Fugen und Nieten
			vec2 g = fract(p * 0.5);
			float seam = step(g.x, 0.022) + step(g.y, 0.022);
			col = mix(mix(c_base, c_alt, step(0.5, hash21(floor(p * 0.5)))), c_cliff, clamp(seam, 0.0, 1.0) * 0.65);
			vec2 r = abs(fract(p * 0.5) - 0.5);
			col = mix(col, c_cliff, (1.0 - smoothstep(0.018, 0.03, length(r - vec2(0.42)))) * 0.6);
			// Warnstreifen auf Wegen
			float st = step(0.5, fract((p.x + p.y) * 1.1));
			way = mix(c_path, c_tint, 0.0);
			float edge = smoothstep(0.40, 0.42, UV2.x) * (1.0 - smoothstep(0.58, 0.60, UV2.x));
			col = mix(col, way, smoothstep(0.58, 0.60, UV2.x));
			col = mix(col, mix(vec3(0.16, 0.19, 0.28), c_tint, st), edge);
			w = 0.0;
		} else if (pattern == 2) {
			vec2 q = p * 0.72;
			float row = floor(q.y);
			vec2 g = fract(vec2(q.x + mod(row, 2.0) * 0.5, q.y));
			float seam = max(step(g.x, 0.05), step(g.y, 0.06));
			float shade = hash21(vec2(floor(q.x + mod(row, 2.0) * 0.5), row));
			vec3 stone = mix(c_base, c_alt, shade);
			col = mix(mix(stone, c_cliff2, seam * 0.35), c_tint, smoothstep(0.47, 0.53, t));
		}
		float rand_edge = smoothstep(0.40, 0.46, w) * (1.0 - smoothstep(0.46, 0.52, w));
		col = mix(col, way, smoothstep(0.46, 0.50, w));
		col *= 1.0 - rand_edge * 0.10;
		col *= 0.985 + v_rand * 0.03;
		// weicher Schatten am Fuß der Klippen
		col *= mix(vec3(1.0), vec3(0.72, 0.75, 0.86), v_kind.y);
		if (arena.z > 0.0) {
			// Kampffläche: heller, mit klarem Rand und Mittellinie
			vec2 q = abs(p - arena.xy);
			vec2 half_size = arena.zw;
			float cut = 0.9;
			float d = max(max(q.x - half_size.x, q.y - half_size.y), (q.x - half_size.x + q.y - half_size.y + cut) * 0.7071);
			float inside = 1.0 - smoothstep(-0.02, 0.02, d);
			vec3 floor_col = mix(col, c_path, 0.42);
			col = mix(col * 0.97, floor_col, inside);
			float line = 1.0 - smoothstep(0.035, 0.055, abs(d));
			float dash = step(0.32, fract((abs(p.x - arena.x) > half_size.x - 0.5 ? p.y : p.x) * 0.8));
			col = mix(col, vec3(1.0, 0.99, 0.94), line * 0.75 * dash);
			float mid = (1.0 - smoothstep(0.02, 0.035, abs(p.y - arena.y))) * inside * step(0.55, fract(p.x * 1.0));
			col = mix(col, vec3(1.0, 0.99, 0.94), mid * 0.38);
		}
	}
	if (haze.y != haze.x) {
		col = mix(col, c_sky, clamp((v_w.z - haze.x) / (haze.y - haze.x), 0.0, 1.0) * 0.85);
	}
	ALBEDO = mix(col, vec3(0.09, 0.11, 0.18), dim);
}
