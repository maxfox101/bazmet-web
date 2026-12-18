# БазМет — React (работы № 6–13)

Клиент на **React + Vite**. Каталог, услуги и заявки идут в **Express + PostgreSQL** (работы 7–8).  
Strapi (работа 9) для локальной CMS по желанию; **в Docker CMS нет**.

---

## Работа № 13 — запуск одной командой (Docker)

Нужны: **Docker** (Docker Desktop или [Colima](https://github.com/abiosoft/colima)).  
В общем репозитории стек поднимается из `13-deploy`. Из этой папки тоже можно:

```text
06-react/       ← compose + фронт
08-database/    ← API и seed
```

### С нуля на другой машине

```bash
# 1) Docker должен быть запущен
#    Docker Desktop: открыть приложение
#    или Colima:  brew install docker docker-compose colima && colima start

# 2) Открыть общий репозиторий bazmet-web

# 3) Поднять стек
cd 13-deploy
docker compose up --build -d

# 4) Открыть сайт
open http://127.0.0.1:8080
```

| Что | Адрес |
|---|---|
| Сайт | http://127.0.0.1:8080 |
| API (через Nginx) | http://127.0.0.1:8080/api/health |
| Картинки | http://127.0.0.1:8080/images/… |

Остановка:

```bash
cd 13-deploy
docker compose down
# с удалением данных БД:  docker compose down -v
```

### Что поднимается

| Сервис | Образ / сборка | Роль |
|---|---|---|
| `db` | `postgres:16-alpine` | БД `bazmet` + `bazmet_orders` |
| `api` | `../08-database/Dockerfile` | Express, seed при первом старте |
| `web` | `./Dockerfile` | Vite build → Nginx, прокси `/api` и `/images` |

Первый запуск API сам наполняет каталог (15 изделий) и демо-заявки.

---

## Локальная разработка без Docker

```bash
cd 08-database
cp .env.example .env
npm install
npm run db:start
npm run seed          # при необходимости
npm run dev           # http://127.0.0.1:3001

cd ../06-react
npm install
npm run dev           # http://127.0.0.1:5173
```

Vite проксирует `/api` и `/images` на Express `:3001`.

Проверка тестов (работа 11):

```bash
cd 06-react && npm test
```
