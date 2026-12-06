// Play-test The Lantern Keeper's Attic in headless Chrome, then take its four screenshots.
// Usage: node playtest-and-shots.mjs <entryDir>
// Serves game/ over HTTP (ES modules need a real origin), plays the whole puzzle chain
// with real clicks, checks the rules ran, then stages the ?shot= scenes and captures
// them as JPEGs under 256 KiB.
import { createRequire } from 'node:module';
const requireTools = createRequire('/home/hatch/workspace/makefun/tools/package.json');
const puppeteer = requireTools('puppeteer-core');
import { createServer } from 'node:http';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';

const entryDir = resolve(process.argv[2] ?? '.');
const gameDir = join(entryDir, 'game');
const shotsDir = join(entryDir, 'screenshots');

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };

const server = createServer((req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  const file = join(gameDir, urlPath === '/' ? 'index.html' : urlPath);
  if (!file.startsWith(gameDir) || !existsSync(file)) {
    res.writeHead(404);
    res.end('not found');
    return;
  }
  res.writeHead(200, { 'Content-Type': MIME[extname(file)] ?? 'application/octet-stream' });
  res.end(readFileSync(file));
});
await new Promise((resolveListen) => server.listen(0, '127.0.0.1', resolveListen));
const port = server.address().port;
const base = `http://127.0.0.1:${port}/index.html`;

const cache = '/home/hatch/.cache/puppeteer/chrome-headless-shell';
import { readdirSync } from 'node:fs';
const ver = readdirSync(cache).filter((d) => d.startsWith('linux-')).sort().pop();
const exe = join(cache, ver, 'chrome-headless-shell-linux64', 'chrome-headless-shell');

const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--force-color-profile=srgb'] });
const failures = [];

async function newPage() {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  page.on('pageerror', (err) => failures.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') failures.push(`console error: ${msg.text()}`);
  });
  return page;
}

function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(name);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// --- 1. Live play-test: play the whole puzzle chain with real clicks.
const page = await newPage();
await page.goto(base, { waitUntil: 'networkidle0' });
await sleep(700);
let s = await page.evaluate(() => window.__lanternAttic());
check('game boots and exposes state', !!s, s ? `dialogue: "${s.dialogue.slice(0, 40)}..."` : 'no hook');
check('intro dialogue shows', s && s.speaker === 'Pip', s?.speaker);

async function clickHotspot(id) {
  await page.evaluate((hotspotId) => {
    document.querySelector(`.hotspot[data-id="${hotspotId}"]`).click();
  }, id);
  // Pip walks, then the rule runs: wait for the walk to finish plus a beat.
  await sleep(2200);
}

async function clickSlot(index) {
  await page.evaluate((i) => {
    document.querySelectorAll('#slots .slot')[i].click();
  }, index);
}

await clickHotspot('key');
s = await page.evaluate(() => window.__lanternAttic());
check('key taken into satchel', s.inventory.includes('key'), `satchel: ${s.inventory.join(', ')}`);
check('key dialogue shows', /warm/.test(s.dialogue), `"${s.dialogue.slice(0, 50)}"`);

await clickHotspot('painting');
s = await page.evaluate(() => window.__lanternAttic());
check('painting gives the clue', /owl keeps what the box has lost/.test(s.dialogue));

await clickHotspot('drawer');
s = await page.evaluate(() => window.__lanternAttic());
check('drawer unlocks with the key', s.drawerOpen, `drawerOpen=${s.drawerOpen}`);
check('key stays in the satchel', s.inventory.includes('key'), `satchel: ${s.inventory.join(', ')}`);

await clickHotspot('drawer');
s = await page.evaluate(() => window.__lanternAttic());
check('gear taken from the drawer', s.gearTaken && s.inventory.includes('gear'), `satchel: ${s.inventory.join(', ')}`);
check('satchel holds two objects', s.inventory.length === 2, `satchel: ${s.inventory.join(', ')}`);

// Use the gear on the music box: select the gear slot, then click the music box.
await clickSlot(1);
await clickHotspot('musicbox');
s = await page.evaluate(() => window.__lanternAttic());
check('music box fixed with the gear', s.musicBoxFixed, `musicBoxFixed=${s.musicBoxFixed}`);
check('gear leaves the satchel', !s.inventory.includes('gear'), `satchel: ${s.inventory.join(', ')}`);

await clickHotspot('wren');
s = await page.evaluate(() => window.__lanternAttic());
check('Wren remembers after the music', s.wrenRemembers, `"${s.dialogue.slice(0, 60)}..."`);
// The ending waits until the player has read Wren's line and pressed Continue.
await page.evaluate(() => document.getElementById('next-line').click());
await sleep(400);
s = await page.evaluate(() => window.__lanternAttic());
check('ending shows after Continue', s.endingShown, `endingShown=${s.endingShown}`);
await page.close();

// --- 2. Staged scenes: the real rules, driven to a state, then shot.
async function shot(name, query) {
  const p = await newPage();
  await p.goto(base + query, { waitUntil: 'networkidle0' });
  await sleep(900);
  const path = join(shotsDir, name);
  await p.screenshot({ path, type: 'jpeg', quality: 85 });
  const bytes = statSync(path).size;
  console.log(`SHOT  ${name}  ${bytes} bytes${bytes > 262144 ? ' — OVER 256 KiB!' : ''}`);
  if (bytes > 262144) failures.push(`${name} over 256 KiB`);
  await p.close();
}

await shot('1-cover.jpg', '?shot=cover');
await shot('2-drawer.jpg', '?shot=drawer');
await shot('3-ending.jpg', '?shot=ending');
await shot('4-start.jpg', '');

await browser.close();
server.close();

if (failures.length > 0) {
  console.error(`\n${failures.length} failure(s): ${failures.join('; ')}`);
  process.exit(1);
}
console.log('\nAll play-test checks passed; 4 screenshots written.');
