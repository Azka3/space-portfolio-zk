/* ui.js — teks ID/EN, isi tiap planet, panel. EDIT isi planet di WORLDS. */
const TEXT = {
  id: {
    hello: "Portfolio yang bisa dijelajahi", lead: "Game developer & 3D artist. Naiki pesawatmu, terbang ke planet mana saja, lalu mendarat untuk melihat isinya.",
    go: "Luncurkan", map: "Peta planet", visited: "planet dikunjungi", land: "Mendarat di", all: "Semua planet sudah dijelajahi. Terima kasih sudah mampir!",
    help: "W/S maju-mundur · A/D belok · Spasi/C naik-turun · Shift ngebut · seret mouse untuk mengarahkan · E mendarat",
    visit: "Kunjungi ↗", copy: "Salin email", copied: "Tersalin",
  },
  en: {
    hello: "A portfolio you can explore", lead: "Game developer & 3D artist. Board your ship, fly to any planet, and land to see what's there.",
    go: "Launch", map: "Planet map", visited: "planets visited", land: "Land on", all: "You've explored every planet. Thanks for stopping by!",
    help: "W/S thrust · A/D turn · Space/C up-down · Shift boost · drag mouse to steer · E land",
    visit: "Visit ↗", copy: "Copy email", copied: "Copied",
  },
};
const inCat = (...c) => PROJECTS.filter((p) => p.kategori.some((k) => c.includes(k)));
/* pos = [x, y, z], r = jari-jari planet */
const WORLDS = [
  { id: "nama", pos: [0, 0, -70], r: 12, color: "#4a63e0", name: { id: "Planet Azka", en: "Planet Azka" },
    text: { id: "Halo! Nama saya Azka Zakiyyan Khisbhan Ali. Mahasiswa Informatika di Universitas Al-Ghifari Bandung, game developer dan 3D artist.", en: "Hi! I'm Azka Zakiyyan Khisbhan Ali, an Informatics student at Al-Ghifari University, Bandung, a game developer and 3D artist." } },
  { id: "tentang", pos: [-85, 6, -115], r: 10, color: "#3fae7a", name: { id: "Tentang saya", en: "About me" },
    text: { id: "Saya senang membuat hal yang bisa dilihat, dimainkan, dan disentuh. Bagi saya desain dan kode tidak terpisah: antarmuka yang rapi di Figma harus terasa mulus saat dijalankan, dan dunia 3D harus punya cerita di balik setiap detailnya.", en: "I love making things you can see, play, and touch. To me design and code aren't separate: a clean Figma interface should feel smooth once it runs, and a 3D world should have a story behind every detail." } },
  { id: "skill", pos: [90, -4, -110], r: 10, color: "#9a63d9", ring: true, name: { id: "Planet Skill", en: "Skill Planet" }, skills: true,
    text: { id: "Alat yang saya pakai untuk berkarya.", en: "The tools I create with." } },
  { id: "blender", pos: [135, 18, -225], r: 13, color: "#e2793f", name: { id: "Dunia 3D", en: "3D World" }, projects: inCat("Blender"),
    text: { id: "Karya Blender saya.", en: "My Blender work." } },
  { id: "game", pos: [-135, -14, -230], r: 11, color: "#d4486b", name: { id: "Planet Game", en: "Game Planet" }, projects: inCat("Roblox"),
    text: { id: "Game yang saya buat.", en: "Games I've made." } },
  { id: "app", pos: [5, 24, -250], r: 12, color: "#35a7c9", ring: true, name: { id: "Planet Web & App", en: "Web & App Planet" }, projects: inCat("Website", "Android", "Figma"),
    text: { id: "Website, aplikasi Android, dan desain antarmuka.", en: "Websites, Android apps, and interface design." } },
  { id: "kontak", pos: [0, -8, 75], r: 8, color: "#c7cbe8", station: true, name: { id: "Stasiun Kontak", en: "Contact Station" }, contact: true,
    text: { id: "Punya ide game, website, atau aplikasi? Kirim transmisi ke saya.", en: "Got an idea for a game, website, or app? Send me a transmission." } },
];

const $ = (s) => document.querySelector(s);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
};
let LANG = store.get("lang");
if (!TEXT[LANG]) LANG = (navigator.language || "en").startsWith("id") ? "id" : "en";
const tr = (v) => (typeof v === "object" ? v[LANG] : v);
const visited = new Set((store.get("visited") || "").split(",").filter((id) => WORLDS.some((w) => w.id === id)));
let openWorld = null;

function el(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
}
const link = (text, href) => el("a", { className: "btn", textContent: text, href, target: "_blank", rel: "noopener" });
function zoom(src) {
  const z = el("img", { id: "zoom", src, alt: "" });
  z.onclick = () => z.remove();
  document.body.append(z);
}
/* Catatan tulisan tangan dan jenis tiap planet */
const DECOR = {
  nama: { kind: { id: "Planet rumah", en: "Home planet" }, note: { id: "selamat datang, penjelajah!", en: "welcome aboard, explorer!" } },
  tentang: { kind: { id: "Planet hijau", en: "Green planet" }, note: { id: "sedikit cerita tentang saya", en: "a little story about me" } },
  skill: { kind: { id: "Planet bercincin", en: "Ringed planet" }, note: { id: "isi kotak perkakas saya", en: "inside my toolbox" } },
  blender: { kind: { id: "Galeri orbit", en: "Orbital gallery" }, note: { id: "dibentuk poligon demi poligon", en: "shaped polygon by polygon" } },
  game: { kind: { id: "Zona bermain", en: "Play zone" }, note: { id: "siap main?", en: "ready to play?" } },
  app: { kind: { id: "Dunia digital", en: "Digital world" }, note: { id: "dari desain sampai jadi", en: "from design to done" } },
  kontak: { kind: { id: "Stasiun pemancar", en: "Relay station" }, note: { id: "saya tunggu kabarnya!", en: "looking forward to hearing from you!" } },
};
const PILLARS = [
  ["◉", { id: "Dilihat", en: "Seen" }, { id: "Model 3D dan desain antarmuka.", en: "3D models and interface design." }],
  ["▶", { id: "Dimainkan", en: "Played" }, { id: "Game di Unity, Godot, dan Roblox.", en: "Games in Unity, Godot, and Roblox." }],
  ["✦", { id: "Disentuh", en: "Touched" }, { id: "Website dan aplikasi Android.", en: "Websites and Android apps." }],
];
const div = (className, ...kids) => el("div", { className }, ...kids);
const say = (tag, textContent, className = "") => el(tag, { textContent, className });
const chips = (list) => div("chips", ...list.map((x) => say("span", x)));

function skillCard([name, desc, level]) {
  const gauge = div("gauge", say("span", level + ""));
  gauge.style.setProperty("--v", level);
  return div("card skill", gauge, div("", say("h3", name), say("p", tr(desc))));
}
function projectCard(p, n) {
  const cover = el("img", { src: p.foto[0], alt: tr(p.judul), className: "cover" + (p.fit === "contain" ? " contain" : ""), loading: "lazy" });
  cover.onclick = () => zoom(cover.src);
  const card = div("card project", cover);
  if (p.foto.length > 1) {
    const thumbs = div("thumbs", ...p.foto.map((src, i) => {
      const b = el("button", { type: "button", className: i ? "" : "on", ariaLabel: `${tr(p.judul)} ${i + 1}` }, el("img", { src, alt: "" }));
      b.onclick = () => {
        cover.src = src;
        [...thumbs.children].forEach((x) => x.classList.toggle("on", x === b));
      };
      return b;
    }));
    card.append(thumbs);
  }
  card.append(say("span", String(n + 1).padStart(2, "0"), "num"), say("h3", tr(p.judul)), say("p", tr(p.deskripsi)), chips(p.tags));
  if (p.link) card.append(link(TEXT[LANG].visit, p.link));
  return card;
}
function contactTiles() {
  const mail = say("b", EMAIL);
  const copy = el("button", { type: "button", className: "btn", textContent: TEXT[LANG].copy });
  copy.onclick = () => {
    const select = () => getSelection().selectAllChildren(mail);
    if (!navigator.clipboard) return select();
    navigator.clipboard.writeText(EMAIL).then(() => (copy.textContent = TEXT[LANG].copied), select);
  };
  const tile = (label, user, href) => el("a", { className: "card tile", href, target: "_blank", rel: "noopener" }, say("small", label), say("b", user), say("i", "↗"));
  return [
    div("card mailbox", say("small", "Email"), mail, copy),
    tile("GitHub", "Azka3", "https://github.com/Azka3"),
    tile("Instagram", "zk_1980p", "https://www.instagram.com/zk_1980p"),
    tile("Roblox", LANG === "id" ? "Profil game" : "Game profile", "https://www.roblox.com/users/6080159836/profile"),
  ];
}
function fill(w) {
  const i = WORLDS.indexOf(w), d = DECOR[w.id];
  $("#panel").style.setProperty("--c", w.color);
  const orb = div("orbit", div("orb" + (w.station ? " station" : "")), div("moon"));
  if (w.ring) orb.append(div("band"));
  const parts = [
    div("hero", orb, say("small", `${tr(d.kind)} · ${i + 1}/${WORLDS.length}`, "tag"), say("h2", tr(w.name)), say("p", tr(d.note), "note")),
    say("p", tr(w.text), "lead"),
  ];
  if (w.id === "nama") parts.push(chips(["Game Developer", "3D Artist", "UI/UX"]));
  if (w.id === "tentang") parts.push(...PILLARS.map(([icon, title, desc]) => div("card pillar", say("i", icon), div("", say("h3", tr(title)), say("p", tr(desc))))));
  if (w.skills) parts.push(...SKILLS.map(skillCard));
  if (w.projects) parts.push(...w.projects.map(projectCard));
  if (w.contact) parts.push(...contactTiles());
  const next = WORLDS[(i + 1) % WORLDS.length];
  const go = el("button", { type: "button", className: "next" }, say("small", LANG === "id" ? "Tujuan berikutnya" : "Next destination"), say("b", tr(next.name) + " →"));
  go.onclick = () => dispatchEvent(new CustomEvent("flyto", { detail: next.id }));
  parts.push(go);
  parts.forEach((x, k) => x.style.setProperty("--d", Math.min(k, 8) * 60 + "ms"));
  $("#content").replaceChildren(...parts);
}
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast.id);
  toast.id = setTimeout(() => (t.hidden = true), 4000);
}
function openPanel(w) {
  openWorld = w;
  fill(w);
  $("#panel").hidden = false;
  $("#panel").scrollTop = 0;
  $("#close").focus();
  const fresh = !visited.has(w.id);
  visited.add(w.id);
  store.set("visited", [...visited].join(","));
  applyLang();
  if (fresh && visited.size === WORLDS.length) toast(TEXT[LANG].all);
}
function closePanel() {
  openWorld = null;
  $("#panel").hidden = true;
  document.activeElement.blur();
}
function applyLang() {
  document.documentElement.lang = LANG;
  document.querySelectorAll("[data-i]").forEach((e) => (e.textContent = TEXT[LANG][e.dataset.i]));
  $("#count").textContent = `${visited.size}/${WORLDS.length} ${TEXT[LANG].visited}`;
  if (openWorld) fill(openWorld);
  dispatchEvent(new Event("uichange"));
}
$("#close").onclick = closePanel;
$("#lang").onclick = () => { LANG = LANG === "id" ? "en" : "id"; store.set("lang", LANG); applyLang(); };
$("#mapbtn").onclick = () => ($("#list").hidden = !$("#list").hidden);
$("#go").onclick = () => { $("#intro").hidden = true; document.activeElement.blur(); };
applyLang();

/* Kalau 3D gagal: tetap bisa membaca semua planet lewat peta, dan penyebabnya ditampilkan */
let sceneError = "";
addEventListener("error", (e) => (sceneError = e.message || "gagal memuat " + (e.target.src || "file")), true);
addEventListener("load", () => setTimeout(() => {
  if (window.SCENE_OK) return;
  $("#intro").hidden = true;
  $("#list").hidden = false;
  $("#list").replaceChildren(...WORLDS.map((w) => el("button", { type: "button", textContent: tr(w.name), onclick: () => openPanel(w) })));
  document.body.append(el("p", { id: "no3d", textContent: "3D tidak bisa jalan: " + (sceneError || "penyebab tidak diketahui") + ". Pilih planet dari peta." }));
}, 2000));
