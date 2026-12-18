import { ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/cn";

const NAV_LINKS = [
  { href: "#calculator", label: "Calculator" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#factors", label: "The science" },
  { href: "#faq", label: "FAQ" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/70 bg-white/75 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <a
          href="#top"
          aria-label="Snowday home"
          className="rounded-xl"
        >
          <Logo />
        </a>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 rounded-full border border-ink-100/80 bg-white/70 p-1 text-[13px] font-semibold text-ink-500 shadow-[0_6px_20px_-14px_rgba(11,29,54,0.35)] md:flex"
        >
          {NAV_LINKS.map((link, index) => (
            <a
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-full px-4 py-2 transition",
                index === 0
                  ? "bg-brand-50 text-brand-700"
                  : "hover:bg-ink-50 hover:text-ink-950",
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <a
          href="#calculator"
          className="group inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-ink-950 px-3.5 text-[13px] font-bold text-white shadow-[0_10px_24px_-12px_rgba(11,29,54,0.7)] transition hover:bg-brand-600 sm:px-4"
        >
          <span className="sm:hidden">Check odds</span>
          <span className="hidden sm:inline">Check your odds</span>
          <ArrowUpRight
            aria-hidden="true"
            className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </a>
      </div>
    </header>
  );
}
