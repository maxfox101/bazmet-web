import { describe, expect, it } from "vitest";
import {
  digits,
  errorFor,
  formatPhone,
  isOrderValid
} from "../src/orderValidation.js";

describe("digits", () => {
  // TC-01. Из маски телефона остаются только цифры, скобки, пробелы и дефисы отбрасываются.
  it("TC-01: оставляет только цифры", () => {
    expect(digits("+7 (999) 123 - 45 - 67")).toBe("79991234567");
  });

  // TC-02. Пустая строка и null не ломают разбор — результат тоже пустая строка.
  it("TC-02: для пустой строки возвращает пусто", () => {
    expect(digits("")).toBe("");
    expect(digits(null)).toBe("");
  });
});

describe("formatPhone", () => {
  // TC-03. Номер, начатый с 8, приводится к маске +7 (999) 123 - 45 - 67.
  it("TC-03: форматирует номер с 8 в начале", () => {
    expect(formatPhone("89991234567")).toBe("+7 (999) 123 - 45 - 67");
  });

  // TC-04. Пустое поле не превращается в «+7»: пользователь видит пустую строку.
  it("TC-04: пустой ввод → пустая строка (не «+7»)", () => {
    expect(formatPhone("")).toBe("");
  });

  // TC-05. Лишние цифры после одиннадцатой отбрасываются, в маске остаётся полный номер РФ.
  it("TC-05: обрезает лишние цифры до 11", () => {
    expect(digits(formatPhone("79991234567890"))).toBe("79991234567");
  });
});

describe("errorFor — name", () => {
  // TC-06 (REQ-ORD-01). Пустое имя и одна буква — ошибка; «Иван» и имя с буквой «ё» проходят.
  it("TC-06 (REQ-ORD-01): требует непустое имя из букв", () => {
    expect(errorFor("name", "")).toMatch(/Заполните/);
    expect(errorFor("name", "А")).toMatch(/не меньше 2/);
    expect(errorFor("name", "Иван")).toBe("");
    expect(errorFor("name", "Ёлка")).toBe("");
  });

  // TC-07 (REQ-ORD-01). Цифры в имени недопустимы, функция возвращает текст ошибки.
  it("TC-07 (REQ-ORD-01): отклоняет цифры в имени", () => {
    expect(errorFor("name", "Иван2")).not.toBe("");
  });
});

describe("errorFor — phone", () => {
  // TC-08 (REQ-ORD-02). Полный номер из 11 цифр считается корректным, сообщения об ошибке нет.
  it("TC-08 (REQ-ORD-02): принимает полный номер +7", () => {
    expect(errorFor("phone", "+7 (999) 123 - 45 - 67")).toBe("");
  });

  // TC-09 (REQ-ORD-02). Обрезанный номер не проходит: сообщение просит ввести телефон полностью.
  it("TC-09 (REQ-ORD-02): отклоняет короткий номер", () => {
    expect(errorFor("phone", "+7 (999)")).toMatch(/полностью/);
  });
});

describe("errorFor — email (REQ-ORD-03)", () => {
  // TC-10 (REQ-ORD-03). Обычный адрес вида example@mail.ru принимается.
  it("TC-10 (REQ-ORD-03): принимает обычный адрес", () => {
    expect(errorFor("email", "example@mail.ru")).toBe("");
  });

  // TC-11 (REQ-ORD-03). Доменная зона короче двух символов отклоняется (дефект DEF-001: раньше a@b.c проходил).
  it("TC-11 (REQ-ORD-03): отклоняет адрес без доменной зоны из ≥2 символов", () => {
    // DEF-001: старая проверка /^[^\s@]+@[^\s@]+\.[^\s@]+$/ пропускала a@b.c
    expect(errorFor("email", "a@b.c")).not.toBe("");
    expect(errorFor("email", "user@mail.r")).not.toBe("");
  });

  // TC-12 (REQ-ORD-03). Строка без символа @ не считается адресом электронной почты.
  it("TC-12 (REQ-ORD-03): отклоняет строку без @", () => {
    expect(errorFor("email", "not-an-email")).not.toBe("");
  });
});

describe("isOrderValid", () => {
  // TC-13 (REQ-ORD-04). Заявка допустима только когда имя, телефон и email верны одновременно.
  // Тот же набор с битым email должен вернуть false.
  it("TC-13 (REQ-ORD-04): true только при валидных name+phone+email", () => {
    expect(
      isOrderValid({
        name: "Максим",
        phone: "+7 (900) 111 - 22 - 33",
        email: "max@mail.ru"
      })
    ).toBe(true);

    expect(
      isOrderValid({
        name: "Максим",
        phone: "+7 (900) 111 - 22 - 33",
        email: "bad"
      })
    ).toBe(false);
  });
});
