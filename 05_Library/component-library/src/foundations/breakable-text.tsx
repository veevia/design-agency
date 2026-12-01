import type { ReactNode } from "react";

/**
 * Text that wraps inside long identifiers at their seams: after each "_" and
 * before a file extension's ".". "monthly_water_usage.csv" wraps as
 * "monthly_water_usage" and ".csv", and "MISSING_PRODUCTION" as "MISSING_"
 * and "PRODUCTION", instead of at whichever letter meets the edge. Spaces
 * stay break points, and numbers such as "0.842" never split.
 */
export function breakableText(text: string): ReactNode {
  const parts = text.split(/(?<=_)|(?=\.[A-Za-z])/);
  if (parts.length === 1) return text;
  return parts.flatMap((part, index) => (index === 0 ? [part] : [<wbr key={index} />, part]));
}
