/* Косметика во втором варианте: лотос из всех средств. Прокрутка приближает его до отдельных баночек,
   фильтр стягивает подходящие средства в середину, остальные бледнеют. Идея из раздела «Проекты» макета Литеры. */
window.SHOP2 = (api, brand) => {
  "use strict";
  const { B, esc, ic, good, low, plural, crumbs, cta, BRANDS, flt } = api, { PRODUCTS, TYPES, CONCERNS } = window;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const f = { brand: brand ? brand[0] : "", q: flt.q, type: flt.type, concern: flt.concern };
  const words = (n) => `${n} ${plural(n, "средство", "средства", "средств")}`;
  const radio = (v, t) => `<label><input type="radio" name="b" value="${v}"${f.brand === v ? " checked" : ""}><span>${t}<em></em></span></label>`;
  const opts = (l, v, all) => `<option value="">${all}</option>` + l.map((t) => `<option value="${t.id}"${v === t.id ? " selected" : ""}>${esc(t.label)}</option>`).join("");

  return { t: brand ? brand[0] : "Косметика", u: brand ? brand[2] : "/kosmetic", h: `${crumbs(...(brand ? [["Косметика", "#/kosmetika"], [brand[0]]] : [["Косметика"]]))}
    <section class="wrap cos__h"><h1>${brand ? "Косметика " + brand[0] : "Профессиональная косметика"}</h1><p>${brand ? brand[1] : "Средства для домашнего ухода. Цену и наличие подскажет администратор, оплата в студии."}</p></section>
    <div class="wrap cos"><aside class="cos__s" id="cs"><button type="button" class="cos__t" aria-expanded="false" aria-controls="cf">Подобрать средство<b></b>${ic("down")}</button>
      <form class="cos__f" id="cf"><label class="sr" for="gq">Поиск</label><input class="inp" id="gq" name="q" type="search" placeholder="Крем, сыворотка, SPF…" value="${esc(f.q)}" autocomplete="off">
        <fieldset><legend>Марка</legend>${radio("", "Все")}${BRANDS.map((b) => radio(b[0], b[0])).join("")}</fieldset>
        <label class="f">Что ищете<select class="inp" name="type">${opts(TYPES, f.type, "Все средства")}</select></label>
        <label class="f">Задача кожи<select class="inp" name="concern">${opts(CONCERNS, f.concern, "Любая кожа")}</select></label>
        <p class="cos__n" aria-live="polite"></p><button type="reset" class="cos__r" hidden>Сбросить фильтры</button></form></aside>
      <div class="cos__m"><section class="mos" id="mos" aria-hidden="true"><div class="mos__s"><canvas></canvas><div class="mos__u"><p><b>${words(PRODUCTS.length)}</b> собрались в лотос. Прокрутите, и он приблизится до отдельных баночек.</p><button type="button" class="mos__d" tabindex="-1">К списку${ic("down")}</button></div><span class="mos__l" hidden></span></div></section>
        <div class="goods" id="gg"></div><div class="center"><button type="button" class="btn btn--line" id="gm">Показать ещё</button></div></div></div>${cta()}`,

  after() {
    const $ = (s) => document.querySelector(s), ac = new AbortController();
    window.SHOP2.off?.abort(); window.SHOP2.off = ac;
    const on = (el, ev, fn, o = {}) => el.addEventListener(ev, fn, { signal: ac.signal, ...o });
    const form = $("#cf"), grid = $("#gg"), more = $("#gm"), side = $("#cs"), tog = $(".cos__t");
    const text = PRODUCTS.map((p) => low(`${p.brand} ${p.line} ${p.name} ${p.short} ${p.actives}`));
    const fits = (i, s, skip) => { const p = PRODUCTS[i]; return (skip === "brand" || !s.brand || p.brand === s.brand) && (skip === "type" || !s.type || p.type === s.type) && (skip === "concern" || !s.concern || p.concerns.includes(s.concern)) && low(s.q).split(/\s+/).filter(Boolean).every((w) => text[i].includes(w)); };
    const all = PRODUCTS.map((_, i) => i);
    let cur = all, lim = 24;

    // ---- список: карточки переезжают на новые места
    const draw = (move) => {
      const was = new Map([...grid.children].map((x) => [x.dataset.i, x.getBoundingClientRect()]));
      grid.innerHTML = cur.slice(0, lim).map((i) => good(PRODUCTS[i]).replace("<a ", `<a data-i="${i}" `)).join("") || `<p class="cos__0">Такого средства в каталоге нет. Уберите один из фильтров.</p>`;
      more.hidden = cur.length <= lim; more.textContent = `Показать ещё ${Math.min(24, cur.length - lim)}`;
      if (!move || calm || !grid.animate) return;
      [...grid.children].slice(0, 24).forEach((x, k) => {
        const a = was.get(x.dataset.i), b = x.getBoundingClientRect(), o = { duration: 620, easing: "cubic-bezier(.2,.75,.2,1)", fill: "backwards" };
        if (a) x.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: "none" }], o);
        else x.animate([{ opacity: 0, transform: "scale(.86)" }, { opacity: 1, transform: "none" }], { ...o, delay: Math.min(k, 12) * 28 });
      });
    };

    // ---- мозаика
    const mos = $("#mos"), stick = $(".mos__s"), cv = $("#mos canvas"), g = cv.getContext("2d"), tip = $(".mos__l");
    const petal = new Path2D("M0 0C-2.7 -1.6 -3.5 -5 -2.5 -8.2C-1.9 -10.2 -.8 -11.7 0 -12.9C.8 -11.7 1.9 -10.2 2.5 -8.2C3.500 -5 2.7 -1.600 0 0Z");
    const PET = [[-79, .98], [79, .98], [-54, 1.0], [54, 1.0], [-28, 1.03], [28, 1.03], [0, 1.08]].map(([a, k]) => { const p = new Path2D(); p.addPath(petal, new DOMMatrix().rotate(a).scale(k * 1.06, k)); return p; });
    const SHAPE = new Path2D(); PET.forEach((p) => SHAPE.addPath(p));
    // между средствами стоят фото текстур: сыворотки, мёд, пион, соль; [файл, x, y, сторона]
    const TEX = [["u-ser1", 90, 250, 330], ["u-ser1", 440, 150, 330], ["u-ser1", 780, 270, 360], ["u-ser2", 80, 210, 400], ["u-ser2", 360, 200, 440], ["u-ser2", 650, 250, 420], ["u-ser3", 330, 0, 330], ["u-ser3", 400, 210, 360], ["u-ser4", 560, 230, 400], ["u-ser4", 840, 60, 330], ["u-peony", 60, 60, 520], ["u-peony", 620, 200, 560], ["u-honey", 330, 30, 420], ["u-honey", 300, 540, 440], ["u-salt", 520, 220, 460], ["u-bath", 470, 300, 380], ["ai-bloom", 240, 60, 480], ["u-scrub", 60, 40, 420]];
    const NP = PRODUCTS.length, N = NP + TEX.length;
    const BOX = [-14, -14.2, 28, 15.4], FOCUS = [0, -7.4], css = (n) => getComputedStyle(document.body).getPropertyValue(n).trim();
    const cx0 = BOX[0] + BOX[2] / 2, cy0 = BOX[1] + BOX[3] / 2;
    const test = document.createElement("canvas").getContext("2d");
    const cells = (z) => { const o = []; for (let y = BOX[1]; y < BOX[1] + BOX[3]; y += z) for (let x = -Math.ceil(14 / z) * z - z / 2; x < 14; x += z) { const mid = test.isPointInPath(SHAPE, x + z / 2, y + z / 2); if (mid || [.12, .5, .88].some((a) => [.12, .5, .88].some((b) => test.isPointInPath(SHAPE, x + a * z, y + b * z)))) o.push([x, y, mid]); } return o; };
    let z = 2; for (let lo = .6, hi = 3, k = 0; k < 18; k++) { z = (lo + hi) / 2; cells(z).filter((c) => c[2]).length >= N ? (lo = z) : (hi = z); if (k === 17) z = lo; }
    const grid0 = cells(z), far = (c) => Math.hypot(c[0] + z / 2 - FOCUS[0], (c[1] + z / 2 - FOCUS[1]) * 1.05);
    const slots = grid0.filter((c) => c[2]).sort((a, b) => far(a) - far(b)), rest = grid0.filter((c) => !c[2]).concat(slots.splice(N));
    // каждое средство — плитка: место, прозрачность, цель
    const every = Array.from({ length: N }, (_, i) => i);
    const shuffled = every.map((i) => [((i * 7919) % 1009) / 1009, i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const tile = []; shuffled.forEach((i, k) => { const a = k * 2.4, r = 9 + (k % 7) * 2; tile[i] = { x: Math.cos(a) * r, y: cy0 + Math.sin(a) * r, a: 0, X: slots[k][0], Y: slots[k][1], A: 1, w: 0 }; });
    let base = 0, veil = 0, seen = false;
    const place = () => {
      const some = cur.length < PRODUCTS.length, hit = new Set(cur), order = some ? [...shuffled.filter((i) => hit.has(i)), ...shuffled.filter((i) => !hit.has(i))] : shuffled;
      const now = performance.now();
      if (some) order.sort((a, b) => (hit.has(b) - hit.has(a)) || ((b >= NP) - (a >= NP)));
      order.forEach((i, k) => { const t = tile[i]; t.X = slots[k][0]; t.Y = slots[k][1]; t.A = hit.has(i) || !some ? 1 : i < NP ? .12 : .3; t.w = now + (calm ? 0 : k * 3.2); });
      base = some ? 1 : 0; wake();
    };
    const atlas = new Image(); atlas.onload = () => wake(); atlas.src = `${B}img/goods-atlas.webp?v=2`;
    const tex = {}, texOn = () => TEX.forEach(([n]) => { if (tex[n]) return; const m = (tex[n] = new Image()); m.onload = () => wake(); m.src = `${B}img/${n}.webp?v=16`; });
    // у каждого лепестка свой цвет, к основанию он светлеет; цвет держится за место, поэтому лотос всегда пёстрый
    const PCOL = [1, 1, 2, 2, 3, 3, 4], mixc = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join()})`; };
    const tint = new Map(), tone = () => { const c = [0, 1, 2, 3, 4].map((n) => css("--p" + n) || "#ffffff"); tint.clear(); for (const [x, y] of grid0) { const at = (q) => [.5, .12, .88].some((a) => [.5, .12, .88].some((b) => test.isPointInPath(PET[q], x + a * z, y + b * z))); let k = PET.length - 1; while (k > 0 && !test.isPointInPath(PET[k], x + z / 2, y + z / 2)) k--; if (!k && !test.isPointInPath(PET[0], x + z / 2, y + z / 2)) { k = PET.length - 1; while (k > 0 && !at(k)) k--; } const v = Math.min(1, Math.hypot(x + z / 2, y + z / 2) / 13.5); tint.set(x + "|" + y, mixc("#FFF8F0", c[PCOL[k]], .28 + .72 * Math.pow(v, .8) + (((x * 13 + y * 7) | 0) % 3) * .05 - .05)); } wake(); };
    const big = new Map(), cam = { z: 1, x: cx0, y: cy0 }, aim = { ...cam };
    let W = 0, H = 0, D = 1, raf = 0, hover = -1, under = [];
    const fit = () => Math.min(W / (BOX[2] * 1.03), H / (BOX[3] * 1.1)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const scroll = () => {
      if (!W) return;
      const r = mos.getBoundingClientRect(), p = clamp((parseFloat(getComputedStyle(stick).top) - r.top) / Math.max(1, r.height - stick.offsetHeight), 0, 1), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const max = Math.max(2.2, (W < 700 ? 132 : 190) / (fit() * z));
      aim.z = 1 + (max - 1) * e; aim.x = cx0 + (FOCUS[0] - cx0) * Math.min(1, e * 1.6); aim.y = cy0 + (FOCUS[1] - cy0) * Math.min(1, e * 1.6);
      mos.classList.toggle("deep", e > .5); wake();
    };
    const view = () => { const s = fit() * cam.z; return { s, ox: W / 2 - cam.x * s, oy: H / 2 - cam.y * s }; };
    const size = () => { const r = stick.getBoundingClientRect(); if (r.width < 20) return; W = r.width; H = r.height; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; scroll(); };
    const paint = (now) => {
      raf = 0; if (!cv.isConnected || !W) return;
      let go = false; const ease = calm ? 1 : .11;
      for (const k of ["z", "x", "y"]) { cam[k] += (aim[k] - cam[k]) * (calm ? 1 : .12); if (Math.abs(aim[k] - cam[k]) > .002) go = true; }
      const { s, ox, oy } = view(), px = z * s, gap = Math.min(z * .06, 2 / s);
      g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.save(); g.translate(ox, oy); g.scale(s, s);
      g.save(); g.clip(SHAPE);
      g.fillStyle = css("--p0"); g.fillRect(...BOX);
      veil += (base - veil) * (calm ? 1 : .08); if (Math.abs(base - veil) > .01) go = true;
      g.globalAlpha = 1 - .84 * veil;
      for (const [x, y] of rest) { g.fillStyle = tint.get(x + "|" + y); g.fillRect(x + gap / 2, y + gap / 2, z - gap, z - gap); }
      g.globalAlpha = 1; under = [];
      if (seen && atlas.complete && atlas.naturalWidth) for (const i of shuffled) {
        const t = tile[i];
        if (now >= t.w) { t.x += (t.X - t.x) * ease; t.y += (t.Y - t.y) * ease; t.a += (t.A - t.a) * ease; } else go = true;
        if (Math.abs(t.X - t.x) + Math.abs(t.Y - t.y) > .01 || Math.abs(t.A - t.a) > .01) go = true;
        const X = ox + t.x * s, Y = oy + t.y * s; if (X > W || Y > H || X + px < 0 || Y + px < 0) continue;
        if (i < NP) under.push([i, X, Y]);
        const w = z - gap, x = t.x + gap / 2, y = t.y + gap / 2, up = i === hover ? .05 * z : 0;
        g.globalAlpha = t.a; g.beginPath(); g.roundRect(x, y, w, w, z * .07);
        if (i >= NP) { const [n, a, b, q] = TEX[i - NP], m = tex[n]; if (m?.naturalWidth) { g.save(); g.clip(); g.drawImage(m, a, b, q, q, x, y, w, w); g.restore(); } continue; }
        g.fillStyle = tint.get(t.X + "|" + t.Y) || "#fff"; g.fill();
        let im = null; if (px > 110 && PRODUCTS[i].image && t.A > .5) { im = big.get(i); if (!im) { const one = (im = new Image()); one.onload = () => { im2box(one); wake(); }; im.src = `${B}${PRODUCTS[i].image}?v=16`; big.set(i, im); } if (!im.box) im = null; }
        const o = w * .03 - up; g.drawImage(atlas, (i % 12) * 160, Math.floor(i / 12) * 160, 160, 160, x + o, y + o, w - 2 * o, w - 2 * o); if (im) { /* крупный снимок обрезан по тем же полям */ g.fill(); const [a, b, q] = im.box; g.drawImage(im, a, b, q, q, x + o, y + o, w - 2 * o, w - 2 * o); }
      }
      g.restore(); g.globalAlpha = 1;
      // просветы между лепестками: контур рисуется там, где его не закрывает передний лепесток
      g.lineWidth = .2 / Math.pow(cam.z, .7); g.strokeStyle = getComputedStyle(stick).backgroundColor; g.lineJoin = "round";
      PET.forEach((p, i) => { g.save(); for (const q of PET.slice(i + 1)) { const m = new Path2D(); m.rect(-40, -40, 80, 80); m.addPath(q); g.clip(m, "evenodd"); } g.stroke(p); g.restore(); });
      g.restore(); if (go) wake();
    };
    // границы предмета на прозрачном снимке 600×600
    const im2box = (m) => { const c = document.createElement("canvas"); c.width = c.height = 60; const k = c.getContext("2d", { willReadFrequently: true }); k.drawImage(m, 0, 0, 60, 60); const d = k.getImageData(0, 0, 60, 60).data; let a = 60, b = 60, e = 0, f2 = 0; for (let y = 0; y < 60; y++) for (let x = 0; x < 60; x++) if (d[(y * 60 + x) * 4 + 3] > 40) { a = Math.min(a, x); e = Math.max(e, x + 1); b = Math.min(b, y); f2 = Math.max(f2, y + 1); } const q = Math.max((f2 - b) / .94, (e - a) / .91) * 10; m.box = [(a + e) * 5 - q / 2, (b + f2) * 5 - q / 2, q]; };
    const wake = () => { raf ||= requestAnimationFrame(paint); };
    const hit = (e) => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, px = z * view().s; const h = under.find(([i, X, Y]) => tile[i].A > .5 && x >= X && x < X + px && y >= Y && y < Y + px); return [h ? h[0] : -1, x, y, px]; };
    on(cv, "pointermove", (e) => { const [i, x, y, px] = hit(e); if (i !== hover) { hover = i; wake(); } const show = i >= 0 && px > 64; tip.hidden = !show; cv.style.cursor = i >= 0 ? "pointer" : ""; if (show) { tip.textContent = `${PRODUCTS[i].brand}: ${PRODUCTS[i].name}`; tip.style.left = Math.min(x, W - 230) + "px"; tip.style.top = y + "px"; } });
    on(cv, "pointerleave", () => { hover = -1; tip.hidden = true; wake(); });
    const jump = (y) => scrollTo({ top: y, behavior: calm ? "auto" : "smooth" });
    on(cv, "click", (e) => { const [i, , , px] = hit(e); if (i < 0) return; if (px > 90) location.hash = `#/kosmetika/tovar/${encodeURIComponent(PRODUCTS[i].id)}`; else { const r = mos.getBoundingClientRect(); jump(scrollY + r.top + (r.height - stick.offsetHeight) * .9); } });
    on($(".mos__d"), "click", () => jump(scrollY + grid.getBoundingClientRect().top - 110));
    on(window, "scroll", scroll, { passive: true });
    const ro = new ResizeObserver(size); ro.observe(stick);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen) { seen = true; texOn(); place(); io.disconnect(); } }, { threshold: .2 }); io.observe(stick);
    on(window, "tone", tone); tone();
    ac.signal.addEventListener("abort", () => { ro.disconnect(); io.disconnect(); });

    // ---- фильтры
    const apply = (move) => {
      Object.assign(f, { q: form.q.value, brand: form.b.value, type: form.type.value, concern: form.concern.value }); Object.assign(flt, { q: f.q, type: f.type, concern: f.concern });
      cur = all.filter((i) => fits(i, f)); lim = 24;
      const any = !!(f.q.trim() || f.brand || f.type || f.concern);
      form.querySelectorAll("input[name=b]").forEach((r) => (r.nextElementSibling.lastChild.textContent = all.filter((i) => fits(i, f, "brand") && (!r.value || PRODUCTS[i].brand === r.value)).length));
      for (const k of ["type", "concern"]) form[k].querySelectorAll("option").forEach((o) => { if (!o.value) return; o.dataset.t ||= o.textContent; const n = all.filter((i) => fits(i, f, k) && (k === "type" ? PRODUCTS[i].type === o.value : PRODUCTS[i].concerns.includes(o.value))).length; o.textContent = `${o.dataset.t} (${n})`; o.disabled = !n && o.value !== f[k]; });
      $(".cos__n").textContent = any ? `Подходит ${cur.length} из ${PRODUCTS.length}` : `Всего ${words(PRODUCTS.length)}`;
      $(".cos__r").hidden = !any; $(".cos__t b").textContent = any ? cur.length : "";
      draw(move); if (seen) place();
    };
    on(form, "input", () => apply(true)); on(form, "submit", (e) => e.preventDefault());
    on(form, "reset", (e) => { e.preventDefault(); form.q.value = form.type.value = form.concern.value = ""; form.querySelector("input[name=b][value='']").checked = true; apply(true); });
    const flap = (v) => { side.classList.toggle("open", v); tog.setAttribute("aria-expanded", v); };
    on(tog, "click", () => flap(!side.classList.contains("open"))); on(document, "pointerdown", (e) => { if (!side.contains(e.target)) flap(false); }); on(form, "change", (e) => { if (innerWidth < 1001 && e.target.name !== "q") flap(false); });
    on(more, "click", () => { lim += 24; draw(); });
    apply(false);
  } };
};
