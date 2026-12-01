import * as THREE from "three";
import { clamp, ease, lerp, range, type FrameState, type Scene } from "../useScene";

type Opts = { bg: string; ink: string; accent: string };

const out3 = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const bell = (t: number) => Math.sin(Math.PI * clamp(t));

/** one solid part of a piece of furniture, in the piece's own coordinates (y = its base) */
type Part = {
  s?: "box" | "cyl" | "ico";
  /** box: width; cyl: top diameter; ico: diameter */
  w: number;
  h: number;
  /** box: depth; cyl: bottom diameter */
  d: number;
  x?: number;
  y?: number;
  z?: number;
  c: string;
  /** lights up at the end */
  glow?: boolean;
};

// palette
const WALNUT = "#6e5240";
const BLACK = "#2a2725";
const FABRIC = "#8d867c";
const CUSHION = "#a09888";
const LEATHER = "#a3734d";
const LINEN = "#efe9df";
const DUVET = "#d3c6b3";
const HEAD = "#7b6753";
const ACCENT = "#b19777";
const BRASS = "#b5925f";
const SHADE = "#f1e8d8";
const GREEN = "#6c7a5a";
const GREEN2 = "#59674a";

/**
 * The work process as a room that builds itself while you scroll, one stage per step:
 * 01 plan    — seen from above: drawing grid, wall outlines, door swing, dimension lines, then
 *              dashed outlines of where the furniture will go
 * 02 design  — the view tilts into 3D: walls rise as wireframes past a scan plane, the window is
 *              framed, and wireframe furniture grows out of its outlines
 * 03 detail  — paint rises up the walls, oak boards are laid row by row, fluted panels run along
 *              the bedroom wall, glass, skirting and the door go in, the rug unrolls
 * 04 handover— the furniture drops in piece by piece, the lights come on, the camera moves in
 */
export function createRoom(canvas: HTMLCanvasElement, o: Opts): Scene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(new THREE.Color(o.bg), 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap; // soft PCF was folded into this in recent three.js

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  const hemi = new THREE.HemisphereLight(0xfffaf2, 0xd6c9b5, 1.9);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 2.1);
  sun.position.set(6, 11, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 34 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);

  const trash: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(x: T) => (trash.push(x), x);

  const W = 8;
  const D = 6;
  const H = 2.7;
  const T = 0.15; // wall thickness
  const x0 = -W / 2;
  const z0 = -D / 2;

  const lineMat = (color: string, opacity: number) => keep(new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
  type Lines = { geo: THREE.BufferGeometry; count: number };
  const segs = (pts: number[], mat: THREE.Material, dashed = false): Lines => {
    const geo = keep(new THREE.BufferGeometry());
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    const obj = new THREE.LineSegments(geo, mat);
    if (dashed) obj.computeLineDistances();
    scene.add(obj);
    return { geo, count: pts.length / 3 };
  };
  const drawTo = (l: Lines, t: number) => l.geo.setDrawRange(0, Math.floor((l.count * clamp(t)) / 2) * 2);
  const rect = (out: number[], xa: number, xb: number, za: number, zb: number, y: number) =>
    out.push(xa, y, za, xb, y, za, xb, y, za, xb, y, zb, xb, y, zb, xa, y, zb, xa, y, zb, xa, y, za);

  const mats = new Map<string, THREE.MeshLambertMaterial>();
  const lambert = (c: string) => {
    let m = mats.get(c);
    if (!m) mats.set(c, (m = keep(new THREE.MeshLambertMaterial({ color: c }))));
    return m;
  };

  // ---------------------------------------------------------------------------------------
  // 01 · plan
  // ---------------------------------------------------------------------------------------
  const gridPts: number[] = [];
  for (let x = 0; x <= W + 1e-6; x += 0.5) gridPts.push(x0 + x, 0.001, z0, x0 + x, 0.001, z0 + D);
  for (let z = 0; z <= D + 1e-6; z += 0.5) gridPts.push(x0, 0.001, z0 + z, x0 + W, 0.001, z0 + z);
  const gridMat = lineMat(o.ink, 0);
  segs(gridPts, gridMat);

  type Wall = { x1: number; x2: number; z1: number; z2: number; y1: number; y2: number; c: string; order: number };
  const WALLS: Wall[] = [
    // back wall, with a window opening between x −0.7 and 0.7 (sill 0.9, head 2.2)
    { x1: x0 - T, x2: -0.7, z1: z0 - T, z2: z0, y1: 0, y2: H, c: "#ebe5dc", order: 0 },
    { x1: 0.7, x2: x0 + W, z1: z0 - T, z2: z0, y1: 0, y2: H, c: "#ebe5dc", order: 0 },
    { x1: -0.7, x2: 0.7, z1: z0 - T, z2: z0, y1: 0, y2: 0.9, c: "#ebe5dc", order: 0 },
    { x1: -0.7, x2: 0.7, z1: z0 - T, z2: z0, y1: 2.2, y2: H, c: "#ebe5dc", order: 0 },
    // left wall, with the entrance door (z 1.8 – 2.7)
    { x1: x0 - T, x2: x0, z1: z0, z2: 1.8, y1: 0, y2: H, c: "#e4ddd2", order: 1 },
    { x1: x0 - T, x2: x0, z1: 2.7, z2: z0 + D, y1: 0, y2: H, c: "#e4ddd2", order: 1 },
    { x1: x0 - T, x2: x0, z1: 1.8, z2: 2.7, y1: 2.1, y2: H, c: "#e4ddd2", order: 1 },
    // a part-height divider between living room and bedroom, open at the front
    { x1: 0.94, x2: 1.06, z1: z0, z2: 0.3, y1: 0, y2: H, c: "#ded6ca", order: 2 },
  ];

  // wall outlines, window in the wall, the door and its swing
  const planPts: number[] = [];
  WALLS.filter((w) => w.y1 === 0).forEach((w) => rect(planPts, w.x1, w.x2, w.z1, w.z2, 0.004));
  planPts.push(-0.7, 0.004, z0 - T / 2, 0.7, 0.004, z0 - T / 2); // glazing line
  planPts.push(x0, 0.004, 1.8, x0 + 0.9, 0.004, 1.8); // entrance door leaf, open
  for (let i = 0; i < 16; i++) {
    const a1 = (i / 16) * (Math.PI / 2);
    const a2 = ((i + 1) / 16) * (Math.PI / 2);
    planPts.push(x0 + 0.9 * Math.cos(a1), 0.004, 1.8 + 0.9 * Math.sin(a1), x0 + 0.9 * Math.cos(a2), 0.004, 1.8 + 0.9 * Math.sin(a2));
  }
  const planMat = lineMat(o.accent, 1);
  const plan = segs(planPts, planMat);

  // dimension lines with extension lines and ticks, along the back and left walls
  const dimPts: number[] = [];
  const dz = z0 - T - 0.55;
  const dx = x0 - T - 0.55;
  dimPts.push(x0 - T, 0.004, dz, x0 + W, 0.004, dz);
  dimPts.push(x0 - T, 0.004, z0 - T - 0.1, x0 - T, 0.004, dz - 0.12, x0 + W, 0.004, z0 - T - 0.1, x0 + W, 0.004, dz - 0.12);
  dimPts.push(x0 - T - 0.1, 0.004, dz + 0.1, x0 - T + 0.1, 0.004, dz - 0.1, x0 + W - 0.1, 0.004, dz + 0.1, x0 + W + 0.1, 0.004, dz - 0.1);
  dimPts.push(dx, 0.004, z0 - T, dx, 0.004, z0 + D);
  dimPts.push(x0 - T - 0.1, 0.004, z0 - T, dx - 0.12, 0.004, z0 - T, x0 - T - 0.1, 0.004, z0 + D, dx - 0.12, 0.004, z0 + D);
  dimPts.push(dx - 0.1, 0.004, z0 - T + 0.1, dx + 0.1, 0.004, z0 - T - 0.1, dx - 0.1, 0.004, z0 + D + 0.1, dx + 0.1, 0.004, z0 + D - 0.1);
  const dimMat = lineMat(o.ink, 0.55);
  const dims = segs(dimPts, dimMat);

  // ---------------------------------------------------------------------------------------
  // 02 · walls: wireframe that rises, then (03) paint that rises inside it
  // ---------------------------------------------------------------------------------------
  const wallEdgeMat = lineMat(o.ink, 0.8);
  const walls = WALLS.map((w) => {
    const h = w.y2 - w.y1;
    const geo = keep(new THREE.BoxGeometry(w.x2 - w.x1, h, w.z2 - w.z1));
    geo.translate(0, h / 2, 0);
    const g = new THREE.Group();
    g.position.set((w.x1 + w.x2) / 2, w.y1, (w.z1 + w.z2) / 2);
    const edges = new THREE.LineSegments(keep(new THREE.EdgesGeometry(geo)), wallEdgeMat);
    const solid = new THREE.Mesh(geo, lambert(w.c));
    solid.castShadow = solid.receiveShadow = true;
    g.add(edges, solid);
    scene.add(g);
    return { w, h, edges, solid };
  });

  // window frame (02) and glass + sill (03)
  const winPts: number[] = [];
  const wz = z0 - T / 2;
  winPts.push(-0.7, 0.9, wz, 0.7, 0.9, wz, 0.7, 0.9, wz, 0.7, 2.2, wz, 0.7, 2.2, wz, -0.7, 2.2, wz, -0.7, 2.2, wz, -0.7, 0.9, wz);
  winPts.push(0, 0.9, wz, 0, 2.2, wz, -0.7, 1.85, wz, 0.7, 1.85, wz);
  const winMat = lineMat(o.ink, 0.85);
  const frame = segs(winPts, winMat);
  const glassMat = keep(new THREE.MeshBasicMaterial({ color: "#dfe9ec", transparent: true, opacity: 0, side: THREE.DoubleSide }));
  const glass = new THREE.Mesh(keep(new THREE.PlaneGeometry(1.4, 1.3)), glassMat);
  glass.position.set(0, 1.55, wz);
  scene.add(glass);
  const sill = new THREE.Mesh(keep(new THREE.BoxGeometry(1.56, 0.04, 0.26)), lambert(LINEN));
  sill.position.set(0, 0.9, z0 + 0.03);
  sill.castShadow = true;
  scene.add(sill);

  // the entrance door: hung during the materials stage, then swung open
  const doorGeo = keep(new THREE.BoxGeometry(0.9, 2.08, 0.045));
  doorGeo.translate(0.45, 1.04, 0);
  const door = new THREE.Mesh(doorGeo, lambert(WALNUT));
  door.position.set(x0 + 0.02, 0.01, 1.8);
  door.castShadow = door.receiveShadow = true;
  scene.add(door);

  // the scan plane that sweeps up while the walls rise
  const scanMat = keep(
    new THREE.MeshBasicMaterial({ color: o.accent, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
  );
  const scan = new THREE.Mesh(keep(new THREE.PlaneGeometry(W + T, D + T)), scanMat);
  scan.rotation.x = -Math.PI / 2;
  scene.add(scan);
  const scanEdgeMat = lineMat(o.accent, 0);
  const scanPts: number[] = [];
  rect(scanPts, x0 - T, x0 + W, z0 - T, z0 + D, 0);
  const scanGeo = keep(new THREE.BufferGeometry());
  scanGeo.setAttribute("position", new THREE.Float32BufferAttribute(scanPts, 3));
  const scanEdge = new THREE.LineSegments(scanGeo, scanEdgeMat);
  scene.add(scanEdge);

  // ---------------------------------------------------------------------------------------
  // 03 · materials
  // ---------------------------------------------------------------------------------------
  // oak boards, laid row by row
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const ROWS = 30;
  const pw = D / ROWS;
  const boards: { x: number; z: number; l: number; r: number }[] = [];
  for (let r = 0; r < ROWS; r++) {
    let x = x0 - rnd() * 1.4;
    while (x < x0 + W) {
      const l = 1.1 + rnd() * 0.9;
      const a = Math.max(x, x0);
      const b = Math.min(x + l, x0 + W);
      if (b - a > 0.06) boards.push({ x: (a + b) / 2, z: z0 + (r + 0.5) * pw, l: b - a, r: r / ROWS });
      x += l;
    }
  }
  const boardGeo = keep(new THREE.BoxGeometry(1, 0.03, 1));
  boardGeo.translate(0, -0.015, 0);
  const floor = new THREE.InstancedMesh(boardGeo, keep(new THREE.MeshLambertMaterial({ color: 0xffffff })), boards.length);
  floor.receiveShadow = true;
  const col = new THREE.Color();
  boards.forEach((_, i) => {
    const t = rnd();
    floor.setColorAt(i, col.setStyle(`rgb(${Math.round(204 + t * 24)}, ${Math.round(180 + t * 20)}, ${Math.round(143 + t * 16)})`));
  });
  scene.add(floor);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const vp = new THREE.Vector3();
  const vs = new THREE.Vector3();
  let lastBoards = -1;
  const layBoards = (s: number) => {
    if (s === lastBoards) return;
    lastBoards = s;
    boards.forEach((b, i) => {
      const k = clamp((s - (((b.x - x0) / W) * 0.55 + b.r * 0.3)) / 0.15);
      const e = out3(k);
      vp.set(b.x, (1 - e) * 0.35, b.z);
      vs.set(k > 0 ? (b.l - 0.012) * (0.45 + 0.55 * e) : 0.0001, k > 0 ? 1 : 0.0001, k > 0 ? pw - 0.012 : 0.0001);
      floor.setMatrixAt(i, m4.compose(vp, q, vs));
    });
    floor.instanceMatrix.needsUpdate = true;
  };

  // fluted walnut panels along the bedroom face of the partition
  const SLATS = 34;
  const slatGeo = keep(new THREE.BoxGeometry(0.035, 1, 0.05));
  slatGeo.translate(0, 0.5, 0);
  const slats = new THREE.InstancedMesh(slatGeo, lambert("#7a5c45"), SLATS);
  slats.castShadow = slats.receiveShadow = true;
  scene.add(slats);
  let lastSlats = -1;
  const raiseSlats = (s: number) => {
    if (s === lastSlats) return;
    lastSlats = s;
    for (let i = 0; i < SLATS; i++) {
      const k = out3(clamp((s - (i / SLATS) * 0.6) / 0.4));
      vp.set(1.08, 0.1, z0 + 0.1 + i * 0.09);
      vs.set(k > 0 ? 1 : 0.0001, Math.max(0.0001, k * 2.45), k > 0 ? 1 : 0.0001);
      slats.setMatrixAt(i, m4.compose(vp, q, vs));
    }
    slats.instanceMatrix.needsUpdate = true;
  };

  // skirting, run along the walls
  const skirt = (len: number, alongX: boolean, x: number, z: number) => {
    const geo = keep(new THREE.BoxGeometry(alongX ? len : 0.02, 0.09, alongX ? 0.02 : len));
    geo.translate(alongX ? len / 2 : 0, 0.045, alongX ? 0 : len / 2);
    const m = new THREE.Mesh(geo, lambert(WALNUT));
    m.position.set(x, 0, z);
    scene.add(m);
    return { m, alongX };
  };
  const skirts = [skirt(W, true, x0, z0 + 0.01), skirt(1.8 - z0, false, x0 + 0.01, z0)];

  // the rug unrolls
  const rugPiece = (w: number, d: number, c: string, y: number) => {
    const geo = keep(new THREE.PlaneGeometry(w, d));
    geo.rotateX(-Math.PI / 2);
    geo.translate(w / 2, 0, 0);
    const m = new THREE.Mesh(geo, lambert(c));
    m.position.set(-1.9 - w / 2, y, 0.2);
    m.receiveShadow = true;
    scene.add(m);
    return m;
  };
  const rugs = [rugPiece(3.1, 2.3, "#8f7a63", 0.004), rugPiece(2.9, 2.1, "#cdbca1", 0.007)];

  // cove lighting along the top of the walls (lit at the end)
  const coveMat = keep(new THREE.MeshBasicMaterial({ color: "#dcd5c9" }));
  const coves = [
    new THREE.Mesh(keep(new THREE.BoxGeometry(W, 0.035, 0.05)), coveMat),
    new THREE.Mesh(keep(new THREE.BoxGeometry(0.05, 0.035, D)), coveMat),
  ];
  coves[0].position.set(0, H - 0.12, z0 + 0.03);
  coves[1].position.set(x0 + 0.03, H - 0.12, 0);
  coves.forEach((c) => scene.add(c));

  // ---------------------------------------------------------------------------------------
  // furniture: dashed outline (01) → wireframe (02) → the real piece drops in (04)
  // ---------------------------------------------------------------------------------------
  const legs = (w: number, d: number, h: number): Part[] =>
    [-1, 1].flatMap((sx) => [-1, 1].map((sz) => ({ w: 0.05, h, d: 0.05, x: (sx * w) / 2, z: (sz * d) / 2, c: BLACK })));
  const lamp = (y: number): Part[] => [
    { s: "cyl", w: 0.08, d: 0.1, h: 0.26, y, c: BRASS },
    { s: "cyl", w: 0.2, d: 0.28, h: 0.2, y: y + 0.24, c: SHADE, glow: true },
  ];
  const PIECES: { at: [number, number]; parts: Part[] }[] = [
    // TV unit and screen on the back wall
    {
      at: [-2.3, z0 + 0.22],
      parts: [
        { w: 2.3, h: 0.08, d: 0.34, c: BLACK },
        { w: 2.4, h: 0.36, d: 0.4, y: 0.08, c: WALNUT },
        { w: 1.5, h: 0.86, d: 0.05, y: 0.95, z: -0.17, c: "#1c1b1a" },
        { s: "cyl", w: 0.12, d: 0.16, h: 0.3, x: 0.85, y: 0.44, c: "#d8d0c4" },
        { w: 0.3, h: 0.06, d: 0.2, x: -0.8, y: 0.44, c: "#a48d72" },
      ],
    },
    // three-seat sofa against the left wall
    {
      at: [-3.38, 0.2],
      parts: [
        ...legs(0.76, 2.2, 0.1),
        { w: 0.9, h: 0.22, d: 2.36, y: 0.1, c: FABRIC },
        { w: 0.2, h: 0.5, d: 2.36, x: -0.35, y: 0.32, c: FABRIC },
        { w: 0.9, h: 0.28, d: 0.14, y: 0.32, z: -1.11, c: FABRIC },
        { w: 0.9, h: 0.28, d: 0.14, y: 0.32, z: 1.11, c: FABRIC },
        ...[-0.7, 0, 0.7].map((z) => ({ w: 0.66, h: 0.13, d: 0.68, x: 0.1, y: 0.32, z, c: CUSHION })),
        ...[-0.7, 0, 0.7].map((z) => ({ w: 0.16, h: 0.36, d: 0.68, x: -0.17, y: 0.45, z, c: CUSHION })),
        { w: 0.1, h: 0.28, d: 0.32, x: -0.04, y: 0.45, z: 0.72, c: ACCENT },
      ],
    },
    // round coffee table with books and a bowl
    {
      at: [-1.9, 0.2],
      parts: [
        { s: "cyl", w: 0.36, d: 0.44, h: 0.34, c: BLACK },
        { s: "cyl", w: 1.1, d: 1.1, h: 0.05, y: 0.34, c: WALNUT },
        { w: 0.28, h: 0.05, d: 0.2, x: 0.15, y: 0.39, z: -0.12, c: "#d9d0c2" },
        { w: 0.24, h: 0.04, d: 0.18, x: 0.15, y: 0.44, z: -0.1, c: "#8d7a66" },
        { s: "cyl", w: 0.22, d: 0.12, h: 0.07, x: -0.22, y: 0.39, z: 0.12, c: BRASS },
      ],
    },
    // leather armchair
    {
      at: [-0.55, 1.75],
      parts: [
        ...legs(0.56, 0.56, 0.14),
        { w: 0.68, h: 0.2, d: 0.7, y: 0.14, c: LEATHER },
        { w: 0.56, h: 0.1, d: 0.56, x: -0.03, y: 0.34, c: "#b5875f" },
        { w: 0.14, h: 0.55, d: 0.7, x: 0.28, y: 0.34, c: LEATHER },
        { w: 0.62, h: 0.22, d: 0.1, x: 0.02, y: 0.34, z: -0.3, c: LEATHER },
        { w: 0.62, h: 0.22, d: 0.1, x: 0.02, y: 0.34, z: 0.3, c: LEATHER },
      ],
    },
    // floor lamp
    {
      at: [-3.5, -1.45],
      parts: [
        { s: "cyl", w: 0.3, d: 0.32, h: 0.03, c: BLACK },
        { s: "cyl", w: 0.03, d: 0.03, h: 1.4, y: 0.03, c: BLACK },
        { s: "cyl", w: 0.34, d: 0.44, h: 0.3, y: 1.32, c: SHADE, glow: true },
      ],
    },
    // plant
    {
      at: [0.55, -0.6],
      parts: [
        { s: "cyl", w: 0.38, d: 0.3, h: 0.4, c: "#d9d1c5" },
        { s: "ico", w: 0.72, h: 0, d: 0, y: 0.82, c: GREEN },
        { s: "ico", w: 0.5, h: 0, d: 0, x: 0.12, y: 1.12, z: -0.06, c: GREEN2 },
      ],
    },
    // bed with headboard, duvet, pillows and a throw
    {
      at: [2.6, z0 + 1.2],
      parts: [
        { w: 1.8, h: 0.08, d: 2.0, z: 0.05, c: BLACK },
        { w: 1.95, h: 0.26, d: 2.12, y: 0.08, z: 0.04, c: WALNUT },
        { w: 1.82, h: 0.2, d: 2.0, y: 0.34, z: 0.06, c: LINEN },
        { w: 1.88, h: 0.07, d: 1.4, y: 0.54, z: 0.38, c: DUVET },
        { w: 1.9, h: 0.04, d: 0.38, y: 0.61, z: 0.82, c: ACCENT },
        { w: 0.62, h: 0.13, d: 0.36, x: -0.44, y: 0.54, z: -0.66, c: LINEN },
        { w: 0.62, h: 0.13, d: 0.36, x: 0.44, y: 0.54, z: -0.66, c: LINEN },
        { w: 2.0, h: 1.1, d: 0.1, z: -1.06, c: HEAD },
      ],
    },
    // bedside tables with lamps
    { at: [1.4, z0 + 0.3], parts: [{ w: 0.42, h: 0.45, d: 0.38, c: WALNUT }, ...lamp(0.45)] },
    { at: [3.8, z0 + 0.3], parts: [{ w: 0.42, h: 0.45, d: 0.38, c: WALNUT }, ...lamp(0.45)] },
    // bench at the foot of the bed
    {
      at: [2.6, z0 + 2.55],
      parts: [
        { w: 0.05, h: 0.38, d: 0.36, x: -0.6, c: BLACK },
        { w: 0.05, h: 0.38, d: 0.36, x: 0.6, c: BLACK },
        { w: 1.3, h: 0.06, d: 0.4, y: 0.38, c: LEATHER },
        { w: 1.26, h: 0.08, d: 0.38, y: 0.44, c: CUSHION },
      ],
    },
    // pendant over the coffee table
    {
      at: [-1.9, 0.2],
      parts: [
        { s: "cyl", w: 0.012, d: 0.012, h: 0.7, y: H - 0.7, c: BLACK },
        { s: "cyl", w: 0.12, d: 0.5, h: 0.24, y: H - 0.94, c: BRASS },
        { s: "cyl", w: 0.42, d: 0.42, h: 0.01, y: H - 0.945, c: "#fff1d6", glow: true },
      ],
    },
  ];

  const glowMats: THREE.MeshLambertMaterial[] = [];
  const fpPts: number[] = [];
  const pieces = PIECES.map((pc) => {
    const solid = new THREE.Group();
    const ghost = new THREE.Group();
    const gMat = lineMat(o.ink, 0);
    let ax = Infinity;
    let bx = -Infinity;
    let az = Infinity;
    let bz = -Infinity;
    pc.parts.forEach((pt) => {
      let geo: THREE.BufferGeometry;
      if (pt.s === "cyl") {
        geo = new THREE.CylinderGeometry(pt.w / 2, pt.d / 2, pt.h, 28);
        geo.translate(0, pt.h / 2, 0);
      } else if (pt.s === "ico") {
        geo = new THREE.IcosahedronGeometry(pt.w / 2, 1);
      } else {
        geo = new THREE.BoxGeometry(pt.w, pt.h, pt.d);
        geo.translate(0, pt.h / 2, 0);
      }
      keep(geo);
      let mat: THREE.MeshLambertMaterial;
      if (pt.glow) {
        mat = keep(new THREE.MeshLambertMaterial({ color: pt.c, emissive: "#ffcf8f", emissiveIntensity: 0 }));
        glowMats.push(mat);
      } else if (pt.s === "ico") mat = keep(new THREE.MeshLambertMaterial({ color: pt.c, flatShading: true }));
      else mat = lambert(pt.c);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(pt.x ?? 0, pt.y ?? 0, pt.z ?? 0);
      mesh.castShadow = mesh.receiveShadow = true;
      solid.add(mesh);
      const e = new THREE.LineSegments(keep(new THREE.EdgesGeometry(geo, 25)), gMat);
      e.position.copy(mesh.position);
      ghost.add(e);
      const half = Math.max(pt.w, pt.s === "cyl" ? pt.d : 0) / 2;
      const halfZ = pt.s === "cyl" || pt.s === "ico" ? half : pt.d / 2;
      ax = Math.min(ax, (pt.x ?? 0) - half);
      bx = Math.max(bx, (pt.x ?? 0) + half);
      az = Math.min(az, (pt.z ?? 0) - halfZ);
      bz = Math.max(bz, (pt.z ?? 0) + halfZ);
    });
    solid.position.set(pc.at[0], 0, pc.at[1]);
    ghost.position.copy(solid.position);
    solid.visible = ghost.visible = false;
    scene.add(solid, ghost);
    rect(fpPts, pc.at[0] + ax, pc.at[0] + bx, pc.at[1] + az, pc.at[1] + bz, 0.006);
    return { solid, ghost, gMat };
  });
  const fpMat = keep(new THREE.LineDashedMaterial({ color: o.ink, dashSize: 0.12, gapSize: 0.08, transparent: true, opacity: 0.5 }));
  const footprints = segs(fpPts, fpMat, true);

  // warm lights that come on at handover
  const warm = (x: number, y: number, z: number, dist: number) => {
    const l = new THREE.PointLight(0xffc98a, 0, dist, 2);
    l.position.set(x, y, z);
    scene.add(l);
    return l;
  };
  const lights = [
    { l: warm(-1.9, 1.6, 0.2, 7), max: 7 },
    { l: warm(-3.5, 1.55, -1.45, 4), max: 2.6 },
    { l: warm(1.4, 0.9, z0 + 0.3, 3.5), max: 2.2 },
    { l: warm(3.8, 0.9, z0 + 0.3, 3.5), max: 2.2 },
  ];
  const coveOff = new THREE.Color("#dcd5c9");
  const coveOn = new THREE.Color("#ffd9a0");

  let fitScale = 1;
  const target = new THREE.Vector3();

  return {
    resize(w, h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // the room shown in a card beside the steps (taller on phones)
      fitScale = w / h < 0.7 ? 1.85 : w / h < 0.85 ? 1.6 : w / h < 1 ? 1.28 : w / h < 1.3 ? 1.12 : 1;
      camera.updateProjectionMatrix();
    },
    render({ p, mx, my }: FrameState) {
      // 01 · plan
      gridMat.opacity = 0.1 * ease(range(p, 0, 0.05)) * (1 - ease(range(p, 0.52, 0.62)));
      drawTo(plan, range(p, 0.02, 0.13));
      planMat.opacity = 1 - ease(range(p, 0.5, 0.58));
      drawTo(dims, range(p, 0.1, 0.18));
      dimMat.opacity = 0.55 * (1 - ease(range(p, 0.27, 0.35)));
      drawTo(footprints, range(p, 0.14, 0.24));
      fpMat.opacity = 0.5 * (1 - ease(range(p, 0.5, 0.6)));

      // 02 · walls rise past the scan plane; the window is framed
      const rise = range(p, 0.26, 0.38);
      const paint = H * ease(range(p, 0.5, 0.58));
      walls.forEach(({ w, h, edges, solid }) => {
        const top = H * ease(clamp(rise * 1.5 - w.order * 0.25));
        const fr = clamp((top - w.y1) / h);
        edges.visible = fr > 0.001;
        edges.scale.y = Math.max(0.001, fr);
        const pf = Math.min(fr, clamp((paint - w.y1) / h));
        solid.visible = pf > 0.001;
        solid.scale.y = Math.max(0.001, pf);
      });
      wallEdgeMat.opacity = lerp(0.8, 0.14, ease(range(p, 0.55, 0.66)));
      const sc = range(p, 0.27, 0.44);
      scan.position.y = H * ease(sc);
      scanEdge.position.y = scan.position.y;
      scanMat.opacity = 0.14 * bell(sc);
      scanEdgeMat.opacity = 0.7 * bell(sc);
      drawTo(frame, range(p, 0.36, 0.42));
      winMat.opacity = lerp(0.85, 0.5, range(p, 0.6, 0.66));

      // wireframe furniture grows out of its outlines; the real piece drops in at handover
      const grow = range(p, 0.38, 0.49);
      const land = range(p, 0.76, 0.93);
      pieces.forEach(({ solid, ghost, gMat }, i) => {
        const g = ease(clamp(grow * 1.7 - i * 0.065));
        const k = clamp(land * 1.85 - i * 0.085);
        ghost.visible = g > 0.001 && k < 1;
        ghost.scale.y = Math.max(0.001, g);
        gMat.opacity = 0.5 * g * (1 - k);
        solid.visible = k > 0;
        const e = out3(k);
        solid.position.y = (1 - e) * 1.7;
        solid.scale.setScalar(0.92 + 0.08 * e);
      });

      // 03 · materials
      layBoards(range(p, 0.52, 0.64));
      raiseSlats(range(p, 0.6, 0.69));
      const gl = range(p, 0.6, 0.66);
      glassMat.opacity = 0.42 * gl;
      sill.visible = gl > 0;
      sill.scale.x = Math.max(0.001, out3(gl));
      const sk = out3(range(p, 0.63, 0.68));
      skirts.forEach(({ m, alongX }) => {
        m.visible = sk > 0;
        if (alongX) m.scale.x = Math.max(0.001, sk);
        else m.scale.z = Math.max(0.001, sk);
      });
      const rg = out3(range(p, 0.67, 0.74));
      rugs.forEach((r) => {
        r.visible = rg > 0;
        r.scale.x = Math.max(0.001, rg);
      });
      const dr = range(p, 0.64, 0.68);
      door.visible = dr > 0;
      door.scale.y = Math.max(0.001, out3(dr));
      door.rotation.y = lerp(-Math.PI / 2, -0.12, ease(range(p, 0.69, 0.75)));
      const cv = range(p, 0.56, 0.6);
      coves.forEach((c) => (c.visible = cv > 0));

      // 04 · lights on
      const L = ease(range(p, 0.9, 0.98));
      lights.forEach(({ l, max }) => (l.intensity = max * L));
      glowMats.forEach((m) => (m.emissiveIntensity = 1.1 * L));
      coveMat.color.copy(coveOff).lerp(coveOn, L);
      hemi.intensity = 1.9 - 0.4 * L;
      sun.intensity = 2.1 - 0.6 * L;

      // camera: from straight above (the plan) tilting into a three-quarter view, slowly
      // turning, and moving in for the finished room
      const tilt = ease(range(p, 0, 0.34));
      const phi = lerp(0.16, 1.03, tilt) - my * 0.05;
      const theta = 0.38 + p * 0.68 + mx * 0.09;
      const dist = 24.7 * fitScale * (1 - 0.13 * ease(range(p, 0.8, 1)));
      const ty = lerp(0, 0.75, tilt);
      camera.position.set(Math.sin(phi) * Math.sin(theta) * dist, ty + Math.cos(phi) * dist, Math.sin(phi) * Math.cos(theta) * dist);
      camera.lookAt(target.set(0, ty, 0));
      renderer.render(scene, camera);
    },
    dispose() {
      trash.forEach((d) => d.dispose());
      floor.dispose();
      slats.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
