# БазМет CMS — работа № 9 (Strapi)

Headless CMS **Strapi 5** для предметной области ООО «БазМет» (метизы).  
Контент отдаётся по REST API — удобно подключать к **React**-магазину.

## Почему Strapi (для магазина на React)

| Вариант | Почему не / почему да |
|---|---|
| WordPress + тема | Классический сайт, фронт «внутри» CMS |
| Tilda / Wix | Конструктор, слабая связка со своим React |
| **Strapi (headless)** | Админка контента + API → React сам рисует витрину |

## Запуск (нужен Node 22 + PostgreSQL на :5433)

```bash
# PostgreSQL проекта БазМет
cd 08-database && npm run db:start

# Strapi
export PATH="/opt/homebrew/opt/node@22/bin:$PATH"
cd ../09-bazmet-cms
cp .env.example .env   # затем прописать свои ключи
npm install
npm run develop
```

БД CMS: `bazmet_cms` (отдельно от `bazmet` / `bazmet_orders`).

- Админка: http://127.0.0.1:1337/admin  
- Логин: `admin@bazmet.local`  
- Пароль: `BazMet123!`  
- API: http://127.0.0.1:1337/api/products  

## Типы контента

- **Category** — категории (Гайки, Болты, Винты…)
- **Product** — изделия (title, sku, standard, material, price, category)
- **Service** — услуги завода

Демо-данные подставляются при первом запуске (`src/index.ts`).

## Проверка API

```bash
curl "http://127.0.0.1:1337/api/categories"
curl "http://127.0.0.1:1337/api/products?populate=category"
curl "http://127.0.0.1:1337/api/service-items"
```

## Связь с React (идея)

```js
const res = await fetch("http://127.0.0.1:1337/api/products?populate=category");
const json = await res.json();
// json.data → товары для витрины
```
