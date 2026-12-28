shader_type spatial;
render_mode unshaded, cull_front, depth_draw_never, shadows_disabled;
stencil_mode read, compare_not_equal, 1;

// Dünner Umriss nur um die ganze Figur (nicht um jedes Teil)
uniform vec4 seg[72];
uniform float width = 1.7;
uniform vec4 color = vec4(0.10, 0.14, 0.25, 1.0);

void vertex() {
	int s = int(UV.x + 0.5) * 3;
	vec4 p = vec4(VERTEX, 1.0);
	VERTEX = vec3(dot(seg[s], p), dot(seg[s + 1], p), dot(seg[s + 2], p));
	vec3 sn = CUSTOM0.xyz;
	vec3 n = vec3(dot(seg[s].xyz, sn), dot(seg[s + 1].xyz, sn), dot(seg[s + 2].xyz, sn));
	vec4 clip = PROJECTION_MATRIX * (MODELVIEW_MATRIX * vec4(VERTEX, 1.0));
	vec2 d = (PROJECTION_MATRIX * (MODELVIEW_MATRIX * vec4(n, 0.0))).xy;
	d.x *= VIEWPORT_SIZE.x / VIEWPORT_SIZE.y;
	float l = length(d);
	if (l > 0.0001) {
		d /= l;
		d.x *= VIEWPORT_SIZE.y / VIEWPORT_SIZE.x;
		clip.xy += d * width * 2.0 / 1170.0 * clip.w;
	}
	POSITION = clip;
}

void fragment() {
	ALBEDO = color.rgb;
	ALPHA = color.a;
}
