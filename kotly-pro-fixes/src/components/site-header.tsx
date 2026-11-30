import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/logo";
import { HeaderSearch } from "@/components/header-search";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
        <Logo />
        <div className="ml-2 hidden sm:block">
          <HeaderSearch />
        </div>
        <nav className="ml-auto hidden items-center gap-5 text-sm text-muted lg:flex" aria-label="Навигация">
          <Link to="/manufacturers-catalog" className="hover:text-ink">Каталог производителей</Link>
          <Link to="/modeli/" search={{}} className="hover:text-ink">Модели</Link>
          <Link to="/strany/" className="hover:text-ink">Страны</Link>
          <Link to="/kotelnaya" className="hover:text-ink">Котельная</Link>
          <Link to="/o-proekte" className="hover:text-ink">О проекте</Link>
          <Link to="/contact" className="hover:text-ink">Контакты</Link>
        </nav>
        <Link
          to="/contact"
          className="ml-auto inline-flex h-9 items-center rounded-full bg-accent px-4 text-sm font-semibold text-on-accent hover:bg-accent-hover lg:hidden"
        >
          Заявка
        </Link>
      </div>
      <div className="border-t border-line px-4 py-2 sm:hidden">
        <HeaderSearch />
      </div>
    </header>
  );
}
