import { readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vitest/config";
import { ICON_SVG, manifestJson, serviceWorkerSource } from "./src/ui/pwa";
import { ICON_PNG_BASE64 } from "./src/ui/pwaIcons";

/**
 * In the Pocket (v1.33): emit the PWA files into dist/ at build
 * time. The manifest, service worker and icons are authored as
 * text in src/ui/pwa.ts (+ base64 PNGs in src/ui/pwaIcons.ts)
 * because the GitHub connector channel that pushes this repo is
 * text-only — no binary file and no public/ asset could be
 * pushed. The build decodes and writes real files beside
 * index.html, all referenced relatively, so the game installs
 * from the GitHub Pages project site (/Trades/) or any folder.
 * Build-only: the dev server simply has no service worker, and
 * registration in main.ts fails silent there by design.
 */
const pkg = JSON.parse(
  readFileSync(new URL("./package.json", import.meta.url), "utf8"),
) as { version: string };

function pwaAssets(): Plugin {
  return {
    name: "trades-pwa-assets",
    apply: "build",
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "manifest.webmanifest", source: manifestJson() });
      this.emitFile({ type: "asset", fileName: "sw.js", source: serviceWorkerSource(pkg.version) });
      this.emitFile({ type: "asset", fileName: "icon.svg", source: ICON_SVG });
      for (const [fileName, base64] of Object.entries(ICON_PNG_BASE64)) {
        this.emitFile({
          type: "asset",
          fileName,
          source: new Uint8Array(Buffer.from(base64, "base64")),
        });
      }
    },
  };
}

// base "./" lets the built site run from any folder, including GitHub Pages project sites.
export default defineConfig({
  base: "./",
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: [pwaAssets()],
  test: {
    globals: true,
    environment: "node",
  },
});
