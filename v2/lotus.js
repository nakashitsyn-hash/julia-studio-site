/* Объёмный лотос на первом экране: лепестки считаются в шейдере, раскрываются при загрузке и дышат.
   LOTUS(canvas) возвращает { stop, lean(x) } либо null, если WebGL2 недоступен. */
window.LOTUS = (cv) => {
  "use strict";
  const gl = cv.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const VS = `#version 300 es
  precision highp float;
  layout(location=0) in vec2 q;            // x: -1..1 поперёк лепестка, y: 0..1 вдоль
  layout(location=1) in vec4 a;            // поворот, длина, ширина, высота посадки
  layout(location=2) in vec4 b;            // наклон раскрытый, изгиб раскрытый, задержка, тип
  layout(location=3) in vec4 c;            // случайность, чашевидность, ряд 0..1, наклон закрытый
  uniform float T, breath, yaw, pitch, asp, zoom; uniform vec2 shift;
  out vec3 P, N; out vec2 Q; out float K, R, S, O;
  float open;
  vec3 at(vec2 p) {
    float u = p.x, v = p.y;
    if (b.w > 1.5) {                         // цветоложе: усечённый конус с крышкой
      float t = v < .7 ? v/.7 : 1., r = v < .7 ? mix(.07,.15,t) : .15*(1.-(v-.7)/.3), y = v < .7 ? t*.17 : .17+.012*sin((v-.7)/.3*1.57);
      return vec3(cos(u*3.1416)*r, y+.02, sin(u*3.1416)*r);
    }
    float th = mix(c.w, b.x + breath*(.5+c.z), open), k = mix(b.w>.5 ? .2 : 1.15, b.y, open);
    k += sin(c.x*40.)*.09;
    float e = th - k*v, r = (cos(e)-cos(th))/k*a.y, y = (sin(th)-sin(e))/k*a.y;
    float w;
    if (b.w > .5) w = a.z*(v > .86 ? 2.6 : .55);
    else w = a.z*pow(max(v,.0001),.62)*pow(max(1.-v,0.),.74)*2.12;
    float cup = c.y*mix(1.7,1.,open)*(1.-.45*smoothstep(.7,1.,v));
    vec2 n = vec2(-cos(e), sin(e));
    float lift = cup*u*u*w + sin(v*7.+c.x*20.)*.012*u*a.y + .018*sin(u*5.+c.x*9.)*v*v;
    vec3 o = vec3(u*w*(1.-.22*cup*u*u), y + n.y*lift + a.w, .045 + r + n.x*lift);
    float ph = a.x, s = sin(ph), d = cos(ph);
    return vec3(o.x*d + o.z*s, o.y, -o.x*s + o.z*d);
  }
  void main() {
    float t = clamp((T - b.z)/2.6, 0., 1.); open = 1.-pow(1.-t, 3.2);
    vec3 p = at(q); float h = .012;
    vec3 du = at(q+vec2(h,0.)) - at(q-vec2(h,0.)), dv = at(q+vec2(0.,q.y>.97?0.:h)) - at(q-vec2(0.,h));
    vec3 n = normalize(cross(du, dv));
    float cy=cos(yaw), sy=sin(yaw), cp=cos(pitch), sp=sin(pitch);
    mat3 M = mat3(1.,0.,0., 0.,cp,sp, 0.,-sp,cp) * mat3(cy,0.,-sy, 0.,1.,0., sy,0.,cy);
    vec3 v = M*p; P = v; N = M*n; Q = q; K = b.w; R = c.z; S = c.x; O = open;
    v.xy = (v.xy + shift)*zoom; float z = 4.2 - v.z;
    gl_Position = vec4(v.x*4.2/asp, v.y*4.2, (z-1.)/8.*z*2.-z, z);
  }`;
  const FS = `#version 300 es
  precision highp float;
  in vec3 P, N; in vec2 Q; in float K, R, S, O; out vec4 C; uniform vec3 c1, c2, c3;
  float h1(float x) { return fract(sin(x*127.1)*43758.5453); }
  float ns(float x) { float i=floor(x), f=fract(x); return mix(h1(i), h1(i+1.), f*f*(3.-2.*f)); }
  void main() {
    vec3 n = normalize(N); vec3 V = normalize(vec3(-P.xy*.12, 1.));
    float face = dot(n, V); bool inner = gl_FrontFacing; if (face < 0.) n = -n;
    vec3 L = normalize(vec3(-.45,.85,.55)), B = normalize(vec3(.55,.5,-.75));
    float d = dot(n, L)*.5+.5, tr = pow(max(dot(-n, L),0.),1.2)*.55 + pow(max(dot(-n,B),0.),1.5)*.6;
    vec3 col; float ao = 1., gloss = .0;
    if (K > 1.5) { col = mix(vec3(.78,.72,.30), vec3(.93,.86,.48), Q.y); float dots = Q.y>.72 ? smoothstep(.16,.10,length(fract(vec2(Q.x*5., (Q.y-.72)*9.))-.5)) : 0.; col = mix(col, vec3(.55,.5,.16), dots*.8); ao=.9; }
    else if (K > .5) { col = mix(vec3(.93,.70,.26), vec3(1.,.90,.55), Q.y); if (Q.y>.86) col = vec3(1.,.80,.34); ao = mix(.55,1.,Q.y); }
    else {
      float v = Q.y, u = Q.x, edge = abs(u);
      float fan = u*(1.1+.5*(1.-v));                                   // жилки сходятся к основанию и кончику
      float vein = ns(fan*26.+S*50.)*.6 + ns(fan*61.+S*90.)*.4;
      float fine = smoothstep(.35,.75,vein);
      vec3 base = c1, mid = c2, tip = c3;
      float g = pow(v, 1.55) + (vein-.5)*.12 + edge*edge*.13*v;
      col = mix(base, mid, smoothstep(.14,.66,g)); col = mix(col, tip, smoothstep(.55,1.08,g)*(.72+.28*R));
      col *= 1. - fine*.04*(1.-v*.4);
      col = mix(col, col*vec3(1.03,.93,.94), inner ? 0. : .55);        // изнанка чуть розовее
      col = mix(col, vec3(.93,.95,.80), (1.-smoothstep(0.,.17,v))*.75);
      ao = mix(.42, 1., smoothstep(.0,.62,v)) * mix(.86,1.,smoothstep(1.,.35,edge*(1.-v*.5)));
      ao = mix(ao, 1., .12*R); gloss = .16;
    }
    vec3 key = vec3(1.,.965,.92), amb = vec3(.93,.80,.83);
    vec3 lit = col*(amb*.46 + key*pow(d,1.35)*.78);
    lit += col*vec3(1.,.80,.76)*tr*(K<.5 ? .5 : .1);
    float spec = pow(max(dot(n, normalize(L+V)),0.), 26.)*gloss, rim = pow(1.-abs(face), 3.)*.22;
    lit += spec + rim*vec3(1.,.86,.86);
    lit *= mix(mix(c3, vec3(.62), .35), vec3(1.), ao);
    C = vec4(min(lit, vec3(1.)), 1.);
  }`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const U = (n) => gl.getUniformLocation(pr, n), u = { T: U("T"), breath: U("breath"), yaw: U("yaw"), pitch: U("pitch"), asp: U("asp"), zoom: U("zoom"), shift: U("shift"), c1: U("c1"), c2: U("c2"), c3: U("c3") };
  const hex = (n) => { const v = getComputedStyle(document.body).getPropertyValue(n).trim(); return [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16) / 255); };
  const paint = () => { ["1", "2", "3"].forEach((n) => gl.uniform3fv(u["c" + n], hex("--l" + n))); go(); };

  // сетка одного лепестка
  const NX = 16, NY = 30, vx = [], ix = [];
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) vx.push((i / NX) * 2 - 1, j / NY);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = j * (NX + 1) + i; ix.push(k, k + 1, k + NX + 1, k + 1, k + NX + 2, k + NX + 1); }
  // ряды лепестков от середины к краю: число, длина, ширина, наклон, изгиб, посадка, чашевидность
  const D = Math.PI / 180, inst = [];
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const ROWS = [[6, .70, .20, 43, 46, .05, .8], [8, .88, .235, 55, 48, .035, .72], [9, 1.04, .255, 67, 50, .02, .6], [10, 1.14, .27, 79, 52, .0, .5], [9, 1.12, .265, 91, 46, -.01, .4]];
  ROWS.forEach(([n, l, w, th, k, y, cup], r) => { for (let i = 0; i < n; i++) { const j = rnd() - .5; inst.push((i + (r % 2) * .5) / n * 2 * Math.PI + j * .16, l * (1 + (rnd() - .5) * .09), w * (1 + (rnd() - .5) * .1), y, (th + (rnd() - .5) * 9) * D, k * D, .25 + (4 - r) * .26 + rnd() * .22, 0, rnd(), cup, r / 4, (24 + r * 3) * D); } });
  for (let i = 0; i < 90; i++) { const r = rnd(); inst.push(rnd() * 6.283, .25 + r * .1, .0055, .05, (12 + r * 48) * D, (10 + rnd() * 30) * D, 1.3, 1, rnd(), 0, 0, 8 * D); }
  inst.push(0, 1, 1, 0, 0, 1, 0, 2, 0, 0, 0, 0);
  const buf = (t, d) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); };
  buf(gl.ARRAY_BUFFER, new Float32Array(vx)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix));
  buf(gl.ARRAY_BUFFER, new Float32Array(inst));
  for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(1 + i); gl.vertexAttribPointer(1 + i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(1 + i, 1); }
  gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);

  let raf = 0, on = true, t0 = 0, last = 0, yaw = .22, tx = 0, goal = 0, lean = 0, vel = 0;
  const frame = (now) => {
    raf = 0; if (!cv.isConnected) return stop();
    t0 ||= now;
    const t = calm ? 9 : (now - t0) / 1000, dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(2.4e6 / Math.max(1, cv.clientWidth * cv.clientHeight))), w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    // Мягкая пружина: цель сначала сглаживается, скорость поворота ограничена, шаг не зависит от частоты кадров.
    const dt = Math.min(.034, last ? (now - last) / 1000 : .016); last = now;
    goal += (tx - goal) * (1 - Math.exp(-dt * 3.2));
    vel += ((goal - lean) * 9 - vel * 6) * dt; vel = Math.max(-.55, Math.min(.55, vel)); lean += vel * dt;
    const o = 1 - Math.pow(1 - Math.min(1, t / 3.6), 3);
    yaw = .22 + (1 - o) * -.9 + lean * .42 + (calm ? 0 : Math.sin(t * .16) * .12);
    gl.uniform1f(u.T, t); gl.uniform1f(u.breath, calm ? 0 : Math.sin(t * .75) * .035); gl.uniform1f(u.yaw, yaw);
    gl.uniform1f(u.pitch, .56 - (1 - o) * .3); gl.uniform1f(u.asp, w / h); gl.uniform1f(u.zoom, Math.min(1.27, w / h / 1.27) * (.86 + .14 * o)); gl.uniform2f(u.shift, 0, -.25);
    gl.drawElementsInstanced(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0, inst.length / 12);
    if (on && !calm) raf = requestAnimationFrame(frame);
  };
  const go = () => { raf ||= requestAnimationFrame(frame); };
  const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; last = 0; if (on) go(); });
  io.observe(cv);
  const ro = new ResizeObserver(go); ro.observe(cv);
  function stop() { on = false; removeEventListener("tone", paint); cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); gl.getExtension("WEBGL_lose_context")?.loseContext(); }
  addEventListener("tone", paint); paint();
  return { stop, lean: (x) => { tx = x; }, get yaw() { return yaw; } };
};
