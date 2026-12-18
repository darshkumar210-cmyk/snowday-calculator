import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Sun,
} from "lucide-react";
import type { WeatherKind } from "@/lib/format";

type WeatherGlyphProps = {
  kind: WeatherKind;
  className?: string;
};

export function WeatherGlyph({ kind, className }: WeatherGlyphProps) {
  const shared = {
    "aria-hidden": true as const,
    className,
    strokeWidth: 2,
  };

  switch (kind) {
    case "clear":
      return <Sun {...shared} />;
    case "partly":
      return <CloudSun {...shared} />;
    case "cloudy":
      return <Cloud {...shared} />;
    case "fog":
      return <CloudFog {...shared} />;
    case "rain":
      return <CloudRain {...shared} />;
    case "snow":
      return <CloudSnow {...shared} />;
    case "thunder":
      return <CloudLightning {...shared} />;
  }
}
