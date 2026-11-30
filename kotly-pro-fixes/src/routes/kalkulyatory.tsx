import { createFileRoute, Link } from "@tanstack/react-router";
import { SITE_ORIGIN } from "@/data/catalog";

export const Route = createFileRoute("/kalkulyatory")({
  head: () => ({
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}/kalkulyatory/` }],
    meta: [
      {
        title: "Инженерные калькуляторы и подбор оборудования — kotly.pro",
        name: "description",
        content:
          "Подбор котлов по техническим параметрам и конструктор котельной: тепловая нагрузка, температурный режим, конфигурация. Расчёты предварительные, требуется инженерная проверка.",
      },
    ],
  }),
  component: KalkulyatoryPage,
});

function KalkulyatoryPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
        Инженерные калькуляторы и подбор оборудования
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
        Подберите оборудование по техническим параметрам и получите конфигурацию котельной. Расчётные результаты носят
        предварительный характер и требуют инженерной проверки.
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <article className="rounded-3xl border border-line bg-surface p-5">
          <h2 className="font-display text-2xl font-extrabold leading-tight">Подбор котлов</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Поиск и фильтрация оборудования по техническим характеристикам и производителям.
          </p>
          <Link
            to="/"
            hash="podbor"
            className="mt-4 inline-flex h-11 items-center rounded-sm bg-accent px-4 text-sm font-semibold text-on-accent hover:bg-accent-hover"
          >
            Перейти к подбору
          </Link>
        </article>
        <article className="rounded-3xl border border-line bg-surface p-5">
          <h2 className="font-display text-2xl font-extrabold leading-tight">Конструктор котельной</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Тепловая нагрузка, температурный режим, конфигурация котлов и запрос технического решения.
          </p>
          <Link
            to="/kotelnaya"
            className="mt-4 inline-flex h-11 items-center rounded-sm bg-ink px-4 text-sm font-semibold text-bg hover:bg-ink/80"
          >
            Сформировать конфигурацию
          </Link>
        </article>
      </div>
      <p className="mt-6 max-w-2xl text-xs leading-relaxed text-muted">
        Если исходных данных недостаточно, оставьте запрос инженеру: точные характеристики и совместимость подтвердятся
        на этапе проектирования.
      </p>
    </main>
  );
}
