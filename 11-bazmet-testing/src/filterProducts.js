/**
 * Фильтрация каталога метизов (как на сервере catalogService / JS search.js).
 * Чистая функция: на вход массив + query, на выход отфильтрованный список.
 */

function normalize(text) {
  return (text || "").toLowerCase().replace(/ё/g, "е").trim();
}

/**
 * @param {Array<object>} products
 * @param {{ q?: string, type?: string, standard?: string, material?: string, coating?: string }} query
 */
export function filterProducts(products, query = {}) {
  const q = normalize(query.q || "");
  const type = query.type || "";
  const standard = query.standard || "";
  const material = query.material || "";
  const coating = query.coating || "";

  return (products || []).filter((item) => {
    if (q) {
      const hay = normalize(item.title + " " + (item.keywords || ""));
      if (!hay.includes(q)) return false;
    }
    if (type && item.type !== type) return false;
    if (standard && item.standard !== standard) return false;
    if (material && !(item.materials || []).includes(material)) return false;
    if (coating && !(item.coatings || []).includes(coating)) return false;
    return true;
  });
}

/** Поиск одного изделия по id/sku. */
export function findProduct(products, id) {
  return (products || []).find((item) => item.id === id) || null;
}
