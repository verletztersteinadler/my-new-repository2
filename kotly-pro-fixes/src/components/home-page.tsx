import { useEffect, useMemo, useState } from "react";
import { Link, getRouteApi, useNavigate } from "@tanstack/react-router";
import { ManufacturerCard } from "@/components/manufacturer-card";
import { SolutionBuilder } from "@/components/solution-builder";
import { manufacturers, regions, lines, type RegionId } from "@/data/manufacturers";
import { foldSearch } from "@/data/model-catalog";
import { publishedCatalogs } from "@/data/series-index";

const routeApi = getRouteApi("/");

const openedSeries = new Set(publishedCatalogs.map((item) => item.slug));

/** Типы оборудования — единый список с блоком подбора живого сайта. */
const equipmentTypes: { id: string; label: string }[] = [
  { id: "all", label: "Все типы" },
  { id: "boiler", label: "Котлы" },
  { id: "water", label: "Водогрейные котлы" },
  { id: "steam", label: "Паровые котлы" },
  { id: "oil", label: "Термомасляные котлы" },
  { id: "air", label: "Воздухонагреватели" },
  { id: "block", label: "Котельные блоки" },
  { id: "burner", label: "Горелочное оборудование" },
  { id: "auto", label: "Автоматика и управление" },
];

const PAGE_SIZE = 30;

const typeFilterIds = new Set(equipmentTypes.filter((item) => item.id !== "all" && item.id !== "boiler").map((item) => item.id));

/** Типы подтверждённых серий производителя: отбор только по открытым сериям. */
const typesBySlug = new Map<string, Set<string>>();
{
  const makerLine = new Map(manufacturers.map((item) => [item.slug, item.line]));
  for (const catalog of publishedCatalogs) {
    const types = new Set<string>();
    const line = makerLine.get(catalog.slug);
    for (const series of catalog.series) {
      const categoryId = series.categoryId;
      if (categoryId === "water" || categoryId === "hw115" || categoryId === "hw170") types.add("water");
      else if (categoryId === "steam" || categoryId === "oil" || categoryId === "air" || categoryId === "block") types.add(categoryId);
      else if (categoryId === "auto") {
        if (line === "burner" || /орел/i.test(series.kind)) types.add("burner");
        if (/втоматика|Щит/i.test(series.kind)) types.add("auto");
      }
    }
    typesBySlug.set(catalog.slug, types);
  }
}

export function HomePage() {
  const search = routeApi.useSearch();
  const navigate = useNavigate({ from: "/" });
  const region = regions.some((item) => item.id === search.region) ? (search.region as RegionId) : undefined;
  const line = lines.some((item) => item.id === search.line) ? search.line : undefined;
  const q = (search.q ?? "").trim();

  const rows = useMemo(() => {
    const found = manufacturers.filter((item) => {
      if (region && item.region !== region) return false;
      if (line === "boiler" && item.line !== "boiler") return false;
      if (line && typeFilterIds.has(line) && !typesBySlug.get(item.slug)?.has(line)) return false;
      if (!q) return true;
      return foldSearch(`${item.title} ${item.name} ${item.place}`).includes(foldSearch(q));
    });
    return found.slice().sort((a, b) => Number(b.published) - Number(a.published) || a.title.localeCompare(b.title, "ru"));
  }, [q, region, line]);

  const [shown, setShown] = useState(PAGE_SIZE);
  useEffect(() => setShown(PAGE_SIZE), [q, region, line]);

  function patch(next: { q?: string; region?: string; line?: string }) {
    navigate({
      search: (prev) => {
        const merged = { ...prev, ...next };
        if (!merged.q) delete merged.q;
        if (!merged.region) delete merged.region;
        if (!merged.line) delete merged.line;
        return merged;
      },
      resetScroll: false,
      replace: true,
    });
  }

  return (
    <div className="min-h-dvh">
      <main>
        <section className="mx-auto max-w-6xl px-4 pt-8 sm:pt-12">
          <div className="relative min-h-[22rem] overflow-hidden rounded-[2rem] sm:min-h-[26rem]">
            <img src="/catalog/hero-boiler.jpg" alt="" className="absolute inset-0 h-full w-full object-cover object-[28%_center]" />
            <div className="relative flex min-h-[22rem] items-end sm:min-h-[26rem]">
              <div className="glass-plaque z-10 w-full rounded-none! rounded-b-[2rem]! px-5 py-5 sm:px-8 sm:py-7">
                <p className="relative z-10 text-xs font-semibold uppercase tracking-[0.14em] text-white/80">Независимый справочник</p>
                <h1 className="relative z-10 mt-3 font-display text-4xl leading-[0.88] font-extrabold tracking-[-0.04em] sm:text-6xl">
                  <span className="block text-white">Промышленные</span>
                  <span className="mt-1 block text-[#f0c4cc]">котлы</span>
                </h1>
                <div className="relative z-10 mt-5 flex flex-wrap gap-3">
                  <Link
                    to="/contact"
                    className="inline-flex h-12 items-center rounded-full bg-accent px-6 text-sm font-bold text-on-accent hover:bg-accent-hover"
                  >
                    Получить консультацию
                  </Link>
                  <Link
                    to="/"
                    hash="podbor"
                    className="inline-flex h-12 items-center rounded-full border border-white/50 px-6 text-sm font-bold text-white hover:bg-white/10"
                  >
                    Подобрать оборудование
                  </Link>
                </div>
              </div>
            </div>
          </div>
          <p className="mt-6 max-w-xl text-base text-muted">
            Открытые серии можно отфильтровать и запросить консультацию, подбор оборудования или готовое инженерное решение. Это не покупка и не сайт производителя.
          </p>
        </section>

        <SolutionBuilder />

        <div id="manufacturers" className="mx-auto mt-8 flex max-w-6xl flex-col gap-3 px-4">
          <input
              value={search.q ?? ""}
              onChange={(event) => patch({ q: event.target.value })}
              placeholder="Название — например, Теплофор или Bosch"
              aria-label="Поиск по производителю"
              className="h-12 w-full rounded-sm border border-line bg-surface px-5 text-sm"
            />
          <div className="flex flex-wrap items-center gap-2" aria-label="Примеры запросов">
            <span className="text-xs text-muted">Например:</span>
            {["Теплофор", "Bosch"].map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => patch({ q: example })}
                className="h-8 rounded-full bg-chip px-3 text-xs text-ink hover:bg-accent hover:text-on-accent"
              >
                {example}
              </button>
            ))}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Тип оборудования">
            {equipmentTypes.map((item) => {
              const active = (item.id === "all" && !line) || item.id === line;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  className={
                    active
                      ? "h-10 shrink-0 rounded-sm bg-accent px-4 text-sm font-semibold text-on-accent"
                      : "h-10 shrink-0 rounded-sm bg-chip px-4 text-sm text-ink"
                  }
                  onClick={() => patch({ line: item.id === "all" ? undefined : item.id })}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Регион">
            {regions.map((item) => {
              const active = (item.id === "all" && !region) || item.id === region;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  className={
                    active
                      ? "h-10 shrink-0 rounded-sm bg-accent px-4 text-sm font-semibold text-on-accent"
                      : "h-10 shrink-0 rounded-sm bg-chip px-4 text-sm text-ink"
                  }
                  onClick={() => patch({ region: item.id === "all" ? undefined : item.id })}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {rows.length === 0 ? (
          <p className="mx-auto mt-6 max-w-6xl border border-line bg-surface px-4 py-8 text-center text-sm text-muted">
            По запросу никого нет. Сбросьте регион или измените фразу.
          </p>
        ) : (
          <ul className="mx-auto mt-4 grid max-w-6xl gap-3 px-4 sm:grid-cols-2 lg:grid-cols-3">
            {rows.slice(0, shown).map((item) => (
              <ManufacturerCard key={item.slug} item={item} hasSeries={openedSeries.has(item.slug)} />
            ))}
          </ul>
        )}
        {rows.length > shown ? (
          <div className="mx-auto mt-6 max-w-6xl px-4">
            <p className="text-sm text-muted" role="status">
              Показано {Math.min(shown, rows.length)} из {rows.length}
            </p>
            <button
              type="button"
              className="mt-3 flex h-12 w-full items-center justify-center rounded-sm bg-accent px-6 text-base font-semibold text-on-accent hover:bg-accent-hover sm:w-auto sm:min-w-72"
              onClick={() => setShown((value) => value + PAGE_SIZE)}
            >
              Ещё
            </button>
          </div>
        ) : null}

        <footer className="mx-auto mt-12 max-w-6xl px-4 py-8 text-xs leading-relaxed text-muted">
          <p>
            Котлы.pro — независимый справочник. Названия производителей приведены для идентификации оборудования. Сведения о владельце и обработке данных — в правовом разделе.
          </p>
          <p className="mt-3 flex flex-wrap gap-4">
            <Link to="/politika" className="underline">
              Политика
            </Link>
            <Link to="/soglasie" className="underline">
              Согласие
            </Link>
          </p>
        </footer>
      </main>
    </div>
  );
}
