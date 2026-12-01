---
name: html-report-generator
title: Generate a branded single-file HTML analysis report
status: stable
description: Generates a polished, single-file HTML analysis report from evidence-tagged findings — a hero and three KPIs computed from the underlying n, evidence panels, persona cards, an intensity matrix, and finding→opportunity rows — inheriting the design-system tokens and fully de-identified, so the picture is shareable in one link. Use when evidence-tagged findings or a research/survey synthesis must become a stakeholder-ready, branded readout; when you need a self-contained .html file to share with a VP where every figure traces back to the data (no invented numbers); when a Learn- or Understand-phase synthesis must ship as one de-identified link with evidence panels and an intensity matrix; or when someone asks to render findings that lead with the core gap in three numbers — even without naming HTML.
metadata:
  phase: Understand
  duration: half a day
  title: Generate a branded single-file HTML analysis report
  status: stable
  kind: module
  single_responsibility: Generate a branded single-file HTML analysis report from evidence-tagged findings.
  when_to_load:
  - Evidence-tagged findings exist and a stakeholder-ready readout is needed
  - A survey or research synthesis must become a shareable, branded artifact
  done_when:
  - Every figure is computed from the underlying n (no invented numbers)
  - The report inherits the design system tokens and is de-identified
  - It leads with the core gap in 3 KPIs and ends findings in opportunities
  subagent:
    dispatch_as: html-report-generator-subagent
    reads: evidence-tagged findings + design-system tokens
    emits: a single-file HTML analysis report
    handoff_to: analysis-report-formatter
---

# HTML Report Generator

**TL;DR:** Turn evidence-tagged findings into a polished single-file HTML readout — a hero, three KPIs
computed from n, evidence panels, persona cards, an intensity matrix, and finding→opportunity rows —
inheriting the design system and fully de-identified, so the picture is shareable in one link.

## Overview

Turns evidence-tagged findings into a polished single-file HTML readout — hero, three KPIs computed from
n, evidence panels, persona cards, an intensity matrix, and finding→opportunity rows. It matters because
a figure not computed from the data is fiction and a leaked customer token makes the readout unshareable.

## When to use

- Evidence-tagged findings exist and you need a stakeholder-ready, branded readout.
- A research synthesis must become a single shareable HTML artifact.

## When NOT to use

- You are designing the markdown structure of the report — that is `analysis-report-formatter`.
- You are building an interactive app — that is `ui-creative-technologist`.

## Method (steps)

1. **Pull the findings + their evidence tags (H17).** Every claim arrives with `[observed|reported|assumed]`
   and a source.
2. **Lead with the core gap in 3 KPIs (H1).** Compute the three numbers from n that tell the whole story.
   *If a number can't be computed from the data, cut it — no invented figures.*
3. **Build the three reads.** Evidence panels (Likert/risk bars), persona cards, and an intensity matrix.
4. **End every finding in an opportunity (H11).** Pair each finding with a "How Might We". *If a finding
   has no opportunity, it is trivia — drop it or open it.*
5. **Inherit tokens + de-identify (H8).** Use the design-system tokens; sweep the denylist before shipping.
6. **Stamp provenance on every figure `[GATE]`.** The footer names the **owner** accountable for the
   numbers, the **source** each KPI traces to (the data export + an audit trail per figure), and a
   **revisit** date for when to refresh — plus any `assumption` still unvalidated. A figure with no owner,
   source, or revisit is unaccountable; provenance is what makes the readout safe to forward.

## Heuristics

- **H17 evidence-tagging `[GATE]`** — every figure traces to the data; nothing decorative.
- **H11 eval-as-spec `[GATE]`** — KPIs are computed, not asserted (no invented numbers).
- **H5 human-centered `[GATE]`** — the reader gets the gap in 10 seconds; numbers over adjectives.
- **H8 tool-ergonomics** — one self-contained file; inherits the design system, no external deps.

## Data structure

The configurable schema — a focused report contract (inherit the design system, don't re-code it):

```yaml
report:
  links_design_system: "../_assets/ds.css"   # inherit; never redefine tokens
  focused: true                              # one artifact, small body — not a mega-page
  components: [card, kpi, table, pill]        # >=1 real component carries the data
  de_identified: true
```

## HITL configuration

- **Human role:** the research lead. **Decides:** whether the narrative is faithful to the data and
  approves the readout. **Agent role:** drafts the report + computes the KPIs and **recommends** the
  framing; the human commits. **Override / default autonomy:** default = draft-and-recommend (level 1);
  the human may reword the narrative or reject a figure that isn't traceable.

## Worked example

De-identified CPG/beverage operator: `survey-readout.html` from the n=9 study. Hero "people know *why*,
not *what to do*"; KPIs **89% / 11% / 78%** computed from the responses; evidence panels (confidence
Likert, risk votes, alert %); **6 persona cards**; a pain×persona **intensity matrix** (●●●/●●/●); five
finding→**How Might We** rows. Inherits the SFO tokens; 0 customer tokens.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "Round numbers make the story land better" | A figure not computed from the data is fiction; compute every KPI from n or cut it. |
| "Leave the client name in, the reader knows anyway" | A real name or system leaks the client; de-identify and sweep the denylist before shipping. |
| "Just write the findings as prose" | A wall of text buries the gap; lead with the three numbers that tell the story. |
| "Every finding is worth listing" | A finding with no opportunity is trivia; pair each with a How Might We or drop it. |

## Red Flags

- A KPI that can't be traced back to the underlying n
- A customer name or system left in the rendered report
- Prose paragraphs with no leading KPIs
- A finding with no paired opportunity

## Verification

- [ ] ≥3 KPIs are each computed from n, not asserted
- [ ] ≥4 persona cards and an intensity matrix render in the output
- [ ] 0 customer tokens remain — run the de-id denylist sweep
- [ ] Every finding ends in an opportunity — grep the finding→HMW rows
- [ ] The footer carries provenance — owner + source/audit-trail + a revisit date — for the figures
- [ ] The `Research Lead` is the named approver, and the footer ends with `Next handoff: analysis-report-formatter` plus stakeholder review

## Failure modes

- **Invented numbers.** A figure not computed from the data is fiction — compute every KPI from n or cut it.
- **Customer tokens in the report.** A real name or system leaks the client — de-identify and sweep the denylist before ship.
- **A wall of text.** Prose with no KPIs buries the gap — lead with the three numbers that tell the story.

## Eval signals

How you know it worked: (1) ≥ 3 KPIs each computed from n; (2) ≥ 4 persona cards + an intensity matrix;
(3) 0 customer tokens; (4) every finding ends in an opportunity. A report with a figure that isn't
traceable to the data **fails** — compute it or cut it.

## Output format

```html
<!doctype html> :root design tokens · hero(eyebrow/headline/TL;DR/chips) · KPI trio ·
evidence panels · persona cards · intensity matrix · finding→HMW rows · footer
footer = Research Lead approval · source/audit trail · revisit · Next handoff: analysis-report-formatter → stakeholder review
```

## Micro-decisions

The small judgment calls that serve the report schema (structure from the SFO synthetic-field-ops HTML outputs):

- **Every output links the shared design system** — visual craft is centralised, not re-coded per file. `[observed]`
- **Each report is focused (one artifact, small body)**, never a mega-page. `[reported]`
- **At least one real component carries the data** (card / kpi / table / pill), not raw text. `[assumed: design]`

## Related skills

- analysis-report-formatter — designs the report's structure before it is built in HTML
- design-system-author — supplies the tokens the report inherits
- Template: `../../references/templates/1-1-Understand_research-report.template.md` — the findings it renders
- Framework: extreme-clarity (numbers not adjectives) + evidence-tagging
- Library: `optional companion skill: frontend-design`
