(function () {
  'use strict';

  const DATA = Array.isArray(window.PROGRAMMES) ? window.PROGRAMMES : [];
  const FAVOURITES_KEY = 'margazhi-thingal-favourites-v1';
  const PREFERENCES_KEY = 'margazhi-thingal-preferences-v1';
  const state = {
    view: 'explore',
    resultMode: 'cards',
    filters: { date: [], dayPart: [], sabha: [], category: [], entry: [], leadArtist: [], violin: [], mridangam: [], secondary: [], search: '' },
    favourites: readJson(FAVOURITES_KEY, []),
    preferences: normalizePreferences(readJson(PREFERENCES_KEY, { categories: [], people: [], dayParts: [] })),
    selectedDetails: null
  };
  state.favourites = new Set(Array.isArray(state.favourites) ? state.favourites.map(String) : []);

  const $ = (id) => document.getElementById(id);
  const els = {
    cardResults: $('cardResults'), tableResults: $('tableResults'), tableBody: $('tableBody'), emptyState: $('emptyState'),
    resultsTitle: $('resultsTitle'), resultsSubtitle: $('resultsSubtitle'), resultCount: $('resultCount'), activeFilters: $('activeFilters'),
    recommendationBanner: $('recommendationBanner'), recommendationSummary: $('recommendationSummary'), recommendationCount: $('recommendationCount'),
    favouriteCount: $('favouriteCount'), filterPanel: $('filterPanel'), filterBody: $('filterBody'), filterToggle: $('filterToggle'), filterStripButton: $('filterStripButton'), dialogBackdrop: $('dialogBackdrop'),
    preferencesDialog: $('preferencesDialog'), detailsDialog: $('detailsDialog'), preferencesForm: $('preferencesForm'),
    leadSearch: $('leadSearch'), violinSearch: $('violinSearch'), accompanistSearch: $('accompanistSearch'), leadPreferences: $('leadPreferences'),
    violinPreferences: $('violinPreferences'), accompanistPreferences: $('accompanistPreferences'), categoryPreferences: $('categoryPreferences'),
    dayPartPreferences: $('dayPartPreferences'), leadPreferenceCount: $('leadPreferenceCount'), violinPreferenceCount: $('violinPreferenceCount'),
    accompanistPreferenceCount: $('accompanistPreferenceCount'), preferenceSummary: $('preferenceSummary')
  };

  const fieldMap = {
    date: $('dateFilter'), dayPart: $('dayPartFilter'), sabha: $('sabhaFilter'), category: $('categoryFilter'), entry: $('entryFilter'),
    leadArtist: $('leadFilter'), violin: $('violinFilter'), mridangam: $('mridangamFilter'), secondary: $('secondaryFilter'), search: $('globalSearch')
  };

  function readJson(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); } catch { return fallback; }
  }

  function normalizePreferences(value) {
    const prefs = value && typeof value === 'object' ? value : {};
    return {
      // The previous prototype stored all selected people in one ambiguous array.
      // Do not reinterpret that data as lead artists; users should reselect by role.
      leadArtists: Array.isArray(prefs.leadArtists) ? prefs.leadArtists : [],
      violinists: Array.isArray(prefs.violinists) ? prefs.violinists : [],
      accompanists: Array.isArray(prefs.accompanists) ? prefs.accompanists : [],
      categories: Array.isArray(prefs.categories) ? prefs.categories : [],
      dayParts: Array.isArray(prefs.dayParts) ? prefs.dayParts : []
    };
  }

  function persist() {
    localStorage.setItem(FAVOURITES_KEY, JSON.stringify([...state.favourites]));
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(state.preferences));
    els.favouriteCount.textContent = state.favourites.size;
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  }

  function clean(value) { return String(value ?? '').trim(); }
  function lower(value) { return clean(value).toLowerCase(); }
  function list(value) { return clean(value).split(';').map((item) => item.replace(/^[^:]+:\s*/, '').trim()).filter(Boolean); }
  function eventKey(event) { return [event.date, event.start, event.end, event.sabha, event.venue, event.title, event.leadArtist].map(lower).join('|'); }
  function dateLabel(date) { return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${date}T12:00:00`)); }
  function timeLabel(event) { return `${event.start || ''}${event.end ? `–${event.end}` : ''}`; }
  function statusClass(entry) { return entry === 'Free' ? 'free' : entry === 'Ticketed' ? 'ticketed' : 'warning'; }
  function statusLabel(entry) { return entry === 'Ticketed' ? 'Paid / ticketed' : entry === 'Unclear' ? 'Not stated' : entry || 'Not stated'; }

  function unique(values) { return [...new Set(values.map(clean).filter(Boolean))].sort((a, b) => a.localeCompare(b)); }
  function rolePeople(event, role) {
    if (role === 'leadArtists') return unique([event.leadArtist]);
    if (role === 'violinists') return unique([event.violin]);
    return unique([event.mridangam, ...list(event.secondary)]);
  }
  function searchableText(event) { return [event.date, event.dayPart, event.sabha, event.venue, event.title, event.category, event.leadArtist, event.violin, event.mridangam, event.secondary, event.artists].join(' ').toLowerCase(); }

  function populateSelect(select, values) {
    select.innerHTML = values.map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join('');
  }

  function populateDatalist(id, values) {
    $(id).innerHTML = values.map((value) => `<option value="${escapeHtml(value)}"></option>`).join('');
  }

  function populateFilters() {
    populateSelect(fieldMap.date, unique(DATA.map((event) => event.date)));
    populateSelect(fieldMap.dayPart, unique(DATA.map((event) => event.dayPart)));
    populateSelect(fieldMap.sabha, unique(DATA.map((event) => event.sabha)));
    populateSelect(fieldMap.category, unique(DATA.map((event) => event.category)));
    populateSelect(fieldMap.leadArtist, unique(DATA.map((event) => event.leadArtist)));
    populateSelect(fieldMap.violin, unique(DATA.map((event) => event.violin)));
    populateSelect(fieldMap.mridangam, unique(DATA.map((event) => event.mridangam)));
    populateSelect(fieldMap.secondary, unique(DATA.flatMap((event) => list(event.secondary))));
  }

  function enhanceMultiSelects() {
    ['date', 'dayPart', 'sabha', 'category', 'entry', 'leadArtist', 'violin', 'mridangam', 'secondary'].forEach((key) => {
      const select = fieldMap[key];
      if (select.closest('.multi-select')) return;
      const wrapper = document.createElement('div');
      wrapper.className = 'multi-select';
      select.parentNode.insertBefore(wrapper, select);
      wrapper.appendChild(select);
      select.classList.add('multi-select-native');

      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'multi-select-trigger';
      trigger.setAttribute('aria-haspopup', 'listbox');
      trigger.setAttribute('aria-expanded', 'false');
      const value = document.createElement('span');
      value.className = 'multi-select-value';
      trigger.appendChild(value);

      const menu = document.createElement('div');
      menu.className = 'multi-select-menu';
      menu.hidden = true;
      const search = document.createElement('input');
      search.type = 'search';
      search.className = 'multi-select-search';
      search.placeholder = 'Search options';
      search.setAttribute('aria-label', 'Search options');
      const options = document.createElement('div');
      options.className = 'multi-select-options';
      options.setAttribute('role', 'listbox');
      options.setAttribute('aria-multiselectable', 'true');
      const footer = document.createElement('div');
      footer.className = 'multi-select-footer';
      const clear = document.createElement('button');
      clear.type = 'button'; clear.textContent = 'Clear selection';
      const close = document.createElement('button');
      close.type = 'button'; close.textContent = 'Done';
      footer.append(clear, close);
      menu.append(search, options, footer);
      wrapper.append(trigger, menu);

      const renderOptions = () => {
        const query = lower(search.value);
        options.innerHTML = [...select.options].filter((option) => !query || lower(option.textContent).includes(query)).map((option, index) => `<label class="multi-select-option"><input type="checkbox" data-option-value="${escapeHtml(option.value)}" ${option.selected ? 'checked' : ''}><span>${escapeHtml(option.textContent)}</span></label>`).join('') || '<span class="muted" style="display:block;padding:9px">No matching options.</span>';
        options.querySelectorAll('input[data-option-value]').forEach((input) => input.addEventListener('change', () => {
          const option = [...select.options].find((item) => item.value === input.dataset.optionValue);
          if (option) option.selected = input.checked;
          select.dispatchEvent(new Event('change', { bubbles: true }));
          renderOptions();
        }));
      };
      const sync = () => {
        const selected = [...select.selectedOptions].map((option) => option.textContent);
        value.textContent = selected.length ? `${selected.length} selected · ${selected.slice(0, 2).join(', ')}${selected.length > 2 ? '…' : ''}` : 'All';
        value.classList.toggle('has-selection', Boolean(selected.length));
        renderOptions();
      };
      const open = () => { menu.hidden = false; wrapper.classList.add('open'); trigger.setAttribute('aria-expanded', 'true'); search.focus(); };
      const closeMenu = () => { menu.hidden = true; wrapper.classList.remove('open'); trigger.setAttribute('aria-expanded', 'false'); };
      trigger.addEventListener('click', () => menu.hidden ? open() : closeMenu());
      close.addEventListener('click', closeMenu);
      clear.addEventListener('click', () => { [...select.options].forEach((option) => { option.selected = false; }); select.dispatchEvent(new Event('change', { bubbles: true })); sync(); });
      search.addEventListener('input', renderOptions);
      select.addEventListener('change', sync);
      sync();
    });
    if (!document.body.dataset.multiSelectBound) {
      document.body.dataset.multiSelectBound = 'true';
      document.addEventListener('click', (event) => document.querySelectorAll('.multi-select.open').forEach((wrapper) => { if (!wrapper.contains(event.target)) { wrapper.classList.remove('open'); const menu = wrapper.querySelector('.multi-select-menu'); const trigger = wrapper.querySelector('.multi-select-trigger'); menu.hidden = true; trigger.setAttribute('aria-expanded', 'false'); } }));
    }
  }

  function matches(event) {
    const f = state.filters;
    if (f.date.length && !f.date.includes(event.date)) return false;
    if (f.dayPart.length && !f.dayPart.includes(event.dayPart)) return false;
    if (f.sabha.length && !f.sabha.includes(event.sabha)) return false;
    if (f.category.length && !f.category.includes(event.category)) return false;
    if (f.entry.length && !f.entry.includes(event.entry)) return false;
    if (f.leadArtist.length && !f.leadArtist.some((value) => lower(event.leadArtist) === lower(value))) return false;
    if (f.violin.length && !f.violin.some((value) => lower(event.violin) === lower(value))) return false;
    if (f.mridangam.length && !f.mridangam.some((value) => lower(event.mridangam) === lower(value))) return false;
    if (f.secondary.length && !f.secondary.some((value) => list(event.secondary).some((name) => lower(name) === lower(value)))) return false;
    if (f.search && !searchableText(event).includes(lower(f.search))) return false;
    return true;
  }

  function directRecommendation(event) {
    let score = 0;
    const reasons = [];
    const hasRolePreference = state.preferences.leadArtists.length || state.preferences.violinists.length || state.preferences.accompanists.length;
    let hasRoleMatch = false;
    const leadMatches = state.preferences.leadArtists.filter((person) => lower(event.leadArtist) === lower(person));
    if (leadMatches.length) { score += 12; hasRoleMatch = true; reasons.push(`Lead artist: ${leadMatches[0]}`); }
    const violinMatches = state.preferences.violinists.filter((person) => lower(event.violin) === lower(person));
    if (violinMatches.length) { score += 8; hasRoleMatch = true; reasons.push(`Violin: ${violinMatches[0]}`); }
    const accompanistNames = unique([event.mridangam, ...list(event.secondary)]);
    const accompanistMatches = state.preferences.accompanists.filter((person) => accompanistNames.some((name) => lower(name) === lower(person)));
    if (accompanistMatches.length) { score += accompanistMatches.length * 6; hasRoleMatch = true; reasons.push(`Accompanist: ${accompanistMatches.slice(0, 2).join(' and ')}`); }
    if (hasRolePreference && !hasRoleMatch) return { score: 0, reasons: [] };
    const matchedCategories = (state.preferences.categories || []).filter((category) => lower(event.category) === lower(category));
    if (matchedCategories.length) { score += 3; reasons.push(`Programme type: ${matchedCategories[0]}`); }
    if ((state.preferences.dayParts || []).includes(event.dayPart)) { score += 2; reasons.push(`Day part: ${event.dayPart}`); }
    if (hasRolePreference && !hasRoleMatch) return { score: 0, reasons: [], directMatch: false, hasRoleMatch: false };
    return { score, reasons, directMatch: hasRoleMatch, hasRoleMatch };
  }

  function collaboratorNames(event) {
    return unique([event.leadArtist, event.violin, event.mridangam, ...list(event.secondary)]);
  }

  function relatedNetwork() {
    const network = new Map();
    DATA.forEach((event) => {
      const direct = directRecommendation(event);
      if (!direct.directMatch) return;
      const selectedPeople = new Set([...state.preferences.leadArtists, ...state.preferences.violinists, ...state.preferences.accompanists].map(lower));
      const anchors = [...selectedPeople].filter((person) => collaboratorNames(event).some((name) => lower(name) === person));
      if (!anchors.length) return;
      const collaborators = collaboratorNames(event).filter((name) => !selectedPeople.has(lower(name)));
      anchors.forEach((anchor) => collaborators.forEach((collaborator) => {
        if (!network.has(lower(collaborator))) network.set(lower(collaborator), { name: collaborator, anchor, date: event.date, title: event.title });
      }));
    });
    return network;
  }

  function relatedRecommendation(event, network, direct) {
    if (direct.directMatch || !network.size) return { score: 0, reasons: [], relatedMatch: false };
    const eventPeople = collaboratorNames(event).map(lower);
    const matches = [...network.values()].filter((item) => eventPeople.includes(lower(item.name)));
    if (!matches.length) return { score: 0, reasons: [], relatedMatch: false };
    const first = matches[0];
    return { score: 4 + (matches.length - 1) * 2, relatedMatch: true, reasons: [`Related through ${first.name}`, `${first.name} appears with ${first.anchor} in another event`] };
  }

  function buildRecommendationMap() {
    const network = relatedNetwork();
    const map = new Map();
    DATA.forEach((event) => {
      const direct = directRecommendation(event);
      const related = relatedRecommendation(event, network, direct);
      if (direct.score > 0) map.set(String(event.id), { ...direct, kind: 'direct' });
      else if (related.score > 0) map.set(String(event.id), { ...related, kind: 'related' });
    });
    return map;
  }

  function filteredEvents(recommendationMap) {
    let events = DATA.filter(matches);
    if (state.view === 'favourites') events = events.filter((event) => state.favourites.has(String(event.id)));
    if (state.view === 'recommendations') events = events.filter((event) => recommendationMap.has(String(event.id))).sort((a, b) => (recommendationMap.get(String(b.id)).kind === 'direct' ? 1 : 0) - (recommendationMap.get(String(a.id)).kind === 'direct' ? 1 : 0) || recommendationMap.get(String(b.id)).score - recommendationMap.get(String(a.id)).score || a.date.localeCompare(b.date));
    return events;
  }

  function eventCard(event, recommendationMap) {
    const saved = state.favourites.has(String(event.id));
    const recommendation = recommendationMap.get(String(event.id)) || directRecommendation(event);
    const isRecommended = state.view === 'recommendations' && recommendation.score > 0;
    const isRelated = isRecommended && recommendation.kind === 'related';
    const secondary = event.secondary ? escapeHtml(event.secondary) : '<span class="muted">Not listed</span>';
    return `<article class="event-card${isRecommended ? ' recommended' : ''}">
      <div class="event-head"><div><div class="event-date"><span class="event-date-day">${escapeHtml(dateLabel(event.date))}</span><span class="event-date-part">${escapeHtml(event.dayPart || 'Time not stated')}</span><span class="event-date-time">${escapeHtml(timeLabel(event))}</span></div><div class="event-tags"><span class="badge ${statusClass(event.entry)}">${escapeHtml(statusLabel(event.entry))}</span><span class="badge">${escapeHtml(event.category || 'Programme')}</span>${isRecommended ? `<span class="badge ${isRelated ? 'related' : 'recommended'}">${isRelated ? 'Related discovery' : 'Direct match'}</span>` : ''}</div></div>
      <button class="favourite${saved ? ' selected' : ''}" data-favourite="${escapeHtml(event.id)}" type="button" aria-label="${saved ? 'Remove' : 'Add'} ${escapeHtml(event.title)} from favourites" aria-pressed="${saved}">${saved ? '★' : '☆'}</button></div>
      <h3>${escapeHtml(event.leadArtist || event.title)}</h3><p class="event-type">${escapeHtml(event.leadArtist ? event.title : event.category || 'Programme')}</p>
      <div class="event-meta"><div><strong>Sabha</strong><span>${escapeHtml(event.sabha || 'Not listed')}</span></div><div><strong>Venue</strong><span>${escapeHtml(event.venue || 'Not listed')}</span></div><div><strong>Violin</strong><span>${escapeHtml(event.violin || 'Not listed')}</span></div><div><strong>Mridangam</strong><span>${escapeHtml(event.mridangam || 'Not listed')}</span></div><div><strong>Other</strong><span>${secondary}</span></div></div>
      <div class="event-foot"><span class="reason">${isRecommended ? escapeHtml(recommendation.reasons.join(' · ') || 'Matches your preferences') : (event.verificationStatus || event.source?.verificationStatus || 'Source available')}</span><button class="link" data-details="${escapeHtml(event.id)}" type="button">Details</button></div>
    </article>`;
  }

  function tableRow(event) {
    const saved = state.favourites.has(String(event.id));
    return `<tr><td><button class="favourite${saved ? ' selected' : ''}" data-favourite="${escapeHtml(event.id)}" type="button" aria-label="${saved ? 'Remove' : 'Add'} from favourites" aria-pressed="${saved}">${saved ? '★' : '☆'}</button></td><td>${escapeHtml(dateLabel(event.date))}</td><td>${escapeHtml(timeLabel(event))}</td><td><span class="day-part">${escapeHtml(event.dayPart || '—')}</span></td><td><strong>${escapeHtml(event.sabha)}</strong></td><td class="table-sub">${escapeHtml(event.venue)}</td><td><div class="table-title">${escapeHtml(event.title)}</div><div class="table-sub">${escapeHtml(event.category)}</div></td><td>${escapeHtml(event.leadArtist || '—')}</td><td>${escapeHtml(event.violin || '—')}</td><td>${escapeHtml(event.mridangam || '—')}</td><td>${escapeHtml(event.secondary || '—')}</td><td><span class="badge ${statusClass(event.entry)}">${escapeHtml(statusLabel(event.entry))}</span></td></tr>`;
  }

  function renderActiveFilters() {
    const labels = { date: 'Date', dayPart: 'Day part', sabha: 'Sabha', category: 'Type', entry: 'Entry', leadArtist: 'Lead artist', violin: 'Violin', mridangam: 'Mridangam', secondary: 'Other accompanist', search: 'Search' };
    els.activeFilters.innerHTML = Object.entries(state.filters).filter(([, value]) => Array.isArray(value) ? value.length : value).map(([key, value]) => `<span class="chip">${escapeHtml(labels[key])}: ${escapeHtml(Array.isArray(value) ? value.join(', ') : value)} <button data-clear-filter="${escapeHtml(key)}" type="button" aria-label="Clear ${escapeHtml(labels[key])}">×</button></span>`).join('');
  }

  function emptyStateMarkup(events) {
    if (state.view === 'favourites') return '<div class="empty-icon" aria-hidden="true">☆</div><strong>Your saved list is empty</strong><p>Use the star on a programme to keep it here.</p>';
    if (state.view === 'recommendations' && !state.preferences.leadArtists.length && !state.preferences.violinists.length && !state.preferences.accompanists.length && !state.preferences.categories.length && !state.preferences.dayParts.length) return '<div class="empty-icon preference-empty-icon" aria-hidden="true">+</div><strong>Begin with a few names</strong><p>Choose artists or ensemble members you already enjoy. The list will then show their programmes first, followed by related events.</p><button class="button primary" data-open-preferences type="button">Set preferences</button>';
    if (state.view === 'recommendations') return '<div class="empty-icon" aria-hidden="true">—</div><strong>Nothing here yet</strong><p>One of the filters may be narrowing this list. Try clearing it or changing your choices.</p><button class="button outline" data-open-preferences type="button">Edit preferences</button>';
    return '<strong>No programmes match these filters</strong><p>Clear one filter or browse the full schedule.</p>';
  }

  function render() {
    const recommendationMap = buildRecommendationMap();
    const events = filteredEvents(recommendationMap);
    const baseCount = DATA.filter(matches).length;
    els.resultsTitle.textContent = state.view === 'favourites' ? 'Saved programmes' : state.view === 'recommendations' ? 'A list for you' : 'The schedule';
    els.resultsSubtitle.textContent = state.view === 'favourites' ? 'The events you have saved in this browser.' : state.view === 'recommendations' ? 'Direct matches first, then related events from the same ensemble.' : 'The complete published calendar.';
    els.resultCount.textContent = `${events.length} of ${state.view === 'explore' ? baseCount : state.view === 'favourites' ? state.favourites.size : baseCount} programmes`;
    els.cardResults.innerHTML = events.map((event) => eventCard(event, recommendationMap)).join('');
    els.tableBody.innerHTML = events.map(tableRow).join('');
    els.cardResults.hidden = state.resultMode !== 'cards';
    els.tableResults.hidden = state.resultMode !== 'table';
    els.emptyState.hidden = events.length !== 0;
    els.emptyState.innerHTML = emptyStateMarkup(events);
    const recommendationTotal = DATA.filter(matches).filter((event) => recommendationMap.has(String(event.id))).length;
    els.recommendationCount.textContent = recommendationTotal;
    els.recommendationBanner.hidden = state.view !== 'recommendations';
    const preferenceTotal = state.preferences.leadArtists.length + state.preferences.violinists.length + state.preferences.accompanists.length + state.preferences.categories.length + state.preferences.dayParts.length;
    const directTotal = DATA.filter(matches).filter((event) => recommendationMap.get(String(event.id))?.kind === 'direct').length;
    const relatedTotal = DATA.filter(matches).filter((event) => recommendationMap.get(String(event.id))?.kind === 'related').length;
    els.recommendationSummary.textContent = preferenceTotal ? `${directTotal} direct matches and ${relatedTotal} related events. Related events follow artists who appear with your selections.` : 'Choose a few names and this list will begin to take shape.';
    renderActiveFilters();
    bindRenderedActions();
  }

  function bindRenderedActions() {
    document.querySelectorAll('[data-favourite]').forEach((button) => button.addEventListener('click', () => {
      const id = String(button.dataset.favourite);
      if (state.favourites.has(id)) state.favourites.delete(id); else state.favourites.add(id);
      persist(); render();
    }));
    document.querySelectorAll('[data-details]').forEach((button) => button.addEventListener('click', () => openDetails(String(button.dataset.details))));
    document.querySelectorAll('[data-clear-filter]').forEach((button) => button.addEventListener('click', () => { const key = button.dataset.clearFilter; state.filters[key] = Array.isArray(state.filters[key]) ? [] : ''; if (fieldMap[key].multiple) { [...fieldMap[key].options].forEach((option) => { option.selected = false; }); fieldMap[key].dispatchEvent(new Event('change', { bubbles: true })); } else fieldMap[key].value = ''; render(); }));
    document.querySelectorAll('[data-open-preferences]').forEach((button) => button.addEventListener('click', () => { renderPreferenceOptions(); openDialog('preferences'); }));
  }

  function openDialog(dialog) { els.dialogBackdrop.hidden = false; els.preferencesDialog.hidden = dialog !== 'preferences'; els.detailsDialog.hidden = dialog !== 'details'; document.body.style.overflow = 'hidden'; (dialog === 'preferences' ? els.leadSearch : els.dialogBackdrop).focus?.(); }
  function closeDialog() { els.dialogBackdrop.hidden = true; els.preferencesDialog.hidden = true; els.detailsDialog.hidden = true; document.body.style.overflow = ''; }

  function openDetails(id) {
    const event = DATA.find((item) => String(item.id) === String(id)); if (!event) return;
    const saved = state.favourites.has(String(event.id));
    const sourceUrl = typeof event.source === 'string' ? event.source : event.source?.url;
    const verification = event.verificationStatus || (typeof event.source === 'object' ? event.source?.verificationStatus : 'Source URL retained');
    const notes = typeof event.source === 'object' ? event.source?.notes : event.notes;
    els.detailsDialog.innerHTML = `<div class="dialog-header"><div><h2 id="detailsTitle">${escapeHtml(event.title)}</h2><p>${escapeHtml(dateLabel(event.date))} · ${escapeHtml(timeLabel(event))}</p></div><button class="dialog-close" data-close-dialog type="button" aria-label="Close details">×</button></div><div class="event-tags"><span class="badge ${statusClass(event.entry)}">${escapeHtml(statusLabel(event.entry))}</span><span class="badge">${escapeHtml(event.category || 'Programme')}</span></div><div class="details-grid"><div class="detail-item"><span>Lead artist</span><strong>${escapeHtml(event.leadArtist || 'Not listed')}</strong></div><div class="detail-item"><span>Day part</span><strong>${escapeHtml(event.dayPart || 'Not listed')}</strong></div><div class="detail-item"><span>Violin</span><strong>${escapeHtml(event.violin || 'Not listed')}</strong></div><div class="detail-item"><span>Mridangam</span><strong>${escapeHtml(event.mridangam || 'Not listed')}</strong></div><div class="detail-item"><span>Other accompanists</span><strong>${escapeHtml(event.secondary || 'Not listed')}</strong></div><div class="detail-item"><span>Sabha</span><strong>${escapeHtml(event.sabha || 'Not listed')}</strong></div><div class="detail-item"><span>Venue</span><strong>${escapeHtml(event.venue || 'Not listed')}</strong></div><div class="detail-item"><span>Verification</span><strong>${escapeHtml(verification || 'Not recorded')}</strong></div></div><div class="dialog-actions"><button class="button ${saved ? '' : 'primary'}" data-detail-favourite="${escapeHtml(event.id)}" type="button">${saved ? 'Remove favourite' : 'Add to favourites'}</button>${sourceUrl ? `<a class="button outline" href="${escapeHtml(sourceUrl)}" target="_blank" rel="noreferrer">Open source</a>` : ''}</div><p class="source-note">${escapeHtml(notes || 'No additional verification notes recorded.')}</p>`;
    openDialog('details');
    els.detailsDialog.querySelector('[data-close-dialog]').addEventListener('click', closeDialog);
    els.detailsDialog.querySelector('[data-detail-favourite]').addEventListener('click', () => { const key = String(event.id); if (state.favourites.has(key)) state.favourites.delete(key); else state.favourites.add(key); persist(); closeDialog(); render(); });
  }

  function preferenceOption(id, name, checked, group) { return `<div class="preference-option"><input id="${group}-${id}" type="checkbox" value="${escapeHtml(name)}" ${checked ? 'checked' : ''}><label for="${group}-${id}">${escapeHtml(name)}</label></div>`; }

  function renderPreferenceOptions() {
    const categories = unique(DATA.map((event) => event.category));
    const dayParts = unique(DATA.map((event) => event.dayPart));
    els.categoryPreferences.innerHTML = categories.map((name, i) => preferenceOption(i, name, state.preferences.categories.includes(name), 'category')).join('');
    els.dayPartPreferences.innerHTML = dayParts.map((name, i) => preferenceOption(i, name, state.preferences.dayParts.includes(name), 'daypart')).join('');
    renderRolePreferences('leadArtists', els.leadSearch, els.leadPreferences, els.leadPreferenceCount, 'lead');
    renderRolePreferences('violinists', els.violinSearch, els.violinPreferences, els.violinPreferenceCount, 'violin');
    renderRolePreferences('accompanists', els.accompanistSearch, els.accompanistPreferences, els.accompanistPreferenceCount, 'accompanist');
    updatePreferenceSummary();
  }

  function renderRolePreferences(role, search, container, count, group) {
    const names = unique(DATA.flatMap((event) => rolePeople(event, role)));
    const query = lower(search.value);
    const visible = names.filter((person) => !query || lower(person).includes(query)).slice(0, 100);
    container.innerHTML = visible.map((name, i) => preferenceOption(i, name, state.preferences[role].includes(name), group)).join('') || '<span class="muted">No matching names.</span>';
    count.textContent = `${state.preferences[role].length} selected`;
  }

  function updatePreferenceSummary() {
    const total = state.preferences.leadArtists.length + state.preferences.violinists.length + state.preferences.accompanists.length;
    const parts = [];
    if (state.preferences.leadArtists.length) parts.push(`${state.preferences.leadArtists.length} lead artist${state.preferences.leadArtists.length === 1 ? '' : 's'}`);
    if (state.preferences.violinists.length) parts.push(`${state.preferences.violinists.length} violinist${state.preferences.violinists.length === 1 ? '' : 's'}`);
    if (state.preferences.accompanists.length) parts.push(`${state.preferences.accompanists.length} accompanist${state.preferences.accompanists.length === 1 ? '' : 's'}`);
    if (state.preferences.categories.length) parts.push(`${state.preferences.categories.length} programme type${state.preferences.categories.length === 1 ? '' : 's'}`);
    if (state.preferences.dayParts.length) parts.push(`${state.preferences.dayParts.length} day part${state.preferences.dayParts.length === 1 ? '' : 's'}`);
    els.preferenceSummary.textContent = total || parts.length ? `Selected: ${parts.join(' · ')}` : 'No choices yet. You can still browse the full schedule.';
  }

  function savePreferences(form) {
    state.preferences.categories = [...form.querySelectorAll('#categoryPreferences input:checked')].map((input) => input.value);
    state.preferences.dayParts = [...form.querySelectorAll('#dayPartPreferences input:checked')].map((input) => input.value);
    state.preferences.leadArtists = [...form.querySelectorAll('#leadPreferences input:checked')].map((input) => input.value);
    state.preferences.violinists = [...form.querySelectorAll('#violinPreferences input:checked')].map((input) => input.value);
    state.preferences.accompanists = [...form.querySelectorAll('#accompanistPreferences input:checked')].map((input) => input.value);
    persist(); closeDialog(); state.view = 'recommendations'; updateTabs(); render();
  }

  function updateTabs() { document.querySelectorAll('[data-view]').forEach((button) => button.classList.toggle('active', button.dataset.view === state.view)); }

  function setPreferenceStep(step) {
    document.querySelectorAll('[data-preference-step]').forEach((button) => {
      const active = button.dataset.preferenceStep === step;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('[data-preference-panel]').forEach((panel) => panel.classList.toggle('active', panel.dataset.preferencePanel === step));
    const focusTarget = { lead: els.leadSearch, violin: els.violinSearch, accompanist: els.accompanistSearch, context: null }[step];
    if (focusTarget) window.setTimeout(() => focusTarget.focus(), 0);
  }

  function exportFavourites() {
    const events = DATA.filter((event) => state.favourites.has(String(event.id))).map((event) => ({ key: eventKey(event), id: event.id, title: event.title, date: event.date, start: event.start, sabha: event.sabha }));
    const payload = { format: 'margazhi-thingal-favourites', version: 1, exportedAt: new Date().toISOString(), events };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url; link.download = 'margazhi-thingal-favourites.json'; link.click(); URL.revokeObjectURL(url);
  }

  function importFavourites(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const payload = JSON.parse(reader.result); const items = Array.isArray(payload) ? payload : payload.events || [];
        const byKey = new Map(DATA.map((event) => [eventKey(event), String(event.id)])); let restored = 0;
        items.forEach((item) => { const id = byKey.get(item.key); if (id && !state.favourites.has(id)) { state.favourites.add(id); restored += 1; } });
        persist(); render(); window.alert(`${restored} favourite${restored === 1 ? '' : 's'} restored.`);
      } catch { window.alert('This does not appear to be a valid favourites backup.'); }
    };
    reader.readAsText(file);
  }

  function setView(view) { state.view = view; updateTabs(); render(); }
  function setResultMode(mode) { state.resultMode = mode; $('cardViewButton').classList.toggle('active', mode === 'cards'); $('tableViewButton').classList.toggle('active', mode === 'table'); render(); }

  function initSummary() {
    $('summaryTotal').textContent = DATA.length;
    $('summaryFree').textContent = DATA.filter((event) => event.entry === 'Free').length;
    $('summaryTicketed').textContent = DATA.filter((event) => event.entry === 'Ticketed').length;
    $('summarySabhas').textContent = unique(DATA.map((event) => event.sabha)).length;
  }

  Object.entries(fieldMap).forEach(([key, field]) => field.addEventListener(field.multiple ? 'change' : 'input', () => {
    state.filters[key] = field.multiple ? [...field.selectedOptions].map((option) => option.value) : field.value;
    render();
  }));
  document.querySelectorAll('[data-view]').forEach((button) => button.addEventListener('click', () => setView(button.dataset.view)));
  $('cardViewButton').addEventListener('click', () => setResultMode('cards'));
  $('tableViewButton').addEventListener('click', () => setResultMode('table'));
  $('clearFilters').addEventListener('click', () => { Object.keys(state.filters).forEach((key) => { state.filters[key] = Array.isArray(state.filters[key]) ? [] : ''; if (fieldMap[key].multiple) { [...fieldMap[key].options].forEach((option) => { option.selected = false; }); fieldMap[key].dispatchEvent(new Event('change', { bubbles: true })); } else fieldMap[key].value = ''; }); render(); });
  function setFilterVisibility(open) {
    els.filterPanel.hidden = !open;
    els.filterBody.hidden = !open;
    els.filterToggle.textContent = open ? 'Close filters' : 'Show filters';
    els.filterToggle.setAttribute('aria-expanded', String(open));
    els.filterStripButton.setAttribute('aria-expanded', String(open));
    els.filterStripButton.classList.toggle('active', open);
  }
  els.filterStripButton.addEventListener('click', () => setFilterVisibility(els.filterPanel.hidden));
  els.filterToggle.addEventListener('click', () => setFilterVisibility(false));
  $('preferencesButton').addEventListener('click', () => { renderPreferenceOptions(); openDialog('preferences'); });
  document.querySelectorAll('[data-preference-step]').forEach((button) => button.addEventListener('click', () => setPreferenceStep(button.dataset.preferenceStep)));
  $('preferencesForm').addEventListener('submit', (event) => { event.preventDefault(); savePreferences(event.currentTarget); });
  $('preferencesForm').addEventListener('change', () => {
    const form = $('preferencesForm');
    const selected = (id) => [...form.querySelectorAll(`${id} input:checked`)].map((input) => input.value);
    state.preferences.categories = selected('#categoryPreferences');
    state.preferences.dayParts = selected('#dayPartPreferences');
    state.preferences.leadArtists = selected('#leadPreferences');
    state.preferences.violinists = selected('#violinPreferences');
    state.preferences.accompanists = selected('#accompanistPreferences');
    els.leadPreferenceCount.textContent = `${state.preferences.leadArtists.length} selected`;
    els.violinPreferenceCount.textContent = `${state.preferences.violinists.length} selected`;
    els.accompanistPreferenceCount.textContent = `${state.preferences.accompanists.length} selected`;
    updatePreferenceSummary();
  });
  [
    ['leadSearch', 'leadArtists', els.leadSearch, els.leadPreferences, els.leadPreferenceCount, 'lead'],
    ['violinSearch', 'violinists', els.violinSearch, els.violinPreferences, els.violinPreferenceCount, 'violin'],
    ['accompanistSearch', 'accompanists', els.accompanistSearch, els.accompanistPreferences, els.accompanistPreferenceCount, 'accompanist']
  ].forEach(([, role, search, container, count, group]) => search.addEventListener('input', () => renderRolePreferences(role, search, container, count, group)));
  $('exportButton').addEventListener('click', exportFavourites);
  $('importButton').addEventListener('click', () => $('importFile').click());
  $('importFile').addEventListener('change', (event) => { if (event.target.files[0]) importFavourites(event.target.files[0]); event.target.value = ''; });
  document.querySelectorAll('[data-close-dialog]').forEach((button) => button.addEventListener('click', closeDialog));
  els.dialogBackdrop.addEventListener('click', (event) => { if (event.target === els.dialogBackdrop) closeDialog(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !els.dialogBackdrop.hidden) closeDialog(); });

  populateFilters(); enhanceMultiSelects(); initSummary(); persist(); render();
})();
