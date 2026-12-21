/* Главная страница второго варианта. Остальные страницы рисует общий ../app.js. */
window.HOME2 = (api) => {
  "use strict";
  const { B, esc, nb, ic, pic, book, ask, from, catFrom, procUrl, PROC, OFFERS, openBook } = api;
  const { GROUPS, CATS, PRODUCTS, SITE } = window;
  const img = (n, alt = "", cls = "") => `<img class="${cls}" src="${B}img/${n}.webp?v=16" alt="${esc(alt)}">`;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Вокруг лотоса четыре направления; цветок наклоняется к тому, на которое навели.
  const ways = [["body", -1], ["face", -1], ["spa", 1], ["tech", 1]].map(([id, side]) => { const g = GROUPS.find((x) => x.id === id); return `<a class="way way--${id}" href="#/uslugi/gruppa/${id}" data-side="${side}">${g.br.replace("SPA-<br>ритуалы", "SPA-ритуалы")}</a>`; }).join("");

  // Программа «Ложка мёда» по минутам: длительность шагов со страницы программы, чай занимает остаток до 1,5 часа.
  const RITUAL = [
    [0, 20, "Кедровая бочка", "Прогрев травяным паром. Голова остаётся снаружи, поэтому дышать легко.", "u-tub", "50% 50%"],
    [20, 30, "Медовый массаж", "Полчаса ручного массажа после прогрева.", "u-back2", "40% 50%"],
    [50, 30, "Обёртывание", "Тёплый кокон под термоодеялом.", "u-wrap", "50% 50%"],
    [80, 10, "Травяной чай", "С сухофруктами и без спешки.", "u-tea", "52% 50%"],
  ];
  const clock = (m) => `${Math.floor(m / 60)}:${String(Math.floor(m % 60)).padStart(2, "0")}`;

  const NEEDS = [
    ["Освежить лицо", "u-glow", ["holylend", "uzface", "bbglowskin", "geneo"]],
    ["Заняться фигурой", "u-waist", ["lpg", "kavitacia", "resolady", "EMSCULPT"]],
    ["Расслабиться", "u-stones2", ["stoun", "manual", "spamed", "tallasoterapy"]],
    ["Убрать лишние волосы", "u-legs", ["epilyaciya", "page55050131.html"]],
    ["Обновить кожу", "u-peel", ["prxt33", "peelcl3", "ferul", "pilingface"]],
  ];
  const needList = (i) => NEEDS[i][2].map((s) => PROC.get(s)).filter(Boolean).map((p) => `<a href="${procUrl(p)}"><span>${esc(p.name)}</span><b>${nb(from(p))}</b></a>`).join("");

  const DIRS = { face: ["u-hydra", "62% 50%"], body: ["u-stones2", "34% 50%"], tech: ["u-device", "62% 50%"], spa: ["art-candles", "72% 50%"] };
  const MARKS = { Kosmoteros: [627, 294], LeviSsime: [740, 236], ARIECO: [1279, 231] };
  const logo = (b) => `<span class="mark" role="img" aria-label="${b}" style="--m:url(${B}img/mark-${b.toLowerCase()}.webp?v=1);--ar:${MARKS[b][0] / MARKS[b][1]}"></span>`;
  const LINE = ["Liftera", "EMSculpt", "Vela Shape", "RESOLADY", "GeneO+", "MBT Honor Ice", "PRX-T33", "Kosmoteros", "LeviSsime", "ARIECO"];
  const shelf = [0, 4, 8, 12].flatMap((n) => ["Kosmoteros", "ARIECO", "LeviSsime"].map((b) => PRODUCTS.filter((p) => p.brand === b && p.image)[n])).filter(Boolean);
  const rail = (id, name) => `<div class="arrows"><button type="button" data-rail="${id}" data-d="-1" aria-label="${name}: назад">${ic("chev")}</button><button type="button" data-rail="${id}" data-d="1" aria-label="${name}: вперёд">${ic("chev")}</button></div>`;

  return { t: "Студия красоты и SPA в Шуе", u: "/", h: `
  <section class="bloom"><div class="fx" data-fx="mesh" aria-hidden="true"></div><div class="fx fx--rays" data-fx="rays" aria-hidden="true"></div><div class="wrap bloom__h"><h1>Студия красоты и SPA в Шуе</h1><p>Уход за лицом и телом, аппаратная косметология и профессиональная косметика</p></div>
    <div class="lotus" id="lotus"><i></i><i></i><i></i><canvas aria-hidden="true"></canvas><img class="lotus__0" src="${B}img/art-lotus.webp?v=16" alt="" hidden>${ways}</div>
    <form class="quick" id="quick"><label><span>Что хотите сделать</span><select name="s"><option value="">Помогите выбрать</option>${GROUPS.map((g) => `<optgroup label="${g.name}">${g.cats.map((c) => `<option>${esc(CATS[c].name)}</option>`).join("")}</optgroup>`).join("")}</select></label>
      <label><span>День</span><select name="d"><option>Любой</option><option>Будни</option><option>Выходные</option></select></label><label><span>Время</span><select name="h"><option>Любое</option><option>Утро</option><option>День</option><option>Вечер</option></select></label><button class="btn">Записаться</button></form></section>

  <div class="line" aria-label="Аппараты и косметика студии"><div class="line__t">${[0, 1].map((k) => `<ul${k ? ' aria-hidden="true"' : ""}>${LINE.map((x) => `<li>${MARKS[x] ? logo(x) : x}</li>`).join("")}</ul>`).join("")}</div></div>

  <section class="s2 wrap"><div class="s2__h"><h2>Чем займёмся</h2><a class="more" href="#/uslugi">Все услуги и цены${ic("chev")}</a></div>
    <div class="fold" id="fold">${GROUPS.map((g, i) => `<div class="fold__i${i ? "" : " on"}">${pic(DIRS[g.id][0]).replace("<img", `<img style="object-position:${DIRS[g.id][1]}"`)}<div class="fold__b"><h3><a href="#/uslugi/gruppa/${g.id}">${g.name}</a></h3><div class="fold__l"><div>${g.cats.map((c) => `<a href="#/uslugi/${c}"><span>${esc(CATS[c].name)}</span><b>${nb(catFrom(CATS[c]) || "")}</b></a>`).join("")}</div></div></div></div>`).join("")}</div></section>

  <section class="rit wrap" id="rit" style="--n:${RITUAL.length}"><div class="rit__s"><div class="fx" data-fx="dusk" aria-hidden="true"></div><div class="wrap rit__g">
      <div class="dial"><div class="dial__p">${RITUAL.map(([, , , , p, pos], i) => `<img src="${B}img/${p}.webp?v=16" alt="" style="object-position:${pos}" class="${i ? "" : "on"}">`).join("")}</div>
        <svg viewBox="0 0 200 200" aria-hidden="true">${RITUAL.map(([s, l]) => `<circle cx="100" cy="100" r="96" pathLength="90" stroke-dasharray="${l - 1} 90" stroke-dashoffset="${-s}"/>`).join("")}${RITUAL.map(([s]) => `<circle class="go" cx="100" cy="100" r="96" pathLength="90" stroke-dasharray="0 90" stroke-dashoffset="${-s}"/>`).join("")}</svg>
        <div class="dial__m" aria-hidden="true">0:00</div></div>
      <div class="rit__t"><h2>«Ложка мёда» по&nbsp;минутам</h2><ol>${RITUAL.map(([s, , t, d], i) => `<li class="${i ? "" : "on"}"><button type="button" data-step="${i}"><time>${clock(s)}</time><span>${t}</span></button><p>${d}</p></li>`).join("")}</ol>
        <div class="rit__f"><a class="btn btn--light" href="${procUrl(PROC.get("spamed"))}">О программе, ${nb(from(PROC.get("spamed")))}</a><a href="#/uslugi/spa">Другие SPA-программы</a></div></div>
  </div></div></section>

  <section class="s2 wrap need"><div class="need__l"><h2>С чего начать</h2><div role="tablist" aria-label="Что хотите">${NEEDS.map(([t], i) => `<button role="tab" type="button" id="nt${i}" aria-controls="np" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-need="${i}">${t}</button>`).join("")}</div>${ask("какие процедуры советовать под каждую задачу. Сейчас подборку составил не косметолог")}</div>
    <div class="need__p" id="np" role="tabpanel" aria-labelledby="nt0"><div class="need__i">${pic(NEEDS[0][1], "", 1)}</div><div class="need__b"><div id="nl">${needList(0)}</div>${book("Спросить администратора", "Помогите подобрать процедуру")}</div></div></section>

  <section class="shelf"><div class="wrap s2__h"><h2>Косметика, с которой работают в студии</h2><a class="more" href="#/kosmetika">Весь каталог${ic("chev")}</a>${rail("r1", "Косметика")}</div>
    <div class="shelf__r" id="r1">${shelf.map((p) => `<a class="niche" href="#/kosmetika/tovar/${encodeURIComponent(p.id)}"><span class="niche__p"><img src="${B}${esc(p.image)}?v=16" alt="" loading="lazy" width="600" height="600"></span><span class="tag">${esc(p.brand)}</span><b>${esc(p.name)}</b></a>`).join("")}</div></section>

  <section class="s2 wrap who"><div class="who__p">${pic("u-care", "Уход за лицом")}</div><div class="who__t"><blockquote>Меня вдохновляет возможность сделать клиента красивее, скрыть недостатки, которые его смущают, при этом подчеркнуть достоинства.</blockquote><p><b>Юлия Евсеичева</b><br>Косметолог, топ-мастер перманентного макияжа, медицинский стаж 14 лет</p><a class="more" href="#/o-studii">О студии${ic("chev")}</a></div></section>

  <section class="s2 wrap"><div class="s2__h"><h2>Выгодно на курс</h2><a class="more" href="#/akcii">Все предложения${ic("chev")}</a></div><div class="deals">${OFFERS.slice(0, 4).map(([, t, d, h]) => `<a href="${h}"><h3>${nb(t)}</h3><p>${esc(d)}</p>${ic("chev")}</a>`).join("")}</div></section>


  <section class="glow">${img("u-fire")}<i></i><i></i><i></i><i></i><i></i><div class="wrap"><h2>Выберите услугу, время подберёт администратор</h2><p>${SITE.phone}<br>г. ${SITE.city}, ${SITE.address}</p>${book("Записаться")}</div></section>`,

  after() {
    const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
    window.HOME2.off?.abort();
    const ac = (window.HOME2.off = new AbortController()), on = (el, ev, f, o = {}) => el.addEventListener(ev, f, { signal: ac.signal, ...o });

    // Объёмный лотос: поворачивается за курсором и к направлению, на которое навели.
    const cvs = $("#lotus canvas");
    let fl = null;
    try { fl = window.LOTUS(cvs); cvs.flower = fl; } catch (e) { console.warn(e); }
    if (!fl) { cvs.hidden = true; $(".lotus__0").hidden = false; }
    else {
      ac.signal.addEventListener("abort", fl.stop);
      on($(".bloom"), "pointermove", (e) => { if (e.pointerType === "mouse" && !e.target.closest(".way")) fl.lean((e.clientX / innerWidth - 0.5) * 1.1); });
      $$(".way").forEach((w) => { on(w, "pointerenter", () => fl.lean(w.dataset.side * 1.2)); on(w, "focus", () => fl.lean(w.dataset.side * 1.2)); });
    }

    on($("#quick"), "submit", (e) => { e.preventDefault(); const f = e.target; openBook(f.s.value); const d = $("#dlg form"); d.d.value = f.d.value; d.h.value = f.h.value; });

    // Блок под курсором раскрывается, соседи сужаются (приём из макета Литеры).
    const folds = $$(".fold__i"), open = (x) => folds.forEach((f) => f.classList.toggle("on", f === x));
    folds.forEach((f) => { on(f, "pointerenter", (e) => e.pointerType === "mouse" && open(f)); on(f, "focusin", () => open(f)); on(f, "click", (e) => { if (!f.classList.contains("on")) { e.preventDefault(); open(f); } }); });

    // Ритуал: прокрутка ведёт стрелку по 90 минутам.
    const rit = $("#rit"), shots = $$(".dial__p img"), steps = $$(".rit li"), arcs = $$(".dial .go"), min = $(".dial__m");
    let now = 0;
    const tick = () => {
      const r = rit.getBoundingClientRect(), s = rit.firstElementChild, run = Math.max(1, r.height - s.offsetHeight), p = Math.max(0, Math.min(1, (parseFloat(getComputedStyle(s).top) - r.top) / run)), m = p * 90;
      const i = RITUAL.findLastIndex(([s]) => m >= s);
      min.textContent = clock(m);
      arcs.forEach((a, k) => a.setAttribute("stroke-dasharray", `${Math.max(0, Math.min(RITUAL[k][1] - 1, m - RITUAL[k][0]))} 90`));
      if (i !== now) { now = i; shots.forEach((x, k) => x.classList.toggle("on", k <= i)); steps.forEach((x, k) => x.classList.toggle("on", k === i)); }
    };
    let raf = 0;
    on(window, "scroll", () => { raf ||= requestAnimationFrame(() => { raf = 0; if (rit.isConnected) tick(); }); }, { passive: true });
    tick();
    steps.forEach((x, k) => on(x.firstChild, "click", () => { const r = rit.getBoundingClientRect(), s = rit.firstElementChild; scrollTo({ top: scrollY + r.top - parseFloat(getComputedStyle(s).top) + ((RITUAL[k][0] + 1) / 90) * (r.height - s.offsetHeight), behavior: calm ? "auto" : "smooth" }); }));

    // Задача → фото и процедуры.
    const tabs = $$("[data-need]");
    const pick = (i) => {
      tabs.forEach((t, k) => { t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1; });
      $("#np").setAttribute("aria-labelledby", "nt" + i);
      $("#nl").innerHTML = needList(i);
      const box = $(".need__i"), old = [...box.children];
      box.insertAdjacentHTML("beforeend", pic(NEEDS[i][1], "", 1));
      setTimeout(() => old.forEach((o) => o.remove()), calm ? 0 : 750);
    };
    tabs.forEach((t, i) => { on(t, "click", () => t.getAttribute("aria-selected") !== "true" && pick(i)); on(t, "keydown", (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const n = (i + d + tabs.length) % tabs.length; pick(n); tabs[n].focus(); } }); });

    $$("[data-rail]").forEach((b) => on(b, "click", () => { const r = $("#" + b.dataset.rail); r.scrollBy({ left: b.dataset.d * r.clientWidth * 0.7, behavior: calm ? "auto" : "smooth" }); }));

    // Блики сидят на огоньках свечей: координаты пламени на снимке пересчитываются под размер блока.
    const flames = () => { const g = $(".glow > img"); if (!g?.naturalWidth) return; const nw = g.naturalWidth, nh = g.naturalHeight, k = Math.max(g.clientWidth / nw, g.clientHeight / nh); $$(".glow i").forEach((el, i) => { const [x, y] = [[.302, .55], [.499, .45], [.235, .135], [.092, .30], [.437, .285]][i]; el.style.left = (g.clientWidth - nw * k) * 0.5 + (1 - x) * nw * k + "px"; el.style.top = (g.clientHeight - nh * k) * 0.55 + y * nh * k + "px"; }); };
    on($(".glow > img"), "load", flames); on(window, "resize", flames); flames();

    const seen = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.25 });
    $$(".who__p, .shelf__r").forEach((x) => seen.observe(x));
    ac.signal.addEventListener("abort", () => seen.disconnect());
  } };
};
