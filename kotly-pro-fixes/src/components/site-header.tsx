import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { HeaderSearch } from "@/components/header-search";

const NAV: { to: string; label: string; search?: Record<string, string>; hash?: string }[] = [
  { to: "/kotelnaya", label: "Готовое решение" },
  { to: "/kalkulyatory", label: "Инженерный калькулятор" },
  { to: "/o-proekte", label: "О проекте" },
  { to: "/modeli/", label: "Модели", search: {} },
  { to: "/strany/", label: "Страны", search: {} },
  { to: "/manufacturers-catalog", label: "Каталог" },
  { to: "/contact", label: "Контакты" },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0c1520] text-white">
      <div className="mx-auto flex h-16 max-w-[1536px] items-center gap-4 px-4 lg:h-20 lg:px-8">
        <Logo />
        <nav className="ml-auto hidden items-center gap-5 text-sm font-bold text-[#f0f3f7] lg:flex" aria-label="Навигация по сайту">
          {NAV.map((item) => (
            <Link key={item.to + item.label} to={item.to as never} search={item.search as never} hash={item.hash as never} className="hover:text-[#ff9bb3]">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="relative hidden w-[min(28vw,25rem)] min-w-0 shrink-0 lg:block">
          <HeaderSearch />
        </div>
        <button
          type="button"
          aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
          className="ml-auto inline-flex size-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white lg:hidden"
        >
          {menuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>
      {menuOpen ? (
        <nav className="border-t border-white/10 px-4 py-3 lg:hidden" aria-label="Мобильное меню">
          <ul className="grid gap-1">
            {NAV.map((item) => (
              <li key={item.to + item.label}>
                <Link
                  to={item.to as never}
                  search={item.search as never}
                  hash={item.hash as never}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-bold text-[#f0f3f7] hover:bg-white/10 hover:text-[#ff9bb3]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
      <div className="mx-auto max-w-[1536px] px-4 pb-3 pr-[4.75rem] lg:hidden">
        <HeaderSearch />
      </div>
    </header>
  );
}
