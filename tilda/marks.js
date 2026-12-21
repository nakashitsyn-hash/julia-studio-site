/* Галочка «Чем собрано»: подписывает каждый блок, что в нём студия меняет сама, а что вставлено кодом. */
(() => {
  "use strict";
  const ME = "Меняет студия", CODE = "Вставлено кодом";
  const RULES = [
    [".bloom", ME, "Zero Block. Кодом вставлен только лотос"], [".line", CODE, "бегущая строка брендов"], [".tcards", ME, "карточки с фото, услуги и цены"],
    [".rit__s", CODE, "часы с шагами программы"], [".need", ME, "вкладки, под каждой свои фото и цены"], [".shelf", ME, "товары из каталога Tilda"],
    [".who", ME, "Zero Block, фото и текст"], [".deals", ME, "список акций"], [".glow", ME, "баннер с кнопкой"],
    [".top", ME, "обложка страницы"], [".grid", ME, "карточки"], [".goods", ME, "каталог Tilda с фильтрами"], [".brands", ME, "карточки марок"], [".good1", ME, "карточка товара из каталога"],
    [".cols", ME, "таблица цен и вопросы"], [".kont__t", ME, "контакты и часы"], [".map", CODE, "схема проезда"], [".band--cta", ME, "баннер с кнопкой"], [".team", ME, "карточки мастеров"],
  ];
  const main = document.getElementById("main");
  const mark = () => {
    for (const [s, who, what] of RULES) main.querySelectorAll(s).forEach((el) => {
      if (el.dataset.made) return;
      el.dataset.made = who === CODE ? "code" : "own";
      el.insertAdjacentHTML("beforeend", `<span class="made" aria-hidden="true"><b>${who}</b>${what}</span>`);
    });
  };
  new MutationObserver(mark).observe(main, { childList: true }); mark();
  document.getElementById("made").addEventListener("change", (e) => document.body.classList.toggle("show-made", e.target.checked));
  const top = () => document.body.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", top, { passive: true }); top();
})();
