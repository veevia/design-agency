---
title: "Present - Editorial Systems Presentation Design"
version: "1.1"
created: "2026-10-17"
updated: "2026-10-17"
status: "extracted-reference"
evidence-default: "observed"
evidence-scope: "Single supplied HTML source; not an independently researched design system"
source: "./chanel-agentic-intelligence-v4-scrolling.html"
sources: ["./chanel-agentic-intelligence-v4-scrolling.html", "local Chromium inspection 2026-10-17", "VPG GIF reproduction test 2026-10-17"]
source-sha256: "46ae6d8e1dde96404a98f5dfa2a3e23a02e5042d5e87b1d682503c5ff3a76d7a"
design-system-owner: "OS steward, requesting owner; no organization-wide ratification implied"
revisit: "2026-11-17, or before adapting the design to another renderer"
design_system:
  provenance: "All values below are observed in source CSS unless explicitly marked as assumed"
  colors:
    paper: "#fafafa"
    white: "#ffffff"
    ink: "#171717"
    black: "#000000"
    charcoal: "#4d4d4d"
    stone: "#666666"
    ash: "#c9c9c9"
    smoke: "#a 8a8a8"
    line: "#ebebeb"
    graphite: "#8f8f8f"
  typography:
    sans: "'Maison Sans','Helvetica Neue',Arial,sans-serif"
    mono: "ui-monospace,'SFMono-Regular',Consolas,'Liberation Mono',monospace"
    embedded-regular: "Liberation Sans Regular, CSS alias Maison Sans, declared weights 400 500"
    embedded-bold: "Liberation Sans Bold, CSS alias Maison Sans, declared weights 600 800"
    display-size: "clamp(40px,4.6vw,72px)"
    display-weight: 400
    display-line-height: 0.98
    display-tracking: "-0.045em"
  layout:
    max-width: "1600px"
    inline-padding: "clamp(20px,4vw,64px)"
    section-padding-top: "clamp(56px,7vw,112px)"
    section-padding-bottom: "clamp(36px,4vw,56px)"
    header-content-height: "76px; 62px at viewport widths <= 760px"
    header-top-rule: "8px"
    diagram-design-width: "1472px"
    card-gap: "24px"
  radii:
    standard: "6px"
    chip: "4px"
    capsule: "9999px"
    dot: "50%"
  borders:
    standard: "1px solid var(--line)"
    dark: "1px solid var(--charcoal)"
    active: "1px solid var(--ink)"
  motion:
    ease: "cubic-bezier(.2,.7,.15,1)"
    transition-ease: "cubic-bezier(.25,.1,.25,1), CSS ease"
    ring-ease: "cubic-bezier(.2,.6,.3,1)"
    focus-transition: "0.35s"
    flow-dash-rate: "16px per 1.1s, linear"
    signal-rate: "about 215px/s; n signals offset by T/n"
    reveal-duration: "0.95s"
    reveal-stagger: "0.11s per local sequence index"
    reveal-distance: "26px"
  components:
    - sticky-masthead
    - numbered-section-navigation
    - reading-progress-rule
    - editorial-section-band
    - paired-learning-loops
    - stacked-knowledge-cards
    - framed-runtime-and-feedback-diagram
    - three-up-comparison-cards
    - shared-foundation-bar
    - interactive-relationship-graph
    - domain-explorer-list
    - three-step-path
    - evidence-footnote
    - expandable-reference-footer
---

# Present: Design and Motion Reproduction Guide

## 1. TL;DR

Create an editorial, monochrome scrolling presentation: oversized regular-weight uppercase headlines, precise monospace labels, paper-white space, hairline geometry, and one deliberate ink-dark climax. Animate the relationships being explained, not decorative objects.

This document contains the complete extracted non-font stylesheet, reusable reference markup, both working animation/interaction scripts, exact diagram coordinates, a content adaptation method, and a production-quality checklist. It is a reproduction specification, not a visual mood board.

Sections 13-16 cover non-HTML output: a diagram primitive kit, motion formulas, fixed-frame rules for slides, video and GIF, and measured contrast. A GIF reproduction test validated these rules; its record is in section 15.5.

### How to use this document

1. Read sections 2-5 for the visual rules and content mapping.
2. Choose a layout recipe in sections 6-8, and draw any new diagram with the primitive kit in section 13.
3. Use section 9 for the timing and interaction contract, and section 14 for the exact motion formulas.
4. Copy the complete implementation blocks in the appendices, or run the materializer in section 18.
5. Replace content and graph data without changing the visual primitives.
6. Check section 12 at desktop, tablet, mobile, reduced motion, and print sizes. For slides, video or GIF, also apply section 15 and check contrast in section 16.

**Scope-out / non-goals:** no redesign of the supplied page; no new brand identity, invented product claims, photo sourcing, slideshow player, audio, 3D, or replacement animation framework. This is a continuous scroll narrative, not a click-to-advance deck. No package installation is required.

### Evidence and provenance

Unless marked otherwise, numerical values and behavior in this guide are **[observed | source, n=1]**. They were read from the supplied HTML, not inferred from a screenshot. Values in an observed table inherit that table's evidence label. Advice, suggested content limits, neutral example copy, and proposed hardening are **[assumed | adaptation guidance]** and must be tested with the new content.

| Source | What it establishes | Evidence |
|---|---|---|
| Reference HTML specimen, lines 12-13 | Embedded font declarations; binary font metadata identifies Liberation Sans Regular and Bold | observed, single source |
| Same source, lines 14-339 | Tokens, every CSS selector and keyframe, responsive and print rules | observed, single source |
| Same source, lines 343-519 | Page composition, inline styles, SVG paths, semantic markup | observed, single source |
| Same source, lines 524-768 | Force-directed graph renderer, data, physics, focus, pulses, tour, drag | observed, single source |
| Same source, lines 772-822 | Fitting, scroll reveal, section state, motion control, print behavior | observed, single source |
| Local Chromium inspection on 2026-10-17 | Embedded font loading; 28 nodes and 47 edges; desktop fitting; graph pin and motion-button behavior | observed, runtime spot check |
| VPG GIF reproduction test on 2026-10-17 | Fixed-frame layout budget, encoding map, motion formulas, GIF encoding limits and failure modes | observed, single test |

**Important font detail:** `Maison Sans` is a CSS alias in this file, not evidence of a separately licensed proprietary typeface. The embedded files identify themselves as **Liberation Sans**. Do not substitute a fashionable geometric font and expect matching line breaks.

**Source versus reusable example:** Appendix A preserves every non-font CSS rule unchanged. Appendix B keeps the original DOM, SVG coordinates, and inline styles, but uses neutral sample wording and a neutral reference footer. Appendix C preserves graph behavior while neutralizing the center label and its trace wording. Appendix D preserves the page script unchanged. Legacy IDs and class names are implementation hooks, not restrictions on subject matter.

## 2. Three governing principles

1. **Editorial hierarchy before interface chrome.** A section opens with a small numbered index, a single large argument, and one explanatory sentence. The diagram carries the proof. The footnote states the qualification.
2. **Precision replaces decoration.** Use neutral surfaces, 1px rules, compact radii, baseline alignment, and reserved uppercase labels. No ornamental gradients, floating sticker cards, oversized pills, or heavy shadows.
3. **Motion reveals system behavior.** A ring means repetition; a moving signal means transfer; a traced line means connection; a bloom means a network organizing itself. If an animation explains nothing, remove it.

These principles are an interpretation of the implementation **[assumed | adaptation guidance]**. Test them by checking whether a viewer can describe the section's main relationship without reading every label.

## 3. Visual tokens

### 3.1 Color roles [observed | source CSS, n=1]

| Token | Exact value | Use |
|---|---|---|
| `--paper` | `#fafafa` | Page surface, light text on ink, diagram label masks |
| `--white` | `#fff` | Quiet card surfaces; slightly brighter than the page |
| `--ink` | `#171717` | Main text, dark section, active strokes, strong surfaces |
| `--black` | `#000` | Masthead top rule only |
| `--charcoal` | `#4d4d4d` | Supporting light-surface text; dark-surface borders |
| `--stone` | `#666` | Light-surface metadata, labels, captions |
| `--ash` | `#c9c9c9` | Quiet diagram strokes; dark-surface secondary text |
| `--smoke` | `#a8a8a8` | Dashed future outlines and dashed shared-signal card |
| `--line` | `#ebebeb` | Light-surface separators and card borders |
| `--graphite` | `#8f8f8f` | Attributes, softer signals, graph hints |

A normal band maps `--fg/--muted/--rule` to `ink/stone/line`. A `.band.dark` maps them to `paper/ash/charcoal` and uses an ink background. This is an authored section treatment, not an operating-system theme switch.

The graph's sole ambient gradient is `radial-gradient(ellipse 58% 72% at 50% 52%, rgba(250,250,250,.065), rgba(250,250,250,0) 72%)` over ink. Its 6.5% white center is intentionally almost invisible. Do not turn it into a glow.

Depth comes from paper versus white, line contrast, and ink surfaces. The only explicit `box-shadow` is a 4px, 9%-ink signal halo on `.fa-pulse`; do not add drop shadows to cards.

### 3.2 Type hierarchy [observed | source CSS, n=1]

| Role / selector | Size | Weight / line-height | Tracking / treatment |
|---|---|---|---|
| Main title `.title` | `clamp(40px,4.6vw,72px)` | 400 / .98 | -.045em; uppercase |
| Intro `.deck` | `clamp(17px,1.35vw,21px)` | inherited 400 / 1.45 | muted; max width 1100px |
| Index `.kicker` | 12px mono | 400 / 1.5 | .12em; uppercase |
| Masthead `.brand` | `clamp(26px,2.5vw,40px)` | 700 / 1 | .18em; compensating .18em text-indent |
| Footer wordmark | `clamp(34px,3.4vw,52px)` | 700 / 1 | .18em |
| Header metadata | 11px mono | 400 / 1.6 | .09em; uppercase; opacity .62 |
| Navigation | 11px mono | 400 / 1.5 | .08em; uppercase |
| Loop title | 29px | 400 / 1.15 | -.025em |
| Large loop numeral | 66px | 400 / 1 | -.06em |
| Knowledge-card heading | 28px | 400 / normal | -.03em |
| Comparison-card heading | 31px | 400 / 1.08 | -.035em |
| Runtime-card heading | 25px | 400 / 1.1 | -.03em |
| Shared-bar title | 23px | 400 / 1.2 | -.02em |
| Dark panel heading | `clamp(23px,1.7vw,27px)` | 400 / 1.05 | -.025em; uppercase |
| Domain row | 19px | 400 / 1.2 | sentence case |
| Domain closing note | 21px | 400 / 1.25 | -.02em |
| Field value | 16px | 400 / 1.4 | -.01em |
| Field label | 10px mono | 400 / 1.5 | .075em; uppercase |
| Section footnote | 11px mono | 400 / 1.5 | .045em; uppercase |
| Section page count | 13px mono | 400 / 1 | .12em |
| Graph concept label | 12px | 400 | centered; ash; ink stroke mask |
| Graph attribute label | 10.5px | 400 | graphite |
| Graph current-agent label | 12.5px | 400 | paper |
| Graph center label | 11.5px | 700 | .16em; paper |

The complete CSS includes all smaller local labels. Do not make all small labels the same size: the contrast between 9.5-12px mono scaffolding and 19-31px regular sans content is part of the design.

### 3.3 Geometry, rhythm, and spacing [observed | source CSS, n=1]

- Global `box-sizing:border-box`; body margin 0; logical properties are used throughout.
- Page container: `max-inline-size:1600px`, centered.
- Page gutter: `clamp(20px,4vw,64px)`. It is not a fixed 64px at all desktop sizes.
- Band top/bottom padding: `clamp(56px,7vw,112px)` / `clamp(36px,4vw,56px)`.
- First band alone starts at `clamp(40px,4.5vw,72px)`.
- Kicker-to-title gap: 14px. Title-to-deck gap: 18px.
- Most visual blocks start at `clamp(28px,3vw,44px)`.
- Runtime/feedback diagram starts at `clamp(40px,3.6vw,56px)`.
- Footer separator starts at `clamp(36px,4vw,56px)`; label padding above it is 15px.
- Shared card gaps: 24px. Architecture gaps: 42px. Graph/sidebar gap: `clamp(28px,3vw,44px)`.
- Standard corner radius: 6px. Inner chips: 4px. Only the runtime legend is a capsule.
- Stroke weights are intentional: 1px infrastructure, 1.35px card icons, 1.4px ring arrows, 1.6px accent/agent strokes.

Do not impose a new 4px spacing scale: the source deliberately uses 7, 9, 10, 14, 15, 17, 18, 21, 22, 26, 27, 42px and optical adjustments. Preserve the exact local values in Appendix A.

## 4. Compose the narrative, not just the page

The observed sequence is **light explanation -> light operational detail -> light comparison -> dark ambition -> light references**. There is no forced `100vh`, scroll snapping, or fixed slide aspect ratio on screen.

| Content function | Reusable composition | What to put in it |
|---|---|---|
| Explain reciprocal improvement | Two loops around a shared center | Two complementary cycles and their common resource |
| Explain an operating model | Framed upper pipeline + lower feedback layer | Input, three transformations, output, observation, two improvement loops |
| Compare related offerings | Three equal cards + one shared bar | Same three comparison axes on every card; one shared foundation |
| Explain relationships and extension | Dark graph + domain explorer + three-step path | A central idea, linked concepts, current instances, future extensions |
| Disclose context | Small section footnotes + expandable notes | Scope, assumptions, evidence, references, limitations |

For a research story, the loops can become "Hear people / Test concepts," the operating model "Collect / Synthesize / Decide," the cards "Interview / Survey / Observation," and the graph a relationship map of needs and opportunities. For an operational story, use "Demand / Delivery," "Intake / Route / Resolve," and three service variants. The visual grammar is not tied to agents. **[assumed | adaptation guidance]**

## 5. Fit arbitrary content without losing craft

### 5.1 Editable content contract [assumed | adaptation guidance]

Use this model before writing markup:

```yaml
presentation:
  wordmark: "STUDIO"
  descriptor: ["PROGRAM NAME", "STRATEGIC FRAMEWORK"]
  sections:
    - id: "architecture"
      number: "01.1"
      nav_label: "Loops"
      kicker: "01.1 / THE SYSTEM"
      title_lines: ["TWO PERSPECTIVES.", "ONE SHARED DIRECTION."]
      deck: "One sentence that explains the relationship."
      layout: "paired-loops"
      evidence_note: "Proposed model / Validate against the baseline"
      page: "01 / 04"
    - id: "foundry-agent"
      number: "01.2"
      nav_label: "Operating model"
      layout: "runtime-feedback"
    - id: "agentic-solutions"
      number: "02"
      nav_label: "Applications"
      layout: "comparison-cards"
    - id: "vision"
      number: "03"
      nav_label: "Vision"
      layout: "relationship-graph"
```

The IDs above deliberately match the reference scripts. You may change every visible word without renaming them. If you rename IDs, change every matching `href`, `getElementById`, `querySelector`, skip link, and `aria-labelledby` hook at the same time.

### 5.2 Copy-fit guardrails [assumed | adaptation guidance]

- Headlines: one argument, usually two balanced lines. Aim for 3-6 words per line, but measure rendered width rather than relying on character counts.
- Deck: one sentence; move caveats into the section footnote or references.
- Comparison headings: one or two lines. The reserved heading block is 68px tall and leaves 60px for the icon.
- Field labels: short, consistent nouns. Field values: one short phrase, with the same grammatical structure across cards.
- Loop step names: short phrases; `white-space:nowrap` means a long label can collide with the circle.
- Runtime cards: fixed 308x150px at design scale. Keep the heading to one short line and the description to a compact phrase.
- Runtime chips: one line at 10px mono. Do not put a sentence in a chip.
- Graph labels: short noun phrases; label widths are measured for collision handling, but long labels still consume scarce space.
- Keep distinctions in words and stroke patterns, not color alone.

**Overflow resolution order:** rewrite -> rebreak the line -> move detail to notes -> choose a different layout -> only then change geometry and remeasure the whole component. Do not silently shrink body type, hide overflowed content, reduce contrast, or truncate essential copy to force a fit.

Use an explicit `<br>` at the conceptual boundary of the headline, not after an arbitrary character count. If a word is still too long at 320px, rewrite it or introduce an intentional, documented wrapping rule for that adaptation; the source does not provide `overflow-wrap:anywhere`.

## 6. Component recipes: shell and editorial sections

### 6.1 Sticky masthead [observed | source CSS and page script, n=1]

- Sticky at top, z-index 50, 8px solid top rule.
- Inner height 76px; actual header height is 84px including the top rule. At <=760px it becomes 62px + 8px.
- Three columns: `1fr auto 1fr`; descriptor left, wordmark truly centered, index right.
- Light fill `rgba(250,250,250,.95)` with 20px backdrop blur.
- Dark fill `rgba(23,23,23,.97)`, paper text and paper top rule.
- Theme transitions: background, color, border-color, each .45s.
- Bottom divider: 1px `currentColor` at .12 opacity.
- A second 1px rule is reading progress, scaled from its left origin with `--progress`.
- Active nav link: opacity 1 and a 1px underline. Inactive: .55. Hover/active opacity transition .3s.
- Header becomes dark only when the dark section crosses `header.offsetHeight + 2px`, not merely when its nav item becomes active.

At 761-1279px, only the current link keeps its text label; numbers stay visible. At <=760px, all nav labels and the descriptor disappear, the wordmark moves left, and the header becomes two columns.

### 6.2 Section shell [observed | source markup, n=1]

```html
<section class="band" id="example" aria-labelledby="example-title">
  <div class="wrap">
    <p class="kicker reveal" style="--i:0">01 / Section purpose</p>
    <h2 class="title reveal" id="example-title" style="--i:1">
      THE FIRST ARGUMENT.<br>THE SECOND LINE.
    </h2>
    <p class="deck reveal" style="--i:2">A concise explanatory sentence.</p>
    <!-- Insert a visual recipe here. -->
    <p class="section-foot">
      <span>Evidence or scope qualification</span>
      <span class="page">01 / 04</span>
    </p>
  </div>
</section>
```

Add `.dark` to a band for the inverted treatment. Retain semantic headings, labeled sections, hidden page-level `h1`, and the skip link.

### 6.3 Reference footer [observed | source CSS, n=1]

The footer returns to paper. Its grid is `minmax(0,1fr) auto`, with a wordmark left and outlined back-to-top link right. Native `<details>` holds references, with a 19px summary and an 18px mono `+` that rotates 45deg over .3s when open. Reference text is 14px / 1.6. Columns collapse to one at <=1023px. The complete reference markup includes a neutral example of this pattern.

## 7. Diagram and comparison recipes

### 7.1 Paired loops with shared grounding [observed | source CSS and inline geometry, n=1]

Design-space canvas: **1472x420px**. Columns are `1fr 338px 1fr`, separated by 42px. Each outer column is 525px wide at full scale.

Each loop is 416px high:

| Element | Exact placement / size |
|---|---|
| Loop label | centered, 11px mono; line-height 1.4; tracking .12em |
| Loop heading | margin-top 8px; 29px / 1.15 |
| Circle | 250x250px; horizontally centered; top 107px |
| Background circle | center 125,125; radius 125; 1px ash |
| Accent arc | `M125 0A125 125 0 1 1 0 125`; 1.6px ink |
| Core numeral | 66px; 9px bottom margin |
| Core label | 11px mono / 1.6; max width 160px |
| Top label | top 83px; centered |
| Right/left label | top 213px; inline edge -3px |
| Bottom label | top 342px; centered |
| Step masking | paper background; padding 5px 10px; z-index 2 |
| Summary | bottom 0; inline inset 20px; 15px / 1.4 |

The step label backgrounds cut the thin ring visually. This is an intentional optical mask, not an accidental filled box.

Center column: top padding 37px; shared label 12px above the first card. Knowledge cards use 22px padding, 6px corners, a 1px line, 28px headings and 15px / 1.5 text. The lower card is ink-filled. A 42px bridge between them contains a 1px vertical line and a paper-backed mono label. Horizontal arrows extend beyond the center column and sit behind the cards.

At <=1023px, the entire pair becomes a vertical flex stack: loop, knowledge, loop. Each loop keeps a 525px design width and independently fits down to the available width. The center column is `min(100%,420px)`.

### 7.2 Runtime pipeline inside a feedback frame [observed | source CSS and inline geometry, n=1]

Design-space canvas: **1472x404px**, always scaled as one diagram, including on mobile.

| Primitive | Coordinates / dimensions |
|---|---|
| Outer frame | x 180.5, y 0.5, width 1111, height 403, radius 6 |
| Main flow | `M156 115H1316` |
| Input | left 0, top 80, width 146; right-aligned |
| Output | right 0, top 68, width 146; left-aligned |
| Runtime card x positions | 216, 582, 948 |
| Runtime card y / width / height | 40 / 308 / 150 |
| Runtime card padding | 16px 18px |
| Lower-card x positions | 216, 582, 948 |
| Lower-card y / width / height | 244 / 308 / 132 |
| Trace-label y | 210 |
| Feedback arrows | x 370 and x 1102; from y 244 up toward y 192 |
| Shared downward trace | x 736; y 190-238, arrow toward y 242 |
| Horizontal feedback | y 310; center to left and right loops |
| Runtime legend | x 216, top -12, height 24; ink capsule |
| Frame end-label | right 216, top -8; paper masking |
| Lane labels | left 186, width 20; top 40 and top 244; height 66; rotated vertical writing |

The upper row is 3 transformation cards; the lower row is 2 loops around a dashed shared observation card. Lower-card icons are 62x62px, with 30px-radius circles centered at 31,31. Loop labels use 19px headings and 9.5px mono captions. The dashed center card is paper, not white.

The main horizontal line is behind the cards. Moving pulses are z-index 1; cards are z-index 2; legend is z-index 3. Do not bring pulses above the text or make connectors cross card interiors.

**Exact motion paths:**

| Path | Duration | Phase offsets |
|---|---|---|
| `M156 115H1316` | 5.4s | 0s, -1.8s, -3.6s |
| `M736 150V310` | 2.4s | -.4s; softer graphite dot |
| `M640 310H370V150` | 3.8s | -.6s, -2.5s |
| `M832 310H1102V150` | 3.8s | -1.5s, -3.4s |

Each dot is 7px with a 4px, 9%-ink halo. Its visibility ramps in at 7% of the path and out after 93%. Phase offsets create continuous activity without synchronized bursts.

### 7.3 Three-card comparison and shared foundation [observed | source CSS, n=1]

- Grid: `repeat(3,minmax(0,1fr))`, gap 24px.
- Card: min-height 310px; padding 24px 26px; white; 1px line; 6px corners.
- Active/in-development card: ink border, not a colored fill.
- Top row: status left, two-digit number right; 21px bottom margin.
- Active status dot: 6px ink, 8px trailing gap, subtle 3s pulse.
- Title: 31px / 1.08; 68px minimum block height; max width `calc(100% - 60px)`.
- Icon: absolute right 27, top 74, 44x44px; no fill; 1.35px rounded strokes.
- Field area starts 15px below the title; 1px top line.
- Each field: columns 107px + remaining width, 10px gap, 14px vertical padding; last field removes its bottom rule/padding.
- Three shared connectors occupy 28px, then merge into an ink foundation bar.
- Foundation bar: min-height 84; padding 17px 30px; gap 16px 40px; 23px heading, 10px mono eyebrow, 16px process labels, 20px arrows.
- Closing outcome: centered, `clamp(16px,1.25vw,19px)`, stone, 20px top margin.

At <=1180px the cards stack, min-height is removed, and shared connectors disappear. At <=900px the foundation bar becomes a column with 22px padding. At <=760px cards use 22px 20px padding, icons align to right 20, and field labels take 92px.

Use the same field labels across all cards. This is a comparison system, not three unrelated feature cards.

## 8. Relationship graph: style, data, and physics

### 8.1 Composition [observed | source CSS, n=1]

The dark section uses a graph/sidebar grid: `minmax(0,1fr) minmax(300px,392px)`. The graph is `clamp(420px,32vw,480px)` high, with 6px corners and a 1px charcoal border. At <=1180px it stacks above the sidebar and becomes `clamp(460px,64vw,580px)` high. At <=760px it becomes 640px high.

Metadata sits top 13, inline 18; legend/footer bottom 12, inline 18. These overlays do not intercept pointer events except the motion button. Labels are 10px mono. The SVG fills the panel; it supports vertical page pan while node targets support dragging.

### 8.2 Node and edge grammar [observed | source CSS and graph script, n=1]

| Node type | Radius | Appearance | Repulsion charge | Base bloom delay |
|---|---|---|---|---|
| `core` | 11 | solid paper; two outward rings | 68 | 280ms |
| `concept` | 6.5 | solid ash | 44 | 430ms |
| `attr` | 3.4 | solid graphite | 24 | 680ms |
| `agent` | 7.5 | ink fill, 1.6px paper outline | 50 | 880ms |
| `future` | 7 | ink fill, 1.4px smoke outline, dash 2.4 2.4 | 50 | 1020ms |

All delays add `nodeIndex * 18ms`. A node marked `dev` gets an extra ring. Transparent hit circles use radius `max(nodeRadius+8,13)`. Labels sit below nodes at radius +13px for attributes or +15px otherwise.

Labels use `paint-order:stroke`, a 4px ink stroke, and rounded joins. This masks crossing edges without adding opaque rectangular label backgrounds.

| Edge type | Rest length | Spring strength | Appearance |
|---|---|---|---|
| `spine` | 118 | .034 | 1px paper at .17 alpha |
| `attr` | 46 | .075 | same base appearance |
| `cross` | 150 | .004 | paper at .10 alpha |
| `agent` | 150 | .006 | paper at .26 alpha |
| `future` | 170 | .004 | paper at .22 alpha; dash 3 5 |
| `futurecore` | 300 | .002 | paper at .22 alpha; dash 3 5 |

Future nodes inherit the base 12px concept label styling. Compact mode is driven by graph **container width <640px**, not just viewport width: normal labels become 11px, attributes 9.5px, current agents 11.5px, core 10.5px.

### 8.3 Data replacement contract [observed structure; assumed example]

```javascript
// Keep one core with id "core"; IDs are stable keys, labels are editable text.
const NODE_DATA = [
  ['core', 'SHARED SYSTEM', 'core'],
  ['need', 'User need', 'concept'],
  ['evidence', 'Evidence', 'attr'],
  ['current', 'Current service', 'agent'],
  ['next', 'Future service', 'future']
];
const EDGE_DATA = [
  ['core', 'need', 'spine'],
  ['need', 'evidence', 'attr'],
  ['current', 'need', 'agent'],
  ['next', 'core', 'futurecore']
];
const TOUR = ['current', 'next', null];
```

When changing data, update `NODE_DATA`, `EDGE_DATA`, `TOUR`, each domain button's `data-node`, graph accessible description, and the center trace text together. Every edge endpoint, tour ID, and button ID must exist. Keep each pulsing agent connected to a non-agent node reachable from `core`. `core` is a hardcoded root used by breadth-first path tracing.

The default example has **28 nodes / 47 edges**. Its trace says "7 core concepts"; update that text if changing the count. Simply changing labels does not require changing any graph algorithm.

Do not replace this renderer with random absolute positions or a stock network screenshot. Its measured label collisions, anchor constraints, and priority-based tracing are part of the craft.

### 8.4 Layout and simulation contract [observed | graph script, n=1]

- Graph coordinates use the measured container dimensions, not a fixed scaled 1040x440 screenshot.
- Keep graph content below metadata (`max(34, metaBottom+8)`) and above the footer (`min(height-28, footerTop-4)`).
- Side margin: 22px, or 10px below 640px container width.
- Portrait mode when `width / usableHeight < 1.3`: current agents anchor near the top and future agents near the bottom. Landscape puts current agents near 13% width and future agents near 87%.
- Layout scale: clamp .62-1.15 around `sqrt(width * usableHeight / (1040 * 278))`. Portrait edge lengths use another .78 multiplier.
- Center anchors use stiffness .09 in both axes. Other type-specific anchor strengths are preserved in Appendix C.
- Seed angle: `index * 2.39996`; noncore radius `5 + index * 1.2`; center starts at radius 0.
- Before display, run 760 deterministic settle iterations; alpha decays by .992 to a .02 floor.
- Live alpha decays by .986 to a .06 floor. Frame delta is capped at 64ms; perform 1-3 physics steps per animation frame.
- Pairwise repulsion is `1.5 * scale^2 * chargeA * chargeB / max(distanceSquared,64)`, skipped beyond squared distance 102400.
- Apply type-specific spring forces, then anchor attraction.
- Gentle noncore drift: `sin(time*.00042+phase)*.016` horizontally and `cos(time*.00034+phase*1.31)*.016` vertically; phase=`index*1.73`.
- Velocity damping .82; maximum speed 14 per physics step.
- Run two label-collision passes; include 6px horizontal and 4px vertical padding; resolve the smaller overlap by no more than 8px per pass.
- Measure SVG text after fonts load; do not use dot-radius collisions alone.
- On resize, debounce 140ms. Remeasure overlays/labels; settle if inactive, reduced-motion, or orientation category changed.

## 9. Motion choreography and interaction contract

### 9.1 Complete CSS animation inventory [observed | stylesheet, n=1]

| Animation | Timing / trigger | Exact effect |
|---|---|---|
| `reveal` | .95s custom ease; local index x .11s | opacity 0->1; translateY 26->0 |
| `trace` on loop arcs | 2.3s custom ease; delay .5s | dash offset 1300->0 |
| `trace` on shared connectors | 1.6s custom ease; delay .3s | same keyframe; connector has dash array 1600 |
| `revolve` on large orbits | 13s left / 17s right; linear infinite | rotation360deg |
| `pulse` on active card | 3s ease-in-out infinite | opacity .25->1->.25 |
| `fa-trace` | 2.4s custom ease; delay .2s | frame dash offset 3100->0 |
| `fa-flow` | 1.1s linear infinite, initially paused | dashed stroke offset to -16 |
| `fa-move` | per-path durations in section 7.2 | offset-distance 0->100%; opacity gates at 7/93% |
| `revolve` on mini loops | 8s left / 11s right, initially paused | rotation360deg |
| `pulse` on runtime capsule dot | 2.6s ease-in-out, initially paused | opacity .25->1->.25 |
| `g-in` | 1s custom ease; per-node delay | opacity 0->1; scale .15->1 |
| `g-fade` | .9s ease; delay=max endpoint delay+160ms | edge opacity 0->1 |
| `g-ring` | 3.6s `cubic-bezier(.2,.6,.3,1)`; second core ring delayed 1.8s | scale 1->3.1; opacity .75->0 |
| `g-ring` on dev node | 2.8s | same shape; .42-alpha stroke instead of .55 |

There are **10 distinct named keyframes**: `reveal`, `revolve`, `trace`, `pulse`, `g-ring`, `g-in`, `g-fade`, `fa-trace`, `fa-flow`, `fa-move`. Shared names intentionally serve multiple components.

### 9.2 Observer and page-state rules [observed | page script, n=1]

- Add `.js` to the root in the head before styles paint.
- Reveal observer: threshold .12, root margin `0px 0px -6% 0px`; add `.is-in`, then unobserve. Reveals happen once.
- Each component restarts its local `--i` sequence; the framed diagram intentionally uses indices 3-12 for a longer reading order.
- Frame observer: threshold .2; add `.is-drawn` and `.is-live` on intersection. Remove only `.is-live` when leaving. The frame draws once; signals resume on re-entry.
- Graph observer: start at intersection ratio>=.3; stop only after it is no longer intersecting. Do not restart whenever the ratio fluctuates around .3.
- Scroll progress: clamp `scrollY / (scrollHeight - innerHeight)` into 0-1.
- Active section: last band whose top is <= `headerHeight + viewportHeight*.35`. This look-ahead threshold intentionally differs from header theme switching.
- Scroll handling is passive and requestAnimationFrame-coalesced.

### 9.3 Graph focus and idle tour [observed | graph script, n=1]

Focus precedence is **hover > pin > idle tour > none**. Entering a node or domain row clears tour focus. Clicking a node/row toggles its pin. Background click clears the pin. Domain rows also respond to keyboard focus.

Manual focus dims unrelated nodes to .13 opacity and edges to .06. Related nodes/edges remain 1; active edges use paper at .8 alpha. Hover/focus scales the selected dot 1.4x. Idle tour is gentler: unrelated nodes .3 and unrelated edges .12.

For a concept, show immediate neighbors. For a current/future agent, show its linked concepts and shortest non-agent routes from the center. The trace footer changes to describe the focused relationship. The selected row slides its left padding inward 12px over .35s.

The example tour visits 3 current agents, then 4 future agents, then an unfocused view. Each focused hold is 3100ms; the unfocused hold is 4600ms. First bloom defers touring 2900ms. Hover leave/background clear defers 3500ms; click or drag end defers 5000ms.

Drag uses pointer capture where available; movement greater than 4 graph units distinguishes a drag from a click. Positions clamp to panel bounds; release unfixes the node so the graph can settle again. Pointer cancel does not pin.

### 9.4 Graph signal pulses [observed | graph script, n=1]

- Spawn only after bloom start+1900ms; at most 7 pulses at once.
- New spawn interval: `520 + random()*480` milliseconds.
- Route: center -> linked concept path -> selected/random agent. Reverse 45% of routes.
- Travel speed: `.17 * deltaTime` graph units per frame, approximately 170 units/second.
- Pulse dot radius 2; halo radius 5.5 at .16 white alpha.
- Stop removes pulses. Hidden/offscreen graph has no active simulation RAF.
- Graph positions, tour paths, and signal paths explain the network; don't replace them with random drifting particles.

### 9.5 Secondary transitions [observed | stylesheet, n=1]

Navigation opacity .3s; header theme .45s; graph edge opacity/stroke and node opacity .35s; graph dot transform .3s custom ease and fill .3s; graph label fill .3s; domain indentation .35s custom ease; notes icon rotation .3s custom ease. Foundation bar and comparison cards do not lift or scale on hover.

## 10. Responsive, reduced-motion, and print behavior

### 10.1 Breakpoint ledger [observed | stylesheet, n=1]

| Condition | Behavior |
|---|---|
| 761-1279px | Inactive nav labels hidden; current nav label retained |
| <=1180px | Comparison cards stack; connectors hidden; graph/sidebar stack; graph height 460-580px |
| <=1023px | Paired-loop architecture stacks; loop design width 525; knowledge width<=420; references one column |
| <=900px | Three-step vision path stacks; shared bar becomes a column |
| <=760px | Header content height 62; descriptor/nav labels hidden; footer stacks; field label 92px; graph height 640; graph hint hidden; graph footer/legend reflow |
| Graph container <640px | Compact graph fonts and smaller side margin |
| Graph width / usable height <1.3 | Portrait graph anchor arrangement |

**Diagram fitting algorithm:** for every `[data-fit]`, read `--fit-width`. Set `zoom = min(1, parentContentWidth/designWidth)`; clear zoom when the ratio>=.999 or design width is 0. Never upscale beyond 1. `parentContentWidth` excludes computed horizontal padding. Fitting runs on initial load, resize, and after fonts load.

Use CSS `zoom` as implemented: it scales layout footprint as well as drawing. Replacing it with `transform:scale()` without compensating width/height changes spacing and page flow.

### 10.2 Reduced motion and pause [observed | stylesheet and scripts, n=1]

`prefers-reduced-motion:reduce` reveals content immediately, disables smooth scrolling, draws traces statically, disables orbits/status/rings/frame flow/bloom, and hides frame pulses. The graph settles statically and suppresses live motion/tour.

The graph's motion button toggles root `.paused`, updates `aria-pressed`, and alternates "Pause motion" / "Resume motion". It pauses continuous loops across the **whole page**, including orbit dots, mini loops, flow dashes, status/capsule dots, graph rings, physics, tour, and graph pulses.

Pause does not cancel one-time reveal, path-draw, or bloom CSS animations. Reduced-motion and a manual pause are not identical states.

### 10.3 Print [observed | stylesheet and scripts, n=1]

- Landscape 16:9 page size `16.6667in 9.375in`, zero page margin.
- Header becomes static/light; inner height 64px.
- Content padding 32px 64px 20px; main title 60px.
- Each band starts a new page; first band does not force a leading break; footer starts a new page.
- Exact print colors requested with `print-color-adjust`.
- Remove motion button, pulses, progress bar, skip link, back-to-top.
- Stop CSS animations/transitions; force content and trace strokes visible.
- Print graph height 440px, all nodes/edges opaque; trace text hidden.
- Before print: open notes, clear graph focus/pulses, remove fitting zoom. After print: restore notes and fit.

The source does not prove that arbitrary long copy fits these print pages. Browser paper settings can also affect pagination. Always inspect the actual PDF when print is a required output.

## 11. Faithful extraction versus recommended hardening

The implementation appendices intentionally preserve source behavior. These limitations are documented rather than silently "fixed":

1. **CSS zoom fallback:** unsupported browsers clear zoom and can overflow the fixed-width diagrams. Test support; if adding a fallback, use a sized wrapper, not a bare transform.
2. **Mobile detail legibility:** the framed 1472px diagram stays one scaled diagram on phones. At a 390px viewport with 20px gutters, its approximate scale is 350/1472=.238; 10px labels become about 2.38 visual pixels. Faithful does not mean readable. For a mobile-first adaptation, deliberately add a vertically narrated/text alternative or an inspectable zoom view; do not claim the original solves this.
3. **No-JS behavior:** text, cards, and static SVG diagrams remain visible, but the dynamic graph is generated by JavaScript. The `.no-js` connector rule exists, but the source does not add a `.no-js` root class. Do not claim fully equivalent no-JS output.
4. **Keyboard graph interaction:** future-domain buttons support focus and pin, but SVG nodes are `aria-hidden` and not individually keyboard focusable. The group description is not an equivalent keyboard graph explorer. Add a textual relationship list or a keyboard-accessible alternate view for a production accessibility requirement.
5. **Pause scope:** one-time reveals and traces can still run under manual pause. Document that scope or extend it explicitly if the product requires all motion to freeze.
6. **Reduced-motion transitions:** CSS animations are disabled, but not every short hover/focus transition is disabled. The graph RAF can remain scheduled while visible even when motion is suppressed.
7. **Connector trace discontinuity:** the shared connector's initial dash offset is 1600 while its reused `trace` keyframe starts at 1300. This is the observed source, not a new recommended trace model.
8. **Data-shape assumptions:** one graph core, valid endpoints, nonempty agent routes, and at least one usable agent are expected. New data must be validated before calling the engine.
9. **Font fallback:** the actual embedded face is Liberation Sans. A fallback font changes wrapping and graph label widths. Wait for fonts and remeasure.
10. **Fixed comparison connector geometry:** the source paths use 1472-unit positions 237,736,1235. If changing the card count/gaps, redraw the paths. Adding a fourth card without changing the template is not supported automatically.

Items 1-10 are source observations; the remedies are **[assumed | adaptation guidance]**. Acceptance for any remedy is the corresponding browser or accessibility test, not this recommendation.

## 12. Craft and acceptance checklist

### Visual fidelity

- [ ] Paper is `#fafafa`, cards are `#fff`, dark is `#171717`; no accidental pure-white page or pure-black full-page background.
- [ ] Main titles are weight 400, tight-tracked uppercase, not bold display type.
- [ ] The wordmark alone has conspicuous tracking and bold weight.
- [ ] Container never grows beyond 1600px; inline padding follows the clamp.
- [ ] Every card, divider, connector, icon, and ring uses its intended stroke weight.
- [ ] Standard corners remain 6px; no giant rounded rectangles.
- [ ] Paragraphs and metadata use their appropriate sans/mono role.
- [ ] Headline line breaks carry meaning; no lonely final word or clipped long noun.
- [ ] Diagram label masks align with the page, connectors stay behind cards, labels never collide.
- [ ] One active card is emphasized by border/status, not an invented accent color.
- [ ] Dark graph remains visually quieter than its headline.

### Motion and interaction

- [ ] Exactly the required motion is present: once-only reveals/traces, slow loop motion, phase-offset signals, graph bloom/drift/tracing.
- [ ] No bouncing/springy headline entrance, scroll hijacking, cursor trails, random glow, or card-lift effect.
- [ ] Re-entering a section does not replay its one-time reveals or frame trace.
- [ ] Graph starts on intersection and stops fully offscreen.
- [ ] Hover/pin/tour precedence works; clicking background clears the pin.
- [ ] Dragging does not click-pin; domain buttons update visual state and `aria-pressed`.
- [ ] Motion button pauses continuous motion page-wide and resumes from the same state.
- [ ] Reduced motion shows completed, legible content without requiring animation.

### Content, accessibility, and output

- [ ] Claims, qualifiers, evidence footnotes, and references have been replaced for the new subject.
- [ ] Page numbers, nav labels, IDs, graph labels/data/tour/buttons, and accessible descriptions agree.
- [ ] Keyboard focus is visible; skip link, nav, notes, and domain controls are usable.
- [ ] Text is never embedded in raster diagrams.
- [ ] Inspect 320,390,768,1024,1180,1280,1440,1600px and a wider viewport; scroll both directions.
- [ ] Check overflow with `document.documentElement.scrollWidth <= window.innerWidth`.
- [ ] Check long labels, a two-line card title, an empty/short paragraph, and a translated headline.
- [ ] Remeasure after fonts load; do not compare screenshots while fallback text is still displayed.
- [ ] Export/inspect print if required; do not infer pagination from screen layout.
- [ ] No console errors; no unintended external requests; standalone output works offline when fonts are included.

The viewport matrix and edge-case content checks are **[assumed | adaptation guidance]**. They are proposed acceptance tests, not claims that every combination was verified during extraction.

### Observed spot-check baseline

At a 1440px browser content width, the title computed to 66.24px, line-height 64.9152px, tracking -2.9808px. Content width was approximately 1324.81px. Both 1472px diagrams fitted at zoom.9. The comparison stayed 3 columns. Both embedded font faces loaded. The graph contained 28 nodes and 47 edges. Clicking a future-domain row set its pin and exposed 4 nearby nodes; the motion button set `.paused`, `aria-pressed=true`, and "Resume motion". **[observed | local Chromium, 2026-10-17]**

This is a fidelity spot check, not a WCAG certification or a performance audit.

### Extraction and reconstruction verification

- The entire 326-line non-font stylesheet matches the supplied source exactly, including all 10 named keyframes.
- Every inline style in the original body is retained in the reference body, preserving diagram coordinates and timing overrides.
- The page runtime is unchanged; the graph runtime differs only in the center label and its trace wording. Both JavaScript blocks pass `node --check`.
- The documented materializer was executed against this Markdown and produced a standalone local HTML with both original embedded font faces.
- In that reconstructed reference at 1440x1000, the title remained 66.24px, both wide diagrams fitted at .9, the cards remained 3 columns, and there was no horizontal page overflow.
- At an emulated390x844 viewport, the reconstructed reference had no horizontal page overflow, a 70px header, stacked cards/loops, and a 640px graph. The framed diagram fitted at .237772, confirming the approximately 2.38px small-label limitation described above.
- Graph pinning and page-wide continuous-motion pause worked in the reconstructed reference. Its resource log contained no HTTP(S) resource loads.

These are **[observed | local extraction assertions and Chromium, 2026-10-17]**. Print export, a full accessibility audit, every suggested viewport, and arbitrary replacement copy were not tested.

## 13. Diagram primitive kit

Use these primitives when drawing any new diagram in this language. Table values are **[observed | source CSS and inline SVG, n=1]**. The composition rules below the table are **[assumed | adaptation guidance, applied in the VPG GIF test]**.

### Prefer Diagram Design for new diagram code

For a new static diagram, route its semantic pattern and visual type through
`03_Agents-and-Skills/Skills/diagram-design-kit/skills/diagram-design/SKILL.md` (`diagram-design` plug-in), then read the selected type
reference. Use Diagram Design's self-contained HTML with inline SVG, 4px structural grid, connector
rules, accessible title/description contract and verification scripts as the code-generation base.
This guide remains authoritative for the narrative frame, monochrome treatment, shape meanings,
fixed-frame geometry and motion choreography.

Resolve Diagram Design's default style roles before generating code:

| Diagram Design role | Present resolution |
|---|---|
| `paper` / `paper-2` | `paper #fafafa` / `white #ffffff` |
| `ink` | `ink #171717` |
| `muted` / `soft` | `charcoal #4d4d4d` / `stone #666666` |
| `rule` / `rule-solid` | `line #ebebeb` / `graphite #8f8f8f` where the stronger edge is needed |
| `accent` / `accent-tint` | No hue. Resolve the focal role with `ink`, a filled inverse shape or the approved entity treatment; keep the same 1-to-2 element limit |
| `link` | `ink` unless the project source explicitly adds an approved link token |
| Type roles | This guide's title, node, input/output, connector-label and lane-label typography; do not introduce Instrument Serif |

The shipped Diagram Design coral, serif title and generic card treatment do not apply. Preserve
the exact Present primitives below when they are more specific than Diagram Design's defaults.
Otherwise, use Diagram Design's 4px grid, orthogonal connectors, masked labels, type reference and
node budgets. For a dynamic relationship graph, keep this guide's focus, tour, pause and drag
contract. For an ordinary static diagram, keep no-JS output as the default.

Generate HTML first. Export SVG or PNG through Diagram Design's scripts rather than hand-authoring
an export. Verify it with Diagram Design's `self_check.py` and `verify_geometry.py`, using the
workspace commands in
[Diagram design and code](../../DESIGN-SYSTEM-AI-INSTRUCTIONS.md#diagram-design-and-code), then
inspect a render at
the actual destination size. A Mermaid, draw.io, Excalidraw or PlantUML file is source material for
redrawing, not the final visual.

| Primitive | Exact specification | Source selector |
|---|---|---|
| Strong connector | 1px ink line; square turns; runs behind cards | `.fa-line.strong` |
| Quiet connector | 1px ash line | `.fa-line`, `.ring`, `.shared-connectors path` |
| Feedback flow | 1.1px graphite; dash 3, gap 5; marches forward 16px every 1.1s | `.fa-flow` |
| Dotted signal | dash 2, gap 4 | `.fa-signal circle` |
| Arrowhead | Open chevron 6px deep and 10px tall; 1.2px stroke; round caps and joins; ink, or graphite for a soft head | `.fa-head`, `.fa-head.soft` |
| Moving signal | 7px ink dot with a 4px ring of 9% ink; fades in over the first 7% of its path and out over the last 7%; drawn behind cards | `.fa-pulse` |
| Orbit marker | 8px ink dot with a 2px paper ring on a 250px ring; 6px dot with a 2px white ring on a 62px ring | `.orbit-dot`, `.fa-rot i` |
| Loop ring | 1px ash circle; 1.6px ink three-quarter accent arc; 1.4px chevron at the arc end | `.ring`, `.ring-accent` |
| Card | White fill; 1px line border; 6px radius | `.fa-card`, `.application-card` |
| Emphasized card | Ink border for current work; ink fill for the inverted box or dark chip | `.current-work`, `.knowledge-box.inverted` |
| Evaluation or shared card | Paper fill; 1px dashed smoke border | `.fa-loop.center` |
| Capsule | 24px ink pill; 10px mono .1em paper text; 6px paper dot pulsing every 2.6s; one per diagram | `.fa-legend` |
| Input or output | 10px mono step label; 19px name at -.02em; 13px stone note | `.fa-io` |
| Connector label | 9.5px mono .08em uppercase stone; paper mask when it crosses a line | `.fa-label`, `.knowledge-bridge span` |
| Chip | 28px tall; 4px radius; 10px mono .07em; 13px sans value; ink variant | `.fa-chip` |
| Lane label | 9.5px mono .16em uppercase graphite, set vertically | `.fa-lane` |
| Inline divider | 1px by 15px ash | `.arch-principle .divider` |
| Legend glyph | 9px: filled for a concept, 1.5px outline for current, 1.5px dashed outline for future | `.lg i` |
| Icon | 44-unit grid; 1.35px round strokes; no fill | `.card-icon svg` |

### Compose new diagrams

1. Encode type with shape and stroke pattern before tone. Use about four node encodings at most and always show a legend in the `.graph-legend` style.
2. Write the encoding map before drawing. VPG example: flow uses the strong connector; loop/rework uses feedback flow; escalation uses the dotted signal; a human gate is a filled ink diamond; an agent is a stone dot; a tool is a stone square on a paper card; a review is an evaluation card.
3. Connectors meet card edges and never cross card interiors. Moving signals pass behind cards.
4. Reserve the capsule for the single most important actor or frame label.
5. In dense diagrams, roughly 15 or more cards about 40px tall, small cards may use an ash border instead of line so they stay distinct on paper. Large cards keep the line border.
6. Put labels in open space. Only lane labels rotate.

## 14. Motion as functions of time

Use these formulas when reproducing motion outside CSS, for example in canvas, video, GIF or a motion tool. They are derived from the stylesheet and scripts **[observed]** and follow CSS `cubic-bezier` semantics.

| Name | Curve | Used by |
|---|---|---|
| E, the design ease | `cubic-bezier(.2,.7,.15,1)` | reveal, traces, bloom, list indentation |
| CSS `ease` | `cubic-bezier(.25,.1,.25,1)` | opacity and color transitions, edge fade |
| ease-in-out | `cubic-bezier(.42,0,.58,1)` | each half of `pulse` |
| R, the ring ease | `cubic-bezier(.2,.6,.3,1)` | `g-ring` |

Let `p = clamp((t - delay) / duration, 0, 1)`.

- **Reveal:** `opacity = E(p)` and `y = 26px * (1 - E(p))`; duration .95s; delay is the local index times .11s.
- **Trace:** visible length is `L * E(p)`. Ring arc: 2.3s after .5s. Frame: 2.4s after .2s. Connectors: 1.6s after .3s.
- **Moving signal:** distance is `L * frac((t - delay) / T)`, linear. Opacity rises from 0 to 1 over the first 7% and falls over the last 7%.
- **Feedback flow:** dash offset is `-16px * t / 1.1s`, linear, so dashes advance 14.55px/s.
- **Revolve:** angle is `360deg * t / T`, linear; T is 13s or 17s for large rings and 8s or 11s for small rings.
- **Pulse:** opacity goes .25 to 1 to .25. Ease-in-out applies to each half separately because CSS timing functions apply per keyframe segment.
- **Ring:** with `q = t / 3.6s`, scale is `1 + 2.1 * R(q)` and opacity is `.75 * (1 - R(q))`; the stroke stays 1px.
- **Focus change:** opacity transitions over .35s with CSS `ease`; navigation over .3s; header theme over .45s.

### Choreography template for any diagram

1. **Build.** The header is already present. Kicker, title and deck reveal at indexes 0, 1 and 2. Containers reveal by local index; cards by `(column + row) * .11s`. Each connector traces once both endpoints have started, plus .35s, for .45-1.2s in proportion to its length. Connector labels fade in place .2s before their connector finishes; they do not rise through their own line. Legend and footnote reveal last.
2. **Ambient.** Put `n` signals on a path at phase offsets of `T/n`; the source uses 3 dots over 5.4s, 1.8s apart, at about 215px/s. Signals travel behind cards.
3. **Tour.** Hold each focus for 2.4-3.1s; the source idle tour holds 3.1s, or 4.6s unfocused. Fade unrelated cards to .3 and connectors to .12, crossfading over .35s. A step reached by a signal gets an ink outline; a human approval emits one ring.
4. **Rest and reset.** Return to the full view. In looping media, fade the content to the initial state over about .7s.

Overlay rule **[assumed | lesson from the VPG test]**: alpha-composite overlays such as outlines, markers and rings instead of painting opaque colors. Multiply each overlay by its owner's current focus opacity, and stop drawing when that opacity reaches zero.

## 15. Fixed-frame adaptation: slides, video, and GIF

The source is a scrolling page, but its print rules define a 16:9 page. That page is the starting frame for any fixed-frame output **[observed print rules; assumed application]**.

### 15.1 Frame and layout budget

- Design on a 1600x900 CSS px page (`16.6667in x 9.375in` at 96dpi). Scale uniformly: 1920x1080 is 1.2x and 3840x2160 is 2.4x. Do not reflow at another breakpoint.
- Use the print metrics: static light header with 64px content plus the 8px rule; padding 32px top, 64px sides, 20px bottom; 60px title; 20px diagram margin; 12px principle margin; 18px footnote margin.

| Band, CSS px on 1600x900 | Top | Bottom | Notes |
|---|---|---|---|
| Header | 0 | 72 | 8px black rule plus 64px content; progress rule at 71 |
| Kicker | 104 | 122 | 12px mono, 1.5 line-height |
| Title | 136 | 195 | 60px, .98 line-height, one line |
| Deck | 213 | 274 | 21px, 1.45 line-height, at most 1100px wide and two lines |
| Diagram | 274 | 830 | Includes connector rails, labels and the legend row |
| Section footnote | 847.5 | 880 | 1px line rule, 11px mono text, 13px mono page count |

- **Navigation:** show every number but only the active label, as the source does at 761-1279px. Underline the active item.
- **Progress:** map the 1px progress rule to timeline position and retract it during the closing fade.
- **Interaction:** script the hover, pin and idle-tour states as a guided tour; omit drag. Text that updates live in HTML, such as the trace line and page count, changes at scene boundaries.

### 15.2 Rendering

- Supersample at least 2x, then downsample with a box or Lanczos filter. Multiply every CSS value by the output scale, including 1px strokes.
- Embed the source fonts: Liberation Sans under the Maison Sans alias, and SF Mono or another `ui-monospace` face for mono. Measure text with the real font before layout.
- Composite focus states in layers: the background never dims; connectors dim to .12; cards and labels dim to .3; overlays come last.

### 15.3 GIF specifics

- GIF delays use hundredths of a second, and browsers slow delays under 20ms. Use 25fps (40ms) or 20fps (50ms).
- Set the loop count to 0. For a seamless loop, fade the content back to the first frame's state. Because that first frame is then nearly blank, supply a separate poster image when a thumbnail matters.
- Encode delta frames: crop each frame to its changed rectangle and make unchanged pixels transparent, with disposal set to "do not dispose".
- Use a palette of about 64 grays that contains every token value exactly. Antialiasing stays smooth and the file is about half the size.
- Animate only what is in focus. Dimmed decoration, such as marching dashes, holds its phase until it is visible again. Expect a 25s, 1080p, 25fps loop to be about 8-9 MiB.

### 15.4 Video and slides

- **Video, MP4 or WebM:** use the same frame plan at 30 or 60fps. There is no palette limit. End with a 2-4s overview hold.
- **Slides:** use one section per slide with the print rules. Build each slide with the reveal stagger and keep the motion inventory unchanged.

### 15.5 VPG GIF test record

The test reproduced a supplied 25-step workflow image as an animated GIF using only this guide. Both columns are **[observed | local renders and Chrome playback, 2026-10-17]**.

| Check | First attempt: `VPG_animated.gif` | Revision: `VPG_animated_v2.gif` |
|---|---|---|
| Topology | Missing the N02→N01 rework link; the N09 self-loop was drawn twice to reach "49 links" | 49 links match an independently transcribed source list: 33 flow, 14 loop/rework, 2 escalation |
| Source copy | Dropped "A person approves at 5 human gates." | Keeps the full deck, broken at the sentence boundary |
| Frame | Invented caption bar; no header | Print frame: wordmark, numbered nav with underline, progress rule, kicker, deck, graph footer and section footnote with page count |
| Line language | Graphite flow lines; filled triangular arrowheads | Ink flow, marching graphite rework, charcoal dotted escalation and open chevrons |
| Build | None | Staggered reveal, connector trace and labels fading in place |
| Ambient motion and tour | One sequential dot; active nodes inverted | 8 evenly offset signals behind cards; 7-scene tour with .3/.12 dimming, .35s crossfades and visited outlines |
| Rings and pulses | One expanding diamond | Gate and escalation rings, 2.6s capsule-dot pulse and 3s current-step pulse |
| Output | 1920x1080, 14.4s, 288 frames, 2.0 MiB | 1920x1080, 24.88s, 622 frames, 8.41 MiB; sampled frames match the renderer exactly |

Lessons now used as acceptance rules:

1. Verify counts against an independent transcription of the source. Never change the drawing to reach a stated number.
2. Never drop source copy to make it fit. Change the composition instead, for example by allowing a two-line deck.
3. Write the encoding map before drawing; see section 13.
4. Check each scene change for leftover state: outlines, rings and markers must fade with their owner.

## 16. Contrast and legibility

WCAG 2.x contrast ratios for token pairs **[observed | computed from token values]**:

| Foreground | On paper | On white | On ink | Use |
|---|---|---|---|---|
| ink `#171717` | 17.18 | 17.93 | n/a | All text |
| charcoal `#4d4d4d` | 8.10 | 8.45 | 2.12 | Body text and labels on light surfaces |
| stone `#666` | 5.50 | 5.74 | n/a | Small mono labels on light surfaces |
| graphite `#8f8f8f` | 3.10 | 3.23 | 5.54 | Large text only on light surfaces; text on ink |
| smoke `#a8a8a8` | 2.28 | 2.38 | 7.54 | Strokes on light surfaces; text on ink |
| ash `#c9c9c9` | 1.59 | 1.66 | 10.83 | Strokes on light surfaces; text on ink |
| paper `#fafafa` | n/a | n/a | 17.18 | Text on ink |

- Graphite text on light surfaces, used for graph hints, attributes and lane labels, falls below 4.5:1. Use it only for decorative or redundant text, or switch to stone.
- Dimmed focus states are deliberately low contrast; ink at .3 opacity on paper is about 1.94:1. The active focus and a text channel such as the deck or trace line must carry the meaning.
- In GIFs and video, viewers often scale the frame down; at 50%, 9.5px labels render at about 4.75px. Put essential words in the kicker and deck, not only in diagram labels.

## 17. Reusable generation brief

Copy this instruction when asking a person or generator to adapt new content:

> Use Present_design.md as the implementation authority. Produce one standalone, vertically scrolling HTML presentation with inline CSS, SVG, and JavaScript. Keep its monochrome palette, exact type hierarchy, 1600px container, clamp gutters, hairline geometry, 6px radii, and restrained editorial spacing. Use the supplied embedded Liberation Sans faces under the Maison Sans alias when available; do not silently substitute a new display font. Structure the narrative as indexed sections: short kicker, two-line argument, one-sentence deck, one meaningful visual, qualified section footer. Select the paired-loop, runtime/feedback, comparison-card, or relationship-graph layout based on the content relationship. For every new static diagram, apply Diagram Design's semantic-pattern and visual-type routing, selected type reference, self-contained HTML/SVG code, connector rules and verifiers. Resolve its default style roles into this guide's tokens; never import its coral or Instrument Serif skin. Keep content editable as text. Use once-only 26px/.95s reveals with .11s local staggering; preserve traced paths, slow loops, phase-offset signals, and the graph focus/tour/drag contract. Respect reduced motion and page-wide continuous-motion pause. Replace all example claims, branding, labels, graph data, notes, and accessible descriptions. Do not invent claims or visuals that imply nonexistent results. Do not add colors, heavy shadows, bouncy motion, stock dashboards, glass cards, or scroll hijacking. If content does not fit, edit it or change the chosen composition before changing the type scale. Report any intentional deviation and verify responsive overflow, keyboard behavior, motion states, font loading, and print if requested. For slides, video or GIF, use the 1600x900 print frame and the rules in section 15. Write the encoding map from section 13 before drawing, reproduce motion with the formulas in section 14, and verify counts and copy against the source rather than against the drawing. Generate HTML first; derive SVG or PNG through Diagram Design's export scripts and run self_check plus verify_geometry.

## 18. Reproduce a runnable reference from this Markdown

The four named appendices below are implementation blocks. Their `File:` labels are machine-readable. The following **optional** Python command reads them and creates a single standalone HTML file in a directory you choose. It uses only the standard library. This command is provided for later reuse; the deliverable requested here is this Markdown file.

For exact typography, keep the supplied source HTML beside this Markdown: the materializer reads only its two original embedded `@font-face` rules. Font binaries are intentionally not duplicated into the Markdown. Without that source, use separately obtained compatible font files under their applicable license and deliberately revise the materializer; do not call a system-font fallback pixel-identical.

```python
from pathlib import Path
import re

guide = Path.home() / "Desktop" / "Present_design.md"
source = guide.with_name("chanel-agentic-intelligence-v4-scrolling.html")
output = guide.with_name("Present_reference.html")
if output.exists():
    raise FileExistsError(f"Refusing to overwrite {output}; choose a new output name")
text = guide.read_text(encoding="utf-8")
def block(name, language):
    pattern = rf"File: `{re.escape(name)}`\n\n```{language}\n(.*?)\n```"
    match = re.search(pattern, text, re.S)
    if not match:
        raise ValueError(f"Missing implementation block: {name}")
    return match.group(1)
faces = re.findall(r"@font-face\{[^}]+\}", source.read_text(encoding="utf-8"))
if len(faces) != 2:
    raise ValueError("Expected the source's two embedded font faces")
css = "\n".join(faces) + "\n" + block("present.css", "css")
body = block("reference-body.html", "html")
graph = block("graph.js", "javascript")
page = block("page.js", "javascript")
html = (
    '<!doctype html>\n<html lang="en" dir="ltr">\n<head>\n'
    '<meta charset="utf-8">\n'
    '<meta name="viewport" content="width=device-width,initial-scale=1">\n'
    '<meta name="color-scheme" content="light dark">\n'
    '<title>Present - Reference</title>\n'
    "<script>document.documentElement.classList.add('js')</script>\n"
    "<style>\n" + css + "\n</style>\n</head>\n"
    + body + "\n<script>\n" + graph + "\n</script>\n"
    "<script>\n" + page + "\n</script>\n</body>\n</html>\n"
)
with output.open("x", encoding="utf-8") as handle:
    handle.write(html)
print(output)
```

The reference body intentionally leaves `</body>` to the materializer so both scripts execute after the DOM exists. No CDN, package manager, server, image asset, or external icon library is needed.

### Inheritance and authority

```text
Supplied HTML (immutable evidence of the original)
    -> Present_design.md (this extracted visual/motion reference)
        -> New content model
        -> Chosen structural recipes
        -> Unchanged CSS + coordinated graph/page runtime
            -> New presentation HTML
```

The source remains authoritative for historical fidelity. This guide is the reusable extraction, not permission to change another application's existing design system.

### Extraction scope and decisions

| Status | Scope / choice | Owner | Authority / source | Revisit |
|---|---|---|---|---|
| 🟢 | Extract the supplied styling and animation into the requested Desktop Markdown; preserve source values rather than redesign them | OS steward, requesting owner | This request; supplied HTML | Before reuse or 2026-11-17 |
| Reference only | Neutral example wording is an adaptation aid, not a new approved brand or product direction | OS steward, requesting owner | Explicitly labeled examples in this guide | When replacing content |
| Reference only | Accessibility/mobile limitations remain disclosed; remedies require explicit adaptation and validation | Future implementation owner | Section 11 and source behavior | Before production use |
| 🟢 | Fixed-frame outputs use the print 16:9 page, scaled uniformly | OS steward, requesting owner | Section 15; VPG GIF test | 2026-11-17 |
| 🟡 | GIFs pause dimmed decorative motion to control file size. Trigger: a viewer reads paused dashes as broken or inactive. Expiry: 2026-11-17 | OS steward, requesting owner | Section 15.3 | 2026-11-17 |
| 🟡 | Small cards in dense diagrams use ash borders instead of line borders. Trigger: a design-system owner rejects the deviation. Expiry: 2026-11-17 | OS steward, requesting owner | Section 13 | 2026-11-17 |

No conflicting visual sources were provided, so no invented token-drift resolution or architecture ADR is needed. Numerical CSS and coordinate tokens retain observed provenance. Suggested content limits and hardening remain assumed until tested. The two 🟡 rows are adaptations for fixed-frame media, not changes to the source values.

**Owner:** OS steward, requesting owner. **Next handoff:** give this guide and the new content brief to the implementing designer/developer or `ui-creative-technologist`; validate the resulting HTML, not just the generated source.

## Appendix A. Complete extracted stylesheet

Observed source CSS, byte-for-byte after excluding the two embedded font declarations and the self-contained-file comment. This includes all selectors, keyframes, preference overrides, breakpoints and print rules. Load the font faces before this block. Inline diagram styles are preserved in Appendix B.

File: `present.css`

```css
:root{--paper:#fafafa;--white:#fff;--ink:#171717;--black:#000;--charcoal:#4d4d4d;--stone:#666;--ash:#c9c9c9;--smoke:#a8a8a8;--line:#ebebeb;--graphite:#8f8f8f;--sans:'Maison Sans','Helvetica Neue',Arial,sans-serif;--mono:ui-monospace,'SFMono-Regular',Consolas,'Liberation Mono',monospace;--ease:cubic-bezier(.2,.7,.15,1);--radius:6px;--header-h:76px;--pad:clamp(20px,4vw,64px);--maxw:1600px}
*{box-sizing:border-box}
html{scroll-behavior:smooth;background:var(--paper);color:var(--ink);font-family:var(--sans);-webkit-text-size-adjust:100%;text-size-adjust:100%}
body{margin:0;background:var(--paper)}
a{color:inherit}
button{font:inherit;cursor:pointer}
button:focus-visible,a:focus-visible{outline:2px solid currentColor;outline-offset:4px}
.sr-only{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.skip-link{position:absolute;inset-inline-start:12px;inset-block-start:-80px;z-index:100;background:var(--ink);color:var(--paper);padding:10px 14px;border-radius:var(--radius);font:12px var(--mono);text-decoration:none}
.skip-link:focus{inset-block-start:16px}
/* Sticky masthead: centered wordmark, section index and reading progress. */
.site-header{position:sticky;inset-block-start:0;z-index:50;color:var(--ink);background:rgba(250,250,250,.95);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);border-block-start:8px solid var(--black);transition:background .45s,color .45s,border-color .45s}
.site-header.on-dark{color:var(--paper);background:rgba(23,23,23,.97);border-block-start-color:var(--paper)}
.site-header::after{content:'';position:absolute;inset-inline:0;inset-block-end:0;block-size:1px;background:currentColor;opacity:.12}
.header-inner{max-inline-size:var(--maxw);margin-inline:auto;padding-inline:var(--pad);block-size:var(--header-h);display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:20px}
.header-label{font:11px/1.6 var(--mono);letter-spacing:.09em;text-transform:uppercase;opacity:.62;margin:0}
.brand{font-size:clamp(26px,2.5vw,40px);font-weight:700;letter-spacing:.18em;text-indent:.18em;line-height:1;text-decoration:none;justify-self:center;margin:0}
.section-nav{justify-self:end;display:flex;gap:clamp(14px,2vw,28px)}
.section-nav a{font:11px/1.5 var(--mono);letter-spacing:.08em;text-transform:uppercase;text-decoration:none;opacity:.55;position:relative;padding-block:6px;transition:opacity .3s;white-space:nowrap}
.section-nav a:hover,.section-nav a[aria-current="true"]{opacity:1}
@media(max-width:1279px) and (min-width:761px){.section-nav a:not([aria-current]) .label{display:none}}
.section-nav a[aria-current="true"]::after{content:'';position:absolute;inset-inline:0;inset-block-end:0;block-size:1px;background:currentColor}
.progress{position:absolute;inset-inline:0;inset-block-end:0;block-size:1px;z-index:1}
.progress span{display:block;block-size:1px;background:currentColor;transform-origin:0 50%;transform:scaleX(var(--progress,0))}
/* Bands */
.band{--fg:var(--ink);--muted:var(--stone);--rule:var(--line);position:relative;scroll-margin-top:calc(var(--header-h) + 8px);color:var(--fg)}
.band.dark{--fg:var(--paper);--muted:var(--ash);--rule:var(--charcoal);background:var(--ink)}
.wrap{max-inline-size:var(--maxw);margin-inline:auto;padding:clamp(56px,7vw,112px) var(--pad) clamp(36px,4vw,56px)}
#architecture .wrap{padding-block-start:clamp(40px,4.5vw,72px)}
.kicker{font:12px/1.5 var(--mono);letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin:0 0 14px}
.title{font-size:clamp(40px,4.6vw,72px);line-height:.98;font-weight:400;letter-spacing:-.045em;margin:0;text-transform:uppercase}
.deck{font-size:clamp(17px,1.35vw,21px);line-height:1.45;color:var(--muted);margin:18px 0 0;max-inline-size:1100px}
.section-foot{margin:clamp(36px,4vw,56px) 0 0;border-block-start:1px solid var(--rule);padding-block-start:15px;display:flex;justify-content:space-between;align-items:center;gap:20px;font:11px/1.5 var(--mono);letter-spacing:.045em;text-transform:uppercase;color:var(--muted)}
.section-foot .page{font:13px/1 var(--mono);letter-spacing:.12em;color:var(--fg);white-space:nowrap}
/* Scroll-triggered reveal (content stays visible without script). */
.js .reveal{opacity:0;transform:translateY(26px)}
.js .reveal.is-in{animation:reveal .95s var(--ease) both;animation-delay:calc(var(--i,0) * .11s)}
@keyframes reveal{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:translateY(0)}}
@keyframes revolve{to{transform:rotate(360deg)}}
@keyframes trace{from{stroke-dashoffset:1300}to{stroke-dashoffset:0}}
@keyframes pulse{0%,100%{opacity:.25}50%{opacity:1}}
/* 01 — Learning architecture, fitted to the available width. */
.architecture{--fit-width:1472;position:relative;inline-size:1472px;block-size:420px;margin-block-start:clamp(28px,3vw,44px);display:grid;grid-template-columns:1fr 338px 1fr;gap:42px}
.loop{--fit-width:0;position:relative;block-size:416px;padding-block-start:4px}
.loop-tag{font:11px/1.4 var(--mono);letter-spacing:.12em;color:var(--muted);text-transform:uppercase;text-align:center;margin:0}
.loop-title{font-weight:400;font-size:29px;letter-spacing:-.025em;line-height:1.15;margin:8px 0 0;text-align:center}
.orbit{position:absolute;inline-size:250px;block-size:250px;inset-inline-start:50%;inset-block-start:107px;transform:translateX(-50%)}
.orbit svg{inline-size:100%;block-size:100%;overflow:visible}
.ring{fill:none;stroke:var(--ash);stroke-width:1}
.ring-accent{fill:none;stroke:var(--ink);stroke-width:1.6;stroke-dasharray:1300;stroke-dashoffset:0}
.js .ring-accent{stroke-dashoffset:1300}
.js .is-in .ring-accent{animation:trace 2.3s var(--ease) .5s both}
.orbit-rotator{position:absolute;inset:0;animation:revolve 13s linear infinite}
.orbit-dot{position:absolute;inline-size:8px;block-size:8px;border-radius:50%;background:var(--ink);inset-inline-start:121px;inset-block-start:-4px;border:2px solid var(--paper);box-sizing:content-box}
.orbit-core{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}
.core-number{font-size:66px;line-height:1;font-weight:400;letter-spacing:-.06em;margin-block-end:9px}
.core-name{font:11px/1.6 var(--mono);letter-spacing:.1em;text-transform:uppercase;max-inline-size:160px}
.step{position:absolute;background:var(--paper);padding:5px 10px;text-align:center;white-space:nowrap;font-size:17px;line-height:1.25;z-index:2}
.step b{display:block;font:10px/1.5 var(--mono);letter-spacing:.07em;color:var(--stone);margin-block-end:4px;font-weight:400}
.step.top{inset-block-start:83px;inset-inline-start:50%;transform:translateX(-50%)}
.step.bottom{inset-block-start:342px;inset-inline-start:50%;transform:translateX(-50%)}
.step.side-start{inset-block-start:213px;inset-inline-start:-3px}
.step.side-end{inset-block-start:213px;inset-inline-end:-3px}
.loop-summary{position:absolute;inset-block-end:0;inset-inline:20px;text-align:center;font-size:15px;line-height:1.4;color:var(--stone);margin:0}
.knowledge{position:relative;display:flex;flex-direction:column;justify-content:center;align-items:center;padding-block-start:37px;z-index:3}
.knowledge-label{font:11px/1.5 var(--mono);letter-spacing:.12em;text-transform:uppercase;color:var(--stone);margin-block-end:12px}
.knowledge-box{inline-size:100%;border:1px solid var(--line);border-radius:var(--radius);background:var(--white);padding:22px;text-align:center;position:relative}
.knowledge-box h3{font-size:28px;font-weight:400;margin:0 0 9px;letter-spacing:-.03em}
.knowledge-box p{margin:0;font-size:15px;line-height:1.5;color:var(--charcoal)}
.knowledge-box .micro{font:10px/1.5 var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--stone);margin-block-start:9px}
.knowledge-box.inverted{background:var(--ink);border-color:var(--ink);color:var(--paper)}
.knowledge-box.inverted p{color:var(--paper)}.knowledge-box.inverted .micro{color:var(--ash)}
.knowledge-bridge{position:relative;block-size:42px;inline-size:100%;display:flex;align-items:center;justify-content:center;font:10px/1.5 var(--mono);letter-spacing:.055em;text-transform:uppercase;color:var(--stone)}
.knowledge-bridge::before{content:'';position:absolute;inset-block:0;inset-inline-start:50%;inline-size:1px;background:var(--ash)}
.knowledge-bridge span{background:var(--paper);position:relative;padding:4px 12px}
.knowledge-flow{position:absolute;inset-inline:-44px;inset-block-start:149px;z-index:-1;block-size:1px;background:var(--ash)}
.knowledge-flow::before,.knowledge-flow::after{content:'';position:absolute;inline-size:5px;block-size:5px;border-block-start:1px solid var(--ink);border-inline-end:1px solid var(--ink);transform:rotate(45deg);inset-block-start:-2px}
.knowledge-flow::before{inset-inline-start:37px}.knowledge-flow::after{inset-inline-end:0}
.arch-principle{min-block-size:48px;margin-block-start:clamp(18px,2vw,28px);display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px 16px;padding-block:10px;border-block:1px solid var(--line);font-size:16px;color:var(--charcoal)}
.arch-principle .mono{font:10px/1.4 var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--stone)}
.arch-principle .divider{block-size:15px;inline-size:1px;background:var(--ash)}
/* 02 — Application baselines */
.application-grid{margin-block-start:clamp(28px,3vw,44px);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}
.application-card{position:relative;border:1px solid var(--line);border-radius:var(--radius);background:var(--white);min-block-size:310px;padding:24px 26px;overflow:hidden}
.application-card.current-work{border-color:var(--ink)}
.card-top{display:flex;align-items:center;justify-content:space-between;margin-block-end:21px}
.card-status{font:11px/1.5 var(--mono);letter-spacing:.07em;text-transform:uppercase;color:var(--stone)}
.status-dot{inline-size:6px;block-size:6px;background:var(--ink);border-radius:50%;display:inline-block;margin-inline-end:8px;vertical-align:1px}
.current-work .status-dot{animation:pulse 3s ease-in-out infinite}
.card-number{font:12px/1.5 var(--mono);color:var(--stone)}
.application-card h3{font-weight:400;letter-spacing:-.035em;font-size:31px;line-height:1.08;margin:0;min-block-size:68px;max-inline-size:calc(100% - 60px)}
.card-icon{position:absolute;inset-inline-end:27px;inset-block-start:74px;inline-size:44px;block-size:44px;color:var(--ink)}
.card-icon svg{inline-size:100%;block-size:100%;fill:none;stroke:currentColor;stroke-width:1.35;stroke-linecap:round;stroke-linejoin:round}
.card-fields{margin-block-start:15px;border-block-start:1px solid var(--line)}
.field{display:grid;grid-template-columns:107px 1fr;gap:10px;padding-block:14px;border-block-end:1px solid var(--line);align-items:start}
.field:last-child{border:0;padding-block-end:0}
.field-label{font:10px/1.5 var(--mono);letter-spacing:.075em;color:var(--stone);text-transform:uppercase;padding-block-start:3px}
.field-value{font-size:16px;line-height:1.4;letter-spacing:-.01em;color:var(--charcoal)}
.shared-connectors{block-size:28px}
.shared-connectors svg{inline-size:100%;block-size:100%;overflow:visible;display:block}
.shared-connectors path{fill:none;stroke:var(--ash);stroke-width:1;stroke-dasharray:1600;stroke-dashoffset:1600}
.shared-connectors.is-in path,.no-js .shared-connectors path{animation:trace 1.6s var(--ease) .3s forwards}
.shared-layer{border-radius:var(--radius);background:var(--ink);color:var(--paper);min-block-size:84px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px 40px;padding:17px 30px}
.shared-layer-title{font-size:23px;letter-spacing:-.02em;line-height:1.2}
.shared-layer-title small{display:block;font:10px/1.5 var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--ash);margin-block-end:7px}
.shared-process{display:flex;flex-wrap:wrap;align-items:center;gap:8px 22px;font-size:16px;line-height:1.4}
.shared-process .arrow{color:var(--ash);font-size:20px}
.apps-outcome{margin:20px 0 0;text-align:center;font-size:clamp(16px,1.25vw,19px);letter-spacing:-.01em;color:var(--stone)}
/* 03 — Obsidian-style ontology graph */
.vision-main{display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,392px);gap:clamp(28px,3vw,44px);margin-block-start:clamp(28px,3vw,44px);align-items:start}
.ontology-graph{position:relative;block-size:clamp(420px,32vw,480px);border:1px solid var(--charcoal);border-radius:var(--radius);overflow:hidden;background:radial-gradient(ellipse 58% 72% at 50% 52%,rgba(250,250,250,.065),rgba(250,250,250,0) 72%),var(--ink)}
.graph-meta{position:absolute;inset-block-start:13px;inset-inline:18px;display:flex;justify-content:space-between;align-items:center;gap:16px;font:10px/1.5 var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--ash);pointer-events:none;z-index:2}
.graph-tools{display:flex;align-items:center;gap:14px;flex:none}
.graph-hint{color:var(--graphite)}
.graph-motion{pointer-events:auto;border:1px solid var(--charcoal);border-radius:var(--radius);background:var(--ink);color:var(--paper);font:10px/1 var(--mono);letter-spacing:.08em;text-transform:uppercase;padding:6px 9px}
.graph-motion:hover{border-color:var(--paper)}
.graph-foot{position:absolute;inset-block-end:12px;inset-inline:18px;display:flex;justify-content:space-between;align-items:center;gap:24px;font:10px/1.5 var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--ash);pointer-events:none;z-index:2}
.graph-legend{display:flex;gap:16px;flex:none}
.lg{display:inline-flex;align-items:center;gap:7px}
.lg i{inline-size:9px;block-size:9px;border-radius:50%;display:inline-block;box-sizing:border-box}
.lg .c{background:var(--ash)}.lg .a{border:1.5px solid var(--paper)}.lg .f{border:1.5px dashed var(--smoke)}
.graph-trace{color:var(--paper);min-inline-size:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;text-align:end}
.graph-svg{position:absolute;inset:0;inline-size:100%;block-size:100%;display:block;touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:grab}
.graph-svg.dragging{cursor:grabbing}
.g-edge{stroke:rgba(250,250,250,.17);stroke-width:1;fill:none;transition:opacity .35s,stroke .35s}
.g-edge.cross{stroke:rgba(250,250,250,.1)}
.g-edge.agent{stroke:rgba(250,250,250,.26)}
.g-edge.future,.g-edge.futurecore{stroke:rgba(250,250,250,.22);stroke-dasharray:3 5}
.g-node{cursor:pointer;transition:opacity .35s;touch-action:none}
.g-body,.g-node .dot,.g-ring{transform-origin:0 0}
.g-node .dot{transition:transform .3s var(--ease),fill .3s}
.g-hit{fill:transparent}
.g-node.core .dot{fill:var(--paper)}
.g-node.concept .dot{fill:var(--ash)}
.g-node.attr .dot{fill:var(--graphite)}
.g-node.agent .dot{fill:var(--ink);stroke:var(--paper);stroke-width:1.6}
.g-node.future .dot{fill:var(--ink);stroke:var(--smoke);stroke-width:1.4;stroke-dasharray:2.4 2.4}
.g-ring{fill:none;stroke:rgba(250,250,250,.55);stroke-width:1;vector-effect:non-scaling-stroke;animation:g-ring 3.6s cubic-bezier(.2,.6,.3,1) infinite}
.g-ring.r2{animation-delay:1.8s}
.g-node.dev .g-ring{stroke:rgba(250,250,250,.42);animation-duration:2.8s}
@keyframes g-ring{from{transform:scale(1);opacity:.75}to{transform:scale(3.1);opacity:0}}
.g-label{font-family:var(--sans);font-size:12px;fill:var(--ash);text-anchor:middle;paint-order:stroke;stroke:var(--ink);stroke-width:4px;stroke-linejoin:round;pointer-events:none;transition:fill .3s}
.g-node.attr .g-label{font-size:10.5px;fill:var(--graphite)}
.g-node.agent .g-label{fill:var(--paper);font-size:12.5px}
.g-node.core .g-label{fill:var(--paper);font-size:11.5px;font-weight:700;letter-spacing:.16em}
.graph-svg.compact .g-label{font-size:11px}
.graph-svg.compact .g-node.attr .g-label{font-size:9.5px}
.graph-svg.compact .g-node.agent .g-label{font-size:11.5px}
.graph-svg.compact .g-node.core .g-label{font-size:10.5px}
.g-node:hover .dot,.g-node.is-focus .dot{transform:scale(1.4)}
.graph-svg.has-focus .g-node{opacity:.13}
.graph-svg.has-focus .g-node.is-near{opacity:1}
.graph-svg.has-focus .g-node.is-near .g-label{fill:var(--paper)}
.graph-svg.has-focus .g-node.is-focus .dot{fill:var(--paper)}
.graph-svg.has-focus .g-edge{opacity:.06}
.graph-svg.has-focus .g-edge.is-near{opacity:1;stroke:rgba(250,250,250,.8)}
.graph-svg.has-focus.is-tour .g-node{opacity:.3}.graph-svg.has-focus.is-tour .g-node.is-near{opacity:1}
.graph-svg.has-focus.is-tour .g-edge{opacity:.12}.graph-svg.has-focus.is-tour .g-edge.is-near{opacity:1}
.g-pulse{fill:var(--paper)}.g-pulse-halo{fill:rgba(250,250,250,.16)}
.graph-svg.is-blooming .g-body{animation:g-in 1s var(--ease) backwards;animation-delay:calc(var(--d,0) * 1ms)}
.graph-svg.is-blooming .g-edge{animation:g-fade .9s ease backwards;animation-delay:calc(var(--d,0) * 1ms)}
@keyframes g-in{from{opacity:0;transform:scale(.15)}to{opacity:1;transform:scale(1)}}
@keyframes g-fade{from{opacity:0}to{opacity:1}}
.domain-panel{padding-block-start:2px}
.panel-kicker{font:10px/1.5 var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--ash);margin:0 0 10px}
.domain-panel h3{font-size:clamp(23px,1.7vw,27px);font-weight:400;line-height:1.05;letter-spacing:-.025em;text-transform:uppercase;margin:0 0 16px}
.domain-list{list-style:none;padding:0;margin:0;border-block-start:1px solid var(--charcoal)}
.domain-list li{border-block-end:1px solid var(--charcoal)}
.domain-item{all:unset;box-sizing:border-box;display:flex;justify-content:space-between;align-items:center;gap:12px;inline-size:100%;padding-block:11px;font-family:var(--sans);font-size:19px;line-height:1.2;color:var(--paper);cursor:pointer;transition:padding .35s var(--ease)}
.domain-item span{font:11px var(--mono);color:var(--ash);transition:color .35s}
.domain-item:hover,.domain-item:focus-visible,.domain-item.is-active{padding-inline-start:12px}
.domain-item:hover span,.domain-item:focus-visible span,.domain-item.is-active span{color:var(--paper)}
.domain-item:focus-visible{outline:1px solid var(--paper);outline-offset:3px}
.domain-note{margin:18px 0 0;color:var(--paper);font-size:21px;line-height:1.25;letter-spacing:-.02em}
.vision-path{margin-block-start:clamp(28px,3vw,40px);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px;border-block-start:1px solid var(--charcoal);padding-block-start:22px}
.vision-step{display:flex;gap:17px;align-items:start}
.vision-step .num{font:12px/1.5 var(--mono);color:var(--ash);padding-block-start:3px}
.vision-step h4{font-size:20px;font-weight:400;letter-spacing:-.02em;margin:0 0 7px}
.vision-step p{font-size:14px;line-height:1.45;color:var(--ash);margin:0}
/* Slide 01.2: both learning loops wrapped inside one Foundry agent. */
.fa{--fit-width:1472;position:relative;inline-size:1472px;block-size:404px;margin-block-start:clamp(40px,3.6vw,56px)}
.fa-svg{position:absolute;inset:0;inline-size:100%;block-size:100%;overflow:visible}
.fa-frame{fill:none;stroke:var(--ink);stroke-width:1}
.fa-frame-trace{stroke-dasharray:3100;stroke-dashoffset:0}
.js .fa-frame-trace{stroke-dashoffset:3100}
.fa.is-drawn .fa-frame-trace{animation:fa-trace 2.4s var(--ease) .2s both}
@keyframes fa-trace{from{stroke-dashoffset:3100}to{stroke-dashoffset:0}}
.fa-line{fill:none;stroke:var(--ash);stroke-width:1}
.fa-line.strong{stroke:var(--ink)}
.fa-dot{fill:var(--ink)}
.fa-head{fill:none;stroke:var(--ink);stroke-width:1.2;stroke-linecap:round;stroke-linejoin:round}
.fa-head.soft{stroke:var(--graphite)}
.fa-flow{fill:none;stroke:var(--graphite);stroke-width:1.1;stroke-dasharray:3 5;animation:fa-flow 1.1s linear infinite;animation-play-state:paused}
.is-live .fa-flow{animation-play-state:running}
@keyframes fa-flow{to{stroke-dashoffset:-16}}
.fa-pulse{position:absolute;inset-block-start:0;inset-inline-start:0;inline-size:7px;block-size:7px;border-radius:50%;background:var(--ink);box-shadow:0 0 0 4px rgba(23,23,23,.09);offset-rotate:0deg;offset-anchor:center;opacity:0;z-index:1;animation:fa-move var(--dur,4s) linear infinite;animation-delay:var(--delay,0s);animation-play-state:paused}
.fa-pulse.soft{background:var(--graphite)}
.is-live .fa-pulse{animation-play-state:running}
@keyframes fa-move{0%{offset-distance:0%;opacity:0}7%{opacity:1}93%{opacity:1}100%{offset-distance:100%;opacity:0}}
.fa-legend{position:absolute;inset-block-start:-12px;inset-inline-start:216px;block-size:24px;display:flex;align-items:center;gap:9px;padding-inline:12px;background:var(--ink);color:var(--paper);border-radius:9999px;font:10px/1 var(--mono);letter-spacing:.1em;text-transform:uppercase;z-index:3}
.fa-legend i{inline-size:6px;block-size:6px;border-radius:50%;background:var(--paper);animation:pulse 2.6s ease-in-out infinite;animation-play-state:paused}
.is-live .fa-legend i{animation-play-state:running}
.fa-legend-end{position:absolute;inset-block-start:-8px;inset-inline-end:216px;padding-inline:10px;background:var(--paper);font:10px/16px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--stone);z-index:3}
.fa-lane{position:absolute;left:186px;width:20px;display:flex;align-items:center;justify-content:center;writing-mode:vertical-rl;transform:rotate(180deg);font:9.5px/1 var(--mono);letter-spacing:.16em;text-transform:uppercase;color:var(--graphite)}
.fa-step{font:10px/1.5 var(--mono);letter-spacing:.09em;text-transform:uppercase;color:var(--stone);margin:0}
.fa-io{position:absolute;inline-size:146px;z-index:2}
.fa-io.in{inset-inline-start:0;text-align:end}
.fa-io.out{inset-inline-end:0;text-align:start}
.fa-io strong{display:block;font-weight:400;font-size:19px;letter-spacing:-.02em;line-height:1.15;margin-block-start:6px}
.fa-io span{display:block;margin-block-start:6px;font-size:13px;line-height:1.4;color:var(--stone)}
.fa-card{position:absolute;inset-block-start:40px;inline-size:308px;block-size:150px;padding:16px 18px;background:var(--white);border:1px solid var(--line);border-radius:var(--radius);display:flex;flex-direction:column;z-index:2}
.fa-card h3{font-size:25px;font-weight:400;letter-spacing:-.03em;line-height:1.1;margin:9px 0 5px}
.fa-desc{margin:0;font-size:15px;line-height:1.35;color:var(--charcoal)}
.fa-chip{margin-block-start:auto;display:flex;align-items:center;gap:8px;block-size:28px;padding-inline:10px;border-radius:4px;border:1px solid var(--line);font:10px/1 var(--mono);letter-spacing:.07em;text-transform:uppercase;color:var(--charcoal);white-space:nowrap}
.fa-chip b{font:13px/1 var(--sans);font-weight:400;color:var(--ink)}
.fa-chip.dark{background:var(--ink);border-color:var(--ink);color:var(--paper)}
.fa-label{position:absolute;inset-block-start:210px;font:9.5px/1.4 var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--stone);white-space:nowrap;z-index:2}
.fa-loop{position:absolute;inset-block-start:244px;inline-size:308px;block-size:132px;padding:16px 18px;border:1px solid var(--line);border-radius:var(--radius);background:var(--white);display:flex;gap:16px;align-items:center;z-index:2}
.fa-loop.center{background:var(--paper);border:1px dashed var(--smoke)}
.fa-loop h4{font-size:19px;font-weight:400;letter-spacing:-.02em;line-height:1.15;margin:5px 0 6px}
.fa-mono{font:9.5px/1.5 var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--stone);margin:0}
.fa-ring{position:relative;inline-size:62px;block-size:62px;flex:none}
.fa-ring svg{inline-size:100%;block-size:100%;overflow:visible}
.fa-ring circle{fill:none;stroke:var(--ash);stroke-width:1}
.fa-ring path{fill:none;stroke:var(--ink);stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round}
.fa-ring .fa-rot{position:absolute;inset:0;animation:revolve 8s linear infinite;animation-play-state:paused}
.fa-ring .fa-rot.slow{animation-duration:11s}
.is-live .fa-ring .fa-rot{animation-play-state:running}
.fa-ring .fa-rot i{position:absolute;inline-size:6px;block-size:6px;border-radius:50%;background:var(--ink);inset-inline-start:26px;inset-block-start:-5px;border:2px solid var(--white);box-sizing:content-box}
.fa-ring b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:400;font-size:21px;letter-spacing:-.04em}
.fa-signal circle{stroke-dasharray:2 4}
.fa-principle{margin-block-start:clamp(24px,2.4vw,32px)}
@media(prefers-reduced-motion:reduce){.fa-pulse{display:none}.fa-flow,.fa-frame-trace,.fa-ring .fa-rot,.fa-legend i{animation:none!important}}

@media print{.fa-pulse{display:none!important}.fa-frame-trace{stroke-dashoffset:0!important}.fa{zoom:1!important}}
.fa.is-live .fa-pulse{animation-play-state:running}
.paused .fa-pulse,.paused .fa-flow,.paused .fa-rot,.paused .fa-legend i{animation-play-state:paused!important}
@media(prefers-reduced-motion:reduce){.js .fa-frame-trace{stroke-dashoffset:0}}
/* Section 01.2 always shows the V3 diagram, scaled to the available width. */
/* Closing footer with notes and references */
.site-footer{background:var(--paper);color:var(--ink)}
.footer-wrap{padding-block:clamp(56px,6vw,96px) 40px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:28px 40px;align-items:start}
.footer-brand{font-size:clamp(34px,3.4vw,52px);font-weight:700;letter-spacing:.18em;line-height:1;margin:0}
.footer-line{grid-column:1/-1;margin:0;font:11px/1.6 var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--stone)}
.back-top{justify-self:end;font:11px/1 var(--mono);letter-spacing:.08em;text-transform:uppercase;text-decoration:none;border:1px solid var(--line);border-radius:var(--radius);padding:11px 14px}
.back-top:hover{border-color:var(--ink)}
.notes{grid-column:1/-1;border-block:1px solid var(--line)}
.notes summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center;padding-block:18px;font-size:19px;letter-spacing:-.01em}
.notes summary::-webkit-details-marker{display:none}
.notes summary::after{content:'+';font:18px var(--mono);transition:transform .3s var(--ease)}
.notes[open] summary::after{transform:rotate(45deg)}
.notes-body{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 48px;padding-block-end:24px}
.notes-body h3{font-size:16px;font-weight:400;margin:18px 0 6px}
.notes-body p{font-size:14px;line-height:1.6;color:var(--charcoal);margin:0 0 10px}
.notes-body .note-label{font:10px var(--mono);letter-spacing:.07em;color:var(--stone);text-transform:uppercase;margin:20px 0 8px}
.notes-body a{color:var(--ink);text-decoration-thickness:1px;text-underline-offset:3px}
/* Motion controls and preferences */
.paused .orbit-rotator,.paused .g-ring,.paused .status-dot{animation-play-state:paused!important}
@media(prefers-reduced-motion:reduce){
 html{scroll-behavior:auto}
 .js .reveal,.js .reveal.is-in{opacity:1;transform:none;animation:none}
 .js .ring-accent,.js .is-in .ring-accent{stroke-dashoffset:0;animation:none}
 .orbit-rotator,.status-dot,.g-ring{animation:none!important}
 .shared-connectors path{stroke-dashoffset:0!important;animation:none!important}
 .graph-svg.is-blooming .g-body,.graph-svg.is-blooming .g-edge{animation:none}
}
@media(prefers-color-scheme:dark){html,body,.site-footer{background:var(--paper)}}
/* Responsive */
@media(max-width:1180px){
 .application-grid{grid-template-columns:1fr}
 .application-card{min-block-size:0}
 .shared-connectors{display:none}
 .shared-layer{margin-block-start:24px}
 .vision-main{grid-template-columns:1fr}
 .ontology-graph{block-size:clamp(460px,64vw,580px)}
}
@media(max-width:1023px){
 .architecture{--fit-width:0;inline-size:auto;block-size:auto;display:flex;flex-direction:column;align-items:center;gap:24px}
 .loop{--fit-width:525;inline-size:525px;flex:none}
 .knowledge{inline-size:min(100%,420px);padding-block-start:0}
 .knowledge-flow{display:none}
 .notes-body{grid-template-columns:1fr}
}
@media(max-width:900px){
 .vision-path{grid-template-columns:1fr;gap:20px}
 .shared-layer{flex-direction:column;align-items:flex-start;padding:22px}
}
@media(max-width:760px){
 :root{--header-h:62px}
 .header-inner{grid-template-columns:auto 1fr}
 .header-label{display:none}
 .brand{justify-self:start;text-indent:0}
 .section-nav .label{display:none}
 .arch-principle .divider{display:none}
 .section-foot{flex-direction:column;align-items:flex-start;gap:8px}
 .ontology-graph{block-size:640px}
 .graph-hint{display:none}
 .graph-foot{flex-direction:column-reverse;align-items:flex-start;gap:6px}
 .graph-trace{text-align:start;max-inline-size:100%}
 .graph-legend{flex-wrap:wrap;gap:6px 14px}
 .footer-wrap{grid-template-columns:1fr}
 .back-top{justify-self:start}
 .field{grid-template-columns:92px 1fr}
 .application-card{padding:22px 20px}
 .card-icon{inset-inline-end:20px}
}
@media print{
 @page{size:16.6667in 9.375in;margin:0}
 html,body{background:var(--paper)}
 .site-header,.site-header.on-dark{position:static;backdrop-filter:none;background:var(--paper)!important;color:var(--ink)!important;border-block-start-color:var(--black)!important}
 .header-inner{block-size:64px}
 .wrap,#architecture .wrap{padding:32px 64px 20px}
 .title{font-size:60px}
 .architecture,.application-grid,.vision-main{margin-block-start:20px}
 .arch-principle{margin-block-start:12px}
 .section-foot{margin-block-start:18px}
 .ontology-graph{block-size:440px}
 .skip-link,.graph-motion,.back-top,.g-pulses,.progress{display:none!important}
 .band{break-before:page;page-break-before:always;print-color-adjust:exact;-webkit-print-color-adjust:exact}
 #architecture{break-before:auto;page-break-before:auto}
 .site-footer{break-before:page;page-break-before:always}
 *,*::before,*::after{animation:none!important;transition:none!important}
 .js .reveal{opacity:1!important;transform:none!important}
 .js .ring-accent{stroke-dashoffset:0!important}.shared-connectors path{stroke-dashoffset:0!important}
 .graph-svg .g-node,.graph-svg .g-edge{opacity:1!important}.graph-trace{visibility:hidden}
}
```


## Appendix B. Reusable reference body

Observed structural markup and geometry with neutralized branding/provider labels and a neutral reference footer. Other topic-specific sample text is illustrative, not a constraint on new content. Retain IDs/classes/data hooks unless updating both scripts together. Keep SVG geometry and inline styles when replacing text; the guide's layout recipes explain their dimensions.

File: `reference-body.html`

```html
<body id="top">
<a class="skip-link" href="#architecture">Skip to content</a>
<header class="site-header">
 <div class="header-inner">
  <p class="header-label">Agentic intelligence<br>Strategic framework</p>
  <a class="brand" href="#top" aria-label="STUDIO — back to top">STUDIO</a>
  <nav class="section-nav" aria-label="Sections"><a href="#architecture" aria-current="true"><span class="num">01.1</span><span class="label"> Loops</span></a><a href="#foundry-agent"><span class="num">01.2</span><span class="label"> Foundry agent</span></a><a href="#agentic-solutions"><span class="num">02</span><span class="label"> Agentic solutions</span></a><a href="#vision"><span class="num">03</span><span class="label"> Vision</span></a></nav>
 </div>
 <div class="progress" aria-hidden="true"><span></span></div>
</header>
<main>
<h1 class="sr-only">STUDIO — Agentic intelligence strategic framework</h1>

<section class="band" id="architecture" aria-labelledby="architecture-title">
 <div class="wrap">
  <p class="kicker reveal" style="--i:0">01.1 / The learning architecture</p>
  <h2 class="title reveal" id="architecture-title" style="--i:1">Two learning loops.<br>One intelligence.</h2>
  <p class="deck reveal" style="--i:2">Learn what the user means. Improve how the agent delivers. Ground both in STUDIO knowledge.</p>
  <div class="architecture" data-fit>
   <div class="loop reveal" data-fit style="--i:0">
    <p class="loop-tag">Loop 01 / User understanding</p><h3 class="loop-title">Improve intent classification</h3>
    <div class="orbit" aria-hidden="true"><svg viewBox="0 0 250 250"><circle class="ring" cx="125" cy="125" r="125"/><path class="ring-accent" d="M125 0A125 125 0 1 1 0 125"/><path d="M-5 131 L0 124 L5 131" fill="none" stroke="currentColor" stroke-width="1.4"/></svg><div class="orbit-rotator"><span class="orbit-dot"></span></div><div class="orbit-core"><span class="core-number">01</span><span class="core-name">Understand<br>the intent</span></div></div>
    <div class="step top"><b>OBSERVE</b>User signals</div><div class="step side-end"><b>CLASSIFY</b>Intent + context</div><div class="step bottom"><b>VALIDATE</b>User feedback</div><div class="step side-start"><b>LEARN</b>Refine classifier</div>
    <p class="loop-summary">From ambiguous requests to better routing.</p>
   </div>
   <div class="knowledge reveal" style="--i:2">
    <div class="knowledge-label">Shared grounding layer</div><div class="knowledge-flow" aria-hidden="true"></div>
    <div class="knowledge-box"><h3>Retrieval Layer</h3><p>Retrieve relevant knowledge<br>to ground the agent.</p><p class="micro">Grounding &amp; retrieval</p></div>
    <div class="knowledge-bridge"><span>Ontology as knowledge source</span></div>
    <div class="knowledge-box inverted"><h3>Knowledge Layer</h3><p>STUDIO Knowledge Graph</p><p class="micro">Business meaning &amp; relationships</p></div>
   </div>
   <div class="loop reveal" data-fit style="--i:1">
    <p class="loop-tag">Loop 02 / Agent delivery</p><h3 class="loop-title">Optimize in Foundry</h3>
    <div class="orbit" aria-hidden="true"><svg viewBox="0 0 250 250"><circle class="ring" cx="125" cy="125" r="125"/><path class="ring-accent" d="M125 0A125 125 0 1 1 0 125"/><path d="M-5 131 L0 124 L5 131" fill="none" stroke="currentColor" stroke-width="1.4"/></svg><div class="orbit-rotator" style="animation-duration:17s"><span class="orbit-dot"></span></div><div class="orbit-core"><span class="core-number">02</span><span class="core-name">Improve<br>the delivery</span></div></div>
    <div class="step top"><b>OBSERVE</b>Agent traces</div><div class="step side-end"><b>EVALUATE</b>Quality + relevance</div><div class="step bottom"><b>IMPROVE</b>Prompts · models · tools</div><div class="step side-start"><b>RELEASE</b>Validate changes</div>
    <p class="loop-summary">From observed outcomes to better execution.</p>
   </div>
  </div>
  <div class="arch-principle reveal" style="--i:0"><span class="mono">Controlled learning</span><span class="divider"></span><span>Consented feedback</span><span class="divider"></span><span>Evaluation gates</span><span class="divider"></span><span>Governed knowledge</span></div>
  <p class="section-foot"><span>Proposed architecture / Fabric ontology integration in preview</span><span class="page">01 / 04</span></p>
 </div>
</section>

<section class="band" id="foundry-agent" aria-labelledby="foundry-title">
 <div class="wrap">
  <p class="kicker reveal" style="--i:0">01.2 / One Foundry agent architecture</p>
  <h2 class="title reveal" id="foundry-title" style="--i:1">Two loops.<br>One Foundry agent.</h2>
  <p class="deck reveal" style="--i:2">Wrap understanding, grounding and delivery in one governed agent—so every interaction improves the next.</p>
 <div class="fa" data-fit role="img" aria-label="One Foundry agent architecture. A client request passes through three runtime steps inside one Unified Workspace agent: understand with an intent classifier, ground with Retrieval Layer and the Knowledge Layer STUDIO Knowledge Graph, and respond through agent orchestration of instructions, model and tools. Traces flow to a shared observe-and-evaluate layer that feeds Loop 01, which refines the intent classifier, and Loop 02, which optimizes prompts, models and tools.">
  <svg class="fa-svg" viewBox="0 0 1472 404" aria-hidden="true" focusable="false">
   <rect class="fa-frame fa-frame-trace" x="180.5" y=".5" width="1111" height="403" rx="6"/>
   <path class="fa-line strong" d="M156 115H1316"/>
   <circle class="fa-dot" cx="156" cy="115" r="3.5"/>
   <path class="fa-head" d="M205 110L211 115L205 120M571 110L577 115L571 120M937 110L943 115L937 120M1310 110L1316 115L1310 120"/>
   <path class="fa-line strong" d="M370 244V193M1102 244V193"/>
   <path class="fa-head" d="M365 198L370 192L375 198M1097 198L1102 192L1107 198"/>
   <path class="fa-flow" d="M736 190V238"/>
   <path class="fa-head soft" d="M731 236L736 242L741 236"/>
   <path class="fa-flow" d="M582 310H531"/>
   <path class="fa-flow" d="M890 310H941"/>
   <path class="fa-head soft" d="M532 305L526 310L532 315M940 305L946 310L940 315"/>
  </svg>
  <span class="fa-pulse" style="offset-path:path('M156 115H1316');--dur:5.4s;--delay:0s"></span>
  <span class="fa-pulse" style="offset-path:path('M156 115H1316');--dur:5.4s;--delay:-1.8s"></span>
  <span class="fa-pulse" style="offset-path:path('M156 115H1316');--dur:5.4s;--delay:-3.6s"></span>
  <span class="fa-pulse soft" style="offset-path:path('M736 150V310');--dur:2.4s;--delay:-.4s"></span>
  <span class="fa-pulse" style="offset-path:path('M640 310H370V150');--dur:3.8s;--delay:-.6s"></span>
  <span class="fa-pulse" style="offset-path:path('M640 310H370V150');--dur:3.8s;--delay:-2.5s"></span>
  <span class="fa-pulse" style="offset-path:path('M832 310H1102V150');--dur:3.8s;--delay:-1.5s"></span>
  <span class="fa-pulse" style="offset-path:path('M832 310H1102V150');--dur:3.8s;--delay:-3.4s"></span>
  <span class="fa-legend reveal" style="--i:3"><i aria-hidden="true"></i>Unified Workspace · One agent</span>
  <span class="fa-legend-end reveal" style="--i:3">Runtime + learning loops</span>
  <span class="fa-lane run" style="top:40px;height:66px">Runtime</span>
  <span class="fa-lane learn" style="top:244px;height:66px">Learning</span>
  <div class="fa-io in reveal" style="--i:3;top:80px"><p class="fa-step">Input</p><strong>Client request</strong><span>Ask · browse · search</span></div>
  <div class="fa-card reveal" style="--i:4;inset-inline-start:216px"><p class="fa-step">01 / Understand</p><h3>Intent classifier</h3><p class="fa-desc">Need · context · routing</p><span class="fa-chip"><b aria-hidden="true">↺</b>Improved by Loop 01</span></div>
  <div class="fa-card reveal" style="--i:5;inset-inline-start:582px"><p class="fa-step">02 / Ground</p><h3>Retrieval Layer</h3><p class="fa-desc">Retrieval · permissions · citations</p><span class="fa-chip dark">Knowledge Layer · STUDIO Knowledge Graph</span></div>
  <div class="fa-card reveal" style="--i:6;inset-inline-start:948px"><p class="fa-step">03 / Respond</p><h3>Agent orchestration</h3><p class="fa-desc">Instructions · model · tools</p><span class="fa-chip"><b aria-hidden="true">↺</b>Improved by Loop 02</span></div>
  <div class="fa-io out reveal" style="--i:7;top:68px"><p class="fa-step">Output</p><strong>Grounded response</strong><span>Cited · on-brand</span></div>
  <span class="fa-label reveal" style="--i:8;inset-inline-start:380px">Refine classifier</span>
  <span class="fa-label reveal" style="--i:8;inset-inline-start:746px">Traces</span>
  <span class="fa-label end reveal" style="--i:8;inset-inline-end:380px">Prompts · models · tools</span>
  <div class="fa-loop l1 reveal" style="--i:9;inset-inline-start:216px">
   <div class="fa-ring" aria-hidden="true"><svg viewBox="0 0 62 62"><circle cx="31" cy="31" r="30"/><path d="M31 1A30 30 0 1 1 1 31"/></svg><span class="fa-rot"><i></i></span><b>01</b></div>
   <div><p class="fa-step">Loop 01</p><h4>Improve intent classification</h4><p class="fa-mono">Observe · classify ·<br>validate · learn</p></div>
  </div>
  <div class="fa-loop center reveal" style="--i:10;inset-inline-start:582px">
   <div class="fa-ring fa-signal" aria-hidden="true"><svg viewBox="0 0 62 62"><circle cx="31" cy="31" r="30"/><path d="M11 33H20L25 20L32 44L37 26L41 33H51"/></svg></div>
   <div><p class="fa-step">Shared signals</p><h4>Observe &amp; evaluate</h4><p class="fa-mono">Traces · feedback ·<br>evaluations</p></div>
  </div>
  <div class="fa-loop l2 reveal" style="--i:11;inset-inline-start:948px">
   <div class="fa-ring" aria-hidden="true"><svg viewBox="0 0 62 62"><circle cx="31" cy="31" r="30"/><path d="M31 1A30 30 0 1 1 1 31"/></svg><span class="fa-rot slow"><i></i></span><b>02</b></div>
   <div><p class="fa-step">Loop 02</p><h4>Optimize the agent in Foundry</h4><p class="fa-mono">Observe · evaluate ·<br>improve · release</p></div>
  </div>
 </div>
  <div class="arch-principle fa-principle reveal" style="--i:12"><span class="mono">Governed by design</span><span class="divider"></span><span>Identity &amp; permissions</span><span class="divider"></span><span>Consented feedback</span><span class="divider"></span><span>Evaluation gates</span><span class="divider"></span><span>Controlled release</span></div>
  <p class="section-foot"><span>Proposed architecture / Conceptual view — components shown at a logical level</span><span class="page">02 / 04</span></p>
 </div>
</section>

<section class="band" id="agentic-solutions" aria-labelledby="solutions-title">
 <div class="wrap">
  <p class="kicker reveal" style="--i:0">02 / Agentic solutions</p>
  <h2 class="title reveal" id="solutions-title" style="--i:1">One agent architecture.<br>Three agentic solutions.</h2>
  <p class="deck reveal" style="--i:2">Build on Beauty Advisor and the product-page Virtual Assistant. Extend the same agent architecture to Video Search.</p>
  <div class="application-grid">
   <article class="application-card reveal" style="--i:0">
    <div class="card-top"><span class="card-status">Existing baseline</span><span class="card-number">01</span></div>
    <h3>Beauty Advisor</h3><div class="card-icon" aria-hidden="true"><svg viewBox="0 0 44 44"><path d="M22 5V12M22 32V39M5 22H12M32 22H39M10 10L15 15M29 29L34 34M10 34L15 29M29 15L34 10"/><path d="M22 13C24 18 26 20 31 22C26 24 24 26 22 31C20 26 18 24 13 22C18 20 20 18 22 13Z"/></svg></div>
    <div class="card-fields"><div class="field"><span class="field-label">Intent</span><span class="field-value">Find a beauty match</span></div><div class="field"><span class="field-label">Grounding</span><span class="field-value">Preferences ↔ product attributes</span></div><div class="field"><span class="field-label">Evaluation</span><span class="field-value">Recommendation relevance</span></div></div>
   </article>
   <article class="application-card reveal" style="--i:1">
    <div class="card-top"><span class="card-status">Existing baseline</span><span class="card-number">02</span></div>
    <h3>Product-page<br>Virtual Assistant</h3><div class="card-icon" aria-hidden="true"><svg viewBox="0 0 44 44"><rect x="6" y="7" width="32" height="28" rx="2"/><path d="M6 14H38M11 10.5H12M16 10.5H17M12 21H30M12 26H25M27 35L27 40L33 35"/></svg></div>
    <div class="card-fields"><div class="field"><span class="field-label">Intent</span><span class="field-value">Resolve a product question</span></div><div class="field"><span class="field-label">Grounding</span><span class="field-value">Product details ↔ usage &amp; care</span></div><div class="field"><span class="field-label">Evaluation</span><span class="field-value">Answer completeness</span></div></div>
   </article>
   <article class="application-card current-work reveal" style="--i:2">
    <div class="card-top"><span class="card-status"><span class="status-dot" aria-hidden="true"></span>In development</span><span class="card-number">03</span></div>
    <h3>Video Search<br>Agent</h3><div class="card-icon" aria-hidden="true"><svg viewBox="0 0 44 44"><rect x="5" y="7" width="29" height="23" rx="2"/><path d="M16 13L24 18.5L16 24Z"/><circle cx="29" cy="29" r="7"/><path d="M34 34L40 40M5 35H17M9 33V37M16 33V37"/></svg></div>
    <div class="card-fields"><div class="field"><span class="field-label">Intent</span><span class="field-value">Find the right moment</span></div><div class="field"><span class="field-label">Grounding</span><span class="field-value">Scene ↔ product ↔ campaign</span></div><div class="field"><span class="field-label">Evaluation</span><span class="field-value">Retrieval relevance + timestamps</span></div></div>
   </article>
  </div>
  <div class="shared-connectors reveal" style="--i:0" aria-hidden="true"><svg viewBox="0 0 1472 28" preserveAspectRatio="none"><path d="M237 0V14H736V28M736 0V28M1235 0V14H736" vector-effect="non-scaling-stroke"/></svg></div>
  <div class="shared-layer reveal" style="--i:1"><div class="shared-layer-title"><small>Reusable agent architecture</small>Retrieval Layer × Knowledge Layer</div><div class="shared-process"><span>Intent signals</span><span class="arrow" aria-hidden="true">→</span><span>Grounded response</span><span class="arrow" aria-hidden="true">→</span><span>Evaluation</span><span class="arrow" aria-hidden="true">→</span><span>Shared learning</span></div></div>
  <p class="apps-outcome reveal" style="--i:2">Different tasks. Shared knowledge. A consistent way to learn.</p>
  <p class="section-foot"><span>Project stages from your brief / Grounding &amp; evaluation lenses proposed</span><span class="page">03 / 04</span></p>
 </div>
</section>

<section class="band dark" id="vision" aria-labelledby="vision-title">
 <div class="wrap">
  <p class="kicker reveal" style="--i:0">03 / The ambition</p>
  <h2 class="title reveal" id="vision-title" style="--i:1">One STUDIO ontology.<br>Every future agent.</h2>
  <p class="deck reveal" style="--i:2">Connect creative products, brand knowledge and business context—then extend that foundation across the House.</p>
  <div class="vision-main">
   <div class="ontology-graph reveal" style="--i:0" id="ontology-graph" role="group" data-state="idle" aria-label="Interactive, illustrative STUDIO ontology graph. The STUDIO ontology connects core concepts — product, collection, creative asset, campaign, brand codes, usage context and client intent — to current agents, Beauty Advisor, Virtual Assistant and Video Search Agent, and to future business-unit agents.">
    <div class="graph-meta"><span aria-hidden="true">Knowledge Layer / Proposed STUDIO knowledge graph</span><span class="graph-tools"><span class="graph-hint" aria-hidden="true">Drag · hover · click to pin</span><button class="graph-motion" type="button" aria-pressed="false">Pause motion</button></span></div>
    <svg class="graph-svg" viewBox="0 0 1040 440" aria-hidden="true" focusable="false"></svg>
    <div class="graph-foot" aria-hidden="true"><div class="graph-legend"><span class="lg"><i class="c"></i>Concept</span><span class="lg"><i class="a"></i>Current agent</span><span class="lg"><i class="f"></i>Future agent</span></div><span class="graph-trace">One shared ontology · current + future agents</span></div>
   </div>
   <div class="domain-panel reveal" style="--i:1"><p class="panel-kicker">Explore future agents</p><h3>Shared foundation.<br>Domain-owned agents.</h3><ul class="domain-list"><li><button class="domain-item" type="button" data-node="fashion" aria-pressed="false">Fashion <span aria-hidden="true">→</span></button></li><li><button class="domain-item" type="button" data-node="fragrance" aria-pressed="false">Fragrance &amp; Beauty <span aria-hidden="true">→</span></button></li><li><button class="domain-item" type="button" data-node="watches" aria-pressed="false">Watches &amp; Fine Jewelry <span aria-hidden="true">→</span></button></li><li><button class="domain-item" type="button" data-node="next" aria-pressed="false">Every future business unit <span aria-hidden="true">→</span></button></li></ul><p class="domain-note">Build the knowledge once.<br>Let every agent build on it.</p></div>
  </div>
  <div class="vision-path reveal" style="--i:0"><div class="vision-step"><span class="num">01</span><div><h4>Model the House</h4><p>Define shared entities, relationships and brand rules.</p></div></div><div class="vision-step"><span class="num">02</span><div><h4>Optimize creative products</h4><p>Improve discovery, recommendations and brand-consistent creation.</p></div></div><div class="vision-step"><span class="num">03</span><div><h4>Scale agent creation</h4><p>Give every business unit the foundation to build its own agents.</p></div></div></div>
  <p class="section-foot"><span>Future-state vision / Illustrative ontology — concepts &amp; links for validation</span><span class="page">04 / 04</span></p>
 </div>
</section>
</main>

<footer class="site-footer">
 <div class="wrap footer-wrap">
  <p class="footer-brand">STUDIO</p>
  <a class="back-top" href="#top">Back to top &#8593;</a>
  <p class="footer-line">Strategic framework / Reference presentation</p>
  <details class="notes">
   <summary>Notes, assumptions &amp; references</summary>
   <div class="notes-body">
    <div>
     <p class="note-label">Scope &amp; assumptions</p>
     <h3>Illustrative content</h3>
     <p>This is a layout and interaction reference, not a report of measured outcomes.
     Replace every sample claim and qualification with evidence for the new subject.</p>
    </div>
    <div>
     <p class="note-label">Sources &amp; limitations</p>
     <h3>Document the basis</h3>
     <p>List the source, date, owner and limitations of the new presentation.
     Explain any intentional deviations from Present_design.md.</p>
    </div>
   </div>
  </details>
 </div>
</footer>
```


## Appendix C. Complete graph runtime

Observed graph engine, with only the source-specific center label and center trace wording neutralized. NODE_DATA, EDGE_DATA, TOUR, domain button targets and accessible descriptions form one coordinated content surface.

File: `graph.js`

```javascript
/* Obsidian-style ontology graph that adapts to its container: seeded force layout, bloom, drift, tracing and drag. */
(function(){
 'use strict';
 const root=document.getElementById('ontology-graph');
 if(!root)return;
 const svg=root.querySelector('.graph-svg'),doc=document.documentElement;
 const meta=root.querySelector('.graph-meta'),foot=root.querySelector('.graph-foot');
 const traceEl=root.querySelector('.graph-trace'),buttons=Array.from(document.querySelectorAll('.domain-item'));
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const NS='http://www.w3.org/2000/svg';
 let W=1040,H=440,TOP=46,BOTTOM=404,SIDE=22,MID=225,scale=1,portrait=false,ANCHOR={};
 const TYPES={core:{r:11,charge:68,d:280,fs:11.5},concept:{r:6.5,charge:44,d:430,fs:12},attr:{r:3.4,charge:24,d:680,fs:10.5},agent:{r:7.5,charge:50,d:880,fs:12.5},future:{r:7,charge:50,d:1020,fs:12}};
 const BASE_EDGES={spine:{len:118,k:.034},attr:{len:46,k:.075},cross:{len:150,k:.004},agent:{len:150,k:.006},future:{len:170,k:.004},futurecore:{len:300,k:.002}};
 const NODE_DATA=[
  ['core','SHARED ONTOLOGY','core'],
  ['product','Product','concept'],['collection','Collection','concept'],['asset','Creative asset','concept'],['campaign','Campaign','concept'],['codes','Brand codes','concept'],['context','Usage context','concept'],['intent','Client intent','concept'],
  ['attributes','Attributes','attr'],['category','Category','attr'],['season','Season','attr'],['market','Market','attr'],['scene','Scene','attr'],['keyframe','Keyframe','attr'],['imagery','Imagery','attr'],['visual','Visual codes','attr'],['tone','Tone of voice','attr'],['occasion','Occasion','attr'],['care','Care & usage','attr'],['preferences','Preferences','attr'],['query','Search query','attr'],
  ['beauty','Beauty Advisor','agent'],['assistant','Virtual Assistant','agent'],['video','Video Search Agent','agent','dev'],
  ['fashion','Fashion','future'],['fragrance','Fragrance & Beauty','future'],['watches','Watches & Fine Jewelry','future'],['next','Future business units','future']
 ];
 const EDGE_DATA=[
  ['core','product','spine'],['core','collection','spine'],['core','asset','spine'],['core','campaign','spine'],['core','codes','spine'],['core','context','spine'],['core','intent','spine'],
  ['product','attributes','attr'],['product','category','attr'],['collection','season','attr'],['campaign','season','attr'],['campaign','market','attr'],['asset','scene','attr'],['scene','keyframe','attr'],['asset','imagery','attr'],['codes','visual','attr'],['codes','tone','attr'],['context','occasion','attr'],['context','care','attr'],['intent','preferences','attr'],['intent','query','attr'],
  ['product','collection','cross'],['product','asset','cross'],['asset','campaign','cross'],['asset','codes','cross'],['product','context','cross'],['intent','context','cross'],
  ['beauty','product','agent'],['beauty','preferences','agent'],['beauty','context','agent'],
  ['assistant','product','agent'],['assistant','care','agent'],['assistant','intent','agent'],
  ['video','asset','agent'],['video','scene','agent'],['video','product','agent'],['video','campaign','agent'],
  ['fashion','core','futurecore'],['fragrance','core','futurecore'],['watches','core','futurecore'],['next','core','futurecore'],
  ['fashion','collection','future'],['fashion','codes','future'],['fragrance','product','future'],['fragrance','context','future'],['watches','product','future'],['watches','collection','future']
 ];
 const nodes=NODE_DATA.map(([id,label,type,dev],i)=>{const t=TYPES[type];return {id,label,type,dev:!!dev,i,r:t.r,charge:t.charge,fs:t.fs,delay:t.d+i*18,x:W/2,y:MID,vx:0,vy:0,fx:0,fy:0,hw:20,hh:t.r+10.5,cy:7.5,fixed:false,phase:i*1.73}});
 const byId=Object.fromEntries(nodes.map(n=>[n.id,n]));
 const edges=EDGE_DATA.map(([a,b,type])=>({a:byId[a],b:byId[b],type,len:BASE_EDGES[type].len,k:BASE_EDGES[type].k}));
 const adj=new Map(nodes.map(n=>[n.id,new Set()]));
 edges.forEach(e=>{adj.get(e.a.id).add(e.b.id);adj.get(e.b.id).add(e.a.id)});
 const isAgent=n=>n.type==='agent'||n.type==='future';
 const agents=nodes.filter(isAgent);
 function make(tag,attrs){const el=document.createElementNS(NS,tag);for(const k in attrs)el.setAttribute(k,attrs[k]);return el}
 const gEdges=make('g',{class:'g-edges'}),gPulses=make('g',{class:'g-pulses'}),gNodes=make('g',{class:'g-nodes'});
 svg.append(gEdges,gPulses,gNodes);
 edges.forEach(e=>{e.el=make('line',{class:'g-edge '+e.type,style:'--d:'+(Math.max(e.a.delay,e.b.delay)+160)});gEdges.append(e.el)});
 nodes.forEach(n=>{
  n.el=make('g',{class:'g-node '+n.type+(n.dev?' dev':''),'data-id':n.id,style:'--d:'+n.delay});
  const body=make('g',{class:'g-body'});
  body.append(make('circle',{class:'g-hit',r:Math.max(n.r+8,13)}));
  if(n.type==='core'||n.dev){body.append(make('circle',{class:'g-ring',r:n.r}));if(n.type==='core')body.append(make('circle',{class:'g-ring r2',r:n.r}))}
  body.append(make('circle',{class:'dot',r:n.r}));
  n.text=make('text',{class:'g-label',y:n.r+(n.type==='attr'?13:15)});n.text.textContent=n.label;body.append(n.text);
  n.el.append(body);gNodes.append(n.el);
 });
 function measure(){nodes.forEach(n=>{let w=0;try{w=n.text.getComputedTextLength()}catch(e){w=0}if(!w)w=n.label.length*n.fs*.56;n.hw=Math.max(n.r+4,w/2+4);n.hh=n.r+(n.type==='attr'?9:10.5);n.cy=n.type==='attr'?6:7.5})}
 /* Read the container, keep the overlays clear, and choose a landscape or portrait arrangement. */
 function configure(){
  const w=Math.round(root.clientWidth),h=Math.round(root.clientHeight);
  if(!w||!h)return false;
  const base=root.getBoundingClientRect(),m=meta.getBoundingClientRect(),f=foot.getBoundingClientRect();
  const top=Math.max(34,Math.round(m.bottom-base.top+8)),bottom=Math.min(h-28,Math.round(f.top-base.top-4));
  const oldW=W,oldTop=TOP,oldSpan=BOTTOM-TOP;
  svg.classList.toggle('compact',w<640);measure();
  W=w;H=h;TOP=top;BOTTOM=bottom;MID=(TOP+BOTTOM)/2;SIDE=w<640?10:22;
  const span=BOTTOM-TOP;portrait=W/span<1.3;
  scale=Math.max(.62,Math.min(1.15,Math.sqrt(W*span/(1040*278))));
  if(portrait)ANCHOR={core:{x:W/2,y:MID,kx:.09,ky:.09},concept:{x:W/2,y:MID,kx:.007,ky:.0016},attr:{x:W/2,y:MID,kx:.004,ky:.0006},agent:{x:W/2,y:TOP+span*.08,kx:.002,ky:.07},future:{x:W/2,y:BOTTOM-span*.06,kx:.002,ky:.07}};
  else ANCHOR={core:{x:W*.5,y:MID,kx:.09,ky:.09},concept:{x:W*.5,y:MID,kx:.0012,ky:.009},attr:{x:W*.5,y:MID,kx:.0004,ky:.005},agent:{x:W*.13,y:MID,kx:.07,ky:.003},future:{x:W*.87,y:MID,kx:.07,ky:.003}};
  edges.forEach(e=>{e.len=BASE_EDGES[e.type].len*(portrait?scale*.78:scale)});
  nodes.forEach(n=>{n.x=n.x*W/oldW;n.y=TOP+(n.y-oldTop)*span/oldSpan;clampNode(n)});
  svg.setAttribute('viewBox','0 0 '+W+' '+H);
  return true;
 }
 function clampNode(n){const minX=SIDE+n.hw,maxX=W-SIDE-n.hw,minY=TOP+n.r+2,maxY=BOTTOM-n.r-(n.type==='attr'?14:17);if(n.x<minX){n.x=minX;n.vx*=-.3}else if(n.x>maxX){n.x=maxX;n.vx*=-.3}if(n.y<minY){n.y=minY;n.vy*=-.3}else if(n.y>maxY){n.y=maxY;n.vy*=-.3}}
 function collide(){
  for(let pass=0;pass<2;pass++)for(let i=0;i<nodes.length;i++){const a=nodes[i];for(let j=i+1;j<nodes.length;j++){const b=nodes[j];
   const dx=b.x-a.x,dy=(b.y+b.cy)-(a.y+a.cy),ox=a.hw+b.hw+6-Math.abs(dx),oy=a.hh+b.hh+4-Math.abs(dy);
   if(ox<=0||oy<=0)continue;
   const wa=a.fixed?0:b.fixed?1:.5,wb=a.fixed?1:b.fixed?0:.5;
   if(ox<oy){const s=Math.min(ox,8)*(dx===0?(i%2?1:-1):Math.sign(dx));a.x-=s*wa;b.x+=s*wb}
   else{const s=Math.min(oy,8)*(dy===0?(j%2?1:-1):Math.sign(dy));a.y-=s*wa;b.y+=s*wb}
  }}
 }
 function step(alpha,drift,time){
  const repel=1.5*scale*scale;
  for(const n of nodes){n.fx=0;n.fy=0}
  for(let i=0;i<nodes.length;i++){const a=nodes[i];for(let j=i+1;j<nodes.length;j++){const b=nodes[j];
   let dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;
   if(d2<.01){dx=(j-i)*.13+.05;dy=((i+j)%3-1)*.11+.03;d2=dx*dx+dy*dy}
   if(d2>102400)continue;
   const d=Math.sqrt(d2),f=repel*a.charge*b.charge/Math.max(d2,64),fx=dx/d*f,fy=dy/d*f;
   a.fx-=fx;a.fy-=fy;b.fx+=fx;b.fy+=fy;
  }}
  for(const e of edges){const dx=e.b.x-e.a.x,dy=e.b.y-e.a.y,d=Math.hypot(dx,dy)||.01,f=(d-e.len)*e.k,fx=dx/d*f,fy=dy/d*f;e.a.fx+=fx;e.a.fy+=fy;e.b.fx-=fx;e.b.fy-=fy}
  for(const n of nodes){const an=ANCHOR[n.type];n.fx+=(an.x-n.x)*an.kx;n.fy+=(an.y-n.y)*an.ky}
  for(const n of nodes){
   if(n.fixed){n.vx=n.vy=0;continue}
   let ax=n.fx*alpha,ay=n.fy*alpha;
   if(drift&&n.type!=='core'){ax+=Math.sin(time*.00042+n.phase)*.016;ay+=Math.cos(time*.00034+n.phase*1.31)*.016}
   n.vx=(n.vx+ax)*.82;n.vy=(n.vy+ay)*.82;
   const sp=Math.hypot(n.vx,n.vy);if(sp>14){n.vx*=14/sp;n.vy*=14/sp}
   n.x+=n.vx;n.y+=n.vy;
  }
  collide();nodes.forEach(clampNode);
 }
 function seed(){nodes.forEach((n,i)=>{const ang=i*2.39996,rad=n.type==='core'?0:5+i*1.2;n.x=W/2+Math.cos(ang)*rad*(portrait?.8:1.7);n.y=MID+Math.sin(ang)*rad*(portrait?1.4:.8);n.vx=n.vy=0;n.fixed=false})}
 function settle(){seed();let a=1;for(let k=0;k<760;k++){step(a,false,0);a=Math.max(.02,a*.992)}render()}
 const pulses=[];
 function render(){
  for(const n of nodes)n.el.setAttribute('transform','translate('+n.x.toFixed(1)+' '+n.y.toFixed(1)+')');
  for(const e of edges){e.el.setAttribute('x1',e.a.x.toFixed(1));e.el.setAttribute('y1',e.a.y.toFixed(1));e.el.setAttribute('x2',e.b.x.toFixed(1));e.el.setAttribute('y2',e.b.y.toFixed(1))}
  for(const p of pulses){const a=p.path[p.seg],b=p.path[p.seg+1];if(!a||!b)continue;const len=Math.hypot(b.x-a.x,b.y-a.y)||1,t=Math.min(1,p.d/len);p.el.setAttribute('transform','translate('+(a.x+(b.x-a.x)*t).toFixed(1)+' '+(a.y+(b.y-a.y)*t).toFixed(1)+')')}
 }
 function pathFromCore(target){
  const prev=new Map([['core',null]]),queue=['core'];
  while(queue.length){const id=queue.shift();if(id===target)break;for(const nb of adj.get(id)){if(prev.has(nb))continue;if(isAgent(byId[nb])&&nb!==target)continue;prev.set(nb,id);queue.push(nb)}}
  if(!prev.has(target))return [];
  const path=[];for(let id=target;id;id=prev.get(id))path.unshift(byId[id]);return path;
 }
 function focusSet(id){
  const set=new Set([id]),n=byId[id];
  if(isAgent(n)){for(const nb of adj.get(id)){set.add(nb);pathFromCore(nb).forEach(x=>set.add(x.id))}}
  else adj.get(id).forEach(x=>set.add(x));
  return set;
 }
 const display=n=>n.type==='core'?'Shared ontology':n.label;
 function traceText(id){
  if(!id)return 'One shared ontology · current + future agents';
  const n=byId[id];
  if(n.type==='core')return 'Tracing / Shared ontology → 7 core concepts · current + future agents';
  const near=Array.from(adj.get(id)).map(x=>byId[x]);
  near.sort((a,b)=>(a.type==='core'?-1:0)-(b.type==='core'?-1:0));
  const names=near.map(display),shown=names.length>5?names.slice(0,4).concat('+'+(names.length-4)+' more'):names;
  return 'Tracing / '+display(n)+' → '+shown.join(' · ');
 }
 let hoverId=null,pinId=null,tourId=null,current;
 function activeFocus(){return hoverId||pinId||tourId||null}
 function applyFocus(force){
  const id=activeFocus();
  buttons.forEach(b=>{b.classList.toggle('is-active',b.dataset.node===id);b.setAttribute('aria-pressed',String(b.dataset.node===pinId))});
  if(id===current&&!force)return;current=id;
  svg.classList.toggle('has-focus',!!id);svg.classList.toggle('is-tour',!!id&&id===tourId&&!hoverId&&!pinId);
  const set=id?focusSet(id):null,agentFocus=id&&isAgent(byId[id]);
  nodes.forEach(n=>{n.el.classList.toggle('is-near',!!set&&set.has(n.id));n.el.classList.toggle('is-focus',n.id===id)});
  edges.forEach(e=>{const near=!!set&&(agentFocus?set.has(e.a.id)&&set.has(e.b.id):(e.a.id===id||e.b.id===id));e.el.classList.toggle('is-near',near)});
  traceEl.textContent=traceText(id);root.dataset.focus=id||'';
 }
 let running=false,bloomed=false,raf=0,last=0,alpha=1,bloomAt=0,lastTour=0,tourIdx=-1,idleUntil=0,nextPulse=0,dirty=false,bloomTimer=0;
 const TOUR=['beauty','assistant','video','fashion','fragrance','watches','next',null];
 const motionOff=()=>reduced.matches||doc.classList.contains('paused');
 function clearPulses(){pulses.splice(0).forEach(p=>p.el.remove())}
 function spawnPulse(){
  const focus=activeFocus(),pool=focus&&isAgent(byId[focus])?[byId[focus]]:agents;
  const agent=pool[Math.floor(Math.random()*pool.length)];
  const options=Array.from(adj.get(agent.id)).filter(id=>!isAgent(byId[id]));
  const via=options[Math.floor(Math.random()*options.length)];
  let path=pathFromCore(via).concat(agent);if(path.length<2)return;
  if(Math.random()<.45)path=path.reverse();
  const el=make('g',{class:'g-pulse-group'});el.append(make('circle',{class:'g-pulse-halo',r:5.5}),make('circle',{class:'g-pulse',r:2}));
  gPulses.append(el);pulses.push({path,seg:0,d:0,el});
 }
 function updatePulses(t,dt){
  if(t>nextPulse&&t>bloomAt+1900&&pulses.length<7){spawnPulse();nextPulse=t+520+Math.random()*480}
  for(let i=pulses.length-1;i>=0;i--){const p=pulses[i];p.d+=dt*.17;
   while(p.seg<p.path.length-1){const a=p.path[p.seg],b=p.path[p.seg+1],len=Math.hypot(b.x-a.x,b.y-a.y);if(p.d<=len)break;p.d-=len;p.seg++}
   if(p.seg>=p.path.length-1){p.el.remove();pulses.splice(i,1)}
  }
 }
 function maybeTour(t){
  if(pinId||hoverId||drag||t<idleUntil)return;
  const hold=tourId===null&&tourIdx>=0?4600:3100;
  if(t-lastTour<hold&&tourIdx>=0)return;
  tourIdx=(tourIdx+1)%TOUR.length;tourId=TOUR[tourIdx];lastTour=t;applyFocus();
 }
 function frame(t){
  raf=0;if(!running)return;
  const dt=Math.min(64,Math.max(0,t-last));last=t;
  if(!motionOff()){
   const steps=Math.max(1,Math.min(3,Math.round(dt/16.7)));
   for(let s=0;s<steps;s++){step(alpha,true,t);alpha=Math.max(.06,alpha*.986)}
   updatePulses(t,dt);maybeTour(t);render();
  }else if(dirty){render();dirty=false}
  raf=requestAnimationFrame(frame);
 }
 function restartBloom(){svg.classList.remove('is-blooming');void svg.getBoundingClientRect();svg.classList.add('is-blooming');clearTimeout(bloomTimer);bloomTimer=setTimeout(()=>svg.classList.remove('is-blooming'),2800)}
 function start(){
  if(running)return;
  const now=performance.now();running=true;root.dataset.state='running';
  if(!bloomed&&!reduced.matches){seed();alpha=1;render();restartBloom();bloomAt=now;idleUntil=now+2900;nextPulse=now+1900}
  else{alpha=Math.max(alpha,.2);bloomAt=now-2000;idleUntil=now+1200;nextPulse=now+300}
  bloomed=true;lastTour=now;last=now;
  if(!raf)raf=requestAnimationFrame(frame);
 }
 function stop(){if(!running)return;running=false;root.dataset.state='idle';if(raf)cancelAnimationFrame(raf);raf=0;clearPulses();hoverId=null;tourId=null;applyFocus(true)}
 /* Pointer interactions: hover traces, click pins, drag rearranges. */
 let drag=null,downOnBackground=false;
 function toLocal(e){const r=svg.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
 function nodeFrom(target){return target instanceof Element?target.closest('.g-node'):null}
 svg.addEventListener('pointerdown',e=>{
  if(e.button>0)return;const g=nodeFrom(e.target),p=toLocal(e);
  if(!g){downOnBackground=true;return}
  const n=byId[g.dataset.id];drag={n,pid:e.pointerId,sx:p.x,sy:p.y,ox:n.x-p.x,oy:n.y-p.y,moved:false};
  n.fixed=true;hoverId=n.id;tourId=null;applyFocus();
  try{svg.setPointerCapture(e.pointerId)}catch(err){/* Pointer capture is optional. */}
  svg.classList.add('dragging');e.preventDefault();
 });
 svg.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.pid)return;const p=toLocal(e),n=drag.n;
  if(Math.hypot(p.x-drag.sx,p.y-drag.sy)>4)drag.moved=true;
  n.x=p.x+drag.ox;n.y=p.y+drag.oy;clampNode(n);n.vx=n.vy=0;alpha=Math.max(alpha,.32);dirty=true;
  if(!running)render();
 });
 function endDrag(cancelled){
  const n=drag.n;n.fixed=false;svg.classList.remove('dragging');
  if(!cancelled&&!drag.moved)pinId=pinId===n.id?null:n.id;
  drag=null;hoverId=null;tourId=null;idleUntil=performance.now()+5000;applyFocus();
 }
 svg.addEventListener('pointerup',e=>{
  if(drag&&e.pointerId===drag.pid){endDrag(false);return}
  if(downOnBackground&&!nodeFrom(e.target)){pinId=null;tourId=null;idleUntil=performance.now()+3500;applyFocus()}
  downOnBackground=false;
 });
 svg.addEventListener('pointercancel',e=>{if(drag&&e.pointerId===drag.pid)endDrag(true);downOnBackground=false});
 svg.addEventListener('pointerover',e=>{if(drag)return;const g=nodeFrom(e.target);if(g&&hoverId!==g.dataset.id){hoverId=g.dataset.id;tourId=null;applyFocus()}});
 svg.addEventListener('pointerout',e=>{if(drag)return;const g=nodeFrom(e.target);if(!g)return;if(nodeFrom(e.relatedTarget)===g)return;hoverId=null;idleUntil=performance.now()+3500;applyFocus()});
 buttons.forEach(b=>{
  const id=b.dataset.node;
  const enter=()=>{hoverId=id;tourId=null;applyFocus()},leave=()=>{if(hoverId===id){hoverId=null;idleUntil=performance.now()+3500;applyFocus()}};
  b.addEventListener('pointerenter',enter);b.addEventListener('pointerleave',leave);b.addEventListener('focus',enter);b.addEventListener('blur',leave);
  b.addEventListener('click',()=>{pinId=pinId===id?null:id;tourId=null;idleUntil=performance.now()+5000;applyFocus()});
 });
 /* Start when the graph scrolls into view; rest when it leaves. */
 if('IntersectionObserver' in window){
  new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting&&entry.intersectionRatio>=.3)start();else if(!entry.isIntersecting)stop()}),{threshold:[0,.3]}).observe(root);
 }else start();
 let resizeTimer=0,lastSize='';
 function relayout(){
  const size=root.clientWidth+'x'+root.clientHeight;if(size===lastSize)return;lastSize=size;
  const wasPortrait=portrait;if(!configure())return;
  if(!running||reduced.matches||wasPortrait!==portrait)settle();else alpha=Math.max(alpha,.5);
  render();
 }
 if('ResizeObserver' in window)new ResizeObserver(()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(relayout,140)}).observe(root);
 else window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(relayout,140)});
 window.addEventListener('beforeprint',()=>{hoverId=pinId=tourId=null;clearPulses();applyFocus(true);render()});
 measure();configure();lastSize=root.clientWidth+'x'+root.clientHeight;settle();applyFocus(true);
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{measure();if(!running)settle()});
 root.graphDebug={nodes,edges,get W(){return W},get H(){return H},get TOP(){return TOP},get BOTTOM(){return BOTTOM},get portrait(){return portrait}};
})();
```


## Appendix D. Complete page runtime

Observed page behavior, unchanged. Execute after the body and graph engine. The reference includes the elements this script expects: site-header, four bands, section-nav links, vision, graph-motion, notes, and the framed diagram.

File: `page.js`

```javascript
/* Page behavior: fitted diagrams, scroll reveals, section tracking and motion control. */
(function(){
 'use strict';
 const doc=document.documentElement,header=document.querySelector('.site-header');
 const sections=Array.from(document.querySelectorAll('.band')),links=Array.from(document.querySelectorAll('.section-nav a'));
 const vision=document.getElementById('vision'),motionButton=document.querySelector('.graph-motion'),notes=document.querySelector('.notes');
 const supportsZoom=typeof CSS!=='undefined'&&CSS.supports&&CSS.supports('zoom','0.5');
 function contentWidth(el){const cs=getComputedStyle(el);return el.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)}
 function fit(){
  document.querySelectorAll('[data-fit]').forEach(el=>{
   const w=parseFloat(getComputedStyle(el).getPropertyValue('--fit-width'))||0;
   if(!w||!supportsZoom){el.style.zoom='';return}
   const ratio=Math.min(1,contentWidth(el.parentElement)/w);
   el.style.zoom=ratio>=.999?'':String(ratio);
  });
 }
 const reveals=Array.from(document.querySelectorAll('.reveal'));
 if('IntersectionObserver' in window){
  const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-in');io.unobserve(entry.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  reveals.forEach(el=>io.observe(el));
 }else reveals.forEach(el=>el.classList.add('is-in'));
 let ticking=false;
 function update(){
  ticking=false;
  const hh=header.offsetHeight,max=doc.scrollHeight-window.innerHeight;
  doc.style.setProperty('--progress',String(max>0?Math.min(1,Math.max(0,window.scrollY/max)):0));
  const v=vision.getBoundingClientRect();
  header.classList.toggle('on-dark',v.top<=hh+2&&v.bottom>hh+2);
  let active=sections[0];
  sections.forEach(s=>{if(s.getBoundingClientRect().top<=hh+window.innerHeight*.35)active=s});
  links.forEach(a=>{if(a.getAttribute('href')==='#'+active.id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
 }
 function requestUpdate(){if(!ticking){ticking=true;requestAnimationFrame(update)}}
 window.addEventListener('scroll',requestUpdate,{passive:true});
 window.addEventListener('resize',()=>{fit();requestUpdate()});
 if(motionButton)motionButton.addEventListener('click',()=>{
  const paused=!doc.classList.contains('paused');doc.classList.toggle('paused',paused);
  motionButton.setAttribute('aria-pressed',String(paused));motionButton.textContent=paused?'Resume motion':'Pause motion';
 });
 let notesWereOpen=false;
 window.addEventListener('beforeprint',()=>{notesWereOpen=notes.open;notes.open=true;document.querySelectorAll('[data-fit]').forEach(el=>el.style.zoom='')});
 window.addEventListener('afterprint',()=>{notes.open=notesWereOpen;fit()});
 fit();update();
 const fa=document.querySelector('.fa');
 if(fa){
  if('IntersectionObserver' in window){
   new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){fa.classList.add('is-drawn','is-live')}else fa.classList.remove('is-live')}),{threshold:.2}).observe(fa);
  }else fa.classList.add('is-drawn','is-live');
 }
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{fit();update()});
})();
```
