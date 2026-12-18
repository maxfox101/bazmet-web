/** Учебный набор изделий для unit-тестов фильтрации. */
export const SAMPLE_PRODUCTS = [
  {
    id: "nut-gost-5915",
    title: "Гайка ГОСТ 5915-70",
    keywords: "гайка крепёж",
    type: "nut",
    standard: "gost",
    materials: ["steel"],
    coatings: ["zinc", "none"]
  },
  {
    id: "nut-ost",
    title: "Гайка ОСТ 1 33055-80",
    keywords: "гайка",
    type: "nut",
    standard: "ost",
    materials: ["30hgsa"],
    coatings: ["cadmium"]
  },
  {
    id: "bolt-gost-7798",
    title: "Болт ГОСТ 7798-70",
    keywords: "болт",
    type: "bolt",
    standard: "gost",
    materials: ["steel", "30hgsa"],
    coatings: ["zinc"]
  },
  {
    id: "screw-normal",
    title: "Винт нормаль 3157А",
    keywords: "винт",
    type: "screw",
    standard: "normal",
    materials: ["brass"],
    coatings: ["copper"]
  }
];
