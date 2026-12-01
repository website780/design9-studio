import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { clamp, lerp, type FrameState, type Scene } from "../useScene";

/*
 * The galley kitchen from the last story photograph, built as a model and taken apart element
 * by element. Stage 0 is the finished kitchen seen from the same spot as the photograph; the
 * later stages switch to an x-ray view where everything is ghosted except one element, which
 * stays in its real material.
 *
 * Room: x 0 → L along the kitchen (window at the far end), z −W/2 (hob wall) → +W/2 (sink wall).
 */

type Cat = "walls" | "floor" | "ceiling" | "cabinets" | "counters" | "fixtures";
const CATS: Cat[] = ["walls", "floor", "ceiling", "cabinets", "counters", "fixtures"];
const HIGHLIGHT: (Cat | null)[] = [null, "walls", "floor", "ceiling", "cabinets", "counters", "fixtures"];
export const STRUCTURE_STAGES = HIGHLIGHT.length;
// how solid an element is while it is the highlighted one (enclosing elements stay see-through)
const SHOW: Partial<Record<Cat, number>> = { walls: 0.42, ceiling: 0.7 };

// camera per stage: position, target, vertical field of view, near plane, ceiling lift
type View = { pos: [number, number, number]; tgt: [number, number, number]; fov: number; near: number; lift: number };
const VIEWS: View[] = [
  { pos: [1.95, 1.48, 2.65], tgt: [1.95, 1.48, -1.25], fov: 50, near: 2.08, lift: 0 }, // as in the photograph
  { pos: [6.9, 5.4, 6.3], tgt: [1.7, 1.2, 0], fov: 32, near: 0.1, lift: 0.9 },
  { pos: [3.4, 8.8, 4.4], tgt: [1.7, 0.2, 0], fov: 32, near: 0.1, lift: 1.1 },
  { pos: [-3.9, 0.9, 4.6], tgt: [1.8, 2.9, 0], fov: 36, near: 0.1, lift: 0.8 },
  { pos: [-2.8, 3.9, 0.3], tgt: [2.0, 1.0, 0], fov: 40, near: 0.1, lift: 0.9 },
  { pos: [-0.6, 4.6, 4.2], tgt: [1.9, 0.95, 0], fov: 34, near: 0.1, lift: 0.9 },
  { pos: [-1.3, 2.4, -0.15], tgt: [2.9, 1.5, 0], fov: 46, near: 0.1, lift: 0.9 },
];

const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// ------------------------------------------------------------------ painted textures
function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, rx = 1, ry = 1) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 8;
  return t;
}
function veins(c: CanvasRenderingContext2D, w: number, h: number, r: () => number, n: number, colors: string[], width: [number, number]) {
  for (let i = 0; i < n; i++) {
    let x = r() * w;
    let y = r() * h;
    let a = r() * Math.PI * 2;
    c.beginPath();
    c.moveTo(x, y);
    const steps = 40 + r() * 80;
    for (let s = 0; s < steps; s++) {
      a += (r() - 0.5) * 0.7;
      x += Math.cos(a) * 9;
      y += Math.sin(a) * 9;
      c.lineTo(x, y);
    }
    c.strokeStyle = colors[Math.floor(r() * colors.length)];
    c.lineWidth = width[0] + r() * (width[1] - width[0]);
    c.stroke();
  }
}
const whiteMarble = () =>
  paint(1024, 1024, (c, w, h) => {
    const r = rng(7);
    c.fillStyle = "#efedea";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      const g = c.createRadialGradient(r() * w, r() * h, 0, r() * w, r() * h, 120 + r() * 200);
      g.addColorStop(0, "rgba(214,212,210,0.25)");
      g.addColorStop(1, "rgba(214,212,210,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }
    c.filter = "blur(1.2px)";
    veins(c, w, h, r, 26, ["rgba(120,120,126,0.35)", "rgba(150,150,156,0.28)", "rgba(96,96,102,0.4)"], [0.6, 2.4]);
    c.filter = "none";
    veins(c, w, h, r, 10, ["rgba(110,110,118,0.5)"], [0.4, 1]);
  }, 2, 1.5);
const brownMarble = () =>
  paint(1024, 1024, (c, w, h) => {
    const r = rng(23);
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#8a716a");
    g.addColorStop(1, "#6f5a55");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const tones = ["rgba(196,176,168,0.35)", "rgba(96,74,70,0.4)", "rgba(70,52,52,0.35)", "rgba(214,202,196,0.28)", "rgba(140,104,112,0.32)"];
    for (let i = 0; i < 220; i++) {
      c.fillStyle = tones[Math.floor(r() * tones.length)];
      c.beginPath();
      c.ellipse(r() * w, r() * h, 10 + r() * 70, 6 + r() * 30, r() * Math.PI, 0, Math.PI * 2);
      c.fill();
    }
    c.filter = "blur(1px)";
    veins(c, w, h, r, 70, ["rgba(58,42,40,0.55)", "rgba(70,52,52,0.45)", "rgba(240,232,226,0.55)"], [0.6, 2.6]);
    c.filter = "none";
    veins(c, w, h, r, 30, ["rgba(40,30,30,0.6)", "rgba(250,244,240,0.6)"], [0.3, 1]);
  });
const laminate = () =>
  paint(512, 512, (c, w, h) => {
    const r = rng(5);
    c.fillStyle = "#cbc2b4";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      c.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(90,80,70,0.05)";
      c.fillRect(r() * w, 0, 1 + r() * 4, h);
    }
    for (let i = 0; i < 30; i++) {
      const g = c.createRadialGradient(r() * w, r() * h, 0, r() * w, r() * h, 60 + r() * 120);
      g.addColorStop(0, "rgba(160,150,138,0.18)");
      g.addColorStop(1, "rgba(160,150,138,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }
  });
const greyPanel = () =>
  paint(512, 1024, (c, w, h) => {
    const r = rng(11);
    c.fillStyle = "#b8b1a6";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 50; i++) {
      const g = c.createRadialGradient(r() * w, r() * h, 0, r() * w, r() * h, 80 + r() * 160);
      g.addColorStop(0, "rgba(210,204,196,0.25)");
      g.addColorStop(1, "rgba(210,204,196,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }
    c.fillStyle = "rgba(90,84,78,0.35)";
    for (const y of [0.33, 0.66]) c.fillRect(0, h * y, w, 2);
  });

type Opts = { getYaw?: () => number };

export function createStructure(canvas: HTMLCanvasElement, o: Opts = {}): Scene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.55;
  scene.add(new THREE.HemisphereLight(0xffffff, 0xc9bfb2, 0.7));
  const sun = new THREE.DirectionalLight(0xfff1df, 1.3);
  sun.position.set(9, 6, 2);
  scene.add(sun);

  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 120);
  const trash: { dispose(): void }[] = [env, pmrem];

  // ---------------------------------------------------------------- materials (real finishes)
  const tex = { white: whiteMarble(), brown: brownMarble(), lam: laminate(), grey: greyPanel() };
  Object.values(tex).forEach((t) => trash.push(t));
  const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);
  const FINISH: Record<string, THREE.Material> = {
    plaster: std({ color: "#e8e2d9", roughness: 0.95 }),
    ceiling: std({ color: "#f5f3ef", roughness: 0.95 }),
    floor: std({ map: tex.white, roughness: 0.22 }),
    column: std({ map: tex.grey, roughness: 0.55 }),
    laminate: std({ map: tex.lam, roughness: 0.5 }),
    carcass: std({ color: "#a9a194", roughness: 0.8 }),
    gloss: std({ color: "#f4f2ee", roughness: 0.16 }),
    marble: std({ map: tex.brown, roughness: 0.2 }),
    frosted: std({ color: "#e6cfb0", emissive: "#d9a467", emissiveIntensity: 0.55, roughness: 0.5 }),
    alu: std({ color: "#aaa59d", metalness: 0.7, roughness: 0.32 }),
    gold: std({ color: "#b8894f", metalness: 0.85, roughness: 0.28 }),
    steel: std({ color: "#5a5d61", metalness: 0.65, roughness: 0.32 }),
    black: std({ color: "#1b1b1d", roughness: 0.35 }),
    glass: std({ color: "#c4d4de", roughness: 0.05, transparent: true, opacity: 0.28 }),
    led: new THREE.MeshBasicMaterial({ color: "#fff1d6" }),
    blind: std({ color: "#f2f1ec", roughness: 0.7 }),
    chrome: std({ color: "#d6d9dc", metalness: 0.9, roughness: 0.14 }),
    shelf: std({ color: "#3a3532", roughness: 0.6 }),
    wood: std({ color: "#8a6a4a", roughness: 0.6 }),
    spice: std({ color: "#9a5a2e", roughness: 0.5 }),
    leaf: std({ color: "#5e7d46", roughness: 0.85 }),
  };
  Object.values(FINISH).forEach((m) => trash.push(m));

  // ---------------------------------------------------------------- geometry collection
  const parts = new Map<string, THREE.BufferGeometry[]>(); // `${cat}|${finish}`
  const put = (cat: Cat, finish: string, g: THREE.BufferGeometry) => {
    const k = `${cat}|${finish}`;
    if (!parts.has(k)) parts.set(k, []);
    parts.get(k)!.push(g.index ? g.toNonIndexed() : g);
    if (g.index) g.dispose();
  };
  /** a box between two corners */
  const box = (cat: Cat, finish: string, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
    if (x1 - x0 < 1e-4 || y1 - y0 < 1e-4 || z1 - z0 < 1e-4) return;
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    put(cat, finish, g);
  };
  const cyl = (cat: Cat, finish: string, x: number, y0: number, z: number, r: number, h: number, seg = 24) => {
    const g = new THREE.CylinderGeometry(r, r, h, seg);
    g.translate(x, y0 + h / 2, z);
    put(cat, finish, g);
  };
  const ball = (cat: Cat, finish: string, x: number, y: number, z: number, r: number) => {
    const g = new THREE.SphereGeometry(r, 14, 10);
    g.translate(x, y, z);
    put(cat, finish, g);
  };

  const L = 3.4; // length
  const Z0 = -1.25; // hob wall
  const Z1 = 1.25; // sink wall
  const H = 3.0;
  const T = 0.12;

  // ---------------------------------------------------------------- walls
  box("walls", "plaster", -T, L + T, 0, H, Z0 - T, Z0); // hob wall
  box("walls", "plaster", -T, L + T, 0, H, Z1, Z1 + T); // sink wall
  // window wall, clad in marble around the opening
  const WZ0 = -0.85;
  const WZ1 = 0.75;
  const WY0 = 0.95;
  const WY1 = 2.65;
  box("walls", "marble", L, L + T, 0, WY0, Z0, Z1);
  box("walls", "marble", L, L + T, WY1, H, Z0, Z1);
  box("walls", "marble", L, L + T, WY0, WY1, Z0, WZ0);
  box("walls", "plaster", L, L + T, WY0, WY1, WZ1, Z1);
  // entry wall either side of the doorway
  box("walls", "plaster", -T, 0, 0, H, Z0, -0.62);
  box("walls", "plaster", -T, 0, 0, H, 0.75, Z1);
  box("walls", "plaster", -T, 0, 2.3, H, -0.62, 0.75);
  // structural column at the entry (grey panel) and the marble-clad pier by the window
  box("walls", "column", 0, 0.32, 0, H, Z0, -0.62);
  box("walls", "marble", 2.98, 3.22, 0, H, 0.85, Z1);

  // ---------------------------------------------------------------- floor
  box("floor", "floor", 0, L, -0.06, 0, Z0, Z1);

  // ---------------------------------------------------------------- ceiling (lifts away in the x-ray views)
  box("ceiling", "ceiling", -T, L + T, H, H + 0.08, Z0 - T, Z1 + T);
  box("ceiling", "ceiling", 0, 0.52, 2.55, H, -0.62, Z1); // bulkhead over the entry
  for (const z of [-0.58, 0.02, 0.6]) box("ceiling", "led", 0.6, L - 0.15, H - 0.012, H, z - 0.015, z + 0.015);

  // ---------------------------------------------------------------- cabinetry
  // hob side: plinth with a light line, carcass, then fronts
  box("cabinets", "shelf", 0.74, L, 0, 0.1, Z0, -0.72);
  box("cabinets", "led", 0.74, L, 0.02, 0.045, -0.725, -0.715);
  box("cabinets", "carcass", 0.74, L, 0.1, 0.86, Z0, -0.69);
  const fronts = (cols: number[], rows: number[][], z: number, dir: 1 | -1) => {
    cols.slice(0, -1).forEach((x0, i) => {
      const x1 = cols[i + 1];
      rows[i].forEach((y1, j, arr) => {
        const y0 = arr[j + 1] ?? 0.1;
        box("cabinets", "laminate", x0 + 0.003, x1 - 0.003, y0 + 0.003, y1 - 0.003, dir > 0 ? z : z - 0.02, dir > 0 ? z + 0.02 : z);
        if (y1 - y0 > 0.3 && arr.length > 1)
          box("cabinets", "gold", x0 + 0.02, x1 - 0.02, y1 - 0.016, y1 - 0.006, dir > 0 ? z + 0.019 : z - 0.024, dir > 0 ? z + 0.024 : z - 0.019);
      });
    });
  };
  fronts([0.74, 1.33, 1.92, 2.51, 3.1, L], [[0.86], [0.86, 0.66, 0.49], [0.86, 0.49], [0.86, 0.66, 0.49], [0.86]], -0.69, 1);
  // tall pull-out pantry with wire baskets
  box("cabinets", "laminate", 0.32, 0.35, 0, 2.22, Z0, -0.67);
  box("cabinets", "laminate", 0.71, 0.74, 0, 2.22, Z0, -0.67);
  box("cabinets", "laminate", 0.32, 0.74, 2.19, 2.22, Z0, -0.67);
  box("cabinets", "shelf", 0.35, 0.71, 0, 2.19, Z0, Z0 + 0.02);
  const pr = rng(3);
  for (const y of [0.22, 0.58, 0.94, 1.3, 1.66, 2.0]) {
    box("cabinets", "alu", 0.36, 0.7, y, y + 0.01, Z0 + 0.05, -0.72);
    box("cabinets", "alu", 0.36, 0.7, y + 0.01, y + 0.1, -0.73, -0.72);
    for (let k = 0; k < 3; k++) {
      const x = 0.4 + k * 0.1 + pr() * 0.02;
      box("cabinets", ["wood", "spice", "leaf"][k % 3], x, x + 0.07, y + 0.01, y + 0.08 + pr() * 0.12, -1.05, -0.9);
    }
  }
  // frosted-glass wall units with aluminium frames
  for (const [x0, x1] of [
    [0.74, 1.6],
    [2.45, 3.28],
  ]) {
    box("cabinets", "gloss", x0, x1, 1.52, 2.2, Z0, -0.93);
    for (const [y0, y1] of [
      [1.52, 1.86],
      [1.86, 2.2],
    ]) {
      const f = 0.025;
      box("cabinets", "alu", x0, x1, y0, y0 + f, -0.93, -0.9);
      box("cabinets", "alu", x0, x1, y1 - f, y1, -0.93, -0.9);
      box("cabinets", "alu", x0, x0 + f, y0, y1, -0.93, -0.9);
      box("cabinets", "alu", x1 - f, x1, y0, y1, -0.93, -0.9);
      box("cabinets", "frosted", x0 + f, x1 - f, y0 + f, y1 - f, -0.925, -0.91);
    }
    box("cabinets", "led", x0 + 0.04, x1 - 0.04, 1.512, 1.52, -1.0, -0.95);
  }
  // white gloss loft, full width, six doors
  box("cabinets", "carcass", 0.32, L, 2.24, 2.96, Z0, -0.82);
  for (let k = 0; k < 6; k++) {
    const x0 = 0.32 + ((L - 0.32) * k) / 6;
    const x1 = 0.32 + ((L - 0.32) * (k + 1)) / 6;
    box("cabinets", "gloss", x0 + 0.003, x1 - 0.003, 2.243, 2.957, -0.82, -0.8);
  }
  // sink side
  box("cabinets", "shelf", 0.98, 2.96, 0, 0.1, 0.72, Z1);
  box("cabinets", "led", 0.98, 2.96, 0.02, 0.045, 0.715, 0.725);
  box("cabinets", "carcass", 0.98, 2.96, 0.1, 0.86, 0.69, Z1);
  fronts([0.98, 1.47, 1.96, 2.46, 2.96], [[0.86], [0.86], [0.86, 0.49], [0.86, 0.49]], 0.69, -1);
  box("cabinets", "carcass", 0.98, 2.96, 1.6, 2.24, 0.93, Z1);
  for (let k = 0; k < 5; k++) {
    const x0 = 0.98 + (1.98 * k) / 5;
    const x1 = 0.98 + (1.98 * (k + 1)) / 5;
    box("cabinets", "gloss", x0 + 0.003, x1 - 0.003, 1.603, 2.237, 0.91, 0.93);
  }
  box("cabinets", "carcass", 0.95, 2.98, 2.3, 2.96, 0.82, Z1);
  for (let k = 0; k < 5; k++) {
    const x0 = 0.95 + (2.03 * k) / 5;
    const x1 = 0.95 + (2.03 * (k + 1)) / 5;
    box("cabinets", "gloss", x0 + 0.003, x1 - 0.003, 2.303, 2.957, 0.8, 0.82);
  }

  // ---------------------------------------------------------------- counters & backsplash (brown marble)
  box("counters", "marble", 0.72, L, 0.86, 0.92, Z0, -0.64);
  box("counters", "marble", 0.72, L, 0.83, 0.86, -0.67, -0.64);
  box("counters", "marble", 0.72, 0.76, 0.92, 1.0, Z0, -0.64);
  box("counters", "marble", 0.74, L, 0.92, 2.24, Z0, Z0 + 0.012);
  box("counters", "marble", 0.96, 2.98, 0.86, 0.92, 0.64, Z1);
  box("counters", "marble", 0.96, 2.98, 0.83, 0.86, 0.64, 0.67);
  box("counters", "marble", 2.94, 2.98, 0.92, 1.0, 0.64, Z1);
  box("counters", "marble", 0.98, 2.98, 0.92, 1.6, Z1 - 0.012, Z1);

  // ---------------------------------------------------------------- window, blinds and appliances
  const F = 0.05;
  box("fixtures", "black", L - 0.02, L + 0.04, WY0 - 0.04, WY0, WZ0, WZ1); // sill
  box("fixtures", "black", L, L + 0.06, WY0, WY0 + F, WZ0, WZ1);
  box("fixtures", "black", L, L + 0.06, WY1 - F, WY1, WZ0, WZ1);
  box("fixtures", "black", L, L + 0.06, WY0, WY1, WZ0, WZ0 + F);
  box("fixtures", "black", L, L + 0.06, WY0, WY1, WZ1 - F, WZ1);
  box("fixtures", "black", L, L + 0.06, WY0, WY1, -0.07, -0.03);
  box("fixtures", "glass", L + 0.02, L + 0.03, WY0 + F, WY1 - F, WZ0 + F, WZ1 - F);
  box("fixtures", "black", L - 0.1, L - 0.03, 2.58, 2.66, WZ0 + 0.03, WZ1 - 0.03); // blind head rail
  for (let y = 1.72; y < 2.56; y += 0.034) box("fixtures", "blind", L - 0.085, L - 0.045, y, y + 0.024, WZ0 + 0.05, WZ1 - 0.05);
  // hob with two burners, a stock pot and a wok
  box("fixtures", "black", 1.98, 2.62, 0.92, 0.932, -1.16, -0.74);
  for (const x of [2.14, 2.46]) {
    cyl("fixtures", "steel", x, 0.932, -0.95, 0.085, 0.018);
    cyl("fixtures", "black", x, 0.95, -0.95, 0.05, 0.012);
  }
  cyl("fixtures", "chrome", 2.14, 0.962, -0.95, 0.11, 0.17);
  cyl("fixtures", "chrome", 2.46, 0.962, -0.95, 0.15, 0.05);
  box("fixtures", "black", 2.6, 2.86, 0.98, 0.995, -0.97, -0.93); // wok handle
  // utensil rail with spice jars, a stand mixer and a bread box
  box("fixtures", "chrome", 2.55, 3.2, 1.42, 1.43, -1.21, -1.2);
  for (let k = 0; k < 7; k++) cyl("fixtures", "chrome", 2.62 + k * 0.07, 1.18, -1.2, 0.008, 0.24, 8);
  box("fixtures", "alu", 2.95, 3.22, 1.47, 1.5, -1.24, -1.15);
  for (let k = 0; k < 5; k++) cyl("fixtures", "spice", 2.98 + k * 0.05, 1.5, -1.19, 0.018, 0.07, 10);
  box("fixtures", "chrome", 3.06, 3.26, 0.92, 0.95, -1.12, -0.86);
  box("fixtures", "chrome", 3.18, 3.26, 0.95, 1.28, -1.1, -0.88);
  cyl("fixtures", "chrome", 3.11, 0.95, -0.98, 0.07, 0.12);
  box("fixtures", "black", 0.86, 1.16, 0.92, 1.03, -1.12, -0.92);
  // sink with a tall pull-down tap, a few greens on the counter
  box("fixtures", "steel", 1.25, 1.85, 0.905, 0.921, 0.76, 1.12);
  cyl("fixtures", "chrome", 1.55, 0.92, 1.17, 0.018, 0.48, 12);
  box("fixtures", "chrome", 1.53, 1.57, 1.36, 1.39, 0.98, 1.18);
  cyl("fixtures", "chrome", 1.55, 1.2, 0.99, 0.016, 0.17, 12);
  const lr = rng(9);
  for (let k = 0; k < 9; k++) ball("fixtures", "leaf", 1.02 + lr() * 0.22, 0.96 + lr() * 0.05, 0.86 + lr() * 0.2, 0.035 + lr() * 0.03);
  // double-door fridge
  box("fixtures", "steel", 0.05, 0.94, 0, 1.95, 0.58, Z1);
  box("fixtures", "black", 0.49, 0.5, 0.02, 1.93, 0.575, 0.58);
  box("fixtures", "black", 0.06, 0.93, 0.97, 0.98, 0.575, 0.58);
  for (const x of [0.43, 0.56]) box("fixtures", "chrome", x, x + 0.015, 0.25, 1.75, 0.545, 0.575);

  // ---------------------------------------------------------------- build meshes: finishes, ghosts, edges
  const room = new THREE.Group();
  const lid = new THREE.Group(); // the ceiling, lifted in the x-ray views
  scene.add(room, lid);
  type Layer = { solids: { mat: THREE.Material; base: number }[]; ghost: THREE.MeshBasicMaterial; edge: THREE.LineBasicMaterial };
  const layers = {} as Record<Cat, Layer>;
  for (const cat of CATS) {
    const ghost = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
    const edge = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
    trash.push(ghost, edge);
    layers[cat] = { solids: [], ghost, edge };
    const parent = cat === "ceiling" ? lid : room;
    const all: THREE.BufferGeometry[] = [];
    for (const [key, geos] of parts) {
      const [c, finish] = key.split("|");
      if (c !== cat) continue;
      const merged = mergeGeometries(geos, false);
      geos.forEach((g) => g.dispose());
      if (!merged) continue;
      const mat = FINISH[finish].clone();
      const base = (mat as THREE.MeshStandardMaterial).opacity ?? 1;
      mat.transparent = true;
      trash.push(mat, merged);
      parent.add(new THREE.Mesh(merged, mat));
      layers[cat].solids.push({ mat, base });
      all.push(merged);
    }
    const whole = mergeGeometries(all, false);
    if (whole) {
      const gm = new THREE.Mesh(whole, ghost);
      gm.renderOrder = 2;
      const eg = new THREE.EdgesGeometry(whole, 25);
      const em = new THREE.LineSegments(eg, edge);
      em.renderOrder = 3;
      parent.add(gm, em);
      trash.push(whole, eg);
    }
  }

  const stageIsOpaque = (cat: Cat) => (SHOW[cat] ?? 1) >= 1;
  const pos = new THREE.Vector3();
  const tgt = new THREE.Vector3();
  const off = new THREE.Vector3();
  let aspect = 1;

  return {
    resize(w, h) {
      renderer.setSize(w, h, false);
      aspect = w / h;
      camera.aspect = aspect;
    },
    render({ p, mx, my, t }: FrameState) {
      // stage k holds, then blends into k + 1 around the boundary
      const s = clamp(p) * STRUCTURE_STAGES - 0.5;
      const k = clamp(Math.floor(s), 0, STRUCTURE_STAGES - 1);
      const n = Math.min(k + 1, STRUCTURE_STAGES - 1);
      const f = s < 0 ? 0 : smooth(0.3, 0.7, s - k);
      // the finished kitchen fades a little ahead of the camera leaving it
      const fs = k === 0 ? smooth(0, 0.55, f) : f;

      for (const cat of CATS) {
        const look = (stage: number) =>
          stage === 0
            ? { solid: 1, ghost: 0, edge: 0 }
            : HIGHLIGHT[stage] === cat
              ? { solid: SHOW[cat] ?? 1, ghost: 0, edge: 0.9 }
              : { solid: 0, ghost: 0.05, edge: 0.3 };
        const A = look(k);
        const B = look(n);
        const solid = lerp(A.solid, B.solid, fs);
        const L2 = layers[cat];
        for (const { mat, base } of L2.solids) {
          mat.opacity = solid * base;
          mat.depthWrite = solid > 0.97 && stageIsOpaque(cat);
          mat.visible = solid > 0.004;
        }
        L2.ghost.opacity = lerp(A.ghost, B.ghost, f);
        L2.ghost.visible = L2.ghost.opacity > 0.004;
        L2.edge.opacity = lerp(A.edge, B.edge, f);
        L2.edge.visible = L2.edge.opacity > 0.004;
      }

      const A = VIEWS[k];
      const B = VIEWS[n];
      pos.set(lerp(A.pos[0], B.pos[0], f), lerp(A.pos[1], B.pos[1], f), lerp(A.pos[2], B.pos[2], f));
      tgt.set(lerp(A.tgt[0], B.tgt[0], f), lerp(A.tgt[1], B.tgt[1], f), lerp(A.tgt[2], B.tgt[2], f));
      lid.position.y = lerp(A.lift, B.lift, f);

      // tall screens: step back from the model, widen the inside view
      const narrow = aspect < 1;
      off.subVectors(pos, tgt);
      const inside = lerp(k === 0 ? 1 : 0, n === 0 ? 1 : 0, f);
      if (narrow) off.multiplyScalar(lerp(1.6, 1, inside));
      // drift, pointer and drag turn the view around the target
      const yaw = Math.sin(t * 0.12) * 0.03 * (1 - inside) + mx * 0.05 + (o.getYaw?.() ?? 0) * (1 - inside * 0.8);
      off.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
      camera.position.copy(tgt).add(off);
      camera.position.y += my * 0.15;
      camera.lookAt(tgt);
      camera.fov = lerp(A.fov, B.fov, f) * (narrow ? lerp(1, 1.35, inside) : 1);
      camera.near = lerp(A.near, B.near, f);
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    },
    dispose() {
      trash.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
