import { createFileRoute } from "@tanstack/react-router";
import { LeadForm } from "@/components/lead-form";
import { CONSENT_VERSION, SITE_ORIGIN } from "@/data/catalog";

export const Route = createFileRoute("/contact")({
  head: () => ({
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}/contact/` }],
    meta: [
      {
        title: "Запросить инженерную консультацию и подбор — kotly.pro",
        name: "description",
        content: "Отправьте заявку на подбор промышленного котельного оборудования и инженерную консультацию. Контактная почта kotly.pro: info@kotly.pro.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
        Запросить инженерную консультацию и подбор
      </h1>
      <p className="mt-3 max-w-2xl text-sm text-muted">
        Укажите производителя, модель/серию, параметры проекта и контактные данные. Отправка формы означает согласие
        на обработку персональных данных (версия согласия {CONSENT_VERSION}).
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_420px]">
        <section className="rounded-sm border border-line bg-surface p-5 text-sm leading-relaxed">
          <h2 className="text-lg font-bold">Как проходит подбор</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-muted">
            <li>производитель или бренд;</li>
            <li>модель / серия;</li>
            <li>контактное лицо;</li>
            <li>телефон;</li>
            <li>e-mail;</li>
            <li>параметры оборудования и состав комплектации.</li>
          </ul>
          <p className="mt-4 text-muted">
            Мы сопоставим требования проекта с техническими характеристиками оборудования, определим состав
            котельной и подготовим запрос коммерческого предложения.
          </p>
          <h2 className="mt-6 text-lg font-bold">Контакты</h2>
          <p className="mt-2">
            E-mail: <a href="mailto:info@kotly.pro" className="font-semibold text-accent hover:underline">info@kotly.pro</a>
          </p>
        </section>
        <aside>
          <LeadForm context={{ intent: "pick" }} submitLabel="Отправить заявку" />
        </aside>
      </div>
    </main>
  );
}
