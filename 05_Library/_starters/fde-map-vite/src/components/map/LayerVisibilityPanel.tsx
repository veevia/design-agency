import {
  ChevronDown20Regular,
  ChevronUp20Regular,
  Layer20Regular,
  Navigation20Regular,
} from "@fluentui/react-icons";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  REGION_PRESETS,
  SAMPLE_OPERATIONAL_SITES,
} from "@/lib/map-engine/sample-data";
import type {
  FlyToTarget,
  LayerGroupId,
  LayerVisibilityState,
} from "@/lib/map-engine/types";

export interface LayerVisibilityPanelProps {
  visibility: LayerVisibilityState;
  featureCounts: {
    sites: number;
    zones: number;
  };
  hasSampleData: boolean;
  defaultExpanded?: boolean;
  onToggleLayer: (layer: LayerGroupId, nextVisible: boolean) => void;
  onFlyToPreset: (target: FlyToTarget) => void;
  onSelectSite?: (siteId: string) => void;
  onToggleDatasetEmptyState: () => void;
}

const LAYER_ROWS: ReadonlyArray<{
  id: LayerGroupId;
  label: string;
  description: string;
}> = [
  {
    id: "zones",
    label: "Service zones",
    description: "Regional SLA polygons and hover state",
  },
  {
    id: "clusters",
    label: "Clustered sites",
    description: "GPU point clusters and status nodes",
  },
  {
    id: "labels",
    label: "Site callouts",
    description: "Station codes at unclustered zoom",
  },
];

export function LayerVisibilityPanel({
  visibility,
  featureCounts,
  hasSampleData,
  defaultExpanded = true,
  onToggleLayer,
  onFlyToPreset,
  onSelectSite,
  onToggleDatasetEmptyState,
}: LayerVisibilityPanelProps) {
  const [expanded, setExpanded] = useState<boolean>(defaultExpanded);

  return (
    <section
      aria-label="Map layers and region navigation"
      className="bg-card/95 border-border w-full rounded-xl border shadow-sm backdrop-blur-md md:max-w-xs"
    >
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <div className="flex items-center gap-2">
          <Layer20Regular className="text-brand-accent size-5 shrink-0" />
          <div>
            <h2 className="text-sm font-semibold leading-tight">
              Map layers
            </h2>
            <p className="text-muted-foreground text-xs">
              {featureCounts.sites} sites · {featureCounts.zones} zones
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-expanded={expanded}
          aria-label={expanded ? "Collapse map layers panel" : "Expand map layers panel"}
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded ? (
            <ChevronUp20Regular className="size-5" />
          ) : (
            <ChevronDown20Regular className="size-5" />
          )}
        </Button>
      </div>

      {expanded && (
        <div className="space-y-3 px-3 pb-3">
          <Separator />

          <div className="space-y-1" role="group" aria-label="Layer visibility toggles">
            {LAYER_ROWS.map((row) => {
              const checked = visibility[row.id];
              const switchId = `layer-switch-${row.id}`;
              const disabled = row.id === "labels" && !visibility.clusters;
              return (
                <label
                  key={row.id}
                  htmlFor={switchId}
                  className="hover:bg-muted/70 flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg px-2 py-1.5 transition-colors"
                >
                  <span className="min-w-0">
                    <span className="block text-sm font-medium leading-snug">
                      {row.label}
                    </span>
                    <span className="text-muted-foreground block text-xs leading-snug">
                      {row.description}
                    </span>
                  </span>
                  <Switch
                    id={switchId}
                    checked={checked}
                    disabled={disabled}
                    aria-label={`Toggle ${row.label}`}
                    onCheckedChange={(next) => onToggleLayer(row.id, next)}
                  />
                </label>
              );
            })}
          </div>

          <Separator />

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
                <Navigation20Regular className="size-3.5" />
                Region focus
              </span>
              <Badge variant="secondary">FlyTo</Badge>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {REGION_PRESETS.map((preset) => (
                <Button
                  key={preset.id}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    onFlyToPreset({ center: preset.center, zoom: preset.zoom })
                  }
                  className="justify-center text-xs"
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          </div>

          {hasSampleData && onSelectSite && (
            <>
              <Separator />
              <div className="space-y-1.5">
                <span className="text-muted-foreground block text-xs font-medium">
                  Inspect site (keyboard &amp; touch)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_OPERATIONAL_SITES.features.slice(0, 4).map((site) => (
                    <Button
                      key={site.properties.id}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onSelectSite(site.properties.id)}
                      aria-label={`Inspect ${site.properties.code} ${site.properties.name}`}
                      className="font-mono text-xs"
                    >
                      {site.properties.code}
                    </Button>
                  ))}
                </div>
              </div>
            </>
          )}

          <Separator />

          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground text-xs">
              {hasSampleData ? "Telemetry loaded" : "Empty GeoJSON state"}
            </span>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onToggleDatasetEmptyState}
              className="text-xs"
            >
              {hasSampleData ? "Simulate empty" : "Restore data"}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
