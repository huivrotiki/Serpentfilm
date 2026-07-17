#!/usr/bin/env npx tsx
/**
 * Seed Payload CMS works collection with gallery images from public/gallery/
 *
 * Usage: npx tsx scripts/seed-gallery-payload.ts
 *
 * This script uploads WebP files from public/gallery/ to Payload Media,
 * then creates Work documents linking to them.
 */
import { getPayload } from "payload";
import config from "../payload.config";
import { readFileSync, readdirSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const GALLERY_DIR = resolve(__dirname, "../public/gallery");

async function seed() {
  const payload = await getPayload({ config });

  // Find all WebP files
  const files = readdirSync(GALLERY_DIR)
    .filter((f) => f.endsWith(".webp"))
    .sort();

  console.log(`Found ${files.length} WebP files in ${GALLERY_DIR}`);

  // Check existing works count
  const { totalDocs } = await payload.count({ collection: "works" });
  if (totalDocs > 0) {
    console.log(`⚠ ${totalDocs} works already exist. Skipping seed.`);
    console.log("  Delete existing works first if you want to re-seed.");
    process.exit(0);
  }

  for (let i = 0; i < files.length; i++) {
    const filename = files[i];
    const filePath = resolve(GALLERY_DIR, filename);
    const buffer = readFileSync(filePath);

    // Derive a human-readable title from filename
    // up_472451471_17873617605255143_976622145170671718_n.webp → "artwork 001"
    const idx = String(i + 1).padStart(3, "0");
    const title = `artwork ${idx}`;

    try {
      // 1. Upload to Media collection
      const media = await payload.create({
        collection: "media",
        data: { alt: title },
        file: {
          data: buffer,
          mimetype: "image/webp",
          name: filename,
          size: buffer.length,
        },
      });

      // 2. Create Work document
      await payload.create({
        collection: "works",
        data: {
          title,
          image: media.id,
          sortOrder: i + 1,
          series: "",
          visible: true,
        },
      });

      console.log(`  ✓ ${idx} ${filename}`);
    } catch (err) {
      console.error(`  ✗ ${idx} ${filename}:`, (err as Error).message);
    }
  }

  console.log(`\n✅ Seeded ${files.length} gallery works.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
