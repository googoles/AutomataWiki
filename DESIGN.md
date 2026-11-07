# Automation Wiki Design System

## 1. Atmosphere & Identity

Automation Wiki should feel like a quiet field manual for controls engineers: dense, dependable, and easy to scan under pressure. The signature is a three-pane documentation workbench where concepts, evidence, and graph context sit beside each other without feeling like separate tools.

## 2. Color

### Palette

| Role | Token | Light | Dark | Usage |
|------|-------|-------|------|-------|
| Surface/primary | --surface-primary | #F4F7F6 | #111816 | Page background |
| Surface/secondary | --surface-secondary | #FFFFFF | #18221F | Panels and article surfaces |
| Surface/elevated | --surface-elevated | #FAFCFB | #202C28 | Inputs, chips, graph cards |
| Surface/tint | --surface-tint | #E8F3F0 | #173D37 | Semantic concept chips |
| Text/primary | --text-primary | #16211F | #F4F7F6 | Headlines and body |
| Text/secondary | --text-secondary | #52645F | #B8C7C3 | Captions and descriptions |
| Text/tertiary | --text-tertiary | #61726D | #8FA19C | Muted metadata |
| Border/default | --border-default | #D8E1DD | #34433F | Panel borders and dividers |
| Border/subtle | --border-subtle | #E7EEEB | #26322F | Soft separations |
| Accent/primary | --accent-primary | #0F8B76 | #34C7AE | Links, active states, focus |
| Accent/hover | --accent-hover | #0C6F60 | #5ADBC8 | Hover state |
| Accent/warm | --accent-warm | #A06406 | #F2AD2E | Route labels and cautions |
| Status/success | --status-success | #21805F | #50C093 | Healthy status |
| Status/warning | --status-warning | #A06406 | #F2AD2E | Cautions and warnings |
| Status/error | --status-error | #B33A3A | #F27777 | Validation and fault states |
| Status/info | --status-info | #2D6472 | #64BFD1 | Graph and reference context |

### Rules

- Use the green accent for navigation and graph focus only.
- Use warm accent for labels that orient the reader, not decorative emphasis.
- New raw colors must first be added here.

## 3. Typography

### Scale

| Level | Size | Weight | Line Height | Tracking | Usage |
|-------|------|--------|-------------|----------|-------|
| Display | 48px / 3rem | 800 | 1.05 | 0 | Article titles |
| H1 | 32px / 2rem | 800 | 1.1 | 0 | Navigation title |
| H2 | 22px / 1.375rem | 700 | 1.2 | 0 | Panel headings |
| H3 | 18px / 1.125rem | 700 | 1.35 | 0 | Card titles |
| Body/lg | 17px / 1.0625rem | 400 | 1.65 | 0 | Article summary |
| Body | 16px / 1rem | 400 | 1.65 | 0 | Article body |
| Body/sm | 14px / 0.875rem | 400 | 1.45 | 0 | List descriptions |
| Caption | 12px / 0.75rem | 700 | 1.4 | 0 | Pills and metadata |
| Overline | 11px / 0.6875rem | 800 | 1.3 | 0.08em | Eyebrows |

### Font Stack

- Primary: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif.
- Mono: "SFMono-Regular", Consolas, "Liberation Mono", monospace.

### Rules

- Concept IDs, relation labels, and counts use tabular numerals.
- Body copy stays near a 65-character measure inside the article column.

## 4. Spacing & Layout

### Base Unit

All spacing derives from a base of 4px.

| Token | Value | Usage |
|-------|-------|-------|
| --space-1 | 4px | Tight inline gaps |
| --space-2 | 8px | Pills, small controls |
| --space-3 | 12px | Compact cards and inputs |
| --space-4 | 16px | Default content gaps |
| --space-5 | 20px | Panel groups |
| --space-6 | 24px | Page padding |
| --space-8 | 32px | Article section breaks |
| --space-10 | 40px | Major content spacing |
| --space-12 | 48px | Large vertical rhythm |

### Grid

- Max content width: 1480px.
- Primary layout: left category rail, middle concept index, right reading/work surface.
- Breakpoints: mobile below 760px stacks into one column; tablet below 1080px reduces to rail plus content.

### Rules

- Preserve the documentation workbench shape. Graph features extend it; they do not replace it with a dashboard.
- Fixed-format graph panels use stable grid tracks and minimum sizes to prevent layout shift.

## 5. Components

### Workbench Shell

- **Structure**: sticky topbar, left category rail, middle article index, right article or graph explorer.
- **Variants**: article route, graph route.
- **Spacing**: --space-6 page padding, --space-4 column gaps.
- **States**: active category/article, hover, focus.
- **Accessibility**: header, nav, main, aside, article landmarks.
- **Motion**: color and transform transitions only.

### Concept Graph Panel

- **Structure**: section header, depth segmented control, focused concept card, related concept cards, relation edge list.
- **Variants**: 1-hop article panel, 2-hop expanded panel, full explorer.
- **Spacing**: --space-3 within cards, --space-4 between graph groups.
- **States**: active filter, hover links, focus rings.
- **Accessibility**: relation summaries are readable as text links, not only visual lines.
- **Motion**: hover translate only.

## 6. Motion & Interaction

### Timing

| Type | Duration | Easing | Usage |
|------|----------|--------|-------|
| Micro | 120ms | ease-out | Button press |
| Standard | 220ms | ease-in-out | Hover/focus transitions |
| Emphasis | 360ms | cubic-bezier(0.16, 1, 0.3, 1) | Graph card reveal |

### Rules

- Animate only transform and opacity.
- Every interactive control has hover, active, and focus-visible states.
- Respect prefers-reduced-motion for non-essential transform effects.

## 7. Depth & Surface

### Strategy

Use borders-only with subtle tonal shifts. Shadows are reserved for active hover/focus elevation.

| Type | Value | Usage |
|------|-------|-------|
| Default | 1px solid var(--border-default) | Cards, dividers, inputs |
| Subtle | 1px solid var(--border-subtle) | Internal graph and article separations |
| Active shadow | 0 10px 24px rgba(20, 42, 37, 0.08) | Hovered navigation cards only |
