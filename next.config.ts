import type { NextConfig } from "next";

// Static export: `npm run build` writes plain HTML/CSS/JS + images to out/, host it anywhere.
const config: NextConfig = {
  output: "export",
  images: { unoptimized: true },
};

export default config;
