import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SITE_ORIGIN } from "@/data/catalog";
import { manufacturers } from "@/data/manufacturers";
import { norm } from "@/data/catalog";

export const Route = createFileRoute("/manufacturers-catalog")({
  head: () => ({
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}/manufacturers-catalog/` }],
    meta: [
      {
        title: "Каталог производителей котельного оборудования — kotly.pro",
        name: "description",
        content: "Полный алфавитный список производителей промышленных котлов, горелок и воздухонагревателей в каталоге kotly.pro.",
      },
    ],
  }),
  component: ManufacturersCatalogPage,
});

function ManufacturersCatalogPage() {
  const [q, setQ] = useState("");
  const rows = useMemo(() => {
    const needle = norm(q);
    const list = manufacturers
      .filter((item) => item.published)
      .filter((item) => !needle || norm(`${item.title} ${item.name} ${item.place}`).includes(needle))
      .sort((a, b) => a.title.localeCompare(b.title, "ru"));
    return list;
  }, [q]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">Производители оборудования</h1>
      <p className="mt-2 text-sm text-muted">Найдите производителя по названию на русском или английском языке.</p>
      <input
        value={q}
        onChange={(event) => setQ(event.target.value)}
        placeholder="Название"
        aria-label="Поиск по производителю"
        className="mt-4 h-11 w-full max-w-md rounded-sm border border-line bg-surface px-4 text-sm"
      />
      <p className="mt-3 text-sm text-muted" role="status">Найдено производителей: {rows.length}</p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((item) => (
          <li key={item.slug}>
            <Link
              to="/manufacturers/$slug"
              params={{ slug: item.slug }}
              className="block rounded-sm border border-line bg-surface px-4 py-3 text-sm font-semibold transition hover:border-accent"
            >
              {item.title}
              <span className="mt-0.5 block text-xs font-normal text-muted">{item.place}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
