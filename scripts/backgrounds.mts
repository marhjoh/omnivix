// Downloads the photo backgrounds from Unsplash and saves them as AVIF in public/backgrounds/.
// The widest export is 4752px (1584px at 3×), so photos are saved 4800px wide. Smaller copies for
// the studio preview are saved next to them.
// Run with `pnpm backgrounds`, or `pnpm backgrounds <id> ...` for some of them.
import { stat } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import {
  BACKGROUND_PRESETS,
  PREVIEW_PHOTO_WIDTHS,
  previewPhotoPath,
} from "@/src/banner/backgroundPresets";
import { kb } from "./shared.mjs";

const WIDTH = 4800;
/**
 * Taller photos are cropped to 3:2. That keeps room above and below the banner's crop, so the
 * background can be moved and zoomed in the studio.
 */
const MAX_HEIGHT = WIDTH / 1.5;
/** Backgrounds show at 28% opacity, which hides compression artifacts. */
const QUALITY = 40;

const photos = BACKGROUND_PRESETS.filter((preset) => preset.credit);
const requested = process.argv.slice(2);
for (const id of requested) {
  if (!photos.some((preset) => preset.id === id)) throw new Error(`No photo preset "${id}"`);
}

for (const preset of photos) {
  if (requested.length > 0 && !requested.includes(preset.id)) continue;
  const { id } = preset;
  const response = await fetch(`${preset.credit!.image}?fm=jpg&q=95&fit=max&w=${WIDTH}`);
  if (!response.ok) throw new Error(`${id}: ${response.status} ${response.statusText}`);
  const original = Buffer.from(await response.arrayBuffer());

  const { width = 0, height = 0 } = await sharp(original).metadata();
  if (width < WIDTH) throw new Error(`${id}: source is only ${width}px wide`);

  const outPath = join(process.cwd(), "public", preset.src);
  const scaledHeight = Math.round((height * WIDTH) / width);
  const cropHeight = Math.min(scaledHeight, MAX_HEIGHT);
  const top = Math.round((scaledHeight - cropHeight) / 2);
  await sharp(original)
    .resize(WIDTH)
    .extract({ left: 0, top, width: WIDTH, height: cropHeight })
    .avif({ quality: QUALITY })
    .toFile(outPath);

  const { size } = await stat(outPath);
  console.log(`Wrote ${outPath} (${kb(size)})`);

  // Smaller copies for the studio preview, from the full-size photo.
  for (const previewWidth of PREVIEW_PHOTO_WIDTHS) {
    const previewPath = join(process.cwd(), "public", previewPhotoPath(preset.src, previewWidth));
    await sharp(outPath).resize(previewWidth).avif({ quality: QUALITY }).toFile(previewPath);
    const { size: previewSize } = await stat(previewPath);
    console.log(`Wrote ${previewPath} (${kb(previewSize)})`);
  }
}
