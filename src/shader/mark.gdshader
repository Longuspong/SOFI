shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled;
// Zeichen auf dem Boden: Wirkfläche, Welle, Fußring, Platz. Netz: Quadrat −1 … 1 in xz.
uniform vec4 color = vec4(1.0);
uniform int kind = 0;        // 0 Ring, 1 gefüllte Fläche, 4 Fußring mit Kerbe, 5 Platz (gestrichelt)
uniform float radius = 1.0;  // in Feldern, für gleichmäßige Strichstärke
uniform float thick = 0.07;
uniform float fill = 0.0;
uniform float alpha = 1.0;
uniform float grow = 1.0;
// Fußring: Blickrichtung
uniform float yaw = 0.0;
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
	} else if (kind == 4) {
		// Das Quadrat ist 1,45-mal so groß wie der Ring, damit die Kerbe Platz hat
		d *= 1.45;
		aa *= 1.45;
		float an = atan(v_p.x, v_p.y);
		float turn = abs(mod(an - yaw + 3.14159265, 6.2831853) - 3.14159265);
		float ring = smoothstep(radius - thick - aa, radius - thick, d) * (1.0 - smoothstep(radius - aa, radius, d));
		float nose = 1.0 - smoothstep(0.0, aa, d - radius - 0.16 * (1.0 - turn / 0.42));
		nose *= smoothstep(radius - 0.02 - aa, radius - 0.02, d) * step(turn, 0.42);
		a = max(max(ring, nose), (1.0 - smoothstep(radius - aa, radius, d)) * fill);
	} else {
		float an = atan(v_p.x, v_p.y);
		float ring = smoothstep(radius - thick - aa, radius - thick, d) * (1.0 - smoothstep(radius - aa, radius, d));
		a = max(ring * step(0.38, fract(an * 1.9098 + TIME * 0.25)), (1.0 - smoothstep(radius - aa, radius, d)) * fill);
	}
	ALBEDO = col;
	ALPHA = a * color.a * alpha;
}
