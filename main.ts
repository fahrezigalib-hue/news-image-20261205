// News Image entry for make.fun's news-image-20261205 bounty.
// The image is THE DAILY SIGNAL front page for Saturday 5 December 2026
// (lead: "Bitcoin Crashes to $42,715" on quantum-security fears), encoded as
// a JPEG of 204,795 bytes — inside the competition's 1 MiB (1,048,576-byte)
// cap. This program joins the base64 part, verifies the SHA-256 of the
// decoded bytes, and writes the image to /output/entry.png (JPEG bytes
// under the required name, as the rules allow).
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const EXPECTED_SHA256 =
  "a9d95d175b1792f54be4fcf621dd466b852f7207bbc7a948dd754921e5094059";

const here = dirname(fileURLToPath(import.meta.url));
const partNames = readdirSync(here)
  .filter((name) => /^entry-part-\d+\.b64$/.test(name))
  .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
if (partNames.length === 0) {
  throw new Error("no entry-part-*.b64 files found");
}
const base64 = partNames
  .map((name) => readFileSync(join(here, name), "utf8").trim())
  .join("");
const bytes = Buffer.from(base64, "base64");
if (bytes.length < 100000 || bytes.length > 1048576) {
  throw new Error(`decoded image outside the 1 MiB cap: ${bytes.length} bytes`);
}
const digest = createHash("sha256").update(bytes).digest("hex");
if (digest !== EXPECTED_SHA256) {
  throw new Error(`sha256 mismatch: got ${digest}`);
}
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), bytes);
