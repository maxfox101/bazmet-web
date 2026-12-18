import { describe, expect, it } from "vitest";
import { filterProducts, findProduct } from "../src/filterProducts.js";
import { SAMPLE_PRODUCTS } from "./fixtures/products.js";

describe("filterProducts", () => {
  // TC-14 (REQ-CAT-01). Если фильтры не заданы, каталог возвращается целиком — все 4 изделия фикстуры.
  it("TC-14 (REQ-CAT-01): без фильтров возвращает весь каталог", () => {
    expect(filterProducts(SAMPLE_PRODUCTS, {})).toHaveLength(4);
  });

  // TC-15 (REQ-CAT-02). Поиск «гайка» идёт по подстроке названия и находит обе гайки.
  it("TC-15 (REQ-CAT-02): ищет по подстроке в title (без учёта регистра и ё)", () => {
    const list = filterProducts(SAMPLE_PRODUCTS, { q: "гайка" });
    expect(list.map((p) => p.id)).toEqual(["nut-gost-5915", "nut-ost"]);
  });

  // TC-16 (REQ-CAT-02). «ё» и «е» считаются одной буквой: запрос «крепеж» находит товар
  // с ключевым словом «крепёж».
  it("TC-16 (REQ-CAT-02): поиск «крепёж» находит изделие с keywords «крепёж» (нормализация ё→е)", () => {
    const list = filterProducts(SAMPLE_PRODUCTS, { q: "крепеж" });
    expect(list).toHaveLength(1);
    expect(list[0].id).toBe("nut-gost-5915");
  });

  // TC-17 (REQ-CAT-03). Фильтр по типу bolt оставляет только болт ГОСТ 7798-70.
  it("TC-17 (REQ-CAT-03): фильтр type=bolt", () => {
    const list = filterProducts(SAMPLE_PRODUCTS, { type: "bolt" });
    expect(list).toHaveLength(1);
    expect(list[0].id).toBe("bolt-gost-7798");
  });

  // TC-18 (REQ-CAT-03). Стандарт и материал применяются вместе: остаются ГОСТ-изделия из стали.
  it("TC-18 (REQ-CAT-03): комбинация standard + material", () => {
    const list = filterProducts(SAMPLE_PRODUCTS, {
      standard: "gost",
      material: "steel"
    });
    expect(list.map((p) => p.id).sort()).toEqual([
      "bolt-gost-7798",
      "nut-gost-5915"
    ]);
  });

  // TC-19 (REQ-CAT-03). Покрытие cadmium отсекает всё, кроме гайки ОСТ.
  it("TC-19 (REQ-CAT-03): coating отсекает неподходящие", () => {
    const list = filterProducts(SAMPLE_PRODUCTS, { coating: "cadmium" });
    expect(list).toHaveLength(1);
    expect(list[0].id).toBe("nut-ost");
  });

  // TC-20 (REQ-CAT-04). Запроса, которого нет в каталоге, не должно быть ошибки — только пустой список.
  it("TC-20 (REQ-CAT-04): пустой результат при несуществующем запросе", () => {
    expect(filterProducts(SAMPLE_PRODUCTS, { q: "анкер-несуществующий" })).toEqual(
      []
    );
  });
});

describe("findProduct", () => {
  // TC-21 (REQ-CAT-05). По точному id находится винт, в названии есть слово «Винт».
  it("TC-21 (REQ-CAT-05): находит по id", () => {
    expect(findProduct(SAMPLE_PRODUCTS, "screw-normal")?.title).toMatch(/Винт/);
  });

  // TC-22 (REQ-CAT-05). Неизвестный id не бросает исключение, функция возвращает null.
  it("TC-22 (REQ-CAT-05): возвращает null если нет", () => {
    expect(findProduct(SAMPLE_PRODUCTS, "nope")).toBeNull();
  });
});
