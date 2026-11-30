import { createFileRoute } from "@tanstack/react-router";
import { SolutionBuilder } from "@/components/solution-builder";
import { SITE_ORIGIN } from "@/data/catalog";

export const Route = createFileRoute("/kotelnaya")({
  head: () => ({
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}/kotelnaya/` }],
    meta: [
      {
        title: "Инженерный конструктор · Котельная под ключ — kotly.pro",
        name: "description",
        content:
          "Пошаговая конфигурация котельной: нагрузка, параметры, теплоноситель, вентиляция, водогрейная часть, режим работы, насосы, система в запросе.",
      },
    ],
  }),
  component: KotelnayaPage,
});

function KotelnayaPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
        Инженерный конструктор · Котельная под ключ
      </h1>
      <p className="mt-3 max-w-2xl text-sm text-muted">
        Пять шагов конфигурации: нагрузка, параметры, теплоноситель, вентиляция, водогрейная часть, режим работы,
        насосы и система в запросе. На каждом шаге — инженерные提示, расчёт тепловой нагрузки и контроль
        соответствия требованиям безопасности.
      </p>
      <div className="mt-6">
        <SolutionBuilder />
      </div>
    </main>
  );
}
