// Neon Tide: Riptide — entry program (Node 22, standard library only).
//
// Hands the game in: copies game/ and screenshots/ from beside this file to
// /output (or $MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts, the way
// the kit starter does. Every input path resolves from this file's own URL,
// never from the working directory, so the grader's sandbox (whose cwd is not
// the repo) still works. Run it twice from different directories: the dossier
// must come out byte-identical both times.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

// The game must be there and openable before anything is copied.
if (!existsSync(join(gameDir, 'index.html'))) {
  fail(`game/index.html is missing under ${gameDir} — nothing to hand in.`);
}

mkdirSync(outDir, { recursive: true });
cpSync(gameDir, join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(shotsDir)) cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): text_max_bytes shapes the
// dossier bytes; the others refuse an entry the scorer would refuse (more
// than 4 screenshots or one over 256 KiB; more than 993 files in game/ or
// 48 MiB of game files in all, or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

let dossierText: string;
try {
  dossierText = buildDossier(outDir, caps);
} catch (err) {
  if (err instanceof DossierError) fail(`no dossier.json written: ${err.message}`);
  throw err;
}
writeFileSync(join(outDir, 'dossier.json'), dossierText);

// Read-back: the dossier we just wrote must parse, the hand-in must hold
// the game, the screenshots and the dossier together, and the copy must be
// complete — the copied game tree must hold exactly the source's files.
const dossier = JSON.parse(readFileSync(join(outDir, 'dossier.json'), 'utf8')) as unknown;
if (typeof dossier !== 'object' || dossier === null) fail('dossier.json did not parse as an object.');
if (!existsSync(join(outDir, 'game', 'index.html'))) fail('output game/index.html is missing after the copy.');
function countFiles(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    total += entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1;
  }
  return total;
}
const copiedGameFiles = countFiles(join(outDir, 'game'));
const sourceGameFiles = countFiles(gameDir);
if (copiedGameFiles !== sourceGameFiles) {
  fail(`copied ${copiedGameFiles} game files but the source has ${sourceGameFiles} — the copy is incomplete.`);
}
const shotCount = statSync(join(outDir, 'screenshots')).isDirectory()
  ? readdirSync(join(outDir, 'screenshots')).filter((n) => !n.startsWith('.')).length
  : 0;
console.log(
  `main.ts: handed in game/ (${copiedGameFiles} files) + ${shotCount} screenshot(s) + dossier.json (${dossierText.length} bytes) to ${outDir}.`,
);
