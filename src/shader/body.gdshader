shader_type spatial;
render_mode unshaded, cull_back, depth_draw_opaque, shadows_disabled;
stencil_mode write, compare_always, 1;
#include "look.gdshaderinc"

// Lage der starren Teile: je Segment drei Zeilen einer 3×4-Matrix
uniform vec4 seg[72];
uniform float detail = 0.0;
uniform float eye = 1.0;
uniform float charge = 0.0;
uniform float heat = 0.0;
uniform float alert = 0.0;
uniform vec4 flash = vec4(1.0, 1.0, 1.0, 0.0);
uniform vec4 tint = vec4(1.0, 1.0, 1.0, 0.0);
uniform vec4 charger = vec4(1.0, 1.0, 1.0, 0.0);  // Farbe des Chargers für alle Lichter außer Augen und Warnlicht

varying vec3 v_n;
varying vec3 v_w;
varying vec3 v_local;
varying flat vec4 v_col;

void vertex() {
	int s = int(UV.x + 0.5) * 3;
	vec4 p = vec4(VERTEX, 1.0);
	v_local = VERTEX;
	VERTEX = vec3(dot(seg[s], p), dot(seg[s + 1], p), dot(seg[s + 2], p));
	vec3 n = vec3(dot(seg[s].xyz, NORMAL), dot(seg[s + 1].xyz, NORMAL), dot(seg[s + 2].xyz, NORMAL));
	NORMAL = n;
	v_n = normalize((MODEL_MATRIX * vec4(n, 0.0)).xyz);
	v_w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_col = COLOR;
}

void fragment() {
	int id = int(v_col.a * 32.0);
	vec3 col;
	vec3 view = normalize(CAMERA_POSITION_WORLD - v_w);
	if (id >= 16) {
		int ch = id - 16;
		float on = 1.0;
		vec3 glow = ch == 1 || ch == 4 ? v_col.rgb : mix(v_col.rgb, charger.rgb, charger.a);
		vec3 off = glow * 0.34 + vec3(0.03, 0.04, 0.09);
		if (ch == 1) on = eye;
		else if (ch == 2) on = charge;
		else if (ch == 3) { on = heat; off = vec3(0.27, 0.24, 0.31); }
		else if (ch == 4) on = alert;
		else if (ch >= 5) on = smoothstep(float(ch - 5) / 8.0 + 0.02, float(ch - 4) / 8.0, charge);
		float facing = clamp(dot(v_n, view), 0.0, 1.0);
		col = mix(off, glow * 1.04 + 0.10 * facing, on);
	} else {
		col = look(v_col.rgb, id, v_n, view, UV.y, v_local, detail);
	}
	col = mix(col, col * tint.rgb, tint.a);
	col = mix(col, flash.rgb, flash.a);
	ALBEDO = col;
}
