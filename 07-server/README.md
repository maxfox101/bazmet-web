# БазМет — серверная часть (работа № 7)

REST API на **Node.js + Express** для сайта ООО «БазМет».  
Клиент (React) берёт данные с этого сервера вместо локальной заглушки.

## Запуск

```bash
cd 07-server
npm install
npm run dev
```

API: **http://127.0.0.1:3001**

Клиент (в другой папке):

```bash
cd ../06-react
npm run dev
```

В Vite настроен proxy: запросы `/api/...` уходят на сервер.

## Пункты задания № 7

1. **Серверная часть — API** — Express, маршруты в `src/routes/api.js`.
2. **Клиент подключён вместо заглушек** — React вызывает `/api/products`, `/api/orders` и др.
3. **Путь запроса от маршрута до ответа** — см. ниже.

## Эндпоинты

| Метод | Путь | Назначение |
|---|---|---|
| GET | `/api/health` | Проверка сервера |
| GET | `/api/categories` | Категории |
| GET | `/api/services` | Услуги |
| GET | `/api/filters` | Варианты фильтров |
| GET | `/api/products?q=&type=` | Список изделий (поиск/фильтр на сервере) |
| GET | `/api/products/:id` | Одно изделие |
| POST | `/api/orders` | Новая заявка |
| GET | `/api/orders` | Все заявки (для проверки) |

Данные пока в файлах `data/catalog.json` и `data/orders.json` (БД — работа № 8).

## Что происходит с запросом (маршрут → ответ)

Пример: клиент открывает каталог и React делает `GET /api/products?type=nut`.

1. **Браузер** отправляет HTTP-запрос на `http://127.0.0.1:5173/api/products?type=nut`  
   (или напрямую на `:3001`).
2. **Vite proxy** (если через клиент) пересылает запрос на `http://127.0.0.1:3001/api/products?type=nut`.
3. **Express** принимает соединение в `src/index.js`.
4. **Middleware по очереди:**
   - `cors` — разрешает запрос с другого порта;
   - `express.json` — для POST читает JSON-тело;
   - `requestLogger` — пишет в консоль метод, URL и код ответа.
5. **Роутер** `app.use("/api", apiRouter)` сопоставляет путь с обработчиком  
   `GET /products` в `src/routes/api.js`.
6. **Сервис** `catalogService.filterProducts(req.query)` читает `data/catalog.json`  
   и отбирает нужные изделия.
7. **Ответ** `res.json({ count, items })` уходит клиенту со статусом 200.
8. **React** получает JSON и рисует карточки.

Для заявки цепочка та же, но метод `POST /api/orders`: тело проверяется в маршруте,  
сервис дописывает запись в `data/orders.json`, ответ — статус **201**.
