import { Check, Snowflake } from "lucide-react";
import {
  CtaSection,
  FactorsSection,
  FaqSection,
  HowItWorks,
} from "@/components/LandingSections";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SnowDayCalculator } from "@/components/SnowDayCalculator";
import { FAQ_ITEMS } from "@/lib/faq";
import { DEFAULT_PLACE } from "@/lib/places";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import type { Forecast } from "@/lib/types";
import { fetchForecast } from "@/lib/weather";

export const revalidate = 900;

const TRUST_POINTS = [
  "Live Open-Meteo forecast",
  "Hourly snow timing",
  "7-day outlook",
  "Free · no sign-up",
];

function buildStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        inLanguage: "en-US",
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/icon.svg`,
          width: 64,
          height: 64,
        },
      },
      {
        "@type": "WebApplication",
        "@id": `${SITE_URL}/#app`,
        name: "Snow Day Calculator",
        url: SITE_URL,
        description:
          "Free snow day calculator that turns a live hourly forecast into a school snow-day probability, with a factor-by-factor breakdown.",
        applicationCategory: "UtilitiesApplication",
        applicationSubCategory: "Weather calculator",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        inLanguage: "en-US",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        featureList: [
          "7-day snow day outlook",
          "City and US ZIP code search",
          "Hourly snow timing analysis",
          "Wind, wind chill, and ice risk",
          "School profile adjustment",
          "Factor-by-factor score breakdown",
          "US and metric units",
          "Shareable location and day links",
          "Saved place and school profile in the browser",
        ],
        isPartOf: { "@id": `${SITE_URL}/#website` },
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        url: `${SITE_URL}/#faq`,
        name: "Snow day calculator FAQ",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: FAQ_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };
}

export default async function HomePage() {
  let initialForecast: Forecast | null = null;
  try {
    initialForecast = await fetchForecast(
      DEFAULT_PLACE.latitude,
      DEFAULT_PLACE.longitude,
    );
  } catch (error) {
    console.error("Initial forecast fetch failed:", error);
  }

  const structuredData = JSON.stringify(buildStructuredData()).replace(
    /</g,
    "\\u003c",
  );

  return (
    <div id="top" className="flex flex-1 flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData }}
      />

      <SiteHeader />

      <main id="main" className="flex-1">
        <section
          aria-labelledby="hero-heading"
          className="relative overflow-hidden pb-10 pt-12 sm:pt-16 lg:pb-14 lg:pt-20"
        >
          <div
            aria-hidden="true"
            className="hero-grid pointer-events-none absolute inset-0"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-28 top-10 size-80 rounded-full bg-brand-300/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-10 size-[28rem] rounded-full bg-sky-300/35 blur-3xl"
          />
          <Snowflake
            aria-hidden="true"
            className="hero-float pointer-events-none absolute left-[5%] top-44 hidden size-11 text-brand-300/60 lg:block"
            strokeWidth={1.5}
          />
          <Snowflake
            aria-hidden="true"
            className="hero-float-slow pointer-events-none absolute right-[6%] top-32 hidden size-16 text-sky-300/55 lg:block"
            strokeWidth={1.3}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-[16%] top-24 hidden size-2.5 rounded-full bg-brand-300/80 lg:block"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-[17%] top-56 hidden size-2 rounded-full bg-sky-400/60 lg:block"
          />

          <div className="relative z-10 mx-auto max-w-4xl px-5 text-center sm:px-8">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/70 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-600 shadow-[0_10px_30px_-18px_rgba(11,29,54,0.45)] backdrop-blur sm:text-xs">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
              Live hourly forecast
              <span className="hidden sm:inline">
                {" "}· updated every 15 min
              </span>
            </p>

            <h1
              id="hero-heading"
              className="mt-6 text-balance text-[2.7rem] font-extrabold leading-[0.98] tracking-[-0.05em] text-ink-950 min-[420px]:text-[3.1rem] sm:text-6xl lg:text-[4.9rem]"
            >
              Will you get a{" "}
              <span className="bg-gradient-to-r from-brand-700 via-brand-600 to-sky-600 bg-clip-text pr-1 font-display font-normal italic tracking-[-0.025em] text-transparent">
                snow day?
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-balance text-base leading-7 text-ink-500 sm:text-lg sm:leading-8">
              Get your school&apos;s snow-day odds in seconds. Live local
              forecasts meet the way your district really makes the call.
            </p>
          </div>

          <div className="relative z-10 mx-auto mt-9 max-w-[1180px] px-4 sm:mt-11 sm:px-6 lg:px-8">
            <SnowDayCalculator
              initialPlace={DEFAULT_PLACE}
              initialForecast={initialForecast}
            />

            <ul
              aria-label="What makes Snowday different"
              className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-[13px] font-semibold text-ink-500"
            >
              {TRUST_POINTS.map((point) => (
                <li key={point} className="inline-flex items-center gap-2">
                  <span className="grid size-[18px] shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600">
                    <Check
                      aria-hidden="true"
                      className="size-3"
                      strokeWidth={3}
                    />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <HowItWorks />
        <FactorsSection />
        <FaqSection />
        <CtaSection />
      </main>

      <SiteFooter />
    </div>
  );
}
