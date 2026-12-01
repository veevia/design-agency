import {
  Server20Regular,
  WeatherMoon20Regular,
  WeatherSunny20Regular,
} from "@fluentui/react-icons";
import type { ReactNode } from "react";
import type { BasemapMode } from "@/lib/map-engine/types";
import { cn } from "@/lib/utils";

export interface BasemapSwitcherProps {
  value: BasemapMode;
  pmtilesAppearance: "light" | "dark";
  onChange: (mode: BasemapMode) => void;
  onTogglePmtilesAppearance: () => void;
}

const BASEMAP_OPTIONS: ReadonlyArray<{
  id: BasemapMode;
  label: string;
  shortLabel: string;
  icon: ReactNode;
}> = [
  {
    id: "light",
    label: "Light basemap",
    shortLabel: "Light",
    icon: <WeatherSunny20Regular className="size-4 shrink-0" />,
  },
  {
    id: "dark",
    label: "Dark basemap",
    shortLabel: "Dark",
    icon: <WeatherMoon20Regular className="size-4 shrink-0" />,
  },
  {
    id: "pmtiles",
    label: "Self-hosted PMTiles archive",
    shortLabel: "PMTiles",
    icon: <Server20Regular className="size-4 shrink-0" />,
  },
];

export function BasemapSwitcher({
  value,
  pmtilesAppearance,
  onChange,
  onTogglePmtilesAppearance,
}: BasemapSwitcherProps) {
  return (
    <div
      role="group"
      aria-label="Basemap source switcher"
      className="bg-card/95 border-border flex flex-wrap items-center gap-1 rounded-lg border p-1 shadow-sm backdrop-blur-md"
    >
      {BASEMAP_OPTIONS.map((option) => {
        const active = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            aria-label={option.label}
            onClick={() => onChange(option.id)}
            className={cn(
              "inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors",
              "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
              active
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-foreground hover:bg-muted",
            )}
          >
            {option.icon}
            <span>{option.shortLabel}</span>
          </button>
        );
      })}

      {value === "pmtiles" && (
        <button
          type="button"
          onClick={onTogglePmtilesAppearance}
          aria-label={`Switch PMTiles theme to ${pmtilesAppearance === "dark" ? "light" : "dark"}`}
          className="border-border text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
        >
          {pmtilesAppearance === "dark" ? (
            <WeatherMoon20Regular className="size-4" />
          ) : (
            <WeatherSunny20Regular className="size-4" />
          )}
          <span>{pmtilesAppearance === "dark" ? "Dark" : "Light"}</span>
        </button>
      )}
    </div>
  );
}
