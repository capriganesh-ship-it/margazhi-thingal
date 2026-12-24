# Chennai Margazhi Programme Explorer

## Product Requirements Document

**Status:** Draft for implementation planning  
**Version:** 1.0  
**Scope:** Public web application for discovering Chennai Margazhi programmes and creating personalized schedules

## 1. Product vision

Create a fast, mobile-friendly programme discovery application that helps a visitor find relevant Chennai Margazhi events, understand why they are recommended, and build a personal shortlist across sabhas, dates, programme types and artists.

The application should work well for two audiences:

- A visitor who wants to browse the complete schedule using filters.
- A visitor who wants the application to learn their interests and rank programmes for them.

The first release should be transparent and dependable. Recommendations should be explainable from the programme data and user-selected preferences; an LLM is not required for the core experience. The application will not require sign-in.

## 2. Goals

The application must:

1. Present a deduplicated, searchable Margazhi programme schedule.
2. Support filtering by date, day part, sabha, programme type, entry status and artists/accompanists.
3. Allow users to mark events as favourites.
4. Provide a separate favourites view.
5. Allow favourites to be exported and imported as a portable backup.
6. Let users select preferred artists and instruments in an onboarding-style experience.
7. Generate a dynamic Recommendations view from those preferences.
8. Explain which preferred artist, accompanist, instrument or programme attribute caused an event to be recommended.
9. Work on desktop and mobile browsers.
10. Be deployable as a public website while keeping each user’s preferences private.

## 3. Non-goals for the first release

The first release will not:

- Sell tickets or process payments.
- Auto-refresh programme changes between releases. Schedule updates will be released manually as versioned data updates.
- Replace official sabha schedules as the authoritative source.
- Require an LLM to rank programmes.
- Automatically infer a user’s taste from private conversations or external accounts.
- Publicly expose one user’s favourites or preferences to another user.

## 4. Target user experience

### 4.1 First visit

The visitor lands on the programme explorer and can immediately browse the complete schedule. They should not be forced to create an account before seeing the data.

The visitor may then select **Personalize recommendations**. The application presents searchable multi-select controls grouped by:

- Lead artists
- Violin artists
- Mridangam artists
- Ghatam artists
- Kanjira, morsing, thavil and other accompanists
- Programme types
- Day parts
- Sabhas, if desired

The visitor can skip any group and continue with only the preferences that matter to them.

### 4.2 Recommendations

The Recommendations view should show ranked programmes rather than an unstructured list. Each result should display:

- Date and time
- Day part
- Sabha and venue
- Programme title and type
- Lead artist
- Relevant accompanists
- Entry status
- Favourite control
- A concise explanation of the recommendation

Examples of explanations:

- “Matches your preferred lead artist: Sanjay Subrahmanyan.”
- “Features your preferred mridangam artist: Umayalpuram K. Sivaraman.”
- “Matches two selected artists.”
- “Matches your preferred programme type: Lec-Dem.”

### 4.3 Schedule browsing

The complete schedule remains available regardless of whether the visitor has selected preferences. Filters should be collapsible so that the event list receives most of the screen on desktop and mobile.

## 5. Programme data requirements

Each programme record should contain, where available:

| Field | Requirement |
|---|---|
| Stable programme ID | Required; must remain stable across refreshes when the same event is re-imported |
| Date | Required |
| Start time | Required when published |
| End time | Optional |
| Day part | Derived: Morning, Afternoon, Evening or Night |
| Sabha / organizer | Required |
| Venue | Recommended |
| Programme title | Required |
| Programme type | Required after normalization |
| Lead artist(s) | Recommended |
| Violin | Optional |
| Mridangam | Optional |
| Ghatam | Optional |
| Other accompanists | Optional, with instrument role |
| Entry status | Free, Ticketed, Unclear or Online where applicable |
| Source URL | Required for verification |
| Verification notes | Recommended |
| Last verified timestamp | Required for hosted data |

### 5.1 Independent source policy

The public database will be independently compiled from official sabha and organizer sources. The application may use third-party aggregators for discovery and cross-checking, but not as the source for bulk-republished records.

Preferred source order:

1. Official sabha schedule or programme page.
2. Official festival or organizer website.
3. Official programme PDF, brochure or poster, with factual fields transcribed rather than the artwork reproduced.
4. Direct confirmation from the sabha or organizer.
5. Verified organizer social-media announcement, used only where official web material is unavailable.

Each record must retain a source type, source URL, collection date, verification status and notes about any disagreement between sources. The application should show a coverage and gaps report so missing official sources are explicit rather than silently filled from an aggregator.

Programme types should use a controlled vocabulary, with an optional original label retained for reference. Initial categories should include Concert, Lec-Dem / Talk, Dance, Devotional / Harikatha and Other.

## 6. Name harmonization

The application must normalize artist names so that spelling, punctuation and spacing differences do not fragment recommendations or filters.

Examples of normalization rules:

- Treat initials with and without spaces consistently.
- Normalize common punctuation differences.
- Preserve meaningful distinctions between artists with similar names.
- Preserve the original source spelling in verification metadata where needed.
- Maintain aliases for known variants rather than merging names solely because they share a surname.

Each canonical artist should support:

- Display name
- Search aliases
- Instrument or role
- Whether the person is a lead artist, accompanist or both

## 7. Preference model

User preferences should be represented as structured records rather than a single free-text field.

```text
preferredLeadArtists[]
preferredViolinists[]
preferredMridangamArtists[]
preferredGhatamArtists[]
preferredOtherAccompanists[]
preferredProgrammeTypes[]
preferredDayParts[]
preferredSabhas[]
dislikedProgrammeIds[]
favouriteProgrammeIds[]
```

The user should be able to add or remove preferences at any time. A change should update recommendations without requiring a page reload.

## 8. Recommendation logic

### 8.1 Initial scoring model

The first version should use a deterministic scoring model. Suggested starting weights:

| Match | Suggested score |
|---|---:|
| Preferred lead artist | +10 |
| Preferred violinist | +8 |
| Preferred mridangam artist | +8 |
| Preferred ghatam artist | +8 |
| Preferred other accompanist | +6 |
| Preferred programme type | +3 |
| Preferred day part | +2 |
| Preferred sabha | +2 |
| Two or more preferred people in one event | +5 bonus |
| User favourite history match | +2 |
| Explicitly disliked event | Exclude |

The weights must be configurable rather than hard-coded into the presentation layer.

### 8.2 Ranking rules

- Sort by score descending.
- Break ties by date and start time.
- Do not show duplicate programme records.
- Show the reason for the top-scoring match.
- If an event has both preferred and “additional notable” matches, show the preferred reason first.
- Avoid recommending an event solely because of a generic name fragment.

### 8.3 Other artists to explore

The Recommendations view must contain a separate **Other artists to explore** section. These suggestions must be generated dynamically from the user’s selections and the current schedule; they must not depend on a fixed static list of names.

The first proposal is to identify artists who are connected to the selected preferences through the schedule:

1. Find programmes containing a selected artist or accompanist.
2. Inspect the other lead artists and accompanists appearing in those same programmes.
3. Count how often each unselected person appears alongside the selected preferences.
4. Rank candidates by co-occurrence, role relevance and number of distinct matched preferences.
5. Exclude anyone already selected by the user.
6. Show the reason, such as “Appears with two artists you selected.”

This creates recommendations that adapt to each user’s taste rather than presenting the same editorial list to everyone. The section must remain clearly distinct from direct preference matches.

## 9. Favourites

Every event should have a clear favourite control. Selecting or removing a favourite should update the favourites count and view immediately.

The favourites view should support:

- Sorting by date and time.
- The same core filters as the main schedule.
- Export to JSON.
- Import from JSON.
- Clear confirmation when an import succeeds or fails.

Import should merge with existing favourites by default. Event matching should use a stable programme key, not only an array position.

## 10. Search and filters

Required filters:

- Date
- Day part
- Sabha
- Programme type
- Entry status: All, Free, Paid, Unclear
- Lead artist
- Violin
- Mridangam
- Secondary accompanist / other accompanist

Each artist filter should support typing to search and selecting from known values. Matching should be case-insensitive and use canonical names plus aliases.

The filter panel should:

- Be expanded by default on desktop.
- Be collapsible on all screen sizes.
- Collapse to a single-column layout on narrow mobile screens.
- Preserve selected filters when switching between All programmes, Favourites and Recommendations.

## 11. Responsive design

The application must support:

- Desktop browsers.
- Tablet browsers.
- Mobile Safari and Chrome.

On mobile:

- Navigation tabs should wrap or scroll without clipping.
- Filter controls should use one column where necessary.
- Use card-based event results on mobile.
- Retain the dense table view for desktop and larger screens.
- Favourite, recommendation and filter controls must remain touch-friendly.

## 12. Accounts and persistence

### 12.1 Anonymous mode

Users may browse without signing in. In anonymous mode, preferences and favourites can be stored in browser storage. This is convenient but device-specific.

### 12.2 Persistence boundary

The first release will not include accounts or sign-in. Preferences and favourites will be stored in browser storage, with JSON export/import as the portability and backup mechanism. Cross-device synchronization is explicitly out of scope for the first release.

## 13. Hosting and architecture

The preferred hosting direction is Cloudflare:

- Cloudflare Pages or Workers Static Assets for the web interface.
- Cloudflare Workers for API endpoints and recommendation scoring.
- Cloudflare D1 for programme data and canonical artist data. User preferences and favourites remain client-side in the first release.
- Optional Cloudflare Access for private administration tools, not for the public visitor experience.

The public application should expose only the data and API operations required by the visitor. Administrative import and correction functions must be protected separately.

## 14. LLM policy

An LLM is not required for the core recommendation system. Deterministic scoring is preferred because it is:

- Explainable.
- Predictable.
- Inexpensive.
- Easier to test.
- Less dependent on external API keys.

Optional later uses of an LLM may include:

- Interpreting natural-language preferences.
- Resolving ambiguous artist aliases.
- Generating plain-language explanations.
- Classifying uncategorized programme descriptions.

If an LLM is introduced, API credentials must remain server-side. Keys must never be embedded in the public HTML or browser JavaScript.

## 15. Privacy and security

The application must:

- Keep user preferences private by default.
- Avoid exposing one user’s favourites to another user.
- Never place API keys in client-side code.
- Validate imported JSON before saving it.
- Escape programme and artist text before rendering it as HTML.
- Protect administrative data-import endpoints.
- Provide a way for a user to clear locally stored preferences and favourites.
- Avoid collecting unnecessary personal information.

## 16. Data freshness and verification

Each programme should retain its source URL and verification status. The hosted application should display a last-updated timestamp.

Programme changes will be released manually rather than auto-refreshed. Each release should have a version or last-updated timestamp.

If a source programme changes before the next release:

- Update the canonical record rather than creating a duplicate.
- Preserve the previous source information in an audit note where practical.
- Recalculate recommendation scores automatically.
- Do not silently remove a user’s favourite without showing that the event changed or disappeared.

## 17. Accessibility

The application should:

- Use semantic buttons, labels and headings.
- Provide keyboard access to tabs, filters and favourite controls.
- Use accessible labels for favourite buttons.
- Not rely on colour alone to indicate recommendation status.
- Maintain sufficient colour contrast.
- Announce result-count changes where practical.

## 18. Acceptance criteria for the first hosted release

The release is ready when:

- A visitor can open the site without signing in.
- The complete programme schedule loads successfully.
- All required filters work on desktop and mobile.
- The filter panel can be collapsed and expanded.
- A visitor can select preferred people and programme types.
- Recommendations update immediately after preferences change.
- Every recommendation shows a meaningful reason.
- A visitor can favourite and unfavourite any event.
- The favourites view contains only selected events.
- Favourites can be exported and imported successfully.
- A user can export and import preferences and favourites as a backup.
- No API key is visible in page source or browser JavaScript.
- The site works when opened from a mobile browser.
- Programme source URLs and last-verified information are available.

## 19. Suggested implementation phases

### Phase 1 — Local personalized explorer

- Add preference-selection onboarding to the current HTML.
- Add deterministic scoring and recommendation explanations.
- Keep preferences in browser storage.
- Retain favourites, import and export.

### Phase 2 — Public hosted application

- Move programme data into a hosted data source.
- Deploy the interface on Cloudflare Pages or Workers Static Assets.
- Add a Workers API for programme and recommendation requests.
- Add monitoring and basic administration.

### Phase 3 — Dynamic discovery improvements

- Add the separate dynamic “Other artists to explore” section.
- Add co-occurrence and role-based recommendation explanations.
- Add card-based mobile results.
- Improve preference portability and local backup recovery.

### Phase 4 — Optional intelligent assistance

- Add natural-language preference input.
- Add alias-resolution assistance for uncertain names.
- Evaluate browser-based or hosted models without embedding private API keys.

## 20. Resolved decisions and proposed defaults

1. **Sign-in:** Not included in the first release.
2. **Recommendation sections:** Direct matches and “Other artists to explore” appear in separate sections.
3. **Additional artists:** Generated dynamically from co-occurrence with the user’s selected artists and roles; no static editorial list.
4. **Mobile layout:** Use event cards on mobile and the dense table on desktop.
5. **Data refresh:** Manual releases only. Auto-refresh is out of scope.
6. **Persistence:** Browser storage plus export/import backups.
7. **Scoring:** Begin with the documented deterministic weights, test them against sample preference profiles, and adjust only through an explicit versioned configuration change.

## 21. Copyright, data rights and publication safeguards

**Status: legal review required before public launch.** This section is a risk assessment, not a legal opinion or a clearance to publish.

### 21.1 What is generally low risk

The following are generally factual or functional elements and are not normally protected by copyright on their own:

- Event dates and times.
- Artist and accompanist names.
- Sabha and venue names.
- Public venue addresses.
- Free, ticketed or online status, if independently verified.
- The recommendation scoring method and user-preference concept.
- The application’s original code, layout and visual design.

Names and facts should still be presented accurately. The application must not imply that an artist, sabha or organizer endorses the application.

### 21.2 Primary risk: copying a curated schedule database

The current dataset was extracted from RagaFlow schedule pages. A schedule may contain facts, but a database or compilation can receive copyright protection in India when its selection or arrangement reflects sufficient originality or skill. The Copyright Office’s literary-works manual expressly includes tables, compilations and computer databases within literary works and discusses protection for original selection or arrangement.

Therefore, publishing a large, structured reproduction of another service’s schedule may create risk even when individual dates, names and times are factual. Normalizing names, changing labels or placing the records in a different HTML layout does not by itself remove that risk.

### 21.3 Required source strategy before public hosting

Before publishing the hosted application, choose one of these approaches:

1. **Independent collection — selected approach:** Obtain programmes directly from sabhas and organizers, retain their published-use terms or direct confirmation where available, and build the database from those source materials. Use RagaFlow only as a discovery or cross-check source.
2. **Permission / licence:** If a third-party aggregator is needed for a material part of the dataset, ask its owner for written permission to republish and transform the relevant schedule data.
3. **Link-out directory:** Where an official source cannot be verified, keep only a limited factual index and send users to the original source pages rather than reproducing the third-party compilation.

The public launch dataset must follow the independent-collection policy. The current RagaFlow-derived 1,204-row dataset may be used for private research and prototyping, but it should not be treated as the public launch dataset without row-level re-verification against official or directly confirmed sources.

### 21.4 Website content that must not be copied

Do not copy into the application without permission:

- RagaFlow page text or descriptive prose.
- Programme-card wording beyond the minimum factual fields needed for identification.
- RagaFlow page layout, distinctive interface elements or branding.
- Logos, photographs, posters, programme-booklet images or artist portraits.
- Ticketing copy, terms, promotional slogans or source-page instructions.
- Lyrics, translations, biographies, reviews, recordings or video thumbnails from third parties.

The application should link to the source rather than mirror protected material.

### 21.5 Attribution and correction process

Every displayed programme should retain a source URL and source label. The hosted site should include:

- “Data sources” and attribution information.
- A correction request contact.
- A takedown or rights-holder contact.
- A visible last-updated date.
- A statement that ticketing, timing and venue information should be confirmed with the organizer.

Attribution is good practice but does not substitute for permission where permission is required.

### 21.6 Artists and recommendations

Artist names may be used to identify programmes and support search. Do not use portraits, logos or promotional material without permission. Avoid claims that an artist is objectively “best,” “top-tier” or officially endorsed. Use neutral language such as **Recommended because it matches your selected accompanist** or **Other artist to explore based on programme co-occurrence**.

The dynamic recommendation engine is an original use of programme facts. It should show its factual basis and avoid reputational claims about artists.

### 21.7 Scraping and terms of use

No public RagaFlow terms-of-use page was identified in this review. Its public privacy and about pages explain the service and data practices but do not grant republication permission. The absence of a discoverable restriction is not permission to scrape or republish.

Before any automated or recurring collection, check the source owner’s terms, robots instructions and access rules. Prefer manual or permission-backed collection where the source does not clearly permit reuse. Do not bypass rate limits, authentication, technical controls or anti-bot measures.

### 21.8 Practical launch gate

The public launch is blocked until the independent-source register is complete and one of the following is documented for any non-official source used materially:

- A source-by-source record showing that the data was independently obtained from official sabha or organizer material.
- Written permission or a licence from any relevant third-party database/content owner.
- A reduced link-out design that avoids reproducing the third-party compilation.

An Indian intellectual-property lawyer should review the final source plan and any permission correspondence before public launch, especially if the site will be monetized or operated at scale.
