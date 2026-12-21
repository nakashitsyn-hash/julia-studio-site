/* Выпадающие списки в стиле сайта. Родной <select> остаётся в форме и хранит значение, поверх него кнопка и панель.
   Работает с клавиатуры: стрелки, Home, End, Enter, Escape, набор первых букв. */
(() => {
  "use strict";
  if (!HTMLElement.prototype.showPopover) return;
  const CH = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;
  const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  let uid = 0, open = null;
  const split = (t) => { const m = t.trim().match(/^(.*?)\s*\((\d+)\)$/); return m ? [m[1], m[2]] : [t.trim(), ""]; };

  function dress(sel) {
    if (sel.dataset.dd) return;
    sel.dataset.dd = 1;
    const id = "dd" + ++uid, box = document.createElement("span"), btn = document.createElement("button"), pan = document.createElement("div");
    box.className = "dd"; btn.type = "button"; btn.className = "dd__b" + (sel.classList.contains("inp") ? " inp" : ""); btn.setAttribute("aria-haspopup", "listbox"); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", id);
    pan.className = "dd__p"; pan.id = id; pan.popover = "manual"; pan.tabIndex = -1;
    sel.before(box); box.append(btn, sel); sel.classList.add("dd__s"); sel.tabIndex = -1; sel.setAttribute("aria-hidden", "true");
    const sync = () => { const o = sel.selectedOptions[0]; btn.innerHTML = `<span>${esc(o ? split(o.textContent)[0] : "")}</span>${CH}`; btn.classList.toggle("is-set", !!sel.value && sel.selectedIndex > 0); };
    const own = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value");
    Object.defineProperty(sel, "value", { configurable: true, get() { return own.get.call(this); }, set(v) { own.set.call(this, v); sync(); } });
    sel.addEventListener("change", sync); sync();

    let items = [], at = -1, word = "", wt = 0;
    const list = () => [...pan.querySelectorAll("[role=option]:not([hidden])")];
    const mark = (i, scroll = true) => { items[at]?.classList.remove("at"); at = i; const x = items[at]; if (!x) return; x.classList.add("at"); pan.querySelector("[role=listbox]").setAttribute("aria-activedescendant", x.id); if (scroll) x.scrollIntoView({ block: "nearest" }); };
    const build = () => {
      let n = 0;
      const one = (o) => { const [t, c] = split(o.textContent); return `<div role="option" id="${id}-${n}" data-i="${o.index}" aria-selected="${o.selected}"${o.disabled ? ' aria-disabled="true"' : ""}><span>${esc(t)}</span>${c ? `<em>${c}</em>` : ""}</div>${(n++, "")}`; };
      const body = [...sel.children].map((c) => (c.tagName === "OPTGROUP" ? `<div role="group" aria-label="${esc(c.label)}"><b>${esc(c.label)}</b>${[...c.children].map(one).join("")}</div>` : one(c))).join("");
      pan.innerHTML = `${sel.options.length > 20 ? `<input class="dd__q" type="search" placeholder="Начните вводить название" aria-label="Найти в списке" autocomplete="off">` : ""}<div role="listbox" tabindex="-1">${body}</div>`;
    };
    const place = () => {
      const r = btn.getBoundingClientRect(), host = (btn.closest("[data-dd-host], .quick label") || btn).getBoundingClientRect(), w = Math.min(innerWidth - 24, Math.max(host.width, 230)), below = innerHeight - r.bottom - 20, above = r.top - 20, up = below < 250 && above > below;
      pan.style.width = w + "px"; pan.style.left = Math.max(12, Math.min(host.left, innerWidth - w - 12)) + "px"; pan.style.maxHeight = Math.min(400, up ? above : below) + "px";
      pan.style.top = up ? "auto" : r.bottom + 10 + "px"; pan.style.bottom = up ? innerHeight - r.top + 10 + "px" : "auto"; pan.classList.toggle("up", up);
    };
    const hide = (back) => { if (open !== api) return; open = null; pan.hidePopover(); btn.setAttribute("aria-expanded", "false"); if (back) btn.focus(); };
    const show = () => {
      open?.hide(); build(); (btn.closest("dialog") || document.body).append(pan); pan.showPopover(); place(); open = api; btn.setAttribute("aria-expanded", "true");
      items = list(); at = -1; mark(Math.max(0, items.findIndex((x) => x.getAttribute("aria-selected") === "true")));
      const q = pan.querySelector(".dd__q"); (q && matchMedia("(pointer: fine)").matches ? q : pan.querySelector("[role=listbox]")).focus({ preventScroll: true });
    };
    const pick = (x) => { if (!x || x.getAttribute("aria-disabled")) return; sel.selectedIndex = +x.dataset.i; sync(); hide(true); sel.dispatchEvent(new Event("input", { bubbles: true })); sel.dispatchEvent(new Event("change", { bubbles: true })); };
    const api = { hide, has: (t) => pan.contains(t) || btn.contains(t), place };
    btn.addEventListener("click", (e) => { e.preventDefault(); open === api ? hide() : show(); });
    btn.addEventListener("keydown", (e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); show(); } });
    pan.addEventListener("click", (e) => pick(e.target.closest("[role=option]")));
    pan.addEventListener("pointermove", (e) => { const x = e.target.closest("[role=option]"); if (x && e.pointerType === "mouse") mark(items.indexOf(x), false); });
    pan.addEventListener("input", (e) => {
      e.stopPropagation(); const q = e.target.value.trim().toLowerCase().replace(/ё/g, "е");
      pan.querySelectorAll("[role=option]").forEach((x) => (x.hidden = !x.textContent.toLowerCase().replace(/ё/g, "е").includes(q)));
      pan.querySelectorAll("[role=group]").forEach((g) => (g.hidden = !g.querySelector("[role=option]:not([hidden])"))); items = list(); at = -1; mark(0);
    });
    pan.addEventListener("keydown", (e) => {
      const n = items.length, step = (d) => { let i = at; for (let k = 0; k < n; k++) { i = (i + d + n) % n; if (!items[i].getAttribute("aria-disabled")) return mark(i); } };
      if (e.key === "ArrowDown") step(1); else if (e.key === "ArrowUp") step(-1); else if (e.key === "Home" && e.target.tagName !== "INPUT") mark(0); else if (e.key === "End" && e.target.tagName !== "INPUT") mark(n - 1);
      else if (e.key === "Enter" || (e.key === " " && e.target.tagName !== "INPUT")) pick(items[at]); else if (e.key === "Escape") hide(true); else if (e.key === "Tab") return hide(true);
      else { if (e.target.tagName !== "INPUT" && e.key.length === 1) { clearTimeout(wt); word += e.key.toLowerCase(); wt = setTimeout(() => (word = ""), 700); const i = items.findIndex((x) => x.textContent.toLowerCase().startsWith(word)); if (i >= 0) mark(i); } return; }
      e.preventDefault(); e.stopPropagation();
    });
  }
  document.addEventListener("pointerdown", (e) => { if (open && !open.has(e.target)) open.hide(); }, true);
  addEventListener("scroll", (e) => { if (open && !(e.target.closest && e.target.closest(".dd__p"))) open.place(); }, true);
  addEventListener("resize", () => open?.hide()); addEventListener("hashchange", () => open?.hide());
  const scan = () => document.querySelectorAll("select:not([data-dd])").forEach(dress);
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true }); scan();
})();
