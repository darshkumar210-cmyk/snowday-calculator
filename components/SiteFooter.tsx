import { Logo } from "@/components/Logo";

const FOOTER_LINKS = [
  { href: "#calculator", label: "Snow day calculator" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#factors", label: "What drives the score" },
  { href: "#faq", label: "Snow day FAQ" },
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-ink-100 bg-white/70">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1.15fr_0.7fr_1fr] lg:gap-14 lg:py-14">
        <div>
          <a
            href="#top"
            aria-label="Snowday home"
            className="inline-flex rounded-xl"
          >
            <Logo />
          </a>
          <p className="mt-4 max-w-sm text-sm leading-6 text-ink-500">
            Live forecasts, local know-how, and honest odds for snow-day
            planners everywhere.
          </p>
          <p className="mt-4 text-xs leading-5 text-ink-400">
            Weather data by{" "}
            <a
              className="font-semibold text-ink-500 underline decoration-ink-200 underline-offset-2 transition hover:text-brand-600"
              href="https://open-meteo.com/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Open-Meteo
            </a>
            . Place search by Open-Meteo and Zippopotam.us. Built for planning,
            not for official closings.
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-400">
            Explore
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm font-semibold text-ink-600">
            {FOOTER_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  className="transition hover:text-brand-600"
                  href={link.href}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-400">
            Official notices
          </h2>
          <p className="mt-4 text-sm leading-6 text-ink-500">
            Snowday does not issue school closings. Forecasts change quickly,
            and districts make their own calls. Always confirm with your
            school&apos;s official website, app, or alert system before you
            change your plans.
          </p>
        </div>
      </div>

      <div className="border-t border-ink-100">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-xs font-medium text-ink-400 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>© {year} Snowday. Made for snow-day hopefuls.</p>
          <p>Model v1.0 · Independent and free to use.</p>
        </div>
      </div>
    </footer>
  );
}
