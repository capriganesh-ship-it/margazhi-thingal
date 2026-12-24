# Margazhi Thingal

## Product design guidelines

**Version:** 1.0  
**Status:** Design direction for implementation  
**Audience:** Product, design and engineering

## 1. Design ambition

Margazhi Thingal should feel like a calm, intelligent concert companion: rich enough for a serious rasika, welcoming enough for a first-time visitor, and fast enough to use while moving around Chennai.

The product should help a user answer three questions quickly:

1. What is happening on a particular day?
2. Which programmes are most relevant to my taste?
3. Which events have I already decided to consider?

The design should prioritize clarity, trust and useful discovery over visual novelty.

## 2. Research signals from strong products

The direction below adapts recurring patterns from established live-event and music-discovery products:

| Product pattern | Observed in | Adaptation for Margazhi Thingal |
|---|---|---|
| Browse all events by place and date | Songkick, Bandsintown | Make the complete Chennai schedule useful before personalization |
| Follow or select preferred artists | Songkick, Bandsintown, Apple Music-style discovery | Let users select artists and accompanists in a short onboarding flow |
| Personalised “For You” discovery | Resident Advisor, Bandsintown | Rank events from explicit preferences and explain every recommendation |
| Multiple discovery dimensions | Resident Advisor | Support date, day part, sabha, programme type, artist and instrument |
| Saved events in one personal area | Songkick, Bandsintown | Use a dedicated Favourites tab with export/import backup |
| Strong event cards and richer discovery tiles | Songkick’s current app direction | Use cards on mobile and recommendation sections on desktop |
| Direct action after discovery | Bandsintown, Resident Advisor | Make favourite, source and map/ticket actions easy to find |

Resident Advisor explicitly combines editorial picks, personalized recommendations, event filters and music-taste signals. Songkick emphasizes tracked artists, saved events, date/location browsing and clear concert discovery. Bandsintown combines followed artists, recommendations, reminders and official ticket links. These are useful interaction patterns, not visual templates to copy. [Resident Advisor RA Guide](https://ra.co/ra-guide), [Resident Advisor about](https://ra.co/about), [Songkick artist discovery](https://www.songkick.com/artists/), [Bandsintown](https://play.google.com/store/apps/details/?hl=en-US&id=com.bandsintown)

## 3. Core design principles

### 3.1 Browse first, personalize second

The schedule must be useful without sign-in or preference setup. A visitor should see the full programme list immediately and be able to personalize later.

### 3.2 Make density feel manageable

There may be hundreds of events. Use progressive disclosure:

- Show the most decision-relevant information first.
- Keep venue and accompanist detail available without dominating the first scan.
- Use compact metadata rather than long prose.
- Let the user collapse filters when they want to browse.

### 3.3 Every recommendation must be explainable

Never show a recommendation as an unexplained black-box result. Use short explanations such as:

- “Matches your preferred mridangam artist.”
- “Includes two artists you selected.”
- “Other artist to explore: appears with Ramana Balachandran.”

### 3.4 Favourites are a planning tool

The favourite action should feel like adding an event to a personal planning board, not merely liking content. Make the saved list easy to return to, filter and export.

### 3.5 Trust the source, not the decoration

Source, verification status and last-updated information should be visible but quiet. The design must not make uncertain programme information appear more authoritative than it is.

## 4. Information architecture

The primary navigation should contain four views:

1. **Explore** — the full programme schedule.
2. **Recommendations** — direct preference matches ranked by score.
3. **Other artists to explore** — dynamically inferred artists connected to the user’s selections.
4. **Favourites** — the user’s saved events.

On smaller screens, these may appear as a horizontally scrollable tab bar or a bottom navigation bar. Do not hide the current view behind an unlabeled icon.

### 4.1 Desktop layout

```text
┌──────────────────────────────────────────────────────────────┐
│ Margazhi Thingal                         Date range / status  │
│ Short explanation                                             │
├──────────────────────────────────────────────────────────────┤
│ Explore │ Recommendations │ Other artists │ Favourites        │
├──────────────────────────────────────────────────────────────┤
│ Filter programmes                              Hide filters   │
│ [date] [day part] [sabha] [type] [artist] ...                 │
├──────────────────────────────────────────────────────────────┤
│ Result count                         Sort / view controls     │
├──────────────────────────────────────────────────────────────┤
│ Event results: table or wide cards                            │
└──────────────────────────────────────────────────────────────┘
```

### 4.2 Mobile layout

```text
┌───────────────────────────┐
│ Margazhi Thingal      ⋯   │
│ Explore / For you / Saved │
├───────────────────────────┤
│ [Filter] [Date] [Sort]    │
├───────────────────────────┤
│ 24 Dec · Afternoon        │
│ Sanjay Subramanyan        │
│ Concert · Sabha name      │
│ Venue                     │
│ ★ Favourite     Details   │
├───────────────────────────┤
│ Next event card           │
└───────────────────────────┘
```

Mobile should use event cards rather than forcing a wide table. The desktop table remains valuable for comparison across many columns.

## 5. Homepage and explore view

### 5.1 Header

Use a compact header with:

- Product name: **Margazhi Thingal**
- Season and date range
- One short value statement, such as “Find the concerts, dance and lec-dems worth your time.”
- A small data-status label: “Last updated …”

Avoid a large hero image. This is a utility and discovery product; the schedule should appear quickly.

### 5.2 Summary strip

Use four small summary cards at most:

- Programmes
- Free
- Ticketed
- Sabhas

On mobile, convert these to a horizontal scroll or a two-by-two grid. They should support orientation, not compete with the event list.

### 5.3 Browse controls

The first control row should prioritize the user’s most common decisions:

1. Date
2. Day part
3. Sabha
4. Programme type

Artist and accompanist filters can remain in the expanded filter panel. Use searchable inputs with suggested canonical names rather than huge unfiltered dropdowns.

## 6. Preference onboarding

The onboarding should be short, skippable and reversible. It should feel like taste setup, not a registration form.

### Step 1 — What do you want to hear or see?

Use large selectable chips for:

- Vocal
- Violin
- Veena
- Flute
- Percussion
- Dance
- Lec-Dem / Talk
- Devotional / Harikatha

### Step 2 — Choose people you already like

Use search-first multi-select controls grouped by role:

- Lead artists
- Violin
- Mridangam
- Ghatam
- Kanjira and other accompanists

Show the selected people as removable chips at the top. Do not force the user to choose a minimum number.

### Step 3 — Optional planning preferences

Offer optional choices for:

- Morning, afternoon, evening or night
- Preferred sabhas
- Free versus ticketed

### Completion state

Show a concise summary:

> You selected 6 artists, 2 accompanists and evening concerts.

Then show a primary action: **See my recommendations**. Include **Continue browsing all programmes** as a secondary action.

## 7. Recommendation view

### 7.1 Section order

1. **Because you selected …** — direct matches.
2. **Other artists to explore** — dynamic co-occurrence recommendations.
3. **More programmes you may like** — weaker matches or programme-type matches.

Keep the sections visually distinct. Do not mix a direct match with an inferred discovery result without explaining the difference.

### 7.2 Recommendation card anatomy

Every recommendation card should contain:

- Date and day part as a compact top line.
- Programme title as the main heading.
- Lead artist in the strongest text weight.
- A role-aware accompanist line.
- Sabha and venue.
- Free or ticketed badge.
- Favourite button.
- One explanation line.
- Source / details action.

The explanation should be visually subordinate to the event information but easy to scan.

### 7.3 Recommendation confidence

Use language rather than numerical confidence percentages:

- “Strong match” for a direct lead-artist or multiple-person match.
- “Good match” for a role or programme-type match.
- “Worth exploring” for a co-occurrence discovery.

Do not display a score such as 87/100 to users unless testing shows that it helps decision-making.

## 8. Other artists to explore

This section must be dynamic, not a fixed editorial list.

The visual treatment should say why each artist appeared:

```text
Other artists to explore

Vittal Ramamurthy
Appears in 3 programmes with artists you selected
[See programmes]
```

Rank inferred artists using:

- Number of programmes shared with selected artists.
- Number of distinct selected artists they appear alongside.
- Role relevance, such as a mridangam preference leading to another mridangam artist.
- Availability within the selected date range.

Do not describe these artists as “best,” “top” or “same calibre” unless the user has supplied that judgment. Use “Other artist to explore” as neutral product language.

## 9. Favourites and planning

### 9.1 Favourite action

Use a star or bookmark control with three states:

- Unselected
- Selected
- Focused / pressed

The action must include an accessible label, such as “Add to favourites.” Do not rely on the icon alone.

### 9.2 Favourites view

Group saved events by date by default. Within a date, sort by start time. Add optional controls for:

- Calendar order
- Sabha
- Day part
- Free / ticketed

Keep backup actions visible but secondary:

- Export favourites
- Import favourites

### 9.3 Scheduling conflict support

When two favourites overlap, show a gentle conflict indicator:

> Overlaps with another favourite at 6:00 PM.

Do not remove or automatically choose between overlapping events.

## 10. Event details

Clicking an event should open a detail drawer on desktop and a full-screen detail page on mobile.

The detail view should show:

- Full date and time
- Day part
- Programme type
- Lead artists
- All accompanists with roles
- Sabha
- Venue and address
- Entry status
- Online availability, if applicable
- Source link
- Verification status and last verified date
- Favourite control

Use a clear “Verify with organizer” link for ticketing and timing information.

## 11. Visual design system

### 11.1 Desired character

The visual language should feel:

- Warm, cultured and contemporary.
- Calm rather than festive or noisy.
- Editorial without looking like a newspaper.
- Dense enough for serious planning but generous enough to scan.

### 11.2 Colour palette

Use a restrained palette:

- Ink: deep navy or charcoal for primary text.
- Canvas: warm off-white or very pale blue-gray.
- Primary: deep indigo or concert-hall blue.
- Accent: muted clay for favourites and important highlights.
- Success: restrained green for free entry.
- Ticketed: muted terracotta or amber.
- Recommendation: pale clay background with deep slate text.
- Focus: accessible blue outline.

Clay should be reserved for favourites and recommendation cues. Do not use it for every heading or badge.

The current implementation uses muted clay in place of gold. The principle remains the same: one restrained accent, used sparingly for saved items, recommendation cues and small identity marks.

### 11.3 Typography

Use a highly legible sans-serif for interface text. A tasteful display face may be used for the product name only if loading it does not slow the page.

Recommended hierarchy:

- Page title: large, confident and short.
- Section heading: 18–24 px equivalent.
- Event title: 16–18 px equivalent.
- Metadata: 12–14 px equivalent.
- Labels: compact, sentence case where possible.

Avoid all-caps for long labels, especially on mobile.

### 11.4 Shape and spacing

- Use moderate corner radii, not excessive pill-shaped containers.
- Use cards for content grouping, not every individual label.
- Use an 8-point spacing rhythm.
- Keep touch targets at least 44 px high.
- Prefer one strong border or shadow treatment, not both heavily.

## 12. Responsive behavior

### Desktop

- Full filter grid.
- Dense comparison table available.
- Two-column recommendation areas where useful.
- Persistent result count and sort controls.

### Tablet

- Three- or two-column filter grid.
- Table remains available with controlled horizontal scrolling.
- Cards may be used for recommendations.

### Mobile

- Card-based event results.
- Collapsible filters presented as a bottom sheet or full-width panel.
- Sticky, compact tab navigation.
- Date and day part always visible on each card.
- Hide secondary metadata behind “Details” when space is tight.
- Keep favourite action visible without opening the detail view.

## 13. Interaction and motion

Motion should communicate state, not decorate the page.

Use:

- A short highlight when a favourite is saved.
- A smooth filter-panel collapse.
- A subtle loading state when recommendations recalculate.
- Immediate filter feedback.

Avoid:

- Auto-advancing carousels.
- Large entrance animations.
- Motion that shifts event positions while the user is reading.
- Hidden hover-only actions on mobile.

## 14. Accessibility requirements

- Every form control has a visible or programmatic label.
- Tabs expose selected state to assistive technology.
- Favourite buttons have text alternatives.
- Keyboard focus is clearly visible.
- Colour is never the only signal for free, ticketed or recommended status.
- Text contrast meets WCAG AA targets.
- Cards have a logical reading order.
- Result-count changes are announced or otherwise discoverable.
- The mobile filter sheet can be closed with a visible control and the Escape key where supported.

## 15. Trust and source presentation

The UI should show source and verification information without overwhelming the browsing experience.

Recommended treatment:

- Small “Source” link in event details.
- “Last verified” in the detail view.
- A concise note in the footer explaining that users should confirm details with the organizer.
- A visible correction mechanism.

Do not use source logos unless permission allows it. Use plain text source names and links.

## 16. Empty, uncertain and error states

### No preferences yet

> Select a few artists or programme types to personalize your recommendations.

### No recommendations

> We could not find a close match in this date range. Try adding an accompanist, programme type or day part.

### Unclear entry status

Use “Entry status not confirmed” rather than making “Unclear” look like a normal ticket category.

### Source conflict

Show:

> Details differ across sources. Please verify with the organizer.

### Data unavailable

Keep the last available schedule visible where possible and show the last-updated date. Do not show a blank application without context.

## 17. Design rules for implementation

1. Use the same event card component in Explore, Recommendations and Favourites.
2. Use the same person-name component everywhere so canonical names remain consistent.
3. Keep scoring logic separate from rendering logic.
4. Keep filters stateful when the user changes tabs.
5. Never hide a saved event because it no longer matches a filter; explain the filtered state.
6. Use progressive disclosure for venue address, full accompanist lists and verification notes.
7. Keep recommendation explanations data-driven and available as plain text.
8. Treat mobile cards as the primary small-screen experience, not a shrunk desktop table.
9. Keep the visual system independent from any source site’s branding.
10. Test the interface with a real schedule day containing overlapping programmes and long artist names.

## 18. Design acceptance checklist

The design is ready for implementation when:

- A first-time visitor can find events without setting preferences.
- A user can personalize recommendations in three short steps or fewer.
- Every recommendation has an understandable reason.
- Direct matches and inferred artist discoveries are visually separated.
- The event list is comfortable to scan on a phone.
- The desktop view supports comparing many programmes quickly.
- Filters can be collapsed without losing their selections.
- Favourites are visually and functionally distinct from recommendations.
- Source and verification information is accessible from every event.
- The interface remains usable with long sabha, venue and artist names.
- Keyboard navigation and screen-reader labels are present for all controls.

## 19. Research references

- [Resident Advisor — RA Guide](https://ra.co/ra-guide)
- [Resident Advisor — About and event discovery](https://ra.co/about)
- [Songkick — Artist discovery](https://www.songkick.com/artists/)
- [Songkick — Browse concerts in tracked locations](https://support.songkick.com/hc/en-us/articles/360012322634-View-all-concerts-in-a-location-in-our-iOS-app)
- [Bandsintown — Concert discovery and artist tracking](https://play.google.com/store/apps/details/?hl=en-US&id=com.bandsintown)

These references informed interaction patterns only. Margazhi Thingal should use its own content, visual identity and independently sourced programme data.
