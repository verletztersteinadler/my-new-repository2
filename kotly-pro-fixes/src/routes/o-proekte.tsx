import { createFileRoute } from "@tanstack/react-router";
import { SITE_ORIGIN } from "@/data/catalog";

export const Route = createFileRoute("/o-proekte")({
  head: () => ({
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}/o-proekte/` }],
    meta: [
      {
        title: "О проекте kotly.pro — каталог промышленных котлов, горелок, насосов | kotly.pro",
        name: "description",
        content:
          "kotly.pro: справочник промышленного теплоэнергетического оборудования — каталоги производителей, серии, модели и подбор по техническим требованиям.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 text-sm leading-relaxed">
      <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">О проекте kotly.pro</h1>
      <p className="mt-4">
        kotly.pro — каталог промышленного теплоэнергетического оборудования и инструментов для предварительного
        подбора. Мы сопоставляем требования проекта с техническими характеристиками оборудования, определяем состав
        котельной и подготавливаем запрос коммерческого предложения. Это не покупка и не сайт производителя —
        это независимый справочник.
      </p>
      <h2 className="mt-6 text-lg font-bold">Как устроен подбор</h2>
      <p className="mt-2 text-muted">
        Подбор идёт по технической совместимости и подтверждённым производителем данным. Если паспортные
        параметры модели не проверены, мы отмечаем неопределённость и не делаем автоматический подбор такого
        оборудования — таково же условие для точного инженерного расчёта.
      </p>
      <h2 className="mt-6 text-lg font-bold">О данных каталога</h2>
      <p className="mt-2 text-muted">
        Производители, торговые марки, серии, модели и исполнения рассматриваются раздельно. Для точного выбора
        важны давление, температура, вид топлива, мощность и комплектация. Информация на сайте не заменяет
        проектную документацию.
      </p>
      <h2 className="mt-6 text-lg font-bold">Связаться с нами</h2>
      <p className="mt-2">
        Для запроса инженерной консультации:{" "}
        <a href="mailto:info@kotly.pro" className="font-semibold text-accent hover:underline">info@kotly.pro</a>
      </p>
    </main>
  );
}
