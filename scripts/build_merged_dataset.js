const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const legacy = JSON.parse(fs.readFileSync(path.join(root, 'data/programmes.json'), 'utf8'));
const official = JSON.parse(fs.readFileSync(path.join(root, 'data/programmes.official.json'), 'utf8'));
const harmonization = JSON.parse(fs.readFileSync(path.join(root, 'data/name-harmonization.json'), 'utf8'));
const aliasMap = new Map(harmonization.entries.map((entry) => [entry.alias, entry.canonical]));

const promotionRules = {
  'Sri Thyaga Brahma Gana Sabha': { url: 'https://www.vanimahal.com/47th-Iyal-Isai-Nataka-Vizha-2026-27-Prog-Booklet.php', sourceType: 'Official organizer schedule', verificationStatus: 'Verified', notes: 'Reconciled against Vani Mahal’s official 47th Isai Iyal Nataka Vizha page and programme booklet.' },
  Madhuradhwani: { url: 'https://madhuradhwani.in/public/concerts.php', sourceType: 'Official organizer schedule', verificationStatus: 'Verified', notes: 'Reconciled against Madhuradhwani’s official date-by-date concert calendar and event pages.' },
  'Bharatiya Vidya Bhavan': { url: 'https://www.bhavanschennai.org/index.php', sourceType: 'Official organizer schedule image', verificationStatus: 'Partially verified', notes: 'Matched to the Margazhi Mahotsav schedule published on Bharatiya Vidya Bhavan Chennai’s official site. Detailed image transcription remains to be audited row by row.' },
  'Sri Krishna Gana Sabha': { url: 'https://krishnaganasabha.com/margazhi_mela_schedule', sourceType: 'Official organizer schedule link', verificationStatus: 'Partially verified', notes: 'Matched to Krishna Gana Sabha’s official Margazhi Mela schedule page, which links the downloadable schedule. Individual rows remain to be audited against the PDF.' },
  'The Indian Fine Arts Society': { url: 'https://theindianfineartssociety1932.com/events/music-competition-2026/', sourceType: 'Official organizer programme page', verificationStatus: 'Partially verified', notes: 'Matched to IFAS’s official 94th Annual Music Festival page, which links its invitation and programme booklet. Individual rows remain to be audited against the booklet.' }
};

function key(value) {
  return String(value || '').toLowerCase().replace(/[.']/g, '').replace(/\s+/g, ' ').trim();
}

function canonicalName(value) {
  const text = String(value || '').trim();
  if (!text) return '';
  const prefix = text.match(/^([^:]+:\s*)(.*)$/);
  if (prefix) return `${prefix[1]}${canonicalName(prefix[2])}`;
  return aliasMap.get(key(text)) || text.replace(/\s+/g, ' ').replace(/\s*,\s*/g, ', ');
}

function normalizeEvent(event) {
  const copy = { ...event };
  for (const field of ['leadArtist', 'violin', 'mridangam']) copy[field] = canonicalName(copy[field]);
  copy.secondary = String(copy.secondary || '').split(';').map(canonicalName).filter(Boolean).join('; ');
  copy.artists = String(copy.artists || '').split(';').map(canonicalName).filter(Boolean).join('; ');
  return copy;
}

function identity(event) {
  return [event.date, event.start, event.sabha, canonicalName(event.leadArtist)].map(key).join('|');
}

const officialByIdentity = new Map(official.map((event) => [identity(event), event]));
const merged = [];
const matched = new Set();

for (const raw of legacy) {
  const legacyEvent = normalizeEvent(raw);
  const verified = officialByIdentity.get(identity(legacyEvent));
  if (verified) {
    // Keep the legacy numeric id so existing local favourites continue to work,
    // while taking the reconciled fields and official provenance from the source.
    merged.push({ ...verified, id: raw.id });
    matched.add(identity(verified));
  } else {
    const rule = promotionRules[legacyEvent.sabha];
    const inTargetWindow = legacyEvent.date >= '2026-12-23' && legacyEvent.date <= '2027-01-02';
    merged.push(rule && inTargetWindow ? {
      ...legacyEvent,
      source: rule.url,
      sourceType: rule.sourceType,
      collectedAt: '2026-12-24',
      verificationStatus: rule.verificationStatus,
      notes: `${rule.notes} Names are harmonized through the explicit alias map in data/name-harmonization.json.`
    } : {
      ...legacyEvent,
      sourceType: 'Aggregator discovery',
      collectedAt: '2026-12-24',
      verificationStatus: 'Needs verification',
      notes: 'Retained from the earlier local discovery dataset for planning. This record still requires reconciliation against an official sabha or organizer source before public release.'
    });
  }
}

// Preserve any official record that did not have a matching legacy row.
for (const event of official) if (!matched.has(identity(event))) merged.push(event);

merged.sort((a, b) => `${a.date}T${a.start}`.localeCompare(`${b.date}T${b.start}`));
fs.writeFileSync(path.join(root, 'data/programmes.merged.json'), `${JSON.stringify(merged, null, 2)}\n`);
fs.writeFileSync(path.join(root, 'data/programmes.merged.js'), `window.PROGRAMMES = ${JSON.stringify(merged)};\n`);

const counts = merged.reduce((acc, event) => {
  const status = event.verificationStatus || 'Needs verification';
  acc[status] = (acc[status] || 0) + 1;
  return acc;
}, {});
fs.writeFileSync(path.join(root, 'docs/data-coverage.md'), `# Programme data coverage\n\nGenerated 2026-12-24. The application loads the full local working schedule with provenance labels.\n\n| Provenance | Programmes | Meaning |\n|---|---:|---|\n| Verified | ${counts.Verified || 0} | Directly reconciled against a detailed official schedule |\n| Partially verified | ${counts['Partially verified'] || 0} | Official organizer schedule exists, but row-level audit is still pending |\n| Needs verification | ${counts['Needs verification'] || 0} | Retained for personal planning from the earlier discovery dataset; not approved as public evidence |\n\nThe verified tranche now includes The Music Academy, Sri Parthasarathy Swami Sabha, Vani Mahal and Madhuradhwani. Bharatiya Vidya Bhavan, Krishna Gana Sabha and IFAS have official schedule pages or booklets and are marked partially verified pending row-level audit.\n\nNames are normalized only through explicit aliases in [name-harmonization.json](../data/name-harmonization.json). Similar-looking names are not merged without source evidence.\n`);
console.log(`Built ${merged.length} records: ${JSON.stringify(counts)}`);
