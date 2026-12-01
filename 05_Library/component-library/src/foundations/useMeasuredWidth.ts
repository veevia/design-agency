"use client";

import { useEffect, useState } from "react";

/**
 * Tracks an element's rendered width so fixed-size chart engines can follow
 * their container instead of overflowing it.
 */
export function useMeasuredWidth<T extends HTMLElement>(fallback: number) {
  const [node, setNode] = useState<T | null>(null);
  const [width, setWidth] = useState(fallback);

  useEffect(() => {
    if (!node || typeof ResizeObserver === "undefined") return;
    const update = () => {
      const next = Math.floor(node.getBoundingClientRect().width);
      if (next > 0) setWidth(next);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);

  return [setNode, width] as const;
}
