# Порт финальной сборки R26c в исходники (kotly-pro-fixes)

Сборка `kotly-pro-static-R26c` (статический экспорт, коммит e6d23de) разобрана по папке Google Drive;
ниже — соответствие «фича сборки → файл в этом оверлее».

## Что портировано

| Фича R26c | Куда в репозитории |
| --- | --- |
| Каталог моделей `/modeli/`, страницы `/modeli/<id>/`, `/modeli/marki/<brand>/` с пагинацией | `src/routes/modeli/index.tsx`, `src/routes/modeli/$id.tsx`, `src/routes/modeli/marki/$brand.tsx`, данные — `src/data/model-catalog.ts` |
| Поиск в шапке с двумя режимами «Производитель»/«Модель» (R26), мобильные фиксы Escape/pointerdown (R26b) | `src/components/header-search.tsx`, `src/components/site-header.tsx`, подключение в `src/routes/__root.tsx` |
| `GET /?q=` (фильтр каталога на главной) и `GET /modeli/?q=` | `validateSearch` в `src/routes/index.tsx` (был) и `src/routes/modeli/index.tsx` (новый) |
| Страницы стран `/strany/` и `/strany/<cc>/` | `src/routes/strany/index.tsx`, `src/routes/strany/$cc.tsx`; коды стран — `countryCodesOf()` в `src/data/model-catalog.ts` (по `place`, фолбэк по `region`) |
| Страницы `/contact/`, `/o-proekte/`, `/manufacturers-catalog/`, `/kotelnaya/` | одноимённые файлы в `src/routes/` |
| Реальные тексты `/politika/` (обновление 24.11.2026) и `/soglasie/` | `src/routes/politika.tsx`, `src/routes/soglasie.tsx`; `CONSENT_VERSION = "kotly-consent-2026-11-24"` в `src/data/catalog.ts` |
| `robots.txt` + 4 sitemap | `public/robots.txt` и генератор `scripts/build-static-export-data.mjs` → `public/category-index.json`, `public/modeli/catalog-data.json`, `public/modeli/model-search-index.json`, `public/modeli/brand-nav.json`, `sitemap*.xml` |
| Деплой на REG.RU: `.htaccess` (301 `/manufacturers/<x>/`→`/<x>/`, `/eco-par/`→`/vecoster/`, защита `api/v1/_server/`), `api/v1/leads.php` + `_server/notify.php`, `_server/retry.php`, `install.sh`, `setup-mail.sh`, `smtp-diagnose.php` | `deploy/reg-ru/` |
| Редиректы для nginx/Vercel | `deploy/nginx-kotly-pro.conf` (legacy-пути), `vercel.json` (`/eco-par`) |

## Запуск генератора статических данных

```bash
KOTLY_APP_ROOT=/path/to/app node --experimental-strip-types scripts/build-static-export-data.mjs
```

Пишет в `public/`: robots.txt, category-index.json, modeli/*.json, sitemap*.xml. Проверено на оверлее:
`brands=331 modelRows=5126 searchIndex=4885 countries=23`, `catalog-check: ok`.

## Что не портировано (и почему)

- **Плоские URL брендов `/<slug>/` в SPA** — в сборке их делает шаг статического экспорта (генерация папок). В приложении остаётся `/manufacturers/$slug`, редирект на плоский путь — в `.htaccess`/nginx для статики.
- **Обогащение моделей из внешнего `modeli/catalog-data.json` (R23, 7607 строк)** — в репозитории строки генерируются из `src/data` (5126 строк: по sizes серий + по одной на серию без sizes). Больше строк появится по мере заполнения `sizes` в карточках брендов.
- **Страница `/nasosy/`** — в реестре нет линии «насосы» (есть boiler/burner/air); нужен отдельный признак в `manufacturers.ts`.
- **Внешние ссылки производителей** в сборке удалены (R24) — в исходниках поле `site` остаётся (оно не выводится как ссылка в R24-сборке; если нужно, скрыть в компонентах отдельным шагом).
- `assets/series-names-*-geo-v5.js` (3 МБ) — это build-артефакт; в приложении те же данные собираются из `src/data/series-index.ts`.
