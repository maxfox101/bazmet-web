/**
 * Преобразование записи Strapi/API к формату витрины React (упрощённый mapProduct).
 */

const SLUG_TO_TYPE = {
  nuts: "nut",
  bolts: "bolt",
  screws: "screw",
  rivets: "rivet",
  washers: "washer"
};

/**
 * @param {object} row — сырой объект товара (sku, title, category.slug, …)
 */
export function mapProduct(row) {
  if (!row || typeof row !== "object") {
    throw new Error("Пустая запись товара");
  }
  const cat = row.category || {};
  const slug = cat.slug || "";
  const type = SLUG_TO_TYPE[slug] || "";
  const sku = row.sku || row.documentId || row.id;
  if (!sku) {
    throw new Error("У товара нет sku/id");
  }
  const img = row.image || `/images/${sku}.jpg`;
  return {
    id: sku,
    title: row.title || sku,
    type,
    standard: row.standard || "",
    description: row.description || "",
    img,
    materials: row.material ? [row.material] : [],
    inStock: row.inStock !== false
  };
}

export function productPath(item) {
  return "/product/" + item.id;
}
