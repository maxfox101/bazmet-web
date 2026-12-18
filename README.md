# БазМет — разработка web-приложений

Один репозиторий с лабораторными работами № 1–13. Папки идут по порядку номеров. Отчёты в репозиторий не входят.

| Папка | Работа | Содержание |
|---|---|---|
| `01-figma` | 1 | Макет в Figma |
| `02-html` | 2 | Статические HTML-страницы |
| `03-css` | 3 | Вёрстка на CSS |
| `04-css-framework` | 4 | Bootstrap |
| `05-javascript` | 5 | Клиентский JavaScript |
| `06-react` | 6, 11, 12 | React-клиент, тесты, оптимизация |
| `07-server` | 7 | Express API |
| `08-database` | 8 | Express + PostgreSQL |
| `09-bazmet-cms` | 9 | Strapi |
| `10-bazmet-wp` | 10 | WordPress |
| `11-bazmet-testing` | 11 | Требования и unit-тесты |
| `12-optimization` | 12 | Замеры Lighthouse до/после |
| `13-deploy` | 13 | Docker Compose: сайт + API + PostgreSQL |

## Быстрый запуск итогового стека (работа 13)

```bash
cd 13-deploy
docker compose up --build -d
```

Сайт: http://127.0.0.1:8080

## Локальная разработка React + API

```bash
cd 08-database
cp .env.example .env
npm install
npm run db:start
npm run seed
npm run dev

cd ../06-react
npm install
npm run dev
```

Клиент: http://127.0.0.1:5173  
API: http://127.0.0.1:3001
