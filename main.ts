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

import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "robot.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");

// Validate the source artwork before copying: it must exist, be a real
// PNG (8-byte signature) and carry the expected 1024x1024 dimensions in
// its IHDR chunk — a truncated or wrong-size file must fail loudly
// instead of shipping a broken entry.
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const sourceBytes = readFileSync(source);
if (!sourceBytes.subarray(0, 8).equals(PNG_SIGNATURE)) {
  throw new Error("robot.png is not a valid PNG (bad signature)");
}
if (sourceBytes.length < 33 || sourceBytes.toString("ascii", 12, 16) !== "IHDR") {
  throw new Error("robot.png is missing a valid PNG IHDR chunk");
}
const srcWidth = sourceBytes.readUInt32BE(16);
const srcHeight = sourceBytes.readUInt32BE(20);
if (srcWidth !== 1024 || srcHeight !== 1024) {
  throw new Error(`robot.png is ${srcWidth}x${srcHeight}, expected 1024x1024`);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

const { size } = statSync(target);
if (size > 1_048_576) {
  throw new Error(`entry.png is ${size} bytes, over the 1 MiB gate limit`);
}

// Verify the written output: re-read /output/entry.png and confirm it is
// a valid 1024x1024 PNG whose bytes are identical to the validated source
// — a partial write or stray file must fail here, not at the gate.
const written = readFileSync(target);
if (!written.subarray(0, 8).equals(PNG_SIGNATURE)) {
  throw new Error("entry.png failed verification: bad PNG signature after write");
}
if (written.readUInt32BE(16) !== 1024 || written.readUInt32BE(20) !== 1024) {
  throw new Error("entry.png failed verification: dimensions are not 1024x1024");
}
if (!written.equals(sourceBytes)) {
  throw new Error("entry.png failed verification: bytes differ from robot.png");
}
console.log(`Wrote ${target} (${size} bytes, 1024x1024 PNG)`);
