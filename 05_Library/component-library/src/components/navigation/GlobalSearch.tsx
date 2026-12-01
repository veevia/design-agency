"use client";

import {
  Combobox,
  makeStyles,
  mergeClasses,
  Option,
  OptionGroup,
  Spinner,
  tokens,
  useFluent,
} from "@fluentui/react-components";
import { Search20Regular } from "@fluentui/react-icons";
import { useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";

export type GlobalSearchResult = {
  id: string;
  title: string;
  meta?: ReactNode;
  icon?: ReactElement;
};

export type GlobalSearchGroup = {
  id: string;
  label: string;
  results: GlobalSearchResult[];
};

export type GlobalSearchProps = {
  /** Results grouped by kind, already filtered for the current query. */
  groups: GlobalSearchGroup[];
  query: string;
  onQueryChange: (query: string) => void;
  onSelect: (result: GlobalSearchResult, group: GlobalSearchGroup) => void;
  placeholder?: string;
  ariaLabel: string;
  /** `mod+k` focuses the search from anywhere: Ctrl+K, or Cmd+K on macOS. */
  shortcut?: "mod+k";
  loading?: boolean;
  loadingLabel?: string;
  /** Second line of the no-results row: what to try next. */
  emptyHint?: ReactNode;
  /** Shown before anything is typed when there are no suggestions. */
  idleHint?: ReactNode;
};

const separator = "::";

const useStyles = makeStyles({
  root: {
    position: "relative",
    display: "block",
    width: "min(480px, 100%)",
    minWidth: 0,
  },
  combobox: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) auto",
    width: "100%",
    minWidth: 0,
    paddingLeft: "24px",
  },
  comboboxWithHint: {
    paddingRight: "64px",
  },
  input: {
    minWidth: 0,
    width: "100%",
  },
  searchIcon: {
    position: "absolute",
    top: "50%",
    left: tokens.spacingHorizontalS,
    zIndex: 1,
    transform: "translateY(-50%)",
    color: "var(--color-ink-tertiary)",
    pointerEvents: "none",
  },
  hint: {
    position: "absolute",
    top: "50%",
    right: tokens.spacingHorizontalS,
    zIndex: 1,
    transform: "translateY(-50%)",
    padding: `0 ${tokens.spacingHorizontalXS}`,
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    borderRadius: tokens.borderRadiusSmall,
    background: "var(--color-surface-muted)",
    color: "var(--color-ink-secondary)",
    fontFamily: "inherit",
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
    whiteSpace: "nowrap",
    pointerEvents: "none",
  },
  listbox: {
    maxHeight: "min(420px, 60vh)",
  },
  option: {
    alignItems: "flex-start",
    minWidth: 0,
  },
  optionBody: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXXS,
    minWidth: 0,
  },
  optionBodyIcon: {
    gridTemplateColumns: "20px minmax(0, 1fr)",
    columnGap: tokens.spacingHorizontalS,
  },
  optionIcon: {
    display: "flex",
    paddingTop: "1px",
    color: "var(--color-ink-tertiary)",
  },
  optionCopy: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXXS,
    minWidth: 0,
  },
  optionTitle: {
    overflowWrap: "anywhere",
  },
  optionMeta: {
    color: "var(--color-ink-tertiary)",
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
    overflowWrap: "anywhere",
  },
  status: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
    color: "var(--color-ink-secondary)",
  },
  statusCopy: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXXS,
    minWidth: 0,
  },
});

function useIsApplePlatform() {
  const [apple, setApple] = useState(false);
  useEffect(() => {
    const platform =
      (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData
        ?.platform ?? navigator.platform;
    setApple(/mac|iphone|ipad|ipod/i.test(platform));
  }, []);
  return apple;
}

/**
 * Global search with grouped results on a freeform Fluent Combobox, so arrow
 * keys, Enter and Escape follow the listbox pattern. The consumer owns the
 * query and filtering; this component owns the shortcut, loading, empty and
 * grouped presentation.
 */
export function GlobalSearch({
  groups,
  query,
  onQueryChange,
  onSelect,
  placeholder = "Search",
  ariaLabel,
  shortcut,
  loading = false,
  loadingLabel = "Searching…",
  emptyHint = "Check the spelling or try a broader term.",
  idleHint = "Type to search.",
}: GlobalSearchProps) {
  const styles = useStyles();
  const inputRef = useRef<HTMLInputElement>(null);
  const { targetDocument } = useFluent();
  const apple = useIsApplePlatform();
  const visibleGroups = groups.filter((group) => group.results.length > 0);
  const trimmed = query.trim();

  useEffect(() => {
    if (!shortcut || !targetDocument) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    targetDocument.addEventListener("keydown", onKeyDown);
    return () => targetDocument.removeEventListener("keydown", onKeyDown);
  }, [shortcut, targetDocument]);

  const statusRow = (value: string, text: string, content: ReactNode) => (
    <Option className={styles.option} value={value} text={text} checkIcon={null} disabled>
      <span className={styles.status}>{content}</span>
    </Option>
  );

  let notice: ReactNode = null;
  if (loading) {
    notice = statusRow(
      "__loading",
      loadingLabel,
      <>
        <Spinner size="tiny" aria-hidden />
        <span>{loadingLabel}</span>
      </>,
    );
  } else if (visibleGroups.length === 0) {
    notice = trimmed
      ? statusRow(
          "__empty",
          `No results for “${trimmed}”`,
          <span className={styles.statusCopy}>
            <strong>{`No results for “${trimmed}”`}</strong>
            <span className={styles.optionMeta}>{emptyHint}</span>
          </span>,
        )
      : statusRow("__idle", typeof idleHint === "string" ? idleHint : "Type to search", idleHint);
  }

  const showHint = Boolean(shortcut) && query.length === 0;

  return (
    <div className={styles.root}>
      <Search20Regular className={styles.searchIcon} aria-hidden />
      <Combobox
        ref={inputRef}
        className={mergeClasses(styles.combobox, showHint && styles.comboboxWithHint)}
        input={{ className: styles.input }}
        listbox={{ className: styles.listbox }}
        freeform
        value={query}
        selectedOptions={[]}
        placeholder={placeholder}
        aria-label={ariaLabel}
        aria-keyshortcuts={shortcut ? (apple ? "Meta+K" : "Control+K") : undefined}
        expandIcon={null}
        onChange={(event) => onQueryChange(event.target.value)}
        onOptionSelect={(_, data) => {
          const [groupId, resultId] = (data.optionValue ?? "").split(separator);
          const group = groups.find((candidate) => candidate.id === groupId);
          const result = group?.results.find((candidate) => candidate.id === resultId);
          if (group && result) onSelect(result, group);
        }}
      >
        {notice}
        {visibleGroups.map((group) => (
          <OptionGroup key={group.id} label={group.label}>
            {group.results.map((result) => (
              <Option
                className={styles.option}
                key={result.id}
                value={`${group.id}${separator}${result.id}`}
                text={result.title}
                checkIcon={null}
              >
                <span className={mergeClasses(styles.optionBody, result.icon && styles.optionBodyIcon)}>
                  {result.icon ? (
                    <span className={styles.optionIcon} aria-hidden>
                      {result.icon}
                    </span>
                  ) : null}
                  <span className={styles.optionCopy}>
                    <span className={styles.optionTitle}>{result.title}</span>
                    {result.meta ? <span className={styles.optionMeta}>{result.meta}</span> : null}
                  </span>
                </span>
              </Option>
            ))}
          </OptionGroup>
        ))}
      </Combobox>
      {showHint ? (
        <kbd className={styles.hint} aria-hidden>
          {apple ? "⌘K" : "Ctrl K"}
        </kbd>
      ) : null}
    </div>
  );
}
