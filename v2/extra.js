/* Меню «Услуги» с фото и переключатель цветовой гаммы. Подключается после ../app.js. */
(() => {
  "use strict";
  const { esc, nb, pic, ic, catFrom } = window.API, { GROUPS, CATS } = window, $ = (s, r = document) => r.querySelector(s);

  // ---- меню «Услуги»
  const mega = $("#mega"), first = GROUPS[0].cats[0];
  const look = (id) => `<a class="mg__c" href="#/uslugi/${id}">${pic(CATS[id].img, "", 1)}<span><b>${esc(CATS[id].name)}</b><i>${nb(catFrom(CATS[id]) || "подробнее")}</i></span></a>`;
  mega.innerHTML = `<div class="wrap"><div class="mg"><div class="mg__g">${GROUPS.map((g) => `<div><a class="mg__t" href="#/uslugi/gruppa/${g.id}">${ic(g.icon)}${g.name}</a>${g.cats.map((c) => `<a href="#/uslugi/${c}" data-c="${c}">${CATS[c].name}</a>`).join("")}</div>`).join("")}</div><div class="mg__p">${look(first)}</div></div></div>`;
  let now = first;
  const swap = (e) => { const id = e.target.closest("[data-c]")?.dataset.c; if (!id || id === now) return; now = id; const p = $(".mg__p", mega), old = [...p.children]; p.insertAdjacentHTML("beforeend", look(id)); setTimeout(() => old.forEach((o) => o.remove()), 500); };
  mega.addEventListener("pointerover", swap); mega.addEventListener("focusin", swap);

  // ---- гамма: запоминается в браузере, ссылкой передаётся через ?c=имя
  const TONES = [["med", "Медь, как в первом варианте"], ["pudra", "Пудра и вино"], ["shalfey", "Шалфей"], ["lavanda", "Лаванда"], ["karamel", "Карамель"], ["more", "Морская"]];
  const root = document.documentElement, box = $("#tones");
  box.innerHTML = `<span>Цвет</span>${TONES.map(([k, t]) => `<button type="button" data-tone-set="${k}" title="${t}" aria-label="Гамма: ${t}"></button>`).join("")}`;
  const mark = () => box.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.toneSet === (root.dataset.tone || "med")));
  const set = (k) => { if (k === "med") delete root.dataset.tone; else root.dataset.tone = k; try { localStorage.setItem("julia-tone", k); } catch {} const u = new URL(location); u.searchParams.set("c", k); history.replaceState(null, "", u); mark(); dispatchEvent(new Event("tone")); };
  box.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const go = () => set(b.dataset.toneSet);
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return go();
    // новая гамма расходится кругом от нажатой точки
    const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    root.classList.add("toning");
    const t = document.startViewTransition(go);
    t.ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${Math.hypot(Math.max(x, innerWidth - x), innerHeight)}px at ${x}px ${y}px)`] }, { duration: 800, easing: "cubic-bezier(.4,0,.2,1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
    t.finished.finally(() => root.classList.remove("toning"));
  });
  mark();

  // тень под шапкой появляется, когда страница прокручена
  const top = () => document.body.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", top, { passive: true }); top();
})();
