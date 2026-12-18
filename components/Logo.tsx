import { Snowflake } from "lucide-react";
import { cn } from "@/lib/cn";

type LogoProps = {
  className?: string;
  tone?: "dark" | "light";
};

export function Logo({ className, tone = "dark" }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-[12px] bg-gradient-to-br from-brand-600 via-brand-500 to-sky-400 text-white shadow-[0_8px_20px_-6px_rgba(28,130,255,0.65)]">
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.45),transparent_45%)]"
        />
        <Snowflake
          aria-hidden="true"
          className="relative size-[19px]"
          strokeWidth={2.4}
        />
      </span>
      <span
        className={cn(
          "text-[1.3rem] font-extrabold leading-none tracking-[-0.05em]",
          tone === "dark" ? "text-ink-950" : "text-white",
        )}
      >
        snowday
        <span className={tone === "dark" ? "text-brand-500" : "text-sky-300"}>
          .
        </span>
      </span>
    </span>
  );
}
