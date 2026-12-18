"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { LucideIcon } from "lucide-react";
import {
  Check,
  Copy,
  Droplets,
  GraduationCap,
  Info,
  MapPin,
  RefreshCw,
  Snowflake,
  Thermometer,
  Wind,
  WifiOff,
} from "lucide-react";
import { LocationSearch } from "@/components/LocationSearch";
import { ProbabilityGauge } from "@/components/ProbabilityGauge";
import { WeatherGlyph } from "@/components/WeatherGlyph";
import { cn } from "@/lib/cn";
import {
  formatChipDay,
  formatDateLong,
  formatFetchedTime,
  formatMonthDay,
  formatOutlookLabel,
  formatSnow,
  formatTemp,
  formatWind,
  weatherForCode,
} from "@/lib/format";
import { DEFAULT_PLACE } from "@/lib/places";
import { loadSavedState, saveState, type SavedState } from "@/lib/preferences";
import { buildShareParams, buildShareUrl, parseShareParams } from "@/lib/share";
import {
  pickDefaultLead,
  predictAllDays,
} from "@/lib/snowday";
import type {
  ConfidenceLevel,
  DailyPrediction,
  FactorKey,
  FactorTone,
  Forecast,
  Place,
  SchoolProfile,
  SchoolSetting,
  SchoolType,
  ScoreFactor,
  UnitSystem,
  VerdictTone,
} from "@/lib/types";

type SnowDayCalculatorProps = {
  initialPlace: Place;
  initialForecast: Forecast | null;
};

const DEFAULT_PROFILE: SchoolProfile = {
  setting: "suburban",
  schoolType: "public",
};

function defaultUnitsFor(place: Place): UnitSystem {
  return place.countryCode === "US" ? "imperial" : "metric";
}

function matchesCoords(a: Place, b: Place): boolean {
  return (
    a.latitude.toFixed(4) === b.latitude.toFixed(4) &&
    a.longitude.toFixed(4) === b.longitude.toFixed(4)
  );
}

function syncAddressBar(
  place: Place,
  date: string | null,
  profile: SchoolProfile,
  unitPreference: UnitSystem | null,
): void {
  if (typeof window === "undefined") return;

  const isDefault =
    place.id === DEFAULT_PLACE.id && matchesCoords(place, DEFAULT_PLACE);
  const isDefaultProfile =
    profile.setting === "suburban" && profile.schoolType === "public";
  const units = unitPreference ?? defaultUnitsFor(place);
  const includeParams =
    !isDefault ||
    Boolean(date) ||
    !isDefaultProfile ||
    unitPreference !== null;

  const params = includeParams
    ? buildShareParams(place, date, profile, units)
    : null;
  const query = params ? `?${params.toString()}` : "";
  const nextUrl = `${window.location.pathname}${query}${window.location.hash}`;
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;

  if (currentUrl === nextUrl) return;
  window.history.replaceState(window.history.state, "", nextUrl);
}

const SETTING_OPTIONS: {
  value: SchoolSetting;
  label: string;
  title: string;
}[] = [
  {
    value: "urban",
    label: "Urban",
    title:
      "City district: more plows and shorter routes usually mean a lower chance of closing.",
  },
  {
    value: "suburban",
    label: "Suburban",
    title: "Suburban district: the baseline for the model.",
  },
  {
    value: "rural",
    label: "Rural",
    title:
      "Rural district: longer bus routes and fewer plows usually mean a higher chance of closing.",
  },
];

const TYPE_OPTIONS: {
  value: SchoolType;
  label: string;
  title: string;
}[] = [
  {
    value: "public",
    label: "Public",
    title: "Public school: follows the local district calendar.",
  },
  {
    value: "private",
    label: "Private",
    title:
      "Private school: sets its own calendar and often closes a little more readily.",
  },
  {
    value: "boarding",
    label: "Boarding",
    title:
      "Boarding school: students already live on campus, so closures are less common.",
  },
];

const FACTOR_ICONS: Record<FactorKey, LucideIcon> = {
  snow: Snowflake,
  wind: Wind,
  cold: Thermometer,
  profile: GraduationCap,
};

const FACTOR_TONE_STYLES: Record<
  FactorTone,
  { badge: string; icon: string; bar: string }
> = {
  positive: {
    badge: "bg-brand-50 text-brand-700",
    icon: "bg-brand-50 text-brand-600",
    bar: "bg-gradient-to-r from-brand-600 to-sky-400",
  },
  negative: {
    badge: "bg-slate-100 text-slate-600",
    icon: "bg-slate-100 text-slate-500",
    bar: "bg-slate-400",
  },
  neutral: {
    badge: "bg-ink-50 text-ink-500",
    icon: "bg-ink-50 text-ink-500",
    bar: "bg-ink-300",
  },
};

const VERDICT_STYLES: Record<VerdictTone, { badge: string; dot: string }> = {
  high: {
    badge: "border-brand-200 bg-brand-50 text-brand-700",
    dot: "bg-brand-500",
  },
  medium: {
    badge: "border-amber-200 bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },
  low: {
    badge: "border-slate-200 bg-slate-100 text-slate-600",
    dot: "bg-slate-400",
  },
};

const CONFIDENCE_DOT: Record<ConfidenceLevel, string> = {
  High: "bg-emerald-500",
  Medium: "bg-amber-400",
  Low: "bg-slate-400",
};

function legacyCopy(text: string): boolean {
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "0";
    textarea.style.left = "0";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    // Some browsers leave writeText pending behind a permission prompt.
    // Give it a moment, then fall back so the button never appears stuck.
    const attempt = navigator.clipboard.writeText(text).then(
      () => true,
      () => false,
    );
    const timeout = new Promise<boolean>((resolve) => {
      window.setTimeout(() => resolve(false), 700);
    });
    if (await Promise.race([attempt, timeout])) return true;
  }
  return legacyCopy(text);
}

function buildShareText(
  place: Place,
  prediction: DailyPrediction,
  profile: SchoolProfile,
  units: UnitSystem,
): string {
  return [
    `Snow day odds for ${place.label} — ${formatDateLong(prediction.date)}`,
    `${prediction.probability}% chance — ${prediction.verdict}.`,
    prediction.summary,
    `Snow: ${formatSnow(prediction.snowTotalCm, units)} · Feels like: ${formatTemp(prediction.minApparentC, units)} · Gusts: ${formatWind(prediction.maxGustKmh, units)}`,
    `Check yours: ${buildShareUrl(place, prediction.date, profile, units)}`,
  ].join("\n");
}

function FactorCard({ factor }: { factor: ScoreFactor }) {
  const Icon = FACTOR_ICONS[factor.key];
  const styles = FACTOR_TONE_STYLES[factor.tone];
  const rawWidth = Math.min(
    100,
    Math.round((Math.abs(factor.impact) / 1.6) * 100),
  );
  const width =
    factor.tone === "neutral" || rawWidth === 0 ? 0 : Math.max(6, rawWidth);
  const toneLabel =
    factor.tone === "positive"
      ? "Boosts odds"
      : factor.tone === "negative"
        ? "Lowers odds"
        : "Neutral";

  return (
    <article className="rounded-2xl border border-ink-100 bg-white p-4 shadow-[0_1px_0_rgba(11,29,54,0.03)]">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={cn(
              "grid size-8 shrink-0 place-items-center rounded-xl",
              styles.icon,
            )}
          >
            <Icon aria-hidden="true" className="size-4" strokeWidth={2.2} />
          </span>
          <h4 className="truncate text-[13px] font-extrabold tracking-[-0.01em] text-ink-950">
            {factor.label}
          </h4>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold",
            styles.badge,
          )}
        >
          {toneLabel}
        </span>
      </div>
      <p className="mt-3 text-xs leading-5 text-ink-500">{factor.detail}</p>
      <div
        aria-hidden="true"
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink-100"
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-500 ease-out",
            styles.bar,
          )}
          style={{ width: `${width}%` }}
        />
      </div>
    </article>
  );
}

function CalculatorSkeleton() {
  return (
    <div
      aria-busy="true"
      className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]"
    >
      <span className="sr-only">Loading live forecast…</span>
      <div className="border-b border-ink-100 p-6 sm:p-8 lg:border-b-0 lg:border-r">
        <div className="h-3 w-28 animate-pulse rounded-full bg-ink-100" />
        <div className="mt-3 h-7 w-56 max-w-full animate-pulse rounded-lg bg-ink-100" />
        <div className="mx-auto mt-8 size-52 animate-pulse rounded-full border-[14px] border-ink-100 bg-ink-50" />
        <div className="mx-auto mt-6 h-8 w-40 animate-pulse rounded-full bg-ink-100" />
        <div className="mx-auto mt-4 h-3.5 w-full max-w-sm animate-pulse rounded-full bg-ink-100" />
        <div className="mx-auto mt-2 h-3.5 w-2/3 max-w-xs animate-pulse rounded-full bg-ink-100" />
        <div className="mx-auto mt-7 h-11 w-44 animate-pulse rounded-2xl bg-ink-100" />
      </div>
      <div className="p-6 sm:p-8">
        <div className="flex gap-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="h-[76px] flex-1 animate-pulse rounded-2xl bg-ink-100"
            />
          ))}
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-[104px] animate-pulse rounded-2xl bg-ink-100"
            />
          ))}
        </div>
        <div className="mt-5 h-[132px] animate-pulse rounded-2xl bg-ink-100" />
      </div>
      <div className="border-t border-ink-100 bg-ink-50/50 px-6 py-6 sm:px-8 lg:col-span-2">
        <div className="h-4 w-44 animate-pulse rounded-full bg-ink-100" />
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-[124px] animate-pulse rounded-2xl bg-ink-100/80"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function ErrorState({
  message,
  onRetry,
}: {
  message: string | null;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center px-6 py-16 text-center sm:py-20"
    >
      <span className="grid size-14 place-items-center rounded-2xl bg-rose-50 text-rose-500">
        <WifiOff aria-hidden="true" className="size-6" />
      </span>
      <h3 className="mt-5 text-xl font-extrabold tracking-[-0.02em] text-ink-950">
        We couldn&apos;t reach the forecast.
      </h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-ink-500">
        {message ??
          "The live weather service did not respond. Please try again in a moment."}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-6 inline-flex h-11 items-center gap-2 rounded-2xl bg-ink-950 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-600"
      >
        <RefreshCw aria-hidden="true" className="size-4" />
        Try again
      </button>
    </div>
  );
}

export function SnowDayCalculator({
  initialPlace,
  initialForecast,
}: SnowDayCalculatorProps) {
  const initialUnits = defaultUnitsFor(initialPlace);
  const initialLead = initialForecast
    ? pickDefaultLead(
        predictAllDays(initialForecast, DEFAULT_PROFILE, initialUnits),
      )
    : 1;

  const [place, setPlace] = useState<Place>(initialPlace);
  const [forecast, setForecast] = useState<Forecast | null>(initialForecast);
  const [status, setStatus] = useState<"ready" | "loading" | "error">(
    initialForecast ? "ready" : "loading",
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [profile, setProfile] = useState<SchoolProfile>(DEFAULT_PROFILE);
  const [unitPreference, setUnitPreference] = useState<UnitSystem | null>(
    null,
  );
  const [selectedLead, setSelectedLead] = useState(initialLead);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">(
    "idle",
  );

  const units: UnitSystem = unitPreference ?? defaultUnitsFor(place);

  const profileRef = useRef(profile);
  const unitPreferenceRef = useRef<UnitSystem | null>(null);
  const confirmedPlaceRef = useRef(initialPlace);
  const requestRef = useRef(0);
  const activeControllerRef = useRef<AbortController | null>(null);

  const persistState = useCallback(
    (
      overrides: {
        place?: Place;
        profile?: SchoolProfile;
        unitPreference?: UnitSystem | null;
      } = {},
    ) => {
      const state: SavedState = {
        place: overrides.place ?? confirmedPlaceRef.current,
        profile: overrides.profile ?? profileRef.current,
        unitPreference:
          "unitPreference" in overrides
            ? (overrides.unitPreference ?? null)
            : unitPreferenceRef.current,
      };
      saveState(state);
    },
    [],
  );

  const loadForecast = useCallback(
    async (
      nextPlace: Place,
      preferredDate?: string,
      options: { persist?: boolean } = {},
    ) => {
      const requestId = requestRef.current + 1;
      requestRef.current = requestId;
      activeControllerRef.current?.abort();
      const controller = new AbortController();
      activeControllerRef.current = controller;
      const timeoutId = window.setTimeout(() => controller.abort(), 12000);

      setPlace(nextPlace);
      setStatus("loading");
      setErrorMessage(null);
      setCopyState("idle");

      try {
        const params = new URLSearchParams({
          lat: nextPlace.latitude.toFixed(4),
          lon: nextPlace.longitude.toFixed(4),
        });
        const response = await fetch(`/api/forecast?${params.toString()}`, {
          signal: controller.signal,
        });
        const data = (await response.json().catch(() => null)) as
          | (Forecast & { error?: string })
          | null;

        if (!response.ok || !data || !data.hourly || !data.daily) {
          throw new Error("Forecast unavailable");
        }
        if (requestId !== requestRef.current) return;

        const nextUnits = unitPreferenceRef.current ?? defaultUnitsFor(nextPlace);
        const nextPredictions = predictAllDays(
          data,
          profileRef.current,
          nextUnits,
        );
        const preferred = preferredDate
          ? nextPredictions.find((item) => item.date === preferredDate)
          : undefined;

        setForecast(data);
        confirmedPlaceRef.current = nextPlace;
        if (options.persist !== false) {
          persistState({ place: nextPlace });
        }
        setSelectedLead(
          preferred ? preferred.leadDays : pickDefaultLead(nextPredictions),
        );
        setStatus("ready");
        syncAddressBar(
          nextPlace,
          preferred?.date ?? null,
          profileRef.current,
          unitPreferenceRef.current,
        );
      } catch {
        if (requestId !== requestRef.current) return;
        setStatus("error");
        setErrorMessage(
          `We couldn't load the live forecast for ${nextPlace.label}. Check your connection and try again.`,
        );
      } finally {
        window.clearTimeout(timeoutId);
        if (activeControllerRef.current === controller) {
          activeControllerRef.current = null;
        }
      }
    },
    [persistState],
  );

  // Restore saved preferences after hydration. Shared links win over saved
  // state, and do not overwrite it until the visitor changes something.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const saved = loadSavedState();
      const shared = parseShareParams(window.location.search);
      const rawParams = new URLSearchParams(window.location.search);
      const hasRawPlaceParams = rawParams.has("lat") || rawParams.has("lon");
      const fromSharedLink = Boolean(
        shared.place || shared.profile || shared.units || shared.date,
      );

      let nextProfile = profileRef.current;
      let nextUnitPreference = unitPreferenceRef.current;
      if (saved) {
        nextProfile = saved.profile;
        nextUnitPreference = saved.unitPreference;
      }
      if (shared.profile) nextProfile = shared.profile;
      if (shared.units) nextUnitPreference = shared.units;

      if (saved || shared.profile || shared.units) {
        profileRef.current = nextProfile;
        unitPreferenceRef.current = nextUnitPreference;
        setProfile(nextProfile);
        setUnitPreference(nextUnitPreference);
      }

      const candidate = shared.place ?? saved?.place ?? null;
      if (
        candidate &&
        initialForecast &&
        matchesCoords(candidate, initialPlace)
      ) {
        confirmedPlaceRef.current = candidate;
        if (
          candidate.id !== initialPlace.id ||
          candidate.label !== initialPlace.label
        ) {
          setPlace(candidate);
        }
        if (shared.date) {
          const nextPredictions = predictAllDays(
            initialForecast,
            nextProfile,
            nextUnitPreference ?? defaultUnitsFor(initialPlace),
          );
          const preferred = nextPredictions.find(
            (item) => item.date === shared.date,
          );
          if (preferred) setSelectedLead(preferred.leadDays);
        }
        return;
      }

      if (candidate) {
        void loadForecast(candidate, shared.date ?? undefined, {
          persist: !fromSharedLink,
        });
        return;
      }

      // If the server could not pre-load the default forecast, retry from the
      // browser so the first paint is never blocked.
      if (!initialForecast) {
        void loadForecast(initialPlace);
      } else if (hasRawPlaceParams) {
        // Drop broken coordinates from the address bar and show the default.
        syncAddressBar(
          initialPlace,
          null,
          nextProfile,
          nextUnitPreference,
        );
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [initialForecast, initialPlace, loadForecast]);

  useEffect(() => {
    return () => {
      requestRef.current += 1;
      activeControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (copyState === "idle") return;
    const timer = window.setTimeout(() => setCopyState("idle"), 2600);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  const handleSelectPlace = useCallback(
    (nextPlace: Place) => {
      void loadForecast(nextPlace);
    },
    [loadForecast],
  );

  const predictions = useMemo(
    () => (forecast ? predictAllDays(forecast, profile, units) : []),
    [forecast, profile, units],
  );

  const selected = useMemo(
    () =>
      predictions.find((item) => item.leadDays === selectedLead) ??
      predictions[0] ??
      null,
    [predictions, selectedLead],
  );

  const activeWeather = weatherForCode(selected?.weatherCode ?? 0);

  const statItems = selected
    ? [
        {
          label: "Snowfall",
          value: formatSnow(selected.snowTotalCm, units),
          hint: "impact window",
          Icon: Snowflake,
          tint: "bg-brand-50 text-brand-600",
        },
        {
          label: "Feels like",
          value: formatTemp(selected.minApparentC, units),
          hint: "morning low",
          Icon: Thermometer,
          tint: "bg-sky-50 text-sky-600",
        },
        {
          label: "Wind gusts",
          value: formatWind(selected.maxGustKmh, units),
          hint: "peak 5am to 3pm",
          Icon: Wind,
          tint: "bg-indigo-50 text-indigo-600",
        },
        {
          label: "Precip chance",
          value: `${selected.precipChance}%`,
          hint: "impact window",
          Icon: Droplets,
          tint: "bg-cyan-50 text-cyan-600",
        },
      ]
    : [];

  function handleDaySelect(lead: number) {
    setSelectedLead(lead);
    setCopyState("idle");
    const nextPrediction = predictions.find((item) => item.leadDays === lead);
    if (nextPrediction) {
      syncAddressBar(
        confirmedPlaceRef.current,
        nextPrediction.date,
        profileRef.current,
        unitPreferenceRef.current,
      );
    }
  }

  function handleProfileChange(patch: Partial<SchoolProfile>) {
    const nextProfile = { ...profileRef.current, ...patch };
    profileRef.current = nextProfile;
    setProfile(nextProfile);
    setCopyState("idle");
    persistState({ profile: nextProfile });
    syncAddressBar(
      confirmedPlaceRef.current,
      selected?.date ?? null,
      nextProfile,
      unitPreferenceRef.current,
    );
  }

  function handleUnitChange(nextUnits: UnitSystem) {
    unitPreferenceRef.current = nextUnits;
    setUnitPreference(nextUnits);
    setCopyState("idle");
    persistState({ unitPreference: nextUnits });
    syncAddressBar(
      confirmedPlaceRef.current,
      selected?.date ?? null,
      profileRef.current,
      nextUnits,
    );
  }

  async function handleCopy() {
    if (!selected) return;
    const copied = await copyTextToClipboard(
      buildShareText(place, selected, profileRef.current, units),
    );
    setCopyState(copied ? "copied" : "error");
  }

  const liveMessage =
    status === "loading"
      ? `Loading the live forecast for ${place.label}.`
      : status === "error"
        ? (errorMessage ?? "The forecast is unavailable.")
        : selected
          ? `${place.label}, ${formatDateLong(selected.date)}: ${selected.probability} percent chance of a snow day. ${selected.verdict}.`
          : "";

  return (
    <section id="calculator" aria-labelledby="calculator-heading">
      <p
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {liveMessage}
      </p>

      <div className="rounded-[2rem] border border-white/80 bg-white/85 shadow-[0_40px_90px_-36px_rgba(15,58,130,0.35),0_12px_30px_-18px_rgba(15,35,70,0.16)] ring-1 ring-ink-950/[0.04] backdrop-blur-xl">
        <div className="flex flex-col gap-4 px-4 py-4 sm:px-7 sm:py-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 to-sky-400 text-white shadow-[0_10px_24px_-8px_rgba(28,130,255,0.65)]">
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.4),transparent_45%)]"
              />
              <Snowflake
                aria-hidden="true"
                className="relative size-[22px]"
                strokeWidth={2.3}
              />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2
                  id="calculator-heading"
                  className="truncate text-[1.05rem] font-extrabold tracking-[-0.025em] text-ink-950"
                >
                  Snow Day Calculator
                </h2>
                <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-emerald-700 sm:inline-flex">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  Live
                </span>
              </div>
              <p className="mt-1 flex items-center gap-1 text-xs font-medium text-ink-400">
                <MapPin aria-hidden="true" className="size-3 shrink-0" />
                <span className="truncate">
                  {status === "loading"
                    ? `Loading ${place.label}…`
                    : place.label}
                </span>
              </p>
            </div>
          </div>

          <LocationSearch
            onSelect={handleSelectPlace}
            loading={status === "loading"}
          />
        </div>

        <div className="overflow-hidden rounded-b-[2rem] border-t border-ink-100/80">
          {status === "error" ? (
            <ErrorState
              message={errorMessage}
              onRetry={() => {
                void loadForecast(place);
              }}
            />
          ) : status === "loading" || !selected || !forecast ? (
            <CalculatorSkeleton />
          ) : (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]">
                <section
                  aria-label="Snow day prediction"
                  className="result-panel relative min-w-0 overflow-hidden border-b border-ink-100 p-6 sm:p-8 lg:border-b-0 lg:border-r"
                >
                  <Snowflake
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-12 -right-12 size-60 text-brand-500/[0.05]"
                    strokeWidth={0.8}
                  />

                  <div className="relative">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
                      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-600">
                        {formatOutlookLabel(selected.date, selected.leadDays)}
                      </p>
                      <span
                        title={selected.confidenceDetail}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-ink-100 bg-white/85 px-2.5 py-1 text-[11px] font-bold text-ink-500 shadow-sm"
                      >
                        <span
                          className={cn(
                            "size-1.5 rounded-full",
                            CONFIDENCE_DOT[selected.confidence],
                          )}
                        />
                        {selected.confidence} confidence
                      </span>
                    </div>
                    <h3 className="mt-2 text-[1.45rem] font-extrabold leading-tight tracking-[-0.035em] text-ink-950 sm:text-[1.6rem] xl:text-[1.75rem]">
                      {formatDateLong(selected.date)}
                    </h3>
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-ink-400">
                      <WeatherGlyph
                        kind={activeWeather.kind}
                        className="size-3.5 shrink-0 text-brand-500"
                      />
                      <span className="truncate">
                        {activeWeather.label} · {place.label}
                      </span>
                    </p>
                  </div>

                  <div className="relative mt-5 flex justify-center sm:mt-6">
                    <ProbabilityGauge
                      probability={selected.probability}
                      tone={selected.tone}
                      size={232}
                    />
                  </div>

                  <div className="relative mt-4 text-center">
                    <span
                      className={cn(
                        "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13px] font-extrabold",
                        VERDICT_STYLES[selected.tone].badge,
                      )}
                    >
                      <span
                        className={cn(
                          "size-1.5 rounded-full",
                          VERDICT_STYLES[selected.tone].dot,
                        )}
                      />
                      {selected.verdict}
                    </span>
                    <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-ink-500">
                      {selected.summary}
                    </p>
                  </div>

                  <div className="relative mt-6 flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleCopy}
                      className={cn(
                        "inline-flex h-11 items-center justify-center gap-2 rounded-2xl px-4 text-[13px] font-bold text-white shadow-[0_12px_26px_-14px_rgba(11,29,54,0.7)] transition",
                        copyState === "copied"
                          ? "bg-emerald-600"
                          : "bg-ink-950 hover:bg-brand-600",
                      )}
                    >
                      {copyState === "copied" ? (
                        <Check aria-hidden="true" className="size-4" />
                      ) : (
                        <Copy aria-hidden="true" className="size-4" />
                      )}
                      {copyState === "copied"
                        ? "Copied!"
                        : copyState === "error"
                          ? "Try copy again"
                          : "Copy summary"}
                    </button>

                    <div
                      role="group"
                      aria-label="Temperature and snow units"
                      className="inline-flex h-11 items-center rounded-2xl border border-ink-200/90 bg-white p-1 shadow-sm"
                    >
                      <button
                        type="button"
                        aria-pressed={units === "imperial"}
                        aria-label="Use Fahrenheit, inches, and miles per hour"
                        title="Fahrenheit, inches, mph"
                        onClick={() => handleUnitChange("imperial")}
                        className={cn(
                          "h-9 rounded-xl px-3 text-xs font-extrabold transition",
                          units === "imperial"
                            ? "bg-ink-950 text-white shadow-sm"
                            : "text-ink-500 hover:text-ink-950",
                        )}
                      >
                        °F
                      </button>
                      <button
                        type="button"
                        aria-pressed={units === "metric"}
                        aria-label="Use Celsius, centimeters, and kilometers per hour"
                        title="Celsius, centimeters, km/h"
                        onClick={() => handleUnitChange("metric")}
                        className={cn(
                          "h-9 rounded-xl px-3 text-xs font-extrabold transition",
                          units === "metric"
                            ? "bg-ink-950 text-white shadow-sm"
                            : "text-ink-500 hover:text-ink-950",
                        )}
                      >
                        °C
                      </button>
                    </div>
                  </div>

                  <span aria-live="polite" className="sr-only">
                    {copyState === "copied"
                      ? "Summary copied to clipboard."
                      : copyState === "error"
                        ? "Copy failed. Select and copy the summary manually."
                        : ""}
                  </span>

                  <p className="relative mt-4 text-center text-[11px] font-medium leading-5 text-ink-400">
                    Forecast updated{" "}
                    {formatFetchedTime(
                      forecast.fetchedAt,
                      forecast.utcOffsetSeconds,
                    )}{" "}
                    local time · Not an official closing notice.
                  </p>
                </section>

                <section
                  aria-label="Forecast details and school profile"
                  className="min-w-0 p-6 xl:p-8"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-extrabold tracking-[-0.01em] text-ink-950">
                      Pick a day
                    </h3>
                    <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-400">
                      7-day outlook
                    </span>
                  </div>

                  <div
                    className="no-scrollbar -mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1.5"
                    role="group"
                    aria-label="Choose a forecast day"
                  >
                    {predictions.map((prediction) => {
                      const isSelected =
                        prediction.leadDays === selected.leadDays;
                      const chipTone = isSelected
                        ? "bg-white/20 text-white"
                        : prediction.tone === "high"
                          ? "bg-brand-50 text-brand-700"
                          : prediction.tone === "medium"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-ink-50 text-ink-500";

                      return (
                        <button
                          key={prediction.date}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => handleDaySelect(prediction.leadDays)}
                          className={cn(
                            "flex min-w-[64px] shrink-0 flex-col items-center gap-0.5 rounded-2xl border px-2.5 py-2.5 text-center transition-all duration-200",
                            isSelected
                              ? "border-brand-600 bg-brand-600 text-white shadow-[0_12px_26px_-12px_rgba(13,103,234,0.8)]"
                              : "border-ink-100 bg-white text-ink-700 hover:border-brand-200 hover:bg-brand-50/40",
                          )}
                        >
                          <span
                            className={cn(
                              "text-[10px] font-bold uppercase tracking-[0.1em]",
                              isSelected ? "text-white/75" : "text-ink-400",
                            )}
                          >
                            {formatChipDay(
                              prediction.date,
                              prediction.leadDays,
                            )}
                          </span>
                          <span className="text-xs font-bold">
                            {formatMonthDay(prediction.date)}
                          </span>
                          <span
                            className={cn(
                              "mt-1 inline-flex min-w-[42px] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-extrabold tabular-nums",
                              chipTone,
                            )}
                          >
                            {prediction.probability}%
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
                    {statItems.map(({ label, value, hint, Icon, tint }) => (
                      <div
                        key={label}
                        className="rounded-2xl border border-ink-100 bg-white p-3.5 shadow-[0_1px_0_rgba(11,29,54,0.03)]"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "grid size-7 shrink-0 place-items-center rounded-lg",
                              tint,
                            )}
                          >
                            <Icon
                              aria-hidden="true"
                              className="size-3.5"
                              strokeWidth={2.2}
                            />
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-ink-400">
                            {label}
                          </span>
                        </div>
                        <p className="mt-2.5 text-[1.35rem] font-extrabold leading-none tracking-[-0.035em] text-ink-950 tabular-nums">
                          {value}
                        </p>
                        <p className="mt-1.5 text-[11px] font-medium text-ink-400">
                          {hint}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 rounded-2xl border border-ink-100 bg-ink-50/70 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                      <h4 className="text-sm font-extrabold tracking-[-0.01em] text-ink-950">
                        Your school
                      </h4>
                      <span className="text-[11px] font-medium text-ink-400">
                        Saved in this browser
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <fieldset className="min-w-0">
                        <legend className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-400">
                          District setting
                        </legend>
                        <div className="mt-1.5 flex rounded-xl border border-ink-100 bg-white p-1">
                          {SETTING_OPTIONS.map((option) => (
                            <button
                              key={option.value}
                              type="button"
                              title={option.title}
                              aria-pressed={profile.setting === option.value}
                              onClick={() =>
                                handleProfileChange({
                                  setting: option.value,
                                })
                              }
                              className={cn(
                                "h-8 flex-1 rounded-lg px-2 text-xs font-bold transition",
                                profile.setting === option.value
                                  ? "bg-brand-600 text-white shadow-[0_6px_14px_-6px_rgba(13,103,234,0.75)]"
                                  : "text-ink-500 hover:text-ink-950",
                              )}
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </fieldset>

                      <fieldset className="min-w-0">
                        <legend className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-400">
                          School type
                        </legend>
                        <div className="mt-1.5 flex rounded-xl border border-ink-100 bg-white p-1">
                          {TYPE_OPTIONS.map((option) => (
                            <button
                              key={option.value}
                              type="button"
                              title={option.title}
                              aria-pressed={profile.schoolType === option.value}
                              onClick={() =>
                                handleProfileChange({
                                  schoolType: option.value,
                                })
                              }
                              className={cn(
                                "h-8 flex-1 rounded-lg px-2 text-xs font-bold transition",
                                profile.schoolType === option.value
                                  ? "bg-brand-600 text-white shadow-[0_6px_14px_-6px_rgba(13,103,234,0.75)]"
                                  : "text-ink-500 hover:text-ink-950",
                              )}
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </fieldset>
                    </div>

                    <p className="mt-3 text-[11px] leading-4 text-ink-400">
                      Rural districts and private schools tend to close more
                      readily. Urban and boarding schools tend to hold classes.
                    </p>
                  </div>
                </section>
              </div>

              <section
                aria-label="Score factors"
                className="border-t border-ink-100 bg-[#f8fbff] px-6 py-6 sm:px-8 sm:py-7"
              >
                <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-400">
                      Why this score
                    </p>
                    <h3 className="mt-1 text-base font-extrabold tracking-[-0.015em] text-ink-950">
                      What&apos;s driving your odds
                    </h3>
                  </div>
                  <p className="text-[11px] font-medium text-ink-400">
                    Bars show each signal&apos;s pull on the final score.
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {selected.factors.map((factor) => (
                    <FactorCard key={factor.key} factor={factor} />
                  ))}
                </div>

                <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-ink-400">
                  <Info
                    aria-hidden="true"
                    className="mt-0.5 size-3.5 shrink-0"
                  />
                  <span>
                    {selected.confidenceDetail} This is a planning estimate, not
                    an official school closing notice.
                  </span>
                </p>
              </section>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
