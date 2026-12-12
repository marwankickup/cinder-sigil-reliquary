// Cinder Sigil hand-in program (Node 22, standard library only).
// Copies the static game plus its screenshots into the output folder and
// writes dossier.json there, so the make.fun grader sees exactly what a
// desktop browser would load offline from game/index.html.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(repoDir, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoDir, 'screenshots'))) {
  cpSync(join(repoDir, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// Caps mirror the scorer. Only text_max_bytes shapes the dossier bytes;
// the rest make this program refuse anything the scorer would refuse
// (over 4 screenshots or one over 256 KiB, over 993 entries in game/,
// over 48 MiB of game files, or a game/ path over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  console.log('Cinder Sigil dossier written to ' + join(outDir, 'dossier.json'));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(outDir, caps, err));
  process.exitCode = 1;
}

// buildDossier stops at its first refusal; walk the output once more and
// list every broken cap so a local run shows the whole repair list.
function refusalReport(dir: string, limits: DossierCaps, first: DossierError): string {
  const lines: string[] = ['main.ts: no dossier.json written: ' + first.message];
  const gameDir = join(dir, 'game');
  let entries = 0;
  let bytes = 0;
  let sawIndex = false;
  const walk = (path: string, rel: string): void => {
    for (const name of readdirSync(path)) {
      const child = join(path, name);
      const childRel = rel === '' ? name : rel + '/' + name;
      const info = lstatSync(child);
      entries++;
      if (childRel === 'index.html') sawIndex = true;
      if (Buffer.byteLength(childRel, 'utf8') > (limits.game_path_max_bytes ?? Infinity)) {
        lines.push('dossier cap: game/' + childRel + ' path over ' + limits.game_path_max_bytes + ' bytes');
      }
      if (info.isDirectory()) walk(child, childRel);
      else bytes += info.size;
    }
  };
  try {
    walk(gameDir, '');
  } catch {
    lines.push('dossier: game/ could not be listed');
  }
  if (!sawIndex) lines.push('dossier: game/index.html is missing');
  if (entries > (limits.game_max_files ?? Infinity)) {
    lines.push('dossier cap: game/ holds ' + entries + ' entries, over ' + limits.game_max_files);
  }
  if (bytes > (limits.game_max_bytes ?? Infinity)) {
    lines.push('dossier cap: game/ holds ' + bytes + ' bytes, over ' + limits.game_max_bytes);
  }
  const shotsDir = join(dir, 'screenshots');
  if (existsSync(shotsDir)) {
    const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.'));
    const shotLimits = limits.screenshots ?? { max: 4, max_bytes: 262144 };
    if (shots.length > shotLimits.max) {
      lines.push('dossier cap: ' + shots.length + ' screenshots, over ' + shotLimits.max);
    }
    for (const name of shots) {
      const path = join(shotsDir, name);
      const info = lstatSync(path);
      if (info.size > shotLimits.max_bytes) {
        lines.push('dossier cap: screenshot ' + name + ' is ' + info.size + ' bytes, over ' + shotLimits.max_bytes);
      }
      const fd = openSync(path, 'r');
      const head = Buffer.alloc(8);
      readSync(fd, head, 0, 8, 0);
      closeSync(fd);
      const isPng = head[0] === 0x89 && head[1] === 0x50;
      const isJpeg = head[0] === 0xff && head[1] === 0xd8;
      if (!isPng && !isJpeg) lines.push('dossier: screenshot ' + name + ' is neither PNG nor JPEG');
    }
  }
  return lines.join('\n');
}
