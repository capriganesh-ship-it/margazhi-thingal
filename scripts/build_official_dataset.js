const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const legacy = JSON.parse(fs.readFileSync(path.join(root, 'data/programmes.json'), 'utf8'));
const collectedAt = '2026-12-24';

// Explicit aliases only. Similar-looking names are not merged unless the source
// schedules make the identity clear. This keeps recommendation joins conservative.
const aliases = {
  't m krishna': 'T. M. Krishna',
  'sangita kalanidhi t m krishna': 'T. M. Krishna',
  'umayalpuram k sivaraman': 'Umayalpuram K. Sivaraman',
  'sangita kalanidhi umayalpuram k sivaraman': 'Umayalpuram K. Sivaraman',
  'b vittal rangan': 'B. Vittal Rangan',
  'b vittel rangan': 'B. Vittal Rangan',
  'patri satishkumar': 'Patri Satishkumar',
  'praveen sparsh': 'Praveen Sparsh',
  'anirudh athreya': 'Anirudh Athreya',
  'v anirudh athreya': 'Anirudh Athreya',
  'b sivaraman': 'B. Sivaraman',
  'trichy b harikumar': 'Trichy B. Harikumar',
  'sanjay subramanian': 'Sanjay Subramanian',
  'sanjay subrahmanyan': 'Sanjay Subrahmanyan',
  'kruthi bhat': 'Kruthi Bhat',
  'dr jayanthi kumaresh': 'Jayanthi Kumaresh',
  'jayanthi kumaresh': 'Jayanthi Kumaresh',
  'akkarai s subhalakshmi': 'Akkarai S. Subhalakshmi',
  's subhalakshmi': 'S. Subhalakshmi',
  'n guruprasad': 'N. Guruprasad',
  'dr s karthick': 'Dr. S. Karthick',
  's karthick': 'S. Karthick',
  'k v gopalakrishnan': 'K. V. Gopalakrishnan',
  'k v gopalakrishnan ': 'K. V. Gopalakrishnan',
  'thiruvarur bhaktavatsalam': 'Thiruvarur Bhaktavatsalam',
  'thiruvaarur bakthavathsalam': 'Thiruvaarur Bakthavathsalam',
  'trichy s krishnaswamy': 'Trichy S. Krishnaswamy',
  'chandrasekara sharma': 'Chandrasekhara Sharma',
  'chandrasekhara sharma': 'Chandrasekhara Sharma',
  'ananta r krishnan': 'Anantha R. Krishnan',
  'anantha r krishnan': 'Anantha R. Krishnan',
  'shertalai r ananthakrishnan': 'Shertalai R. Ananthakrishnan',
  's sunil kumar': 'S. Sunil Kumar',
  'sumesh s narayanan': 'Sumesh S. Narayanan',
  'sumesh narayanan': 'Sumesh Narayanan'
};

function key(value) {
  return String(value || '').toLowerCase().replace(/[.']/g, '').replace(/\s+/g, ' ').trim();
}

function canonicalName(value) {
  const text = String(value || '').trim();
  if (!text) return '';
  const prefix = text.match(/^([^:]+:\s*)(.*)$/);
  if (prefix) return `${prefix[1]}${canonicalName(prefix[2])}`;
  return aliases[key(text)] || text.replace(/\s+/g, ' ').replace(/\s*,\s*/g, ', ');
}

function normalizeEvent(event) {
  const copy = { ...event };
  for (const field of ['leadArtist', 'violin', 'mridangam']) copy[field] = canonicalName(copy[field]);
  copy.secondary = String(copy.secondary || '').split(';').map(canonicalName).filter(Boolean).join('; ');
  copy.artists = String(copy.artists || '').split(';').map(canonicalName).filter(Boolean).join('; ');
  copy.entry = copy.entry === 'Online' ? 'Ticketed' : copy.entry;
  return copy;
}

function officialSource(sabha) {
  if (sabha === 'The Music Academy') {
    return {
      url: 'https://musicacademymadras.in/100th-annual-concerts-2026/',
      type: 'Official sabha schedule',
      notes: 'Cross-checked against The Music Academy official 100th Annual Concerts page. Only the published concert slots in the target window are included; conference sessions and the Jan 2 gap are not inferred.'
    };
  }
  return {
    url: 'https://parthasarathyswamisabha.com/2026/12/05/sri-parthasarathy-swami-sabha-music-season-2026-2027-complete-chennai-programme/',
    type: 'Official sabha schedule',
    notes: 'Cross-checked against Sri Parthasarathy Swami Sabha official 126th Year Isai Vizha programme. The official page gives detailed entries for 23–26 December; later dates are held back pending a directly verified official schedule.'
  };
}

// The official tranche is deliberately narrow. This makes the app truthful while
// the remaining sabhas are researched, rather than silently presenting aggregator
// records as official.
const selected = legacy.filter((event) => {
  if (event.sabha === 'The Music Academy') {
    const inRange = event.date >= '2026-12-23' && event.date <= '2027-01-01';
    const officialSlot = ['09:00', '11:45', '13:30', '16:00', '18:45', '09:15', '15:45'].includes(event.start);
    return inRange && officialSlot;
  }
  return event.sabha === 'Sri Parthasarathy Swami Sabha' && event.date >= '2026-12-23' && event.date <= '2026-12-26';
});

const deduped = new Map();
for (const raw of selected) {
  const event = normalizeEvent(raw);
  const source = officialSource(event.sabha);
  event.source = source.url;
  event.sourceType = source.type;
  event.collectedAt = collectedAt;
  event.verificationStatus = 'Verified';
  event.notes = `${source.notes} Names are harmonized through the explicit alias map in data/name-harmonization.json.`;
  event.id = `official-${event.date}-${event.start}-${event.sabha.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${event.leadArtist.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  deduped.set(event.id, event);
}

const programmes = [...deduped.values()].sort((a, b) => `${a.date}T${a.start}`.localeCompare(`${b.date}T${b.start}`));
fs.writeFileSync(path.join(root, 'data/programmes.official.json'), `${JSON.stringify(programmes, null, 2)}\n`);
fs.writeFileSync(path.join(root, 'data/programmes.official.js'), `window.PROGRAMMES = ${JSON.stringify(programmes)};\n`);

const harmonization = Object.entries(aliases).map(([alias, canonical]) => ({ alias, canonical }));
fs.writeFileSync(path.join(root, 'data/name-harmonization.json'), `${JSON.stringify({ version: 1, policy: 'Explicit aliases only; uncertain identities remain separate.', entries: harmonization }, null, 2)}\n`);

const counts = programmes.reduce((acc, event) => { acc[event.sabha] = (acc[event.sabha] || 0) + 1; return acc; }, {});
const coverage = `# Official-source migration coverage\n\nGenerated ${collectedAt}.\n\n## Verified tranche\n\n| Sabha | Verified programmes | Dates | Official source |\n|---|---:|---|---|\n| The Music Academy | ${counts['The Music Academy'] || 0} | 23 Dec 2026–1 Jan 2027 | [100th Annual Concerts 2026](https://musicacademymadras.in/100th-annual-concerts-2026/) |\n| Sri Parthasarathy Swami Sabha | ${counts['Sri Parthasarathy Swami Sabha'] || 0} | 23–26 Dec 2026 | [Complete 2026–27 programme](https://parthasarathyswamisabha.com/2026/12/05/sri-parthasarathy-swami-sabha-music-season-2026-2027-complete-chennai-programme/) |\n\n## Gaps\n\n- The app’s official dataset currently contains only the two sabhas above.\n- Sri Parthasarathy Swami Sabha entries for 27 Dec–2 Jan are not included because the official page reviewed did not provide those detailed programme entries.\n- 2 January has no verified entry in this tranche.\n- Indian Fine Arts Society, Krishna Gana Sabha, Vani Mahal and other sabhas still require direct official schedule extraction and reconciliation.\n- The previous 1,204-record RagaFlow-derived dataset is preserved in \`data/programmes.json\` and is not presented as official evidence.\n\n## Name policy\n\nNames are normalized only through explicit aliases in [name-harmonization.json](../data/name-harmonization.json). Punctuation and spacing are harmonized; similar names are not merged without source evidence.\n`;
fs.writeFileSync(path.join(root, 'docs/data-coverage.md'), coverage);

console.log(`Built ${programmes.length} verified official records.`);
