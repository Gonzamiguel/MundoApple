import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const input = process.argv[2];
if (!input) {
  console.error("Falta la ruta de la imagen del logo.");
  process.exit(1);
}

const source = sharp(input).ensureAlpha();
const { data, info } = await source.raw().toBuffer({ resolveWithObject: true });
const { width, height, channels } = info;
let minX = width;
let minY = height;
let maxX = 0;
let maxY = 0;

for (let y = 0; y < height; y += 1) {
  for (let x = 0; x < width; x += 1) {
    const index = (y * width + x) * channels;
    if (data[index] > 210 && data[index + 1] > 210 && data[index + 2] > 210) {
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  }
}

const centerX = (minX + maxX) / 2;
const centerY = (minY + maxY) / 2;
const radius = Math.min(maxX - minX, maxY - minY) / 2;

for (let y = 0; y < height; y += 1) {
  for (let x = 0; x < width; x += 1) {
    const index = (y * width + x) * channels;
    if (Math.hypot(x - centerX, y - centerY) > radius - 1) data[index + 3] = 0;
  }
}

await mkdir("public/brand", { recursive: true });
const image = sharp(data, { raw: { width, height, channels } }).trim();
await image.clone().png().toFile("public/brand/mundo-apple-logo.png");
await image
  .clone()
  .resize(512, 512, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toFile("src/app/icon.png");

console.log("Logo listo en public/brand/mundo-apple-logo.png y src/app/icon.png");
