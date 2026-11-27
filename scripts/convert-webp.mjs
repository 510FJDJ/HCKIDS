// Dev-only: convert a source raster image to WebP for /img. Not referenced by any page.
// Usage: node scripts/convert-webp.mjs <input> <output> [maxWidth] [quality]
import sharp from 'sharp';

const [, , input, output, maxWidthArg, qualityArg] = process.argv;

if (!input || !output) {
  console.error('Usage: node scripts/convert-webp.mjs <input> <output> [maxWidth] [quality]');
  process.exit(1);
}

const maxWidth = maxWidthArg ? Number(maxWidthArg) : 1920;
const quality = qualityArg ? Number(qualityArg) : 82;

const pipeline = sharp(input).resize({ width: maxWidth, withoutEnlargement: true }).webp({ quality });

await pipeline.toFile(output);
console.log(`${input} -> ${output}`);
