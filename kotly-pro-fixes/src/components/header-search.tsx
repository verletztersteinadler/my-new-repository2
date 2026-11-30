import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Search } from "lucide-react";
import { searchManufacturers, searchModels } from "@/data/model-catalog";

type Mode = "brand" | "model";

export function HeaderSearch() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("brand");
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const suggestions = useMemo(() => {
    if (!value.trim()) return [];
    return mode === "brand"
      ? searchManufacturers(value, 8).map((item) => ({
          key: `brand:${item.slug}`,
          title: item.title,
          note: item.place,
          link: { to: "/manufacturers/$slug" as const, params: { slug: item.slug } },
        }))
      : searchModels(value, 8).map((item) => ({
          key: `model:${item.url}`,
          title: item.model,
          note: `${item.brand} · ${item.series}`,
          link: { to: "/modeli/$id" as const, params: { id: item.url.split("/")[2] } },
        }));
  }, [value, mode]);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        inputRef.current?.blur();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  function submit() {
    const q = value.trim();
    if (!q) return;
    setOpen(false);
    if (mode === "brand") {
      navigate({ to: "/", search: { q } });
    } else {
      navigate({ to: "/modeli/", search: { q } });
    }
  }

  return (
    <div ref={boxRef} className="relative w-full min-w-0">
      <form
        role="search"
        className="relative flex h-11 min-w-0 items-center overflow-hidden rounded-xl border border-white/20 bg-white/10 text-white transition-colors focus-within:border-[#d3123b] focus-within:bg-white/15"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <Search className="ml-3 size-[18px] shrink-0 text-white/65" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          name="catalog-search"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              submit();
            }
          }}
          placeholder={mode === "brand" ? "Найти производителя — например, Теплофор или Bosch" : "Найти модель"}
          aria-label={mode === "brand" ? "Поиск производителя" : "Поиск модели"}
          aria-expanded={open && suggestions.length > 0}
          autoComplete="off"
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-white outline-none placeholder:text-white/55 [&::-webkit-search-cancel-button]:hidden"
        />
        <div className="flex h-full shrink-0" role="group" aria-label="Режим поиска">
          <button
            type="button"
            aria-pressed={mode === "brand"}
            onClick={() => setMode("brand")}
            className={mode === "brand" ? "h-full bg-white/20 px-3 text-xs font-semibold text-white" : "h-full bg-white/5 px-3 text-xs text-white/75"}
          >
            Производитель
          </button>
          <button
            type="button"
            aria-pressed={mode === "model"}
            onClick={() => setMode("model")}
            className={mode === "model" ? "h-full bg-white/20 px-3 text-xs font-semibold text-white" : "h-full bg-white/5 px-3 text-xs text-white/75"}
          >
            Модель
          </button>
        </div>
        <button
          type="submit"
          aria-label="Найти"
          className="flex h-full shrink-0 items-center gap-1 border-l border-white/15 bg-[#d3123b] px-3 font-semibold text-white transition-colors hover:bg-[#a80f30]"
        >
          <span className="hidden text-xs xl:inline">Найти</span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </form>
      {open && suggestions.length > 0 && (
        <ul
          className="absolute left-0 right-0 top-full z-40 mt-1 max-h-80 overflow-y-auto rounded-xl border border-white/15 bg-[#0c1520] py-1 text-white shadow-lg"
          role="listbox"
          aria-label="Подсказки поиска"
        >
          {suggestions.map((item) => (
            <li key={item.key}>
              <Link
                to={item.link.to}
                params={item.link.params}
                onClick={() => setOpen(false)}
                className="block px-3 py-2 text-sm hover:bg-white/10"
                role="option"
              >
                <span className="font-semibold">{item.title}</span>
                {item.note && <span className="ml-2 text-xs text-white/60">{item.note}</span>}
              </Link>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={submit}
              className="block w-full px-3 py-2 text-left text-sm font-semibold text-[#ff9bb3] hover:bg-white/10"
            >
              {mode === "brand" ? "Все производители в каталоге" : "Все модели в каталоге"} →
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}
