import * as THREE from "three";
import { clamp, type FrameState, type Scene } from "../useScene";

const vert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const frag = /* glsl */ `
precision highp float;
uniform sampler2D uA;
uniform sampler2D uB;
uniform vec2 uSizeA;
uniform vec2 uSizeB;
uniform vec2 uRes;
uniform vec2 uMouse;
uniform float uMix;
uniform float uTime;
uniform float uDim;
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.0; a *= 0.5; }
  return v;
}
vec2 cover(vec2 uv, vec2 img) {
  float rs = uRes.x / uRes.y, ri = img.x / img.y;
  vec2 s = rs > ri ? vec2(1.0, ri / rs) : vec2(rs / ri, 1.0);
  return (uv - 0.5) * s + 0.5;
}

void main() {
  vec2 uv = vUv;
  vec2 par = uMouse * 0.012 * uDim;
  float n = fbm(uv * vec2(2.2, 1.6) + uTime * 0.025);
  float m = smoothstep(n - 0.16, n + 0.16, uMix * 1.32 - 0.16);
  vec2 dir = vec2(n - 0.5, n * 0.6 - 0.3);

  vec2 uvA = (uv - 0.5) * (1.0 - 0.07 * uMix) + 0.5 + dir * 0.22 * uMix + par;
  vec2 uvB = (uv - 0.5) * (0.93 + 0.07 * uMix) + 0.5 - dir * 0.22 * (1.0 - uMix) + par;
  vec3 a = texture2D(uA, cover(uvA, uSizeA)).rgb;
  vec3 b = texture2D(uB, cover(uvB, uSizeB)).rgb;
  vec3 col = mix(a, b, m);

  // a thin bright seam where one photograph dissolves into the next
  float seam = 1.0 - abs(m - 0.5) * 2.0;
  col += pow(seam, 6.0) * 0.18 * step(0.001, uMix) * step(uMix, 0.999);

  // once the photograph fills the screen, shade it for the type: heavier at the bottom
  float shade = 0.6 + 0.4 * smoothstep(0.0, 0.55, uv.y);
  shade *= 1.0 - 0.18 * smoothstep(0.82, 1.0, uv.y);
  col *= mix(1.0, shade, uDim);
  gl_FragColor = vec4(col, 1.0);
}`;

/**
 * Full-screen photographs that dissolve into one another through a noise field as you
 * scroll, with a slight depth shift toward the pointer. `setDim` shades them for the type.
 */
export async function createSlides(
  canvas: HTMLCanvasElement,
  images: string[]
): Promise<Scene & { setDim: (v: number) => void }> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  const loader = new THREE.TextureLoader();
  const texs = await Promise.all(images.map((src) => loader.loadAsync(src)));
  const sizes = texs.map((t) => {
    t.minFilter = THREE.LinearFilter;
    t.generateMipmaps = false;
    const img = t.image as HTMLImageElement;
    return new THREE.Vector2(img.width || 16, img.height || 9);
  });

  const uniforms = {
    uA: { value: texs[0] },
    uB: { value: texs[1] ?? texs[0] },
    uSizeA: { value: sizes[0] },
    uSizeB: { value: sizes[1] ?? sizes[0] },
    uRes: { value: new THREE.Vector2(1, 1) },
    uMouse: { value: new THREE.Vector2() },
    uMix: { value: 0 },
    uTime: { value: 0 },
    uDim: { value: 0 },
  };
  const geo = new THREE.PlaneGeometry(2, 2);
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: vert, fragmentShader: frag });
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(geo, mat));
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const last = texs.length - 1;

  return {
    setDim(v: number) {
      uniforms.uDim.value = v;
    },
    resize(w, h) {
      renderer.setSize(w, h, false);
      uniforms.uRes.value.set(w, h);
    },
    render({ p, mx, my, t }: FrameState) {
      // hold on each photograph, dissolve between them
      const x = clamp(p) * last;
      const i = Math.min(Math.floor(x), last - 1);
      const f = x - i;
      const s = clamp((f - 0.3) / 0.4);
      uniforms.uA.value = texs[i];
      uniforms.uB.value = texs[i + 1];
      uniforms.uSizeA.value = sizes[i];
      uniforms.uSizeB.value = sizes[i + 1];
      uniforms.uMix.value = s * s * (3 - 2 * s);
      uniforms.uMouse.value.set(mx, my);
      uniforms.uTime.value = t;
      renderer.render(scene, camera);
    },
    dispose() {
      texs.forEach((t) => t.dispose());
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
