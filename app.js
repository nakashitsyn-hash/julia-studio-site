/* Макет сайта Julia Studio: все страницы в одном файле, переходы по #/адресам. Заявки никуда не отправляются. */
(() => {
  "use strict";
  const { SITE, GROUPS, CATS, CONTRA, PRODUCTS, TYPES, CONCERNS, CARE } = window;
  const $ = (s, el = document) => el.querySelector(s);
  const B = window.BASE || ""; // путь к общим картинкам: у второго варианта макета «../»
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const low = (s) => s.toLowerCase().replace(/ё/g, "е");
  const money = (v) => (typeof v === "number" ? String(v).replace(/\B(?=(\d{3})+$)/g, " ") + " ₽" : v);
  const nb = (s) => esc(s).replace(/(\d) (?=[\d₽])/g, "$1&nbsp;");
  const plural = (n, a, b, c) => { const d = n % 10, h = n % 100; return d === 1 && h !== 11 ? a : d > 1 && d < 5 && (h < 12 || h > 14) ? b : c; };

  const PATHS = {
    chev: "m9 5 7 7-7 7", down: "m6 9 6 6 6-6", x: "M6 6l12 12M18 6 6 18", menu: "M4 7h16M4 12h16M4 17h16",
    cal: "M4 6h16v14H4zM4 10h16M8 3.5V7M16 3.5V7M8 14h2M14 14h2",
    phone: "M6.500 3.500h3l1.500 4-2 1.300a10 10 0 0 0 6.200 6.200l1.300-2 4 1.500v3a2 2 0 0 1-2.200 2A16.500 16.500 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200Z",
    pin: "M12 21s-6.500-5.600-6.500-11a6.500 6.500 0 0 1 13 0C18.500 15.400 12 21 12 21ZM12 7.700a2.300 2.300 0 1 0 0 4.600 2.300 2.300 0 0 0 0-4.600Z",
    clock: "M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17ZM12 7.500V12l3 2", mail: "M3.500 6h17v12h-17zM3.500 7l8.500 6 8.500-6",
    lotus: "M12 5c-2.200 2.600-3 5-3 7.200 0 2.600 1.300 4.700 3 6 1.700-1.300 3-3.400 3-6C15 10 14.200 7.600 12 5ZM9 11C7.500 9.500 6 8.700 4.700 8.400c-.4 4.700 2 8.700 7.300 9.800M15 11c1.500-1.500 3-2.300 4.300-2.600.4 4.700-2 8.700-7.300 9.800M5 12c-1.300 0-2.500.3-3.500 1 1.700 3.700 5.500 5.700 10.500 5.200M19 12c1.300 0 2.500.3 3.500 1-1.700 3.700-5.500 5.700-10.500 5.200",
    stones: "M9 6.500C9 5 10.300 4 12 4s3 1 3 2.500S13.700 9 12 9 9 8 9 6.500ZM7 11.700C7 10 9.200 9 12 9s5 1 5 2.700-2.200 2.800-5 2.800-5-1.100-5-2.800ZM4.500 17.200c0-1.800 3.300-2.700 7.500-2.700s7.500.9 7.500 2.700S16.200 20 12 20s-7.500-1-7.500-2.800Z",
    leaf: "M5 19C4 10 9 4.500 19.500 4 20 14.500 14 19.500 7 17M4 20.500C7 14.500 10.500 11 15.500 8.500",
    drop: "M12 3.500c3.500 4.500 5.700 7.800 5.700 11a5.700 5.700 0 0 1-11.400 0c0-3.200 2.200-6.500 5.700-11ZM9 15a3 3 0 0 0 2.500 2.800",
    heart: "M12 20C6 15.500 3.500 12.500 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2c0 3.500-2.500 6.500-8.500 11Z",
    gem: "M7 5h10l4 5-9 10L3 10zM3 10h18M9.500 10 12 20l2.500-10L12 5z",
    gift: "M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7C9 7 7.500 5.800 7.500 4.500S10 2.500 12 7c2-4.500 4.500-3.800 4.500-2.500S15 7 12 7Z",
    send: "M20.500 4 3.500 11l5.500 2 2 6 3-4 4 3z", tag: "M4 4h8l8 8-8 8-8-8zM8 8h.01",
  };
  const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[n]}"/></svg>`;
  const go = `<span class="round">${ic("chev")}</span>`;

  // ---------- процедуры ----------
  const PROC = new Map();
  for (const [cid, c] of Object.entries(CATS)) {
    for (const [slug, name, from, dur, lead, prices, x = {}] of c.items || []) {
      PROC.set(slug, { slug, name, from, dur, lead, prices, cid, ...x, img: x.img === undefined ? slug : x.img, pic: window.PICS?.["@" + slug] || (x.art ? "art-" + x.art : x.img === undefined ? slug : x.img) });
    }
  }
  const inCat = (id) => [...PROC.values()].filter((p) => p.cid === id);
  const groupOf = (cid) => GROUPS.find((g) => g.cats.includes(cid));
  const procUrl = (p) => `#/uslugi/${p.cid}/${encodeURIComponent(p.slug)}`;
  const from = (p) => (p.from ? `от ${money(p.from)}` : "цена по запросу");
  const catFrom = (c) => {
    if (c.from) return `от ${money(c.from)}`;
    const main = (c.items || []).map((i) => i[2]).filter(Boolean);
    const rows = (c.prices || []).flatMap((g) => g[1].map((r) => (typeof r[1] === "number" ? r[1] : +(String(r[1]).match(/^от ([\d ]+)/)?.[1] || "0").replace(/\s/g, "")))).filter((n) => n >= 300);
    const v = main.length ? main : rows;
    return v.length ? `от ${money(Math.min(...v))}` : "";
  };

  // ---------- кусочки ----------
  const pic = (name, alt = "", eager, img = window.PICS?.[name] || name) => (img ? `<img class="photo" src="${B}img/${img}.webp?v=18" alt="${esc(alt)}"${eager ? "" : ' loading="lazy"'}>` : `<span class="ph">${ic("lotus")}</span>`);
  const ask = (t) => (t ? `<p class="ask"><b>Уточнить у студии:</b> ${esc(t)}.</p>` : "");
  const crumbs = (...a) => `<nav class="crumbs wrap" aria-label="Путь">${[["Главная", "#/"], ...a].map(([t, h], i, l) => (i < l.length - 1 ? `<a href="${h}">${esc(t)}</a><span aria-hidden="true">/</span>` : `<span aria-current="page">${esc(t)}</span>`)).join("")}</nav>`;
  const book = (label, what = "", cls = "") => `<button class="btn ${cls}" data-book="${esc(what)}">${ic("cal")}${label}</button>`;
  const table = (rows) => `<table class="pl">${rows.map(([a, b]) => `<tr><th scope="row">${esc(a)}</th><td>${nb(money(b))}</td></tr>`).join("")}</table>`;
  const faq = (l) => l.map(([q, a]) => `<details><summary>${esc(q)}${ic("chev")}</summary><p>${esc(a)}</p></details>`).join("");
  const tile = (p) => `<a class="card tile" href="${procUrl(p)}"><div class="tile__p">${pic(p.pic)}</div><div class="tile__b"><h3>${esc(p.name)}</h3><p>${esc(p.lead)}</p><div class="tile__f"><div><div class="price">${nb(from(p))}</div>${p.dur ? `<div class="dur">${esc(p.dur)}</div>` : ""}</div>${go}</div></div></a>`;
  const catTile = (id) => {
    const c = CATS[id], n = c.items?.length;
    return `<a class="card tile" href="#/uslugi/${id}"><div class="tile__p">${pic(c.img)}</div><div class="tile__b"><h3>${esc(c.name)}</h3><div class="tile__f"><div><div class="price">${nb(catFrom(c) || (c.links ? "программы" : "по запросу"))}</div>${n ? `<div class="dur">${n} ${plural(n, "процедура", "процедуры", "процедур")}</div>` : ""}</div>${go}</div></div></a>`;
  };
  // Мягкий перенос для длинных слов вроде «Себобалансирующий»: русских словарей переноса в браузерах часто нет.
  const soft = (t) => t.replace(/([а-яё]{5,})(ирующ|ивающ)(?=[а-яё]{2})/gi, "$1&shy;$2");
  const good = (p) => `<a class="card good" href="#/kosmetika/tovar/${encodeURIComponent(p.id)}"><div class="good__p">${p.image ? `<img src="${B}${esc(p.image)}?v=18" alt="" width="600" height="600" loading="lazy">` : ""}</div><div class="good__b"><span class="tag">${esc(p.brand)}</span><b>${soft(esc(p.name))}</b><span>${esc(p.volume)}</span></div></a>`;
  const head = (h, link, text) => `<div class="sec__h"><h2>${h}</h2>${link ? `<a class="more" href="${link}">${text}${ic("chev")}</a>` : ""}</div>`;
  const cta = () => `<section class="sec wrap"><div class="band band--cta"><img class="band__pic" src="${B}img/candles.webp?v=18" alt=""><div><h2>Запишитесь на процедуру</h2><p>Оставьте заявку. Администратор перезвонит и подберёт удобное время.</p></div><div>${book("Выбрать услугу и записаться")}</div></div></section>`;
  const careFor = (key) => {
    const l = (CARE[key] || []).map((id) => PRODUCTS.find((p) => p.id === id)).filter(Boolean);
    return l.length ? `<section class="sec wrap">${head("Уход дома после процедуры", "#/kosmetika", "Вся косметика")}${ask("подборку средств, её составлял не косметолог")}<div class="rail">${l.map(good).join("")}</div></section>` : "";
  };
  const bookBox = (n) => `<div class="card box aside"><h2>Записаться</h2><p class="box__p">Администратор перезвонит, ответит на вопросы и предложит время.</p>${book("Оставить заявку", n)}<p class="box__tel"><a class="head__tel" href="tel:+79109920463">${ic("phone")}${SITE.phone}</a></p></div>`;

  const OFFERS = [
    ["tag", "−10% на аппаратный курс", "Vela Shape и УЗ-кавитация: скидка на абонемент от 5 процедур.", "#/uslugi/apparat"],
    ["gift", "Десятый сеанс в подарок", "При покупке 9 сеансов в кедровой бочке.", "#/uslugi/bochka"],
    ["tag", "LPG: 10 сеансов за 9 500 ₽", "Сеансы по 45 минут. Костюм для массажа в подарок.", "#/uslugi/apparat/lpg"],
    ["gift", "Сеанс EMSculpt в подарок", "На абонемент от 5 процедур. Вместо сеанса можно взять скидку 10%.", "#/uslugi/apparat/EMSCULPT"],
    ["tag", "−10% на бандажные обёртывания", "На курс от 7 процедур Aravia.", "#/uslugi/obert/aravia"],
    ["tag", "−15% на обновление перманента", "Спустя 8 месяцев после процедуры.", "#/uslugi/permanent"],
  ];
  const offer = ([i, t, d, h]) => `<a class="card tile" href="${h}"><div class="tile__b"><span class="tile__i">${ic(i)}</span><h3>${nb(t)}</h3><p>${esc(d)}</p><div class="tile__f"><span class="dur">Подробнее</span>${go}</div></div></a>`;

  // ---------- страницы: t — заголовок, u — нынешний адрес, h — разметка, after — обработчики ----------
  const home = () => ({ t: "Студия красоты и SPA в Шуе", u: "/", h: `
    <section class="hero"><div class="hero__in"><picture class="hero__bg"><source media="(max-width: 640px)" srcset="${B}img/hero.webp?v=13"><img src="${B}img/hero-mid.webp?v=13" srcset="${B}img/hero-mid.webp?v=13 2200w, ${B}img/hero-wide.webp?v=13 4400w" sizes="max(100vw, 1430px)" alt="" fetchpriority="high"></picture>
      <div class="hero__txt"><div class="hero__logo"><img class="hero__lotus" src="${B}img/lotus.webp?v=18" alt=""><img src="${B}img/logo.webp?v=9" alt="Julia Studio beauty and spa"></div><h1>Студия красоты и SPA в Шуе</h1><p>Уход за лицом и телом, аппаратная косметология и профессиональная косметика</p>${book("Записаться")}</div></div></section>
    <section class="sec wrap">${head("Направления услуг", "#/uslugi", "Все услуги")}<div class="dirs">${GROUPS.map((g) => `<a class="card dir" href="#/uslugi/gruppa/${g.id}">${ic(g.icon)}<span>${g.br}</span>${go}</a>`).join("")}</div></section>
    <section class="sec wrap">${head("Популярные услуги", "#/uslugi", "Весь каталог услуг")}<div class="pops">${["resolady", "s24", "bbglowskin"].map((s) => PROC.get(s)).map((p) => `<a class="card pop" href="${procUrl(p)}">${pic(p.img)}<div class="pop__b"><h3>${esc(p.name)}</h3><div class="price">${nb(from(p))}</div><div class="dur">${esc(p.dur)}</div>${go}</div></a>`).join("")}</div>
      ${ask("какие три услуги показать здесь. На эскизе третьим был «Скульптурный массаж лица» за 1 500 ₽, на сайте такой услуги нет")}</section>
    <section class="sec wrap"><div class="band band--shop"><img class="band__pic" src="${B}img/banner.webp?v=18" alt=""><div><h2>Профессиональная<br>косметика</h2><p>Kosmoteros, LeviSsime и ARIECO для ухода за лицом и телом дома</p></div><div><a class="btn" href="#/kosmetika">Перейти в каталог${ic("chev")}</a></div></div></section>
    <section class="sec wrap why"><h2>Почему выбирают <span class="name">Julia Studio</span></h2><div>${ic("cal")}Заявка за минуту, время подберёт администратор</div><div>${ic("heart")}Косметолог Юлия Евсеичева, медицинский стаж 14 лет</div><div>${ic("gem")}Аппараты Liftera, EMSculpt, MBT Honor Ice</div><div>${ic("lotus")}Кедровая бочка и SPA для двоих</div></section>
    <section class="sec wrap">${head("Выгодно на курс", "#/akcii", "Все предложения")}<div class="grid grid--3">${OFFERS.slice(0, 3).map(offer).join("")}</div></section>
    <section class="sec wrap">${head("Наша студия", "#/o-studii", "О студии")}<div class="grid grid--3">${["g13", "g2", "g12"].map((g) => `<a class="card tile" href="#/o-studii"><div class="tile__p">${pic(g, "Интерьер студии")}</div></a>`).join("")}</div></section>${cta()}` });

  // Второй вариант макета (папка v2) подменяет главную через window.HOME2, остальные страницы общие.
  const api = { B, $, esc, nb, money, ic, pic, book, ask, good, from, catFrom, procUrl, inCat, PROC, OFFERS, openBook: (...a) => openBook(...a) };
  const services = (gid) => {
    const g = GROUPS.find((x) => x.id === gid);
    if (gid && !g) return null;
    if (window.CAT2) return window.CAT2({ ...api, low, plural, crumbs, cta }, g);
    return { t: g ? g.name : "Услуги и цены", u: "/#service", h: `${crumbs(...(g ? [["Услуги", "#/uslugi"], [g.name]] : [["Услуги"]]))}
      <section class="sec sec--first wrap"><h1>${g ? g.name : "Услуги и цены"}</h1>
      <nav class="pills" aria-label="Направления"><a class="pill" href="#/uslugi"${g ? "" : ' aria-current="page"'}>Все</a>${GROUPS.map((x) => `<a class="pill" href="#/uslugi/gruppa/${x.id}"${x === g ? ' aria-current="page"' : ""}>${x.name}</a>`).join("")}</nav>
      <label class="sr" for="sq">Найти процедуру</label><input class="inp" id="sq" type="search" placeholder="Найти процедуру: пилинг, массаж…" autocomplete="off"></section>
      <section id="found" hidden class="sec wrap" aria-live="polite"></section><div id="all">${(g ? [g] : GROUPS).map((x) => `<section class="sec wrap">${g ? "" : head(x.name)}<div class="grid grid--5">${x.cats.map(catTile).join("")}</div></section>`).join("")}</div>${cta()}`,
      after() {
        $("#sq").addEventListener("input", (e) => {
          const q = low(e.target.value.trim());
          $("#all").hidden = !!q; $("#found").hidden = !q;
          if (!q) return;
          const p = [...PROC.values()].filter((x) => low(`${x.name} ${x.lead} ${x.prices.map((r) => r[0]).join(" ")}`).includes(q));
          const c = Object.entries(CATS).filter(([, x]) => low(`${x.name} ${(x.prices || []).flatMap((y) => [y[0], ...y[1].map((r) => r[0])]).join(" ")}`).includes(q)).map(([id]) => id);
          $("#found").innerHTML = p.length + c.length ? `<div class="grid">${c.map(catTile).join("")}${p.map(tile).join("")}</div>` : `<div class="card box"><h2>Ничего не нашлось</h2><p class="box__p">Попробуйте другое слово или спросите администратора.</p>${book("Задать вопрос")}</div>`;
        });
      } };
  };

  const category = (id) => {
    const c = CATS[id];
    if (!c) return null;
    const g = groupOf(id), items = inCat(id), linked = (c.links || []).map((s) => PROC.get(s));
    const info = c.faq ? `<div class="card box"><h2>Что нужно знать</h2>${faq(c.faq)}</div>` : "";
    return { t: c.name, u: "/" + id, h: `${crumbs(["Услуги", "#/uslugi"], [g.name, "#/uslugi/gruppa/" + g.id], [c.name])}
      <div class="wrap"><div class="top"><div class="top__t"><h1>${esc(c.name)}</h1><p>${esc(c.lead)}</p><div class="row">${book("Записаться", c.name)}${catFrom(c) ? `<span class="price">${nb(catFrom(c))}</span>` : ""}</div></div><div class="top__p">${pic(c.img, "", 1)}</div></div>${ask(c.ask)}</div>
      ${items.length ? `<section class="sec wrap">${head("Процедуры и цены")}<div class="grid">${items.map(tile).join("")}</div></section>` : ""}
      ${linked.length ? `<section class="sec wrap">${head("Похожие процедуры")}<div class="grid">${linked.map(tile).join("")}</div></section>` : ""}
      ${c.prices ? `<section class="sec wrap"><div class="cols"><div class="stack"><div class="card box"><h2>Цены</h2>${c.prices.map(([h, r]) => (h ? `<h3>${esc(h)}</h3>` : "") + table(r)).join("")}</div>${c.note ? `<p class="hint">${ic("tag")}${esc(c.note)}</p>` : ""}</div>${info || bookBox(c.name)}</div></section>` : info ? `<section class="sec wrap">${info}</section>` : ""}
      ${careFor(c.care)}${cta()}` };
  };

  const procedure = (cid, slug) => {
    const p = PROC.get(slug), c = CATS[cid];
    if (!p || p.cid !== cid) return null;
    const g = groupOf(cid), more = inCat(cid).filter((x) => x !== p).slice(0, 4);
    return { t: p.name, u: "/" + slug, h: `${crumbs(["Услуги", "#/uslugi"], [g.name, "#/uslugi/gruppa/" + g.id], [c.name, "#/uslugi/" + cid], [p.name])}
      <div class="wrap"><div class="top"><div class="top__t"><h1>${esc(p.name)}</h1><p>${esc(p.lead)}</p><div class="row"><span class="price price--l">${nb(from(p))}</span>${p.dur ? `<span class="dur">${ic("clock")}${esc(p.dur)}</span>` : ""}</div>${book("Записаться", p.name)}</div><div class="top__p">${pic(p.pic, "", 1)}</div></div></div>
      <section class="sec wrap"><div class="cols"><div class="stack">
        <div class="card box"><h2>Стоимость</h2>${table(p.prices)}</div>${p.note ? `<p class="hint">${ic("tag")}${esc(p.note)}</p>` : ""}${ask(p.ask)}
        ${p.steps ? `<div class="card box"><h2>Что входит</h2><ol class="steps">${p.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol></div>` : ""}
        ${cid === "apparat" ? `<div class="card box"><details><summary>Противопоказания${ic("chev")}</summary><p>${CONTRA.join("; ")}.</p></details></div>` : c.faq ? `<div class="card box">${faq(c.faq)}</div>` : ""}
        ${p.img ? "" : ask("фото процедуры. Сейчас здесь картинка для настроения, на сайте стоит заставка с логотипом")}
        <p class="ask"><b>Полное описание</b> переносится с нынешней страницы /${esc(slug)} после вычитки.</p></div>${bookBox(p.name)}</div></section>
      ${more.length ? `<section class="sec wrap">${head("Другие процедуры раздела", "#/uslugi/" + cid, "Весь раздел")}<div class="grid">${more.map(tile).join("")}</div></section>` : ""}${careFor(c.care)}` };
  };

  const BRANDS = [
    ["Kosmoteros", "Уход за лицом и телом с гиалуроновой кислотой и пептидами.", "/kosmoteros"],
    ["LeviSsime", "Испанская косметика: проблемная кожа, витамин С, защита от солнца.", "/levissime"],
    ["ARIECO", "Линейки по задачам кожи: акне, купероз, пигментация, возраст.", "new"],
  ];
  const flt = { q: "", type: "", concern: "" };
  const shop = (bi) => {
    const b = BRANDS.find((x) => x[0].toLowerCase() === bi);
    if (bi && !b) return null;
    if (window.SHOP2) return window.SHOP2({ ...api, low, plural, crumbs, cta, BRANDS, flt }, b);
    const base = PRODUCTS.filter((p) => !b || p.brand === b[0]);
    let lim = 24;
    const opts = (l, v, all) => `<option value="">${all}</option>` + l.map((t) => `<option value="${t.id}"${v === t.id ? " selected" : ""}>${t.label}</option>`).join("");
    return { t: b ? b[0] : "Косметика", u: b ? b[2] : "/kosmetic", h: `${crumbs(...(b ? [["Косметика", "#/kosmetika"], [b[0]]] : [["Косметика"]]))}
      <section class="sec sec--first wrap"><h1>${b ? "Косметика " + b[0] : "Профессиональная косметика"}</h1><p class="lead">${b ? b[1] : "Средства для домашнего ухода. Цену и наличие подскажет администратор, оплата в студии."}</p>
      ${b ? "" : `<div class="brands">${BRANDS.map((x) => { const n = PRODUCTS.filter((p) => p.brand === x[0]).length; return `<a class="card brand" href="#/kosmetika/${x[0].toLowerCase()}"><b>${x[0]}</b><p>${x[1]}</p><span class="more">${n} ${plural(n, "средство", "средства", "средств")}${ic("chev")}</span></a>`; }).join("")}</div>`}
      <div class="filt"><div><label class="sr" for="gq">Поиск</label><input class="inp" id="gq" type="search" placeholder="Крем, сыворотка, SPF…" value="${esc(flt.q)}" autocomplete="off"></div>
        <div><label class="sr" for="gt">Тип средства</label><select class="inp" id="gt">${opts(TYPES, flt.type, "Все средства")}</select></div>
        <div><label class="sr" for="gc">Задача кожи</label><select class="inp" id="gc">${opts(CONCERNS, flt.concern, "Любая кожа")}</select></div></div>
      <p class="dur" id="gn" aria-live="polite"></p><br><div class="goods" id="gg"></div><div class="center"><button class="btn btn--line" id="gm">Показать ещё</button></div></section>${cta()}`,
      after() {
        const draw = () => {
          const w = low(flt.q).split(/\s+/).filter(Boolean);
          const l = base.filter((p) => (!flt.type || p.type === flt.type) && (!flt.concern || p.concerns.includes(flt.concern)) && w.every((x) => low(`${p.brand} ${p.line} ${p.name} ${p.short} ${p.actives}`).includes(x)));
          $("#gn").textContent = `${l.length} ${plural(l.length, "средство", "средства", "средств")}`;
          $("#gg").innerHTML = l.slice(0, lim).map(good).join("") || "<p>Ничего не нашлось. Измените фильтры.</p>";
          $("#gm").hidden = l.length <= lim;
        };
        const on = (id, key, ev) => $(id).addEventListener(ev, (e) => { flt[key] = e.target.value; lim = 24; draw(); });
        on("#gq", "q", "input"); on("#gt", "type", "change"); on("#gc", "concern", "change");
        $("#gm").onclick = () => { lim += 24; draw(); };
        draw();
      } };
  };

  const product = (id) => {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) return null;
    const sim = PRODUCTS.filter((x) => x !== p && x.type === p.type && x.concerns.some((c) => p.concerns.includes(c))).slice(0, 8);
    const text = [["Описание", p.about], ["Активные компоненты", p.actives], ["Способ применения", p.usage]].filter((x) => x[1]);
    return { t: p.name, u: p.brand === "ARIECO" ? "new" : "/" + p.brand.toLowerCase(), h: `${crumbs(["Косметика", "#/kosmetika"], [p.brand, "#/kosmetika/" + p.brand.toLowerCase()], [p.name])}
      <div class="wrap good1"><div class="card good1__p">${p.image ? `<img src="${B}${esc(p.image)}?v=18" alt="${esc(p.name)}" width="600" height="600">` : ""}</div><div class="stack"><div><span class="tag">${esc([p.brand, p.line].filter(Boolean).join(" · "))}</span><h1>${esc(p.name)}</h1><p class="dur">${esc(p.volume)}</p></div>${p.short ? `<p>${esc(p.short)}</p>` : ""}
      <p class="hint">${ic("tag")}Цену и наличие подскажет администратор</p><div>${book("Спросить о средстве", `${p.brand}: ${p.name}, ${p.volume}`)}</div>
      <div class="card box">${text.map(([h, t], i) => `<details${i ? "" : " open"}><summary>${h}${ic("chev")}</summary><div class="pre">${esc(t)}</div></details>`).join("")}</div></div></div>
      <section class="sec wrap">${sim.length ? `${head("Похожие средства")}<div class="rail">${sim.map(good).join("")}</div>` : ""}</section>` };
  };

  const offers = () => ({ t: "Акции", u: "/#discounts", h: `${crumbs(["Акции"])}<section class="sec sec--first wrap"><h1>Акции и абонементы</h1>${ask("действующие акции. На сайте висят старые афиши: прессотерапия там 700 ₽ при цене 900 ₽, карбоновый пилинг 1 700 ₽ при цене 2 300 ₽. Здесь собраны условия со страниц услуг")}<div class="grid grid--3">${OFFERS.map(offer).join("")}</div></section>
      <section class="sec wrap"><div class="top"><div class="top__t"><h2>Подарочный сертификат</h2><p>На процедуру или программу. Забрать его можно в студии.</p>${book("Заказать сертификат", "Подарочный сертификат")}</div><div class="top__p cert"><img src="${B}img/cert.webp?v=9" alt="Образец подарочного сертификата"></div></div></section>${cta()}` });

  const about = () => ({ t: "О студии", u: "/#team", h: `${crumbs(["О студии"])}<div class="wrap"><div class="top"><div class="top__t"><h1>О студии</h1><p>«Меня вдохновляет возможность сделать клиента красивее, скрыть недостатки, которые его смущают, при этом подчеркнуть достоинства».</p><p>Юлия Евсеичева</p>${book("Записаться")}</div><div class="top__p">${pic("h1", window.PICS ? "" : "Юлия Евсеичева у вывески студии", 1)}</div></div></div>
      <section class="sec wrap">${head("Мастера")}<div class="team"><div class="card tile"><div class="tile__p">${pic("g7", "Юлия Евсеичева")}</div><div class="tile__b"><h3>Юлия Евсеичева</h3><p>Косметолог, топ-мастер перманентного макияжа. Медицинский стаж 14 лет.</p></div></div><div class="card tile"><div class="tile__p">${pic("art-lotus")}</div><div class="tile__b"><h3>Елена</h3><p>Мастер перманентного макияжа.</p></div></div></div>${ask("состав команды, фото и специализации. На нынешнем сайте пункт «Наша команда» в меню есть, а самого раздела нет")}</section>
      ${window.PICS ? "" : `<section class="sec wrap">${head("Фото студии")}<div class="gal">${["g13", "g2", "g10", "g14", "g5", "g9", "g12", "g15", "g11", "g3", "g8", "g6"].map((g, i) => `<button data-pic="${g}" aria-label="Открыть фото ${i + 1}"><img class="photo" src="${B}img/${g}.webp?v=9" alt="" loading="lazy"></button>`).join("")}</div></section>`}${cta()}` });

  const contacts = () => ({ t: "Контакты", u: "/#contacts", h: `${crumbs(["Контакты"])}<section class="sec sec--first wrap"><h1>Контакты</h1><div class="cols"><div class="card box list">
      <a href="tel:+79109920463">${ic("phone")}<span>${SITE.phone}<small>Администратор</small></span></a>
      <a href="${SITE.map}" target="_blank" rel="noopener">${ic("pin")}<span>г. ${SITE.city}, ${SITE.address}<small>Открыть на Яндекс Картах</small></span></a>
      <a href="mailto:${SITE.mail}">${ic("mail")}<span>${SITE.mail}<small>Почта</small></span></a>
      <a href="${SITE.vk}" target="_blank" rel="noopener">${ic("heart")}<span>Группа ВКонтакте<small>Новости и отзывы</small></span></a>
      ${ask("часы работы. На эскизе указано «ежедневно 9:00–21:00», на сайте часов нет")}</div>
      <div class="stack"><div class="card tile">${pic("g2", "Вывеска Julia Studio")}</div>${book("Оставить заявку")}</div></div></section>` });

  const legal = (t, u) => ({ t, u, h: `${crumbs([t])}<section class="sec sec--first wrap"><h1>${t}</h1><div class="card box"><p>Текст документа переносится с нынешнего сайта без изменений.</p></div></section>` });
  const missing = () => ({ t: "Страница не найдена", u: "", h: `<section class="sec wrap lone"><h1>Такой страницы нет</h1><p>Возможно, процедуру переименовали. Поищите её в списке услуг.</p><a class="btn" href="#/uslugi">Все услуги</a></section>` });

  // ---------- шапка и подвал ----------
  const catLinks = (g) => g.cats.map((c) => `<a href="#/uslugi/${c}">${CATS[c].name}</a>`).join("");
  $("#head").innerHTML = `<div class="wrap head__in"><a class="logo" href="#/">Julia Studio</a>
    <nav class="nav" aria-label="Главное меню"><a href="#/" data-n="">Главная</a><div class="nav__dd"><button aria-expanded="false" aria-controls="mega" data-n="uslugi">Услуги${ic("down")}</button></div><a href="#/kosmetika" data-n="kosmetika">Косметика</a><a href="#/akcii" data-n="akcii">Акции</a><a href="#/o-studii" data-n="o-studii">О студии</a><a href="#/kontakty" data-n="kontakty">Контакты</a></nav>
    <a class="head__tel" href="tel:+79109920463">${ic("phone")}${SITE.phone}</a><a class="head__tel head__city" href="#/kontakty">${ic("pin")}${SITE.city}</a>${book("Записаться", "", "btn--sm")}<button class="burger" aria-expanded="false" aria-controls="menu" aria-label="Меню">${ic("menu")}</button></div>
    <div class="mega" id="mega" hidden><div class="wrap mega__g">${GROUPS.map((g) => `<div><h3>${ic(g.icon)}<a href="#/uslugi/gruppa/${g.id}">${g.name}</a></h3>${catLinks(g)}</div>`).join("")}</div></div>
    <div class="menu wrap" id="menu" hidden><a href="#/">Главная</a><a href="#/uslugi">Все услуги и цены</a>${GROUPS.map((g) => `<details><summary>${g.name}${ic("chev")}</summary>${catLinks(g)}</details>`).join("")}<a href="#/kosmetika">Косметика</a><a href="#/akcii">Акции</a><a href="#/o-studii">О студии</a><a href="#/kontakty">Контакты</a><a href="tel:+79109920463">${SITE.phone}</a>${book("Записаться")}</div>`;
  $("#foot").innerHTML = `<div class="wrap foot__in"><div><a class="logo" href="#/">Julia Studio</a>Студия красоты и SPA в Шуе<div class="soc"><a href="${SITE.vk}" target="_blank" rel="noopener" aria-label="ВКонтакте">VK</a><a href="https://t.me/JULIA_STUDIO_Bot" aria-label="Telegram">${ic("send")}</a></div></div>
    <div class="foot__n"><b>Услуги</b>${GROUPS.map((g) => `<a href="#/uslugi/gruppa/${g.id}">${g.name}</a>`).join("")}</div><div class="foot__n"><b>Студия</b><a href="#/kosmetika">Косметика</a><a href="#/akcii">Акции</a><a href="#/o-studii">О студии</a><a href="#/kontakty">Контакты</a></div>
    <div><b>Связаться</b><div class="foot__c">${ic("phone")}<a href="tel:+79109920463">${SITE.phone}</a></div><div class="foot__c">${ic("pin")}<span>г. ${SITE.city}, ${SITE.address}</span></div></div></div>
    <div class="wrap"><div class="foot__l"><span>Имеются противопоказания, нужна консультация специалиста</span><a href="#/politika">Политика обработки данных</a><a href="#/soglashenie">Пользовательское соглашение</a></div></div>`;
  window.API = api;
  const mega = $("#mega"), menu = $("#menu"), dd = $(".nav__dd > button"), bg = $(".burger");
  const setOpen = (el, btn, v) => { el.hidden = !v; btn.setAttribute("aria-expanded", String(v)); };
  const closeAll = () => { setOpen(mega, dd, false); setOpen(menu, bg, false); };
  dd.onclick = () => setOpen(mega, dd, mega.hidden);
  bg.onclick = () => setOpen(menu, bg, menu.hidden);
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || (mega.hidden && menu.hidden)) return;
    const b = mega.hidden ? bg : dd;
    closeAll(); b.focus();
  });

  // ---------- заявка ----------
  const dlg = $("#dlg");
  let timer;
  const toast = (t) => { const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(timer); timer = setTimeout(() => el.classList.remove("on"), 3200); };
  const cross = `<button class="x" type="button" data-x aria-label="Закрыть">${ic("x")}</button>`;
  const serviceNames = new Set([...Object.values(CATS).map((c) => c.name), ...[...PROC.values()].map((p) => p.name)]);
  function openBook(what) {
    const question = what && !serviceNames.has(what);
    const opt = (n, sub) => `<option value="${esc(n)}"${n === what ? " selected" : ""}>${sub ? "\u2003" : ""}${esc(n)}</option>`;
    const services = GROUPS.map((g) => `<optgroup label="${g.name}">${g.cats.map((c) => opt(CATS[c].name) + inCat(c).map((p) => opt(p.name, 1)).join("")).join("")}</optgroup>`).join("");
    dlg.className = "dlg";
    dlg.innerHTML = `<form class="dlg__in" novalidate><div class="dlg__h"><h2 id="dlg-title" tabindex="-1">${question ? "Вопрос администратору" : "Заявка на запись"}</h2>${cross}</div><p>Администратор перезвонит и ${question ? "ответит" : "согласует время"}.</p>
      ${question ? `<p class="hint">${ic("tag")}${esc(what)}</p>` : `<label class="f">Услуга<select class="inp" name="s"><option value="">Помогите выбрать</option>${services}</select></label><div class="f2"><label class="f">Удобный день<select class="inp" name="d"><option>Любой</option><option>Будни</option><option>Выходные</option></select></label><label class="f">Время<select class="inp" name="h"><option>Любое</option><option>Утро</option><option>День</option><option>Вечер</option></select></label></div>`}
      <label class="f">Имя<input class="inp" name="n" autocomplete="off"></label><label class="f">Телефон<input class="inp" name="p" type="tel" inputmode="tel" placeholder="+7" autocomplete="off" aria-describedby="perr"><span class="err" id="perr" role="alert"></span></label>
      <label class="chk"><input type="checkbox" name="a" aria-describedby="aerr"><span>Согласен на обработку персональных данных по <a href="#/politika">политике</a></span></label><span class="err" id="aerr" role="alert"></span><button class="btn">Отправить заявку</button></form>`;
    dlg.showModal();
    $("#dlg-title").focus();
    $("form", dlg).onsubmit = (e) => {
      e.preventDefault();
      const f = e.target, okPhone = f.p.value.replace(/\D/g, "").length >= 10;
      $("#perr").textContent = okPhone ? "" : "Введите номер полностью, 10 цифр после +7";
      $("#aerr").textContent = f.a.checked ? "" : "Отметьте согласие, без него заявку нельзя принять";
      if (!okPhone) return f.p.focus();
      if (!f.a.checked) return f.a.focus();
      dlg.innerHTML = `<div class="dlg__in"><div class="dlg__h"><h2 id="dlg-title">Заявка заполнена</h2>${cross}</div><p>Это макет: данные никуда не ушли и нигде не сохранились. На рабочем сайте заявку получит администратор.</p><button class="btn" data-x>Понятно</button></div>`;
      $("button.btn", dlg).focus();
    };
  }
  let linkNav = false;
  document.addEventListener("click", (e) => {
    const at = (s) => e.target.closest(s);
    if (at("[data-skip]")) { e.preventDefault(); return $("#main").focus(); }
    if (at('a[href^="tel:"], a[href^="mailto:"], a[href*="t.me/"]')) { e.preventDefault(); return toast("Это макет: звонки и сообщения студии отключены"); }
    // Фото из карточки перелетает в шапку открытой страницы.
    if (window.HOME2 && at('a.card[href^="#/"]')) { document.querySelectorAll("[style*=view-transition-name]").forEach((x) => (x.style.viewTransitionName = "")); const im = $("img", at("a")); if (im) im.style.viewTransitionName = "shot"; }
    if (at('a[href^="#/"]')) { linkNav = at("a").hash !== location.hash; if (!linkNav) { closeAll(); scrollTo(0, 0); } if (dlg.open) dlg.close(); return; }
    if (at("[data-book]")) { closeAll(); return openBook(at("[data-book]").dataset.book); }
    if (at("[data-x]") || e.target === dlg) return dlg.close();
    if (at("[data-pic]")) { dlg.className = "dlg is-pic"; dlg.innerHTML = `${cross}<img src="${B}img/${at("[data-pic]").dataset.pic}.webp?v=9" alt="Фото студии">`; return dlg.showModal(); }
    if (!at(".head")) closeAll();
  });
  $("#notes").onchange = (e) => document.body.classList.toggle("clean", !e.target.checked);

  // ---------- переходы ----------
  const pos = {};
  let cur = null;
  history.scrollRestoration = "manual";
  addEventListener("scroll", () => { if (cur !== null) pos[cur] = scrollY; }, { passive: true });
  function route() {
    const h = location.hash.replace(/^#\/?/, ""), [a = "", b, ...r] = h.split("/"), c = r.map(decodeURIComponent).join("/");
    const pages = {
      "": () => (window.HOME2 ? window.HOME2(api) : home()), akcii: offers, "o-studii": about, kontakty: () => (window.KONT2 ? window.KONT2({ ...api, crumbs }) : contacts()),
      uslugi: () => (!b ? services() : b === "gruppa" ? services(c) : c ? procedure(b, c) : category(b)),
      kosmetika: () => (b === "tovar" ? product(c) : shop(b)),
      politika: () => legal("Политика обработки персональных данных", "/tpost/i183dorjt1…"),
      soglashenie: () => legal("Пользовательское соглашение", "/tpost/44r91utjf1…"),
    };
    const v = (Object.hasOwn(pages, a) && pages[a]()) || missing(), first = cur === null, back = !linkNav && pos[h];
    closeAll();
    if (dlg.open) dlg.close();
    cur = null;
    const paint = () => {
    document.body.dataset.page = a || "home";
    $("#main").innerHTML = v.h;
    v.after?.();
    document.title = `${v.t} · макет Julia Studio`;
    $("#strip-url").textContent = v.u === "new" ? "· новая страница, на сайте её нет" : v.u ? `· сейчас на сайте: julia-spa.ru${v.u}` : "";
    // переключатель вариантов ведёт на ту же страницу в другом варианте
    document.querySelectorAll(".vers a").forEach((x) => (x.hash = location.hash));
    document.querySelectorAll(".nav [data-n]").forEach((n) => (n.dataset.n === a ? n.setAttribute("aria-current", "page") : n.removeAttribute("aria-current")));
    if (!first) $("#main").focus({ preventScroll: true });
    scrollTo(0, back || 0);
    const shot = !first && !back && $(".top__p img, .good1__p img");
    if (shot && window.HOME2) shot.style.viewTransitionName = "shot";
    cur = h; linkNav = false;
    };
    if (window.HOME2 && !first && document.startViewTransition && !document.hidden && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(paint); else paint();
  }
  addEventListener("hashchange", route);
  route();
})();
