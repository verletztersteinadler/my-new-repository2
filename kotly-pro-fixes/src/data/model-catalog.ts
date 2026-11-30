import { categoryById, norm, type Series } from "@/data/catalog";

/** Транслитерация кириллицы в латиницу для поиска: «теплофор» находит TEPLOFOR, «kompas» — КОМПАС. */
const TO_LATIN: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ж: "zh", з: "z", и: "i", й: "y",
  к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u",
  ф: "f", х: "h", ц: "c", ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
};

export function foldSearch(value: string): string {
  return norm(value).replace(/[а-я]/g, (ch) => TO_LATIN[ch] ?? ch);
}
import { manufacturers, type Manufacturer, type RegionId } from "@/data/manufacturers";
import { publishedCatalogs } from "@/data/series-index";

export type ModelRow = {
  id: string;
  url: string;
  category: string;
  brand: string;
  manufacturer: string;
  model: string;
  series: string;
  seriesId: string;
  sizeId: string | null;
  article: string | null;
  power: number | null;
  steam: number | null;
  pressure: number | null;
  tempMaxC: number | null;
  productionCountry: string;
  productionCountryCode: string | null;
  slug: string;
};

export type CategoryIndexEntry = {
  title: string;
  url: string;
  type: string;
  productionCountryCodes: string[];
};

const PLACE_TO_CODE: Record<string, string> = {
  "Россия": "ru",
  "Беларусь": "by",
  "Казахстан": "kz",
  "Узбекистан": "uz",
  "Туркменистан": "tm",
  "Армения": "am",
  "Азербайджан": "az",
  "Грузия": "ge",
  "Молдова": "md",
  "Украина": "ua",
  "Турция": "tr",
  "Бельгия": "be",
  "Германия": "de",
  "Италия": "it",
  "Польша": "pl",
  "Чехия": "cz",
  "Словакия": "sk",
  "Франция": "fr",
  "Нидерланды": "nl",
  "США": "us",
  "Китай": "cn",
  "Япония": "jp",
  "Индия": "in",
  "Испания": "es",
  "Австрия": "at",
  "Финляндия": "fi",
  "Швеция": "se",
  "Норвегия": "no",
  "Дания": "dk",
  "Великобритания": "gb",
  "Ирландия": "ie",
  "Венгрия": "hu",
  "Румыния": "ro",
  "Сербия": "rs",
  "Хорватия": "hr",
  "Швейцария": "ch",
  "Греция": "gr",
  "Мексика": "mx",
  "Канада": "ca",
  "ОАЭ": "ae",
  "ЮАР": "za",
  "Кувейт": "kw",
  "Таиланд": "th",
  "Уругвай": "uy",
  "Латвия": "lv",
  "Литва": "lt",
  "Эстония": "ee",
  "Вьетнам": "vn",
  "Корея": "kr",
  "Босния и Герцеговина": "ba",
};

const REGION_FALLBACK: Record<RegionId, string[]> = {
  ru: ["ru"],
  cis: ["by", "kz", "uz"],
  tr: ["tr"],
  eu: ["de"],
  us: ["us"],
  other: [],
};

export function countryCodesOf(maker: Manufacturer): string[] {
  const fromPlace = PLACE_TO_CODE[maker.place.trim()];
  if (fromPlace) return [fromPlace];
  const fallback = REGION_FALLBACK[maker.region] ?? [];
  return fallback;
}

export function hash10(text: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0").slice(0, 2);
}

function pressureBar(note: string | null): number | null {
  if (!note) return null;
  const match = note.match(/(\d+(?:[.,]\d+)?)\s*бар/);
  if (!match) return null;
  const value = Number(match[1].replace(",", "."));
  return Number.isFinite(value) ? value : null;
}

function rowsForSeries(slug: string, brand: string, manufacturer: string, codes: string[], series: Series): ModelRow[] {
  const category = categoryById(series.categoryId)?.title ?? series.categoryId;
  const country = codes[0] ?? null;
  const countryName = codes.length ? codes[0] : "";
  const base = {
    category,
    brand,
    manufacturer,
    series: series.name,
    seriesId: series.id,
    pressure: pressureBar(series.pressureNote),
    tempMaxC: series.tempMaxC,
    productionCountry: countryName,
    productionCountryCode: country,
    slug,
  };
  if (series.sizes.length > 0) {
    return series.sizes.map((size) => ({
      ...base,
      id: hash10(`${slug}|${series.id}|${size.id}`),
      url: `/modeli/${hash10(`${slug}|${series.id}|${size.id}`)}/`,
      model: size.name,
      sizeId: size.id,
      article: size.id,
      power: size.powerKw,
      steam: size.steamKgH,
    }));
  }
  const id = hash10(`${slug}|${series.id}|series`);
  return [
    {
      ...base,
      id,
      url: `/modeli/${id}/`,
      model: series.name,
      sizeId: null,
      article: null,
      power: series.powerMaxKw,
      steam: series.steamMaxKgH,
    },
  ];
}

let cache: ModelRow[] | null = null;

export function modelRows(): ModelRow[] {
  if (cache) return cache;
  const rows: ModelRow[] = [];
  const makerBySlug = new Map(manufacturers.map((item) => [item.slug, item]));
  for (const catalog of publishedCatalogs) {
    const maker = makerBySlug.get(catalog.slug);
    if (!maker || !maker.published) continue;
    const codes = countryCodesOf(maker);
    for (const series of catalog.series) {
      rows.push(...rowsForSeries(catalog.slug, catalog.title, maker.name || catalog.title, codes, series));
    }
  }
  cache = rows;
  return rows;
}

export function modelById(id: string): ModelRow | undefined {
  return modelRows().find((row) => row.id === id);
}

export function modelsByBrand(slug: string): ModelRow[] {
  return modelRows().filter((row) => row.slug === slug);
}

export type ModelSearchEntry = {
  model: string;
  brand: string;
  manufacturer: string;
  series: string;
  article: string | null;
  power: number | null;
  url: string;
  productionCountry: string;
};

export function modelSearchIndex(): ModelSearchEntry[] {
  const seen = new Set<string>();
  const out: ModelSearchEntry[] = [];
  for (const row of modelRows()) {
    const key = `${norm(row.model)}|${norm(row.brand)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      model: row.model,
      brand: row.brand,
      manufacturer: row.manufacturer,
      series: row.series,
      article: row.article,
      power: row.power,
      url: row.url,
      productionCountry: row.productionCountry,
    });
  }
  return out;
}

export function categoryIndex(): CategoryIndexEntry[] {
  const lineLabel: Record<string, string> = { boiler: "Котлы", burner: "Горелки", air: "Воздух" };
  return manufacturers
    .filter((item) => item.published)
    .map((item) => ({
      title: item.title,
      url: `/${item.slug}`,
      type: lineLabel[item.line] ?? "Котлы",
      productionCountryCodes: countryCodesOf(item),
    }))
    .sort((a, b) => a.title.localeCompare(b.title, "ru"));
}

export function brandNav(): { slug: string; title: string; models: number }[] {
  const counts = new Map<string, number>();
  for (const row of modelRows()) counts.set(row.slug, (counts.get(row.slug) ?? 0) + 1);
  return manufacturers
    .filter((item) => item.published && (counts.get(item.slug) ?? 0) > 0)
    .map((item) => ({ slug: item.slug, title: item.title, models: counts.get(item.slug) ?? 0 }))
    .sort((a, b) => a.title.localeCompare(b.title, "ru"));
}

export const COUNTRY_NAMES: Record<string, string> = {
  at: "Австрия", by: "Беларусь", ba: "Босния и Герцеговина", gb: "Великобритания", hu: "Венгрия",
  de: "Германия", dk: "Дания", ie: "Ирландия", es: "Испания", it: "Италия", kz: "Казахстан", cn: "Китай",
  kg: "Киргизия", lt: "Литва", nl: "Нидерланды", no: "Норвегия", pl: "Польша", pt: "Португалия", ru: "Россия",
  ro: "Румыния", us: "США", rs: "Сербия", sk: "Словакия", tr: "Турция", uz: "Узбекистан", fi: "Финляндия",
  fr: "Франция", hr: "Хорватия", cz: "Чехия", ch: "Швейцария", se: "Швеция", jp: "Япония", be: "Бельгия",
  in: "Индия", za: "ЮАР", ae: "ОАЭ", ca: "Канада", lv: "Латвия", mx: "Мексика", th: "Таиланд", uy: "Уругвай",
  gr: "Греция", kw: "Кувейт", ua: "Украина", tm: "Туркменистан", am: "Армения", az: "Азербайджан", ge: "Грузия", md: "Молдова",
};

export function countriesWithBrands(): { code: string; name: string; count: number; slugs: string[] }[] {
  const byCode = new Map<string, { count: number; slugs: Set<string> }>();
  for (const entry of categoryIndex()) {
    for (const code of entry.productionCountryCodes) {
      const slot = byCode.get(code) ?? { count: 0, slugs: new Set<string>() };
      slot.count += 1;
      slot.slugs.add(entry.url.slice(1));
      byCode.set(code, slot);
    }
  }
  return [...byCode.entries()]
    .map(([code, slot]) => ({
      code,
      name: COUNTRY_NAMES[code] ?? code.toUpperCase(),
      count: slot.count,
      slugs: [...slot.slugs].sort(),
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "ru"));
}

export function brandsByCountry(code: string): { slug: string; title: string }[] {
  return categoryIndex()
    .filter((entry) => entry.productionCountryCodes.includes(code))
    .map((entry) => ({ slug: entry.url.slice(1), title: entry.title }));
}

export function searchModels(query: string, limit = 8): ModelSearchEntry[] {
  const q = foldSearch(query);
  if (!q) return [];
  return modelSearchIndex()
    .filter((entry) => foldSearch([entry.model, entry.brand, entry.manufacturer, entry.series, entry.article, entry.productionCountry].filter(Boolean).join(" ")).includes(q))
    .slice(0, limit);
}

export function searchManufacturers(query: string, limit = 8): Manufacturer[] {
  const q = foldSearch(query);
  if (!q) return [];
  return manufacturers
    .filter((item) => foldSearch(`${item.title} ${item.name} ${item.place}`).includes(q))
    .sort((a, b) => Number(b.published) - Number(a.published) || a.title.localeCompare(b.title, "ru"))
    .slice(0, limit);
}
