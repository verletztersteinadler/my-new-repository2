import { Link, createFileRoute } from "@tanstack/react-router";
import { CONSENT_VERSION, SITE_ORIGIN } from "@/data/catalog";

export const Route = createFileRoute("/soglasie")({
  component: ConsentPage,
  head: () => ({
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}/soglasie/` }],
    meta: [
      {
        title: "Согласие на обработку персональных данных — kotly.pro",
        name: "description",
        content: "Текст согласия на обработку персональных данных при отправке форм на kotly.pro.",
      },
    ],
  }),
});

function ConsentPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-8 text-sm leading-relaxed">
      <Link to="/" className="text-sm font-semibold text-ink">
        ← На главную
      </Link>
      <h1 className="mt-4 text-3xl font-semibold text-balance">Согласие на обработку персональных данных</h1>

      <p className="mt-4">
        Отмечая согласие в форме на сайте kotly.pro, я разрешаю обработку указанных мной контактных данных для
        ответа на обращение, консультации, подбора оборудования и направления коммерческих предложений.
      </p>
      <p className="mt-3">
        К обрабатываемым сведениям относятся имя, телефон, адрес электронной почты (если указан), содержание
        обращения, выбранное оборудование и страница обращения, а также дата и время отправки.
      </p>
      <p className="mt-3">
        Я понимаю, что отправка формы является основанием для формирования заявки или получения согласия на
        рекламную рассылку. Данные не передаются производителям оборудования.
      </p>
      <p className="mt-3">
        Я могу отозвать согласие, направив обращение на info@kotly.pro, чтобы запросить сведения об обработке данных
        или отозвать согласие.
      </p>
      <p className="mt-3 text-muted">
        Подробные условия изложены в политике обработки персональных данных. Версия согласия: {CONSENT_VERSION}.
      </p>
    </article>
  );
}
