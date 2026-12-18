import fs from "fs";
import path from "path";
import type { Core } from "@strapi/strapi";

/**
 * Права роли Public для локальной лабы БазМет.
 * find* — React/витрина читают каталог.
 * create/update — WordPress (работа № 10) пушит изменения по API.
 * publish — после create/update запись сразу видна в API (draftAndPublish).
 */
const PUBLIC_ACTIONS = [
  "api::category.category.find",
  "api::category.category.findOne",
  "api::product.product.find",
  "api::product.product.findOne",
  "api::product.product.create",
  "api::product.product.update",
  "api::product.product.publish",
  "api::product.product.delete",
  "api::service-item.service-item.find",
  "api::service-item.service-item.findOne",
  "api::service-item.service-item.create",
  "api::service-item.service-item.update",
  "api::service-item.service-item.publish",
  "api::service-item.service-item.delete",
];

const TYPE_TO_SLUG: Record<string, string> = {
  nut: "nuts",
  bolt: "bolts",
  screw: "screws",
  rivet: "rivets",
  washer: "washers",
};

const MATERIAL_LABEL: Record<string, string> = {
  steel: "Сталь",
  "30hgsa": "Сталь 30ХГСА",
  stainless: "Нержавеющая сталь",
  brass: "Латунь",
  copper: "Медь",
  aluminum: "Алюминий",
};

async function enablePublicApi(strapi: Core.Strapi) {
  const role = await strapi.db.query("plugin::users-permissions.role").findOne({
    where: { type: "public" },
  });
  if (!role) return;

  for (const action of PUBLIC_ACTIONS) {
    const existing = await strapi.db.query("plugin::users-permissions.permission").findOne({
      where: { action, role: role.id },
    });
    if (!existing) {
      await strapi.db.query("plugin::users-permissions.permission").create({
        data: { action, role: role.id },
      });
    }
  }
}

async function ensureAdmin(strapi: Core.Strapi) {
  const count = await strapi.db.query("admin::user").count();
  if (count > 0) return;

  const superAdminRole = await strapi.db.query("admin::role").findOne({
    where: { code: "strapi-super-admin" },
  });
  if (!superAdminRole) return;

  await strapi.admin.services.user.create({
    email: "admin@bazmet.local",
    firstname: "Admin",
    lastname: "BazMet",
    password: "BazMet123!",
    registrationToken: null,
    isActive: true,
    roles: [superAdminRole.id],
  });

  strapi.log.info("Админ создан: admin@bazmet.local / BazMet123!");
}

async function clearCollection(strapi: Core.Strapi, uid: any) {
  const rows = await strapi.documents(uid).findMany({ status: "draft" });
  const published = await strapi.documents(uid).findMany({ status: "published" });
  const all = [...rows, ...published];
  const seen = new Set<string>();
  for (const row of all) {
    if (!row?.documentId || seen.has(row.documentId)) continue;
    seen.add(row.documentId);
    await strapi.documents(uid).delete({ documentId: row.documentId });
  }
}

function loadCatalog() {
  const file = path.join(process.cwd(), "data", "catalog.json");
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

async function syncCatalog(strapi: Core.Strapi) {
  const catalog = loadCatalog();

  await clearCollection(strapi, "api::product.product");
  await clearCollection(strapi, "api::category.category");
  await clearCollection(strapi, "api::service-item.service-item");

  const categoryByType: Record<string, string> = {};

  for (const item of catalog.categories) {
    const slug = TYPE_TO_SLUG[item.id] || item.id;
    const created = await strapi.documents("api::category.category").create({
      data: {
        title: item.title,
        slug,
        description: "",
      },
      status: "published",
    });
    categoryByType[item.id] = created.documentId;
  }

  for (const item of catalog.products) {
    const standard =
      item.standard === "gost" || item.standard === "ost" || item.standard === "normal"
        ? item.standard
        : "gost";
    const materialCode = (item.materials && item.materials[0]) || "";
    const material =
      MATERIAL_LABEL[materialCode] ||
      (item.specs || []).find((s: string) => s.startsWith("Материал:"))?.replace("Материал:", "").trim() ||
      materialCode ||
      "";

    await strapi.documents("api::product.product").create({
      data: {
        title: item.title,
        sku: item.id,
        standard,
        material,
        description: item.description || "",
        specs: item.specs || [],
        fields: item.fields || [],
        selectFields: (item.fields || []).map((field: any) => ({
          fieldId: field.id,
          label: field.label,
          options: (field.options || []).map((option: any) => ({
            value: option.value,
            label: option.label,
          })),
        })),
        image: item.img || "",
        detailImage: item.detailImg || item.img || "",
        inStock: true,
        category: categoryByType[item.type],
      },
      status: "published",
    });
  }

  for (const item of catalog.services) {
    await strapi.documents("api::service-item.service-item").create({
      data: {
        title: item.title,
        text: item.text,
      },
      status: "published",
    });
  }

  strapi.log.info(
    `БазМет CMS синхронизирован с сайтом: ${catalog.categories.length} категорий, ${catalog.products.length} изделий, ${catalog.services.length} услуг`
  );
}

/**
 * Адрес WordPress REST, который запускает sync каталога.
 * WordPress: POST /wp-json/bazmet/v1/sync + секрет в заголовке.
 */
const WP_SYNC_URL =
  process.env.WP_SYNC_URL || "http://127.0.0.1:8080/wp-json/bazmet/v1/sync";
const WP_SYNC_SECRET = process.env.BAZMET_SYNC_SECRET || "bazmet-local-sync";

/** Таймер отложенного вызова — чтобы не дергать WP на каждое поле и не зациклить HTTP. */
let wpNotifyTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * Планирует уведомление WordPress через 2 секунды после правки в Strapi.
 * Задержка нужна: иначе WP ещё ждёт ответ Strapi (push) и получится взаимная блокировка.
 */
function scheduleWordpressSyncNotify(strapi: Core.Strapi) {
  if (wpNotifyTimer) {
    clearTimeout(wpNotifyTimer);
  }
  wpNotifyTimer = setTimeout(() => {
    wpNotifyTimer = null;
    void notifyWordpressToSync(strapi);
  }, 2000);
}

/**
 * Говорит WordPress: «в Strapi что-то изменилось — запусти full sync».
 * WP сам сравнит даты (last-write-wins) и подтянет более новые записи к себе.
 */
async function notifyWordpressToSync(strapi: Core.Strapi) {
  try {
    const res = await fetch(WP_SYNC_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Bazmet-Sync-Secret": WP_SYNC_SECRET,
      },
      body: JSON.stringify({ source: "strapi" }),
    });
    const text = await res.text();
    if (!res.ok) {
      strapi.log.warn(
        `БазМет: WordPress sync ответил ${res.status}: ${text.slice(0, 200)}`
      );
      return;
    }
    strapi.log.info("БазМет: WordPress уведомлён о изменениях (sync запущен)");
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    strapi.log.warn(
      `БазМет: не удалось вызвать WordPress sync (${WP_SYNC_URL}): ${message}. ` +
        "Убедитесь, что php -S 127.0.0.1:8080 запущен."
    );
  }
}

/**
 * Подписка на создание/обновление изделий и услуг.
 * 1) db.lifecycles — классические хуки БД
 * 2) documents.use — Document Service (админка Strapi 5), надёжнее для Publish
 * Любая правка → через debounce → POST в WordPress /wp-json/bazmet/v1/sync
 */
function subscribeWordpressSync(strapi: Core.Strapi) {
  const watch = new Set([
    "api::product.product",
    "api::service-item.service-item",
  ]);

  strapi.db.lifecycles.subscribe({
    models: ["api::product.product", "api::service-item.service-item"],
    async afterCreate() {
      scheduleWordpressSyncNotify(strapi);
    },
    async afterUpdate() {
      scheduleWordpressSyncNotify(strapi);
    },
  });

  // Strapi 5 Content Manager ходит через Document Service — ловим и его
  strapi.documents.use(async (context, next) => {
    const result = await next();
    if (
      watch.has(context.uid) &&
      ["create", "update", "publish", "unpublish", "delete"].includes(
        context.action
      )
    ) {
      scheduleWordpressSyncNotify(strapi);
    }
    return result;
  });
}

export default {
  register() {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await ensureAdmin(strapi);
    await enablePublicApi(strapi);
    subscribeWordpressSync(strapi);

    // CMS_SYNC=1 — полная перезаливка из data/catalog.json (как на оригинальном сайте)
    if (process.env.CMS_SYNC === "1") {
      await syncCatalog(strapi);
    } else {
      const count = await strapi.db.query("api::category.category").count();
      if (count === 0) await syncCatalog(strapi);
    }
  },
};
