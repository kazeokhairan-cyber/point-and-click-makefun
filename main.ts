// main.ts — entrypoint for "The Lantern Keeper's Attic"
//
// A point-and-click adventure game for the make.fun best-game-01 bounty.
// The game itself lives in game/ next to this file: plain static files
// (game/index.html plus its ES modules, no libraries, no network calls)
// that a desktop browser can load offline. This program's job is only
// to hand that game in: it stages game/ and screenshots/ into the
// output directory and writes /output/dossier.json, the summary the
// judge reads, using the vendored make.fun library.
//
// How to run it locally (outside the grader's container, where the
// output directory is /output):
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the staged game with `node serve.ts`, then open
// http://localhost:8080.
//
// Node 22, standard library only. Run with Node's type-stripping:
// `node main.ts` (no build step).

import { closeSync, cpSync, existsSync, lstatSync, mkdirSync, openSync, readSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  buildDossier,
  type DossierCaps,
} from './vendor/makefun-game.ts';

// ---------------------------------------------------------------------------
// Paths
// ---------------------------------------------------------------------------

// The directory this file lives in — game/ and screenshots/ sit beside it.
const ENTRY_DIR = fileURLToPath(new URL('.', import.meta.url));

// Inside the grader the output directory is /output. Locally, the
// MAKEFUN_OUTPUT_DIR environment variable stands in for it.
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// ---------------------------------------------------------------------------
// Scorer caps
// ---------------------------------------------------------------------------
//
// These mirror the scorer's own limits (reference/gate.json). Only
// text_max_bytes changes the dossier's bytes; the rest exist so this
// program refuses locally an entry the scorer would refuse anyway:
// at most 4 screenshots, each at most 256 KiB; at most 993 files in
// game/ totalling at most 48 MiB; no path under game/ longer than
// 1000 bytes. (game/ is counted beside /output's own 1000-entry cap,
// its screenshots/ and dossier.json.)
function scorerCaps(): DossierCaps {
  return {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };
}

// ---------------------------------------------------------------------------
// Staging
// ---------------------------------------------------------------------------

// Copy the game and its screenshots into the output directory, creating
// the output directory (and screenshots/) first if they do not exist yet.
function stageGameFiles(sourceDir: string, outputDir: string): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(sourceDir, 'game'), join(outputDir, 'game'), { recursive: true });

  const stagedShots = join(outputDir, 'screenshots');
  mkdirSync(stagedShots, { recursive: true });
  const shotsSource = join(sourceDir, 'screenshots');
  if (existsSync(shotsSource)) {
    cpSync(shotsSource, stagedShots, { recursive: true });
  }
}

// ---------------------------------------------------------------------------
// Dossier
// ---------------------------------------------------------------------------

// Build /output/dossier.json from the staged files. On success this is
// the whole handoff; on a DossierError it reports every refusal it can
// find (buildDossier itself stops at the first one) and exits 1, so a
// local run — not the grader — is where the problems get read.
function writeDossier(outputDir: string, caps: DossierCaps): void {
  try {
    writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(formatRefusalReport(outputDir, caps, err));
    process.exitCode = 1;
  }
}

// ---------------------------------------------------------------------------
// Refusal reporting
// ---------------------------------------------------------------------------
//
// buildDossier stops at the first rule a file breaks, so when it
// refuses, this section re-checks the staged tree itself and lists
// every refusal in one report: each line names the path, the rule or
// cap it breaks, and what was measured. It only reads directory
// listings and the first 8 bytes of each screenshot.

function isDirectory(path: string): boolean {
  try {
    return lstatSync(path).isDirectory();
  } catch {
    return false;
  }
}

// Read one directory's entries; a directory that cannot be read is
// itself reported as a refusal rather than crashing the report.
function listEntries(path: string, shown: string, problems: string[]): import('node:fs').Dirent[] {
  try {
    return readdirSync(path, { withFileTypes: true });
  } catch {
    problems.push(`dossier: ${shown} cannot be read`);
    return [];
  }
}

// Walk game/ the way buildDossier walks it: every file, directory and
// link counts as an entry, and the files' sizes are summed.
function checkGameTree(outputDir: string, caps: DossierCaps, problems: string[]): void {
  const gameDir = join(outputDir, 'game');
  const maxEntries = caps.game_max_files ?? Infinity;
  const maxTreeBytes = caps.game_max_bytes ?? Infinity;
  const maxPathBytes = caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES;

  if (!isDirectory(gameDir)) {
    problems.push('dossier: game/ is missing or not a directory (it is a directory of static files, its index.html at its root)');
    return;
  }

  const files: { path: string; bytes: number }[] = [];
  const directories: string[] = [];
  const overlongPaths: string[] = [];
  const entriesPerTopLevel = new Map<string, number>();
  let entryCount = 0;

  // Depth-first walk, tracking each entry's path relative to game/.
  const pending = [''];
  while (pending.length > 0) {
    const rel = pending.pop()!;
    const dirPath = rel === '' ? gameDir : join(gameDir, rel);
    const shownDir = rel === '' ? 'game/' : `game/${rel}/`;
    for (const entry of listEntries(dirPath, shownDir, problems)) {
      const relPath = rel === '' ? entry.name : `${rel}/${entry.name}`;
      const pathBytes = Buffer.byteLength(relPath);
      if (pathBytes > maxPathBytes) {
        overlongPaths.push(`dossier cap: game/${relPath} is a path of ${formatNumber(pathBytes)} bytes (max ${formatNumber(maxPathBytes)})`);
      }
      entryCount++;
      const topLevel = relPath.split('/')[0]!;
      const stats = lstatSync(join(gameDir, relPath));
      if (stats.isDirectory()) {
        directories.push(relPath);
        pending.push(relPath);
      } else if (stats.isFile()) {
        files.push({ path: relPath, bytes: stats.size });
      } else {
        problems.push(`dossier: game/${relPath} is a symbolic link or special file (game/ holds plain files and directories only)`);
      }
      if (rel !== '') entriesPerTopLevel.set(topLevel, (entriesPerTopLevel.get(topLevel) ?? 0) + 1);
    }
  }

  problems.push(...overlongPaths.slice(0, 5));
  if (overlongPaths.length > 5) {
    problems.push(`dossier cap: ... and ${formatNumber(overlongPaths.length - 5)} more paths under game/ over ${formatNumber(maxPathBytes)} bytes`);
  }

  if (entryCount > maxEntries) {
    const busiest = [...entriesPerTopLevel]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([top, count]) => `game/${top}/ (${formatNumber(count)})`);
    problems.push(
      `dossier cap: game/ has ${formatNumber(entryCount)} files and directories (max ${formatNumber(maxEntries)})` +
        (busiest.length > 0 ? `; the most in ${busiest.join(', ')}` : ''),
    );
  }

  const totalBytes = files.reduce((sum, file) => sum + file.bytes, 0);
  if (totalBytes > maxTreeBytes) {
    const largest = [...files]
      .sort((a, b) => b.bytes - a.bytes)
      .slice(0, 3)
      .map((file) => `game/${file.path} (${formatNumber(file.bytes)} bytes)`);
    problems.push(`dossier cap: game/'s files come to ${formatNumber(totalBytes)} bytes (max ${formatNumber(maxTreeBytes)}); the largest: ${largest.join(', ')}`);
  }

  const index = files.find((file) => file.path === 'index.html');
  if (directories.includes('index.html')) {
    problems.push('dossier: game/index.html is a directory, not the page');
  } else if (index === undefined) {
    problems.push('dossier: game/index.html is missing (the page a browser opens, at game/\'s root)');
  } else if (index.bytes > INDEX_HTML_MAX_BYTES) {
    problems.push(`dossier cap: game/index.html is ${formatNumber(index.bytes)} bytes (max ${formatNumber(INDEX_HTML_MAX_BYTES)})`);
  }
}

// Check screenshots/: plain files whose names do not start with '.',
// in name order, exactly as buildDossier reads them. The first by
// name is the cover image.
function checkScreenshots(outputDir: string, caps: DossierCaps, problems: string[]): void {
  const shotsDir = join(outputDir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);

  if (!isDirectory(shotsDir)) {
    problems.push('dossier: screenshots/ is missing or not a directory (it holds your PNG or JPEG screenshots, the first by name the cover)');
    return;
  }

  const shots = listEntries(shotsDir, 'screenshots/', problems)
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort();

  if (shots.length === 0) {
    problems.push('dossier: screenshots/ holds no image (the first by name is the cover)');
  }
  if (shots.length > maxShots) {
    problems.push(`dossier cap: screenshots/ has ${formatNumber(shots.length)} files (max ${formatNumber(maxShots)}): ${shots.join(', ')}`);
  }

  // A PNG starts with its 8-byte signature; a JPEG starts FF D8 FF.
  const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const name of shots) {
    const shotPath = join(shotsDir, name);
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
      problems.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
    }
    const bytes = lstatSync(shotPath).size;
    if (bytes > maxShotBytes) {
      problems.push(`dossier cap: screenshots/${name} is ${formatNumber(bytes)} bytes (max ${formatNumber(maxShotBytes)})`);
    }
    const head = Buffer.alloc(8);
    const fd = openSync(shotPath, 'r');
    try {
      readSync(fd, head, 0, 8, 0);
    } finally {
      closeSync(fd);
    }
    const isPng = head.equals(pngSignature);
    const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    if (!isPng && !isJpeg) {
      problems.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG (screenshots/ holds only the images: keep a file such as shots.json beside it)`);
    }
  }
}

// Every refusal buildDossier would make of the staged output, one
// line each: game/ first, then screenshots/.
function collectRefusals(outputDir: string, caps: DossierCaps): string[] {
  const problems: string[] = [];
  checkGameTree(outputDir, caps, problems);
  checkScreenshots(outputDir, caps, problems);
  return problems;
}

// The stderr text when buildDossier refuses: every refusal found,
// then buildDossier's own words for the first one it met.
function formatRefusalReport(outputDir: string, caps: DossierCaps, err: Error): string {
  let problems: string[] = [];
  try {
    problems = collectRefusals(outputDir, caps);
  } catch {
    // A file that went away mid-walk: buildDossier's own words below
    // still name what it refused.
  }
  if (problems.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${problems.length === 1 ? '1 reason' : `${problems.length} reasons`}):`,
    ...problems.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}

// Format a count or byte size with thousands separators, e.g. 48,000.
function formatNumber(value: number): string {
  return value.toLocaleString('en-US');
}

// ---------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------

const caps = scorerCaps();
stageGameFiles(ENTRY_DIR, OUTPUT_DIR);
writeDossier(OUTPUT_DIR, caps);
