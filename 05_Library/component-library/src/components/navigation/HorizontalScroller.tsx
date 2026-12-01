"use client";

import {
  Button,
  makeStyles,
  mergeClasses,
  tokens,
} from "@fluentui/react-components";
import {
  ChevronLeft20Regular,
  ChevronRight20Regular,
} from "@fluentui/react-icons";
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

const useStyles = makeStyles({
  root: {
    position: "relative",
  },
  viewport: {
    overflowX: "auto",
    scrollbarWidth: "thin",
    scrollBehavior: "smooth",
  },
  content: {
    display: "flex",
    gap: tokens.spacingHorizontalL,
    minWidth: "max-content",
    paddingInline: tokens.spacingHorizontalXL,
  },
  button: {
    position: "absolute",
    zIndex: 2,
    top: "50%",
    transform: "translateY(-50%)",
    background: "var(--color-surface)",
    boxShadow: tokens.shadow4,
  },
  left: {
    left: tokens.spacingHorizontalXS,
  },
  right: {
    right: tokens.spacingHorizontalXS,
  },
  hidden: {
    visibility: "hidden",
  },
});

export function HorizontalScroller({
  children,
  ariaLabel = "Scrollable content",
}: {
  children: ReactNode;
  ariaLabel?: string;
}) {
  const styles = useStyles();
  const viewportRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const update = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const max = viewport.scrollWidth - viewport.clientWidth;
    setCanLeft(viewport.scrollLeft > 1);
    setCanRight(viewport.scrollLeft < max - 1);
  };

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(viewport);
    if (viewport.firstElementChild) observer.observe(viewport.firstElementChild);
    viewport.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      viewport.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const move = (direction: -1 | 1) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    viewport.scrollBy({
      left: direction * Math.max(viewport.clientWidth * 0.8, 240),
      behavior: "smooth",
    });
  };

  return (
    <div className={styles.root}>
      <Button
        className={mergeClasses(
          styles.button,
          styles.left,
          !canLeft && styles.hidden,
        )}
        appearance="secondary"
        icon={<ChevronLeft20Regular />}
        aria-label={`${ariaLabel}: scroll left`}
        tabIndex={canLeft ? 0 : -1}
        onClick={() => move(-1)}
      />
      <div
        className={styles.viewport}
        ref={viewportRef}
        role="region"
        aria-label={ariaLabel}
        tabIndex={0}
      >
        <div className={styles.content}>{children}</div>
      </div>
      <Button
        className={mergeClasses(
          styles.button,
          styles.right,
          !canRight && styles.hidden,
        )}
        appearance="secondary"
        icon={<ChevronRight20Regular />}
        aria-label={`${ariaLabel}: scroll right`}
        tabIndex={canRight ? 0 : -1}
        onClick={() => move(1)}
      />
    </div>
  );
}
