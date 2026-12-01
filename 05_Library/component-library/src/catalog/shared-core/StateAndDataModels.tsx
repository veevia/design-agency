"use client";

import { Caption1, makeStyles, tokens, Title2, Title3 } from "@fluentui/react-components";
import { useState } from "react";
import { FactList } from "../../components/data-display/FactList";
import { ResponsiveTable } from "../../components/data-display/ResponsiveTable";
import { DataStateView, type DataViewStatus } from "../../components/feedback/DataStateView";
import { SegmentedControl } from "../../components/filters/SegmentedControl";
import { PageHeader } from "../../components/layout/PageHeader";
import { StatusBadge } from "../../components/status/StatusBadge";
import {
  evidenceGlyph,
  statusVocabularies,
  type EvidenceReadingState,
  type StatusDescriptor,
  type StatusTone,
} from "../../components/status/statusVocabulary";

const dataStates: Array<{ status: DataViewStatus; label: string; shows: string; when: string }> = [
  { status: "ready", label: "Ready", shows: "The data.", when: "The source answered with at least one row." },
  {
    status: "loading",
    label: "Loading",
    shows: "Placeholder rows, announced to assistive technology.",
    when: "A request is in flight.",
  },
  {
    status: "error",
    label: "Error",
    shows: "What failed, what to check and a Try again action.",
    when: "The source could not be reached or answered with an error.",
  },
  {
    status: "empty",
    label: "Empty",
    shows: "That nothing matched, and what to do next.",
    when: "The source answered with no rows.",
  },
];

const tones: Array<{ tone: StatusTone; label: string; means: string }> = [
  { tone: "success", label: "Success", means: "Done, safe or within limits. Nothing to do." },
  { tone: "warning", label: "Warning", means: "Needs attention or is still in progress." },
  { tone: "danger", label: "Danger", means: "Blocked, failing or outside limits. Act now." },
  { tone: "neutral", label: "Neutral", means: "Information, unknown or not started." },
];

const useStyles = makeStyles({
  root: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXXXL,
    maxWidth: "1240px",
  },
  section: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalL,
  },
  vocabularies: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 360px), 1fr))",
    gap: tokens.spacingVerticalXXL,
  },
  vocabulary: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    alignContent: "start",
    gap: tokens.spacingVerticalS,
  },
  heading: {
    margin: 0,
  },
  intro: {
    maxWidth: "72ch",
    margin: 0,
    color: "var(--color-ink-secondary)",
  },
  secondary: {
    color: "var(--color-ink-secondary)",
  },
  preview: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalM,
    padding: tokens.spacingHorizontalL,
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    borderRadius: tokens.borderRadiusLarge,
  },
  glyph: {
    display: "inline-block",
    minWidth: tokens.spacingHorizontalL,
    fontFamily: tokens.fontFamilyMonospace,
  },
});

function VocabularyTable({ id, title, values }: { id: string; title: string; values: Readonly<Record<string, StatusDescriptor>> }) {
  const styles = useStyles();
  const rows = Object.entries(values).map(([value, descriptor]) => ({ value, ...descriptor }));
  return (
    <ResponsiveTable
      label={`${title} values`}
      rows={rows}
      getRowId={(row) => row.value}
      columns={[
        { id: "value", header: "Value", cell: (row) => <code>{row.value}</code> },
        {
          id: "shows",
          header: "Shows",
          cell: (row) => (
            <StatusBadge variant={row.tone} dot>
              {id === "evidence" ? (
                <span className={styles.glyph} aria-hidden="true">
                  {evidenceGlyph[row.value as EvidenceReadingState]}
                </span>
              ) : null}
              {row.label}
            </StatusBadge>
          ),
        },
        { id: "tone", header: "Tone", cell: (row) => row.tone },
      ]}
    />
  );
}

/**
 * Shared Core's state contract: the four states of every data view and the
 * status vocabularies, generated from the code that components import.
 */
export function StateAndDataModels({ initialState = "ready" }: { initialState?: DataViewStatus }) {
  const styles = useStyles();
  const [state, setState] = useState<DataViewStatus>(initialState);
  const valueCount = statusVocabularies.reduce((total, vocabulary) => total + Object.keys(vocabulary.values).length, 0);

  return (
    <main className={styles.root}>
      <PageHeader
        title="State and data models"
        caption="Every data view renders the same four states, and every status comes from one shared vocabulary, so a label means the same thing on every screen."
        secondary={
          <FactList
            layout="inline"
            ariaLabel="State model summary"
            items={[
              { id: "states", label: "Data view states", value: dataStates.length },
              { id: "vocabularies", label: "Status vocabularies", value: statusVocabularies.length },
              { id: "values", label: "Status values", value: valueCount },
              { id: "tones", label: "Tones", value: tones.length },
            ]}
          />
        }
      />

      <section className={styles.section} aria-labelledby="state-data-views">
        <Title2 as="h2" className={styles.heading} id="state-data-views">
          Data view states
        </Title2>
        <p className={styles.intro}>
          A view that reads data takes a <code>DataViewStatus</code> and wraps its body in <code>DataStateView</code>, or
          passes <code>dataState</code> to a component that does. Registered data views must ship a story for each
          state; <code>npm run verify:catalog</code> fails without them.
        </p>
        <ResponsiveTable
          label="Data view states"
          rows={dataStates}
          getRowId={(row) => row.status}
          cardTitle={(row) => row.label}
          columns={[
            { id: "status", header: "Status", hideInCards: true, cell: (row) => <code>{row.status}</code> },
            { id: "when", header: "When", cell: (row) => row.when },
            { id: "shows", header: "Shows", cell: (row) => row.shows },
          ]}
        />
        <div className={styles.preview}>
          <SegmentedControl
            ariaLabel="Preview state"
            options={dataStates.map((row) => ({ value: row.status, label: row.label }))}
            value={state}
            onChange={setState}
          />
          <DataStateView
            status={state}
            loadingLabel="Loading sources"
            errorTitle="Sources could not be loaded"
            emptyTitle="No sources connected"
            emptyDescription="Connect a source to see its readings here."
            onRetry={() => setState("ready")}
          >
            <FactList
              ariaLabel="Source summary"
              items={[
                { id: "connected", label: "Connected sources", value: 4 },
                { id: "fresh", label: "Updated in the last hour", value: 3 },
                { id: "stale", label: "Older than a day", value: 1 },
              ]}
            />
          </DataStateView>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="state-tones">
        <Title2 as="h2" className={styles.heading} id="state-tones">
          Tones
        </Title2>
        <p className={styles.intro}>
          A status always has a text label. Its tone sets the color, which only reinforces the label, and each product
          profile resolves the tones to its own palette.
        </p>
        <ResponsiveTable
          label="Tones"
          rows={tones}
          getRowId={(row) => row.tone}
          cardTitle={(row) => row.label}
          columns={[
            {
              id: "tone",
              header: "Tone",
              hideInCards: true,
              cell: (row) => (
                <StatusBadge variant={row.tone} dot>
                  {row.label}
                </StatusBadge>
              ),
            },
            { id: "means", header: "Means", cell: (row) => row.means },
          ]}
        />
      </section>

      <section className={styles.section} aria-labelledby="state-vocabularies">
        <Title2 as="h2" className={styles.heading} id="state-vocabularies">
          Status vocabularies
        </Title2>
        <p className={styles.intro}>
          Import a vocabulary from <code>statusVocabulary.ts</code> instead of writing a label. Adding a value there
          changes every component that shows it.
        </p>
        <div className={styles.vocabularies}>
          {statusVocabularies.map((vocabulary) => (
            <section className={styles.vocabulary} key={vocabulary.id} aria-labelledby={`vocabulary-${vocabulary.id}`}>
              <Title3 as="h3" className={styles.heading} id={`vocabulary-${vocabulary.id}`}>
                {vocabulary.title}
              </Title3>
              <Caption1 className={styles.secondary}>
                {vocabulary.usedFor} <code>{vocabulary.type}</code>
              </Caption1>
              <VocabularyTable id={vocabulary.id} title={vocabulary.title} values={vocabulary.values} />
            </section>
          ))}
        </div>
      </section>
    </main>
  );
}
