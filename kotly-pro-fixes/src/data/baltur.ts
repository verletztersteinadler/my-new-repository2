import type { Category, FuelId, Series, Size } from "@/data/catalog";

const checked = "Сверка 30.11.2026: baltur.com/intl (industrial burners) и дилерские каталоги. Baltur — только горелки, котлов под маркой Baltur нет (котлы группы — Wiesberg).";

function size(name: string, powerKw: number): Size {
  return { id: `baltur-${name.toLowerCase().replace(/\s+/g, "-")}`, name, powerKw, steamKgH: null };
}

export const balturCategories: Category[] = [{ id: "auto", title: "Горелки", param: "none" }];

export const balturDocuments = [{ title: "Каталог горелок Baltur" }, { title: "Лист TBML" }];

function burner(id: string, name: string, kind: string, minKw: number, maxKw: number, fuels: FuelId[], summary: string, feature: string, sizesNote: string, aliases: string[], sizes: Size[] = []): Series {
  return {
    id,
    name,
    categoryId: "auto",
    kind,
    image: "/catalog/cabinet.jpg",
    summary,
    powerMinKw: minKw,
    powerMaxKw: maxKw,
    steamMinKgH: null,
    steamMaxKgH: null,
    tempMaxC: null,
    pressureNote: null,
    fuels,
    feature,
    extra: checked,
    sizes,
    sizesNote,
    aliases,
  };
}

export const balturSeries: Series[] = [
  burner("baltur-btg", "BTG", "Горелка газовая, одно-/двухступенчатая и модулирующая", 17, 600, ["gas"],
    "BTG 3.6–60: 16,6–600 кВт. Модели BTG 3.6, 11, 15, 20, 25, 28, 35, 45, 60.",
    "16,6–600 кВт", "Модельный ряд по паспорту: BTG 3.6–BTG 60.", ["btg"]),
  burner("baltur-bgn", "BGN", "Горелка газовая модулирующая, низкий выброс NOx", 500, 5100, ["gas"],
    "BGN MC/ME: 500–5100 кВт, модулирующие с низким NOx.",
    "500–5100 кВт", "Модели BGN 40–BGN 120 MC/ME по паспорту.", ["bgn"]),
  burner("baltur-btl", "BTL", "Горелка газовая/дизельная, одно-/двухступенчатая", 17, 310, ["gas", "diesel"],
    "BTL: 16,6–310 кВт; BTL P: 26–310 кВт.",
    "16,6–310 кВт", "Модели BTL 10–BTL 30, BTL P.", ["btl"]),
  burner("baltur-sparkgas", "SPARKGAS", "Горелка газовая, одно-/двухступенчатая и модулирующая", 60, 358, ["gas"],
    "SPARKGAS: 60–358 кВт.",
    "60–358 кВт", "Модели SPARKGAS 9–35.", ["sparkgas"]),
  burner("baltur-spark", "SPARK", "Горелка дизельная, двухступенчатая", 178, 391, ["diesel"],
    "SPARK: 178–391 кВт.",
    "178–391 кВт", "Модели SPARK 18, 30.", ["spark"]),
  burner("baltur-tbg", "TBG", "Горелка газовая, одно-/двухступенчатая, модулирующая и промышленная low-NOx", 80, 11000, ["gas"],
    "TBG: 80–11000 кВт. Промышленные TBG LX (low NOx): TBG 450/510/650/750 LX — 4,9–7,5 МВт; TBG 85 P — 320–1050 кВт; TBG 210 P — до 7 МВт; TBG 360 MC — до 11 МВт.",
    "80–11000 кВт", "Модели TBG 35/45/60 P, 85, 120, 150, 210 P, 360 MC, 450/510/650/750 LX.", ["tbg"]),
  burner("baltur-tbl", "TBL", "Горелка дизельная, двухступенчатая/модулирующая", 160, 2600, ["diesel"],
    "TBL P: 160–2600 кВт.",
    "160–2600 кВт", "Модели TBL 40 P–TBL 260 P.", ["tbl"]),
  burner("baltur-tbml", "TBML", "Горелка комбинированная газ/дизель, двухступенчатая и модулирующая", 100, 5200, ["gas", "diesel"],
    "TBML 20: 100–260 кВт; TBML 35 P: 130–400 кВт; TBML 60 P: 200–600 кВт. Промышленные TBML ME/MC/LX ME — до 5200 кВт (TBML 510 LX ME: 850–5200 кВт).",
    "100–5200 кВт",
    "В размерном ряду верхняя граница, не одна рабочая точка. Модели TBML 120/160/200/260/350/600 ME, TBML 510 LX ME и др.",
    ["tbml"],
    [size("TBML 20", 260), size("TBML 35 P", 400), size("TBML 60 P", 600)]),
  burner("baltur-comist", "COMIST", "Горелка комбинированная газ/дизель, одно-/двухступенчатая и модулирующая", 80, 3878, ["gas", "diesel"],
    "COMIST: 80–3878 кВт (одноступенчатые 348–3878; двухступенчатые/модулирующие 80–3878). Модели COMIST 20–COMIST 300, COMIST 72–300 DSPGM.",
    "80–3878 кВт", "Модели COMIST 20–COMIST 300.", ["comist"]),
  burner("baltur-minicomist", "MINICOMIST", "Горелка комбинированная газ/дизель, одноступенчатая", 39, 103, ["gas", "diesel"],
    "MINICOMIST: 38,5–103 кВт.",
    "38,5–103 кВт", "Модели MINICOMIST 7–12.", ["minicomist"]),
  burner("baltur-gi", "GI", "Горелка промышленная газ/мазут, с отдельным вентилятором", 350, 22000, ["gas", "heavy"],
    "GI: 350–22000 кВт. Модели GI 350/420/510/1000 DSPN(-D) и старшие промышленные до 22 МВт.",
    "350–22000 кВт", "Модели GI 350–GI 1000 DSPN, GI MIST — отдельная серия.", ["gi"]),
  burner("baltur-gi-mist", "GI MIST", "Горелка комбинированная газо-дизельная/газо-мазутная промышленная", 1581, 10500, ["gas", "diesel", "heavy"],
    "GI MIST DSPGM/DSPNM: 1581–10500 кВт. Модели GI MIST 350/420/510/1000 DSPGM, DSPNM-D.",
    "1581–10500 кВт", "Модели GI MIST 350–GI MIST 1000.", ["gi mist", "gi-mist"]),
  burner("baltur-ts", "TS", "Горелка промышленная газ/дизель, модулирующая с отдельным вентилятором", 973, 17500, ["gas", "diesel"],
    "TS: 973–17500 кВт, плавное регулирование мощности и геометрии пламени.",
    "973–17500 кВт", "Модели TS 100–TS 900 и старшие.", ["ts"]),
  burner("baltur-pyr", "PYR", "Горелка промышленная газ/мазут, модулирующая с отдельным вентилятором", 3900, 50200, ["gas", "heavy"],
    "PYR GGR: 3900–50200 кВт. Модели PYR 4–PYR 15 GGR.",
    "3,9–50,2 МВт", "Модели PYR 4–PYR 15 GGR.", ["pyr"]),
];
