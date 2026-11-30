import { createFileRoute, Link } from "@tanstack/react-router";
import { SITE_ORIGIN } from "@/data/catalog";
import { countriesWithBrands } from "@/data/model-catalog";

export const Route = createFileRoute("/strany/")({
  head: () => ({
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}/strany/` }],
    meta: [
      {
        title: "Оборудование по странам производства — kotly.pro",
        name: "description",
        content: "Каталог производителей промышленного котельного оборудования по странам: Россия, СНГ, Европа, США и другие.",
      },
    ],
  }),
  component: CountriesPage,
});

function CountriesPage() {
  const countries = countriesWithBrands();
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">Оборудование по странам производства</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Страна производства указывается по данным завода-изготовителя. Если страна не подтверждена, бренд попадает в раздел «Страна уточняется».
      </p>
      <ul className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {countries.map((item) => (
          <li key={item.code}>
            <Link
              to="/strany/$cc"
              params={{ cc: item.code }}
              className="flex items-center justify-between rounded-sm border border-line bg-surface px-4 py-3 text-sm transition hover:border-accent"
            >
              <span className="font-semibold">{item.name}</span>
              <span className="text-muted">{item.count}</span>
            </Link>
          </li>
        ))}
        <li>
          <Link
            to="/modeli/"
            search={{ country: "unknown" }}
            className="flex items-center justify-between rounded-sm border border-line bg-surface px-4 py-3 text-sm transition hover:border-accent"
          >
            <span className="font-semibold">Страна уточняется</span>
            <span className="text-muted">→</span>
          </Link>
        </li>
      </ul>
    </main>
  );
}
