# Доппарсинг единого реестра KOTLY.PRO (26.11.2026) — жёлтые позиции — 30.11.2026

Источник: `KOTLY_PRO_EDINY_REESTR_26-11-2026 (1).xlsx`, лист «Единый реестр» (869 строк, 28 колонок).
Жёлтая заливка `FFF2A6` = новая учётная позиция, которой нет на сайте (колонка W пустая) — **231 строка**.

## Что сделано

- Дедупликация против текущего реестра сайта (332 производителя) по title/name/domen: **9 дублей** (ЗИОСАБ, КОМПАС, Ariston, Энерго-Стандарт, ELCON/THERMOJET, TURBOTERM, Atlantic, TERMATA, Thermal Solutions) — пропущены, уже есть на сайте.
- Добавлено **222 новых производителя**: `src/data/reestr-new.ts` (один entry на бренд: категории, серии из колонки J, диапазоны мощности/пара из колонки M, топливо из L, вид из K, примечания из X/Z, источники R/S/T).
- Проводка: +222 записи в `src/data/manufacturers.ts` (regex-совместимые, `published: true`, `priority: "C"`, origin = карточка реестра), `...reestrNewCatalogs` в `publishedCatalogs` и `seriesById(id, reestrNewSeries)` в `findSeries` (`series-index.ts`), динамический fallback `reestrNewBySlug.get(slug)` в `profileFor` (`catalog-page.tsx`) — отдельные pack-строки на 222 бренда не нужны.
- Усилен гейт: оверлей `scripts/catalog-check.mjs` дополнительно валидирует slug из `reestr-new.ts` против реестра производителей.
- Серии на уровне реестра: `sizes: []`, диапазоны — в `sizesNote` (типоразмеры подтянем паспортами позже, как с КОМПАС).

## Цифры

- Было: manufacturers=332, brands=332, modelRows=5176, searchIndex=4935, countries=23.
- Стало: **manufacturers=554, brands=554, modelRows=6105, searchIndex=5858, countries=32** (+929 серий из реестра).
- `catalog-check: ok`; статика пересобрана (sitemap.xml, sitemap-modeli.xml, sitemap-marki.xml, sitemap-strany.xml, modeli/*.json).

## Примечание по цели «800»

Жёлтых строк в файле 231, из них 9 — дубли уже представленных брендов, итого карточек стало 554. До 800 не хватает ~246: это не-жёлтые строки реестра (помечены «есть на сайте по аудиту 23.11.2026», но фактически на сайте их нет) и/или смежные позиции из колонки Y. Если нужно, добью и их отдельным заходом.
