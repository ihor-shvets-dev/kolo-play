# Deploying the web app

Live at <https://kolo-play.ihor-shvets-dev.workers.dev/>. Every push to `main` deploys.

The web app is a static PWA, so it is hosted as static assets on
[Cloudflare Workers](https://developers.cloudflare.com/workers/static-assets/) (free plan).

## Why Cloudflare

| Need                       | How it is covered                                                         |
| -------------------------- | ------------------------------------------------------------------------- |
| Free for a real product    | Static asset requests are free and unlimited; commercial use is allowed.  |
| Fast in Ukraine and Europe | Served from Cloudflare's edge, which has data centres in Ukraine.         |
| Deploy on merge            | Workers Builds deploys every push to `main`.                              |
| Preview per pull request   | Other branches get their own preview URL, posted on the PR.               |
| SPA routes                 | `not_found_handling: "single-page-application"` in `wrangler.jsonc`.      |
| Offline PWA                | `index.html` and `sw.js` are revalidated on every visit, so updates land. |
| Custom domain and HTTPS    | Added from the dashboard; certificates are automatic.                     |

## Files

- [`wrangler.jsonc`](../wrangler.jsonc): serves `dist/` and falls back to `index.html` for
  unknown paths such as `/games/spy`.
- [`public/_headers`](../public/_headers): long-lived caching for hashed files in
  `/assets/*` and a few security headers. Vite copies it into `dist/`; it is not served.

## One-time setup

1. Sign up at [dash.cloudflare.com](https://dash.cloudflare.com/sign-up) (free plan).
2. Go to **Workers & Pages → Create → Import a repository**, connect GitHub and pick
   `kolo-play`.
3. Use these build settings:
   - Project name: `kolo-play` (must match `name` in `wrangler.jsonc`)
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
   - Non-production branch deploy command: `npx wrangler preview` (needs the `previews`
     block in `wrangler.jsonc`)
   - Root directory: `/`
   - Environment variable: `NODE_VERSION` = `22`
4. Save and deploy. The app is live at `https://kolo-play.<account>.workers.dev`.
5. Optional: buy a domain (for example through Cloudflare Registrar), then add it under
   **Settings → Domains & Routes → Custom domain**.

## Check a build locally

```bash
npm run build
npx wrangler dev        # serves dist/ the way Cloudflare will, on http://localhost:8787
```
