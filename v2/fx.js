/* Живые фоны на Paper Shaders (Apache-2.0, папка vendor/paper-shaders):
   на первом экране мягкий текучий градиент и лучи света над лотосом, у ритуала зернистый градиент.
   Цвета берутся из текущей гаммы и меняются вместе с ней. Без WebGL остаётся обычный фон. */
import { ShaderMount } from "./vendor/paper-shaders/shader-mount.js";
import { getShaderColorFromString as col } from "./vendor/paper-shaders/get-shader-color-from-string.js";
import { getShaderNoiseTexture } from "./vendor/paper-shaders/get-shader-noise-texture.js";
import { ShaderFitOptions, defaultPatternSizing } from "./vendor/paper-shaders/shader-sizing.js";
import { meshGradientFragmentShader } from "./vendor/paper-shaders/shaders/mesh-gradient.js";
import { grainGradientFragmentShader, GrainGradientShapes } from "./vendor/paper-shaders/shaders/grain-gradient.js";
import { godRaysFragmentShader } from "./vendor/paper-shaders/shaders/god-rays.js";

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const noise = getShaderNoiseTexture();
const size = (o = {}) => { const s = { ...defaultPatternSizing, ...o }; return { u_fit: ShaderFitOptions[s.fit], u_scale: s.scale, u_rotation: s.rotation, u_offsetX: s.offsetX, u_offsetY: s.offsetY, u_originX: s.originX, u_originY: s.originY, u_worldWidth: s.worldWidth, u_worldHeight: s.worldHeight }; };
const v = (n) => getComputedStyle(document.body).getPropertyValue(n).trim();
const mix = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return "#" + x.map((c, i) => Math.round(c + (y[i] - c) * t).toString(16).padStart(2, "0")).join(""); };

const KINDS = {
  // нежный текучий фон первого экрана
  mesh: () => ({ shader: meshGradientFragmentShader, speed: .22, u: () => { const c = [v("--blush"), mix(v("--blush"), "#ffffff", .55), mix(v("--blush"), v("--l3"), .28), mix(v("--blush"), v("--glow"), .35)]; return { u_colors: c.map(col), u_colorsCount: c.length, u_distortion: .85, u_swirl: .35, u_grainMixer: 0, u_grainOverlay: .06, ...size({ scale: 1.1 }) }; } }),
  // лучи света сверху, ложатся поверх градиента
  rays: () => ({ shader: godRaysFragmentShader, speed: .3, u: () => ({ u_colorBack: col("#00000000"), u_colorBloom: col(mix(v("--glow"), "#ffffff", .5)), u_colors: ["#ffffff", mix(v("--glow"), "#ffffff", .4), mix(v("--blush"), "#ffffff", .3)].map(col), u_colorsCount: 3, u_density: .3, u_spotty: .28, u_midSize: .18, u_midIntensity: .55, u_intensity: .62, u_bloom: .45, u_noiseTexture: noise, ...size({ offsetY: -.62, scale: 1 }) }) }),
  // тёмный гладкий фон блока «Ложка мёда»
  dusk: () => ({ shader: meshGradientFragmentShader, speed: .18, u: () => { const c = [v("--ink"), mix(v("--ink"), v("--wine"), .55), mix(v("--ink"), v("--wine-2"), .35), mix(v("--wine"), v("--glow"), .22)]; return { u_colors: c.map(col), u_colorsCount: c.length, u_distortion: .7, u_swirl: .25, u_grainMixer: 0, u_grainOverlay: 0, ...size({ scale: 1.2 }) }; } }),
  // зернистый вариант, сейчас не используется
  grain: () => ({ shader: grainGradientFragmentShader, speed: .35, u: () => ({ u_colorBack: col(v("--ink")), u_colors: [mix(v("--ink"), v("--wine"), .45), mix(v("--ink"), v("--wine-2"), .6), mix(v("--wine"), v("--glow"), .25)].map(col), u_colorsCount: 3, u_softness: 1, u_intensity: .18, u_noise: .12, u_shape: GrainGradientShapes.corners, u_noiseTexture: noise, ...size({ scale: 1.2 }) }) }),
};

const mounts = new Set();
function mount(el) {
  if (el.fx) return;
  const k = KINDS[el.dataset.fx](); el.fx = true;
  try {
    const m = new ShaderMount(el, k.shader, k.u(), { premultipliedAlpha: true, alpha: true, antialias: false }, calm ? 0 : k.speed, 0, 1, 1920 * 1080);
    mounts.add({ el, m, k }); el.classList.add("fx-on");
  } catch (e) { console.warn("фон не запустился", e); }
}
const ready = noise.decode ? noise.decode().catch(() => {}) : Promise.resolve();
const scan = () => ready.then(() => { document.querySelectorAll("[data-fx]").forEach(mount); for (const x of mounts) if (!x.el.isConnected) { x.m.dispose(); mounts.delete(x); } });
new MutationObserver(scan).observe(document.getElementById("main"), { childList: true }); scan();
addEventListener("tone", () => { for (const x of mounts) x.m.setUniforms(x.k.u()); });
