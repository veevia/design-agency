"use client";

import {
  Button,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  makeStyles,
} from "@fluentui/react-components";
import { type ReactNode } from "react";
import { useTabsterSentinelReset } from "./useTabsterSentinelReset";

const useStyles = makeStyles({
  medium: {
    width: "min(640px, calc(100vw - 32px))",
    maxWidth: "640px",
  },
  large: {
    width: "min(960px, calc(100vw - 32px))",
    maxWidth: "960px",
  },
  destructive: {
    backgroundColor: "var(--color-error)",
    color: "var(--color-surface)",
    ":hover": {
      backgroundColor: "var(--color-error)",
      color: "var(--color-surface)",
    },
  },
});

export type ConfirmationDialogProps = {
  open: boolean;
  title: ReactNode;
  children: ReactNode;
  /**
   * Required: the action as a verb and its object, repeating the title's
   * verb ("Delete draft", "Archive monitor"). Never "Confirm" or "OK".
   */
  confirmLabel: string;
  cancelLabel?: string;
  busy?: boolean;
  destructive?: boolean;
  confirmDisabled?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  /** `medium` and `large` fit form-bearing dialogs such as an assessment. */
  size?: "small" | "medium" | "large";
  modalType?: "modal" | "alert";
  inertTrapFocus?: boolean;
};

export function ConfirmationDialog({
  open,
  title,
  children,
  confirmLabel,
  cancelLabel = "Cancel",
  busy = false,
  destructive = false,
  confirmDisabled = false,
  onConfirm,
  onCancel,
  size = "small",
  modalType = "modal",
  inertTrapFocus,
}: ConfirmationDialogProps) {
  const styles = useStyles();
  useTabsterSentinelReset(open);

  return (
    <Dialog
      open={open}
      inertTrapFocus={inertTrapFocus}
      onOpenChange={(_, data) => {
        if (!data.open && !busy) onCancel();
      }}
      modalType={modalType}
    >
      <DialogSurface className={size === "small" ? undefined : styles[size]}>
        <DialogBody>
          <DialogTitle>{title}</DialogTitle>
          <DialogContent>{children}</DialogContent>
          <DialogActions>
            <Button disabled={busy} onClick={onCancel}>
              {cancelLabel}
            </Button>
            <Button
              appearance="primary"
              className={destructive ? styles.destructive : undefined}
              disabled={busy || confirmDisabled}
              onClick={onConfirm}
            >
              {confirmLabel}
            </Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
}
