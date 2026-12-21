/* Каталог услуг во втором варианте: разделы разного размера с фото, ниже подбор процедуры по направлению, цене и времени. */
window.CAT2 = (api, group) => {
  "use strict";
  const { B, esc, nb, ic, pic, book, from, catFrom, procUrl, inCat, PROC, low, plural, crumbs, cta } = api, { GROUPS, CATS } = window;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // «1,5 часа», «30 / 60 мин», «60–120 мин» → самое короткое время в минутах
  const mins = (d) => { const m = String(d || "").match(/(\d+(?:,\d+)?)/); return m ? parseFloat(m[1].replace(",", ".")) * (/час/.test(d) ? 60 : 1) : 0; };
  const PR = [["", "Любая цена"], ["0-1500", "до 1 500 ₽"], ["1500-3000", "1 500–3 000 ₽"], ["3000-99999", "от 3 000 ₽"]];
  const TM = [["", "Любое время"], ["1-30", "до 30 минут"], ["31-60", "до часа"], ["61-999", "дольше часа"]];
  const tile = (id, k) => {
    const c = CATS[id], it = inCat(id), n = it.length;
    return `<article class="bn bn--${k}"><a class="bn__a" href="#/uslugi/${id}" aria-label="${esc(c.name)}">${pic(c.img)}</a>${catFrom(c) ? `<span class="bn__c">${nb(catFrom(c))}</span>` : ""}<div class="bn__b"><h3>${esc(c.name)}</h3><div class="bn__m"><div>${n ? it.slice(0, k === 0 ? 5 : 3).map((p) => `<a href="${procUrl(p)}"><span>${esc(p.name)}</span><b>${nb(from(p))}</b></a>`).join("") : `<p>${esc(c.lead)}</p>`}</div></div>${n > 3 ? `<small>${n} ${plural(n, "процедура", "процедуры", "процедур")}</small>` : ""}</div></article>`;
  };
  const band = (g, i) => `<section class="wrap bns"><h2>${g.name}</h2><div class="bnt bnt--${g.cats.length}${i % 2 ? " bnt--r" : ""}">${g.cats.map(tile).join("")}</div></section>`;
  const seg = (name, l, v = "") => `<fieldset class="seg"><legend class="sr">${{ g: "Направление", p: "Цена", t: "Время" }[name]}</legend>${l.map(([a, t]) => `<label><input type="radio" name="${name}" value="${a}"${a === v ? " checked" : ""}><span>${t}</span></label>`).join("")}</fieldset>`;
  const card = (p) => `<article class="pk" data-s="${esc(p.slug)}"><a href="${procUrl(p)}">${pic(p.pic)}<div><h3>${esc(p.name)}</h3><p>${esc(p.lead)}</p><span class="pk__f"><b>${nb(from(p))}</b>${p.dur ? `<i>${ic("clock")}${esc(p.dur)}</i>` : ""}</span></div></a><button type="button" data-book="${esc(p.name)}" aria-label="Записаться: ${esc(p.name)}">${ic("cal")}</button></article>`;

  return { t: group ? group.name : "Услуги и цены", u: "/#service", h: `${crumbs(...(group ? [["Услуги", "#/uslugi"], [group.name]] : [["Услуги"]]))}
    <section class="wrap cat__h"><h1>${group ? group.name : "Услуги и цены"}</h1><nav class="cat__n" aria-label="Направления"><a href="#/uslugi"${group ? "" : ' aria-current="page"'}>Все</a>${GROUPS.map((g) => `<a href="#/uslugi/gruppa/${g.id}"${g === group ? ' aria-current="page"' : ""}>${ic(g.icon)}${g.name}</a>`).join("")}</nav></section>
    ${(group ? [group] : GROUPS).map(band).join("")}
    <section class="pick" id="pick"><div class="wrap"><h2>Подобрать процедуру</h2><form class="pick__f" id="pf"><label class="sr" for="sq">Найти процедуру</label><input class="inp" id="sq" name="q" type="search" placeholder="Пилинг, массаж, эпиляция…" autocomplete="off">${seg("g", [["", "Всё"], ...GROUPS.map((g) => [g.id, g.name])], group?.id)}${seg("p", PR)}${seg("t", TM)}</form>
      <p class="pick__n" aria-live="polite"></p><div class="pks" id="pks"></div><div class="center"><button type="button" class="btn btn--line" id="pm">Показать ещё</button></div></div></section>${cta()}`,
  after() {
    const $ = (s) => document.querySelector(s), form = $("#pf"), box = $("#pks"), more = $("#pm");
    let lim = 9, cur = [];
    const within = (v, r) => { if (!r) return true; const [a, b] = r.split("-"); return v >= +a && v <= +b; };
    const draw = (move) => {
      const was = new Map([...box.children].map((x) => [x.dataset.s, x.getBoundingClientRect()]));
      box.innerHTML = cur.slice(0, lim).map(card).join("") || `<div class="pks__0"><p>Под такие условия процедуры нет. Измените цену или время, либо спросите администратора.</p>${book("Задать вопрос", "Помогите подобрать процедуру")}</div>`;
      more.hidden = cur.length <= lim;
      if (!move || calm || !box.animate) return;
      [...box.children].forEach((x, k) => { const a = was.get(x.dataset.s), b = x.getBoundingClientRect(), o = { duration: 600, easing: "cubic-bezier(.2,.75,.2,1)", fill: "backwards" };
        if (a) x.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: "none" }], o); else x.animate([{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { ...o, delay: Math.min(k, 9) * 35 }); });
    };
    const run = (move) => {
      const q = low(form.q.value.trim()), g = GROUPS.find((x) => x.id === form.g.value);
      cur = [...PROC.values()].filter((p) => (!g || g.cats.includes(p.cid)) && (!form.p.value || (p.from && within(p.from, form.p.value))) && (!form.t.value || within(mins(p.dur), form.t.value)) && (!q || low(`${p.name} ${p.lead} ${CATS[p.cid].name} ${p.prices.map((r) => r[0]).join(" ")}`).includes(q))).sort((a, b) => (a.from || 1e9) - (b.from || 1e9));
      $(".pick__n").textContent = `${cur.length} ${plural(cur.length, "процедура", "процедуры", "процедур")}, сначала недорогие`;
      draw(move);
    };
    form.addEventListener("input", () => { lim = 9; run(true); }); form.addEventListener("submit", (e) => e.preventDefault());
    more.addEventListener("click", () => { lim += 9; draw(true); });
    run(false);
  } };
};
