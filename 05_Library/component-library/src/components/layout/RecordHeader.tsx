"use client";

import {
  Breadcrumb,
  BreadcrumbButton,
  BreadcrumbDivider,
  BreadcrumbItem,
  Button,
  Caption1,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import {
  ChevronLeft20Regular,
  ChevronRight20Regular,
} from "@fluentui/react-icons";
import { Fragment, type ReactNode } from "react";
import { PageHeader } from "./PageHeader";
import {
  DataStateView,
  type DataStateDetails,
  type DataViewStatus,
} from "../feedback/DataStateView";

const useStyles = makeStyles({
  breadcrumbs: {
    minWidth: 0,
    // Wrap rather than clip: the current record must stay readable at 320 px.
    "& .fui-Breadcrumb__list": {
      flexWrap: "wrap",
    },
    "& .fui-BreadcrumbButton": {
      height: "auto",
      minHeight: "24px",
      maxWidth: "100%",
      whiteSpace: "normal",
      overflowWrap: "anywhere",
      textAlign: "start",
    },
  },
  pager: {
    display: "inline-flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
  },
  pagerLabel: {
    minWidth: "72px",
    color: "var(--color-ink-secondary)",
    textAlign: "center",
  },
});

export type RecordBreadcrumb = {
  id: string;
  label: ReactNode;
  onSelect?: () => void;
};

export type RecordPager = {
  current: number;
  total: number;
  onPrevious: () => void;
  onNext: () => void;
  previousDisabled?: boolean;
  nextDisabled?: boolean;
};

export type RecordHeaderProps = {
  /** Loading, error and empty states for the data body; defaults to "ready". */
  dataState?: DataViewStatus;
  dataStateDetails?: DataStateDetails;
  title: ReactNode;
  caption?: ReactNode;
  breadcrumbs: RecordBreadcrumb[];
  pager?: RecordPager;
  actions?: ReactNode;
  status?: ReactNode;
};

export function RecordHeader({
  dataState = "ready",
  dataStateDetails,
  title,
  caption,
  breadcrumbs,
  pager,
  actions,
  status,
}: RecordHeaderProps) {
  const styles = useStyles();
  const ready = dataState === "ready";

  // Navigation stays usable; record details and actions wait for the data.
  return (
    <PageHeader
      title={title}
      caption={ready ? caption : undefined}
      status={
        ready ? (
          status
        ) : (
          <DataStateView status={dataState} variant="inline" {...dataStateDetails} />
        )
      }
      actions={ready ? actions : undefined}
      secondary={
        <Breadcrumb className={styles.breadcrumbs} aria-label="Breadcrumb">
          {breadcrumbs.map((item, index) => (
            <Fragment key={item.id}>
              {index > 0 ? <BreadcrumbDivider /> : null}
              <BreadcrumbItem>
                <BreadcrumbButton
                  current={index === breadcrumbs.length - 1}
                  onClick={item.onSelect}
                >
                  {item.label}
                </BreadcrumbButton>
              </BreadcrumbItem>
            </Fragment>
          ))}
        </Breadcrumb>
      }
      secondaryActions={
        pager ? (
          <div className={styles.pager} role="group" aria-label="Record pager">
            <Button
              appearance="transparent"
              icon={<ChevronLeft20Regular />}
              aria-label="Previous record"
              disabled={pager.previousDisabled ?? pager.current <= 1}
              onClick={pager.onPrevious}
            />
            <Caption1 className={styles.pagerLabel}>
              {pager.current} of {pager.total}
            </Caption1>
            <Button
              appearance="transparent"
              icon={<ChevronRight20Regular />}
              aria-label="Next record"
              disabled={pager.nextDisabled ?? pager.current >= pager.total}
              onClick={pager.onNext}
            />
          </div>
        ) : null
      }
    />
  );
}
