/// <reference types="vitest/config" />
import { defineConfig } from "vitest/config";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { VitePWA } from "vite-plugin-pwa";
import path from "node:path";
import { svelteTesting } from "@testing-library/svelte/vite";

export default defineConfig({
  plugins: [
    svelte(),
    svelteTesting(),
    VitePWA({
      // Vite 8 / Rolldown may log a benign generateBundle warning; sw.js + manifest still emit.
      registerType: "prompt",
      includeAssets: ["favicon.ico", "img/**/*", "fonts/**/*"],
      manifest: {
        name: "巴士到站預報",
        short_name: "巴士預報",
        theme_color: "#fedb00",
        background_color: "#fedb00",
        display: "standalone",
        start_url: "/",
        icons: [
          { src: "/img/logo192.png", sizes: "192x192", type: "image/png" },
          { src: "/img/logo512.png", sizes: "512x512", type: "image/png" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2,json}"],
        navigateFallback: "index.html",
      },
    }),
  ],
  resolve: {
    alias: {
      $lib: path.resolve("./src/lib"),
      $stores: path.resolve("./src/stores"),
      $components: path.resolve("./src/components"),
    },
  },
  build: {
    outDir: "build",
    emptyOutDir: true,
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./src/setupTests.ts"],
    include: ["src/**/*.{test,spec}.{js,ts}"],
  },
});
