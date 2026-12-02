# FOREO RP — статический сайт для GitHub Pages

Готовый сайт на чистом HTML5 + CSS3 + Vanilla JS. Nothing to build: `npm` не нужен, файлы можно загружать напрямую в корень репозитория GitHub Pages.

## Что лежит в архиве

- `index.html` — разметка, секции, встроенный видео-плеер, блок о безопасной загрузке, inline SVG-иконки.
- `payment/index.html` — страница пополнения через DonatePay: ник, пресеты суммы, расчёт донат-монет и переход к оплате с автоматически заполненными ником и суммой.
- `donate/index.html` — услуги, цены и инструкция по покупке в `/shop`.
- `user-agreement.html` — отдельная страница с пользовательским соглашением; открывается отдельной кнопкой «Пользовательское соглашение» в подвале.
- `style.css` — тёмный дизайн, glassmorphism, неон, адаптив, сетка, градиент и рамка для видео.
- `script.js` — конфиг, встраивание видео, живой статус сервера, копирование IP, тост, мобильное меню, автоскрытие надписи о релизе.
- На главной есть блок «Системные требования» с минимальными и рекомендуемыми характеристиками ПК; лаунчер сам устанавливает Java 17, Minecraft и Forge.
- `favicon.svg` — SVG-иконка FOREO RP для вкладки браузера.
- `favicon.ico` — классическая иконка вкладки (16/32/48 px) для старых браузеров.
- `favicon-16x16.png`, `favicon-32x32.png`, `favicon-48x48.png` — PNG-иконки вкладки.
- `favicon.png` — PNG-версия иконки 512×512 с прозрачным фоном.
- `apple-touch-icon.png` — иконка 180×180 для iOS и мобильных вкладок.
- `manifest.webmanifest` — PWA-манифест с теми же иконками (вкладка/«Добавить на рабочий стол»).
- `robots.txt` — разрешает индексацию и указывает обе карты сайта.
- `sitemap.xml` — карта для `foreorp.ru`: главная, донат, соглашение.
- `sitemap-online.xml` — такая же карта для `foreorp.online`.
- `CNAME` — основной домен GitHub Pages: `foreorp.ru`.
- `README.md` — эта инструкция.

Фон и сетка сделаны на чистом CSS, внешних картинок и сборщиков нет.

### Значок FOREO RP в Google: `foreorp.ru` и `foreorp.online`

Чтобы в выдаче по запросу `foreorp.ru` **или** `foreorp.online` рядом с названием отображался значок:

1. `favicon.ico` (16/32/48 px), `favicon-*.png`, `favicon.svg` и `favicon.png` должны лежать **в корне сайта** и быть доступны по `https://foreorp.ru/favicon.ico` и `https://foreorp.online/favicon.ico`. Оба домена берут файлы из **одного репозитория** `palsey.github.io` (`.online` через Cloudflare) — это уже сделано.
2. В `<head>` добавлены `og:image`, `twitter:image` и JSON-LD `Organization.logo` с абсолютным адресом иконки. Небольшой inline-скрипт на страницах определяет домен и заменяет `https://foreorp.ru` на `https://foreorp.online`, когда сайт открыт на втором домене. Поэтому логотип в выдаче будет своим для каждого домена.
3. Добавлены `canonical`, `robots.txt`, `sitemap.xml` (для `.ru`) и `sitemap-online.xml` (для `.online`), чтобы Google быстрее находил и переиндексировал страницы обоих доменов.
4. После загрузки файлов проверь в браузере оба адреса: `https://foreorp.ru/favicon.ico` и `https://foreorp.online/favicon.ico` — ответ должен быть `200 OK`.
5. В Google Search Console добавь **оба свойства**: `https://foreorp.ru` и `https://foreorp.online`. Это разные домены одного сайта, каждое свойство подтверждается отдельно. Затем «Проверка URL» → `https://foreorp.ru/` и `https://foreorp.online/` → «Запросить индексацию».
6. Google обновляет favicon не мгновенно. Без Search Console гарантировать сроки появления значка нельзя — это зависит от перехода робота.

---

## 1. Ссылки в конфигурации

Откройте `script.js`. В самом верху:

```js
const SERVER_IP_RU = "mc.foreorp.ru";
const SERVER_IP_ONLINE = "mc.foreorp.online";
const SERVER_IP = isOnlineDomain() ? SERVER_IP_ONLINE : SERVER_IP_RU;
const DONATE_URL = (isOnlineDomain() ? "https://foreorp.online" : "https://foreorp.ru") + "/payment/";
const DONATEPAY_URL = "https://new.donatepay.ru/donate/1546093";
const LAUNCHER_EXE_URL = "https://github.com/palsey/foreorp-launcher/releases/download/v1.1.0/ForeoRP-Launcher-1.1.0-x64.exe";
const GITHUB_URL = "https://github.com/palsey/foreorp-launcher/releases";
const VIDEO_GUIDE_URL = "https://youtu.be/_DD9a7ppbnY";
```

Замените при необходимости:

1. `SERVER_IP_RU` / `SERVER_IP_ONLINE` — адреса для двух доменов. Скрипт сам выбирает `mc.foreorp.online`, если сайт открыт на `foreorp.online`, и `mc.foreorp.ru` в остальных случаях. Выбранный адрес уходит в API статуса `api.mcsrvstat.us/3/<IP>`, показывается в блоке IP и копируется кнопкой. Для `mc.foreorp.online` нужна отдельная DNS-запись на тот же сервер, что и `mc.foreorp.ru`.
2. `DONATE_URL` — страница пополнения на этом же сайте: `/payment/`. Домен подставляется автоматически (`foreorp.ru` или `foreorp.online`).
3. `DONATEPAY_URL` — публичная страница оплаты DonatePay: `https://new.donatepay.ru/donate/1546093`. Это не секретный ключ; API-токен хранится только в `config.yml` плагина на сервере.
4. `LAUNCHER_EXE_URL` — ссылка «Скачать лаунчер»: установщик `.exe` со страницы релиза GitHub.
5. `GITHUB_URL` — страница релизов GitHub (кнопка «Скачать с GitHub»).
6. `VIDEO_GUIDE_URL` — видео-гайд. Из него автоматически получается адрес встроенного плеера (`youtube-nocookie.com/embed/...`), а кнопки «Видео-гайд» ведут к секции с плеером на странице.

Discord-ссылка уже выставлена на `https://discord.gg/YjjSMtzjgp` в строке `const DISCORD_URL` и менять её не нужно.

> Все значения уже финальные: IP, донат, ссылка на установщик `.exe` и встроенный видео-плеер работают без заглушек. Если заменить Video ID, плеер подхватит новое видео автоматически.

В секции «Донат» указан курс: `1 ₽ = 1 донат-монета` и `1 монета = 100 игровой валюты` (обмен в `/shop`).

### Донат только через DonatePay

DonationAlerts в плагине отключён (`donationalerts.enabled: false`), донат идёт только через DonatePay. Пункт меню «Донат» ведёт на отдельную страницу `/payment/`.

Страница `/payment/` — это отдельная страница доната с встроенным виджетом DonatePay. Сумма выбирается на странице и передаётся в виджет, а в поле «Комментарий к оплате» игрок пишет свой игровой ник.

1. Игрок выбирает сумму.
2. В форме DonatePay пишет свой игровой ник в «Комментарий к оплате» (просто ник, например `Steve`).
3. Выбирает способ оплаты и подтверждает платёж.
4. Плагин `ForeoDonat` на сервере опрашивает `GET https://donatepay.ru/api/v1/transactions` с секретным токеном из `config.yml`.
5. Платёж со статусом `success` и типом `donation` зачисляется как `1 ₽ = 1 ДМ`, дедупликация идёт по ID транзакции.
6. Если игрок оффлайн, монеты ждут его в `data.yml` и выдаются при входе.

API-токен DonatePay хранится **только** в `plugins/ForeoDonat/config.yml` на сервере. Не вставляйте его в `script.js`, HTML или GitHub. Публичный ID получателя `1546093` — это не секрет, его можно указывать в ссылке.

Блок «Безопасность» показывает официальный релиз GitHub, открытый репозиторий и имя установщика `ForeoRP-Launcher-1.1.0-x64.exe`. Блоков с контрольными суммами на сайте больше нет: игроку достаточно скачать установщик с официальной страницы релиза.

В GitHub Release `v1.1.0` должны лежать `ForeoRP-Launcher-1.1.0-x64.zip`, `ForeoRP-Launcher-1.1.0-x64.exe` и `launcher-update.json`. В релизе `v1.0.0` остаётся `build-client-1.0.0.zip` — лаунчер скачивает его один раз при первом запуске, это моды и папка `emotes`, ~494 МиБ. Если архив модов недоступен, лаунчер скачивает файлы по одному.

Лаунчер сам проверяет `launcher-update.json` из последнего GitHub Release. Если версия выше текущей, он показывает значок обновления, скачивает ZIP, проверяет целостность файла и устанавливает его при выходе, затем перезапускается. Для полной автоматизации в репозитории лаунчера есть workflow `.github/workflows/release.yml`: после push тега `v1.1.0` он собирает EXE/ZIP, генерирует `launcher-update.json` и публикует релиз. Версия в теге должна совпадать с `package.json`.

Надписи «Minecraft 1.20.1 Forge · RP-проект» и «Релиз 4 декабря в 18:00» в первом экране оформлены одинаковыми плашками. Дата релиза задана константой `RELEASE_DATE` в `script.js` как `2026-12-04T18:00:00+03:00`; после этого времени все элементы с атрибутом `data-release-label` автоматически скрываются на обеих страницах. Видимый текст содержит только «Релиз 4 декабря в 18:00», без года.

В подвале «FOREO RP» — просто название проекта и не ссылка. Пользовательское соглашение открывается отдельной ссылкой без выделения. Прямых ссылок на скачивание в подвале нет; основная кнопка наверху ведёт на `.exe`-установщик.

Основная ссылка ведёт на `.exe`-установщик, поэтому Windows SmartScreen может предупредить о неподписанном файле. Сертификат code signing (OV достаточно) убирает «Неизвестный издатель» и позволяет файлу накапливать репутацию; с 2024 года EV больше не даёт мгновенного обхода предупреждения. Текущая сборка подписана не будет. Пока сертификата нет, на сайте честно объясняем: «Дополнительные сведения» → «Выполнить в любом случае», но только после того, как игрок убедился, что файл скачан с официальной страницы релиза.

---

## 2. Загрузка на GitHub Pages

1. Создайте публичный репозиторий с точным именем `palsey.github.io` (если его ещё нет).
2. Распакуйте `foreorp-site-github.zip` и загрузите **всё его содержимое в корень репозитория**: `index.html`, `user-agreement.html`, `style.css`, `script.js`, иконки, `manifest.webmanifest`, `robots.txt`, `sitemap.xml`, `sitemap-online.xml`, `CNAME` и `README.md` должны лежать сразу в корне, без вложенной папки `site/`.
3. В репозитории откройте **Settings → Pages**.
4. В разделе **Build and deployment** выберите:
   - **Source:** `Deploy from a branch`;
   - **Branch:** `main`, папка `/ (root)`.
5. Сохраните. Сайт будет доступен на `https://palsey.github.io`.
6. Если репозиторий уже создан, просто обновите файлы — GitHub Pages пересоберёт сайт автоматически.

Никаких `npm install`, `npm run build` и сборщиков нет.

---

## 3. Привязка `foreorp.ru`

### 3.1 GitHub

Сначала добавьте домен на GitHub, затем настраивайте DNS у регистратора:

1. **Settings → Pages → Custom domain**.
2. Введите `foreorp.ru` и нажмите **Save**.
3. В repositории появится/обновится файл `CNAME` с содержимым `foreorp.ru` — он уже лежит в этой папке.
4. После распространения DNS включите **Enforce HTTPS**.

### 3.2 REG.ru — DNS-записи

Откройте `https://www.reg.ru/user/account/card/124728455/nss/` → нужный домен `foreorp.ru` → **DNS-записи** (или «Управление DNS»).

Удалите стандартные записи `@ A`, если они есть, затем добавьте:

| Тип | Имя | Значение |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| AAAA | `@` | `2606:50c0:8000::153` |
| AAAA | `@` | `2606:50c0:8001::153` |
| AAAA | `@` | `2606:50c0:8002::153` |
| AAAA | `@` | `2606:50c0:8003::153` |
| CNAME | `www` | `palsey.github.io` |

Логин GitHub — `palsey` (с буквой `l`).

Важно:

- `CNAME` для `www` указывает на `palsey.github.io`, **без имени репозитория и без `/foreorp-site`**.
- Не указывайте `USERNAME.github.io/foreorp-site` и не используйте `*.pages.github.io` из настроек Pages.
- Не создавайте wildcard `*.foreorp.ru`.
- GitHub автоматически сделает редирект `www.foreorp.ru → foreorp.ru`, если настроены и apex, и www записи.
- Распространение DNS может занять до 24 часов.

Проверить можно в PowerShell:

```powershell
Resolve-DnsName foreorp.ru -Type A
Resolve-DnsName foreorp.ru -Type AAAA
Resolve-DnsName www.foreorp.ru -Type CNAME
```

---

## 4. `foreorp.online` через Cloudflare (один репозиторий)

Второй репозиторий **не нужен**: оба домена открывают один и тот же GitHub Pages-сайт `palsey.github.io`. Сейчас `foreorp.ru` идёт напрямую через REG.ru, а `foreorp.online` — через Cloudflare (проксируется, IP вида `172.67.x.x` / `104.21.x.x`).

### 4.1 Cloudflare DNS

В личном кабинете Cloudflare → DNS для `foreorp.online`:

| Тип | Имя | Значение | Proxy |
|---|---|---|---|
| CNAME | `@` | `palsey.github.io` | **Proxied** (оранжевое облако) |
| CNAME | `www` | `palsey.github.io` | **Proxied** |

Вместо CNAME можно использовать четыре A-записи на `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` — но CNAME на `palsey.github.io` проще.

### 4.2 Важно: Host для GitHub Pages

В репозитории `CNAME` содержит `foreorp.ru`, и GitHub Pages ждёт именно этот Host. Если Cloudflare передаст на origin `Host: foreorp.online`, GitHub может ответить `404 Site not found`. Поэтому в Cloudflare нужна **Transform Rule / Origin Rule**:

- **If**: hostname equals `foreorp.online` **or** `www.foreorp.online`;
- **Then**: **Rewrite Host header** → `foreorp.ru`.

Если сайт сейчас уже открывается через `foreorp.online`, правило, скорее всего, настроено — просто проверь, что на origin уходит `Host: foreorp.ru`. SSL в Cloudflare лучше поставить **Full (strict)**: после подмены Host сертификат GitHub Pages для `foreorp.ru` совпадёт.

### 4.3 Значок и индексация

- Метаданные на страницах сами определяют домен по `location.hostname`: на `foreorp.online` `canonical`, `og:image`, `twitter:image` и логотип в JSON-LD автоматически становятся с адресом `https://foreorp.online`. Второй комплект HTML править не нужно.
- Иконки берутся из того же репозитория: `https://foreorp.online/favicon.ico`, `/favicon.png` и т.д. После загрузки файлов сделай **Purge Everything** в Cloudflare, чтобы старый HTML не остался в кэше.
- В Google Search Console добавь **два свойства**: `https://foreorp.ru` и `https://foreorp.online`. В первом укажи `sitemap.xml`, во втором — `sitemap-online.xml`.
- Затем в обоих свойствах: «Проверка URL» → `/` → «Запросить индексацию». Значок в выдаче появится после того, как Google переиндексирует страницы.

---

## 5. Важное про доступы

Файлы сайта готовы, но **фактическую загрузку и настройку доменов нельзя выполнить отсюда**: нет входа в GitHub-аккаунт, REG.ru и Cloudflare. После загрузки файлов в `palsey.github.io`, очистки кэша Cloudflare и запроса индексации в Search Console оба домена начнут показывать значок FOREO RP в Google.
