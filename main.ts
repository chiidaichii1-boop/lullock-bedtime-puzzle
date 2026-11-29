// Lullock — hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ from beside this file into the output
// directory and writes /output/dossier.json with the vendored make.fun
// dossier library. Outside the grader, MAKEFUN_OUTPUT_DIR stands in
// for /output; MAKEFUN_INPUT_DIR is accepted and unused (the entry
// needs no input data).
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { lstatSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The input directory is not needed by this entry, but read it once so a
// missing or unreadable input is reported plainly instead of silently.
try {
  readdirSync(inputDir);
} catch {
  console.log(`note: no readable input directory at ${inputDir}; continuing`);
}

// Never delete the output folder itself: create it if missing, then copy
// into it, replacing only the trees this program owns.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: text_max_bytes shapes the dossier's text; the
// others refuse an entry the scorer would refuse (more than 4 screenshots
// or one over 256 KiB; more than 993 files in game/ or 48 MiB of game
// files, or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  const gameCount = readdirSync(join(out, 'game')).length;
  const shotCount = existsSync(join(out, 'screenshots'))
    ? readdirSync(join(out, 'screenshots')).filter((f) => !f.startsWith('.')).length
    : 0;
  console.log(`wrote ${join(out, 'dossier.json')} (${gameCount} top-level game entries, ${shotCount} screenshots)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  for (const line of dossierRefusals(out, caps)) console.error(line);
  process.exitCode = 1;
}

// ---- dossier refusals -------------------------------------------------
// Every refusal buildDossier would make of `dir` under `caps`, one line
// each. buildDossier stops at its first refusal; this lists them all, so
// a local run shows everything to fix before submitting.

function dossierRefusals(dir: string, caps: DossierCaps): string[] {
  const found: string[] = [];
  const n = (v: number): string => v.toLocaleString('en-US');

  const walk = (path: string, shown: string): string[] => {
    let entries: string[] = [];
    try {
      entries = readdirSync(path);
    } catch {
      found.push(`dossier: ${shown} cannot be read`);
      return [];
    }
    const files: string[] = [];
    for (const name of entries) {
      const child = join(path, name);
      const childShown = `${shown}/${name}`;
      try {
        if (lstatSync(child).isDirectory()) {
          files.push(...walk(child, childShown));
        } else {
          files.push(childShown);
        }
      } catch {
        found.push(`dossier: ${childShown} cannot be read`);
      }
    }
    return files;
  };

  const gameFiles = walk(join(dir, 'game'), 'game');
  if (gameFiles.length > caps.game_max_files) {
    found.push(`dossier cap: game has ${n(gameFiles.length)} files, over ${n(caps.game_max_files)}`);
  }
  for (const file of gameFiles) {
    if (Buffer.byteLength(file, 'utf8') > caps.game_path_max_bytes) {
      found.push(`dossier cap: path ${file} is over ${n(caps.game_path_max_bytes)} bytes`);
    }
  }

  const shots = walk(join(dir, 'screenshots'), 'screenshots');
  if (shots.length > caps.screenshots.max) {
    found.push(`dossier cap: ${n(shots.length)} screenshots, over ${n(caps.screenshots.max)}`);
  }
  for (const shot of shots) {
    try {
      if (lstatSync(join(dir, shot)).size > caps.screenshots.max_bytes) {
        found.push(`dossier cap: ${shot} is over ${n(caps.screenshots.max_bytes)} bytes`);
      }
    } catch {
      found.push(`dossier: ${shot} cannot be read`);
    }
  }

  if (found.length === 0) found.push('dossier: buildDossier refused the entry (see its error above)');
  return found;
}
