/* Лотос с фотографии (img/lotus-photo.webp): шейдер раскрывает его при загрузке, колышет лепестки,
   зажигает блики на каплях и рисует отражение с рябью. Оттенок подстраивается под гамму.
   PHOTO_LOTUS(canvas, src) возвращает { stop, lean(x), look(x, y) } или null без WebGL. */
window.PHOTO_LOTUS = (cv, src) => {
  "use strict";
  const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // капли на лепестках: доли ширины и высоты вырезанного снимка
  const DROPS = [[0.0649, 0.747], [0.6798, 0.8076], [0.2372, 0.7338], [0.8863, 0.743], [0.32, 0.214], [0.0875, 0.2034], [0.2847, 0.3877], [0.8506, 0.301], [0.1161, 0.2767], [0.4309, 0.1699], [0.72, 0.62], [0.17, 0.69]];
  const N = DROPS.length, AR = (1212 / 876).toFixed(4);
  const VS = "attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }";
  const FS = `precision highp float;
  varying vec2 v; uniform sampler2D T; uniform float t, open, asp, hue, lean, sat; uniform vec2 m; uniform vec3 G[${N}];
  const float AR = ${AR};
  float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
  float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); }
  vec3 rot(vec3 c, float a){
    vec3 y = vec3(dot(c, vec3(.299, .587, .114)), dot(c, vec3(.596, -.274, -.322)), dot(c, vec3(.211, -.523, .312)));
    float cs = cos(a), sn = sin(a); y.yz = vec2(cs * y.y - sn * y.z, sn * y.y + cs * y.z);
    return vec3(y.x + .956 * y.y + .621 * y.z, y.x - .272 * y.y - .647 * y.z, y.x - 1.106 * y.y + 1.703 * y.z);
  }
  // q: точка внутри снимка 0..1, y вниз
  vec4 flower(vec2 q){
    // раскрытие: цветок поднимается из воды и чуть разворачивает лепестки, без сильных искажений
    float e = open, grow = mix(.9, 1., e);
    vec2 b = vec2(.5, .97);
    q = b + (q - b) / grow;
    vec2 d = (q - b) * vec2(1., 1. / AR);
    float r = length(d), phi = atan(d.x, -d.y);
    phi *= 1. + (1. - e) * .32 * smoothstep(.15, .7, r);
    // покачивание: кончики лепестков описывают маленькую дугу, середина почти неподвижна
    float k = smoothstep(.25, .85, r) * (.6 + .4 * abs(sin(phi * 2.)));
    phi += k * (.009 * sin(t * .55 + phi * 2.) + lean * .02);
    r *= 1. + .006 * k * sin(t * .7 + phi);
    vec2 s = b + vec2(sin(phi), -cos(phi)) * r * vec2(1., AR);
    // объём: края уходят за курсором сильнее середины
    s -= m * .012 * smoothstep(.1, .7, r);
    if (s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1.) return vec4(0.);
    vec4 c = texture2D(T, s);
    c.rgb = rot(c.rgb, hue);
    c.rgb = mix(vec3(dot(c.rgb, vec3(.3, .59, .11))), c.rgb, sat);
    return c * smoothstep(0., .5, e);
  }
  void main(){
    vec2 cp = vec2((v.x - .5) * asp + .5, v.y);           // холст в долях высоты
    float fw = min(.94 * asp, .98), fh = fw / AR;
    float bob = .006 * sin(t * .8) * open;                 // цветок слегка покачивается на воде
    vec2 o0 = vec2(.5 - fw / 2., .24 + bob);
    vec2 q = vec2((cp.x - o0.x) / fw, 1. - (cp.y - o0.y) / fh);
    vec4 c = vec4(0.);
    if (q.y <= 1.) {
      c = flower(q);
      // блик света раз в несколько секунд проходит по лепесткам наискосок
      float ph = fract(t / 7.5) * 2.4 - .7, band = q.x * .8 - q.y * .55 - ph;
      c.rgb += vec3(1., .93, .86) * exp(-band * band * 90.) * .16 * c.a * open;
      // отсветы от воды на нижних лепестках
      float w = smoothstep(.55, .95, q.y) * c.a;
      float cs = n(vec2(q.x * 18. + t * .6, q.y * 30. - t * .9)) * n(vec2(q.x * 26. - t * .4, q.y * 22. + t * .5));
      c.rgb += vec3(1., .9, .8) * smoothstep(.25, .6, cs) * .12 * w;
    } else {
      // отражение: зеркально, с мягкой рябью, затухает вниз
      float dy = q.y - 1. - bob * 2. / fh;
      vec2 rq = vec2(q.x + sin(dy * 70. - t * 1.6) * .003 * (1. + dy * 5.) + (n(vec2(q.x * 14., dy * 24. - t * .8)) - .5) * .008, 1. - dy * 1.25);
      c = flower(rq) * .3 * smoothstep(.34, .0, dy);
    }
    // блики на каплях: редкие мягкие вспышки
    if (q.y <= 1. && q.y >= 0.) for (int i = 0; i < ${N}; i++) {
      vec2 dd = (q - G[i].xy) * vec2(fw, fh) * 70.;
      float tw = pow(max(0., sin(t * (.5 + G[i].z * .6) + G[i].z * 40.)), 12.) * open;
      float s = exp(-dot(dd, dd) * .9) * 1.1 + (exp(-abs(dd.y) * 8.) * exp(-abs(dd.x) * .9) + exp(-abs(dd.x) * 8.) * exp(-abs(dd.y) * .9)) * .3;
      c += vec4(1., .97, .92, 1.) * s * tw * .7;
    }
    // золотые пылинки медленно поднимаются вокруг цветка
    for (int i = 0; i < 26; i++) {
      float fi = float(i), sp = .025 + h(vec2(fi, 3.)) * .03;
      vec2 pp = vec2(.5 + (h(vec2(fi, 1.)) - .5) * fw * 1.25 + .02 * sin(t * .5 + fi), .22 + fract(h(vec2(fi, 2.)) + t * sp) * .75);
      vec2 dd = (cp - pp) * 260.; float sz = .5 + h(vec2(fi, 4.));
      float life = sin(fract(h(vec2(fi, 2.)) + t * sp) * 3.1416);
      c += vec4(1., .86, .55, 1.) * exp(-dot(dd, dd) / sz) * .55 * life * open;
    }
    gl_FragColor = c;
  }`;
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = (k) => gl.getUniformLocation(pr, k), u = { t: U("t"), open: U("open"), asp: U("asp"), hue: U("hue"), sat: U("sat"), lean: U("lean"), m: U("m"), G: U("G") };
  gl.uniform3fv(u.G, DROPS.flatMap(([x, y], i) => [x, y, (i * .37) % 1]));
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  // оттенок под гамму: поворачиваем от розового к цвету --l3
  const hueOf = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn || 1; return (mx === r ? (g - b) / d : mx === g ? 2 + (b - r) / d : 4 + (r - g) / d) * 60; };
  const tone = () => { const l3 = getComputedStyle(document.body).getPropertyValue("--l3").trim() || "#D96B87"; const d = ((hueOf(l3) - hueOf("#D96B87") + 540) % 360) - 180; gl.uniform1f(u.hue, (-d * Math.PI) / 180 * .9); gl.uniform1f(u.sat, parseFloat(getComputedStyle(document.body).getPropertyValue("--lsat")) || 1); go(); };

  let raf = 0, on = true, t0 = 0, last = 0, mx = 0, my = 0, gx = 0, gy = 0, ln = 0, tl = 0, ready = false;
  const tex = gl.createTexture(), img = new Image();
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR);
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
    ready = true; t0 = 0; go();
  };
  img.src = src;

  const frame = (now) => {
    raf = 0; if (!cv.isConnected) return stop(); if (!ready) return;
    t0 ||= now;
    const t = calm ? 30 : (now - t0) / 1000, dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now;
    const dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(2.6e6 / Math.max(1, cv.clientWidth * cv.clientHeight))), w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    // курсор догоняется плавно и с одной скоростью на любом мониторе
    const e = 1 - Math.exp(-dt * 2.6); mx += (gx - mx) * e; my += (gy - my) * e; ln += (tl - ln) * e;
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const o = calm ? 1 : 1 - Math.pow(1 - Math.min(1, t / 2.6), 3);
    gl.uniform1f(u.t, t); gl.uniform1f(u.open, o); gl.uniform1f(u.asp, w / h); gl.uniform2f(u.m, mx, my); gl.uniform1f(u.lean, ln);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (on && !calm) raf = requestAnimationFrame(frame);
  };
  const go = () => { raf ||= requestAnimationFrame(frame); };
  const io = new IntersectionObserver(([x]) => { on = x.isIntersecting; last = 0; if (on) go(); }); io.observe(cv);
  const ro = new ResizeObserver(go); ro.observe(cv);
  addEventListener("tone", tone); tone();
  function stop() { on = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener("tone", tone); gl.getExtension("WEBGL_lose_context")?.loseContext(); }
  return { stop, lean: (x) => { tl = x; gx = x * .6; }, look: (x, y) => { gx = x; gy = y; } };
};
