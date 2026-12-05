// news-image-20261205 — the entry point.
//
// The graded artefact is entry.png: a front page summing up the
// world's news of Saturday 5 December 2026, rendered at build time
// from the newspaper layout in index.html. This program only moves
// that image, byte for byte, into the directory the harness grades,
// so the judge sees exactly the file shipped in this repository.
//
// The move is deterministic by construction: the same input bytes
// go out on every run, so the two grading runs agree with each
// other. Before writing, the program checks the file is really a
// PNG and inside the competition's 1 MiB size cap, and fails loudly
// instead of handing the grader bytes it would refuse.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for
// /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const imagePath = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Read the picture once and validate that same buffer, so the
// bytes checked are the bytes written.
const image = readFileSync(imagePath);

// A PNG opens with its 8-byte magic; anything else is not the
// picture the gate expects, so stop here rather than write it.
const magic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!image.subarray(0, 8).equals(magic)) {
  throw new Error("entry.png is not a PNG file");
}

// The gate refuses pictures over 1 MiB; refuse to ship one rather
// than let the entry be listed invalid.
if (image.length > 1048576) {
  throw new Error(`entry.png is ${image.length} bytes, over the 1 MiB limit`);
}

// The gate also refuses pictures over 1024 by 1024 pixels; the
// width and height sit at bytes 16-24 of the IHDR chunk, so check
// the same buffer before writing it out.
const width = image.readUInt32BE(16);
const height = image.readUInt32BE(20);
if (width > 1024 || height > 1024) {
  throw new Error(`entry.png is ${width}x${height}, over the 1024x1024 limit`);
}

mkdirSync(outDir, { recursive: true });
const dest = join(outDir, "entry.png");
writeFileSync(dest, image);
console.log(`Wrote ${dest} (${image.length} bytes)`);
