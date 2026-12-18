# Работа № 13 — развёртывание

Стек: PostgreSQL, Express API (`08-database`) и React-клиент (`06-react`).

```bash
cd 13-deploy
docker compose up --build -d
```

| Что | Адрес |
|---|---|
| Сайт | http://127.0.0.1:8080 |
| API | http://127.0.0.1:8080/api/health |

Остановка:

```bash
docker compose down
```
