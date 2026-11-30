import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SITE_ORIGIN } from "@/data/catalog";
import { brandNav, modelRows, type ModelRow } from "@/data/model-catalog";
import { manufacturers, type Manufacturer } from "@/data/manufacturers";
import { publishedCatalogs } from "@/data/series-index";
import { ManufacturerCard } from "@/components/manufacturer-card";

export type ModelsSearch = {
  q?: string;
  cat?: string;
  brand?: string;
  country?: string;
  maxPower?: string;
  page?: string;
};

function read(value: unknown, max = 80) {
  if (typeof value !== "string") return undefined;
  const text = value.trim().slice(0, max);
  return text || undefined;
}

const PAGE_SIZE = 30;

const openedSeries = new Set(publishedCatalogs.map((item) => item.slug));
const makerBySlug = new Map(manufacturers.map((item) => [item.slug, item]));

const CATEGORY_LABELS: Record<string, string> = {
  water: "Водогрейные",
  air: "Воздухонагреватели",
};

function categoryLabel(category: string) {
  return CATEGORY_LABELS[category] ?? category;
}

export const Route = createFileRoute("/modeli/")({
  validateSearch: (search: Record<string, unknown>): ModelsSearch => ({
    q: read(search.q),
    cat: read(search.cat, 40),
    brand: read(search.brand, 60),
    country: read(search.country, 12),
    maxPower: read(search.maxPower, 12),
    page: read(search.page, 6),
  }),
  head: () => ({
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}/modeli/` }],
    meta: [
      {
        title: "Каталог оборудования по производителям — kotly.pro",
        name: "description",
        content:
          "Вкладки фильтруют тип оборудования, в выдаче — карточки производителей котлов, горелок и воздухонагревателей (как на главной). Поиск по модели открывает карточки моделей: мощность, давление, температура, топливо и страна производства.",
      },
    ],
  }),
  component: ModelsPage,
});

function matches(row: ModelRow, q: string, cat: string, brand: string, country: string, maxPower: number) {
  if (cat && row.category !== cat) return false;
  if (brand && row.slug !== brand) return false;
  if (country) {
    if (country === "unknown") {
      if (row.productionCountryCode) return false;
    } else if (row.productionCountryCode !== country) return false;
  }
  if (maxPower && !(row.power != null && row.power <= maxPower)) return false;
  if (q) {
    const hay = `${row.model} ${row.brand} ${row.manufacturer} ${row.series} ${row.article ?? ""} ${row.productionCountry}`
      .toLocaleLowerCase("ru")
      .replace(/ё/g, "е");
    if (!hay.includes(q.toLocaleLowerCase("ru").replace(/ё/g, "е"))) return false;
  }
  return true;
}

function ModelsPage() {
  const search = Route.useSearch();
  const [q, setQ] = useState(search.q ?? "");
  const [cat, setCat] = useState(search.cat ?? "");
  const [brand, setBrand] = useState(search.brand ?? "");
  const [country, setCountry] = useState(search.country ?? "");
  const [maxPower, setMaxPower] = useState(search.maxPower ?? "");

  const rows = useMemo(() => modelRows(), []);
  const categories = useMemo(() => [...new Set(rows.map((row) => row.category))].sort((a, b) => a.localeCompare(b, "ru")), [rows]);
  const brands = useMemo(() => brandNav(), []);
  const countries = useMemo(() => {
    const counts = new Map<string, number>();
    for (const row of rows) {
      const code = row.productionCountryCode ?? "unknown";
      counts.set(code, (counts.get(code) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([code]) => code);
  }, [rows]);

  const filtered = useMemo(() => {
    const power = Number(maxPower) || 0;
    return rows.filter((row) => matches(row, q.trim(), cat, brand, country, power));
  }, [rows, q, cat, brand, country, maxPower]);

  /** Производители, у которых есть подходящие модели, — как на стартовой странице. */
  const makers = useMemo(() => {
    const bySlug = new Map<string, Manufacturer>();
    for (const row of filtered) {
      const maker = makerBySlug.get(row.slug);
      if (maker && !bySlug.has(row.slug)) bySlug.set(row.slug, maker);
    }
    return [...bySlug.values()].sort(
      (a, b) => Number(b.published) - Number(a.published) || a.title.localeCompare(b.title, "ru"),
    );
  }, [filtered]);

  const searching = q.trim().length > 0;
  const [makerShown, setMakerShown] = useState(PAGE_SIZE);
  useEffect(() => setMakerShown(PAGE_SIZE), [filtered]);
  const visibleMakers = makers.slice(0, makerShown);
  const page = Math.max(1, Number(search.page) || 1);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const shown = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">Модели оборудования</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Вкладки фильтруют тип оборудования — в выдаче карточки производителей, как на главной. Введите модель в поиске —
        откроются карточки отдельных моделей: мощность, давление, температура, топливо и страна производства.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input
          value={q}
          onChange={(event) => setQ(event.target.value)}
          placeholder="Модель, бренд, серия или артикул"
          aria-label="Поиск модели"
          className="h-11 rounded-sm border border-line bg-surface px-4 text-sm"
        />
        <select value={brand} onChange={(event) => setBrand(event.target.value)} aria-label="Производитель" className="h-11 rounded-sm border border-line bg-surface px-3 text-sm">
          <option value="">Все производители</option>
          {brands.map((item) => (
            <option key={item.slug} value={item.slug}>{item.title}</option>
          ))}
        </select>
        <select value={country} onChange={(event) => setCountry(event.target.value)} aria-label="Страна производства" className="h-11 rounded-sm border border-line bg-surface px-3 text-sm">
          <option value="">Все страны</option>
          {countries.map((code) => (
            <option key={code} value={code}>{code === "unknown" ? "Страна уточняется" : code.toUpperCase()}</option>
          ))}
        </select>
        <input
          value={maxPower}
          onChange={(event) => setMaxPower(event.target.value.replace(/[^0-9]/g, ""))}
          placeholder="до кВт"
          aria-label="Максимальная мощность, кВт"
          inputMode="numeric"
          className="h-11 rounded-sm border border-line bg-surface px-3 text-sm"
        />
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Тип оборудования">
        <button
          type="button"
          aria-pressed={!cat}
          className={
            !cat
              ? "h-10 shrink-0 rounded-sm bg-accent px-4 text-sm font-semibold text-on-accent"
              : "h-10 shrink-0 rounded-sm bg-chip px-4 text-sm text-ink"
          }
          onClick={() => setCat("")}
        >
          Все
        </button>
        {categories.map((item) => {
          const active = cat === item;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              className={
                active
                  ? "h-10 shrink-0 rounded-sm bg-accent px-4 text-sm font-semibold text-on-accent"
                  : "h-10 shrink-0 rounded-sm bg-chip px-4 text-sm text-ink"
              }
              onClick={() => setCat(active ? "" : item)}
            >
              {categoryLabel(item)}
            </button>
          );
        })}
      </div>

      <p className="mt-4 text-sm text-muted" role="status">
        Найдено моделей: {filtered.length} · производителей: {makers.length}
        {searching ? ` · показано ${shown.length} из ${filtered.length}` : ""}
      </p>

      {searching ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((row) => (
            <Link
              key={row.id}
              to="/modeli/$id"
              params={{ id: row.id }}
              className="rounded-sm border border-line bg-surface p-4 transition hover:border-accent"
            >
              <div className="text-xs font-semibold uppercase tracking-wide text-muted">
                {categoryLabel(row.category)} · {row.brand}
              </div>
              <h2 className="mt-1 text-lg font-bold">{row.model}</h2>
              <p className="text-sm text-muted">{row.series}</p>
              <p className="mt-1 text-xs text-muted">{row.productionCountry || "Страна производства уточняется"}</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                {row.power != null && <span className="rounded-sm bg-chip px-2 py-1">{row.power.toLocaleString("ru-RU")} кВт</span>}
                {row.steam != null && <span className="rounded-sm bg-chip px-2 py-1">{row.steam.toLocaleString("ru-RU")} кг/ч</span>}
                {row.article && <span className="rounded-sm bg-chip px-2 py-1">Артикул {row.article}</span>}
                {row.pressure != null && <span className="rounded-sm bg-chip px-2 py-1">{row.pressure} бар</span>}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleMakers.map((item) => (
            <ManufacturerCard key={item.slug} item={item} hasSeries={openedSeries.has(item.slug)} />
          ))}
        </ul>
      )}
      {!searching && makers.length > makerShown ? (
        <div className="mt-6">
          <p className="text-sm text-muted" role="status">
            Показано {Math.min(makerShown, makers.length)} из {makers.length} производителей
          </p>
          <button
            type="button"
            className="mt-3 flex h-12 w-full items-center justify-center rounded-sm bg-accent px-6 text-base font-semibold text-on-accent hover:bg-accent-hover sm:w-auto sm:min-w-72"
            onClick={() => setMakerShown((value) => value + PAGE_SIZE)}
          >
            Ещё
          </button>
        </div>
      ) : null}

      {filtered.length === 0 && (
        <p className="mt-6 rounded-sm border border-line bg-chip p-4 text-sm text-muted">
          По выбранным фильтрам производители не найдены. Измените запрос.
        </p>
      )}

      {searching && pages > 1 && (
        <nav className="mt-6 flex flex-wrap gap-2" aria-label="Страницы каталога моделей">
          {Array.from({ length: pages }, (_, index) => index + 1).map((item) => (
            <Link
              key={item}
              to="/modeli/"
              search={(prev) => ({ ...prev, page: item === 1 ? undefined : String(item) })}
              className={
                item === page
                  ? "rounded-sm bg-accent px-3 py-2 text-sm font-semibold text-on-accent"
                  : "rounded-sm bg-chip px-3 py-2 text-sm text-ink"
              }
            >
              {item}
            </Link>
          ))}
        </nav>
      )}
    </main>
  );
}
