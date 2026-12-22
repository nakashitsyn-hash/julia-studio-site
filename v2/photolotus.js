/* Лотос с фотографии, разрезанный на лепестки (img/lotus-parts.webp). Каждый лепесток двигается сам: бутон
   поднимается из воды и раскрывается, потом лепестки чуть дышат. Первый проход собирает цветок в текстуру,
   второй добавляет блики на каплях, отсветы, отражение и подстраивает оттенок под гамму.
   PHOTO_LOTUS(canvas, src) возвращает { stop, lean(x), look(x, y), at(x) } или null без WebGL. */
window.PHOTO_LOTUS = (cv, src) => {
  "use strict";
  const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // капли на лепестках: доли ширины и высоты вырезанного снимка
  const DROPS = [[0.0649, 0.747], [0.6798, 0.8076], [0.2372, 0.7338], [0.8863, 0.743], [0.32, 0.214], [0.0875, 0.2034], [0.2847, 0.3877], [0.8506, 0.301], [0.1161, 0.2767], [0.4309, 0.1699], [0.72, 0.62], [0.17, 0.69]];
  // лепестки от дальних к ближним: место на снимке x y ш в, место в атласе x y, угол, длина, угол/длина/ширина/выгиб в бутоне, задержка, глубина
  const PETALS = [[441,0,338,637,0,0,-0.016,631,-0.0,0.9,0.5,-0.0,0.45,-1.0],
    [638,26,303,612,679,0,0.412,644,0.124,0.74,0.46,0.05,0.4,-0.9],
    [0,546,630,244,440,1048,-1.642,623,-0.489,0.2,0.45,-0.1,0.0,-0.2],
    [607,530,605,266,2830,637,1.578,587,0.489,0.2,0.45,0.1,0.03,-0.2],
    [638,137,485,502,2090,0,0.79,679,0.189,0.64,0.5,0.1,0.28,-0.7],
    [0,349,606,298,1476,637,-1.184,671,-0.237,0.56,0.5,-0.13,0.12,-0.3],
    [662,318,548,319,928,637,1.089,643,0.218,0.56,0.5,0.13,0.16,-0.3],
    [78,146,522,498,2575,0,-0.838,704,-0.184,0.63,0.5,-0.12,0.24,-0.7],
    [258,72,291,555,982,0,-0.544,637,-0.163,0.72,0.6,-0.05,0.36,-0.9],
    [271,29,341,616,338,0,-0.447,652,-0.125,0.74,0.46,-0.05,0.36,-0.9],
    [633,119,342,518,1518,0,0.581,594,0.139,0.72,0.52,0.08,0.34,-0.7],
    [574,92,245,548,1273,0,0.178,535,0.054,0.94,0.6,0.03,0.48,-0.6],
    [431,134,230,506,1860,0,-0.204,497,-0.061,0.94,0.6,-0.03,0.5,-0.6],
    [424,223,436,418,3097,0,0,398,0,0.72,0.42,-0.0,0.34,-0.3],
    [637,222,334,418,3533,0,0.674,509,0.148,0.78,0.62,0.1,0.29,0.1],
    [330,238,292,411,0,637,-0.56,450,-0.146,1.08,0.66,-0.08,0.38,0.4],
    [577,318,262,327,666,637,0.388,327,0.101,1.16,0.66,0.08,0.41,0.4],
    [698,337,388,293,2082,637,1.0,520,0.16,0.7,0.62,0.13,0.19,0.4],
    [145,269,374,352,292,637,-0.915,574,-0.146,0.7,0.62,-0.13,0.17,0.4],
    [460,621,370,255,3435,637,3.113,242,3.113,0.04,0.5,0.0,0.09,0.6],
    [202,541,440,245,0,1048,-1.788,380,-0.524,0.18,0.42,-0.1,0.05,0.9],
    [598,579,369,216,1070,1048,1.968,325,0.524,0.18,0.42,0.1,0.09,0.9],
    [408,386,360,271,2470,637,-0.247,241,-0.123,1.72,0.74,-0.0,0.33,1.0]];
  const N = DROPS.length, AR = (1212 / 876).toFixed(4);
  const VS = "attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }";
  const FS = `precision highp float;
  varying vec2 v; uniform sampler2D T; uniform float t, open, rise, asp, hue, sat; uniform vec3 G[${N}];
  const float AR = ${AR};
  float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
  float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); }
  vec3 rot(vec3 c, float a){
    vec3 y = vec3(dot(c, vec3(.299, .587, .114)), dot(c, vec3(.596, -.274, -.322)), dot(c, vec3(.211, -.523, .312)));
    float cs = cos(a), sn = sin(a); y.yz = vec2(cs * y.y - sn * y.z, sn * y.y + cs * y.z);
    return vec3(y.x + .956 * y.y + .621 * y.z, y.x - .272 * y.y - .647 * y.z, y.x - 1.106 * y.y + 1.703 * y.z);
  }
  // q: точка внутри снимка 0..1, y вниз; у текстуры цветка поля по 6% с каждой стороны
  vec4 flower(vec2 q){
    q.y -= (1. - rise) * .24;                               // бутон сидит у самой воды и поднимается, раскрываясь
    vec2 s = (q + .06) / 1.12;
    if (s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1.) return vec4(0.);
    vec4 c = texture2D(T, vec2(s.x, 1. - s.y));
    // золотая середина и кремовые места лепестков сохраняют свой цвет, иначе они зеленеют
    float gold = smoothstep(.0, .2, (c.g - c.b) / max(c.r, .05));
    vec3 pet = rot(c.rgb, hue); pet = mix(vec3(dot(pet, vec3(.3, .59, .11))), pet, sat);
    c.rgb = mix(pet, c.rgb, gold);
    return c;
  }
  void main(){
    vec2 cp = vec2((v.x - .5) * asp + .5, v.y);           // холст в долях высоты
    float fw = min(.94 * asp, .98), fh = fw / AR;
    float bob = .006 * sin(t * .8) * rise;                 // цветок слегка покачивается на воде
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
  // лепесток: сетка, которая поворачивается вокруг основания; кончик отстаёт от начала, поэтому лепесток гнётся
  const LIFE = "2.8";                                      // сколько секунд раскрывается один лепесток
  const PV = `attribute vec2 p; uniform vec4 box, uvb; uniform vec4 A, C; uniform vec2 E, sz, m; uniform float T, t, lean, id, drop; varying vec2 v; varying float vu, ve;
  void main(){
    vec2 q = box.xy + p * box.zw, B = vec2(${623., 633.}), d = q - B;
    float th = A.x, L = A.y, along = dot(d, vec2(sin(th), -cos(th))) / L, w = dot(d, vec2(cos(th), sin(th))), u = clamp(along, 0., 1.15);
    float x = clamp((T - E.x - .12 * u) / ${LIFE}, 0., 1.), y = 1. - pow(1. - x, 2.4), e = mix(y, y * y * (3. - 2. * y), .65);   // трогается сразу, тормозит долго
        float sway = (.011 * sin(t * .62 + id * 1.7) + .006 * sin(t * 1.07 + id * 2.9) + lean * .022 ) * u * u;
    float ang = mix(A.z, th, e) + sway * e, len = mix(A.w, 1., e) * (1. + .006 * sin(t * .8 + id) * u * e), wid = mix(C.x, 1., e);
    vec2 a = vec2(sin(ang), -cos(ang)), n = vec2(cos(ang), sin(ang));
    vec2 o = B + a * along * L * len + n * (w * wid + C.y * L * (1. - e) * sin(3.1416 * min(u, 1.)));
    o += m * vec2(9., 5.) * E.y * u + vec2(0., drop);
    v = uvb.xy + p * uvb.zw; vu = u; ve = e;
    vec2 c = (o / vec2(1212., 876.) + .06) / 1.12;
    gl_Position = vec4(c.x * 2. - 1., 1. - c.y * 2., 0., 1.);
  }`;
  const PF = `precision mediump float; varying vec2 v; varying float vu, ve; uniform sampler2D S; uniform float shade, vis;
  void main(){
    if (shade > .5) { float a = texture2D(S, v, 4.).a * .42 * (1. - ve * ve) * vis; gl_FragColor = vec4(vec3(.42, .10, .13) * a, a); return; }
    vec4 c = texture2D(S, v); c.rgb *= mix(vec3(1.), mix(vec3(.80, .62, .60), vec3(1.), smoothstep(0., .75, vu)), 1. - ve); gl_FragColor = c * vis;
  }`;
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const link = (vs, fs) => { const q = gl.createProgram(); gl.attachShader(q, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(q, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(q, 0, "p"); gl.linkProgram(q); const u = {}; for (let i = gl.getProgramParameter(q, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(q, i).name; u[n.replace("[0]", "")] = gl.getUniformLocation(q, n); } return [q, u]; };
  const [pr, u] = link(VS, FS), [pp, k] = link(PV, PF);
  const buf = (type, data) => { const b = gl.createBuffer(); gl.bindBuffer(type, b); gl.bufferData(type, data, gl.STATIC_DRAW); return b; };
  const GX = 10, GY = 14, grid = [], idx = [];
  for (let y = 0; y <= GY; y++) for (let x = 0; x <= GX; x++) grid.push(x / GX, y / GY);
  for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) { const a = y * (GX + 1) + x, b = a + GX + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const quad = buf(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])), mesh = buf(gl.ARRAY_BUFFER, new Float32Array(grid)); buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx));
  const use = (b) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); };
  gl.enableVertexAttribArray(0); gl.useProgram(pr);
  const fb = gl.createFramebuffer(), ft = gl.createTexture(); let fw = 0, fh = 0;
  const target = (w) => {
    const h = Math.round((w * 876) / 1212); if (w === fw) return; fw = w; fh = h;
    gl.bindTexture(gl.TEXTURE_2D, ft); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR);
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ft, 0);
  };
  gl.uniform3fv(u.G, DROPS.flatMap(([x, y], i) => [x, y, (i * .37) % 1]));
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  // оттенок под гамму: поворачиваем от розового к цвету --l3
  const hueOf = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn || 1; return (mx === r ? (g - b) / d : mx === g ? 2 + (b - r) / d : 4 + (r - g) / d) * 60; };
  const tone = () => { gl.useProgram(pr); const l3 = getComputedStyle(document.body).getPropertyValue("--l3").trim() || "#D96B87"; const d = ((hueOf(l3) - hueOf("#D96B87") + 540) % 360) - 180; gl.uniform1f(u.hue, (-d * Math.PI) / 180 * .9); gl.uniform1f(u.sat, parseFloat(getComputedStyle(document.body).getPropertyValue("--lsat")) || 1); go(); };

  let hold = null, clock = 0, warm = 0;
  let raf = 0, on = true, last = 0, mx = 0, my = 0, gx = 0, gy = 0, ln = 0, tl = 0, ready = false, n = 0, sum = 0, gp = 0;
  const tex = gl.createTexture(), img = new Image();
  const load = () => {
    // атлас укладывается на холст со стороной-степенью двойки: так видеокарта умеет размывать его для теней
    const half = innerWidth < 760 || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 4096, c2 = document.createElement("canvas"); c2.width = half ? 2048 : 4096; c2.height = c2.width / 2;
    const x2 = c2.getContext("2d"); x2.imageSmoothingQuality = "high"; x2.drawImage(img, 0, 0, c2.width, c2.height);
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c2); gl.generateMipmap(gl.TEXTURE_2D); c2.width = c2.height = 1;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
    ready = true; clock = warm = last = 0; go();
  };
  img.src = src; (img.decode ? img.decode() : new Promise((ok) => { img.onload = ok; })).then(load, () => {});

  const frame = (now) => {
    raf = 0; if (!cv.isConnected) return stop(); if (!ready) return;
    // свои часы: первые кадры прогревают видеокарту невидимо, а подвисание страницы не съедает кусок движения
    const gap = last ? (now - last) / 1000 : .004, doze = gap > .5 && gp > .5, dt = doze ? Math.min(1, gap) : Math.min(.12, gap); last = now; gp = gap;
    if (warm < 3) warm++; else { clock += dt; if (clock < 3 && gap > .01 && gap < .5) { n++; sum += gap; } }
    // паузы длиннее 0,5 с подряд означают, что окно в фоне, а не слабое устройство: их не считаем.
    // меньше семи кадров в секунду: вместо рывков показывается фотография того же цветка
    if (n === 8 && sum / n > .15) return void cv.dispatchEvent(new Event("slow"));
    const t = calm ? 30 : clock;
    const dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt((innerWidth < 760 ? 1.1e6 : 2.6e6) / Math.max(1, cv.clientWidth * cv.clientHeight))), w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    // курсор догоняется плавно и с одной скоростью на любом мониторе
    const e = 1 - Math.exp(-dt * 2.6); mx += (gx - mx) * e; my += (gy - my) * e; ln += (tl - ln) * e;
    // T: секунды с начала раскрытия, у каждого лепестка своя задержка до 0,5 с
    const T = calm ? 9 : hold ?? t + .2, s01 = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    const vis = calm ? 1 : warm < 3 ? 0 : s01(t / .35), rq = 1 - Math.max(0, 1 - T / 2.8) ** 2.4, rise = rq * .35 + s01(rq) * .65, o = s01((T - 1.7) / 1.1);
    // проход 1: лепестки в текстуру
    target(Math.max(256, Math.min(1500, Math.ceil(Math.min(.94 * w / h, .98) * h * 1.12))));
    gl.useProgram(pp); use(mesh); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, fw, fh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1f(k.T, T); gl.uniform1f(k.t, t); gl.uniform1f(k.lean, ln); gl.uniform2f(k.m, mx * o, my * o); gl.uniform1f(k.vis, vis);
    PETALS.forEach((q, i) => {
      gl.uniform4f(k.box, q[0], q[1], q[2], q[3]); gl.uniform4f(k.uvb, q[4] / 4096, q[5] / 2048, q[2] / 4096, q[3] / 2048);
      gl.uniform4f(k.A, q[6], q[7], q[8], q[9]); gl.uniform4f(k.C, q[10], q[11], 0, 0); gl.uniform2f(k.E, q[12], q[13]); gl.uniform1f(k.id, i);
      if (T < q[12] + 3) { gl.blendFunc(gl.DST_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1f(k.shade, 1); gl.uniform1f(k.drop, 7); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }   // тень ложится только на соседей
      gl.uniform1f(k.shade, 0); gl.uniform1f(k.drop, 0); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    });
    // проход 2: цветок, вода, блики
    gl.useProgram(pr); use(quad); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindTexture(gl.TEXTURE_2D, ft);
    gl.uniform1f(u.t, t); gl.uniform1f(u.open, o); gl.uniform1f(u.rise, rise); gl.uniform1f(u.asp, w / h);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (on && !calm) raf = requestAnimationFrame(frame);
  };
  const go = () => { raf ||= requestAnimationFrame(frame); };
  const io = new IntersectionObserver(([x]) => { on = x.isIntersecting; last = 0; if (on) go(); }); io.observe(cv);
  const ro = new ResizeObserver(go); ro.observe(cv);
  addEventListener("tone", tone); tone();
  function stop() { on = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener("tone", tone); gl.getExtension("WEBGL_lose_context")?.loseContext(); }
  return { stop, lean: (x) => { tl = x; gx = x * .6; }, look: (x, y) => { gx = x; gy = y; }, at: (x) => { hold = x; go(); } };
};
