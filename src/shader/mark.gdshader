shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled;
// Zeichen auf dem Boden: Wirkfläche, Welle, Kegel, Linie, Fußring. Netz: Quadrat −1 … 1 in xz.
uniform vec4 color = vec4(1.0);
uniform int kind = 0;        // 0 Ring, 1 gefüllte Fläche, 2 Kegel, 3 Linie, 4 Fußring mit Kerbe und Ladung, 5 Platz (gestrichelt)
uniform float radius = 1.0;  // in Feldern, für gleichmäßige Strichstärke
uniform float thick = 0.07;
uniform float fill = 0.0;
uniform float alpha = 1.0;
uniform float angle = 1.57;
uniform float grow = 1.0;
// Fußring: Blickrichtung, Ladung der Fähigkeit (−1 = hat keine) und Leuchten, wenn sie gleich zündet
uniform float yaw = 0.0;
uniform float charge = -1.0;
uniform float glow = 0.0;
varying vec2 v_p;

void vertex() {
	v_p = VERTEX.xz;
}

void fragment() {
	float d = length(v_p) * radius;
	float a = 0.0;
	float aa = fwidth(d) * 1.2;
	vec3 col = color.rgb;
	if (kind == 0 || kind == 1) {
		float r = radius * grow;
		float ring = smoothstep(r - thick - aa, r - thick, d) * (1.0 - smoothstep(r - aa, r, d));
		float body = 1.0 - smoothstep(r - aa, r, d);
		a = max(ring, body * fill);
	} else if (kind == 2) {
		float an = abs(atan(v_p.x, v_p.y));
		float r = radius * grow;
		float side = (angle * 0.5 - an) * d;
		float body = (1.0 - smoothstep(r - aa, r, d)) * smoothstep(0.0, aa, side);
		float rim = max(smoothstep(r - thick - aa, r - thick, d), 1.0 - smoothstep(thick, thick + aa, side));
		a = body * max(fill, rim);
	} else if (kind == 3) {
		float e = 1.0 - abs(v_p.x);
		a = max(fill, 1.0 - smoothstep(0.12, 0.2, e)) * step(0.0, e);
	} else if (kind == 4) {
		// Das Quadrat ist 1,45-mal so groß wie der Ring, damit Kerbe und Ladebogen Platz haben
		d *= 1.45;
		aa *= 1.45;
		float an = atan(v_p.x, v_p.y);
		float turn = abs(mod(an - yaw + 3.14159265, 6.2831853) - 3.14159265);
		float ring = smoothstep(radius - thick - aa, radius - thick, d) * (1.0 - smoothstep(radius - aa, radius, d));
		float nose = 1.0 - smoothstep(0.0, aa, d - radius - 0.16 * (1.0 - turn / 0.42));
		nose *= smoothstep(radius - 0.02 - aa, radius - 0.02, d) * step(turn, 0.42);
		a = max(max(ring, nose), (1.0 - smoothstep(radius - aa, radius, d)) * fill);
		a = max(a, glow * 0.45 * (1.0 - smoothstep(radius - aa, radius, d)));
		col = mix(col, vec3(1.0, 0.86, 0.28), glow * 0.85);
		if (charge >= 0.0) {
			// Ladebogen vorn um den Ring, von links nach rechts
			float in_r = radius + 0.035;
			float out_r = radius + 0.145;
			float band = smoothstep(in_r - aa, in_r, d) * (1.0 - smoothstep(out_r, out_r + aa, d));
			float span = 1.75;
			band *= step(abs(an), span);
			float f = (an + span) / (2.0 * span);
			float full = step(f, charge);
			vec3 c2 = mix(vec3(0.10, 0.13, 0.24), mix(vec3(0.99, 0.80, 0.20), vec3(1.0, 0.96, 0.62), glow), full);
			float a2 = band * mix(0.62, 1.0, full);
			col = mix(col, c2, step(0.02, a2));
			a = max(a, a2);
		}
	} else {
		float an = atan(v_p.x, v_p.y);
		float ring = smoothstep(radius - thick - aa, radius - thick, d) * (1.0 - smoothstep(radius - aa, radius, d));
		a = max(ring * step(0.38, fract(an * 1.9098 + TIME * 0.25)), (1.0 - smoothstep(radius - aa, radius, d)) * fill);
	}
	ALBEDO = col;
	ALPHA = a * color.a * alpha;
}
