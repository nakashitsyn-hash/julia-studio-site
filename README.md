# Макет сайта Julia Studio

Кликабельный макет для центра красоты Julia Studio в Шуе. Это предложение по новому дизайну, действующий сайт студии находится на julia-spa.ru.

Вариант 1: https://nakashitsyn-hash.github.io/julia-studio-site/

Вариант 2: https://nakashitsyn-hash.github.io/julia-studio-site/v2/

Вариант 2, как он будет на Tilda: https://nakashitsyn-hash.github.io/julia-studio-site/tilda/

От поиска закрыто.

В макете есть главная, 17 разделов услуг, 46 страниц процедур, косметика трёх брендов (135 средств), акции, «О студии» и контакты. Цены взяты с julia-spa.ru 21.12.2026.

Заявка из формы никуда не отправляется, звонки и сообщения студии отключены. Галочка «Заметки для студии» вверху страницы показывает, какие цены, фото и тексты ещё нужно уточнить.

Гамма второго варианта меняется кружками в верхней полоске. Ссылка на конкретную: `v2/?c=med`, `pudra`, `shalfey`, `lavanda`, `karamel`, `more`.

## Запуск

Откройте `index.html` в браузере. Установка и сборка не нужны.

## Файлы

- `data.js` — услуги, цены, контакты
- `products.js` — косметика
- `app.js` — страницы и переходы между ними
- `styles.css` — оформление
- `v2` — второй вариант: своё базовое оформление (`base.css` вместо общего `styles.css`), своя главная (`home.js`, акции с фото задаёт список `DEALS`), объёмный лотос (`lotus.js`), каталог услуг (`catalog.js`), косметика (`shop.js`), выпадающие списки (`drop.js`), ленты товаров (`rail.js`), фоновый лотос (`../img/fon-lotos.webp`, цвет и яркость в конце `v2.css`), меню и цветовые гаммы (`extra.js`), оформление (`v2.css`) и список картинок (`pics.js`); остальные страницы общие
- `tilda` — копия второго варианта «как будет на Tilda»: без переключателя цветов, живых фонов и меню с фото, услуги на главной карточками, каталоги обычной сеткой. Главная, лотос и оформление лежат здесь же (`home.js`, `photolotus.js`, `v2.css`), остальное берётся из `v2`. Галочка «Чем собрано» показывает, какие блоки студия меняет сама, а какие вставлены кодом
- `img/g` — фото косметики без фона, `img/art-*` — картинки для процедур без фото

После правки файла увеличьте номер `?v=` у него в `index.html`, иначе браузер может показать старую версию.

## Фото

Снимки мастеров, кабинетов и процедур принадлежат Julia Studio, фото косметики — производителям. Первый экран (`img/vetvi.webp` вырезан из него), оба баннера и картинки `img/art-*`, `img/ai-*` сгенерированы нейросетью. Во втором варианте реальных фото студии нет.

Схема проезда в «Контактах» второго варианта (`v2/map.js`) нарисована по данным [OpenStreetMap](https://www.openstreetmap.org/copyright), лицензия ODbL. Подпись «© OpenStreetMap» на схеме убирать нельзя. Цвета схемы задаёт `v2.css`, страницу собирает `contacts.js`.

Фото `img/u-*` взяты с [Unsplash](https://unsplash.com/license), лицензия разрешает бесплатное использование на коммерческих сайтах. Цвет приведён к общему тону. Авторы: [anyutakejbalo](https://unsplash.com/@anyutakejbalo), [benyamin_bohlouli](https://unsplash.com/@benyamin_bohlouli), [goodmanvn2003](https://unsplash.com/@goodmanvn2003), [mahendra_10](https://unsplash.com/@mahendra_10), [nikkusha](https://unsplash.com/@nikkusha), [sixteenmilesout](https://unsplash.com/@sixteenmilesout), [amandadalbjorn](https://unsplash.com/@amandadalbjorn), [angello_pro](https://unsplash.com/@angello_pro), [annapostovaya](https://unsplash.com/@annapostovaya), [bevers](https://unsplash.com/@bevers), [caishan119](https://unsplash.com/@caishan119), [elise_outside](https://unsplash.com/@elise_outside), [enginakyurt](https://unsplash.com/@enginakyurt), [giorgiotrovato](https://unsplash.com/@giorgiotrovato), [heftiba](https://unsplash.com/@heftiba), [huumsauna](https://unsplash.com/@huumsauna), [jayneharr33](https://unsplash.com/@jayneharr33), [jules19](https://unsplash.com/@jules19), [julius_toltesi](https://unsplash.com/@julius_toltesi), [karelysruiz](https://unsplash.com/@karelysruiz), [kate_gliz](https://unsplash.com/@kate_gliz), [lookphoto](https://unsplash.com/@lookphoto), [patientperfect](https://unsplash.com/@patientperfect), [plantadea](https://unsplash.com/@plantadea), [relievemassage](https://unsplash.com/@relievemassage), [rosarafael](https://unsplash.com/@rosarafael), [runejohs](https://unsplash.com/@runejohs), [sasun1990](https://unsplash.com/@sasun1990), [soheilkmp](https://unsplash.com/@soheilkmp), [surprisechef](https://unsplash.com/@surprisechef), [thlt_lcx](https://unsplash.com/@thlt_lcx), [vijev](https://unsplash.com/@vijev).

Логотипы Kosmoteros, LeviSsime и ARIECO принадлежат владельцам марок. LeviSsime взят с levissime.ru, два других сняты с фото упаковки; перед запуском сайта лучше запросить исходные файлы у поставщиков.

Лотос на первом экране второго варианта — картинка, присланная заказчиком (`img/lotus-photo.webp`, вырезана из тёмного фона). Она разрезана на лепестки (`img/lotus-parts.webp`), `v2/photolotus.js` раскрывает их из бутона. Прежний объёмный лотос открывается по ссылке `v2/?lotus=3d`. Основная гамма второго варианта «Медь» снята по цветам с эскиза, который выбрал заказчик.

Живые фоны второго варианта сделаны на [Paper Shaders](https://github.com/paper-design/shaders) 0.0.84 (Apache-2.0, © Lost Coast Labs), копия с лицензией лежит в `v2/vendor/paper-shaders`. Фоны подключаются как модуль, поэтому видны только при открытии через сервер, например на GitHub Pages; при открытии файла двойным щелчком остаётся обычный фон.
