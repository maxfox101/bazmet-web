import { describe, expect, it } from "vitest";
import { mapProduct, productPath } from "../src/mapProduct.js";

describe("mapProduct", () => {
  // TC-23 (REQ-API-01, REQ-API-02). Запись из CMS превращается в карточку витрины:
  // sku становится id, категория nuts — типом nut, материал — массивом,
  // а путь к картинке строится по артикулу.
  it("TC-23 (REQ-API-01, REQ-API-02): мапит sku, категорию nuts→nut и картинку", () => {
    const item = mapProduct({
      sku: "nut-gost-5915",
      title: "Гайка ГОСТ 5915-70",
      standard: "gost",
      material: "Сталь",
      category: { slug: "nuts" },
      description: "Шестигранная"
    });
    expect(item).toMatchObject({
      id: "nut-gost-5915",
      type: "nut",
      standard: "gost",
      materials: ["Сталь"],
      inStock: true
    });
    expect(item.img).toContain("nut-gost-5915");
  });

  // TC-24 (REQ-API-01). Товар без артикула нельзя показать на витрине:
  // функция должна выбросить ошибку с упоминанием sku.
  it("TC-24 (REQ-API-01): бросает ошибку без sku", () => {
    expect(() => mapProduct({ title: "Без артикула" })).toThrow(/sku/);
  });

  // TC-25 (REQ-API-01). Пустой ответ API (null) не мапится молча:
  // ожидается ошибка «Пустая запись товара».
  it("TC-25 (REQ-API-01): бросает ошибку на пустой записи", () => {
    expect(() => mapProduct(null)).toThrow(/Пустая/);
  });
});

describe("productPath", () => {
  // TC-26 (REQ-API-03). Из id изделия собирается адрес карточки вида /product/bolt-1.
  it("TC-26 (REQ-API-03): строит путь /product/:id", () => {
    expect(productPath({ id: "bolt-1" })).toBe("/product/bolt-1");
  });
});
