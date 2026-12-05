
/* ============================================================
   ARC-Galerie: alle Referenzmodelle in einer Szene
   (nutzt Baukasten, Engine und Waffenmodule; die defs melden sich nur an)
   ============================================================ */
ring.visible = false;
const G = { frame: 'balanced', lod: 0, module: true, spin: false, focus: -1, yaw: 0, pitch: .72, T: 0, ver: 'neu', real: false };
const items = DEFS.filter(d => !d.v2).map((def, i) => ({ base: def, v2: DEFS.find(d => d.v2 && d.name === def.name), def, i, Z: null, pos: V(0, 0, 0), ring: null, label: null }));
const labels = root.querySelector('.gl-labels');
const ringMats = { f10: new THREE.MeshBasicMaterial({ color: PAL.player }), sol: new THREE.MeshBasicMaterial({ color: PAL.player }) };

/* Zwei-Glieder-IK (wie in der Einzelvorschau) */
const qa = new THREE.Quaternion(), mB = new THREE.Matrix4();
function solveArm(up, fore, target, pole, a, b) {
  up.obj.parent.updateWorldMatrix(true, false);
  const Sp = up.obj.getWorldPosition(V(0, 0, 0));
  const d = target.clone().sub(Sp), dist = clamp(d.length(), Math.abs(a - b) + 1e-3, a + b - 1e-3), dh = d.normalize();
  const cosA = clamp((a * a + dist * dist - b * b) / (2 * a * dist), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
  let perp = pole.clone().addScaledVector(dh, -pole.dot(dh)); if (perp.lengthSq() < 1e-6) perp = V(0, -1, 0); perp.normalize();
  const E = Sp.clone().addScaledVector(dh, a * cosA).addScaledVector(perp, a * sinA);
  const yAx = Sp.clone().sub(E).normalize();
  const zAx = perp.clone().negate().addScaledVector(yAx, perp.dot(yAx)).normalize();
  const xAx = yAx.clone().cross(zAx).normalize();
  mB.makeBasis(xAx, yAx, zAx); const wq = new THREE.Quaternion().setFromRotationMatrix(mB);
  up.obj.parent.getWorldQuaternion(qa); up.obj.quaternion.copy(qa.invert().multiply(wq));
  const toT = target.clone().sub(E).normalize();
  fore.obj.quaternion.setFromAxisAngle(V(1, 0, 0), -Math.acos(clamp(-yAx.dot(toT), -1, 1)));
}
const setRot = (s, x = 0, y = 0, z = 0) => { if (s) s.obj.rotation.set(s.base.r.x + x, s.base.r.y + y, s.base.r.z + z); };

/* Aufstellung: Factory 10 hinten, Solaris vorn; schmal = 2 Spalten */
function layout() {
  const w = view.clientWidth, h = view.clientHeight, narrow = w / Math.max(1, h) < .95;
  const f10 = items.filter(t => t.def.faction === 'f10'), sol = items.filter(t => t.def.faction !== 'f10');
  const D = 1.75;
  if (!narrow) {
    f10.forEach((t, k) => t.pos.set((k - 2.25) * D, 0, -1.25));
    sol.forEach((t, k) => t.pos.set((k - 1.75) * D, 0, 1.25));
    G.box = { w: 5.5 * D, d: 2.5 };
  } else {
    items.forEach(t => { const col = t.def.faction === 'f10' ? 0 : 1, row = (t.def.faction === 'f10' ? f10 : sol).indexOf(t); t.pos.set((col - .5) * D * 1.15, 0, (row - 2) * D * 1.2 + (col - .5) * D * .6); });
    G.box = { w: 2 * D * 1.15, d: 5 * D * 1.2 + D * .6 };
  }
  G.narrow = narrow;
  items.forEach(t => { if (t.Z) t.Z.model.position.copy(t.pos); if (t.ring) t.ring.position.set(t.pos.x, .002, t.pos.z); });
}

function rebuild() {
  STYLE_V2 = G.ver === 'neu';
  for (const t of items) {
    t.def = (STYLE_V2 && t.v2) || t.base;
    if (t.Z) { scene.remove(t.Z.model, t.Z.pistonGroup); t.Z.model.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    t.Z = buildArc(t.def, G.frame, G.lod);
    t.Z.model.userData.item = t;
    scene.add(t.Z.model, t.Z.pistonGroup);
    if (!t.ring) { t.ring = makeRing(.62, .8, ringMats.f10); scene.add(t.ring); }
    t.ring.scale.setScalar(t.Z.frame.scale[0] * (t.def.ring ?? 1));
    for (const k in t.Z.S) if (t.Z.S[k].weapon) t.Z.S[k].obj.visible = G.module;
    // Leuchten: Puls voll, Zustände ruhig an, Blitz-Flächen aus
    const pc = PULSE[t.def.pulse.kind].col, glowCol = t.def.faction === 'f10' ? PAL.light : PAL.sol.clone().lerp(PAL.light, .35);
    for (const key in t.Z.leds) t.Z.leds[key].forEach((l, j) => {
      if (key === 'plate') { l.o.visible = false; return; }
      l.mat.color.copy(key === 'pulse' ? pc : glowCol);
    });
    t.tris0 = t.Z.stats.tris;
    t.top = new THREE.Box3().setFromObject(t.Z.model).max.y;
  }
  U.uGloss.value = items[0].Z.frame.gloss; U.uPhase.value = items[0].Z.frame.phase; toonMat.transparent = items[0].Z.frame.phase > 0;
  layout(); syncUI();
}

/* Namensschilder */
labels.innerHTML = items.map(t => `<button class="gl-tag" data-i="${t.i}" style="--dot:var(--faction-${t.def.faction === 'f10' ? 'f10' : 'solaris'})"><b>${t.def.name}</b><span>${t.def.type}</span></button>`).join('');
labels.querySelectorAll('.gl-tag').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); focus(+b.dataset.i); }));

function pose(t, T) {
  const Z = t.Z, S = Z.S, def = t.def, Wp = Z.weapon, ph = T + t.i * .9;
  const br = Math.sin(ph * 2.2);
  S.hips.obj.position.y = S.hips.base.p.y + br * .005; setRot(S.hips);
  setRot(S.torso, br * .01, 0, 0); setRot(S.head, Math.sin(ph * .6) * .03, Math.sin(ph * .4) * .25, 0);
  for (const L of ['L', 'R']) { setRot(S['thigh' + L]); setRot(S['shin' + L]); setRot(S['foot' + L]); setRot(S['arm' + L]); setRot(S['fore' + L]); }
  // Typ-eigene Grundhaltung (Zielen aus), Fehler einzelner Modelle stoppen die Galerie nicht
  try {
    const P = { hipY: S.hips.obj.position.y, hip: [0, 0, 0], torso: [br * .01, 0, 0], head: [Math.sin(ph * .6) * .03, Math.sin(ph * .4) * .25, 0], leg: { L: [0, 0, 0], R: [0, 0, 0] }, legZ: { L: 0, R: 0 }, arm: { L: [0, 0, 0], R: [0, 0, 0] }, fore: { L: 0, R: 0 }, aimK: 0 };
    const st = { auto: false, module: G.module, ab: -1, atk: 9, pulse: 0 }; for (const s of def.states || []) st[s.key] = s.value;
    def.pose?.(P, { state: st, T: ph, dt: 0, abT: 0, Z, targets: [] }, 0);
    S.hips.obj.position.y = P.hipY; setRot(S.hips, ...P.hip); setRot(S.torso, ...P.torso); setRot(S.head, ...P.head);
    for (const L of ['L', 'R']) { const lg = P.leg[L]; setRot(S['thigh' + L], lg[0], 0, P.legZ[L]); setRot(S['shin' + L], lg[1]); setRot(S['foot' + L], lg[2] - (lg[0] + lg[1]) * .8); setRot(S['arm' + L], ...P.arm[L]); setRot(S['fore' + L], P.fore[L]); }
  } catch (e) { /* Grundpose reicht */ }
  Z.model.updateMatrixWorld(true);
  const sc = Z.frame.scale[1], aim = Z.model.localToWorld(V(-.1, .75, 3));
  if (G.module && (Wp.aim === 'hands2' || Wp.aim === 'shoulder')) S[Wp.root].obj.lookAt(aim);
  Z.model.updateMatrixWorld(true);
  if (G.module && Wp.aim === 'hands2') for (const [L, sd] of [['L', 1], ['R', -1]]) {
    const pole = Z.model.localToWorld(V(sd * .9, -.5, -.6)).sub(Z.model.localToWorld(V(0, 0, 0))).normalize();
    solveArm(S['arm' + L], S['fore' + L], Z.anchors['grip' + L].getWorldPosition(V(0, 0, 0)), pole, Z.ctx.arm.a * sc, Z.ctx.arm.b * sc);
  }
  if (G.module && Wp.aim === 'armR') {
    const tp = Z.model.localToWorld(V(-.18, Z.ctx.idleHandY ?? .7, .28));
    const pole = Z.model.localToWorld(V(-.6, -1, -.3)).sub(Z.model.localToWorld(V(0, 0, 0))).normalize();
    solveArm(S.armR, S.foreR, tp, pole, Z.ctx.arm.a * sc, Z.ctx.arm.b * sc);
  }
  // kleine Eigenbewegungen der Typ-Aufbauten
  if (S.wheel) S.wheel.obj.rotation.z -= .03;
  if (S.coil) S.coil.obj.rotation.y += .006;
  if (S.drum) S.drum.obj.rotation.x -= .02;
  if (S.discL) S.discL.obj.rotation.z += .08; if (S.discR) S.discR.obj.rotation.z -= .08;
  Z.model.updateMatrixWorld(true);
  for (const p of Z.pistons) {
    const a = Z.anchors[p.a].getWorldPosition(V(0, 0, 0)), b = Z.anchors[p.b].getWorldPosition(V(0, 0, 0));
    const d = b.clone().sub(a), len = d.length();
    p.g.position.copy(a); p.g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    p.ho.scale.setScalar(Z.frame.scale[0]); p.ro.scale.set(Z.frame.scale[0], len, Z.frame.scale[0]);
  }
}

/* Kamera: Übersicht oder ein ARC im Fokus (weich überblendet) */
const camT = { at: V(0, .8, 0), span: 6 }, camC = { at: V(0, .8, 0), span: 6 };
function camGoal() {
  const w = view.clientWidth, h = view.clientHeight, asp = w / Math.max(1, h);
  if (G.real && G.focus < 0) { camT.at.set(0, .6, 0); camT.span = view.clientHeight / 48; return; }
  if (G.focus >= 0) { const t = items[G.focus]; camT.at.set(t.pos.x, .85 * t.Z.frame.scale[1], t.pos.z); camT.span = 2.7 / Math.min(1, asp / 1.1); return; }
  const sp = Math.sin(G.pitch), cp = Math.cos(G.pitch);
  const needH = G.box.d * sp + 2.3 * cp + .5, needW = G.box.w + .8;
  camT.at.set(0, .75, 0); camT.span = Math.max(needH, needW / asp);
}
function placeCamera(k) {
  camC.at.lerp(camT.at, k); camC.span = lerp(camC.span, camT.span, k);
  const w = view.clientWidth, h = view.clientHeight, asp = w / Math.max(1, h), s = camC.span;
  cam.left = -s * asp / 2; cam.right = s * asp / 2; cam.top = s / 2; cam.bottom = -s / 2; cam.updateProjectionMatrix();
  const R = 20; cam.position.set(camC.at.x + Math.sin(G.yaw) * Math.cos(G.pitch) * R, camC.at.y + Math.sin(G.pitch) * R, camC.at.z + Math.cos(G.yaw) * Math.cos(G.pitch) * R);
  cam.lookAt(camC.at);
}
function focus(i) {
  if (G.real) { G.real = false; G.yaw = 0; G.pitch = .72; }
  G.focus = G.focus === i ? -1 : i;
  if (G.focus < 0) G.yaw = 0;
  syncUI();
}

/* UI */
const panel = root.querySelector('.gl-info');
function syncUI() {
  root.querySelectorAll('[data-set]').forEach(b => { const [k, v] = b.dataset.set.split(':'); const on = String(G[k]) === v; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
  labels.querySelectorAll('.gl-tag').forEach(b => b.classList.toggle('is-on', +b.dataset.i === G.focus));
  root.classList.toggle('has-focus', G.focus >= 0);
  if (G.focus < 0) { const tot = items.reduce((a, t) => a + (t.Z ? t.Z.stats.tris : 0), 0); const row = t => `<li><button data-i="${t.i}" style="--dot:var(--faction-${t.def.faction === 'f10' ? 'f10' : 'solaris'})"><b>${t.def.name}${t.v2 ? '<i>neu</i>' : ''}</b><span>${t.def.type} · ${t.def.klass}</span><em>${WEAPONS[t.def.weapon].name}${t.v2 ? ' · Stil 2' : ''}</em></button></li>`;
    panel.innerHTML = `<p class="gl-hint">Tippe auf einen ARC, um ihn heranzuholen. Ziehen dreht die Szene.</p><p class="gl-sum">${G.ver === 'neu' ? 'Stil 2 (abgenommen): Werkstoff je Fraktion (Factory 10: Stahl, Legierung, Phase · Solaris: Stein, Holz, Onyx – Frame umschalten), Größe je Klasse, mehr Detail im Kampf. Alle zehn haben eigene Körperbauten und größere Typ-Aufbauten.' : 'Stil 1: bisheriger Stand.'}</p>
    <h2>Factory 10</h2><ul class="gl-list">${items.filter(t => t.def.faction === 'f10').map(row).join('')}</ul>
    <h2>Solaris</h2><ul class="gl-list">${items.filter(t => t.def.faction !== 'f10').map(row).join('')}</ul>
    <p class="gl-sum">${tot.toLocaleString('de-DE')} Dreiecke für alle zehn (${G.lod ? 'Kampf' : 'Hangar'}, mit Waffen)</p>`;
    panel.querySelectorAll('.gl-list button').forEach(b => b.onclick = () => focus(+b.dataset.i)); return; }
  const t = items[G.focus], d = t.def, Wp = WEAPONS[d.weapon], P = PULSE[d.pulse.kind];
  panel.innerHTML = `<div class="gl-head"><small style="--dot:var(--faction-${d.faction === 'f10' ? 'f10' : 'solaris'})">${d.faction === 'f10' ? 'Factory 10' : 'Solaris'} · ${d.code}</small><b>${d.name}</b><span>${d.type} · ${d.klass}</span></div>
  <dl class="gl-dl"><dt>Signaturwaffe</dt><dd>${Wp.name}</dd><dt>Anbaupunkt</dt><dd>${Wp.mountLabel}</dd><dt>Puls</dt><dd>${P.label} ${d.pulse.max}</dd><dt>Fähigkeit</dt><dd>${d.abilityName}</dd><dt>Dreiecke</dt><dd>${t.Z.stats.tris.toLocaleString('de-DE')}</dd></dl>
  <p class="gl-note">${d.note || ''}</p>
  <button class="arc-btn gl-back" data-back>Zur Übersicht</button>`;
  panel.querySelector('[data-back]').onclick = () => focus(G.focus);
}
root.querySelectorAll('[data-set]').forEach(b => b.addEventListener('click', () => {
  const [k, v] = b.dataset.set.split(':');
  if (k === 'lod') { G.lod = +v; rebuild(); }
  else if (k === 'frame') { G.frame = v; rebuild(); }
  else if (k === 'module') { G.module = v === 'true'; for (const t of items) for (const s in t.Z.S) if (t.Z.S[s].weapon) t.Z.S[s].obj.visible = G.module; syncUI(); }
  else if (k === 'ver') { G.ver = v; rebuild(); }
  else if (k === 'real') { G.real = v === 'true'; if (G.real) { G.focus = -1; G.lod = 1; G.pitch = .62; G.yaw = Math.PI / 4; rebuild(); } else { G.yaw = 0; G.pitch = .72; syncUI(); } }
  else if (k === 'spin') { G.spin = v === 'true'; if (!G.spin) items.forEach(t => t.Z.model.rotation.y = 0); syncUI(); }
}));

/* Ziehen dreht, Tippen wählt */
const ray = new THREE.Raycaster();
let drag = null;
canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => {
  if (!drag) return;
  G.yaw -= (e.clientX - drag.x) * .008; G.pitch = clamp(G.pitch + (e.clientY - drag.y) * .005, .12, 1.25); drag.x = e.clientX; drag.y = e.clientY;
});
canvas.addEventListener('pointerup', e => {
  if (!drag) return; const moved = Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0); drag = null;
  if (moved > 6) return;
  const r = canvas.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), cam);
  const hits = ray.intersectObjects(items.map(t => t.Z.model), true);
  for (const h of hits) { let o = h.object; while (o && !o.userData.item) o = o.parent; if (o) { focus(o.userData.item.i); return; } }
  if (G.focus >= 0) focus(G.focus);
});

function resize() {
  const w = view.clientWidth, h = view.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
  U.uRes.value.set(w * dpr, h * dpr);
  outlineMat.uniforms.uW.value = (G.lod === 0 ? 1.5 : 1.3) * dpr;
  layout();
}
new ResizeObserver(resize).observe(view);

let last = performance.now();
const tmp = V(0, 0, 0);
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; G.T += dt; U.uTime.value = G.T;
  for (const t of items) {
    if (G.spin) t.Z.model.rotation.y += dt * .5;
    pose(t, G.T);
  }
  camGoal(); placeCamera(1 - Math.exp(-dt * 6));
  renderer.render(scene, cam);
  // Namensschilder unter den Füßen
  const w = view.clientWidth, h = view.clientHeight;
  items.forEach(t => {
    const el = labels.children[t.i]; tmp.set(t.pos.x, t.top + .08, t.pos.z).project(cam);
    el.style.transform = `translate(${(tmp.x * .5 + .5) * w}px, ${(-tmp.y * .5 + .5) * h}px) translate(-50%, -100%)`;
    el.hidden = G.real || (G.focus >= 0 && G.focus !== t.i);
  });
  requestAnimationFrame(loop);
}
rebuild(); resize(); root.gal = { G, items };
root.classList.add('is-ready');
requestAnimationFrame(loop);
