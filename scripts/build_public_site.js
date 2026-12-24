const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const site = path.join(root, '_site');

fs.rmSync(site, { recursive: true, force: true });
fs.mkdirSync(path.join(site, 'data'), { recursive: true });
fs.mkdirSync(path.join(site, 'docs'), { recursive: true });

const copyFiles = [
  ['app/styles.css', 'styles.css'],
  ['app/app.js', 'app.js'],
  ['data/programmes.public.js', 'data/programmes.public.js'],
  ['docs/data-coverage.md', 'docs/data-coverage.md'],
];

for (const [source, destination] of copyFiles) {
  fs.copyFileSync(path.join(root, source), path.join(site, destination));
}

const index = fs
  .readFileSync(path.join(root, 'app/index-public.html'), 'utf8')
  .replaceAll('../data/programmes.public.js', 'data/programmes.public.js')
  .replaceAll('../docs/data-coverage.md', 'docs/data-coverage.md');

fs.writeFileSync(path.join(site, 'index.html'), index);

console.log(`Built public site at ${path.relative(root, site)}`);
