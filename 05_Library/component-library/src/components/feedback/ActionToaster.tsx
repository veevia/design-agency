"use client";

import {
  Button,
  makeStyles,
  mergeClasses,
  Toast,
  ToastBody,
  Toaster,
  ToastFooter,
  ToastTitle,
  ToastTrigger,
  tokens,
  useId,
  useToastController,
  type ToastPosition,
} from "@fluentui/react-components";
import { Dismiss16Regular } from "@fluentui/react-icons";
import { useCallback, useRef, type ReactNode } from "react";
import { useDesignProfile } from "../../foundations/WorkspaceProvider";

export type ActionToastIntent = "success" | "warning" | "error" | "info";

export type ActionToastOptions = {
  intent: ActionToastIntent;
  title: ReactNode;
  description?: ReactNode;
  /** Label for the single follow-up action, such as "Undo" or "Try again". */
  actionLabel?: string;
  onAction?: () => void;
  /**
   * Milliseconds before the toast leaves. Defaults to 5 s, or 8 s when the
   * toast carries an action so there is time to reach it. Use -1 to keep it
   * until dismissed.
   */
  timeout?: number;
  dismissLabel?: string;
  /**
   * Reuse an id to replace a toast in place (for example "Syncing…" →
   * "Synced") instead of stacking a duplicate; the update is re-announced.
   */
  toastId?: string;
};

export type ActionToasterProps = {
  toasterId?: string;
  position?: ToastPosition;
  /** Most toasts visible at once; older ones queue. */
  limit?: number;
};

export const defaultActionToasterId = "shared-core-action-toaster";

const useStyles = makeStyles({
  toast: {
    maxWidth: "100%",
  },
  // DESIGN.md toast recipe: Ink fill, white text, 8 px corners, 12 px 18 px padding.
  inkToast: {
    padding: `${tokens.spacingVerticalM} 18px`,
    borderRadius: tokens.borderRadiusMedium,
    border: 0,
    background: "var(--color-ink)",
    color: "var(--color-on-primary)",
  },
  title: {
    overflowWrap: "anywhere",
  },
  inkTitle: {
    color: "var(--color-on-primary)",
  },
  body: {
    color: "var(--color-ink-secondary)",
    overflowWrap: "anywhere",
  },
  inkBody: {
    color: "var(--color-on-primary)",
  },
  inkDismiss: {
    color: "var(--color-on-primary)",
    ":hover": {
      color: "var(--color-on-primary)",
    },
  },
  footer: {
    gap: tokens.spacingHorizontalS,
  },
});

function ActionToastContent({
  title,
  description,
  actionLabel,
  onAction,
  inkBar = false,
  dismissLabel = "Dismiss notification",
}: Omit<ActionToastOptions, "intent" | "timeout" | "toastId"> & { inkBar?: boolean }) {
  const styles = useStyles();
  return (
    <Toast className={mergeClasses(styles.toast, inkBar && styles.inkToast)}>
      <ToastTitle
        className={mergeClasses(styles.title, inkBar && styles.inkTitle)}
        media={inkBar ? null : undefined}
        action={
          <ToastTrigger disableButtonEnhancement>
            <Button
              appearance="transparent"
              size="small"
              className={inkBar ? styles.inkDismiss : undefined}
              icon={<Dismiss16Regular />}
              aria-label={dismissLabel}
            />
          </ToastTrigger>
        }
      >
        {title}
      </ToastTitle>
      {description ? (
        <ToastBody className={mergeClasses(styles.body, inkBar && styles.inkBody)}>
          {description}
        </ToastBody>
      ) : null}
      {actionLabel && onAction ? (
        <ToastFooter className={styles.footer}>
          <ToastTrigger disableButtonEnhancement>
            <Button appearance="secondary" size="small" onClick={onAction}>
              {actionLabel}
            </Button>
          </ToastTrigger>
        </ToastFooter>
      ) : null}
    </Toast>
  );
}

/** Mount once near the app root; `useActionToast` dispatches into it. */
export function ActionToaster({
  toasterId = defaultActionToasterId,
  position,
  limit = 3,
}: ActionToasterProps) {
  const inkBar = useDesignProfile().states?.toast === "ink-bar";
  const resolvedPosition = position ?? (inkBar ? "bottom" : "bottom-end");
  return (
    <Toaster
      toasterId={toasterId}
      position={resolvedPosition}
      limit={limit}
      pauseOnHover
      pauseOnWindowBlur
    />
  );
}

/**
 * Returns `notify`, which shows transient feedback for an action the person
 * just took: a confirmation, a failure with a retry, or an undo. Errors are
 * announced assertively; everything else politely. Returns the toast id.
 */
export function useActionToast(toasterId: string = defaultActionToasterId) {
  const { dispatchToast, updateToast } = useToastController(toasterId);
  const inkBar = useDesignProfile().states?.toast === "ink-bar";
  const fallbackId = useId("action-toast-");
  const sequence = useRef(0);

  return useCallback(
    ({ intent, timeout, toastId, ...content }: ActionToastOptions) => {
      sequence.current += 1;
      const id = toastId ?? `${fallbackId}-${sequence.current}`;
      const hasAction = Boolean(content.actionLabel && content.onAction);
      const body = <ActionToastContent {...content} inkBar={inkBar} />;
      const options = {
        intent,
        timeout: timeout ?? (hasAction ? 8000 : 5000),
        politeness: intent === "error" ? ("assertive" as const) : ("polite" as const),
      };
      dispatchToast(body, { ...options, toastId: id });
      // Fluent ignores a dispatch whose id is still showing; the update then
      // replaces it. Both run before React renders, so a new toast is
      // announced once.
      if (toastId) updateToast({ ...options, toastId: id, content: body });
      return id;
    },
    [dispatchToast, updateToast, fallbackId],
  );
}
