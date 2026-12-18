"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  LoaderCircle,
  LocateFixed,
  MapPin,
  Search,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { POPULAR_PLACES } from "@/lib/places";
import type { Place } from "@/lib/types";

type SearchState = "idle" | "loading" | "success" | "empty" | "error";

type LocationSearchProps = {
  onSelect: (place: Place) => void;
  loading?: boolean;
};

type PlacesPayload = {
  places?: Place[];
  error?: string;
};

export function LocationSearch({
  onSelect,
  loading = false,
}: LocationSearchProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [searchState, setSearchState] = useState<SearchState>("idle");
  const [suggestions, setSuggestions] = useState<Place[]>([]);
  const [highlighted, setHighlighted] = useState(-1);
  const [locationMessage, setLocationMessage] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [retryTick, setRetryTick] = useState(0);

  const pendingSubmitRef = useRef(false);
  const requestSeqRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const trimmedQuery = query.trim();
  const showPopular = trimmedQuery.length === 0;
  const options = showPopular ? POPULAR_PLACES : suggestions;

  const pick = useCallback(
    (place: Place) => {
      onSelect(place);
      setQuery("");
      setSuggestions([]);
      setSearchState("idle");
      setOpen(false);
      setHighlighted(-1);
      setLocationMessage(null);
      pendingSubmitRef.current = false;
      inputRef.current?.blur();
    },
    [onSelect],
  );

  useEffect(() => {
    if (!trimmedQuery) return;

    const seq = ++requestSeqRef.current;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      const timeout = window.setTimeout(() => controller.abort(), 12000);
      try {
        const response = await fetch(
          `/api/places?q=${encodeURIComponent(trimmedQuery)}`,
          { signal: controller.signal },
        );
        const data = (await response.json().catch(() => ({}))) as PlacesPayload;
        if (seq !== requestSeqRef.current) return;
        if (!response.ok) {
          throw new Error(data.error ?? "Place search failed.");
        }

        const places = Array.isArray(data.places) ? data.places : [];
        if (places.length === 0) {
          setSuggestions([]);
          setSearchState("empty");
          pendingSubmitRef.current = false;
          return;
        }
        if (pendingSubmitRef.current) {
          pendingSubmitRef.current = false;
          pick(places[0]);
          return;
        }
        setSuggestions(places);
        setHighlighted(0);
        setSearchState("success");
      } catch {
        if (seq !== requestSeqRef.current) return;
        setSuggestions([]);
        setSearchState("error");
        pendingSubmitRef.current = false;
      } finally {
        window.clearTimeout(timeout);
      }
    }, 240);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
      requestSeqRef.current += 1;
    };
  }, [trimmedQuery, retryTick, pick]);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  const activeOptionId =
    open && highlighted >= 0 && highlighted < options.length
      ? `place-option-${showPopular ? "popular" : "result"}-${highlighted}`
      : undefined;

  useEffect(() => {
    if (!activeOptionId) return;
    document
      .getElementById(activeOptionId)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeOptionId]);

  function handleChange(value: string) {
    setQuery(value);
    setLocationMessage(null);
    setHighlighted(-1);
    setOpen(true);
    pendingSubmitRef.current = false;
    if (value.trim()) {
      setSearchState("loading");
    } else {
      setSearchState("idle");
      setSuggestions([]);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLocationMessage(null);

    if (!trimmedQuery) {
      setOpen(true);
      setHighlighted(-1);
      inputRef.current?.focus();
      return;
    }

    setOpen(true);

    if (searchState === "success" && suggestions.length > 0) {
      const index = Math.min(
        Math.max(highlighted, 0),
        suggestions.length - 1,
      );
      pick(suggestions[index]);
      return;
    }

    if (searchState === "error") {
      setSearchState("loading");
      pendingSubmitRef.current = true;
      setRetryTick((value) => value + 1);
      return;
    }

    if (searchState === "loading") {
      pendingSubmitRef.current = true;
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      if (options.length === 0) return;
      setHighlighted((current) =>
        current < 0 ? 0 : (current + 1) % options.length,
      );
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      if (options.length === 0) return;
      setHighlighted((current) =>
        current <= 0 ? options.length - 1 : current - 1,
      );
      return;
    }

    if (event.key === "Escape") {
      if (open) {
        event.preventDefault();
        setOpen(false);
        setHighlighted(-1);
      }
      return;
    }

    if (event.key === "Enter") {
      const canPickHighlighted =
        open &&
        highlighted >= 0 &&
        highlighted < options.length &&
        (showPopular || searchState === "success");
      if (canPickHighlighted) {
        event.preventDefault();
        pick(options[highlighted]);
      }
    }
  }

  function handleLocate() {
    setLocationMessage(null);
    if (!("geolocation" in navigator)) {
      setLocationMessage(
        "Location is not available in this browser. Search for a city or ZIP instead.",
      );
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(
            `/api/places?lat=${latitude.toFixed(4)}&lon=${longitude.toFixed(4)}`,
          );
          const data = (await response.json().catch(() => ({}))) as PlacesPayload;
          const place = data.places?.[0];
          if (!response.ok || !place) {
            throw new Error(data.error ?? "Location lookup failed.");
          }
          setLocating(false);
          pick(place);
        } catch {
          setLocating(false);
          setLocationMessage(
            "We found your coordinates but could not name the place. Search for your city instead.",
          );
          setOpen(true);
        }
      },
      (error) => {
        setLocating(false);
        setLocationMessage(
          error.code === error.PERMISSION_DENIED
            ? "Location access is blocked. Search for a city or ZIP instead."
            : "We could not get your location. Search for a city or ZIP instead.",
        );
        setOpen(true);
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    );
  }

  return (
    <div ref={containerRef} className="relative w-full lg:w-[430px]">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex items-center gap-1.5 rounded-2xl border border-ink-200/90 bg-white p-1.5 pl-3.5 shadow-[0_8px_24px_-16px_rgba(11,29,54,0.35)] transition focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-500/10"
      >
        <Search
          aria-hidden="true"
          className="size-4 shrink-0 text-ink-400"
          strokeWidth={2.2}
        />
        <label htmlFor="place-search" className="sr-only">
          Search for a city, town, or US ZIP code
        </label>
        <input
          ref={inputRef}
          id="place-search"
          type="text"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          autoCapitalize="words"
          spellCheck={false}
          placeholder="City or ZIP"
          value={query}
          onChange={(event) => handleChange(event.target.value)}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          role="combobox"
          aria-expanded={open}
          aria-controls={open ? "place-options" : undefined}
          aria-autocomplete="list"
          aria-activedescendant={activeOptionId}
          className="h-9 min-w-0 flex-1 bg-transparent text-sm font-semibold text-ink-950 outline-none placeholder:font-medium placeholder:text-ink-400"
        />
        <button
          type="button"
          onClick={handleLocate}
          disabled={locating || loading}
          aria-label="Use my current location"
          title="Use my current location"
          className="grid size-9 shrink-0 place-items-center rounded-xl text-ink-400 transition hover:bg-brand-50 hover:text-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {locating ? (
            <LoaderCircle
              aria-hidden="true"
              className="size-4 animate-spin"
            />
          ) : (
            <LocateFixed aria-hidden="true" className="size-[17px]" />
          )}
        </button>
        <button
          type="submit"
          disabled={loading || locating}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-ink-950 px-3.5 text-xs font-bold text-white shadow-sm transition hover:bg-brand-600 disabled:cursor-wait disabled:opacity-60"
        >
          {loading ? (
            <LoaderCircle
              aria-hidden="true"
              className="size-3.5 animate-spin"
            />
          ) : null}
          Check
        </button>
      </form>

      {locationMessage ? (
        <p
          role="alert"
          className="mt-2 px-1 text-xs font-medium leading-5 text-rose-600"
        >
          {locationMessage}
        </p>
      ) : null}

      {open ? (
        <div className="absolute inset-x-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-ink-100 bg-white p-2 shadow-[0_24px_60px_-18px_rgba(11,29,54,0.38)]">
          {showPopular ? (
            <>
              <div className="flex items-center justify-between px-2 pb-1.5 pt-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-400">
                  Popular places
                </p>
                <span className="text-[11px] font-medium text-ink-400">
                  Tap to load
                </span>
              </div>
              <div
                id="place-options"
                role="listbox"
                aria-label="Popular places"
                className="grid grid-cols-1 gap-0.5 sm:grid-cols-2"
              >
                {POPULAR_PLACES.map((place, index) => (
                  <button
                    key={place.id}
                    id={`place-option-popular-${index}`}
                    type="button"
                    role="option"
                    aria-selected={highlighted === index}
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setHighlighted(index)}
                    onClick={() => pick(place)}
                    className={cn(
                      "flex items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[13px] font-semibold text-ink-700 transition",
                      highlighted === index
                        ? "bg-brand-50 text-brand-700"
                        : "hover:bg-ink-50",
                    )}
                  >
                    <MapPin
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-brand-500"
                    />
                    <span className="truncate">{place.label}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div
              id="place-options"
              role="listbox"
              aria-label="Place suggestions"
              className="max-h-72 overflow-y-auto"
            >
              {searchState === "loading" ? (
                <div className="flex items-center gap-2.5 px-3 py-4 text-sm text-ink-500">
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 animate-spin text-brand-500"
                  />
                  Searching places…
                </div>
              ) : null}

              {searchState === "error" ? (
                <div className="px-3 py-4 text-sm leading-6 text-ink-500">
                  Place search is unavailable right now. Press{" "}
                  <span className="font-semibold text-ink-700">Check</span> to
                  try again.
                </div>
              ) : null}

              {searchState === "empty" ? (
                <div className="px-3 py-4 text-sm leading-6 text-ink-500">
                  No places found. Try a city, town, or 5-digit US ZIP code.
                </div>
              ) : null}

              {searchState === "success"
                ? suggestions.map((place, index) => (
                    <button
                      key={place.id}
                      id={`place-option-result-${index}`}
                      type="button"
                      role="option"
                      aria-selected={highlighted === index}
                      onMouseDown={(event) => event.preventDefault()}
                      onMouseEnter={() => setHighlighted(index)}
                      onClick={() => pick(place)}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition",
                        highlighted === index
                          ? "bg-brand-50"
                          : "hover:bg-ink-50",
                      )}
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
                        <MapPin aria-hidden="true" className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-ink-900">
                          {place.name}
                        </span>
                        <span className="block truncate text-xs text-ink-400">
                          {[place.admin1, place.country]
                            .filter(Boolean)
                            .join(", ")}
                        </span>
                      </span>
                      {place.countryCode ? (
                        <span className="rounded-md bg-ink-50 px-1.5 py-0.5 text-[10px] font-bold text-ink-400">
                          {place.countryCode}
                        </span>
                      ) : null}
                    </button>
                  ))
                : null}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
