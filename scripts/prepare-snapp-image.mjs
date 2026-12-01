import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const slots = ["cover", "original-modal", "linkedin-post-comments", "proposed-design", "updated-modal"];
const [slot, input, mode] = process.argv.slice(2);
if (!slots.includes(slot) || !input || (mode && mode !== "--temporary")) {
  console.error(`Usage: node scripts/prepare-snapp-image.mjs <${slots.join("|")}> <source-image> [--temporary]`);
  process.exit(1);
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const directory = path.join(root, "src/assets/images/snapp");
const basename = mode === "--temporary" ? `${slot}-temporary` : slot;

try {
  // Buffer first so replacing an existing base file is also safe.
  const source = await sharp(path.resolve(input)).rotate().toBuffer();
  const metadata = await sharp(source).metadata();
  if (!metadata.width || !metadata.height) throw new Error("Image dimensions are unavailable.");
  await mkdir(directory, { recursive: true });
  const makeWebp = (width, suffix) => sharp(source)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 82, smartSubsample: true })
    .toFile(path.join(directory, `${basename}${suffix}.webp`));
  const output = await makeWebp(Math.min(1440, metadata.width), "");
  // Remove obsolete variants of this slot so srcSet cannot retain an old image.
  for (const name of await readdir(directory)) {
    if (new RegExp(`^${basename}(-(640|960|1440))?\\.avif$`).test(name)
      || new RegExp(`^${basename}-(640|960|1440)\\.webp$`).test(name)) {
      await unlink(path.join(directory, name));
    }
  }
  for (const width of [640, 960, 1440].filter((value) => value <= metadata.width)) {
    await makeWebp(width, `-${width}`);
  }
  const dimensionsPath = path.join(directory, "dimensions.json");
  let dimensions = {};
  try {
    dimensions = JSON.parse(await readFile(dimensionsPath, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  dimensions[basename] = { width: output.width, height: output.height };
  await writeFile(dimensionsPath, `${JSON.stringify(dimensions, null, 2)}\n`);
  console.log(`Prepared ${basename} in src/assets/images/snapp/. Rebuild to include the image.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
