# Запуск kotly.pro из репозитория

Репозиторий = базовое приложение (`kotly-pro.zip`) + оверлей `kotly-pro-fixes/`. Два целевых варианта запуска:

1. **REG.RU / ISPmanager (shared-хостинг, Apache + PHP 8.2)** — статический пакет + `api/v1/leads.php`. Основной вариант, см. `deploy/reg-ru/INSTALL.md`.
2. **Vercel (SSR, node)** — `npm run build` → `.vercel/output` (nitro, preset vercel), конфиг `vercel.json` в оверлее.

## Сборка (общая часть)

Требуется Node.js 22+ и npm (нужен доступ к npm registry).

```bash
# 1. Распаковать базу и наложить оверлей поверх неё
unzip kotly-pro.zip -d app/
cp -r kotly-pro-fixes/src kotly-pro-fixes/public kotly-pro-fixes/scripts app/   # src/public/scripts перезаписываются поверх базы
cp kotly-pro-fixes/vercel.json app/
cd app
npm install

# 2. Проверки каталога
node scripts/catalog-check.mjs --root "$PWD"
KOTLY_APP_ROOT="$PWD" node --experimental-strip-types scripts/build-static-export-data.mjs
#   -> public/: robots.txt, category-index.json, modeli/*.json, sitemap*.xml
#   вывод: brands=554 catalogIndex=554 modelRows=6260 searchIndex=6013 countries=32
```

## Вариант A — статический пакет на REG.RU (основной)

```bash
# 3. Продакшен-сборка (nitro/vercel) — нужна для клиентских ассетов /assets/*
npm run build                      # -> .vercel/output (static: assets + public)

# 4. Прод-превью на loopback (SSR) — пререндерим все страницы через него
node scripts/with-app-env.mjs vite preview --host 127.0.0.1 --port 8081 &

# 5. Пререндер всего сайта в dist-static/ (≈7,4 тыс. страниц: главная, бренды /<slug>/ и
#    /manufacturers/<slug>/, модели /modeli/<hash>/, /modeli/marki/<brand>/, /strany/<cc>/)
KOTLY_APP_ROOT="$PWD" KOTLY_BASE=http://127.0.0.1:8081 \
  node --experimental-strip-types scripts/build-static-site.mjs
#   -> dist-static/: index.html, <slug>/index.html, modeli/..., assets/, *.json, sitemap*.xml
#   скрипт выходит с кодом 1, если хоть одна страница не отрендерилась

# 6. Пакет для загрузки: статика + деплой-файлы (htaccess, api, bot-check, скрипты почты)
cd dist-static
cp ../deploy/reg-ru/.htaccess ../deploy/reg-ru/bot-check.html .
cp -r ../deploy/reg-ru/api .
cp ../deploy/reg-ru/install.sh ../deploy/reg-ru/setup-mail.sh ../deploy/reg-ru/smtp-diagnose.php ../deploy/reg-ru/mail-config.example.php .
cd .. && zip -r site.zip dist-static/*    # или упаковать содержимое dist-static в корень архива
```

Дальше — по `deploy/reg-ru/INSTALL.md`: распаковать `site.zip` вне webroot, `bash setup-mail.sh /www/kotly.pro`,
`bash install.sh /www/kotly.pro`, cron на `retry.php` каждые 5 минут, проверить `GET /api/v1/leads.php` = 405,
`/api/v1/_server/notify.php` = 403, отправить тестовую заявку. DNS + SSL — в панели REG.RU/ISPmanager.

Готовые блокировки ботов (Pulscen-style) уже включены: `.htaccess` и `deploy/nginx-kotly-pro.conf`
режут известных ботов по User-Agent (403), остальным без cookie `kotly_chk` отдают 503 + `bot-check.html`
(JS ставит cookie и перезагружает); поисковые боты (Google/Yandex/Bing и др.) в allowlist.

## Вариант B — Vercel (SSR)

```bash
npm run build        # .vercel/output
# импортировать репозиторий в Vercel; vercel.json уже в корне приложения
# (installCommand npm install --omit=dev, trailingSlash, security-headers, редиректы /manufacturers/:slug -> /manufacturers/:slug/)
```

## Локальный запуск для разработки

```bash
npm run dev          # dev-сервер на 0.0.0.0:8080 (прокси live-preview подхватывает автоматически)
```

## Что проверено в песочнице (30.11.2026)

- `npm run build` собирается (`.vercel/output/nitro.json`), `vite preview` на 127.0.0.1:8081 отдаёт SSR 200.
- `build-static-site.mjs` против превью: **7403/7403 страниц, failed=0** → `dist-static/`
  (6256 страниц моделей + 554 бренда ×2 пути + marki + strany + статика + assets).
- Статика поднята локальным сервером: главная/бренд/model-страницы 200, все ассеты 200,
  hydration работает (тап по карточке → client-side переход), `pageerror` нет.
- `catalog-check: ok`; `tsc --noEmit` — без новых ошибок.
