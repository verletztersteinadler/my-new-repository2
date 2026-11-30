import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SITE_ORIGIN } from "@/data/catalog";
import { COUNTRY_NAMES, brandsByCountry, countriesWithBrands } from "@/data/model-catalog";

const KNOWN = new Set(countriesWithBrands().map((item) => item.code));

export const Route = createFileRoute("/strany/$cc")({
  loader: ({ params }) => {
    const cc = params.cc.toLowerCase();
    if (!KNOWN.has(cc)) throw notFound();
    return { cc, brands: brandsByCountry(cc) };
  },
  head: ({ loaderData, params }) => ({
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}/strany/${params.cc}/` }],
    meta: [
      {
        title: `Котлы и оборудование из страны: ${COUNTRY_NAMES[loaderData?.cc ?? ""] ?? params.cc.toUpperCase()} — kotly.pro`,
        name: "description",
        content: `Производители промышленного котельного оборудования (${loaderData?.brands.length ?? 0}): страна производства ${COUNTRY_NAMES[loaderData?.cc ?? ""] ?? params.cc.toUpperCase()}.`,
      },
    ],
  }),
  component: CountryPage,
});

function CountryPage() {
  const { cc, brands } = Route.useLoaderData();
  const name = COUNTRY_NAMES[cc] ?? cc.toUpperCase();
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <nav className="text-sm text-muted" aria-label="Хлебные крошки">
        <Link to="/" className="hover:text-ink">Главная</Link>
        <span> / </span>
        <Link to="/strany/" className="hover:text-ink">Страны</Link>
        <span> / </span>
        <span className="text-ink">{name}</span>
      </nav>

      <h1 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
        Оборудование из страны «{name}»
      </h1>
      <p className="mt-2 text-sm text-muted">
        Производителей: {brands.length}. Перейти к <Link to="/modeli/" search={{ country: cc }} className="text-accent hover:underline">моделям этой страны</Link>.
      </p>

      <ul className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {brands.map((item) => (
          <li key={item.slug}>
            <Link
              to="/manufacturers/$slug"
              params={{ slug: item.slug }}
              className="block rounded-sm border border-line bg-surface px-4 py-3 text-sm font-semibold transition hover:border-accent"
            >
              {item.title}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
