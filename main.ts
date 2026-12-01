// Tiny Robot Coffee Buddy Art Jam — make.fun entry
// Writes the finished square artwork (robot.png, shipped in this repo)
// to /output/entry.png, the location the kit's gate checks.
//
// The artwork: a tiny round robot buddy holding a steaming cup of coffee
// with both hands — cozy indie-game style, warm cream/orange palette,
// big glowing eyes, soft window light. Generated in the build session
// (see PREP-NOTES.md in the work dir) and stored here as robot.png
// (1024x1024, under 1 MiB), so the program is fully self-contained:
// everything it runs ships in this repository, no network, no secrets.

import { copyFileSync, mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "robot.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

const { size } = statSync(target);
if (size > 1_048_576) {
  throw new Error(`entry.png is ${size} bytes, over the 1 MiB gate limit`);
}
console.log(`Wrote ${target} (${size} bytes, 1024x1024 PNG)`);
