# Deploy to Cloudflare Workers

This fork can be served as a static site on Cloudflare Workers (static assets).
No server code is needed: the app is a React single-page app built by Vite into `./build`.

## Requirements

- Node.js 24 (same as the existing GitHub Actions workflow)
- Yarn

## Build and deploy

```bash
yarn install --frozen-lockfile
yarn build
npx wrangler login        # or set CLOUDFLARE_API_TOKEN
npx wrangler deploy
```

`wrangler.jsonc` points the Worker `hkbus` at `./build` and sets
`not_found_handling` to `single-page-application`, so deep links such as
`/zh/route/...` load `index.html` and are handled by react-router.

To preview locally before deploying:

```bash
yarn build
npx wrangler dev
```

## Build-time environment variables

The build reads variables from `.env` (for example `VITE_OSM_PROVIDER_HOST`,
`VITE_MAP_LABEL_URL`). They are baked in at build time, so set them before
running `yarn build`. The prebuild script also sets `VITE_COMMIT_HASH`,
`VITE_COMMIT_MESSAGE`, `VITE_VERSION` and `VITE_REPO_URL` from git.

## Notes

- `public/404.html` is the GitHub Pages SPA redirect. With the Workers SPA
  fallback it is not used for routing, but it is harmless.
- `public/CNAME` (`hkbus.app`) only matters for GitHub Pages. On Cloudflare,
  attach a custom domain in the Workers dashboard if you want one.
