import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://rissalhedna.github.io",
  output: "static",
  build: {
    assets: "_astro",
  },
});
