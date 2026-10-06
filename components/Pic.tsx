import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { imageSize } from "image-size";

const PUBLIC = path.join(process.cwd(), "public");

// Read width/height at build time so every <img> reserves its box (no layout shift).
export function dims(src: string) {
  const { width = 0, height = 0 } = imageSize(fs.readFileSync(path.join(PUBLIC, src)));
  return { width, height };
}

// "/images/x.webp" -> "/images/x.webp?v=<content hash>": a re-made photo gets a new URL, so no browser or CDN keeps
// showing the old one under the same file name
export function ver(src: string) {
  const hash = crypto.createHash("md5").update(fs.readFileSync(path.join(PUBLIC, src))).digest("hex").slice(0, 8);
  return `${src}?v=${hash}`;
}

// every WebP width make_images.py could fill for this photo (800 always; 1600 and 2400 only from big enough masters)
const srcset = (name: string) => [800, 1600, 2400]
  .filter(w => fs.existsSync(path.join(PUBLIC, "images/hq", `${name}-${w}.webp`)))
  .map(w => `${ver(`/images/hq/${name}-${w}.webp`)} ${w}w`).join(", ");

/** <picture> for a public/images/hq/<name> photo: 800/1600/2400w WebP, 1200w JPG fallback (made by make_images.py). */
export function Pic({ name, alt, sizes, eager = false }: { name: string; alt: string; sizes: string; eager?: boolean }) {
  const jpg = `/images/hq/${name}.jpg`;
  const { width, height } = dims(jpg);
  return (
    <picture>
      <source type="image/webp" srcSet={srcset(name)} sizes={sizes} />
      {eager
        ? <img src={ver(jpg)} alt={alt} width={width} height={height} fetchPriority="high" />
        : <img src={ver(jpg)} alt={alt} width={width} height={height} loading="lazy" decoding="async" />}
    </picture>
  );
}

export function Icon({ id }: { id: "wa" | "user" | "ig" | "arrow" | "close" | "play" | "tape" | "box" }) {
  return <svg aria-hidden="true"><use href={`#${id}`} /></svg>;
}
