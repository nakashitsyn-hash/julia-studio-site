/* Ленты товаров: перетаскивание мышью с инерцией и стрелки в заголовке раздела.
   DRAG(лента) подключает перетаскивание; к лентам .rail стрелки добавляются сами при каждой смене страницы. */
(() => {
  "use strict";
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.DRAG = (r) => {
    let x0 = 0, s0 = 0, lx = 0, lt = 0, v = 0, moved = false, spin = 0;
    // инерция считается по времени, поэтому одинакова на любом мониторе
    const glide = (t) => {
      const dt = Math.max(0, Math.min(40, t - lt)); lt = t; v *= Math.exp(-dt / 180); r.scrollLeft -= v * dt;
      if (Math.abs(v) > .03) spin = requestAnimationFrame(glide); else r.classList.remove("drag");
    };
    const move = (e) => {
      const dx = e.clientX - x0;
      if (!moved && Math.abs(dx) < 6) return;
      if (!moved) { moved = true; r.classList.add("drag"); }
      r.scrollLeft = s0 - dx;
      const dt = Math.max(1, e.timeStamp - lt); v = v * .5 + ((e.clientX - lx) / dt) * .5; lx = e.clientX; lt = e.timeStamp;
    };
    const up = (e) => {
      removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
      if (e.timeStamp - lt > 80) v = 0;
      if (moved && !calm && Math.abs(v) > .06) { lt = performance.now(); spin = requestAnimationFrame(glide); } else r.classList.remove("drag");
    };
    r.addEventListener("pointerdown", (e) => {
      // за саму полосу прокрутки тянет браузер
      if (e.pointerType !== "mouse" || e.button || (e.target === r && e.offsetY > r.clientHeight)) return;
      cancelAnimationFrame(spin); moved = false; v = 0; x0 = lx = e.clientX; lt = e.timeStamp; s0 = r.scrollLeft;
      addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    });
    // если ленту тянули, клик по карточке не открывает товар
    r.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    r.addEventListener("dragstart", (e) => e.preventDefault());
  };

  const dress = () => document.querySelectorAll("#main .rail:not([data-on])").forEach((r) => {
    r.dataset.on = ""; window.DRAG(r);
    const h = r.closest(".sec")?.querySelector(".sec__h"); if (!h) return;
    const a = document.createElement("div"); a.className = "arrows"; a.setAttribute("role", "group"); a.setAttribute("aria-label", "Листать ленту");
    a.innerHTML = [["Назад", -1], ["Вперёд", 1]].map(([t, d]) => `<button type="button" aria-label="${t}" data-d="${d}">${window.API.ic("chev")}</button>`).join("");
    h.append(a);
    const [b, f] = a.children;
    const state = () => { a.hidden = r.scrollWidth <= r.clientWidth + 2; b.disabled = r.scrollLeft < 6; f.disabled = r.scrollLeft > r.scrollWidth - r.clientWidth - 6; };
    a.addEventListener("click", (e) => { const d = e.target.closest("button")?.dataset.d; if (d) r.scrollBy({ left: d * r.clientWidth * .8, behavior: calm ? "auto" : "smooth" }); });
    r.addEventListener("scroll", state, { passive: true }); new ResizeObserver(state).observe(r); state();
  });
  new MutationObserver(dress).observe(document.getElementById("main"), { childList: true, subtree: true }); dress();
})();
