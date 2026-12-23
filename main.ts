// Suncrest Grand Prix entrypoint for make.fun (Node 22, standard library only).
// Copies game/ and screenshots/ to MAKEFUN_OUTPUT_DIR (/output in the grader)
// and writes deterministic dossier.json via the kit's vendored makefun-game.ts.

import { closeSync, cpSync, existsSync, lstatSync, mkdirSync, openSync, readdirSync, readSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const bytes = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), bytes);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(formatRefusalReport(outDir, caps, err));
  process.exitCode = 1;
}

function formatRefusalReport(dir: string, limits: DossierCaps, err: Error): string {
  const issues: string[] = [];
  const gameDir = join(dir, 'game');
  try {
    const maxEntries = limits.game_max_files ?? Infinity;
    const maxBytes = limits.game_max_bytes ?? Infinity;
    const maxPath = limits.game_path_max_bytes ?? GAME_PATH_MAX_BYTES;
    const stack = [''];
    let count = 0;
    let totalBytes = 0;
    let hasIndex = false;
    while (stack.length > 0) {
      const rel = stack.pop()!;
      const cur = rel === '' ? gameDir : join(gameDir, rel);
      for (const entry of readdirSync(cur, { withFileTypes: true })) {
        const sub = rel === '' ? entry.name : `${rel}/${entry.name}`;
        if (Buffer.byteLength(sub) > maxPath) issues.push(`path too long: game/${sub}`);
        count++;
        const st = lstatSync(join(gameDir, sub));
        if (st.isDirectory()) stack.push(sub);
        else if (st.isFile()) {
          totalBytes += st.size;
          if (sub === 'index.html') {
            hasIndex = true;
            if (st.size > INDEX_HTML_MAX_BYTES) issues.push(`game/index.html exceeds ${INDEX_HTML_MAX_BYTES} bytes`);
          }
        } else {
          issues.push(`non-regular entry: game/${sub}`);
        }
      }
    }
    if (count > maxEntries) issues.push(`game/ entry count ${count} > ${maxEntries}`);
    if (totalBytes > maxBytes) issues.push(`game/ size ${totalBytes} > ${maxBytes}`);
    if (!hasIndex) issues.push('game/index.html is missing');
  } catch (e) {
    issues.push(`game/ check failed: ${(e as Error).message}`);
  }

  const shotsDir = join(dir, 'screenshots');
  try {
    const maxShots = Math.min(limits.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
    const maxShotBytes = Math.min(limits.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
    const names = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (names.length === 0) issues.push('screenshots/ is empty');
    if (names.length > maxShots) issues.push(`screenshots/ has ${names.length} files (max ${maxShots})`);
    const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of names) {
      const full = join(shotsDir, name);
      const sz = lstatSync(full).size;
      if (sz > maxShotBytes) issues.push(`screenshots/${name} is ${sz} bytes (max ${maxShotBytes})`);
      const head = Buffer.alloc(8);
      const fd = openSync(full, 'r');
      try {
        readSync(fd, head, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      if (!head.equals(pngSig) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
        issues.push(`screenshots/${name} is not a valid PNG/JPEG`);
      }
    }
  } catch (e) {
    issues.push(`screenshots/ check failed: ${(e as Error).message}`);
  }

  return [`main.ts: buildDossier failed: ${err.message}`, ...issues.map((s) => `  - ${s}`)].join('\n');
}
