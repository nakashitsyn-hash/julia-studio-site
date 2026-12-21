/* Копия второго варианта «как будет на Tilda»: главная берётся готовая, а блоки, где студия сама меняет цены, пересобраны из простых карточек. */
(() => {
  "use strict";
  const base = window.HOME2;
  window.HOME2 = (api) => {
    const v = base(api), { GROUPS, CATS } = window, { esc, nb, pic, catFrom } = api;
    const box = document.createElement("template"); box.innerHTML = v.h;
    const q = (s) => box.content.querySelector(s);
    // раскрывающиеся плитки → четыре одинаковые карточки
    const IMG = { face: "u-hydra", body: "u-stones2", tech: "u-device", spa: "art-candles" };
    const cards = document.createElement("div"); cards.className = "tcards";
    cards.innerHTML = GROUPS.map((g) => `<div class="tcard"><a class="tcard__p" href="#/uslugi/gruppa/${g.id}">${pic(IMG[g.id], g.name)}</a><h3><a href="#/uslugi/gruppa/${g.id}">${g.name}</a></h3>${g.cats.map((c) => `<a class="tcard__r" href="#/uslugi/${c}"><span>${esc(CATS[c].name)}</span><b>${nb(catFrom(CATS[c]) || "")}</b></a>`).join("")}</div>`).join("");
    q("#fold").replaceWith(cards);
    // цена из вставленного кода убрана: студия сможет менять её на странице программы, не трогая код
    q(".rit__f .btn").textContent = "О программе и цена";
    v.h = box.innerHTML;
    return v;
  };
})();
