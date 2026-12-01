import {
  CheckmarkCircle20Regular,
  Dismiss20Regular,
  ErrorCircle20Regular,
  Location20Regular,
  Warning20Regular,
} from "@fluentui/react-icons";
import { useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import type { InspectedFeature, OperationalStatus } from "@/lib/map-engine/types";
import { cn } from "@/lib/utils";

export interface FeatureInspectorProps {
  feature: InspectedFeature | null;
  isMobile: boolean;
  resolvedTheme?: "light" | "dark";
  onClose: () => void;
  onZoomToFeature: (coordinates: [number, number]) => void;
}

function StatusBadge({ status }: { status: OperationalStatus }) {
  const config: Record<
    OperationalStatus,
    { label: string; className: string; icon: React.ReactNode }
  > = {
    healthy: {
      label: "Healthy",
      className:
        "bg-status-success-soft text-status-success border-status-success/25",
      icon: <CheckmarkCircle20Regular className="size-3.5" />,
    },
    degraded: {
      label: "Degraded",
      className:
        "bg-status-warning-soft text-status-warning border-status-warning/25",
      icon: <Warning20Regular className="size-3.5" />,
    },
    critical: {
      label: "Critical",
      className:
        "bg-status-error-soft text-status-error border-status-error/25",
      icon: <ErrorCircle20Regular className="size-3.5" />,
    },
  };
  const current = config[status];
  return (
    <Badge variant="outline" className={cn("gap-1 border", current.className)}>
      {current.icon}
      <span>{current.label}</span>
    </Badge>
  );
}

function FeatureMetricsGrid({ feature }: { feature: InspectedFeature }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        {feature.metrics.map((metric) => (
          <div
            key={metric.label}
            className="bg-muted/60 border-border rounded-lg border px-3 py-2"
          >
            <div className="text-muted-foreground text-xs">{metric.label}</div>
            <div className="font-mono text-sm font-semibold">{metric.value}</div>
          </div>
        ))}
      </div>

      <div className="text-muted-foreground flex items-center justify-between rounded-md px-1 font-mono text-xs">
        <span>
          Lng {feature.coordinates[0].toFixed(4)} · Lat{" "}
          {feature.coordinates[1].toFixed(4)}
        </span>
        <span className="capitalize">{feature.featureType}</span>
      </div>
    </div>
  );
}

export function FeatureInspector({
  feature,
  isMobile,
  resolvedTheme = "light",
  onClose,
  onZoomToFeature,
}: FeatureInspectorProps) {
  useEffect(() => {
    if (!feature || isMobile) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [feature, isMobile, onClose]);

  if (isMobile) {
    return (
      <Drawer
        open={feature !== null}
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
      >
        <DrawerContent
          data-testid="mobile-feature-drawer"
          data-theme={resolvedTheme}
          className={cn(
            "bg-background text-foreground pb-[max(1rem,env(safe-area-inset-bottom))]",
            resolvedTheme === "dark" && "dark",
          )}
        >
          {feature && (
            <>
              <DrawerHeader className="text-left">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <DrawerTitle className="text-base">
                      {feature.title}
                    </DrawerTitle>
                    <DrawerDescription>{feature.subtitle}</DrawerDescription>
                  </div>
                  <StatusBadge status={feature.status} />
                </div>
              </DrawerHeader>

              <div className="px-4">
                <FeatureMetricsGrid feature={feature} />
              </div>

              <DrawerFooter className="flex-row gap-2 pt-4">
                <Button
                  type="button"
                  variant="default"
                  className="flex-1"
                  onClick={() => onZoomToFeature(feature.coordinates)}
                >
                  <Location20Regular className="size-4" />
                  <span>Focus location</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                >
                  Close details
                </Button>
              </DrawerFooter>
            </>
          )}
        </DrawerContent>
      </Drawer>
    );
  }

  if (!feature) {
    return null;
  }

  return (
    <Card
      role="region"
      aria-label="Selected feature details"
      data-testid="desktop-feature-inspector"
      className="bg-card/95 border-border w-88 gap-4 py-4 shadow-md backdrop-blur-md"
    >
      <CardHeader className="px-4">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <StatusBadge status={feature.status} />
            </div>
            <CardTitle className="pt-1 text-base leading-snug">
              {feature.title}
            </CardTitle>
            <CardDescription className="text-xs">
              {feature.subtitle}
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close feature inspector"
            onClick={onClose}
          >
            <Dismiss20Regular className="size-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="px-4">
        <FeatureMetricsGrid feature={feature} />
      </CardContent>

      <CardFooter className="gap-2 px-4">
        <Button
          type="button"
          variant="default"
          size="sm"
          className="flex-1"
          onClick={() => onZoomToFeature(feature.coordinates)}
        >
          <Location20Regular className="size-4" />
          <span>Zoom to feature</span>
        </Button>
      </CardFooter>
    </Card>
  );
}
