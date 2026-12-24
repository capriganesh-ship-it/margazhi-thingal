# Margazhi Thingal

## Product design system

**Version:** 1.0  
**Status:** Implementation baseline  
**Audience:** Product, design and engineering

This document is the visual and interaction source of truth for Margazhi Thingal. It turns the product design guidelines into reusable decisions: colour roles, typography, spacing, components, responsive rules and accessibility behavior.

## 1. Design position

Margazhi Thingal should feel modern, rooted and quietly confident.

“Rooted” does not mean decorative temple motifs, literal musical illustrations or heavy gold. It comes from the material feeling of the interface: quiet paper-like surfaces, ink-like typography, a restrained clay accent, generous rhythm and language that respects the seriousness of the music and dance season.

The product is a planning tool first. Visual character must support scanning a dense schedule, comparing events and making decisions quickly.

### 1.1 Experience principles

1. **Calm authority** — clear hierarchy and dependable behavior over visual novelty.
2. **Warmth through material** — use mist, slate, deep blue and muted clay; avoid saturated decoration.
3. **One confident decision at a time** — make the next useful action obvious without making the page loud.
4. **Density with breathing room** — show rich programme data while maintaining generous grouping and alignment.
5. **Truth before polish** — source, verification and uncertainty must remain legible.
6. **Personal, never presumptive** — recommendations explain why they appear and never imply an objective ranking of artists.
7. **Accessible by default** — colour, motion and interaction must work for keyboard, touch, low vision and assistive technology users.

### 1.2 What to avoid

- Neon, candy, highly saturated or competing accent colours.
- Gold gradients, glossy cards, glassmorphism and decorative shadows.
- Full-screen hero imagery that pushes the schedule below the fold.
- All-caps labels everywhere; sentence case is the default.
- Pill-shaped containers for ordinary content; reserve pills for compact status or filter chips.
- Colour as the only signal for free, ticketed, selected or recommended.
- Dense horizontal tables on small screens.
- Cultural clichés such as generic temple silhouettes, stock veenas or ornamental borders used as decoration.

## 2. Visual foundation

### 2.1 Colour strategy

Use semantic roles in code rather than raw colour names. A component should ask for `--color-surface-raised` or `--color-action-primary`, not `#254a63` directly. This keeps the system maintainable and makes a future dark theme possible without rewriting components.

The palette below is intentionally small. Most of the interface uses neutral surfaces and ink. Brass is an accent, not a second primary colour.

### 2.2 Core colour tokens

| Token | Value | Role | Usage |
|---|---|---|---|
| `--color-canvas` | `#F6F4EE` | Warm ivory | Page background |
| `--color-surface` | `#FFFEFA` | Soft white | Cards, panels and fields |
| `--color-surface-subtle` | `#F0EFEA` | Pale stone | Secondary areas and inactive controls |
| `--color-surface-inverse` | `#1B2B3A` | Deep ink | Strong header or inverse section |
| `--color-ink` | `#182333` | Primary text | Headings, event titles and important data |
| `--color-ink-secondary` | `#536274` | Secondary text | Metadata and supporting copy |
| `--color-ink-tertiary` | `#707B88` | Quiet text | Timestamps and low-priority metadata; never for essential text |
| `--color-border` | `#D6D5CF` | Structural border | Cards, dividers and fields |
| `--color-border-strong` | `#AEB6BE` | Emphasized border | Focus-adjacent or high-importance boundaries |
| `--color-action-primary` | `#294B63` | Primary action | Main buttons, active tab and links |
| `--color-action-primary-hover` | `#203D52` | Primary hover | Hover and pressed states |
| `--color-clay` | `#8A5D56` | Heritage accent | Small marks, recommendation edge and selected ornament |
| `--color-clay-soft` | `#F2E8E5` | Clay tint | Recommendation surfaces and subtle highlights |
| `--color-success` | `#55705A` | Positive status | Free status, saved confirmation and success messages |
| `--color-success-soft` | `#E8F0E7` | Positive tint | Free badges and success banners |
| `--color-warning` | `#8A633D` | Caution | Unclear entry status or source caveat |
| `--color-warning-soft` | `#F5EBDD` | Caution tint | Caution messages |
| `--color-danger` | `#984D46` | Error | Validation and destructive actions |
| `--color-danger-soft` | `#F5E5E2` | Error tint | Error messages |
| `--color-focus` | `#B88724` | Focus ring | Keyboard focus; never use as a decorative accent |

### 2.3 Colour rules

- Primary text must be `--color-ink` or `--color-ink-secondary` on light surfaces.
- Do not use `--color-ink-tertiary` for labels, buttons, form instructions or anything required to complete a task.
- The clay accent is limited to recommendation emphasis, active decorative marks and small status details. It is not the default button colour.
- Free and ticketed must include text labels or icons in addition to colour.
- Recommendations must have both a visible label and a surface or border treatment. Do not mark them only with a coloured dot.
- Links use `--color-action-primary` and are underlined on hover or when they appear in body copy.
- Never place small clay or muted text on a light background without checking contrast.
- Test text and interactive contrast to WCAG 2.2 AA before release; target 4.5:1 for normal text and 3:1 for large text and UI boundaries.

### 2.4 Optional dark mode direction

Dark mode is not required for the first release, but tokens must make it possible. In a future dark theme, change semantic roles rather than inverting colours mechanically:

- Canvas becomes a deep blue-grey, not pure black.
- Surfaces become slightly lighter blue-grey layers.
- Body text becomes warm off-white.
- Brass becomes a lighter muted ochre only where contrast permits.
- Borders remain visible but low contrast.

## 3. Typography

### 3.1 Typeface choice

Use a system sans stack for the first release to keep the application fast, reliable and free from external font loading:

```css
font-family: Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont,
  "Segoe UI", sans-serif;
```

If a branded serif is introduced later, use it only for the product wordmark or selected display headings. It must not be required to read the schedule. A serif should add a quiet editorial note, not make the interface feel ceremonial or old-fashioned.

### 3.2 Type scale

| Token | Size / line height | Weight | Use |
|---|---:|---:|---|
| `display` | 40 / 48px | 700 | Page title on wide screens |
| `heading-1` | 32 / 40px | 700 | Main page or section heading |
| `heading-2` | 24 / 32px | 700 | Card group or major panel heading |
| `heading-3` | 20 / 28px | 650 | Event title or panel heading |
| `body-lg` | 18 / 28px | 400 | Introductory copy and important empty states |
| `body` | 16 / 24px | 400 | Default text, event metadata and controls |
| `body-sm` | 14 / 20px | 400 | Supporting metadata and helper text |
| `label` | 13 / 18px | 650 | Field labels and compact headings |
| `caption` | 12 / 16px | 500 | Source notes, timestamps and tertiary metadata |

### 3.3 Typography rules

- Use sentence case for headings, labels and buttons.
- Use weight and spacing for hierarchy; do not rely on colour alone.
- Keep event titles at `heading-3` or `body-lg` on mobile, depending on card density.
- Use tabular numerals for counts, times and statistics where supported.
- Limit long paragraphs to roughly 65–75 characters per line.
- Never render an artist’s name in all caps.
- Names must use the canonical harmonized form from the data layer, not ad hoc display transformations.

## 4. Spacing and shape

### 4.1 Spacing scale

Use a 4px base unit and an 8px rhythm for most layout decisions:

| Token | Value | Typical use |
|---|---:|---|
| `space-1` | 4px | Icon gap, tight label spacing |
| `space-2` | 8px | Inline gap, chip padding |
| `space-3` | 12px | Compact card padding |
| `space-4` | 16px | Default field/card gap |
| `space-5` | 20px | Metadata grouping |
| `space-6` | 24px | Panel padding and section gaps |
| `space-8` | 32px | Major component separation |
| `space-10` | 40px | Page sections |
| `space-12` | 48px | Large page rhythm |
| `space-16` | 64px | Desktop hero or major transition |

Spacing should be responsive. Preserve smaller units on mobile; reduce large section gaps before reducing touch target sizes.

### 4.2 Radius scale

| Token | Value | Usage |
|---|---:|---|
| `radius-sm` | 6px | Inputs, compact badges and small controls |
| `radius-md` | 10px | Buttons, filters and event cards |
| `radius-lg` | 16px | Major panels and bottom sheets |
| `radius-xl` | 22px | Reserved for the application shell or a featured section |
| `radius-pill` | 999px | Status badges and selectable chips only |

Avoid rounding every nested element. A rounded panel may contain square-edged table rows and compact controls.

### 4.3 Borders and elevation

Prefer a visible border and layered surfaces over a strong shadow.

```css
--shadow-subtle: 0 1px 2px rgb(24 35 51 / 0.06),
                 0 8px 24px rgb(24 35 51 / 0.04);
--shadow-floating: 0 12px 32px rgb(24 35 51 / 0.14);
```

Use `--shadow-subtle` for a card that needs separation from the canvas. Use `--shadow-floating` only for a menu, dialog, drawer or sticky mobile action. Do not use shadows to communicate selection.

## 5. Layout and responsive behavior

### 5.1 Container

- Maximum content width: 1440px.
- Desktop page gutter: 32px.
- Tablet gutter: 24px.
- Mobile gutter: 16px.
- Keep the schedule content aligned to one primary grid; do not create unrelated left edges.

### 5.2 Breakpoints

| Name | Range | Behavior |
|---|---|---|
| Mobile | `< 640px` | Card list, filter drawer, compact tab bar |
| Tablet | `640–1023px` | Two-column filter grid, cards or compact table |
| Desktop | `1024–1279px` | Full filter panel and flexible table/card view |
| Wide | `≥ 1280px` | Full information density with generous gutters |

### 5.3 Mobile priorities

On mobile, the visible order is:

1. Event date and time.
2. Programme title and lead artist.
3. Sabha and venue.
4. Programme type and free/ticketed status.
5. Favourite and details actions.
6. Accompanists and verification notes behind “More details” when space is limited.

The mobile view must not require horizontal scrolling for the primary event information. A full comparison table may be available as an intentional secondary view, but it must never be the only way to browse.

## 6. Component specifications

### 6.1 App shell

The shell has three layers:

1. A compact product header with name, season and data status.
2. A view navigation row: Explore, Recommendations, Other artists, Favourites.
3. The active view content.

The header should become sticky only if it remains compact. On mobile, do not keep a large title and summary strip fixed while scrolling the event list.

### 6.2 Navigation tabs

- Active tab: deep indigo text, 2px bottom rule or filled soft surface.
- Inactive tab: secondary ink.
- Focus: visible focus ring around the tab, not just a colour change.
- Mobile: horizontal scroll is acceptable, but the current tab must remain visibly identifiable.
- Favourites may include a count, but the count must not be the only label.

### 6.3 Filter panel

The filter panel is a first-class planning tool, not a decorative toolbar.

- Desktop: expanded by default when entering Explore; user can collapse it.
- Mobile: collapsed behind a `Filters` button that shows the number of active filters.
- First row: Date, day part, sabha and programme type.
- Second row or expanded area: lead artist, violin, mridangam, ghatam and other accompanists.
- Every searchable field supports keyboard navigation, clear action and an empty-result state.
- Active filters appear as removable chips above the result list.
- “Clear filters” is secondary, never styled as a destructive action.

### 6.4 Searchable select

Each person or sabha selector should support:

- Search by canonical name and known aliases.
- A visible “All” state.
- Keyboard arrow navigation and Enter to select.
- Escape to close.
- A clear button once a value is selected.
- A result count when the list is long.
- No automatic selection based on partial typing.

Do not render a 1,000-item native dropdown. Use a searchable listbox or an accessible combobox.

### 6.5 Event card

The event card is the primary mobile pattern and the recommended desktop pattern when the user is browsing rather than comparing.

```text
┌──────────────────────────────────────────────────┐
│ 24 Dec · Evening                 Free       ☆    │
│                                                  │
│ Sanjay Subramaniam                               │
│ Vocal concert                                    │
│ Violin: Akkarai Subhalakshmi · Mridangam: ...   │
│                                                  │
│ Music Academy · Main Hall                        │
│ 18:00–20:15                                      │
│                                                  │
│ Matches your preferred artist              Details│
└──────────────────────────────────────────────────┘
```

Rules:

- The favourite control sits in the top-right on touch layouts and has a 44px target.
- Lead artist has the strongest visual emphasis.
- Role labels such as `Violin:` and `Mridangam:` are explicit.
- The programme type is a text label, not just an icon.
- Recommendation explanation is shown only when relevant.
- Source and verification notes are available from details without obscuring the core scan.

### 6.6 Dense schedule table

Use the table for desktop comparison across many events. Keep columns in this order:

`Date | Time | Day part | Sabha | Venue | Programme | Lead artist | Violin | Mridangam | Secondary accompanists | Status | Favourite`

Rules:

- Freeze the header only when it does not cover the first row.
- Use zebra striping sparingly; prefer row borders and hover surfaces.
- Keep the favourite action in a predictable final column.
- Provide a card view at tablet/mobile widths rather than forcing overflow.
- If horizontal scrolling is unavoidable, make it obvious with a scroll affordance and preserve the first identifying columns.

### 6.7 Badges and chips

Badges communicate compact status:

- `Free` — success tint with text and optional check icon.
- `Ticketed` — neutral or indigo tint with text.
- `Unclear` — warning tint with text.
- `Concert`, `Dance`, `Lec-Dem` — neutral programme-type chip.
- `Recommended` — clay-soft tint with text and a short reason nearby.

Do not use more than three badges in the primary card header. Programme type and entry status should not compete with the event title.

### 6.8 Favourite control

Use a star or bookmark icon with a text label in accessible naming. The visual states are:

- Default: outline icon, secondary ink.
- Hover: soft surface and primary ink.
- Selected: filled icon plus “Favourite added” announcement.
- Focused: focus ring visible in both default and selected states.

Never rely on the filled icon alone to communicate state. The control must work without animation and persist through the application’s export/import mechanism.

### 6.9 Recommendation treatment

Recommendations have a quiet clay identity:

- Use a 3px clay left rule or a clay-soft background on the recommendation section.
- Show the reason: “Matches your preferred mridangam artist” or “Includes two selected artists.”
- Highlight the matched artist inline with a subtle underline or clay text weight, not a bright marker.
- Other-artist discoveries must be labelled as exploration, not as a definitive quality judgment.

### 6.10 Details surface

On desktop, use an inline expansion or side panel. On mobile, use a bottom sheet or full-screen details page.

The details surface should contain:

- Complete programme title and category.
- Date, time and day part.
- Sabha and venue.
- Lead artist and role-aware accompanists.
- Free/ticketed status.
- Source URL and verification note.
- Favourite action.

### 6.11 Empty, loading and error states

Use plain, helpful language:

- Empty: “No programmes match these filters.”
- Empty next action: “Clear one filter or browse all programmes.”
- Loading: show a small number of neutral skeleton rows/cards; never animate a whole page aggressively.
- Error: “We could not load this schedule section. Try again.”
- Missing source detail: “The source did not state whether this programme is free or ticketed.”

Do not use illustrations or jokes that make a missing event feel like user error.

## 7. Interaction and motion

Motion should clarify change, not decorate the page.

- Hover and colour transitions: 120–160ms.
- Filter expansion and drawer transitions: 180–220ms.
- Use ease-out for entering content and ease-in for leaving content.
- Favourite confirmation may use a short scale or opacity change, under 180ms.
- Do not auto-rotate carousels or auto-refresh schedule data.
- Respect `prefers-reduced-motion: reduce`; remove transforms and shorten transitions.

## 8. Accessibility contract

The design system targets WCAG 2.2 AA.

- All functionality works by keyboard.
- Visible focus is required for every interactive element.
- Touch targets are at least 44×44px where practical.
- Form controls have programmatic labels; placeholder text is not a label.
- Status is communicated with text, not colour alone.
- Search results announce changed counts in a polite live region.
- Filter drawers trap focus while open and return focus to the trigger when closed.
- Dialogs and bottom sheets have a labelled heading and Escape behavior.
- Tables have semantic headers and appropriate scope attributes.
- Long names and programme titles wrap; do not truncate essential identity with an ellipsis.
- Respect browser zoom and text resizing without hiding controls.

## 9. Content and naming rules

The interface should sound like a well-informed companion, not an advertising campaign.

Prefer:

- “Programmes you may want to explore”
- “Matches your selected artists”
- “Other artists to explore”
- “Source and verification”
- “Not stated by the source”

Avoid:

- “The best concerts”
- “Must-see legends”
- “Guaranteed highlights”
- “AI-picked” as a substitute for an explanation

Use canonical names from the harmonization layer consistently across filters, cards, recommendations and favourites. Preserve source spellings in verification notes when they differ, but do not create duplicate filter options for punctuation or spacing variants.

## 10. CSS token starter

The following is the minimum token layer for implementation. Components should consume these variables rather than hard-coded values.

```css
:root {
  --color-canvas: #f6f4ee;
  --color-surface: #fffefa;
  --color-surface-subtle: #f0efea;
  --color-surface-inverse: #1b2b3a;
  --color-ink: #182333;
  --color-ink-secondary: #536274;
  --color-ink-tertiary: #707b88;
  --color-border: #d6d5cf;
  --color-border-strong: #aeb6be;
  --color-action-primary: #294b63;
  --color-action-primary-hover: #203d52;
  --color-clay: #8a5d56;
  --color-clay-soft: #f2e8e5;
  --color-success: #55705a;
  --color-success-soft: #e8f0e7;
  --color-warning: #8a633d;
  --color-warning-soft: #f5ebdd;
  --color-danger: #984d46;
  --color-danger-soft: #f5e5e2;
  --color-focus: #b88724;

  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;

  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-xl: 22px;
  --radius-pill: 999px;

  --shadow-subtle: 0 1px 2px rgb(24 35 51 / 0.06),
                   0 8px 24px rgb(24 35 51 / 0.04);
  --shadow-floating: 0 12px 32px rgb(24 35 51 / 0.14);
  --motion-fast: 140ms;
  --motion-standard: 200ms;
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
}
```

## 11. Quality gate before release

Before a component or screen is considered complete, check:

- Does the hierarchy work in a ten-second scan?
- Is the important event identity still clear at 320px wide?
- Is the state understandable without colour or animation?
- Are all controls keyboard- and touch-usable?
- Are names canonical and consistently spelled?
- Does the design remain calm when 20 or more results are visible?
- Is the source/verification treatment honest and unobtrusive?
- Does the component use semantic tokens rather than one-off colours?
- Has reduced motion and zoom behavior been tested?

## 12. Research basis

This system adapts established practices from mature design systems while keeping the visual direction specific to Margazhi Thingal:

- [Material Design 3 — Color](https://m3.material.io/styles/color/overview) and [Typography](https://m3.material.io/styles/typography/overview): role-based colour thinking and explicit type hierarchy.
- [Apple Human Interface Guidelines — Color](https://developer.apple.com/design/human-interface-guidelines/color) and [Typography](https://developer.apple.com/design/human-interface-guidelines/typography): semantic, adaptable colour and readable hierarchy.
- [Radix Colors](https://www.radix-ui.com/colors): purpose-built colour scales, accessible text roles and component-oriented tokens.
- [GOV.UK Design System — Colour](https://design-system.service.gov.uk/styles/colour/): functional colour roles, contrast requirements and avoiding raw colours in component code.
- [GOV.UK Design System — Spacing](https://design-system.service.gov.uk/styles/spacing/): consistent spacing scales and responsive spacing behavior.

These references inform the system’s structure and discipline. The palette, tone and cultural expression above are original to Margazhi Thingal.

## 13. 2026 interface refinement

The first screen prioritizes reaching the schedule quickly. The hero is compact, the source note is reduced to a short status line, and the summary cards use lighter information density. The schedule should begin before the page feels like a landing page.

The former gold/brass treatment is replaced visually by a muted clay accent (`#8A5D56`) and a pale clay surface (`#F2E8E5`). This keeps the interface rooted without looking ceremonial or dated. The accent is reserved for recommendations, favourites and small identity marks; the primary action remains slate blue.

Event cards are editorial scan units rather than generic boxes: date/time and programme status sit together at the top, lead artist is the title, and the remaining ensemble information is grouped as supporting metadata. Cards should feel light in a dense grid, with borders doing more work than shadows.

The recommendation empty state is a first-class onboarding moment. When no preferences exist, it explains the value in one sentence and presents `Choose preferences` directly beside the empty schedule. Once preferences exist but filters exclude every result, the action becomes `Edit preferences`; these are different states and should not share generic empty copy.

Preference selection follows a progressive, role-based flow inspired by high-quality music discovery onboarding: Artists, Violin, Accompanists and Style are separate steps; each step has a search field, a visible selection count and large touch-friendly choices; the user can move between steps without losing selections. The system remains transparent—recommendations are based on the selected role and explain the relationship in the result card.

### 13.1 Bespoke editorial pass

The interface should not sound like a generic “personalized experience.” Product copy should use the vocabulary of the task: schedule, programme, ensemble, saved list and calendar. Avoid inflated claims such as “make it yours,” “discover your perfect…” or “what you look forward to.” Prefer direct, human phrases such as “What would you like to hear?” and “Begin with a few names.”

Visual distinctiveness comes from composition, not decoration. Cards use a visible date/time rhythm, a small programme-type label and a two-column metadata structure. Status badges may be compact, but ordinary content should not be placed inside pills. Rounded corners are reserved for the shell, controls and selection surfaces; borders and spacing carry most of the hierarchy.
