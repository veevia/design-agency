"use client";

import { useEffect } from "react";

function resetTabsterSentinels() {
  if (typeof document === "undefined") return;
  document
    .querySelectorAll<HTMLElement>(
      '[data-tabster-dummy][aria-hidden="true"], div[aria-hidden="true"] [data-tabster-dummy]',
    )
    .forEach((node) => {
      node.tabIndex = -1;
    });
}

/**
 * Neutralizes focusable Tabster focus-trap sentinels left inside closed or
 * unmounting Fluent v9 Dialog portal wrappers so ARIA-hidden containers never
 * retain tabIndex=0 elements.
 */
export function useTabsterSentinelReset(open: boolean) {
  useEffect(() => {
    if (open || typeof window === "undefined") return;
    resetTabsterSentinels();
    const frame = window.requestAnimationFrame(resetTabsterSentinels);
    const timer = window.setTimeout(resetTabsterSentinels, 50);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [open]);

  useEffect(() => () => resetTabsterSentinels(), []);
}
