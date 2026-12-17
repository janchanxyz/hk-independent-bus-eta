# Cloudflare Workers deployment

This Svelte port builds to static assets in `./build` and is served by Cloudflare Workers static assets (SPA mode).

## Build

```bash
npm install
npm run build
```

## Deploy

```bash
npx wrangler deploy
```

The Worker name is `hkbus`. Unknown paths fall back to `index.html` so client-side routes like `/zh/route/:id` keep working on refresh.

## Local preview

```bash
npm run build
npx wrangler dev
# or
npm run preview
```

## Tests

```bash
npm test
```
