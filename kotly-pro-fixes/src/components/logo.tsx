import { Link } from "@tanstack/react-router";

/**
 * Логотип как на R26c: Manrope 900, «Котлы» белым, «.pro» акцентным #ee315d
 * (хедер всегда тёмный #0c1520, поэтому light-вариант не нужен).
 */
export function Logo({ light = true }: { light?: boolean }) {
  return (
    <Link
      to="/"
      search={{}}
      aria-label="Котлы.pro — на главную"
      className="inline-flex items-baseline font-sans text-[22px] leading-[1.15] font-black tracking-[-0.045em] whitespace-nowrap"
    >
      <span className={light ? "text-white" : "text-ink"}>Котлы</span>
      <span className={light ? "text-[#ee315d]" : "text-accent"}>.pro</span>
    </Link>
  );
}
