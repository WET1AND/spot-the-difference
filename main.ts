// Lumen — The Difference Atlas: make.fun hand-in entrypoint (Node 22, standard library only).
//
// The playable game is the static folder game/ beside this file; screenshots/ holds the renders
// taken from it. This program copies both into /output (or the directory named by
// MAKEFUN_OUTPUT_DIR when run locally) and writes /output/dossier.json with the kit's own
// buildDossier, so the judge reads a dossier that is byte for byte what the scorer re-derives.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play:       node serve.ts  ->  http://localhost:8080

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** The scorer's caps from the kit: only text_max_bytes shapes the bytes, the rest mirror its gate. */
const LIMITS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copy one required tree from the repository into the output directory, replacing any stale copy. */
function handInTree(name: 'game' | 'screenshots'): void {
  const source = join(repoRoot, name);
  if (!existsSync(source)) {
    throw new Error(`main.ts: required directory ${name}/ is missing from the repository`);
  }
  const target = join(outputDir, name);
  rmSync(target, { recursive: true, force: true });
  cpSync(source, target, { recursive: true });
}

/** Hand in game/ and screenshots/, then build the dossier the judge reads. */
function handIn(): void {
  mkdirSync(outputDir, { recursive: true });
  handInTree('game');
  handInTree('screenshots');

  const dossier = buildDossier(outputDir, LIMITS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);

  const shotCount = LIMITS.screenshots?.max ?? 4;
  console.log(`main.ts: wrote ${join(outputDir, 'dossier.json')} (${dossier.length} bytes, up to ${shotCount} screenshots)`);
}

try {
  handIn();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`main.ts: hand-in refused: ${message}`);
  process.exitCode = 1;
}
