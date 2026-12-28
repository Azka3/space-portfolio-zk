/* data.js — EDIT DI SINI: email, skill, dan project (diambil dari portfolio lama) */

// Email tujuan form kontak
const EMAIL = "azkazakiyan3@gmail.com";

// Skill: [nama, deskripsi, level 0-100, kanji dekorasi]
const SKILLS = [
  [
    "Blender",
    {
      id: "3D modeling, sculpting, texturing, dan render.",
      en: "3D modeling, sculpting, texturing, and rendering.",
    },
    90,
    "立",
  ],
  [
    "Unity",
    { id: "Game programming C#: gameplay, UI, fisika.", en: "C# game programming: gameplay, UI, physics." },
    85,
    "統",
  ],
  [
    "Godot",
    { id: "Game 2D/3D dengan GDScript yang ringan.", en: "Lightweight 2D/3D games with GDScript." },
    80,
    "森",
  ],
  [
    "Roblox Studio",
    { id: "Scripting Luau, map, dan sistem game.", en: "Luau scripting, maps, and game systems." },
    85,
    "箱",
  ],
  [
    "Website",
    {
      id: "HTML, CSS, JavaScript: responsif dan interaktif.",
      en: "HTML, CSS, JavaScript: responsive and interactive.",
    },
    80,
    "網",
  ],
  [
    "Figma UI/UX",
    { id: "Wireframe, prototype, dan design system.", en: "Wireframes, prototypes, and design systems." },
    85,
    "絵",
  ],
  [
    "Android Studio",
    { id: "Aplikasi Android native dan antarmuka mobile.", en: "Native Android apps and mobile interfaces." },
    75,
    "機",
  ],
];

const PROJECTS = [
  {
    judul: { id: "Gereja", en: "Church" },
    deskripsi: {
      id: "Gereja fantasi.",
      en: "A fantasy church.",
    },
    tags: ["Blender", "Texturing"],
    kategori: ["Blender"],
    kanji: "遊",
    foto: ["images/blender/cruch.jpg", "images/blender/cruch1.jpg"],
  },
  {
    judul: { id: "Mansion", en: "Mansion" },
    deskripsi: {
      id: "Rumah besar di dunia fantasi anime",
      en: "A mansion house in an anime fantasy world.",
    },
    tags: ["Blender", "Texturing"],
    kategori: ["Blender"],
    kanji: "像",
    foto: ["images/blender/mansion.jpg"],
  },
  {
    judul: { id: "Shimonada stasiun", en: "Shimonada Station" },
    deskripsi: {
      id: "Shimoda stasiun dimana pemandangan nya indah yang mengarah ke lautan.",
      en: "Shimonada Station where the view is beautiful and looks out to the ocean.",
    },
    tags: ["Blender", "Texturing"],
    kategori: ["Blender"],
    kanji: "網",
    foto: ["images/blender/shimonada.jpg", "images/blender/train.jpg", "images/blender/train1.jpg", "images/blender/train2.jpg", "images/blender/train3.jpg"], 
  },
  {
    judul: { id: "Gempa Detektor", en: "Earthquake Detector" },
    deskripsi: {
      id: "Aplikasi mobile untuk melihat berita gempa cuaca.",
      en: "A mobile app for viewing earthquake news.",
    },
    tags: ["Android Studio", "UI/UX"],
    kategori: ["Android", "Figma"],
    kanji: "機",
    foto: ["images/android/gempa.jpg"],
  },
  {
    judul: { id: "Roblox Recursive game", en: "Roblox Recursive Game" },
    deskripsi: {
      id: "Game horor bernama recursive di Roblox.",
      en: "A horror game called recursive on Roblox.",
    },
    tags: ["Roblox Studio", "LuaScript"],
    kategori: ["Roblox"],
    kanji: "森",
    foto: ["images/roblok/r1.jpeg", "images/roblok/r2.jpeg"],
  },
  {
    judul: { id: "Kelas website informatika", en: "Class Website Informatika" },
    deskripsi: {
      id: "Kelas website informatika universitas al-ghifari.",
      en: "A class project for creating a website in the field of informatika at Al-Ghifari University.",
    },
    tags: ["Website", "figma"],
    kategori: ["Website"],
    kanji: "森",
    foto: ["images/web/w1.png",],
    link: "https://gallery-informatika.vercel.app/", 
  },
  {
    judul: { id: "Media Downloader", en: "Media Downloader" },
    deskripsi: {
      id: "Tempat download media atau foto secara offline",
      en: "Place to download media or photos offline",
    },
    tags: ["Website", "figma"],
    kategori: ["Website"],
    kanji: "森",
    foto: ["images/web/w2.png",],
    link: "https://github.com/Azka3/zkdownloader",
  },
  {
    judul: { id: "Aplikasi Islam", en: "Islamic Application" },
    deskripsi: {
      id: "Desain aplikasi islam.",
      en: "Design for an Islamic application.",
    },
    tags: ["Figma", "UI/UX"],
    kategori: ["Figma"],
    kanji: "機",
    foto: ["images/figma/islamic_app1.png", "images/figma/islamic_app2.png",],
    fit: "contain", // tampilkan gambar utuh (tidak dipotong), cocok untuk desain layar HP
  },
];
