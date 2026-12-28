/* game.js — dunia 3D dan kendali pesawat */
import * as THREE from "./vendor/three.module.js";

const canvas = document.getElementById("space");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 2000);
scene.add(new THREE.HemisphereLight(0xaabbff, 0x2a1440, 1.1));
const sun = new THREE.DirectionalLight(0xfff0dd, 2);
sun.position.set(40, 60, 30);
scene.add(sun);

const rand = (a, b) => a + Math.random() * (b - a);
const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.75, ...extra });
const basic = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, ...extra });
const mesh = (geo, mat, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
};

/* ---------- langit: nebula + bintang ---------- */
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(900, 32, 24),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    vertexShader: "varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
    fragmentShader: `varying vec3 d;
      float h(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7))) * 43758.5453); }
      float n(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
        return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x), mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x), f.y),
                   mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x), mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x), f.y), f.z); }
      float fbm(vec3 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s += a*n(p); p *= 2.1; a *= .5; } return s; }
      void main(){
        vec3 c = vec3(.012,.016,.07);
        c += vec3(.22,.05,.28) * smoothstep(.45,.85, fbm(d*2.5));
        c += vec3(.02,.20,.24) * smoothstep(.5,.9, fbm(d*3.+7.));
        gl_FragColor = vec4(c,1.);
      }`,
  }),
);
scene.add(sky);
for (const [n, size, color] of [[2500, 0.9, 0xe4e8ff], [300, 2, 0x7df9c2], [200, 2.2, 0xff8fb1]]) {
  const pos = new Float32Array(n * 3), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) v.randomDirection().multiplyScalar(rand(250, 700)).toArray(pos, i * 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color, size })));
}
/* debu dekat pesawat, supaya gerak terasa */
const dustPos = new Float32Array(400 * 3).map(() => rand(-40, 40));
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0x8890cc, size: 0.14 }));
dust.frustumCulled = false;
scene.add(dust);

/* ---------- planet ---------- */
function planetMesh(r, color) {
  const geo = new THREE.IcosahedronGeometry(r, 5);
  const p = geo.attributes.position, v = new THREE.Vector3(), cols = [];
  const base = new THREE.Color(color), seed = rand(0, 10);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const h = Math.sin(v.x * 4 + seed) * Math.sin(v.y * 5 + seed) * Math.sin(v.z * 4 - seed) + 0.4 * Math.sin(v.x * 11 + v.y * 9) * Math.sin(v.z * 10 + seed);
    const c = base.clone();
    if (h > 0.22) c.offsetHSL(0.07, 0, 0.16); else c.offsetHSL(h * 0.05, 0, h * 0.12);
    cols.push(c.r, c.g, c.b);
    v.multiplyScalar(r * (1 + Math.max(h, 0) * 0.07));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, std(0xffffff, { vertexColors: true }));
}
function halo(r, color) {
  return new THREE.Mesh(new THREE.SphereGeometry(r * 1.22, 32, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    uniforms: { c: { value: new THREE.Color(color) } },
    vertexShader: "varying vec3 n; varying vec3 e; void main(){ n = normalize(normalMatrix*normal); vec4 m = modelViewMatrix*vec4(position,1.); e = normalize(-m.xyz); gl_Position = projectionMatrix*m; }",
    fragmentShader: "uniform vec3 c; varying vec3 n; varying vec3 e; void main(){ float f = pow(clamp(-dot(n,e)*1.75,0.,1.),2.); gl_FragColor = vec4(c, f*.8); }",
  }));
}
function textSprite(text, color = "#f0f1ff", height = 2.6) {
  const c = document.createElement("canvas"), x = c.getContext("2d");
  const font = '58px "Audiowide", system-ui, sans-serif';
  x.font = font;
  c.width = Math.ceil(x.measureText(text).width) + 40;
  c.height = 90;
  x.font = font;
  x.fillStyle = color;
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.shadowColor = "#000";
  x.shadowBlur = 12;
  x.fillText(text, c.width / 2, 47);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false }));
  s.scale.set((height * c.width) / c.height, height, 1);
  return s;
}
/* nama dari kubus-kubus 3D */
function voxelName() {
  const FONT = {
    A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
    K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  };
  const cells = [];
  [..."AZKA"].forEach((ch, i) => FONT[ch].forEach((row, y) => [...row].forEach((bit, x) => bit === "1" && cells.push([i * 6 + x - 11, 3 - y]))));
  const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.92, 0.92, 1.4), std(0x7df9c2, { emissive: 0x1d6b4f }), cells.length);
  const d = new THREE.Object3D();
  cells.forEach(([x, y], i) => {
    d.position.set(x, y, 0);
    d.updateMatrix();
    inst.setMatrixAt(i, d.matrix);
  });
  return inst;
}
const loader = new THREE.TextureLoader();
function screen(src, w, h) {
  const g = new THREE.Group();
  const mat = basic(0x222655);
  loader.load(src, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    const ratio = t.image.width / t.image.height;
    const s = Math.min(1, ratio / (w / h)), s2 = Math.min(1, w / h / ratio);
    face.scale.set(s, s2, 1);
    mat.map = t;
    mat.color.set(0xffffff);
    mat.needsUpdate = true;
  });
  const face = mesh(new THREE.PlaneGeometry(w, h), mat, 0, 0, 0.06);
  g.add(mesh(new THREE.PlaneGeometry(w + 0.35, h + 0.35), basic(0x7df9c2)), face);
  return g;
}

const spinners = [], billboards = [];
const worlds = WORLDS.map((w) => {
  const g = new THREE.Group();
  g.position.set(...w.pos);
  scene.add(g);
  if (w.station) {
    const st = new THREE.Group(), metal = std(w.color, { metalness: 0.4 });
    st.add(mesh(new THREE.TorusGeometry(w.r, 1, 8, 40), metal), mesh(new THREE.SphereGeometry(3, 12, 10), metal));
    for (let k = 0; k < 4; k++) {
      const s = mesh(new THREE.CylinderGeometry(0.3, 0.3, w.r * 2, 6), metal);
      s.rotation.z = (k * Math.PI) / 4;
      st.add(s);
    }
    st.add(mesh(new THREE.SphereGeometry(0.8, 8, 8), basic(0xff8fb1), 0, 4, 0));
    g.add(st);
    spinners.push([st, "z", 0.15]);
  } else {
    const p = planetMesh(w.r, w.color);
    g.add(p, halo(w.r, w.color));
    spinners.push([p, "y", 0.05]);
  }
  if (w.ring) {
    const r = mesh(new THREE.RingGeometry(w.r * 1.35, w.r * 1.75, 72), basic(0xffd59a, { side: THREE.DoubleSide, transparent: true, opacity: 0.5 }));
    r.rotation.x = -1.3;
    g.add(r);
  }
  if (w.id === "nama") {
    const name = voxelName();
    name.position.y = w.r + 8;
    g.add(name);
  }
  if (w.id === "tentang") {
    // rumah dan pohon-pohon kecil di permukaan
    for (let k = 0; k < 26; k++) {
      const dir = k ? new THREE.Vector3().randomDirection() : new THREE.Vector3(0, 0.6, 0.8);
      const obj = new THREE.Group();
      if (k === 0) obj.add(mesh(new THREE.BoxGeometry(2.4, 1.8, 2.4), std(0xf0e6d2), 0, 0.9, 0), mesh(new THREE.ConeGeometry(2.1, 1.5, 4), std(0xff8fb1), 0, 2.5, 0));
      else obj.add(mesh(new THREE.CylinderGeometry(0.15, 0.2, 1, 5), std(0x8a5a3a), 0, 0.5, 0), mesh(new THREE.ConeGeometry(0.8, 1.8, 6), std(0x1f7a4d), 0, 1.8, 0));
      obj.position.copy(dir.normalize()).multiplyScalar(w.r * 1.02);
      obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      g.add(obj);
    }
  }
  // satelit: satu bulan per skill
  if (w.skills) {
    const orbit = new THREE.Group();
    SKILLS.forEach((s, k) => {
      const a = (k / SKILLS.length) * Math.PI * 2;
      const moon = new THREE.Group();
      moon.position.set(Math.cos(a) * w.r * 2.2, Math.sin(a * 2) * 2, Math.sin(a) * w.r * 2.2);
      const label = textSprite(s[0], "#ffd59a", 1.6);
      label.position.y = 2.2;
      moon.add(mesh(new THREE.IcosahedronGeometry(1.1, 1), std(new THREE.Color().setHSL(k / SKILLS.length, 0.6, 0.6))), label);
      orbit.add(moon);
    });
    g.add(orbit);
    spinners.push([orbit, "y", 0.12]);
  }
  // layar karya mengelilingi planet
  if (w.projects) {
    const orbit = new THREE.Group();
    const shots = w.projects.flatMap((p) => p.foto.slice(0, 2));
    shots.forEach((src, k) => {
      const a = (k / shots.length) * Math.PI * 2;
      const s = screen(src, 5.6, 3.5);
      s.position.set(Math.cos(a) * (w.r + 9), Math.sin(k * 2.1) * 3, Math.sin(a) * (w.r + 9));
      orbit.add(s);
      billboards.push(s);
    });
    g.add(orbit);
    spinners.push([orbit, "y", 0.07]);
  }
  const label = textSprite("", "#f0f1ff", 3.4);
  label.position.y = w.r + (w.id === "nama" ? 15 : 6);
  g.add(label);
  return { w, g, label };
});
function refreshLabels() {
  for (const o of worlds) {
    const s = textSprite(tr(o.w.name), "#f0f1ff", 3.4);
    o.label.material.map?.dispose();
    o.label.material = s.material;
    o.label.scale.copy(s.scale);
  }
}

/* ---------- pesawat ---------- */
const ship = new THREE.Group(), hull = new THREE.Group();
ship.add(hull);
ship.rotation.order = "YXZ";
const white = std(0xf0f1ff, { metalness: 0.3, roughness: 0.4, side: THREE.DoubleSide }), accent = std(0xff8fb1);
const nose = mesh(new THREE.ConeGeometry(0.34, 1.8, 8), white);
nose.rotation.x = -Math.PI / 2;
const cockpit = mesh(new THREE.SphereGeometry(0.2, 10, 8), std(0x7df9c2, { emissive: 0x1d6b4f }), 0, 0.18, 0.05);
cockpit.scale.set(1, 0.75, 1.8);
const wing = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(0, 0.4), new THREE.Vector2(1.2, -0.5), new THREE.Vector2(1.2, -0.75), new THREE.Vector2(0, -0.5)]), { depth: 0.05, bevelEnabled: false });
wing.rotateX(-Math.PI / 2);
const wr = mesh(wing, white, 0.1, -0.06, 0.15), wl = mesh(wing, white, -0.1, -0.06, 0.15);
wl.scale.x = -1;
hull.add(nose, cockpit, wr, wl, mesh(new THREE.BoxGeometry(0.05, 0.45, 0.38), accent, 0, 0.32, 0.68), mesh(new THREE.BoxGeometry(0.64, 0.3, 0.36), std(0x343a7a), 0, -0.02, 0.8));
for (const x of [-1.25, 1.25]) hull.add(mesh(new THREE.BoxGeometry(0.11, 0.11, 0.6), accent, x, -0.05, 0.7));
const flames = [-0.17, 0.17].map((x) => {
  const f = mesh(new THREE.ConeGeometry(0.11, 0.9, 8), basic(0x7df9c2, { transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }), x, -0.02, 1.3);
  f.rotation.x = Math.PI / 2;
  hull.add(f);
  return f;
});
scene.add(ship);

/* ---------- kendali ---------- */
const KEYS = { KeyW: "fwd", ArrowUp: "fwd", KeyS: "back", ArrowDown: "back", KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right", Space: "up", KeyC: "down", ShiftLeft: "boost", ShiftRight: "boost" };
const held = new Set();
const $id = (i) => document.getElementById(i);
const busy = () => !$id("intro").hidden || !$id("panel").hidden;
let yaw = 0, pitch = 0, speed = 0, lift = 0, target = null, near = null, drag = null;
const stick = { x: 0, y: 0 };

addEventListener("keydown", (e) => {
  if (e.code === "Escape") { closePanel(); $id("list").hidden = true; document.getElementById("zoom")?.remove(); return; }
  if (busy() || e.ctrlKey || e.metaKey) return;
  if (e.code === "KeyE" || (e.code === "Enter" && e.target === document.body)) { if (near) land(); return; }
  if (KEYS[e.code]) { e.preventDefault(); held.add(KEYS[e.code]); target = null; }
});
addEventListener("keyup", (e) => held.delete(KEYS[e.code]));
addEventListener("blur", () => held.clear());
canvas.addEventListener("pointerdown", (e) => { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); $id("list").hidden = true; });
canvas.addEventListener("pointermove", (e) => {
  if (!drag || busy()) return;
  yaw -= (e.clientX - drag[0]) * 0.004;
  pitch = THREE.MathUtils.clamp(pitch - (e.clientY - drag[1]) * 0.003, -1.1, 1.1);
  drag = [e.clientX, e.clientY];
  target = null;
});
canvas.addEventListener("pointerup", () => (drag = null));
canvas.addEventListener("pointercancel", () => (drag = null));

const pad = $id("stick"), knob = pad.firstElementChild;
let padId = null;
function padMove(e) {
  if (e.pointerId !== padId) return;
  const r = pad.getBoundingClientRect();
  let x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
  const len = Math.max(1, Math.hypot(x, y));
  stick.x = x / len;
  stick.y = y / len;
  knob.style.transform = `translate(${stick.x * 36}px,${stick.y * 36}px)`;
  target = null;
}
pad.addEventListener("pointerdown", (e) => { padId = e.pointerId; pad.setPointerCapture(padId); padMove(e); });
pad.addEventListener("pointermove", padMove);
for (const ev of ["pointerup", "pointercancel"]) pad.addEventListener(ev, () => { padId = null; stick.x = stick.y = 0; knob.style.transform = ""; });
for (const b of document.querySelectorAll(".tb button")) {
  b.addEventListener("pointerdown", () => { held.add(b.dataset.k); target = null; });
  for (const ev of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(ev, () => held.delete(b.dataset.k));
}

function land() {
  held.clear();
  speed = lift = 0;
  target = null;
  openPanel(near.w);
}
$id("dock").onclick = () => near && land();

/* peta planet: klik untuk terbang otomatis */
function buildList() {
  $id("list").replaceChildren(...worlds.map((o) => {
    const b = el("button", { type: "button", textContent: tr(o.w.name), className: visited.has(o.w.id) ? "seen" : "" });
    b.onclick = () => { closePanel(); target = o; $id("list").hidden = true; $id("intro").hidden = true; };
    return b;
  }));
}
addEventListener("flyto", (e) => { closePanel(); target = worlds.find((o) => o.w.id === e.detail); });
addEventListener("uichange", () => { buildList(); refreshLabels(); });
buildList();
refreshLabels();
document.fonts?.load('58px "Audiowide"').then(refreshLabels);

/* ---------- radar ---------- */
const rctx = $id("radar").getContext("2d");
function radar() {
  rctx.clearRect(0, 0, 160, 160);
  const c = Math.cos(yaw), s = Math.sin(yaw);
  for (const o of worlds) {
    const dx = o.g.position.x - ship.position.x, dz = o.g.position.z - ship.position.z;
    let x = (dx * c - dz * s) * 0.27, y = (dx * s + dz * c) * 0.27; // atas radar = arah hidung pesawat
    const len = Math.hypot(x, y);
    if (len > 70) { x *= 70 / len; y *= 70 / len; }
    rctx.fillStyle = o.w.color;
    rctx.beginPath();
    rctx.arc(80 + x, 80 + y, o === target ? 8 : 5, 0, 7);
    rctx.fill();
  }
  rctx.fillStyle = "#fff";
  rctx.beginPath();
  rctx.moveTo(80, 73); rctx.lineTo(85, 86); rctx.lineTo(75, 86);
  rctx.fill();
}

/* ---------- bingkai fokus kamera di sekeliling planet yang didekati ---------- */
const frame = $id("focus"), point = new THREE.Vector3();
let focused = null;
function focus() {
  let pick = null, best = 34; // mulai muncul saat jarak ke permukaan < 34
  camera.updateMatrixWorld();
  for (const o of worlds) {
    const gap = ship.position.distanceTo(o.g.position) - o.w.r;
    point.copy(o.g.position).project(camera);
    if (gap < best && point.z < 1 && Math.abs(point.x) < 1 && Math.abs(point.y) < 1) { best = gap; pick = o; }
  }
  if (!pick || busy()) { frame.hidden = true; focused = null; return; }
  point.copy(pick.g.position).project(camera);
  const d = camera.position.distanceTo(pick.g.position), r = pick.w.r;
  const px = (r / Math.sqrt(Math.max(d * d - r * r, 1))) * (innerHeight / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  const size = THREE.MathUtils.clamp(px * 2.3, 90, Math.min(innerWidth, innerHeight) * 0.82);
  // dijaga tetap di dalam layar
  const keep = (v, max) => THREE.MathUtils.clamp(v - size / 2, 16, max - size - 36);
  frame.style.transform = `translate(${keep(((point.x + 1) / 2) * innerWidth, innerWidth)}px, ${keep(((1 - point.y) / 2) * innerHeight, innerHeight)}px)`;
  frame.style.width = frame.style.height = size + "px";
  const locked = pick === near;
  frame.classList.toggle("lock", locked);
  const text = (locked ? "" : LANG === "id" ? "MEMFOKUS · " : "FOCUSING · ") + tr(pick.w.name).toUpperCase();
  const tag = frame.querySelector("b");
  if (tag.textContent !== text) tag.textContent = text;
  if (focused !== pick) { frame.hidden = true; void frame.offsetWidth; focused = pick; } // ulangi animasi
  frame.hidden = false;
}

/* ---------- loop ---------- */
function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = camera.aspect < 1 ? 75 : 62;
  camera.updateProjectionMatrix();
}
addEventListener("resize", resize);
resize();
ship.position.set(0, 3, 0);
camera.position.set(0, 7, 12);
const forward = new THREE.Vector3(), want = new THREE.Vector3(), away = new THREE.Vector3(), look = new THREE.Vector3(0, 4, -20);
const clock = new THREE.Clock();
const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

window.SCENE_OK = true;
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05), time = clock.elapsedTime;
  const on = (k) => (held.has(k) ? 1 : 0);
  let turn = on("left") - on("right") - stick.x;
  let thrust = on("fwd") - on("back") - stick.y;
  const climb = on("up") - on("down");
  const maxSpeed = on("boost") ? 60 : 28;

  if (target) {
    // pilot otomatis: arahkan hidung ke planet, hindari planet lain di jalan
    want.copy(target.g.position).sub(ship.position);
    const dist = want.length();
    want.normalize();
    for (const o of worlds) {
      if (o === target) continue;
      away.copy(ship.position).sub(o.g.position);
      const d = away.length(), safe = o.w.r * 2.4;
      if (d < safe) want.addScaledVector(away.normalize().setY(away.y + 0.6), (1 - d / safe) * 2.5);
    }
    want.normalize();
    yaw += angle(Math.atan2(-want.x, -want.z) - yaw) * Math.min(1, dt * 2.5);
    pitch += (Math.asin(THREE.MathUtils.clamp(want.y, -1, 1)) - pitch) * Math.min(1, dt * 2.5);
    const left = dist - target.w.r - 13;
    thrust = 1;
    speed = THREE.MathUtils.damp(speed, THREE.MathUtils.clamp(left * 1.2, 0, 55), 2.5, dt);
    if (left < 2) target = null;
  } else {
    yaw += turn * 1.8 * dt;
    speed = THREE.MathUtils.damp(speed, busy() ? 0 : thrust * maxSpeed, 1.8, dt);
    if (!drag && !climb) pitch = THREE.MathUtils.damp(pitch, 0, 0.6, dt);
  }
  lift = THREE.MathUtils.damp(lift, busy() ? 0 : climb * 16, 3, dt);

  forward.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
  ship.position.addScaledVector(forward, speed * dt);
  ship.position.y += lift * dt;
  // tidak menembus planet, dan tidak tersesat terlalu jauh
  near = null;
  let best = Infinity;
  for (const o of worlds) {
    away.copy(ship.position).sub(o.g.position);
    const d = away.length(), min = o.w.r + 3;
    if (d < min) ship.position.copy(o.g.position).addScaledVector(away.normalize(), min);
    const gap = d - o.w.r;
    if (gap < 18 && gap < best) { best = gap; near = o; }
  }
  if (ship.position.length() > 420) ship.position.setLength(420);

  ship.rotation.set(pitch, yaw, 0);
  hull.rotation.z = THREE.MathUtils.damp(hull.rotation.z, turn * 0.6, 5, dt);
  hull.position.y = calm ? 0 : Math.sin(time * 1.8) * 0.12;
  for (const f of flames) f.scale.set(1, 0.4 + Math.abs(speed) / 22 + (calm ? 0 : Math.random() * 0.2), 1);

  want.copy(forward).multiplyScalar(-9).add(ship.position);
  want.y += 3.2;
  camera.position.lerp(want, 1 - Math.exp(-5 * dt));
  away.copy(ship.position).addScaledVector(forward, 10);
  away.y += 1;
  look.lerp(away, 1 - Math.exp(-8 * dt));
  camera.lookAt(look);
  sky.position.copy(camera.position);

  // debu selalu berada di sekitar pesawat
  for (let i = 0; i < dustPos.length; i++) {
    const c = ship.position.getComponent(i % 3);
    if (dustPos[i] - c > 40) dustPos[i] -= 80;
    else if (dustPos[i] - c < -40) dustPos[i] += 80;
  }
  dustGeo.attributes.position.needsUpdate = true;

  if (!calm) for (const [obj, axis, v] of spinners) obj.rotation[axis] += v * dt;
  for (const b of billboards) b.lookAt(camera.position);
  for (const o of worlds) o.label.visible = o !== near; // jangan menutupi layar saat sudah dekat

  const dock = $id("dock");
  dock.hidden = !near || busy();
  if (!dock.hidden) {
    const text = `${TEXT[LANG].land} ${tr(near.w.name)} (E)`;
    if (dock.textContent !== text) dock.textContent = text;
  }
  renderer.render(scene, camera);
  radar();
  focus();
});
