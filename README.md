# Приглашение Влада и Ксении

Откройте `index.html` в браузере либо разместите всю папку на статическом хостинге.

Для именных приглашений изменяйте словарь `INVITATION_CODES` в начале `config.js`. Сайт читает параметр `c`, например `https://gisduck.github.io/wedding-invitation/?c=z4g` покажет «Дорогая Вика!». Если кода нет или его нет в словаре, появится «Дорогой гость!». Код чувствителен к регистру. Остальной текст находится в HTML.

| Гость | Код | Ссылка |
| --- | --- | --- |
| Саня | `pmj` | `https://gisduck.github.io/wedding-invitation/?c=pmj` |
| Даня | `uww` | `https://gisduck.github.io/wedding-invitation/?c=uww` |
| Вика | `z4g` | `https://gisduck.github.io/wedding-invitation/?c=z4g` |
| Ваня | `zi7` | `https://gisduck.github.io/wedding-invitation/?c=zi7` |
| Катя | `rvw` | `https://gisduck.github.io/wedding-invitation/?c=rvw` |
| Андрей | `kdq` | `https://gisduck.github.io/wedding-invitation/?c=kdq` |
| Ислам | `vjv` | `https://gisduck.github.io/wedding-invitation/?c=vjv` |
| Егор | `9u3` | `https://gisduck.github.io/wedding-invitation/?c=9u3` |
| Амина | `2u4` | `https://gisduck.github.io/wedding-invitation/?c=2u4` |
| Лида | `uvt` | `https://gisduck.github.io/wedding-invitation/?c=uvt` |
| Кирилл | `mxg` | `https://gisduck.github.io/wedding-invitation/?c=mxg` |

Четыре ссылки находятся в начале `config.js` в `WEDDING_LINKS`: `palaceMap` ведёт к Дворцу бракосочетания № 2 в Яндекс Картах, `restaurantMap` — к ресторану Bist. Ссылки `flowers` и `photoChat` пока ведут на `https://google.com`.

Фон состоит из семи WebP-файлов, полученных из предоставленного изображения 1760 × 17416 px без основных элементов и текста. Снежинки и звёзды собраны в `ornaments-top.js` и `ornaments-rest.js`; исходные файлы сохранены в `assets`. Сначала загружается первый экран и начало истории. Продолжение открывается по мере загрузки участков страницы; на границе ещё не готового участка виден индикатор. Фото, рамки, календарь, кнопки и текст плавно появляются при прокрутке. Снежинки и звёзды влетают с вращением, когда входят в экран. При настройке «уменьшить движение» анимация отключается.

На GitHub Pages `sw.js` сохраняет оформление и изображения для повторных визитов. `config.js` не попадает в долговременный кеш, чтобы ссылки и имена обновлялись. При изменении изображений или оформления увеличьте номер `CACHE_NAME` в `sw.js`.

Это статический сайт: словарь кодов открыт любому, кто просматривает исходный код страницы. Коды служат для выбора обращения, а не для защиты личных данных.
