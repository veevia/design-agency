import type * as GeoJSON from "geojson";

export interface GeoJsonValidationResult<
  T extends GeoJSON.FeatureCollection = GeoJSON.FeatureCollection,
> {
  valid: boolean;
  sanitized: T;
  invalidCount: number;
  issues: string[];
}

function inspectPosition(
  position: GeoJSON.Position,
  featureLabel: string,
): string | null {
  if (!Array.isArray(position) || position.length < 2) {
    return `${featureLabel}: coordinate pair is missing [longitude, latitude].`;
  }
  const lng = position[0];
  const lat = position[1];
  if (typeof lng !== "number" || typeof lat !== "number" || !Number.isFinite(lng) || !Number.isFinite(lat)) {
    return `${featureLabel}: non-numeric coordinate [${String(lng)}, ${String(lat)}].`;
  }
  if (Math.abs(lat) > 90 && Math.abs(lat) <= 180 && Math.abs(lng) <= 90) {
    return `${featureLabel}: latitude ${lat} is outside [-90, 90] while ${lng} fits [-90, 90] — coordinates appear swapped ([lat, lng] instead of GeoJSON [lng, lat]).`;
  }
  if (lng < -180 || lng > 180) {
    return `${featureLabel}: longitude ${lng} is outside valid [-180, 180] bounds.`;
  }
  if (lat < -90 || lat > 90) {
    return `${featureLabel}: latitude ${lat} is outside valid [-90, 90] bounds.`;
  }
  return null;
}

function inspectGeometry(
  geometry: GeoJSON.Geometry | null | undefined,
  featureLabel: string,
): string | null {
  if (!geometry) {
    return `${featureLabel}: geometry is null or undefined.`;
  }
  switch (geometry.type) {
    case "Point":
      return inspectPosition(geometry.coordinates, featureLabel);
    case "MultiPoint":
    case "LineString":
      for (const pos of geometry.coordinates) {
        const err = inspectPosition(pos, featureLabel);
        if (err) return err;
      }
      return null;
    case "MultiLineString":
    case "Polygon":
      for (const ring of geometry.coordinates) {
        for (const pos of ring) {
          const err = inspectPosition(pos, featureLabel);
          if (err) return err;
        }
      }
      return null;
    case "MultiPolygon":
      for (const poly of geometry.coordinates) {
        for (const ring of poly) {
          for (const pos of ring) {
            const err = inspectPosition(pos, featureLabel);
            if (err) return err;
          }
        }
      }
      return null;
    case "GeometryCollection":
      for (const child of geometry.geometries) {
        const err = inspectGeometry(child, featureLabel);
        if (err) return err;
      }
      return null;
    default:
      return `${featureLabel}: unsupported GeoJSON geometry type.`;
  }
}

/**
 * Validates GeoJSON `[longitude, latitude]` bounds across every feature before
 * passing untrusted API payloads to WebGL. Catches swapped `[lat, lng]` pairs
 * and strips invalid features so valid map features continue rendering safely.
 */
export function validateGeoJsonCoordinates<
  T extends GeoJSON.FeatureCollection = GeoJSON.FeatureCollection,
>(collection: T): GeoJsonValidationResult<T> {
  if (
    !collection ||
    collection.type !== "FeatureCollection" ||
    !Array.isArray(collection.features)
  ) {
    return {
      valid: false,
      sanitized: { type: "FeatureCollection", features: [] } as unknown as T,
      invalidCount: 1,
      issues: ["GeoJSON payload is not a valid FeatureCollection."],
    };
  }

  const validFeatures: GeoJSON.Feature[] = [];
  const issues: string[] = [];

  collection.features.forEach((feature, index) => {
    const props = (feature?.properties ?? {}) as Record<string, unknown>;
    const rawId = props.code ?? props.id ?? feature?.id ?? `#${index}`;
    const label = `Feature "${String(rawId)}"`;
    const issue = inspectGeometry(feature?.geometry, label);
    if (issue) {
      issues.push(issue);
    } else {
      validFeatures.push(feature);
    }
  });

  return {
    valid: issues.length === 0,
    sanitized: {
      ...collection,
      features: validFeatures,
    } as T,
    invalidCount: issues.length,
    issues,
  };
}
