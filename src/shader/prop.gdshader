shader_type spatial;
render_mode unshaded, cull_back, depth_draw_opaque, shadows_disabled;
#include "look.gdshaderinc"

// Unbewegte Dinge (Umgebung, Schiffe, Kisten). sway: Wind für Blätter.
// Was die Spielfigur verdeckt, wird rund um sie herum gerastert durchsichtig.
uniform float detail = 0.0;
uniform float sway = 0.0;
uniform vec3 focus = vec3(0.0, -1000.0, 0.0);
uniform float focus_radius = 0.0;
uniform float charge = 0.0;
uniform vec4 flash = vec4(1.0, 1.0, 1.0, 0.0);
uniform vec2 haze = vec2(0.0, 0.0);  // z-Bereich, in dem die Ferne verblasst (Anfang, Ende)
uniform vec3 c_sky = vec3(0.8, 0.9, 1.0);

varying vec3 v_n;
varying vec3 v_w;
varying vec3 v_local;
varying flat vec4 v_col;

void vertex() {
	v_local = VERTEX;
	v_col = COLOR;
	int id = int(COLOR.a * 32.0);
	vec4 w = MODEL_MATRIX * vec4(VERTEX, 1.0);
	if (sway > 0.0 && id == 3) {
		float k = sin(TIME * 1.3 + w.x * 0.7 + w.z * 0.5) * 0.6 + sin(TIME * 2.1 + w.x * 1.7) * 0.4;
		w.xz += vec2(k, k * 0.6) * sway * clamp(VERTEX.y, 0.0, 3.0) * 0.03;
	}
	v_w = w.xyz;
	v_n = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
	POSITION = PROJECTION_MATRIX * (VIEW_MATRIX * w);
}

void fragment() {
	if (focus_radius > 0.0) {
		vec3 to_cam = normalize(CAMERA_POSITION_WORLD - focus);
		vec3 d = v_w - focus;
		float along = dot(d, to_cam);
		if (along > 0.4) {
			float off = length(d - to_cam * along);
			float hole = 1.0 - smoothstep(focus_radius * 0.55, focus_radius, off);
			vec2 g = floor(mod(FRAGCOORD.xy, 4.0));
			float b = fract((g.x * 2.0 + g.y * 3.0) * 0.25 + g.x * g.y * 0.125 + 0.06);
			if (hole * 0.86 > b) discard;
		}
	}
	int id = int(v_col.a * 32.0);
	vec3 col;
	vec3 view = normalize(CAMERA_POSITION_WORLD - v_w);
	if (id >= 16) {
		int ch = id - 16;
		float on = 1.0;
		if (ch == 2) on = charge;
		else if (ch >= 5) on = smoothstep(float(ch - 5) / 8.0 + 0.02, float(ch - 4) / 8.0, charge);
		col = mix(v_col.rgb * 0.36 + vec3(0.03, 0.04, 0.09), v_col.rgb * 1.04 + 0.08, on);
	} else {
		col = look(v_col.rgb, id, v_n, view, UV.y, v_local, detail);
	}
	if (haze.y != haze.x) {
		col = mix(col, c_sky, clamp((v_w.z - haze.x) / (haze.y - haze.x), 0.0, 1.0) * 0.85);
	}
	col = mix(col, flash.rgb, flash.a);
	ALBEDO = col;
}
