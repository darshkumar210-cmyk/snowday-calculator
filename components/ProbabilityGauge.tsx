"use client";

import { useId } from "react";
import type { VerdictTone } from "@/lib/types";

type ProbabilityGaugeProps = {
  probability: number;
  tone: VerdictTone;
  size?: number;
};

const TONE_COLORS: Record<
  VerdictTone,
  { from: string; to: string; glow: string }
> = {
  high: {
    from: "#1D6BFF",
    to: "#4CC9FF",
    glow: "rgba(29, 107, 255, 0.24)",
  },
  medium: {
    from: "#F59E0B",
    to: "#FBBF24",
    glow: "rgba(245, 158, 11, 0.22)",
  },
  low: {
    from: "#64748B",
    to: "#94A3B8",
    glow: "rgba(100, 116, 139, 0.18)",
  },
};

const RADIUS = 100;
const STROKE = 14;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function ProbabilityGauge({
  probability,
  tone,
  size = 236,
}: ProbabilityGaugeProps) {
  const gradientId = useId().replace(/:/g, "");
  const colors = TONE_COLORS[tone];
  const clamped = Math.min(100, Math.max(0, probability));
  const dashOffset = CIRCUMFERENCE * (1 - clamped / 100);

  return (
    <div
      className="relative"
      style={{ width: size, height: size }}
    >
      <div
        aria-hidden="true"
        className="absolute inset-8 rounded-full blur-2xl"
        style={{ background: colors.glow }}
      />
      <svg
        viewBox="0 0 240 240"
        className="relative size-full -rotate-90"
        role="img"
        aria-label={`${clamped} percent chance of a snow day`}
      >
        <defs>
          <linearGradient
            id={gradientId}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor={colors.from} />
            <stop offset="100%" stopColor={colors.to} />
          </linearGradient>
        </defs>
        <circle
          cx="120"
          cy="120"
          r="86"
          fill="none"
          stroke="rgba(13, 103, 234, 0.08)"
          strokeWidth="1.5"
          strokeDasharray="2 6"
        />
        <circle
          cx="120"
          cy="120"
          r={RADIUS}
          fill="none"
          stroke="#E7EFF9"
          strokeWidth={STROKE}
        />
        <circle
          cx="120"
          cy="120"
          r={RADIUS}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          style={{
            transition:
              "stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
      </svg>
      <div
        aria-hidden="true"
        className="absolute inset-0 flex flex-col items-center justify-center text-center"
      >
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-400">
          Chance
        </span>
        <span className="mt-1 text-[3.45rem] font-extrabold leading-none tracking-[-0.065em] text-ink-950 tabular-nums">
          {clamped}
          <span className="ml-0.5 align-top text-[1.55rem] font-extrabold tracking-[-0.03em] text-ink-400">
            %
          </span>
        </span>
        <span className="mt-2 text-[11px] font-semibold text-ink-400">
          of a snow day
        </span>
      </div>
    </div>
  );
}
