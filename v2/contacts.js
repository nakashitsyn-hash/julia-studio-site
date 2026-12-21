/* Страница «Контакты» второго варианта: часы работы и схема проезда в цветах сайта (сама схема в map.js). */
window.KONT2 = (api) => {
  "use strict";
  const { ic, book, ask, crumbs } = api;
  const { SITE, MAPA } = window, YA = "https://yandex.ru/maps/org/dzhuliya/74286134075/";
  // подписи: x, y в единицах схемы (полметра от студии), наклон вдоль улицы
  const NAMES = [["улица Ленина", 78, 131, -11.5], ["площадь Ленина", -262, -96, -11], ["улица Малахия Белова", 150, -172, -14], ["Гостиный двор", 44, -112, -13, 1], ["Центральный", 121, 82, -12, 1]];
  const HOURS = [["Понедельник – пятница", "9:00–20:00", [1, 2, 3, 4, 5]], ["Суббота", "9:00–18:00", [6]], ["Воскресенье", "9:00–15:00", [0]]], day = new Date().getDay();
  return { t: "Контакты", u: "/#contacts", h: `${crumbs(["Контакты"])}<section class="sec sec--first wrap"><h1>Контакты</h1><div class="kont">
    <div class="card box kont__t"><div class="list">
      <a href="tel:+79109920463">${ic("phone")}<span>${SITE.phone}<small>Администратор</small></span></a>
      <a href="${YA}" target="_blank" rel="noopener">${ic("pin")}<span>г. ${SITE.city}, ${SITE.address}<small>Открыть в Яндекс Картах</small></span></a>
      <a href="mailto:${SITE.mail}">${ic("mail")}<span>${SITE.mail}<small>Почта</small></span></a>
      <a href="${SITE.vk}" target="_blank" rel="noopener">${ic("heart")}<span>Группа ВКонтакте<small>Новости и отзывы</small></span></a></div>
      <div class="kont__h">${ic("clock")}<dl>${HOURS.map(([d, h, n]) => `<div${n.includes(day) ? ' class="now"' : ""}><dt>${d}</dt><dd>${h}</dd></div>`).join("")}</dl></div>
      ${ask("часы работы. Взяты из карточки студии на Яндекс Картах, на нынешнем сайте их нет")}
      ${book("Оставить заявку")}</div>
    <div class="map"><svg viewBox="-860 -860 1720 1720" role="img" aria-label="Схема: студия на площади Ленина, 20, между Гостиным двором и улицей Ленина">${MAPA}${NAMES.map(([t, x, y, a, s]) => `<text class="mp-t${s ? " mp-t--s" : ""}" transform="translate(${x} ${y}) rotate(${a})">${t}</text>`).join("")}</svg>
      <span class="map__m" aria-hidden="true"><i>${ic("lotus")}</i></span><span class="map__n">Julia Studio</span>
      <a class="btn btn--light map__b" href="${YA}" target="_blank" rel="noopener">Построить маршрут</a><a class="map__c" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a></div></div></section>` };
};
