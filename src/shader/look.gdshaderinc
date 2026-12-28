// Gemeinsames Licht für alle Modelle: weiche Stufen, kühle Schatten, warmes Licht, heller Rand.
// Gerechnet wird in Bildschirmfarben (sRGB): Der Compatibility-Renderer gibt unbeleuchtete Farben unverändert aus.

const vec3 SUN = vec3(-0.4062, 0.7673, 0.4965);

float hash31(vec3 p) {
	p = fract(p * 0.3183099 + 0.1);
	p *= 17.0;
	return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

// mat: 0 Lack, 1 Metall, 2 Holz, 3 Blatt, 4 Glas, 5 Gummi, 6 Stein, 7 Stoff
vec3 look(vec3 albedo, int mat, vec3 n, vec3 view, float ao, vec3 local, float detail) {
	float nl = dot(n, SUN) * 0.5 + 0.5;
	float tone = smoothstep(0.12, 0.92, nl);
	tone = mix(tone, floor(tone * 3.0 + 0.5) / 3.0, 0.3);
	if (detail > 0.0) {
		if (mat == 2) {
			// Maserung: feine, leicht gewellte Streifen
			float w = sin(local.y * 46.0 + sin(local.x * 11.0 + local.z * 9.0) * 2.1);
			albedo *= 1.0 - smoothstep(0.55, 0.95, w) * 0.13 * detail;
		} else if (mat == 6) {
			albedo *= 1.0 - hash31(floor(local * 9.0)) * 0.10 * detail;
		}
	}
	vec3 shade = albedo * vec3(0.60, 0.63, 0.80);
	vec3 lit = albedo * vec3(1.05, 1.03, 0.98);
	vec3 col = mix(shade, lit, tone);
	col *= mix(0.90, 1.05, n.y * 0.5 + 0.5);
	col *= mix(vec3(0.50, 0.53, 0.68), vec3(1.0), ao);
	float facing = clamp(dot(n, view), 0.0, 1.0);
	float rim = pow(1.0 - facing, 3.0);
	float rim_power = (mat == 3 || mat == 2) ? 0.12 : 0.20;
	col += rim * rim_power * vec3(0.86, 0.93, 1.0) * (0.35 + 0.65 * tone);
	vec3 h = normalize(SUN + view);
	float spec = max(dot(n, h), 0.0);
	if (mat == 1) {
		col += smoothstep(0.90, 0.97, spec) * 0.17;
	} else if (mat == 0 || mat == 4) {
		col += smoothstep(0.95, 0.985, spec) * 0.13;
	}
	return col;
}
