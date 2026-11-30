import { useEffect, useMemo, useState } from "react";
import { Link, getRouteApi, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Calculator, Clock3, Headset, Settings2, ShieldCheck } from "lucide-react";
import { ManufacturerCard } from "@/components/manufacturer-card";
import { SolutionBuilder } from "@/components/solution-builder";
import { manufacturers, regions, lines, type RegionId } from "@/data/manufacturers";
import { foldSearch, countryCodesOf, countriesWithBrands } from "@/data/model-catalog";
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
  const country = (search.country ?? "").trim().toLowerCase() || undefined;
  const countryList = useMemo(() => countriesWithBrands().slice().sort((a, b) => a.name.localeCompare(b.name, "ru")), []);
  const line = lines.some((item) => item.id === search.line) ? search.line : undefined;
  const q = (search.q ?? "").trim();

  const rows = useMemo(() => {
    const found = manufacturers.filter((item) => {
      if (region && item.region !== region) return false;
      if (country && !countryCodesOf(item).includes(country)) return false;
      if (line === "boiler" && item.line !== "boiler") return false;
      if (line && typeFilterIds.has(line) && !typesBySlug.get(item.slug)?.has(line)) return false;
      if (!q) return true;
      return foldSearch(`${item.title} ${item.name} ${item.place}`).includes(foldSearch(q));
    });
    return found.slice().sort((a, b) => Number(b.published) - Number(a.published) || a.title.localeCompare(b.title, "ru"));
  }, [q, region, country, line]);

  const [shown, setShown] = useState(PAGE_SIZE);
  useEffect(() => setShown(PAGE_SIZE), [q, region, country, line]);

  function patch(next: { q?: string; region?: string; country?: string; line?: string }) {
    navigate({
      search: (prev) => {
        const merged = { ...prev, ...next };
        if (!merged.q) delete merged.q;
        if (!merged.region) delete merged.region;
        if (!merged.country) delete merged.country;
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
        <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-[#0b1520] text-white">
          <img
            src="/catalog/hero-boiler.jpg"
            alt="Промышленный котёл с трубопроводами и арматурой"
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover object-[58%_center] grayscale contrast-[1.08] lg:object-[center_45%]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#0b1520]/55 lg:bg-[linear-gradient(90deg,#0b1520_0%,rgba(11,21,32,.96)_30%,rgba(11,21,32,.75)_49%,rgba(11,21,32,.16)_78%,rgba(11,21,32,.1)_100%)]"
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#0b1520] to-transparent" />
          <div className="relative mx-auto flex min-h-[40rem] max-w-[1536px] flex-col justify-between px-4 pt-16 pb-10 sm:min-h-[44rem] sm:px-8 lg:min-h-[min(52rem,calc(100svh-5rem))] lg:px-10 lg:pt-20 lg:pb-12 xl:px-16">
            <div className="max-w-[48rem]">
              <p className="flex items-center gap-3 text-[0.7rem] font-bold tracking-[0.13em] text-white/90 uppercase sm:text-xs lg:text-sm">
                <span aria-hidden="true" className="h-1 w-9 shrink-0 rounded-full bg-[#d3123b] sm:w-12" />
                Промышленные котельные решения
              </p>
              <h1
                id="hero-title"
                className="mt-7 max-w-3xl font-display text-[clamp(2rem,5vw,3.25rem)] leading-[1.12] font-extrabold tracking-[-0.045em] text-balance sm:mt-9 lg:text-[clamp(2.65rem,3.7vw,4.25rem)]"
              >
                Котлы и котельные для промышленности и инфраструктуры
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg lg:mt-8 lg:text-xl">
                Подбор оборудования, инженерные расчёты и технические решения под вашу задачу.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:flex-wrap">
                <Link
                  to="/"
                  hash="podbor"
                  className="inline-flex min-h-13 items-center justify-center gap-3 rounded-2xl bg-[#d3123b] px-6 py-3 text-center text-base font-extrabold text-white shadow-lg shadow-black/25 transition-colors hover:bg-[#a80f30]"
                >
                  Подобрать решение <ArrowRight className="size-5" aria-hidden="true" />
                </Link>
                <Link
                  to="/kotelnaya"
                  className="inline-flex min-h-13 items-center justify-center gap-3 rounded-2xl border-2 border-white/85 bg-[#0b1520]/35 px-6 py-3 text-center text-base font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/15"
                >
                  <Calculator className="size-5" aria-hidden="true" /> Инженерный расчёт
                </Link>
              </div>
            </div>
            <div className="mt-16 grid grid-cols-2 gap-x-5 gap-y-8 border-t border-white/15 pt-8 sm:grid-cols-4 lg:mt-20 lg:gap-0 lg:border-t-0 lg:pt-0">
              {[
                { icon: Settings2, label: "Инженерный подбор", first: true },
                { icon: Clock3, label: "Быстрая реализация" },
                { icon: ShieldCheck, label: "Надёжная эксплуатация" },
                { icon: Headset, label: "Комплексная поддержка" },
              ].map((f) => (
                <div
                  key={f.label}
                  className={`min-w-0 lg:flex lg:items-center lg:gap-5 lg:px-8 ${f.first ? "lg:pl-0" : "lg:border-l lg:border-white/20"}`}
                >
                  <f.icon className="mb-3 size-8 shrink-0 text-[#d3123b] sm:size-10 lg:mb-0 lg:size-11" aria-hidden="true" />
                  <p className="max-w-[12rem] text-sm leading-snug font-bold text-white sm:text-base lg:text-lg">{f.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <SolutionBuilder />

        <div id="manufacturers" className="mx-auto mt-8 flex max-w-6xl flex-col gap-3 px-4">
          <input
              value={search.q ?? ""}
              onChange={(event) => patch({ q: event.target.value })}
              placeholder="Найти производителя: название, серия или модель"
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
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="factory-country" className="text-sm text-muted">
              Страна производства
            </label>
            <select
              id="factory-country"
              value={country ?? "all"}
              onChange={(event) => patch({ country: event.target.value === "all" ? undefined : event.target.value })}
              className="h-10 rounded-sm border border-line bg-surface px-3 text-sm"
            >
              <option value="all">Все страны</option>
              {countryList.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.name} · {item.count}
                </option>
              ))}
            </select>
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
