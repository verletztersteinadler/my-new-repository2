import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SITE_ORIGIN } from "@/data/catalog";
import { manufacturerBySlug } from "@/data/manufacturers";
import { modelsByBrand } from "@/data/model-catalog";

export type BrandModelsSearch = {
  page?: string;
};

const PAGE_SIZE = 30;

export const Route = createFileRoute("/modeli/marki/$brand")({
  validateSearch: (search: Record<string, unknown>): BrandModelsSearch => ({
    page: typeof search.page === "string" ? search.page.slice(0, 6) : undefined,
  }),
  loader: ({ params }) => {
    const maker = manufacturerBySlug(params.brand);
    if (!maker) throw notFound();
    return { maker, rows: modelsByBrand(params.brand) };
  },
  head: ({ loaderData, params }) => ({
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}/modeli/marki/${params.brand}/` }],
    meta: [
      {
        title: `Модели ${loaderData?.maker.title ?? params.brand} — каталог котлов | kotly.pro`,
        name: "description",
        content: `Все модели и типоразмеры оборудования ${loaderData?.maker.title ?? params.brand}: ${loaderData?.rows.length ?? 0} позиций.`,
      },
    ],
  }),
  component: BrandModelsPage,
});

function BrandModelsPage() {
  const { maker, rows } = Route.useLoaderData();
  const search = Route.useSearch();
  const page = Math.max(1, Number(search.page) || 1);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const shown = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <nav className="text-sm text-muted" aria-label="Хлебные крошки">
        <Link to="/" className="hover:text-ink">Главная</Link>
        <span> / </span>
        <Link to="/modeli/" search={{}} className="hover:text-ink">Модели</Link>
        <span> / </span>
        <span className="text-ink">{maker.title}</span>
      </nav>

      <h1 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
        Модели {maker.title}
      </h1>
      <p className="mt-2 text-sm text-muted">
        {rows.length} моделей · <Link to="/manufacturers/$slug" params={{ slug: maker.slug }} className="text-accent hover:underline">страница производителя</Link>
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((row) => (
          <Link
            key={row.id}
            to="/modeli/$id"
            params={{ id: row.id }}
            className="rounded-sm border border-line bg-surface p-4 transition hover:border-accent"
          >
            <div className="text-xs font-semibold uppercase tracking-wide text-muted">{row.category}</div>
            <h2 className="mt-1 text-lg font-bold">{row.model}</h2>
            <p className="text-sm text-muted">{row.series}</p>
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
              {row.power != null && <span className="rounded-sm bg-chip px-2 py-1">{row.power.toLocaleString("ru-RU")} кВт</span>}
              {row.steam != null && <span className="rounded-sm bg-chip px-2 py-1">{row.steam.toLocaleString("ru-RU")} кг/ч</span>}
              {row.article && <span className="rounded-sm bg-chip px-2 py-1">Артикул {row.article}</span>}
            </div>
          </Link>
        ))}
      </div>

      {pages > 1 && (
        <nav className="mt-6 flex flex-wrap gap-2" aria-label="Страницы моделей производителя">
          {Array.from({ length: pages }, (_, index) => index + 1).map((item) => (
            <Link
              key={item}
              to="/modeli/marki/$brand"
              params={{ brand: maker.slug }}
              search={{ page: item === 1 ? undefined : String(item) }}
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
