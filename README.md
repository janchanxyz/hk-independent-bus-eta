# HK Independent Bus ETA (Svelte port)

Svelte 5 + Vite port of [hkbus/hk-independent-bus-eta](https://github.com/hkbus/hk-independent-bus-eta).

Licensed under GPL-3.0-or-later. Original project © hkbus contributors.

## Stack

- Svelte 5 (runes) + Vite
- `hk-bus-eta` for route DB and live ETAs
- i18next (zh/en)
- MapLibre GL for route maps
- vite-plugin-pwa
- Cloudflare Workers static assets (`wrangler.jsonc`, output `./build`)

## Scripts

```bash
npm install
npm run dev
npm test
npm run build
npx wrangler deploy   # when you are ready to publish
```

## Attribution

This is a community port of the open-source React app. Route and ETA data come from the public transport operators via the `hk-bus-eta` package.
