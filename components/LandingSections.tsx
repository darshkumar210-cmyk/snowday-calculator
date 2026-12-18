import {
  ArrowRight,
  Check,
  GraduationCap,
  Info,
  MapPin,
  Plus,
  Search,
  Snowflake,
  Sparkles,
  Thermometer,
  Wind,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { FAQ_ITEMS } from "@/lib/faq";

const TIMING_WEIGHTS = [
  { label: "6 PM", height: 34, strong: false },
  { label: "11 PM", height: 72, strong: false },
  { label: "5 AM", height: 100, strong: true },
  { label: "11 AM", height: 82, strong: true },
  { label: "3 PM", height: 26, strong: false },
];

const PROFILE_SHIFTS = [
  { label: "Urban", width: 38, tag: "Lower" },
  { label: "Suburban", width: 55, tag: "Baseline" },
  { label: "Rural", width: 78, tag: "Higher" },
];

const STEP_VISUAL_CLASS =
  "mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-ink-500";

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative mx-auto max-w-7xl scroll-mt-24 px-5 py-16 sm:px-8 lg:py-24"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-600">
            <span className="h-px w-6 bg-brand-300" />
            How it works
          </p>
          <h2 className="mt-4 text-balance text-4xl font-extrabold leading-[1.05] tracking-[-0.045em] text-ink-950 sm:text-5xl">
            From forecast to{" "}
            <span className="font-display font-normal italic tracking-[-0.02em] text-brand-600">
              final bell
            </span>{" "}
            in three steps.
          </h2>
          <p className="mt-5 max-w-md text-base leading-7 text-ink-500">
            No spreadsheets. No weather degree. Just a fast read on whether
            your school is likely to close, and the reasons behind the number.
          </p>

          <div className="mt-7 flex items-start gap-3 rounded-2xl border border-white/80 bg-white/70 p-4 shadow-[0_16px_36px_-28px_rgba(11,29,54,0.4)] backdrop-blur">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
              <Sparkles aria-hidden="true" className="size-4" />
            </span>
            <p className="text-xs leading-5 text-ink-500">
              <span className="font-bold text-ink-800">
                Free and private by design.
              </span>{" "}
              No account, no email, no ads. Your saved place and school
              profile stay in your browser.
            </p>
          </div>
        </div>

        <ol className="space-y-4">
          <li className="group relative overflow-hidden rounded-[1.75rem] border border-white/80 bg-white/80 p-6 shadow-[0_24px_60px_-42px_rgba(15,58,130,0.45)] backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_30px_70px_-40px_rgba(15,58,130,0.5)] sm:p-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
              <div className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-600 to-sky-400 text-white shadow-[0_12px_26px_-12px_rgba(28,130,255,0.75)]">
                  <MapPin aria-hidden="true" className="size-5" />
                </span>
                <span className="font-display text-3xl italic leading-none text-ink-200 sm:text-4xl">
                  01
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-xl font-extrabold tracking-[-0.03em] text-ink-950">
                  Drop your pin
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-6 text-ink-500">
                  Search any city, town, or US ZIP code. We pull the hourly
                  forecast for that exact spot, not a national average.
                </p>
                <div aria-hidden="true" className={STEP_VISUAL_CLASS}>
                  <span className="inline-flex min-w-0 items-center gap-2 rounded-xl border border-ink-100 bg-ink-50/70 px-3 py-2 font-medium text-ink-400">
                    <Search className="size-3.5 shrink-0 text-ink-400" />
                    <span className="truncate">
                      Try &ldquo;Chicago&rdquo; or &ldquo;03301&rdquo;
                    </span>
                  </span>
                  <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-700">
                    ZIP ready
                  </span>
                </div>
              </div>
            </div>
          </li>

          <li className="group relative overflow-hidden rounded-[1.75rem] border border-white/80 bg-white/80 p-6 shadow-[0_24px_60px_-42px_rgba(15,58,130,0.45)] backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_30px_70px_-40px_rgba(15,58,130,0.5)] sm:p-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
              <div className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-600 to-sky-400 text-white shadow-[0_12px_26px_-12px_rgba(28,130,255,0.75)]">
                  <GraduationCap aria-hidden="true" className="size-5" />
                </span>
                <span className="font-display text-3xl italic leading-none text-ink-200 sm:text-4xl">
                  02
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-xl font-extrabold tracking-[-0.03em] text-ink-950">
                  Tell us about your school
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-6 text-ink-500">
                  Urban, suburban, or rural. Public, private, or boarding.
                  Local habits and bus routes change the odds before a single
                  flake falls.
                </p>
                <div aria-hidden="true" className={STEP_VISUAL_CLASS}>
                  <span className="inline-flex items-center gap-1 rounded-xl border border-ink-100 bg-ink-50/70 p-1">
                    <span className="rounded-lg px-2.5 py-1 text-[11px] text-ink-400">
                      Urban
                    </span>
                    <span className="rounded-lg bg-brand-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                      Suburban
                    </span>
                    <span className="rounded-lg px-2.5 py-1 text-[11px] text-ink-400">
                      Rural
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-xl border border-ink-100 bg-ink-50/70 p-1">
                    <span className="rounded-lg bg-ink-950 px-2.5 py-1 text-[11px] font-bold text-white">
                      Public
                    </span>
                    <span className="rounded-lg px-2.5 py-1 text-[11px] text-ink-400">
                      Private
                    </span>
                    <span className="rounded-lg px-2.5 py-1 text-[11px] text-ink-400">
                      Boarding
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </li>

          <li className="group relative overflow-hidden rounded-[1.75rem] border border-white/80 bg-white/80 p-6 shadow-[0_24px_60px_-42px_rgba(15,58,130,0.45)] backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_30px_70px_-40px_rgba(15,58,130,0.5)] sm:p-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
              <div className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-600 to-sky-400 text-white shadow-[0_12px_26px_-12px_rgba(28,130,255,0.75)]">
                  <Snowflake aria-hidden="true" className="size-5" />
                </span>
                <span className="font-display text-3xl italic leading-none text-ink-200 sm:text-4xl">
                  03
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-xl font-extrabold tracking-[-0.03em] text-ink-950">
                  Read your odds
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-6 text-ink-500">
                  Get a clear probability, the forecast signals behind it, and
                  a confidence level for every day in the week ahead.
                </p>
                <div aria-hidden="true" className={STEP_VISUAL_CLASS}>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-ink-100 bg-white px-2.5 py-1 text-[11px] text-ink-500">
                    <Check className="size-3 text-brand-600" strokeWidth={3} />
                    Clear probability
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-ink-100 bg-white px-2.5 py-1 text-[11px] text-ink-500">
                    <Check className="size-3 text-brand-600" strokeWidth={3} />
                    Factor breakdown
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-ink-100 bg-white px-2.5 py-1 text-[11px] text-ink-500">
                    <Check className="size-3 text-brand-600" strokeWidth={3} />
                    Confidence label
                  </span>
                </div>
              </div>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}

export function FactorsSection() {
  return (
    <section
      id="factors"
      className="mx-auto max-w-7xl scroll-mt-24 px-5 py-8 sm:px-8 lg:py-12"
    >
      <div className="relative overflow-hidden rounded-[2.25rem] bg-[#071a36] px-6 py-12 text-white shadow-[0_40px_90px_-40px_rgba(7,26,54,0.8)] sm:px-10 lg:px-14 lg:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 dark-grid"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-brand-500/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-1/4 size-80 rounded-full bg-sky-400/15 blur-3xl"
        />
        <Snowflake
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -right-12 size-72 text-white/[0.045]"
          strokeWidth={0.7}
        />

        <div className="relative max-w-2xl">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-sky-300">
            <span className="h-px w-6 bg-sky-400/70" />
            Under the hood
          </p>
          <h2 className="mt-4 text-balance text-4xl font-extrabold leading-[1.04] tracking-[-0.045em] sm:text-5xl">
            More than a{" "}
            <span className="font-display font-normal italic text-sky-300">
              snow total.
            </span>
          </h2>
          <p className="mt-5 text-base leading-7 text-sky-100/70">
            A big storm at the wrong time of day is not a snow day. Our model
            reads the whole setup and weighs each piece by how much it actually
            changes the school-day call.
          </p>
        </div>

        <div className="relative mt-9 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <article className="group rounded-3xl border border-white/10 bg-white/[0.055] p-6 transition duration-300 hover:border-sky-400/25 hover:bg-white/[0.075] lg:col-span-7 lg:p-7">
            <div className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-sky-400/10 text-sky-300 ring-1 ring-inset ring-sky-300/20">
                <Snowflake aria-hidden="true" className="size-5" />
              </span>
              <h3 className="text-lg font-extrabold tracking-[-0.02em] text-white">
                Timing &amp; amount
              </h3>
            </div>
            <p className="mt-4 text-sm leading-6 text-sky-100/65">
              Six inches at 2 p.m. is not a snow day. Snow that falls overnight
              and during the morning commute carries the most weight, while
              afternoon snow gets just a fraction of the impact.
            </p>

            <div
              aria-hidden="true"
              className="mt-6 rounded-2xl border border-white/10 bg-[#05152c]/70 p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-3 text-[10px] font-bold uppercase tracking-[0.14em] text-sky-200/50">
                <span>Model weight by time of day</span>
                <span>Illustrative</span>
              </div>
              <div className="mt-4 flex h-32 items-stretch gap-3 sm:gap-5">
                {TIMING_WEIGHTS.map((item) => (
                  <div
                    key={item.label}
                    className="flex h-full flex-1 flex-col items-center gap-2"
                  >
                    <div className="flex w-full flex-1 items-end justify-center">
                      <div
                        className={cn(
                          "w-full max-w-[46px] rounded-t-lg transition-all duration-500",
                          item.strong
                            ? "border-t border-sky-300/60 bg-gradient-to-t from-brand-600 to-sky-300"
                            : "border-t border-white/10 bg-white/[0.09]",
                        )}
                        style={{ height: `${item.height}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-semibold text-sky-100/50">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </article>

          <div className="grid gap-4 lg:col-span-5">
            <article className="group rounded-3xl border border-white/10 bg-white/[0.055] p-6 transition duration-300 hover:border-sky-400/25 hover:bg-white/[0.075]">
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-sky-400/10 text-sky-300 ring-1 ring-inset ring-sky-300/20">
                  <Wind aria-hidden="true" className="size-5" />
                </span>
                <h3 className="text-lg font-extrabold tracking-[-0.02em] text-white">
                  Wind &amp; blowing snow
                </h3>
              </div>
              <div className="mt-5 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold tracking-[-0.04em] text-white">
                  45+ mph
                </span>
                <span className="text-xs font-semibold text-sky-100/50">
                  gust threshold
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-sky-100/65">
                Strong gusts drift snow across rural highways and cut visibility
                even after the flakes stop. That is why wind gets its own seat
                at the table.
              </p>
            </article>

            <article className="group rounded-3xl border border-white/10 bg-white/[0.055] p-6 transition duration-300 hover:border-sky-400/25 hover:bg-white/[0.075]">
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-cyan-400/10 text-cyan-300 ring-1 ring-inset ring-cyan-300/20">
                  <Thermometer aria-hidden="true" className="size-5" />
                </span>
                <h3 className="text-lg font-extrabold tracking-[-0.02em] text-white">
                  Cold &amp; ice
                </h3>
              </div>
              <div className="mt-5 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold tracking-[-0.04em] text-white">
                  0°F
                </span>
                <span className="text-xs font-semibold text-sky-100/50">
                  feels-like zone
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-sky-100/65">
                Feels-like temperatures near or below zero and near-freezing
                precipitation can close schools on their own, especially for
                walkers and bus stops.
              </p>
            </article>
          </div>

          <article className="group rounded-3xl border border-white/10 bg-white/[0.055] p-6 transition duration-300 hover:border-sky-400/25 hover:bg-white/[0.075] lg:col-span-12 lg:p-7">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-12">
              <div>
                <div className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-indigo-400/10 text-indigo-200 ring-1 ring-inset ring-indigo-300/20">
                    <GraduationCap aria-hidden="true" className="size-5" />
                  </span>
                  <h3 className="text-lg font-extrabold tracking-[-0.02em] text-white">
                    Local profile
                  </h3>
                </div>
                <p className="mt-4 text-sm leading-6 text-sky-100/65">
                  The same storm is not the same call everywhere. Rural
                  districts face longer bus routes and fewer plows. Urban
                  districts rarely cancel for a dusting. Private and boarding
                  schools set their own pace. We fold your school profile right
                  into the math.
                </p>
              </div>

              <div
                aria-hidden="true"
                className="rounded-2xl border border-white/10 bg-[#05152c]/70 p-4 sm:p-5"
              >
                <div className="flex items-center justify-between gap-3 text-[10px] font-bold uppercase tracking-[0.14em] text-sky-200/50">
                  <span>Relative shift, all else equal</span>
                  <span>Illustrative</span>
                </div>
                <div className="mt-4 space-y-3.5">
                  {PROFILE_SHIFTS.map((item) => (
                    <div key={item.label} className="flex items-center gap-3">
                      <span className="w-20 shrink-0 text-xs font-semibold text-sky-100/70">
                        {item.label}
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.08]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-brand-500 to-sky-300"
                          style={{ width: `${item.width}%` }}
                        />
                      </div>
                      <span className="w-14 shrink-0 text-right text-[11px] font-bold text-sky-100/50">
                        {item.tag}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </article>
        </div>

        <p className="relative mt-6 flex items-start gap-2.5 text-xs leading-5 text-sky-100/55">
          <Info
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-sky-300"
          />
          <span>
            One transparent model: hourly snow, feels-like temperature, wind
            gusts, precipitation chance, ice risk, and school profile all feed
            the same probability you see above.
          </span>
        </p>
      </div>
    </section>
  );
}

export function FaqSection() {
  return (
    <section
      id="faq"
      className="mx-auto max-w-7xl scroll-mt-24 px-5 py-16 sm:px-8 lg:py-24"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-600">
            <span className="h-px w-6 bg-brand-300" />
            FAQ
          </p>
          <h2 className="mt-4 text-balance text-4xl font-extrabold leading-[1.05] tracking-[-0.045em] text-ink-950 sm:text-5xl">
            Good questions.{" "}
            <span className="font-display font-normal italic tracking-[-0.02em] text-brand-600">
              Clear answers.
            </span>
          </h2>
          <p className="mt-5 max-w-md text-base leading-7 text-ink-500">
            Everything you need to know before you refresh your district&apos;s
            closure page for the fifth time.
          </p>

          <div className="mt-7 rounded-2xl border border-amber-200/70 bg-amber-50/70 p-5">
            <div className="flex items-center gap-2 text-sm font-extrabold tracking-[-0.01em] text-ink-950">
              <Info aria-hidden="true" className="size-4 text-amber-600" />
              One important reminder
            </div>
            <p className="mt-2 text-xs leading-5 text-ink-500">
              Snowday is a planning tool, not an official notice. When your
              district posts its decision, that is the one that counts.
            </p>
          </div>
        </div>

        <div className="divide-y divide-ink-100 overflow-hidden rounded-[1.75rem] border border-ink-100 bg-white/85 px-1.5 shadow-[0_30px_70px_-50px_rgba(15,58,130,0.5)] backdrop-blur sm:px-2">
          {FAQ_ITEMS.map((item, index) => (
            <details
              key={item.question}
              name="snowday-faq"
              open={index === 0}
              className="group px-1 sm:px-2"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-3 py-5 text-left text-[15px] font-bold leading-6 tracking-[-0.01em] text-ink-950 transition hover:text-brand-700 sm:px-4 sm:text-base [&::-webkit-details-marker]:hidden">
                {item.question}
                <span className="grid size-7 shrink-0 place-items-center rounded-full border border-ink-100 bg-ink-50 text-ink-500 transition duration-200 group-open:rotate-45 group-open:border-brand-200 group-open:bg-brand-50 group-open:text-brand-600">
                  <Plus
                    aria-hidden="true"
                    className="size-3.5"
                    strokeWidth={2.5}
                  />
                </span>
              </summary>
              <p className="px-3 pb-5 pr-8 text-sm leading-7 text-ink-500 sm:px-4 sm:pr-12">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CtaSection() {
  return (
    <section
      aria-labelledby="cta-heading"
      className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 lg:pb-24"
    >
      <div className="relative overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-brand-700 via-brand-600 to-sky-700 px-6 py-12 text-center text-white shadow-[0_40px_90px_-40px_rgba(13,103,234,0.8)] sm:px-10 lg:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -top-24 size-72 rounded-full bg-white/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -right-16 size-80 rounded-full bg-sky-200/25 blur-3xl"
        />
        <Snowflake
          aria-hidden="true"
          className="hero-float-slow pointer-events-none absolute -bottom-10 right-6 size-48 text-white/10 sm:right-16 sm:size-64"
          strokeWidth={0.8}
        />

        <div className="relative mx-auto max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-white/90 ring-1 ring-inset ring-white/20">
            <Snowflake aria-hidden="true" className="size-3.5" />
            Free · No sign-up
          </span>
          <h2
            id="cta-heading"
            className="mt-5 text-balance text-4xl font-extrabold leading-[1.05] tracking-[-0.045em] sm:text-5xl"
          >
            Your next snow day starts with a{" "}
            <span className="font-display font-normal italic text-white/95">
              better forecast.
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-blue-50/85">
            Check your school&apos;s odds for tomorrow, or any day this week.
          </p>
          <a
            href="#calculator"
            className="group mt-7 inline-flex h-12 items-center gap-2 rounded-2xl bg-white px-6 text-sm font-extrabold text-brand-700 shadow-[0_18px_36px_-16px_rgba(7,26,54,0.6)] transition hover:-translate-y-0.5 hover:bg-blue-50"
          >
            Check my snow day odds
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform group-hover:translate-x-0.5"
            />
          </a>
        </div>
      </div>
    </section>
  );
}
