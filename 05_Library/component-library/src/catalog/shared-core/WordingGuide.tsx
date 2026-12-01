"use client";

import {
  Body1,
  Caption1,
  Input,
  makeStyles,
  mergeClasses,
  tokens,
  Title2,
  Title3,
} from "@fluentui/react-components";
import { Search20Regular } from "@fluentui/react-icons";
import { useMemo, useState } from "react";
import vocabulary from "../../../wording-vocabulary.json";
import { FactList } from "../../components/data-display/FactList";
import { ResponsiveTable } from "../../components/data-display/ResponsiveTable";
import { EmptyState } from "../../components/feedback/EmptyState";
import { StateNotice } from "../../components/feedback/StateNotice";
import { PageHeader } from "../../components/layout/PageHeader";
import { EvidenceTag } from "../../components/status/EvidenceTag";
import { StatusBadge } from "../../components/status/StatusBadge";
import type { EvidenceProvenance } from "../../components/status/statusVocabulary";
import { sectionLabel } from "../../foundations/style-recipes";

type Concept = (typeof vocabulary.concepts)[number] & {
  decision?: { owner: string; trigger: string; expiry: string; recommendation: string };
};
type Rule = (typeof vocabulary.rules)[number];

const concepts = vocabulary.concepts as Concept[];
const sources = new Map(vocabulary.sources.map((source) => [source.id, source]));
const areas = [...new Set(vocabulary.rules.map((rule) => rule.area))];
const groups = [...new Set(concepts.map((concept) => concept.group))];
const slug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const sentence = (value: string) => (/[.?!]$/.test(value.trim()) ? value.trim() : `${value.trim()}.`);
const lowerFirst = (value: string) => value.charAt(0).toLowerCase() + value.slice(1);
const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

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
  heading: {
    margin: 0,
  },
  intro: {
    maxWidth: "72ch",
    margin: 0,
    color: "var(--color-ink-secondary)",
  },
  rules: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    margin: 0,
    padding: 0,
    listStyle: "none",
    borderTop: `${tokens.strokeWidthThin} solid var(--color-line)`,
  },
  rule: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 2fr) minmax(0, 3fr)",
    gap: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalXXL}`,
    paddingBlock: tokens.spacingVerticalL,
    borderBottom: `${tokens.strokeWidthThin} solid var(--color-line)`,
    "@media (max-width: 760px)": {
      gridTemplateColumns: "minmax(0, 1fr)",
    },
  },
  ruleText: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXS,
    alignContent: "start",
  },
  examples: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: tokens.spacingHorizontalM,
    margin: 0,
    "@media (max-width: 520px)": {
      gridTemplateColumns: "minmax(0, 1fr)",
    },
  },
  example: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXXS,
    alignContent: "start",
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
    borderInlineStartWidth: tokens.strokeWidthThicker,
    borderInlineStartStyle: "solid",
    borderInlineStartColor: "var(--color-success)",
    background: "var(--color-surface)",
  },
  dont: {
    borderInlineStartColor: "var(--color-error)",
  },
  exampleLabel: sectionLabel,
  exampleText: {
    margin: 0,
    overflowWrap: "anywhere",
  },
  meta: {
    color: "var(--color-ink-tertiary)",
    overflowWrap: "anywhere",
  },
  search: {
    width: "min(360px, 100%)",
  },
  term: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXXS,
  },
  secondary: {
    color: "var(--color-ink-secondary)",
  },
  decisions: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalM,
  },
  code: {
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: tokens.fontSizeBase200,
    overflowWrap: "anywhere",
  },
  sourceList: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalS,
    margin: 0,
    paddingInlineStart: tokens.spacingHorizontalXL,
  },
});

function provenanceOf(evidence: string): { provenance: EvidenceProvenance; detail: string } {
  const match = /^(observed|reported|assumed):\s*(.*)$/s.exec(evidence);
  return match
    ? { provenance: match[1] as EvidenceProvenance, detail: match[2] }
    : { provenance: "assumed", detail: evidence };
}

function sourceTitles(rule: Rule) {
  return rule.sources.map((id) => sources.get(id)?.title ?? id).join(" · ");
}

function RuleRow({ rule }: { rule: Rule }) {
  const styles = useStyles();
  return (
    <li className={styles.rule}>
      <div className={styles.ruleText}>
        <Body1>{rule.rule}</Body1>
        <Caption1 className={styles.meta}>
          {`Source: ${sourceTitles(rule)} · ${rule.enforced === "review" ? "Checked in review" : `Checked by ${rule.enforced}`}`}
        </Caption1>
      </div>
      <dl className={styles.examples}>
        <div className={styles.example}>
          <dt className={styles.exampleLabel}>Write</dt>
          <dd className={styles.exampleText}>{rule.do}</dd>
        </div>
        <div className={mergeClasses(styles.example, styles.dont)}>
          <dt className={styles.exampleLabel}>Not</dt>
          <dd className={styles.exampleText}>{rule.dont}</dd>
        </div>
      </dl>
    </li>
  );
}

function VocabularyTable({ group, items }: { group: string; items: Concept[] }) {
  const styles = useStyles();
  return (
    <ResponsiveTable
      label={`${group} terms`}
      layout="auto"
      minWidth={880}
      rows={items}
      getRowId={(concept) => concept.id}
      cardTitle={(concept) => concept.canonical}
      columns={[
        {
          id: "term",
          header: "Write",
          hideInCards: true,
          cell: (concept) => (
            <span className={styles.term}>
              <strong>{concept.canonical}</strong>
              {concept.example !== concept.canonical ? (
                <Caption1 className={styles.secondary}>{concept.example}</Caption1>
              ) : null}
            </span>
          ),
        },
        {
          id: "meaning",
          header: "Means",
          cell: (concept) => (
            <span className={styles.term}>
              <span>{concept.meaning}</span>
              {concept.notThis ? <Caption1 className={styles.secondary}>{concept.notThis}</Caption1> : null}
            </span>
          ),
        },
        {
          id: "replaces",
          header: "Instead of",
          cell: (concept) => concept.synonyms.join(" · ") || "—",
        },
        {
          id: "evidence",
          header: "Evidence",
          cell: (concept) => {
            const { provenance, detail } = provenanceOf(concept.evidence);
            return <EvidenceTag provenance={provenance} source={detail} />;
          },
        },
        {
          id: "status",
          header: "Status",
          cell: (concept) =>
            concept.status === "settled" ? (
              <StatusBadge variant="success" dot>
                Settled
              </StatusBadge>
            ) : (
              <StatusBadge variant="warning" dot>
                Needs your decision
              </StatusBadge>
            ),
        },
      ]}
    />
  );
}

export type WordingGuideProps = {
  /** Pre-fills the term search, for example to show the empty result. */
  initialQuery?: string;
};

/**
 * The workspace wording guide, rendered from wording-vocabulary.json: the
 * rules every component and story follows, the controlled vocabulary and the
 * terms still waiting for the owner's decision. verify:wording enforces the
 * same file.
 */
export function WordingGuide({ initialQuery = "" }: WordingGuideProps) {
  const styles = useStyles();
  const [query, setQuery] = useState(initialQuery);
  const settled = concepts.filter((concept) => concept.status === "settled");
  const proposed = concepts.filter((concept) => concept.status !== "settled");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return concepts;
    return concepts.filter((concept) =>
      [concept.canonical, concept.meaning, concept.example, ...concept.synonyms]
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [query]);

  return (
    <div className={styles.root}>
      <PageHeader
        title="Wording"
        caption="One word per idea, written plainly in sentence case, so every screen and every agent says the same thing the same way."
        secondary={
          <FactList
            layout="inline"
            ariaLabel="Vocabulary summary"
            items={[
              { id: "rules", label: "Rules", value: vocabulary.rules.length },
              { id: "terms", label: "Settled terms", value: `${settled.length} of ${concepts.length}` },
              {
                id: "replaced",
                label: "Words replaced",
                value: concepts.reduce((sum, concept) => sum + concept.synonyms.length, 0),
              },
              { id: "owner", label: "Owner", value: vocabulary.owner },
              { id: "revisit", label: "Revisit", value: formatDate(vocabulary.revisit) },
            ]}
          />
        }
      />

      <section className={styles.section} aria-labelledby="wording-authority">
        <Title2 as="h2" className={styles.heading} id="wording-authority">
          Where these rules come from
        </Title2>
        <p className={styles.intro}>
          The design authority comes first. Master Present sets the voice for Foundation and Shared Core;
          a product system's DESIGN.md adds its own microcopy, figure and status rules, and its rules win
          inside that product. This page turns both into checks for the component library. ClientSystem's own
          rules are under Design Systems › ClientSystem › Foundations › Design guidance.
        </p>
        <ul className={styles.sourceList}>
          {vocabulary.sources.map((source) => (
            <li key={source.id}>
              <span>{source.title}</span>
              {" · "}
              <span className={styles.code}>
                {source.anchor ? `${source.path}#${source.anchor}` : source.path}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {areas.map((area) => (
        <section className={styles.section} key={area} aria-labelledby={`wording-${slug(area)}`}>
          <Title2 as="h2" className={styles.heading} id={`wording-${slug(area)}`}>
            {area}
          </Title2>
          <ul className={styles.rules}>
            {vocabulary.rules
              .filter((rule) => rule.area === area)
              .map((rule) => (
                <RuleRow key={rule.id} rule={rule} />
              ))}
          </ul>
        </section>
      ))}

      <section className={styles.section} aria-labelledby="wording-vocabulary">
        <Title2 as="h2" className={styles.heading} id="wording-vocabulary">
          Controlled vocabulary
        </Title2>
        <p className={styles.intro}>
          Write the term in the first column. The words under "Instead of" mean the same thing and are
          replaced; the checked ones fail verify:wording.
        </p>
        <Input
          className={styles.search}
          contentBefore={<Search20Regular aria-hidden />}
          aria-label="Search terms"
          placeholder="For example: retry"
          value={query}
          onChange={(_, data) => setQuery(data.value)}
        />
        {filtered.length === 0 ? (
          <EmptyState
            title={`No term matches "${query}"`}
            caption="Search for the word you were about to write; its replacement appears here. If nothing matches, the word is not controlled yet."
          />
        ) : (
          groups.map((group) => {
            const items = filtered.filter((concept) => concept.group === group);
            if (items.length === 0) return null;
            return (
              <section
                className={styles.section}
                key={group}
                aria-labelledby={`wording-vocabulary wording-group-${slug(group)}`}
              >
                <Title3 as="h3" className={styles.heading} id={`wording-group-${slug(group)}`}>
                  {group}
                </Title3>
                <VocabularyTable group={group} items={items} />
              </section>
            );
          })
        )}
      </section>

      {proposed.length > 0 ? (
        <section className={styles.section} aria-labelledby="wording-decisions">
          <Title2 as="h2" className={styles.heading} id="wording-decisions">
            Waiting for a decision
          </Title2>
          <div className={styles.decisions}>
            {proposed.map((concept) => (
              <StateNotice
                key={concept.id}
                tone="warning"
                title={[concept.canonical, ...concept.synonyms].join(" or ")}
                description={[
                  `Recommended: ${concept.decision?.recommendation ?? "not yet proposed."}`,
                  sentence(concept.evidence.replace(/^\w+:\s*/, "")),
                  `Owner: ${concept.decision?.owner ?? vocabulary.owner} · Decide when ${lowerFirst(concept.decision?.trigger ?? "the term next appears.")} · Expires ${formatDate(concept.decision?.expiry ?? vocabulary.revisit)}.`,
                ].join(" ")}
              />
            ))}
          </div>
        </section>
      ) : null}

      <section className={styles.section} aria-labelledby="wording-checks">
        <Title2 as="h2" className={styles.heading} id="wording-checks">
          How it is checked
        </Title2>
        <p className={styles.intro}>
          npm run verify:wording reads the user-facing copy in every component and story and fails on a
          banned phrase, a retired term, three-dot ellipses, exclamation marks, "Error:" prefixes, slash
          dates and title case in action labels. npm run verify:styles fails on uppercase or tracked labels
          and on any color, type, spacing, radius or elevation value that bypasses the tokens. Both run in
          npm run check. Record a justified exception, with its reason, in wording-vocabulary.json.
        </p>
      </section>
    </div>
  );
}
