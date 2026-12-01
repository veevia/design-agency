import {
  makeStyles,
  MessageBar,
  MessageBarActions,
  MessageBarBody,
  MessageBarTitle,
} from "@fluentui/react-components";
import type { ReactNode } from "react";

export type StateNoticeTone = "info" | "success" | "warning" | "error";

export type StateNoticeProps = {
  tone: StateNoticeTone;
  title: ReactNode;
  description: ReactNode;
  action?: ReactNode;
};

const useStyles = makeStyles({
  root: {
    minWidth: 0,
    maxWidth: "100%",
  },
  body: {
    minWidth: 0,
    overflowWrap: "anywhere",
  },
});

// Multiline layout lets long guidance wrap instead of widening its parent grid.
export function StateNotice({ tone, title, description, action }: StateNoticeProps) {
  const styles = useStyles();
  return (
    <MessageBar className={styles.root} intent={tone} layout="multiline">
      <MessageBarBody className={styles.body}>
        <MessageBarTitle>{title}</MessageBarTitle>
        <span>{description}</span>
      </MessageBarBody>
      {action ? <MessageBarActions>{action}</MessageBarActions> : null}
    </MessageBar>
  );
}
