import sharp from 'sharp';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const images = join(__dirname, '..', 'assets', 'images');

const tasks = [
  {
    src: join(images, 'icon-source.svg'),
    out: join(images, 'icon.png'),
    width: 1024,
    height: 1024,
  },
  {
    src: join(images, 'icon-source.svg'),
    out: join(images, 'adaptive-icon.png'),
    width: 1024,
    height: 1024,
  },
  {
    src: join(images, 'splash-source.svg'),
    out: join(images, 'splash.png'),
    width: 1284,
    height: 2778,
  },
  {
    src: join(images, 'notification-icon-source.svg'),
    out: join(images, 'notification-icon.png'),
    width: 96,
    height: 96,
  },
  {
    src: join(images, 'icon-source.svg'),
    out: join(images, 'favicon.png'),
    width: 48,
    height: 48,
  },
];

for (const { src, out, width, height } of tasks) {
  const svg = readFileSync(src);
  await sharp(svg)
    .resize(width, height, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(out);
  console.log(`✓ ${out.split(/[\\/]/).slice(-3).join('/')}`);
}

console.log('\nAll icons generated.');
