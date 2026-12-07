/* ============================================================
   Spiel (Review B3): „starres Skinning“ für die Kampfstufe.
   Ein ARC besteht aus vielen starren Segmenten, jedes mit Körper, Umriss, Linien und Schatten
   (71–191 Zeichenaufrufe je ARC). Hier werden alle diese Teile je Material zu EINER Geometrie
   zusammengefügt. Jede Ecke merkt sich im Attribut `segi`, zu welchem Teil sie gehört; die
   Matrizen der Teile stehen in einer kleinen Float-Textur (4 Pixel je Matrix), die jedes Bild
   neu geschrieben wird. Der Shader setzt die Teile damit wieder an ihre Stelle.
   - Die Teile bleiben als unsichtbare Objekte bestehen: ArcRig bewegt sie wie bisher (Pose, IK,
     Kolben), Sichtbarkeit von Gruppen (z. B. Tendrils Haken) wird je Teil übernommen.
   - Positionen bleiben lokal, deshalb rechnen die Werkstoff-Muster (vL = position) wie bisher.
   - Leuchten (eigene, wechselnde Farben) und Zusatzobjekte bleiben einzelne Meshes.
   Ergebnis: ca. 4–5 Aufrufe für Körper, Umriss, Linien und Schatten je ARC, plus Leuchten.
   ============================================================ */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { outlineMat, shadowMat } from './kit.js';

const SEG_GLSL = `uniform highp sampler2D uSeg; in float segi;
mat4 segMat(){ int i = int(segi + .5) * 5; return mat4(texelFetch(uSeg, ivec2(i, 0), 0), texelFetch(uSeg, ivec2(i + 1, 0), 0), texelFetch(uSeg, ivec2(i + 2, 0), 0), texelFetch(uSeg, ivec2(i + 3, 0), 0)); }
`;

/** Shader-Variante: modelMatrix wird im Hauptprogramm durch modelMatrix × Segment-Matrix ersetzt. */
function skinned(m, tex) {
  const vs = m.vertexShader;
  const at = vs.indexOf('void main(){');
  if (at < 0) throw new Error('skin: unbekannter Shader');
  const head = vs.slice(0, at), body = vs.slice(at + 'void main(){'.length);
  const vertexShader = head + SEG_GLSL + 'void main(){ mat4 MM = modelMatrix * segMat();' + body.replace(/modelMatrix/g, 'MM');
  return new THREE.RawShaderMaterial({
    glslVersion: m.glslVersion, side: m.side, transparent: m.transparent, depthWrite: m.depthWrite, depthTest: m.depthTest,
    polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits,
    uniforms: { ...m.uniforms, uSeg: { value: tex } }, // gleiche Uniform-Objekte wie das Original (Licht, Aufhellen, Breite)
    vertexShader, fragmentShader: m.fragmentShader,
  });
}

function roleOf(mesh) {
  const m = mesh.material;
  if (m === outlineMat) return 'outline';
  if (m === shadowMat) return 'shadow';
  if (mesh.geometry.getAttribute('pB')) return 'line';
  if (m.isRawShaderMaterial && m.vertexShader.includes('vL=position;')) return 'body';
  if (m.isMeshBasicMaterial && !m.transparent && !m.map) return 'glow'; // Leuchten: Farbe je Teil aus der Textur
  return null;
}

const ORDER = { shadow: 0, outline: 1, body: 2, glow: 2, line: 3 };

/**
 * Bodenschatten im Kampf. Bisher lagen die Silhouetten-Schatten 3 mm über dem Arenaboden und wurden von ihm
 * übermalt, waren im Spiel also nie zu sehen. `false` behält diesen Look (und spart einen Aufruf je ARC);
 * `true` zeichnet sie nach dem Boden, dann sind sie sichtbar. Entscheidung des Nutzers steht aus.
 */
export const skinOptions = { shadows: false };

export class RigSkin {
  /** @param sources Wurzeln, deren Meshes zusammengefasst werden (Modell, Kolben) @param parent Gruppe ohne eigene Transformation in Weltkoordinaten */
  constructor(sources, parent) {
    this.segs = []; // { obj, own } – obj: Objekt, dessen Weltmatrix gilt; Sichtbarkeit ab obj.parent bzw. obj
    this.meshes = [];
    this.originals = [];
    const segIndex = new Map();
    const groups = new Map(); // Schlüssel: Rolle + Material
    for (const src of sources) src.updateMatrixWorld(true);
    for (const src of sources) src.traverse((o) => {
      if (!o.isMesh || !o.visible) return;
      const role = roleOf(o);
      if (!role) return;
      if (role === 'shadow' && !skinOptions.shadows) { o.visible = false; return; }
      // Meshes ohne eigene Transformation teilen sich die Matrix ihres Elternteils (Körper, Umriss, Schatten eines Segments)
      const own = !o.matrix.equals(IDENTITY);
      const key = own ? o : o.parent;
      let si = segIndex.get(key);
      if (si === undefined) { si = this.segs.length; segIndex.set(key, si); this.segs.push({ obj: key, own, glow: null }); }
      if (role === 'glow') this.segs[si].glow = o.material; // Farbe ändert sich (Puls-Leuchten), wird je Bild übernommen
      const gk = role === 'glow' ? 'glow' : role + ':' + o.material.uuid;
      let g = groups.get(gk);
      if (!g) { g = { role, mat: o.material, list: [] }; groups.set(gk, g); }
      const geo = o.geometry.clone();
      for (const name of Object.keys(geo.attributes)) if (!NEEDED[role].includes(name)) geo.deleteAttribute(name);
      const n = geo.getAttribute('position').count;
      geo.setAttribute('segi', new THREE.Float32BufferAttribute(new Float32Array(n).fill(si), 1));
      g.list.push(geo);
      this.originals.push(o);
    });
    const w = Math.max(1, this.segs.length * 5);
    this.data = new Float32Array(w * 4);
    this.tex = new THREE.DataTexture(this.data, w, 1, THREE.RGBAFormat, THREE.FloatType);
    this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter;
    this.tex.generateMipmaps = false;
    for (const g of groups.values()) {
      const geo = mergeGeometries(g.list, false);
      for (const x of g.list) x.dispose();
      if (!geo) continue;
      const mesh = new THREE.Mesh(geo, g.role === 'glow' ? glowMaterial(this.tex) : skinned(g.mat, this.tex));
      mesh.renderOrder = ORDER[g.role];
      if (g.role === 'shadow') { mesh.renderOrder = 0.5; } // nach dem Boden (renderOrder 0), vor den Umrissen
      mesh.frustumCulled = false; // Teile bewegen sich, die Hülle der Geometrie stimmt nicht
      mesh.matrixAutoUpdate = false;
      parent.add(mesh);
      this.meshes.push(mesh);
    }
    // Die Originale zeichnen nicht mehr, bleiben aber als Träger der Bewegung erhalten
    for (const o of this.originals) o.visible = false;
    this.zero = new THREE.Matrix4().makeScale(0, 0, 0);
  }

  /** Nach jeder Pose aufrufen: Weltmatrizen der Teile in die Textur schreiben. */
  sync(roots) {
    for (const r of roots) r.updateMatrixWorld(true);
    const d = this.data;
    for (let i = 0; i < this.segs.length; i++) {
      const s = this.segs[i];
      let vis = true;
      for (let p = s.own ? s.obj.parent : s.obj; p; p = p.parent) if (!p.visible) { vis = false; break; }
      if (s.own) { /* eigenes Mesh: nur Eltern zählen, das Mesh selbst ist absichtlich unsichtbar */ }
      d.set((vis ? s.obj.matrixWorld : this.zero).elements, i * 20);
      if (s.glow) { const c = s.glow.color; d[i * 20 + 16] = c.r; d[i * 20 + 17] = c.g; d[i * 20 + 18] = c.b; }
    }
    this.tex.needsUpdate = true;
  }

  dispose() {
    for (const m of this.meshes) { m.geometry.dispose(); m.material.dispose(); m.parent?.remove(m); }
    this.tex.dispose();
  }
}

const IDENTITY = new THREE.Matrix4();
const NEEDED = {
  body: ['position', 'normal', 'color', 'emit', 'mat'],
  outline: ['position', 'onrm'],
  shadow: ['position'],
  line: ['position', 'pB', 'corner'],
  glow: ['position'],
};

/** Leuchten: einfarbig wie MeshBasicMaterial, Farbe je Teil aus dem 5. Texel; three.js-Farben sind linear → sRGB wie die übrigen ARC-Shader. */
function glowMaterial(tex) {
  return new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: { uSeg: { value: tex } },
    vertexShader: `precision highp float; in vec3 position; uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
${SEG_GLSL}out vec3 vCol;
void main(){ int i = int(segi + .5) * 5; vCol = texelFetch(uSeg, ivec2(i + 4, 0), 0).rgb; gl_Position = projectionMatrix * viewMatrix * modelMatrix * segMat() * vec4(position, 1.); }`,
    fragmentShader: `precision highp float; in vec3 vCol; out vec4 o;
vec3 toS(vec3 c){ return mix(c*12.92, 1.055*pow(max(c,vec3(0.)), vec3(1./2.4))-.055, step(.0031308, c)); }
void main(){ o = vec4(toS(vCol), 1.); }`,
  });
}
