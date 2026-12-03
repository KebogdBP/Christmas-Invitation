<h1 align="center">✦ Christmas Invitation ✦</h1>

<p align="center"><strong>Рождественское торжество в Тимашевске</strong><br>
Семейное онлайн-приглашение с акварельными иллюстрациями</p>

<p align="center">
  <a href="https://zvezda-rozhdestva.tail3b711c.ts.net/">
    <img src="public/story/invitation26.jpg" alt="Открытка с рождественским вертепом, ангелом, пастухами и мудрецами" width="350" height="525">
  </a>
</p>

<p align="center"><strong>24 декабря 2026 · 18:00 МСК</strong><br>Тимашевск, ул. Шияна, 54</p>

<p align="center"><a href="https://zvezda-rozhdestva.tail3b711c.ts.net/"><strong>Открыть приглашение ↗</strong></a></p>

## Что внутри

- **История Рождества.** Десять иллюстрированных глав с библейскими цитатами, от Эдемского сада до воскресения Христа.
- **Обратный отсчёт.** Показывает время до начала торжества по Москве.
- **Викторина.** Семь вопросов по сюжету с пояснениями и итоговым результатом.
- **Ответ на приглашение.** Гости указывают, придут ли они и сколько детей будет с ними. Организатор видит список ответов, общее число детей и может скачать CSV.
- **Открытка для мессенджеров.** При отправке ссылки обложка загружается через метаданные Open Graph.

<p align="center">
  <img src="public/story/annunciation-watercolor.webp" alt="Благовещение" width="28%">
  <img src="public/story/nativity-watercolor.webp" alt="Рождение Христа" width="28%">
  <img src="public/story/adoration-shepherds-watercolor.webp" alt="Поклонение пастухов" width="28%">
</p>

## Локальный запуск

Понадобится Node.js 22.13 или новее.

```sh
git clone https://github.com/KebogdBP/Christmas-Invitation.git
cd Christmas-Invitation
npm run install:ci
npm run dev
```

Откройте [localhost:5173](http://localhost:5173). Чтобы сохранять ответы гостей, один раз подготовьте локальную базу D1 из корня проекта:

```sh
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_rsvp.sql
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0001_visits_and_callbacks.sql
```

Для входа на локальную страницу [`/organizer`](http://localhost:5173/organizer) задайте свой ключ в переменной `RSVP_ORGANIZER_KEY` в файле `.dev.vars` и перезапустите сервер.

## Как устроен проект

**React · TypeScript · Vinext · Cloudflare D1 · Drizzle**

| Где | Что находится |
| --- | --- |
| [`app/`](app/) | Страницы, главы истории, стили и API ответов |
| [`public/story/`](public/story/) | Открытки и акварельные иллюстрации |
| [`public/invitation.js`](public/invitation.js) | Таймер, викторина и форма ответа |
| [`db/`](db/) и [`drizzle/`](drizzle/) | Схема и миграция базы ответов |
| [`deploy/pi/`](deploy/pi/) | Сервер и инструкция для Raspberry Pi |
