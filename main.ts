// TIDE CLASH — entry program (Node 22, standard library only).
//
// Hands the game in: copies game/ and screenshots/ from beside this file
// into /output (or $MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// The dossier must be byte-identical across runs, so this program does
// nothing time- or order-dependent: directory listings are sorted and the
// only output bytes come from the repository files and the dossier library.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fresh output directory, but never remove the directory itself: on the
// grader /output is a mount point, so only its contents are cleared.
mkdirSync(out, { recursive: true });
for (const name of readdirSync(out)) {
  const target = join(out, name);
  const st = statSync(target);
  if (st.isDirectory()) {
    // Remove a stale game/ or screenshots/ tree from an earlier run.
    rmTree(target);
  } else {
    unlinkSync(target);
  }
}

const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');
if (!existsSync(join(gameDir, 'index.html'))) {
  console.error('main.ts: game/index.html is missing; nothing to hand in.');
  process.exitCode = 1;
} else {
  cpSync(gameDir, join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(shotsDir)) cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });
  const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).sort();
  if (shots.length < 3 || shots.length > 4) {
    console.error(`main.ts: screenshots/ holds ${shots.length} images, need 3 or 4.`);
    process.exitCode = 1;
  } else {
    try {
      writeFileSync(join(out, 'dossier.json'), buildDossier(out, dossierCaps()));
    } catch (err) {
      if (err instanceof DossierError) {
        console.error(`main.ts: no dossier.json written: ${err.message}`);
        process.exitCode = 1;
      } else {
        throw err;
      }
    }
  }
}

// The scorer's own caps for a game entry (see the kit's RULES.txt): the
// dossier text is capped at 160 KiB, at most 4 screenshots of 256 KiB,
// game/ at most 993 entries and 48 MiB, paths at most 1000 bytes.
function dossierCaps() {
  return {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };
}

// Recursively remove a directory tree without touching the parent.
function rmTree(dir) {
  for (const name of readdirSync(dir)) {
    const target = join(dir, name);
    if (statSync(target).isDirectory()) rmTree(target);
    else unlinkSync(target);
  }
  rmdirSync(dir);
}
