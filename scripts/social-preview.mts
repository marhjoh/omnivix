// Renders the site Open Graph card and writes it to docs/images/social-preview.jpg.
// GitHub can't load the preview from a URL, so upload the file by hand under
// Settings → General → Social preview after regenerating it.
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { OG_SIZE, renderSiteOgImage } from "@/src/site/og/ogImage";
import { kb } from "./shared.mjs";

const outPath = join(process.cwd(), "docs/images/social-preview.jpg");

const response = await renderSiteOgImage();
const image = Buffer.from(await response.arrayBuffer());
await writeFile(outPath, image);

const { width, height } = OG_SIZE;
console.log(`Wrote ${outPath} (${width}×${height}, ${kb(image.length)})`);
