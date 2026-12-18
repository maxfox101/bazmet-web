# БазМет — WordPress (работа № 10)

Тема **Astra** + дочерняя **Astra БазМет** + плагины CF7 / CPT UI / SQLite.  
Каталог синхронизируется со **Strapi** (работа № 9) по правилу **last-write-wins** (побеждает более позднее время правки).

## Запуск

```bash
# 1) Strapi должен быть доступен (для sync)
cd 08-database && npm run db:start
export PATH="/opt/homebrew/opt/node@22/bin:$PATH"
cd ../09-bazmet-cms && npm run develop

# 2) WordPress
cd ../10-bazmet-wp
php -S 127.0.0.1:8080
```

- Сайт: http://127.0.0.1:8080/
- Админка: http://127.0.0.1:8080/wp-admin/ — `admin` / `BazMet123!`
- Тема: **Astra БазМет** (не родительская Astra)
- Sync: меню **«БазМет Sync»** → «Синхронизировать сейчас»
- URL Strapi: константа `BAZMET_STRAPI_URL` в `wp-config.php` (по умолчанию `http://127.0.0.1:1337`)

## Ручная доработка

- `wp-content/themes/astra-bazmet/functions.php` — CPT, шорткоды, заявка
- `wp-content/themes/astra-bazmet/order.js` — передача выбранного размера (с комментариями)
- `wp-content/themes/astra-bazmet/style.css` — сетка каталога/услуг
- `wp-content/themes/astra-bazmet/inc/product-fields-metabox.php` — варианты выбора в админке
- `wp-content/themes/astra-bazmet/inc/strapi-sync.php` — синхронизация WP ↔ Strapi

## Как работает sync

1. Сохранили изделие/услугу в **WP** → сразу push в Strapi.  
2. Сохранили в **Strapi** → через ~2 с webhook `POST /wp-json/bazmet/v1/sync` (секрет `bazmet-local-sync`) → WP делает full sync.  
3. Полный sync сравнивает `post_modified_gmt` (WP) и `updatedAt` (Strapi).  
4. Новее WP → пишем в Strapi; новее Strapi → пишем в WP; равны → пропуск.  
5. Изделия связываются по `sku` = ярлык записи; услуги — по заголовку.  

После правок в `09-bazmet-cms/src/index.ts` нужен **перезапуск** Strapi (`npm run develop`).
