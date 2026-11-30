import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { LeadForm } from "@/components/lead-form";
import { SITE_ORIGIN, fuelTitle, formatKw, formatSteam } from "@/data/catalog";
import { manufacturerBySlug } from "@/data/manufacturers";
import { findSeries } from "@/data/series-index";
import { modelById } from "@/data/model-catalog";

export const Route = createFileRoute("/modeli/$id")({
  loader: ({ params }) => {
    const model = modelById(params.id);
    if (!model) throw notFound();
    return model;
  },
  head: ({ loaderData }) => ({
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}/modeli/${loaderData?.id}/` }],
    meta: [
      {
        title: `${loaderData?.model ?? "Модель"} — ${loaderData?.brand ?? ""} | kotly.pro`,
        name: "description",
        content: `Характеристики модели ${loaderData?.model ?? ""} (${loaderData?.brand ?? ""}): серия ${loaderData?.series ?? ""}, мощность${loaderData?.power != null ? ` ${loaderData.power} кВт` : ""}, страна производства${loaderData?.productionCountry ? ` ${loaderData.productionCountry}` : " уточняется"}.`,
      },
    ],
  }),
  component: ModelPage,
});

function ModelPage() {
  const model = Route.useLoaderData();
  const maker = manufacturerBySlug(model.slug);
  const series = findSeries(model.seriesId);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <nav className="text-sm text-muted" aria-label="Хлебные крошки">
        <Link to="/" className="hover:text-ink">Главная</Link>
        <span> / </span>
        <Link to="/modeli/" search={{}} className="hover:text-ink">Модели</Link>
        <span> / </span>
        <Link to="/manufacturers/$slug" params={{ slug: model.slug }} className="hover:text-ink">{model.brand}</Link>
        <span> / </span>
        <span className="text-ink">{model.model}</span>
      </nav>

      <h1 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">{model.model}</h1>
      <p className="mt-2 text-sm text-muted">
        {model.brand} · серия {model.series} · {model.category}
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className="rounded-sm border border-line bg-surface p-5">
          {series?.image && (
            <img src={series.image} alt={model.model} className="mb-4 h-56 w-full rounded-sm object-cover" />
          )}
          <h2 className="text-lg font-bold">Характеристики</h2>
          <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            <div className="flex justify-between gap-4 border-b border-line pb-2">
              <dt className="text-muted">Мощность</dt>
              <dd>{model.power != null ? formatKw(model.power) : "—"}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-line pb-2">
              <dt className="text-muted">Паропроизводительность</dt>
              <dd>{model.steam != null ? formatSteam(model.steam) : "—"}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-line pb-2">
              <dt className="text-muted">Давление</dt>
              <dd>{model.pressure != null ? `${model.pressure} бар` : series?.pressureNote ?? "—"}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-line pb-2">
              <dt className="text-muted">Температура</dt>
              <dd>{model.tempMaxC != null ? `${model.tempMaxC} °C` : "—"}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-line pb-2">
              <dt className="text-muted">Топливо</dt>
              <dd>{series && series.fuels.length > 0 ? series.fuels.map((fuel) => fuelTitle(fuel)).join(", ") : "—"}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-line pb-2">
              <dt className="text-muted">Артикул</dt>
              <dd>{model.article ?? "—"}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-line pb-2">
              <dt className="text-muted">Страна производства</dt>
              <dd>{model.productionCountry || "уточняется"}</dd>
            </div>
          </dl>
          {series?.summary && <p className="mt-4 text-sm leading-relaxed text-muted">{series.summary}</p>}
          {series?.feature && <p className="mt-2 text-sm font-semibold">{series.feature}</p>}
        </section>

        <aside className="flex flex-col gap-4">
          <section className="rounded-sm border border-line bg-surface p-5">
            <h2 className="text-lg font-bold">Производитель</h2>
            <Link to="/manufacturers/$slug" params={{ slug: model.slug }} className="mt-2 inline-block font-semibold text-accent hover:underline">
              {model.brand}
            </Link>
            {maker && <p className="mt-1 text-sm text-muted">{maker.name}</p>}
            {maker && <p className="mt-1 text-xs text-muted">{maker.place}</p>}
            <Link to="/modeli/marki/$brand" params={{ brand: model.slug }} className="mt-3 inline-block text-sm text-accent hover:underline">
              Все модели {model.brand} →
            </Link>
          </section>
          <LeadForm
            context={{ intent: "request", seriesId: model.seriesId, sizeId: model.sizeId ?? undefined, categoryId: series?.categoryId }}
            submitLabel="Запросить КП"
          />
        </aside>
      </div>
    </main>
  );
}
