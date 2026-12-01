"use client";

import {
  Button,
  InteractionTag,
  InteractionTagPrimary,
  makeStyles,
  mergeClasses,
  tokens,
} from "@fluentui/react-components";
import {
  Copy20Regular,
  ShareAndroid20Regular,
  ThumbDislike20Regular,
  ThumbLike20Regular,
} from "@fluentui/react-icons";
import type { ReactNode } from "react";
import { AgentIdChip } from "./AgentIdentity";
import {
  DataStateView,
  type DataStateDetails,
  type DataViewStatus,
} from "../feedback/DataStateView";

const useStyles = makeStyles({
  actionRow: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXXS,
  },
  userRow: {
    display: "flex",
    justifyContent: "flex-end",
  },
  userBubble: {
    maxWidth: "72ch",
    padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalL}`,
    borderRadius: `${tokens.borderRadiusLarge} ${tokens.borderRadiusLarge} 0 ${tokens.borderRadiusLarge}`,
    background: "var(--color-surface-sunken)",
    color: "var(--color-ink)",
    lineHeight: tokens.lineHeightBase400,
  },
  suggestions: {
    display: "flex",
    flexWrap: "wrap",
    gap: tokens.spacingHorizontalS,
  },
  chain: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: 0,
    margin: 0,
    padding: 0,
    listStyleType: "none",
  },
  chainItem: {
    display: "grid",
    gridTemplateColumns: "12px minmax(0, 1fr)",
    gap: tokens.spacingHorizontalM,
    paddingBottom: tokens.spacingVerticalL,
  },
  dot: {
    width: "10px",
    height: "10px",
    marginTop: "5px",
    border: `2px solid var(--color-line-control)`,
    borderRadius: tokens.borderRadiusCircular,
    background: "var(--color-surface)",
  },
  agentDot: {
    border: `2px solid var(--color-accent)`,
  },
  humanDot: {
    border: `2px solid var(--color-ink)`,
  },
  chainBody: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXXS,
  },
  chainHeader: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacingHorizontalM,
  },
  chainActor: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
    fontWeight: tokens.fontWeightSemibold,
  },
  chainTime: {
    color: "var(--color-ink-tertiary)",
    fontSize: tokens.fontSizeBase200,
  },
  chainDetail: {
    color: "var(--color-ink-secondary)",
    lineHeight: tokens.lineHeightBase300,
  },
});

export type AssistantActionsProps = {
  onCopy?: () => void;
  onShare?: () => void;
  onLike?: () => void;
  onDislike?: () => void;
};

export function AssistantActions({
  onCopy,
  onShare,
  onLike,
  onDislike,
}: AssistantActionsProps) {
  const styles = useStyles();
  return (
    <div className={styles.actionRow} role="group" aria-label="Response actions">
      <Button appearance="transparent" aria-label="Copy" icon={<Copy20Regular />} onClick={onCopy} />
      <Button appearance="transparent" aria-label="Share" icon={<ShareAndroid20Regular />} onClick={onShare} />
      <Button appearance="transparent" aria-label="Like" icon={<ThumbLike20Regular />} onClick={onLike} />
      <Button appearance="transparent" aria-label="Dislike" icon={<ThumbDislike20Regular />} onClick={onDislike} />
    </div>
  );
}

export function AssistantUserBubble({ children }: { children: ReactNode }) {
  const styles = useStyles();
  return (
    <div className={styles.userRow}>
      <div className={styles.userBubble}>{children}</div>
    </div>
  );
}

export function SuggestionList({
  dataState = "ready",
  dataStateDetails,
  suggestions,
  onSelect,
}: {
  /** Loading, error and empty states for the data body; defaults to "ready". */
  dataState?: DataViewStatus;
  dataStateDetails?: DataStateDetails;
  suggestions: string[];
  onSelect: (suggestion: string) => void;
}) {
  const styles = useStyles();
  return (
    <DataStateView status={dataState} variant="inline" {...dataStateDetails}>
      <div className={styles.suggestions} role="group" aria-label="Suggested follow-ups">
        {suggestions.map((suggestion) => (
          <InteractionTag
            key={suggestion}
            appearance="outline"
            shape="circular"
            size="small"
          >
            <InteractionTagPrimary onClick={() => onSelect(suggestion)}>
              {suggestion}
            </InteractionTagPrimary>
          </InteractionTag>
        ))}
      </div>
    </DataStateView>
  );
}

export type AgentResponseChainEvent = {
  actor: "agent" | "human";
  name: string;
  agentId?: string;
  timestamp?: string;
  action: string;
  detail?: ReactNode;
};

export function AgentResponseChain({
  dataState = "ready",
  dataStateDetails,
  events,
}: {
  /** Loading, error and empty states for the data body; defaults to "ready". */
  dataState?: DataViewStatus;
  dataStateDetails?: DataStateDetails;
  events: AgentResponseChainEvent[];
}) {
  const styles = useStyles();
  return (
    <DataStateView status={dataState} {...dataStateDetails}>
      <ol className={styles.chain}>
        {events.map((event, index) => (
          <li className={styles.chainItem} key={`${event.name}-${index}`}>
            <span
              className={mergeClasses(
                styles.dot,
                event.actor === "agent" ? styles.agentDot : styles.humanDot,
              )}
              aria-hidden
            />
            <div className={styles.chainBody}>
              <div className={styles.chainHeader}>
                <span className={styles.chainActor}>
                  {event.name}
                  {event.agentId ? <AgentIdChip id={event.agentId} /> : null}
                </span>
                {event.timestamp ? (
                  <span className={styles.chainTime}>{event.timestamp}</span>
                ) : null}
              </div>
              <strong>{event.action}</strong>
              {event.detail ? <div className={styles.chainDetail}>{event.detail}</div> : null}
            </div>
          </li>
        ))}
      </ol>
    </DataStateView>
  );
}
